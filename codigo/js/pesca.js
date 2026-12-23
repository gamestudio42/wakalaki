// A pescaria: linha de mão ou caniço, com o barco parado. Regras, peixes e a tela onde se pesca.
// É pesca de subsistência: o que se pega é comida, sua ou da vila, e nunca carga para vender.
// As formas são do jogo, sem grafismo de nenhum povo. Só a ferramenta aparece, como no reparo.
import { defeso } from './economia.js';
import { fig } from './figuras.js';
import { ico } from './icones.js';
import { luarDe, relogio, diaDe, LUAS } from './calendario.js';
import { centro, meiaLarg, distAfluente, distIgarape, LAGO, CABECEIRA } from './rio.js';

// ---------- as regras de verdade (fontes no GDD, parte 9) ----------
export const COTA = 5, MINIMO = { surubim: 80 }; // 5 kg ou um exemplar por dia, para a família
const LONGE = 200, VEDADO = [ // corredeira e boca de rio: ninguém pesca a menos de 200 m
  { x: centro(962), z: 962, n: 'do pedral' }, { x: CABECEIRA.x, z: CABECEIRA.z, n: 'da corredeira do Garças' }, { x: -20, z: 3240, n: 'da boca do Garças' }];
export const vedado = (x, z) => VEDADO.find(v => Math.hypot(v.x - x, v.z - z) < LONGE) || null;

// min e max em cm; c: peso em kg = c × (metros)³. isca, hora e lugar valem como peso no sorteio; defeso: não se leva de 15/11 a 15/3
const P_ = (n, min, max, c, o) => ({ n, min, max, c, forca: 1, hora: {}, fase: {}, ...o });
export const PEIXES = {
  sardinha: P_('Sardinha', 13, 24, 11, { m: 'a', forca: .8, onde: { beira: 4, mata: 4, lago: 3, escura: 3, canal: 1 }, isca: { fruta: 3, minhoca: 3 }, hora: { lusco: 1.5, noite: .3 }, d: 'Anda em cardume, bem na flor da água.' }),
  pacu: P_('Pacu', 14, 29, 22, { m: 'o', onde: { mata: 6, beira: 2, escura: 3, lago: 2 }, isca: { fruta: 5, minhoca: .6 }, hora: { noite: .4 }, fase: { cheia: 1.6 }, d: 'Na cheia, espera a fruta cair na mata alagada.' }),
  piau: P_('Piau', 17, 38, 14, { m: 'o', onde: { beira: 4, mata: 3, escura: 3, lago: 1, canal: 1 }, isca: { minhoca: 4, fruta: 2 }, hora: { noite: .4, lusco: 1.4 }, d: 'Belisca muito antes de levar.', belisca: 2 }),
  acara: P_('Acará', 11, 26, 22, { m: 'o', forca: .9, onde: { lago: 5, beira: 1.5, mata: 2, escura: 3 }, isca: { minhoca: 4, fruta: 1 }, hora: { noite: .2 }, d: 'Gosta de água parada, perto de galho.' }),
  piranha: P_('Piranha', 15, 30, 25, { m: 'a', forca: 1.2, onde: { lago: 4, beira: 2, mata: 2, escura: 2, canal: 1 }, isca: { peixe: 5, minhoca: .7 }, hora: { noite: .5 }, fase: { seca: 1.6 }, d: 'Na seca, fica toda junta nos lagos.' }),
  mandi: P_('Mandi', 16, 34, 10, { m: 'o', onde: { canal: 4, beira: 3, lago: 1, escura: 1 }, isca: { minhoca: 5, peixe: 1 }, hora: { noite: 3, dia: .5 }, noturno: 1, d: 'Peixe de couro. De noite, vem para o raso.' }),
  traira: P_('Traíra', 22, 43, 11, { m: 'a', forca: 1.2, onde: { lago: 3, beira: 2, mata: 1.5, escura: 2 }, isca: { peixe: 4, minhoca: .4 }, hora: { noite: 1.6, lusco: 1.5 }, d: 'Fica quieta debaixo do aguapé e dá um bote só.', belisca: 0 }),
  tucunare: P_('Tucunaré', 28, 53, 14, { m: 'o', forca: 1.35, onde: { lago: 4, escura: 2.5, beira: .4 }, isca: { peixe: 4 }, hora: { noite: .05, lusco: 1.5 }, fase: { seca: 1.4, vazante: 1.3 }, d: 'Caça de dia, na água clara do lago.', belisca: 0 }),
  jatuarana: P_('Jatuarana', 28, 53, 16, { m: 'a', forca: 1.4, defeso: 1, onde: { mata: 2.5, beira: 1.2, escura: 1.6, canal: .6 }, isca: { fruta: 3, minhoca: .5 }, hora: { noite: .3 }, fase: { cheia: 1.4 }, d: 'Forte e ligeira. Come fruta e semente.' }),
  pescada: P_('Pescada', 28, 55, 10, { m: 'a', defeso: 1, onde: { canal: 3, lago: 2, escura: 1 }, isca: { peixe: 4, minhoca: .6 }, hora: { noite: 1.8, lusco: 1.4 }, noturno: 1, d: 'Peixe de água funda.' }),
  surubim: P_('Surubim', 52, 106, 7.5, { m: 'o', forca: 1.15, defeso: 1, onde: { canal: 2, beira: 1 }, isca: { peixe: 3, minhoca: .3 }, hora: { noite: 3, dia: .35 }, noturno: 1, d: 'Listrado, de couro. Sai para caçar de noite.', belisca: 0 }),
  // estes dois comem lodo do fundo e não pegam em anzol: só vêm na tarrafa
  curimata: P_('Curimatã', 22, 44, 17, { isca: {}, onde: { lago: 4, beira: 4, escura: 2, mata: 1.5 }, hora: { lusco: 1.4 }, fase: { vazante: 1.4, seca: 1.3 }, rede: 5, d: 'Come o lodo do fundo e anda em cardume.' }),
  jaraqui: P_('Jaraqui', 18, 32, 17, { isca: {}, onde: { escura: 4, lago: 3, beira: 2.5, mata: 1 }, hora: { lusco: 1.3 }, fase: { vazante: 1.4 }, rede: 4, d: 'Listrado no rabo, sempre em cardume.' }),
};
for (const [k, v] of Object.entries({ pacu: 2, piau: 2, acara: .8, piranha: .6, mandi: .5, jatuarana: .8, pescada: .6, tucunare: .3 })) PEIXES[k].rede = v;
export function sortearRede(q, R = Math.random) { // malha de 50 mm: peixe com menos de 18 cm passa e vai embora
  const tu = turno(q.hora), l = Object.entries(PEIXES).map(([k, p]) => [k, (p.rede || 0) * (p.onde[q.onde] || 0) * (p.hora[tu] ?? 1) * (p.fase[q.fase] ?? 1)]).filter(x => x[1] > 0); if (!l.length) return null;
  let r = R() * l.reduce((n, x) => n + x[1], 0); const k = (l.find(x => (r -= x[1]) <= 0) || l[0])[0], p = PEIXES[k], m = Math.max(18, p.min), cm = Math.round(m + (p.max - m) * (R() + R()) / 2.4); return { k, cm, kg: quilos(k, cm) };
}
export const quilos = (k, cm) => PEIXES[k].c * (cm / 100) ** 3;
export const turno = h => h < 4.8 || h >= 19.2 ? 'noite' : h < 7.5 || h >= 16.8 ? 'lusco' : 'dia';
export function ambiente(rio, x, z) { // onde o barco está, do jeito que o peixe entende
  if (Math.hypot(x - LAGO.x, z - LAGO.z) < LAGO.r + 10) return 'lago'; if (rio.nivel > .7 && rio.chao(x, z) > .1) return 'mata';
  if (z > 2700 && distAfluente(x, z) < 26 || distIgarape(x, z) < 7) return 'escura'; return rio.prof(x, z) < 3 || Math.abs(x - centro(z)) > meiaLarg(z) * .6 ? 'beira' : 'canal';
}
export const LUGAR = { lago: 'Lago manso', mata: 'Mata alagada', escura: 'Água escura', beira: 'Beira do rio', canal: 'Canal fundo' };
// q: { onde, hora, fase, lua, isca, petrecho }. Devolve [peixe, peso] de quem pode pegar
export function chances(q) {
  const tu = turno(q.hora), claro = tu === 'noite' ? luarDe(q.lua, q.hora).f : 0;
  return Object.entries(PEIXES).map(([k, p]) => {
    let w = (p.onde[q.onde] || 0) * (p.isca[q.isca] || 0) * (p.hora[tu] ?? 1) * (p.fase[q.fase] ?? 1); const grande = p.max > 45;
    if (tu === 'noite') w *= p.noturno ? 1.35 - .8 * claro : 1 + claro; // noite escura é dos peixes de couro; com luar, os outros também andam
    return [k, w * (q.petrecho === 'canico' ? (grande ? .12 : 1) * (q.onde === 'canal' ? .3 : 1) : grande ? 1.7 : .7)];
  }).filter(x => x[1] > .01);
}
export function sortear(q, R = Math.random) {
  const l = chances(q); if (!l.length) return null; let r = R() * l.reduce((n, x) => n + x[1], 0); const k = (l.find(x => (r -= x[1]) <= 0) || l[0])[0], p = PEIXES[k], cm = Math.round(p.min + (p.max - p.min) * (R() + R()) / 2); return { k, cm, kg: quilos(k, cm) };
}
export const movimento = q => Math.min(1, chances(q).reduce((n, x) => n + x[1], 0) / 45); // 0: quase nada; 1: o lugar está cheio
export function porque(f, ano) { // por que este tem de voltar para o rio, se tiver
  const p = PEIXES[f.k]; if (p.defeso && defeso(ano)) return `${p.n} está no defeso, de 15 de novembro a 15 de março`; if (f.cm < (MINIMO[f.k] || 0)) return `${p.n} só se leva com ${MINIMO[f.k]} cm ou mais`; return '';
}

