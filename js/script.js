/* ================================
   SETUP — GSAP ONLY, NO LOCOMOTIVE
================================ */
gsap.registerPlugin(ScrollTrigger);

// Nav dots
document.querySelectorAll('.nav-dot').forEach(dot => {
  dot.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(dot.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});

const sections = document.querySelectorAll('.section');
const navDots  = document.querySelectorAll('.nav-dot');

sections.forEach(s => {
  new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navDots.forEach(d => d.classList.remove('active'));
      const dot = document.querySelector(`.nav-dot[href="#${entry.target.id}"]`);
      if (dot) dot.classList.add('active');
    });
  }, { threshold: 0.4 }).observe(s);
});

/* ================================
   PROGRESS BAR
================================ */
const progressBar = document.getElementById('scroll-progress');
window.addEventListener('scroll', () => {
  const pct = (window.scrollY /
    (document.documentElement.scrollHeight - window.innerHeight)) * 100;
  progressBar.style.width = pct + '%';
});

/* ================================
   PARTICLES
================================ */
const canvas = document.getElementById('bg-particles');
const ctx    = canvas.getContext('2d');
let mouseX   = window.innerWidth  / 2;
let mouseY   = window.innerHeight / 2;

function resizeCanvas() {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

const particles = [];
for (let i = 0; i < 420; i++) {
  particles.push({
    x:       Math.random() * canvas.width,
    y:       Math.random() * canvas.height,
    radius:  Math.random() * 1.8 + 0.2,
    opacity: Math.random() * 0.8 + 0.1,
    vx:      (Math.random() - 0.5) * 0.08,
    vy:      (Math.random() - 0.5) * 0.08,
    gold:    Math.random() > 0.7
  });
}

function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles.forEach(p => {
    const dx   = mouseX - p.x;
    const dy   = mouseY - p.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 180 && dist > 0) {
      const force = (180 - dist) / 180;
      p.vx += (dx / dist) * force * 0.015;
      p.vy += (dy / dist) * force * 0.015;
    }
    p.x  += p.vx;
    p.y  += p.vy;
    p.vx *= 0.97;
    p.vy *= 0.97;
    if (p.x < 0 || p.x > canvas.width)  p.vx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
    p.x = Math.max(0, Math.min(canvas.width,  p.x));
    p.y = Math.max(0, Math.min(canvas.height, p.y));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.gold
      ? `rgba(200,169,110,${p.opacity * 0.7})`
      : `rgba(255,255,255,${p.opacity * 0.5})`;
    ctx.fill();
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

/* ================================
   CURSOR
================================ */
const cursorEl    = document.getElementById('custom-cursor');
const cursorTrail = document.getElementById('cursor-trail');

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorEl.style.left    = mouseX + 'px';
  cursorEl.style.top     = mouseY + 'px';
  cursorTrail.style.left = mouseX + 'px';
  cursorTrail.style.top  = mouseY + 'px';
  cursorEl.style.opacity    = '1';
  cursorTrail.style.opacity = '0.6';
});

document.addEventListener('mouseleave', () => {
  cursorEl.style.opacity = cursorTrail.style.opacity = '0';
});
document.addEventListener('mouseenter', () => {
  cursorEl.style.opacity    = '1';
  cursorTrail.style.opacity = '0.6';
});

document.querySelectorAll('a, .k-card, .nav-dot, button, input, .expandable-img').forEach(el => {
  el.addEventListener('mouseenter', () => {
    gsap.to(cursorEl, { scale: 1.8, duration: 0.25, ease: 'power2.out', overwrite: true });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(cursorEl, { scale: 1, duration: 0.25, ease: 'power2.out', overwrite: true });
  });
});

document.addEventListener('click', () => {
  particles.forEach(p => {
    const dx = p.x - mouseX;
    const dy = p.y - mouseY;
    const d  = Math.sqrt(dx * dx + dy * dy);
    if (d < 200 && d > 0) {
      const f = (200 - d) / 200;
      p.vx += (dx / d) * f * 2;
      p.vy += (dy / d) * f * 2;
    }
  });
  gsap.fromTo(cursorEl,
    { scale: 1 },
    { scale: 2.5, duration: 0.2, ease: 'power2.out',
      onComplete: () => gsap.to(cursorEl, { scale: 1, duration: 0.3 }) }
  );
});

