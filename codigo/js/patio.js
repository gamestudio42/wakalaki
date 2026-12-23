// Barcos parados nas vilas: onde cada um fica, as estacas e cordas que o seguram, e o casco que bate nos outros.
import * as T from 'three';
import { FROTA } from './frota.js';
import { VILA, LARG, VAGA } from './vilas.js';
import { centro, clamp } from './rio.js';
import { construir } from './estaleiro.js';
import { Cordame } from './cordas.js';

const VE = 170, FUNDO = -.15; // a vaga é escolhida com o rio na altura média, para valer o ano todo
const PAU = new T.MeshLambertMaterial({ color: '#6b4a2c' }), CAL = new T.MeshLambertMaterial({ color: '#efe3c8' });

export class Patio {
  constructor(sim, rio, aoMudar = () => { }) { this.sim = sim; this.rio = rio; this.aoMudar = aoMudar; this.g = new T.Group(); this.cordas = new Cordame(); this.g.add(this.cordas.g); this.l = new Map(); this.redes = []; this.eu = FROTA.montaria; } // eu: o barco em uso, que precisa de lugar para encostar

  // vaga perto do flutuante, do lado da terra se der, sem tomar o lugar de encostar
  vaga(onde, id) {
    const { rio, sim } = this, v = VILA[onde], K = FROTA[id], eu = this.eu; let m = null;
    const cabe = (x, z) => {
      const s = v.s, c = v.c; if (v.fora !== undefined && Math.abs(x - centro(z)) < 11 + K.W) return false;
      for (const f of [-1, -.5, 0, .5, 1]) for (const w of [-1, 1]) if (FUNDO - rio.chao(x + s * f * K.L + c * w * K.W, z + c * f * K.L - s * w * K.W) < K.calado + .15) return false;
      const n = Math.ceil(K.L / 1.2); for (const o of sim.perto(x, z, K.L + 6)) { if (o.topo < -50) continue; for (let i = -n; i <= n; i++) { const px = x + s * K.L * i / n, pz = z + c * K.L * i / n, ux = o.bx - o.ax, uz = o.bz - o.az, t = clamp(((px - o.ax) * ux + (pz - o.az) * uz) / (ux * ux + uz * uz + 1e-6), 0, 1); if (Math.hypot(px - o.ax - ux * t, pz - o.az - uz * t) < K.W + o.r + 1.1) return false; } }
      for (const p of sim.canoas) if (Math.hypot(p.cx - x, p.cz - z) < K.L + 6) return false; for (const p of this.redes) if (Math.hypot(p.x - x, p.z - z) < K.L + 2) return false; // nem em cima da pescaria
      for (const p of sim.plantas) if (Math.hypot(p.x - x, p.z - z) < K.L + p.r && Math.abs((p.x - x) * c - (p.z - z) * s) < K.W + p.r * .6) return false;
      return true;
    };
    for (let b = v.h + K.L + 2.4; b < v.h + K.L + 44; b += 1.5) for (const lado of [1, -1]) for (let a = -8; a < 24; a += 1) { // a: para o meio do rio
      if (a - K.W > -2 && b < v.h + K.L + 4.5 || a + K.W > LARG - 1 && a - K.W < LARG + 2 * eu.W + 3 && b < eu.L + K.L + 1.5) continue;
      if (onde === 'base' && lado > 0 && Object.entries(VAGA).some(([k, [l, z]]) => { const F = FROTA[k]; return Math.abs(-a - 1.2 + l * (1.05 + F.W)) < K.W + F.W + 1 && Math.abs(b - v.h - 8 - z) < K.L + F.L + .8; })) continue; // os que ficam no trapiche
      const nota = b - v.h - K.L + Math.abs(a) * .5 + (a - K.W > -1 ? 5 + a * .6 : 0); if (m && nota >= m.nota) continue; const [x, z] = v.mundo(-v.terra * a, lado * b); if (cabe(x, z)) m = { x, z, yaw: v.yaw, nota };
    }
    return m;
  }
  livre(x, z, yaw, K, folga = .5) { // nenhum barco parado no caminho deste casco
    const s = Math.sin(yaw), c = Math.cos(yaw); for (const q of this.l.values()) { if (Math.hypot(q.x - x, q.z - z) > q.K.L + K.L + 2) continue; for (let i = -8; i <= 8; i++) { const px = x + s * K.L * i / 8, pz = z + c * K.L * i / 8, o = q.fixo, ux = o.bx - o.ax, uz = o.bz - o.az, t = clamp(((px - o.ax) * ux + (pz - o.az) * uz) / (ux * ux + uz * uz), 0, 1); if (Math.hypot(px - o.ax - ux * t, pz - o.az - uz * t) < K.raio + o.r + folga) return false; } } return true;
  }
  cabe(onde, id) { return !!this.vaga(onde, id); }
  em(onde) { return [...this.l.values()].filter(q => q.onde === onde).map(q => q.id); }

