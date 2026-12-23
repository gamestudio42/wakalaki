// O miúdo do diorama: o que cresce na beira, o que caiu da mata e o que o rio carrega.
import * as T from 'three';
import { X0, LX, noise, rng, clamp, centro, meiaLarg, distIgarape, distFuro, VELHO, PEDACOS } from './rio.js';
import { pintar, juntar, mat, matMata } from './mata.js';
import { limpo } from './vilas.js';

const cor = new T.Color(), CEL = 36;
const tri = (v, c, R, w = .06) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); return pintar(b, c, w, R); };
// folha dobrada no meio: sobe, arqueia e cai na ponta
function lamina(ang, L, alt, larg, cai, c, R, r0 = .05) { const s = Math.sin(ang), k = Math.cos(ang), P = (d, y, l) => [s * d + k * l, y, k * d - s * l], a = P(r0, -.15, 0), m1 = P(r0 + L * .45, alt, larg), m2 = P(r0 + L * .45, alt, -larg), p = P(r0 + L, alt - cai, 0); return tri([...a, ...m1, ...m2, ...m2, ...m1, ...p], c, R); }
const cil = (r0, r1, h, n, c, R) => pintar(new T.CylinderGeometry(r1, r0, h, n, 1, true), c, .05, R);

function modelos() {
  const R = rng(91), M = {};
  { const l = []; for (let i = 0; i < 15; i++) l.push(lamina(i * 2.4, .4 + R() * .6, .8 + R() * 1, .065, -.1 + R() * .5, ['#8fbf45', '#74a83a', '#a9c95a', '#649a35'][i % 4], R, .35 * R())); M.canarana = juntar(l); } // capim alto da beira d'água
  { const l = []; for (let i = 0; i < 7; i++) l.push(lamina(i * .9, .6 + R() * .35, .38 + R() * .2, .13, .3, i % 2 ? '#3f8a3a' : '#57a347', R)); M.samambaia = juntar(l); }
  { const l = []; for (let i = 0; i < 5; i++) l.push(lamina(i * 1.26, .7, 1 + R() * .5, .2, .35, i % 2 ? '#3d9140' : '#4fa84a', R)); for (const a of [.6, 3.4]) { const s = Math.sin(a), c = Math.cos(a); l.push(cil(.025, .02, 1.5, 3, '#4f8f3a', R).translate(s * .12, .6, c * .12)); for (let i = 0; i < 4; i++) l.push(tri([s * .12, 1.05 + i * .15, c * .12, s * .12, 1.2 + i * .15, c * .12, s * .12 + (i % 2 ? .28 : -.28) * c, 1.25 + i * .15, c * .12 + (i % 2 ? -.28 : .28) * s], i % 2 ? '#e8452c' : '#f2a02e', R)); } M.heliconia = juntar(l); }
  { const l = []; for (let i = 0; i < 5; i++) { const a = i * 1.3, s = Math.sin(a), c = Math.cos(a), h = .45 + R() * .5, d = .35; l.push(tri([0, 0, 0, .03, 0, .03, s * d, h, c * d], '#4f7f3a', R)); const e = .34; l.push(tri([s * (d - .12), h + .05, c * (d - .12), s * d + c * e, h, c * d - s * e, s * (d + .6), h - .2, c * (d + .6), s * (d - .12), h + .05, c * (d - .12), s * (d + .6), h - .2, c * (d + .6), s * d - c * e, h, c * d + s * e], i % 2 ? '#2f7d46' : '#49a058', R)); } M.taioba = juntar(l); }
  { const l = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, r = .1 + R() * .28, x = Math.sin(a) * r, z = Math.cos(a) * r, h = .28 + R() * .3; l.push(tri([x - .012, 0, z, x + .012, 0, z, x, h, z], '#5f9a3a', R)); for (const g of [0, 1.57]) l.push(tri([x + Math.cos(g) * .08, h, z + Math.sin(g) * .08, x - Math.cos(g) * .08, h, z - Math.sin(g) * .08, x, h + .09, z], ['#f7e04a', '#f4f0e6', '#e87fb5', '#f7e04a', '#c65fd0'][i], R, .02)); } for (let i = 0; i < 4; i++) l.push(lamina(i * 1.6, .25, .15, .05, .05, '#6faa3f', R)); M.flores = juntar(l); }
  { const l = []; for (let i = 0; i < 4; i++) { const e = .1 + R() * .2; l.push(pintar(new T.IcosahedronGeometry(e, 0).scale(1, .6, .85).rotateY(R() * 6).translate((R() - .5) * .9, e * .2, (R() - .5) * .9), ['#8a7f74', '#a3978a', '#6f665e', '#b8a78f'][i], .08, R)); } M.seixos = juntar(l); }
  { const g = (L, r, x, y, z, a, b) => pintar(new T.CylinderGeometry(r * .5, r, L, 4).translate(0, L / 2, 0).rotateZ(a).rotateY(b).translate(x, y, z), R() < .5 ? '#a58a6a' : '#8b6f50', .08, R); M.galho = juntar([g(2, .07, -1, .06, 0, -1.45, 0), g(.9, .045, -.3, .08, 0, -.9, .9), g(.7, .04, .1, .08, 0, -.7, -1.1), g(.5, .03, .45, .1, 0, -.5, .5)]); }
  { const l = []; for (let i = 0; i < 12; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 1.1, x = Math.sin(a) * r, z = Math.cos(a) * r, g = R() * 6, s = Math.sin(g) * .16, c = Math.cos(g) * .16; l.push(tri([x + s, .05, z + c, x + c * .5, .06, z - s * .5, x - s, .04, z - c, x + s, .05, z + c, x - s, .04, z - c, x - c * .5, .07, z + s * .5], ['#b5702d', '#8f5426', '#d09a3c', '#a83f22', '#7f7a35'][i % 5], R)); } M.serrapilheira = juntar(l); }
  { const l = [cil(.42, .34, .55, 8, '#7d5e40', R).translate(0, .2, 0), pintar(new T.CircleGeometry(.35, 8).rotateX(-Math.PI / 2).translate(0, .475, 0), '#d9b27c', .05, R)]; for (let i = 0; i < 4; i++) l.push(tri([Math.sin(i * 1.6) * .3, .25, Math.cos(i * 1.6) * .3, Math.sin(i * 1.6 + .5) * .36, 0, Math.cos(i * 1.6 + .5) * .36, Math.sin(i * 1.6 + .2) * .85, -.1, Math.cos(i * 1.6 + .2) * .85], '#6e5238', R)); for (let i = 0; i < 3; i++) l.push(pintar(new T.ConeGeometry(.1, .08, 6).translate(.3 + i * .05, .2 + i * .1, .2 - i * .14), '#e2542f', .05, R)); M.toco = juntar(l); }
  { const l = []; for (let i = 0; i < 5; i++) { const x = (i - 2) * .32, z = (R() - .5) * .3, h = 3 + R() * 3; for (let k = 0; k < 3; k++) { const y0 = 7 - h * k / 3, y1 = 7 - h * (k + 1) / 3, d = Math.sin(k * 1.4 + i) * .12; l.push(tri([x - .03 + d, y0, z, x + .03 + d, y0, z, x + Math.sin((k + 1) * 1.4 + i) * .12, y1, z], '#5d7a35', R)); } for (let k = 0; k < 4; k++) { const y = 6.6 - h * k / 4; l.push(tri([x, y, z, x + .22, y - .12, z + .1, x + .05, y - .34, z], k % 2 ? '#6fae45' : '#4f9238', R)); } } M.cipo = juntar(l); }
  { const l = [cil(.13, .09, 7.4, 6, '#cfc6b4', R).translate(0, 3.1, 0)]; for (let i = 0; i < 6; i++) l.push(pintar(new T.CylinderGeometry(.14 - i * .004, .14 - i * .004, .05, 6).translate(0, .8 + i * 1, 0), '#a89d88', .04, R)); for (let b = 0; b < 7; b++) { const a = b * .9, s = Math.sin(a), c = Math.cos(a), d = b ? 1.1 : 0, y = 6.9 + (b % 3) * .25; if (b) l.push(tri([0, 6.3, 0, .05, 6.35, .05, s * d, y, c * d], '#b9ae98', R)); for (let i = 0; i < 6; i++) { const g = i * 1.047 + a, S = Math.sin(g), C = Math.cos(g); l.push(tri([s * d, y + .06, c * d, s * d + S * .6 + C * .2, y + .04, c * d + C * .6 - S * .2, s * d + S * 1.05, y - .22, c * d + C * 1.05, s * d, y + .06, c * d, s * d + S * 1.05, y - .22, c * d + C * 1.05, s * d + S * .6 - C * .2, y + .04, c * d + C * .6 + S * .2], i % 2 ? '#7fa85a' : '#94b96c', R)); } } M.embauba = juntar(l); }
  { const g = (L, r, a, b, x, y, z, c = '#7a6248') => pintar(new T.CylinderGeometry(r * .35, r, L, 5).translate(0, L / 2, 0).rotateX(a).rotateY(b).translate(x, y, z), c, .08, R), l = [g(7, .3, 1.5, 0, 0, .15, -3.2)]; for (let i = 0; i < 7; i++) l.push(g(1.2 + R() * 1.3, .09, .5 + R() * .6, (i % 2 ? 1 : -1) * (.5 + R() * .7), 0, .3, .2 + i * .5, '#8d755a')); for (let i = 0; i < 7; i++) l.push(g(.9 + R() * .6, .09, -.9 - R(), i * .9, 0, .2, -3.2, '#5f4a36')); for (let i = 0; i < 5; i++) l.push(lamina(i * 1.3, .4, .3, .1, .2, '#6fa03c', R).translate((R() - .5) * .2, .35, -2.4 + i * .5)); M.caida = juntar(l); } // árvore que a cheia derrubou
  { const l = []; for (let i = 0; i < 8; i++) { const a = i * .8 + R() * .4, s = Math.sin(a), c = Math.cos(a), d = .5 + R() * .8, h = .5 + R() * .5, m = [s * d * .5, h, c * d * .5]; for (const [p, q] of [[[0, h * 1.25, 0], m], [m, [s * d, -.3, c * d]]]) { const A = new T.Vector3(...p), v = new T.Vector3(...q).sub(A), L = v.length(); l.push(pintar(new T.CylinderGeometry(.04, .055, L, 4).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())).translate(...p), i % 2 ? '#7d6246' : '#94785a', .06, R)); } } l.push(lamina(1, .5, 1.3, .13, .1, '#58a03f', R, 0), lamina(3, .5, 1.5, .13, .1, '#6db04a', R, 0), lamina(5, .5, 1.2, .13, .1, '#4a9038', R, 0)); M.raizes = juntar(l); }
  return M;
}