// ---------- o que fica guardado na partida: V.s.pesca ----------
const caderno = V => { const s = V.s.pesca ||= { dia: -1, kg: 0, n: 0, bordo: [], cad: {}, deu: {} }, d = diaDe(V.tt); if (s.dia !== d) { s.dia = d; s.kg = 0; s.n = 0; } const dura = V.s.carga.gelo?.q ? 72 : 24; s.bordo = s.bordo.filter(f => V.s.t - f.t < dura); return s; };
export const cabeHoje = (V, kg) => { const s = caderno(V); return !s.n || s.kg + kg <= COTA; };
export function anotar(V, f) { const c = caderno(V).cad, a = c[f.k] ||= { n: 0, cm: 0 }; a.n++; const novo = a.n === 1, maior = !novo && f.cm > a.cm; a.cm = Math.max(a.cm, f.cm); return { novo, maior }; }
export function guardarPeixe(V, f) { const s = caderno(V); if (!cabeHoje(V, f.kg) || porque(f, V.agora?.ano ?? relogio(V.s.t).ano)) return false; s.n++; s.kg += f.kg; s.bordo.push({ k: f.k, cm: f.cm, kg: f.kg, t: V.s.t }); return true; }
export const num = (v, d = 1) => v.toFixed(d).replace('.', ','), pesoDe = kg => kg < 1 ? `${Math.max(10, Math.round(kg * 100) * 10)} g` : `${num(kg)} kg`, PORCAO = .5;
export function painelPescado(V, l) { // na parte Comer do painel, quando há peixe a bordo
  const s = caderno(V), b = s.bordo; if (!b.length) return ''; const c = {}; let kg = 0; for (const f of b) { c[f.k] = (c[f.k] || 0) + 1; kg += f.kg; } const h = Math.ceil((V.s.carga.gelo?.q ? 72 : 24) - (V.s.t - Math.min(...b.map(f => f.t)))), ja = s.deu[l] === diaDe(V.tt);
  return `<h3>Peixe que você pescou</h3><ul><li>${fig('peixe')}<div><b>${Object.keys(c).map(k => `${c[k]} ${PEIXES[k].n.toLowerCase()}${c[k] > 1 ? 's' : ''}`).join(', ')}</b><small>${pesoDe(kg)}, fresco por mais ${h} h${V.s.carga.gelo?.q ? ', no gelo' : ''}. É para comer ou dar: esse peixe não se vende.</small></div><button data-a="pescado:comer" class="sim" ${V.s.disp > .97 ? 'disabled' : ''}>Assar e comer</button>${l === 'base' ? '' : `<button data-a="pescado:dar" ${ja ? 'disabled' : ''}>${ja ? 'Já deu hoje' : 'Dar para a vila'}</button>`}</li></ul>`;
}
export function cliquePescado(V, x, l) {
  const s = caderno(V), b = s.bordo; if (!b.length) return 'O peixe passou do ponto';
  if (x === 'comer') { let falta = PORCAO, comeu = 0; while (falta > .001 && b.length) { const f = b[0], q = Math.min(falta, f.kg); f.kg -= q; falta -= q; comeu += q; if (f.kg < .02) b.shift(); } V.encher(.7 * Math.max(.3, comeu / PORCAO)); return 'Peixe assado na brasa, do rio para o prato'; }
  if (x !== 'dar' || l === 'base' || s.deu[l] === diaDe(V.tt)) return ''; const kg = b.reduce((n, f) => n + f.kg, 0); s.bordo = []; s.deu[l] = diaDe(V.tt); V.confiar(l, Math.min(1, .2 + .25 * kg)); return 'O peixe virou almoço de todo mundo';
}

