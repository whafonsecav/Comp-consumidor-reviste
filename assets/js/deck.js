/* ═══════════════════════════════════════════════════════════════
   RE-VISTE · Navegación del deck
   Scroll-snap vertical + teclado + puntos + guion + impresión
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var deck    = document.getElementById('deck');
  var nav     = document.getElementById('nav');
  var slides  = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  if (!deck || !slides.length) return;

  var current = 0;

  /* ─── Puntos de navegación ─── */
  var dots = slides.map(function (slide, i) {
    var b = document.createElement('button');
    b.className = 'nav__dot';
    b.type = 'button';
    b.setAttribute('aria-label', 'Ir a la lámina ' + (i + 1));
    b.setAttribute('aria-current', i === 0 ? 'true' : 'false');
    b.addEventListener('click', function () { go(i); });
    nav.appendChild(b);
    return b;
  });

  function setCurrent(i) {
    if (i === current) return;
    current = i;
    dots.forEach(function (d, j) {
      d.setAttribute('aria-current', j === i ? 'true' : 'false');
    });
  }

  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    slides[i].scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start'
    });
    setCurrent(i);
  }

  /* ─── Lámina visible ─── */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.5) {
          setCurrent(slides.indexOf(e.target));
        }
      });
    }, { root: null, threshold: [0.5] });
    slides.forEach(function (s) { io.observe(s); });
  }

  /* ─── Teclado ─── */
  document.addEventListener('keydown', function (e) {
    if (e.target.closest('button, input, textarea, select')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    switch (e.key) {
      case 'ArrowDown': case 'ArrowRight': case 'PageDown': case ' ':
        e.preventDefault(); go(current + 1); break;
      case 'ArrowUp': case 'ArrowLeft': case 'PageUp':
        e.preventDefault(); go(current - 1); break;
      case 'Home':
        e.preventDefault(); go(0); break;
      case 'End':
        e.preventDefault(); go(slides.length - 1); break;
      case 'g': case 'G':
        toggleScript(); break;
      default:
        if (/^[1-9]$/.test(e.key)) { e.preventDefault(); go(parseInt(e.key, 10) - 1); }
    }
  });

  /* ─── Guion del presentador ─── */
  var btnScript = document.getElementById('btn-script');

  function toggleScript() {
    var hidden = document.body.classList.toggle('no-script');
    btnScript.setAttribute('aria-pressed', hidden ? 'false' : 'true');
    try { localStorage.setItem('reviste:script', hidden ? '0' : '1'); } catch (err) { /* sin storage */ }
  }

  try {
    if (localStorage.getItem('reviste:script') === '0') {
      document.body.classList.add('no-script');
      btnScript.setAttribute('aria-pressed', 'false');
    }
  } catch (err) { /* sin storage */ }

  btnScript.addEventListener('click', toggleScript);

  /* ─── Imprimir / PDF ─── */
  document.getElementById('btn-print').addEventListener('click', function () {
    window.print();
  });

  /* ─── Gesto táctil ───
     En pantallas pequeñas las láminas densas son más altas que el visor y el
     usuario necesita desplazarse DENTRO de ellas. Un gesto propio que salta de
     lámina competiría con ese scroll, así que aquí manda el nativo + snap.
     El atajo por gesto queda solo para punteros grandes sin teclado. */
  var esTactilPequeno = window.matchMedia('(max-width:900px),(max-height:560px)').matches;
  if (!esTactilPequeno) {
    var y0 = null;
    deck.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
    deck.addEventListener('touchend', function (e) {
      if (y0 === null) return;
      var dy = y0 - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 70) go(current + (dy > 0 ? 1 : -1));
      y0 = null;
    }, { passive: true });
  }

  deck.focus({ preventScroll: true });
})();