export function miudezas(rio) {
  const g = new T.Group(), M = modelos(), partes = PEDACOS.map(([z0, z1], n) => { const p = pedaco(rio, M, z0, z1, n); g.add(p.g); return p; }), total = {}, fixos = [];
  for (const p of partes) { fixos.push(...p.fixos); for (const k in p.total) total[k] = (total[k] || 0) + p.total[k]; } const faixa = PEDACOS;
  return { g, fixos, total, densidade(d) { for (const p of partes) p.densidade(d); }, atualizar(x, z, perto = 0) { partes.forEach((p, n) => { p.g.visible = z > faixa[n][0] - 230 - perto && z < faixa[n][1] + 230 + perto; if (p.g.visible) p.atualizar(x, z, perto); }); } };
}
let MAT_; function pedaco(rio, M, z0, z1, parte) {
  const R = rng(404 + parte * 101), g = new T.Group(), L = {}, fixos = [], o = new T.Object3D(); for (const k in M) L[k] = [];
  const pe = (k, x, z, e, y) => L[k].push([x, z, e * (.75 + R() * .55), y ?? rio.chao(x, z)]);
  for (let i = 0; i < (parte ? 80000 : 230000); i++) {
    const x = X0 + 8 + R() * (LX - 16), z = parte ? z0 - 24 + R() * 400 : 24 + R() * (VELHO - 48), y = rio.chao(x, z); if (y < -.7 || y > 3.6) continue; const vila = limpo(x, z), d = Math.abs(x - centro(z)), ag = Math.min(distIgarape(x, z), distFuro(x, z)); if (d > (parte ? Math.max(78, meiaLarg(z) + 45) : 78) && ag > 22) continue; // só o que a câmera alcança
    const n = noise(x / 8 + 50, z / 8), n2 = noise(x / 19, z / 19 + 90), s = R();
    if (vila) { if (y > .5 && s < .15) pe(s < .06 ? 'flores' : s < .075 ? 'seixos' : s < .1 ? 'serrapilheira' : 'canarana', x, z, s < .1 ? 1 : .42, y); continue; }
    if (y < .15) { if (n > .53 && y > -.6 && s < .75) pe('canarana', x, z, 1.05, y); else if (y > -.5 && s > .985) pe('caida', x, z, .9, Math.max(y, -.25)); else if (y > -.3 && s > .95) pe('raizes', x, z, 1, y); }
    else if (y < 1) { if (n > .5 && s < .42) pe('canarana', x, z, .95, y); else if (s > .994) pe('caida', x, z, .8, y); else if (s > .965) pe('galho', x, z, 1, y + .02); else if (s > .9) pe('seixos', x, z, 1, y); else if (s > .85 && y > .5) pe('serrapilheira', x, z, 1, y); else if (s > .8 && y > .6) pe('flores', x, z, 1, y); }
    else if (y < 1.5) { if (s < .13) pe('canarana', x, z, .8, y); else if (s < .22) pe('taioba', x, z, 1.1, y); else if (s < .34) pe('flores', x, z, 1.15, y); else if (s < .41 && n2 > .5) pe('heliconia', x, z, 1.15, y); else if (s < .48) pe('samambaia', x, z, 1.1, y); else if (s > .992) pe('toco', x, z, 1, y); else if (s > .98) pe('raizes', x, z, .9, y); else if (s > .97) pe('galho', x, z, 1.1, y); }
    else if (s < .09) pe('samambaia', x, z, 1.35, y); else if (s < .15) pe('taioba', x, z, 1.35, y); else if (s < .185 && n2 > .45) pe('heliconia', x, z, 1.35, y); else if (s < .24) pe('serrapilheira', x, z, 1.2, y); else if (s < .246) pe('toco', x, z, 1.1, y); else if (s < .258) pe('cipo', x, z, 1, y - .4);
    if (y > 1.2 && y < 1.75 && s > .97 && L.embauba.length < (parte ? 60 : 170) && !L.embauba.some(q => Math.hypot(q[0] - x, q[1] - z) < 5)) { const e = .8 + R() * .5; L.embauba.push([x, z, e, y]); fixos.push({ ax: x, az: z, bx: x, bz: z, r: .15 * e, topo: 20, arv: 1 }); }
  }
  if (!MAT_) { const dura = matMata('.0'), alta = matMata('.012'); MAT_ = { mole: matMata('.05'), canarana: matMata('.05', '.95'), seixos: dura, galho: dura, serrapilheira: dura, toco: dura, caida: dura, raizes: dura, embauba: alta, cipo: matMata('.02') }; }
  const MAT = MAT_, mole = MAT.mole, celulas = [];
  for (const k in L) { const gr = {}; for (const p of L[k]) (gr[Math.floor(p[1] / CEL) + '|' + Math.floor(p[0] / CEL)] ||= []).push(p);
    for (const q in gr) { const l = gr[q], im = new T.InstancedMesh(M[k], MAT[k] || mole, l.length); l.forEach(([x, z, e, y], i) => { o.position.set(x, y, z); o.rotation.set(0, R() * 6.28, 0); o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cor.setHSL(.12 + R() * .12, .25, .8 + R() * .2)); }); im.computeBoundingSphere(); im.castShadow = k === 'embauba' || k === 'toco' || k === 'galho' || k === 'caida' || k === 'raizes' || k === 'canarana'; im.receiveShadow = true; const [b, a] = q.split('|').map(Number); im.userData = { x: (a + .5) * CEL, z: (b + .5) * CEL, n: l.length, longe: k === 'embauba' ? 200 : k === 'cipo' ? 110 : 84 }; g.add(im); celulas.push(im); } }
  let dens = 1; return { g, fixos, total: Object.fromEntries(Object.entries(L).map(([k, l]) => [k, l.length])), densidade(d) { dens = d; }, atualizar(x, z, perto = 0) { for (const c of celulas) { const u = c.userData; c.visible = Math.hypot(u.x - x, u.z - z) < u.longe + perto; c.count = u.longe > 150 ? u.n : Math.ceil(u.n * dens); } } };
}

