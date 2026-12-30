/* Funcoes por aba, comunidade, busca, contagem e os detalhes do site. */
(function(){
'use strict';
var $=function(s,p){return (p||document).querySelector(s)}, $$=function(s,p){return Array.prototype.slice.call((p||document).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, suave=calmo?'auto':'smooth';
var clica=function(id){var t=document.getElementById(id);if(t&&t.getAttribute('aria-selected')!=='true')t.click()};
var marca=function(l,x){l.forEach(function(y){y.setAttribute('aria-pressed',y===x)})};
var quando=function(el,f,o){if('IntersectionObserver' in window)new IntersectionObserver(function(l){f(l[l.length-1].isIntersecting)},o||{}).observe(el);else f(true)};
var A=window.Altaris=window.Altaris||{};

/* ---------------------------------------------------------------- funcoes */
var dados=JSON.parse($('#fn-dados').textContent), nomes={}, W=1920, H=1036;
var fn=$('#recursos'), tela=$('.fn-tela',fn), mundo=$('.fn-mundo',fn), anel=$('.fn-anel',fn), diz=$('.fn-pe b',fn), frase=$('.fn-pe span',fn), bi=$('[data-inteira]',fn), bts=$$('[data-fn]',fn);
$$('.fn-abas [role=tab]',fn).forEach(function(t){nomes[t.id.slice(3)]=t.textContent.trim()});
var ab='projecao', n=0, inteira=false, mao=calmo, vis=false, relogio=0, vez=0, TEMPO=6500;
function camera(){
  var c=inteira?[0,0,W,H]:dados[ab][n][3], w=tela.clientWidth, h=tela.clientHeight, k=w/W, r=dados[ab][n][4], s, lw, lh;
  if(w<620&&!inteira){lw=Math.max(r[2]*1.12,c[2]*.58);lh=Math.max(r[3]*1.12,c[3]*.58);c=[r[0]+r[2]/2-lw/2,r[1]+r[3]/2-lh/2,lw,lh]} /* no celular chega mais perto */
  s=Math.min(w/(c[2]*k),h/(c[3]*k));
  s=Math.max(s,Math.min(1,h/(H*k)));
  var l=W*k*s, a=H*k*s, x=w/2-(c[0]+c[2]/2)*k*s, y=h/2-(c[1]+c[3]/2)*k*s;
  x=l<=w?(w-l)/2:Math.min(0,Math.max(w-l,x)); y=a<=h?(h-a)/2:Math.min(0,Math.max(h-a,y));
  mundo.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) scale('+s.toFixed(4)+')'; mundo.style.setProperty('--s',Math.max(s,.4).toFixed(3));
}
function endereco(d){return 'img/funcoes/'+d[0]+'.webp'}
function relogioNovo(){
  clearTimeout(relogio); bts.forEach(function(b){b.style.setProperty('--p',0);b.style.removeProperty('transition');if(b.anda){b.anda.cancel();b.anda=null}});
  if(mao||!vis)return; var b=bts.filter(function(b){return b.dataset.fn===ab+':'+n})[0];
  if(b.animate)b.anda=b.animate([{'--p':0},{'--p':1}],{duration:TEMPO});
  relogio=setTimeout(function(){passo(1,true)},TEMPO);
}
function mostra(a,i,sozinho){
  if(!sozinho)mao=true; ab=a;n=i; var d=dados[a][i], eu=++vez, u=endereco(d), velha=$('img:last-of-type',mundo);
  marca(bts,bts.filter(function(b){return b.dataset.fn===a+':'+i})[0]); diz.textContent=d[1];frase.textContent=d[2];
  anel.classList.remove('on');
  function pronta(im){
    if(eu!==vez)return; $$('img',mundo).forEach(function(x){if(x!==im&&x!==velha)x.remove()});
    if(im!==velha){im.className='entra';mundo.insertBefore(im,anel);im.offsetWidth;im.className='';setTimeout(function(){if(eu===vez&&velha.parentNode)velha.remove()},520)}
    var r=d[4];
    setTimeout(function(){if(eu!==vez)return;anel.style.cssText='left:'+r[0]/W*100+'%;top:'+r[1]/H*100+'%;width:'+r[2]/W*100+'%;height:'+r[3]/H*100+'%';anel.classList.toggle('claro',!!d[5]);camera();anel.offsetWidth;anel.classList.add('on')},im===velha?0:180);
    var p=dados[a][(i+1)%dados[a].length]; new Image().src=endereco(p); relogioNovo();
  }
  if(velha.getAttribute('src')===u)return pronta(velha);
  var im=new Image();im.width=W;im.height=H;im.alt='Tela do ALTARIS: '+d[1]+'. '+d[2];im.src=u;
  (im.decode?im.decode():new Promise(function(ok){im.onload=ok})).then(function(){pronta(im)},function(){pronta(im)});
}
function passo(q,sozinho){var l=dados[ab],i=n+q;
  if(i>=l.length||i<0){var ks=Object.keys(dados),k=(ks.indexOf(ab)+q+ks.length)%ks.length;ab=ks[k];n=q>0?0:dados[ab].length-1;trocaAba=true;clica('fa-'+ab);trocaAba=false;mostra(ab,n,sozinho)}
  else mostra(ab,i,sozinho)}
var trocaAba=false;
$('.fn-abas',fn).addEventListener('aba',function(){if(trocaAba)return;var t=$('.fn-abas [aria-selected=true]',fn);t.scrollIntoView&&$('.fn-abas',fn).scrollTo({left:t.offsetLeft-30,behavior:suave});mostra(t.id.slice(3),0)});
bts.forEach(function(b){b.addEventListener('click',function(){var p=b.dataset.fn.split(':');mostra(p[0],+p[1])})});
$$('[data-passo]',fn).forEach(function(b){b.addEventListener('click',function(){passo(+b.dataset.passo)})});
function alterna(){inteira=!inteira;mao=true;relogioNovo();bi.setAttribute('aria-pressed',inteira);tela.classList.toggle('inteira',inteira);camera()}
bi.addEventListener('click',alterna); tela.addEventListener('click',alterna);
var x0=null;tela.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});tela.addEventListener('touchend',function(e){if(x0==null)return;var d=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(d)>50)passo(d<0?1:-1)},{passive:true});
addEventListener('resize',camera); camera();
var primeira=true; quando(fn,function(v){vis=v;if(v&&primeira){primeira=false;if(!vez)mostra(ab,n,true)}else relogioNovo()},{threshold:.25});
A.funcao=function(a,i){trocaAba=true;clica('fa-'+a);trocaAba=false;primeira=false;mostra(a,i||0);fn.scrollIntoView({behavior:suave})};

