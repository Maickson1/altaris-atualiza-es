/* Reformulacao: menu, abertura, mixer de audio, automacao, app, requisitos, como funciona, downloads e historico.
   Cada parte so roda se a pagina tiver o elemento dela, porque suporte.html e atualizacoes.html usam este mesmo arquivo. */
(function(){
'use strict';
var $=function(s,p){return (p||document).querySelector(s)}, $$=function(s,p){return Array.prototype.slice.call((p||document).querySelectorAll(s))};
var calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, suave=calmo?'auto':'smooth';
var marca=function(l,x){l.forEach(function(y){y.setAttribute('aria-pressed',y===x)})};
var quando=function(el,f,o){if('IntersectionObserver' in window)new IntersectionObserver(function(l){f(l[l.length-1].isIntersecting)},o||{}).observe(el);else f(true)};
/* barra de progresso de um item (variavel --p) */
function corre(el,ms){if(el.anda){el.anda.cancel();el.anda=null}if(ms&&el.animate)el.anda=el.animate([{'--p':0},{'--p':1}],{duration:ms})}

/* ---------------------------------------------------------------- menu do celular e parte atual */
(function(){
  var b=$('[data-menu]'), m=$('#menu'); if(!b)return;
  function abre(v){m.hidden=!v;b.setAttribute('aria-expanded',v);b.setAttribute('aria-label',v?'Fechar o menu':'Abrir o menu');document.documentElement.style.overflow=v?'hidden':''}
  b.addEventListener('click',function(){abre(m.hidden)});
  m.addEventListener('click',function(e){if(e.target.closest('a'))abre(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!m.hidden){abre(false);b.focus()}});
  matchMedia('(min-width:941px)').addEventListener('change',function(){abre(false)});
  $$('.marca').forEach(function(a){if(a.getAttribute('href')==='#inicio')a.addEventListener('click',function(e){e.preventDefault();scrollTo({top:0,behavior:suave})})});
  /* marca no topo a parte que esta na tela */
  var ls=$$('.topo nav a, .doc-n a').filter(function(a){return a.getAttribute('href')[0]==='#'}), ps=ls.map(function(a){return $(a.getAttribute('href'))}), pede=0;
  function ve(){pede=0;var k=-1;ps.forEach(function(p,i){if(p&&p.getBoundingClientRect().top<innerHeight*.4)k=i});
    var fim=$('#comunidade');if(fim&&k===1&&fim.getBoundingClientRect().top<innerHeight*.4)k=-1; /* entre o Controller e os requisitos */
    ls.forEach(function(a,i){a.classList.toggle('aqui',i===k);if(i===k)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')})}
  addEventListener('scroll',function(){if(!pede)pede=requestAnimationFrame(ve)},{passive:true});ve();
})();

/* ---------------------------------------------------------------- blending: sem ele, todo projetor repete a imagem inteira, lado a lado.
   Com ele, cada um mostra o seu pedaco, eles se sobrepoem e a luz dos dois se soma na emenda. k vai de 0 (repetida) a 1 (uma so) */
(function(){
  var s=$('#blending'); if(!s)return;
  var tela=$('.bl-tela',s), cs=$$('canvas',tela), pj=$$('.bl-prj',s), cena=$('.bl-cena',s), bs=$$('[data-bl]',s), ps=$$('[data-prj]',s), r=$('#bl-larg'), out=$('output',s), diz=$('.bl-diz',s);
  var W=1500,H=500, o=document.createElement('canvas'), x=o.getContext('2d'), u=document.createElement('canvas'), y=u.getContext('2d'), g=document.createElement('canvas'), F=window.AltarisFundos, f=null, img=null, n=2, larg=.15, k=0, alvo=0, mao=false, vis=false, id=0, t=6, ult=0, ap=0, VAO=.012;
  if(innerWidth<=760){W=1050;g.width=640}else g.width=900; o.width=W;o.height=u.height=H;g.height=Math.round(g.width*H/W);
  try{f=F&&F.Fundo(g)}catch(e){} if(!f){img=new Image();img.onload=function(){desenha()};img.src='img/fundos/aurora.webp'}
  function frase(c,w,px){c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=px*.18;c.font='600 '+px+'px Hanken,sans-serif';c.fillText('Santo é o Senhor',w/2,H*.53);c.shadowBlur=0}
  function fundo(c,w){ /* enche w x H sem esticar */
    var b=f?g:img; if(!b||!f&&!b.naturalWidth)return; var bw=f?g.width:b.naturalWidth, bh=f?g.height:b.naturalHeight, e=Math.max(w/bw,H/bh); c.drawImage(b,(bw-w/e)/2,(bh-H/e)/2,w/e,H/e,0,0,w,H)}
  function desenha(){
    if(f)f.desenha({tipo:'aurora',cor1:'#1fd8a4',cor2:'#3a6bff',part:.35,palavra:'SANTO'},t);
    var q=k*k*(3-2*k), e=larg*q, v=VAO*(1-q), p=(1-(n-1)*v)/(n-(n-1)*e), w=Math.round(p*W), px=W>1100?128:112;
    if(k>0){fundo(x,W);frase(x,W,px)}
    if(k<1){if(u.width!==w)u.width=w;fundo(y,w);frase(y,w,Math.round(Math.min(px,w*.112)))}
    var a=(e*100).toFixed(2)+'%', d=((1-e)*100).toFixed(2)+'%';
    for(var i=0;i<n;i++){
      var c=cs[i], l=i*(p*(1-e)+v), z=c.getContext('2d'); if(c.width!==w||c.height!==H){c.width=w;c.height=H}
      if(k<1){z.globalAlpha=1;z.drawImage(u,0,0)} if(k>0){z.globalAlpha=q;z.drawImage(o,Math.round(l*W),0,w,H,0,0,w,H)}
      c.style.left=pj[i].style.left=l*100+'%'; c.style.width=pj[i].style.width=p*100+'%';
      c.style.webkitMaskImage=c.style.maskImage=e<.001?'none':'linear-gradient(90deg,'+(i?'transparent,#000 '+a:'#000 0,#000 '+a)+','+(i<n-1?'#000 '+d+',transparent':'#000 '+d+',#000')+')';
    }
  }
  function arruma(){
    cena.dataset.n=n; cena.classList.toggle('liga',!!alvo); cs.forEach(function(c,i){c.hidden=pj[i].hidden=i>=n});
    out.textContent=Math.round(larg*100)+'%'; r.disabled=!alvo; diz.textContent=alvo?(n===2?'Os dois':'Os três')+' projetores formam uma imagem só.':'Cada projetor repete a imagem inteira.';
    marca(bs,bs[alvo]); marca(ps,ps[n-2]); if(calmo)k=alvo; desenha();
  }
  function passo(q){id=0;if(!vis||document.hidden)return;if(q-ult>(k===alvo?32:12)){var dt=Math.min(.1,(q-ult)/1000);t+=dt*.8;ult=q;k=k<alvo?Math.min(alvo,k+dt/1.1):Math.max(alvo,k-dt/1.1);desenha()}if(!calmo)id=requestAnimationFrame(passo)}
  bs.forEach(function(b,i){b.addEventListener('click',function(){mao=true;clearTimeout(ap);alvo=i;arruma()})});
  ps.forEach(function(b,i){b.addEventListener('click',function(){mao=true;n=i+2;arruma()})});
  r.addEventListener('input',function(){larg=r.value/100;r.style.setProperty('--v',(r.value-5)/25*100+'%');arruma()});
  arruma(); if(document.fonts)document.fonts.load('600 128px Hanken').then(desenha);
  quando(tela,function(v){vis=v;if(v&&!id){ult=0;id=requestAnimationFrame(passo)}clearTimeout(ap);if(v&&!mao)ap=setTimeout(function(){alvo=1;arruma()},2800)},{threshold:.4});
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&vis&&!id)id=requestAnimationFrame(passo)});
})();

/* ---------------------------------------------------------------- mixer de audio que funciona */
(function(){
  var s=$('#audio'); if(!s)return;
  var mx=$('.mx',s), toca=$('#mx-toca'), vai=$$('.mx-vai b',s), dica=$('.mx-dica',s), linha=$('.mx-linha',s), som=$('.mx-som',s), ms=$$('[data-ms]',s), CERTO=200;
  var C=$$('.mx-canal',s).map(function(el){return {el:el,cv:$('canvas',el),db:$('output',el),r:$('input',el),mudo:$('.bp',el),pico:$('.mx-pico',el),v:[-60,-60],p:[-60,-60],t:[0,0]}});
  var ctx=null, fonte=null, ga, gb, aa, ab, atr, tocando=false, vis=false, ult=0, buf=new Float32Array(1024), atraso=0;
  var lin=function(d){return d<=-60?0:Math.pow(10,d/20)}, dbs=function(d){return d<=-60?'sem som':(d>0?'+':'')+d.toFixed(1).replace('.',',')+' dB'};
  function fator(c){return c.mudo.getAttribute('aria-pressed')==='true'?0:lin(+c.r.value)}
  function aplica(){C.forEach(function(c){c.r.style.setProperty('--v',(+c.r.value+60)/72*100+'%');c.db.textContent=c.mudo.getAttribute('aria-pressed')==='true'?'mudo':dbs(+c.r.value)});if(ctx){ga.gain.setTargetAtTime(fator(C[0]),ctx.currentTime,.02);gb.gain.setTargetAtTime(fator(C[1]),ctx.currentTime,.02)}}
  C.forEach(function(c){c.r.addEventListener('input',aplica);c.r.addEventListener('dblclick',function(){c.r.value=0;aplica()});c.mudo.addEventListener('click',function(){c.mudo.setAttribute('aria-pressed',c.mudo.getAttribute('aria-pressed')!=='true');aplica()});c.pico.addEventListener('click',function(){c.pico.classList.remove('on')})});
  function monta(){
    ctx=new (window.AudioContext||window.webkitAudioContext)(); fonte=new Audio('som/louvor.mp3'); fonte.loop=true;
    var f=ctx.createMediaElementSource(fonte); ga=ctx.createGain(); gb=ctx.createGain(); atr=ctx.createDelay(1); aa=dois(); ab=dois();
    f.connect(ga); ga.connect(aa.e); ga.connect(atr); atr.connect(gb); gb.connect(ab.e); gb.connect(ctx.destination); atr.delayTime.value=atraso/1000; aplica();
  }
  function dois(){var e=ctx.createChannelSplitter(2), l=[0,1].map(function(i){var a=ctx.createAnalyser();a.fftSize=1024;e.connect(a,i);return a});return {e:e,l:l}}
  function liga(v){
    tocando=v; toca.setAttribute('aria-pressed',v); toca.textContent=v?'Parar':'Tocar';
    if(v){try{if(!ctx)monta();ctx.resume();var p=fonte.play();if(p&&p.catch)p.catch(function(){liga(false)});
      var fv=$('.filme video');if(fv&&!fv.muted&&$('#som'))$('#som').click()}catch(e){tocando=false;toca.textContent='Tocar'}}
    else if(fonte)fonte.pause();
  }
  toca.addEventListener('click',function(){liga(!tocando)});
  window.addEventListener('altaris-som',function(){if(tocando)liga(false)});
  function nivel(a){a.getFloatTimeDomainData(buf);var m=0,i;for(i=0;i<buf.length;i++)m=Math.max(m,Math.abs(buf[i]));return m>0?20*Math.log10(m):-60}
  /* sem tocar, os medidores seguem uma batida simulada, para mostrar o que os botoes fazem */
  function faz(t,i){var b=Math.pow(1-(t*1.6%1),2)*.55+.22+.1*Math.sin(t*3.1+i*1.3)*Math.sin(t*1.7);return 20*Math.log10(Math.max(.001,b*.7))}
  function desenha(c){
    var g=c.cv.getContext('2d'), W=c.cv.width, H=c.cv.height, x=function(d){return (Math.max(-60,Math.min(6,d))+60)/66*W}, h=H/2-3;
    g.clearRect(0,0,W,H);
    [0,1].forEach(function(i){var y=i*(h+6), k=x(c.v[i]); g.fillStyle='#26292e';g.fillRect(0,y,W,h);
      [[-60,-12,'#3a9c55'],[-12,-4,'#d9b23c'],[-4,6,'#d6403a']].forEach(function(z){var a=x(z[0]),b=Math.min(k,x(z[1]));if(b>a){g.fillStyle=z[2];g.fillRect(a,y,b-a,h)}});
      g.fillStyle='#e9edf2';g.fillRect(Math.min(W-3,x(c.p[i])),y,3,h)});
    g.fillStyle='rgba(12,13,15,.55)';for(var q=0;q<W;q+=14)g.fillRect(q,0,2,H);
  }
  function quadro(ms_){
    if(!vis)return; var t=ms_/1000, dt=Math.min(.1,t-ult); ult=t;
    C.forEach(function(c,k){[0,1].forEach(function(i){
      var d; if(tocando)d=nivel((k?ab:aa).l[i]); else{var f=fator(C[0])*(k?fator(C[1]):1);d=f?faz(t-(k?atraso/1000:0),i)+20*Math.log10(f):-60}
      c.v[i]=d>c.v[i]?d:Math.max(-60,c.v[i]-42*dt); if(d>c.p[i]||t-c.t[i]>1.3){c.p[i]=Math.max(-60,d);c.t[i]=t} if(d>=0)c.pico.classList.add('on')});desenha(c)});
    var on=Math.max(C[1].v[0],C[1].v[1])>-46; vai.forEach(function(b){b.classList.toggle('on',on)});
    if(!calmo||tocando)requestAnimationFrame(quadro);
  }
  quando(mx,function(v){if(v&&!vis){vis=true;requestAnimationFrame(quadro)}else if(!v){vis=false;if(tocando)liga(false)}});
  /* atraso: a onda anda ate encaixar com a imagem */
  var ondas='';for(var i=0;i<4;i++)for(var j=-9;j<=9;j++){var al=Math.max(5,(1-Math.abs(j)/10)*(28+20*Math.cos(j*2.1)));ondas+='<rect x="'+(i*200+100+j*5)+'" y="'+(28-al/2)+'" width="2.6" height="'+al+'" rx="1.3"/>'}
  som.innerHTML='<svg viewBox="0 0 800 56" preserveAspectRatio="none" width="100%" height="100%" fill="#6cb8ff">'+ondas+'</svg>';
  function poeAtraso(v){atraso=v;if(atr)atr.delayTime.setTargetAtTime(v/1000,ctx.currentTime,.03);
    som.style.transform='translateX('+(-12.5-(CERTO-v)/100*2.6)+'%)'; linha.parentNode.classList.toggle('encaixou',v===CERTO);
    dica.textContent=v===CERTO?'Encaixou: a voz e a boca estão juntas.':v<CERTO?'O som chegou antes da imagem. Aumente o atraso.':'Agora o som está atrasado. Diminua um pouco.'}
  $('.mx-img',s).style.transform='translateX(-12.5%)'; poeAtraso(0);
  ms.forEach(function(b){b.addEventListener('click',function(){marca(ms,b);poeAtraso(+b.dataset.ms)})}); aplica();
})();

/* ---------------------------------------------------------------- automacao: os blocos acendem em ordem */
(function(){
  var s=$('#automacao'); if(!s)return;
  var au=$('.au',s), bl=$$('.au-blocos li',s), bt=$('#au-toca'), conta=$('.au-conta',s), vez=0, mao=false, TEMPO=[3200,1500,1300,1700,1700,1400];
  function zera(){au.dataset.telao='';au.dataset.luz='';au.dataset.cam='1';au.dataset.rec='0';bl.forEach(function(b){b.className='';corre(b)})}
  function faz(k,eu){
    if(eu!==vez)return; if(k>0){bl[k-1].className='foi';corre(bl[k-1])}
    if(k===bl.length){bt.textContent='Tocar de novo';return}
    bl[k].className='on'; if(!calmo)corre(bl[k],TEMPO[k]);
    if(k===0){au.dataset.telao='conta';[5,4,3,2,1].forEach(function(n,i){setTimeout(function(){if(eu===vez)conta.textContent='0:0'+n},i*600)})}
    if(k===1)au.dataset.luz='apaga'; if(k===2)au.dataset.cam='2'; if(k===3)au.dataset.telao='letra'; if(k===4)au.dataset.luz='azul'; if(k===5)au.dataset.rec='1';
    setTimeout(function(){faz(k+1,eu)},calmo?700:TEMPO[k]);
  }
  function toca(){zera();bt.textContent='Começar o louvor';var eu=++vez;setTimeout(function(){faz(0,eu)},250)}
  zera(); bt.addEventListener('click',function(){mao=true;toca()});
  quando(au,function(v){if(v&&!mao&&!calmo&&!vez)toca()},{threshold:.45});
})();

/* ---------------------------------------------------------------- telas do app e permissoes */
(function(){
  var f=$('.tapp-fila'); if(!f)return;
  $$('.tapp-setas button').forEach(function(b){b.addEventListener('click',function(){var li=$('li',f);f.scrollBy({left:+b.dataset.passo*(li.offsetWidth+40)*2,behavior:suave})})});
  $$('.perm-b').forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')})});
})();

/* ---------------------------------------------------------------- o que pesa no computador */
(function(){
  var s=$('.uso'); if(!s)return; var op=$$('.uso-op button',s), ba=$$('.uso-barras b',s);
  function soma(){var t=[1,1,0,0];op.forEach(function(b){if(b.getAttribute('aria-pressed')==='true')b.dataset.peso.split(',').forEach(function(p,i){t[i]+=+p})});ba.forEach(function(b,i){b.style.setProperty('--n',(1-Math.exp(-t[i]/4.6)*.96).toFixed(3))})}
  op.forEach(function(b){b.addEventListener('click',function(){b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');soma()})}); soma();
})();

/* ---------------------------------------------------------------- como funciona: fios entre os aparelhos */
(function(){
  var s=$('#como-funciona'); if(!s)return;
  var mapa=$('.cf-mapa',s), svg=$('.cf-fios',s), bs=$$('.cf-passos button',s), nos={}, chave=$('#chave-net'), diz=$('.net-diz',s), n=0, mao=calmo, vis=false, id=0, TEMPO=4600;
  $$('.no',s).forEach(function(x){nos[x.dataset.no]=x});
  /* de, para, sentido do fluxo (volta = para o primeiro), saida em cada lado */
  var L=[['pc','telao',0],['pc','cams',1],['pc','som',1],['pc','luz',0],['pc','wifi',0],['wifi','fone',0],['wifi','net',0]].map(function(l){
    var a=document.createElementNS('http://www.w3.org/2000/svg','path'), b=a.cloneNode(); b.setAttribute('class','fluxo'+(l[2]?' volta':'')); svg.append(a,b); return {a:l[0],b:l[1],f:a,x:b}});
  function meio(k){var r=nos[k].firstElementChild.getBoundingClientRect(), m=mapa.getBoundingClientRect();return {x:r.left-m.left+r.width/2,y:r.top-m.top+r.height/2,w:r.width/2+8,h:r.height/2+8}}
  function tira(){
    var m=mapa.getBoundingClientRect(); if(!m.width)return; svg.setAttribute('viewBox','0 0 '+m.width+' '+m.height);
    L.forEach(function(l){var a=meio(l.a), b=meio(l.b), dx=b.x-a.x, dy=b.y-a.y, d, v=l.b==='wifi'||(l.a==='wifi'&&Math.abs(dy)>Math.abs(dx));
      if(v){var s1=dy>0?1:-1;d='M'+a.x+' '+(a.y+s1*a.h)+'C'+a.x+' '+(a.y+dy*.55)+' '+b.x+' '+(b.y-dy*.4)+' '+b.x+' '+(b.y-s1*b.h)}
      else{var s2=dx>0?1:-1, x1=a.x+s2*a.w, x2=b.x-s2*b.w;
        if((x2-x1)*s2<14){var s3=dy>0?1:-1;d='M'+(a.x+s2*a.w*.62)+' '+(a.y+s3*a.h)+'L'+(b.x-s2*b.w*.1)+' '+(b.y-s3*b.h)}
        else{var y1=a.y+Math.max(-a.h*.6,Math.min(a.h*.6,dy*.5)), q=(x1+x2)/2;d='M'+x1+' '+y1+'C'+q+' '+y1+' '+q+' '+b.y+' '+x2+' '+b.y}}
      l.f.setAttribute('d',d);l.x.setAttribute('d',d)});
  }
  function net(){return chave.getAttribute('aria-checked')==='true'}
  function acende(){var on=bs[n].dataset.acende.split(' ');if(n===4&&net())on.push('net');Object.keys(nos).forEach(function(k){nos[k].classList.toggle('on',on.indexOf(k)>=0)});L.forEach(function(l){l.x.classList.toggle('on',on.indexOf(l.a)>=0&&on.indexOf(l.b)>=0)});s.classList.toggle('sem-net',!net())}
  function vaiPara(i){n=i;marca(bs,bs[i]);acende();gira()}
  function gira(){clearTimeout(id);bs.forEach(function(b){corre(b)});if(mao||!vis)return;corre(bs[n],TEMPO);id=setTimeout(function(){vaiPara((n+1)%bs.length)},TEMPO)}
  bs.forEach(function(b,i){b.addEventListener('click',function(){mao=true;vaiPara(i)})});
  chave.addEventListener('click',function(){var v=!net();chave.setAttribute('aria-checked',v);$('span',chave).textContent=v?'Internet ligada':'Internet desligada';mao=true;
    diz.textContent=v?'Com internet, dá também para transmitir ao vivo, buscar letras e atualizar.':'Telão, câmeras, som, luzes e Controller continuam. Só a live, a busca de letras e as atualizações param.';vaiPara(4)});
  if('ResizeObserver' in window)new ResizeObserver(tira).observe(mapa);else addEventListener('resize',tira);
  addEventListener('load',tira); tira(); acende(); quando(mapa,function(v){vis=v;if(v)tira();gira()},{threshold:.3});
})();

/* brilho dos cartoes de download segue o mouse */
if(!calmo&&matchMedia('(hover:hover)').matches)$$('.dw article').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')})});

/* copiar o SHA-256 */
$$('[data-copia]').forEach(function(b){b.addEventListener('click',function(){
  var c=$('[data-sha="'+b.dataset.copia+'"]'), t=c.textContent;
  function ok(){b.classList.add('copiou');b.setAttribute('aria-label','Copiado');setTimeout(function(){b.classList.remove('copiou');b.setAttribute('aria-label','Copiar o código SHA-256')},1800)}
  function escolhe(){var r=document.createRange();r.selectNodeContents(c);var q=getSelection();q.removeAllRanges();q.addRange(r);try{if(document.execCommand('copy'))ok()}catch(e){}}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,escolhe);else escolhe();
})});

/* ---------------------------------------------------------------- versoes: dados/versoes.json e o arquivo que o programa usa para se atualizar */
var MES='janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro'.split(' ');
var data=function(d){var p=String(d).split('-');return +p[2]+' de '+MES[p[1]-1]+' de '+p[0]}, tam=function(b){return (b/1e6).toFixed(1).replace('.',',')+' MB'};
var GR=[['novos','Novidades'],['melhorias','Melhorias'],['correcoes','Correções'],['conhecidos','Problemas conhecidos']];
var base='https://raw.githubusercontent.com/Maickson1/altaris-atualiza-es/main/', ver=/^\d+(\.\d+){1,3}$/;
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function poe(s,t){$$(s).forEach(function(x){x.textContent=t})}
function maior(a,b){a=a.split('.');b=b.split('.');for(var i=0;i<4;i++){var d=(+a[i]||0)-(+b[i]||0);if(d)return d>0}return false}
function le(u){return fetch(u,{cache:'no-cache'}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function lista(vs){
  $$('[data-versoes]').forEach(function(cx){
    var q=+cx.dataset.versoes; cx.textContent='';
    vs.slice(0,q||vs.length).forEach(function(v,i){
      var d=el('details','vs-i'), s=el('summary'), c=el('div','vs-c'); d.open=i<(q?1:2);
      s.append(el('b','',v.versao)); if(v.data){var t=el('time','',data(v.data));t.dateTime=v.data;s.append(t)} if(!i)s.append(el('em','','Versão atual'));
      GR.forEach(function(g){if(!v[g[0]]||!v[g[0]].length||q&&g[0]==='conhecidos')return;var x=el('div','vs-g g-'+g[0]),u=el('ul');x.append(el('h4','',g[1]),u);v[g[0]].forEach(function(l){u.append(el('li','',l))});c.append(x)});
      d.append(s,c);cx.append(d)});
  }); filtra(atual);
}
var atual='', fs=$$('[data-filtro]');
function filtra(k){atual=k;$$('.vs-pag .vs-i').forEach(function(d){var g=$('.g-'+k,d)||!k;d.hidden=!g;if(k)d.open=true;$$('.vs-g',d).forEach(function(x){x.hidden=!!k&&!x.classList.contains('g-'+k)})});if(!k)$$('.vs-pag .vs-i').forEach(function(d,i){d.open=i<2})}
fs.forEach(function(b){b.addEventListener('click',function(){marca(fs,b);filtra(b.dataset.filtro)})});
if(window.fetch&&($('[data-pc]')||$('[data-versoes]'))){
  var J=le('dados/versoes.json').then(function(j){
    lista(j.versoes); ['pc','controller','altaris'].forEach(function(k){var a=j.arquivos[k];if(!a)return;poe('[data-v="'+k+'"]',a.versao);poe('[data-t="'+k+'"]',tam(a.bytes));if(a.data)poe('[data-d="'+k+'"]',data(a.data));poe('[data-sha="'+k+'"]',a.sha256)});return j},function(){return null});
  /* versao publicada e ainda nao escrita no historico: aparece sozinha, com as notas do proprio programa */
  Promise.all([J,le(base+'altaris-atualizacao.json')]).then(function(r){
    var j=r[0], m=r[1]; if(!ver.test(m.version))return;
    $$('[data-pc]').forEach(function(x){x.href=base+'versoes/ALTARIS-Instalador-'+m.version+'.exe'});
    $$('[data-pc-zip]').forEach(function(x){x.href='https://github.com/Maickson1/altaris-atualiza-es/raw/main/versoes/ALTARIS-Instalador-'+m.version+'.zip'});
    if(!j||!maior(m.version,j.versoes[0].versao))return;
    poe('[data-v="pc"]',m.version); if(m.sha256)poe('[data-sha="pc"]',m.sha256.toLowerCase()); poe('[data-d="pc"]','Nova'); poe('[data-t="pc"]','');
    lista([{versao:m.version,novos:String(m.notes||'').replace(/^[^:]{0,30}:\s*/,'').split(/(?:\.\s+|\n+)/).map(function(x){return x.trim().replace(/\.$/,'')}).filter(Boolean)}].concat(j.versoes));
    fetch(base+'versoes/ALTARIS-Instalador-'+m.version+'.exe',{method:'HEAD'}).then(function(h){var b=+h.headers.get('content-length');if(h.ok&&b)poe('[data-t="pc"]',tam(b))}).catch(function(){});
  }).catch(function(){});
  le(base+'apps/versoes.json').then(function(m){return J.then(function(){[['altaris',m.altaris],['controller',m.controller]].forEach(function(p){if(p[1]&&ver.test(p[1].versionName)){poe('[data-v="'+p[0]+'"]',p[1].versionName);if(p[1].sha256)poe('[data-sha="'+p[0]+'"]',p[1].sha256)}})})}).catch(function(){});
}
})();
