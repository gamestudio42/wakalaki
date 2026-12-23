// Vareiros: a tripulação que empurra o fundo com varas nos barcos grandes. Só aparecem enquanto trabalham.
import * as T from 'three';
import { Obra } from './estaleiro.js';
import { Barqueiro } from './barqueiro.js';
import { meiaBoca } from './frota.js';

// onde cada um fica: avanço (z) e altura do convés
const LUGAR = { linha: [[3.9, 1.05], [5.1, 1.2]], recreio: [[7.6, 1.6], [8.6, 1.78], [9.5, 2]], balsa: [[14.6, 1.35], [10.4, 1.35], [5.6, 1.35]] }, CAMISA = ['#f3efe4', '#1c8a7a', '#e8743b'];

export class Vareiros {
  constructor(soar) { this.soar = soar; this.times = {}; this.t = 0; this.atual = null; this.pt = new T.Vector3(); }
  time(id, K) { // montado na primeira vez que a vara é usada
    return this.times[id] ||= (() => { const g = new T.Group(), o = new Obra(); return { g, l: LUGAR[id].map(([z, y], i) => { const h = new Barqueiro(g, o.add, { o: [y - .1, z + 1.6], W: .42, remo: false, joelho: true, comp: 5.6, fundo: 3.6, cor: CAMISA[i], vara: [0, -.6] }); h.meia = meiaBoca(K, z / K.L); h.falso = { rem: null, bracos: 0, vara: true, x: 0, z: 0, yaw: 0 }; h.atraso = i * .13; return h; }) }; })();
  }
  atualizar(dt, barco, id, K, b, rio) {
    const G = K.galera ? b.gal : null; if (G) this.t = 1.6; else this.t = Math.max(0, this.t - dt); const A = this.atual; if (A && (A.id !== id || !this.t)) { A.time.g.removeFromParent(); this.atual = null; }
    if (!this.t || !K.galera) return; const q = this.atual ||= { id, time: this.time(id, K), lado: 0, k: 0 }, novo = !q.time.g.parent; if (novo) barco.add(q.time.g);
    q.k += ((this.t > .35 ? 1 : 0) - q.k) * Math.min(1, dt * 9);
    for (const h of q.time.l) {
      if (G && G.lado !== h.lado0) { h.lado0 = G.lado; h.fincada = null; h.lado = G.lado; h.barco.position.x = h.x = G.lado * (h.meia - .42); }
      h.barco.scale.setScalar(Math.max(.01, q.k)); const f = h.falso; f.x = b.x; f.z = b.z; f.yaw = b.yaw; f.bracos = 1;
      if (G) { const r = f.rem ||= {}; r.lado = G.lado; r.re = G.re; r.dur = G.dur; r.t = Math.max(0, G.t - h.atraso * (1 - G.t / G.dur)); } else f.rem = null; h.atualizar(dt, f, rio);
    }
  }
}