/* ---------------------------------------------------------------- comunidade */
(function(){
  var s=$('#comunidade'), im=$('.cm-tela img',s), v=$('.cm-tela video',s), tema=$('.cm-tema',s), le=$('.cm-letra',s), cx=$('.cm-escreva',s), tx=$('#cm-texto'), cs=$$('.cm-c',s), vis=false, atual='video:lanternas', tr=0;
  function video(id){v.classList.remove('on');im.src='img/comunidade/'+id+'.webp';v.poster='';if(calmo)return;v.src='video/com/'+id+'.mp4';if(vis){var q=v.play();if(q&&q.catch)q.catch(function(){})}}
  v.addEventListener('playing',function(){v.classList.add('on')});
  function letra(h,f,c){le.classList.remove('on');clearTimeout(tr);tr=setTimeout(function(){le.className='cm-letra '+(c||'');le.style.fontFamily=f||'';if(h===null)le.textContent=tx.value||' ';else le.innerHTML=h;le.offsetWidth;le.classList.add('on')},calmo?0:220)}
  function escolhe(b){
    var p=b.dataset.cm.split(':'); atual=b.dataset.cm; marca(cs,b); s.dataset.tipo=p[0]; s.toggleAttribute('data-palavra',!!b.closest('#cp-p')); cx.hidden=p[0]!=='fonte';
    if(p[0]==='video'){le.classList.remove('on');clearTimeout(tr);video(p[1]);return}
    v.pause();
    if(p[0]==='tema'){tema.className='cm-tema tema-'+p[1];letra('Grande é o Senhor<br>e mui digno de louvor','','t-'+p[1])}
    else if(p[0]==='fonte'){tema.className='cm-tema tema-centro';letra(null,"'"+p[1]+"'")}
    else{tema.className='cm-tema t-seu';letra('Seu '+p[1]+'<br>pode estar aqui','')}
  }
  cs.forEach(function(b){b.addEventListener('click',function(){escolhe(b)})});
  tx.addEventListener('input',function(){le.textContent=tx.value||' '});
  $('.cm-abas',s).addEventListener('aba',function(){var p=$('.cm-fila:not([hidden])',s);p.scrollLeft=0;escolhe($('.cm-c',p))});
  quando(s,function(x){vis=x;if(s.dataset.tipo!=='video')return;if(!x){v.pause();return}if(calmo)return;if(!v.getAttribute('src'))video(atual.split(':')[1]);else{var q=v.play();if(q&&q.catch)q.catch(function(){})}},{rootMargin:'100px'});
})();

