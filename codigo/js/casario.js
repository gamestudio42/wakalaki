// As vilas: flutuante que sobe com o rio, prancha, palafitas e o que cada lugar tem de seu.
// Medidas no eixo do flutuante: +z ao longo da margem, x * terra para dentro.
import * as T from 'three';
import { Obra } from './estaleiro.js';
import { VILA, LARG, NOVAS, VAGA } from './vilas.js';
import { FROTA, meiaBoca } from './frota.js';
import { construir } from './estaleiro.js';
import { pintar, juntar, mat, matMata } from './mata.js';
import { rng } from './rio.js';
import { Mole, miudos } from './aldeia.js';

const TABUA = ['#b98a55', '#a97b49', '#c49a66'], ZINCO = ['#aeb9bb', '#9ba8ab', '#bcc6c7'], PALHA = ['#cfa85f', '#bf954c', '#dbb871'], BARRO = ['#b5573a', '#a64c32', '#c26747'], PAU = '#6d4a28';

// casa sobre esteios: piso em y = 0, frente para +z
function casa({ w = 4.4, d = 5, h = 2.3, cor = '#f0e3c4', porta = '#2f62c4', teto = ZINCO, esteio = 2.2, varanda = 1.5, escada = false }) {
  const o = new Obra(), D = d + varanda, z0 = -d / 2, zf = d / 2 + varanda;
  for (const x of [-w / 2 + .2, 0, w / 2 - .2]) for (const z of [z0 + .2, 0, zf - .2]) o.poste(.11, esteio + .5, PAU, x, -esteio - .5, z);
  for (let i = 0, n = Math.round(D / .5); i < n; i++) o.caixa(w + .2, .12, D / n * .96, TABUA[i % 3], 0, -.06, z0 + D / n * (i + .5));
  o.caixa(w, h, d, cor, 0, h / 2, 0); for (let i = 1; i < 5; i++) o.caixa(w + .03, .03, d + .03, '#8f7a55', 0, h * i / 5, 0);
  o.caixa(.85, 1.8, .08, porta, -w * .2, .9, d / 2); for (const [x, z, a, b] of [[w * .24, d / 2, .9, .08], [w / 2, -d * .2, .08, .9], [-w / 2, d * .1, .08, .9], [w / 2, d * .25, .08, .9]]) o.caixa(a + .02, .8, b + .02, porta, x, 1.35, z).caixa(a > .1 ? a * .45 : .12, .7, b > .1 ? b * .45 : .12, '#2c2018', x, 1.35, z);
  const m = w / 2 + .55, alt = w * .3, L = Math.hypot(m, alt), n = Math.round((D + 1) / .55), ang = Math.atan2(alt, m); // duas águas, em faixas
  for (const l of [-1, 1]) for (let i = 0; i < n; i++) { const g = new T.BoxGeometry(L, .1, (D + 1) / n * (teto === PALHA ? 1.15 : 1)).rotateZ(-l * ang); o.geo(g, teto[i % teto.length], l * m / 2, h + alt / 2 + (teto === PALHA && i % 2 ? .05 : 0), z0 - .5 + (D + 1) / n * (i + .5), .05); }
  o.caixa(.22, .14, D + 1.05, teto[1], 0, h + alt + .04, z0 + D / 2); const tri = new T.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, alt * .92); for (const z of [-d / 2, d / 2 - .06]) o.geo(new T.ExtrudeGeometry(tri, { depth: .06, bevelEnabled: false }), cor, 0, h, z);
  if (varanda > 1) { for (const x of [-w / 2 + .1, w / 2 - .1]) o.poste(.06, h, PAU, x, 0, zf - .1); o.caixa(w * .55, .06, .06, PAU, w * .2, .8, zf - .1); o.redes = [[-w * .1, w / 2 - .15, 1.5, d / 2 + .75, Math.round(w * 7 + d)]]; }
  if (escada) { const n = Math.max(3, Math.round(esteio / .3)), k = .3; for (let i = 0; i < n; i++) o.caixa(1.1, .08, .27, TABUA[i % 3], -w * .2, -esteio * (i + 1) / (n + .5), zf + k * (i + .5)); for (const l of [-.5, .5]) o.barra([-w * .2 + l, -.1, zf], [-w * .2 + l, -esteio - .1, zf + k * n], .05, PAU); }
  else if (varanda) o.caixa(1.2, .08, .9, TABUA[1], -w * .2, -.03, zf + .35); // soleira até a passarela
  return o;
}
class Lugar extends Obra {
  gente(x, y, z, i, senta = true, mais) { return super.gente(x, y, z, i, senta, -Math.sign(x) * Math.PI / 2 + Math.sin(x * 12.9 + z * 7.8) * (senta ? .3 : 1.3), mais); } // quase todos olham para o rio
  por(sub, x, y, z, giro) { for (const r of sub.redes || []) (this.redes ||= []).push([...r, x, y, z, giro]); for (const g of sub.l) this.l.push(g.rotateY(giro).translate(x, y, z)); return this; }
  deck(x0, x1, z0, z1, y, chao) { // passarela de tábua sobre esteios
    const longo = Math.abs(x1 - x0) > Math.abs(z1 - z0), L = longo ? x1 - x0 : z1 - z0, W = longo ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(Math.abs(L) / .55));
    for (let i = 0; i < n; i++) { const t = L / n * (i + .5); longo ? this.caixa(Math.abs(L / n) * .93, .1, Math.abs(W), TABUA[i % 3], x0 + t, y, (z0 + z1) / 2) : this.caixa(Math.abs(W), .1, Math.abs(L / n) * .93, TABUA[i % 3], (x0 + x1) / 2, y, z0 + t); }
    for (let i = 0, k = Math.max(1, Math.round(Math.abs(L) / 3)); i <= k; i++) for (const e of [.08, .92]) { const x = longo ? x0 + L * i / k : x0 + (x1 - x0) * e, z = longo ? z0 + (z1 - z0) * e : z0 + L * i / k, c = chao(x, z); if (y - c > .1) this.poste(.1, y - c + .4, PAU, x, c - .4, z); } return this;
  }
  degraus(x, z, y, c, s, w) { const n = Math.max(2, Math.round((y - c) / .3)), k = .34; for (let i = 0; i < n; i++) this.caixa(k * .92, .08, w, TABUA[i % 3], x + s * k * (i + .5), y - (y - c) * (i + 1) / (n + .5), z); for (const l of [-1, 1]) this.barra([x, y - .1, z + l * w * .45], [x + s * k * n, c - .05, z + l * w * .45], .07, PAU); return this; } // escada até o chão
  bananeira(x, y, z, e = 1) { this.poste(.13 * e, 2.1 * e, '#7f9a45', x, y - .2, z); for (let i = 0; i < 7; i++) { const g = new T.BufferGeometry(), L = 1.7 * e; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .3, .4, L * .5, -.3, .4, L * .5, -.3, .4, L * .5, .3, .4, L * .5, 0, -.25, L], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2)); this.geo(g.rotateY(i * .9 + x), i % 2 ? '#79b83f' : '#5fa035', x, y + 1.85 * e, z, .06); } return this; }
  canoinha(x, y, z, giro, cor) { const o = new Obra(), K = { L: 2, W: .42, e: 2.4, k: .5, bico: 0 }; o.casco(K, { topo: s => .3 + .14 * s * s, fundo: () => -.05, piso: () => .05, faixa: .08, borda: .06, S: 10, cores: [cor, '#f1e6cf', '#5a3d28', cor, '#8a5a3a', '#7a4e30'] }); return this.por(o, x, y, z, giro); }
}

