(function () {
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var barra = document.querySelector('.barra-cta'), cinta = document.querySelector('.cinta'), reloj = document.querySelector('.reloj');
  var escena = document.querySelector('.h-esc');

  function alBajar() {
    if (barra) barra.classList.toggle('ver', scrollY > innerHeight * 0.7);
    if (quieto) { if (reloj) reloj.style.setProperty('--g', 96); return; }
    if (cinta) cinta.style.setProperty('--c', Math.max(0, Math.min(1400, (innerHeight - cinta.getBoundingClientRect().top) * 0.7)));
    if (reloj) {
      var p = (innerHeight - reloj.getBoundingClientRect().top) / (innerHeight * 0.7);
      reloj.style.setProperty('--g', Math.max(0, Math.min(1, p)) * 96); // 46 de 48 horas
    }
  }
  addEventListener('scroll', alBajar, { passive: true });
  alBajar();
  if (quieto || !escena) return;

  var f = document.createElement('div');
  f.className = 'franjas';
  f.setAttribute('aria-hidden', 'true');
  for (var i = 0; i < 5; i++) { var s = document.createElement('i'); s.style.setProperty('--i', i); f.appendChild(s); }
  var luz = document.createElement('div');
  luz.className = 'foco-luz';
  luz.setAttribute('aria-hidden', 'true');
  escena.insertBefore(luz, escena.children[1]);
  escena.appendChild(f);
  setTimeout(function () { f.remove(); }, 1800);

  if (!matchMedia('(pointer: fine)').matches) return;
  escena.addEventListener('pointermove', function (e) {
    var r = escena.getBoundingClientRect();
    luz.style.setProperty('--x', (e.clientX - r.left) + 'px');
    luz.style.setProperty('--y', (e.clientY - r.top) + 'px');
  }, { passive: true });
  document.querySelectorAll('.acc .btn, [data-iman], .btn-g').forEach(function (b) {
    b.addEventListener('pointermove', function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--ix', ((e.clientX - r.left - r.width / 2) * 0.18) + 'px');
      b.style.setProperty('--iy', ((e.clientY - r.top - r.height / 2) * 0.3) + 'px');
    });
    b.addEventListener('pointerleave', function () { b.style.removeProperty('--ix'); b.style.removeProperty('--iy'); });
  });
})();