/* ================================
   AUDIO
================================ */
const audio      = document.getElementById('bg-audio');
const audioBtn   = document.getElementById('audio-toggle');
const audioIcon  = document.getElementById('audio-icon');
const audioLabel = document.getElementById('audio-label');
let audioStarted = false;
let audioPlaying = false;
audio.volume     = 0;

function startAudio() {
  if (audioStarted) return;
  audioStarted = true;
  audio.play().then(() => {
    audioPlaying = true;
    audioBtn.classList.add('playing');
    audioIcon.textContent  = '♫';
    audioLabel.textContent = 'music on';
    gsap.to(audio, { volume: 0.22, duration: 3 });
  }).catch(() => {});
}

window.addEventListener('scroll', startAudio, { once: true });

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
   TITLE SCREEN
================================ */
gsap.timeline({ delay: 0.5 })
  .fromTo('.title-course',
    { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' })
  .fromTo('.title-word',
    { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.15, ease: 'power3.out' }, '+=0.1')
  .fromTo('.title-tagline',
    { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out' }, '-=0.4')
  .fromTo('.title-divider',
    { opacity: 0, width: '0px' }, { opacity: 1, width: '200px', duration: 1.2, ease: 'power2.inOut' }, '+=0.2')
  .fromTo('.title-scroll-hint',
    { opacity: 0 }, { opacity: 0.5, duration: 1 }, '+=0.3');

/* ================================
   SCROLL ANIMATIONS
================================ */

// Scale intro zoom steps
gsap.utils.toArray('.zoom-step').forEach(step => {
  gsap.fromTo(step,
    { opacity: 0, y: 40 },
    { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
      scrollTrigger: { trigger: step, start: 'top 80%' } }
  );
});

gsap.fromTo('.scale-comparator',
  { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '.scale-comparator', start: 'top 82%' } });

gsap.utils.toArray('#scale-intro .section-img').forEach(img => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: img, start: 'top 88%' } });
});

// The Numbers
gsap.fromTo('.definition-block',
  { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '#the-numbers', start: 'top 75%' } });

const lyEl = document.getElementById('lightyear-counter');
if (lyEl) {
  const lyC = { value: 0 };
  gsap.to(lyC, {
    value: 9460730472580, duration: 4, ease: 'power1.out',
    scrollTrigger: { trigger: '.big-number-block', start: 'top 80%' },
    onUpdate() { lyEl.textContent = Math.round(lyC.value).toLocaleString(); }
  });
}

gsap.utils.toArray('.distance-row').forEach((row, i) => {
  gsap.fromTo(row, { opacity: 0 }, { opacity: 1, duration: 0.7, delay: i * 0.15,
    scrollTrigger: { trigger: '.distance-table', start: 'top 78%' } });
});

gsap.fromTo('.galaxy-comparison',
  { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power2.out',
    scrollTrigger: { trigger: '.galaxy-comparison', start: 'top 85%' } });

gsap.utils.toArray('#the-numbers .section-img').forEach(img => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1.2,
    scrollTrigger: { trigger: img, start: 'top 88%' } });
});

// Transition typewriter
gsap.utils.toArray('.typewriter-line').forEach((line, i) => {
  line.style.width   = 'auto';
  line.style.opacity = '0';
  const fullWidth = line.getBoundingClientRect().width;
  line.style.width = '0px';
  gsap.to(line, {
    opacity: 1, width: fullWidth + 'px', duration: 1.6, ease: 'power2.inOut',
    delay: i * 0.9,
    scrollTrigger: { trigger: '#transition', start: 'top 70%' }
  });
});

// Kardashev
gsap.fromTo('.kardashev-bar-container',
  { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power2.out',
    scrollTrigger: { trigger: '#kardashev', start: 'top 75%' } });

gsap.utils.toArray('.k-card').forEach(card => {
  gsap.fromTo(card, { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: 0.9,
    scrollTrigger: { trigger: card, start: 'top 85%' } });
});