// casa de farinha: aberta, com o forno redondo
function forno(o, x, y, z, t, chao) {
  const W = 3.4; for (const dx of [-W, W]) for (const dz of [-2.6, 2.6]) { const c = chao(x + dx, z + dz); o.poste(.1, y + 2.3 - c, PAU, x + dx, c, z + dz); } o.deck(x - W, x + W, z - 2.7, z + 2.7, y, chao);
  for (const l of [-1, 1]) for (let i = 0; i < 12; i++) o.geo(new T.BoxGeometry(4.3, .12, .62).rotateZ(-l * .42), PALHA[i % 3], x + l * 1.9, y + 3.1, z - 3.2 + i * .58, .06); o.geo(new T.CylinderGeometry(1.15, 1.25, .8, 12), '#9a5a3c', x, y + .45, z - .4).geo(new T.CylinderGeometry(1.05, 1.05, .08, 12), '#f0dc9e', x, y + .9, z - .4).gente(x - t * 1.7, y + .05, z - .4, 3, false, { faz: 'mexe', para: [x, z - .4], coberto: true }).saco(x + 1.4, y + .3, z + 1.8).saco(x + .7, y + .3, z + 1.9).saco(x + 1.1, y + .62, z + 1.85);
}
// árvores que marcam o lugar de longe. Usam o material da mata, que se abre quando cobre o barco
function arvorona(tipo) {
  const l = [], R = rng(tipo === 'sumauma' ? 5 : 9), copa = (r, x, y, z, a, c) => { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .88 + .2 * Math.abs(Math.sin(p.getX(i) * 3.1 + p.getY(i) * 2.3 + p.getZ(i) * 4.7)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * a, p.getZ(i) * k); } l.push(pintar(g.translate(x, y, z), c, .08, R)); };
  const tubo = (a, b, r0, r1, c) => { const A = new T.Vector3(...a), d = new T.Vector3(...b).sub(A), L = d.length(); l.push(pintar(new T.CylinderGeometry(r1, r0, L, 7).translate(0, L / 2, 0).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate(...a), c, .05, R)); };
  if (tipo === 'sumauma') { // tronco claro com sapopemas, galhos abertos e copa larga e rasa
    tubo([0, -.6, 0], [0, 15, 0], 1.15, .8, '#b5a993'); for (let i = 0; i < 7; i++) { const a = i * .898, s = Math.sin(a), c = Math.cos(a), w = .16, g = new T.BufferGeometry(), P = [[s * .8, 4.6, c * .8], [s * 4.1, -.5, c * 4.1], [s * .6 + c * w, -.5, c * .6 - s * w], [s * .6 - c * w, -.5, c * .6 + s * w]]; g.setAttribute('position', new T.Float32BufferAttribute([...P[0], ...P[1], ...P[2], ...P[0], ...P[3], ...P[1]], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2)); l.push(pintar(g, i % 2 ? '#a89c86' : '#bdb19b', .05, R)); }
    for (let i = 0; i < 8; i++) { const a = i * .785 + .2, r = 5.4 + (i % 3) * 1.1, s = Math.sin(a), c = Math.cos(a), h = 17 + (i % 2) * 1.4; tubo([0, 13.4 + i * .18, 0], [s * r, h, c * r], .42, .14, '#a89c86'); copa(3.2 + (i % 3) * .5, s * r * 1.05, h + .6, c * r * 1.05, .42, ['#4c8a3c', '#3f7a36', '#5a9a46'][i % 3]); } copa(4.2, 0, 18.6, 0, .4, '#478439');
  } else { // castanheira: fuste reto e nu, copa só lá no alto
    tubo([0, -.6, 0], [0, 15.5, 0], .62, .4, '#7a6450'); for (let i = 0; i < 5; i++) { const a = i * 1.257, s = Math.sin(a), c = Math.cos(a); tubo([0, 14 + i * .2, 0], [s * 2.3, 16.6, c * 2.3], .2, .08, '#7a6450'); copa(1.9 + (i % 2) * .4, s * 2.5, 17, c * 2.5, .66, i % 2 ? '#3a7232' : '#4a843c'); } copa(2.3, 0, 18.3, 0, .7, '#437b38');
  } return juntar(l);
}
const PLANO = {
  porto(o, t, y, chao) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: y - chao(t * x, z), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 9, t * 12, -22, 22, y, chao).deck(t * 12, t * 26, -1.2, 1.2, y, chao).degraus(t * 26, 0, y, chao(t * 28, 0), t, 2);
    C(18, -8.5, { w: 9, d: 8, h: 3.2, cor: '#e9c46a', porta: '#b8382c', teto: BARRO, varanda: 2.4 }); // barracão
    C(16.4, 6.5, { cor: '#7fb7b0', porta: '#f4ead0' }); C(16.2, 13, { cor: '#e48a6a', porta: '#23558f', w: 4 }); C(16.6, 19.5, { cor: '#f2ead6', porta: '#2f8f5f', w: 4.6, teto: BARRO }); C(16.5, -18.6, { cor: '#9dbb6a', porta: '#7a3b22' });
    C(25.5, 9.5, { cor: '#d9c7e0', porta: '#6a3f80' }, .12); C(25.8, 17, { cor: '#f0b88a', porta: '#23558f' }, -.1); C(27, -17.5, { cor: '#8fb9d6', porta: '#f2ead6', teto: BARRO }, .08);
    for (const [x, z, c] of [[11, -5, '#c8352b'], [11.2, -5.8, '#2f62c4'], [11, -6.6, '#c8352b'], [11.1, -7.4, '#3f7d4a']]) o.geo(new T.CylinderGeometry(.3, .3, .85, 9), c, t * x, y + .47, z); // tambores
    for (let i = 0; i < 7; i++) o.saco(t * (9.7 + (i % 2) * .62), y + .25 + (i > 3 ? .34 : 0), -11.5 + (i % 4) * .7, i % 2 ? '#e9dcc0' : '#d8c49a'); for (let i = 0; i < 5; i++) { const x = t * (10 + (i % 3) * .7), z = [2.6, 8.2, 14, -13.8, -20][i], a = [3.8, 4.4, 0, 0, 3.6][i]; o.gente(x, y + .05, z, i + 1, false, { faz: ['', 'carrega', '', 'varre', ''][i], rota: a ? [[x, y + .05, z], [x, y + .05, z + a]] : undefined }); }
    o.poste(.1, 9, '#e8e2d2', t * 9.4, y - .5, 3).barra([t * 9.4, y + 8, 3], [t * 9.4, y + 8, 4.8], .04, '#e8e2d2');
  },
  sitio(o, t, y, chao, tem) {
    o.deck(t * 9, t * 12.4, -1, 1, y, chao); o.por(casa({ esteio: y - chao(t * 15.6, 0), cor: '#5f9fc0', porta: '#f4ead0', teto: PALHA, w: 5 }), t * 15.6, y, 0, -t * Math.PI / 2);
    for (let i = 0; i < 7; i++) { const x = t * (11 + (i % 2) * 2.6 + (i > 4 ? 3 : 0)), z = [-5, -7.4, -9.6, 5.2, 7.5, 9.8, -4][i]; if (z > 0 && tem('filho') || i === 6 && tem('agua') || i === 1 && tem('galinheiro')) continue; o.bananeira(x, chao(x, z), z, .85 + i % 3 * .12); }
    o.gente(t * 11.6, y + .05, .5, 4, false, 'varre').canoinha(t * 6.5, Math.max(chao(t * 6.5, -5.5), .3) + .15, -5.5, .5, '#2f8f7f');
  },
  lago(o, t, y, chao) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: Math.max(.6, y - chao(t * x, z)), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 7.5, t * 9.6, -10, 10, y, chao); C(13.6, -7.4, { cor: '#c98f52', porta: '#2f8f7f', teto: PALHA }); C(13.8, 0, { cor: '#e9dcc0', porta: '#c5301f', teto: ZINCO }); C(13.5, 7.6, { cor: '#6fae8d', porta: '#f4ead0', teto: PALHA, w: 4 });
    for (const z of [-3.8, 3.8]) { for (const x of [7.8, 9.4]) o.poste(.05, 1.7, PAU, t * x, y, z); o.barra([t * 7.8, y + 1.6, z], [t * 9.4, y + 1.6, z], .035, PAU); for (let i = 0; i < 5; i++) o.geo(new T.IcosahedronGeometry(.16, 0).scale(.4, 1.7, .9), i % 2 ? '#93a8ad' : '#b08a6a', t * (7.95 + i * .32), y + 1.28, z); } // varal de peixe
    o.geo(new T.IcosahedronGeometry(.5, 1).scale(1.3, .35, 1), '#3f7f74', t * 8.5, y + .15, 6.2, .1).gente(t * 8.6, y + .05, -1.6, 2, false, 'remenda').gente(t * 8.2, y + .05, 5, 6, true, { faz: 'remenda', para: [t * 8.5, 6.2] });
    o.canoinha(t * 4.6, chao(t * 4.6, -9) + .2, -9, .3, '#d8342b').canoinha(t * 5, chao(t * 5, 9.4) + .2, 9.4, -.4, '#f0c23b');
  },
  sumauma(o, t, y, chao, tem) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: y - chao(t * x, z), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 9, t * 11.4, -16, 16, y, chao).deck(t * 11.4, t * 19, -1, 1, y, chao).degraus(t * 19, 0, y, chao(t * 21, 0), t, 1.7);
    { const x = t * 16.4, z = -7.4; o.deck(x - 3.9, x + 3.9, z - 3.6, z + 3.6, y, chao); telheiro(o, x, y, z, 7.4, 6.6, ZINCO, chao, 3); // a cooperativa: despolpadeira, caixas de fruta, freezers
      o.caixa(.9, .9, 4.6, '#dfe6e4', x + t * 2.9, y + .5, z).caixa(1, .1, 4.7, '#f7f9f6', x + t * 2.9, y + 1, z); for (let i = 0; i < 4; i++) o.caixa(.05, .05, .5, '#6d7d80', x + t * 2.42, y + .8, z - 1.8 + i * 1.2);
      o.caixa(1.1, .12, 3, '#c9d3d4', x - t * .4, y + .95, z).caixa(.1, .9, .1, '#8b9699', x - t * .4, y + .45, z - 1.3).caixa(.1, .9, .1, '#8b9699', x - t * .4, y + .45, z + 1.3).geo(new T.CylinderGeometry(.34, .2, .5, 9), '#aeb9bb', x - t * .4, y + 1.3, z - .9);
      for (let i = 0; i < 8; i++) { const a = x - t * (2.4 + (i % 2) * .8), b = z - 2.4 + (i >> 1) * .85; o.caixa(.68, .36, .6, i % 3 ? '#2f78c8' : '#d8342b', a, y + .22, b); for (let k = 0; k < 4; k++) o.geo(new T.IcosahedronGeometry(.15, 0).scale(1, 1, 1.5), i % 3 === 0 ? '#e8a23b' : i % 3 === 1 ? '#8a5a34' : '#9dbb3a', a + (k % 2 - .5) * .28, y + .46, b + ((k >> 1) - .5) * .26, .08); }
      o.gente(x - t * 1.3, y + .05, z - .8, 4, false, { faz: 'mesa', para: [x, z - .8], coberto: true }).gente(x - t * 1.2, y + .05, z + .7, 1, false, { faz: 'mesa', para: [x, z + .7], coberto: true }).gente(x + t * 1.3, y + .05, z + 2.4, 6, false, { faz: 'carrega', coberto: true, rota: [[x + t * 1.3, y + .05, z + 2.4], [x + t * 1.3, y + .05, z - 2.4]] }); }
    C(16, 5.8, { cor: '#f0c078', porta: '#2f7d5a', teto: BARRO }); C(15.8, 12.6, { cor: '#8fc0b0', porta: '#b8382c' }); C(23.6, -14.6, { cor: '#e79a8a', porta: '#f4ead0', teto: PALHA, escada: true }, .1); C(15.7, -17, { cor: '#cfd98f', porta: '#23558f', w: 4 });
    for (let i = 0; i < 12; i++) { const x = t * (24 + (i % 4) * 2.7), z = -7 + (i / 4 | 0) * 3 - i % 2; if (i !== 11) o.bananeira(x, chao(x, z), z, .95 + i % 3 * .14); } // bananal
    for (let i = 0; i < 6; i++) { const x = t * (22.5 + (i % 3) * 3), z = 14 + (i / 3 | 0) * 4.2, c = chao(x, z); o.poste(.09, 1.8, '#6d5138', x, c - .2, z).geo(new T.IcosahedronGeometry(1.15, 1).scale(1, .72, 1), i % 2 ? '#3f7f3a' : '#4d8f42', x, c + 2.1, z, .09); for (let k = 0; k < 4; k++) o.geo(new T.IcosahedronGeometry(.15, 0).scale(1, 1.5, 1), '#8a5a34', x + Math.sin(k * 1.7) * 1, c + 1.6, z + Math.cos(k * 1.7) * 1); } // cupuaçuzeiros carregados
    o.gente(t * 10.2, y + .05, 4, 2, false, 'varre').gente(t * 10.8, y + .05, 9.6, 5, false, { rota: [[t * 10.8, y + .05, 9.6], [t * 10.8, y + .05, 13]] }).canoinha(t * 5.6, Math.max(chao(t * 5.6, -9.6), .1) + .2, -9.6, .4, '#f0c23b');
  },
  barra(o, t, y, chao, tem) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: y - chao(t * x, z), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 9, t * 12, -21, 21, y, chao).deck(t * 12, t * 25, -1.1, 1.1, y, chao).degraus(t * 25, 0, y, chao(t * 27, 0), t, 1.9);
    { const x = t * 16.4, z = -10; o.deck(x - 3.6, x + 3.6, z - 6, z + 6, y - .5, chao); telheiro(o, x, y - .5, z - 3.2, 7, 4.6, PALHA, chao, 3.7); // o telheiro onde se faz barco: casco no picadeiro, meia pele de tábua, cavernas à mostra
      const K = { L: 4.4, W: 1.05, e: 2.6, k: .35, bico: 0 }, c = new Obra(); c.casco(K, { topo: s => .55 + .3 * s * s, fundo: s => -.5 + .25 * s * s, piso: () => -.3, faixa: .12, borda: .08, S: 14, cores: ['#d2a468', '#c1915a', '#a97b49', '#d9b27c', '#c99a60', '#b5864f'] });
      for (let i = -5; i <= 5; i++) { const s = i / 6, w = K.W * (1 - Math.abs(s) ** 2.6 * .8); for (const l of [-1, 1]) c.barra([l * w * .35, -.32, s * K.L], [l * w * .95, 1.15 + .3 * s * s, s * K.L], .05, '#8d6a42'); } for (const l of [-1, 1]) c.barra([l * 1, 1.15, -2.6], [l * 1, 1.15, 2.6], .045, '#c1915a');
      o.por(c, x, y + .35, z, 0); for (const b of [-2.8, 0, 2.8]) o.caixa(1.6, .5, .22, PAU, x, y - .25, z + b); for (let i = 0; i < 8; i++) o.caixa(.26, .08, 4.4, TABUA[i % 3], x + t * (2.4 + (i % 3) * .3), y - .35 + (i / 3 | 0) * .1, z + 1.4); o.caixa(.8, .1, 2.2, '#a97b49', x - t * 2.6, y + .4, z - 3.6).geo(new T.CylinderGeometry(.18, .16, .3, 7), '#3a3230', x - t * 2.5, y + .62, z - 3.2);
      o.gente(x - t * 1.7, y - .45, z + 1.2, 3, false, { faz: 'martela', para: [x, z + 1.2], refugio: [x - t * 1.7, y - .45, z - 1.7] }).gente(x + t * 1.6, y - .45, z - 2, 0, false, { faz: 'martela', para: [x, z - 2], coberto: true }).gente(x - t * 1.9, y - .45, z - 4.2, 5, false, { faz: 'serra', para: [x - t * 2.6, z - 3.8], coberto: true }); }
    { const x = t * 10.6, z = 6.4; telheiro(o, x, y, z, 2.6, 5, ['#4f86b8', '#4579aa', '#5a93c4'], chao, 2.5); for (const b of [-1.4, 0, 1.4]) { o.caixa(1.2, .1, 1.1, '#e6ecec', x, y + .85, z + b).caixa(1, .8, .12, '#8b9699', x, y + .42, z + b); for (let k = 0; k < 4; k++) o.geo(new T.IcosahedronGeometry(.2, 0).scale(1.7, .4, .7), k % 2 ? '#9fb0b4' : '#b98f72', x - .3 + (k % 2) * .6, y + .95, z + b - .28 + (k >> 1) * .5); } o.gente(x + t * .95, y + .05, z - .7, 6, false, { faz: 'mesa', para: [x, z - .7], coberto: true }).gente(x - t * 1.1, y + .05, z + .9, 2, false, { faz: 'mesa', para: [x, z + .9], coberto: true }); for (let i = 0; i < 4; i++) o.caixa(.55, .4, .42, '#f4f0e6', x + t * .9, y + .25 + (i > 2 ? .42 : 0), z + 2.9 + (i % 3) * .5); } // desembarque do peixe
    C(17.4, 6.4, { cor: '#7fa8c9', porta: '#f4ead0', w: 4.8 }); C(17.2, 13, { cor: '#e9b949', porta: '#8d3f2b', teto: BARRO }); C(17.3, 19.6, { cor: '#d98aa0', porta: '#f4ead0' }); C(17, -20.4, { cor: '#9dbb6a', porta: '#7a3b22', teto: BARRO, w: 4.8 }); C(25.6, 9.6, { cor: '#f2ead6', porta: '#2f8f5f', teto: PALHA }, .1); C(25.8, -5.4, { cor: '#c9a0d0', porta: '#23558f' }, -.08);
    o.gente(t * 10, y + .05, -3, 1, false, { rota: [[t * 10, y + .05, -3], [t * 10, y + .05, 1.4]] }).gente(t * 10.6, y + .05, 16.4, 4, false, 'varre'); for (let i = 0; i < 4; i++) o.geo(new T.CylinderGeometry(.3, .3, .85, 9), i % 2 ? '#c8352b' : '#2f62c4', t * (10.9 + (i % 2) * .65), y + .47, -2.6 - (i >> 1) * .65);
  },
  roca(o, t, y, chao, tem) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: Math.max(.7, y - chao(t * x, z)), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 9, t * 11.4, -11, 11, y, chao).deck(t * 11.4, t * 19, -.9, .9, y, chao).degraus(t * 19, 0, y, chao(t * 21, 0), t, 1.5); C(15.4, 5.6, { cor: '#e2c48a', porta: '#2f62c4', teto: PALHA, w: 4.8 }); C(15.6, 12.4, { cor: '#8fb9d6', porta: '#c5301f', teto: ZINCO, w: 4 });
    forno(o, t * 15.6, y, -6.6, t, chao); { const x = t * 21, z = -7, c = chao(x, z); o.caixa(3, .5, .8, '#6d4a28', x, c + .5, z).geo(new T.CylinderGeometry(.3, .24, .3, 8), '#b98a45', x + 1.9, c + .15, z); for (let i = 0; i < 6; i++) o.geo(new T.IcosahedronGeometry(.13, 0).scale(.7, .7, 2.2).rotateY(i), i % 2 ? '#8a5f3c' : '#e8dcc0', x - 1.1 + i * .42, c + .8, z + (i % 2 - .5) * .3); } // cocho com mandioca de molho
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const x = t * (21.5 + i * 1.55), z = -1 + j * 1.5 + (i % 2) * .5, c = chao(x, z), h = .7 + ((i * 7 + j * 3) % 5) * .13; if (tem('casas') && i < 4 && j > 5) continue; o.poste(.03, h, '#8d7a5a', x, c - .1, z); for (let k = 0; k < 3; k++) { const a = k * 2.1 + i + j; o.geo(new T.ConeGeometry(.34, .12, 5).rotateX(.35).rotateY(a), (i + j + k) % 3 ? '#5c9a3e' : '#79b352', x + Math.sin(a) * .22, c + h + .02 + k * .07, z + Math.cos(a) * .22, .1); } } // o roçado de mandioca, em fileiras
    for (const [a, z] of [[23, -4.4], [28.5, -5.6], [33, -3.8], [30, 13.6]]) { const x = t * a, c = chao(x, z); o.geo(new T.CylinderGeometry(.3, .42, .6, 7), '#4a4038', x, c + .2, z); }
    o.gente(t * 24, chao(t * 24, 3) + .02, 2.8, 5, false, 'capina').gente(t * 27.6, chao(t * 27.6, 6.6) + .02, 6.4, 1, false, 'capina').gente(t * 10.2, y + .05, 3, 6, false, { rota: [[t * 10.2, y + .05, 3], [t * 10.2, y + .05, 6.4]] }); for (let i = 0; i < 5; i++) o.saco(t * (9.8 + (i % 2) * .62), y + .25 + (i > 3 ? .34 : 0), -4.4 + (i % 4 >> 1) * .7, '#e9dcc0'); o.canoinha(t * 5.4, Math.max(chao(t * 5.4, 7.4), .1) + .2, 7.4, -.3, '#2f8f7f');
  },
  boa(o, t, y, chao, tem) {
    const C = (x, z, op, g = 0) => o.por(casa({ esteio: y - chao(t * x, z), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g);
    o.deck(t * 9, t * 11.4, -17, 17, y, chao).deck(t * 11.4, t * 20, -1, 1, y, chao);
    C(23.5, 0, { w: 4.6, d: 7, h: 3.1, cor: '#fbf8ef', porta: '#2f78c8', teto: BARRO, varanda: 1 }); // capela
    { const x = t * 18.7, B = '#fbf8ef'; o.caixa(1.2, 5.4, 1.2, B, x + t * .4, y + 2.7, 3).geo(new T.ConeGeometry(1, 1.4, 4).rotateY(Math.PI / 4), '#2f78c8', x + t * .4, y + 6.1, 3).caixa(.08, .8, .08, '#6d4a28', x + t * .4, y + 7.1, 3).caixa(.08, .08, .45, '#6d4a28', x + t * .4, y + 7.25, 3); }
    C(15.6, 8, { cor: '#eab54a', porta: '#1f5fa8' }); C(15.8, 14.6, { cor: '#d77a61', porta: '#f4ead0', teto: PALHA }); C(15.7, -14.8, { cor: '#8cc0a8', porta: '#8d3f2b' });
    forno(o, t * 15, y, -7.6, t, chao);
    for (let i = 0; i < 9; i++) { const x = t * (23 + (i % 3) * 2.8), z = (i % 2 ? 1 : -1) * (9 + (i % 4) * 3.2); if (Math.abs(z) < 13 && tem('casas')) continue; o.bananeira(x, chao(x, z), z, .9 + i % 3 * .15); }
    o.gente(t * 10, y + .05, 5.2, 0, false, { para: [t * 10.6, 6.2] }).gente(t * 10.6, y + .05, 6.2, 5, false, { para: [t * 10, 5.2] }).gente(t * 10.2, y + .05, -12, 2, false, 'varre');
  },
};

// o que cada vila ganha quando cresce; enquanto a obra corre, aparece o canteiro no mesmo lugar

function crescer(id, o, t, y, chao, tem, faz) {
  const C = (x, z, op, g = 0) => o.por(casa({ esteio: Math.max(.6, y - chao(t * x, z)), escada: x > 20, ...op }), t * x, y, z, -t * Math.PI / 2 + g), em = (k, w = 4.4, d = 4.4) => { if (faz[k]) (NOVAS[id][k] || []).forEach(([x, z], i) => canteiro(o, t * x, y, z, w, d, faz[k] < 2, chao, i ? 0 : 1)); return tem(k); };
  const liga = (x0, x1, z0, z1) => o.deck(t * x0, t * x1, z0, z1, y, chao), posto = (x, z) => { C(x, z, { cor: '#fbfaf4', porta: '#2f8f7f', teto: ZINCO, w: 5, d: 4.6 }); const f = t * (x - 2.42); o.caixa(.08, .95, .3, '#2f9a5b', f, y + 2.05, z - 1.5).caixa(.08, .3, .95, '#2f9a5b', f, y + 2.05, z - 1.5).caixa(1.3, .12, .5, '#8d6a42', t * (x - 3.3), y + .5, z + 1.6).gente(t * (x - 3.3), y + .55, z + 1.6, 1, true, { coberto: true }).gente(t * (x - 3.4), y + .05, z + .5, 4, false, { faz: 'cuida', para: [t * (x - 3.3), z + 1.6], coberto: true }); sol(x + .4, z, 5, 2.3); const q = t * (x - 4.4), zz = z + 2.6; o.poste(.06, 2.6, '#e8e2d2', q, y, zz).caixa(.1, 1.1, 1.1, '#fbfaf4', q, y + 2.9, zz).caixa(.16, .82, .26, '#2f9a5b', q, y + 2.9, zz).caixa(.16, .26, .82, '#2f9a5b', q, y + 2.9, zz); }; // cruz verde na parede, banco de espera
  const sol = (x, z, w, h) => { const m = w / 2 + .55, alt = w * .3, a = Math.atan2(alt, m), d = m * .5; for (const q of [-.8, .8]) o.geo(new T.BoxGeometry(1.45, .07, 1.5).rotateX(a), '#22406b', t * x + q, y + h + alt * .5 + .2, z + d).geo(new T.BoxGeometry(1.51, .05, .06).rotateX(a), '#c9d3d6', t * x + q, y + h + alt * .5 + .23, z + d); }; // placa solar
  if (id === 'porto') {
    if (tem('feira') || faz.feira) liga(9, 12.4, 22, 28); if (em('feira', 3, 4.6)) [['#c5301f', '#fbf1d8'], ['#2f78c8', '#fbf1d8'], ['#2f9a5b', '#fbf1d8']].forEach((c, i) => { const z = 23.1 + i * 1.95, x = t * 11.1; for (const a of [-.85, .85]) for (const b of [-.8, .8]) o.poste(.04, 2.1, PAU, x + a, y, z + b); for (let k = 0; k < 5; k++) o.geo(new T.BoxGeometry(2.3, .06, .38).rotateZ(t * .2), c[k % 2], x, y + 2.25, z - .76 + k * .38); o.caixa(.8, .1, 1.5, '#a97b49', x - t * .2, y + .8, z).caixa(.7, .7, 1.4, '#8d6a42', x - t * .2, y + .4, z); for (let k = 0; k < 7; k++) o.geo(new T.IcosahedronGeometry(.13, 0), ['#d9c23a', '#d8342b', '#3f7d3a', '#e8a23b'][(k + i) % 4], x - t * .2 + (k % 2 - .5) * .35, y + .95, z - .55 + k * .18); o.gente(x + t * .6, y + .05, z, i * 2 + 1, false, { faz: 'mesa', para: [x, z], coberto: true }).gente(x - t * 1.3, y + .05, z + .3, i * 3 + 2, false, { para: [x, z], coberto: true }); });
    if (em('rua')) { C(26.4, -8, { cor: '#7fa8c9', porta: '#f4ead0', w: 4.2 }, .1); C(26.4, 25, { cor: '#e9b949', porta: '#8d3f2b', teto: BARRO, w: 4.4 }, -.1); }
  }
  if (id === 'sitio') {
    if (tem('galinheiro') || faz.galinheiro) { const x = t * 13.4, z = -7.6, c = chao(x, z); if (faz.galinheiro) canteiro(o, x, c + .5, z, 2.4, 2, false, chao, 1); else { for (const a of [-1.1, 1.1]) for (const b of [-.8, .8]) o.poste(.06, 2, PAU, x + a, c - .2, z + b); o.caixa(2.2, .9, 1.6, '#c98f52', x, c + 1.1, z).caixa(.5, .5, .05, '#2c2018', x + .4, c + 1.05, z + .81).geo(new T.BoxGeometry(.4, .05, 1.2).rotateX(.7), '#a97b49', x + .4, c + .45, z + 1.2); for (const l of [-1, 1]) o.geo(new T.BoxGeometry(1.5, .08, 2.1).rotateZ(-l * .4), PALHA[1], x + l * .66, c + 1.8, z); for (let i = 0; i < 9; i++) o.poste(.03, .8, '#c49a66', x - 2 + i * .5, c, z + 2.4); o.barra([x - 2, c + .6, z + 2.4], [x + 2, c + .6, z + 2.4], .025, '#c49a66'); } }
    if (tem('filho') || faz.filho) liga(11.2, 12.6, 1, 9); if (em('filho', 4, 4)) C(15.4, 7.6, { cor: '#e48a6a', porta: '#1f5fa8', w: 4, d: 4 });
    if (tem('agua') || faz.agua) { const x = t * 17.6, z = -4.4, c = chao(x, z); if (faz.agua) canteiro(o, x, c + .5, z, 1.8, 1.8, true, chao, 1); else { for (const a of [-.7, .7]) for (const b of [-.7, .7]) o.poste(.07, 4.8, PAU, x + a, c - .2, z + b); o.geo(new T.CylinderGeometry(.95, .85, 1.3, 12), '#2f78c8', x, c + 5.3, z).geo(new T.CylinderGeometry(.6, .98, .22, 12), '#3f8ad6', x, c + 6.05, z).geo(new T.BoxGeometry(1.5, .08, 1.3).rotateZ(t * .5), '#22406b', x - t * 1.5, c + 3.4, z).poste(.05, 3.4, '#9aa4a6', x - t * 1.5, c, z); } }
  }
  if (id === 'lago') {
    if (tem('gelo') || faz.gelo) liga(7.5, 10.6, 10, 15.4); if (em('gelo', 3.6, 3.6)) { C(12.6, 13.4, { cor: '#dfeef2', porta: '#2f78c8', w: 3.8, d: 3.6, varanda: .8 }); for (let i = 0; i < 5; i++) o.caixa(.5, .32, .36, i % 2 ? '#dff1f5' : '#c9e6ee', t * (9.3 + (i % 2) * .55), y + .22 + (i > 3 ? .32 : 0), 11.8 + (i % 4 >> 1) * .5); o.gente(t * 9.4, y + .05, 14.2, 6, false, { faz: 'carrega', rota: [[t * 9.4, y + .05, 14.2], [t * 8.4, y + .05, 14.2], [t * 8.4, y + .05, 11.2]] }); sol(12.8, 13.4, 3.8, 2.3); }
    if (tem('posto') || faz.posto) liga(7.5, 9.8, -16, -10); if (em('posto', 4.8, 4.6)) posto(13.2, -13.6);
    if (em('casa', 4, 4)) C(20.4, 3.6, { cor: '#d9c46a', porta: '#7a3b22', teto: PALHA, w: 4.2, d: 4.2, escada: true }, .12);
  }
  const caixaDagua = (x, z) => { const c = chao(x, z); if (faz.agua) canteiro(o, x, c + .5, z, 1.8, 1.8, true, chao, 1); else { for (const a of [-.7, .7]) for (const b of [-.7, .7]) o.poste(.07, 4.8, PAU, x + a, c - .2, z + b); o.geo(new T.CylinderGeometry(.95, .85, 1.3, 12), '#2f78c8', x, c + 5.3, z).geo(new T.CylinderGeometry(.6, .98, .22, 12), '#3f8ad6', x, c + 6.05, z).geo(new T.BoxGeometry(1.5, .08, 1.3).rotateZ(t * .5), '#22406b', x - t * 1.5, c + 3.4, z).poste(.05, 3.4, '#9aa4a6', x - t * 1.5, c, z); } };
  if (id === 'sumauma') {
    if (faz.camara) canteiro(o, t * 21.8, y, -7.4, 2.8, 3.4, false, chao, 1); else if (tem('camara')) { o.deck(t * 20.2, t * 23.4, -9.6, -5.2, y, chao).caixa(2.7, 2.5, 3.6, '#f1f5f4', t * 21.8, y + 1.3, -7.4).caixa(2.9, .14, 3.8, '#2f78c8', t * 21.8, y + 2.6, -7.4).caixa(.08, 1.9, 1.1, '#c3cdd0', t * 20.42, y + 1, -7.4); for (const q of [-.75, .75]) o.geo(new T.BoxGeometry(1.5, .08, 1.35).rotateZ(t * .42), '#22406b', t * 21.8, y + 3.1, -7.4 + q).caixa(.06, .7, .06, '#9aa4a6', t * 22.4, y + 2.95, -7.4 + q).caixa(.06, .3, .06, '#9aa4a6', t * 21.3, y + 2.75, -7.4 + q); }
    if (tem('posto') || faz.posto) liga(9, 11.4, 16, 22); if (em('posto', 4.8, 4.6)) posto(15.8, 19.4);
    if (em('casas', 4, 4)) { C(23.6, 6, { cor: '#f2d98a', porta: '#1f5fa8', w: 4.2, d: 4.4, escada: true }, .1); C(23.8, -21, { cor: '#9cc7d8', porta: '#8d3f2b', teto: BARRO, w: 4.2, d: 4.4, escada: true }, -.1); }
  }
  if (id === 'barra') {
    if (tem('mercado') || faz.mercado) liga(9, 12.4, 14, 20.6); if (em('mercado', 3, 5.6)) { telheiro(o, t * 10.8, y, 17.2, 3, 6, ZINCO, chao, 2.8); for (let i = 0; i < 4; i++) { const z = 15 + i * 1.45; o.caixa(1.3, .12, 1.1, '#f1f5f4', t * 10.9, y + .9, z).caixa(1.1, .85, .1, '#7fb7d6', t * 10.9, y + .45, z); for (let k = 0; k < 4; k++) o.geo(new T.IcosahedronGeometry(.18, 0).scale(1.8, .4, .7), k % 2 ? '#a9b8bc' : '#c58f6a', t * 10.9 - .3 + (k % 2) * .6, y + 1, z - .25 + (k >> 1) * .5); } o.gente(t * 9.6, y + .05, 15.6, 2, false, { para: [t * 10.9, 15.6], coberto: true }).gente(t * 9.7, y + .05, 18.3, 5, false, { para: [t * 10.9, 18], coberto: true }).gente(t * 12, y + .05, 17, 0, false, { faz: 'mesa', para: [t * 10.9, 17], coberto: true }); }
    if (tem('posto') || faz.posto) liga(9, 12, 21, 28.4); if (em('posto', 4.8, 4.6)) posto(17.2, 26);
    if (em('casas', 4, 4)) { C(25.8, 16.8, { cor: '#e48a6a', porta: '#23558f', w: 4.2, d: 4.4, escada: true }, .1); C(25.6, 23.4, { cor: '#8cc0a8', porta: '#8d3f2b', teto: BARRO, w: 4.2, d: 4.4, escada: true }); C(25.6, -15, { cor: '#f0e3c4', porta: '#2f78c8', w: 4.2, d: 4.4, escada: true }, -.1); }
  }
  if (id === 'roca') {
    if (tem('agua') || faz.agua) caixaDagua(t * 20.6, -12.4);
    if (tem('escola') || faz.escola) liga(9, 11.4, -18, -11); if (em('escola', 6, 4.6)) { C(15.8, -14.4, { cor: '#f0c23b', porta: '#2f78c8', teto: BARRO, w: 6, d: 4.6, h: 2.5, varanda: 1.8 }); for (let i = 0; i < 3; i++) o.gente(t * (10 + (i % 2) * .7), y + .05, -16.4 + i * 1.2, i * 2 + 3, false, crianca(t * 11, y + .05, -16.8, -11.8, i)); }
    if (em('casas', 4, 4)) C(23.6, 11.2, { cor: '#e79a6a', porta: '#2f7d5a', teto: PALHA, w: 4.4, d: 4.4, escada: true }, .08);
  }
  if (id === 'boa') {
    if (tem('posto') || faz.posto) liga(9, 11.4, 17, 23.6); if (em('posto', 4.8, 4.6)) posto(15.6, 21);
    if (tem('escola') || faz.escola) liga(9, 11.4, -25, -17); if (em('escola', 6.4, 4.8)) { C(16.4, -22.5, { cor: '#7fb7d6', porta: '#f0c23b', teto: BARRO, w: 7.2, d: 5, h: 2.6, varanda: 2 }); o.poste(.05, 5.6, '#e8e2d2', t * 10.6, y, -24.4).geo(new T.BoxGeometry(.05, .8, 1.3), '#2f9a5b', t * 10.6, y + 5, -23.7).geo(new T.BoxGeometry(.07, .4, .6), '#f0c23b', t * 10.6, y + 5, -23.7); for (let i = 0; i < 4; i++) o.gente(t * (10 + (i % 2) * .7), y + .05, -22.8 + i * 1.1, i * 2 + 1, false, crianca(t * 11.1, y + .05, -23, -18, i)); }
    if (em('casas', 4, 4)) { C(23.4, 9, { cor: '#e87f6a', porta: '#fbf8ef', w: 4.2, d: 4.4, escada: true }, .1); C(23.4, -8.6, { cor: '#b7d08a', porta: '#23558f', teto: PALHA, w: 4.2, d: 4.4, escada: true }, -.1); }
  }
}

// o que o mutirão deixa à mostra por uns dias: um largo de tábua nova na beira, com a mesa posta, a madeira ou o motor de luz
function mutirao(id, o, t, y, chao, arte) {
  const x0 = id === 'lago' ? 4.6 : 6.1, x = t * (x0 + 1.45), z = 5.6, NOVA = ['#e2bd7c', '#d8b06c', '#ecca8e'], CORES = ['#d8342b', '#f0c23b', '#2f78c8', '#fbf8ef', '#2f9a5b'];
  for (let i = 0; i < 11; i++) o.caixa(2.9, .11, .47, NOVA[i % 3], x, y + .02, z - 2.5 + i * .5); for (const a of [-1.35, 1.35]) for (const b of [-2.6, 0, 2.6]) { const c = chao(x + a, z + b), alto = b ? 3 : 0; o.poste(.09, y + alto - c + .3, PAU, x + a, c - .3, z + b); }
  const fio = (a, b, luz) => { const n = luz ? 6 : 9, p = q => [a[0] + (b[0] - a[0]) * q, a[1] - Math.sin(Math.PI * q) * .45, a[2] + (b[2] - a[2]) * q]; for (let i = 0; i < n; i++) { const u = p(i / n), w = p((i + 1) / n), m = p((i + .5) / n); o.barra(u, w, .02, '#4a3a2a'); luz ? o.geo(new T.IcosahedronGeometry(.13, 0), '#ffe08a', m[0], m[1] - .15, m[2]) : o.geo(new T.ConeGeometry(.19, .42, 4).scale(a[0] === b[0] ? .15 : 1, -1, a[0] === b[0] ? 1 : .15), CORES[i % 5], m[0], m[1] - .22, m[2]); } };
  const A = y + 3, L = arte === 'luz'; for (const a of [-1.35, 1.35]) fio([x + a, A, z - 2.6], [x + a, A, z + 2.6], L); for (const b of [-2.6, 2.6]) fio([x - 1.35, A, z + b], [x + 1.35, A, z + b], L);
  if (arte === 'mesa') { // mesa comprida, panelas, cuias e gente dos dois lados
    o.caixa(.95, .07, 3.8, '#fbf8ef', x, y + .82, z).caixa(.1, .8, .1, PAU, x, y + .42, z - 1.5).caixa(.1, .8, .1, PAU, x, y + .42, z + 1.5); for (let i = 0; i < 3; i++) o.geo(new T.CylinderGeometry(.24, .2, .24, 9), ['#8b9699', '#2c2c2c', '#b5573a'][i], x, y + .98, z - 1.2 + i * 1.2).geo(new T.CylinderGeometry(.2, .2, .03, 9), ['#f0dc9e', '#c9702e', '#e8d8a0'][i], x, y + 1.1, z - 1.2 + i * 1.2);
    for (let i = 0; i < 6; i++) o.geo(new T.CylinderGeometry(.12, .06, .07, 7), i % 2 ? '#6d4a28' : '#e8e2d2', x + (i % 2 ? .32 : -.32), y + .89, z - 1.55 + i * .62); for (let i = 0; i < 6; i++) Obra.prototype.gente.call(o, x + (i % 2 ? .85 : -.85), y + .07, z - 1.7 + i * .66, i * 3 + (id.length), false, i % 2 ? -Math.PI / 2 : Math.PI / 2, 'come');
  } else if (arte === 'madeira') { // pilha de tábuas, cavalete com serrote e quem veio ajudar
    for (let i = 0; i < 9; i++) o.caixa(.24, .09, 3, NOVA[i % 3], x - t * .85 + (i % 3 - 1) * .27, y + .14 + (i / 3 | 0) * .1, z + .6); for (const b of [-1.9, -.7]) o.barra([x + t * .2, y + .07, z + b], [x + t * .5, y + .8, z + b], .05, PAU).barra([x + t * .8, y + .07, z + b], [x + t * .5, y + .8, z + b], .05, PAU); o.caixa(.26, .08, 2.4, '#f0d49a', x + t * .5, y + .86, z - 1.2).caixa(.05, .2, .7, '#9aa4a6', x + t * .5, y + 1, z - .5).caixa(.08, .16, .2, '#c5301f', x + t * .5, y + 1.02, z - .1);
    o.gente(x + t * 1.1, y + .07, z - .6, 2, false, { faz: 'serra', para: [x + t * .5, z - .6] }).gente(x - t * .1, y + .07, z - 1.4, 7, false, { faz: 'mesa', para: [x + t * .5, z - 1.4] }).gente(x + t * .6, y + .07, z + 1.2, 5, false, { faz: 'martela', para: [x - t * .85, z + 1.2] }).gente(x + t * .3, y + .07, z + 2.2, 3, false);
  } else { // gerador, tambor de gasolina e a roda de conversa
    o.caixa(1.1, .7, .75, '#c5301f', x - t * .7, y + .5, z - 1.7).caixa(.5, .3, .5, '#3a4146', x - t * .7, y + 1, z - 1.7).geo(new T.CylinderGeometry(.06, .06, .8, 6), '#6b6660', x - t * 1.1, y + 1.2, z - 1.9).geo(new T.CylinderGeometry(.28, .28, .8, 9), '#2f62c4', x + t * .5, y + .47, z - 1.9); for (let i = 0; i < 5; i++) { const g = i * 1.2; o.caixa(.4, .3, .4, '#8d6a42', x + Math.sin(g) * .95, y + .22, z + .8 + Math.cos(g) * 1.1); Obra.prototype.gente.call(o, x + Math.sin(g) * .95, y + .37, z + .8 + Math.cos(g) * 1.1, i * 2 + 1, true, g + Math.PI); }
  }
}

// a base do jogador: cada obra comprada aparece no terreno
function telheiro(o, x, y, z, W, D, cores, chao, alt = 2.4) { for (const dx of [-W / 2, W / 2]) for (const dz of [-D / 2, D / 2]) { const c = chao(x + dx, z + dz); o.poste(.09, y + alt - c, PAU, x + dx, c, z + dz); } const n = Math.round(D / .55), L = W / 2 + .5; for (const l of [-1, 1]) for (let i = 0; i < n; i++) o.geo(new T.BoxGeometry(L / Math.cos(.4), .1, (D + .8) / n).rotateZ(-l * .4), cores[i % 3], x + l * L / 2, y + alt + .1 + L * .21, z - D / 2 - .4 + (D + .8) / n * (i + .5), .05); return o; }
// obra em andamento: esteios fincados, metade do assoalho na última etapa, madeira empilhada e dois ajudantes
function canteiro(o, x, y, z, w, d, fim, chao, gente = 1) {
  for (const a of [-1, 0, 1]) for (const b of [-1, 1]) { const X = x + a * w / 2, Z = z + b * d / 2, c = chao(X, Z) - .3; o.poste(.09, y + (fim ? 2.3 : .25 + (a + b & 1) * .5) - c, PAU, X, c, Z); }
  for (const b of [-1, 1]) o.barra([x - w / 2, y - .1, z + b * d / 2], [x + w / 2, y - .1, z + b * d / 2], .07, PAU);
  if (fim) { for (const b of [-1, 1]) o.barra([x - w / 2, y + 2.3, z + b * d / 2], [x + w / 2, y + 2.3, z + b * d / 2], .06, PAU); for (const a of [-1, 0, 1]) o.barra([x + a * w / 2, y + 2.3, z - d / 2], [x + a * w / 2, y + 3.1, z], .05, PAU).barra([x + a * w / 2, y + 2.3, z + d / 2], [x + a * w / 2, y + 3.1, z], .05, PAU); }
  const n = Math.round(d / .5); for (let i = 0; i < n * (fim ? 1 : .45); i++) o.caixa(w, .08, d / n * .88, TABUA[i % 3], x, y, z - d / 2 + d / n * (i + .5));
  for (let i = 0; i < 6; i++) o.caixa(.22, .09, 2.2, TABUA[i % 3], x + (i % 3 - 1) * .27, y + .1 + (i / 3 | 0) * .1, z - d * .16);
  if (gente) o.gente(x + w * .3, y + .05, z - d * .32, 3, false, { faz: 'martela', para: [x, z - d * .3] }).gente(x - w * .28, y + .05, z - d * .05, 7, false, { faz: 'serra', para: [x, z] });
}
function planoBase(o, t, y, chao, tem, faz) {
  if (faz.casa) canteiro(o, t * 15.6, y, 0, 5, 5, faz.casa < 2, chao); if (faz.deposito) canteiro(o, t * 15, y, -7.6, 4.4, 4.4, true, chao); if (faz.oficina) canteiro(o, t * 15.4, y, 8, 5.4, 4.6, faz.oficina < 2, chao);
  if (faz.tanque) { for (const a of [-.6, .6]) o.caixa(1.7, .5, .2, '#5b5148', t * 10.6, y + .3, 6.6 + a); o.geo(new T.CylinderGeometry(.16, .16, 2.4, 7).rotateZ(Math.PI / 2), '#9aa4a6', t * 10.8, y + .15, 4.8).gente(t * 9.7, y + .05, 5.4, 5, false, { faz: 'martela', para: [t * 10.6, 6] }).gente(t * 11.7, y + .05, 7.6, 2, false, { faz: 'carrega', rota: [[t * 11.7, y + .05, 7.6], [t * 11.7, y + .05, 3]] }); }
  if (faz.trapiche) { const v = VILA.base; for (let i = 0; i < (faz.trapiche < 2 ? 5 : 3); i++) for (const x of [.3, 2.1]) { const z = v.h + 2 + i * 3, c = chao(t * x, z) - .3; o.poste(.12, 2.6 - c, PAU, t * x, c, z); } }
  if (!tem('terreno')) { // só o mato, um toco e a tabuleta
    o.deck(t * 9, t * 10.6, -.9, .9, y, chao).geo(new T.CylinderGeometry(.5, .6, .6, 8), '#7d5e40', t * 13, chao(t * 13, 3) + .2, 3); o.canoinha(t * 7.4, chao(t * 7.4, 5) + .12, 5, .9, '#8f8574'); return; }
  o.deck(t * 9, t * 12.2, -9, 9, y, chao);
  if (tem('casa')) { o.por(casa({ esteio: y - chao(t * 15.4, 0), cor: '#e9c46a', porta: '#1f5fa8', teto: BARRO, w: 5.4, d: 5 }), t * 15.6, y, 0, -t * Math.PI / 2); o.poste(.04, 2.6, '#9aa4a6', t * 17, y + 3.2, 1.4).barra([t * 17, y + 5.6, .7], [t * 17, y + 5.6, 2.1], .03, '#9aa4a6').barra([t * 17, y + 5.2, .9], [t * 17, y + 5.2, 1.9], .03, '#9aa4a6'); }
  else if (!faz.casa) { o.deck(t * 12.2, t * 16.4, -2, 2, y, chao); telheiro(o, t * 14.3, y, 0, 4, 3.8, PALHA, chao); (o.redes ||= []).push([-1.7, 1.7, 1.5, 0, 3, t * 14.3, y, 0, 0]); o.caixa(.9, .5, .6, '#a97b49', t * 15.6, y + .3, 1.3).geo(new T.CylinderGeometry(.2, .16, .3, 7), '#6b6660', t * 15.6, y + .7, 1.3); }
  if (tem('deposito')) { o.por(casa({ esteio: y - chao(t * 15, -7.6), cor: '#c98f52', porta: '#7a3b22', teto: ZINCO, w: 4.4, d: 4.4, varanda: 1 }), t * 15, y, -7.6, -t * Math.PI / 2); for (let i = 0; i < 5; i++) o.saco(t * (10.7 + (i % 2) * .62), y + .25 + (i > 3 ? .32 : 0), -8.3 + (i % 4 >> 1) * .7, i % 2 ? '#e9dcc0' : '#d8c49a'); o.caixa(.7, .5, .7, '#b98a55', t * 11.5, y + .3, -6.4).caixa(.6, .45, .6, '#a97b49', t * 11.5, y + .78, -6.4); }
  if (tem('tanque')) { const x = t * 10.6, z = 6.6; for (const a of [-.6, .6]) o.caixa(1.7, .5, .2, '#5b5148', x, y + .3, z + a); o.geo(new T.CylinderGeometry(.75, .75, 2.4, 12).rotateX(Math.PI / 2), '#e8743b', x, y + 1.25, z).geo(new T.CylinderGeometry(.77, .77, .3, 12).rotateX(Math.PI / 2), '#f7efe0', x, y + 1.25, z).geo(new T.CylinderGeometry(.16, .16, .3, 7), '#5b5148', x, y + 2.05, z); for (let i = 0; i < 3; i++) o.geo(new T.TorusGeometry(.3 - i * .03, .05, 5, 10).rotateX(Math.PI / 2), '#2b2b2b', t * 9.6, y + .12 + i * .09, 4.7); o.caixa(.4, 1.1, .35, '#c5301f', t * 9.6, y + .6, 5.6).caixa(.28, .25, .37, '#f7efe0', t * 9.6, y + .85, 5.6); }
  if (tem('oficina')) { const x = t * 15.4, z = 8; o.deck(x - 2.7, x + 2.7, z - 2.3, z + 2.3, y, chao); telheiro(o, x, y, z, 5.2, 4.4, ZINCO, chao, 2.6); o.caixa(.8, .12, 3, '#a97b49', x + t * 2, y + 1, z).caixa(.1, .9, .1, PAU, x + t * 2, y + .5, z - 1.3).caixa(.1, .9, .1, PAU, x + t * 2, y + .5, z + 1.3); // bancada, motor no cavalete, casco emborcado
    o.caixa(.5, .45, .6, '#c5301f', x - t * .3, y + 1.15, z - 1.2).caixa(.16, .9, .2, '#3a4146', x - t * .3, y + .5, z - 1.2).barra([x - t * .3, y + 1.1, z - 1], [x - t * .3, y + 1, z + .5], .03, '#2b2b2b'); for (const [a, b, c] of [[0, .3, '#2f78c8'], [.1, .9, '#e0b43a'], [-.1, -.5, '#9aa4a6'], [0, -1, '#c5301f']]) o.caixa(.25, .16, .3, c, x + t * 2 + a, y + 1.14, z + b);
    const c = new Obra(), K = { L: 1.9, W: .42, e: 2.4, k: .5, bico: 0 }; c.casco(K, { topo: s => .3 + .14 * s * s, fundo: () => -.05, piso: () => .05, faixa: .08, borda: .06, S: 10, cores: ['#2f9a5b', '#f1e6cf', '#5a3d28', '#2f9a5b', '#8a5a3a', '#7a4e30'] }); for (const g of c.l) g.rotateZ(Math.PI); o.por(c, x - t * 1.2, y + .75, z + 1.2, Math.PI / 2 + .1); for (let i = 0; i < 3; i++) o.geo(new T.TorusGeometry(.32, .12, 5, 9).rotateX(Math.PI / 2), '#23211f', x - t * 2.1, y + .15 + i * .22, z - 1.6); }
}

function placa(nome) { // tabuleta com o nome, legível da água
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const pinta = () => { x.fillStyle = '#fbf1d8'; x.fillRect(0, 0, 512, 96); x.strokeStyle = '#17559c'; x.lineWidth = 10; x.strokeRect(5, 5, 502, 86); x.fillStyle = '#c5301f'; x.font = '700 60px "Oleo Script", cursive'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(nome, 256, 52, 470); tex.needsUpdate = true; }; pinta(); document.fonts?.load?.('700 60px "Oleo Script"').then(pinta, () => { });
  const m = new T.Mesh(new T.PlaneGeometry(4.6, .86), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); m.nome = n => { nome = n; pinta(); }; return m;
}
export function figura(i, senta, mais) { const o = new Obra(); o.gente(0, 0, 0, i, senta, 0, mais); return o.fim(); }
const crianca = (x, y, z0, z1, i) => ({ faz: 'brinca', k: .74, dia: true, rota: i === 1 ? [[x, y, (z0 + z1) / 2], [x, y, z1], [x, y, z0]] : undefined, vel: 2.4 }); // uma corre, as outras pulam no lugar

export function casario(rio) {
  const g = new T.Group(), vilas = {}, fixos = [];
  for (const id in VILA) {
    const v = VILA[id], t = v.terra, G = new T.Group(); G.position.set(v.x, 0, v.z); G.rotation.y = v.yaw; g.add(G); const chao = (a, b) => rio.chao(...v.mundo(a, b)), Y = 3.9;
    let obras = null; const montar = (tem, faz = {}, arte = '') => { if (obras) { G.remove(obras); obras.traverse(m => m.geometry?.dispose()); } const o = new Lugar(), mole = new Mole(); obras = new T.Group(); id === 'base' ? planoBase(o, t, Y, chao, tem, faz) : (PLANO[id](o, t, Y, chao, k => tem(k) || !!faz[k]), crescer(id, o, t, Y, chao, tem, faz)); if (arte) mutirao(id, o, t, Y, chao, arte); if (id === 'porto' || id === 'barra') o.povo?.filter(q => !q.faz && !q.coberto).forEach((q, k) => { if (k % 2 === 0) q.abrigo = 'sombrinha'; }); miudos(id, o, mole, t, Y, chao, o.redes || [], tem); obras.add(o.fim()); if (mole.l.length) obras.add(mole.fim()); G.add(obras); }; montar(() => false);
    const f = new Obra(), h = v.h, B = { porto: '#d8342b', sitio: '#2f78c8', lago: '#f0c23b', boa: '#2f9a5b', base: '#8d4a8f', sumauma: '#e8743b', barra: '#1c8a7a', roca: '#e87fb5' }[id]; // flutuante
    for (const x of [-1.7, 0, 1.7]) f.geo(new T.CylinderGeometry(.5, .5, h * 2, 8).rotateX(Math.PI / 2), '#6b4a2c', x, -.1, 0, .06); for (let i = 0, n = Math.round(h * 2 / .55); i < n; i++) f.caixa(LARG * 2, .12, h * 2 / n * .94, TABUA[i % 3], 0, .42, -h + h * 2 / n * (i + .5));
    for (const z of [-h + .9, 0, h - .9]) f.pneu(-t * 2.62, .1, z, .34); for (const z of [-h + .35, h - .35]) f.poste(.13, .75, '#e0b43a', -t * 2.1, .42, z).geo(new T.CylinderGeometry(.2, .2, .1, 7), '#e0b43a', -t * 2.1, 1.17, z); for (const z of [-h + 1.05, h - 2.4]) for (let i = 0; i < 4; i++) f.geo(new T.TorusGeometry(.34 - i * .035, .055, 5, 11).rotateX(Math.PI / 2), i % 2 ? '#d9bd80' : '#ecd9a6', t * 1.5, .53 + i * .085, z); // cabeços e rolos de corda
    const tz = id === 'porto' ? 2.6 : 1.8; for (const z of [-tz, tz]) for (const x of [-.9, 1.9]) f.poste(.07, 2.5, PAU, t * x, .45, z); for (let i = 0, n = 8; i < n; i++) f.geo(new T.BoxGeometry(3.9, .09, tz * 2.4 / n).rotateZ(-t * .16), (id === 'porto' ? BARRO : PALHA)[i % 3], t * .5, 3.05, -tz * 1.2 + tz * 2.4 / n * (i + .5), .05);
    f.caixa(.5, .08, tz * 1.6, '#c98f52', t * 1.75, .92, 0).poste(.07, 6.4, '#efe7d2', -t * 1.9, .4, h - 1).geo(new T.BoxGeometry(.05, .85, 1.5), B, -t * 1.9, 6.3, h - 1.8);
    const flut = f.fim(), p = placa(v.n); p.position.set(-t * 1.72, 3.42, 0); p.rotation.set(0, -t * Math.PI / 2, 0); flut.add(p); G.add(flut);
    const fila = []; for (let i = 0; i < 5; i++) { const zi = -h + 1.6 + i * Math.min(1.3, (h * 2 - 3.4) / 4), xi = -t * (.4 + (i % 2) * .7), seca = Math.abs(zi) < tz * 1.1, sua = i === 1 || i === 3 && id === 'porto', q = figura(i * 3 + t + 2, false, { fila: true, coberto: seca, abrigo: sua ? 'sombrinha' : undefined, refugio: seca || sua ? undefined : [t * ([-1.5, -.7, 0, .7, 1.5][i] - zi), 0, -t * (t * (i % 2 ? .9 : .3) - xi)], par: [t * (i % 2 ? -1 : 1) * 1.1, 0] }); q.position.set(-t * (.4 + (i % 2) * .7), .48, -h + 1.6 + i * Math.min(1.3, (h * 2 - 3.4) / 4)); q.rotation.y = -t * Math.PI / 2; flut.add(q); fila.push(q); }
    const xb = t * (id === 'lago' ? 7.6 : 9.1), pr = new Obra(); for (let i = 0; i < 12; i++) pr.caixa(1 / 12 * .92, .1, 1.5, TABUA[i % 3], (i + .5) / 12, 0, 0); for (const z of [-.75, .75]) pr.caixa(1, .1, .1, PAU, .5, .1, z); const prancha = pr.fim(); G.add(prancha);
    const doca = { ...v.doca }; fixos.push(doca); for (const a of { base: [], porto: [[18, -8.5], [16, 6.5], [16, 13], [16.5, 19.5], [16.5, -18.6]], sitio: [[15.6, 0]], lago: [[13.6, -7.4], [13.8, 0], [13.5, 7.6]], boa: [[23.5, 0], [15.6, 8], [15.8, 14.6], [15.7, -14.8], [15, -7.6]], sumauma: [[16.4, -7.4], [16, 5.8], [15.8, 12.6], [23.6, -14.6], [15.7, -17]], barra: [[16.4, -13], [16.4, -7.5], [17.4, 6.4], [17.2, 13], [17.3, 19.6], [17, -20.4], [25.6, 9.6], [25.8, -5.4]], roca: [[15.4, 5.6], [15.6, 12.4], [15.6, -6.6]] }[id]) { const [x, z] = v.mundo(t * a[0], a[1]); fixos.push({ ax: x, az: z, bx: x, bz: z, r: 2.6, topo: 20, casa: 1 }); }
    const novas = []; for (const k in NOVAS[id] || {}) for (const a of NOVAS[id][k]) { const [x, z] = v.mundo(t * a[0], a[1]), o = { ax: x, az: z, bx: x, bz: z, r: 2.6, topo: -99, casa: 1, k }; novas.push(o); fixos.push(o); }
    let marca = ''; const crescerPara = (feitas, faz, arte = '') => { const m = feitas.join() + '|' + JSON.stringify(faz) + arte; if (m === marca) return; marca = m; montar(k => feitas.includes(k), faz, arte); for (const o of novas) o.topo = feitas.includes(o.k) ? 20 : -99; };
    vilas[id] = { G, montar, crescerPara, placa: p, v, flut, prancha, xb, Y, fila, doca, chao: Math.max(chao(0, 0), chao(-t * 2, 0)) };
  }
 
  // sumaúma e castanheiras
  const mm = matMata('.002'), M4 = new T.Matrix4(); for (const [id, tipo, l] of [['sumauma', 'sumauma', [[31, 4.5, 1]]], ['roca', 'castanheira', [[27.5, -10.5, 1], [35.5, -7, 1.12], [37.5, 15, .95]]]]) { const v = VILA[id], im = new T.InstancedMesh(arvorona(tipo), mm, l.length); l.forEach(([a, b, e], i) => { const [x, z] = v.mundo(v.terra * a, b); im.setMatrixAt(i, M4.makeRotationY(i * 2 + 1).scale(new T.Vector3(e, e, e)).setPosition(x, rio.chao(x, z), z)); fixos.push({ ax: x, az: z, bx: x, bz: z, r: tipo === 'sumauma' ? 1.4 : .7, topo: 20, arv: 1 }); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); g.add(im); }
  // o comércio flutuante de Barra Grande: uma casa que vende de tudo e sobe com o rio
  const vf = VILA.barra, loja = new T.Group(), [lx, lz] = vf.mundo(-vf.terra * 1.5, -vf.h - 9.5); { const o = new Lugar(), t = vf.terra; for (const x of [-2.2, -.75, .75, 2.2]) o.geo(new T.CylinderGeometry(.55, .55, 9, 8).rotateX(Math.PI / 2), '#6b4a2c', x, -.1, 0, .06); for (let i = 0; i < 16; i++) o.caixa(5.6, .12, 9 / 16 * .94, TABUA[i % 3], 0, .46, -4.5 + 9 / 16 * (i + .5)); o.por(casa({ w: 4.2, d: 4.6, h: 2.2, cor: '#1c8a7a', porta: '#f0c23b', teto: ZINCO, esteio: .1, varanda: 2 }), t * .4, .55, .2, -t * Math.PI / 2);
    for (let i = 0; i < 6; i++) o.caixa(.55, .42, .5, ['#d8342b', '#f0c23b', '#2f78c8'][i % 3], -t * 2.1, .75 + (i > 3 ? .42 : 0), -3.6 + (i % 4) * .58); for (let i = 0; i < 3; i++) o.geo(new T.CylinderGeometry(.18, .18, .6, 8), '#4f86b8', -t * 2.3, .82, 3 + i * .42); o.banana(-t * 2, 1, 1.9).gente(-t * 2, .5, .8, 4, false).gente(-t * .6, .5, 4.1, 1, false, 'varre'); o.pneu(-t * 2.85, .1, -2.4, .34).pneu(-t * 2.85, .1, 2.4, .34); loja.add(o.fim()); loja.position.set(lx, 0, lz); loja.rotation.y = vf.yaw; g.add(loja); const a = vf.mundo(-vf.terra * 1.5, -vf.h - 6.6), b = vf.mundo(-vf.terra * 1.5, -vf.h - 12.4); fixos.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], r: 2.8, topo: 20 }); } const chaoLoja = rio.chao(lx, lz);
  // o trapiche da base e os barcos amarrados nele
  const B = vilas.base, vb = B.v, tb = vb.terra, pier = new T.Group(); B.G.add(pier); { const f = new Obra(), n = 26, L = 15; for (const x of [-.6, .6]) f.geo(new T.CylinderGeometry(.38, .38, L, 7).rotateX(Math.PI / 2), '#6b4a2c', x, -.1, 0, .06); for (let i = 0; i < n; i++) f.caixa(1.9, .1, L / n * .93, TABUA[i % 3], 0, .34, -L / 2 + L / n * (i + .5)); for (const z of [-6.6, -2.2, 2.2, 6.6]) for (const x of [-.8, .8]) f.poste(.1, .6, '#e0b43a', x, .34, z); pier.add(f.fim()); pier.position.set(tb * 1.2, 0, vb.h + 8); }
  const [pa, pb] = [vb.mundo(tb * 1.2, vb.h + 1.6), vb.mundo(tb * 1.2, vb.h + 14.4)], fp = { ax: pa[0], az: pa[1], bx: pb[0], bz: pb[1], r: 1.1, topo: -99 }; fixos.push(fp); const vagas = []; let marca = '';
  const noPier = {}; for (const id in VAGA) { const [l, z] = VAGA[id], K = FROTA[id], a = tb * 1.2 - tb * l * (1.05 + K.W), p = vb.mundo(a, vb.h + 8 + z - K.meio), q = vb.mundo(a, vb.h + 8 + z + K.meio); fixos.push(noPier[id] = { ax: p[0], az: p[1], bx: q[0], bz: q[1], r: K.raio, topo: -99 }); } // o casco dos barcos do trapiche
  function base(tem, meus, usando, nome, faz = {}) { // chamado quando algo muda; monta tudo de novo só se preciso
    const m = [nome, ...['terreno', 'deposito', 'tanque', 'oficina', 'trapiche', 'casa'].filter(tem), ...Object.entries(faz).map(e => e.join('')), '|', ...meus, usando].join(); if (m === marca) return false; const so = marca.split(',|,')[0] !== m.split(',|,')[0]; marca = m; if (so) { B.montar(tem, faz); B.placa.nome(nome); }
    pier.visible = tem('trapiche'); fp.topo = pier.visible ? 20 : -99; for (const id in noPier) noPier[id].topo = pier.visible && meus.includes(id) && id !== usando ? 20 : -99; for (const q of vagas.splice(0)) { pier.remove(q); q.traverse(x => x.geometry?.dispose()); } if (pier.visible) for (const id of meus) { if (id === usando || !VAGA[id]) continue; const q = construir(id, FROTA[id]), [l, z] = VAGA[id]; q.userData.homem.barco.visible = false; if (q.userData.motor) q.userData.motor.rotation.x = .5; q.position.set(-tb * l * (1.05 + FROTA[id].W), 0, z); q.userData.K = FROTA[id]; vagas.push(q); pier.add(q); for (const s of [-1, 1]) { const M = new Mole(); M.cordel([-tb * l * .8, .8, z + s * 2.2], [-tb * l * (1.05 + FROTA[id].W * 1.1), FROTA[id].borda + .1, z + s * FROTA[id].L * .7], .25, .04); const c = M.fim(); vagas.push(c); pier.add(c); } }
    return true;
  }
  base(() => false, [], '', 'Vende-se');
  return { g, vilas, fixos, base, atualizar(tempo, nivel) { if (pier.visible) { const y = Math.max(nivel, rio.chao(...vb.mundo(tb * 1.2, vb.h + 8)) + .4); const E = rio.esteira, [px, pz] = vb.mundo(tb * 1.2, vb.h + 8); pier.position.y = y + Math.sin(tempo * .8) * .02 + E.altura(px, pz) * .35; for (const q of vagas) if (q.userData.K) { const l = tb * 1.2 + q.position.x, B = E.balanco(...vb.mundo(l, vb.h + 8 + q.position.z), vb.yaw, q.userData.K.L, q.userData.K.W); q.position.y = Math.sin(tempo * 1.1 + q.position.z) * .03 + B[0]; q.rotation.x = B[1]; q.rotation.z = Math.sin(tempo * 1.3 + q.position.z) * .025 + B[2]; } }
    loja.position.y = Math.max(nivel, chaoLoja + .5) + Math.sin(tempo * .85 + 2) * .03; loja.rotation.z = Math.sin(tempo * .75) * .008;
    for (const id in vilas) { const k = vilas[id], boia = nivel > k.chao + .45, B = boia ? rio.esteira.balanco(k.v.x, k.v.z, k.v.yaw, k.v.h, LARG) : [0, 0, 0], y = Math.max(nivel, k.chao + .45) + Math.sin(tempo * .9 + k.v.z) * .025 + B[0] * .5; k.flut.position.y = y; k.flut.rotation.x = B[1] * .25; k.flut.rotation.z = Math.sin(tempo * .7 + k.v.z) * .006 + B[2] * .3;
      const xa = k.v.terra * 1.9, ya = y + .5, dx = k.xb - xa, dy = k.Y - ya; k.prancha.position.set(xa, ya, 0); k.prancha.rotation.z = Math.atan2(dy, dx); k.prancha.scale.x = Math.hypot(dx, dy); }
  } };
}

