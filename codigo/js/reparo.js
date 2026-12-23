// Minigame de reparo: o jogador conserta o casco e o motor com as mãos.
// js/vida.js abre com window.aoConsertar({ parte, barco, saude }, terminar) e recebe terminar(nota de 0 a 1), ou terminar(null) se a pessoa sair.
// O rio para enquanto window.pausa for verdadeiro. As formas são do jogo, sem grafismo de nenhum povo.
// A ordem do casco (algodão com zarcão batido com o ferro, breu por cima) é a dos calafates do Lago Grande, no Pará.
(() => {
const C = { tinta: '#1f130b', mata: '#33200f', palha: '#fbf1d8', verm: '#c5301f', vinho: '#7c1b12', amar: '#f0b62e', azul: '#17559c', noite: '#0c2440', cipo: '#8a5a2a', zarcao: '#e2582a', metal: '#aab4b6', metal2: '#7d898c' };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), ale = (a, b) => a + Math.random() * (b - a);
const CASCOS = { montaria: ['#7d5636', '#6b482c'], rabeta: ['#2f7f78', '#276b66'], batelao: ['#2c5cae', '#244e98'], linha: ['#e9dcc0', '#d8c8a6'], recreio: ['#e9ead9', '#d3d6c2'] };
const METAL = ['#9fabae', '#8d9a9e'], ehMetal = b => b === 'voadeira', ehPesado = b => ['batelao', 'linha', 'recreio', 'balsa'].includes(b);

// ---------- desenho ----------
let c = null, X0 = 470, Y0 = 330, LX = 600, LY = 340; // X0 e Y0: área garantida; LX e LY: até a borda da tela
const pol = (p, cor, borda, w = 3) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.lineJoin = 'miter'; c.stroke(); } };
const lin = (p, w, cor, ponta = 'butt') => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.strokeStyle = cor; c.lineWidth = w; c.lineCap = ponta; c.lineJoin = ponta === 'round' ? 'round' : 'miter'; c.stroke(); };
const bola = (x, y, r, cor, borda, w = 3) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.stroke(); } };
const los = (x, y, w, h, cor, borda, e) => pol([[x - w, y], [x, y - h], [x + w, y], [x, y + h]], cor, borda, e);
const ninho = (x, y, w, h, cs) => cs.forEach((k, i) => los(x, y, w * (1 - i / cs.length), h * (1 - i / cs.length), k));
const zig = (x0, x1, y, per, a) => { const p = []; let k = 0; for (let x = x0; x <= x1 + per / 2; x += per / 2) p.push([x, y + (k++ % 2 ? a : -a)]); return p; };
const em = (x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
const fundo = (cor, l1, l2) => { c.fillStyle = cor; c.fillRect(-LX - 5, -LY - 5, LX * 2 + 10, LY * 2 + 10); let k = 0; for (let y = -LY - 10; y < LY + 40; y += 38) lin(zig(-LX - 60, LX + 60, y, 96, 13), k++ % 3 ? 2 : 7, k % 3 ? l1 : l2); };
// curvas: cada ponto é [x, y] ou [cx, cy, x, y]
const forma = (p, cor, borda, w = 3.5) => { c.beginPath(); p.forEach((q, i) => i ? q.length > 2 ? c.quadraticCurveTo(...q) : c.lineTo(...q) : c.moveTo(...q)); c.closePath(); if (cor) { c.fillStyle = cor; c.fill(); } if (borda) { c.strokeStyle = borda; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); } };
const caps = (x0, y0, x1, y1, w, cor, borda = C.palha, e = 3) => { lin([[x0, y0], [x1, y1]], w + e * 2, borda, 'round'); lin([[x0, y0], [x1, y1]], w, cor, 'round'); };
const M = { claro: '#c9935a', meio: '#a06a38', esc: '#6d4421' }, A = { luz: '#e8eded', claro: '#c0c9ca', meio: '#98a4a7', esc: '#66747a' }, B = { luz: '#f7cf6b', claro: '#dda33a', meio: '#b47d26', esc: '#7a5217' };
// peça comprida com volume: faixa clara em cima, escura embaixo; r dá a meia largura ao longo do eixo
function torno(x0, x1, r, k) {
  const n = 18, v = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [x0 + (x1 - x0) * u, r(u)]; }), fx = (a, b, cor) => pol([...v.map(([x, w]) => [x, w * a]), ...[...v].reverse().map(([x, w]) => [x, w * b])], cor);
  pol([...v.map(([x, w]) => [x, -w]), ...[...v].reverse().map(([x, w]) => [x, w])], k.meio, C.tinta, 7); fx(-1, 1, k.meio); fx(-.8, -.25, k.claro); fx(.45, 1, k.esc);
}
const cabo = (x0, x1, g = 15) => { torno(x0, x1, u => g * (.78 + .3 * Math.sin(Math.PI * (u * 1.25 + .08)) ** 2 + (u > .93 ? -.25 : 0)), M); for (const u of [.12, .17]) lin([[x0 + (x1 - x0) * u, -g * .85], [x0 + (x1 - x0) * u, g * .85]], 2.5, C.tinta); };
const aro = (x, l, r, k = B) => torno(x, x + l, () => r, k);

