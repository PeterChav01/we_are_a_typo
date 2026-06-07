/* ================================
   SCALE SLIDER
   Comparador interactivo de escalas
   
   Cómo funciona:
   El slider tiene 5 posiciones (0-4).
   Cada posición representa una escala:
   0=Humano, 1=Tierra, 2=Sol, 3=UY Scuti, 4=Vía Láctea
   
   Al mover el slider:
   - La barra de progreso se llena
   - El marker se mueve a la posición
   - El panel de info muestra datos de esa escala
================================ */

const scaleData = [
  {
    label:    'YOU',
    size:     '1.70 m',
    color:    '#c8a96e',
    fact:     'Average human height. You feel large compared to a mouse. You feel small compared to a building. You have no idea what is coming.',
    plane:    null,
    emoji:    '🧍'
  },
  {
    label:    'EARTH',
    size:     '12,742 km diameter',
    color:    '#7b9ea7',
    fact:     '1,043,647 humans stacked to cover the diameter. A plane at 900 km/h takes 44 hours non-stop to circle it once.',
    plane:    '44 hours by plane',
    emoji:    '🌍'
  },
  {
    label:    'THE SUN',
    size:     '1,392,700 km diameter',
    color:    '#f0c040',
    fact:     '109 Earths as diameter. 1.3 million Earths fit in its volume. A plane takes 202 days non-stop to orbit it once.',
    plane:    '202 days by plane',
    emoji:    '☀️'
  },
  {
    label:    'UY SCUTI',
    size:     '2,376,562,800 km diameter',
    color:    '#e05c5c',
    fact:     '1,700 Suns as diameter. 5 billion Suns fit in its volume. Our entire solar system fits inside it. A plane takes 1,146 years to circle it.',
    plane:    '1,146 years by plane',
    emoji:    '🔴'
  },
  {
    label:    'MILKY WAY',
    size:     '100,000 light-years wide',
    color:    '#7b5ea7',
    fact:     'Contains ~400 billion stars. UY Scuti is one of them. A plane would take over 1.1 trillion years to cross it.',
    plane:    '1,199,169,000,000 years by plane',
    emoji:    '🌌'
  }
];

const slider    = document.getElementById('scale-slider');
const fill      = document.getElementById('comparator-fill');
const marker    = document.getElementById('comparator-marker');
const markerLbl = document.getElementById('marker-label');
const infoPanel = document.getElementById('comparator-info');

if (slider && fill && marker && infoPanel) {

  function updateComparator(value) {
    const index   = parseInt(value);
    const data    = scaleData[index];
    const percent = (index / (scaleData.length - 1)) * 100;

    fill.style.width      = percent + '%';
    fill.style.background = `linear-gradient(90deg, #7b5ea7, ${data.color})`;
    marker.style.left     = percent + '%';
    markerLbl.textContent = data.emoji + ' ' + data.label;

    let planeHTML = data.plane
      ? `<div class="comp-plane">✈️ ${data.plane}</div>`
      : '';

    infoPanel.innerHTML = `
      <div class="comp-scale-name" style="color:${data.color}">
        ${data.emoji} ${data.label}
      </div>
      <div class="comp-size">${data.size}</div>
      <div class="comp-fact">${data.fact}</div>
      ${planeHTML}
    `;
  }

  slider.addEventListener('input', (e) => updateComparator(e.target.value));
  updateComparator(0);
}