/* ---------------------------------------------------------------- contagem para o domingo */
(function(){
  var bx=$('.conta'), se=$('#conta-h'), vis=false, id=0, ns={}; $$('[data-n]',bx).forEach(function(b){ns[b.dataset.n]=$$('i',b)});
  try{var g=localStorage.getItem('altaris-hora');if(g&&$('option[value="'+g+'"]',se))se.value=g}catch(e){}
  function alvo(a){var m=+se.value,d=new Date(a);d.setDate(d.getDate()+(7-d.getDay())%7);d.setHours(Math.floor(m/60),m%60,0,0);if(d<=a)d.setDate(d.getDate()+7);return d}
  function poe(q,x){x=(x<10?'0':'')+x;ns[q].forEach(function(i,k){if(i.textContent!==x[k]){i.textContent=x[k];if(!calmo){i.classList.remove('vira');i.offsetWidth;i.classList.add('vira')}}})}
  function bate(){clearTimeout(id);var a=new Date(),f=Math.max(0,Math.floor((alvo(a)-a)/1000));poe('d',Math.floor(f/86400));poe('h',Math.floor(f/3600)%24);poe('m',Math.floor(f/60)%60);poe('s',f%60);if(vis&&!document.hidden)id=setTimeout(bate,1000-Date.now()%1000+5)}
  se.addEventListener('change',function(){try{localStorage.setItem('altaris-hora',se.value)}catch(e){}bate()});
  document.addEventListener('visibilitychange',bate); bate(); quando(bx,function(v){vis=v;bate()});
})();

