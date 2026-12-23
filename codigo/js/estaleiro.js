// Estaleiro: o desenho de cada barco. Feito para ser visto de cima e de longe: cor, silhueta e volume antes de miudeza.
import * as T from 'three';
import { pintar, juntar, mat, canoa } from './mata.js';
import { Barqueiro } from './barqueiro.js';
import { meiaBoca } from './frota.js';

const PELE = ['#8a5a3a', '#6f4529', '#a06b45']; export const PANO = ['#d8342b', '#f0c23b', '#1c8a7a', '#e8743b', '#3f6fb0', '#8d4a8f', '#5fa04a'];

export class Obra { // junta as peças paradas em uma malha só
  constructor() { this.l = []; this.g = new T.Group(); }
  geo(g, cor, x = 0, y = 0, z = 0, v = .03) { g.translate(x, y, z); this.l.push(pintar(g, cor, v)); return this; }
  caixa(w, h, d, cor, x, y, z) { return this.geo(new T.BoxGeometry(w, h, d), cor, x, y, z); }
  poste(r, h, cor, x, y, z) { return this.geo(new T.CylinderGeometry(r, r, h, 5), cor, x, y + h / 2, z); }
  barra(a, b, r, cor) { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(), q = new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return this.geo(new T.CylinderGeometry(r, r, L, 5).translate(0, L / 2, 0).applyQuaternion(q), cor, ...a); }
  pneu(x, y, z, r = .3) { return this.geo(new T.TorusGeometry(r, r * .36, 5, 9).rotateY(Math.PI / 2), '#23211f', x, y, z); }
  saco(x, y, z, cor = '#e9dcc0') { return this.geo(new T.IcosahedronGeometry(.3, 1).scale(1.1, .62, .8), cor, x, y, z, .06); }
  banana(x, y, z) { for (let i = 0; i < 5; i++) this.geo(new T.IcosahedronGeometry(.17, 0).scale(1, .8, 1.5), i % 2 ? '#9dbb3a' : '#d9c23a', x + Math.sin(i * 2.4) * .2, y + i * .05, z + Math.cos(i * 2.4) * .24, .08); return this; }
  // cada um tem calça ou saia, cabelo, chapéu ou boné e um jeito de pôr os braços, sempre pelo número i
  gente(X, Y, Z, i, senta = true, giro = 0) {
    const x = 0, y = 0, z = 0, n0 = this.l.length, h = senta ? .3 : .78, pele = PELE[i % 3], pano = PANO[i % 7], baixo = ['#33506b', '#5a4a3a', '#33506b', '#7a3b4a', '#3f5a48'][i % 5], saia = i % 4 === 3, ay = y + h, jeito = i % 3;
    if (senta) { this.caixa(.34, .2, .3, baixo, x, y + .1, z + .02); for (const l of [-1, 1]) this.caixa(.14, .15, .34, baixo, x + l * .09, y + .12, z + .26); }
    else if (saia) this.geo(new T.CylinderGeometry(.17, .27, .5, 7), baixo, x, y + .53, z).caixa(.1, .3, .1, pele, x - .08, y + .15, z).caixa(.1, .3, .1, pele, x + .08, y + .15, z);
    else for (const l of [-1, 1]) this.caixa(.14, .78, .2, baixo, x + l * .085, y + .39, z).caixa(.13, .06, .26, pele, x + l * .085, y + .03, z + .04);
    this.caixa(.38, .5, .24, pano, x, ay + .22, z);
    for (const l of [-1, 1]) { const O = [x + l * .22, ay + .42, z], C = jeito === 1 && l > 0 ? [x + l * .36, ay + .24, z + .06] : [x + l * .27, ay + .18, z + .03], M = senta ? [x + l * .13, ay + .02, z + .26] : jeito === 1 && l > 0 ? [x + l * .2, ay + .06, z + .12] : jeito === 2 ? [x - l * .02, ay + .16, z + .22] : [x + l * .27, ay - .06, z + .1]; this.barra(O, C, .062, pano).barra(C, M, .048, pele); }
    this.geo(new T.IcosahedronGeometry(.15, 1), pele, x, ay + .62, z);
    this.geo(new T.IcosahedronGeometry(.155, 0), '#1f1712', x, ay + .69, z - .03); if (saia) this.geo(new T.IcosahedronGeometry(.13, 0).scale(1, 1.6, .7), '#1f1712', x, ay + .52, z - .11);
    if (i % 5 === 2) this.geo(new T.CylinderGeometry(.3, .32, .035, 9), '#e3c57e', x, ay + .74, z).geo(new T.CylinderGeometry(.12, .16, .13, 8), '#e3c57e', x, ay + .81, z); // chapéu de palha
    else if (i % 5 === 0) this.geo(new T.CylinderGeometry(.13, .165, .11, 8), PANO[(i + 3) % 7], x, ay + .76, z).caixa(.2, .03, .16, PANO[(i + 3) % 7], x, ay + .72, z + .2); // boné
    for (let k = n0; k < this.l.length; k++) this.l[k].rotateY(giro).translate(X, Y, Z); return this;
  }
  rede(x0, x1, y, z, i) { // rede atravessada no convés
    const v = [], N = 5; for (let k = 0; k < N; k++) { const p = t => [x0 + (x1 - x0) * t, y - Math.sin(Math.PI * t) * .55], a = p(k / N), b = p((k + 1) / N), w = t => .05 + .24 * Math.sin(Math.PI * t), wa = w(k / N), wb = w((k + 1) / N); v.push(a[0], a[1], z - wa, a[0], a[1], z + wa, b[0], b[1], z + wb, a[0], a[1], z - wa, b[0], b[1], z + wb, b[0], b[1], z - wb); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(N * 12), 2)); return this.geo(g, PANO[i % 7], 0, 0, 0, .12);
  }
  // casco lofado pela mesma curva que a água usa para não entrar no barco
  casco(K, { topo, fundo, piso, faixa = .15, cores, borda = .1, quilha = .55, S = 20 }) {
    const P = [], v = [], c = [], co = new T.Color(), [cFaixa, cLado, cFundo, cBorda, cDentro, cPiso] = cores;
    for (let i = 0; i <= S; i++) { const s = -1 + 2 * i / S, a = meiaBoca(K, s), t = topo(s), f = fundo(s), z = s * K.L, d = Math.max(a - borda, a * .5), p = Math.max(piso(s), f + .04); P.push([[-a, t, z], [-a * .96, t - faixa, z], [-a * quilha, f, z], [a * quilha, f, z], [a * .96, t - faixa, z], [a, t, z], [d, t, z], [d * .94, p, z], [-d * .94, p, z], [-d, t, z]]); }
    const tri = (a, b, d, k) => { v.push(...a, ...b, ...d); co.set(k); for (let i = 0; i < 3; i++) c.push(co.r, co.g, co.b); }, C = [cFaixa, cLado, cFundo, cLado, cFaixa, cBorda, cDentro, cPiso, cDentro, cBorda];
    for (let i = 0; i < S; i++) for (let k = 0; k < 10; k++) { const n = (k + 1) % 10, a = P[i][k], b = P[i][n], d = P[i + 1][k], e = P[i + 1][n]; tri(a, b, d, C[k]); tri(b, e, d, C[k]); }
    for (const [q, sentido] of [[P[0], 1], [P[S], -1]]) { const face = [0, 1, 2, 3, 4, 5]; for (let k = 1; k < 5; k++) { const a = q[face[0]], b = q[face[k]], d = q[face[k + 1]]; sentido > 0 ? tri(a, d, b, cLado) : tri(a, b, d, cLado); } }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); b.setAttribute('color', new T.Float32BufferAttribute(c, 3)); b.computeVertexNormals(); this.l.push(b); return this;
  }
  // guarda-corpo que acompanha a curva do casco entre dois pontos do comprimento
  grade(K, z0, z1, y, h, cor, recuo = .12, passo = 1.3, barras = 2, topo = () => 0) {
    const n = Math.max(1, Math.round((z1 - z0) / passo)), p = (i, l) => { const z = z0 + (z1 - z0) * i / n; return [l * (meiaBoca(K, z / K.L) - recuo), y + topo(z / K.L), z]; };
    for (const l of [-1, 1]) for (let i = 0; i <= n; i++) { const a = p(i, l); this.poste(.035, h, cor, ...a); if (i < n) { const b = p(i + 1, l); for (let k = 1; k <= barras; k++) this.barra([a[0], a[1] + h * k / barras, a[2]], [b[0], b[1] + h * k / barras, b[2]], .03, cor); } } return this;
  }
  // convés ou teto com a forma do casco e barra colorida em volta
  laje(K, z0, z1, y, esp, corTopo, corBorda, sobra = 0, curva = 0) {
    const n = 10, v = [], c = [], co = new T.Color(), tri = (k, ...p) => { for (const q of p) v.push(...q); co.set(k); for (let i = 0; i < 3; i++) c.push(co.r, co.g, co.b); };
    const P = i => { const z = z0 + (z1 - z0) * i / n, a = Math.max(.3, meiaBoca(K, Math.max(-1, Math.min(.97, z / K.L))) + sobra); return { z, a }; };
    for (let i = 0; i < n; i++) { const A = P(i), B = P(i + 1), q = (o, f, dy = 0) => [f * o.a, y + dy + curva * (1 - f * f), o.z]; for (const [f, g] of [[-1, 0], [0, 1]]) { tri(corTopo, q(A, f), q(B, f), q(A, g)); tri(corTopo, q(B, f), q(B, g), q(A, g)); } for (const f of [-1, 1]) { tri(corBorda, q(A, f), q(A, f, -esp), q(B, f)); tri(corBorda, q(B, f), q(A, f, -esp), q(B, f, -esp)); } }
    for (const o of [P(0), P(n)]) { const e = [-o.a, y, o.z], d = [o.a, y, o.z], m = [0, y + curva, o.z], b = q => [q[0], y - esp, q[2]]; tri(corBorda, e, b(e), d); tri(corBorda, d, b(e), b(d)); tri(corBorda, e, d, m); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); this.l.push(g); return this;
  }
  cabine(w, h, d, y, z, cor, vidro = '#29414f', x = 0) { // caixa com janelas escuras nos quatro lados
    this.caixa(w, h, d, cor, x, y + h / 2, z); const jy = y + h * .62, jh = h * .36; for (let i = 0, n = Math.max(1, Math.round(w / .75)); i < n; i++) for (const s of [-1, 1]) this.caixa(w / n * .72, jh, .04, vidro, x + (-w / 2 + w / n * (i + .5)), jy, z + s * d / 2);
    for (let i = 0, n = Math.max(1, Math.round(d / .9)); i < n; i++) for (const s of [-1, 1]) this.caixa(.04, jh, d / n * .66, vidro, x + s * w / 2, jy, z - d / 2 + d / n * (i + .5)); return this;
  }
  mastro(x, y, z, h, cor) { this.poste(.06, h, cor, x, y, z).caixa(h * .42, .07, .07, cor, x, y + h * .72, z); return this.geo(new T.IcosahedronGeometry(.1, 0), '#fff3b0', x, y + h + .06, z); }
  add = (geo, cr, x, y, z, pai = this.g) => { const m = new T.Mesh(pintar(geo, cr, .03), mat()); m.position.set(x, y, z); m.castShadow = true; pai.add(m); return m; };
  fim() { const m = new T.Mesh(juntar(this.l), mat({ side: T.DoubleSide })); m.castShadow = m.receiveShadow = true; this.g.add(m); return this.g; }
}