gsap.fromTo('.humanity-status',
  { opacity: 0 }, { opacity: 1, duration: 1,
    scrollTrigger: { trigger: '.humanity-status', start: 'top 82%' } });

gsap.utils.toArray('#kardashev .section-img').forEach(img => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1.2,
    scrollTrigger: { trigger: img, start: 'top 88%' } });
});

// Anomalies
gsap.utils.toArray('.anomaly-block').forEach(block => {
  gsap.fromTo(block, { opacity: 0 }, { opacity: 1, duration: 1,
    scrollTrigger: { trigger: block, start: 'top 78%' } });
});

gsap.fromTo('.anomaly-conclusion',
  { opacity: 0 }, { opacity: 1, duration: 1,
    scrollTrigger: { trigger: '.anomaly-conclusion', start: 'top 85%' } });

gsap.utils.toArray('#anomalies .section-img').forEach(img => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1.3,
    scrollTrigger: { trigger: img, start: 'top 88%' } });
});

// Dark Universe
gsap.fromTo('.dark-chart-container',
  { opacity: 0 }, { opacity: 1, duration: 1,
    scrollTrigger: { trigger: '#dark-universe', start: 'top 75%' } });

gsap.utils.toArray('.legend-item').forEach((item, i) => {
  gsap.fromTo(item, { opacity: 0 }, { opacity: 1, duration: 0.8, delay: i * 0.4,
    scrollTrigger: { trigger: '.dark-legend', start: 'top 78%' } });
});

// Beyond
gsap.fromTo('#beyond .content',
  { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2,
    scrollTrigger: { trigger: '#beyond', start: 'top 75%' } });

gsap.fromTo('#beyond .subsection',
  { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1,
    scrollTrigger: { trigger: '#beyond .subsection', start: 'top 82%' } });

// Closing
gsap.fromTo('.scale-chain',
  { opacity: 0 }, { opacity: 1, duration: 1.2,
    scrollTrigger: { trigger: '#closing', start: 'top 75%' } });

gsap.utils.toArray('.typo-pre').forEach((line, i) => {
  gsap.fromTo(line, { opacity: 0 }, { opacity: 1, duration: 1, delay: i * 0.5,
    scrollTrigger: { trigger: '.typo-statement', start: 'top 78%' } });
});

gsap.timeline({ scrollTrigger: { trigger: '.typo-final', start: 'top 82%' } })
  .fromTo('.typo-final', { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 1, ease: 'power3.out' })
  .to('#typo-underline', { width: '100%', opacity: 1, duration: 0.6, ease: 'power2.inOut' }, '+=0.5')
  .to('#typo-word', { color: '#ff8080', duration: 0.15, yoyo: true, repeat: 3 }, '+=0.2');

gsap.utils.toArray('.closing-quote-block').forEach((block, i) => {
  gsap.fromTo(block, { opacity: 0 }, { opacity: 1, duration: 1.2, delay: i * 0.7,
    scrollTrigger: { trigger: '.closing-quotes', start: 'top 80%' } });
});

gsap.utils.toArray('.quote-portrait').forEach((img, i) => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1, delay: i * 0.7 + 0.3,
    scrollTrigger: { trigger: '.closing-quotes', start: 'top 80%' } });
});

gsap.fromTo('.final-line',
  { opacity: 0 }, { opacity: 1, duration: 1.5,
    scrollTrigger: { trigger: '.final-line', start: 'top 88%' } });

// Images parallax
gsap.utils.toArray('.section-img').forEach(img => {
  gsap.fromTo(img, { opacity: 0 }, { opacity: 1, duration: 1.2,
    scrollTrigger: { trigger: img, start: 'top 88%' } });
  gsap.to(img, {
    yPercent: -10, ease: 'none',
    scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true }
  });
});