/* painel de lampadas do fim: a pessoa escreve nele e o mouse acende as lampadas */
(function(){
  var cx=$('.letreiro-fim'), cv=$('canvas',cx), g=cv.getContext('2d'), campo=$('#painel-nome');
  var P=10, C=0, L=0, dpr=1, W=0, H=0, anda=0, ult=0, ligado=false, rx=-99, ry=-99, forca=0, ondas=[];
  var baixo=document.createElement('canvas'), b=baixo.getContext('2d'), faixa=document.createElement('canvas'), f=faixa.getContext('2d'), pontos=document.createElement('canvas');
  var guarda='';try{guarda=localStorage.getItem('altaris-painel')||''}catch(e){}
  campo.value=guarda;
  function texto(){
    var t=(campo.value.trim()||'ALTARIS').toUpperCase(), h=Math.round(L*.66), fo=h/.73+'px Anton, Impact, sans-serif', larg;
    f.font=fo;larg=Math.ceil(f.measureText(t).width);
    faixa.width=larg+Math.round(L*.62);faixa.height=L;f.font=fo;f.fillStyle='#fff';f.textBaseline='alphabetic';f.fillText(t,0,Math.round((L+h)/2));
    cv.setAttribute('aria-label','Painel de lâmpadas com o texto '+t);
  }
  function mede(){
    W=cx.clientWidth;H=cx.clientHeight;if(!W)return;dpr=Math.min(devicePixelRatio||1,2);
    P=W<700?7:W<1300?9:11;C=Math.ceil(W/P)+1;L=Math.ceil(H/P);
    cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);baixo.width=C;baixo.height=L;
    var q=Math.round(P*dpr), m=document.createElement('canvas'), k=m.getContext('2d');m.width=m.height=q;
    k.beginPath();k.arc(q/2,q/2,q*.37,0,7);k.fill();
    pontos.width=C*q;pontos.height=L*q;k=pontos.getContext('2d');k.fillStyle=k.createPattern(m,'repeat');k.fillRect(0,0,C*q,L*q);
    texto();desenha(0);
  }
  function desenha(t){
    var x, d, i, o, gr;
    b.globalCompositeOperation='source-over';b.clearRect(0,0,C,L);
    var ini=C>faixa.width?(C-faixa.width+L*.62)/2:0;
    for(x=(ini-anda)%faixa.width-faixa.width;x<C;x+=faixa.width)b.drawImage(faixa,x,0);
    b.globalCompositeOperation='source-in';o=(t*.03)%1;gr=b.createLinearGradient(-o*C,0,(2-o)*C,L*.6);
    for(i=0;i<=10;i++)gr.addColorStop(i/10,['#19b4ff','#5b6bff','#b05cff','#ff8a3d','#ffd9a0'][i%5]);
    b.fillStyle=gr;b.fillRect(0,0,C,L);
    b.globalCompositeOperation='lighter';
    if(forca>.01){gr=b.createRadialGradient(rx/P,ry/P,0,rx/P,ry/P,L*.42);gr.addColorStop(0,'rgba(120,190,255,'+.62*forca+')');gr.addColorStop(1,'rgba(60,90,255,0)');b.fillStyle=gr;b.fillRect(0,0,C,L)}
    ondas=ondas.filter(function(w){d=t-w.t;if(d>1.6||d<0)return false;b.strokeStyle='rgba(255,196,120,'+(1-d/1.6)*.9+')';b.lineWidth=2.4;b.beginPath();b.arc(w.x/P,w.y/P,1+d*L*1.1,0,7);b.stroke();return true});
    b.globalCompositeOperation='destination-over';b.fillStyle='#17191d';b.fillRect(0,0,C,L);
    var q=Math.round(P*dpr), lw=C*q, lh=L*q;
    g.globalCompositeOperation='source-over';g.clearRect(0,0,cv.width,cv.height);
    g.imageSmoothingEnabled=false;g.drawImage(baixo,0,0,lw,lh);
    g.globalCompositeOperation='destination-in';g.drawImage(pontos,0,0);
    g.globalCompositeOperation='lighter';g.imageSmoothingEnabled=true;g.globalAlpha=.34;g.drawImage(baixo,0,0,lw,lh);g.globalAlpha=1;
  }
  function roda(ms){if(!ligado)return;var t=ms/1000, dt=Math.min(.05,t-ult);ult=t;if(!calmo)anda=(anda+dt*L*.3)%faixa.width;forca+=((rx>-50?1:0)-forca)*.12;desenha(t);requestAnimationFrame(roda)}
  quando(cx,function(v){if(v&&!ligado&&!calmo){ligado=true;requestAnimationFrame(roda)}else if(!v)ligado=false},{rootMargin:'100px'});
  cx.addEventListener('pointermove',function(e){var r=cx.getBoundingClientRect();rx=e.clientX-r.left;ry=e.clientY-r.top});
  cx.addEventListener('pointerleave',function(){rx=ry=-99});
  cx.addEventListener('pointerdown',function(e){var r=cx.getBoundingClientRect();if(!calmo)ondas.push({x:e.clientX-r.left,y:e.clientY-r.top,t:performance.now()/1000})});
  campo.addEventListener('input',function(){anda=0;texto();if(!ligado)desenha(0);try{localStorage.setItem('altaris-painel',campo.value)}catch(e){}});
  addEventListener('resize',mede);mede();
  if(document.fonts&&document.fonts.load)document.fonts.load('40px Anton').then(mede,function(){});
})();

