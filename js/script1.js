/* ================================
   BLOQUE 1: SETUP FINAL
   GSAP + ScrollTrigger nativos.
   Sin Locomotive. Sin ScrollSmoother.
   Scroll nativo del browser.
================================ */
gsap.registerPlugin(ScrollTrigger);

const SC = window;

// Scroll suave nativo via CSS (en style.css ya tienes html { scroll-behavior: smooth })

// Nav dots
document.querySelectorAll('.nav-dot').forEach(dot => {
  dot.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(dot.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

// Nav dots activos
const sections = document.querySelectorAll('.section');
const navDots  = document.querySelectorAll('.nav-dot');

sections.forEach(s => {
  new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navDots.forEach(d => d.classList.remove('active'));
      const dot = document.querySelector(
        `.nav-dot[href="#${entry.target.id}"]`
      );
      if (dot) dot.classList.add('active');
    });
  }, { threshold: 0.4 }).observe(s);
});

// Barra de progreso
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const pct = (window.scrollY /
    (document.documentElement.scrollHeight - window.innerHeight)) * 100;
  progressBar.style.width = pct + '%';
});

/* ================================
   BLOQUE 2: PARTÍCULAS GRAVITACIONALES
   Diferencia clave vs Fermi Paradox:
   las partículas reaccionan al cursor.
   Cada partícula tiene velocidad propia
   y es atraída levemente hacia el mouse.
================================ */
const canvas = document.getElementById('bg-particles');
const ctx    = canvas.getContext('2d');

let mouseX = window.innerWidth  / 2;
let mouseY = window.innerHeight / 2;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Crear partículas
const particles = [];
const PARTICLE_COUNT = 420;