// Fade overlay on closing
const fadeOverlay = document.getElementById('fade-overlay');
if (fadeOverlay) {
  ScrollTrigger.create({
    trigger: '#closing',
    start: 'top top',
    end: 'bottom bottom',
    scrub: 1,
    onUpdate: (self) => {
      const p = self.progress;
      if (p < 0.3) {
        fadeOverlay.style.opacity = '0';
        canvas.style.opacity = '1';
      } else if (p < 0.7) {
        const f = (p - 0.3) / 0.4;
        fadeOverlay.style.opacity = (f * 0.6).toString();
        canvas.style.opacity = Math.max(0, 1 - f).toString();
      } else {
        fadeOverlay.style.opacity = Math.min(0.95, 0.6 + ((p - 0.7) / 0.3) * 0.35).toString();
        canvas.style.opacity = '0';
      }
    }
  });

  const closingContent = document.querySelector('.closing-content');
  if (closingContent) closingContent.style.zIndex = '600';
}

/* ================================
   CANVAS: TON 618
================================ */
(function() {
  var tonCanvas = document.getElementById('ton618-canvas');
  if (!tonCanvas) return;
  var tonCtx = tonCanvas.getContext('2d');
  var tonW   = tonCanvas.offsetWidth  || 700;
  var tonH   = tonCanvas.offsetHeight || 420;
  tonCanvas.width  = tonW;
  tonCanvas.height = tonH;
  var tonCX = tonW / 2;
  var tonCY = tonH / 2;
  var tonMWR = Math.min(tonCX, tonCY) * 0.82;
  var tonMAX = tonMWR * 0.176;
  var tonProg = 0, tonGo = false, tonPulse = 0;
  var tonStars = [];
  for (var i = 0; i < 100; i++) {
    var ang = (i * 137.5) * (Math.PI / 180);
    var rad = Math.sqrt(i / 100) * tonMWR * 0.88;
    tonStars.push({ x: tonCX + Math.cos(ang) * rad, y: tonCY + Math.sin(ang) * rad, b: 0.08 + (i % 6) * 0.06 });
  }
  function drawTON618(prog) {
    tonCtx.clearRect(0, 0, tonW, tonH);
    tonCtx.fillStyle = '#000005';
    tonCtx.fillRect(0, 0, tonW, tonH);
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, tonMWR, 0, Math.PI * 2);
    tonCtx.strokeStyle = 'rgba(255,220,80,0.55)';
    tonCtx.lineWidth = 1.5;
    tonCtx.setLineDash([5, 10]);
    tonCtx.stroke();
    tonCtx.setLineDash([]);
    tonCtx.fillStyle = 'rgba(255,220,80,0.7)';
    tonCtx.font = '12px Orbitron, sans-serif';
    tonCtx.textAlign = 'center';
    tonCtx.fillText('MILKY WAY  ⌀ 25cm', tonCX, tonCY - tonMWR - 12);
    tonStars.forEach(function(s) {
      tonCtx.beginPath();
      tonCtx.arc(s.x, s.y, 0.9, 0, Math.PI * 2);
      tonCtx.fillStyle = 'rgba(255,255,255,' + s.b + ')';
      tonCtx.fill();
    });
    if (prog <= 0) return;
    var r = tonMAX * prog;
    var g1 = tonCtx.createRadialGradient(tonCX, tonCY, 0, tonCX, tonCY, r * 4);
    g1.addColorStop(0, 'rgba(255,50,50,0.5)');
    g1.addColorStop(0.4, 'rgba(255,50,50,0.2)');
    g1.addColorStop(1, 'rgba(255,50,50,0)');
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r * 4, 0, Math.PI * 2);
    tonCtx.fillStyle = g1;
    tonCtx.fill();
    var g2 = tonCtx.createRadialGradient(tonCX, tonCY, 0, tonCX, tonCY, r);
    g2.addColorStop(0, '#000000');
    g2.addColorStop(0.8, '#080002');
    g2.addColorStop(1, '#180008');
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r, 0, Math.PI * 2);
    tonCtx.fillStyle = g2;
    tonCtx.fill();
    tonCtx.beginPath();
    tonCtx.arc(tonCX, tonCY, r, 0, Math.PI * 2);
    tonCtx.strokeStyle = 'rgba(255,60,60,' + (0.7 + Math.sin(tonPulse) * 0.3) + ')';
    tonCtx.lineWidth = 2.5;
    tonCtx.shadowColor = '#ff3030';
    tonCtx.shadowBlur = 15;
    tonCtx.stroke();
    tonCtx.shadowBlur = 0;
    if (prog > 0.4) {
      tonCtx.beginPath();
      tonCtx.arc(tonCX, tonCY, r * 1.5, 0, Math.PI * 2);
      tonCtx.strokeStyle = 'rgba(255,140,30,' + ((prog - 0.4) / 0.6 * 0.6) + ')';
      tonCtx.lineWidth = r * 0.35;
      tonCtx.stroke();
    }
    if (prog > 0.3) {
      var lA = Math.min(1, (prog - 0.3) / 0.3);
      tonCtx.fillStyle = 'rgba(255,80,80,' + lA + ')';
      tonCtx.font = '13px Orbitron, sans-serif';
      tonCtx.textAlign = 'center';
      tonCtx.fillText('TON 618', tonCX, tonCY + r + 22);
      tonCtx.fillStyle = 'rgba(255,200,80,' + (lA * 0.8) + ')';
      tonCtx.font = '10px Orbitron, sans-serif';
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
  new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting && !tonSeen) { tonSeen = true; tonGo = true; tonLoop(); }
    });
  }, { threshold: 0.25 }).observe(document.getElementById('anomaly-ton'));
})();

