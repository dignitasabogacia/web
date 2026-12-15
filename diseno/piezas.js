(function () {
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var raiz = document.documentElement;

  document.querySelectorAll('[data-m1w]').forEach(function (el) {
    var palabras = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    palabras.forEach(function (p, i) {
      var s = document.createElement('span');
      s.className = 'pw'; s.style.setProperty('--i', i); s.textContent = p;
      el.appendChild(s); el.appendChild(document.createTextNode(' '));
    });
  });
  var d = document.querySelector('#inicio .marca-d');
  if (d) {
    var t = d.textContent;
    d.setAttribute('aria-label', t); d.textContent = '';
    Array.from(t).forEach(function (c, i) {
      var l = document.createElement('i');
      l.textContent = c; l.setAttribute('aria-hidden', 'true'); l.style.setProperty('--i', i);
      d.appendChild(l);
    });
  }
  raiz.classList.add('mov');

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: 0, rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-a],[data-m1w]').forEach(function (el) { io.observe(el); });

  var movibles = document.querySelectorAll('[data-q]');
  function pintar() {
    var alto = innerHeight;
    movibles.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > alto) return;
      var p = el.classList.contains('hero-torre') ? 0.5 + (-r.top / r.height) / 2 : (alto - r.top) / (alto + r.height);
      el.style.setProperty('--p', Math.max(0, Math.min(1, p)).toFixed(3));
    });
  }
  addEventListener('scroll', pintar, { passive: true });
  pintar();

  var hero = document.getElementById('inicio'), luz = hero && hero.querySelector('.torre-luz');
  if (luz && matchMedia('(hover: hover)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      luz.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      luz.style.setProperty('--my', (e.clientY - r.top) + 'px');
      hero.classList.add('linterna');
    }, { passive: true });
    hero.addEventListener('pointerleave', function () { hero.classList.remove('linterna'); });
  }
})();

(function () {
  var fila = document.querySelector('footer a[aria-label="WhatsApp"]'), flota = document.querySelector('.wa-float');
  if (!fila || !flota) return;
  function acomodar() {
    // se mide la posicion natural del boton (puede estar subido por el aviso de cookies)
    flota.classList.add('encaja'); flota.style.transform = '';
    var r = fila.getBoundingClientRect(), n = flota.getBoundingClientRect();
    var x = r.left + r.width / 2 - (n.left + n.width / 2);
    var y = r.top + r.height / 2 - (n.top + n.height / 2);
    var si = flota.offsetWidth > 0 && r.bottom <= document.documentElement.clientHeight;
    flota.classList.toggle('encaja', si);
    fila.classList.toggle('cedido', si);
    flota.style.transform = si ? 'translate(' + x + 'px,' + y + 'px) scale(' + r.width / flota.offsetWidth + ')' : '';
  }
  addEventListener('scroll', acomodar, { passive: true });
  addEventListener('resize', acomodar);
  acomodar();
})();