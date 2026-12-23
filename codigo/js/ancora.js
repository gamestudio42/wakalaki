// O que se vê da âncora e da poita: a peça que cai da proa, o cabo que entra na água e o recolher. A força fica em barco.js (segurar).
import * as T from 'three';
import { Obra } from './estaleiro.js';
import { clamp } from './rio.js';

const PROA = { Montaria: .62, 'Canoa de rabeta': .8, Voadeira: .84, 'Batelão': 1.32, 'Barco de linha': 1.82, Recreio: 2.55, 'Empurrador e balsa': 1.4 }; // altura do bico da proa
function peca(tipo, t) {
  const o = new Obra(); if (tipo === 'poita') return o.geo(new T.IcosahedronGeometry(.2, 1).scale(1.1, .75, .9), '#8d8a80', 0, 0, 0, .12).geo(new T.TorusGeometry(.2, .035, 4, 9).scale(1, .82, 1), '#d9bf86').fim(); // pedra amarrada
  o.barra([0, -.5, 0], [0, .5, 0], .06, '#3a3f42').barra([-.36, .3, 0], [.36, .3, 0], .045, '#3a3f42').geo(new T.TorusGeometry(.42, .06, 5, 10, Math.PI).rotateZ(Math.PI), '#3a3f42', 0, -.08, 0).geo(new T.TorusGeometry(.12, .035, 4, 8), '#3a3f42', 0, .6, 0); const g = o.fim(); g.scale.setScalar(t); return g;
}
export class Fundeio {
  constructor(cena, { sim, rio, cordame, grupo, soar, respingo }) { Object.assign(this, { cena, sim, rio, cordame, grupo, soar, respingo }); this.pecas = {}; this.voa = null; this.corda = null; this.p = new T.Vector3(); }
  proa = v => { const K = this.sim.T; return this.grupo().localToWorld(v.set(0, PROA[K.nome] ?? K.borda + .3, K.L * 1.005)); };
  // onde o cabo fura a água: perto da proa quando frouxo, mais longe quando estica
  entra = v => { const a = this.sim.ancora || this.ult, p = this.proa(this.p), h = Math.max(.3, p.y - this.rio.nivel), dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz) || 1, e = Math.min(d, clamp(d * .38, .5, 3 + h * 3) * (.45 + .55 * clamp(1 - (a.L - d) / Math.max(2, a.L * .5), 0, 1))); return v.set(p.x + dx / d * e, this.rio.nivel - .12, p.z + dz / d * e); };
  atualizar(dt) {
    const a = this.sim.ancora, K = this.sim.T; if (a) this.ult = a;
    if (a && (!this.corda || this.corda.morta || this.corda.fase === 'volta')) { const c = this.corda = this.cordame.jogar(this.proa, this.entra, 1); c.no.scale.setScalar(.001); c.comp = () => { const p = this.proa(this.p), x = p.x, z = p.z, e = this.entra(new T.Vector3()); return Math.hypot(x - e.x, z - e.z) * (1.02 + .3 * clamp((a.L - a.d) / a.L, 0, 1)); }; if (a !== this.visto) { this.visto = a; this.soar('laco'); this.voa = { t: 0, ida: true }; } }
    if (!a && this.corda) { if (this.visto) { this.voa = { t: 0, ida: false }; this.respingo(this.ult.x, this.ult.z, 4, 1.2); this.visto = null; } if (this.corda.presa || this.corda.fase === 'voa') this.corda.soltar(); this.corda = null; }
    const v = this.voa; if (!v) return; const tipo = K.poita[0], g = this.pecas[tipo + K.L] ||= peca(tipo, clamp(K.L / 7, .8, 1.7)); if (!g.parent) this.cena.add(g); v.t += dt / .5; const u = Math.min(1, v.t), k = v.ida ? u : 1 - u, p = this.proa(this.p), x = p.x, y = p.y, z = p.z, e = this.ult ? this.entra(g.position) : g.position.copy(p);
    g.position.set(x + (e.x - x) * k, y + (this.rio.nivel - .5 - y) * k * k + 2.4 * k * (1 - k), z + (e.z - z) * k); g.rotation.set(k * 2, this.sim.b.yaw, k * .8);
    if (u >= 1) { g.removeFromParent(); this.voa = null; if (v.ida) { this.soar('mergulho', x, z, K.L > 4 ? 1.2 : .8); this.respingo(e.x, e.z, K.L > 4 ? 14 : 8, K.L > 4 ? 2 : 1.4); } }
  }
}