  // lista: { barco: lugar }. Só mexe no que mudou; devolve os que ficaram sem vaga
  arrumar(lista, eu = this.eu) {
    const sem = []; let mudou = false; if (eu !== this.eu) { this.eu = eu; for (const q of [...this.l.values()]) this.tirar(q); } for (const [id, q] of [...this.l]) if (lista[id] !== q.onde) { this.tirar(q); mudou = true; }
    for (const id in lista) if (!this.l.has(id)) { if (this.por(id, lista[id])) mudou = true; else sem.push(id); } if (mudou) this.aoMudar(); return sem;
  }
  por(id, onde) {
    const p = this.vaga(onde, id); if (!p) return false; const K = FROTA[id], v = VILA[onde], q = { id, onde, K, ...p, f: p.z * 1.7 % 6, g: null, est: new T.Group(), cabos: [] }, s = Math.sin(p.yaw) * K.meio, c = Math.cos(p.yaw) * K.meio;
    q.fixo = { ax: p.x - s, az: p.z - c, bx: p.x + s, bz: p.z + c, r: K.raio, topo: 20, toque: (nx, nz, J) => { q.vx -= nx * J / K.m; q.vz -= nz * J / K.m; } }; Object.assign(q, { vx: 0, vz: 0, ex: 0, ez: 0 }); this.sim.fixar(q.fixo);
    const alto = K.L > 5 ? 1.5 : .95, r = K.L > 5 ? .13 : .08; q.paus = [1, -1].map(f => { const [x, z] = v.mundo(...(([a, l]) => [a + v.terra * (K.W + .7), l + f * K.L * .82])(v.local(p.x, p.z))), y0 = this.rio.chao(x, z) - .5, y1 = 2.05 + alto; /* a estaca passa da maior cheia */ q.y1 = y1 - .2; const m = new T.Mesh(new T.CylinderGeometry(r * .85, r, y1 - y0, 7), PAU); m.position.set(x, (y0 + y1) / 2, z); m.castShadow = true; const t = new T.Mesh(new T.CylinderGeometry(r * 1.05, r * 1.05, .16, 7), CAL); t.position.set(x, y1 - .1, z); q.est.add(m, t); return { x, z, f }; });
    this.g.add(q.est); this.l.set(id, q); return true;
  }
  tirar(q) { this.sim.desfixar(q.fixo); this.apagar(q); this.g.remove(q.est); q.est.traverse(o => o.geometry?.dispose()); this.l.delete(q.id); }
  apagar(q) { for (const c of q.cabos) c.fim(); q.cabos = []; if (q.g) { this.g.remove(q.g); q.g.traverse(o => o.geometry?.dispose()); q.g = null; } }
  montar(q) {
    const { K } = q, v = VILA[q.onde], g = q.g = construir(q.id, K); if (g.userData.homem) g.userData.homem.barco.visible = false; if (g.userData.motor) g.userData.motor.rotation.x = .5; this.g.add(g); this.mover(q, 0, 0); g.updateMatrixWorld();
    q.cabos = q.paus.map(p => { const c = this.cordas.jogar(a => q.g.localToWorld(a.set(v.terra * K.W * .5, K.borda * (p.f > 0 ? 1.2 : .95), p.f * K.L * .74)), a => a.set(p.x, Math.min(q.y1, Math.max(this.rio.nivel + .35, 1.15)), p.z), 1.08); c.t = 1; return c; });
  }
  mover(q, tempo) {
    const { K } = q, B = this.rio.esteira.balanco(q.x, q.z, q.yaw, K.L, K.W), n = K.balanco, seco = Math.max(this.rio.nivel, this.rio.chao(q.x, q.z) + K.calado * .8), boia = seco === this.rio.nivel ? 1 : 0;
    q.g.position.set(q.x + q.ex, seco - K.calado * .12 + boia * (Math.sin(tempo * 1.1 + q.f) * .03 * n + B[0] * n), q.z + q.ez); q.g.rotation.set(boia * (Math.sin(tempo * 1.6 + q.f) * .012 * n + B[1] * n), q.yaw, boia * (Math.sin(tempo * 1.2 + q.f) * .02 * n + B[2] * n) + clamp((q.vz * Math.sin(q.yaw) - q.vx * Math.cos(q.yaw)) * .12, -.08, .08), 'YXZ');
  }
  ceder(q, dt) { // empurrado, ele anda até a corda segurar, e volta
    if (!q.vx && !q.vz && !q.ex && !q.ez) return; for (let n = Math.ceil(dt / .02), h = dt / n; n > 0; n--) { q.vx -= (q.ex * 5 + q.vx * 1.5) * h; q.vz -= (q.ez * 5 + q.vz * 1.5) * h; q.ex += q.vx * h; q.ez += q.vz * h; const d = Math.hypot(q.ex, q.ez); if (d > .4) { q.ex *= .4 / d; q.ez *= .4 / d; q.vx *= .5; q.vz *= .5; } }
    if (Math.hypot(q.ex, q.ez, q.vx, q.vz) < .003) q.ex = q.ez = q.vx = q.vz = 0;
  }
  atualizar(dt, tempo, alvo, vento) {
    for (const q of this.l.values()) { const perto = Math.hypot(q.x - alvo.x, q.z - alvo.z) < VE; if (!perto) { if (q.g) this.apagar(q); q.est.visible = false; continue; } q.est.visible = true; if (!q.g) this.montar(q); this.ceder(q, dt); this.mover(q, tempo); q.g.updateMatrixWorld(); }
    this.cordas.passo(dt, this.rio, vento);
  }
}
