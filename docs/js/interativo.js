/* Partes vivas do site: palco da capa, celular, telao, luzes, musica e Controller. */
(function(){
'use strict';
var $=function(s,p){return (p||document).querySelector(s)}, $$=function(s,p){return Array.prototype.slice.call((p||document).querySelectorAll(s))};
var A=window.AltarisPalco, F=window.AltarisFundos, calmo=matchMedia('(prefers-reduced-motion:reduce)').matches, estreita=matchMedia('(max-width:760px)');
var trava=function(v){return v<0?0:v>1?1:v}, suave=function(k){k=trava(k);return k*k*(3-2*k)};
var marca=function(l,x){l.forEach(function(y){y.setAttribute('aria-pressed',y===x)})};
var liga=function(b,v){b.setAttribute('aria-pressed',!!v)};
window.Altaris={capaCor:null};
/* os refletores seguem o mouse; parado, voltam a danca deles */
function holofote(caixa,p,ref){
  var h={x:.5,y:.5,tx:.5,ty:.5,k:0,ate:0}; if(calmo||!p)return function(){};
  caixa.addEventListener('pointermove',function(e){if(e.pointerType==='touch')return;var r=(ref||caixa).getBoundingClientRect();h.tx=(e.clientX-r.left)/r.width;h.ty=(e.clientY-r.top)/r.height;h.ate=performance.now()+2600},{passive:true});
  caixa.addEventListener('pointerleave',function(){h.ate=0});
  return function(dt){var q=performance.now()<h.ate?1:0;h.k+=(q-h.k)*Math.min(1,dt*(q?3.2:1.3));h.x+=(h.tx-h.x)*Math.min(1,dt*4.5);h.y+=(h.ty-h.y)*Math.min(1,dt*4.5);if(h.k>.003)A.mira(p,h.x,h.y,h.k)};
}

/* roda so o que esta na tela; se a placa nao acompanha, diminui o desenho */
function vivo(caixa,desenha,telas,maximo){
  var vis=false,id=0,t=calmo?6:Math.random()*4,ult=0,soma=0,n=0,k=1, v={parado:calmo,escala:1,t:function(){return t}};
  function mede(){(telas||[]).forEach(function(c){var r={width:c.offsetWidth,height:c.offsetHeight};if(!r.width)return;var m=Math.min(maximo||1920,r.width*Math.min(devicePixelRatio||1,2)*v.escala)*k,w=Math.max(2,Math.round(m)),h=Math.max(2,Math.round(m*r.height/r.width));if(Math.abs(c.width-w)>2||Math.abs(c.height-h)>2){c.width=w;c.height=h}})}
  function passo(x){
    id=0; if(!vis||document.hidden)return; var dt=ult?Math.min(.1,(x-ult)/1000):0; ult=x;
    if(!v.parado)t+=dt; desenha(t,dt);
    if(dt){soma+=dt;if(++n===45){var m=soma/n;if(m>.026&&k>.45){k*=.8;mede()}n=0;soma=0}}
    if(!v.parado)id=requestAnimationFrame(passo); else ult=0;
  }
  v.pede=function(){if(!id&&vis){ult=0;id=requestAnimationFrame(passo)}};
  v.mede=function(){mede();v.pede()};
  new IntersectionObserver(function(l){vis=l[l.length-1].isIntersecting;v.vis=vis;if(vis){mede();v.pede()}if(v.muda)v.muda(vis)},{rootMargin:'80px'}).observe(caixa);
  document.addEventListener('visibilitychange',v.pede); addEventListener('resize',v.mede); return v;
}
function palco(id,cena){var c=$(id);try{var p=A&&A.Palco(c,cena);if(p){p.carregado.then(function(){c.classList.add('pronta')},function(){});c.addEventListener('webglcontextlost',function(){c.classList.remove('pronta')});}return p}catch(e){return null}}
function mouse(caixa,p,ref){if(p&&!calmo&&matchMedia('(hover:hover)').matches)caixa.addEventListener('pointermove',function(e){var r=(ref||caixa).getBoundingClientRect();p.mouse=[(e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1]},{passive:true})}
function tela2d(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function imagem(u){var i=new Image();i.decoding='async';i.src=u;return i}
function cobre(x,i,w,h){var iw=i.videoWidth||i.naturalWidth||i.width,ih=i.videoHeight||i.naturalHeight||i.height;if(!iw)return;var s=Math.max(w/iw,h/ih);x.drawImage(i,(w-iw*s)/2,(h-ih*s)/2,iw*s,ih*s)}

/* ---------------------------------------------------------------- capa */
var SL=[
 {v:'aurora',n:'O céu anuncia',b:'#1fae8a',c:['#22ffb0','#3aa0ff'],mov:'holofotes',abre:.5},
 {v:'palco',n:'Toda a terra',b:'#7a5cff',c:['#8a4dff','#ff3fb4'],mov:'varredura',abre:.2},
 {v:'fogo',n:'Acende em nós',b:'#ff6a1f',c:['#ff5a12','#ffb040'],mov:'cruzar',abre:.1}]; /* mesma ordem das telas img/sessao/p0..2 e l0..2 */
(function(){
  var caixa=$('.palco .fixo'), p=palco('#cena-capa','culto'), src=tela2d(1280,720), x=src.getContext('2d',{alpha:false}), n=0, ant=0, k=1, prox=$('[data-proxima]'), bp=$('[data-pausa]'), dono=!calmo, relogio=0, alvo=holofote(caixa,p,$('.foto-palco'));
  if(!p){$('.proxima',caixa).hidden=true;return} /* sem placa de video a foto fica parada, entao as outras telas tambem */
  SL.forEach(function(s){s.img=imagem('img/palco/'+s.v+'.webp');s.cor=s.c.map(function(c){return A?A.hex(c):0})});
  function clipe(s){if(!s.video){s.video=document.createElement('video');s.video.muted=s.video.loop=s.video.playsInline=true;s.video.setAttribute('muted','');s.video.setAttribute('playsinline','');s.video.preload='auto';s.video.src='video/'+s.v+'.mp4'}return s.video}
  function quadro(s){var v=s.video;return v&&v.readyState>1&&(v.currentTime>0||!v.paused)?v:s.img.complete&&s.img.naturalWidth?s.img:null}
  var v=p&&vivo(caixa,function(t,dt){
    var a=SL[ant],b=SL[n]; k=Math.min(1,k+dt/1.5); var e=calmo?1:suave(k), qa=quadro(a), qb=quadro(b);
    x.globalAlpha=1; if(e<1&&qa)x.drawImage(qa,0,0,1280,720); if(qb){x.globalAlpha=e;x.drawImage(qb,0,0,1280,720)}
    p.fonte=src; p.foco=[.5,.12]; var c1=A.mist(a.cor[0],b.cor[0],e),c2=A.mist(a.cor[1],b.cor[1],e), r={cor1:c1,cor2:c2,dupla:1,vel:.24,forca:.62,geral:1};
    r.mov=a.mov;r.abre=a.abre; A.aplica(p,t,r);
    if(e>0){var g=p.luz.map(function(l){return l.a});r.mov=b.mov;r.abre=b.abre;A.aplica(p,t,r);p.luz.forEach(function(l,i){l.a=g[i]+(l.a-g[i])*suave(k*1.0)})}
    alvo(dt); p.desenha(t); if(k>=1&&a!==b&&a.video){a.video.pause();ant=n}
  },[$('#cena-capa')],estreita.matches?2100:1920);
  mouse(caixa,p,$('.foto-palco'));
  if(p&&v){p.escala=function(x){v.escala=x;v.mede()};Altaris.capa=p}
  function toca(){clearTimeout(relogio);if(!dono||!v||!v.vis||document.hidden){SL.forEach(function(s){if(s.video)s.video.pause()});return}
    var q=clipe(SL[n]).play();if(q&&q.catch)q.catch(function(){}); relogio=setTimeout(function(){clipe(SL[(n+1)%SL.length]);relogio=setTimeout(avanca,3500)},5000)}
  function avanca(){ant=n;n=(n+1)%SL.length;k=0;var d=SL[(n+1)%SL.length];$('img',prox).src='img/palco/'+d.v+'-p.webp';$('b',prox).textContent=d.n;Altaris.capaCor=SL[n].b;if(Altaris.pinta)Altaris.pinta();
    $$('.ab-pcs .pc-p img,.ab-pcs .pc-l img').forEach(function(m){m.classList.toggle('on',m.getAttribute('src').slice(-6,-5)===''+n)});
    if(dono&&SL[n].video)SL[n].video.currentTime=0; toca(); if(v)v.pede()}
  Altaris.capaCor=SL[0].b;
  if(v){v.muda=toca;p.carregado.then(function(){v.mede()},function(){})}
  document.addEventListener('visibilitychange',toca);
  prox.addEventListener('click',avanca);
  function est(){liga(bp,!dono);bp.setAttribute('aria-label',dono?'Pausar o telão':'Ligar o telão')} est();
  bp.addEventListener('click',function(){dono=!dono;if(v){v.parado=!dono;v.pede()}est();toca()});
})();

/* ---------------------------------------------------------------- celular com o app Altaris */
(function(){
  var s=$('.cel'),v=$('.visor',s),im=$('.v-img',v),fs=$$('.fichas button',s),diz=$('.cel-diz',s),info=$('.v-info',v),zt=$('.v-zoom',v),mao=false,vis=false,i=0,rel=0,tf=0;
  function zoom(z,x,y){im.style.setProperty('--z',Math.max(1,z*1.06));im.style.setProperty('--ox',(x==null?50:x)+'%');im.style.setProperty('--oy',(y==null?50:y)+'%');zt.textContent=(z<1?'0,5':z.toFixed(1))+'x';im.classList.toggle('grande',z<1);$$('.v-lentes button',v).forEach(function(b){b.classList.toggle('on',+b.dataset.z===z)})}
  function poe(f,x,y){
    clearTimeout(tf); fs.forEach(function(b){var e=b.dataset.f===f;liga(b,e);if(e)diz.textContent=b.dataset.t});
    v.dataset.estado=f; info.textContent=f==='rosto'?'Seguindo rosto':f==='foco'?'Foco e exposição travados':f==='zoom'?'2.0x':'';
    if(f==='rosto')zoom(2,40.5,40);else if(f==='zoom'){zoom(1);tf=setTimeout(function(){zoom(2,60,60)},350)}else zoom(1);
    var fo=$('.v-foco',v);fo.style.left=(x==null?40.5:x)+'%';fo.style.top=(y==null?47:y)+'%';
  }
  function gira(){clearTimeout(rel);if(mao||!vis||calmo)return;rel=setTimeout(function(){i=(i+1)%fs.length;poe(fs[i].dataset.f);gira()},3400)}
  fs.forEach(function(b){b.addEventListener('click',function(){mao=true;clearTimeout(rel);poe(b.dataset.f)})});
  $$('.v-lado button',v).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();mao=true;poe(v.dataset.estado===b.dataset.f&&b.dataset.f!=='foto'?'vivo':b.dataset.f)})});
  $$('.v-lentes button',v).forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();mao=true;poe('zoom');clearTimeout(tf);info.textContent='';zoom(+b.dataset.z,55,58)})});
  im.addEventListener('click',function(e){var r=im.getBoundingClientRect();mao=true;poe('foco',(e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)});
  new IntersectionObserver(function(l){vis=l[l.length-1].isIntersecting;gira()},{threshold:.2}).observe($('.fixo',s));
  /* aproxima a foto ate o celular conforme a rolagem */
  var foto=$('.cel-foto',s), CX=.5154, CY=.4708;
  Altaris.celular=function(h){
    var w=innerWidth, b=$('.fixo',s), H=b.offsetHeight, W=b.offsetWidth, r=s.getBoundingClientRect(), m=w<=940, k=m||calmo?1:suave((-r.top-h*.06)/(r.height-h)*1.3);
    var L0=Math.max(W,H*1.5)*1.02, L1=m?W*4.1:Math.max(Math.min(W*.5,980)/.2244,L0), L=L0+(L1-L0)*k, x0=(W-L)/2+L*CX, y0=H-L/1.5+L/1.5*CY, tx=m?W*.5:W*.655, ty=m?W*.36:H*.47;
    var cx=x0+(tx-x0)*k, cy=y0+(ty-y0)*k; foto.style.width=L.toFixed(1)+'px'; foto.style.transform='translate('+(cx-L*CX).toFixed(1)+'px,'+(cy-L/1.5*CY).toFixed(1)+'px)'; s.style.setProperty('--k',k.toFixed(3));
  };
})();

