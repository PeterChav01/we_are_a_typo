/* ================================
   BLOQUE 1: SETUP
================================ */
gsap.registerPlugin(ScrollTrigger);

// Inicializar Locomotive Scroll
const locoScroll = new LocomotiveScroll({
  el: document.getElementById('main-container'),
  smooth: true,
  multiplier: 0.85,
  lerp: 0.07,
  smartphone: { smooth: false },
  tablet:     { smooth: false }
});

// Conectar Locomotive con ScrollTrigger
locoScroll.on('scroll', ScrollTrigger.update);

ScrollTrigger.scrollerProxy('#main-container', {
  scrollTop(value) {
    return arguments.length
      ? locoScroll.scrollTo(value, { duration: 0, disableLerp: true })
      : locoScroll.scroll.instance.scroll.y;
  },
  getBoundingClientRect() {
    return {
      top: 0, left: 0,
      width: window.innerWidth,
      height: window.innerHeight
    };
  },
  pinType: document.getElementById('main-container').style.transform
    ? 'transform' : 'fixed'
});

ScrollTrigger.addEventListener('refresh', () => locoScroll.update());
ScrollTrigger.refresh();

// Nav dots — scroll suave al click
document.querySelectorAll('.nav-dot').forEach(dot => {
  dot.addEventListener('click', (e) => {
    e.preventDefault();
    locoScroll.scrollTo(dot.getAttribute('href'));
  });
});

// Nav dots activos según sección visible
const sections = document.querySelectorAll('.section');
const navDots  = document.querySelectorAll('.nav-dot');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navDots.forEach(d => d.classList.remove('active'));
      const dot = document.querySelector(
        `.nav-dot[href="#${entry.target.id}"]`
      );
      if (dot) dot.classList.add('active');
    }
  });
}, { threshold: 0.4, rootMargin: '-10% 0px -10% 0px' });

sections.forEach(s => sectionObserver.observe(s));