/* ---------------------------------------------------------------- busca, blackout e titulo de espera */
var dl=$('#busca'), ci=$('#bs-texto'), ls=$('#bs-lista'), esc=$('.escuro'), itens=[], res=[], sel=0, antes=null;
var limpa=function(t){return t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()};
var vai=function(id){return function(){$(id).scrollIntoView({behavior:suave})}};
[['Baixar o ALTARIS','#downloads','download instalar windows android apk'],['Recursos','#recursos','tudo funcoes'],['Vários computadores','#sessao','sessao pcs rede'],['Blending de projetores','#blending','juncao emenda dois tres projetor'],['Câmeras no celular','#cameras','app altaris'],['Telão ao vivo','#telao','projetor fundos'],['Mixer de áudio','#audio','som ganho mudo atraso'],['Luzes','#luzes','iluminacao dmx efeitos'],['Integrações de luz','#integracoes','enttec open dmx art-net sacn'],['Automação','#automacao','macros'],['Altaris Controller','#controller','celular controle remoto'],['Comunidade','#comunidade','temas fontes fundos enviar'],['Como funciona','#como-funciona','wifi rede internet'],['Requisitos do sistema','#requisitos','windows android processador memoria'],['Atualizações','#atualizacoes','historico versoes mudancas'],['Suporte','#suporte','ajuda manual duvidas']].forEach(function(x){itens.push({n:x[0],g:'Ir para',b:limpa(x[0]+' '+x[2]),f:vai(x[1])})});
Object.keys(dados).forEach(function(a){dados[a].forEach(function(d,i){itens.push({n:d[1],g:nomes[a],b:limpa(d[1]+' '+d[2]+' '+nomes[a]),f:function(){A.funcao(a,i)}})})});
itens.push({n:'Apagar as luzes do site',g:'Tecla B',b:'apagar as luzes do site blackout escuro',f:function(){apaga(true)}});
function lista(){
  var q=limpa(ci.value).split(/\s+/).filter(Boolean); res=itens.filter(function(i){return q.every(function(p){return i.b.indexOf(p)>=0})});
  if(q.length)res.sort(function(a,b){return (limpa(b.n).indexOf(q[0])===0)-(limpa(a.n).indexOf(q[0])===0)}); sel=0; ls.textContent='';
  res.forEach(function(r,k){var li=document.createElement('li'),g=document.createElement('small');li.id='bs-'+k;li.setAttribute('role','option');li.append(r.n);g.textContent=r.g;li.append(g);li.addEventListener('click',function(){usa(k)});li.addEventListener('pointermove',function(){if(sel!==k){sel=k;pinta(true)}});ls.append(li)});
  if(!res.length){var li=document.createElement('li');li.className='nada';li.textContent='Nada encontrado. Tente outra palavra.';ls.append(li)}
  pinta();
}
function pinta(quieto){$$('[role=option]',ls).forEach(function(l,k){l.setAttribute('aria-selected',k===sel);if(k===sel&&!quieto)l.scrollIntoView({block:'nearest'})});ci.setAttribute('aria-activedescendant',res.length?'bs-'+sel:'')}
function usa(k){var r=res[k];if(!r)return;dl.close();r.f()}
function abre(){if(dl.open)return;ci.value='';dl.showModal();lista();(matchMedia('(hover:none)').matches?$('[data-fecha]'):ci).focus()}
$$('[data-busca]').forEach(function(b){b.addEventListener('click',abre)}); $('[data-fecha]').addEventListener('click',function(){dl.close()});
dl.addEventListener('click',function(e){if(e.target===dl)dl.close()}); ci.addEventListener('input',lista);
ci.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(res.length){sel=(sel+(e.key==='ArrowDown'?1:-1)+res.length)%res.length;pinta()}}else if(e.key==='Enter'){e.preventDefault();usa(sel)}});
function apaga(v){if(v===!esc.hidden)return;esc.hidden=!v;if(v){antes=document.activeElement;$('button',esc).focus({preventScroll:true})}else if(antes&&antes.focus)antes.focus({preventScroll:true})}
esc.addEventListener('click',function(){apaga(false)}); $('[data-escuro]').addEventListener('click',function(){apaga(true)});
addEventListener('keydown',function(e){
  if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&!e.altKey&&e.key.toLowerCase()==='k'){e.preventDefault();if(esc.hidden)abre();return}
  if(!esc.hidden){if(e.key==='Escape'||e.key.toLowerCase()==='b'){e.preventDefault();apaga(false)}else if(e.key==='Tab')e.preventDefault();return}
  if(dl.open||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test((e.target||{}).tagName||''))return;
  if(e.key.toLowerCase()==='b')apaga(true);
});
var titulo=document.title; document.addEventListener('visibilitychange',function(){document.title=document.hidden?'Voltamos já | ALTARIS':titulo});

