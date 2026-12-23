// Física da canoa, troncos à deriva e colisões.
import { FROTA } from './frota.js';
import { clamp, smooth, rng, centro, X0, LX, LZ, VELHO } from './rio.js';

export const PADRAO = { nivel: 0, corrente: 1, potencia: 1, massa: 1, lateral: 1, giro: 1, ondas: 1, deriva: 14 };
const SECO = 14; // freio do barranco, por metro acima da água
export const PUXA = [.2, .62]; // parte da remada em que a pá (ou a vara) faz força
const PTS = [[.754, .8], [0, 1], [-.754, 1.25]]; // proa, meio, popa: posição no casco e peso do arrasto lateral

function segSeg(ax, az, bx, bz, cx, cz, dx, dz) { // pontos mais próximos entre dois segmentos
  const ux = bx - ax, uz = bz - az, vx = dx - cx, vz = dz - cz, wx = ax - cx, wz = az - cz;
  const a = ux * ux + uz * uz, e = vx * vx + vz * vz, f = vx * wx + vz * wz, c = ux * wx + uz * wz, b = ux * vx + uz * vz, den = a * e - b * b;
  let s = den > 1e-6 ? clamp((b * f - c * e) / den, 0, 1) : .5, t = e > 1e-6 ? (b * s + f) / e : 0;
  if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
  return [ax + ux * s, az + uz * s, cx + vx * t, cz + vz * t];
}
const pontas = (o, h) => { const s = Math.sin(o.yaw) * h, c = Math.cos(o.yaw) * h; return [o.x - s, o.z - c, o.x + s, o.z + c]; };

export class Sim {
  constructor(rio, fixos) {
    this.T = FROTA.rabeta; this.rio = rio; this.cfg = { ...PADRAO }; this.batidas = 0; this.vento = [0, 0]; this.aoBater = () => { }; this.aoRemar = this.aoSegurar = () => { }; this.mao = 0; // mao: lado que a tecla segura num barco sem remo
    this.b = { x: 0, z: 0, yaw: 0, vx: 0, vz: 0, r: 0, gas: 0, leme: 0, toca: 0, rolo: 0, arf: 0, uf: 0, ul: 0, rem: null, bracos: 0, helice: 0 };
    this.reboque = null; this.plantas = []; this.fixos = fixos; this.grade = new Map();
    for (const o of fixos) this.celas(o, l => l.push(o));
    const R = this.R = rng(5); this.troncos = [];
    for (let i = 0; i < 30; i++) { const m = R(); this.troncos.push(this.soltar({ h: 1.6 + m * 2.4, r: .2 + m * .17, vx: 0, vz: 0, yaw: R() * 6.3, w: 0 }, 95 + i / 30 * 1000 + R() * 25)); this.troncos[i].m = 60 + 330 * m; }
  }
  celas(o, faz) {
    const x0 = Math.min(o.ax, o.bx) - o.r, x1 = Math.max(o.ax, o.bx) + o.r, z0 = Math.min(o.az, o.bz) - o.r, z1 = Math.max(o.az, o.bz) + o.r;
    for (let i = Math.floor(x0 / 8); i <= Math.floor(x1 / 8); i++) for (let j = Math.floor(z0 / 8); j <= Math.floor(z1 / 8); j++) { const k = i * 1000 + j; this.grade.has(k) || this.grade.set(k, []); faz(this.grade.get(k)); }
  }
  fixar(o) { this.fixos.push(o); this.celas(o, l => l.push(o)); } // barco parado também é obstáculo
  desfixar(o) { const fora = l => { const i = l.indexOf(o); if (i >= 0) l.splice(i, 1); }; fora(this.fixos); this.celas(o, fora); }
  soltar(t, z) { t.z = z; t.x = centro(z) + (this.R() - .5) * 24; for (let i = 0; i < 8 && z > VELHO && this.rio.prof(t.x, z) < 1; i++) t.x = centro(z) + (this.R() - .5) * 70; t.vx = t.vz = t.w = 0; return t; }
  perto(x, z, raio) {
    const s = new Set();
    for (let i = Math.floor((x - raio) / 8); i <= Math.floor((x + raio) / 8); i++) for (let j = Math.floor((z - raio) / 8); j <= Math.floor((z + raio) / 8); j++) for (const o of this.grade.get(i * 1000 + j) || []) s.add(o);
    return s;
  }
  // Uma remada por toque. Pedir a próxima depois da puxada (no ritmo) rende a força toda; atropelar rende menos.
  // Com mao, a remada espera a tecla ser solta (soltarRemo); quem segura um instante alcança mais água e puxa mais forte.
  remar(lado, re = false, mao = false) {
    const { b, T } = this, q = b.rem; if (!T.rema && !(T.vara && this.noRaso())) return T.vara ? 'Fundo demais para a vara' : 'Pesado demais para o remo';
    if (!q) return this.pegar({ lado, re, forca: 1, mao });
    if (q.mao) return this.pegar({ lado, re, forca: 1, mao }); // trocou de lado com a pá na água
    q.fila = { lado, re, forca: q.t / q.dur > PUXA[1] ? 1 : .72, mao };
  }
  soltarRemo(lado) {
    const q = this.b.rem; if (this.mao === lado) this.mao = 0; if (!q) return; if (q.fila?.lado === lado) q.fila.mao = false; if (!q.mao || q.lado !== lado) return;
    q.mao = false; if (q.freou > .7) { q.t = PUXA[1] * q.dur; return; } q.forca *= 1 + .35 * smooth(.1, .32, q.seg); // freou de verdade: só tira a pá
  }
  noRaso() { const { b, rio, T } = this, a = T.homemZ - 1.8; return b.toca > 0 || rio.prof(b.x + Math.sin(b.yaw) * a, b.z + Math.cos(b.yaw) * a) < (b.vara ? 1.8 : 1.4); }
  trocar(T) { this.T = T; Object.assign(this.b, { rem: null, pa: 0, bracos: 0, helice: 0, gas: 0, vara: false, toca: 0 }); }
  pegar({ lado, re, forca, mao = false }) { // no raso ele troca o remo pela vara, que empurra o fundo
    const { b, T } = this, vara = this.noRaso(); if (!vara && !T.rema) return;
    b.vara = vara; b.rem = { lado, re, forca, vara, mao, seg: 0, t: 0, dur: vara ? 1.45 : .92, fila: null, tocou: false }; b.bracos = 2;
  }