/* ================================
   CANVAS: BOÖTES VOID
================================ */
(function() {
  var voidCanvas = document.getElementById('void-canvas');
  if (!voidCanvas) return;
  var vCtx = voidCanvas.getContext('2d');
  var vW = voidCanvas.offsetWidth || 700;
  var vH = voidCanvas.offsetHeight || 520;
  voidCanvas.width = vW;
  voidCanvas.height = vH;
  var vCX = vW / 2, vCY = vH / 2;
  var vVR = Math.min(vCX, vCY) * 0.58;
  var vGalaxies = [];
  for (var i = 0; i < 320; i++) {
    var a = Math.random() * Math.PI * 2;
    var rad = Math.random() * Math.min(vCX, vCY) * 0.93;
    vGalaxies.push({ x: vCX + Math.cos(a) * rad, y: vCY + Math.sin(a) * rad, sz: Math.random() * 1.8 + 0.3, op: Math.random() * 0.8 + 0.3, inVoid: rad < vVR, idx: i });
  }
  var vProg = 0, vGo = false, vPulse = 0;
  function drawVoid(prog) {
    vCtx.clearRect(0, 0, vW, vH);
    vCtx.fillStyle = '#000005';
    vCtx.fillRect(0, 0, vW, vH);
    var showPhase  = Math.min(1, prog / 0.45);
    var voidReveal = prog > 0.45 ? Math.min(1, (prog - 0.45) / 0.55) : 0;
    vGalaxies.forEach(function(g, idx) {
      var gP = Math.min(1, (showPhase * 320 - idx) / 60);
      if (gP <= 0) return;
      var alpha = g.op * gP;
      if (g.inVoid && g.idx % 3 !== 0) alpha *= (1 - voidReveal);
      if (alpha < 0.02) return;
      vCtx.beginPath();
      vCtx.arc(g.x, g.y, g.sz, 0, Math.PI * 2);
      vCtx.fillStyle = 'rgba(255,255,255,' + alpha + ')';
      vCtx.fill();
      if (g.idx % 7 === 0 && alpha > 0.2) {
        vCtx.beginPath();
        vCtx.arc(g.x, g.y, g.sz * 1.5, 0, Math.PI * 2);
        vCtx.fillStyle = 'rgba(255,220,100,' + (alpha * 0.4) + ')';
        vCtx.fill();
      }
    });
    if (voidReveal > 0) {
      var vR = vVR * voidReveal;
      var vG = vCtx.createRadialGradient(vCX, vCY, vR * 0.5, vCX, vCY, vR * 1.2);
      vG.addColorStop(0, 'rgba(0,0,5,' + (voidReveal * 0.97) + ')');
      vG.addColorStop(0.6, 'rgba(0,0,5,' + (voidReveal * 0.7) + ')');
      vG.addColorStop(1, 'rgba(0,0,5,0)');
      vCtx.beginPath();
      vCtx.arc(vCX, vCY, vR * 1.2, 0, Math.PI * 2);
      vCtx.fillStyle = vG;
      vCtx.fill();
      if (voidReveal > 0.65) {
        var bA = (voidReveal - 0.65) / 0.35;
        vCtx.beginPath();
        vCtx.arc(vCX, vCY, vR, 0, Math.PI * 2);
        vCtx.strokeStyle = 'rgba(200,120,255,' + (bA * 0.55 + Math.sin(vPulse) * 0.12) + ')';
        vCtx.lineWidth = 1.5;
        vCtx.shadowColor = '#cc66ff';
        vCtx.shadowBlur = 10;
        vCtx.stroke();
        vCtx.shadowBlur = 0;
      }
    }
    if (voidReveal > 0.75) {
      var la = (voidReveal - 0.75) / 0.25;
      vCtx.fillStyle = 'rgba(200,130,255,' + la + ')';
      vCtx.font = '13px Orbitron, sans-serif';
      vCtx.textAlign = 'center';
      vCtx.shadowColor = '#cc66ff';
      vCtx.shadowBlur = 8;
      vCtx.fillText('BOÖTES VOID', vCX, vCY);
      vCtx.shadowBlur = 0;
      vCtx.fillStyle = 'rgba(180,100,255,' + (la * 0.8) + ')';
      vCtx.font = '10px Orbitron, sans-serif';
      vCtx.fillText('330 MILLION LIGHT-YEARS OF ALMOST NOTHING', vCX, vCY + 20);
    }
    if (voidReveal > 0.5) {
      var ca = Math.min(1, (voidReveal - 0.5) / 0.3);
      var shown = Math.round(60 + (2000 - 60) * (1 - voidReveal));
      vCtx.fillStyle = 'rgba(255,220,100,' + (ca * 0.9) + ')';
      vCtx.font = '10px Orbitron, sans-serif';
      vCtx.textAlign = 'right';
      vCtx.fillText('expected: ~2,000  |  found: ' + shown, vW - 20, vH - 18);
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
  new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting && !vSeen) { vSeen = true; vGo = true; voidLoop(); }
    });
  }, { threshold: 0.2 }).observe(document.getElementById('anomaly-void'));
})();

