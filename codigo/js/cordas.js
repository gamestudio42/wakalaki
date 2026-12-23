// Cordas: pontos ligados que caem, boiam e esticam. Servem para atracar, soltar e rebocar.
import * as T from 'three';
import { clamp } from './rio.js';

const N = 16, LADOS = 5, RAIO = .07, a_ = new T.Vector3(), b_ = new T.Vector3(), t_ = new T.Vector3(), u_ = new T.Vector3(), w_ = new T.Vector3(), CORES = ['#ecd9a6', '#c98f45'].map(c => new T.Color(c));
const material = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#5a4522', side: T.DoubleSide });

export class Corda {
  // a e b devolvem o ponto do mundo de cada ponta; b começa na mão de quem joga
  // comp: comprimento de verdade, no plano da água, para o cabo que tem tamanho fixo (reboque)
  constructor(pai, a, b, folga = 1.07) {
    this.comp = null;
    this.a = a; this.b = b; this.folga = folga; this.fase = 'voa'; this.t = 0; this.P = []; const p = a(a_).clone(); for (let i = 0; i <= N; i++) this.P.push({ p: p.clone(), q: p.clone() }); this.vai = p.clone(); this.L = .3;
    const V = (N + 1) * LADOS, cor = new Float32Array(V * 3), idx = []; for (let i = 0; i <= N; i++) for (let k = 0; k < LADOS; k++) CORES[(i + k) % 3 ? 0 : 1].toArray(cor, (i * LADOS + k) * 3);
    for (let i = 0; i < N; i++) for (let k = 0; k < LADOS; k++) { const m = i * LADOS + k, n = i * LADOS + (k + 1) % LADOS; idx.push(m, m + LADOS, n, n, m + LADOS, n + LADOS); }
    const g = this.geo = new T.BufferGeometry(); this.pos = new T.BufferAttribute(new Float32Array(V * 3), 3); this.nor = new T.BufferAttribute(new Float32Array(V * 3), 3); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('color', new T.BufferAttribute(cor, 3)); g.setIndex(idx);
    this.m = new T.Mesh(g, material); this.m.castShadow = true; this.m.frustumCulled = false; this.pai = pai; pai.add(this.m); this.no = new T.Mesh(new T.TorusGeometry(.17, .06, 5, 9).rotateX(Math.PI / 2), new T.MeshLambertMaterial({ color: '#e0c68c' })); this.no.visible = false; pai.add(this.no);
  }
  get presa() { return this.fase === 'presa'; }
  soltar() { if (this.fase !== 'volta') { this.fase = 'volta'; this.t = 0; this.no.visible = false; } }
  fim() { this.pai.remove(this.m, this.no); this.geo.dispose(); this.no.geometry.dispose(); this.morta = true; }
  passo(dt, rio, vento) {
    const nivel = rio.nivel; if (this.morta) return; this.t += dt; const P = this.P, A = this.a(a_); let B = null;
    if (this.fase === 'voa') { const d = this.b(b_), u = clamp(this.t / .5, 0, 1); this.vai.lerpVectors(A, d, u); this.vai.y += 1.5 * 4 * u * (1 - u); B = this.vai; this.L = A.distanceTo(B) * 1.12 + .2; if (u >= 1) { this.fase = 'presa'; this.t = 0; } }
    else if (this.fase === 'presa') { B = this.b(b_); this.L += ((this.comp ? Math.hypot(this.comp(), A.y - B.y) * 1.01 : A.distanceTo(B) * this.folga) - this.L) * Math.min(1, dt * (this.comp || this.t < 5 ? 7 : .15)); /* depois do nó dado, o cabo não muda de tamanho: estica e afrouxa com o balanço */ this.no.visible = true; this.no.position.copy(B); }
    else { this.L -= dt * (3 + this.L * 1.2); if (this.L < .35) return this.fim(); } // recolhe na mão
    const seg = this.L / N, h = Math.min(dt, 1 / 40);
    // boia na água, vai com a correnteza e com a onda, deita no barranco e balança no vento
    let cu = 0, cv = 0; if (P.some(o => o.p.y < nivel + .1)) { const m = P[N >> 1].p, c = rio.corrente(m.x, m.z); cu = c[0] * h; cv = c[1] * h; } const vx = vento ? vento[0] * .02 * h * h : 0, vz = vento ? vento[1] * .02 * h * h : 0, onda = rio.esteira.tem;
    for (const o of P) {
      const x = o.p.x, y = o.p.y, z = o.p.z, n = onda && y < nivel + .5 ? nivel + rio.esteira.altura(x, z) : nivel, agua = y < n + .08; if (agua) { o.p.x += cu + (x - o.q.x - cu) * .86; o.p.y += (y - o.q.y) * .86; o.p.z += cv + (z - o.q.z - cv) * .86; } else { o.p.x += (x - o.q.x) * .985 + vx; o.p.y += (y - o.q.y) * .985 - 11 * h * h; o.p.z += (z - o.q.z) * .985 + vz; }
      const piso = Math.max(n, rio.chao(o.p.x, o.p.z)) + .05; if (o.p.y < piso) o.p.y += (piso - o.p.y) * .5; o.q.set(x, y, z);
    }
    for (let v = 0; v < 14; v++) { P[0].p.copy(A); if (B) P[N].p.copy(B); for (let i = 0; i < N; i++) { const p = P[i].p, q = P[i + 1].p; t_.subVectors(q, p); const d = t_.length() || 1e-6; if (d <= seg && this.fase !== 'volta') continue; t_.multiplyScalar((d - seg) / d * .5); if (i) p.add(t_); else q.sub(t_); if (i < N - 1 || !B) q.sub(t_); else p.add(t_); } }
    P[0].p.copy(A); if (B) P[N].p.copy(B); this.malha();
  }
  malha() {
    const P = this.P, p = this.pos, n = this.nor;
    for (let i = 0; i <= N; i++) { t_.subVectors(P[Math.min(N, i + 1)].p, P[Math.max(0, i - 1)].p); if (t_.lengthSq() < 1e-8) t_.set(0, 0, 1); t_.normalize(); u_.set(0, 1, 0); if (Math.abs(t_.y) > .95) u_.set(1, 0, 0); w_.crossVectors(t_, u_).normalize(); u_.crossVectors(w_, t_); for (let k = 0; k < LADOS; k++) { const g = k / LADOS * 6.283, c = Math.cos(g), s = Math.sin(g), m = i * LADOS + k, x = w_.x * c + u_.x * s, y = w_.y * c + u_.y * s, z = w_.z * c + u_.z * s, o = P[i].p; p.setXYZ(m, o.x + x * RAIO, o.y + y * RAIO, o.z + z * RAIO); n.setXYZ(m, x, y, z); } }
    p.needsUpdate = n.needsUpdate = true;
  }
}

export class Cordame { // todas as cordas em uso
  constructor() { this.g = new T.Group(); this.l = []; }
  jogar(a, b, folga) { const c = new Corda(this.g, a, b, folga); this.l.push(c); return c; }
  passo(dt, rio, vento) { for (const c of this.l) c.passo(dt, rio, vento); if (this.l.some(c => c.morta)) this.l = this.l.filter(c => !c.morta); }
  limpar() { for (const c of this.l) c.fim(); this.l = []; }
}
