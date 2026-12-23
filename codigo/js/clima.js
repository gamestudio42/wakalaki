// Dias, tempo e o efeito da chuva no rio. A parte de cima não depende de three.js.
import * as T from 'three';
import { rng, clamp } from './rio.js';

export const TEMPOS = { Sol: { nuvem: 0, chuva: 0, vento: 0 }, Nublado: { nuvem: .6, chuva: 0, vento: .2 }, Chuva: { nuvem: .85, chuva: .55, vento: .35 }, Temporal: { nuvem: 1, chuva: 1, vento: 1 } };
const SEGUE = { Sol: ['Sol', 'Nublado', 'Nublado'], Nublado: ['Sol', 'Chuva', 'Chuva', 'Temporal'], Chuva: ['Nublado', 'Sol', 'Temporal'], Temporal: ['Chuva', 'Chuva', 'Nublado'] };
export const TURNO = 80; // no automático, segundos até o tempo virar

export class Clima {
  constructor(antes) {
    this.R = rng(Date.now() | 0); this.auto = false; this.alvo = { ...TEMPOS.Sol }; this.rumo = 0; this.t = 0; this.atual = 'Sol'; this.base = this.baseAlvo = 1; this.cheia = 0; this.raio = 0; this.prox = 6; this.turno = TURNO; this.campanha = false;
    if (antes) { this.auto = !!antes.auto; for (const k in this.alvo) if (Number.isFinite(antes.alvo?.[k])) this.alvo[k] = clamp(antes.alvo[k], 0, 1); for (const k of ['rumo', 'cheia']) if (Number.isFinite(antes[k])) this[k] = antes[k]; }
    Object.assign(this, this.alvo); this.aoMudar = () => { }; this.aoTrovejar = this.aoFechar = () => { }; this.vem = '';
  }
  estado() { return { auto: this.auto, alvo: this.alvo, rumo: this.rumo, cheia: this.cheia }; }
  passo(dt) {
    if (this.auto && !this.vem && this.t > this.turno - 30) { const l = SEGUE[this.atual]; this.vem = l[this.R() * l.length | 0]; if (this.vem === 'Temporal') this.aoFechar(); } // o céu avisa meio minuto antes
    if (this.auto && (this.t += dt) >= this.turno) { // o tempo vira e o rio muda de humor
      this.t = 0; const l = SEGUE[this.atual]; this.atual = this.vem || l[this.R() * l.length | 0]; this.vem = ''; this.alvo = { ...TEMPOS[this.atual] }; this.baseAlvo = this.campanha ? .78 + this.R() * .14 : .8 + this.R() * .45; this.rumo = (this.R() * 8 | 0) * 45; this.aoMudar();
    }
    if (!this.auto) this.baseAlvo = 1;
    const a = this.alvo, k = Math.min(1, dt / 4); for (const c in a) this[c] += (a[c] - this[c]) * k;
    this.cheia += (a.chuva - this.cheia) * dt / (a.chuva > this.cheia ? 55 : 130); this.base += (this.baseAlvo - this.base) * dt / 12; // enche depressa, baixa devagar
    this.raio = Math.max(0, this.raio - dt * 2.2); if (this.vento > .7 && this.chuva > .7 && (this.prox -= dt) < 0) { this.prox = 9 + this.R() * 12; this.raio = 1; this.aoTrovejar(); }
  }
  get rad() { return this.rumo * Math.PI / 180; }
  get forca() { return this.base * (1 + (this.campanha ? .1 : .45) * this.cheia); } // na campanha, todo barco ainda sobe o rio com temporal
  get nivel() { return Math.round(this.cheia * 8) / 10; } // até 0,8 m, em degraus de 10 cm
  get tendencia() { const d = this.alvo.chuva - this.cheia; return d > .06 ? 'subindo' : d < -.06 ? 'baixando' : 'estável'; }
  empurrao(tempo) { const f = this.vento * this.vento * (this.campanha ? 45 : 110) * (.75 + .25 * Math.sin(tempo * .9) + .2 * Math.sin(tempo * 2.3)); return [Math.sin(this.rad) * f, Math.cos(this.rad) * f]; }
}

export class Chuva { // riscos caindo em volta da câmera, movidos só na placa de vídeo
  constructor(n = 1500) {
    const R = rng(5), p = new Float32Array(n * 6), s = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const a = [R(), R(), R()], q = R(); for (let k = 0; k < 2; k++) { p.set(a, i * 6 + k * 3); s[i * 2 + k] = k + q * .98; } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('s', new T.BufferAttribute(s, 1));
    this.u = { uC: { value: new T.Vector3() }, uT: { value: 0 }, uI: { value: 0 }, uV: { value: new T.Vector2() } };
    this.m = new T.LineSegments(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false,
      vertexShader: `attribute float s; uniform vec3 uC; uniform float uT,uI; uniform vec2 uV; varying float vA;
        void main(){ vec3 B=vec3(80.,44.,80.); float q=fract(s), ponta=floor(s); vec3 vel=vec3(uV.x*9.,-34.-q*8.,uV.y*9.);
        vec3 p=mod(position*B+vel*uT-uC,B)-B*.5+uC; p.y+=B.y*.5; p-=vel*.03*ponta; vA=step(q,uI)*(.42-.3*ponta); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying float vA; void main(){ if(vA<.01) discard; gl_FragColor=vec4(.86,.92,.95,vA); }` }));
    this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false;
  }
  atualizar(c, alvo, tempo) { this.m.visible = c.chuva > .02; this.u.uC.value.copy(alvo); this.u.uT.value = tempo; this.u.uI.value = c.chuva; this.u.uV.value.set(Math.sin(c.rad) * c.vento, Math.cos(c.rad) * c.vento); }
}
