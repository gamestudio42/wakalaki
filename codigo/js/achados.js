// O que se recolhe na água: uma coisa ou outra perdida na frente das vilas, o mutirão de limpeza e a carga que caiu de algum barco.
import * as T from 'three';
import { rng, clamp } from './rio.js';
import { pintar, juntar, mat } from './mata.js';
import { VILA } from './vilas.js';

const TAU = 6.2832, o = new T.Object3D(); o.rotation.order = 'YXZ';
// quantos, raio, quanto aparece fora d'água, som
const TIPO = { tambor: [2, .46, .16, 'boia'], tabua: [2, .55, .03, 'madeira'], garrafa: [3, .3, .04, 'boia'], caixote: [1, .5, .1, 'madeira'], carga: [1, .75, .2, 'madeira'] };
// a ordem conta: as três primeiras ficam sempre; as outras só aparecem quando a vila chama para a limpeza
const PECAS = ['garrafa', 'tabua', 'tambor', 'caixote', 'garrafa', 'tambor', 'tabua', 'garrafa'], SEMPRE = 3;
export const LIXO = PECAS.length;

function modelos(R) {
  const cil = (r, h, n, x, y, z, c, topo = r) => pintar(new T.CylinderGeometry(topo, r, h, n).translate(x, y, z), c, .05, R), caixa = (w, h, d, x, y, z, c) => pintar(new T.BoxGeometry(w, h, d).translate(x, y, z), c, .06, R), m = {};
  m.tambor = juntar([cil(.36, .95, 9, 0, 0, 0, '#2f6fb8'), cil(.38, .07, 9, 0, .24, 0, '#4f8fd0'), cil(.38, .07, 9, 0, -.24, 0, '#4f8fd0'), cil(.09, .08, 6, .14, .5, 0, '#f1ead8')]).rotateX(Math.PI / 2);
  m.tabua = juntar([caixa(.34, .08, 1.9, 0, 0, 0, '#b98a55'), caixa(.36, .03, .07, 0, .05, .7, '#6d4a28')]);
  const pet = (x, z, g, c, tampa) => juntar([cil(.13, .42, 7, 0, 0, 0, c), cil(.13, .14, 7, 0, .28, 0, c, .05), cil(.055, .06, 6, 0, .38, 0, tampa), cil(.135, .14, 7, 0, .02, 0, '#f4efe2')]).rotateX(Math.PI / 2).rotateY(g).translate(x, 0, z);
  m.garrafa = juntar([pet(-.2, 0, .5, '#4f9a5a', '#d8342b'), pet(.24, .12, 2.2, '#cfe3e6', '#2f6fb8')]);
  const cx = [caixa(.8, .07, .8, 0, -.22, 0, '#8a5f38')]; for (const s of [-1, 1]) for (const y of [-.1, .14]) { if (s > 0 && y > 0) continue; cx.push(caixa(.84, .16, .06, 0, y, s * .4, '#a98052'), caixa(.06, .16, .84, s * .4, y, 0, '#9a7248')); } m.caixote = juntar(cx); // vazio e com uma tábua a menos
  const l = [caixa(1.2, .55, .95, 0, 0, 0, '#b98a55'), caixa(1.28, .16, 1.03, 0, .27, 0, '#f0b62e'), caixa(.09, .62, 1.08, -.32, .03, 0, '#fbf1d8'), caixa(.09, .62, 1.08, .32, .03, 0, '#fbf1d8'), cil(.025, 1.1, 5, 0, .85, 0, '#6d4a28')]; const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute([0, 1.4, 0, 0, .98, 0, 0, 1.19, .5], 3)); l.push(pintar(b, '#d8342b', 0, R)); m.carga = juntar(l); return m; // encomenda com lona, corda e bandeirola
}

