/* Palco do site: a foto real recebe a imagem do telao, os fachos e a cor da luz, quadro a quadro. */
(function(){
'use strict';
var N=12;
var VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var FS=`#version 300 es
precision highp float;
in vec2 v;out vec4 o;
uniform sampler2D foto,masc,telao,brilho;
uniform vec2 tam,off,esc,mouse;uniform vec4 rt;uniform float asp,t,modo,forca,ambiente,chao;
uniform vec4 lz[${N}];uniform vec4 og[${N}];uniform vec3 lava,lavb;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fum(vec2 p){return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+19.)*.15;}
void main(){
  vec2 uv=off+v*esc; vec2 par=mouse*.006;
  vec2 u=uv+par*(uv.y-.2);
  vec3 f=texture(foto,u).rgb; vec4 m=texture(masc,u);
  float gente=m.r;
  float borda=gente*(1.-smoothstep(.35,1.,textureLod(masc,u,4.5).r));
  float tela=0.,lado=0.; vec2 s=(uv+par*.35-rt.xy)/(rt.zw-rt.xy);
  if(modo<.5){tela=m.g*(1.-gente);lado=m.b*(1.-gente);}
  vec3 bl=texture(brilho,clamp(s,.03,.97)).rgb;
  vec3 bm=texture(brilho,vec2(.5,.5)).rgb*.5+texture(brilho,vec2(.2,.4)).rgb*.25+texture(brilho,vec2(.8,.4)).rgb*.25;
  // fachos
  vec2 q=vec2(uv.x*asp,uv.y); float nev=fum(vec2(q.x*2.6-t*.05,q.y*2.6+t*.03)); nev=.45+nev*1.0;
  vec3 atras=vec3(0.),fr=vec3(0.),piso=vec3(0.),contra=vec3(0.),lente=vec3(0.);
  for(int i=0;i<${N};i++){
    vec3 c=lz[i].rgb; vec2 a=vec2(og[i].x*asp,og[i].y); float g=og[i].z; vec2 d=vec2(sin(g),cos(g))*vec2(1.,sign(og[i].w)); float ab=abs(og[i].w);
    vec2 r=q-a; float al=dot(r,d), pe=abs(r.x*d.y-r.y*d.x); float w=.006+max(al,0.)*ab;
    float k=smoothstep(w*1.5,0.,pe); k=k*k*.55+smoothstep(w*.55,0.,pe)*.45;
    float x=k*smoothstep(-.004,.02,al)*exp(-max(al,0.)*1.55)*(.012/w*1.3+.16);
    vec3 z=c*x*nev; if(og[i].w<0.) atras+=z; else fr+=z;
    float dl=length(r); lente+=c*(smoothstep(.011,.0,dl)*1.6+.00016/(dl*dl+.0004))*(.4+.6*max(0.,dot(normalize(vec2(.0001)-r*vec2(1.,-1.)),vec2(0.,-1.))));
    if(og[i].w>0.){float px=a.x+tan(clamp(g,-1.2,1.2))*(chao-a.y);vec2 e=vec2(q.x-px,(uv.y-chao)*2.6);piso+=c*exp(-dot(e,e)*26.);}
    contra+=c*.09;
  }
  float L=dot(f,vec3(.3,.5,.2)); vec3 lav=mix(lava,lavb,smoothstep(.2,.8,uv.x+.12*sin(t*.2)));
  vec3 cor;
  if(modo<.5){
    // banda: luz de frente quente e a cor do palco por cima
    vec3 frente_=f*(.62+.5*gente)*mix(vec3(1.),vec3(1.04,1.,.94),gente);
    cor=frente_*(.55+.45*ambiente)+L*lav*(gente>.5?.9:1.5);
    float baixo=smoothstep(.5,.75,uv.y)*(1.-gente);
    cor+=(L*1.7+.012)*(piso*2.4+bl*.9*exp(-max(uv.y-.5,0.)*2.6))*baixo;
    vec2 dd=max(max(rt.xy-uv,uv-rt.zw),0.); float ds=length(dd*vec2(asp,1.));
    cor+=bl*(.10*exp(-ds*7.)+.03*exp(-ds*2.))*(1.-gente*.7)*(1.-tela);
    cor+=lav*.035*(1.-uv.y*.5)*nev*(1.-gente);
  }else{
    // salao claro: a parede recebe a cor
    float par2=1.-gente; float qd=1.-smoothstep(.0,1.1,uv.y);
    cor=f*L*(.10+.22*ambiente)*mix(vec3(1.),vec3(.8,.9,1.15),.6);
    cor+=pow(L,1.25)*lav*(2.1*par2+.75*gente)*(.55+.6*qd);
    cor+=pow(L,1.1)*piso*2.2;
  }
  vec3 im=texture(telao,s).rgb;
  if(modo<.5){cor=mix(cor,im*1.36,tela*.985);vec2 s2=vec2(fract(uv.x<.5?uv.x*2.6+.02:(uv.x-.85)*2.6+.35),clamp((uv.y-.06)*2.4,0.,1.));vec2 s3=vec2(uv.x<.5?.62+uv.x*2.5:(uv.x-.85)*2.5,clamp((uv.y-.05)*2.35,0.,1.));cor=mix(cor,texture(telao,s3).rgb*.5+texture(brilho,s3).rgb*.18,lado);}
  cor+=borda*(bl*.34*exp(-max(uv.y-rt.w,0.)*4.)+contra*.42*(.25+L*2.));
  cor+=atras*(1.-gente)*forca+fr*(1.-gente*(modo<.5?.55:.93))*forca*(1.-tela*.45)+lente*forca*(1.-gente);
  // poeira fora de foco, perto da camera
  for(int i=0;i<2;i++){float e=2.2+float(i)*2.6;vec2 z=vec2(uv.x*asp,uv.y)*e+mouse*(.10-.03*float(i))+vec2(t*.03,-t*.045)*(1.+float(i));vec2 g=floor(z),k=fract(z)-.5,r=vec2(h(g+2.),h(g+5.))-.5;float R=.05+.06*h(g+8.);cor+=(contra+bm*.12)*smoothstep(R,R*.55,length(k-r*.6))*step(.62,h(g+11.))*(.10+.10*sin(t*.7+h(g)*6.));}
  float vg=1.-.35*pow(length((v-.5)*vec2(1.05,.9)),2.2)*2.; cor*=vg;
  cor=cor/(1.+max(cor-.72,0.)*.75); cor=pow(max(cor,0.),vec3(.94));
  cor+=(h(v*tam+fract(t)*61.)-.5)*.018;
  o=vec4(cor,1.);
}`;
function carrega(u){return new Promise(function(ok,no){var i=new Image();i.onload=function(){(i.decode?i.decode():Promise.resolve()).then(function(){ok(i)},function(){ok(i)})};i.onerror=no;i.src=u})}

/* cenas: mascara no lugar certo de cada foto (x,y de 0 a 1) */
var CENAS={
  culto:{foto:'img/palco/culto.webp',masc:'img/palco/culto-m.webp',modo:0,rt:[.2646,.048,.7396,.48],chao:.72,
    luz:[[.05,-.02,1],[.17,-.02,1],[.29,-.02,1],[.41,-.02,1],[.59,-.02,1],[.71,-.02,1],[.83,-.02,1],[.95,-.02,1],[.10,.64,-1],[.222,.60,-1],[.788,.60,-1],[.90,.64,-1]]},
  salao:{foto:'img/palco/salao.webp',masc:'img/palco/salao-m.webp',modo:1,rt:[.2,0,.8,.3],chao:.93,
    luz:[[.04,-.02,1],[.155,-.02,1],[.27,-.02,1],[.385,-.02,1],[.5,-.02,1],[.615,-.02,1],[.73,-.02,1],[.845,-.02,1],[.96,-.02,1],[.2,.86,-1],[.455,.80,-1],[.80,.86,-1]]}
};
function Palco(tela,nome,op){
  op=op||{}; var c=CENAS[nome], gl=tela.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:!!op.guarda});
  if(!gl)return null;
  var me={cena:c,n:N,luz:[],lavA:[0,0,0],lavB:[0,0,0],mouse:[0,0],forca:1,ambiente:1,fonte:null,foco:[.5,0],pronto:false}, mx=0,my=0;
  for(var i=0;i<N;i++)me.luz.push({r:0,g:0,b:0,d:0,a:0,w:.05});
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x}
  var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);var lp=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
  var U=function(n){return gl.getUniformLocation(pr,n)}, u={}; ['tam','off','esc','mouse','rt','asp','t','modo','forca','ambiente','chao','lz','og','lava','lavb'].forEach(function(n){u[n]=U(n)});
  var T=['foto','masc','telao','brilho'].map(function(n,i){var x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(U(n),i);return x});
  function sobe(i,img,mip){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,T[i]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);if(mip){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)}}
  var asp=1.6, b0=document.createElement('canvas'), b1=document.createElement('canvas'), x0=b0.getContext('2d'), x1=b1.getContext('2d'); b0.width=32;b0.height=18;b1.width=16;b1.height=9;
  me.carregado=Promise.all([carrega(c.foto),carrega(c.masc)]).then(function(r){asp=r[0].width/r[0].height;sobe(0,r[0]);sobe(1,r[1],true);me.pronto=true;return me});
  me.desenha=function(t){
    if(!me.pronto)return; var W=tela.width,H=tela.height,f=me.fonte;
    if(f&&(f.videoWidth||f.width||f.naturalWidth)&&!(f.tagName==='VIDEO'&&f.readyState<2)){
      try{sobe(2,f); x0.drawImage(f,0,0,32,18); x1.drawImage(b0,0,0,16,9); sobe(3,b1)}catch(e){}
    }
    var ta=W/H, ex=1,ey=1; if(ta>asp)ey=asp/ta;else ex=ta/asp;
    mx+=(me.mouse[0]-mx)*.06; my+=(me.mouse[1]-my)*.06;
    if(me.recorte){var q=me.recorte,qx=Math.max(0,Math.floor(q[0]*W)-2),qy=Math.max(0,Math.floor((1-q[1]-q[3])*H)-2);gl.enable(gl.SCISSOR_TEST);gl.scissor(qx,qy,Math.ceil(q[2]*W)+4,Math.ceil(q[3]*H)+4)}
    gl.viewport(0,0,W,H);gl.uniform2f(u.tam,W,H);gl.uniform2f(u.esc,ex,ey);gl.uniform2f(u.off,(1-ex)*me.foco[0],(1-ey)*me.foco[1]);me.corte=[(1-ex)*me.foco[0],(1-ey)*me.foco[1],ex,ey,asp];gl.uniform2f(u.mouse,mx,my);
    gl.uniform4fv(u.rt,c.rt);gl.uniform1f(u.asp,asp);gl.uniform1f(u.t,t);gl.uniform1f(u.modo,c.modo);gl.uniform1f(u.forca,me.forca);gl.uniform1f(u.ambiente,me.ambiente);gl.uniform1f(u.chao,c.chao);
    var a=new Float32Array(N*4),b=new Float32Array(N*4);
    for(var i=0;i<N;i++){var l=me.luz[i],g=c.luz[i];a[i*4]=l.r*l.d;a[i*4+1]=l.g*l.d;a[i*4+2]=l.b*l.d;b[i*4]=g[0];b[i*4+1]=g[1];b[i*4+2]=l.a;b[i*4+3]=l.w*g[2]}
    gl.uniform4fv(u.lz,a);gl.uniform4fv(u.og,b);gl.uniform3fv(u.lava,me.lavA);gl.uniform3fv(u.lavb,me.lavB);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
  return me;
}

