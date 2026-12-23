// Leito do rio, profundidade e correnteza. Não depende de three.js.
import { Esteira } from './esteira.js';
// Mundo em metros. O rio corre no sentido +z. y = 0 é o nível normal da água.
export const X0 = -170, LX = 340, LZ = 4000, C = 2, VELHO = 1200; // VELHO: até onde vai o primeiro trecho, que não muda
export const NX = LX / C + 1, NZ = LZ / C + 1;
const N = NX * NZ, K1 = 2 * Math.PI / 600, NV = VELHO / C, TRECHOS = Math.ceil((NZ - 1) / 200);

export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
export function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g);
  return (h2(i, j) * (1 - f) + h2(i + 1, j) * f) * (1 - g) + (h2(i, j + 1) * (1 - f) + h2(i + 1, j + 1) * f) * g;
}

const centroV = z => -88 * Math.sin(K1 * (z - 250)) + 10 * Math.sin(z / 47);
const inclinV = z => -88 * K1 * Math.cos(K1 * (z - 250)) + 10 / 47 * Math.cos(z / 47);
const curvaV = z => 88 * K1 * K1 * Math.sin(K1 * (z - 250));
export const bump = (z, c, w) => Math.exp(-(((z - c) / w) ** 2));
const largV = z => 27 + 4 * Math.sin(z / 61) + 25 * bump(z, 700, 75) - 8 * bump(z, 1000, 55);
// daqui para baixo o rio foi desenhado à mão: pontos por onde passa o meio do canal, e a meia largura
const NOS = [[1140, centroV(1140)], [1170, centroV(1170)], [1200, centroV(1200)], [1230, centroV(1230)], [1290, 88], [1390, 78], [1520, 28], [1640, -10], [1760, -28], [1860, -38], [1950, -16], [2080, 14], [2210, 4], [2320, -36], [2420, -82], [2510, -58], [2590, 12], [2680, 66], [2760, 36], [2860, -34], [2960, -76], [3080, -86], [3200, -70], [3300, -32], [3420, 20], [3550, 44], [3680, 10], [3800, -38], [3900, -34], [4060, 0]];
const LARGO = [[1140, largV(1140)], [1170, largV(1170)], [1200, largV(1200)], [1230, largV(1230)], [1320, 30], [1450, 37], [1560, 47], [1680, 37], [1760, 31], [1900, 40], [2000, 57], [2150, 60], [2280, 44], [2380, 29], [2500, 24], [2600, 25], [2700, 27], [2900, 30], [3100, 32], [3250, 36], [3400, 42], [3600, 48], [3800, 40], [4060, 36]];
function curvaSuave(P) { // curva cúbica que passa por todos os pontos; devolve valor, inclinação e curvatura
  const n = P.length, h = [], m = new Float64Array(n), a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < n - 1; i++) h.push(P[i + 1][0] - P[i][0]);
  for (let i = 1; i < n - 1; i++) { const d = 6 * ((P[i + 1][1] - P[i][1]) / h[i] - (P[i][1] - P[i - 1][1]) / h[i - 1]), q = 2 * (h[i - 1] + h[i]) - h[i - 1] * a[i - 1]; a[i] = h[i] / q; b[i] = (d - h[i - 1] * b[i - 1]) / q; } for (let i = n - 2; i > 0; i--) m[i] = b[i] - a[i] * m[i + 1];
  return (z, k) => { let i = 0; while (i < n - 2 && z > P[i + 1][0]) i++; const H = h[i], u = (P[i + 1][0] - z) / H, w = 1 - u, y0 = P[i][1], y1 = P[i + 1][1]; return k === 0 ? u * y0 + w * y1 + ((u ** 3 - u) * m[i] + (w ** 3 - w) * m[i + 1]) * H * H / 6 : k === 1 ? (y1 - y0) / H + ((1 - 3 * u * u) * m[i] + (3 * w * w - 1) * m[i + 1]) * H / 6 : u * m[i] + w * m[i + 1]; };
}
const eixo = curvaSuave(NOS), largo = curvaSuave(LARGO), novo = z => smooth(VELHO - 30, VELHO + 30, z), junta = (z, v, n) => z < VELHO - 30 ? v(z) : z > VELHO + 30 ? n(z) : v(z) + (n(z) - v(z)) * novo(z);
// quem pede várias vezes o mesmo z (as fileiras do leito) recebe a conta pronta
const lembra = f => { let a = NaN, b = 0; return z => z === a ? b : (b = f(a = z)); };
export const centro = lembra(z => junta(z, centroV, q => eixo(q, 0)));
export const inclin = lembra(z => junta(z, inclinV, q => eixo(q, 1)));
const curva = z => junta(z, curvaV, q => -eixo(q, 2));
export const meiaLarg = lembra(z => junta(z, largV, q => largo(q, 0)));
// o canal fundo passa por fora da curva; ao lado das ilhas, passa do lado combinado
const CANAL = [[1565, 95, -.5], [2075, 95, .5], [2215, 45, -.42], [3620, 100, .5]];
const fundoEm = lembra(z => { let t = clamp(-curva(z) * 40, -.42, .42); if (z > VELHO) for (const [c, w, v] of CANAL) t += (v - t) * bump(z, c, w); return t; });