  por(x, z, yaw) { Object.assign(this.b, { x, z, yaw, vx: 0, vz: 0, r: 0, gas: 0, leme: 0, rem: null, pa: 0, bracos: 0, helice: 0 }); const [u, v] = this.rio.corrente(x, z); this.b.vx = u; this.b.vz = v; }

  enrosco(x, z) { let d = 0; for (const p of this.plantas) { const q = Math.hypot(x - p.x, z - p.z) / p.r; if (q < 1) d = Math.max(d, 1 - q * q); } return Math.min(1, d * 1.6); }

  passo(dt, ent) {
    const { b, rio, cfg, T: K } = this, m = K.m * cfg.massa, I = K.I * cfg.massa, planando = K.planeio ? smooth(4, 7.5, b.uf) : 0, quad = K.q + (K.planeio - K.q) * planando, calado = K.calado - planando * .1;
    // barco sem remo: segurar Q ou E sem acelerar vira com o leme e para com a máquina em ré
    if (this.mao && !ent.gas && Math.abs(b.uf) > (b.pa ? .3 : .9)) { b.pa = 1; ent = { gas: b.uf > .5 ? -1 : 0, leme: this.mao }; } else b.pa = 0;
    if (!K.E) { // sem motor: o comando de andar vira remada
      if (!b.rem && (ent.gas || ent.leme)) { const re = ent.gas < 0; b.mao = ent.leme ? (re ? -ent.leme : ent.leme) : -(b.mao || -1); this.pegar({ lado: b.mao, re, forca: .85 }); }
      ent = { gas: 0, leme: 0 };
    }
    b.gas += clamp(ent.gas - b.gas, -dt * Math.min(2.4, K.res * 2), dt * K.res); b.leme += clamp(ent.leme - b.leme, -dt * 3.6, dt * 3.6);
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw); // frente = (s, c), esquerda = (c, -s)
    let fx = 0, fz = 0, tq = 0, toca = 0, ufm = 0, ulm = 0;
    const forca = (f, l, a) => { fx += s * f + c * l; fz += c * f - s * l; tq += a * l; };
    for (const [rel, peso] of PTS) {
      const a = rel * K.L;
      const px = b.x + s * a, pz = b.z + c * a, [cu, cv] = rio.corrente(px, pz), prof = rio.prof(px, pz);
      const gx = b.vx + c * b.r * a, gz = b.vz - s * b.r * a, rx = gx - cu, rz = gz - cv;
      const uf = rx * s + rz * c, ul = rx * c - rz * s, raso = 1 + 1.2 * clamp(1 - (prof - calado) / .8, 0, 1);
      const mato = this.enrosco(px, pz), solto = b.bracos > 0 ? .3 : 1; if (mato) forca(-uf * 85 * mato * solto, -ul * 60 * mato * solto, a); if (a < 0) b.mato = mato; // aguapé segura o casco, menos com o motor erguido
      ufm += uf / 3; ulm += ul / 3;
      forca(-(quad * uf * Math.abs(uf) + K.l * uf) * raso, -(75 * ul * Math.abs(ul) + 60 * ul) * K.lado * peso * cfg.lateral * raso, a);
      const pen = clamp(calado - prof, 0, .6);
      if (pen > 0) { // casco encostado no fundo: atrito e empurrão para o lado mais fundo
        const Np = Math.min(pen / .3, 1.6) * K.m * 9.8 / 3, v = Math.hypot(gx, gz) + 1e-6, at = K.mu * Np * Math.tanh(v / .12) / v, [hx, hz] = rio.rampa(px, pz);
        const X = -gx * at - hx * Np * .9, Z = -gz * at - hz * Np * .9; fx += X; fz += Z; tq += a * (X * c - Z * s); toca = Math.max(toca, pen);
        const sobe = gx * hx + gz * hz; if (prof < 0 && sobe > 0) { const F = Math.min(SECO * Math.min(-prof, 1) * (1 + v * .3), 25) * K.m / 3; fx -= gx * F; fz -= gz * F; tq -= a * (gx * c - gz * s) * F; } // parte fora d'água: subir o barranco custa cada vez mais
      }
    }
    b.toca = toca; b.uf = ufm; b.ul = ulm;
    // aguapé enrola na hélice enquanto o motor empurra; parar ou ir no remo limpa
    b.helice = clamp(b.helice + dt * (Math.abs(b.gas) > .3 && b.mato > .25 ? b.mato / K.enrosca : Math.abs(b.gas) > .3 ? -.25 : -.5), 0, 1);
    if (ent.gas) b.bracos = 0; else if (!b.rem) b.bracos = Math.max(0, b.bracos - dt);
    const q = b.rem;
    if (q?.mao) { // tecla apertada: a pá entra na frente e fica na água. Parado, ela só espera; andando, freia e vira para aquele lado
      const anda = q.vara ? b.vx * s + b.vz * c : ufm, freia = Math.abs(anda) > .5; q.seg += dt; b.bracos = 2; const vai = (ent.gas ? .08 : freia && q.seg > .4 && !q.vara ? .47 : PUXA[0] + .04) * q.dur; q.t += clamp(vai - q.t, -dt * 1.5, dt); // acelerando, a pá espera fora da água
      if (q.t / q.dur > PUXA[0]) { if (!q.entrou) { q.entrou = true; this.aoSegurar(q, Math.abs(anda)); } q.firme = q.seg > .4 ? Math.min(1, (q.firme || 0) + dt * 4) : 0; if (freia && q.seg > .4) q.freou = (q.freou || 0) + dt; const F = -Math.sign(anda) * Math.min(1.9, .26 * anda * anda + .42 * Math.abs(anda)) * Math.min(m, 900) * q.firme; forca(F, 0, 0); tq -= q.lado * F * K.L * (K.L < 3 ? 1.5 : .82); } else q.entrou = false, q.firme = 0;
    }
    else if (q) {
      q.t += dt; const p = q.t / q.dur, k = (p - PUXA[0]) / (PUXA[1] - PUXA[0]);
      if (k > 0 && k < 1) {
        if (!q.tocou) { q.tocou = true; this.aoRemar(q); }
        const sg = q.re ? -1 : 1, v = (q.vara ? b.vx * s + b.vz * c : ufm) * sg; // a pá empurra a água, a vara empurra o chão
        const F = Math.sin(Math.PI * k) * q.forca * sg * (q.vara ? 760 * K.vara * clamp(1.15 - v / 2.6, 0, 1.3) * (toca > 0 ? 2.1 : 1) : 560 * K.rema * clamp(1.15 - v / 3, 0, 1.4));
        forca(F, 0, 0); tq -= q.lado * F * (q.vara ? 2 : 2.8) * (K.L / 3.45) ** 1.7;
      }
      if (p >= 1) { b.rem = null; if (q.fila && !ent.gas) this.pegar(q.fila); }
    }
    // rabeta: o empuxo acompanha a direção do motor; encalhado, a ré ganha ajuda da vara
    const pop = K.L - .25, solta = K.fundoHel ? .35 + .65 * smooth(.35, K.fundoHel, rio.prof(b.x - s * pop, b.z - c * pop)) : 1; // motor de popa no raso perde força
    const T = b.gas * K.E * solta * cfg.potencia * (b.gas < 0 ? (toca > 0 ? 1.5 : K.re) : 1) * (1 - .5 * (b.mato || 0)) * (1 - .7 * b.helice), ang = b.leme * K.leme * cfg.giro;
    forca(T * Math.cos(ang), T * Math.sin(ang) + 13 * K.lado * Math.min(ufm * Math.abs(ufm), 30) * b.leme * cfg.giro, -pop);
    fx += this.vento[0] * K.sup; fz += this.vento[1] * K.sup; b.vx += fx / m * dt; b.vz += fz / m * dt; b.r += (tq / I - b.r * .35) * dt;
    b.x += b.vx * dt; b.z += b.vz * dt; b.yaw += b.r * dt;
    const ac = (fx * s + fz * c) / m;
    b.arf += (clamp((-ac * .035 - ufm * .006) * K.arf, -.13, .13) - b.arf) * Math.min(1, dt * 4);
    b.rolo += (clamp((b.r * ufm * .045 + ulm * .05) * K.adorna, -.22, .22) - b.rolo) * Math.min(1, dt * 4);
    b.x = clamp(b.x, X0 + 12, X0 + LX - 12); if (b.z < 45 || b.z > LZ - 45) { b.z = clamp(b.z, 45, LZ - 45); b.vz *= .5; }