export class Achados {
  constructor(rio, sim, { soar, anel, respingo, aviso, pesar }) {
    Object.assign(this, { rio, sim, soar, anel, respingo, aviso, pesar }); this.g = new T.Group(); this.im = {}; this.vila = null; this.casa = {}; const R = this.R = rng(4177), M = modelos(R), m = mat({ side: T.DoubleSide }), vez = {};
    for (const k in TIPO) { const im = this.im[k] = new T.InstancedMesh(M[k], m, TIPO[k][0]); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.renderOrder = 2; im.visible = false; this.g.add(im); }
    const nova = (k, i) => ({ k, i, im: this.im[k], n: vez[k] = (vez[k] ?? -1) + 1, r: TIPO[k][1], fora: TIPO[k][2], som: TIPO[k][3], tem: false, e: 0, pego: 0, x: 0, z: 0, hx: 0, hz: 0, vx: 0, vz: 0, a: R() * TAU, w: 0, f: R() * 9 });
    this.p = PECAS.map(nova); this.c = nova('carga', -1); this.tS = 0;
  }
  // onde cada coisa fica: na água funda em frente ao flutuante, fora do lugar de encostar
  lugares(v) {
    const { rio, sim } = this, R = rng(700 + v.id.length * 31 + Math.round(v.z)), l = []; for (let i = 0; i < 900 && l.length < LIXO; i++) {
      const [x, z] = v.mundo(-v.terra * (5.5 + R() * (6 + i * .02)), (R() - .5) * 2 * (v.h + 14)), [a, b] = v.local(x, z); if (rio.prof(x, z) < 1.1 || Math.abs(a) < 8.5 && Math.abs(b) < v.h + 1 || l.some(q => Math.hypot(q[0] - x, q[1] - z) < 4.2) || [...sim.perto(x, z, 1.6)].length) continue; l.push([x, z]); } return l;
  }
  escolher(b) { // só uma vila por vez
    let id = null, d = 125; for (const k in VILA) { if (k === 'base') continue; const v = VILA[k], q = Math.hypot(v.x - b.x, v.z - b.z); if (q < d) { d = q; id = k; } }
    const N = this.rio.nivel; if (id === this.vila && Math.abs(N - this.N) < .5) return; const outra = id !== this.vila; this.vila = id; this.N = N; if (!id) return; const l = this.lugares(VILA[id]); this.p.forEach((p, i) => { const q = l[i]; p.cabe = !!q; if (!q) return; p.hx = q[0]; p.hz = q[1]; if (outra) { p.x = q[0]; p.z = q[1]; p.vx = p.vz = p.w = p.e = p.pego = 0; } });
  }
  atualizar(dt, b, tempo, corpos, vida) {
    dt = Math.min(dt, .05); this.escolher(b); const V = vida.modo === 'vida' ? vida.V : null, id = this.vila, m = V && id && V.limpeza(id), limpa = V && id && V.estaLimpa(id), solto = !vida.amarra, vel = Math.hypot(b.vx, b.vz), eu = corpos[0], perto = (p, f) => { const dx = p.x - eu.x, dz = p.z - eu.z, al = clamp(dx * eu.s + dz * eu.c, -eu.L, eu.L); return Math.hypot(dx - eu.s * al, dz - eu.c * al) < eu.W + p.r + f; };
    if (m && solto && this.falou !== m && Math.hypot(VILA[id].x - b.x, VILA[id].z - b.z) < 45) { this.falou = m; if ((m.rec.lixo || 0) < m.pede.lixo) this.aviso('Mutirão de limpeza: passe devagar rente ao que está boiando', 4.5); }
    for (const p of this.p) {
      p.tem = !!id && p.cabe && (m ? !m.pego.includes(p.i) : p.i < SEMPRE && !limpa); if (p.pego > 0) p.pego -= dt; else if (p.tem && m && solto && vel < 2.4 && p.e > .9 && perto(p, 1)) { p.tem = false; p.pego = .5; const n = V.recolher(id, p.i), falta = m.pede.lixo - n; this.recolheu(p); this.aviso(falta > 0 ? `Recolhido: ${n} de ${m.pede.lixo}` : `Tudo recolhido! Encoste em ${VILA[id].n} para entregar`, falta > 0 ? 2 : 4.5); }
      this.mover(p, dt, b, tempo, corpos, false);
    }
    this.perdida(dt, b, tempo, corpos, V, solto, vel, perto);
    for (const k in this.im) { const l = k === 'carga' ? [this.c] : this.p.filter(p => p.k === k), v = l.some(p => p.e > .01); this.im[k].visible = v; if (v) this.im[k].instanceMatrix.needsUpdate = true; }
  }
  recolheu(p) { this.soar(p.som, p.x, p.z, .6); this.respingo(p.x, p.z, 6, 1.6); this.anel(p.x, p.z, 1.4); }
  // carga perdida: aparece adiante, desce devagar com a correnteza e some se ficar para trás
  perdida(dt, b, tempo, corpos, V, solto, vel, perto) {
    const c = this.c, { rio, R } = this; if (!V) c.tem = false; else if (!c.tem) { if (solto && vel > .8 && c.e < .01 && (c.o = V.cargaPerdida())) for (let i = 0; i < 12; i++) { const a = Math.atan2(b.vx, b.vz) + (R() - .5) * 1.1, d = 44 + R() * 14, x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d; if (rio.prof(x, z) < 1.8 || [...this.sim.perto(x, z, 2)].length || Object.values(VILA).some(v => Math.hypot(v.x - x, v.z - z) < 34)) continue; const [u, v] = rio.corrente(x, z); Object.assign(c, { tem: true, x, z, vx: u, vz: v, w: 0, pego: 0 }); this.aviso('Tem carga perdida boiando ali na frente. Chegue devagar', 4); break; } }
    else if (Math.hypot(c.x - b.x, c.z - b.z) > 115) { c.tem = false; c.e = 0; V.perdeuCarga(); }
    else if (solto && vel < 2.8 && c.e > .9 && perto(c, 1.1) && !(tempo < this.cheio)) { const r = V.acharCarga(c.o); if (r) { this.cheio = tempo + 6; this.aviso(r, 3); } else { c.tem = false; c.pego = .5; this.recolheu(c); this.pesar(); this.aviso(`${c.o.nome}. É de ${VILA[c.o.para].n}: leve de volta`, 5); } }
    if (c.pego > 0) c.pego -= dt; this.mover(c, dt, b, tempo, corpos, true);
  }
  mover(p, dt, b, tempo, corpos, desce) {
    p.e = clamp(p.e + (p.tem ? 1.5 : -2.4) * dt, 0, 1); const { rio } = this; if (p.e <= .01 && !p.tem) { o.scale.setScalar(0); o.position.set(0, -99, 0); o.updateMatrix(); p.im.setMatrixAt(p.n, o.matrix); return; }
    if (p.pego > 0) { p.x += (b.x - p.x) * dt * 3; p.z += (b.z - p.z) * dt * 3; }
    else {
      const [u, v] = rio.corrente(p.x, p.z), B = rio.esteira.balanco(p.x, p.z, 0, .6, .7); // na frente da vila é remanso: a coisa roda por ali e volta
      if (desce) { p.vx += ((u * .6 - p.vx) * 1.2 - B[2] * 5) * dt; p.vz += ((v * .6 - p.vz) * 1.2 + B[1] * 5) * dt; if (rio.prof(p.x, p.z) < 1.3) { const [hx, hz] = rio.rampa(p.x, p.z); p.vx -= hx * 3 * dt; p.vz -= hz * 3 * dt; } }
      else { const dx = p.hx + Math.sin(tempo * .13 + p.f) * 1.1 - p.x, dz = p.hz + Math.cos(tempo * .11 + p.f) * 1.1 - p.z, d = Math.max(1, Math.hypot(dx, dz) / 2); p.vx += (dx / d * .18 - p.vx * .8 - B[2] * 6) * dt; p.vz += (dz / d * .18 - p.vz * .8 + B[1] * 6) * dt; }
      p.w += (B[2] * 3 + Math.sin(tempo * .2 + p.f) * .04 - p.w * .7) * dt;
      for (const q of corpos) { const ex0 = p.x - q.x, ez0 = p.z - q.z, m = q.L + q.W + p.r; if (ex0 > m || ex0 < -m || ez0 > m || ez0 < -m) continue; const al = clamp(ex0 * q.s + ez0 * q.c, -q.L, q.L), ex = ex0 - q.s * al, ez = ez0 - q.c * al, d = Math.hypot(ex, ez) || .02, f = q.W + p.r - d; if (f <= 0) continue; const nx = ex / d, nz = ez / d, vn = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; p.x += nx * f; p.z += nz * f; if (vn < 0) { p.vx -= nx * vn * 1.2; p.vz -= nz * vn * 1.2; p.w += (p.f % 2 - 1) * Math.min(2, -vn); if (vn < -.5 && tempo - this.tS > .5) { this.tS = tempo; this.soar(p.som, p.x, p.z, Math.min(.7, .2 - vn * .2)); } } }
      p.x += p.vx * dt; p.z += p.vz * dt; p.a += p.w * dt; p.h = B[0]; p.bx = B[1]; p.bz = B[2];
    }
    const y = Math.max(rio.nivel + p.fora + (p.h || 0) + Math.sin(tempo * 1.5 + p.f) * .035, rio.chao(p.x, p.z) + p.r * .5) + (p.pego > 0 ? (.5 - p.pego) * 2.4 : 0); o.position.set(p.x, y, p.z); o.rotation.set(Math.sin(tempo * 1.2 + p.f) * .08 + (p.bx || 0) * 1.6, p.a, Math.cos(tempo * 1.5 + p.f) * .1 + (p.bz || 0) * 1.6); o.scale.setScalar(p.e); o.updateMatrix(); p.im.setMatrixAt(p.n, o.matrix);
  }
}
