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