// ---------- a tela ----------
export function criarPesca({ rio, sim, rel, vida, aviso }) {
const C = { tinta: '#1f130b', mata: '#33200f', palha: '#fbf1d8', verm: '#c5301f', vinho: '#7c1b12', amar: '#f0b62e', azul: '#17559c', noite: '#0c2440', cipo: '#8a5a2a' }, TAU = Math.PI * 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ale = (a, b) => a + Math.random() * (b - a), mix = (a, b, u) => a + (b - a) * u, liso = u => u * u * (3 - 2 * u);
const CEUS = { // céu, desenho do céu, mata, veio da mata, astro
  dia: ['#f3dfae', '#e6c988', '#2c5a3c', '#1d3f2a', '#fbf1d8'], lusco: [C.verm, '#a32618', C.vinho, '#a32618', C.amar], noite: [C.noite, '#1c4672', '#081a30', '#1c4672', C.palha] };
const AGUAS = { dia: { barro: ['#a5743f', '#8d6033', '#c4955a'], preta: ['#4a3020', '#38230f', '#7a5230'] }, lusco: { barro: ['#6b2f1b', '#4f2013', '#d98a1f'], preta: ['#3a1a10', '#280f08', '#a5512a'] }, noite: { barro: ['#132a44', '#0a1c33', '#2a5a8c'], preta: ['#0c1b2e', '#071220', '#1f4a78'] } };
const CASCO = { montaria: ['#7d5636', '#5a3d28'], rabeta: ['#2f7f78', '#1d5450'], voadeira: ['#9fabae', '#6f7d81'], batelao: ['#2c5cae', '#1d4080'], linha: ['#e9dcc0', '#b8a888'], recreio: ['#e9ead9', '#b4b8a4'], balsa: ['#7d898c', '#525e62'] };
const ISCAS = { fruta: 'Fruta', minhoca: 'Minhoca', peixe: 'Peixe' }, PETR = { canico: 'Caniço', linha: 'Linha de mão' }, DICA = { canico: 'Caniço: bom na beira, para peixe pequeno.', linha: 'Linha de mão: vai ao fundo e aguenta peixe grande.' };

let c = null, X0 = 470, Y0 = 300, LX = 600, LY = 340, S = 1, CSS = 1;
const pol = (p, cor, borda, w = 3) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.lineJoin = 'miter'; c.stroke(); } };
const lin = (p, w, cor, ponta = 'butt') => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.strokeStyle = cor; c.lineWidth = w; c.lineCap = ponta; c.lineJoin = ponta === 'round' ? 'round' : 'miter'; c.stroke(); };
const oval = (x, y, a, b, cor, borda, w = 3) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, TAU); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.stroke(); } };
const los = (x, y, w, h, cor, borda, e) => pol([[x - w, y], [x, y - h], [x + w, y], [x, y + h]], cor, borda, e), ninho = (x, y, w, h, cs) => cs.forEach((k, i) => los(x, y, w * (1 - i / cs.length), h * (1 - i / cs.length), k));
const zig = (x0, x1, y, per, a) => { const p = []; let k = 0; for (let x = x0; x <= x1 + per / 2; x += per / 2) p.push([x, y + (k++ % 2 ? a : -a)]); return p; };
const em = (x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
const curva = (a, m, b, w, cor) => { c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(m[0], m[1], b[0], b[1]); c.strokeStyle = cor; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
const letreiro = (t, x, y, cor, tam = 27) => { c.font = `700 ${tam}px "Josefin Sans", Rubik, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = C.tinta; c.lineWidth = 9; c.strokeText(t, x, y); c.fillStyle = cor; c.fillText(t, x, y); };

// ---------- som: o que o jogo já faz, em golpes curtos ----------
const som_ = f => { const s = window.jogo?.som?.(); if (!s?.A || s.mudo || !s.nota) return; try { f(s, s.em(s.ouv.x, s.ouv.z, 1, .2), s.A.currentTime + .01); } catch { /* sem som, a pesca segue */ } }; let tLinha = 0;
const som = {
  lanca: () => som_((s, o, t) => s.sopro(o, t, .4, .22, 700, 1900, 1.4, 'bandpass', .4)), cai: () => som_((s, o, t) => { s.sopro(o, t, .12, .2, 900, 400, .8); s.bolha(o, t + .05, 520, .1, .22); s.bolha(o, t + .13, 760, .08, .12); }),
  belisca: () => som_((s, o, t) => { s.bolha(o, t, ale(500, 720), .06, .16); s.nota(o, t, [190, 170], .06, .14, { tipo: 'triangle', at: .002 }); }), leva: () => som_((s, o, t) => { s.nota(o, t, [150, 90], .22, .45, { tipo: 'triangle', at: .004 }); s.sopro(o, t, .3, .35, 500, 1300, 1, 'bandpass', .1); }),
  linha: f => { const n = performance.now(); if (n - tLinha < 120) return; tLinha = n; som_((s, o, t) => s.range(o, t, 90 + f * 130, .14, .18 + f * .4, 9)); }, arrebenta: () => som_((s, o, t) => { s.nota(o, t, [1400, 300], .09, .4, { at: .002 }); s.sopro(o, t, .1, .4, 2600, 900, 1.2, 'bandpass', .04); }),
  peixe: () => { try { window.jogo?.som?.()?.soar?.('peixe'); } catch { /* sem som */ } }, certo: () => som_((s, o, t) => [523, 659, 784].forEach((h, i) => s.nota(o, t + i * .1, [h, h], .24, .09, { tipo: 'triangle' }))),
};
const vibra = v => { try { navigator.vibrate?.(v); } catch { /* sem vibração */ } };

// ---------- cada peixe, com o traço que o identifica ----------
// f: altura do corpo; b: onde ele é mais alto; dorso, flanco, ventre; r: rabo aberto (0) ou redondo (1)
const FORMA = {
  sardinha: { f: .22, b: .42, cor: ['#4c6a6b', '#b9c6c2', '#fbf1d8'], cauda: '#d98a1f', nad: C.amar, extra: (L, H) => lin([[-L * .3, 0], [L * .36, 0]], L * .014, '#f0b62e') },
  pacu: { f: .62, b: .48, cor: ['#5f6d70', '#c2c5b4', '#f0c15a'], cauda: C.verm, nad: C.verm, extra: (L, H) => los(-L * .27, -H * .05, L * .02, L * .06, '#3c4749') },
  piau: { f: .29, b: .42, cor: ['#6e5a34', '#c9ae6c', '#fbf1d8'], cauda: '#c98a2e', nad: '#d98a1f', extra: (L, H) => { for (const u of [-.12, .1, .3]) los(L * u, 0, L * .042, H * .26, C.tinta); } },
  acara: { f: .56, b: .42, cor: ['#4d5a34', '#a59a55', '#e0c26d'], cauda: '#7a6a35', nad: '#7a6a35', r: 1, longa: 1, extra: (L, H) => { for (const u of [-.24, -.09, .06, .21]) pol([[L * u - 5, -H], [L * u + 5, -H], [L * u + 3, H], [L * u - 3, H]], 'rgba(31,19,11,.45)'); los(L * .06, 0, L * .035, L * .035, C.tinta); } },
  piranha: { f: .56, b: .42, cor: ['#3e4a50', '#8d999a', C.verm], cauda: '#2e383c', nad: C.verm, queixo: 1, extra: (L, H) => { for (let i = 0; i < 16; i++) los(L * (-.22 + (i % 6) * .1), -H * (.5 - (i % 3) * .22), 3.4, 3.4, '#dfe5e0'); } },
  mandi: { f: .24, b: .3, cor: ['#6f6a55', '#b5ac86', '#fbf1d8'], cauda: '#8c8261', nad: '#8c8261', barba: .55, couro: 1, espinho: 1, extra: (L, H) => { for (const u of [-.1, .08, .26]) oval(L * u, -H * .25, L * .02, L * .02, '#3a3425'); } },
  traira: { f: .25, b: .4, cor: ['#3f3520', '#7b6638', '#d9c58c'], cauda: '#5f4e2c', nad: '#5f4e2c', r: 1, extra: (L, H) => { for (let i = 0; i < 6; i++) pol([[L * (-.22 + i * .11), -H * .7], [L * (-.17 + i * .11), 0], [L * (-.22 + i * .11), H * .6], [L * (-.19 + i * .11), 0]], 'rgba(31,19,11,.55)', 'rgba(31,19,11,.4)', 4); } },
  tucunare: { f: .33, b: .38, cor: ['#5e6a2c', '#d1a932', '#fbf1d8'], cauda: '#7c7a2e', nad: C.verm, r: 1, longa: 1, extra: (L, H) => { for (const u of [-.12, .06, .24]) pol([[L * u - L * .03, -H], [L * u + L * .03, -H], [L * u, H * .4]], C.tinta); }, ocelo: 1 },
  jatuarana: { f: .33, b: .42, cor: ['#4a5a5c', '#bcc4bb', '#fbf1d8'], cauda: C.vinho, nad: '#c9622e', extra: (L, H) => { oval(-L * .235, -H * .12, L * .026, L * .032, C.tinta); for (let i = 0; i < 4; i++) lin([[-L * .16, -H * (.4 - i * .22)], [L * .34, -H * (.26 - i * .15)]], 2, 'rgba(31,19,11,.28)'); } },
  pescada: { f: .27, b: .36, cor: ['#6b7f86', '#d3d9d3', '#fffaf0'], cauda: '#9aa7a6', nad: '#d9b46a', r: 1, longa: 1, extra: (L, H) => { lin([[-L * .24, -H * .2], [-L * .02, -H * .02], [L * .38, 0]], 3, '#7f8d8f'); los(-L * .2, H * .3, L * .026, L * .026, C.tinta); } },
  curimata: { f: .36, b: .4, cor: ['#5c6a68', '#c3c7b8', '#fbf1d8'], cauda: '#8f9a94', nad: '#b59a5a', extra: (L, H) => { los(L * .33, 0, L * .02, H * .2, 'rgba(31,19,11,.6)'); } },
  jaraqui: { f: .35, b: .42, cor: ['#54675f', '#bcc5b4', '#fbf1d8'], cauda: '#d98a1f', nad: '#d98a1f', extra: (L, H) => { for (let i = 0; i < 6; i++) lin([[-L * .18, H * (-.55 + i * .2)], [L * .36, H * (-.3 + i * .11)]], 2.5, 'rgba(31,19,11,.34)'); } },
  surubim: { f: .19, b: .34, cor: ['#4a463b', '#a29b84', '#fbf1d8'], cauda: '#6b6555', nad: '#8b846f', barba: .42, couro: 1, chato: 1, extra: (L, H) => { for (let i = 0; i < 9; i++) pol([[L * (-.2 + i * .066) - 4, -H], [L * (-.2 + i * .066) + 4, -H], [L * (-.2 + i * .066), H * .35]], C.tinta); for (let i = 0; i < 8; i++) oval(L * (-.17 + i * .07), H * .5, 3.5, 3.5, C.tinta); } },
};
function peixe(k, L, abana = 0) { // de lado, com a boca à esquerda e o meio na origem
  const F = FORMA[k], H = L * F.f / 2, n = 26, alto = u => { const a = u < F.b ? u / F.b : 1 - (u - F.b) / (1 - F.b) * .8; return Math.sin(Math.PI / 2 * cl(a, 0, 1)) ** (F.chato ? .8 : .62); }, dobra = u => abana * Math.max(0, u - .4) ** 2 * L * .5, X = u => -L * .42 + u * L * .78;
  const cima = [], baixo = []; for (let i = 0; i <= n; i++) { const u = i / n, h = alto(u) * H; cima.push([X(u), -h * (F.chato && u < .25 ? .72 : 1) + dobra(u)]); baixo.push([X(u) - (F.queixo && u < .1 ? L * .015 : 0), h * (F.couro ? .8 : 1) + dobra(u)]); } const corpo = [...cima, ...[...baixo].reverse()], t = H * .24, r0 = X(1), y1 = dobra(1), y2 = dobra(1.2), tb = Math.min(L * .17, Math.max(H * .8, L * .1));
  pol(F.r ? [[r0 - 6, y1 - t], [r0 + L * .13, y2 - tb * .82], [r0 + L * .17, y2], [r0 + L * .13, y2 + tb * .82], [r0 - 6, y1 + t]] : [[r0 - 6, y1 - t], [r0 + L * .2, y2 - tb * 1.15], [r0 + L * .1, y2], [r0 + L * .2, y2 + tb * 1.15], [r0 - 6, y1 + t]], F.cauda, C.tinta, 4); for (let i = -2; i < 3; i++) lin([[r0 + 4, y1 + i * t * .3], [r0 + L * .11, y2 + i * tb * .3]], 2, 'rgba(31,19,11,.45)');
  if (F.ocelo) { oval(r0 + L * .035, y1 - t * .1, L * .034, L * .034, C.amar); oval(r0 + L * .035, y1 - t * .1, L * .021, L * .021, C.tinta); }
  const topo = u => cima[Math.round(u * n)], chao = u => baixo[Math.round(u * n)], ate = F.longa ? .86 : .62; pol([[topo(.36)[0], topo(.36)[1] + 6], [topo(.42)[0] + 4, topo(.42)[1] - L * (F.espinho ? .13 : .085)], [topo(ate)[0] + L * .03, topo(ate)[1] - L * (F.longa ? .06 : .025)], [topo(ate)[0], topo(ate)[1] + 6]], F.nad, C.tinta, 4); pol([[chao(.62)[0], chao(.62)[1] - 6], [chao(.7)[0] + L * .02, chao(.7)[1] + L * .075], [chao(.88)[0], chao(.88)[1] - 4]], F.nad, C.tinta, 4); pol([[chao(.4)[0], chao(.4)[1] - 5], [chao(.48)[0] + L * .02, chao(.48)[1] + L * .07], [chao(.52)[0], chao(.52)[1] - 5]], F.nad, C.tinta, 4);
  if (F.couro) pol([[topo(.72)[0], topo(.72)[1] + 5], [topo(.8)[0], topo(.8)[1] - L * .035], [topo(.88)[0], topo(.88)[1] + 5]], F.cauda, C.tinta, 3);
  c.save(); c.beginPath(); corpo.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.clip(); c.fillStyle = F.cor[1]; c.fillRect(-L, -L, L * 2, L * 2); pol([...cima.map(([x, y]) => [x, y - 9]), ...[...cima].reverse().map(([x, y]) => [x, y * .36])], F.cor[0]); pol([...baixo.map(([x, y]) => [x, y + 9]), ...[...baixo].reverse().map(([x, y]) => [x, y * .42])], F.cor[2]);
  if (!F.couro) for (let y = -H; y < H; y += L * .032) lin(zig(-L * .22, L * .4, y, L * .036, L * .009), 1.6, 'rgba(31,19,11,.2)'); F.extra(L, H); pol([[-L * .255, -H * 1.1], [-L * .225, 0], [-L * .255, H * 1.1], [-L * .268, H * 1.1], [-L * .24, 0], [-L * .268, -H * 1.1]], 'rgba(31,19,11,.55)'); c.restore(); pol(corpo, null, C.tinta, 5);
  pol([[-L * .225, H * .1], [-L * .12, H * .34], [-L * .215, H * .4]], F.nad, C.tinta, 3); const ox = -L * (F.f > .5 ? .33 : .335), oy = -H * (F.chato ? .36 : .28); los(ox, oy, L * .024, L * .024, C.palha, C.tinta, 3); los(ox, oy, L * .011, L * .011, C.tinta); lin(F.queixo ? [[-L * .428, H * .1], [-L * .37, H * .3], [-L * .34, H * .26]] : [[-L * .42, H * .1], [-L * .37, H * .22]], 4, C.tinta);
  if (F.barba) for (const [a, b] of [[-.2, .1], [.28, .5], [.38, .95]]) curva([-L * .4, H * a], [-L * (.4 - F.barba * .2), H * (b + 1.1)], [-L * (.4 - F.barba * .75), H * (b + .75)], 3.5, C.tinta);
}

// ---------- a cena ----------
const P = { x: 0, y: 0, down: false, tecla: false }; let caixa = null, tela = null, est = '', t = 0, tt = 0, q = null, f = null, alvo = null, pontos = [], galho = null, isca = 'minhoca', petr = 'canico', linhaY = 0, foco = null, ult = 0, quadroId = 0, fundo = null, V = null, eventos = [], T_ = 0, D = 1, corre = 0, prox = 0, folga = 0, puxa = 0, desce = 0, seg = 0, dito_ = null, barcoId = 'montaria', tur = 'dia', setas = new Set(), marca = null, sx = 0, pego = 0;
const calmo = matchMedia('(prefers-reduced-motion:reduce)'), $r = s => caixa.querySelector(s), dedo = () => matchMedia('(pointer:coarse)').matches;
const hz = () => -LY * .38, borda = () => LY - Math.min(78, LY * .2), topoAgua = () => hz() + 34;
const ponta = () => petr === 'canico' ? (() => { const g = est === 'briga' ? T_ : 0; return [cl(P.x * .42 + LX * .16, -LX * .4, LX * .7), Math.max(hz() + 20, borda() - Math.min(330, LY * .95)) + (P.down && est === 'briga' ? -26 : 0) + g * 46]; })() : [cl(P.x * .3 + LX * .1, -LX * .5, LX * .6), borda() - 26 + (est === 'briga' && P.down && !P.tecla ? cl((P.y - borda() + 90) * .25, -40, 20) : 0)];
const dito = (s, cor) => { dito_ = { s, cor, v: 1 }; };
function medir() {
  const w = tela.clientWidth, h = tela.clientHeight, k = Math.min(devicePixelRatio || 1, 1.5); if (!w || !h) return; if (tela.width !== Math.round(w * k) || tela.height !== Math.round(h * k)) { tela.width = Math.round(w * k); tela.height = Math.round(h * k); fundo = null; }
  if (h > w) { X0 = 330; Y0 = 345; } else { X0 = 470; Y0 = 300; } const s = Math.min(w / (2 * X0), h / (2 * Y0)); LX = w / s / 2; LY = h / s / 2; S = s * k; CSS = s;
}
const semente = n => () => (n = n * 16807 % 2147483647) / 2147483647;
function arvore(x, y, h, w, cor, veio) { // a árvore é uma pena em pé, como nos quadros de história
  c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w * 1.1, -h * .2, -w * 1.15, -h * .62, 0, -h); c.bezierCurveTo(w * 1.15, -h * .62, w * 1.1, -h * .2, 0, 0); c.fillStyle = cor; c.fill(); c.clip(); const p = w * .62; for (let i = 0; i < h / p + 3; i++) lin([[-w, -i * p - p * 1.1], [0, -i * p], [w, -i * p - p * 1.1]], w * (i % 3 ? .055 : .14), veio); c.restore(); lin([[x, y + 4], [x, y - h * .93]], w * .09, veio);
}
function pintarFundo() { // o que não se mexe fica numa imagem só
  fundo = document.createElement('canvas'); fundo.width = tela.width; fundo.height = tela.height; const v = c; c = fundo.getContext('2d'); c.setTransform(S, 0, 0, S, tela.width / 2, tela.height / 2); const [ceu, risco, mata, veio, astro] = CEUS[tur], H = hz(), [a0, a1] = agua(), R = semente(17 + Math.round(sim.b.z) % 97 * 13);
  c.fillStyle = ceu; c.fillRect(-LX - 5, -LY - 5, LX * 2 + 10, LY * 2 + 10); for (let i = 0, y = -LY + 8; y < H; y += 26, i++) lin(zig(-LX - 40, LX + 60, y, 88, 9), i % 3 ? 2 : 6, risco);
  const lua = rel.lua, ax = -LX * .56, ay = Math.min(H - 70, -LY + 78), ar = 34; if (tur === 'noite') { if (lua.luz > .05) { oval(ax, ay, ar + 22, ar + 22, null, risco, 3); oval(ax, ay, ar, ar, astro); if (lua.luz < .99) { c.save(); c.beginPath(); c.arc(ax, ay, ar + 1, 0, TAU); c.clip(); oval(ax + (lua.i < 4 ? -1 : 1) * ar * 2 * lua.luz, ay, ar, ar, ceu); c.restore(); } } for (let i = 0; i < 26; i++) los(-LX + R() * LX * 2, -LY + R() * (H + LY - 90), 3, 3, C.palha); } else { for (const [r, k] of [[52, risco], [40, ceu], [32, astro]]) los(ax, ay, r, r, k); }
  const n = Math.ceil(LX / 30); for (let i = 0; i < n; i++) arvore(-LX + (i + .5) * LX * 2 / n + (R() - .5) * 20, H + 12, 60 + R() * Math.min(120, LY * .36), 20 + R() * 9, mata, veio);
  c.fillStyle = a0; c.fillRect(-LX - 5, H, LX * 2 + 10, LY - H + 10); for (let i = 0, y = H + 10; y < LY; y += 15 + i * 2.6, i++) lin(zig(-LX - 60, LX + 80, y, 44 + i * 9, 3 + i * .9), i % 4 === 0 ? 5 : 2, a1); lin([[-LX, H], [LX, H]], 4, veio); c = v;
}
const agua = () => AGUAS[tur][q.onde === 'escura' || q.onde === 'lago' ? 'preta' : 'barro'];
function novosPontos() { // onde o peixe está mexendo; muda depois de cada lance
  const a = topoAgua() + 50, b = borda() - 95; pontos = [0, 1].map(i => ({ x: ale(-X0 + 70, X0 - 90) * (i ? 1 : .8), y: ale(a, b), f: ale(0, 3) })); if (Math.abs(pontos[0].x - pontos[1].x) < 160) pontos[1].x = -pontos[0].x + (pontos[0].x < 0 ? 120 : -120); if (movimento(q) < .12) pontos.pop();
}
function cena(dt) {
  const n = tt, [, , brilho] = agua(), fala = calmo.matches ? 0 : 1; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fundo, 0, 0); c.setTransform(S, 0, 0, S, tela.width / 2, tela.height / 2);
  for (let i = 0; i < 9; i++) { const u = (i * .137 + n * .018 * fala) % 1, y = topoAgua() + ((i * 67) % 100) / 100 * (borda() - topoAgua()), x = -LX - 60 + u * (LX * 2 + 120), w = 26 + (y - hz()) * .14; lin(zig(x, x + w * 2, y, w, 4), 3, brilho); }
  if (galho) { const { x, y } = galho; for (const [dx, h, a] of [[-26, 66, -.35], [0, 104, .08], [30, 58, .42]]) em(x + dx, y, a, () => { lin([[0, 6], [0, -h]], 11, C.tinta, 'round'); lin([[-1, 0], [-1, -h + 4]], 5, C.cipo, 'round'); lin([[0, -h * .55], [22, -h * .8]], 6, C.tinta, 'round'); }); for (let i = 0; i < 2; i++) oval(x, y + 6, 54 + i * 20, 12 + i * 5, null, brilho, 2.5); }
  for (const p of pontos) for (let i = 0; i < 3; i++) { const u = (n * .32 + p.f + i / 3) % 1; c.globalAlpha = (1 - u) * .9; oval(p.x, p.y, 10 + u * 46, 3 + u * 14, null, C.palha, 3); if (i === 0) for (let j = 0; j < 3; j++) los(p.x + (j - 1) * 13, p.y - u * 12 + j * 3, 3.5, 3.5, C.palha); } c.globalAlpha = 1;
}
function cascoPerto() { // a borda do barco, embaixo: fica por cima da água e por baixo da linha
  const [a, b] = CASCO[barcoId] || CASCO.montaria, y = borda(), p = k => { const l = []; for (let x = -LX - 20; x <= LX + 40; x += 40) l.push([x, y + k + (x / LX) ** 2 * 22]); return l; }; pol([...p(0), [LX + 40, LY + 30], [-LX - 20, LY + 30]], b); pol([...p(0), ...p(26).reverse()], a, C.tinta, 5); lin(p(7), 4, 'rgba(251,241,216,.4)'); for (let x = -LX; x < LX; x += 58) ninho(x + 29, y + 46 + (x / LX) ** 2 * 22, 17, 10, [C.verm, C.tinta, C.amar]);
}
function ferramenta(px, py) {
  const y = borda(); if (petr === 'canico') { const bx = LX * .62, by = LY + 40, mx = mix(bx, px, .55) + 34, my = mix(by, py, .62); curva([bx, by], [mx, my], [px, py], 15, C.tinta); curva([bx, by], [mx, my], [px, py], 9, '#c9935a'); for (let i = 1; i < 8; i++) { const u = i / 8, v = 1 - u, x = v * v * bx + 2 * u * v * mx + u * u * px, yy = v * v * by + 2 * u * v * my + u * u * py; oval(x, yy, 7.5 - u * 3, 4, C.mata); } return; }
  // carretel de madeira apoiado na borda, girando com a linha
  em(LX * .1 + 92, y + 8, 0, () => { pol([[-50, -30], [50, -30], [50, -16], [-50, -16]], '#c9935a', C.tinta, 4); pol([[-50, 18], [50, 18], [50, 32], [-50, 32]], '#a06a38', C.tinta, 4); pol([[-38, -16], [38, -16], [38, 18], [-38, 18]], C.palha, C.tinta, 4); const g = (sx * .1) % 9; for (let i = 0; i < 9; i++) lin([[-38 + i * 9 + g * .9, -14], [-42 + i * 9 + g * .9, 16]], 2.5, C.cipo); });
  ninho(px, py + 6, 17, 13, [C.tinta, '#c9935a', C.tinta]);
}
function ondeLinha() { const [px, py] = ponta(), perto = [cl(px, -LX * .6, LX * .6), borda() - 34], u = est === 'briga' ? 1 - D : 0; return [mix(alvo.x, perto[0], liso(cl(u, 0, 1))) + (est === 'briga' ? Math.sin(tt * 1.7) * 46 * D : 0), mix(alvo.y, perto[1], cl(u, 0, 1))]; }
const corLinha = () => T_ > .8 ? '#ff5a3c' : T_ > .55 ? C.amar : C.palha;
function linha() {
  const [px, py] = ponta(); cascoPerto(); if (!alvo) { const b = Math.sin(tt * 1.6) * 5; lin([[px, py], [px + b, py + 50]], 3, C.palha); isquinha(px + b, py + 56); ferramenta(px, py); if (est === 'pronto' && P.y < borda() - 8) { const y = cl(P.y, topoAgua(), borda() - 30); oval(P.x, y, 24, 8, null, C.palha, 3); los(P.x, y, 6, 6, C.amar, C.tinta, 2.5); } return; }
  if (est === 'voa') { const u = cl(t / .55, 0, 1), x = mix(px, alvo.x, u), y = mix(py, alvo.y, u) - Math.sin(Math.PI * u) * 120; curva([px, py], [(px + x) / 2, Math.min(py, y) - 30], [x, y], 3, C.palha); isquinha(x, y); ferramenta(px, py); return; }
  let [x, y] = ondeLinha(); const puxao = est === 'leva' ? 1 : est === 'espera' && marca ? marca.v : 0, tenso = est === 'briga' ? cl(T_ * 1.5, .15, 1) : puxao; if (!calmo.matches && (est === 'leva' || est === 'briga' && corre > 0)) { x += Math.sin(tt * 47) * 3; }
  const ex = px + (x - px) * .5, ey = mix(Math.max(py, y) + 26, (py + y) / 2, tenso); if (est === 'briga' && f) { const som = .2 + .5 * (1 - D), tam = 26 + f.cm * .75; c.globalAlpha = som; em(x + 10, y + 16, Math.sin(tt * 3) * .35 + (corre > 0 ? -.5 : .4), () => pol([[-tam * .5, 0], [-tam * .1, -tam * .17], [tam * .34, -4], [tam * .56, -tam * .15], [tam * .5, 0], [tam * .56, tam * .15], [tam * .34, 4], [-tam * .1, tam * .17]], q.onde === 'escura' || q.onde === 'lago' ? agua()[2] : C.tinta)); c.globalAlpha = 1; }
  for (let i = 0; i < 2; i++) { const u = (tt * (est === 'briga' ? 1.5 : puxao ? 1.8 : .5) + i / 2) % 1; c.globalAlpha = 1 - u; oval(x, y, 6 + u * (puxao || est === 'briga' ? 40 : 20), 2 + u * (puxao || est === 'briga' ? 13 : 7), null, C.palha, 2.5); } c.globalAlpha = 1;
  curva([px, py], [ex, ey], [x, y], 7, 'rgba(31,19,11,.55)'); curva([px, py], [ex, ey], [x, y], 3.4, est === 'briga' ? corLinha() : C.palha); if (petr === 'canico' && est !== 'briga') { const b = y - 8 + puxao * 17 + Math.sin(tt * 2.2) * 1.6; c.save(); c.beginPath(); c.rect(-LX, -LY, LX * 2, y + 3 + LY); c.clip(); los(x, b, 8, 14, C.verm, C.tinta, 3); los(x, b - 4, 4, 6, C.palha); c.restore(); } ferramenta(px, py);
  if (est === 'leva') { const g = 1 + Math.sin(tt * 18) * .06 * (calmo.matches ? 0 : 1); los(x, y - 62, 26 * g, 26 * g, C.tinta); los(x, y - 62, 19 * g, 19 * g, C.amar); lin([[x, y - 74], [x, y - 60]], 6, C.tinta); los(x, y - 51, 4, 4, C.tinta); }
}
function isquinha(x, y) { lin([[x, y - 4], [x, y + 10], [x + 7, y + 14], [x + 11, y + 6]], 3.5, C.tinta); if (isca === 'fruta') { oval(x + 4, y + 10, 8, 8, C.verm, C.tinta, 2.5); lin([[x + 4, y + 2], [x + 9, y - 4]], 3, '#2c5a3c'); } else if (isca === 'minhoca') curva([x - 4, y + 2], [x + 16, y + 10], [x + 2, y + 22], 5, '#c9622e'); else pol([[x - 4, y + 2], [x + 12, y + 5], [x + 9, y + 18], [x - 2, y + 15]], '#d3d9d3', C.tinta, 2.5); }
function sinal() { // força na linha: coluna de losangos, como a do reparo
  if (est !== 'briga') return; const gx = X0 - 34 > LX * .9 ? LX - 40 : X0 - 34, H = Math.min(230, LY), gy = (topoAgua() + borda()) / 2 - 20, m = 11; pol([[gx - 26, gy + H / 2 + 12], [gx - 26, gy - H / 2 - 12], [gx + 26, gy - H / 2 - 12], [gx + 26, gy + H / 2 + 12]], C.tinta, C.palha, 3.5); for (let i = 0; i < m; i++) { const u = (i + .5) / m; los(gx, gy + H / 2 - u * H, 14, 8.5, T_ >= u ? (u > .8 ? '#ff5a3c' : u > .55 ? C.amar : C.palha) : u > .8 ? '#5a2015' : '#4a3422'); }
}
function mostra() { // o peixe, grande, para ver bem antes de decidir
  const L = Math.min(X0 * 1.45, 330 + f.cm * 4.2) * (LX < 400 ? .86 : 1), y = -LY * .02 + 16; c.fillStyle = 'rgba(31,19,11,.5)'; c.fillRect(-LX - 5, -LY - 5, LX * 2 + 10, LY * 2 + 10); const h = Math.min(LY * .62, 205); pol([[-L * .72, y], [-L * .6, y - h], [L * .6, y - h], [L * .72, y], [L * .6, y + h], [-L * .6, y + h]], C.palha, C.tinta, 8); for (const s of [-1, 1]) lin(zig(-L * .57, L * .57, y + s * (h - 22), 32, 7), 5, C.verm);
  c.save(); c.translate(0, y + (pego ? 22 : -4)); peixe(f.k, Math.min(L, (h * 2 - 150) / (FORMA[f.k].f + .17)), calmo.matches ? 0 : Math.sin(tt * 2.4) * .16 * Math.max(0, 1 - t / 5)); c.restore(); if (pego) { letreiro(pego === 2 ? 'O seu maior' : 'Peixe novo no livro', 0, y - h + 52, C.amar, 25); }
}
function chuva() { const v = window.jogo?.clima?.chuva || 0; if (v < .1 || calmo.matches) return; c.globalAlpha = .4; for (let i = 0; i < v * 46; i++) { const x = ((i * 97.3 + tt * 60) % (LX * 2)) - LX, y = ((i * 53.7 + tt * 900) % (LY * 2)) - LY; lin([[x, y], [x - 5, y + 24]], 2, C.palha); } c.globalAlpha = 1; }

// ---------- o lance ----------
const vai = (e, h, p) => { est = e; t = 0; marca = null; if (h) dizer(h, p); botoes(); };
function dizer(h, p) { $r('h2').textContent = h; $r('.txt p').textContent = p; }
function resumo() { const s = V && caderno(V); return s ? s.n ? `Hoje: ${pesoDe(s.kg)} de ${COTA} kg.` : `Pode levar até ${COTA} kg por dia, só para comer.` : 'No passeio livre, todo peixe volta para o rio.'; }
function pronto(h) { alvo = null; f = null; T_ = 0; D = 1; pego = 0; q.isca = isca; q.petrecho = petr; vai('pronto', h || `${LUGAR[q.onde]}: ${dedo() ? 'toque' : 'clique'} na água para lançar`, `${DICA[petr]} ${resumo()}`); }
function lancar() {
  alvo = { x: cl(P.x, -LX + 40, LX - 60), y: cl(P.y, topoAgua(), borda() - 45) }; som.lanca(); vai('voa', 'Lá vai a linha', 'Agora é ter calma.');
}
function caiu() {
  som.cai(); if (galho && Math.abs(alvo.x - galho.x) < 44 && Math.abs(alvo.y - galho.y + 20) < 40) { dito('Enroscou no galho', '#ff9a7a'); pronto('Enroscou no galho: lance mais para o lado'); return; }
  const perto = pontos.find(p => Math.hypot((alvo.x - p.x), (alvo.y - p.y) * 1.6) < 78), junto = galho && Math.hypot(alvo.x - galho.x, alvo.y - galho.y) < 120, m = movimento(q); f = sortear(q); if (!f || Math.random() > (perto || junto ? .97 : .55 + m * .35)) f = null;
  const base = (perto ? ale(2, 4.5) : junto ? ale(3, 6) : ale(5, 10)) * (1.35 - .5 * m), n = f ? Math.round(ale(.3, 2.2) + (PEIXES[f.k].belisca ?? 1) - 1) : 0; eventos = []; let u = base; for (let i = 0; i < n; i++) { eventos.push([u, 'belisca']); u += ale(.7, 1.6); } eventos.push(f ? [u, 'leva'] : [base + 7, 'nada']);
  vai('espera', 'Espere o puxão', `Beliscada ainda não vale. Quando a linha for de vez, ${dedo() ? 'toque' : 'clique ou aperte Espaço'}.`);
}
function fisgou() { som.leva(); vibra(40); T_ = .35; D = 1; corre = .5; prox = 0; folga = 0; puxa = 0; seg = 0; vai('briga', 'Fisgou!', petr === 'canico' ? 'Segure para trazer. Se a linha ficar vermelha, solte.' : dedo() || !P.tecla ? 'Puxe para baixo, em braçadas. Se a linha ficar vermelha, alivie.' : 'Segure Espaço para puxar. Se a linha ficar vermelha, solte.'); }
function perdeu(h, d) { dito(h, '#ff9a7a'); novosPontos(); pronto(d); }
function brigar(dt) {
  const F = PEIXES[f.k].forca * cl(.42 + Math.sqrt(f.kg) * .42, .4, 1.35) * (1 - .35 * cl(seg / 22, 0, 1)); seg += dt; // cansa com o tempo
  if (petr === 'linha' && !P.tecla) { const v = desce / Math.max(dt, .008) / 620; desce = 0; puxa += (cl(P.down ? v : 0, 0, 1.25) - puxa) * Math.min(1, dt * 9); } else puxa += ((P.down ? 1 : 0) - puxa) * Math.min(1, dt * 12);
  const segura = P.down ? 1 : 0; if (corre > 0) { corre -= dt; if (corre <= 0) prox = ale(1.2, 2.8) / Math.max(.7, F); } else if ((prox -= dt) <= 0) { corre = ale(.6, 1.3) * cl(F, .6, 1.2); if (Math.random() < .5) som.peixe(); vibra(18); }
  if (corre > 0) { D += .17 * F * dt * (1 - .75 * Math.max(puxa, segura * .5)); T_ += (puxa * 1.15 * F + segura * .22 * F + .12 - (segura ? 0 : 1.25)) * dt; } else { D -= puxa * .36 / (.55 + F) * dt; T_ += (puxa * .34 * F - (1 - Math.min(1, puxa)) * .75) * dt; }
  T_ = cl(T_, 0, 1.05); D = Math.min(1.15, D); sx += puxa * dt * 60; if (puxa > .2) som.linha(T_); folga = T_ < .02 && !segura ? folga + dt : 0;
  if (T_ >= 1) { som.arrebenta(); vibra(90); perdeu('Escapou', 'Forçou demais e o peixe se soltou. Lance de novo'); } else if (folga > 4) perdeu('Escapou', 'A linha ficou frouxa e o peixe se soltou. Lance de novo'); else if (D <= 0) pegou();
}
function pegou() {
  som.peixe(); setTimeout(som.certo, 260); P.down = false; const p = PEIXES[f.k], m = `${f.cm} cm, ${pesoDe(f.kg)}`; const volta = porque(f, V ? rel.ano : .6); if (V) { const a = anotar(V, f); pego = a.novo ? 1 : a.maior ? 2 : 0; } f.volta = volta || (!V ? 'livre' : ''); const cheio = V && !volta && !cabeHoje(V, f.kg); f.cheio = cheio; novosPontos();
  vai('peixe', `${p.n}, ${m}`, volta ? `${volta}. Este volta para o rio.` : !V ? `${p.d} No passeio livre, todo peixe volta para o rio.` : cheio ? `Com este, passa de ${COTA} kg no dia. Este volta para o rio.` : p.d); $r('.sim')?.focus({ preventScroll: true });
}
function decidir(leva) { if (est !== 'peixe') return; if (leva && V && guardarPeixe(V, f)) { const s = caderno(V); pronto(s.kg > COTA - .15 ? 'Já deu o peixe de hoje: o que vier, volta para o rio' : 'Guardado para a brasa. Lance de novo'); } else { som.peixe(); pronto('Voltou para o rio. Lance de novo'); } caixa.focus({ preventScroll: true }); }

function passar(dt) {
  medir(); if (!fundo) pintarFundo(); t += dt; tt += dt; if (setas.size) { const v = 620 * dt, k = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map(x => setas.has(x)); mover(cl(P.x + (k[1] - k[0]) * v, -X0, X0), cl(P.y + (k[3] - k[2]) * v, -Y0, Y0)); }
  if (est === 'voa' && t > .55) caiu(); else if (est === 'espera') { if (marca && (marca.v -= dt * 3.2) <= 0) marca = null; while (est === 'espera' && eventos.length && t > eventos[0][0]) { const [, k] = eventos.shift(); if (k === 'belisca') { marca = { v: .75 }; som.belisca(); vibra(12); $r('h2').textContent = 'Beliscou. Espere'; } else if (k === 'leva') { som.leva(); vibra([30, 40, 30]); vai('leva', 'Agora!', dedo() ? 'Toque para fisgar.' : 'Clique ou aperte Espaço para fisgar.'); } else { novosPontos(); pronto('Nada por ali. Tente outro ponto ou outra isca'); } } } else if (est === 'leva' && t > 1.25) perdeu('Comeu a isca', 'Demorou, e o peixe comeu a isca. Lance de novo'); else if (est === 'briga' && dt) brigar(dt);
  cena(dt); chuva(); if (est === 'peixe') mostra(); else { linha(); sinal(); } if (dito_) { dito_.v -= dt * .7; if (dito_.v <= 0) dito_ = null; else { c.globalAlpha = Math.min(1, dito_.v * 2.5); letreiro(dito_.s, 0, mix(-30, 10, dito_.v), dito_.cor, 32); c.globalAlpha = 1; } }
}
function laco(ms) { if (!caixa) return; quadroId = requestAnimationFrame(laco); const dt = Math.min((ms - (ult || ms)) / 1000, .05); ult = ms; if (document.hidden) return; passar(dt); }

// ---------- abrir, comandos e fechar ----------
document.head.insertAdjacentHTML('beforeend', `<style>#pescaria{position:fixed;inset:0;z-index:8;display:grid;grid-template-rows:minmax(0,1fr) auto;background:var(--tinta);color:var(--papel);outline:0;animation:pes-abre .35s;user-select:none;-webkit-user-select:none}@keyframes pes-abre{from{opacity:0}}
#pescaria canvas{display:block;width:100%;height:100%;min-height:0;touch-action:none;cursor:crosshair}
#pescaria .fala{position:relative;padding:26px 24px max(16px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:12px 28px;min-height:128px}#pescaria .fala::before{content:"";position:absolute;inset:0 0 auto;height:14px;background:var(--faixa) center/17px 14px repeat-x}
#pescaria .txt{flex:1 1 20em;max-width:34em}#pescaria h2{margin:0;padding:0;background:none;color:var(--papel);font:700 clamp(19px,2vw,25px)/1.15 var(--letra);text-wrap:balance}#pescaria p{margin:3px 0 0;font-size:16px;line-height:1.35;text-wrap:pretty}
#pescaria button{font:700 17px/1 var(--letra);padding:5px 14px 0;min-height:44px;border:2px solid var(--papel);background:var(--tinta);color:var(--papel);white-space:nowrap}#pescaria button:hover,#pescaria .sim{background:var(--azul)}#pescaria button[aria-pressed=true]{background:var(--amar);color:var(--tinta)}
#pescaria button,#pescar:not([hidden]){display:inline-flex;align-items:center;justify-content:center;gap:7px}#pescaria button .ico,#pescar .ico{flex:none;width:21px;height:21px;margin-top:-5px}#pescaria .esc,#pescaria .fim{flex:none}#pescaria .esc{display:grid;gap:6px}#pescaria .esc div{display:flex;gap:6px}#pescaria .fim{display:flex;gap:8px}
@media(max-width:820px){#pescaria .fala{flex-wrap:wrap;justify-content:space-between;padding-inline:14px;min-height:212px;align-content:start;gap:10px}#pescaria .txt{flex:0 0 100%;max-width:none;order:-1;min-height:68px}#pescaria .esc{flex:1 1 0}#pescaria button{padding-inline:10px;font-size:16px}#pescaria .esc button{flex:auto}}
@media(max-height:480px){#pescaria .fala{flex-wrap:nowrap;min-height:84px;padding-block:16px 6px;gap:12px}#pescaria .fala::before{height:10px;background-size:12px 10px}#pescaria .txt{flex:1 1 12em;order:0;min-height:0}#pescaria p{font-size:13px;line-height:1.25}#pescaria h2{font-size:17px}#pescaria .esc{flex:none;gap:4px}#pescaria button{min-height:36px;font-size:14px;padding-inline:9px}}
#pescar{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:3;white-space:nowrap;font:700 20px/1 var(--letra);padding:6px 26px 0;min-height:54px;border:3px solid var(--papel);background:var(--tinta);color:var(--papel)}#pescar:hover{background:var(--azul)}body:has(:is(#encosta,#laca):not([hidden])) #pescar{bottom:138px}body:has(#praca:not([hidden])) #pescar,body:has(#abertura:not(.foi)) #pescar{display:none}
@media(pointer:coarse){#pescar{bottom:228px}body:has(:is(#encosta,#laca):not([hidden])) #pescar{bottom:290px}}@media(pointer:coarse) and (max-width:900px){body:has(.folha:not([hidden],dialog)) #pescar{display:none}}@media(max-height:480px) and (pointer:coarse){#pescar{bottom:76px}body:has(:is(#encosta,#laca):not([hidden])) #pescar{bottom:138px}}@media(max-height:480px){body:has(.folha:not([hidden],dialog)) #pescar{display:none}}</style>`);
const botao = document.createElement('button'); botao.id = 'pescar'; botao.hidden = true; document.body.append(botao); botao.onclick = () => comecar();

const quieto = () => vida.ancorado === true || Math.hypot(sim.b.vx, sim.b.vz) < .5 && Math.abs(sim.b.gas) < .1;
function impede() { // devolve por que não dá para pescar aqui, ou '' se dá
  const b = sim.b; if (vida.amarra) return 'Solte as cordas e pare num remanso para pescar'; if (!quieto()) return 'Pare o barco para pescar: perto da beira a água corre menos'; if (rio.prof(b.x, b.z) < .4) return 'Raso demais para pescar'; const v = vedado(b.x, b.z); return v ? `Aqui é proibido pescar: fica a menos de 200 m ${v.n}` : '';
}
let calma = 0; function vigiar() { const pode = !window.dupla?.ativa && vida.modo && !window.pausa && !vida.amarra && !impede() && !sim.b.rem; calma = pode ? calma + 1 : 0; botao.hidden = calma < 4; if (calma === 4) botao.innerHTML = ico('pescar') + (dedo() ? 'Pescar' : 'P: pescar'); } setInterval(vigiar, 350);

function botoes() {
  const e = $r('.esc'), m = $r('.fim'); e.hidden = est === 'peixe'; m.hidden = est !== 'peixe'; if (est === 'peixe') { m.innerHTML = f.volta || f.cheio ? `<button class="sim" data-p="solta">${ico('voltar')}Devolver</button>` : `<button class="sim" data-p="leva">${ico('prato')}Guardar</button><button data-p="solta">${ico('voltar')}Soltar</button>`; return; }
  e.innerHTML = `<div role="group" aria-label="Petrecho">${Object.keys(PETR).map(k => `<button data-p="petr:${k}" aria-pressed="${petr === k}">${ico(k === 'canico' ? 'pescar' : 'linha')}${PETR[k]}</button>`).join('')}</div><div role="group" aria-label="Isca">${Object.keys(ISCAS).map(k => `<button data-p="isca:${k}" aria-pressed="${isca === k}">${ico(k === 'peixe' ? 'peixes' : k)}${ISCAS[k]}</button>`).join('')}</div>`; for (const b of e.querySelectorAll('button')) b.disabled = est !== 'pronto' && est !== 'espera';
}
function clicar(e) {
  const b = e.target.closest('[data-p]'); if (!b) return; const [a, x] = b.dataset.p.split(':'); if (a === 'sai') return fechar(); if (a === 'leva' || a === 'solta') return decidir(a === 'leva'); if (est !== 'pronto' && est !== 'espera') return; if (a === 'petr') petr = x; if (a === 'isca') isca = x; const h = b.dataset.p; pronto(); caixa.querySelector(`[data-p="${h}"]`)?.focus({ preventScroll: true });
}
const comecar = () => window.dupla?.escolher() || abrir(); // a pesca em dupla pergunta primeiro
function abrir() {
  if (caixa || window.pausa || !vida.modo || document.querySelector('#quadro,#reparo,#almanaque,dialog[open],#abertura:not(.foi)')) return false; const nao = impede(); if (nao) { aviso(nao, 4); return false; }
  window.pausa = true; window.jogo?.tec.clear(); sim.soltarRemo(1); sim.soltarRemo(-1); V = vida.modo === 'vida' ? vida.V : null; foco = document.activeElement; barcoId = V ? V.s.barco : Object.keys(CASCO).find(k => window.jogo?.FROTA[k].nome === sim.T.nome) || 'montaria'; tur = turno(rel.hora); q = { onde: ambiente(rio, sim.b.x, sim.b.z), hora: rel.hora, fase: V ? rel.fase : 'vazante', lua: rel.lua || LUAS[3], isca, petrecho: petr }; botao.hidden = true; calma = 0; tt = ult = 0; dito_ = null; setas.clear(); fundo = null; Object.assign(P, { x: 0, y: 0, down: false, tecla: false });
  caixa = document.createElement('div'); caixa.id = 'pescaria'; caixa.tabIndex = -1; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'pes-n'); caixa.innerHTML = '<canvas></canvas><div class="fala"><div class="esc"></div><div class="txt" aria-live="polite"><h2 id="pes-n"></h2><p></p></div><div class="fim" hidden></div><button data-p="sai">Sair</button></div>'; document.body.append(caixa); tela = $r('canvas'); c = tela.getContext('2d'); medir();
  galho = q.onde === 'canal' ? null : { x: ale(.35, .8) * X0 * (Math.random() < .6 ? -1 : .8), y: topoAgua() + ale(40, 90) }; novosPontos(); caixa.onclick = clicar; pronto(); caixa.focus({ preventScroll: true }); caixa.t0 = performance.now();
  tela.addEventListener('pointerdown', e => { e.preventDefault(); if (P.down) return; P.id = e.pointerId; try { tela.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } onde(e, true); apertar(false); }); tela.addEventListener('pointermove', e => { if (P.down && e.pointerId !== P.id) return; onde(e); }); for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, e => { if (e.pointerId === P.id && !P.tecla) P.down = false; }); tela.oncontextmenu = e => e.preventDefault(); quadroId = requestAnimationFrame(laco); return true;
}
function onde(e, salto) { const r = tela.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / CSS, y = (e.clientY - r.top - r.height / 2) / CSS; if (salto) { P.x = x; P.y = y; } else mover(x, y); }
function mover(x, y) { if (P.down && est === 'briga') desce += Math.max(0, y - P.y); P.x = x; P.y = y; }
function apertar(tecla) {
  if (P.down || est === 'peixe') return; P.down = true; P.tecla = tecla; desce = 0; if (est === 'pronto' && t > .25) lancar(); else if (est === 'leva') fisgou(); else if (est === 'espera' && t > .4) { if (f && marca) perdeu('Cedo demais', 'Era só beliscada, e a isca se foi. Lance de novo'); else pronto('Linha recolhida. Lance em outro ponto'); }
}
function fechar() {
  if (!caixa) return; cancelAnimationFrame(quadroId); const m = Math.min(tt, 1800) / 60; caixa.remove(); caixa = tela = null; window.pausa = false; if (V && V === vida.V) { V.s.t += m; V.s.disp = Math.max(0, V.s.disp - m / 32); const av = V.envelhecer(m); if (av) aviso(av, 4); vida.salvar(); } (foco?.isConnected && foco !== document.body && foco !== botao ? foco : document.getElementById('tela')).focus({ preventScroll: true }); // pescar leva o tempo que levou: um minuto, uma hora do rio
}
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; if (!caixa) { if (e.code === 'KeyP' && !e.repeat && vida.modo && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName) && !window.pausa) { e.preventDefault(); comecar(); } return; }
  e.stopImmediatePropagation(); const b = document.activeElement, noBotao = b?.tagName === 'BUTTON' && caixa.contains(b); if (e.code === 'Tab') { e.preventDefault(); const l = [caixa, ...[...caixa.querySelectorAll('button:not(:disabled)')].filter(x => x.offsetParent)], i = l.indexOf(b); l[(i + (e.shiftKey ? l.length - 1 : 1) + l.length) % l.length].focus({ preventScroll: true }); return; }
  if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) fechar(); return; } if (noBotao && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { if (e.repeat) e.preventDefault(); return; } if (e.code.startsWith('Arrow')) { e.preventDefault(); setas.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) apertar(true); }
}, true);
addEventListener('keyup', e => { if (!caixa) return; setas.delete(e.code); if (e.code === 'Space' && P.tecla) { P.down = false; P.tecla = false; } }, true); addEventListener('blur', () => { setas.clear(); if (caixa) P.down = false; });

return window.pescaria = { abrir, fechar, impede, vigiar, passar, P, apertar, mover, desenhar(k, x, y, L, ctx) { const v = c; c = ctx; c.save(); c.translate(x, y); peixe(k, L); c.restore(); c = v; }, get est() { return est; }, get peixe() { return f; }, set peixe(v) { f = v; }, get T() { return T_; }, get D() { return D; }, get corre() { return corre; }, get q() { return q; }, get pontos() { return pontos; }, get aberta() { return !!caixa; }, pegou, novo: pronto }; // para testes no console
}
