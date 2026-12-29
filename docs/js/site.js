(function(){
'use strict';
var $=function(s,p){return (p||document).querySelector(s)}, $$=function(s,p){return Array.prototype.slice.call((p||document).querySelectorAll(s))};
var raiz=document.documentElement, calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
if(/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent)) raiz.classList.add('celular');

/* menu */
var topo=$('.topo'), bm=$('.abre-menu');
function rola(){topo.classList.toggle('rolou',scrollY>30)}
addEventListener('scroll',rola,{passive:true}); rola();
function menu(v){topo.classList.toggle('aberto',v);bm.setAttribute('aria-expanded',v)}
bm.addEventListener('click',function(){menu(!topo.classList.contains('aberto'))});
$$('.topo a').forEach(function(a){a.addEventListener('click',function(){menu(false)})});
addEventListener('keydown',function(e){if(e.key==='Escape'&&topo.classList.contains('aberto')){menu(false);bm.focus()}});
if('IntersectionObserver' in window){
  var links={}; $$('.topo nav a').forEach(function(a){links[a.hash.slice(1)]=a});
  var ob=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){$$('.topo nav a').forEach(function(a){a.classList.remove('aqui')});if(links[x.target.id])links[x.target.id].classList.add('aqui')}})},{rootMargin:'-45% 0px -50% 0px'});
  $$('main section[id]').forEach(function(s){ob.observe(s)});
}

/* telao da capa */
var video=$('#telao-video'), foto=$('#telao-foto'), bp=$('[data-parar]'), clipe='aurora', parado=calmo, visivel=true;
function toca(){
  if(parado||!visivel||document.hidden){video.pause();return}
  var u='video/'+clipe+'.mp4';
  if(video.getAttribute('src')!==u){video.classList.remove('toca');video.src=u}
  var p=video.play(); if(p&&p.catch)p.catch(function(){});
}
video.addEventListener('playing',function(){video.classList.add('toca')});
function troca(b){
  clipe=b.dataset.clipe; raiz.style.setProperty('--luz',b.dataset.cor);
  $$('[data-clipe]').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
  video.classList.remove('toca'); foto.src='img/palco/'+clipe+'.webp'; toca();
}
$$('[data-clipe]').forEach(function(b){b.addEventListener('click',function(){troca(b)})});
function estado(){bp.textContent=parado?'Ligar o movimento':'Pausar o movimento';bp.setAttribute('aria-pressed',parado);raiz.classList.toggle('quieto',parado)}
bp.addEventListener('click',function(){parado=!parado;estado();toca()});
if('IntersectionObserver' in window)new IntersectionObserver(function(l){visivel=l[l.length-1].isIntersecting;toca()}).observe($('.capa'));
document.addEventListener('visibilitychange',toca);
estado(); toca();

/* mesa de corte */
var mesa=$('#mesa'), a=$('#ar-a'), b=$('#ar-b'), janela=$('#ar-janela'), quadro=$('.quadro'), atual='2', antes='1';
function corta(n){
  if(n===atual)return;
  var bt=$('[data-cam="'+n+'"]',mesa); if(!bt)return;
  antes=atual; atual=n;
  b.src='img/cam/'+n+'.webp'; b.alt='Câmera no ar'; a.alt=''; b.style.opacity=1; a.style.opacity=0;
  var t=a;a=b;b=t; janela.src='img/cam/'+antes+'.webp';
  $$('[data-cam]',mesa).forEach(function(x){x.setAttribute('aria-pressed',x===bt)});
  $('#nome-ar').textContent=$('span',bt).textContent.slice(2);
}
$$('[data-cam]',mesa).forEach(function(x){if(!x.hasAttribute('aria-pressed'))x.setAttribute('aria-pressed','false');x.addEventListener('click',function(){corta(x.dataset.cam)})});
mesa.addEventListener('keydown',function(e){if(/^[1-6]$/.test(e.key))corta(e.key)});
$$('[data-liga]',mesa).forEach(function(x){x.addEventListener('click',function(){
  var v=x.getAttribute('aria-pressed')!=='true'; x.setAttribute('aria-pressed',v);
  if(x.dataset.liga==='letreiro')$('#letreiro').classList.toggle('fora',!v);
  if(x.dataset.liga==='janela')janela.hidden=!v;
  if(x.dataset.liga==='preta')quadro.classList.toggle('preta',v);
})});

/* murais */
$$('[data-mostra]').forEach(function(x){x.addEventListener('click',function(){
  var m=document.getElementById(x.dataset.mostra), t=x.dataset.t||(x.dataset.t=x.textContent), v=m.classList.toggle('tudo-aberto');
  x.textContent=v?'Mostrar menos':t; if(!v)m.scrollIntoView({block:'start'});
})});

/* abas */
var abas=$$('[role=tab]');
function aba(t,foco){abas.forEach(function(x){var s=x===t;x.setAttribute('aria-selected',s);x.tabIndex=s?0:-1;document.getElementById(x.getAttribute('aria-controls')).hidden=!s});if(foco)t.focus()}
abas.forEach(function(t,i){
  t.addEventListener('click',function(){aba(t)});
  t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();aba(abas[(i+d+abas.length)%abas.length],true)}});
});

/* luz */
var fl=$('#foto-luz');
$$('[data-luz]').forEach(function(x){x.addEventListener('click',function(){
  $$('[data-luz]').forEach(function(y){y.setAttribute('aria-pressed',y===x)});
  var n='img/telas/'+x.dataset.luz; fl.srcset=n+'-m.webp 960w, '+n+'.webp 1920w'; fl.src=n+'.webp';
})});

/* ampliar telas */
var lupa=$('#lupa'), li=$('img',lupa);
if(lupa.showModal){
  $$('.tela img').forEach(function(i){
    i.tabIndex=0; i.setAttribute('role','button'); i.setAttribute('aria-label','Ampliar: '+i.alt);
    function abre(){li.src=i.getAttribute('src');li.alt=i.alt;lupa.showModal();var c=$('div',lupa);c.scrollLeft=(c.scrollWidth-c.clientWidth)/2}
    i.addEventListener('click',abre);
    i.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();abre()}});
  });
  $('[data-fecha]',lupa).addEventListener('click',function(){lupa.close()});
  lupa.addEventListener('click',function(e){if(e.target!==$('[data-fecha]',lupa))lupa.close()});
}

/* versao mais nova: le os mesmos arquivos que o programa usa para se atualizar.
   Sem resposta, ficam os links escritos na pagina. */
var base='https://raw.githubusercontent.com/Maickson1/altaris-atualiza-es/main/';
function le(u){return fetch(base+u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function poe(s,t){$$(s).forEach(function(x){x.textContent=t})}
var ver=/^\d+(\.\d+){1,3}$/;
if(window.fetch){
  le('altaris-atualizacao.json').then(function(m){
    if(!ver.test(m.version))return;
    poe('[data-pc-versao]',m.version);
    $$('[data-pc]').forEach(function(x){x.href=base+'versoes/ALTARIS-Instalador-'+m.version+'.exe'});
    $$('[data-pc-zip]').forEach(function(x){x.href='https://github.com/Maickson1/altaris-atualiza-es/raw/main/versoes/ALTARIS-Instalador-'+m.version+'.zip'});
  }).catch(function(){});
  le('apps/versoes.json').then(function(m){
    if(m.altaris&&ver.test(m.altaris.versionName))poe('[data-cam-versao]',m.altaris.versionName);
    if(m.controller&&ver.test(m.controller.versionName))poe('[data-ctl-versao]',m.controller.versionName);
  }).catch(function(){});
}
})();