export const FURO = [[-14, 258], [2, 300], [10, 350], [14, 405], [6, 470], [-10, 520], [-18, 552]];
// linha dobrada vira curva: passa pelos mesmos pontos, sem quina
const macia = P => P.flatMap((p, i) => { const a = P[i - 1] || p, b = P[i + 1], c = P[i + 2] || b; return !b ? [p] : [0, .25, .5, .75].map(t => [0, 1].map(k => .5 * (2 * p[k] + (b[k] - a[k]) * t + (2 * a[k] - 5 * p[k] + 4 * b[k] - c[k]) * t * t + (3 * p[k] - a[k] - 3 * b[k] + c[k]) * t ** 3))); });
export const FURO2 = macia([[-14, 2322], [20, 2372], [44, 2440], [60, 2520], [62, 2590], [60, 2640]]);
export const IGARAPE2 = [[6, 574], [-30, 580], [-62, 600], [-95, 606], [-124, 632], [-122, 672], [-104, 700]], LAGO = { x: -100, z: 716, r: 24 };
export const IGARAPE = [[-20, 878], [22, 884], [54, 902], [78, 938], [74, 984], [102, 1020], [118, 1062]];
// o Rio das Garças: água escura, desce da corredeira e entra no rio grande em Barra Grande
export const AFLUENTE = macia([[-56, 3266], [-14, 3240], [34, 3198], [60, 3132], [60, 3062], [86, 2994], [110, 2934], [106, 2862], [90, 2802], [116, 2752]]);
export const CABECEIRA = { x: 116, z: 2752 };
const LEQUE = .2; // quanta água o afluente traz, comparada à do rio grande
const ILHA = { x: 86, z: 705, a: 62, b: 15 };
// passagem dos barcos grandes ao lado da Ilha: cavada só onde já era água
const PASSO = [[60, 628], [57, 660], [58, 700], [59, 735], [51, 765], [35, 795], [12, 822]];
const ILHAS = [ // meio, lado, meio comprimento, meia largura, altura, mata
  [1565, 11, 74, 13, 1.05], [2075, -10, 104, 21, 2.7], [2215, 17, 46, 12, 2.3], [3620, -12, 78, 15, 2.5]];
const BANCOS = [ // x, z, comprimento, largura, topo
  [centro(165) + 7, 165, 24, 7, -.15], [centro(212) - 9, 212, 18, 6, .35], [centro(455) - 1, 455, 22, 6, -.45],
  [centro(590) + 8, 590, 26, 7, .1], [centro(640) - 6, 640, 14, 5, -.4], [centro(840) - 8, 840, 22, 7, -.1], [centro(1090) + 6, 1090, 24, 7, .15],
  ...[[1330, 10, 24, 7, 0], [1450, -14, 26, 8, .3], [1690, 11, 24, 7, -.2], [1885, -12, 20, 6, .1], [2335, 9, 22, 6, -.3], [2800, -10, 22, 7, .1], [3050, 11, 26, 8, .25], [3390, -15, 28, 9, .3], [3480, 13, 24, 7, -.1], [3765, 11, 26, 8, .1], [3890, -10, 20, 6, -.3]].map(([z, l, ...q]) => [centro(z) + l, z, ...q])];
export const REBOJOS = [[centro(425) - 9, 425, 7, 1.7], [centro(795) + 3, 795, 8, -1.9], [centro(1034) - 2, 1034, 6.5, 2.1], [centro(2452) - 6, 2452, 7, 1.9], [centro(2560) + 2, 2560, 8, -2], [centro(3282) + 9, 3282, 8, -1.8], [centro(3740) - 4, 3740, 7, 1.7]];
export const LUGARES = [
  { n: 'Partida', z: 72 }, { n: 'Bancos de areia', z: 135 }, { n: 'Entrada do furo', x: -16, z: 246 },
  { n: 'Troncos presos', z: 352 }, { n: 'Rebojo', z: 398 }, { n: 'Ilha', z: 612 },
  { n: 'Igarapé do lago', x: -2, z: 575, yaw: -1.4 }, { n: 'Igarapé preto', x: 8, z: 882, yaw: 1.4 }, { n: 'Pedral', z: 962 },
  { n: 'Praia comprida', z: 1490, d: 'na seca, a areia toma conta' }, { n: 'Ilhas do meio', z: 1960, d: 'dois caminhos, um deles raso' }, { n: 'Volta da Cobra', z: 2360, d: 'na cheia, tem um furo que corta a curva' }, { n: 'Encontro das águas', z: 3225, d: 'a barrenta e a escura descem lado a lado' }, { n: 'Rio das Garças', x: 61, z: 3090, yaw: Math.PI, d: 'água escura e mansa, caminho da Roça Velha' }, { n: 'Fim do trecho', z: 3560, d: 'o rio segue, mas esse é outro dia' }];

// o rio é enfeitado por pedaços: o primeiro é o de sempre, os outros têm 400 m
export const PEDACOS = [[0, VELHO]]; for (let z = VELHO; z < LZ; z += 400) PEDACOS.push([z, z + 400]);
const JN = Math.round(CABECEIRA.z / C) - 1, NASCE = new Set(); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) NASCE.add((JN + 1 + a) * NX + Math.round((CABECEIRA.x - X0) / C) + b);
function dSeg(px, pz, pts) {
  if (!pts.lim) pts.lim = [Math.min(...pts.map(p => p[1])) - 60, Math.max(...pts.map(p => p[1])) + 60]; if (pz < pts.lim[0] || pz > pts.lim[1]) return 1e3;
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
    const t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz), 0, 1);
    m = Math.min(m, Math.hypot(px - ax - dx * t, pz - az - dz * t));
  }
  return m;
}
export const distFuro = (x, z) => dSeg(x, z, z < 2000 ? FURO : FURO2);
export const distAfluente = (x, z) => z < 2600 ? 1e3 : dSeg(x, z, AFLUENTE);
const dIg2 = (x, z) => Math.min(dSeg(x, z, IGARAPE2), Math.max(0, Math.hypot(x - LAGO.x, z - LAGO.z) - LAGO.r + 6.5));
export const distIgarape = (x, z) => z > 1300 ? Math.max(0, distAfluente(x, z) - 11) : Math.min(dSeg(x, z, IGARAPE), dIg2(x, z));

const POCOS = [[1748, 31.5], [3128, 33]]; // poço na frente dos flutuantes de Sumaúma e da Barra Grande: barco grande encosta também na seca
function alturaLeito(x, z) {
  const hw = meiaLarg(z), d = (x - centro(z)) / Math.sqrt(1 + inclin(z) ** 2), t = d / hw;
  const nn = noise(x / 14, z / 14) - .5, nf = noise(x / 5 + 40, z / 5) - .5;
  let y;
  if (Math.abs(t) < 1) { // canal mais fundo do lado de fora da curva
    const t0 = fundoEm(z), s = (t - t0) / (t > t0 ? 1 - t0 : 1 + t0);
    y = -4.7 * (1 - Math.abs(s) ** 1.7) + nn * .9 * (1 - Math.abs(t));
  } else {
    const e = (Math.abs(t) - 1) * hw;
    y = 1.95 * (1 - Math.exp(-e / 3)) + e * .008 + (nn * 1.1 + nf * .3) * smooth(0, 8, e);
  }
  const vale = (dist, larg, fundo) => { const r = Math.max(0, dist) / larg; if (r < 2.2) y = Math.min(y, fundo + r ** 2.4 * 1.1); };
  vale(distFuro(x, z) + nf, 6.5, .35);
  if (z < 1300) vale(distIgarape(x, z) + nf, 6.5, -1.9);
  else { const da = distAfluente(x, z), raso = -3.1 + 1.5 * bump(z, 3095, 22) + 1.1 * bump(z, 2968, 18); vale(da + nf * 1.5 - 3 * Math.sin(z / 37) * smooth(3230, 3180, z), 11, raso); }
  let c = Math.cos(.12), q = Math.sin(.12), a = ((z - ILHA.z) * c + (x - ILHA.x) * q) / ILHA.a, b = ((x - ILHA.x) * c - (z - ILHA.z) * q) / ILHA.b;
  if (z < 1000) y = Math.max(y, 2.3 * (1 - (a * a + b * b)) + nn * .6);
  if (z > VELHO) for (const [iz, l, A, B, topo] of ILHAS) if (Math.abs(z - iz) < A + 12) { const e = (d - l) / B, f = (z - iz) / A, r2 = e * e + f * f; if (r2 < 1.7) y = Math.max(y, topo * (1 - r2 ** 1.6) + nn * .6 - (r2 > 1 ? (r2 - 1) * 4 : 0)); }
  if (z > VELHO) for (const [pz, l] of POCOS) if (Math.abs(z - pz) < 40) { const q = d - l; y = Math.min(y, -2.75 + (Math.max(0, q + 2.8) / 3) ** 2 * 1.1 + (Math.max(0, -13 - q) / 6) ** 2 + (Math.max(0, Math.abs(z - pz) - 15) / 7) ** 2 + nn * .2); }
  for (const [bx, bz, L, W, topo] of BANCOS) {
    if (Math.abs(z - bz) > 90) continue;
    const m = inclin(bz), n = Math.sqrt(1 + m * m), dx = x - bx, dz = z - bz;
    const al = (dz + dx * m) / n / L, la = (dx - dz * m) / n / W;
    y = Math.max(y, topo - 1.7 * (al * al + la * la) + nf * .25);
  }
  const tc = Math.abs(t - fundoEm(z)) * hw; // canal que não seca
  const pc = z > VELHO ? bump(z, 1550, 100) : 0; // ao lado da Praia comprida o canal é mais largo e fundo, para o recreio carregado
  if (tc < 12 + 8 * pc) y = Math.min(y, -2.9 - .5 * pc + (tc / (4.5 + 3.2 * pc)) ** 2.4 * 1.1);
  const pa = dSeg(x, z, PASSO); if (pa < 16 && y < -.1) { const f = -2.7 + (Math.max(0, pa - 10) / 6) ** 2 * 2.6; if (f < y) y += (f - y) * smooth(-.1, -.7, y); }
  return y;
}

// a água escura do afluente desce encostada na margem direita e só se mistura bem mais abaixo
function encontro(x, z, n) { if (z < 2600) return 0; const a = smooth(26, 14, distAfluente(x, z)), t = (x - centro(z)) / meiaLarg(z), lim = -.25 + .95 * smooth(3240, 3480, z); return Math.max(a * smooth(centro(z) + 4, centro(z) + 26, x + n * .5), z > 3215 ? smooth(lim - .12, lim + .16, t + n * .012) * smooth(3560, 3330, z + n) * smooth(3215, 3262, z + n * .6) : 0); }