// O que se vê a bordo: sacas e passageiros do jogo, por cima do barco que já existe
const SENTA = { montaria: { p: [[0, .24, 1.1]], s: [[0, .24, .45], [.02, .24, -.3], [0, .5, .08]] },
  rabeta: { p: [[0, .3, 0], [0, .3, 1.4], [-.02, .3, -1.35]], s: [[-.2, .28, -.62], [.2, .28, -.62], [0, .52, -.6], [.02, .3, 2.55], [-.18, .3, 1.95], [.05, .6, .7]] },
  voadeira: { c: [0, 1, 2, 3], p: [[.34, .37, -.15], [-.32, .37, .75], [-.32, .37, -1.05], [.34, .37, -1.05]], s: [[-.3, .62, 1.75], [.3, .62, 1.75], [0, .66, 2.15]] },
  batelao: { cai: [.38, .38, .38, .38], p: [[-.5, .6, 2.3], [.5, .6, 2.3], [-.5, .6, .4], [.5, .6, .4]], s: [[-.55, .5, 1.75], [.1, .5, 1.75], [.65, .5, 1.75], [-.2, .82, 1.75], [.4, .82, 1.75], [-.5, .55, 3], [0, .55, 3], [-.25, .85, 3]] },
  linha: { c: [0, 1], cai: [undefined, undefined, .15, .12], p: [[-1, .95, 1.2], [1, .95, .8], [-.6, 1.2, 4.3], [.7, 1.2, 4.6]], s: [[-.8, 1.35, 4.6], [-.2, 1.35, 4.8], [.45, 1.4, 5.1], [-.5, 1.65, 4.7], [.1, 1.68, 4.95]] },
  recreio: { c: [0, 1], cai: [undefined, undefined, 0, 0], p: [[-1.4, 1.75, 7.4], [1.4, 1.75, 7.4], [-1.2, 6.15, -2], [.4, 6.15, -3.4]], s: [[-1, 2.05, 8], [-.3, 2.05, 8.1], [.4, 2.05, 8], [1.1, 2.05, 7.9], [-.6, 2.4, 8], [.1, 2.4, 8.05], [.8, 2.4, 8]] } };
