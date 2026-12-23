// Água: simulação de ondas/espuma na GPU em volta do barco + superfície visual.
import * as T from 'three';
import { FROTA } from './frota.js';
import { X0, LX, LZ, NX, NZ, REBOJOS } from './rio.js';

const JAN = 128, CAP = 14; // janela da simulação (m) e obstáculos por quadro
const quad = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`;
const campo = `uniform sampler2D tCampo; uniform float uNivel,uForca;
vec4 lerCampo(vec2 p){ return texture2D(tCampo,((p-vec2(${X0}.,0.))/2.+.5)/vec2(${NX}.,${NZ}.)); }`;

const SIM = `precision highp float; varying vec2 vUv; uniform sampler2D tAnt,tRuido; uniform vec2 uCentro,uDesl; uniform float uPx,uDt,uT,uOnda;
uniform vec4 uQueda; uniform vec4 uRemo,uCasco,uForma,uBarco,uMotor,uCap[${CAP}],uCapP[${CAP}],uReb[${REBOJOS.length}]; ${campo}
void main(){
  vec2 p=uCentro+(vUv-.5)*${JAN}.; vec4 f=lerCampo(p); float prof=uNivel-f.r; vec2 vel=f.gb*uForca;
  vec2 uv=vUv+uDesl-vel*uDt/${JAN}.; vec4 c=texture2D(tAnt,uv);
  vec4 e=texture2D(tAnt,uv+vec2(uPx,0.)),d=texture2D(tAnt,uv-vec2(uPx,0.)),n=texture2D(tAnt,uv+vec2(0.,uPx)),s=texture2D(tAnt,uv-vec2(0.,uPx));
  // alfa guarda duas coisas: 1 = sólido, negativo = areia em suspensão
  float areia=max(0.,-c.a); areia=mix(areia,(max(0.,-e.a)+max(0.,-d.a)+max(0.,-n.a)+max(0.,-s.a))*.25,.08)*exp(-uDt/9.); e.a=step(.5,e.a); d.a=step(.5,d.a); n.a=step(.5,n.a); s.a=step(.5,s.a);
  // vizinho sólido devolve a própria altura: a onda reflete em margens, pedras e troncos
  float lap=mix(e.r,c.r,e.a)+mix(d.r,c.r,d.a)+mix(n.r,c.r,n.a)+mix(s.r,c.r,s.a)-4.*c.r;
  float h=c.r, v=c.g+lap*.03, esp=c.b;
  float solido=step(prof,.02), ru=texture2D(tRuido,p*.09-vel*uT*.02).r;
  v*=mix(.994,.955,smoothstep(.6,.08,prof));
  v+=(mix(e.g,c.g,e.a)+mix(d.g,c.g,d.a)+mix(n.g,c.g,n.a)+mix(s.g,c.g,s.a)-4.*c.g)*.03; // a marola miúda some logo, a onda comprida chega na beira
  vec2 fr=vec2(sin(uBarco.z),cos(uBarco.z)),r=p-uBarco.xy; v*=1.-.011*exp(-dot(r,r)/(uCasco.x*uCasco.x*2.))-.05*smoothstep(.1,.35,abs(h)); /* perto do casco nada muda; longe a onda viaja mais */ float a=dot(r,fr),l=dot(r,vec2(fr.y,-fr.x)),vb=clamp(uBarco.w,-6.5,6.5),av=abs(vb),sg=sign(vb);
  float lr=uCasco.x/3.45, wr=uCasco.y/.62, cr=pow(lr,.6); // tudo em proporção à canoa
  float lat=exp(-l*l/(.42*wr*wr));
  v+=lat*uOnda*uForma.z*vb*.0052*(exp(-pow((a-2.9*lr)/(.6*cr),2.))-.6*exp(-pow((a+2.7*lr)/(.55*cr),2.)));
  v-=lat*exp(-a*a/(5.*lr*lr))*uMotor.y*.004*uOnda;
  float proa=exp(-pow((a-sg*2.7*lr)/(.55*cr),2.))*exp(-pow((abs(l)-.55*wr*mix(1.,.8,step(1.5,wr)))/(.3*sqrt(wr)),2.));
  esp+=proa*smoothstep(1.8,6.,av)*.16;
  vec2 pm=(r+fr*uCasco.z)/clamp(wr*.75,1.,2.6); esp+=exp(-dot(pm,pm)/.3)*abs(uMotor.x)*(.045+.13*smoothstep(1.,4.5,av)); v+=(ru-.5)*exp(-dot(pm,pm)/.6)*abs(uMotor.x)*.03*uOnda;
  if(uRemo.z>0.){ vec2 q=p-uRemo.xy; float D=dot(q,q); esp+=exp(-D/.07)*uRemo.z*.16; v+=(exp(-D/.3)-.5*exp(-D/.6))*uRemo.z*uRemo.w*.012*uOnda; } // pá ou vara na água
  float lama=0.; if(uQueda.w!=0.){ vec2 q=p-uQueda.xy; float D=dot(q,q)/(uQueda.z*uQueda.z); v-=abs(uQueda.w)*(exp(-D)-.25*exp(-D*.25))*uOnda; esp+=exp(-D*.9)*abs(uQueda.w)*(uQueda.w<0.?3.:2.); lama=uQueda.w<0.?exp(-D*.5)*.22:0.; } // o que cai na água: positivo é coisa, negativo é barranco, que turva
  float raso=smoothstep(uCasco.w+1.16,uCasco.w+.26,prof)*smoothstep(.03,.15,prof), grao=smoothstep(.3,.7,texture2D(tRuido,p*.21+uT*.13).r); // a hélice revira o fundo; a vara levanta um tufo
  areia+=exp(-dot(pm,pm)/1.3)*abs(uMotor.x)*raso*grao*.22;
  areia+=lama; if(uRemo.z>0.){ vec2 q=p-uRemo.xy; areia+=exp(-dot(q,q)/.1)*raso*uRemo.z*.05; }
  for(int i=0;i<${CAP};i++){ vec4 k=uCap[i],q=uCapP[i]; if(q.x<=0.) continue;
    vec2 ab=k.zw-k.xy,pa=p-k.xy; float t=clamp(dot(pa,ab)/max(dot(ab,ab),1e-4),0.,1.),D=length(pa-ab*t)-q.x;
    solido=max(solido,step(D,0.)*q.y); float b=smoothstep(.6,0.,abs(D)); esp+=b*q.z*smoothstep(.45,.75,ru)*.05; v+=b*q.z*(ru-.5)*.006; }
  for(int i=0;i<${REBOJOS.length};i++){ float R=length(p-uReb[i].xy)/uReb[i].z; esp+=smoothstep(.62,.7,ru)*exp(-R*R*2.)*.012*uForca; h-=exp(-R*R*7.)*.0035*uForca; }
  float praia=smoothstep(.5,.1,prof)*smoothstep(.0,.05,prof), quebra=smoothstep(.022,.09,abs(h))*praia; esp+=quebra*(.05+.09*ru); areia+=quebra*.035; // a onda quebra no raso e turva a beira
  h+=v; h*=.998; esp*=exp(-uDt/3.4);
  vec2 b=smoothstep(.5,.42,abs(vUv-.5)); float bd=b.x*b.y;
  gl_FragColor=vec4(clamp(h,-.8,.8)*bd*(1.-solido),clamp(v,-.3,.3)*bd*(1.-solido),clamp(esp,0.,1.)*bd,solido>.5?1.:-clamp(areia,0.,1.)*bd);
}`;

const VERT = `#include <common>
#include <shadowmap_pars_vertex>
uniform sampler2D tSim; uniform vec2 uCentro; uniform float uT,uVento; varying vec3 vP; ${campo}
void main(){
  vec4 worldPosition=modelMatrix*vec4(position,1.); vec2 p=worldPosition.xz; vec2 uv2=(p-uCentro)/${JAN}.+.5;
  float dentro=step(abs(uv2.x-.5),.5)*step(abs(uv2.y-.5),.5), pr=uNivel-lerCampo(p).r;
  float h=texture2D(tSim,uv2).r*dentro+(sin(p.x*.5+uT*1.1)*.022+sin(p.y*.36-uT*1.4+p.x*.2)*.028)*(1.+uVento*2.4)*smoothstep(0.,1.5,pr);
  worldPosition.y=uNivel+h; vP=worldPosition.xyz; vec3 transformedNormal=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;
  #include <shadowmap_vertex>
  gl_Position=projectionMatrix*viewMatrix*worldPosition;
}`;

const FRAG = `precision highp float;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
uniform sampler2D tSim,tRuido; uniform vec2 uCentro; uniform float uT,uModo,uNub,uChuva,uVento; uniform vec2 uNev; uniform vec3 uLuz; uniform vec4 uLamp[3]; uniform vec3 uAreia,uSol,uCeu,uRaso,uFundo,uPretaR,uPretaF,uEsp,uNevoa; uniform vec4 uBarco,uCasco,uForma,uLua; varying vec3 vP; ${campo}
vec2 pingos(vec2 p,float esc,float sem){ // anéis de gota: inclinação e brilho
  vec2 q=p*esc, c=floor(q); float r1=fract(sin(dot(c,vec2(127.1,311.7))+sem)*43758.5), t=uT*1.5+r1*7., k=floor(t);
  vec2 h=fract(sin(vec2(dot(c,vec2(12.9,78.2))+k*3.1+sem,dot(c,vec2(39.3,11.1))+k*5.7))*43758.5); float a=fract(t), d=length(q-c-.3-.4*h), on=step(fract(h.x*7.3+h.y*3.),uChuva);
  float R=a*.3, l=smoothstep(.05,0.,abs(d-R))*(1.-a)*on; return vec2(l*sign(d-R),l); }
