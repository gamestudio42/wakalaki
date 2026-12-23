// Caminho por água até um lugar, para o barco que está em uso. Não depende de three.js.
import { X0, NX, NZ, C } from './rio.js';

export class Rota {
  // solto: a tantos metros do destino pode apertar
  constructor(sim) { this.sim = sim; this.chave = ''; this.solto = 30; this.d = new Float32Array(NX * NZ); this.folga = new Float32Array(NX * NZ); }
  // distância por água a partir do destino, evitando raso, troncos presos e a beira
  // só a parte do rio entre os dois pontos, com folga; perto do afluente, inclui o encontro das águas
  calcular(x, z, bz = null) {
    let ja = 0, jb = NZ; if (bz !== null) { const a = Math.min(z, bz), b = Math.max(z, bz); ja = Math.max(0, Math.floor((a - 240) / C)); jb = Math.min(NZ, Math.ceil(((b > 2600 ? Math.max(b, 3270) : b) + 240) / C)); } this.ja = ja; this.jb = jb;
    const { rio, T: K, fixos } = this.sim, f = this.folga, d = this.d, N = NX * NZ, pede = K.calado + .2;
    f.fill(0); for (let n = ja * NX; n < jb * NX; n++) f[n] = rio.nivel - rio.leito[n] > pede ? 1e3 : 0;
    for (const o of fixos) if (o.az > ja * C - 20 && o.az < jb * C + 20 && rio.nivel - o.topo < K.calado) { const s = Math.max(1, Math.ceil(Math.hypot(o.bx - o.ax, o.bz - o.az) / C)); for (let k = 0; k <= s; k++) { const i = Math.round((o.ax + (o.bx - o.ax) * k / s - X0) / C), j = Math.round((o.az + (o.bz - o.az) * k / s) / C); if (i >= 0 && i < NX && j >= 0 && j < NZ) f[j * NX + i] = Math.min(f[j * NX + i], -o.r); } }
    const D = C * 1.414, v = (n, m, c) => { if (f[m] + c < f[n]) f[n] = f[m] + c; };
    for (let j = Math.max(1, ja); j < jb; j++) for (let i = 1; i < NX - 1; i++) { const n = j * NX + i; v(n, n - 1, C); v(n, n - NX, C); v(n, n - NX - 1, D); v(n, n - NX + 1, D); }
    for (let j = Math.min(NZ - 2, jb - 1); j >= ja; j--) for (let i = NX - 2; i > 0; i--) { const n = j * NX + i; v(n, n + 1, C); v(n, n + NX, C); v(n, n + NX + 1, D); v(n, n + NX - 1, D); }
    d.fill(1e9); const fila = [], a = this.celula(x, z); d[a] = 0; let ini = 0; (fila[0] = [a]); // baldes de 1 m
    for (; ini < fila.length; ini++) { const l = fila[ini]; if (!l) continue; for (let q = 0; q < l.length; q++) { const n = l[q], i = n % NX, j = (n - i) / NX; if (Math.floor(d[n]) < ini) continue; for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const I = i + e, J = j + b; if (!e && !b || I < 1 || J < Math.max(23, ja) || I >= NX - 1 || J >= Math.min(NZ - 23, jb)) continue; const m = J * NX + I, sobra = f[m] - K.raio, perto = d[n] < this.solto; if (sobra < .3 && !perto) continue; const c = (e && b ? D : C) * (1 + 4 * Math.max(0, 1 - Math.max(0, sobra) / (4 + K.L * .5))), t = Math.fround(d[n] + c); if (t < d[m]) { d[m] = t; (fila[Math.floor(t)] ||= []).push(m); } } } fila[ini] = null; }
  }
  celula(x, z) { return Math.max(1, Math.min(NZ - 2, Math.round(z / C))) * NX + Math.max(1, Math.min(NX - 2, Math.round((x - X0) / C))); }
  // direção até o ponto mais distante do caminho que se alcança em linha reta
  rumo(id, x, z, bx, bz) {
    const S = this.sim, k = id + S.T.L + '|' + Math.round(S.T.calado * 5) + '|' + Math.round(S.rio.nivel * 3); if (k !== this.chave || bz < this.ja * C + 40 && this.ja || bz > this.jb * C - 40 && this.jb < NZ) { this.chave = k; this.calcular(x, z, bz); }
    this.seco = false; let n = this.celula(bx, bz); const desce = () => { let m = n; for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const q = n + b * NX + e; if (this.d[q] < this.d[m]) m = q; } return m; };
    if (this.d[n] > 1e8) { let r = 1e9, m = n; for (let b = -14; b <= 14; b++) for (let e = -14; e <= 14; e++) { const q = n + b * NX + e; if (this.d[q] < 1e8 && b * b + e * e < r) { r = b * b + e * e; m = q; } } this.seco = r === 1e9; n = m; }
    let alvo = null; for (let p = 0; p < 30; p++) { const m = desce(); if (m === n) return Math.atan2(x - bx, z - bz); n = m; const px = X0 + n % NX * C, pz = Math.floor(n / NX) * C; if (p > 4 && !this.reta(bx, bz, px, pz)) break; alvo = [px, pz]; } return Math.atan2(alvo[0] - bx, alvo[1] - bz);
  }
  reta(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / C); for (let i = 3; i <= n; i++) if (this.folga[this.celula(ax + (bx - ax) * i / n, az + (bz - az) * i / n)] < this.sim.T.raio + .3) return false; return true; }
}