    for (const o of this.perto(b.x, b.z, K.meio + K.raio + .5)) if (this.ativo(o)) this.colidir(b, K.meio, K.raio, m, I, o, null);
    this.puxar(dt); const n = cfg.deriva | 0;
    for (let i = 0; i < n; i++) {
      const t = this.troncos[i], ts = Math.sin(t.yaw), tc = Math.cos(t.yaw); let ax = 0, az = 0, w = 0;
      for (const a of [-t.h * .8, t.h * .8]) {
        const px = t.x + ts * a, pz = t.z + tc * a, [cu, cv] = rio.corrente(px, pz), gx = t.vx + tc * t.w * a, gz = t.vz - ts * t.w * a;
        let X = (cu - gx) * .9, Z = (cv - gz) * .9; const p = t.r - rio.prof(px, pz);
        if (p > 0) { const [hx, hz] = rio.rampa(px, pz); X += -gx * 3 - hx * 5; Z += -gz * 3 - hz * 5; }
        ax += X / 2; az += Z / 2; w += a * (X * tc - Z * ts) / 2;
      }
      t.vx += ax * dt; t.vz += az * dt; t.w += w / (t.h * t.h * .5) * dt; t.x += t.vx * dt; t.z += t.vz * dt; t.yaw += t.w * dt;
      if (t.z > LZ - 40 || t.z > Math.max(1160, b.z + 620)) this.soltar(t, Math.max(40, b.z - 480 - this.R() * 80)); else if (t.z < b.z - 640) this.soltar(t, Math.min(LZ - 60, b.z + 200 + this.R() * 400)); // os troncos acompanham o trecho onde o jogador está
      const It = t.m * t.h * t.h / 3;
      for (const o of this.perto(t.x, t.z, t.h + .5)) if (this.ativo(o)) this.colidir(t, t.h, t.r, t.m, It, o, null);
      if (Math.hypot(t.x - b.x, t.z - b.z) < t.h + K.meio + K.raio + .5) this.colidir(b, K.meio, K.raio, m, I, t, It);
    }
  }
  // cabo de reboque: só puxa quando estica; o barco sente o peso do tronco
  puxar(dt) {
    const q = this.reboque; if (!q) return; const { b, T: K, cfg } = this, t = q.t, s = Math.sin(b.yaw), c = Math.cos(b.yaw), ts = Math.sin(t.yaw), tc = Math.cos(t.yaw), ha = -K.L * .92, hb = t.h * .9 * q.p;
    const ax = s * ha, az = c * ha, ox = ts * hb, oz = tc * hb; let nx = b.x + ax - t.x - ox, nz = b.z + az - t.z - oz; const d = Math.hypot(nx, nz); q.d = d; if (d <= q.L) return; nx /= d; nz /= d;
    const m = K.m * cfg.massa, I = K.I * cfg.massa, It = t.m * t.h * t.h / 3, vn = (b.vx + b.r * az - t.vx - t.w * oz) * nx + (b.vz - b.r * ax - t.vz + t.w * ox) * nz, ra = az * nx - ax * nz, ro = oz * nx - ox * nz;
    const J = Math.max(0, vn + Math.min(1.5, (d - q.L) * 3)) / (1 / m + 1 / t.m + ra * ra / I + ro * ro / It) * Math.min(1, dt * 40);
    b.vx -= nx * J / m; b.vz -= nz * J / m; b.r -= ra * J / I; t.vx += nx * J / t.m; t.vz += nz * J / t.m; t.w += ro * J / It;
  }
  ativo(o) { return this.rio.nivel - o.topo < this.T.calado; }

  colidir(a, ha, ra, ma, Ia, o, Io) {
    const p = pontas(a, ha), q = Io ? pontas(o, o.h) : [o.ax, o.az, o.bx, o.bz], [x1, z1, x2, z2] = segSeg(...p, ...q);
    let nx = x1 - x2, nz = z1 - z2, d = Math.hypot(nx, nz); const R = ra + o.r; if (d >= R) return;
    if (d < 1e-4) { nx = Math.cos(a.yaw); nz = -Math.sin(a.yaw); d = 1; }
    nx /= d; nz /= d; const pen = R - Math.min(d, R), mo = Io ? o.m : Infinity, wa = 1 / ma, wo = 1 / mo, sh = pen / (wa + wo);
    a.x += nx * sh * wa; a.z += nz * sh * wa; if (Io) { o.x -= nx * sh * wo; o.z -= nz * sh * wo; }
    const cx = x2 + nx * o.r, cz = z2 + nz * o.r, wk = 'w' in a ? 'w' : 'r';
    const ax = cx - a.x, az = cz - a.z, ox = Io ? cx - o.x : 0, oz = Io ? cz - o.z : 0;
    // giro positivo leva a frente (+z) para +x: v = w * (dz, -dx)
    const vx = a.vx + a[wk] * az - (Io ? o.vx + o.w * oz : 0), vz = a.vz - a[wk] * ax - (Io ? o.vz - o.w * ox : 0), vn = vx * nx + vz * nz;
    if (vn >= 0) return;
    const aplicar = (dx, dz, v, k) => {
      const ta = az * dx - ax * dz, to = oz * dx - ox * dz, J = k(-v / (wa + wo + ta * ta / Ia + (Io ? to * to / Io : 0)));
      a.vx += dx * J * wa; a.vz += dz * J * wa; a[wk] += ta * J / Ia; if (Io) { o.vx -= dx * J * wo; o.vz -= dz * J * wo; o.w -= to * J / Io; } return J;
    };
    const J = aplicar(nx, nz, vn, j => j * 1.2), tx = -nz, tz = nx; aplicar(tx, tz, vx * tx + vz * tz, j => clamp(j, -J * .25, J * .25));
    if (a === this.b && vn < -.7) { this.batidas++; this.aoBater(-vn, cx, cz); }
  }
}