// Folhas, gravetos, flores e tufos de capim que descem com a corrente e abrem passagem para o casco
export class Boiando {
  constructor(rio) {
    this.rio = rio; const R = this.R = rng(515), o = this.o = new T.Object3D(); this.g = new T.Group(); void o;
    const folha = tri([0, .02, -.24, -.12, .05, 0, .12, .05, 0, -.12, .05, 0, 0, .02, .26, .12, .05, 0], '#ffffff', R, 0), petala = juntar([0, 1, 2, 3, 4].map(i => { const a = i * 1.257, s = Math.sin(a), c = Math.cos(a); return tri([0, .04, 0, s * .16 + c * .06, .07, c * .16 - s * .06, s * .16 - c * .06, .07, c * .16 + s * .06], '#ffffff', R, 0); }));
    const g = (L, r, x, a, b) => pintar(new T.CylinderGeometry(r * .6, r, L, 4).rotateX(Math.PI / 2).rotateY(b).translate(x, .03, a), '#7a5a3a', .08, R), graveto = juntar([g(1.5, .05, 0, 0, 0), g(.55, .03, .16, .25, .7), g(.4, .025, -.12, -.2, -.8)]);
    const l = []; for (let i = 0; i < 42; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * .95; l.push(lamina(R() * 6.28, .2 + R() * .3, .3 + R() * .45 * (1.2 - r), .05, .1, ['#7db13f', '#5f9a35', '#9cc454'][i % 3], R).translate(Math.sin(a) * r, .05, Math.cos(a) * r * 1.3)); } l.push(pintar(new T.CylinderGeometry(1.05, 1.1, .1, 9).scale(1, 1, 1.3), '#5d6f34', .08, R));
    const m = mat({ side: T.DoubleSide }), T_ = [['folha', folha, 190, ['#8fae3c', '#c98f2f', '#5f8f37', '#b5642a', '#d8b13a', '#8c3f24']], ['petala', petala, 22, ['#f4c1d6', '#f7e58a', '#ffffff']], ['graveto', graveto, 30, ['#ffffff', '#c9b79c']], ['tufo', juntar(l), 9, ['#ffffff']]];
    this.p = []; this.t = T_.map(([k, geo, n, c]) => { const im = new T.InstancedMesh(geo, m, n); im.frustumCulled = false; im.renderOrder = 2; im.receiveShadow = true; im.castShadow = k === 'tufo' || k === 'graveto'; for (let i = 0; i < n; i++) { im.setColorAt(i, cor.set(c[i % c.length])); this.p.push({ im, i, k, x: 1e6, z: 0, vx: 0, vz: 0, a: R() * 6, w: 0, t: 0, d: 0, e: k === 'tufo' ? .7 + R() * .9 : .7 + R() * .7, f: R() * 6 }); } this.g.add(im); return im; });
  }
  atualizar(dt, b, K, tempo, corpos = []) {
    const { rio, R, o } = this, s = Math.sin(b.yaw), c = Math.cos(b.yaw), outros = corpos.filter(q => !q.eu && Math.abs(q.x - b.x) < 80 && Math.abs(q.z - b.z) < 80);
    for (const p of this.p) {
      p.t += dt; const [u, v] = rio.corrente(p.x, p.z), g = p.k === 'tufo' ? .5 : 1; p.vx += (u - p.vx) * Math.min(1, dt * 2.4 * g); p.vz += (v - p.vz) * Math.min(1, dt * 2.4 * g);
      const dx = p.x - b.x, dz = p.z - b.z, al = clamp(dx * s + dz * c, -K.L, K.L), ex = dx - s * al, ez = dz - c * al, d = Math.hypot(ex, ez), r = K.W + (p.k === 'tufo' ? 1.75 * p.e : p.k === 'graveto' ? .85 : .35); if (d < r) { const f = (r - d) / Math.max(d, .05); p.x += ex * f; p.z += ez * f; p.vx += ex / Math.max(d, .1) * .9; p.vz += ez / Math.max(d, .1) * .9; p.w += (R() - .5) * 2; }
      for (const q of outros) { const dx = p.x - q.x, dz = p.z - q.z, m = q.L + q.W + 1.8; if (dx > m || dx < -m || dz > m || dz < -m) continue; const al = clamp(dx * q.s + dz * q.c, -q.L, q.L), ex = dx - q.s * al, ez = dz - q.c * al, d = Math.hypot(ex, ez) || .05, r = q.W + (p.k === 'tufo' ? 1.2 * p.e : .25); if (d < r) { p.x += ex / d * (r - d); p.z += ez / d * (r - d); } }
      p.x += p.vx * dt; p.z += p.vz * dt; p.w += ((R() - .5) * .5 - p.w * .6) * dt; p.a += p.w * dt; const pr = rio.prof(p.x, p.z);
      if (p.t > p.d || Math.abs(p.x - b.x) > 74 || Math.abs(p.z - b.z) > 74 || pr < .05) { p.x = b.x + (R() - .5) * 144; p.z = b.z + (R() - .5) * 144; p.t = 0; p.d = p.k === 'tufo' ? 80 : 24 + R() * 40; p.vx = p.vz = 0; if (rio.prof(p.x, p.z) < (p.k === 'tufo' ? .9 : .25)) p.t = p.d; }
      const on = rio.esteira.altura(p.x, p.z), k = clamp(Math.min(p.t, p.d - p.t) * 1.5, 0, 1); o.position.set(p.x, rio.nivel + .05 + Math.sin(tempo * 1.3 + p.f) * .025 + on, p.z); o.rotation.set(Math.sin(tempo * 1.1 + p.f) * .06 + on * 1.2, p.a, Math.cos(tempo * .9 + p.f) * .06 - on * .8); o.scale.setScalar(p.e * k); o.updateMatrix(); p.im.setMatrixAt(p.i, o.matrix);
    }
    for (const m of this.t) m.instanceMatrix.needsUpdate = true;
  }
}