// a ferramenta nasce na ponta que trabalha, que fica no ponteiro; k é o aumento
const peca = (x, y, a, k, f) => em(x, y, a, () => { c.scale(k, k); f(); });
const emPe = () => LY > LX; // tela em pé: a ferramenta fica mais a prumo, para caber
function letreiro(t, x, y, cor, tam = 27) { c.font = `700 ${tam}px "Josefin Sans", Rubik, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.strokeStyle = C.tinta; c.lineWidth = 9; c.strokeText(t, x, y); c.fillStyle = cor; c.fillText(t, x, y); }

// ---------- som: usa o que o jogo já faz, em golpes curtos ----------
const S = f => { const s = window.jogo?.som?.(); if (!s?.A || s.mudo || !s.nota) return; try { f(s, s.em(s.ouv.x, s.ouv.z, 1, .12), s.A.currentTime + .01); } catch { /* sem som, o conserto segue */ } };
let tRaspa = 0; const som = {
  raspa: v => { const n = performance.now(); if (n - tRaspa < 85) return; tRaspa = n; S((s, o, t) => s.sopro(o, t, .12, cl(v, .08, .3), ale(1300, 2300), ale(900, 1400), 1.6)); },
  golpe: f => S((s, o, t) => { s.nota(o, t, [300 + f * 60, 170], .08, .35 + f * .25, { tipo: 'triangle', at: .002 }); s.sopro(o, t, .06, .5, 1400, 480, 1.4, 'bandpass', .04); }),
  metal: f => S((s, o, t) => { for (const [m, a, d] of [[1, .3, .4], [2.76, .18, .25], [5.4, .08, .12]]) s.nota(o, t, [760 * m, 750 * m], d * (.6 + f * .5), a, { at: .002 }); s.sopro(o, t, .04, .4, 2600, 1200, 1.4, 'bandpass', .04); }),
  breu: () => { const n = performance.now(); if (n - tRaspa < 130) return; tRaspa = n; S((s, o, t) => { s.bolha(o, t, ale(170, 330), .1, .16); s.sopro(o, t, .2, .06, 3200, 2400, .8); }); },
  linha: () => { const n = performance.now(); if (n - tRaspa < 150) return; tRaspa = n; S((s, o, t) => s.range(o, t, ale(110, 170), .16, .35, 9)); },
  certo: () => S((s, o, t) => [523, 784].forEach((h, i) => s.nota(o, t + i * .09, [h, h], .22, .1, { tipo: 'triangle' }))),
  puxa: () => S((s, o, t) => { s.range(o, t, 150, .28, .6, 6); s.sopro(o, t, .25, .3, 500, 1700, 1.2, 'bandpass', .5); }),
  tosse: () => S((s, o, t) => { for (let i = 0; i < 3; i++) { s.nota(o, t + .16 + i * .15, [135 - i * 14, 55], .11, .5, { at: .003 }); s.sopro(o, t + .16 + i * .15, .09, .5, 620, 240, 1.2, 'bandpass', .05); } }),
  pega: (grave) => S((s, o, t) => { let u = t + .1; for (let i = 0; i < 26; i++) { s.nota(o, u, [grave ? 100 : 170, grave ? 46 : 80], .07, .42, { at: .003 }); s.sopro(o, u, .05, .3, 700, 260, 1.1, 'bandpass', .05); u += Math.max(grave ? .085 : .05, .17 - i * .012); } }),
  agua: () => S((s, o, t) => { s.sopro(o, t, 1.3, .4, 380, 900, .6, 'lowpass', .5); for (let i = 0; i < 12; i++) s.bolha(o, t + .3 + ale(0, 1.2), ale(260, 800), .08, .14); }),
};

// ---------- lascas, fumaça e palavras soltas ----------
let lascas = [], ditos = [];
const solta = (x, y, n, cor, o = {}) => { for (let i = 0; i < n && lascas.length < 220; i++) lascas.push({ x, y, vx: ale(-130, 130), vy: ale(-190, 30), g: 620, r: ale(3, 8), a: ale(0, 6), v: 1, d: 1.5, cor, ...o }); };
const dito = (t, x, y, cor) => ditos = [{ t, x: cl(x, -X0 + 90, X0 - 90), y: cl(y, -Y0 + 30, Y0 - 30), v: 1, cor }];
function soltos(dt) {
  lascas = lascas.filter(p => (p.v -= dt * p.d) > 0); for (const p of lascas) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = Math.min(1, p.v * 2); em(p.x, p.y, p.a + p.x * .02, () => los(0, 0, p.r * (p.cresce ? 2 - p.v : 1), p.r * (p.cresce ? 2 - p.v : .55), p.cor)); } c.globalAlpha = 1;
  ditos = ditos.filter(p => (p.v -= dt * .95) > 0); for (const p of ditos) { p.y -= 34 * dt; c.globalAlpha = Math.min(1, p.v * 2.5); letreiro(p.t, p.x, p.y, p.cor); } c.globalAlpha = 1;
}

// ---------- o ponteiro: mouse, dedo ou setas com Espaço ----------
const P = { x: 0, y: 0, down: false, tecla: false };
const volta = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };

// ========== CASCO ==========
const CEL = 30, PTS = 7;
function casco(barco, saude) {
  const metal = ehMetal(barco), n = saude > .72 ? 1 : saude > .38 ? 2 : 3, cor = metal ? METAL : CASCOS[barco] || CASCOS.montaria;
  const fendas = Array.from({ length: n }, (_, i) => ({ i, suja: Array.from({ length: CEL }, () => 1), dura: Array.from({ length: CEL }, () => ale(1, 1.7)), pinta: Array.from({ length: CEL * 3 }, () => [ale(0, 1), ale(-1, 1), ale(4, 9)]), est: Array(PTS).fill(0), ruim: Array(PTS).fill(false), breu: Array(CEL).fill(0), passou: Array(CEL).fill(false) }));
  const passoY = () => Math.min(165, Y0 * .5), X = () => X0 - 50, yF = i => (i - (n - 1) / 2) * passoY(), curva = x => -((x / 600) ** 2) * 34, y = (f, x) => yF(f.i) + curva(x), xc = i => -X() + (i + .5) / CEL * X() * 2, xp = j => -X() + (j + .5) / PTS * X() * 2;
  const perto = p => fendas.reduce((a, b) => Math.abs(p.y - y(b, p.x)) < Math.abs(p.y - y(a, p.x)) ? b : a);
  const beira = (x, k) => [x, curva(x) + k];

  function parede() { // tábuas ou chapas, de borda a borda
    const h = passoY(), ini = Math.floor(-LY / h) - 1, fim = Math.ceil(LY / h) + 1; const xs = []; for (let x = -LX - 20; x <= LX + 70; x += 40) xs.push(x);
    for (let k = ini; k <= fim; k++) {
      const a = (k + (n % 2 ? 0 : .5)) * h; pol([...xs.map(x => beira(x, a)), ...[...xs].reverse().map(x => beira(x, a + h + 1))], cor[((k % 2) + 2) % 2]);
      if (metal) { for (let x = -LX; x < LX; x += 46) for (const v of [15, h - 15]) { const q = beira(x + 10, a + v); bola(q[0], q[1], 4, '#c9d2d3'); bola(q[0], q[1] + 1.5, 3, '#808c90'); } lin(xs.map(x => beira(x, a + h * .5)), 2, '#b4bfc1'); }
      else { // veio da madeira, aparecendo sob a tinta gasta
        let s = (k + 40) * 97; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let j = 0; j < 5; j++) { const v = h * (.14 + j * .18), am = 2 + r() * 4, fz = r() * 9, de = -LX + r() * LX * .9, ate = de + LX * (.5 + r()); lin(xs.filter(x => x > de && x < ate).map(x => beira(x, a + v + Math.sin(x * .012 + fz) * am)), 1.6 + r() * 1.6, 'rgba(31,19,11,.22)'); }
        for (let j = 0; j < 2; j++) { const x = -LX + r() * LX * 2, q = beira(x, a + h * (.3 + r() * .4)); los(q[0], q[1], 15, 6, 'rgba(31,19,11,.3)'); los(q[0], q[1], 8, 3, C.tinta); }
        for (const x of [-LX * .74, -LX * .26, LX * .26, LX * .74]) for (const v of [14, h - 14]) { const q = beira(x, a + v); bola(q[0], q[1], 6.5, 'rgba(31,19,11,.5)'); bola(q[0] - 1, q[1] - 1, 3.5, A.meio); }
      }
      lin(xs.map(x => beira(x, a + 6)), 7, metal ? 'rgba(232,237,237,.55)' : 'rgba(251,241,216,.13)'); lin(xs.map(x => beira(x, a + h - 7)), 13, metal ? 'rgba(60,74,80,.28)' : 'rgba(31,19,11,.24)');
      lin(xs.map(x => beira(x, a)), 4, metal ? '#5d696d' : 'rgba(31,19,11,.8)');
    }
  }
  const caminho = f => { const p = []; for (let x = -X() - 14; x <= X() + 14.1; x += (X() * 2 + 28) / 24) p.push([x, y(f, x)]); return p; };
  function costura(f, t) {
    const L = X() * 2 / CEL; if (f.fechou) return; const cam = caminho(f);
    pol([[-X() - 60, y(f, -X() - 60)], ...cam.map(q => [q[0], q[1] - 10]), [X() + 60, y(f, X() + 60)], ...[...cam].reverse().map(q => [q[0], q[1] + 10])], metal ? '#4d585c' : C.tinta);
    if (metal) lin(cam.map(q => [q[0], q[1] - 11]), 3, '#d9e0e0');
    f.pinta.forEach(([u, v, r], i) => { const cel = i / 3 | 0, s = f.suja[cel]; if (s > .04) { const x = xc(cel) + (u - .5) * L * 1.2; los(x, y(f, x) + v * 9, r * (.5 + s * .8), r * .62 * (.5 + s * .7), metal ? (i % 3 ? '#e6e3d2' : '#c8bd9c') : (i % 3 ? '#6f6250' : '#94866c')); } });
    if (f.algodao || metal && f.limpa) for (let j = 0; j < PTS; j++) {
      const d = f.est[j], x = xp(j), Y = y(f, x), l = X() * 2 / PTS; if (metal) { const r = 15 - d * 2; if (f.ruim[j]) los(x, Y, 24, 15, '#59666a'); bola(x, Y - (1 - d) * 7 + 3, r, '#4d585c'); bola(x, Y - (1 - d) * 7, r, d >= 1 ? '#d5dcdc' : C.amar, C.tinta, 2.5); if (d < 1) bola(x - 4, Y - 11, 3.5, C.palha); continue; }
      // cordão de algodão com zarcão: sai fofo e afunda a cada batida
      const w = d >= 1 ? 12 : 25 - d * 10, m = 13; for (let i = 0; i <= m; i++) { const u = x - l / 2 + i / m * l, yy = y(f, u) + (d >= 1 ? 1 : Math.sin(i * 2.3 + j) * 3); em(u, yy, .62, () => { c.fillStyle = d >= 1 ? '#a83a1b' : i % 2 ? C.zarcao : '#f07a45'; c.beginPath(); c.ellipse(0, 0, l / m * .8, w / 2, 0, 0, TAU); c.fill(); }); } if (f.ruim[j]) { los(x, Y, 25, 8, C.tinta); }
    }
    const tinta = metal ? C.palha : '#2a160c', meio = (i, j) => ((f.breu[i] ?? f.breu[j]) + f.breu[j]) / 2;
    for (let i = 0; i < CEL; i++) if (f.breu[i] > .02) { const x = xc(i), Y = y(f, x), w0 = 11 + 9 * meio(i - 1, i), w1 = 11 + 9 * meio(i + 1, i), xa = x - L * (i ? .53 : 1), xb = x + L * (i < CEL - 1 ? .53 : 1); c.globalAlpha = Math.min(1, f.breu[i] * 2.2); pol([[xa, y(f, xa) - w0], [xb, y(f, xb) - w1], [xb, y(f, xb) + w1], [xa, y(f, xa) + w0]], tinta); c.globalAlpha = 1; if (f.passou[i]) pol([[x - 9, Y + 18], [x + 9, Y + 18], [x + 5, Y + 52], [x, Y + 62], [x - 5, Y + 52]], tinta); }
    for (let i = 0; i < CEL; i++) if (f.breu[i] >= .55) { const x = xc(i); lin([[x - L * .5, y(f, x - L * .5) - 9], [x + L * .5, y(f, x + L * .5) - 9]], 3.5, metal ? '#fffdf4' : '#a8662c'); }
  }
  const aviso = falta => { const q = 7 + Math.sin(performance.now() / 170) * 2.5; for (const f of fendas) for (const x of falta(f)) { los(x, y(f, x) - 38, q + 4, q + 4, C.tinta); los(x, y(f, x) - 38, q, q, C.amar); } }; // no fim da etapa, aponta o que ainda falta
  const pinta = () => { fendas.forEach(f => costura(f)); const e = E[passoAtual]; if (e.falta && e.feito > .6 && e.feito < 1) aviso(e.falta); }; const cels = teste => f => Array.from({ length: CEL }, (_, i) => i).filter(i => teste(f, i)).map(xc);

  const raspar = {
    n: metal ? 'Lixe a emenda' : 'Raspe a costura', dica: metal ? 'Esfregue por cima da emenda até sair a crosta branca.' : 'Esfregue por cima da costura até sair todo o calafeto velho.', certo: 1,
    falta: cels((f, i) => f.suja[i]), get feito() { const t = fendas.flatMap(f => f.suja); return t.filter(s => s === 0).length / t.length; },
    mexe(a, b) { const d = dist(a, b); if (d < .5) return; let tocou = 0; for (const f of fendas) for (let i = 0; i < CEL; i++) { if (!f.suja[i]) continue; const q = { x: xc(i), y: y(f, xc(i)) }, u = cl(((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / (d * d), 0, 1), r = Math.hypot(a.x + (b.x - a.x) * u - q.x, a.y + (b.y - a.y) * u - q.y); if (r < 34) { f.suja[i] -= Math.min(d, 60) * .016 / f.dura[i]; tocou++; if (Math.random() < .25) solta(q.x, q.y, 1, metal ? '#e6e3d2' : '#94866c'); if (f.suja[i] < .12) { f.suja[i] = 0; solta(q.x, q.y, 2, metal ? '#e6e3d2' : '#6f6250'); } } } if (tocou) som.raspa(d / 90); },
    maneja() { const { x, y } = P, a = (emPe() ? 1.1 : .62) + (P.down ? .03 * Math.sin(performance.now() / 40) : 0);
      if (metal) { peca(x, y + 12, -.08, 1.3, () => { pol([[-92, 6], [96, 6], [96, 50], [-92, 50]], M.meio, C.tinta, 4); pol([[-90, 8], [94, 8], [94, 20], [-90, 20]], M.claro); lin([[-70, 34], [40, 34]], 2.5, M.esc); lin([[-20, 42], [80, 42]], 2.5, M.esc); pol([[-98, -10], [102, -10], [102, 8], [-98, 8]], '#8c4a2c', C.tinta, 4); for (let i = 0; i < 26; i++) los(-92 + i * 7.5, -5 + (i * 5) % 9, 2.4, 2.4, i % 3 ? '#d08a5a' : C.tinta); ninho(2, 32, 20, 13, [C.verm, C.palha, C.verm]); pol([[-98, 6], [-84, 6], [-84, 40], [-98, 34]], '#8c4a2c', C.tinta, 3); pol([[88, 6], [102, 6], [102, 34], [88, 40]], '#8c4a2c', C.tinta, 3); }); return; }
      peca(x, y, a, emPe() ? 1.12 : 1.32, () => { // gancho: haste de aço virada na ponta, como lima velha dobrada
        forma([[-4, -30], [16, -34], [30, -22, 36, -9], [140, -11], [140, 11], [30, 10], [6, 8, 2, -8]], A.meio, C.tinta, 4); forma([[2, -28], [14, -31], [26, -20, 33, -7], [140, -9], [140, -2], [30, -1], [12, -4, 8, -16]], A.luz); pol([[-4, -30], [16, -34], [4, -8]], A.claro, C.tinta, 3); for (let i = 0; i < 9; i++) lin([[52 + i * 9, 8], [58 + i * 9, 0]], 2, A.esc); cabo(150, 318, 19); aro(134, 24, 16); ninho(238, 0, 26, 13, [C.verm, C.tinta, C.amar]); bola(306, 0, 4, C.tinta); }); },
    fim() { fendas.forEach(f => f.limpa = f.algodao = true); },
  };

  const LO = .68, HI = .95; const bater = {
    n: metal ? 'Bata os rebites' : 'Bata o algodão', dica: 'Segure para erguer o maço e solte quando a força chegar na faixa amarela.', forca: 0, ida: 1, alvo: null, golpe: 0,
    get feito() { const t = fendas.flatMap(f => f.est); return t.filter(d => d >= 1).length / t.length; },
    get certo() { const t = fendas.flatMap(f => f.ruim); return 1 - t.filter(Boolean).length / t.length; },
    mira(p) { let m = null, dm = 1e9; for (const f of fendas) for (let j = 0; j < PTS; j++) if (f.est[j] < 1) { const q = { f, j, x: xp(j), y: y(f, xp(j)) }, d = dist(p, q); if (d < dm) { dm = d; m = q; } } return m; },
    baixa() { this.alvo = this.mira(P); this.forca = 0; this.ida = 1; this.erguido = !!this.alvo; },
    passo(dt) { if (this.golpe > 0) this.golpe -= dt; if (!P.down) { if (this.golpe <= 0) this.alvo = this.mira(P); return; } if (!this.erguido) return; this.forca += dt * this.ida * .95; if (this.forca > 1.15) { this.forca = 1.15; this.ida = -1; } if (this.forca < 0) { this.forca = 0; this.ida = 1; } },
    solta() { const q = this.alvo, F = this.forca; if (!this.erguido || !q) return; this.erguido = false; this.golpe = .16; (metal ? som.metal : som.golpe)(F); treme = Math.min(1, F) * 6; solta(q.x, q.y, 5, metal ? C.palha : C.zarcao);
      if (F > HI) { q.f.est[q.j] = 1; q.f.ruim[q.j] = true; dito('Forte demais', q.x, q.y - 60, '#ff9a7a'); } else if (F >= LO) { q.f.est[q.j] = 1; dito('No ponto', q.x, q.y - 60, C.amar); } else { q.f.est[q.j] += F * .55; if (q.f.est[q.j] >= .85) q.f.est[q.j] = 1; dito('Fraco', q.x, q.y - 60, C.palha); } },
    maneja() {
      const q = this.alvo; if (!q) return; const up = this.erguido ? cl(this.forca, 0, 1.15) : this.golpe > 0 ? 0 : .2, m = q.x > 40 ? -1 : 1, desce = q.y < -20 ? 1 : -1, a = desce * (emPe() ? .98 : .74), L = 168, la = Math.min(62, X() / PTS);
      c.save(); c.translate(q.x, q.y); c.scale(m, 1); const hx = Math.cos(a), hy = Math.sin(a), t = q.f.est[q.j] >= 1 ? 0 : 5;
      em(hx * t, hy * t, a, () => { // ferro de calafate: lâmina em leque, pescoço fino e cabeça redonda; no alumínio, um estampo
        if (metal) { torno(2, L - 14, u => u < .16 ? 11 + u * 50 : 19, A); for (let i = 0; i < 6; i++) lin([[44 + i * 14, -17], [52 + i * 14, 17]], 2.5, A.esc); }
        else { forma([[0, -la], [-9, 0, 0, la], [34, la * .72], [52, 14, 72, 11], [L - 10, 12], [L - 10, -12], [72, -11], [52, -14, 34, -la * .72]], A.meio, C.tinta, 4); forma([[3, -la + 5], [-3, -la * .3, -2, -4], [40, -5], [70, -4], [L - 10, -4], [L - 10, -10], [72, -9], [50, -12, 32, -la * .68]], A.luz); lin([[9, -la * .82], [3, 0], [9, la * .82]], 3, A.esc); }
        forma([[L - 14, -23], [L + 6, -24, L + 8, 0], [L + 6, 24, L - 14, 23], [L - 20, 0, L - 14, -23]], A.claro, C.tinta, 4); forma([[L - 11, -18], [L, -18, L + 2, -3], [L - 12, -3]], A.luz); });
      // maço torneado: dois barris com aro e fenda, miolo quadrado com rebites de cobre
      const cab = 225, meio = L + (metal ? 66 : 104), nx = -hy * -desce, ny = hx * -desce, gx = hx * meio + nx * cab, gy = hy * meio + ny * cab, giro = -desce * up * .52;
      em(gx, gy, giro, () => em(-nx * cab, -ny * cab, a, () => { c.scale(1.12, 1.12);
        const v = -desce, h = (p, r) => [p, r * v]; em(0, 0, Math.PI / 2 * v, () => { torno(0, cab + 62, u => 13 + 4 * Math.sin(Math.PI * u) + (u > .8 ? 3 : 0), M); });
        if (metal) { torno(-56, -20, () => 23, A); torno(-22, 24, () => 17, A); torno(20, 58, u => 21 * Math.sqrt(1 - (u * .96) ** 2) + 4, A); pol([[-14, -21], [16, -21], [16, 21], [-14, 21]], A.meio, C.tinta, 4); los(1, 0, 9, 9, A.esc); return; }
        for (const k of [-1, 1]) { c.save(); c.scale(k, 1); torno(24, 82, u => 31 - u * 3, M); lin([[36, 0], [66, 0]], 6, C.tinta, 'round'); bola(36, 0, 5, C.tinta); bola(66, 0, 5, C.tinta); aro(76, 16, 31, B); c.restore(); }
        pol([[-28, -34], [28, -34], [28, 34], [-28, 34]], M.meio, C.tinta, 4); pol([[-25, -31], [25, -31], [25, -14], [-25, -14]], M.claro); for (const [x, y] of [[-17, -20], [17, -20], [-17, 20], [17, 20]]) bola(x, y, 5, '#d9793f', C.tinta, 2); ninho(0, 0, 14, 17, [C.verm, C.tinta, C.amar]); }));
      c.restore();
    },
    sinal() { // força: coluna de losangos, com a faixa certa em amarelo
      const q = this.alvo; if (!q) return; const gx = cl(q.x + (q.x > 40 ? 235 : -235), -X0 + 36, X0 - 36), gy = cl(q.y - 20, -Y0 + 130, Y0 - 130), H = 220, m = 11, v = this.erguido ? this.forca / 1.15 : 0; pol([[gx - 28, gy + H / 2 + 14], [gx - 28, gy - H / 2 - 14], [gx + 28, gy - H / 2 - 14], [gx + 28, gy + H / 2 + 14]], C.tinta, C.palha, 3.5); const Y = f => gy + H / 2 - f / 1.15 * H; pol([[gx - 26, Y(LO)], [gx - 26, Y(HI)], [gx + 26, Y(HI)], [gx + 26, Y(LO)]], C.amar);
      for (let i = 0; i < m; i++) { const f = (i + .5) / m, yy = gy + H / 2 - f * H, bom = f * 1.15 >= LO && f * 1.15 <= HI; los(gx, yy, 15, 9, v >= f ? (bom ? C.tinta : f * 1.15 > HI ? C.verm : C.palha) : bom ? '#d79a1f' : '#4a3422'); } if (this.erguido) { const yy = Y(this.forca); pol([[gx - 48, yy - 12], [gx - 27, yy], [gx - 48, yy + 12]], C.palha, C.tinta, 3); pol([[gx + 48, yy - 12], [gx + 27, yy], [gx + 48, yy + 12]], C.palha, C.tinta, 3); }
    },
  };

  const breu = {
    n: metal ? 'Passe o vedante' : 'Passe o breu quente', dica: `Segure e corra ${metal ? 'a emenda' : 'a costura'} de ponta a ponta. Se parar, escorre.`, quente: 0,
    falta: cels((f, i) => f.breu[i] < .55), get feito() { const t = fendas.flatMap(f => f.breu); return t.filter(b => b >= .55).length / t.length; },
    get certo() { const t = fendas.flatMap(f => f.passou); return cl(1 - t.filter(Boolean).length / t.length * 2.2, 0, 1); },
    baixa() { this.quente = .5; this.parado = 0; this.ax = P.x; this.f = null; },
    passo(dt) {
      if (!P.down) return; this.quente = Math.min(1, this.quente + dt * 5); const f = perto(P); if (Math.abs(P.y - y(f, P.x)) > 52) { this.ax = P.x; this.f = null; return; } if (this.f !== f) { this.f = f; this.ax = P.x; }
      const i0 = cl((this.ax + X()) / (2 * X()) * CEL, 0, CEL - .001), i1 = cl((P.x + X()) / (2 * X()) * CEL, 0, CEL - .001), a = Math.floor(Math.min(i0, i1)), b = Math.floor(Math.max(i0, i1)), k = 7 * dt * this.quente / (b - a + 1); this.ax = P.x; if (Math.abs(P.x) > X() + 30) return;
      for (let i = a; i <= b; i++) { for (const [v, m] of [[i, 1], [i - 1, .4], [i + 1, .4]]) if (v >= 0 && v < CEL) f.breu[v] = Math.min(1.3, f.breu[v] + m * Math.max(k, b > a ? .22 * this.quente : 0)); }
      const aqui = Math.floor(i1); this.parado = aqui === this.cel ? (this.parado || 0) + dt : 0; this.cel = aqui; if (this.parado > .55) { const i = aqui; if (!f.passou[i]) { f.passou[i] = true; dito('Escorreu', xc(i), y(f, xc(i)) - 46, '#ff9a7a'); } } som.breu();
      if (!metal && Math.random() < dt * 14) solta(P.x, P.y - 12, 1, 'rgba(251,241,216,.35)', { g: -40, vx: ale(-15, 15), vy: -60, r: ale(9, 15), d: .9, cresce: 1 });
    },
    maneja() { const { x, y } = P, a = emPe() ? 1.15 : metal ? .95 : .66, n = performance.now();
      if (metal) { peca(x, y, a, emPe() ? 1.05 : 1.2, () => { torno(0, 78, u => 6 + u * 13, { claro: '#fffdf4', meio: '#e6dcc0', esc: '#c2b48f' }); aro(74, 18, 24, { claro: '#e0553f', meio: C.verm, esc: C.vinho }); torno(92, 262, () => 34, { claro: '#fffdf4', meio: '#eadfc2', esc: '#c2b48f' }); for (let i = 0; i < 3; i++) ninho(118 + i * 58, 0, 21, 27, [C.azul, C.palha, C.verm]); torno(262, 350, () => 7, A); pol([[346, -26], [358, -26], [358, 26], [346, 26]], C.verm, C.tinta, 4); }); return; }
      peca(x, y, a, emPe() ? 1.1 : 1.3, () => { // boneca de pano na ponta do pau, amarrada com corda
        torno(80, 345, u => 14 + 2 * Math.sin(u * 9), M); forma([[-26, -6], [-30, -34, 2, -40], [48, -46, 84, -22], [84, 22], [50, 46, 6, 38], [-30, 32, -26, -6]], '#2a160c', C.tinta, 4); for (let i = 0; i < 6; i++) { const v = -28 + i * 11; c.beginPath(); c.moveTo(-16 + Math.abs(v) * .3, v); c.quadraticCurveTo(30, v * 1.35, 84, v * .55); c.strokeStyle = i % 2 ? '#6b3c1c' : '#a8662c'; c.lineWidth = 4; c.stroke(); }
        for (let i = 0; i < 4; i++) caps(82 + i * 9, -21, 86 + i * 9, 21, 6, C.palha, C.cipo, 2); caps(100, 20, 118, 40, 5, C.palha, C.cipo, 2); });
      if (P.down) { const u = n / 420 % 1; c.globalAlpha = 1 - u; forma([[x - 16, y + 30 + u * 46], [x - 25, y + 48 + u * 46, x - 16, y + 52 + u * 46], [x - 7, y + 48 + u * 46, x - 16, y + 30 + u * 46]], '#2a160c'); c.globalAlpha = 1; } },
    frente() { if (metal) return; // panela de três pés, com brasa
      const n = performance.now(); em(-LX + 125, LY - 82, 0, () => { c.scale(.82, .82); for (const x of [-52, 0, 52]) pol([[x - 7, 30], [x + 7, 30], [x + 4 + x * .22, 82], [x - 6 + x * .22, 82]], C.tinta); for (let i = 0; i < 7; i++) los(-66 + i * 22, 74 + (i % 2) * 5, 17, 13 + 5 * Math.sin(n / 160 + i * 2), i % 2 ? C.amar : C.verm);
        forma([[-84, -34], [-92, 48, 0, 50], [92, 48, 84, -34]], '#2f2a28', C.palha, 4); forma([[-70, -20], [-70, 26, -26, 36], [-52, 8, -50, -20]], '#5a5250'); c.beginPath(); c.ellipse(0, -34, 86, 20, 0, 0, TAU); c.fillStyle = '#4a4341'; c.fill(); c.strokeStyle = C.palha; c.lineWidth = 4; c.stroke(); c.beginPath(); c.ellipse(0, -32, 72, 13, 0, 0, TAU); c.fillStyle = '#2a160c'; c.fill(); for (let i = 0; i < 4; i++) { const u = (n / 900 + i * .27) % 1; c.beginPath(); c.ellipse(-44 + i * 29, -32, 13 * u, 5 * u, 0, 0, TAU); c.strokeStyle = '#a8662c'; c.lineWidth = 3 * (1 - u); c.stroke(); } }); if (Math.random() < .05) solta(-LX + 125 + ale(-30, 30), LY - 121, 1, 'rgba(251,241,216,.3)', { g: -30, vx: ale(-8, 14), vy: -50, r: ale(10, 18), d: .6, cresce: 1 }); },
  };

  // prova d'água: o rio sobe e mostra onde ficou falha
  const prova = { t: 0, prova: true, get feito() { return this.t > 2.6 ? 1 : 0; }, certo: 1, n: 'Prova d’água', dica: metal ? 'O casco volta para o rio.' : 'O casco volta para o rio, a madeira incha e fecha a costura.', inicio() { som.agua(); }, passo(dt) { this.t += dt; },
    frente() { const u = cl(this.t / 1.7, 0, 1), k = 1 - (1 - u) ** 2, na = LY + 30 - k * (LY + Y0 * .62 + 30), T = this.t * 26; c.globalAlpha = .62; pol([...zig(-LX - 80 + T % 90, LX + 90, na, 90, 9), [LX + 90, LY + 9], [-LX - 90, LY + 9]], C.azul); c.globalAlpha = 1; for (let i = 0; i < 12; i++) { const Y = na + i * i * 7 + i * 14; if (Y < LY + 20) lin(zig(-LX - 90 + (i % 2 ? T : -T) % 90, LX + 90, Y, 90, 9), i % 3 ? 2 : 6, i % 3 === 0 ? C.palha : '#5b93cf'); }
      if (u >= 1) for (const f of fendas) for (let j = 0; j < PTS; j++) if (f.ruim[j] && Math.random() < .25) solta(xp(j), y(f, xp(j)), 1, C.palha, { g: -260, vx: ale(-20, 20), vy: -40, r: ale(4, 9) }); } };
  const E = [raspar, bater, breu, prova]; return { etapas: E, parede, pinta, fendas };
}

// ========== MOTOR ==========
function motor(barco) {
  const pesado = ehPesado(barco), VOLTAS = 6;
  const seta = (r, a0, sent) => { // arco de losangos que corre no sentido do giro
    for (let i = 0; i < 9; i++) { const a = a0 + sent * i * .17; c.globalAlpha = .25 + i * .09; los(Math.cos(a) * r, Math.sin(a) * r, 8, 8, C.amar); } c.globalAlpha = 1; const a = a0 + sent * 1.6; em(Math.cos(a) * r, Math.sin(a) * r, a + sent * Math.PI / 2, () => pol([[-13, -17], [19, 0], [-13, 17]], C.amar, C.tinta, 3)); };

  const helice = {
    n: 'Desenrole a linha da hélice', dica: 'Segure a ponta da linha e gire no sentido da seta, sem dar tranco.', resta: VOLTAS, ten: 0, erros: 0, a: null, w: 0, ang: -.6,
    get feito() { return 1 - this.resta / VOLTAS; }, get certo() { return cl(1 - this.erros * .2, 0, 1); },
    parede() { fundo(C.noite, '#1c4672', '#16365c'); // tubo comprido da rabeta, com a quilha que protege a hélice
      const a = Math.atan2(LY * .62, LX + 20), L = Math.hypot(LX + 20, LY * .62) + 60; em(0, 0, a, () => { forma([[-300, 18], [-120, 120, -28, 150], [2, 146], [-20, 60, -60, 18]], A.esc, C.tinta, 5); forma([[-270, 20], [-120, 96, -40, 122], [-60, 60, -92, 20]], A.meio); torno(-L, -62, () => 27, A); aro(-150, 34, 34, { claro: '#e0553f', meio: C.verm, esc: C.vinho }); for (const u of [-142, -126]) for (const v of [-20, 20]) bola(u + 3, v, 4.5, A.luz, C.tinta, 2); torno(-66, -16, u => 31 + u * 8, A); }); },
    pinta() { const pa = [[14, -24], [30, -84, 92, -104], [168, -124, 208, -66], [226, -28, 190, 14], [150, 50, 84, 42], [42, 38, 14, 22]];
      for (let i = 0; i < 3; i++) em(0, 0, i * TAU / 3 + .35, () => { forma(pa, B.claro, C.tinta, 5); forma([[20, 18], [90, 6, 200, -40], [214, -12, 186, 12], [148, 45, 84, 38], [46, 34, 20, 18]], B.meio); forma([[40, -48], [70, -92, 110, -96], [160, -108, 192, -70], [130, -80, 40, -48]], B.luz); c.beginPath(); c.moveTo(30, -4); c.quadraticCurveTo(110, -14, 196, -48); c.strokeStyle = B.esc; c.lineWidth = 3; c.stroke(); lin([[120, 20], [150, 8]], 3, B.esc); lin([[132, 26], [156, 16]], 3, B.esc); pol([[206, -30], [196, -26], [208, -18]], C.noite, C.tinta, 2.5); });
      bola(0, 0, 54, C.tinta); bola(0, 0, 48, B.meio); c.beginPath(); c.arc(0, 0, 40, Math.PI * .95, Math.PI * 1.75); c.strokeStyle = B.luz; c.lineWidth = 10; c.stroke(); const m = Math.ceil(this.resta * 4); for (let i = 0; i < m; i++) { c.beginPath(); c.ellipse(Math.sin(i * 2.1) * 5, Math.cos(i * 1.7) * 5, 50 + i * 1.8, 42 + i * 1.6 + Math.sin(i) * 4, i * .63, 0, TAU); c.strokeStyle = C.noite; c.lineWidth = 6; c.stroke(); c.strokeStyle = i % 4 ? '#e4ecd9' : '#8fb39a'; c.lineWidth = 3.6; c.stroke(); }
      for (let i = 0; i < Math.ceil(this.resta); i++) em(Math.cos(i * 2.2 + 1) * (62 + i * 4), Math.sin(i * 2.2 + 1) * (56 + i * 4), i * 2.2 + 1.5, () => { forma([[0, 0], [16, -24, 46, -20], [40, 8, 0, 0]], '#3f8a4c', C.tinta, 3); lin([[4, -2], [38, -15]], 2.5, '#a9cf86'); }); // aguapé preso junto
      pol(Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6 + .3) * 27, Math.sin(i * TAU / 6 + .3) * 27]), A.meio, C.tinta, 4); bola(0, 0, 17, A.luz, C.tinta, 3); lin([[-34, 9], [34, -9]], 7, C.tinta, 'round'); lin([[-34, 9], [34, -9]], 3, A.claro, 'round'); },
    vira(d, dt) { this.w += (Math.abs(d) / Math.max(dt, .008) - this.w) * Math.min(1, dt * 9); this.ang += d; if (d < 0) { this.resta = Math.max(0, this.resta + d / TAU); if (d < -.01) som.linha(); if (this.resta < .04) this.resta = 0; } else this.resta = Math.min(VOLTAS, this.resta + d / TAU); },
    baixa() { this.a = null; }, passo(dt) { let d = 0; if (P.down) { if (P.tecla) d = -7 * dt; else if (Math.hypot(P.x, P.y) > 50) { const a = Math.atan2(P.y, P.x); d = this.a === null ? 0 : volta(a, this.a); this.a = a; if (Math.abs(d) > 1.6) d = 0; } } this.vira(d, dt);
      this.ten = cl(this.ten + (this.w > 13 ? dt * 2.6 : -dt * 1.3), 0, 1); if (this.ten >= 1) { this.ten = 0; this.w = 0; this.resta = Math.min(VOLTAS, this.resta + .7); this.erros++; treme = 6; dito('Enroscou', 0, -110, '#ff9a7a'); som.golpe(.4); } },
    pega() { const r = P.down && !P.tecla ? cl(Math.hypot(P.x, P.y), 100, 330) : 235, a = P.down && !P.tecla ? Math.atan2(P.y, P.x) : this.ang; return [r, a, Math.cos(a) * r, Math.sin(a) * r]; },
    maneja() { const [r, a, x, y] = this.pega(), r0 = 50 + this.resta * 6.5, b = a - Math.acos(cl(r0 / r, 0, 1)), bx = Math.cos(b) * r0, by = Math.sin(b) * r0, e = Math.atan2(y - by, x - bx); lin([[bx, by], [x, y]], 8, C.tinta); lin([[bx, by], [x, y]], 4.5, this.ten > .35 ? '#ff7a55' : '#e4ecd9');
      peca(x, y, e + Math.PI / 2, 1.35, () => { torno(-84, 84, u => 13 + 5 * Math.abs(u * 2 - 1), M); const k = 3 + Math.round((VOLTAS - this.resta) * 1.4); for (let i = 0; i < k; i++) caps(-66 + (i % 6) * 5, -15 - (i / 6 | 0) * 2, -62 + (i % 6) * 5, 15 + (i / 6 | 0) * 2, 3, '#e4ecd9', C.tinta, 1.5); }); },
    sinal() { seta(X0 * .56 > 262 ? 262 : X0 * .84, performance.now() / 700 % TAU, -1); if (this.ten > .35) letreiro('Devagar', 0, -Y0 + 34, '#ff9a7a'); },
  };

  // sujeira esfregada fora: serve para a vela e para o filtro
  const sujos = f => Array.from({ length: 64 }, (_, i) => { const [x, y] = f(i); return { x, y, r: ale(10, 24), a: ale(0, 3), v: 1 }; });
  const VY = 20, PORC = { claro: '#fffdf4', meio: '#eee2c4', esc: '#c4b48c' }, vela = (gap, aperta) => { // vela deitada, com a ponta à direita
    em(0, VY, 0, () => { torno(-345, -300, u => 17 + (u > .3 && u < .7 ? -4 : 0), A); torno(-304, -246, u => 24 + u * 9, PORC); torno(-250, -88, u => 58 + u * 12, PORC); for (const x of [-222, -194, -166]) { lin([[x, -60], [x, 62]], 7, '#c4b48c'); lin([[x - 5, -60], [x - 5, 62]], 3, '#fffdf4'); } ninho(-124, 0, 20, 30, [C.verm, C.palha, C.verm]);
      pol([[-92, -106], [-8, -106], [-8, 106], [-92, 106]], A.meio, C.tinta, 5); pol([[-89, -103], [-11, -103], [-11, -46], [-89, -46]], A.claro); pol([[-89, -46], [-11, -46], [-11, 44], [-89, 44]], A.meio); pol([[-89, 44], [-11, 44], [-11, 103], [-89, 103]], A.esc); pol([[-84, -96], [-16, -96], [-16, -86], [-84, -86]], A.luz); for (const v of [-46, 44]) lin([[-90, v], [-10, v]], 3.5, C.tinta);
      torno(-10, 8, () => 86, B); torno(6, 112, () => 74, A); for (let x = 14; x < 108; x += 15) { lin([[x, -74], [x + 8, 74]], 6, A.esc); lin([[x + 5, -72], [x + 11, 40]], 2.5, A.luz); } pol([[106, -74], [114, -74], [114, 74], [106, 74]], A.claro, C.tinta, 4); torno(114, 152, u => 38 - u * 13, PORC); torno(150, 186, () => 13, A); });
    const e = 186 + gap, v = aperta ? { luz: '#f08a70', claro: C.verm, esc: C.vinho } : { luz: B.luz, claro: C.amar, esc: B.meio }; pol([[108, VY - 74], [108, VY - 50], [e, VY - 50], [e, VY + 16], [e + 26, VY + 16], [e + 26, VY - 74]], v.claro, C.tinta, 5); pol([[112, VY - 71], [e + 22, VY - 71], [e + 22, VY - 65], [112, VY - 65]], v.luz); pol([[e + 17, VY - 62], [e + 23, VY - 62], [e + 23, VY + 13], [e + 17, VY + 13]], v.esc); };
  const limpar = {
    n: pesado ? 'Lave o filtro' : 'Limpe a vela', dica: pesado ? 'Esfregue até sair toda a borra do combustível.' : 'Esfregue com a escova até sair todo o carvão.', certo: 1, sujo: sujos(i => pesado ? [ale(-108, 108), ale(-130, 150)] : i < 40 ? [ale(100, 262), VY + ale(-80, 40)] : [ale(-6, 112), VY + ale(-74, 74)]),
    get feito() { return this.sujo.filter(s => !s.v).length / this.sujo.length; }, parede() { fundo(pesado ? '#5a1d10' : C.vinho, '#8f2114', '#651409'); },
    pinta() { if (pesado) { em(0, 0, Math.PI / 2, () => { torno(-172, -140, () => 118, B); torno(-142, 172, u => 116 - u * 9, PORC); }); for (let i = -6; i <= 6; i++) { lin([[i * 17.6, -140], [i * 16.4, 170]], 6, i > 2 ? '#a89668' : '#c4b48c'); lin([[i * 17.6 - 5, -140], [i * 16.4 - 5, 170]], 2.5, '#fffdf4'); } em(0, 0, Math.PI / 2, () => { aro(-12, 20, 117, A); torno(168, 200, u => 118 - u * 6, B); torno(-214, -170, u => 136 + u * 16, A); torno(-240, -212, () => 46, A); }); for (let i = -2; i < 3; i++) ninho(i * 54, -192, 19, 15, [C.tinta, C.amar, C.tinta]); } else vela(78);
      for (const s of this.sujo) if (s.v) { c.globalAlpha = Math.min(1, s.v * 1.4); em(s.x, s.y, s.a, () => { los(0, 0, s.r, s.r * .7, pesado ? '#3b2a12' : '#17110d'); los(-s.r * .2, -s.r * .2, s.r * .4, s.r * .2, pesado ? '#6b4d20' : '#43372e'); }); c.globalAlpha = 1; } },
    mexe(a, b) { const d = dist(a, b); let t = 0; for (const s of this.sujo) if (s.v && Math.min(Math.hypot(b.x - s.x, b.y - s.y), Math.hypot((a.x + b.x) / 2 - s.x, (a.y + b.y) / 2 - s.y)) < 38) { t++; s.v -= Math.min(d, 60) * .013; if (s.v < .15) { s.v = 0; solta(s.x, s.y, 2, pesado ? '#6b4d20' : '#17110d'); } } if (t) som.raspa(d / 90); },
    maneja() { const { x, y } = P, a = (emPe() ? .85 : .3) + (P.down ? .03 * Math.sin(performance.now() / 40) : 0); // escova de aço: quatro carreiras de fios num cabo de madeira
      peca(x, y, a, emPe() ? 1.1 : 1.3, () => { for (let i = 0; i < 17; i++) { const u = -62 + i * 7.6, d = P.down ? 7 * Math.sin(i + performance.now() / 50) : 0; lin([[u, 22], [u + d - 4, -20 + (i % 3) * 3]], 5, C.tinta); lin([[u, 22], [u + d - 4, -18 + (i % 3) * 3]], 2.8, i % 2 ? B.luz : B.claro); }
        forma([[-76, 14], [70, 14], [120, 16, 150, 22], [215, 10, 286, 26], [306, 38, 288, 54], [220, 62, 150, 52], [110, 46, 70, 46], [-76, 46]], M.meio, C.tinta, 4.5); forma([[-72, 18], [70, 18], [120, 20, 150, 26], [215, 15, 280, 29], [215, 24, 150, 33], [120, 27, 70, 27], [-72, 27]], M.claro); for (let i = 0; i < 9; i++) bola(-62 + i * 16, 36, 3, M.esc); bola(280, 40, 7, C.vinho, C.tinta, 3); }); },
  };
  const CERTA = 34, folga = {
    n: 'Acerte a folga da vela', dica: 'Arraste a haste amarela até encostar na lâmina, sem apertar, e solte.', gap: 78, ok: 0, erros: 0, get feito() { return this.ok; }, get certo() { return cl(1 - this.erros * .2 - Math.max(0, Math.abs(this.gap - CERTA) - 4) * .05, 0, 1); },
    parede: limpar.parede, pinta() { const ap = this.gap < CERTA - 3; vela(this.gap, ap); const e = Math.min(CERTA, this.gap), x = 187 + e / 2; // calibre: um leque de lâminas presas num pino
      for (const [a, l] of [[.62, 176], [.36, 190], [-.34, 186]]) em(x, VY + 196, a, () => { pol([[-13, 0], [-13, -l], [13, -l], [13, 0]], A.meio, C.tinta, 4); pol([[-10, -4], [-10, -l + 4], [-3, -l + 4], [-3, -4]], A.luz); }); pol([[187, VY - 34], [187 + e, VY - 34], [187 + e, VY + 196], [187, VY + 196]], A.claro, C.tinta, 4); pol([[191, VY - 30], [187 + e * .42, VY - 30], [187 + e * .42, VY + 190], [191, VY + 190]], A.luz); los(x, VY + 112, 7, 10, C.verm);
      forma([[x - 32, VY + 172], [x, VY + 146, x + 32, VY + 172], [x + 34, VY + 262], [x, VY + 280, x - 34, VY + 262]], C.verm, C.tinta, 5); forma([[x - 27, VY + 176], [x - 12, VY + 160, x - 6, VY + 162], [x - 8, VY + 264], [x - 29, VY + 258]], '#e0553f'); bola(x, VY + 196, 12, A.luz, C.tinta, 4); },
    baixa() { this.x0 = P.x; this.g0 = this.gap; }, passo() { if (P.down) this.gap = cl(this.g0 + (P.x - this.x0) * .5, 14, 84); },
    solta() { const e = this.gap - CERTA; if (Math.abs(e) <= 6) { this.ok = 1; som.certo(); dito('Folga certa', 200, VY - 110, C.amar); } else { if (e < 0) { this.erros++; dito('Apertou demais, abra um pouco', 120, VY - 110, '#ff9a7a'); } else dito('Falta encostar', 180, VY - 110, C.palha); som.metal(.2); } },
    maneja() { const x = 186 + this.gap + 13, y = VY - 30, a = emPe() ? 1.6 : .5; peca(x, y, a, 1.2, () => { // alicate de bico mordendo a haste
        for (const k of [-1, 1]) { c.save(); c.scale(1, k); forma([[-16, 3], [-18, 13], [30, 25], [70, 27, 86, 8], [66, 0], [30, 7]], A.meio, C.tinta, 4); forma([[-12, 9], [30, 20], [56, 22, 70, 14], [40, 14]], k < 0 ? A.luz : A.esc); forma([[74, 4], [100, 16, 140, 20], [220, 32, 300, 25], [312, 16, 300, 9], [220, 14, 150, 5], [110, 0, 86, -8]], k < 0 ? C.verm : C.vinho, C.tinta, 4.5); if (k < 0) forma([[110, 14], [200, 28, 292, 21], [200, 22, 112, 9]], '#e0553f'); c.restore(); } for (let i = 0; i < 4; i++) lin([[-6 + i * 9, -5], [-6 + i * 9, 5]], 2.5, C.tinta); bola(76, 0, 14, A.claro, C.tinta, 4); los(76, 0, 6, 6, A.esc); }); },
  };

  // ---------- partida ----------
  let gira = 0, vel = 0, pegou = 0; const fumo = () => solta((pesado ? 0 : -X0 * .3) - 110, -200, 5, 'rgba(251,241,216,.4)', { g: -50, vx: ale(-60, 10), vy: ale(-110, -50), r: ale(14, 24), d: .8, cresce: 1 });
  const bloco = (x, y) => em(x + (pegou ? Math.sin(performance.now() / 17) * 2.5 : 0), y, 0, () => { // motor estacionário de lado, volante à frente
    pol([[-172, 122], [172, 122], [180, 160], [-180, 160]], M.esc, C.tinta, 5); pol([[-168, 125], [168, 125], [170, 135], [-170, 135]], M.claro); for (const q of [-140, 140]) { pol([[q - 11, 104], [q + 11, 104], [q + 11, 122], [q - 11, 122]], A.claro, C.tinta, 3.5); }
    em(-110, 0, -Math.PI / 2, () => { torno(60, 118, () => 13, A); torno(112, 194, () => 26, A); for (let i = 0; i < 4; i++) lin([[126 + i * 15, -12], [126 + i * 15, 14]], 5, C.tinta); torno(192, 214, () => 11, A); }); // escape
    for (let i = 0; i < 7; i++) { const yy = -176 + i * 12; pol([[-52, yy], [66, yy], [66, yy + 9], [-52, yy + 9]], i ? A.meio : A.claro, C.tinta, 2.5); } pol([[-34, -196], [48, -196], [54, -176], [-40, -176]], A.meio, C.tinta, 4); em(8, -196, -Math.PI / 2, () => { torno(0, 13, () => 13, A); torno(12, 34, () => 9, PORC); }); c.beginPath(); c.moveTo(8, -232); c.bezierCurveTo(60, -262, 150, -200, 104, -70); c.strokeStyle = C.tinta; c.lineWidth = 10; c.stroke(); c.strokeStyle = C.azul; c.lineWidth = 5; c.stroke();
    forma([[72, -96], [70, -160, 92, -164], [168, -164], [190, -158, 186, -96]], C.amar, C.tinta, 5); forma([[82, -128], [82, -154, 96, -156], [162, -156], [150, -144, 100, -142]], B.luz); pol([[116, -178], [146, -178], [146, -164], [116, -164]], A.meio, C.tinta, 4); for (let i = 0; i < 3; i++) ninho(108 + i * 23, -116, 10, 12, [C.verm, C.amar, C.verm]);
    forma([[-146, -86], [-140, -96, -128, -96], [118, -96], [146, -84, 146, -50], [146, 122], [-146, 122]], C.verm, C.tinta, 5); forma([[-138, -80], [-134, -88, -126, -88], [112, -88], [126, -84, 134, -72], [-138, -72]], '#e0553f'); pol([[-143, 88], [143, 88], [143, 119], [-143, 119]], C.vinho); for (let i = 0; i < 6; i++) ninho(-115 + i * 46, 104, 18, 12, [C.tinta, C.amar, C.tinta]); for (const [u, v] of [[-128, -62], [126, -52], [-128, 72], [126, 72]]) bola(u, v, 6, A.claro, C.tinta, 3);
    bola(5, 7, 96, C.vinho); bola(0, 0, 94, C.tinta); bola(0, 0, 87, A.meio); c.beginPath(); c.arc(0, 0, 80, Math.PI, Math.PI * 1.7); c.strokeStyle = A.luz; c.lineWidth = 8; c.stroke(); bola(0, 0, 70, '#39424a', C.tinta, 4); em(0, 0, gira, () => { for (let i = 0; i < 6; i++) em(0, 0, i * TAU / 6, () => { forma([[18, -9], [44, -10, 72, -20], [72, 14], [44, 8, 18, 9]], A.claro, C.tinta, 3); forma([[20, 2], [46, 2, 70, 6], [70, 12], [44, 6, 20, 7]], A.esc); }); pol([[70, -9], [86, 0], [70, 9]], C.verm, C.tinta, 2.5); }); bola(0, 0, 29, C.tinta); bola(0, 0, 25, B.claro); bola(0, 0, 18, null, B.esc, 3); bola(0, 0, 9, A.luz, C.tinta, 3); });
  const parteFundo = () => fundo('#a9743f', '#8a5a2a', '#96632f');
  const pegar = e => { pegou = .01; e.ok = 1; som.pega(pesado); dito('Pegou!', 0, -Y0 + 46, C.amar); treme = 5; };
  const corda = {
    n: 'Puxe a corda de partida', dica: 'Segure o punho e puxe comprido e de uma vez só. Solte e repita.', puxou: 0, h: null, livre: true, ok: 0, certo: 1, fecha: 2.2, get feito() { return this.ok ? 1 : this.puxou / 3 * .99; }, eixo: () => [-X0 * .3, 20],
    parede: parteFundo, pinta() { bloco(...this.eixo()); },
    inicio() { const [x, y] = this.eixo(); this.h = { x: x + 104, y: y + 30 }; }, baixa() { this.t = 0; this.saiu = false; this.valeu = false; },
    passo(dt) { const [ex, ey] = this.eixo(), casa = { x: ex + 104, y: ey + 30 }; gira += vel * dt; vel *= Math.exp(-dt * 2.2); if (pegou) { vel = 34; if (Math.random() < dt * 9) fumo(); }
      const alvo = P.down && !pegou ? P : casa, k = P.down && !pegou ? 1 : Math.min(1, dt * 11), a = Math.atan2(alvo.y - ey, alvo.x - ex), d = Math.min(X0 * 1.05, Math.hypot(alvo.x - ex, alvo.y - ey)), d0 = Math.hypot(this.h.x - ex, this.h.y - ey); const tx = ex + Math.cos(a) * d, ty = ey + Math.sin(a) * d; this.h.x += (tx - this.h.x) * k; this.h.y += (ty - this.h.y) * k; if (!P.down || pegou) return;
      if (d > d0) vel = Math.max(vel, Math.min(30, (d - d0) / dt / 60)); if (d < 170) { this.t = 0; this.saiu = true; this.valeu = false; } else { this.t += dt; if (d > 330 && !this.valeu && this.saiu) { this.valeu = true; if (this.t < .42) { som.puxa(); if (++this.puxou >= 3) pegar(this); else { som.tosse(); fumo(); treme = 4; dito(this.puxou === 1 ? 'Tossiu' : 'Quase', ex + 60, -Y0 + 60, C.amar); } } else dito('Mais rápido', ex + 160, -Y0 + 60, C.palha); } } },
    maneja() { const [ex, ey] = this.eixo(), { x, y } = this.h, a = Math.atan2(y - ey, x - ex), n = Math.hypot(x - ex, y - ey); em(ex, ey, a, () => { lin([[26, 0], [n, 0]], 13, C.tinta); lin([[26, 0], [n, 0]], 8, C.palha); for (let u = 32; u < n; u += 11) lin([[u, -4], [u + 6, 4]], 2.5, C.cipo); });
      peca(x + Math.cos(a) * 12, y + Math.sin(a) * 12, a, 1.4, () => { torno(-26, -8, () => 9, B); em(0, 0, Math.PI / 2, () => { torno(-78, 78, u => 14 + 5 * Math.sin(Math.PI * u) + (Math.abs(u - .5) > .42 ? 4 : 0), M); aro(-78, 13, 18); aro(65, 13, 18); }); }); },
    sinal() { const { x, y } = this.h; if (P.down || pegou) return; const q = performance.now() / 900 % 1; for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - q; const u = Math.min(x + 40, X0 - 160) + i * 34 + q * 40; pol([[u, y - 122], [u + 24, y - 104], [u, y - 86]], C.palha, C.tinta, 4); } c.globalAlpha = 1; },
  };
  const manivela = {
    n: 'Gire a manivela', dica: 'Segure a manivela e gire no sentido da seta, cada vez mais rápido, até o motor pegar.', ok: 0, certo: 1, fecha: 2.2, a: null, w: 0, emb: 0, get feito() { return this.ok ? 1 : this.emb * .99; }, eixo: () => [0, 10], parede: parteFundo, pinta() { bloco(...this.eixo()); }, baixa() { this.a = null; },
    passo(dt) { const [ex, ey] = this.eixo(); let d = 0; if (pegou) { gira += 26 * dt; if (Math.random() < dt * 9) fumo(); return; } if (P.down) { if (P.tecla) d = Math.min(10, this.w + 9 * dt) * dt; else if (Math.hypot(P.x - ex, P.y - ey) > 28) { const a = Math.atan2(P.y - ey, P.x - ex); d = this.a === null ? 0 : volta(a, this.a); this.a = a; if (Math.abs(d) > 1.7) d = 0; } } else this.a = null;
      this.w += (Math.max(0, d) / dt - this.w) * Math.min(1, dt * 6); gira = P.down && !P.tecla && this.a !== null ? this.a : gira + Math.max(d, this.w * dt * .4); const antes = this.emb; this.emb = cl(this.emb + (this.w > 6.5 ? dt * .62 : -dt * .12), 0, 1); for (const m of [.35, .7]) if (antes < m && this.emb >= m) { som.tosse(); fumo(); treme = 4; } if (this.emb >= 1) pegar(this); },
    maneja() { const [ex, ey] = this.eixo(); if (pegou) return; const x = ex + Math.cos(gira) * 150, y = ey + Math.sin(gira) * 150; em(ex, ey, gira, () => { torno(-22, 172, u => 21 - u * 5, A); lin([[30, -2], [132, -2]], 5, A.esc, 'round'); bola(0, 0, 27, A.claro, C.tinta, 5); pol(Array.from({ length: 6 }, (_, i) => [Math.cos(i * TAU / 6) * 14, Math.sin(i * TAU / 6) * 14]), A.esc, C.tinta, 3); });
      peca(x, y, .35, 1.35, () => { torno(-66, 66, u => 18 + 3 * Math.sin(Math.PI * u), M); aro(-76, 14, 17); aro(62, 14, 17); }); },
    sinal() { const [ex, ey] = this.eixo(); if (!pegou) em(ex, ey, 0, () => seta(Math.min(X0 * .84, 225), performance.now() / 600 % TAU, 1)); },
  };
  const E = pesado ? [helice, limpar, manivela] : [helice, limpar, folga, corda]; return { etapas: E, parede() { E[passoAtual].parede(); }, pinta() { E[passoAtual].pinta(); } };
}

// ---------- a tela ----------
const ESTILO = `#reparo{position:fixed;inset:0;z-index:8;display:grid;grid-template-rows:minmax(0,1fr) auto;background:var(--tinta);color:var(--papel);outline:0;animation:rep-abre .35s;user-select:none;-webkit-user-select:none}
#reparo canvas{display:block;width:100%;height:100%;min-height:0;touch-action:none;cursor:none}#reparo.fim canvas{cursor:default}
#reparo .fala{position:relative;padding:26px 24px max(16px,env(safe-area-inset-bottom));display:flex;align-items:center;justify-content:center;gap:12px 32px;min-height:112px}#reparo .fala::before{content:"";position:absolute;inset:0 0 auto;height:14px;background:var(--faixa) center/17px 14px repeat-x}
#reparo ol{list-style:none;display:flex;gap:16px;margin:0;padding:0 8px}#reparo ol i{display:block;width:17px;height:17px;transform:rotate(45deg);border:2.500px solid var(--papel);background:linear-gradient(0deg,var(--amar) calc(var(--p,0)*100%),transparent 0)}#reparo ol .ja i{background:var(--amar);border-color:var(--amar)}#reparo ol .vez i{border-color:var(--amar)}
#reparo .txt{flex:0 1 34em}#reparo h2{margin:0;padding:0;background:none;color:var(--papel);font:700 clamp(20px,2.2vw,26px)/1.15 var(--letra);text-wrap:balance}#reparo p{margin:3px 0 0;font-size:16px;line-height:1.35;text-wrap:pretty}
#reparo button{font:700 18px/1 var(--letra);padding:6px 24px 0;min-height:48px;border:3px solid var(--papel);background:var(--tinta);color:var(--papel);white-space:nowrap}#reparo button:hover,#reparo.fim button{background:var(--azul)}
@keyframes rep-abre{from{opacity:0}}
@media(max-width:640px){#reparo .fala{flex-wrap:wrap;justify-content:space-between;padding-inline:16px;min-height:158px;align-content:start}#reparo .txt{flex:0 0 100%;order:-1;min-height:66px}}
@media(max-height:480px){#reparo .fala{min-height:78px;padding-block:18px 8px}#reparo .fala::before{height:10px;background-size:12px 10px}#reparo p{font-size:14px}}`;
document.head.insertAdjacentHTML('beforeend', `<style>${ESTILO}</style>`);

let caixa = null, tela = null, obra = null, passoAtual = 0, parteAtual = '', acabar = null, antes = null, treme = 0, chao = null, luva = null, ult = 0, folgaFim = 0, notaFinal = null, inicial = 0, foco = null, setas = new Set(), quadroId = 0, tomada = 0;
const calmo = matchMedia('(prefers-reduced-motion:reduce)'), $r = s => caixa.querySelector(s);

function medir() {
  const w = tela.clientWidth, h = tela.clientHeight, k = Math.min(devicePixelRatio || 1, 2); if (!w || !h) return; if (tela.width !== Math.round(w * k) || tela.height !== Math.round(h * k)) { tela.width = Math.round(w * k); tela.height = Math.round(h * k); chao = null; }
  if (h > w) { X0 = 330; Y0 = 345; } else { X0 = 470; Y0 = 300; } const s = Math.min(w / (2 * X0), h / (2 * Y0)); LX = w / s / 2; LY = h / s / 2; medir.s = s * k; medir.css = s;
}
function pintarChao() { chao ||= document.createElement('canvas'); chao.width = tela.width; chao.height = tela.height; chao.passo = passoAtual; const v = c; c = chao.getContext('2d'); c.setTransform(medir.s, 0, 0, medir.s, tela.width / 2, tela.height / 2); obra.parede(); c = v; }
function dizer() {
  const e = obra.etapas[passoAtual]; $r('h2').textContent = e.n; $r('p').textContent = e.dica; marcas();
}
function marcas() { const m = obra.etapas.filter(e => !e.prova); $r('ol').innerHTML = m.map((e, i) => `<li class="${i < passoAtual ? 'ja' : i === passoAtual ? 'vez' : ''}"><i></i></li>`).join(''); $r('ol').setAttribute('aria-label', `Etapa ${Math.min(passoAtual + 1, m.length)} de ${m.length}`); }

function laco(ms) {
  if (!caixa) return; quadroId = requestAnimationFrame(laco); passar(Math.min((ms - (ult || ms)) / 1000, .05)); ult = ms;
}
function passar(dt) {
  medir(); const e = obra.etapas[passoAtual];
  if (setas.size) { const v = 760 * dt, d = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].map(k => setas.has(k)); mover(cl(P.x + (d[1] - d[0]) * v, -X0, X0), cl(P.y + (d[3] - d[2]) * v, -Y0, Y0)); }
  if (notaFinal === null) { if (dt) e.passo?.(dt); if (e.feito >= 1 && (folgaFim += dt) > (e.fecha || .55)) avancar(); else if (e.feito < 1) folgaFim = 0; }
  if (!chao || chao.passo !== passoAtual) pintarChao();
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(chao, 0, 0); treme = Math.max(0, treme - dt * 26); const tx = calmo.matches ? 0 : ale(-treme, treme), ty = calmo.matches ? 0 : ale(-treme, treme); c.setTransform(medir.s, 0, 0, medir.s, tela.width / 2 + tx * medir.s, tela.height / 2 + ty * medir.s);
  const at = obra.etapas[passoAtual]; obra.pinta(); at.frente?.(); if (notaFinal === null && at.maneja) { // a ferramenta num plano à parte, para a sombra cair inteira na peça
    luva ||= document.createElement('canvas'); if (luva.width !== tela.width || luva.height !== tela.height) { luva.width = tela.width; luva.height = tela.height; } const v = c, k = v.getTransform(); c = luva.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, luva.width, luva.height); c.setTransform(k); at.maneja(); c = v;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.shadowColor = 'rgba(14,7,3,.42)'; c.shadowOffsetX = -11 * medir.s; c.shadowOffsetY = 17 * medir.s; c.drawImage(luva, 0, 0); c.restore(); at.sinal?.(); } soltos(dt); if (notaFinal === null) $r('ol .vez i')?.style.setProperty('--p', cl(at.feito, 0, 1).toFixed(2));
}
function avancar() {
  const e = obra.etapas[passoAtual]; e.fim?.(); folgaFim = 0; P.down = false; if (!e.ok && !e.prova) som.certo(); if (passoAtual === obra.etapas.length - 1) return concluir(); passoAtual++; obra.etapas[passoAtual].inicio?.(); dizer();
}
function concluir() {
  const t = obra.etapas.filter(e => !e.prova), v = t.reduce((s, e) => s + e.certo, 0) / t.length; notaFinal = cl(v, 0, 1); caixa.classList.add('fim'); const d = renda(inicial, notaFinal);
  $r('h2').textContent = notaFinal > .93 ? 'Serviço de mestre' : notaFinal > .75 ? 'Serviço bem feito' : 'Dá para navegar'; $r('p').textContent = `${parteAtual === 'casco' ? 'Casco' : 'Motor'}: de ${Math.round(inicial * 100)}% para ${Math.round(d * 100)}%.${notaFinal > .93 ? '' : parteAtual === 'casco' ? ' Batida forte e breu escorrido deixam falha.' : ' Tranco e folga errada deixam o motor áspero.'}`;
  obra.etapas.forEach(e => e.feito); $r('ol').innerHTML = t.map(() => '<li class="ja"><i></i></li>').join(''); $r('button').textContent = 'Voltar ao barco'; $r('button').focus({ preventScroll: true });
}
// quanto a mão recupera do que faltava: sempre mais da metade, tudo quando o serviço é de mestre
const renda = (s, nota) => nota > .93 ? 1 : s + (1 - s) * (.55 + .42 * nota);

function abrir({ parte = 'casco', barco = 'montaria', saude = .4 } = {}, terminar) {
  if (caixa || document.getElementById('quadro')) return false; window.pausa = true; window.jogo?.tec.clear(); foco = document.activeElement; acabar = terminar; passoAtual = 0; notaFinal = null; inicial = saude; parteAtual = parte; lascas = []; ditos = []; treme = 0; ult = 0; folgaFim = 0; setas.clear(); chao = null; tomada = performance.now(); Object.assign(P, { x: 0, y: 40, down: false, tecla: false });
  caixa = document.createElement('div'); caixa.id = 'reparo'; caixa.tabIndex = -1; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'rep-n'); caixa.innerHTML = '<canvas></canvas><div class="fala"><ol role="img"></ol><div class="txt" aria-live="polite"><h2 id="rep-n"></h2><p></p></div><button>Sair</button></div>'; document.body.append(caixa);
  tela = $r('canvas'); c = tela.getContext('2d'); medir(); obra = parte === 'motor' ? motor(barco) : casco(barco, saude); obra.etapas[0].inicio?.(); $r('button').onclick = fechar; dizer(); caixa.focus({ preventScroll: true });
  tela.addEventListener('pointerdown', e => { e.preventDefault(); if (P.down) return; P.id = e.pointerId; try { tela.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } onde(e, true); apertar(false); });
  tela.addEventListener('pointermove', e => { if (P.down && e.pointerId !== P.id) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) onde(q); });
  for (const n of ['pointerup', 'pointercancel']) tela.addEventListener(n, e => { if (e.pointerId === P.id && !P.tecla) largar(); }); quadroId = requestAnimationFrame(laco); return true;
}
function onde(e, salto) { const r = tela.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) / medir.css, y = (e.clientY - r.top - r.height / 2) / medir.css; if (salto) { P.x = x; P.y = y; } else mover(x, y); }
function mover(x, y) { const a = { x: P.x, y: P.y }; P.x = x; P.y = y; if (P.down && notaFinal === null) obra.etapas[passoAtual].mexe?.(a, P); }
function apertar(tecla) { if (P.down || notaFinal !== null) return; P.down = true; P.tecla = tecla; obra.etapas[passoAtual].baixa?.(); }
function largar() { if (!P.down) return; P.down = false; P.tecla = false; if (notaFinal === null) obra.etapas[passoAtual].solta?.(); }
function fechar() {
  if (!caixa) return; cancelAnimationFrame(quadroId); const n = notaFinal, f = acabar; caixa.remove(); caixa = tela = obra = acabar = null; window.pausa = false; (foco?.isConnected && foco !== document.body ? foco : document.getElementById('tela')).focus({ preventScroll: true }); f?.(n);
}
// nenhuma tecla chega ao barco: setas levam a mão, Espaço segura, Esc sai
addEventListener('keydown', e => {
  if (!caixa || e.ctrlKey || e.metaKey || e.altKey) return; e.stopImmediatePropagation(); const b = $r('button'), noBotao = document.activeElement === b;
  if (e.code === 'Tab') { e.preventDefault(); (noBotao ? caixa : b).focus(); return; } if (e.code === 'Escape' && !e.repeat) { e.preventDefault(); fechar(); return; }
  if (noBotao && ['Enter', 'NumpadEnter', 'Space'].includes(e.code)) { if (e.repeat || performance.now() - tomada < 400) e.preventDefault(); return; }
  if (e.code.startsWith('Arrow')) { e.preventDefault(); setas.add(e.code); } if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) apertar(true); }
}, true);
addEventListener('keyup', e => { if (!caixa) return; setas.delete(e.code); if (e.code === 'Space' && P.tecla) largar(); }, true);
addEventListener('blur', () => { setas.clear(); if (caixa) largar(); });

window.aoConsertar = (o, terminar) => abrir(o, terminar); window.aoConsertar.renda = renda;
window.reparo = { get obra() { return obra; }, get passo() { return passoAtual; }, get nota() { return notaFinal; }, P, passar }; // para testes no console

// no menu de testes, para treinar sem gastar nada nem mexer na partida
const testes = document.querySelector('#f-testes .dentro'), TREINO = [['casco', 'montaria', 'Casco de madeira'], ['casco', 'voadeira', 'Casco de alumínio'], ['motor', 'rabeta', 'Motor de corda'], ['motor', 'batelao', 'Motor de manivela']];
testes.insertAdjacentHTML('beforeend', `<h2>Reparo</h2><p>Treino: não gasta dinheiro nem muda o seu barco.</p><div class="fila" id="ver-reparo">${TREINO.map((t, i) => `<button data-r="${i}">${t[2]}</button>`).join('')}</div>`);
testes.querySelector('#ver-reparo').onclick = e => { const t = TREINO[e.target.dataset.r]; if (t) abrir({ parte: t[0], barco: t[1], saude: .5 }); };
})();
