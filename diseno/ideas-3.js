/* Ideas de diseño: misma apariencia en todas las páginas. Solo cambia la vista; el texto queda igual. */
(function(){
  var raiz=document.documentElement, main=document.getElementById('main');
  function quieto(){return matchMedia('(prefers-reduced-motion: reduce)').matches}
  function marcar(h){
    if(!h||h.querySelector('.acento'))return;
    var ps=h.querySelectorAll('.p,.pw');
    if(ps.length){ps[ps.length-1].classList.add('acento');return;}
    var t=h.lastChild; while(t&&(t.nodeType!==3||!t.nodeValue.trim()))t=t.previousSibling;
    if(!t)return; var m=t.nodeValue.match(/^([\s\S]*?)(\S+)(\s*)$/); if(!m)return;
    var s=document.createElement('span'); s.className='acento'; s.textContent=m[2];
    t.nodeValue=m[1]; h.insertBefore(s,t.nextSibling); if(m[3])h.insertBefore(document.createTextNode(m[3]),s.nextSibling);
  }
  function numerar(lista){lista.forEach(function(el,i){if(el.querySelector('.num'))return;var n=document.createElement('span');n.className='num';n.setAttribute('aria-hidden','true');n.textContent='('+(i<9?'0':'')+(i+1)+')';el.insertBefore(n,el.firstChild);});}
  function iluminar(its){
    if(its.length<3||quieto())return;
    its.forEach(function(it){it.classList.add('ilum')});
    var pend=false;
    function act(){pend=false;var c=innerHeight*.5,mejor=null,d=1e9;
      its.forEach(function(it){var r=it.getBoundingClientRect(),m=Math.abs(r.top+Math.min(r.height,innerHeight*.6)/2-c);if(m<d){d=m;mejor=it;}});
      var fin=raiz.scrollHeight-innerHeight-scrollY<4;
      its.forEach(function(it){var r=it.getBoundingClientRect();it.classList.toggle('activo',it===mejor||(fin&&r.top<innerHeight));});}
    addEventListener('scroll',function(){if(!pend){pend=true;requestAnimationFrame(act);}},{passive:true}); act();
  }
  function iniciar(){
    raiz.classList.add('ideas');
    var titulos=[];
    if(document.getElementById('inicio')){
      ['.eq-cab h2','#personas .rd-titulo','#empresas .emp-foto h2','#publicaciones h2','#contacto-inicio h2'].forEach(function(q){titulos.push(document.querySelector(q))});
      var l=document.querySelector('#empresas .emp-l'); if(l){l.classList.add('ilumina');iluminar([].slice.call(l.querySelectorAll('.emp-it')));}
    }else if(main){
      var sec=main.querySelectorAll(':scope>section');
      titulos.push(main.querySelector('h1'));
      [].forEach.call(main.querySelectorAll('h2.bloque-t,.bloque-guias h2'),function(h){if(!h.closest('.service-card,.value-card,.tema'))titulos.push(h)});
      if(sec[0]){var e=sec[0].querySelector('span.uppercase,p.uppercase');if(e&&!e.closest('a'))e.classList.add('eti-ideas');}
      // Guías: las 5 secciones numeradas
      [].forEach.call(main.querySelectorAll('article'),function(a){var hs=[].slice.call(a.querySelectorAll(':scope>h2'));if(hs.length>=3)numerar(hs);});
      // Tarjetas de servicio y temas en serie
      var grupos=new Map();
      [].forEach.call(main.querySelectorAll('.service-card,.temas>.tema,.value-card'),function(c){if(c.closest('article'))return;var k=c.parentElement;if(!grupos.has(k))grupos.set(k,[]);grupos.get(k).push(c);});
      grupos.forEach(function(cs){if(cs.length<3)return;numerar(cs.map(function(c){return c.querySelector('h2,h3')||c}));iluminar(cs);});
    }
    titulos=titulos.filter(Boolean); titulos.forEach(marcar);
    var acentos=[].slice.call(document.querySelectorAll('.acento'));
    if(!('IntersectionObserver' in window)||quieto()){acentos.forEach(function(a){a.classList.add('trazo');});return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('trazo');io.unobserve(e.target);}});},{rootMargin:'0px 0px -12% 0px'});
    acentos.forEach(function(a){io.observe(a);});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(iniciar,80);});else setTimeout(iniciar,80);
})();

/* Visor oscuro: abre constancias y certificados sin fondo blanco */
(function(){
  function listo(){
    var enl=document.querySelectorAll('a[data-visor]'); if(!enl.length||typeof HTMLDialogElement==='undefined')return;
    var d=document.createElement('dialog'); d.className='visor'; d.setAttribute('aria-label','Documento');
    d.innerHTML='<div class="visor-caja"><img alt=""><div class="visor-pie"><button type="button" class="visor-x visor-ant" aria-label="Anterior">‹</button><span></span><button type="button" class="visor-x visor-sig" aria-label="Siguiente">›</button><button type="button" class="visor-x visor-cerrar" autofocus>Cerrar</button></div></div>';
    document.body.appendChild(d);
    var img=d.querySelector('img'),cap=d.querySelector('.visor-pie span');
    var lista=[],vistos={};enl.forEach(function(a){var h=a.getAttribute('href');if(!vistos[h]){vistos[h]=1;lista.push(a);}});
    var pos=0;
    function ver(i){pos=(i+lista.length)%lista.length;var a=lista[pos];img.src=a.getAttribute('href');img.alt=a.getAttribute('data-visor');cap.textContent=a.getAttribute('data-visor');}
    var multi=lista.length>1;
    d.querySelector('.visor-ant').style.display=multi?'':'none';d.querySelector('.visor-sig').style.display=multi?'':'none';
    enl.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();ver(lista.indexOf(lista.filter(function(x){return x.getAttribute('href')===a.getAttribute('href');})[0]));d.showModal();});});
    d.querySelector('.visor-ant').addEventListener('click',function(){ver(pos-1);});
    d.querySelector('.visor-sig').addEventListener('click',function(){ver(pos+1);});
    d.querySelector('.visor-cerrar').addEventListener('click',function(){d.close();});
    d.addEventListener('click',function(e){if(e.target===d)d.close();});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',listo);else listo();
})();