void main(){
  vec2 p=vP.xz, rb=p-uBarco.xy, fb=vec2(sin(uBarco.z),cos(uBarco.z)); float sb=dot(rb,fb)/uCasco.x, lb=abs(dot(rb,vec2(fb.y,-fb.x)));
  if(abs(sb)<.99 && lb<.9*uCasco.y*(sb>0.?uForma.w+(1.-uForma.w)*(1.-pow(sb,uForma.x)):1.-uForma.y*sb*sb)) discard; // sem água dentro da canoa
  vec4 f=lerCampo(p); float prof=uNivel-f.r; vec2 vel=f.gb*uForca; float rap=length(vel);
  // mapa de fluxo em duas fases: o desenho anda com a corrente sem se deformar
  float base=texture2D(tRuido,p*.013).r, T1=3.2, f1=fract(uT/T1+base), f2=fract(f1+.5), w=abs(f1*2.-1.);
  vec4 n1=texture2D(tRuido,(p-vel*f1*T1)*.045), n2=texture2D(tRuido,(p-vel*f2*T1)*.045+.37), n=mix(n1,n2,w);
  vec4 m1=texture2D(tRuido,(p-vel*f1*T1)*.13+.2), m2=texture2D(tRuido,(p-vel*f2*T1)*.13+.6), m=mix(m1,m2,w);
  vec2 uv2=(p-uCentro)/${JAN}.+.5; float in2=step(abs(uv2.x-.5),.499)*step(abs(uv2.y-.5),.499), px=1./512.*1.5;
  vec4 s=texture2D(tSim,uv2)*in2; float hx=(texture2D(tSim,uv2+vec2(px,0.)).r-s.r)*in2, hz=(texture2D(tSim,uv2+vec2(0.,px)).r-s.r)*in2;
  vec2 g=vec2(hx,hz)/(px*${JAN}.)*1.5+(n.gb-.5)*(.10+rap*.10)+(m.gb-.5)*(.07+rap*.09); g*=1.+uVento*.7;
  float gota=0.; if(uChuva>.02){ vec2 a=pingos(p,.9,0.),b=pingos(p+3.7,1.5,9.); gota=a.y+b.y*.7; g+=(a.x+b.x)*.35; }
  vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(cameraPosition-vP);
  // cor por profundidade, em faixas suaves
  float dp=prof+(n.r-.5)*.9, t=1.-exp(-max(dp,0.)*.62), fx=floor(t*5.)/5.; t=mix(t,fx+smoothstep(.0,.35,fract(t*5.))*.2,.55);
  vec3 col=mix(mix(uRaso,uPretaR,f.a),mix(uFundo,uPretaF,f.a),t);
  col*=.86+.28*smoothstep(.25,.75,n.r); col*=1.+.16*smoothstep(.5,.72,m.r)*(.35+rap*.45);
  float areia=clamp(-s.a,0.,1.); areia=smoothstep(.04,.6,areia*(.55+.9*m.r)); col=mix(col,mix(vec3(.17,.065,.016),uAreia,f.a)*(.7+.6*m.r),areia*.8);
  float sombra=mix(mix(.52,1.,getShadowMask()),.7,uNub);
  float dif=clamp(dot(N,uSol),0.,1.)/.75; col*=mix(.55,1.12,clamp(dif*sombra,0.,1.2));
  float fre=pow(1.-max(dot(N,V),0.),3.); col=mix(col,uCeu,clamp(fre*.75+.05,0.,.7)*mix(.6,1.,sombra));
  float esp=pow(max(dot(reflect(-uSol,N),V),0.),70.); col+=(smoothstep(.2,.9,esp)*.13+smoothstep(.35,.6,esp)*smoothstep(.56,.68,mix(m.r,n.r,.35))*.4)*sombra*(1.-uNub)*(1.-uLua.w)*vec3(1.,.93,.78); col+=gota*.13;
  // espuma: margem, corredeira sobre o raso e esteira
  float marg=smoothstep(.22,.0,prof-clamp(s.r,-.1,.12)*1.6+(m.r-.5)*.35)*.9, anel=smoothstep(.1,.0,abs(fract(prof*2.6+uT*.28+n.r*.7)-.5)-.02)*smoothstep(.65,.15,prof)*.35;
  float corr=smoothstep(1.15,.35,prof)*smoothstep(.45,1.5,rap)*smoothstep(.5,.62,m.r);
  // espuma nova é cheia; quando envelhece ou é só do raso, abre em renda, e a renda desce com a corrente
  float e1=mix(texture2D(tRuido,(p-vel*f1*T1)*.31).r,texture2D(tRuido,(p-vel*f2*T1)*.31+.43).r,w), veia=abs(e1-.5+(m.r-.5)*.25);
  float est=smoothstep(0.,.2,s.b*.95-(1.-mix(m.r,e1,.6))*.78), nova=smoothstep(.35,.85,s.b);
  est*=mix(1.-smoothstep(.03,.1,veia)*.85,1.,nova); est=max(est,smoothstep(.06,.3,s.b)*(1.-smoothstep(.0,.045,veia))*.5);
  corr*=.2+.6*(1.-smoothstep(.02,.09,veia));
  // só o topo da onda clareia: curvatura para baixo, em linha fina e quebrada pelo ruído
  vec2 k=vec2(px*1.4,0.); float topo=(s.r*4.-texture2D(tSim,uv2+k).r-texture2D(tSim,uv2-k).r-texture2D(tSim,uv2+k.yx).r-texture2D(tSim,uv2-k.yx).r)*in2;
  float crista=smoothstep(.07,.2,topo+(m.r-.5)*.13)*step(.015,s.r)*.42;
  float E=clamp(max(max(marg,anel),max(corr,est))+crista,0.,1.); col=mix(col,uEsp*mix(.62,1.05,sombra)*(.84+.3*smoothstep(.25,.75,mix(e1,m.r,.4))),E*.9);
  if(uModo>.5){ vec3 c1=vec3(.75,.06,.05),c2=vec3(.95,.6,.08),c3=vec3(.12,.5,.25),c4=vec3(.04,.16,.4); vec3 q=prof<uCasco.w?c1:prof<uCasco.w+.56?c2:prof<uCasco.w+1.66?c3:c4; col=mix(col,q,.62); }
  vec3 seca=col; col*=uLuz; for(int i=0;i<3;i++){ float q=length(p-uLamp[i].xy)/max(uLamp[i].z,.1); q=max(0.,1.-q); col+=seca*vec3(1.5,.85,.36)*q*q*(.8+4.*max(0.,g.x+g.y))*uLamp[i].w; } // de noite, a hora e os lampiões
  if(uLua.x>.01){ // o luar: brilho prateado nas ondas e o reflexo da lua, com a fase da noite
    vec3 Rf=reflect(-V,normalize(vec3(-g.x*.5,1.,-g.y*.5))), X=normalize(vec3(uSol.z,0.,-uSol.x)), Y=cross(uSol,X); float lz=uLua.x*(1.-uNub)*(1.-uChuva*.7), fi=mix(texture2D(tRuido,(p-vel*f1*T1)*.55+uT*.006).r,texture2D(tRuido,(p-vel*f2*T1)*.55+.3+uT*.006).r,w), ch=smoothstep(.56,.74,fi*.62+m.r*.38), al1=pow(max(dot(Rf,uSol),0.),7.);
    col+=vec3(.66,.78,1.)*lz*lz*sombra*(1.-E*.6)*(al1*(.09+ch*.5)+ch*.05+.012);
    vec2 q=vec2(dot(Rf,X),dot(Rf,Y))/.042; float r=length(q), b=sqrt(max(0.,1.-q.y*q.y)); if(dot(Rf,uSol)>0.) col+=vec3(.95,.97,1.)*smoothstep(1.,.86,r)*smoothstep(-.12,.12,-q.x*uLua.z-uLua.y*b)*(1.-uNub)*min(1.,uLua.x*3.)*.75*(1.-E);
  }
  float al=clamp(smoothstep(-.02,.1,prof)*mix(.42,.97,smoothstep(0.,mix(1.5,2.4,f.a),prof))+E*.6+areia*.6+uModo*.4,0.,1.);
  col=mix(col,uNevoa,smoothstep(uNev.x,uNev.y,distance(cameraPosition,vP)));
  gl_FragColor=vec4(col,al);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

function texRuido() { // ruído que se repete: r = manchas, g/b = inclinação
  const S = 256, d = new Uint8Array(S * S * 4), a = new Float32Array(S * S); let seed = 9; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let o = 0, q = 8, am = .55; o < 4; o++, q *= 2, am *= .5) {
    const g = Float32Array.from({ length: q * q }, R), v = (i, j) => g[(j % q) * q + i % q];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * q, Y = y / S * q, i = X | 0, j = Y | 0; let e = X - i, f = Y - j; e = e * e * (3 - 2 * e); f = f * f * (3 - 2 * f); a[y * S + x] += am * ((v(i, j) * (1 - e) + v(i + 1, j) * e) * (1 - f) + (v(i, j + 1) * (1 - e) + v(i + 1, j + 1) * e) * f); }
  }
  let lo = 9, hi = -9; for (const v of a) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const at = (x, y) => (a[(y & 255) * S + (x & 255)] - lo) / (hi - lo);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; d[k] = at(x, y) * 255; d[k + 1] = 127.5 + (at(x + 2, y) - at(x - 2, y)) * 420; d[k + 2] = 127.5 + (at(x, y + 2) - at(x, y - 2)) * 420; d[k + 3] = 255; }
  const t = new T.DataTexture(d, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export class Agua {
  constructor(rio, sol, nevoa) {
    this.rio = rio; const h = T.DataUtils.toHalfFloat; this.h = h;
    this.dados = new Uint16Array(NX * NZ * 4); for (let i = 0; i < NX * NZ; i++) { this.dados[i * 4] = h(rio.leito[i]); this.dados[i * 4 + 3] = h(rio.escura[i]); }
    this.tCampo = new T.DataTexture(this.dados, NX, NZ, T.RGBAFormat, T.HalfFloatType); this.tCampo.magFilter = this.tCampo.minFilter = T.LinearFilter;
    this.versao = -1; const ruido = texRuido(), com = { tCampo: { value: this.tCampo }, uNivel: { value: 0 }, uForca: { value: 1 }, uT: { value: 0 }, uCentro: { value: new T.Vector2() }, tRuido: { value: ruido }, uCasco: { value: new T.Vector4() }, uForma: { value: new T.Vector4() }, uBarco: { value: new T.Vector4() } }; this.com = com;
    const v4 = n => Array.from({ length: n }, () => new T.Vector4());
    this.su = { ...com, tAnt: { value: null }, uDesl: { value: new T.Vector2() }, uPx: { value: 0 }, uDt: { value: 1 / 60 }, uOnda: { value: 1 }, uMotor: { value: new T.Vector4() }, uRemo: { value: new T.Vector4() }, uQueda: { value: new T.Vector4() }, uCap: { value: v4(CAP) }, uCapP: { value: v4(CAP) }, uReb: { value: REBOJOS.map(r => new T.Vector4(...r)) } };
    this.cenaS = new T.Scene(); this.camS = new T.Camera(); const q = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.su, vertexShader: quad, fragmentShader: SIM, depthTest: false, depthWrite: false })); q.frustumCulled = false; this.cenaS.add(q);
    this.quedas = []; this.casco(FROTA.rabeta); this.resolucao(512);
    const cor = c => ({ value: new T.Color(c) });
    this.mu = { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...com, tSim: { value: null }, uSol: { value: sol }, uModo: { value: 0 }, uLuz: { value: new T.Color('#fff') }, uLua: { value: new T.Vector4() }, uLamp: { value: v4(3) }, uNub: { value: 0 }, uChuva: { value: 0 }, uVento: { value: 0 }, uNev: { value: new T.Vector2(110, 230) }, uCeu: cor('#cfe3dc'), uRaso: cor('#dca75a'), uFundo: cor('#7d5526'), uPretaR: cor('#7a4a1e'), uPretaF: cor('#17211c'), uEsp: cor('#fff6e2'), uNevoa: cor(nevoa), uAreia: cor('#c08a48') };
    this.malha = new T.Mesh(new T.PlaneGeometry(256, 256, 200, 200).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: this.mu, vertexShader: VERT, fragmentShader: FRAG, transparent: true, lights: true, depthWrite: false }));
    this.malha.frustumCulled = false; this.malha.receiveShadow = true; this.malha.renderOrder = 1;
  }
  casco(K) { this.com.uCasco.value.set(K.L, K.W, K.helice, K.calado); this.com.uForma.value.set(K.e, K.k, K.onda, K.bico); }
  resolucao(n) {
    this.rt?.forEach(r => r.dispose()); this.n = n;
    this.rt = [0, 1].map(() => new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, depthBuffer: false })); this.su.uPx.value = 1 / n; this.limpo = false;
  }
  pingo(x, z, raio, f, lama) { if (this.quedas.length < 40) this.quedas.push([x, z, raio, lama ? -f : f]); } // a água afunda ali e devolve em anel
  passo(R, sim, t, obst) { // um passo fixo de 1/60 s
    const { su, com, rio } = this, b = sim.b, px = JAN / this.n;
    if (this.versao !== rio.versao) { this.versao = rio.versao; for (const [ja, jb] of rio.faixas.splice(0)) for (let i = ja * NX; i < jb * NX; i++) { this.dados[i * 4 + 1] = this.h(rio.u[i]); this.dados[i * 4 + 2] = this.h(rio.v[i]); } this.tCampo.needsUpdate = true; }
    const cx = Math.round(b.x / px) * px, cz = Math.round(b.z / px) * px, c = com.uCentro.value; su.uDesl.value.set((cx - c.x) / JAN, (cz - c.y) / JAN); c.set(cx, cz);
    com.uNivel.value = rio.nivel; com.uForca.value = rio.forca; com.uT.value = t; com.uBarco.value.set(b.x, b.z, b.yaw, b.uf); com.uCasco.value.w = sim.T.calado; su.uMotor.value.set(b.gas, Math.abs(b.ul), 0, 0); su.uOnda.value = sim.cfg.ondas;
    for (let i = 0; i < CAP; i++) { const o = obst[i]; if (o) { su.uCap.value[i].set(o.ax, o.az, o.bx, o.bz); su.uCapP.value[i].set(o.r, o.solido, o.esp, 0); } else su.uCapP.value[i].x = 0; }
    const cai = this.quedas.shift(); cai ? su.uQueda.value.set(...cai) : su.uQueda.value.w = 0; const alvo = R.getRenderTarget();
    if (!this.limpo) { const k = R.getClearColor(new T.Color()).clone(), a = R.getClearAlpha(); R.setClearColor(0, 0); for (const r of this.rt) { R.setRenderTarget(r); R.clear(); } R.setClearColor(k, a); this.limpo = true; }
    su.tAnt.value = this.rt[0].texture; R.setRenderTarget(this.rt[1]); R.render(this.cenaS, this.camS); R.setRenderTarget(alvo); this.rt.reverse(); this.mu.tSim.value = this.rt[0].texture;
    this.malha.position.set(Math.round(b.x / 1.28) * 1.28, 0, Math.round(b.z / 1.28) * 1.28);
  }
}