const COR = { rancho: '#d9b26a', gasolina: '#c8352b', gelo: '#dff1f5', material: '#a9a39a', peixe: '#8fa9b3', melancia: '#3f7d3a', farinha: '#f3e7c4', mandioca: '#8a5a3c', banana: '#d9c23a', castanha: '#7a4a2a', frete: '#cdbb95' };
// as melhorias aparecem em peças pequenas, sem mexer no desenho do barco
function pecas(id, tem, S) {
  const K = FROTA[id], g = K.L > 5 ? 1.5 : K.L > 4 ? 1.2 : 1, o = new Obra(), b = K.borda, lado = (z, q = 1) => meiaBoca(K, z / K.L) * q;
  if (tem.includes('radio')) { const z = K.L * .72, h = .5 * g; o.poste(.035 * g, h, '#6b6660', 0, b, z).geo(new T.CylinderGeometry(.13 * g, .09 * g, .17 * g, 9).rotateX(Math.PI / 2), '#2c3338', 0, b + h, z + .03).geo(new T.CylinderGeometry(.11 * g, .11 * g, .03, 9).rotateX(Math.PI / 2), '#fff3c0', 0, b + h, z + .13 * g).poste(.012 * g, 1.1 * g, '#dfe5e6', lado(-K.L * .6, .8), b, -K.L * .6); }
  if (tem.includes('tanque')) { const z = -K.L * .62, x = -lado(z, .5); o.caixa(.24 * g, .34 * g, .36 * g, '#c8352b', x, b * .55 + .17 * g, z).caixa(.07 * g, .07 * g, .22 * g, '#8f2118', x, b * .55 + .37 * g, z).geo(new T.CylinderGeometry(.035 * g, .035 * g, .06 * g, 6), '#f0c23b', x, b * .55 + .37 * g, z + .13 * g); }
  if (tem.includes('motor')) { const z = -K.L * .78, x = lado(z, .7); o.geo(new T.CylinderGeometry(.045 * g, .045 * g, .5 * g, 7), '#9aa4a6', x, b + .16 * g, z).geo(new T.CylinderGeometry(.065 * g, .05 * g, .08 * g, 7), '#3a4146', x, b + .43 * g, z); }
  if (tem.includes('casco')) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z0 = K.L * (.25 + i * .12), z1 = K.L * (.25 + (i + 1) * .12), x0 = s * (lado(z0, .985) + .02), x1 = s * (lado(z1, .985) + .02), L = Math.hypot(x1 - x0, z1 - z0); o.geo(new T.BoxGeometry(.04, .12 * g, L * .94).rotateY(Math.atan2(x1 - x0, z1 - z0)), i % 2 ? '#aab4b6' : '#c3cbcc', (x0 + x1) / 2, b * .84, (z0 + z1) / 2); }
  if (tem.includes('caixote')) { const z = K.L * .3; o.caixa(.5 * g, .3 * g, .36 * g, '#f0c23b', 0, b * .55 + .15 * g, z).caixa(.52 * g, .05 * g, .38 * g, '#2c3338', 0, b * .55 + .32 * g, z).caixa(.14 * g, .05 * g, .05 * g, '#dfe5e6', 0, b * .55 + .37 * g, z); }
  if (tem.includes('conforto')) S.p.forEach(([x, y, z], i) => o.caixa(.42, .09, .4, ['#d8342b', '#2f78c8', '#f0c23b', '#2f9a5b'][i % 4], x, y + .02, z));
  return o.l;
}
export function baliza() { // marca o ponto de trabalho dos cientistas: boia amarela com bandeirola, e a luz de cima para a noite
  const o = new Obra(); o.geo(new T.CylinderGeometry(.5, .42, .4, 10), '#f0b62e', 0, .1, 0).geo(new T.TorusGeometry(.5, .06, 5, 12).rotateX(Math.PI / 2), '#c5301f', 0, .16, 0).poste(.05, 2, '#fbf1d8', 0, .2, 0).geo(new T.BoxGeometry(.03, .34, .62), '#c5301f', 0, 1.8, .33);
  const g = new T.Group(); g.add(o.fim ? o.fim() : new T.Mesh(juntar(o.l), mat({ side: T.DoubleSide }))); const luz = new T.Mesh(new T.IcosahedronGeometry(.12, 1), new T.MeshBasicMaterial({ color: '#ffe9a0', toneMapped: false })); luz.position.y = 2.3; g.add(luz); g.visible = false; return g;
}
export class Bordo {
  constructor() { this.g = new T.Group(); this.g.name = 'povo'; this.m = mat(); }
  mostrar(id, carga, fretes, gente, cap, tem = [], quem = []) {
    for (const c of [...this.g.children]) { this.g.remove(c); c.traverse(m => m.geometry?.dispose()); } const S = SENTA[id]; if (!S) return;
    const l = []; let tot = fretes; for (const k in carga) tot += carga[k].q; const n = tot ? Math.max(1, Math.round(tot / cap * S.s.length)) : 0, tipos = Object.entries(carga).flatMap(([k, c]) => Array(Math.max(1, Math.round(c.q / tot * n))).fill(k)); while (tipos.length < n) tipos.push('frete');
    for (let i = 0; i < n; i++) { const [x, y, z] = S.s[i], k = tipos[i], q = k === 'gasolina' ? new T.CylinderGeometry(.17, .17, .44, 8) : k === 'gelo' ? new T.BoxGeometry(.46, .32, .36) : k === 'melancia' ? new T.IcosahedronGeometry(.23, 1).scale(1, .9, 1.25) : k === 'material' ? new T.BoxGeometry(.56, .2, .42) : new T.IcosahedronGeometry(.3, 1).scale(1.05, .62, .8); l.push(pintar(q.translate(x, y, z), COR[k], .05)); }
    if (tem.length) l.push(...pecas(id, tem, S)); if (l.length) { const m = new T.Mesh(juntar(l), this.m); m.castShadow = true; this.g.add(m); }
    if (gente) { const o = new Obra(); S.p.slice(0, gente).forEach(([x, y, z], i) => o.gente(x, y, z, i * 2 + 1, true, 0, { tipo: quem[i] || '', abrigo: quem[i] === 'passeio' && i % 2 === 0 ? 'sombrinha' : undefined, coberto: S.c?.includes(i), teto: id === 'voadeira' ? .86 : 0, cai: S.cai?.[i] })); const f = o.fim(); f.userData.povo.solto = true; this.g.add(f); }
  }
}