/* ================================
   CANVAS: RADAR
================================ */
(function() {
  var rCanvas = document.getElementById('radar-canvas');
  if (!rCanvas) return;
  var rCtx = rCanvas.getContext('2d');
  var rSize = rCanvas.offsetWidth || 480;
  rCanvas.width  = rSize;
  rCanvas.height = rSize;
  var rCX = rSize / 2, rCY = rSize / 2;
  var rR  = rSize / 2 - 20;
  var rAngle = 0, rGo = false;
  var rPoints = [];
  for (var i = 0; i < 65; i++) {
    var a  = Math.random() * Math.PI * 2;
    var r  = Math.random() * rR * 0.88;
    rPoints.push({ x: rCX + Math.cos(a) * r, y: rCY + Math.sin(a) * r, ang: a < 0 ? a + Math.PI * 2 : a, fade: 0, sz: Math.random() * 2.5 + 0.8 });
  }
  function drawRadar() {
    rCtx.clearRect(0, 0, rSize, rSize);
    rCtx.fillStyle = '#000005';
    rCtx.fillRect(0, 0, rSize, rSize);
    for (var i = 1; i <= 4; i++) {
      rCtx.beginPath();
      rCtx.arc(rCX, rCY, (rR / 4) * i, 0, Math.PI * 2);
      rCtx.strokeStyle = i === 4 ? 'rgba(255,220,80,0.55)' : 'rgba(255,220,80,0.12)';
      rCtx.lineWidth = i === 4 ? 2 : 1;
      rCtx.stroke();
    }
    for (var j = 0; j < 4; j++) {
      var lA = (Math.PI / 4) * j;
      rCtx.beginPath();
      rCtx.moveTo(rCX + Math.cos(lA) * rR, rCY + Math.sin(lA) * rR);
      rCtx.lineTo(rCX - Math.cos(lA) * rR, rCY - Math.sin(lA) * rR);
      rCtx.strokeStyle = 'rgba(255,220,80,0.08)';
      rCtx.lineWidth = 1;
      rCtx.stroke();
    }
    rCtx.save();
    rCtx.beginPath();
    rCtx.rect(0, 0, rSize, rSize);
    rCtx.arc(rCX, rCY, rR, 0, Math.PI * 2, true);
    rCtx.fillStyle = 'rgba(0,0,0,0.75)';
    rCtx.fill();
    rCtx.restore();
    rCtx.save();
    rCtx.beginPath();
    rCtx.moveTo(rCX, rCY);
    rCtx.arc(rCX, rCY, rR, rAngle - 0.9, rAngle);
    rCtx.closePath();
    rCtx.fillStyle = 'rgba(255,220,80,0.1)';
    rCtx.fill();
    rCtx.restore();
    rCtx.beginPath();
    rCtx.moveTo(rCX, rCY);
    rCtx.lineTo(rCX + Math.cos(rAngle) * rR, rCY + Math.sin(rAngle) * rR);
    rCtx.strokeStyle = 'rgba(255,220,80,0.85)';
    rCtx.lineWidth = 2;
    rCtx.shadowColor = '#ffdc50';
    rCtx.shadowBlur = 8;
    rCtx.stroke();
    rCtx.shadowBlur = 0;
    rPoints.forEach(function(pt) {
      var diff = rAngle % (Math.PI * 2) - pt.ang;
      if (diff < 0) diff += Math.PI * 2;
      if (diff < 0.18) pt.fade = 1;
      else pt.fade *= 0.983;
      if (pt.fade < 0.02) return;
      rCtx.beginPath();
      rCtx.arc(pt.x, pt.y, pt.sz, 0, Math.PI * 2);
      rCtx.fillStyle = 'rgba(255,220,80,' + pt.fade + ')';
      rCtx.shadowColor = '#ffdc50';
      rCtx.shadowBlur = pt.fade > 0.5 ? 6 : 0;
      rCtx.fill();
      rCtx.shadowBlur = 0;
      if (pt.fade > 0.4) {
        rCtx.beginPath();
        rCtx.arc(pt.x, pt.y, pt.sz * 3.5, 0, Math.PI * 2);
        rCtx.fillStyle = 'rgba(255,220,80,' + (pt.fade * 0.12) + ')';
        rCtx.fill();
      }
    });
    rCtx.beginPath();
    rCtx.arc(rCX, rCY, 5, 0, Math.PI * 2);
    rCtx.fillStyle = '#00ddff';
    rCtx.shadowColor = '#00ddff';
    rCtx.shadowBlur = 14;
    rCtx.fill();
    rCtx.shadowBlur = 0;
    rCtx.fillStyle = 'rgba(0,220,255,0.9)';
    rCtx.font = '10px Orbitron, sans-serif';
    rCtx.textAlign = 'center';
    rCtx.fillText('EARTH', rCX, rCY - 12);
    rCtx.fillStyle = 'rgba(255,220,80,0.65)';
    rCtx.fillText('OBSERVABLE LIMIT', rCX, rCY - rR - 10);
    rCtx.fillStyle = 'rgba(180,140,255,0.6)';
    rCtx.font = '9px Orbitron, sans-serif';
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
  new IntersectionObserver(function(entries) {
    entries.forEach(function(e) {
      if (e.isIntersecting && !rSeen) { rSeen = true; rGo = true; radarLoop(); }
    });
  }, { threshold: 0.25 }).observe(document.getElementById('beyond'));
})();

/* ================================
   MODAL
================================ */
const imgModal     = document.getElementById('img-modal');
const imgModalImg  = document.getElementById('modal-img');
const imgModalCap  = document.getElementById('modal-caption');

function openModal(src, cap) {
  imgModalImg.src         = src;
  imgModalCap.textContent = cap || '';
  imgModal.classList.add('open');
}

function closeModal() {
  imgModal.classList.remove('open');
  setTimeout(() => { imgModalImg.src = ''; }, 350);
}

document.querySelectorAll('.expandable-img').forEach(img => {
  img.addEventListener('click', () => openModal(img.src, img.dataset.caption));
});

document.getElementById('modal-close').addEventListener('click', closeModal);
document.querySelector('.modal-overlay').addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });