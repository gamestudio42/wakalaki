// Física da canoa, troncos à deriva e colisões.
import { FROTA, meiaBoca } from './frota.js';
import { clamp, smooth, rng, centro, X0, LX, LZ, VELHO } from './rio.js';

export const PADRAO = { nivel: 0, corrente: 1, potencia: 1, massa: 1, lateral: 1, giro: 1, ondas: 1, deriva: 14 };
const SECO = 14; // freio do barranco, por metro acima da água
export const PUXA = [.2, .62]; // parte da remada em que a pá (ou a vara) faz força
export const ALCANCE = 3.3; // até que fundura a vara da tripulação empurra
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
    this.T = FROTA.rabeta; this.rio = rio; this.cfg = { ...PADRAO }; this.batidas = 0; this.vento = [0, 0]; this.aoBater = this.aoTocar = () => { }; this.canoas = []; this.rede = 0; this.aoRemar = this.aoSegurar = () => { }; this.ancora = null; this.aoEncalhar = this.aoErguido = this.aoVarar = this.aoGarrar = () => { }; this.mao = 0; // mao: lado que a tecla segura num barco sem remo
    this.b = { x: 0, z: 0, yaw: 0, vx: 0, vz: 0, r: 0, gas: 0, leme: 0, toca: 0, rolo: 0, arf: 0, uf: 0, ul: 0, rem: null, bracos: 0, helice: 0, alto: false, sobe: 0, raspa: 0, chao: 0, quilha: 0, gal: null };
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
    const { b, T } = this, q = b.rem; if (T.galera) { if (Math.abs(b.uf) > 1.3 && b.toca <= 0) return 'Rápido demais para as varas'; if (!this.daVara(lado)) return 'Fundo demais para as varas desse lado'; if (b.gal) b.gal.fila = { lado, re, mao }; else b.gal = { lado, re, mao, t: 0, dur: 2, fila: null }; return; }
    if (!T.rema && !(T.vara && this.noRaso())) return T.vara ? 'Fundo demais para a vara' : 'Pesado demais para o remo';
    if (!q) return this.pegar({ lado, re, forca: 1, mao });
    if (q.mao) return this.pegar({ lado, re, forca: 1, mao }); // trocou de lado com a pá na água
    q.fila = { lado, re, forca: q.t / q.dur > PUXA[1] ? 1 : .72, mao };
  }
  soltarRemo(lado) {
    const q = this.b.rem, g = this.b.gal; if (g?.lado === lado) g.mao = false; if (g?.fila?.lado === lado) g.fila.mao = false; if (this.mao === lado) this.mao = 0; if (!q) return; if (q.fila?.lado === lado) q.fila.mao = false; if (!q.mao || q.lado !== lado) return;
    q.mao = false; if (q.freou > .7) { q.t = PUXA[1] * q.dur; return; } q.forca *= 1 + .35 * smooth(.1, .32, q.seg); // freou de verdade: só tira a pá
  }
  // a tripulação dos barcos grandes empurra o fundo ou a margem do lado em que a vara alcança
  daVara(lado) { const { b, rio, T } = this, s = Math.sin(b.yaw), c = Math.cos(b.yaw), l = lado * (T.W + 1); for (const a of [T.L * .75, T.L * .4, 0]) if (rio.prof(b.x + s * a + c * l, b.z + c * a - s * l) < ALCANCE) return true; return false; }
  suspender() { const { b, T } = this; if (!T.suspende || !T.E) return null; b.alto = !b.alto; if (b.alto) b.gas = 0; return b.alto; }
  // âncora ou poita: cai na proa e segura por um cabo que tem tamanho. Quem quiser saber se o barco está parado usa sim.ancorado
  get ancorado() { const a = this.ancora; return !!a && a.fase === 'presa' && a.t > 2 && a.garra < .5; }
  fundear() {
    const { b, T: K, rio } = this, a = this.ancora; if (a) { a.fase = 'sobe'; return a; } const h = K.L * .93, x = b.x + Math.sin(b.yaw) * h, z = b.z + Math.cos(b.yaw) * h, p = Math.max(0, rio.prof(x, z));
    return this.ancora = { x, z, L: clamp(p * 3 + 3, 5, 34) + (K.L > 8 ? 6 : 0), t: 0, d: 0, tensao: 0, garra: 0, fase: 'presa', fundo: p, avisou: false };
  }
  segurar(dt, m, I) {
    const a = this.ancora; if (!a) return; const { b, T: K, rio } = this, h = K.L * .93, ax = Math.sin(b.yaw) * h, az = Math.cos(b.yaw) * h; a.t += dt; let nx = b.x + ax - a.x, nz = b.z + az - a.z; const d = a.d = Math.hypot(nx, nz), p = Math.max(.3, rio.prof(a.x, a.z));
    if (a.fase === 'sobe') { a.L = Math.max(.3, Math.min(a.L, d + 1.5) - dt * (.9 + .02 * K.L)); if (d < p * .5 + 1.2 || a.L < .4 && a.t > 45) { this.ancora = null; return; } }
    a.tensao = 0; a.garra = Math.max(0, a.garra - dt * .4); if (d <= a.L || d < .01) return; nx /= d; nz /= d;
    const ra = az * nx - ax * nz, vn = (b.vx + b.r * az) * nx + (b.vz - b.r * ax) * nz, quer = Math.max(0, vn + Math.min(1, (d - a.L) * .8)) / (1 / m + ra * ra / I) * Math.min(1, dt * 7);
    const max = K.poita[2] * this.cfg.massa * (a.fase === 'sobe' ? 1.6 : clamp(a.L / (p * 2.6), .35, 1)) * dt, J = Math.min(quer, max); // cabo curto para o fundo segura menos
    b.vx -= nx * J / m; b.vz -= nz * J / m; b.r -= ra * J / I; a.tensao = J / max; if (quer > max && d > a.L + .4) { const v = Math.min(4, (d - a.L) * 1.4) * dt; a.x += nx * v; a.z += nz * v; if (a.fase === 'presa') { a.garra += dt * 1.4; if (a.garra > 2 && !a.avisou) { a.avisou = true; this.aoGarrar(); } } } // garrou: arrasta no fundo
  }
  noRaso() { const { b, rio, T } = this, a = T.homemZ - 1.8; return b.toca > 0 || rio.prof(b.x + Math.sin(b.yaw) * a, b.z + Math.cos(b.yaw) * a) < (b.vara ? 1.8 : 1.4); }
  trocar(T) { this.T = T; Object.assign(this.b, { rem: null, pa: 0, bracos: 0, helice: 0, gas: 0, vara: false, toca: 0, alto: false, sobe: 0, raspa: 0, gal: null }); this.ancora = null; }
  pegar({ lado, re, forca, mao = false }) { // no raso ele troca o remo pela vara, que empurra o fundo
    const { b, T } = this, vara = this.noRaso(); if (!vara && !T.rema) return;
    b.vara = vara; b.rem = { lado, re, forca, vara, mao, seg: 0, t: 0, dur: vara ? 1.45 : .92, fila: null, tocou: false }; b.bracos = 2;
  }

  por(x, z, yaw) { Object.assign(this.b, { x, z, yaw, vx: 0, vz: 0, r: 0, gas: 0, leme: 0, rem: null, pa: 0, bracos: 0, helice: 0, alto: false, raspa: 0, chao: 0, gal: null }); this.ancora = null; const [u, v] = this.rio.corrente(x, z); this.b.vx = u; this.b.vz = v; }

  enrosco(x, z) { let d = 0; for (const p of this.plantas) { const q = Math.hypot(x - p.x, z - p.z) / p.r; if (q < 1) d = Math.max(d, 1 - q * q); } return Math.min(1, d * 1.6); }

  passo(dt, ent) {
    const { b, rio, cfg, T: K } = this, m = K.m * cfg.massa, I = K.I * cfg.massa, planando = K.planeio ? smooth(4, 7.5, b.uf) : 0, quad = K.q + (K.planeio - K.q) * planando, calado = K.calado - planando * .1;
    // barco sem remo: segurar Q ou E sem acelerar vira com o leme e para com a máquina em ré
    if (this.mao && !ent.gas && Math.abs(b.uf) > (b.pa ? .3 : .9)) { b.pa = 1; ent = { gas: b.uf > .5 ? -1 : 0, leme: this.mao }; } else b.pa = 0;
    if (b.alto && ent.gas) { this.aoErguido(); ent = { gas: 0, leme: ent.leme }; }
    if (!K.E) { // sem motor: o comando de andar vira remada
      if (!b.rem && (ent.gas || ent.leme)) { const re = ent.gas < 0; b.mao = ent.leme ? (re ? -ent.leme : ent.leme) : -(b.mao || -1); this.pegar({ lado: b.mao, re, forca: .85 }); }
      ent = { gas: 0, leme: 0 };
    }
    b.gas += clamp(ent.gas - b.gas, -dt * Math.min(2.4, K.res * 2), dt * K.res); b.leme += clamp(ent.leme - b.leme, -dt * 3.6, dt * 3.6);
    const s = Math.sin(b.yaw), c = Math.cos(b.yaw); // frente = (s, c), esquerda = (c, -s)
    let fx = 0, fz = 0, tq = 0, toca = 0, ufm = 0, ulm = 0, lado = 0, ponta = 0, quilha = 0; const ergue = b.alto || K.suspende === 2 && b.bracos > 0; b.sobe += clamp((ergue ? 1 : 0) - b.sobe, -dt * 2.5, dt * 2.5); const alivia = b.gal && b.gal.t > .3 ? .55 : 1; // a vara tira peso do fundo
    const forca = (f, l, a) => { fx += s * f + c * l; fz += c * f - s * l; tq += a * l; };
    for (const [rel, peso] of PTS) {
      const a = rel * K.L;
      const px = b.x + s * a, pz = b.z + c * a, [cu, cv] = rio.corrente(px, pz), prof = rio.prof(px, pz);
      const gx = b.vx + c * b.r * a, gz = b.vz - s * b.r * a, rx = gx - cu, rz = gz - cv;
      const uf = rx * s + rz * c, ul = rx * c - rz * s, raso = 1 + 1.2 * clamp(1 - (prof - calado) / .8, 0, 1);
      const mato = this.enrosco(px, pz), solto = (K.suspende ? b.sobe > .5 : b.bracos > 0) ? .3 : 1; if (mato) forca(-uf * 85 * mato * solto, -ul * 60 * mato * solto, a); if (a < 0) b.mato = Math.max(mato, this.rede * .6); // aguapé segura o casco, menos com o motor erguido
      ufm += uf / 3; ulm += ul / 3;
      forca(-(quad * uf * Math.abs(uf) + K.l * uf) * raso, -(75 * ul * Math.abs(ul) + 60 * ul) * K.lado * peso * cfg.lateral * raso, a);
      let pen = clamp(calado - prof, 0, .6), nx = px, nz = pz, vx = gx, vz = gz;
      if (pen > quilha) quilha = pen; if (K.W > 1.5 && prof < calado + K.W * 2) { // casco largo: o bojo encosta na margem antes da quilha
        const w = meiaBoca(K, rel) * .66; for (const l of [1, -1]) { const qx = px + c * w * l, qz = pz - s * w * l, p = clamp(calado * .82 - rio.prof(qx, qz), 0, .6); if (p > pen + .02) { pen = p; nx = qx; nz = qz; vx = gx - b.r * s * w * l; vz = gz - b.r * c * w * l; } if (p > .02) lado += l * p; }
      }
      if (pen > 0) { // casco encostado no fundo: atrito e empurrão para o lado mais fundo
        const Np = Math.min(pen / .3, 1.6) * K.m * 9.8 / 3, v = Math.hypot(vx, vz) + 1e-6, at = K.mu * alivia * Np * Math.tanh(v / .12) / v; let [hx, hz] = rio.rampa(nx, nz);
        if (K.W > 1.5) { // barco pesado deita na margem em vez de quicar: o barranco empurra pouco e amortece quem entra
          const h = Math.hypot(hx, hz) + 1e-6, k = Math.min(1, (.16 + 1.2 * Math.max(0, pen - .3)) / h), e = (vx * hx + vz * hz) / h; if (e > 0 && h > .16) { const F = Math.min(1.6 * e, 1.5) * Math.min(1, h * 2) * (pen / .3) * K.m / 3; fx -= hx / h * F; fz -= hz / h * F; tq -= ((nz - b.z) * hx - (nx - b.x) * hz) / h * F; } hx *= k; hz *= k;
        }
        const X = -vx * at - hx * Np * .9, Z = -vz * at - hz * Np * .9; fx += X; fz += Z; tq += (nz - b.z) * X - (nx - b.x) * Z; toca = Math.max(toca, pen); ponta += rel * pen;
        const sobe = gx * hx + gz * hz; if (prof < 0 && sobe > 0) { const F = Math.min(SECO * Math.min(-prof, 1) * (1 + v * .3), 25) * K.m / 3; fx -= gx * F; fz -= gz * F; tq -= a * (gx * c - gz * s) * F; } // parte fora d'água: subir o barranco custa cada vez mais
      }
    }
    if (toca > .03) { if (b.chao <= 0) { const v = Math.hypot(b.vx, b.vz); if (v > .5) this.aoEncalhar(v); } b.chao = 4; } else b.chao -= dt;
    b.toca = toca; b.quilha = quilha; b.uf = ufm; b.ul = ulm;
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
    // tripulação com varas: empurra o fundo do lado da tecla, para longe da margem e para onde é mais fundo
    const G = b.gal; if (G) {
      G.t += dt; const k = (G.t / G.dur - PUXA[0]) / (PUXA[1] - PUXA[0]); if (k > 0 && k < 1) {
        if (!G.tocou) { G.tocou = true; this.aoVarar(G); } const F = Math.sin(Math.PI * k) * K.galera[1] * K.m * (toca > 0 ? 1.6 : 1), d = K.L * .8, sg = G.re ? -1 : clamp((rio.prof(b.x + s * d, b.z + c * d) - rio.prof(b.x - s * d, b.z - c * d)) / .5, -1, 1);
        const vl = b.vx * c - b.vz * s, vf = b.vx * s + b.vz * c; forca(F * .7 * sg * clamp(1.2 - vf * sg, 0, 1.2), -G.lado * F * clamp(1.2 + vl * G.lado, 0, 1.2), K.L * .28);
      }
      if (G.t >= G.dur) { const n = G.fila || (G.mao ? G : null); b.gal = n && this.daVara(n.lado) ? { lado: n.lado, re: n.re, mao: n.mao, t: 0, dur: G.dur, fila: null } : null; }
    }
    // rabeta: o empuxo acompanha a direção do motor; encalhado, a ré ganha ajuda da vara
    const pop = K.L - .25, pp = rio.prof(b.x - s * pop, b.z - c * pop), solta = K.fundoHel ? .35 + .65 * smooth(.35, K.fundoHel, pp) : 1; // motor de popa no raso perde força
    // a hélice perto do fundo: no motor de fora, a rabeta arrasta no chão mesmo desligada; no motor de centro, a quilha protege até quase encostar
    const fora = K.rabo * (1 - b.sobe), bate = K.rabo ? clamp((fora - pp) / .3, 0, 1) : K.E ? clamp((calado + .15 - pp) / .35, 0, 1) : 0; b.raspa += (bate * (.25 + .75 * Math.abs(b.gas)) - b.raspa) * Math.min(1, dt * 5);
    if (K.rabo && bate) { const vf = b.vx * s + b.vz * c, vl = b.vx * c - b.vz * s - b.r * pop, N = bate * K.m * 9.8 * .05; forca(-N * Math.tanh(vf / .3), -N * Math.tanh(vl / .3), -pop); }
    const T = b.gas * K.E * solta * cfg.potencia * (b.gas < 0 ? (toca > 0 ? 1.5 : K.re) : 1) * (1 - .5 * (b.mato || 0)) * (1 - .7 * b.helice) * (K.rabo ? 1 : 1 - .4 * bate), ang = b.leme * K.leme * cfg.giro;
    // com o motor empurrando, a direção é a de sempre. Desligado, cada barco governa com o que tem, e só com água passando: folha do leme, motor abaixado ou nada
    const liga = Math.abs(b.gas), u2 = Math.min(ufm * Math.abs(ufm), 30), passa = 13 * K.lado * (liga + (1 - liga) * (K.rabo ? K.guia * (1 - b.sobe) * (1 - .6 * bate) : 1)), folha = 500 * K.folha * (1 - liga) * (b.pa ? -1 : 1);
    forca(T * Math.cos(ang) - .25 * Math.abs(folha) * u2 * Math.abs(b.leme), T * Math.sin(ang) + (passa + folha) * u2 * b.leme * cfg.giro, -pop);
    fx += this.vento[0] * K.sup; fz += this.vento[1] * K.sup; b.vx += fx / m * dt; b.vz += fz / m * dt; b.r += (tq / I - b.r * .35) * dt; this.segurar(dt, m, I);
    b.x += b.vx * dt; b.z += b.vz * dt; b.yaw += b.r * dt;
    const ac = (fx * s + fz * c) / m;
    b.arf += (clamp((-ac * .035 - ufm * .006) * K.arf, -.13, .13) - (K.W > 1 ? clamp(ponta * .5 / K.L, -.05, .05) : 0) - b.arf) * Math.min(1, dt * 4);
    b.rolo += (clamp((b.r * ufm * .045 + ulm * .05) * K.adorna, -.22, .22) + (K.W > 1 ? clamp(lado * .22 / K.W, -.07, .07) : 0) - b.rolo) * Math.min(1, dt * 4);
    b.x = clamp(b.x, X0 + 12, X0 + LX - 12); if (b.z < 45 || b.z > LZ - 45) { b.z = clamp(b.z, 45, LZ - 45); b.vz *= .5; }

    for (const o of this.perto(b.x, b.z, K.meio + K.raio + .5)) if (this.ativo(o)) this.colidir(b, K.meio, K.raio, m, I, o, null);
    this.puxar(dt); const n = cfg.deriva | 0; this.remarCanoas(dt, m, I);
    for (let i = 0; i < n; i++) {
      const t = this.troncos[i], ts = Math.sin(t.yaw), tc = Math.cos(t.yaw); let ax = 0, az = 0, w = 0;
      for (const a of [-t.h * .8, t.h * .8]) {
        const px = t.x + ts * a, pz = t.z + tc * a, [cu, cv] = rio.corrente(px, pz), gx = t.vx + tc * t.w * a, gz = t.vz - ts * t.w * a;
        let X = (cu - gx) * .9, Z = (cv - gz) * .9; const p = t.r - rio.prof(px, pz);
        if (p > 0) { t.pega = .5; const [hx, hz] = rio.rampa(px, pz); X += -gx * 3 - hx * 5; Z += -gz * 3 - hz * 5; }
        ax += X / 2; az += Z / 2; w += a * (X * tc - Z * ts) / 2;
      }
      t.vx += ax * dt; t.vz += az * dt; t.w += w / (t.h * t.h * .5) * dt; t.x += t.vx * dt; t.z += t.vz * dt; t.yaw += t.w * dt;
      if (t.z > LZ - 40 || t.z > Math.max(1160, b.z + 620)) this.soltar(t, Math.max(40, b.z - 480 - this.R() * 80)); else if (t.z < b.z - 640) this.soltar(t, Math.min(LZ - 60, b.z + 200 + this.R() * 400)); // os troncos acompanham o trecho onde o jogador está
      const It = t.m * t.h * t.h / 3, x0 = t.x, z0 = t.z; t.pega = Math.max(0, (t.pega || 0) - dt); // pega: enganchado no fundo ou em coisa fixa
      for (const o of this.perto(t.x, t.z, t.h + .5)) if (this.ativo(o)) this.colidir(t, t.h, t.r, t.m, It, o, null); if (t.x !== x0 || t.z !== z0) t.pega = .5;
      if (Math.hypot(t.x - b.x, t.z - b.z) < t.h + K.meio + K.raio + .5) this.colidir(b, K.meio, K.raio, m, I, t, It);
      for (let j = 0; j < i; j++) { const o = this.troncos[j]; if (Math.abs(o.z - t.z) < t.h + o.h + 1 && Math.abs(o.x - t.x) < t.h + o.h + 1) this.colidir(t, t.h, t.r, t.m, It, o, o.m * o.h * o.h / 3); }
      for (const o of this.canoas) if (Math.abs(o.z - t.z) < t.h + 3 && Math.abs(o.x - t.x) < t.h + 3) this.colidir(t, t.h, t.r, t.m, It, o, o.I);
    }
  }
  // canoa de pescador: leva o empurrão, desliza, e o dono rema de volta para o ponto dele
  remarCanoas(dt, m, I) {
    const { b, T: K, rio } = this;
    for (const o of this.canoas) {
      if (Math.abs(o.z - b.z) > 140) continue; o.susto = Math.max(0, o.susto - dt); if (Math.hypot(o.x - b.x, o.z - b.z) < o.h + K.meio + K.raio + 1) { const x = o.x, z = o.z, v = o.vx, q = o.vz; this.colidir(b, K.meio, K.raio, m, I, o, o.I); if (x !== o.x || z !== o.z || v !== o.vx || q !== o.vz) o.susto = 2; }
      const dx = o.cx - o.x, dz = o.cz - o.z, d = Math.hypot(dx, dz), v = o.susto || d < .25 ? 0 : Math.min(.7, d * .4), gira = Math.atan2(Math.sin(o.rumo - o.yaw), Math.cos(o.rumo - o.yaw));
      o.vx += ((d ? dx / d * v : 0) - o.vx) * 1.3 * dt; o.vz += ((d ? dz / d * v : 0) - o.vz) * 1.3 * dt; o.w += ((o.susto ? 0 : clamp(gira, -.5, .5)) - o.w) * 1.4 * dt;
      if (rio.prof(o.x, o.z) < .3) { const [hx, hz] = rio.rampa(o.x, o.z); o.vx -= hx * 9 * dt; o.vz -= hz * 9 * dt; }
      if (Math.abs(o.vx) + Math.abs(o.vz) + Math.abs(o.w) < .002) continue; o.x += o.vx * dt; o.z += o.vz * dt; o.yaw += o.w * dt; for (const f of this.perto(o.x, o.z, o.h + .5)) if (this.ativo(f)) this.colidir(o, o.h, o.r, o.m, o.I, f, null);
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
    const pen = R - d; if (d < 1e-4) { const k = (a.x - x2) * Math.cos(a.yaw) - (a.z - z2) * Math.sin(a.yaw) < 0 ? -1 : 1; nx = Math.cos(a.yaw) * k; nz = -Math.sin(a.yaw) * k; d = 1; } // um atravessado no outro: sai para o lado do próprio meio
    nx /= d; nz /= d; const mo = Io ? o.m : Infinity, wa = 1 / ma, wo = 1 / mo, sh = pen / (wa + wo);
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
    if (o.toque) o.toque(nx, nz, J); // barco parado cede um pouco e a corda puxa de volta
    if (a === this.b && vn < -.7) { this.batidas++; this.aoBater(-vn, cx, cz); } else if (vn < -.35) this.aoTocar(-vn, cx, cz);
  }
}
