(function(){
'use strict';
var $=function(s,p){return (p||document).querySelector(s)}, $$=function(s,p){return Array.prototype.slice.call((p||document).querySelectorAll(s))};
var raiz=document.documentElement, calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, tem='IntersectionObserver' in window;
var trava=function(v){return v<0?0:v>1?1:v};

/* itens aparecem ao entrar na tela, descendo ou subindo, todas as vezes */
if(tem&&!calmo){
  $$('[data-palavras]').forEach(function(h){
    var ps=h.textContent.split(' '); h.textContent=''; h.classList.add('pronto');
    ps.forEach(function(p,i){var s=document.createElement('span');s.className='pl-v';s.textContent=p;s.style.setProperty('--d',(i*.06)+'s');h.append(s,i<ps.length-1?' ':'')});
  });
    var ob=new IntersectionObserver(function(l){l.forEach(function(x){
    var c=x.target.classList;
    c.toggle('on',x.isIntersecting); c.toggle('acima',!x.isIntersecting&&x.boundingClientRect.top<innerHeight/2);
  })},{rootMargin:'0px 0px -7% 0px'});
  requestAnimationFrame(function(){requestAnimationFrame(function(){$$('[data-r],[data-palavras]').forEach(function(x){ob.observe(x)})})});
}

/* brilho que acompanha o mouse */
var br=$('.brilho'), bx=innerWidth/2, by=innerHeight*.35, ax=bx, ay=by, anda=0;
function poeBrilho(){br.style.transform='translate3d('+ax.toFixed(1)+'px,'+ay.toFixed(1)+'px,0)'}
function segue(){ax+=(bx-ax)*.09;ay+=(by-ay)*.09;poeBrilho();anda=Math.abs(bx-ax)+Math.abs(by-ay)>.4?requestAnimationFrame(segue):0}
poeBrilho(); br.classList.add('vivo');
if(!calmo&&matchMedia('(hover:hover)').matches){
  addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;bx=e.clientX;by=e.clientY;if(!anda)anda=requestAnimationFrame(segue)},{passive:true});
}

/* a cor do brilho muda com a parte da pagina */
var parte='inicio';
var vivo=window.Altaris||{}, CORES={cameras:'#c9762f',telao:'#1fa88f',letras:'#1e7bff',luzes:'#4b5bff',musica:'#8a3cff',audio:'#2f9e5b',integracoes:'#4b5bff',automacao:'#c9762f',sessao:'#2f72b2',controller:'#2f6bff',recursos:'#2f72b2',comunidade:'#d9822b'};
function pinta(){raiz.style.setProperty('--luz',parte==='inicio'&&vivo.capaCor||CORES[parte]||'#1e7bff')}
vivo.pinta=pinta;
if(tem){
  var os=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){parte=x.target.id||'inicio';pinta()}})},{rootMargin:'-49% 0px -49% 0px'});
  $$('main>section').forEach(function(s){os.observe(s)});
}

/* movimentos ligados a rolagem */
/* abertura: a imagem do palco diminui ate caber na tela do programa (ou na do celular), que vem junto na mesma escala */
var fx=$('.palco .fixo'), fp=$('.foto-palco'), jan=$('.janela'), fon=$('.fixo>.fone'), txt=$('.ab-texto'), som=$('.ab-sombra'), longe=null;
function capa(h){
  var r=palco.getBoundingClientRect(); if(r.bottom<-h)return;
  var W=fx.clientWidth,H=fx.clientHeight,q=trava(-r.top/Math.max(1,r.height-H)); if(calmo)q=q>.35?1:0;
  var e=trava((q-.03)/.66); e=e*e*(3-2*e);
  var el=jan.offsetWidth?jan:fon, dentro=el===fon?fon.firstElementChild:el, v=el.dataset.alvo.split(' ').map(Number), ox=el===fon?dentro.offsetLeft:0, oy=el===fon?dentro.offsetTop:0;
  var L=el.offsetLeft,T=el.offsetTop, ax=ox+dentro.offsetWidth*v[0],ay=oy+dentro.offsetHeight*v[1],aw=dentro.offsetWidth*v[2],ah=dentro.offsetHeight*v[3];
  /* a tela do programa comeca grande o bastante para cobrir a janela e encolhe; o palco fica sempre exatamente em cima dela */
  var B=fp.offsetWidth,C=fp.offsetHeight,k0=B/aw,k=Math.pow(k0,1-e),z=k0>1.001?(k-1)/(k0-1):0, x=(L+ax)+((W-B)/2-(L+ax))*z, y=(T+ay)+((H-C)*.12-(T+ay))*z, s=k*aw/B;
  fp.style.transform='translate('+x.toFixed(2)+'px,'+y.toFixed(2)+'px) scale('+s.toFixed(5)+')'; fp.style.borderRadius=(el===fon?8*e/s:0).toFixed(1)+'px';
  el.style.transform=e>=1?'':'translate('+(x-L-k*ax).toFixed(2)+'px,'+(y-T-k*ay).toFixed(2)+'px) scale('+k.toFixed(5)+')';
  if(el===jan)fon.style.transform='';
  var o=1-trava(q/.2); txt.style.opacity=o; txt.style.visibility=o?'':'hidden'; txt.style.transform='translateY('+(-(1-o)*60).toFixed(1)+'px)'; som.style.opacity=1-trava((q-.05)/.4);
  palco.classList.toggle('fim',q>.66); 
  if(vivo.capa){var vx=Math.max(0,-x/s/B),vy=Math.max(0,-y/s/C);vivo.capa.recorte=[vx,vy,Math.min(1,(W-x)/s/B)-vx,Math.min(1,(H-y)/s/C)-vy]; if(longe!==(e>.6)){longe=e>.6;vivo.capa.escala(longe?.5:1)}}
}
var topo=$('.topo'), palco=$('.palco'), filas=$$('[data-fila]'), pede=0;
function quadro(){
  pede=0; var h=innerHeight, r;
  topo.classList.toggle('rolou',scrollY>30);
  capa(h);
  if(vivo.celular)vivo.celular(h);
  if(calmo)return;
  filas.forEach(function(x){var b=x.parentNode.getBoundingClientRect(),t=trava((h-b.top)/(h+b.height)),s=x.scrollWidth-innerWidth;x.style.setProperty('--x',(x.dataset.fila<0?-s*(.06+t*.62):-s*(.72-t*.62)).toFixed(1)+'px')});
}
function rola(){if(!pede)pede=requestAnimationFrame(quadro)}
addEventListener('scroll',rola,{passive:true}); addEventListener('resize',rola); addEventListener('load',rola); quadro();

/* no celular, o botao principal leva aos apps */
if(/Android|iPhone|iPad/i.test(navigator.userAgent)){var pr=$('[data-principal]');pr.removeAttribute('data-pc');pr.href='#downloads';pr.textContent='Baixar o app'}

})();