/* ---------------------------------------------------------------- fader: mostra e muda a parte da pagina */
(function(){
  var f=$('.fader'), t=$('.fd-trilho',f), b=$('.fd-botao',f), nome=$('span',b), some=0, arrasta=false;
  var secs=[['#inicio','Início'],['#sessao','Vários PCs'],['#blending','Blending'],['#recursos','Recursos'],['#telao','Telão'],['#letras','Letras'],['#cameras','Câmeras'],['#audio','Áudio'],['#luzes','Luzes'],['#musica','Música'],['#automacao','Automação'],['#controller','Controller'],['#comunidade','Comunidade'],['#como-funciona','Como funciona'],['#requisitos','Requisitos'],['#downloads','Downloads'],['#atualizacoes','Atualizações'],['#suporte','Suporte']].map(function(x){return {e:$(x[0]),n:x[1],i:t.appendChild(document.createElement('i'))}});
  function mede(){var m=document.documentElement.scrollHeight-innerHeight;secs.forEach(function(s){s.y=Math.min(m,s.e.getBoundingClientRect().top+scrollY);s.i.style.top=s.y/m*100+'%'});return m}
  function poe(){var m=document.documentElement.scrollHeight-innerHeight,a=secs[0];b.style.transform='translateY('+(scrollY/m*f.clientHeight).toFixed(1)+'px)';f.classList.toggle('on',scrollY>innerHeight*.5);secs.forEach(function(s){if(s.e.getBoundingClientRect().top<innerHeight*.5)a=s});if(nome.textContent!==a.n)nome.textContent=a.n}
  function puxa(e){var r=f.getBoundingClientRect();scrollTo({top:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))*(document.documentElement.scrollHeight-innerHeight),behavior:'instant'})}
  f.addEventListener('pointerdown',function(e){arrasta=true;f.setPointerCapture(e.pointerId);f.classList.add('mexe');e.preventDefault();puxa(e)});
  f.addEventListener('pointermove',function(e){if(arrasta)puxa(e)});
  ['pointerup','pointercancel'].forEach(function(n){f.addEventListener(n,function(){arrasta=false;f.classList.remove('mexe')})});
  addEventListener('scroll',function(){if(!some)some=requestAnimationFrame(function(){some=0;poe()})},{passive:true}); addEventListener('resize',function(){mede();poe()}); addEventListener('load',function(){mede();poe()});
  if('ResizeObserver' in window)new ResizeObserver(mede).observe(document.body); mede();poe();
})();
})();