// Baforadas: fogão das casas, escapamento e, mais tarde, motor cansado. Cada uma é um torrão facetado que gira, cresce e se parte em pedaços que somem
function torrao() { // três blocos tortos juntos; cada ponto sabe o centro do seu bloco, para eles se separarem no fim
  const R = rng(417), P = [], M = [], C = [], a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (const [e, x, y, z] of [[.78, 0, 0, 0], [.5, .66, .3, .24], [.4, -.5, .34, -.42]]) {
    const g = new T.IcosahedronGeometry(e, 0), p = g.attributes.position, torto = {}, ler = (v, i) => { const k = [0, 1, 2].map(j => p.array[i * 3 + j].toFixed(2)).join(), f = torto[k] ??= .72 + R() * .5; return v.fromBufferAttribute(p, i).multiplyScalar(f).add(new T.Vector3(x, y, z)); };
    for (let i = 0; i < p.count; i += 3) { ler(a, i); ler(b, i + 1); ler(c, i + 2); const t = .5 + R() * .75; for (const v of [a, b, c]) { P.push(v.x, v.y, v.z); M.push(x, y, z); C.push(t, t, t); } } g.dispose();
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('meio', new T.Float32BufferAttribute(M, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g;
}
export class Fumaca {
  constructor(n = 90) {
    this.n = n; this.i = 0; this.p = Array.from({ length: n }, () => ({ t: 9, d: 1 })); this.o = new T.Object3D(); const g = torrao(); this.solta = new T.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('solta', this.solta);
    const m = new T.MeshLambertMaterial({ transparent: true, opacity: .8, emissive: '#3d3a37', vertexColors: true });
    m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 meio; attribute float solta;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = meio * (1. + solta * 1.1) + (position - meio) * (1. - solta);'); };
    this.m = new T.InstancedMesh(g, m, n); this.m.frustumCulled = false; this.m.renderOrder = 4; this.o.scale.setScalar(0); this.o.updateMatrix(); for (let k = 0; k < n; k++) { this.m.setColorAt(k, cor.set('#e9e6dd')); this.m.setMatrixAt(k, this.o.matrix); }
  }
  soltar(x, y, z, r = .3, c = '#e9e6dd', d = 2.6, vx = 0, vz = 0) { const k = this.i = (this.i + 1) % this.n, q = Math.random; Object.assign(this.p[k], { x, y, z, r: r * (.85 + q() * .3), t: 0, d, vx: vx + .35 + (q() - .5) * .7, vz: vz + (q() - .5) * .7, a: q() * 6.3, b: q() * 6.3, w: (q() < .5 ? -1 : 1) * (.5 + q() * .9) }); this.m.setColorAt(k, cor.set(c)); this.m.instanceColor.needsUpdate = true; }
  atualizar(dt, vento) {
    const { o, solta } = this, V = Math.hypot(vento[0], vento[1]) * .02; let ha = false;
    this.p.forEach((p, k) => {
      if (p.t >= p.d) return; p.t += dt; const u = p.t / p.d;
      if (u < 1) { ha = true; const v = V + Math.hypot(p.vx, p.vz) * .5; p.x += (p.vx + vento[0] * .02) * dt; p.z += (p.vz + vento[1] * .02) * dt; p.y += (1.1 - u * .5) * dt; p.a += p.w * (1 + v) * dt; p.b += p.w * .6 * (1 + v) * dt; // com vento ou barco correndo, gira mais e se desfaz antes
        const i = Math.max(.15, .4 - v * .1), s = clamp((u - i) / (1 - i), 0, 1); solta.array[k] = s * s * (3 - 2 * s); o.position.set(p.x, p.y, p.z); o.rotation.set(p.b, p.a, 0); o.scale.setScalar(p.r * (1 + u * 1.7) * Math.min(1, .35 + u * 9)); } else o.scale.setScalar(0);
      o.updateMatrix(); this.m.setMatrixAt(k, o.matrix);
    });
    this.m.visible = ha; if (ha) { this.m.instanceMatrix.needsUpdate = true; solta.needsUpdate = true; }
  }
}

// Óleo na água: manchas furta-cor que descem com a corrente e somem aos poucos
export class Oleo {
  constructor(rio, n = 46) {
    this.rio = rio; this.i = 0; this.p = Array.from({ length: n }, () => ({ t: 99, d: 1 })); this.o = new T.Object3D(); const v = [], c = [], S = 14, aneis = [['#7a4fb0', 0, .4], ['#3f8fc4', .4, .62], ['#4fb58a', .62, .8], ['#d9b84a', .8, .92], ['#c4568f', .92, 1]];
    for (const [k, a, b] of aneis) for (let i = 0; i < S; i++) { const P = (r, g) => { const q = r * (1 + .22 * Math.sin(g * 3 + 1) + .12 * Math.sin(g * 5)); return [Math.sin(g) * q, 0, Math.cos(g) * q]; }, g0 = i / S * 6.2832, g1 = (i + 1) / S * 6.2832; v.push(...P(a, g0), ...P(b, g0), ...P(b, g1), ...P(a, g0), ...P(b, g1), ...P(a, g1)); cor.set(k); for (let j = 0; j < 6; j++) c.push(cor.r, cor.g, cor.b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); this.m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .3, depthWrite: false, side: T.DoubleSide }), n); this.m.frustumCulled = false; this.m.renderOrder = 2;
  }
  soltar(x, z) { Object.assign(this.p[this.i = (this.i + 1) % this.p.length], { x: x + (Math.random() - .5) * .6, z: z + (Math.random() - .5) * .6, t: 0, d: 16 + Math.random() * 12, a: Math.random() * 6, e: .5 + Math.random() * .7 }); }
  atualizar(dt) { let ha = false; this.p.forEach((p, i) => { p.t += dt; const u = p.t / p.d; if (u < 1) { ha = true; const [a, b] = this.rio.corrente(p.x, p.z); p.x += a * dt; p.z += b * dt; this.o.position.set(p.x, this.rio.nivel + .075, p.z); this.o.rotation.y = p.a; const e = p.e * (1 + u * 1.8) * Math.min(1, u * 14, (1 - u) * 3); this.o.scale.set(e, 1, e * 1.35); } else this.o.scale.setScalar(0); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.visible = ha; this.m.instanceMatrix.needsUpdate = true; }
}
