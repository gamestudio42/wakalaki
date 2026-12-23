// A onda que cada barco deixa para trás, em conta simples, para balançar o que boia. Não depende de three.js.
// A água desenhada em volta do jogador usa a simulação de agua.js; aqui é só o sobe e desce dos objetos.
const N = 96, VEL = 2.9, VIDA = 15, ALC = 42; // marcas guardadas, velocidade da onda (m/s), duração (s) e alcance (m)

export class Esteira {
  constructor() { this.l = Array.from({ length: N }, () => ({ t: 99, x: 0, z: 0, f: 0 })); this.i = 0; this.de = new Map(); this.tem = false; this.bate = []; this.quieto = 0; this.aoBater = () => { }; }
  // força da onda (m) pelo peso e pela velocidade: canoa a remo quase nada, barco grande bastante
  static forca(K, v) { return Math.min(.34, .02 * K.onda * Math.max(0, Math.abs(v) - .9) * (K.planeio && Math.abs(v) > K.planeio ? .8 : 1.25)); }
  marcar(quem, x, z, K, v) { // uma marca a cada passo de casco
    const p = this.de.get(quem), passo = 2.2 + K.L * .35; if (p && Math.hypot(p.x - x, p.z - z) < passo) return; this.de.set(quem, { x, z });
    const f = Esteira.forca(K, v); if (f < .01 || !p || Math.hypot(p.x - x, p.z - z) > 30) return; Object.assign(this.l[this.i = (this.i + 1) % N], { x, z, f, t: 0, quem }); this.tem = true;
    if (f > .05 && this.prof) { const n = Math.hypot(x - p.x, z - p.z) || 1, cx = (z - p.z) / n, cz = (p.x - x) / n; for (const s of [-1, 1]) for (let d = 3; d < 26; d += 1.5) if (this.prof(x + cx * s * d, z + cz * s * d) < .12) { this.bate.push({ x: x + cx * s * d, z: z + cz * s * d, t: d / VEL, f: f / (1 + d * .06) }); break; } }
  }
  passo(dt) { if (!this.tem) return; let vivo = false; for (const o of this.l) if (o.t < VIDA) { o.t += dt; vivo = true; } this.tem = vivo;
    this.quieto -= dt; this.bate = this.bate.filter(o => { if ((o.t -= dt) > 0) return true; if (this.quieto <= 0) { this.quieto = .8 + Math.random() * .5; this.aoBater(o); } return false; }); }
  altura(x, z, menos) { // soma dos anéis que passam por aqui agora
    if (!this.tem) return 0; let h = 0;
    for (const o of this.l) { if (o.t >= VIDA || o.quem === menos) continue; const dx = x - o.x, dz = z - o.z, r = Math.abs(dx) + Math.abs(dz); if (r > ALC * 1.42) continue; const d = Math.sqrt(dx * dx + dz * dz), u = d - VEL * o.t; if (u > 2.6 || u < -5) continue;
      h += o.f * Math.sin(u * 1.75) * Math.exp(-((u + 1.2) ** 2) / 3.4) * (1 - o.t / VIDA) / (1 + d * .06); }
    return h > .3 ? .3 : h < -.3 ? -.3 : h;
  }
  // altura e inclinação para um casco de rumo yaw: [y, proa, lado]
  balanco(x, z, yaw, L, W, menos) { // menos: o próprio barco não balança na onda dele
    if (!this.tem) return ZERO; const s = Math.sin(yaw), c = Math.cos(yaw), a = L * .7, w = Math.max(W, .7), p = this.altura(x + s * a, z + c * a, menos), q = this.altura(x - s * a, z - c * a, menos), e = this.altura(x + c * w, z - s * w, menos), d = this.altura(x - c * w, z + s * w, menos);
    R_[0] = (p + q + e + d) / 4; R_[1] = Math.max(-.16, Math.min(.16, (q - p) / (2 * a))); R_[2] = Math.max(-.2, Math.min(.2, (e - d) / (2 * w))); return R_;
  }
}
const ZERO = [0, 0, 0], R_ = [0, 0, 0];
