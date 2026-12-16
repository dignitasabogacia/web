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

/* Visor oscuro a pantalla completa con zoom (botones, rueda, pellizco y clic) */
(function(){
  function listo(){
    var enl=document.querySelectorAll('a[data-visor]'); if(!enl.length||typeof HTMLDialogElement==='undefined')return;
    var d=document.createElement('dialog'); d.className='visor'; d.setAttribute('aria-label','Documento');
    d.innerHTML='<div class="visor-barra"><span class="visor-cap"></span><div class="visor-bt"><button type="button" class="visor-x visor-ant" aria-label="Anterior">‹</button><button type="button" class="visor-x visor-sig" aria-label="Siguiente">›</button><button type="button" class="visor-x visor-menos" aria-label="Alejar">−</button><button type="button" class="visor-x visor-mas" aria-label="Acercar">+</button><button type="button" class="visor-x visor-aj" aria-label="Ajustar a la pantalla">Ajustar</button><button type="button" class="visor-x visor-cerrar" autofocus>Cerrar</button></div></div><div class="visor-esc"><img alt="" draggable="false"></div><p class="visor-ayuda">Pellizca o usa + y − para ampliar. Toca el documento para acercarlo.</p>';
    document.body.appendChild(d);
    var img=d.querySelector('img'),esc=d.querySelector('.visor-esc'),cap=d.querySelector('.visor-cap');
    var lista=[],vistos={};enl.forEach(function(a){var h=a.getAttribute('href');if(!vistos[h]){vistos[h]=1;lista.push(a);}});
    var pos=0,z=1,base=0;
    function medir(){var r=img.naturalWidth?img.naturalHeight/img.naturalWidth:1.294;var w=esc.clientWidth-16,h=esc.clientHeight-16;base=Math.max(Math.min(w,h/r),Math.min(w,900));}
    function poner(n,cx,cy){
      var antes=img.clientWidth||base,sx=esc.scrollLeft,sy=esc.scrollTop;
      var px=(cx==null?esc.clientWidth/2:cx),py=(cy==null?esc.clientHeight/2:cy);
      var fx=(sx+px-img.offsetLeft)/antes,fy=(sy+py-img.offsetTop)/(antes*(img.naturalHeight/img.naturalWidth||1.294));
      z=Math.max(1,Math.min(4,n));img.style.width=Math.round(base*z)+'px';
      var nw=base*z,nh=nw*(img.naturalHeight/img.naturalWidth||1.294);
      esc.classList.toggle('zoom',z>1.01);
      esc.scrollLeft=fx*nw+img.offsetLeft-px;esc.scrollTop=fy*nh+img.offsetTop-py;
    }
    function ver(i){pos=(i+lista.length)%lista.length;var a=lista[pos];img.onload=function(){medir();poner(1)};img.src=a.getAttribute('href');img.alt=a.getAttribute('data-visor');cap.textContent=a.getAttribute('data-visor');z=1;if(img.complete&&img.naturalWidth){medir();poner(1)}}
    var multi=lista.length>1;
    d.querySelector('.visor-ant').style.display=multi?'':'none';d.querySelector('.visor-sig').style.display=multi?'':'none';
    enl.forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();d.showModal();ver(lista.indexOf(lista.filter(function(x){return x.getAttribute('href')===a.getAttribute('href');})[0]));});});
    d.querySelector('.visor-ant').addEventListener('click',function(){ver(pos-1);});
    d.querySelector('.visor-sig').addEventListener('click',function(){ver(pos+1);});
    d.querySelector('.visor-mas').addEventListener('click',function(){poner(z*1.3)});
    d.querySelector('.visor-menos').addEventListener('click',function(){poner(z/1.3)});
    d.querySelector('.visor-aj').addEventListener('click',function(){poner(1)});
    d.querySelector('.visor-cerrar').addEventListener('click',function(){d.close();});
    esc.addEventListener('click',function(e){if(moved)return;if(e.target===img){var r=esc.getBoundingClientRect();poner(z>1.5?1:2.5,e.clientX-r.left,e.clientY-r.top)}else if(e.target===esc&&z<=1.01)d.close();});
    esc.addEventListener('wheel',function(e){if(e.ctrlKey||e.metaKey){e.preventDefault();var r=esc.getBoundingClientRect();poner(z*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left,e.clientY-r.top)}},{passive:false});
    var moved=false,dist=0,z0=1,ar=false,sx0=0,sy0=0,scx=0,scy=0;
    esc.addEventListener('touchstart',function(e){moved=false;if(e.touches.length===2){dist=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);z0=z}},{passive:true});
    esc.addEventListener('touchmove',function(e){if(e.touches.length===2&&dist){e.preventDefault();moved=true;var n=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);var r=esc.getBoundingClientRect();poner(z0*n/dist,(e.touches[0].clientX+e.touches[1].clientX)/2-r.left,(e.touches[0].clientY+e.touches[1].clientY)/2-r.top)}else moved=true},{passive:false});
    esc.addEventListener('touchend',function(e){if(e.touches.length<2)dist=0;setTimeout(function(){moved=false},60)});
    esc.addEventListener('mousedown',function(e){if(z<=1.01)return;ar=true;moved=false;sx0=e.clientX;sy0=e.clientY;scx=esc.scrollLeft;scy=esc.scrollTop});
    window.addEventListener('mousemove',function(e){if(!ar)return;if(Math.abs(e.clientX-sx0)+Math.abs(e.clientY-sy0)>4)moved=true;esc.scrollLeft=scx-(e.clientX-sx0);esc.scrollTop=scy-(e.clientY-sy0)});
    window.addEventListener('mouseup',function(){ar=false;setTimeout(function(){moved=false},60)});
    d.addEventListener('keydown',function(e){if(e.key==='+'||e.key==='=')poner(z*1.3);else if(e.key==='-')poner(z/1.3);else if(e.key==='0')poner(1);else if(e.key==='ArrowRight'&&z<=1.01)ver(pos+1);else if(e.key==='ArrowLeft'&&z<=1.01)ver(pos-1)});
    window.addEventListener('resize',function(){if(d.open){medir();poner(z)}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',listo);else listo();
})();
