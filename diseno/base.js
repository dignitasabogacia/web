/* Propuesta m3: movimiento ligado al desplazamiento, resenas y Facebook. */
(function(){
  var raiz=document.documentElement;
  var calma=matchMedia('(prefers-reduced-motion: reduce)');
  var ancha=matchMedia('(min-width: 1000px) and (min-height: 640px)');
  var $=function(s){return document.querySelector(s)}, $$=function(s){return [].slice.call(document.querySelectorAll(s))};
  var lim=function(v){return v<0?0:v>1?1:v};

  /* Resenas */
  var rv=$('#resenas'), pista=$('.res-g'), barra=$('.rv-barra i'), recorrido=0;
  function paso(){var c=pista.querySelector('.res');return c?c.getBoundingClientRect().width+20:320}
  function mover(d){
    var suave=calma.matches?'auto':'smooth';
    if(false) window.scrollBy({top:d*paso(),behavior:suave});
    else pista.scrollBy({left:d*paso(),behavior:suave});
  }
  $('.res-prev').addEventListener('click',function(){mover(-1)});
  $('.res-next').addEventListener('click',function(){mover(1)});

  /* Facebook: solo carga con el boton o si ya se aceptaron las cookies */
  var fbBtn=$('#fbCargar'), fbHecho=false;
  function cargarFacebook(){
    if(fbHecho)return; fbHecho=true;
    var m=$('#fbMarco'); m.hidden=false;
    var w=Math.max(280,Math.min(500,Math.round(m.clientWidth||500)));
    var f=document.createElement('iframe');
    f.title='Publicaciones de Dígnitas Abogacía en Facebook';
    f.src='https://www.facebook.com/plugins/page.php?href='+encodeURIComponent('https://www.facebook.com/DignitasAbogacia')+'&tabs=timeline&width='+w+'&height='+(matchMedia('(max-width:767px)').matches?420:600)+'&small_header=true&adapt_container_width=true&hide_cover=false&show_facepile=false';
    f.setAttribute('allow','encrypted-media');
    m.appendChild(f);
    /* Si el navegador bloquea Facebook, el boton pasa a abrir la pagina de Facebook directamente */
    fbBtn.textContent='Abrir nuestra página de Facebook';
    fbBtn.onclick=function(){window.open('https://www.facebook.com/DignitasAbogacia','_blank','noopener')};
  }
  function vigilar(){
    if(fbHecho||!('IntersectionObserver' in window))return;
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){cargarFacebook();io.disconnect()}})},{rootMargin:'300px 0px'});
    io.observe($('#publicaciones'));
  }
  fbBtn.addEventListener('click',cargarFacebook);
  try{if(localStorage.getItem('dignitas_consentimiento_cookies')==='aceptadas')vigilar()}catch(e){}
  var ac=$('#cookieAceptar'); if(ac)ac.addEventListener('click',vigilar);

  if(calma.matches){raiz.classList.remove('mo','pin');return}

  /* Letras de la portada y palabras de los titulos */
  $$('[data-letras]').forEach(function(el){
    var t=el.textContent; el.setAttribute('aria-label',t); el.textContent='';
    t.split('').forEach(function(c,i){var s=document.createElement('span');s.className='l';s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);s.textContent=c;el.appendChild(s)});
  });
  var titulos=$$('[data-palabras]').map(function(el){
    var t=el.textContent.trim().split(/\s+/); el.textContent='';
    var ps=t.map(function(p,i){var s=document.createElement('span');s.className='p';s.textContent=p;if(i)el.appendChild(document.createTextNode(' '));el.appendChild(s);return s});
    return {el:el,ps:ps};
  });

  var items=$$('[data-p]'), casos=$$('.caso'), portada=$('#inicio'), pendiente=false;

  function medir(){
    raiz.classList.remove('pin');
    if(false){
      recorrido=Math.max(0,pista.scrollWidth-raiz.clientWidth);
      rv.style.height=(window.innerHeight+recorrido)+'px';
    }else{rv.style.height='';pista.style.transform='';recorrido=0}
    pintar();
  }

  function pintar(){
    pendiente=false;
    var vh=window.innerHeight, fin=raiz.scrollHeight-vh-window.scrollY;
    items.forEach(function(el){
      var r=el.getBoundingClientRect();
      if(r.top>vh*1.3||r.bottom<-vh*.3){ if(r.bottom<0&&el._p!==1){el._p=1;el.style.setProperty('--p',1)} return }
      var tipo=el.getAttribute('data-p'), p;
      if(tipo==='pin') p=lim(-r.top/Math.max(1,r.height-(raiz.classList.contains('pin')?vh:0)));
      else if(tipo==='through') p=lim((vh-r.top)/(vh+r.height));
      else p=fin<4?1:lim((vh*.98-r.top)/(vh*.42));
      p=Math.round(p*1000)/1000;
      if(el._p!==p){el._p=p;el.style.setProperty('--p',p)}
    });
    portada.firstElementChild.classList.toggle('fase2',(portada._p||0)>.4);

    titulos.forEach(function(t){
      var r=t.el.getBoundingClientRect();
      if(r.top>vh||r.bottom<0&&t.hecho)return;
      var n=Math.ceil(lim((vh*.98-r.top)/(vh*.24))*t.ps.length);
      t.ps.forEach(function(s,i){s.classList.toggle('on',i<n)});
      t.hecho=n===t.ps.length;
    });

    if(recorrido){
      var q=lim(-rv.getBoundingClientRect().top/recorrido);
      pista.style.transform='translate3d('+(-q*recorrido)+'px,0,0)';
      barra.style.transform='scaleX('+q+')';
    }

    for(var i=0;i<casos.length-1;i++){
      var a=casos[i].getBoundingClientRect(), b=casos[i+1].getBoundingClientRect();
      casos[i].style.setProperty('--c',lim(1-(b.top-a.top-18)/a.height).toFixed(3));
    }
  }
  function pedir(){if(!pendiente){pendiente=true;requestAnimationFrame(pintar)}}
  window.addEventListener('scroll',pedir,{passive:true});
  window.addEventListener('resize',medir);
  window.addEventListener('load',medir);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(medir);
  medir();
})();
