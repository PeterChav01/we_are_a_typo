/* ================================
   KARDASHEV PROGRESS BAR
   
   Cómo funciona:
   Al hacer scroll hasta la sección,
   ScrollTrigger dispara la animación.
   
   Los segmentos se iluminan uno por uno
   de izquierda a derecha.
   
   El marker de la humanidad viaja
   desde 0 hasta la posición 0.73
   (entre el segmento 0 y el I).
================================ */

var kSegments = document.querySelectorAll('.k-segment');

if (kSegments.length) {
  var kAnimated = false;

  function animateKardashevBar() {
    // Solo iluminar el primer segmento al 73%
    if (kSegments[0]) {
      kSegments[0].classList.add('active');
      kSegments[0].querySelector('.k-fill').style.background =
        'linear-gradient(90deg, #7b5ea7 73%, rgba(200,169,110,0.08) 73%)';
    }
    // Añadir label de humanidad dentro del segmento
    var label = document.createElement('div');
    label.style.cssText = [
      'position:absolute',
      'bottom:-22px',
      'left:73%',
      'transform:translateX(-50%)',
      'font-family:Orbitron,sans-serif',
      'font-size:0.55rem',
      'color:#e05c5c',
      'white-space:nowrap',
      'letter-spacing:0.1em'
    ].join(';');
    label.textContent = '▲ 0.73';
    kSegments[0].style.position = 'relative';
    kSegments[0].appendChild(label);
  }

  new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting && !kAnimated) {
        kAnimated = true;
        animateKardashevBar();
      }
    });
  }, { threshold: 0.3 }).observe(document.getElementById('kardashev'));
}

