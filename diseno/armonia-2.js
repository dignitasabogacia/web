/* Armonia: las mismas transiciones de la portada en las paginas interiores */
(function(){
  var raiz=document.documentElement;
  raiz.classList.add('arm');
  if(document.querySelector('link[href*="interior-oscuro"]'))raiz.classList.add('arm-osc');
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  raiz.classList.add('mo');
  var main=document.getElementById('main'); if(!main)return;
  var lim=function(v){return v<0?0:v>1?1:v};
  var titulos=[].slice.call(main.querySelectorAll('h1,h2')).filter(function(h){return !h.closest('summary')&&!h.querySelector('a,img')}).map(function(el){
    el.setAttribute('data-palabras','');
    var t=el.textContent.trim().split(/\s+/); el.setAttribute('aria-label',el.textContent.trim()); el.textContent='';
    var ps=t.map(function(p,i){var s=document.createElement('span');s.className='p';s.setAttribute('aria-hidden','true');s.textContent=p;if(i)el.appendChild(document.createTextNode(' '));el.appendChild(s);return s});
    return {el:el,ps:ps};
  });
  var sel='p,ul,ol,details,.tema,.service-card,.value-card,.cta-action,.contacto-guia,.guia-texto,.respuesta-corta,.prueba-guia,img';
  var items=[].slice.call(main.querySelectorAll(sel)).filter(function(el){
    if(el.closest('[data-arm]'))return false;
    if(el.matches('img')&&!el.closest('.service-card,.value-card'))return false;
    return !el.closest('summary,nav');
  });
  items.forEach(function(el){el.setAttribute('data-arm','')});
  /* Un recuadro se mueve completo: lo que va dentro (párrafos, botones) no se anima por separado, así nunca se encima con su botón */
  items=items.filter(function(el){var f=el.parentElement&&el.parentElement.closest('[data-arm]');if(f){el.removeAttribute('data-arm');return false}return true});
  var pend=false;
  function pintar(){
    pend=false;
    var vh=innerHeight, fin=raiz.scrollHeight-vh-scrollY;
    items.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top>vh*1.3||r.bottom<-vh*.3)return;
      var p=fin<4?1:lim((vh*.98-r.top)/(vh*.42)); p=Math.round(p*1000)/1000;
      if(el._p!==p){el._p=p;el.style.setProperty('--p',p)}
    });
    titulos.forEach(function(t){
      var r=t.el.getBoundingClientRect();
      if(r.top>vh||r.bottom<0&&t.hecho)return;
      var n=Math.ceil(lim((vh*.98-r.top)/(vh*.24))*t.ps.length);
      t.ps.forEach(function(s,i){s.classList.toggle('on',i<n)});
      t.hecho=n===t.ps.length;
    });
  }
  function pedir(){if(!pend){pend=true;requestAnimationFrame(pintar)}}
  addEventListener('scroll',pedir,{passive:true}); addEventListener('resize',pedir); addEventListener('load',pintar);
  pintar();
})();