const FEITIO = {
  rabeta: () => canoa(),

  montaria(K) { // tábua escura por fora, vermelha por dentro, como as canoas de remo do dia a dia
    const o = new Obra(), t = s => .28 + (s > 0 ? .3 * s ** 3 : .16 * s * s);
    o.casco(K, { topo: t, fundo: s => -.18 + (s > 0 ? .4 * s ** 4 : .2 * s ** 4), piso: () => .06, faixa: .07, borda: .06, cores: ['#5a3d28', '#4a3222', '#3a281c', '#e4d3b0', '#a8382a', '#8c3024'] });
    for (const z of [-1.05, .1, 1.1]) o.caixa(.86 * meiaBoca(K, z / K.L) * 2, .045, .2, '#c98f52', 0, .22, z);
    o.geo(new T.CylinderGeometry(.2, .15, .26, 8, 1, true), '#c7a35c', .05, .2, .6).geo(new T.IcosahedronGeometry(.15, 0).scale(1, .4, 1), '#8fa3a8', .05, .26, .6); // paneiro com peixe
    o.geo(new T.IcosahedronGeometry(.24, 1).scale(1, .35, 1.2), '#3f7f74', -.02, .12, 1.5, .1); // malhadeira
    o.g.userData.homem = new Barqueiro(o.g, o.add, { o: [-.06, K.homemZ], W: K.W, joelho: true, vara: [-.16, .82] }); return o.fim();
  },

  voadeira(K) { // alumínio, toldo de lona, corrimão que dá a volta no motor
    const o = new Obra(), t = s => .46 + (s > 0 ? .34 * s ** 2.4 : 0), A = '#c3cdd0';
    o.casco(K, { topo: t, fundo: s => -.24 + (s > 0 ? .6 * s ** 3 : 0), piso: () => .08, faixa: .2, borda: .08, quilha: .7, cores: ['#2468b4', A, '#97a3a7', '#e2e8e9', '#a4afb2', '#8b9699'] });
    const n = 6; for (let i = 0; i < n; i++) { const z = 1.7 + i * .3, a = meiaBoca(K, z / K.L) - .1; if (a > .06) o.caixa(a * 2, .04, .29, i % 2 ? '#b3bdc0' : '#a9b4b7', 0, t(z / K.L) - .08, z); } // convés da proa
    for (const z of [-1.05, -.15, .75]) o.caixa(1.3, .06, .34, '#e6ecec', 0, .34, z).caixa(1.2, .26, .05, '#d9e0e0', 0, .5, z - .17);
    o.gente(-.32, .37, -.15, 1).gente(.34, .37, .75, 3).caixa(.4, .3, .5, '#e8743b', .3, .27, 1.35);
    const y = 1.72, L = '#1fb8a6'; for (const x of [-.72, .72]) for (const z of [-1.35, 1.25]) o.barra([x, .46, z], [x * .94, y - .06, z * .94], .025, '#dfe6e7');
    for (const [x0, x1, y0, y1, c] of [[-.86, -.34, y - .13, y, '#18a493'], [-.34, .34, y, y, L], [.34, .86, y, y - .13, '#2cc9b6']]) { const g = new T.BoxGeometry(Math.hypot(x1 - x0, y1 - y0) + .02, .03, 2.9).rotateZ(Math.atan2(y1 - y0, x1 - x0)); o.geo(g, c, (x0 + x1) / 2, (y0 + y1) / 2, -.05); }
    o.grade(K, 1.6, 3.4, .02, .26, '#e8eeee', .05, .6, 1, t); const aro = []; for (let i = 0; i <= 8; i++) { const a = Math.PI * i / 8; aro.push([Math.cos(a) * .72, .62, -3.6 - Math.sin(a) * .78]); } for (let i = 0; i < 8; i++) o.barra(aro[i], aro[i + 1], .03, '#e8eeee');
    const m = new T.Group(); m.rotation.order = 'YXZ'; m.position.set(0, .55, -3.78); o.g.add(m); o.add(new T.BoxGeometry(.36, .42, .5), '#22272b', 0, .28, -.12, m); o.add(new T.BoxGeometry(.38, .07, .52), '#e9edf0', 0, .22, -.12, m); o.add(new T.BoxGeometry(.12, .9, .2), '#3a4146', 0, -.3, -.12, m); o.add(new T.CylinderGeometry(.03, .03, .85, 5).rotateX(Math.PI / 2), '#2b2b2b', 0, .16, .5, m);
    o.g.userData.motor = m; o.g.userData.homem = new Barqueiro(o.g, o.add, { o: [.02, K.homemZ], W: K.W, vara: [-.4, 2.3] }); return o.fim();
  },

  batelao(K) { // vermelho e azul com toldo de palha em arco, como o batelão do Guaporé
    const o = new Obra(), t = s => .72 + (s > 0 ? .55 * s ** 2.6 : .22 * s * s);
    o.casco(K, { topo: t, fundo: s => -.5 + (s > 0 ? .8 * s ** 4 : .35 * s ** 4), piso: () => .22, faixa: .22, cores: ['#d8342b', '#2450b0', '#a3271f', '#f1e6cf', '#2f62c4', '#8a6238'] });
    for (let i = 0; i < 5; i++) { const z = 3.1 + i * .32, a = meiaBoca(K, z / K.L) - .08; o.caixa(a * 2, .05, .31, i % 2 ? '#e0453a' : '#cf3228', 0, t(z / K.L) - .1, z); }
    for (const z of [2.3, .4]) o.caixa(1.95, .07, .34, '#d8342b', 0, .56, z);
    const Z0 = -4.35, Z1 = -.9, N = 9, R = 1.14; for (let f = 0; f < 6; f++) for (let i = 0; i < N; i++) { const a = Math.PI * (i + .5) / N, d = (Z1 - Z0) / 6, g = new T.BoxGeometry(R * Math.PI / N * 1.12, .07, d * 1.12).rotateZ(a + Math.PI / 2); o.geo(g, ['#cfa85f', '#bf954c', '#dbb871'][(i + f) % 3], Math.cos(a) * R, .72 + Math.sin(a) * R * .98, Z0 + d * (f + .5), .09); }
    for (const z of [Z0, (Z0 + Z1) / 2, Z1]) for (let i = 0; i < N; i++) { const a = Math.PI * i / N, b = Math.PI * (i + 1) / N, p = q => [Math.cos(q) * (R + .06), .72 + Math.sin(q) * (R + .04), z]; o.barra(p(a), p(b), .035, '#6d4a28'); }
    for (let i = 0; i < 6; i++) o.saco(-.5 + (i % 2) * .62, .42 + (i > 3 ? .32 : 0), -.35 + (i % 4 >> 1) * .62 - (i > 3 ? .3 : 0)); o.banana(.55, .4, 1.15).banana(-.5, .4, 1.25).geo(new T.CylinderGeometry(.27, .2, .4, 8), '#c7a35c', .55, .44, 2.75).geo(new T.IcosahedronGeometry(.24, 0).scale(1, .5, 1), '#7b2d5b', .55, .66, 2.75);
    o.gente(0, .62, -4.72, 5).barra([0, 1, -4.95], [.35, 1.05, -4.5], .035, '#6d4a28').pneu(1.12, .3, 1.4, .24).pneu(-1.12, .3, 1.4, .24);
    o.g.userData.homem = new Barqueiro(o.g, o.add, { o: [.14, K.homemZ], W: K.W, remo: false, joelho: true, vara: [-.62, .1] }); return o.fim();
  },

  linha(K) { // barco regional de um convés: branco com vermelho, casario, redes e caixa d'água
    const o = new Obra(), t = s => 1.02 + (s > 0 ? .75 * s ** 2.4 : .12 * s * s), V = '#d23a32', B = '#f6f2e7';
    o.casco(K, { topo: t, fundo: s => -.8 + (s > 0 ? 1.1 * s ** 4 : .5 * s ** 4), piso: s => t(s) - .16, faixa: .26, cores: [V, B, '#8f2a24', B, B, '#a9743f'] });
    const teto = 2.95; for (const l of [-1, 1]) for (let i = 0; i <= 7; i++) { const z = -6.2 + i * 1.2; o.poste(.05, teto - .95, B, l * (meiaBoca(K, z / K.L) - .16), .9, z); }
    o.laje(K, -6.6, 3.7, teto, .16, '#ece7da', V, .16, .2); for (const x of [-.75, 0, .75]) o.caixa(.05, .03, 9.6, '#d8d1c0', x, teto + .2 - x * x * .08, -1.5);
    o.cabine(2.3, 1.95, 1.7, .92, 2.55, B).caixa(2.5, .1, .5, V, 0, 2.5, 3.6); o.cabine(1.5, 1.95, 1.2, .92, -5.3, '#e9e3d3'); // casa de comando e cozinha
    o.grade(K, -6.4, 1.6, .9, .72, B, .1, 1.2, 2); o.grade(K, 3.8, 6.2, -.05, .5, B, .1, .8, 1, t);
    for (let i = 0; i < 7; i++) o.rede(-1.35, 1.35, 2.5, -4.1 + i * .8, i); o.gente(-1, .92, -.9, 2).gente(1.05, .92, -2.6, 4, false).gente(.5, 1.05, 4.5, 6);
    o.banana(-.45, 1.25, 4.6).saco(.1, 1.25, 5.1).saco(-.3, 1.3, 5.4).caixa(.6, .45, .5, '#c99b56', -.1, 1.3, 4);
    o.geo(new T.CylinderGeometry(.5, .42, .75, 10), '#2f78c8', .35, teto + .55, -5).geo(new T.CylinderGeometry(.53, .53, .08, 10), '#2664aa', .35, teto + .95, -5); o.geo(new T.CylinderGeometry(.08, .08, 1, 6), '#4a4a4a', -.8, teto + .6, -5.6);
    const cn = { L: 1.7, W: .4, e: 2.6, k: .5, bico: 0 }; const P = []; for (let i = 0; i <= 8; i++) { const s = -1 + i / 4; P.push([meiaBoca(cn, s), s * cn.L]); } for (let i = 0; i < 8; i++) o.caixa(P[i][0] + P[i + 1][0], .24, .44, i % 2 ? '#2f8f7f' : '#287d70', -.55, teto + .3, -1.8 + (P[i][1] + P[i + 1][1]) / 2); // canoinha no teto
    o.mastro(0, teto + .1, 2.9, 1.9, B); for (const l of [-1, 1]) for (const z of [-4.8, -2, .8, 3.2]) o.pneu(l * (meiaBoca(K, z / K.L) + .06), .55, z, .3); return o.fim();
  },

  recreio(K) { // dois conveses e casa de comando, branco com barras azuis e casco com faixa verde
    const o = new Obra(), t = s => 1.35 + (s > 0 ? 1.15 * s ** 2.6 : .15 * s * s), A = '#2489cf', B = '#f7f4ea', C2 = 3.75, C3 = 6.05;
    o.casco(K, { topo: t, fundo: s => -1.1 + (s > 0 ? 1.7 * s ** 4 : .8 * s ** 4), piso: s => t(s) - .2, faixa: .34, borda: .14, cores: ['#2f9a5b', B, '#23694a', B, B, '#a9743f'], S: 26 });
    const postes = (y, h, z0, z1, n, r) => { for (const l of [-1, 1]) for (let i = 0; i <= n; i++) { const z = z0 + (z1 - z0) * i / n; o.poste(.07, h, B, l * (meiaBoca(K, z / K.L) - r), y, z); } };
    postes(1.2, C2 - 1.3, -10.2, 6.4, 11, .2); o.laje(K, -10.7, 7.6, C2, .26, '#c9ad80', A, .22); postes(C2, C3 - C2, -10.2, 5.8, 10, .2); o.laje(K, -10.6, 6.9, C3, .24, '#efeadd', A, .26, .12);
    o.grade(K, -10.4, 6.2, 1.15, .85, B, .1, 1.5, 3); o.grade(K, -10.4, 7.2, C2, .9, B, -.02, 1.5, 3); o.grade(K, -10.2, .9, C3, .7, B, .2, 1.8, 2); o.grade(K, 7.4, 10.2, 0, .6, B, .14, .95, 2, t);
    for (const l of [-1, 1]) for (const [y, z0, z1] of [[C2 - .42, -9.8, 5], [C3 - .4, -9.8, 4.6]]) for (let i = 0; i < 6; i++) { const a = z0 + (z1 - z0) * i / 6, b = z0 + (z1 - z0) * (i + 1) / 6; o.barra([l * (meiaBoca(K, a / K.L) - .02), y, a], [l * (meiaBoca(K, b / K.L) - .02), y, b], .1, '#1f6fb5'); } // lona enrolada
    o.cabine(3.9, 2.3, 1.6, 1.2, 5.2, B).cabine(3, 2.3, 2.2, 1.2, -8.6, '#ece6d6').cabine(3.5, 2.1, 2.1, C2, 4.2, '#fbf8ef').cabine(2.6, 2, 1.8, C2, -8.8, '#ece6d6');
    o.cabine(3.3, 1.85, 3, C3 + .05, 4.1, B).laje(K, 2, 6.1, C3 + 2.05, .2, '#fbf8ef', A, -.35, .1); o.caixa(3.1, .42, .06, '#2f9a5b', 0, C3 + .3, 5.66); // casa de comando
    for (let i = 0; i < 12; i++) { o.rede(-2.1, -.1, 3.2, -6.4 + i * .85, i); o.rede(.1, 2.1, 3.2, -6.2 + i * .85, i + 3); if (i < 11) { o.rede(-2.1, -.1, C2 + 1.95, -6.6 + i * .85, i + 5); o.rede(.1, 2.1, C2 + 1.95, -6.4 + i * .85, i + 1); } }
    for (let i = 0; i < 5; i++) o.gente((i % 2 ? 1 : -1) * 1.9, C2, 5.9 - i * 2.6, i, false); for (const [x, z, i] of [[-1, -3, 1], [.9, -5.2, 4], [1.2, -1.2, 2]]) o.gente(x, C3 + .1, z, i, i > 2); o.gente(.8, t(.78) - .2, 8.4, 0, false);
    o.banana(-.7, t(.72) + .05, 7.7).banana(.1, t(.72) + .05, 7.4); for (let i = 0; i < 5; i++) o.saco(-.6 + i % 3 * .6, t(.8) + (i > 2 ? .3 : 0), 8.6 + (i % 2) * .4);
    o.geo(new T.CylinderGeometry(.62, .54, .95, 10), '#2f78c8', .9, C3 + .6, -8.6).geo(new T.CylinderGeometry(.62, .54, .95, 10), '#2f78c8', -.5, C3 + .6, -8.6).geo(new T.CylinderGeometry(.16, .18, 1.5, 7), '#4a4a4a', -1.4, C3 + .8, -9.6);
    for (const [x, z] of [[-1.72, 3.2], [1.72, 3.2], [-1.72, 4.8], [1.72, 4.8]]) o.geo(new T.TorusGeometry(.3, .09, 5, 9).rotateY(Math.PI / 2), '#ef6a28', x, C3 + .8, z); for (const z of [-3.8, -5.2]) o.geo(new T.CylinderGeometry(.26, .26, 1, 8).rotateX(Math.PI / 2), '#ef6a28', -1.8, C3 + .4, z);
    o.mastro(0, C3 + 2.1, 3.6, 2.8, B); for (const l of [-1, 1]) for (let i = 0; i < 7; i++) { const z = -9 + i * 2.5; o.pneu(l * (meiaBoca(K, z / K.L) + .08), .75, z, .42); } return o.fim();
  },

  balsa(K) { // empurrador azul e branco amarrado a uma balsa de grão
    const o = new Obra(), Z = -5.6, F = '#8d3f2b', B = '#f4f1e8', A = '#1f5fa8', H = 1.35, barca = { ...K, L: (K.L - Z) / 2, k: 0, e: 6, bico: .86 }, meio = (K.L + Z) / 2;
    const b = new Obra(); b.casco(barca, { topo: () => H, fundo: s => -1.45 + (s > .7 ? 1.9 * ((s - .7) / .3) ** 1.6 : 0), piso: () => H - .1, faixa: .3, borda: .12, quilha: .96, cores: ['#5f2a1f', F, '#5a281d', '#c96a43', F, '#a65a3c'], S: 20 }); for (const g of b.l) o.l.push(g.translate(0, 0, meio));
    for (let i = 0; i < 5; i++) for (const l of [-1, 1]) { const z = Z + 2.5 + i * 4; for (const [w, y, c] of [[3.1, 1.75, '#8fa3ad'], [2.2, 2.05, '#a9bbc3'], [1.1, 2.28, '#c0ced4']]) o.caixa(w, .36, 3.6, c, l * 1.68, y, z); for (let k = -1; k <= 1; k++) o.caixa(3.16, .1, .09, '#74878f', l * 1.68, 1.9, z + k * 1.2); } // tampas dos porões
    for (const l of [-1, 1]) for (const z of [Z + .6, 4, 14.8]) o.poste(.16, .5, '#e0b43a', l * 3.35, H, z).geo(new T.CylinderGeometry(.24, .24, .1, 7), '#e0b43a', l * 3.35, H + .5, z); o.gente(.4, H, 15.2, 1, false).gente(-.3, H, 5.5 + Z + 5, 3, false);
    const emp = { L: 5.6, W: 3.3, e: 9, k: .28, bico: .9 }, e = new Obra(), t = () => 1.55; e.casco(emp, { topo: t, fundo: s => -1.3 + (s < 0 ? .7 * s ** 4 : 0), piso: () => 1.42, faixa: .35, quilha: .8, cores: ['#f0c23b', A, '#163f70', B, A, '#6d7f86'], S: 16 });
    e.cabine(4.6, 2.2, 5.6, 1.45, -.6, B).laje({ ...emp, W: 2.7, k: .05 }, -4, 2.9, 3.8, .2, '#dfe5e4', A, .1).cabine(3.6, 2, 3.4, 3.82, .3, B).laje({ ...emp, W: 2.1, k: 0 }, -1.8, 2.4, 5.95, .18, '#dfe5e4', A, .05).cabine(2.8, 1.8, 2.3, 5.97, .8, B, '#1d3a4a').laje({ ...emp, W: 1.65, k: 0 }, -.7, 2.4, 7.95, .18, B, A, .05);
    for (const l of [-1, 1]) { e.geo(new T.CylinderGeometry(.3, .34, 2.6, 8), A, l * 1.5, 5.1, -2.9).geo(new T.CylinderGeometry(.31, .31, .4, 8), '#22272b', l * 1.5, 6.5, -2.9).caixa(.7, 2.7, .6, '#f0c23b', l * 1.7, 1.9, 5.35); for (const z of [-3.6, -1, 1.6]) e.pneu(l * (meiaBoca(emp, z / emp.L) + .1), .95, z, .48); }
    e.grade({ ...emp, W: 2.7, k: .05 }, -3.8, 2.7, 3.8, .75, B, 0, 1.4, 2).mastro(0, 8, .6, 2.6, B).gente(1.9, 1.45, -4.3, 5, false); for (const g of e.l) o.l.push(g.translate(0, 0, -K.L + emp.L + .15)); return o.fim();
  },
};
export const construir = (id, K) => FEITIO[id](K);