/* ---- efeitos prontos de luz, com os mesmos nomes do programa ---- */
var P2=Math.PI*2, fr=function(x){return x-Math.floor(x)}, sv=function(k){k=k<0?0:k>1?1:k;return k*k*(3-2*k)}, S=function(x){return Math.sin(P2*x)};
function sorte(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)}
function hsv(h,s,v){h=fr(h)*6;var i=Math.floor(h),f=h-i,p=v*(1-s),q=v*(1-s*f),t=v*(1-s*(1-f));return [[v,t,p],[q,v,p],[p,v,t],[p,q,v],[t,p,v],[v,p,q]][i%6]}
function hex(c){return [1,3,5].map(function(i){return Math.pow(parseInt(c.substr(i,2),16)/255,1.6)})}
var mist=function(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k]};
var CORES={
  arcoiris:function(e){return hsv(e.x*.5+e.f*e.k,1,1)},
  misturar:function(e){return mist(e.c1,e.c2,.5+.5*S(e.x-e.f*e.k))},
  pordosol:function(e){return hsv(.92+.13*S(e.x*.4-e.f*(.2+e.k*.5)),1,1)},
  aurora:function(e){var n=.6*S(e.x*.35-e.f*(.3+e.k))+.4*S(e.x*.21+e.f*.7);e.d*=1-e.k*.45*(.5+.5*S(e.x*.5-e.f*1.3));return hsv(.55+.21*n,.95,1)},
  oceano:function(e){var n=.5+.5*S(e.x*.7-e.f*(.3+e.k));e.d*=1-e.k*.4*(1-n);return [0,.2+.55*n,1-.3*n]},
  fogo:function(e){var r=.5+e.v,n=.5+.25*Math.sin(e.t*7.3*r+e.i*1.7)+.25*Math.sin(e.t*13.1*r+e.i*4.1);e.d*=1-e.k*.6*(1-n);return [1,.1+.32*n,.01]},
  dourado:function(e){var d=fr(e.x*.6-e.f),g=d<.18?Math.sin(Math.PI*d/.18):0;e.d*=1-e.k*.55*(1-g);return [1,.55+.3*g,.1+.5*g]},
  batida:function(e){var s=Math.floor(e.b),k=sv(fr(e.b)*6);return mist(hsv((s-1)*.381966,1,1),hsv(s*.381966,1,1),k)}
};
var LUZ={
  respirar:function(e){return 1-e.k*(.5+.5*Math.cos(P2*(e.x-e.f*.5)))},
  ola:function(e){var d=fr(e.x-e.f),w=Math.max(.15,e.k*.7);return d<w?Math.sin(Math.PI*d/w):0},
  centro:function(e){var d=fr(e.x-Math.abs(e.f-.5)*1.2),w=Math.max(.2,e.k*.7);return d<w?Math.sin(Math.PI*d/w):0},
  correr:function(e){return Math.floor(fr(e.x)*e.n)===e.i?1:1-e.k},
  cometa:function(e){var d=fr(e.x-e.f*.85),w=.15+e.k*.45;return d<w?Math.pow(1-d/w,1.8):0},
  parimpar:function(e){return 1-e.k+e.k*sv(.5+1.4*S(e.x)*(e.i%2?-1:1))},
  ritmo:function(e){return 1-e.k+e.k*Math.exp(-fr(e.b)*3.2)}
};
var MOV={
  circulo:function(e){e.a+=.55*e.k*Math.cos(P2*(e.x-e.f*.5));e.l*=1+.3*e.k*S(e.x-e.f*.5)},
  oito:function(e){e.a+=.62*e.k*S(e.x-e.f*.5);e.l*=1+.25*e.k*S(2*(e.x-e.f*.5))},
  varredura:function(e){e.a+=.66*e.k*S(e.x-e.f*.25)},
  espelho:function(e){e.a+=.6*e.k*S(e.x)*(e.f<.5?-1:1)},
  cruzar:function(e){e.a+=.62*e.k*(e.f<.5?1:-1)*(.4+.6*S(e.x))},
  leque:function(e){e.a+=.9*e.k*(e.f-.5)*2*(.5+.5*S(e.x))},
  holofotes:function(e){e.a+=e.k*(.5*S(e.x*.31+e.i*.33)+.24*S(e.x*.73+e.i*.75))},
  pose:function(e){var s=Math.floor(e.b/2),k=sv(fr(e.b/2)*4),z=e.i%2?-1:1,q=function(n){return sorte(Math.floor(e.i/2)+5,n)-.5};e.a+=1.5*e.k*z*(q(s-1)+(q(s)-q(s-1))*k)}
};
/* r = {cor1,cor2 (0..1), cor,luz,mov (nomes), vel,forca (0..1), geral, batida, base (angulo de repouso)} */
function aplica(p,t,r){
  var n=p.n,s=[0,0,0],sb=[0,0,0],q=0,qb=0;
  for(var i=0;i<n;i++){
    var g=p.cena.luz[i], v=.05*Math.pow(40,r.vel==null?.4:r.vel), e={t:t,v:v,x:(r.fase==null?t*v:r.fase),k:r.forca==null?.6:r.forca,i:i,n:n,f:g[0],b:r.batida||0,c1:r.cor1,c2:r.cor2||r.cor1,d:1,a:(r.abre==null?.35:r.abre)*(.5-g[0])*(g[2]<0?-1.1:1),l:1};
    var c=r.cor&&CORES[r.cor]?CORES[r.cor](e):(i%2&&r.dupla?e.c2:e.c1);
    if(r.luz&&LUZ[r.luz])e.d*=LUZ[r.luz](e);
    if(r.mov&&MOV[r.mov])MOV[r.mov](e);
    var o=p.luz[i], d=Math.max(0,e.d)*(r.geral==null?1:r.geral)*(g[2]<0?.75:1);
    o.r=c[0];o.g=c[1];o.b=c[2];o.d=d;o.a=e.a;o.w=(r.largura||.052)*(g[2]<0?.8:1)/Math.sqrt(e.l);
    var k=1-g[0]; for(var j=0;j<3;j++){s[j]+=c[j]*d*k;sb[j]+=c[j]*d*g[0]} q+=k;qb+=g[0];
  }
  p.lavA=[s[0]/q,s[1]/q,s[2]/q];p.lavB=[sb[0]/qb,sb[1]/qb,sb[2]/qb];
}
/* os fachos viram para um ponto da imagem (x,y de 0 a 1), com forca de 0 a 1 */
function mira(p,x,y,k){
  var c=p.corte; if(!c||k<=0)return; var u=c[0]+x*c[2], v=c[1]+y*c[3];
  for(var i=0;i<p.n;i++){var g=p.cena.luz[i],s=g[2]<0?-1:1,dy=Math.max(.12,(v-g[1])*s),a=Math.atan2((u-g[0])*c[4],dy);a=Math.max(-1.15,Math.min(1.15,a));p.luz[i].a+=(a-p.luz[i].a)*k*(s<0?.55:.85)}
}
window.AltarisPalco={Palco:Palco,aplica:aplica,mira:mira,hex:hex,mist:mist,CORES:CORES,LUZ:LUZ,MOV:MOV};
})();
