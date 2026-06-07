/* ================================
   DARK ENERGY CHART
   
   Gráfica circular animada que muestra:
   68% dark energy (púrpura)
   27% dark matter (púrpura oscuro)
   5%  everything else (dorado — se ilumina último)
   
   Cómo funciona:
   Canvas 2D dibuja arcos (arc()).
   La animación incrementa el ángulo
   progresivamente hasta completar
   cada segmento.
   
   El 5% se ilumina con glow al final
   para máximo impacto.
================================ */

const chartCanvas = document.getElementById('dark-chart');

if (chartCanvas) {

  const ctx = chartCanvas.getContext('2d');
  const SIZE = 320;
  chartCanvas.width  = SIZE;
  chartCanvas.height = SIZE;

  const CX     = SIZE / 2;
  const CY     = SIZE / 2;
  const RADIUS = SIZE / 2 - 20;

  const segments = [
    { percent: 68, color: '#7b5ea7', glow: false, label: 'Dark Energy'  },
    { percent: 27, color: '#3d3355', glow: false, label: 'Dark Matter'  },
    { percent: 5,  color: '#c8a96e', glow: true,  label: 'Everything'   }
  ];

  let animProgress = 0;
  let glowPulse    = 0;
  let animStarted  = false;

  function drawChart(progress) {
    ctx.clearRect(0, 0, SIZE, SIZE);

    // Fondo
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(2, 0, 8, 0.8)';
    ctx.fill();

    // Borde
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(200, 169, 110, 0.1)';
    ctx.lineWidth   = 1;
    ctx.stroke();

    let startAngle = -Math.PI / 2;
    let totalDrawn = 0;

    segments.forEach(seg => {
      const segFraction = seg.percent / 100;
      const segProgress = Math.min(
        1, Math.max(0, (progress - totalDrawn) / segFraction)
      );

      if (segProgress > 0) {
        const endAngle = startAngle + (segFraction * segProgress) * Math.PI * 2;

        if (seg.glow && segProgress > 0.5) {
          ctx.shadowColor = '#c8a96e';
          ctx.shadowBlur  = 20 + Math.sin(glowPulse) * 10;
        } else {
          ctx.shadowBlur = 0;
        }

        ctx.beginPath();
        ctx.moveTo(CX, CY);
        ctx.arc(CX, CY, RADIUS, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = seg.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        startAngle = endAngle;
      }

      totalDrawn += segFraction;
    });

    // Dona interior
    ctx.beginPath();
    ctx.arc(CX, CY, RADIUS * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = '#020008';
    ctx.fill();

    // Texto central
    if (progress >= 0.95) {
      const alpha = Math.min(1, (progress - 0.95) / 0.05);
      ctx.globalAlpha = alpha;
      ctx.fillStyle   = '#c8a96e';
      ctx.font        = `bold ${SIZE * 0.12}px Orbitron, sans-serif`;
      ctx.textAlign   = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('5%', CX, CY - SIZE * 0.04);
      ctx.fillStyle = 'rgba(212, 207, 199, 0.6)';
      ctx.font      = `${SIZE * 0.055}px Orbitron, sans-serif`;
      ctx.fillText('of everything', CX, CY + SIZE * 0.08);
      ctx.globalAlpha = 1;
    }
  }

  function animLoop() {
    if (!animStarted) return;
    if (animProgress < 1) animProgress += 0.004;
    glowPulse += 0.05;
    drawChart(Math.min(animProgress, 1));
    requestAnimationFrame(animLoop);
  }

  drawChart(0);

  let chartStarted = false;
  new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !chartStarted) {
        chartStarted = true;
        animStarted  = true;
        animLoop();
      }
    });
  }, { threshold: 0.4 }).observe(document.getElementById('dark-universe'));
}