for (let i = 0; i < PARTICLE_COUNT; i++) {
  particles.push({
    x:       Math.random() * canvas.width,
    y:       Math.random() * canvas.height,
    radius:  Math.random() * 1.8 + 0.2,
    opacity: Math.random() * 0.8 + 0.1,
    // Velocidad propia de cada partícula
    vx:      (Math.random() - 0.5) * 0.08,
    vy:      (Math.random() - 0.5) * 0.08,
    // Color: mezcla de dorado y blanco
    gold:    Math.random() > 0.7 // 30% son doradas
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles.forEach(p => {
    // Calcular distancia al cursor
    const dx       = mouseX - p.x;
    const dy       = mouseY - p.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Atracción gravitacional solo si está dentro del radio
    const GRAVITY_RADIUS = 180;
    if (distance < GRAVITY_RADIUS && distance > 0) {
      // Fuerza inversamente proporcional a la distancia
      const force = (GRAVITY_RADIUS - distance) / GRAVITY_RADIUS;
      // Aceleración hacia el cursor — muy sutil
      p.vx += (dx / distance) * force * 0.015;
      p.vy += (dy / distance) * force * 0.015;
    }

    // Aplicar velocidad
    p.x += p.vx;
    p.y += p.vy;

    // Fricción — las partículas no se aceleran indefinidamente
    p.vx *= 0.97;
    p.vy *= 0.97;

    // Rebotar en los bordes
    if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

    // Mantener dentro del canvas
    p.x = Math.max(0, Math.min(canvas.width,  p.x));
    p.y = Math.max(0, Math.min(canvas.height, p.y));

    // Dibujar partícula
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

    if (p.gold) {
      // Partícula dorada
      ctx.fillStyle = `rgba(200, 169, 110, ${p.opacity * 0.7})`;
    } else {
      // Partícula blanca estándar
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity * 0.5})`;
    }

    ctx.fill();
  });

  requestAnimationFrame(animateParticles);
}

animateParticles();

/* ================================
   BLOQUE 3: CURSOR GRAVITACIONAL
   REGLA: el cursor core sigue el mouse
   SIN delay. Solo el trail tiene lag.
================================ */
const cursorEl    = document.getElementById('custom-cursor');
const cursorTrail = document.getElementById('cursor-trail');

// Flag para saber si el mouse entró a la ventana
let cursorVisible = false;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  // Mover cursor DIRECTAMENTE — sin GSAP, sin transition
  cursorEl.style.left = mouseX + 'px';
  cursorEl.style.top  = mouseY + 'px';

  // Trail sigue con lag (CSS transition lo maneja)
  cursorTrail.style.left = mouseX + 'px';
  cursorTrail.style.top  = mouseY + 'px';

  // Primera vez que el mouse se mueve — mostrar cursor
  if (!cursorVisible) {
    cursorVisible = true;
    cursorEl.style.opacity    = '1';
    cursorTrail.style.opacity = '1';
  }
});

// Ocultar al salir de la ventana
document.addEventListener('mouseleave', () => {
  cursorEl.style.opacity    = '0';
  cursorTrail.style.opacity = '0';
});

document.addEventListener('mouseenter', () => {
  cursorEl.style.opacity    = '1';
  cursorTrail.style.opacity = '1';
});

// Escalar cursor sobre elementos interactivos
// Usando GSAP solo para el SCALE — no para left/top
document.querySelectorAll(
  'a, .k-card, .nav-dot, button, input, .expandable-img'
).forEach(el => {
  el.addEventListener('mouseenter', () => {
    gsap.to(cursorEl, {
      scale: 1.8,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: true
    });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(cursorEl, {
      scale: 1,
      duration: 0.25,
      ease: 'power2.out',
      overwrite: true
    });
  });
});

// Pulso gravitacional al click
document.addEventListener('click', () => {
  particles.forEach(p => {
    const dx       = p.x - mouseX;
    const dy       = p.y - mouseY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance < 200 && distance > 0) {
      const force = (200 - distance) / 200;
      p.vx += (dx / distance) * force * 2;
      p.vy += (dy / distance) * force * 2;
    }
  });

  gsap.fromTo(cursorEl,
    { scale: 1 },
    { scale: 2.5, duration: 0.2, ease: 'power2.out',
      onComplete: () => gsap.to(cursorEl, { scale: 1, duration: 0.3 })
    }
  );
});

/* ================================
   BLOQUE 4: PROGRESO Y AUDIO
================================ */
const progressBar = document.getElementById('scroll-progress');

window.addEventListener('scroll', () => {
  const pct = (window.scrollY /
    (document.documentElement.scrollHeight - window.innerHeight)) * 100;
  progressBar.style.width = pct + '%';
});

// Audio
const audio      = document.getElementById('bg-audio');
const audioBtn   = document.getElementById('audio-toggle');
const audioIcon  = document.getElementById('audio-icon');
const audioLabel = document.getElementById('audio-label');

audio.volume    = 0;
let audioStarted = false;
let audioPlaying = false;

function startAudio() {
  if (audioStarted) return;
  audioStarted = true;
  audio.play()
    .then(() => {
      audioPlaying = true;
      audioBtn.classList.add('playing');
      audioIcon.textContent  = '♫';
      audioLabel.textContent = 'music on';
      gsap.to(audio, { volume: 0.22, duration: 3, ease: 'power1.out' });
    })
    .catch(() => {});
}

locoScroll.on('scroll', function onFirstScroll() {
  startAudio();
  locoScroll.off('scroll', onFirstScroll);
});

audioBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!audioStarted) { startAudio(); return; }
  if (audioPlaying) {
    gsap.to(audio, {
      volume: 0, duration: 1.5,
      onComplete: () => {
        audio.pause();
        audioPlaying = false;
        audioBtn.classList.remove('playing');
        audioIcon.textContent  = '♪';
        audioLabel.textContent = 'music off';
      }
    });
  } else {
    audio.play();
    audioPlaying = true;
    audioBtn.classList.add('playing');
    audioIcon.textContent  = '♫';
    audioLabel.textContent = 'music on';
    gsap.to(audio, { volume: 0.22, duration: 2 });
  }
});

/* ================================
   BLOQUE 5: TITLE SCREEN
================================ */
const titleTL = gsap.timeline({ delay: 0.5 });

titleTL
  .fromTo('.title-course',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }
  )
  // Cada palabra del título entra con stagger
  .fromTo('.title-word',
    { opacity: 0, y: 40, rotateX: -30 },
    { opacity: 1, y: 0, rotateX: 0,
      duration: 1.2, stagger: 0.15, ease: 'power3.out' },
    '+=0.1'
  )
  .fromTo('.title-tagline',
    { opacity: 0, y: 20 },
    { opacity: 1, y: 0, duration: 1, ease: 'power2.out' },
    '-=0.4'
  )
  .fromTo('.title-divider',
    { opacity: 0, width: '0px' },
    { opacity: 1, width: '200px', duration: 1.2, ease: 'power2.inOut' },
    '+=0.2'
  )
  .fromTo('.title-scroll-hint',
    { opacity: 0 },
    { opacity: 0.5, duration: 1 },
    '+=0.3'
  );

  /* ================================
   BLOQUE 6: SCROLL ANIMATIONS
   Todas usan scroller: '#main-container'
   porque Locomotive reemplaza el scroll nativo
================================ */

// ---- Scale Intro — zoom steps ----
gsap.utils.toArray('.zoom-step').forEach((step, i) => {
  gsap.to(step, {
    opacity: 1,
    y: 0,
    duration: 1,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: step,
      
      scroller: '#main-container', start: 'top 80%'
    }
  });
});

gsap.to('.scale-comparator', {
  opacity: 1,
  duration: 1,
  ease: 'power2.out',
  scrollTrigger: {
    trigger: '.scale-comparator',
    
    scroller: '#main-container', start: 'top 82%'
  }
});

// Imágenes de scale-intro
gsap.utils.toArray('#scale-intro .section-img').forEach(img => {
  gsap.to(img, {
    opacity: 1,
    duration: 1.2,
    ease: 'power2.out',
    scrollTrigger: { trigger: img,  scroller: '#main-container', start: 'top 88%' }
  });
});

// ---- The Numbers ----
gsap.to('.definition-block', {
  opacity: 1, y: 0, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '#the-numbers',  scroller: '#main-container', start: 'top 75%' }
});

// Contador: años luz en km
const lyEl = document.getElementById('lightyear-counter');
if (lyEl) {
  const lyCounter = { value: 0 };
  gsap.to(lyCounter, {
    value: 9460730472580,
    duration: 4,
    ease: 'power1.out',
    scrollTrigger: { trigger: '.big-number-block',  scroller: '#main-container', start: 'top 80%' },
    onUpdate() {
      lyEl.textContent = Math.round(lyCounter.value).toLocaleString();
    }
  });
}

// Distance rows — stagger
gsap.utils.toArray('.distance-row').forEach((row, i) => {
  gsap.to(row, {
    opacity: 1,
    duration: 0.7,
    ease: 'power2.out',
    delay: i * 0.15,
    scrollTrigger: {
      trigger: '.distance-table',
      
      scroller: '#main-container', start: 'top 78%'
    }
  });
});

gsap.to('.galaxy-comparison', {
  opacity: 1, duration: 1.2, ease: 'power2.out',
  scrollTrigger: { trigger: '.galaxy-comparison',  scroller: '#main-container', start: 'top 85%' }
});

gsap.to('#the-numbers .section-img', {
  opacity: 1, duration: 1.2, ease: 'power2.out',
  scrollTrigger: { trigger: '#the-numbers .section-img',  scroller: '#main-container', start: 'top 88%' }
});

// ---- Transition — typewriter ----
// Cada línea se "escribe" expandiendo su width de 0 a auto
gsap.utils.toArray('.typewriter-line').forEach((line, i) => {
  // Temporalmente mostrar para medir
  line.style.cssText = 'width:auto; opacity:1; visibility:hidden; white-space:nowrap;';
  const fullWidth = line.scrollWidth;
  // Volver al estado inicial
  line.style.cssText = 'width:0px; opacity:0; visibility:visible; overflow:hidden; white-space:nowrap;';

  gsap.to(line, {
    opacity:  1,
    width:    fullWidth + 'px',
    duration: 1.6,
    ease:     'power2.inOut',
    delay:    i * 0.9,
    scrollTrigger: { trigger: '#transition', start: 'top 70%' }
  });
});

// ---- Kardashev ----
gsap.to('.kardashev-bar-container', {
  opacity: 1, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '#kardashev',  scroller: '#main-container', start: 'top 75%' }
});

gsap.utils.toArray('.k-card').forEach((card, i) => {
  gsap.fromTo(card,
    { opacity: 0, y: 50 },
    { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out',
      scrollTrigger: { trigger: card,  scroller: '#main-container', start: 'top 85%' }
    }
  );
});

gsap.to('.humanity-status', {
  opacity: 1, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '.humanity-status',  scroller: '#main-container', start: 'top 82%' }
});

gsap.utils.toArray('#kardashev .section-img').forEach(img => {
  gsap.to(img, {
    opacity: 1, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: img,  scroller: '#main-container', start: 'top 88%' }
  });
});

// ---- Anomalies ----
gsap.utils.toArray('.anomaly-block').forEach(block => {
  gsap.to(block, {
    opacity: 1, duration: 1, ease: 'power2.out',
    scrollTrigger: { trigger: block,  scroller: '#main-container', start: 'top 78%' }
  });
});

gsap.to('.anomaly-conclusion', {
  opacity: 1, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '.anomaly-conclusion',  scroller: '#main-container', start: 'top 85%' }
});

gsap.utils.toArray('#anomalies .section-img').forEach(img => {
  gsap.to(img, {
    opacity: 1, duration: 1.3, ease: 'power2.out',
    scrollTrigger: { trigger: img,  scroller: '#main-container', start: 'top 88%' }
  });
});

// ---- Dark Universe ----
gsap.to('.dark-chart-container', {
  opacity: 1, duration: 1, ease: 'power2.out',
  scrollTrigger: { trigger: '#dark-universe',  scroller: '#main-container', start: 'top 75%' }
});

gsap.utils.toArray('.legend-item').forEach((item, i) => {
  gsap.to(item, {
    opacity: 1, duration: 0.8, ease: 'power2.out',
    delay: i * 0.4,
    scrollTrigger: { trigger: '.dark-legend',  scroller: '#main-container', start: 'top 78%' }
  });
});

// ---- Beyond ----
gsap.fromTo('#beyond .content',
  { opacity: 0, y: 40 },
  { opacity: 1, y: 0, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: '#beyond',  scroller: '#main-container', start: 'top 75%' }
  }
);

gsap.fromTo('#beyond .subsection',
  { opacity: 0, y: 30 },
  { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '#beyond .subsection',  scroller: '#main-container', start: 'top 82%' }
  }
);

// ---- Closing ----
// Cadena de escala
gsap.to('.scale-chain', {
  opacity: 1, duration: 1.2, ease: 'power2.out',
  scrollTrigger: { trigger: '#closing',  scroller: '#main-container', start: 'top 75%' }
});

gsap.utils.toArray('.closing-quote-block').forEach((block, i) => {
  gsap.fromTo(block, { opacity: 0 }, {
    opacity: 1, duration: 1.2, delay: i * 0.7,
    scrollTrigger: { trigger: '.closing-quotes', start: 'top 80%' }
  });
});

gsap.utils.toArray('.quote-portrait').forEach((img, i) => {
  gsap.to(img, {
    opacity: 1, duration: 1, ease: 'power2.out',
    delay: i * 0.7 + 0.3,
    scrollTrigger: { trigger: '.closing-quotes', scroller: '#main-container', start: 'top 80%' }
  });
});

// Frases pre-typo en stagger
gsap.utils.toArray('.typo-pre').forEach((line, i) => {
  gsap.to(line, {
    opacity: 1, duration: 1, ease: 'power2.out',
    delay: i * 0.5,
    scrollTrigger: { trigger: '.typo-statement',  scroller: '#main-container', start: 'top 78%' }
  });
});

// Efecto typo — timeline encadenado
const typoTL = gsap.timeline({
  scrollTrigger: { trigger: '.typo-final',  scroller: '#main-container', start: 'top 82%' }
});

typoTL
  .fromTo('.typo-final',
    { opacity: 0, scale: 0.9 },
    { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' }
  )
  // Subrayado rojo se expande bajo "Typo"
  .to('#typo-underline', {
    width: '100%',
    opacity: 1,
    duration: 0.6,
    ease: 'power2.inOut'
  }, '+=0.5')
  // "Typo" parpadea como si fuera a ser corregido
  .to('#typo-word', {
    color: '#ff8080',
    duration: 0.15,
    yoyo: true,
    repeat: 3
  }, '+=0.2');

// Citas
gsap.utils.toArray('.closing-quote').forEach((q, i) => {
  gsap.to(q, {
    opacity: 1, duration: 1.2, ease: 'power2.out',
    delay: i * 0.6,
    scrollTrigger: { trigger: '.closing-quotes',  scroller: '#main-container', start: 'top 80%' }
  });
});

// Línea final
gsap.to('.final-line', {
  opacity: 1, duration: 1.5, ease: 'power2.out',
  scrollTrigger: { trigger: '.final-line',  scroller: '#main-container', start: 'top 88%' }
});

// Parallax en imágenes
gsap.utils.toArray('.section-img').forEach(img => {
  gsap.to(img, {
    yPercent: -10,
    ease: 'none',
    scrollTrigger: {
      trigger: img,
      
      scroller: '#main-container', start: 'top bottom',
      end: 'bottom top',
      scrub: true
    }
  });
});

/* ================================
   MODAL
================================ */
// CAMBIAR const → let para evitar redeclaración
// O simplemente usar nombres diferentes

const imgModal     = document.getElementById('img-modal');
const imgModalImg  = document.getElementById('modal-img');
const imgModalCap  = document.getElementById('modal-caption');

function openModal(src, cap) {
  imgModalImg.src          = src;
  imgModalCap.textContent  = cap || '';
  imgModal.classList.add('open');
}

function closeModal() {
  imgModal.classList.remove('open');
  setTimeout(() => { imgModalImg.src = ''; }, 350);
}

document.querySelectorAll('.expandable-img').forEach(img => {
  img.addEventListener('click', () =>
    openModal(img.src, img.dataset.caption)
  );
});

document.getElementById('modal-close')
  .addEventListener('click', closeModal);

document.querySelector('.modal-overlay')
  .addEventListener('click', closeModal);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

/* ================================
   CANVAS TON618 — COMPLETO
================================ */
(function() {
  var tonCanvas = document.getElementById('ton618-canvas');
  if (!tonCanvas) return;

  var tonCtx  = tonCanvas.getContext('2d');
  var tonW    = tonCanvas.offsetWidth  || 700;
  var tonH    = tonCanvas.offsetHeight || 420;
  tonCanvas.width  = tonW;
  tonCanvas.height = tonH;

  var tonCX = tonW / 2;
  var tonCY = tonH / 2;
  var tonMWR   = Math.min(tonCX, tonCY) * 0.82; // radio Vía Láctea
  var tonMAX   = tonMWR * 0.176;                 // radio máximo TON618

  var tonProg  = 0;
  var tonGo    = false;
  var tonPulse = 0;

  // Estrellas dentro de la Vía Láctea — posición fija
  var tonStars = [];
  for (var i = 0; i < 100; i++) {
    var ang = (i * 137.5) * (Math.PI / 180);
    var rad = Math.sqrt(i / 100) * tonMWR * 0.88;
    tonStars.push({
      x: tonCX + Math.cos(ang) * rad,
      y: tonCY + Math.sin(ang) * rad,
      b: 0.08 + (i % 6) * 0.06  // brillo
    });
  }

  function drawTON618(prog) {
    tonCtx.clearRect(0, 0, tonW, tonH);

    // Fondo negro
    tonCtx.fillStyle = '#000005';
    tonCtx.fillRect(0, 0, tonW, tonH);

    // Vía Láctea — círculo punteado amarillo brillante
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, tonMWR, 0, Math.PI * 2);
    tonCtx.strokeStyle = 'rgba(255, 220, 80, 0.55)';
    tonCtx.lineWidth   = 1.5;
    tonCtx.setLineDash([5, 10]);
    tonCtx.stroke();
    tonCtx.setLineDash([]);

    // Label Vía Láctea
    tonCtx.fillStyle    = 'rgba(255, 220, 80, 0.7)';
    tonCtx.font         = '12px Orbitron, sans-serif';
    tonCtx.textAlign    = 'center';
    tonCtx.fillText('MILKY WAY  ⌀ 25cm', tonCX, tonCY - tonMWR - 12);

    // Estrellas
    tonStars.forEach(function(s) {
      tonCtx.beginPath();
      tonCtx.arc(s.x, s.y, 0.9, 0, Math.PI * 2);
      tonCtx.fillStyle = 'rgba(255,255,255,' + s.b + ')';
      tonCtx.fill();
    });

    if (prog <= 0) return;

    var r = tonMAX * prog;

    // Glow rojo exterior
    var g1 = tonCtx.createRadialGradient(tonCX, tonCY, 0, tonCX, tonCY, r * 4);
    g1.addColorStop(0,   'rgba(255, 50, 50, 0.5)');
    g1.addColorStop(0.4, 'rgba(255, 50, 50, 0.2)');
    g1.addColorStop(1,   'rgba(255, 50, 50, 0)');
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r * 4, 0, Math.PI * 2);
    tonCtx.fillStyle = g1;
    tonCtx.fill();

    // Horizonte de eventos — negro absoluto
    var g2 = tonCtx.createRadialGradient(tonCX, tonCY, 0, tonCX, tonCY, r);
    g2.addColorStop(0,   '#000000');
    g2.addColorStop(0.8, '#080002');
    g2.addColorStop(1,   '#180008');
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r, 0, Math.PI * 2);
    tonCtx.fillStyle = g2;
    tonCtx.fill();

    // Borde pulsante rojo brillante
    var alpha = 0.7 + Math.sin(tonPulse) * 0.3;
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r, 0, Math.PI * 2);
    tonCtx.strokeStyle = 'rgba(255, 60, 60, ' + alpha + ')';
    tonCtx.lineWidth   = 2.5;
    tonCtx.shadowColor = '#ff3030';
    tonCtx.shadowBlur  = 15;
    tonCtx.stroke();
    tonCtx.shadowBlur  = 0;

    // Anillo de acreción naranja
    if (prog > 0.4) {
      var aAlpha = (prog - 0.4) / 0.6;
      tonCtx.beginPath();
      tonCtx.arc(tonCX, tonCY, r * 1.5, 0, Math.PI * 2);
      tonCtx.strokeStyle = 'rgba(255, 140, 30, ' + (aAlpha * 0.6) + ')';
      tonCtx.lineWidth   = r * 0.35;
      tonCtx.stroke();
    }

    // Labels TON 618
    if (prog > 0.3) {
      var lAlpha = Math.min(1, (prog - 0.3) / 0.3);
      tonCtx.fillStyle = 'rgba(255, 80, 80, ' + lAlpha + ')';
      tonCtx.font      = '13px Orbitron, sans-serif';
      tonCtx.textAlign = 'center';
      tonCtx.fillText('TON 618', tonCX, tonCY + r + 22);
      tonCtx.fillStyle = 'rgba(255, 200, 80, ' + (lAlpha * 0.8) + ')';
      tonCtx.font      = '10px Orbitron, sans-serif';
      tonCtx.fillText('66 BILLION SOLAR MASSES', tonCX, tonCY + r + 38);
    }
  }

  function tonLoop() {
    if (!tonGo) return;
    if (tonProg < 1) tonProg += 0.007;
    tonPulse += 0.04;
    drawTON618(Math.min(tonProg, 1));
    requestAnimationFrame(tonLoop);
  }

  drawTON618(0);

  var tonSeen = false;
  var tonObs  = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !tonSeen) {
        tonSeen = true;
        tonGo   = true;
        tonLoop();
      }
    });
  }, { threshold: 0.25 });

  var tonTrigger = document.getElementById('anomaly-ton');
  if (tonTrigger) tonObs.observe(tonTrigger);
})();

/* ================================
   CANVAS BOÖTES VOID — COMPLETO
================================ */
(function() {
  var voidCanvas = document.getElementById('void-canvas');
  if (!voidCanvas) return;

  var vCtx = voidCanvas.getContext('2d');
  var vW   = voidCanvas.offsetWidth  || 700;
  var vH   = voidCanvas.offsetHeight || 520;
  voidCanvas.width  = vW;
  voidCanvas.height = vH;

  var vCX = vW / 2;
  var vCY = vH / 2;
  var vVR = Math.min(vCX, vCY) * 0.58; // radio del void

  // Generar galaxias
  var vGalaxies = [];
  for (var i = 0; i < 320; i++) {
    var a   = Math.random() * Math.PI * 2;
    var rad = Math.random() * Math.min(vCX, vCY) * 0.93;
    vGalaxies.push({
      x:      vCX + Math.cos(a) * rad,
      y:      vCY + Math.sin(a) * rad,
      sz:     Math.random() * 1.8 + 0.3,
      op:     Math.random() * 0.8 + 0.3,
      inVoid: rad < vVR,
      idx:    i
    });
  }

  var vProg   = 0;
  var vGo     = false;
  var vPulse  = 0;

  function drawVoid(prog) {
    vCtx.clearRect(0, 0, vW, vH);

    // Fondo
    vCtx.fillStyle = '#000005';
    vCtx.fillRect(0, 0, vW, vH);

    var showPhase  = Math.min(1, prog / 0.45);
    var voidReveal = prog > 0.45
      ? Math.min(1, (prog - 0.45) / 0.55)
      : 0;

    // Dibujar galaxias
    vGalaxies.forEach(function(g, idx) {
      var gProg = Math.min(1, (showPhase * 320 - idx) / 60);
      if (gProg <= 0) return;

      var alpha = g.op * gProg;

      // Galaxias dentro del void se desvanecen
      if (g.inVoid && g.idx % 3 !== 0) {
        alpha *= (1 - voidReveal);
      }

      if (alpha < 0.02) return;

      vCtx.beginPath();
      vCtx.arc(g.x, g.y, g.sz, 0, Math.PI * 2);
      vCtx.fillStyle = 'rgba(255,255,255,' + alpha + ')';
      vCtx.fill();

      // Algunas galaxias con tinte dorado
      if (g.idx % 7 === 0 && alpha > 0.2) {
        vCtx.beginPath();
        vCtx.arc(g.x, g.y, g.sz * 1.5, 0, Math.PI * 2);
        vCtx.fillStyle = 'rgba(255,220,100,' + (alpha * 0.4) + ')';
        vCtx.fill();
      }
    });

    // Zona del void
    if (voidReveal > 0) {
      var vR = vVR * voidReveal;

      // Gradiente oscuro del void
      var vGrad = vCtx.createRadialGradient(vCX, vCY, vR * 0.5, vCX, vCY, vR * 1.2);
      vGrad.addColorStop(0,   'rgba(0,0,5,' + (voidReveal * 0.97) + ')');
      vGrad.addColorStop(0.6, 'rgba(0,0,5,' + (voidReveal * 0.7)  + ')');
      vGrad.addColorStop(1,   'rgba(0,0,5,0)');

      vCtx.beginPath();
      vCtx.arc(vCX, vCY, vR * 1.2, 0, Math.PI * 2);
      vCtx.fillStyle = vGrad;
      vCtx.fill();

      // Borde del void — púrpura brillante
      if (voidReveal > 0.65) {
        var bAlpha = (voidReveal - 0.65) / 0.35;
        var pulse  = Math.sin(vPulse) * 0.12;
        vCtx.beginPath();
        vCtx.arc(vCX, vCY, vR, 0, Math.PI * 2);
        vCtx.strokeStyle = 'rgba(200,120,255,' + (bAlpha * 0.55 + pulse) + ')';
        vCtx.lineWidth   = 1.5;
        vCtx.shadowColor = '#cc66ff';
        vCtx.shadowBlur  = 10;
        vCtx.stroke();
        vCtx.shadowBlur  = 0;
      }
    }

    // Labels
    if (voidReveal > 0.75) {
      var la = (voidReveal - 0.75) / 0.25;
      vCtx.fillStyle = 'rgba(200, 130, 255, ' + la + ')';
      vCtx.font      = '13px Orbitron, sans-serif';
      vCtx.textAlign = 'center';
      vCtx.shadowColor = '#cc66ff';
      vCtx.shadowBlur  = 8;
      vCtx.fillText('BOÖTES VOID', vCX, vCY);
      vCtx.shadowBlur  = 0;
      vCtx.fillStyle = 'rgba(180, 100, 255, ' + (la * 0.8) + ')';
      vCtx.font      = '10px Orbitron, sans-serif';
      vCtx.fillText('330 MILLION LIGHT-YEARS OF ALMOST NOTHING', vCX, vCY + 20);
    }

    // Contador de galaxias
    if (voidReveal > 0.5) {
      var ca     = Math.min(1, (voidReveal - 0.5) / 0.3);
      var shown  = Math.round(60 + (2000 - 60) * (1 - voidReveal));
      vCtx.fillStyle = 'rgba(255,220,100,' + (ca * 0.9) + ')';
      vCtx.font      = '10px Orbitron, sans-serif';
      vCtx.textAlign = 'right';
      vCtx.fillText(
        'expected: ~2,000  |  found: ' + shown,
        vW - 20, vH - 18
      );
    }
  }

  function voidLoop() {
    if (!vGo) return;
    if (vProg < 1) vProg += 0.004;
    vPulse += 0.03;
    drawVoid(Math.min(vProg, 1));
    requestAnimationFrame(voidLoop);
  }

  drawVoid(0);

  var vSeen = false;
  var vObs  = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !vSeen) {
        vSeen = true;
        vGo   = true;
        voidLoop();
      }
    });
  }, { threshold: 0.2 });

  var vTrigger = document.getElementById('anomaly-void');
  if (vTrigger) vObs.observe(vTrigger);
})();

/* ================================
   CANVAS RADAR — COMPLETO
================================ */
(function() {
  var rCanvas = document.getElementById('radar-canvas');
  if (!rCanvas) return;

  var rCtx = rCanvas.getContext('2d');
  var rSize = rCanvas.offsetWidth || 480;
  rCanvas.width  = rSize;
  rCanvas.height = rSize;

  var rCX = rSize / 2;
  var rCY = rSize / 2;
  var rR  = rSize / 2 - 20; // radio del radar

  var rAngle  = 0;
  var rGo     = false;

  // Puntos de galaxias detectadas
  var rPoints = [];
  for (var i = 0; i < 65; i++) {
    var a  = Math.random() * Math.PI * 2;
    var r  = Math.random() * rR * 0.88;
    var pa = a < 0 ? a + Math.PI * 2 : a;
    rPoints.push({
      x:    rCX + Math.cos(a) * r,
      y:    rCY + Math.sin(a) * r,
      ang:  pa,
      fade: 0,
      sz:   Math.random() * 2.5 + 0.8
    });
  }

  function drawRadar() {
    rCtx.clearRect(0, 0, rSize, rSize);

    // Fondo
    rCtx.fillStyle = '#000005';
    rCtx.fillRect(0, 0, rSize, rSize);

    // Círculos concéntricos — dorado brillante
    for (var i = 1; i <= 4; i++) {
      rCtx.beginPath();
      rCtx.arc(rCX, rCY, (rR / 4) * i, 0, Math.PI * 2);
      var isOuter = i === 4;
      rCtx.strokeStyle = isOuter
        ? 'rgba(255,220,80,0.55)'
        : 'rgba(255,220,80,0.12)';
      rCtx.lineWidth = isOuter ? 2 : 1;
      rCtx.stroke();
    }

    // Líneas de cuadrícula
    for (var j = 0; j < 4; j++) {
      var lineAng = (Math.PI / 4) * j;
      rCtx.beginPath();
      rCtx.moveTo(rCX + Math.cos(lineAng) * rR, rCY + Math.sin(lineAng) * rR);
      rCtx.lineTo(rCX - Math.cos(lineAng) * rR, rCY - Math.sin(lineAng) * rR);
      rCtx.strokeStyle = 'rgba(255,220,80,0.08)';
      rCtx.lineWidth   = 1;
      rCtx.stroke();
    }

    // Zona fuera del límite observable — negro opaco
    rCtx.save();
    rCtx.beginPath();
    rCtx.rect(0, 0, rSize, rSize);
    rCtx.arc(rCX, rCY, rR, 0, Math.PI * 2, true);
    rCtx.fillStyle = 'rgba(0,0,0,0.75)';
    rCtx.fill();
    rCtx.restore();

    // Barrido del radar — sector que se desvanece
    rCtx.save();
    rCtx.beginPath();
    rCtx.moveTo(rCX, rCY);
    rCtx.arc(rCX, rCY, rR, rAngle - 0.9, rAngle);
    rCtx.closePath();
    rCtx.fillStyle = 'rgba(255,220,80,0.1)';
    rCtx.fill();
    rCtx.restore();

    // Línea del radar — dorado brillante
    rCtx.beginPath();
    rCtx.moveTo(rCX, rCY);
    rCtx.lineTo(
      rCX + Math.cos(rAngle) * rR,
      rCY + Math.sin(rAngle) * rR
    );
    rCtx.strokeStyle = 'rgba(255,220,80,0.85)';
    rCtx.lineWidth   = 2;
    rCtx.shadowColor = '#ffdc50';
    rCtx.shadowBlur  = 8;
    rCtx.stroke();
    rCtx.shadowBlur  = 0;

    // Puntos detectados
    rPoints.forEach(function(pt) {
      var diff = rAngle % (Math.PI * 2) - pt.ang;
      if (diff < 0) diff += Math.PI * 2;

      if (diff < 0.18) {
        pt.fade = 1;
      } else {
        pt.fade *= 0.983;
      }

      if (pt.fade < 0.02) return;

      // Punto principal
      rCtx.beginPath();
      rCtx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2);
      rCtx.fillStyle = 'rgba(255,220,80,' + pt.fade + ')';
      rCtx.shadowColor = '#ffdc50';
      rCtx.shadowBlur  = pt.fade > 0.5 ? 6 : 0;
      rCtx.fill();
      rCtx.shadowBlur  = 0;

      // Halo
      if (pt.fade > 0.4) {
        rCtx.beginPath();
        rCtx.arc(pt.x, pt.y, pt.sz * 3.5, 0, Math.PI * 2);
        rCtx.fillStyle = 'rgba(255,220,80,' + (pt.fade * 0.12) + ')';
        rCtx.fill();
      }
    });

    // Tierra — azul brillante en el centro
    rCtx.beginPath();
    rCtx.arc(rCX, rCY, 5, 0, Math.PI * 2);
    rCtx.fillStyle   = '#00ddff';
    rCtx.shadowColor = '#00ddff';
    rCtx.shadowBlur  = 14;
    rCtx.fill();
    rCtx.shadowBlur  = 0;

    // Labels
    rCtx.fillStyle   = 'rgba(0,220,255,0.9)';
    rCtx.font        = '10px Orbitron, sans-serif';
    rCtx.textAlign   = 'center';
    rCtx.fillText('EARTH', rCX, rCY - 12);

    rCtx.fillStyle = 'rgba(255,220,80,0.65)';
    rCtx.font      = '10px Orbitron, sans-serif';
    rCtx.fillText('OBSERVABLE LIMIT', rCX, rCY - rR - 10);

    rCtx.fillStyle = 'rgba(180,140,255,0.6)';
    rCtx.font      = '9px Orbitron, sans-serif';
    rCtx.fillText('UNKNOWN', rCX, rCY - rR - 24);
  }

  function radarLoop() {
    if (!rGo) return;
    rAngle += 0.014;
    drawRadar();
    requestAnimationFrame(radarLoop);
  }

  drawRadar();

  var rSeen = false;
  var rObs  = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !rSeen) {
        rSeen = true;
        rGo   = true;
        radarLoop();
      }
    });
  }, { threshold: 0.25 });

  var rTrigger = document.getElementById('beyond');
  if (rTrigger) rObs.observe(rTrigger);
})();

/* ================================
   BARRA DE PROGRESO — Locomotive
================================ */

locoScroll.on('scroll', ({ scroll, limit }) => {
  const percent = (scroll.y / limit.y) * 100;
  progressBar.style.width = percent + '%';
});

/* ================================
   EFECTO DESVANECIMIENTO — CLOSING
   El universo se apaga.
   Las partículas dejan de brillar.
   Solo queda el texto.
================================ */
const fadeOverlay = document.getElementById('fade-overlay');

// Oscurecer el fondo progresivamente al llegar al closing
ScrollTrigger.create({
  trigger: '#closing',
  scroller: '#main-container',
  start: 'top top',
  end: 'bottom bottom',
  scrub: 1,           // sincronizado con el scroll
  onUpdate: (self) => {
    // progress va de 0 a 1 mientras scrolleas el closing
    const p = self.progress;

    // Fase 1 (0-0.3): nada
    // Fase 2 (0.3-0.7): oscurecer gradualmente
    // Fase 3 (0.7-1.0): negro casi total
    if (p < 0.3) {
      fadeOverlay.style.opacity = '0';
    } else if (p < 0.7) {
      const fade = (p - 0.3) / 0.4;
      fadeOverlay.style.opacity = (fade * 0.6).toString();
    } else {
      const fade = 0.6 + ((p - 0.7) / 0.3) * 0.35;
      fadeOverlay.style.opacity = Math.min(fade, 0.95).toString();
    }

    // Atenuar las partículas sincronizado con el fade
    if (canvas) {
      canvas.style.opacity = p > 0.3
        ? Math.max(0, 1 - (p - 0.3) / 0.5).toString()
        : '1';
    }
  }
});

// Asegurar que el contenido del closing esté
// ENCIMA del overlay
document.querySelector('.closing-content').style.zIndex = '600';

/* ================================
   CANVAS: SCALE COMPARISON
   Barras comparativas de tamaño
   Tierra → Sol → UY Scuti → Vía Láctea → IC 1101
================================ */
(function() {
  var sc = document.getElementById('scale-comparison-canvas');
  if (!sc) return;
  var scCtx = sc.getContext('2d');

  // Forzar dimensiones — no depender de offsetWidth
  var scW = 900;
  var scH = 160;
  sc.width  = scW;
  sc.height = scH;

  var scData = [
    { label: 'EARTH',     size: 1,      color: '#4fc3f7' },
    { label: 'SUN',       size: 109,    color: '#f0c040' },
    { label: 'UY SCUTI',  size: 185300, color: '#e05c5c' },
    { label: 'MILKY WAY', size: 1e15,   color: '#c8a96e' },
    { label: 'IC 1101',   size: 6e16,   color: '#7b5ea7' }
  ];

  // Escala logarítmica
  var logSizes = scData.map(function(d) { return Math.log10(d.size + 1); });
  var logMax   = logSizes[logSizes.length - 1];

  var scGo = false, scProg = 0;

  function drawScaleComparison(prog) {
    scCtx.clearRect(0, 0, scW, scH);
    scCtx.fillStyle = 'rgba(2,0,8,0.9)';
    scCtx.fillRect(0, 0, scW, scH);

    var padding = 110;
    var barH    = 16;
    var spacing = scH / scData.length;

    scData.forEach(function(d, i) {
      var barFrac = logSizes[i] / logMax;
      var maxBarW = scW - padding - 80;
      var barW    = Math.max(4, maxBarW * barFrac * prog);
      var y       = 10 + i * spacing;

      // Label izquierdo
      scCtx.fillStyle  = d.color;
      scCtx.font       = '10px Orbitron, sans-serif';
      scCtx.textAlign  = 'right';
      scCtx.fillText(d.label, padding - 10, y + barH / 2 + 4);

      // Fondo de la barra
      scCtx.fillStyle = 'rgba(255,255,255,0.05)';
      scCtx.fillRect(padding, y, maxBarW, barH);

      // Barra con gradiente
      var grad = scCtx.createLinearGradient(padding, 0, padding + barW, 0);
      grad.addColorStop(0, 'rgba(200,169,110,0.3)');
      grad.addColorStop(1, d.color);
      scCtx.fillStyle  = grad;
      scCtx.shadowColor = d.color;
      scCtx.shadowBlur  = 5;
      scCtx.fillRect(padding, y, barW, barH);
      scCtx.shadowBlur  = 0;

      // Valor al final
      var vals = ['12,742 km', '1.39M km', '185,300 Earths', '100,000 ly', '6 Million ly'];
      if (prog > 0.6) {
        scCtx.fillStyle = 'rgba(212,207,199,0.7)';
        scCtx.font      = '9px Orbitron, sans-serif';
        scCtx.textAlign = 'left';
        scCtx.fillText(vals[i], padding + barW + 8, y + barH / 2 + 4);
      }
    });

    // Nota escala logarítmica
    if (prog > 0.9) {
      scCtx.fillStyle = 'rgba(200,169,110,0.35)';
      scCtx.font      = '8px Orbitron, sans-serif';
      scCtx.textAlign = 'right';
      scCtx.fillText('* logarithmic scale — linear scale would be invisible', scW - 10, scH - 6);
    }
  }

  function scLoop() {
    if (!scGo) return;
    if (scProg < 1) scProg += 0.01;
    drawScaleComparison(Math.min(scProg, 1));
    requestAnimationFrame(scLoop);
  }

  // Dibujar inmediatamente con prog=0 para verificar que funciona
  drawScaleComparison(0);

  // Arrancar cuando sea visible
  var scSeen = false;
  new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting && !scSeen) {
        scSeen = true;
        scGo   = true;
        scLoop();
      }
    });
  }, { threshold: 0.1 }).observe(sc); // observe el canvas directamente, no la sección
})();