export class Rio {
  constructor() {
    this.leito = new Float32Array(N); this.u = new Float32Array(N); this.v = new Float32Array(N);
    this.escura = new Float32Array(N); this.phi = new Float32Array(N); this.k = new Float32Array(N);
    this.solidos = new Float32Array(N).fill(1);
    this.S = new Float64Array(NZ); this.F = new Float64Array(NZ); this.Q = 0; this.faixas = []; this.foco = 100; this.vez = 0; this.resto = 0;
    this.esteira = new Esteira(); this.esteira.prof = (x, z) => this.prof(x, z); this.nivel = 0; this.alvo = 0; this.forca = 1; this.versao = 0; this.q = 0;
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x = X0 + i * C, z = j * C, n = j * NX + i;
      this.leito[n] = alturaLeito(x, z);
      const nz = noise(x / 9, z / 9) * 16, foz = z > 800 ? smooth(-14, 30, x + nz) : smooth(-8, -44, x - nz);
      this.escura[n] = z > 1300 ? encontro(x, z, nz) : smooth(24, 9, distIgarape(x, z)) * foz;
    }
  }
  obstruir(x, z, f) { const i = Math.round((x - X0) / C), j = Math.round(z / C); if (i > 0 && i < NX && j > 0 && j < NZ) this.solidos[j * NX + i] = Math.min(this.solidos[j * NX + i], f); }

  // Resolve div(k grad phi) = 0 com k = profundidade^(5/3): a água procura os
  // caminhos fundos, contorna ilhas e acelera onde o rio aperta.
  condut(ja = 0, jb = NZ) {
    const { k, leito, nivel, solidos } = this; this.ativos = [];
    for (let n = ja * NX; n < jb * NX; n++) {
      const d = nivel - leito[n];
      k[n] = d > .05 ? d ** 1.667 * solidos[n] * (leito[n] > 1.3 ? .3 : 1) : 0;
      if (k[n] && n >= NX && n < N - NX && n % NX && n % NX < NX - 1) this.ativos.push(n);
    }
  }
  chute() { // a queda de 1 vale para o primeiro trecho; daí para baixo o rio segue com a mesma água
    let tot = 0; const soma = new Float32Array(NZ); for (let j = 0; j < NZ; j++) { let s = 0; for (let i = 0; i < NX; i++) s += this.k[j * NX + i]; soma[j] = 1 / s; if (j <= NV) tot += 1 / s; }
    let p = 1; for (let j = 0; j < NZ; j++) { for (let i = 0; i < NX; i++) this.phi[j * NX + i] = p; p -= soma[j] / tot; }
  }
  iterar(vezes, ja = 0, jb = NZ, w = 1.93) {
    const { k, phi, ativos } = this, m = ativos.length, h = (a, b) => b ? 2 * a * b / (a + b) : 0;
    const e = new Float32Array(m), d = new Float32Array(m), s = new Float32Array(m), o = new Float32Array(m), inv = new Float32Array(m), f = new Float32Array(m), foz = (this.Q || 0) * LEQUE / 9;
    for (let q = 0; q < m; q++) { const n = ativos[q], a = k[n]; e[q] = h(a, k[n + 1]); d[q] = h(a, k[n - 1]); s[q] = h(a, k[n + NX]); o[q] = h(a, k[n - NX]); const t = e[q] + d[q] + s[q] + o[q]; inv[q] = t > 1e-9 ? 1 / t : 0; if (NASCE.has(n)) f[q] = foz; }
    while (vezes--) {
      for (let q = 0; q < m; q++) if (inv[q]) {
        const n = ativos[q]; phi[n] += w * ((e[q] * phi[n + 1] + d[q] * phi[n - 1] + s[q] * phi[n + NX] + o[q] * phi[n - NX] + f[q]) * inv[q] - phi[n]);
      }
      if (vezes % 20 === 10) this.igualar(h, ja, jb);
    }
  }
  igualar(h, ja, jb) { // a mesma vazão tem de passar por todas as seções do rio, e o afluente soma a dele
    const { k, phi, S, F } = this; ja = Math.max(0, ja - 1); jb = Math.min(NZ - 1, jb);
    for (let j = ja; j < jb; j++) { S[j] = F[j] = 0; for (let i = 1; i < NX - 1; i++) { const n = j * NX + i, c = k[n] && h(k[n], k[n + NX]); S[j] += c; F[j] += c * (phi[n] - phi[n + NX]); } }
    const alt = j => { let a = 0, b = 0; for (let i = 0, n = j * NX; i < NX; i++, n++) { a += k[n] * phi[n]; b += k[n]; } return a / b; };
    let a = 1 - alt(0) + alt(NV - 1), b = 0; for (let j = 0; j < NV - 1; j++) { a += F[j] / S[j]; b += 1 / S[j]; } const Q = this.Q = a / b; let ac = 0;
    for (let j = ja; j < NZ; j++) { if (ac) for (let i = 0, n = j * NX; i < NX; i++, n++) phi[n] += ac; if (j < jb) ac -= (Q * (j >= JN ? 1 + LEQUE : 1) - F[j]) / S[j]; }
  }
  velocidades(ja = 0, jb = NZ) {
    const { k, phi, u, v, leito, nivel } = this;
    for (let j = ja; j < jb; j++) for (let i = 0; i < NX; i++) {
      const n = j * NX + i; if (!k[n]) { u[n] = v[n] = 0; continue; }
      const g = (a, b, st) => { const A = k[a] > 0, B = k[b] > 0; return A && B ? (phi[b] - phi[a]) / (2 * st) : B ? (phi[b] - phi[n]) / st : A ? (phi[n] - phi[a]) / st : 0; };
      const gx = i && i < NX - 1 ? g(n - 1, n + 1, C) : 0, gz = j && j < NZ - 1 ? g(n - NX, n + NX, C) : -1 / VELHO;
      const f = 620 * Math.max(0, nivel - leito[n]) ** .667;
      let a = -gx * f, b = -gz * f; const s = Math.hypot(a, b), lim = s > 2.6 ? (2.6 + (s - 2.6) * .15) / s : 1; u[n] = a * lim; v[n] = b * lim;
    }
    for (const [x, z, R, G] of REBOJOS) {
      const i0 = Math.round((x - X0) / C), j0 = Math.round(z / C), r = Math.ceil(R * 2.4 / C);
      for (let j = Math.max(ja, j0 - r); j <= Math.min(jb - 1, j0 + r); j++) for (let i = i0 - r; i <= i0 + r; i++) {
        const n = j * NX + i, dx = X0 + i * C - x, dz = j * C - z, q = Math.hypot(dx, dz) / R, d = nivel - leito[n];
        if (d <= .3) continue; const g = G * Math.exp(.5 - q * q * .5) * smooth(.3, 1.6, d) / R;
        u[n] += dz * g - dx * Math.abs(g) * .22; v[n] += -dx * g - dz * Math.abs(g) * .22;
      }
    }
    this.versao++; this.faixas.push([ja, jb]); if (this.faixas.length > 40) this.faixas = [[0, NZ]];
  }
  resolver() { this.condut(); this.chute(); this.iterar(150); for (let a = 0; a < NZ; a += 300) { this.condut(a, Math.min(NZ, a + 340)); this.iterar(a < NV ? 1100 : 300, a, Math.min(NZ, a + 340)); } this.condut(); this.iterar(180); this.velocidades(); }
  trecho(ja, jb, vezes) { ja = Math.max(0, ja); jb = Math.min(NZ, jb); this.condut(ja, jb); this.iterar(vezes, ja, jb); this.velocidades(ja, jb); }
  // cheia e seca graduais. Perto do jogador a correnteza se rearranja na hora; o resto do rio vai aos poucos
  atualizar(dt) {
    const dif = this.alvo - this.nivel;
    if (dif) { const g = Math.abs(dif) > .15, v = dt * (g ? .5 : .04); this.nivel += clamp(dif, -v, v); if (Math.abs(this.alvo - this.nivel) < 1e-6) this.nivel = this.alvo; this.mexeu = Math.max(this.mexeu || 0, g ? 120 : 30); this.resto = TRECHOS * 8; }
    if (++this.q % 4) return; const c = Math.round(this.foco / C);
    if (this.mexeu > 0) { this.mexeu--; this.trecho(c - 120, c + 120, 12); } else if (this.resto > 0) { this.resto--; const a = this.vez = (this.vez + 1) % TRECHOS; this.trecho(a * 200 - 12, a * 200 + 212, 14); }
    if (this.mexeu > 0 && this.resto > 0 && this.q % 16 === 0) { this.resto--; const a = this.vez = (this.vez + 1) % TRECHOS; this.trecho(a * 200 - 12, a * 200 + 212, 12); }
  }
  _b(x, z) {
    const a = clamp((x - X0) / C, 0, NX - 1.001), b = clamp(z / C, 0, NZ - 1.001), i = a | 0, j = b | 0, f = a - i, g = b - j;
    return [j * NX + i, (1 - f) * (1 - g), f * (1 - g), (1 - f) * g, f * g];
  }
  _s(m, b) { const n = b[0]; return m[n] * b[1] + m[n + 1] * b[2] + m[n + NX] * b[3] + m[n + NX + 1] * b[4]; }
  chao(x, z) { return this._s(this.leito, this._b(x, z)); }
  prof(x, z) { return this.nivel - this.chao(x, z); }
  corrente(x, z) { const b = this._b(x, z); return [this._s(this.u, b) * this.forca, this._s(this.v, b) * this.forca]; }
  rampa(x, z) { return [(this.chao(x + 1, z) - this.chao(x - 1, z)) / 2, (this.chao(x, z + 1) - this.chao(x, z - 1)) / 2]; }
}
