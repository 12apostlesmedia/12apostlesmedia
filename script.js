const prefiereMovimientoReducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Transición de entrada: acercamiento suave con el marco de inicio
const puertaInicio = document.querySelector('.puerta-inicio');
if (puertaInicio) {
  if (prefiereMovimientoReducido) {
    puertaInicio.remove();
    document.querySelector('.s-inicio')?.classList.remove('puerta-pendiente');
    document.querySelector('.s-inicio')?.classList.add('puerta-visible');
  } else {
    document.body.classList.add('puerta-activa');
    requestAnimationFrame(() => puertaInicio.classList.add('visible'));
    window.setTimeout(() => puertaInicio.classList.add('acercando'), 650);
    window.setTimeout(() => {
      const inicio = document.querySelector('.s-inicio');
      inicio?.classList.remove('puerta-pendiente');
      inicio?.classList.add('puerta-visible');
      puertaInicio.classList.add('saliendo');
    }, 1450);
    window.setTimeout(() => {
      puertaInicio.remove();
      document.body.classList.remove('puerta-activa');
    }, 1870);
  }
}

// Menú desplegable para móvil
const menuMovil = document.querySelector('.menu');
const botonMenuMovil = menuMovil?.querySelector('.menu-hamburguesa');
if (menuMovil && botonMenuMovil) {
  const cerrarMenuMovil = () => {
    menuMovil.classList.remove('abierto');
    botonMenuMovil.setAttribute('aria-expanded', 'false');
    botonMenuMovil.setAttribute('aria-label', 'Open menu');
  };
  botonMenuMovil.addEventListener('click', () => {
    const abierto = botonMenuMovil.getAttribute('aria-expanded') === 'true';
    menuMovil.classList.toggle('abierto', !abierto);
    botonMenuMovil.setAttribute('aria-expanded', String(!abierto));
    botonMenuMovil.setAttribute('aria-label', abierto ? 'Open menu' : 'Close menu');
  });
  menuMovil.querySelectorAll('nav a').forEach((enlace) => {
    enlace.addEventListener('click', cerrarMenuMovil);
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') cerrarMenuMovil();
  });
}

// 1) Textos que aparecen al hacer scroll
const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.1 });
document.querySelectorAll('.revelar').forEach((el) => observador.observe(el));

// 2) Animación de contacto al entrar en pantalla
const contacto = document.querySelector('.contacto');
if (contacto) {
  if ('IntersectionObserver' in window && !prefiereMovimientoReducido) {
    contacto.classList.add('motion-ready');
    const observadorContacto = new IntersectionObserver((entradas, observer) => {
      if (entradas.some((entrada) => entrada.isIntersecting)) {
        contacto.classList.add('is-visible');
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    observadorContacto.observe(contacto);
  } else {
    contacto.classList.add('is-visible');
  }
}

// 3) Carrusel de celulares: flechas para pasar de celular
const carrusel = document.querySelector('#carrusel');
const flechaAnterior = document.querySelector('.carrusel-anterior');
const flechaSiguiente = document.querySelector('.carrusel-siguiente');
if (carrusel) {
  // oculta la flecha cuando ya no se puede seguir en esa dirección
  const actualizarFlechas = () => {
    const maximo = carrusel.scrollWidth - carrusel.clientWidth;
    flechaAnterior.disabled = carrusel.scrollLeft <= 1;
    flechaSiguiente.disabled = maximo - carrusel.scrollLeft <= 1;
  };
  flechaAnterior.addEventListener('click', () => carrusel.scrollBy({ left: -carrusel.clientWidth * 0.8 }));
  flechaSiguiente.addEventListener('click', () => carrusel.scrollBy({ left: carrusel.clientWidth * 0.8 }));
  carrusel.addEventListener('scroll', actualizarFlechas, { passive: true });
  window.addEventListener('resize', actualizarFlechas);
  actualizarFlechas();
}

// 4) Ventana con los posts: al tocar un celular se abre con los posts de esa marca
//    Los posts están en img/celulares/<marca>/posts/01.webp, 02.webp... (data-posts dice cuántos hay)
const ventana = document.querySelector('#ventana-posts');
if (ventana) {
  const titulo = ventana.querySelector('#ventana-titulo');
  const grilla = ventana.querySelector('.ventana-grilla');

  document.querySelectorAll('.celular-boton').forEach((boton) => {
    boton.addEventListener('click', () => {
      const marca = boton.dataset.brand;
      const nombre = boton.dataset.name;
      const cantidad = Number(boton.dataset.posts) || 0;
      titulo.textContent = nombre;
      grilla.replaceChildren(...Array.from({ length: cantidad }, (_, i) => {
        const img = document.createElement('img');
        img.src = `img/celulares/${marca}/posts/${String(i + 1).padStart(2, '0')}.webp`;
        img.alt = `Post de ${nombre}`;
        img.loading = 'lazy';
        return img;
      }));
      ventana.showModal();
      ventana.scrollTop = 0;
    });
  });

  ventana.querySelector('.ventana-cerrar').addEventListener('click', () => ventana.close());
  // cerrar tocando fuera de la ventana
  ventana.addEventListener('click', (e) => { if (e.target === ventana) ventana.close(); });
}