/* ---------------------------------------------------------------- telao */
var tel={tipo:'aurora',cor1:'#1fd8a4',cor2:'#3a6bff',vel:.45,part:.4,palavra:'SANTO'}, fabrica=null;
function parada(c,n){c.style.background='center/cover url(img/fundos/'+n+'.webp)'}
function minis(lista){ /* miniaturas: um desenho so para todas */
  if(!F)return; try{var c=tela2d(256,144);fabrica=fabrica||{c:c,f:F.Fundo(c)};if(!fabrica.f){lista.forEach(function(b){parada($('canvas',b),b.dataset.fundo||b.dataset.midia)});return}fabrica.f.palavraNova();lista.forEach(function(b){var d=F.LISTA.filter(function(l){return l[0]===(b.dataset.fundo||b.dataset.midia)})[0];fabrica.f.desenha({tipo:d[0],cor1:d[2],cor2:d[3],part:.2,palavra:d[4]},7.3);$('canvas',b).getContext('2d').drawImage(fabrica.c,0,0)})}catch(e){}
}
document.querySelectorAll('input[type=range]').forEach(function(r){r.addEventListener('input',function(){r.style.setProperty('--v',r.value+'%')})});
(function(){
  var s=$('#telao'),c=$('#cena-telao'),f=null; try{f=F&&F.Fundo(c)}catch(e){} if(!f)parada(c,'aurora');
  var bs=$$('[data-fundo]',s),pal=$('#palavra'),campo=$('#campo-palavra'),c1=$('#cor1'),c2=$('#cor2'),k=1,ant=null,tt=5;
  function temPalavra(){campo.classList.toggle('fora',tel.tipo!=='parede'&&tel.tipo!=='tunel')}
  var v=f&&vivo($('.mesa',s),function(t,dt){tt+=dt*(.15+tel.vel*1.9);k=Math.min(1,k+dt/.9);if(calmo)k=1;if(k<1&&ant)f.desenha(ant,tt);f.desenha(tel,tt,k<1&&ant?suave(k):1)},[c],1600);
  var pede=function(){if(v)v.pede();if(Altaris.luzes)Altaris.luzes()};
  bs.forEach(function(b){b.addEventListener('click',function(){var d=F.LISTA.filter(function(l){return l[0]===b.dataset.fundo})[0];ant=Object.assign({},tel);k=0;tel.tipo=d[0];tel.cor1=c1.value=d[2];tel.cor2=c2.value=d[3];if(d[4]){tel.palavra=pal.value=d[4]}marca(bs,b);temPalavra();if(!f)parada(c,d[0]);pede()})});
  pal.addEventListener('input',function(){tel.palavra=pal.value;pede()});
  c1.addEventListener('input',function(){tel.cor1=c1.value;pede()}); c2.addEventListener('input',function(){tel.cor2=c2.value;pede()});
  $('#t-vel').addEventListener('input',function(){tel.vel=this.value/100}); $('#t-part').addEventListener('input',function(){tel.part=this.value/100;pede()});
  $('#sorteia').addEventListener('click',function(){var h=Math.random()*360,g=[40,150,-55,180][Math.floor(Math.random()*4)],q=function(h,l){h=((h%360)+360)%360;var a=.9*Math.min(l,1-l),z=function(n){var k=(n+h/30)%12;return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0')};return '#'+z(0)+z(8)+z(4)};ant=Object.assign({},tel);k=0;tel.cor1=c1.value=q(h,.54);tel.cor2=c2.value=q(h+g,.58);pede()});
  var le=$('#letra'),box=$('.tela-letra',s); le.addEventListener('input',function(){box.hidden=!le.value.trim();box.firstChild.textContent=le.value});
  temPalavra();
  var ob=new IntersectionObserver(function(l){if(!l[l.length-1].isIntersecting)return;ob.disconnect();(document.fonts?document.fonts.load('900 20px Hanken'):Promise.resolve()).then(function(){if(f){f.palavraNova();v.pede()}minis(bs)})},{rootMargin:'600px'}); ob.observe(s);
})();

/* ---------------------------------------------------------------- luzes */
(function(){
  var s=$('#luzes'),p=palco('#cena-salao','salao'),st={cor:'misturar',luz:'',mov:'holofotes',c1:'#3399FF',c2:'#7F00FF',vel:.38,forca:.7,segue:false,black:false},g=1,atual=null;
  var sw=$$('[data-cor]',s),bs=$('#segue'),bb=$('#blackout');
  var v=p&&vivo($('.mesa',s),function(t,dt){
    g+=((st.black?0:1)-g)*(calmo?1:Math.min(1,dt*5)); var a=A.hex(st.segue?tel.cor1:st.c1),b=A.hex(st.segue?tel.cor2:st.c2),e=calmo||!atual?1:Math.min(1,dt*4);
    atual=atual?[A.mist(atual[0],a,e),A.mist(atual[1],b,e)]:[a,b];
    var an=p.luz.map(function(l){return l.a}),dn=p.luz.map(function(l){return l.d});
    A.aplica(p,t,{cor1:atual[0],cor2:st.cor?atual[1]:atual[0],cor:st.cor,luz:st.luz,mov:st.mov,vel:st.vel,forca:st.forca,geral:g,batida:t*1.6,abre:.3,largura:.056});
    if(!calmo&&dt)p.luz.forEach(function(l,i){l.a=an[i]+(l.a-an[i])*Math.min(1,dt*7);l.d=dn[i]+(l.d-dn[i])*Math.min(1,dt*14)});
    p.ambiente=.25+.55*g;p.foco=[.5,.5];p.forca=1.1;p.desenha(t);
  },[$('#cena-salao')],1500);
  var pede=function(){if(v)v.pede()}; Altaris.luzes=function(){if(st.segue)pede()};
  if(p){p.carregado.then(function(){v.mede()},function(){});mouse($('.tela',s),p)}
  $$('[data-ef]',s).forEach(function(b){b.addEventListener('click',function(){st[b.dataset.ef]=b.dataset.v;marca($$('[data-ef='+b.dataset.ef+']',s),b);if(st.black){st.black=false;liga(bb,false)}pede()})});
  function cor(b){var i=sw.indexOf(b);st.c1=b.dataset.cor;st.c2=sw[(i+3)%sw.length].dataset.cor;st.segue=false;liga(bs,false);marca(sw,b);if(/arcoiris|pordosol|aurora|oceano|fogo|dourado|batida/.test(st.cor)){$('[data-ef=cor][data-v=""]',s).click()}pede()}
  sw.forEach(function(b){liga(b,b.dataset.cor===st.c1);b.addEventListener('click',function(){cor(b)})});
  bs.addEventListener('click',function(){st.segue=!st.segue;liga(bs,st.segue);if(st.segue){marca(sw,null);$('[data-ef=cor][data-v=misturar]',s).click()}pede()});
  bb.addEventListener('click',function(){st.black=!st.black;liga(bb,st.black);pede()});
  $('#l-vel').addEventListener('input',function(){st.vel=this.value/100}); $('#l-for').addEventListener('input',function(){st.forca=this.value/100;pede()});
})();

/* abas: setas do teclado e clique */
$$('[role=tablist]').forEach(function(l){var ts=$$('[role=tab]',l);function vai(t,f){ts.forEach(function(y){var e=y===t;y.setAttribute('aria-selected',e);y.tabIndex=e?0:-1;document.getElementById(y.getAttribute('aria-controls')).hidden=!e});if(f)t.focus();l.dispatchEvent(new CustomEvent('aba',{detail:t}))}
  ts.forEach(function(t,i){t.tabIndex=t.getAttribute('aria-selected')==='true'?0:-1;t.addEventListener('click',function(){vai(t)});t.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();vai(ts[(i+d+ts.length)%ts.length],true)}})})});

/* ---------------------------------------------------------------- filme com musica */
(function(){
  var v=$('.filme video'),som=$('#som'),bp=$('#filme-pausa'),bar=$$('.barras i'),vis=false,parado=calmo,id=0,D='117496569942210174953755321101637577573211016375666632110053685857621100535657465110005255654641100052546634311000425576678510004155645754100041556365531000315666566310003148455672000031464645520000313535455200003158655661000021486735510000215957454100002058454441000021495847610000214848356100002046573451000020455544410000103564678500001035566754000010265657520000112747376200001039485571000010364545620000104556545200156783764531001556855745310005567655333100055575643441000445685736610004445756465100044356473441000443555635310003326584578510033264564744000332635666530003335466665300033346395672000324354746520002244647654200022475675661000224866645410002238346444100022391355531000222964636610002239635565100022386463441000113666625410001135665677500011345564754000113235456530001123445556200011348474772000114564646620001146647664200655796675643448376955545310053758465434100637564674331006364785957531263645857454200636448573532001253465845322267433597695410514335966653103143459588421021324786566334013237766763100132475756431001335554264110658668765873448244588547520053446986485210634447656642006334474758541263344645465210633445476742101123446636423267223586586410511235858853103112449667421020114495675334001156893753100012566749431000134657564210399996765743556937966636421049379575464210393674764531002936796758531219365755454211193667574542111425555756422267266477686422641774766863224417749575532223176595496334031746885863330317368878543303172675575344299959656874557737495587644448394656586455373636657854551749376768756617433687686566175846675766761244557768667767644485787687615635765877883273149656779923683597697899035538998788992489389958899904663597578999589984776767999676855757569966766576465699346564756646992164596448657800533766466578005245784655661152345854646656543657979999565425557699655644244596885443995666566778954558573886447644674856853366346867586433489879577795659634597756532266345979666322342358476663222121596569832200215859577211002148485673111122486647733356246948879999562468689699545624677987683243995659567878952557595795337624455937752166243554576421599976776864569657865855621186567755455311355686675552112445785746722204458758466210044487675652101444775645533362367547869999623464758589546224435677684233994667688777953557754885239335755757542153358267465421633595495763236336965956631163369467475311422694574652114974956947621282259559486210511497595772103113878746533362267777869999622476369589546224747676694242256558576746623649584876336235488657752162256868376421579898656856999376966646458943769465555588436564775545782264786857556702536867455466025268574644561252666646545563367467989999633475689987556324745598754432897457978788954555488854348344454878533273444556775332479969575864569244696777632243456965585322423457564742212123585669642201235776575311012256753743111122566677433363254667999999632446689887546324454889854232995656797678953558574764338334576997532173345567785321399986555754568937955777421159378358474211383673857532112524687849532205234869564310051247585632101423355644433305264556999999152343669777541624436599754235994667976797972546546764336724474457532147333445575321373559678872231825597676621118254866495211152338754642114973496858532282143868675210521547597742103216435656434417264445999999172455557987541724566699754224364755787546172758358854331726584778532117355445655321';
  function est(){liga(bp,parado);bp.setAttribute('aria-label',parado?'Tocar o vídeo':'Pausar o vídeo')} est();
  function toca(){if(vis&&!parado&&!document.hidden){if(!v.getAttribute('src'))v.src=estreita.matches?v.dataset.srcM:v.dataset.src;var q=v.play();if(q&&q.catch)q.catch(function(){});if(!id)id=requestAnimationFrame(barras)}else v.pause()}
  function barras(){id=0;if(v.paused&&(!vis||parado))return;var q=Math.floor((v.currentTime%24)*10),l=bar.length;for(var i=0;i<l;i++)bar[i].style.transform='scaleY('+(.08+(+D[q*l+i]||0)/9*.92).toFixed(2)+')';id=requestAnimationFrame(barras)}
  new IntersectionObserver(function(l){vis=l[l.length-1].isIntersecting;if(!vis&&!v.muted){v.muted=true;pinta()}toca()},{threshold:.15}).observe(v);
  document.addEventListener('visibilitychange',toca);
  function pinta(){liga(som,!v.muted);som.textContent=v.muted?'Ouvir a música':'Tirar o som'}
  som.addEventListener('click',function(){v.muted=!v.muted;if(!v.muted){dispatchEvent(new Event('altaris-som'));parado=false;est();if(!v.getAttribute('src')){vis=true}v.currentTime=0}pinta();toca()});
  bp.addEventListener('click',function(){parado=!parado;est();toca()});
})();

/* ---------------------------------------------------------------- Controller comanda o palco */
(function(){
  var s=$('#controller'),p=palco('#cena-comando','culto'),src=tela2d(1024,576),x=src.getContext('2d',{alpha:false}),fc=tela2d(1024,576),f=null; try{f=F&&F.Fundo(fc)}catch(e){}
  var ap=$('.ap-tela canvas',s),ax=ap.getContext('2d'),sel=$('.ap-tela b',s),diz=$('.com-diz',s),fotos={};
  $$('[data-cam]',s).forEach(function(b){fotos[b.dataset.cam]=$('img',b)}); var logo=imagem('img/simbolo.webp');
  var fundo={tipo:'aurora',cor1:'#2f6bff',cor2:'#8a3cff',part:.5,palavra:'SANTO'},fa=null,fk=1, e={modo:'cam',cam:'violao',letra:'',alto:false,conta:0,letreiro:false,logo:false,preta:false,cor:null,mov:'holofotes',luz:'',geral:1,black:false}, geral=1, cor=null, camAnt=null, ck=1;
  var MID={}; F&&F.LISTA.forEach(function(l){MID[l[0]]={tipo:l[0],cor1:l[2],cor2:l[3],part:.5,palavra:l[4]}});
  function quebra(c,t,w){var o=[];t.split('|').forEach(function(q){var l='';q.split(' ').forEach(function(a){if(c.measureText(l+' '+a).width>w&&l){o.push(l);l=a}else l=l?l+' '+a:a});o.push(l)});return o}
  function telao(t,dt){
    fk=Math.min(1,fk+dt*1.4); ck=Math.min(1,ck+dt*3); if(calmo)fk=ck=1;
    if(e.modo==='cam'){x.globalAlpha=1;if(ck<1&&camAnt)cobre(x,fotos[camAnt],1024,576);x.globalAlpha=ck;cobre(x,fotos[e.cam],1024,576);x.globalAlpha=1}
    else if(f){if(fk<1&&fa)f.desenha(fa,t);f.desenha(fundo,t,fk<1&&fa?suave(fk):1);x.drawImage(fc,0,0)}
    if(e.modo==='texto'||e.conta){x.save();x.textAlign='center';x.fillStyle='#fff';x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=18;
      if(e.conta){var r=Math.max(0,60-(performance.now()-e.conta)/1000);x.font='500 40px Hanken';x.fillText('O culto começa em',512,150);x.font='900 210px Hanken';x.fillText('00:'+String(Math.floor(r)).padStart(2,'0'),512,350)}
      else{var g=e.letra.length>60?44:e.letra.length>34?56:76;x.font='600 '+g+'px Hanken';var l=quebra(x,e.letra,860),y=230-(l.length-1)*g*.58;l.forEach(function(q,i){x.fillText(q,512,y+i*g*1.16)})}
      x.restore()}
    if(e.logo&&logo.naturalWidth){x.fillStyle='rgba(6,8,12,.82)';x.fillRect(0,0,1024,576);x.drawImage(logo,362,190,300,300*logo.naturalHeight/logo.naturalWidth)}
    if(e.preta){x.fillStyle='#000';x.fillRect(0,0,1024,576)}
  }
  var v=vivo($('.com-dentro',s),function(t,dt){
    telao(t,dt); ax.drawImage(src,0,0,640,360);
    if(e.letreiro&&e.modo==='cam'&&!e.preta){ax.fillStyle='rgba(12,14,18,.9)';ax.fillRect(36,258,240,44);ax.fillStyle='#1e7bff';ax.fillRect(36,302,190,28);ax.fillStyle='#fff';ax.font='700 28px Hanken';ax.fillText('Louvor',50,290);ax.font='500 17px Hanken';ax.fillText('Culto de domingo',50,322)}
    if(!p)return; geral+=((e.black?0:e.geral)-geral)*(calmo?1:Math.min(1,dt*5));
    var c1=A.hex(e.cor||(e.modo==='cam'?'#3aa0ff':fundo.cor1)),c2=A.hex(e.cor||(e.modo==='cam'?'#22ffb0':fundo.cor2)),k=calmo||!cor?1:Math.min(1,dt*3); cor=cor?[A.mist(cor[0],c1,k),A.mist(cor[1],c2,k)]:[c1,c2];
    var an=p.luz.map(function(l){return l.a}); A.aplica(p,t,{cor1:cor[0],cor2:cor[1],dupla:1,luz:e.luz,mov:e.mov,vel:.32,forca:.66,geral:geral,batida:t*1.4,abre:.3});
    if(!calmo&&dt)p.luz.forEach(function(l,i){l.a=an[i]+(l.a-an[i])*Math.min(1,dt*5)});
    p.fonte=src;p.ambiente=.2+.8*geral;p.foco=innerWidth>940?[.35,.1]:[.5,0];p.desenha(t);
  },p?[$('#cena-comando')]:[],1700);
  if(p){p.carregado.then(function(){v.mede()},function(){});mouse(s,p)}
  function seloAba(){var c=$('#tb-transmissao',s).getAttribute('aria-selected')==='true';sel.textContent=c?'No ar':'No telão'}
  function poe(o,fd){if(fd){fa=fundo;fundo=fd;fk=0}Object.keys(o).forEach(function(k){e[k]=o[k]});if(!('conta' in o))e.conta=0;e.preta=false;e.logo=false;pinta();v.pede()}
  function pinta(){
    $$('[data-cam]',s).forEach(function(b){b.classList.toggle('on',e.modo==='cam'&&b.dataset.cam===e.cam&&!e.preta)});
    $$('[data-verso]',s).forEach(function(b){b.classList.toggle('on',e.modo==='texto'&&e.letra===b.dataset.verso)});
    $$('[data-salmo]',s).forEach(function(b){b.classList.toggle('on',e.modo==='texto'&&e.letra.indexOf('|Salmos 23:'+b.dataset.salmo)>0)});
    $$('[data-midia]',s).forEach(function(b){b.classList.toggle('on',e.modo==='midia'&&fundo.tipo===b.dataset.midia)});
    $$('[data-c]',s).forEach(function(b){var c=b.dataset.c;b.classList.toggle('on',!!e[{letreiro:'letreiro',logo:'logo',preta:'preta',live:'live',rec:'rec'}[c]])});
    $$('[data-l]',s).forEach(function(b){b.classList.toggle('on',b.dataset.l==='blackout'?e.black:!e.cor)});
    $$('[data-lc]',s).forEach(function(b){liga(b,b.dataset.lc===e.cor)}); $$('[data-le]',s).forEach(function(b){b.classList.toggle('on',b.dataset.le===e.mov)});
    $$('[data-m]',s).forEach(function(b){b.classList.toggle('on',b.dataset.m===e.macro)});
  }
  function rotulo(b,t){b.lastChild.textContent=t}
  s.addEventListener('click',function(ev){
    var b=ev.target.closest('button'),d=b&&b.dataset;if(!d)return; if(!d.m&&!d.d)e.macro='';
    if(d.cam){if(e.cam!==d.cam){camAnt=e.modo==='cam'?e.cam:null;ck=camAnt?0:1}poe({modo:'cam',cam:d.cam})}
    else if(d.verso)poe({modo:'texto',letra:d.verso},{tipo:'aurora',cor1:'#2f6bff',cor2:'#8a3cff',part:.5});
    else if(d.salmo)poe({modo:'texto',letra:b.lastChild.textContent+'|Salmos 23:'+d.salmo},{tipo:'seda',cor1:'#c97a1a',cor2:'#7a3a12',part:.3});
    else if(d.midia)poe({modo:'midia'},MID[d.midia]);
    else if(d.c){e[d.c]=undefined;var k={letreiro:'letreiro',logo:'logo',preta:'preta',live:'live',rec:'rec'}[d.c];e[k]=!b.classList.contains('on');if(k==='letreiro'&&e.letreiro)e.modo='cam';if(k==='live')rotulo(b,e.live?'Transmitindo':'Transmitir');if(k==='rec')rotulo(b,e.rec?'Gravando':'Gravar');pinta();v.pede()}
    else if(d.l){if(d.l==='blackout')e.black=!e.black;else e.cor=null;pinta();v.pede()}
    else if(d.lc){e.cor=d.lc;e.black=false;pinta();v.pede()}
    else if(d.le){e.mov=d.le;e.black=false;pinta();v.pede()}
    else if(d.m){e.black=false;e.cor=null;e.macro=d.m;
      if(d.m==='contagem'){e.luz='respirar';e.mov='holofotes';e.geral=.8;poe({modo:'midia',conta:performance.now()},MID.parede)}
      if(d.m==='louvor'){e.luz='';e.mov='leque';e.geral=1;poe({modo:'texto',letra:'Em silêncio eu venho|te adorar'},{tipo:'aurora',cor1:'#2f6bff',cor2:'#8a3cff',part:.5})}
      if(d.m==='oracao'){e.luz='respirar';e.mov='';e.geral=.35;poe({modo:'midia'},{tipo:'seda',cor1:'#2a4fa8',cor2:'#1a2c6b',part:.3})}
      if(d.m==='festa'){e.luz='ritmo';e.mov='cruzar';e.geral=1.1;poe({modo:'texto',letra:'Toda a casa|canta'},Object.assign({},MID.tunel))}}
  });
  $('#k-geral').addEventListener('input',function(){e.geral=this.value/100;e.black=false;pinta();v.pede()});
  $('.ap-abas',s).addEventListener('aba',function(ev){diz.textContent=ev.detail.dataset.d;seloAba()});
  var ob=new IntersectionObserver(function(l){if(!l[l.length-1].isIntersecting)return;ob.disconnect();Object.keys(fotos).forEach(function(k){fotos[k].loading='eager'});(document.fonts?Promise.all([document.fonts.load('900 20px Hanken'),document.fonts.load('600 20px Hanken')]):Promise.resolve()).then(function(){if(f)f.palavraNova();minis($$('[data-midia]',s));v.pede()});},{rootMargin:'600px'});ob.observe(s);
  pinta();
})();
})();
