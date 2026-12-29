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
  $$('.arquivos li').forEach(function(x,i){x.style.setProperty('--d',(i*.08)+'s')});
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
  $$('.arquivos li').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});
}

/* telao da foto */
var clipes=[['aurora','#1fae8a','O céu anuncia'],['fogo','#ff6a1f','Acende em nós'],['mar','#1fa3d8','Profundo mar'],['trigo','#d99a2b','Meu pastor'],['palco','#7a5cff','Toda a terra'],['neon','#ff4f86','Bem-vindos']];
var n=0, video=$('.telao video'), fotos=$$('.telao img'), paredes=$$('.parede'), prox=$('[data-proxima]'), bp=$('[data-pausa]'), parado=calmo, vendo=false, relogio=0, cor='#1e7bff';
fotos[0].classList.add('some'); paredes[0].classList.add('some');
function troca(par,src){par[0].src=src;var a=par[0],b=par[1];(a.decode?a.decode():Promise.resolve()).catch(function(){}).then(function(){a.classList.remove('some');b.classList.add('some')});par.reverse()}
function toca(){
  clearTimeout(relogio);
  if(parado||!vendo||document.hidden){video.pause();return}
  var u='video/'+clipes[n][0]+'.mp4';
  if(video.getAttribute('src')!==u){video.classList.remove('toca');video.src=u}
  var p=video.play(); if(p&&p.catch)p.catch(function(){});
  relogio=setTimeout(avanca,8000);
}
video.addEventListener('playing',function(){video.classList.add('toca')});
function avanca(){
  n=(n+1)%clipes.length; var c=clipes[n], d=clipes[(n+1)%clipes.length];
  video.classList.remove('toca'); troca(fotos,'img/palco/'+c[0]+'.webp'); troca(paredes,'img/palco/'+c[0]+'-b.webp');
  $('img',prox).src='img/palco/'+d[0]+'-p.webp'; $('b',prox).textContent=d[2];
  pinta(); setTimeout(toca,calmo?0:700);
}
prox.addEventListener('click',avanca);
function estado(){bp.setAttribute('aria-pressed',parado);bp.setAttribute('aria-label',parado?'Ligar o telão':'Pausar o telão')}
bp.addEventListener('click',function(){parado=!parado;estado();toca()}); estado();
document.addEventListener('visibilitychange',toca);

/* a cor do brilho muda com a parte da pagina */
var parte='inicio';
function pinta(){raiz.style.setProperty('--luz',parte==='inicio'?clipes[n][1]:parte==='cameras'?'#c9762f':parte==='luzes'||parte==='controle'?'#4b5bff':'#1e7bff')}
if(tem){
  new IntersectionObserver(function(l){vendo=l[l.length-1].isIntersecting;toca()}).observe($('.palco'));
  var os=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){parte=x.target.id||'inicio';pinta()}})},{rootMargin:'-49% 0px -49% 0px'});
  $$('main>section').forEach(function(s){os.observe(s)});
}

/* movimentos ligados a rolagem */
var topo=$('.topo'), palco=$('.palco'), fp=$('.foto-palco'), pq=$('.proxima'), prog=$('.programa'), passos=$$('.passos li'), filas=$$('[data-fila]'), px=$$('[data-paralaxe],[data-sobe]'), lz=$('.luzes'), larga=matchMedia('(min-width:941px)'), pede=0;
function quadro(){
  pede=0; var h=innerHeight, r;
  topo.classList.toggle('rolou',scrollY>30);
  r=palco.getBoundingClientRect(); var f=trava((h*.55-r.top)/(h*.75));
  fp.style.setProperty('--f',calmo?1:f.toFixed(4)); pq.classList.toggle('on',f>.7);
  if(larga.matches){
    r=prog.getBoundingClientRect(); var i=Math.min(passos.length-1,Math.floor(trava(-r.top/(r.height-h))*passos.length));
    passos.forEach(function(x,k){x.classList.toggle('aqui',k===i);x.classList.toggle('foi',k<i)});
  }
  if(calmo)return;
  filas.forEach(function(x){var b=x.parentNode.getBoundingClientRect(),t=trava((h-b.top)/(h+b.height)),s=x.scrollWidth-innerWidth;x.style.setProperty('--x',(x.dataset.fila<0?-s*(.06+t*.62):-s*(.72-t*.62)).toFixed(1)+'px')});
  px.forEach(function(x){var b=x.parentNode.getBoundingClientRect();x.style.setProperty('--p',trava((h-b.top)/(h+b.height)).toFixed(4))});
  r=lz.getBoundingClientRect(); lz.style.setProperty('--p',trava((h-r.top)/(h+r.height)).toFixed(4));
}
function rola(){if(!pede)pede=requestAnimationFrame(quadro)}
addEventListener('scroll',rola,{passive:true}); addEventListener('resize',rola); addEventListener('load',rola); quadro();
passos.forEach(function(x,k){x.firstElementChild.addEventListener('click',function(){if(!larga.matches)return;var t=prog.getBoundingClientRect(),d=t.height-innerHeight;scrollTo({top:scrollY+t.top+d*(k+.5)/passos.length,behavior:calmo?'auto':'smooth'})})});

/* todas as funcoes */
var dl=$('#tudo');
$('[data-abre]').addEventListener('click',function(){dl.showModal();document.body.style.overflow='hidden'});
dl.addEventListener('close',function(){document.body.style.overflow=''});
$('[data-fecha]').addEventListener('click',function(){dl.close()});
dl.addEventListener('click',function(e){if(e.target===dl)dl.close()});

/* no celular, o botao principal leva aos apps */
if(/Android|iPhone|iPad/i.test(navigator.userAgent)){var pr=$('[data-principal]');pr.removeAttribute('data-pc');pr.href='#baixar';pr.textContent='Baixar o app'}

/* versao mais nova: le os mesmos arquivos que o programa usa para se atualizar.
   Sem resposta, ficam os links escritos na pagina. */
var base='https://raw.githubusercontent.com/Maickson1/altaris-atualiza-es/main/', ver=/^\d+(\.\d+){1,3}$/;
function le(u){return fetch(base+u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function poe(s,t){$$(s).forEach(function(x){x.textContent=t})}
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
