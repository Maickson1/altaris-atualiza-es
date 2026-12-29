/* Fundos do telao feitos para o site: dois lisos e dois com palavra. */
(function(){
'use strict';
var VS='#version 300 es\nin vec2 p;out vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
var BASE=`#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform float t,asp,alfa,part,larg;uniform vec3 a,b;uniform sampler2D txt;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float s=0.,k=.5;for(int i=0;i<5;i++){s+=n(p)*k;p=p*2.03+11.7;k*=.5;}return s;}
float pal(vec2 u,vec2 dx,vec2 dy){return textureGrad(txt,u,dx,dy).r;}
vec3 poeira(vec2 p){vec3 s=vec3(0.);for(int i=0;i<3;i++){float e=5.+float(i)*4.;vec2 q=p*e+vec2(sin(t*.2+float(i))*.4,t*(.12+.06*float(i)));vec2 g=floor(q);vec2 f=fract(q)-.5;vec2 r=vec2(h(g+3.1),h(g+7.7))-.5;float d=length(f-r*.7);float br=pow(.5+.5*sin(t*(.6+h(g))+h(g+1.)*6.3),3.);s+=mix(b,vec3(1.),.45)*smoothstep(.05,.0,d)*br*step(h(g+9.),part*.75);}return s;}
`;
var FIM='\nvoid main(){vec2 p=vec2((v.x-.5)*asp,v.y-.5);vec3 c=cena(p);c+=poeira(p)*.75;c*=1.-.55*pow(length(vec2(v.x-.5,v.y-.5))*1.25,2.4);c+=(h(v*913.+fract(t))-.5)*.014;o=vec4(pow(max(c,0.),vec3(.92)),1.)*alfa;}';
var CENAS={
 aurora:`vec3 cena(vec2 p){float y=p.y+.5;vec3 c=mix(a*.05,b*.10,y);vec2 g=p*46.;float e=h(floor(g));c+=vec3(.8,.9,1.)*step(.985,e)*smoothstep(.28,.0,length(fract(g)-.5))*(.35+.35*sin(t*1.5+e*90.))*(1.-y);
  for(int i=0;i<3;i++){float f=float(i);float x=p.x*(1.1+f*.35)+f*3.1;float l=.30+.13*f+.17*(fb(vec2(x*1.1+t*.10,t*.07+f*4.))-.5)*2.;float d=l-y;float r=.55+.45*n(vec2(x*16.+t*.5,f*7.+t*.12));r*=.6+.55*n(vec2(x*4.5-t*.22,f));float k=smoothstep(-.02,.012,d)*exp(-max(d,0.)*(4.3+f*1.7));c+=mix(a,b,clamp(d*3.6+f*.18,0.,1.))*k*r*(1.05-f*.2);c+=a*exp(-abs(d)*60.)*.22*r;}
  float m=.86+.10*(fb(vec2(p.x*2.2+4.,1.))-.5)*2.;c=mix(c,a*.012,smoothstep(m-.004,m+.004,y));return c;}`,
 seda:`vec3 cena(vec2 p){vec2 q=p*1.35+vec2(.3,.1);float T=t*.22;for(int i=1;i<6;i++){float f=float(i);q.x+=.46/f*sin(f*2.1*q.y+T*1.3+f*1.7);q.y+=.40/f*cos(f*1.8*q.x+T+f*.9);}
  float w=.5+.5*sin(q.x*2.1+q.y*1.6);float br=pow(.5+.5*sin(q.x*3.4-q.y*2.2+1.),3.);float fio=pow(1.-abs(sin(q.x*1.7+q.y*2.4)),7.);
  vec3 c=mix(a,b,smoothstep(.15,.85,w));c*=.16+.62*br;c+=mix(c,vec3(1.),.4)*fio*.32*(.3+br);return c;}`,
 parede:`vec3 cena(vec2 p){float z=1./(1.+p.x*.26);vec2 q=vec2(p.x*z,p.y*z);float R=6.;vec2 g=vec2(q.x,q.y+.5+.02*sin(t*.3))*R;float l=floor(g.y);float s=mod(l,2.)<.5?1.:-1.;g.x+=s*t*.24+l*1.73;float W=larg+.42;vec2 u=vec2(g.x/W,fract(g.y));float id=floor(u.x);
  vec2 k=vec2(fract(u.x)*W/larg,(u.y-.08)/.84);vec2 dx=vec2(dFdx(g.x),0.)/larg,dy=vec2(0.,abs(dFdy(g.y))/.84);float m=k.x<1.&&k.y>0.&&k.y<1.?pal(k,dx,dy):0.;
  vec2 k2=k+vec2(.035/larg,.05);float sm=k2.x<1.&&k2.y>0.&&k2.y<1.?pal(k2-vec2(.07/larg,.1),dx,dy):0.;
  float br=h(vec2(id,l));float ac=pow(.5+.5*sin(t*.55+br*6.3),6.);float luz=exp(-pow((p.x-p.y*.4-1.5*sin(t*.23))*1.7,2.));
  vec3 fundo=mix(a,b,.5+p.x*.4)*(.045+.09*luz);vec3 c=fundo*(1.-sm*.6);vec3 cor=mix(a,b,fract(br*3.7));c=mix(c,cor*(.12+.34*luz+.9*ac)+vec3(1.)*ac*.28,m);return c;}`,
 tunel:`vec3 cena(vec2 p){p+=vec2(.09*sin(t*.21),.05*cos(t*.17));vec2 q=vec2(p.x/asp*1.55,p.y*1.55);float ax=abs(q.x),ay=abs(q.y);float d=max(ax,ay);float z=.36/max(d,.0015);float lado=ax>ay?(q.x>0.?0.:1.):(q.y>0.?2.:3.);float sg=lado<.5?-1.:1.;float s=(lado<1.5?q.y:lado<2.5?q.x:-q.x)/d;
  float F=lado<2.?3.:4.;float y=(s*.5+.5)*F;float l=floor(y);float W=(larg+.5)*.42;float x=sg*(z*1.25+t*.34)+l*.77+lado*1.31;float id=floor(x/W);vec2 k=vec2(fract(x/W)*W/(larg*.42),(fract(y)-.1)/.8);
  float e=1.25*z/max(d,.002)*.0016;vec2 dx=vec2(e/(larg*.42),0.),dy=vec2(0.,F*.0012/d);float m=k.x<1.&&k.y>0.&&k.y<1.?pal(k,dx,dy):0.;
  float br=h(vec2(id+lado*7.,l));float nev=exp(-z*.36);float on=pow(.5+.5*sin(z*1.5+t*1.15+br*1.2),4.);vec3 cor=mix(a,b,clamp(br*1.2-.1,0.,1.));
  vec3 c=mix(a,b,.5+.5*sin(z*.7-t*.4))*.09*nev;c+=cor*m*(.38+1.2*on)*nev+vec3(1.)*m*on*.3*nev;c+=mix(a,b,.5)*exp(-d*8.)*.95;return c;}`
};
var LISTA=[['aurora','Aurora','#1fd8a4','#3a6bff',''],['seda','Seda','#7a3cff','#ff3d8b',''],['parede','Parede de palavras','#2f7bff','#22d3ff','SANTO'],['tunel','Túnel de palavras','#ff7a1f','#ffc23d','GLÓRIA']];
function rgb(c){return [1,3,5].map(function(i){return parseInt(c.substr(i,2),16)/255})}
function Fundo(tela){
  var gl=tela.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true}); if(!gl)return null;
  function sh(t,s){var x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  var ps={}, vs=sh(gl.VERTEX_SHADER,VS), ts={}, me={};
  function prog(k){if(ps[k])return ps[k];var p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,sh(gl.FRAGMENT_SHADER,BASE+CENAS[k]+FIM));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));var u={p:p};['t','asp','alfa','part','larg','a','b','txt'].forEach(function(n){u[n]=gl.getUniformLocation(p,n)});return ps[k]=u}
  function palavra(s){
    s=(s||'').toUpperCase().trim()||' '; if(ts[s])return ts[s];
    var c=document.createElement('canvas'),x=c.getContext('2d'),f='900 220px Hanken,"Arial Black",sans-serif';x.font=f;var w=Math.max(40,x.measureText(s).width);c.width=Math.min(4096,Math.ceil(w)+16);c.height=192;
    x.fillStyle='#000';x.fillRect(0,0,c.width,192);x.font=f;x.fillStyle='#fff';x.textBaseline='alphabetic';var alto=/[À-ÖØ-Ý]/.test(s);x.setTransform((c.width-16)/w,0,0,alto?.86:1.1,8,alto?184:180);x.fillText(s,0,0);
    var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    var ks=Object.keys(ts); if(ks.length>24){gl.deleteTexture(ts[ks[0]].t);delete ts[ks[0]]}
    return ts[s]={t:t,l:c.width/192};
  }
  /* o={tipo,cor1,cor2,part,palavra}; alfa<1 mistura por cima do que ja esta desenhado */
  me.desenha=function(o,t,alfa){
    var u=prog(o.tipo),w=palavra(o.palavra);gl.viewport(0,0,tela.width,tela.height);gl.useProgram(u.p);
    if(alfa==null)alfa=1; if(alfa<1){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}else gl.disable(gl.BLEND);
    gl.bindTexture(gl.TEXTURE_2D,w.t);gl.uniform1i(u.txt,0);gl.uniform1f(u.larg,w.l);gl.uniform1f(u.t,t);gl.uniform1f(u.asp,tela.width/tela.height);gl.uniform1f(u.alfa,alfa);gl.uniform1f(u.part,o.part==null?.4:o.part);
    gl.uniform3fv(u.a,rgb(o.cor1));gl.uniform3fv(u.b,rgb(o.cor2));gl.drawArrays(gl.TRIANGLES,0,3);
  };
  me.palavraNova=function(){Object.keys(ts).forEach(function(k){gl.deleteTexture(ts[k].t);delete ts[k]})};
  return me;
}
window.AltarisFundos={Fundo:Fundo,LISTA:LISTA};
})();
