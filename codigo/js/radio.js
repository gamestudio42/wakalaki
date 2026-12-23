// O rádio: seis ritmos que se ouvem na Amazônia, com músicas originais escritas aqui, sem gravação nem melodia de ninguém.
// Cada música é montada uma vez, fora do laço do jogo, e depois toca como uma gravação: quase não pesa. O som sai do barco ou de uma casa, com jeito de alto-falante.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), GRAU = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const altura = (l, s) => GRAU[l] + (s === '#' ? 1 : s === 'b' ? -1 : 0), hz = m => 440 * 2 ** ((m - 69) / 12);
const nota = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + altura(m[1], m[2]); };
const linha = s => s.split('|').map(c => { let t = 0; return c.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'), o = { n: n === 'r' ? 0 : nota(n), t, d: +d }; t += +d; return o; }).filter(o => o.n); });
export const acorde = a => { const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(a), r = altura(m[1], m[2]); return { r, n: [r, r + (m[3] ? 3 : 4), r + 7, ...(m[4] ? [r + 10] : [])].map(x => x % 12) }; };
const abrir = (ac, base, q = 4) => { const l = []; for (let m = base; l.length < q; m++) if (ac.n.includes(m % 12)) l.push(m); return l; }; // as notas do acorde a partir de uma altura

export const ESTACOES = {
  tecno: { n: 'Tecnobrega', d: 'Teclado, batida forte e luz piscando.', m: ['trapiche', 'gambiarra'] },
  brega: { n: 'Brega', d: 'Órgão, guitarra chorada e saudade.', m: ['bilhete', 'volto'] },
  beiradao: { n: 'Beiradão', d: 'Sax e guitarra das festas de beira de rio.', m: ['sax', 'varanda'] },
  forro: { n: 'Forró', d: 'Sanfona, zabumba e triângulo.', m: ['poeira', 'xote'] },
  boi: { n: 'Toada de boi', d: 'Surdo, caixinha e palminha de boi-bumbá.', m: ['boi', 'vazante'] },
  carimbo: { n: 'Carimbó', d: 'Tambor de tronco, maracá, banjo e flauta.', m: ['saia', 'tronco'] },
};
// bpm; k: a levada; voz e outra: quem canta a melodia; A e B: acordes e melodia, oito compassos cada
export const CANCOES = {
  trapiche: { n: 'Luz no trapiche', bpm: 146, k: 'tecno', voz: 'teclado', outra: 'sino',
    A: ['Am F C G Am F C G', 'A4:.5 C5:.5 E5:1 E5:.5 D5:.5 C5:1|A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1|G4:.5 C5:.5 E5:1 G5:.5 E5:.5 C5:1|D5:1.5 B4:.5 G4:1 r:1|A4:.5 C5:.5 E5:1 E5:.5 D5:.5 C5:1|A5:1 G5:.5 F5:.5 E5:.5 D5:.5 C5:1|E5:1 D5:.5 E5:.5 G5:1 E5:1|D5:.5 E5:.5 D5:.5 B4:.5 G4:1 B4:1'],
    B: ['F G Em Am F G Am Am', 'C6:1 A5:.5 C6:.5 A5:1 F5:1|B5:1 G5:.5 B5:.5 G5:1 D5:1|G5:.5 E5:.5 B4:1 E5:.5 G5:.5 E5:1|C5:.5 E5:.5 A5:1 r:2|A5:.5 A5:.5 C6:1 A5:.5 F5:.5 A5:1|G5:.5 G5:.5 B5:1 D6:.5 B5:.5 G5:1|A5:1.5 G5:.5 E5:1 C5:1|A4:3 r:1'] },
  gambiarra: { n: 'Gambiarra acesa', bpm: 140, k: 'tecno', voz: 'sino', outra: 'teclado',
    A: ['G D Em C G D C D', 'B4:.5 D5:.5 G5:.5 B5:.5 A5:.5 G5:.5 D5:1|A4:.5 D5:.5 F#5:.5 A5:.5 G5:.5 F#5:.5 D5:1|G5:1 E5:.5 G5:.5 B5:1 G5:1|E5:1.5 D5:.5 C5:1 r:1|B4:.5 D5:.5 G5:.5 B5:.5 D6:1 B5:1|A5:1 F#5:.5 A5:.5 D5:2|E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1|F#5:1 A5:1 D5:1 r:1'],
    B: ['C D Bm Em C D G G', 'E5:.5 G5:.5 E5:.5 G5:.5 C6:1 G5:1|F#5:.5 A5:.5 F#5:.5 A5:.5 D6:1 A5:1|B5:1 F#5:.5 B5:.5 D5:1 F#5:1|G5:1 E5:1 B4:2|C5:.5 E5:.5 G5:1 E5:.5 G5:.5 C6:1|D6:1 C6:.5 A5:.5 F#5:1 A5:1|B5:1.5 A5:.5 G5:1 D5:1|G5:3 r:1'] },
  bilhete: { n: 'Bilhete na rede', bpm: 100, k: 'brega', voz: 'guitarra', outra: 'sax',
    A: ['D Bm G A D Bm Em A', 'F#5:1.5 E5:.5 D5:2|D5:1 C#5:.5 D5:.5 B4:2|G5:1.5 F#5:.5 E5:1 D5:1|E5:3 r:1|F#5:1 A5:1 F#5:1 D5:1|B4:1 D5:1 F#5:2|G5:1 F#5:.5 E5:.5 B4:1 E5:1|C#5:1.5 E5:.5 A4:1 r:1'],
    B: ['G A F#m Bm G A D D', 'B5:2 A5:1 G5:1|A5:1.5 G5:.5 E5:2|F#5:1 A5:1 C#5:2|D5:3 r:1|G5:1 B5:1 A5:.5 G5:.5 D5:1|E5:1 C#5:1 A4:1 E5:1|F#5:1.5 E5:.5 D5:2|D5:3 r:1'] },
  volto: { n: 'Volto no próximo barco', bpm: 112, k: 'brega', voz: 'sax', outra: 'guitarra',
    A: ['C G Am Em F C Dm G', 'E5:1 G5:1 E5:.5 D5:.5 C5:1|D5:1.5 B4:.5 G4:2|C5:1 E5:1 A5:1 E5:1|G5:2 E5:1 B4:1|A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1|E5:2 G4:1 C5:1|D5:1 F5:1 A5:1 F5:1|G5:1 F5:.5 D5:.5 B4:1 r:1'],
    B: ['F G C Am F G C C', 'A5:1 C6:1 A5:1 F5:1|B5:1.5 A5:.5 G5:1 D5:1|E5:1 G5:1 C6:2|C6:.5 B5:.5 A5:1 E5:2|F5:1 A5:1 C6:.5 A5:.5 F5:1|D5:1 G5:1 B4:1 D5:1|E5:1.5 D5:.5 C5:2|C5:3 r:1'] },
  sax: { n: 'Conversa de sax', bpm: 132, k: 'beiradao', voz: 'sax', outra: 'guitarra',
    A: ['Dm Dm Gm Dm A7 Dm A7 Dm', 'D5:.5 F5:.5 A5:1 G5:.5 F5:.5 D5:1|F5:.5 E5:.5 D5:.5 F5:.5 A5:1 r:1|Bb5:1 G5:.5 Bb5:.5 D5:1 G5:1|A5:.5 G5:.5 F5:.5 E5:.5 D5:1 r:1|C#5:.5 E5:.5 G5:1 A5:.5 G5:.5 E5:1|F5:.5 E5:.5 D5:1 A4:1 D5:1|E5:.5 G5:.5 F5:.5 E5:.5 C#5:1 A4:1|D5:2 r:2'],
    B: ['Gm C F Bb Gm A7 Dm Dm', 'D5:.5 G5:.5 Bb5:1 A5:.5 G5:.5 D5:1|E5:.5 G5:.5 C6:1 Bb5:.5 G5:.5 E5:1|A5:1 F5:.5 A5:.5 C6:1 A5:1|Bb5:1.5 A5:.5 F5:1 D5:1|G5:.5 Bb5:.5 D6:1 Bb5:.5 G5:.5 D5:1|C#5:.5 E5:.5 A5:1 G5:.5 E5:.5 C#5:1|D5:1 F5:.5 A5:.5 D6:1 A5:1|D5:3 r:1'] },
  varanda: { n: 'Guitarra na varanda', bpm: 138, k: 'beiradao', voz: 'guitarra', outra: 'sax',
    A: ['G G C G D G D7 G', 'B4:.5 D5:.5 B4:.5 D5:.5 G5:.5 D5:.5 B4:1|D5:.5 G5:.5 B5:.5 G5:.5 D5:1 r:1|E5:.5 G5:.5 E5:.5 C5:.5 E5:1 G5:1|D5:.5 B4:.5 D5:.5 G5:.5 B4:1 r:1|A4:.5 D5:.5 F#5:.5 D5:.5 A5:.5 F#5:.5 D5:1|G5:.5 F#5:.5 E5:.5 D5:.5 B4:1 D5:1|C5:.5 A4:.5 D5:.5 C5:.5 F#5:1 A5:1|G5:2 r:2'],
    B: ['Em Em Am Am D D7 G G', 'G5:.5 B5:.5 E5:.5 G5:.5 B5:1 G5:1|E5:.5 G5:.5 F#5:.5 E5:.5 B4:1 E5:1|C5:.5 E5:.5 A5:.5 E5:.5 C6:1 A5:1|E5:.5 A5:.5 G5:.5 E5:.5 C5:1 A4:1|F#5:.5 A5:.5 D5:.5 F#5:.5 A5:1 D6:1|C6:.5 A5:.5 F#5:.5 A5:.5 D5:1 F#5:1|G5:.5 B5:.5 D6:1 B5:.5 G5:.5 D5:1|G5:3 r:1'] },
  poeira: { n: 'Poeira de arraial', bpm: 108, k: 'baiao', voz: 'sanfona', outra: 'sanfona',
    A: ['G G F G G C D G', 'D5:.5 G5:.5 G5:.5 A5:.5 B5:1 G5:1|D5:.5 G5:.5 B5:.5 A5:.5 G5:1 D5:1|C5:.5 F5:.5 A5:.5 F5:.5 C6:1 A5:1|B5:.5 A5:.5 G5:.5 D5:.5 G5:1 r:1|B5:.5 B5:.5 A5:.5 G5:.5 D5:1 B4:1|E5:.5 G5:.5 C6:.5 G5:.5 E5:1 G5:1|A5:.5 F#5:.5 D5:.5 F#5:.5 A5:1 D5:1|G5:2 r:2'],
    B: ['C G D G C G D7 G', 'C6:1 G5:.5 E5:.5 G5:1 C6:1|B5:1 G5:.5 D5:.5 G5:1 B5:1|A5:.5 B5:.5 A5:.5 F#5:.5 D5:1 F#5:1|G5:1 B5:1 D5:2|E5:.5 G5:.5 C6:1 E5:.5 G5:.5 C6:1|D5:.5 G5:.5 B5:1 D5:.5 G5:.5 B5:1|F#5:.5 A5:.5 C6:.5 A5:.5 F#5:1 D5:1|G5:3 r:1'] },
  xote: { n: 'Xote do banzeiro', bpm: 78, k: 'xote', voz: 'sanfona', outra: 'sanfona', curta: 1,
    A: ['C F C G C F G C', 'G4:.5 C5:.5 E5:1 D5:.5 C5:.5 G4:1|A4:.5 C5:.5 F5:1 E5:.5 D5:.5 C5:1|E5:1 G5:1 E5:.5 D5:.5 C5:1|D5:2 B4:1 G4:1|G4:.5 C5:.5 E5:1 G5:1 E5:1|F5:1 A5:1 G5:.5 F5:.5 C5:1|D5:.5 F5:.5 D5:.5 B4:.5 G4:1 B4:1|C5:3 r:1'],
    B: ['Am Em F C Dm G C C', 'A5:1 E5:1 C5:1 E5:1|G5:1 E5:1 B4:2|A4:1 C5:1 F5:1.5 E5:.5|E5:1 D5:.5 C5:.5 G4:2|F5:1 A5:1 D5:1 F5:1|G5:1 D5:1 B4:1 D5:1|E5:1.5 D5:.5 C5:1 E5:1|C5:3 r:1'] },
  boi: { n: 'Boi da beira', bpm: 128, k: 'boi', voz: 'flauta', outra: 'coro',
    A: ['Em Em C D Em C D Em', 'E5:1 G5:.5 A5:.5 B5:1 B5:1|A5:.5 G5:.5 E5:1 G5:2|G5:1 E5:.5 G5:.5 C6:1 G5:1|A5:1 F#5:1 D5:2|E5:1 G5:.5 A5:.5 B5:1 E6:1|C6:1 B5:.5 A5:.5 G5:1 E5:1|F#5:1 A5:1 F#5:1 D5:1|E5:3 r:1'],
    B: ['G D Em Bm C G D Em', 'D6:1 B5:1 G5:1 B5:1|A5:1.5 F#5:.5 D5:2|G5:1 B5:1 E6:1 B5:1|D6:1 B5:1 F#5:2|E5:1 G5:1 C6:1 G5:1|B5:1 G5:1 D5:2|F#5:1 A5:1 D6:1 A5:1|B5:1 G5:1 E5:2'] },
  vazante: { n: 'Toada da vazante', bpm: 118, k: 'boi', voz: 'coro', outra: 'flauta',
    A: ['D A Bm G D G A D', 'F#5:1 F#5:.5 G5:.5 A5:1 F#5:1|E5:1 C#5:1 E5:2|D5:1 F#5:1 B5:1 F#5:1|G5:1.5 F#5:.5 D5:2|F#5:1 A5:1 D6:1 A5:1|B5:1 G5:1 D5:1 G5:1|A5:1 G5:.5 E5:.5 C#5:1 E5:1|D5:3 r:1'],
    B: ['Bm F#m G D Em A D D', 'B5:1 D6:1 B5:1 F#5:1|A5:1 F#5:1 C#5:2|D5:1 G5:1 B5:1 G5:1|A5:2 F#5:1 D5:1|E5:1 G5:1 B5:1 G5:1|E5:1 A5:1 C#5:1 E5:1|D5:1 F#5:1 A5:1 F#5:1|D5:3 r:1'] },
  saia: { n: 'Saia rodada', bpm: 126, k: 'carimbo', voz: 'flauta', outra: 'sax',
    A: ['D D A7 A7 A7 A7 D D', 'A4:.5 D5:.5 F#5:.5 D5:.5 A5:1 F#5:1|D5:.5 F#5:.5 A5:.5 F#5:.5 D5:1 r:1|C#5:.5 E5:.5 G5:.5 E5:.5 A5:1 G5:1|E5:.5 G5:.5 E5:.5 C#5:.5 A4:1 r:1|A5:.5 G5:.5 E5:.5 G5:.5 A5:1 E5:1|G5:.5 E5:.5 C#5:.5 E5:.5 G5:1 E5:1|F#5:.5 A5:.5 F#5:.5 D5:.5 A4:1 D5:1|D5:2 r:2'],
    B: ['G D A7 D G D A7 D', 'B5:1 G5:.5 B5:.5 D6:1 B5:1|A5:1 F#5:.5 A5:.5 D5:1 F#5:1|G5:.5 E5:.5 C#5:.5 E5:.5 A4:1 C#5:1|D5:.5 F#5:.5 A5:1 F#5:1 r:1|G5:.5 B5:.5 D6:.5 B5:.5 G5:1 D5:1|F#5:.5 A5:.5 D6:.5 A5:.5 F#5:1 D5:1|E5:.5 G5:.5 A5:.5 G5:.5 E5:1 C#5:1|D5:3 r:1'] },
  tronco: { n: 'Tambor de tronco', bpm: 132, k: 'carimbo', voz: 'banjo', outra: 'flauta',
    A: ['Am Am E7 Am Dm Am E7 Am', 'A4:.5 C5:.5 E5:.5 A5:.5 E5:1 C5:1|E5:.5 D5:.5 C5:.5 B4:.5 A4:1 r:1|G#4:.5 B4:.5 D5:.5 B4:.5 E5:1 D5:1|C5:.5 E5:.5 D5:.5 B4:.5 A4:1 r:1|D5:.5 F5:.5 A5:.5 F5:.5 D5:1 F5:1|E5:.5 A5:.5 C6:.5 A5:.5 E5:1 C5:1|B4:.5 D5:.5 E5:.5 D5:.5 G#4:1 B4:1|A4:2 r:2'],
    B: ['Dm G C F Dm E7 Am Am', 'A5:1 F5:.5 A5:.5 D5:1 F5:1|G5:1 D5:.5 G5:.5 B5:1 G5:1|E5:.5 G5:.5 C6:1 G5:.5 E5:.5 C5:1|F5:1 A5:1 C6:1 A5:1|F5:.5 A5:.5 D6:1 A5:.5 F5:.5 D5:1|E5:.5 G#5:.5 B5:1 G#5:.5 E5:.5 D5:1|C5:.5 E5:.5 A5:1 E5:1 C5:1|A4:3 r:1'] },
};
// i: quatro compassos de levada; r: respiro de quatro, só ritmo e baixo; z: o fim
const FORMA = m => m.curta ? 'iABABz' : 'iAABrABz', TAM = { i: 4, A: 8, B: 8, r: 4, z: 2 }, compassos = m => [...FORMA(m)].reduce((n, p) => n + TAM[p], 0), PAUSA = 1.6;
export const duracao = id => compassos(CANCOES[id]) * 240 / CANCOES[id].bpm;
// o que está no ar: a programação segue sozinha, com o rádio ligado ou não
export function noAr(est, t) { const l = ESTACOES[est].m, tot = l.reduce((n, id) => n + duracao(id) + PAUSA, 0); t = ((t % tot) + tot) % tot; for (const id of l) { const d = duracao(id) + PAUSA; if (t < d) return { id, em: t, resta: d - t }; t -= d; } return { id: l[0], em: 0, resta: duracao(l[0]) + PAUSA }; }

// levadas em dezesseis passos por compasso: [passo, força]
const TODO = [...Array(16).keys()], par = (l, v) => l.map(s => [s, v]);
const LEVADA = {
  tecno: { bumbo: [[0, 1], [4, .75], [8, 1], [10, .55], [12, .75]], palma: [[4, .8], [12, .8]], tom: [[6, .45], [7, .35], [14, .55], [15, .4]], prato: TODO.map(s => [s, s % 4 === 2 ? .8 : s % 2 ? .22 : .4]), baixo: [[0, 0], [2, 12], [4, 0], [6, 12], [8, 7], [10, 12], [12, 0], [14, 7]], dBaixo: .4 },
  brega: { bumbo: [[0, 1], [7, .45], [8, .85], [10, .7]], caixa: [[4, .85], [12, .9]], prato: par([0, 2, 4, 6, 8, 10, 12, 14], .5), baixo: [[0, 0], [6, 0], [8, 7], [12, 4]], dBaixo: 1 },
  beiradao: { bumbo: [[0, .9], [6, .5], [8, .9], [14, .5]], aro: par([3, 6, 11, 14], .6), caixa: [[4, .35], [12, .45]], prato: TODO.map(s => [s, s % 4 === 2 ? .6 : s % 2 ? .24 : .4]), baixo: [[0, 0], [3, 0], [6, 7], [8, 0], [11, 0], [14, 7]], dBaixo: .6 },
  baiao: { zabumba: [[0, 1], [3, .8], [8, 1], [11, .8]], bacalhau: [[4, .35], [6, .7], [12, .35], [14, .7]], ferro: TODO.map(s => [s, s % 4 === 2 ? 1 : s % 2 ? .3 : .45]), baixo: [[0, 0], [3, 7], [8, 0], [11, 7]], dBaixo: .7 },
  xote: { zabumba: [[0, 1], [6, .55], [8, .9], [14, .5]], bacalhau: [[4, .7], [12, .75], [15, .3]], ferro: TODO.map(s => [s, s % 4 === 2 ? 1 : s % 2 ? .25 : .5]), baixo: [[0, 0], [6, 7], [8, 0], [12, 7]], dBaixo: .9 },
  boi: { surdo: [[0, .6], [4, 1], [8, .6], [12, 1], [14, .4]], caixinha: TODO.map(s => [s, [0, 3, 6, 10, 12].includes(s) ? .75 : .28]), palminha: par([0, 3, 6, 8, 11, 14], .75), rocar: TODO.map(s => [s, s % 4 ? .3 : .55]), baixo: [[0, 0], [4, 7], [8, 0], [12, 7]], dBaixo: .8 },
  carimbo: { curimbo: [[0, 1], [6, .7], [8, .95], [14, .65]], tapa: [[3, .5], [4, .75], [7, .3], [10, .5], [11, .4], [12, .8]], maraca: TODO.map(s => [s, s % 4 === 2 ? .7 : s % 2 ? .3 : .5]), baixo: [[0, 0], [6, 7], [8, 0], [14, 7]], dBaixo: .6 },
};

class Banda { // os instrumentos, tocando dentro de um contexto que não sai na caixa
  constructor(C, R, cordas) { this.C = C; this.R = R; this.cordas = cordas; const S = C.sampleRate; this.sai = C.createGain(); this.sai.connect(C.destination);
    this.eco = C.createDelay(1); const f = C.createGain(), a = C.createBiquadFilter(); f.gain.value = .3; a.type = 'lowpass'; a.frequency.value = 2400; this.eco.connect(a).connect(f).connect(this.eco); a.connect(this.sai); this.vaiEco = C.createGain(); this.vaiEco.gain.value = .2; this.vaiEco.connect(this.eco);
    this.ruido = C.createBuffer(1, S, S); const d = this.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; }
  env(t, v, at, d, solta = .03) { const g = this.C.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.setValueAtTime(v, Math.max(t + at, t + d - solta)); g.gain.linearRampToValueAtTime(0, Math.max(t + at, t + d - solta) + solta); return g; }
  osc(tipo, f, t, d, para, detune = 0) { const o = this.C.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); o.detune.value = detune; o.connect(para); o.start(t); o.stop(t + d); return o; }
  filtro(tipo, f, q = .7) { const b = this.C.createBiquadFilter(); b.type = tipo; b.frequency.value = f; b.Q.value = q; return b; }
  chia(t, d, v, tipo, f, q = .8) { const n = this.C.createBufferSource(), b = this.filtro(tipo, f, q), g = this.C.createGain(); n.buffer = this.ruido; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); n.connect(b).connect(g).connect(this.sai); n.start(t, this.R() * .5); n.stop(t + d); }
  pele(t, v, f0, f1, d, cai = .05) { const o = this.C.createOscillator(), g = this.C.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + cai); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(this.sai); o.start(t); o.stop(t + d); }
  // ---------- ritmo ----------
  bate(q, t, v) {
    switch (q) {
      case 'bumbo': this.pele(t, v * .62, 150, 52, .24, .045); this.chia(t, .012, v * .16, 'highpass', 2500); break;
      case 'palma': for (const k of [0, .011, .022]) this.chia(t + k, k ? .1 : .02, v * .3, 'bandpass', 1500, 1.1); break;
      case 'tom': this.pele(t, v * .5, 330, 170, .13, .07); break;
      case 'prato': this.chia(t, v > .5 ? .07 : .032, v * .16, 'highpass', 6500); break;
      case 'caixa': this.pele(t, v * .22, 230, 175, .1); this.chia(t, .15, v * .3, 'bandpass', 2300, .6); break;
      case 'aro': this.pele(t, v * .22, 1750, 1650, .035); this.chia(t, .02, v * .2, 'bandpass', 2600, 3); break;
      case 'zabumba': this.pele(t, v * .66, 118, 62, .3, .05); this.chia(t, .02, v * .1, 'lowpass', 900); break;
      case 'bacalhau': this.chia(t, .045, v * .3, 'bandpass', 2100, 1.6); this.pele(t, v * .1, 420, 360, .05); break;
      case 'ferro': { const d = v > .8 ? .26 : .05; for (const [f, a] of [[3150, .5], [5230, .4], [7900, .22]]) { const o = this.C.createOscillator(), g = this.C.createGain(); o.frequency.value = f; g.gain.setValueAtTime(v * a * .075, t); g.gain.exponentialRampToValueAtTime(.0003, t + d); o.connect(g).connect(this.sai); o.start(t); o.stop(t + d); } break; }
      case 'surdo': this.pele(t, v * .66, 96, 58, .4, .06); this.chia(t, .025, v * .08, 'lowpass', 700); break;
      case 'caixinha': this.chia(t, .055, v * .2, 'bandpass', 3100, .9); this.pele(t, v * .07, 340, 300, .04); break;
      case 'palminha': this.pele(t, v * .2, 1180, 1120, .045); this.pele(t, v * .13, 1890, 1800, .03); this.chia(t, .014, v * .18, 'bandpass', 2200, 2); break;
      case 'rocar': case 'maraca': this.chia(t, .045, v * .13, 'bandpass', q === 'rocar' ? 7800 : 5600, 1); break;
      case 'curimbo': this.pele(t, v * .7, 132, 74, .34, .04); this.chia(t, .02, v * .12, 'lowpass', 1100); break;
      case 'tapa': this.pele(t, v * .3, 330, 235, .11, .03); this.chia(t, .03, v * .15, 'bandpass', 1300, 1.2); break;
    }
  }
  // ---------- melodia e harmonia ----------
  corda(m, brilho) { const k = m + '/' + brilho; if (this.cordas[k]) return this.cordas[k]; const S = this.C.sampleRate, f = hz(m), N = Math.max(4, Math.round(S / f)), L = 1.5 * S | 0, b = this.C.createBuffer(1, L, S), d = b.getChannelData(0), q = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) q[i] = l += ((this.R() * 2 - 1) - l) * brilho; let me = 0; for (const x of q) me += x / N; for (let i = 0; i < N; i++) q[i] -= me; let max = 0; const s = .5 - (1 - brilho) * .1; for (let i = 0; i < L; i++) { const j = i % N, n = (j + 1) % N; d[i] = q[j]; q[j] = .9965 * (q[j] * (1 - s * .9) + q[n] * s * .9); max = Math.max(max, Math.abs(d[i])); } for (let i = 0; i < L; i++) d[i] *= .8 / max * Math.min(1, i / 20) * Math.min(1, (L - i) / (S * .1)); b.afina = f * (N - s * .9) / S; return this.cordas[k] = b; }
  puxa(m, t, d, v, brilho = .7, para = this.sai) { const n = this.C.createBufferSource(), g = this.C.createGain(); n.buffer = this.corda(m, brilho); n.playbackRate.value = n.buffer.afina; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .05); n.connect(g).connect(para); n.start(t); n.stop(t + d + .3); return n; }
  baixo(k, m, t, d, v) { const g = this.env(t, v, .008, d, .05), f = this.filtro('lowpass', k === 'tecno' ? 620 : 420, k === 'tecno' ? 3 : 1); f.connect(g).connect(this.sai); this.osc(k === 'tecno' ? 'sawtooth' : 'triangle', hz(m), t, d + .1, f); if (k === 'tecno') this.osc('square', hz(m), t, d + .1, f, 6); else this.osc('sine', hz(m), t, d + .1, f); }
  vibra(o, f, t, d, q = .008, vel = 5.6) { if (d < .28) return; const l = this.C.createOscillator(), g = this.C.createGain(); l.frequency.value = vel; g.gain.setValueAtTime(0, t + .1); g.gain.linearRampToValueAtTime(f * q, t + Math.min(d, .35)); l.connect(g); for (const x of o) g.connect(x.frequency); l.start(t); l.stop(t + d + .1); }
  voz(q, m, t, d, v) {
    const f = hz(m), { C } = this;
    switch (q) {
      case 'teclado': { const g = this.env(t, v * .15, .01, d, .05), lp = this.filtro('lowpass', 1800, 2); lp.frequency.setValueAtTime(5200, t); lp.frequency.exponentialRampToValueAtTime(2300, t + .18); lp.connect(g); g.connect(this.sai); g.connect(this.vaiEco); const o = [-9, 0, 9].map(c => this.osc('sawtooth', f, t, d + .1, lp, c)); this.vibra(o, f, t, d, .006); break; }
      case 'sino': { const g = C.createGain(); g.gain.setValueAtTime(v * .2, t); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(.3, d + .15)); g.connect(this.sai); g.connect(this.vaiEco); const fim = Math.max(.32, d + .16), o = this.osc('triangle', f, t, fim, g), mo = C.createOscillator(), mg = C.createGain(); mo.frequency.value = f * 3; mg.gain.setValueAtTime(f * 1.6, t); mg.gain.exponentialRampToValueAtTime(f * .05, t + .2); mo.connect(mg).connect(o.frequency); mo.start(t); mo.stop(t + fim); break; }
      case 'guitarra': { const w = C.createGain(), lp = this.filtro('lowpass', 3400); w.gain.value = 1; lp.connect(w); w.connect(this.sai); w.connect(this.vaiEco); const l = C.createOscillator(), lg = C.createGain(); l.frequency.value = 6.2; lg.gain.value = .28; l.connect(lg).connect(w.gain); l.start(t); l.stop(t + d + .4); this.puxa(m, t, d, v * .62, .62, lp); this.puxa(m, t + .003, d, v * .3, .9, lp); break; }
      case 'banjo': this.puxa(m, t, Math.min(d, .22), v * .6, .97); this.puxa(m + 12, t + .004, .12, v * .16, .97); break;
      case 'sax': { const g = this.env(t, v * .24, .035, d, .05), corpo = this.filtro('peaking', 1150, 1.2), lp = this.filtro('lowpass', 1500, 1.1); corpo.gain.value = 7; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.linearRampToValueAtTime(Math.min(5200, f * 5), t + .06); lp.frequency.linearRampToValueAtTime(f * 3.2, t + d); lp.connect(corpo).connect(g); g.connect(this.sai); g.connect(this.vaiEco); const a = this.osc('sawtooth', f, t, d + .1, lp), b = this.osc('square', f, t, d + .1, lp, 4); for (const o of [a, b]) { o.frequency.setValueAtTime(f * .955, t); o.frequency.exponentialRampToValueAtTime(f, t + .05); } this.vibra([a, b], f, t, d, .011); this.chia(t, .05, v * .03, 'bandpass', 2600, 1); break; }
      case 'sanfona': { const g = this.env(t, v * .16, .022, d, .035), lp = this.filtro('lowpass', 3300, .8), hp = this.filtro('highpass', 260); lp.connect(hp).connect(g).connect(this.sai); this.osc('sawtooth', f, t, d + .1, lp, -7); this.osc('sawtooth', f, t, d + .1, lp, 9); this.osc('square', f * 2, t, d + .1, this.vol(.22, lp), 2); break; }
      case 'flauta': { const g = this.env(t, v * .34, .045, d, .05), o = this.osc('sine', f, t, d + .1, g), h = this.osc('triangle', f * 2, t, d + .1, this.vol(.2, g)); g.connect(this.sai); g.connect(this.vaiEco); o.frequency.setValueAtTime(f * .98, t); o.frequency.linearRampToValueAtTime(f, t + .05); this.vibra([o], f, t, d, .009, 5.1); this.chia(t, Math.min(.25, d), v * .045, 'bandpass', f * 2, 2.5); break; }
      case 'coro': { // vozes de longe cantando sem palavra
        const g = this.env(t, v * .2, .05, d, .07); g.connect(this.sai); g.connect(this.vaiEco); for (const [c, h, w] of [[-8, 1, 1], [6, 1, 1], [2, .5, .8]]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * h; o.detune.value = c; for (const [ff, a, qq] of [[720, .9, 5], [1150, .6, 7], [2700, .16, 8]]) { const b = this.filtro('bandpass', ff, qq); o.connect(b).connect(this.vol(a * w, g)); } this.vibra([o], f * h, t, d, .007, 5 + h); o.start(t); o.stop(t + d + .1); } break; }
    }
  }
  vol(v, para) { const g = this.C.createGain(); g.gain.value = v; g.connect(para); return g; }
  orgao(ms, t, d, v) { const g = this.env(t, v, .04, d, .08), l = this.C.createOscillator(), lg = this.C.createGain(); l.frequency.value = 5.8; lg.gain.value = v * .22; l.connect(lg).connect(g.gain); l.start(t); l.stop(t + d + .1); g.connect(this.sai); for (const m of ms) { this.osc('sine', hz(m), t, d + .1, g); this.osc('sine', hz(m + 12), t, d + .1, this.vol(.45, g)); this.osc('sine', hz(m + 19), t, d + .1, this.vol(.2, g)); } }
  acompanha(k, ac, t0, s, forte, b) { // a harmonia de cada ritmo
    const { sai } = this;
    if (k === 'tecno') { const l = abrir(ac, 60, 4); for (const p of [2, 6, 10, 14]) { const g = this.env(t0 + p * s, .05 * forte, .006, s * 1.3, .03), f = this.filtro('lowpass', 2900, 1.5); f.connect(g).connect(sai); for (const m of l.slice(0, 3)) this.osc('sawtooth', hz(m), t0 + p * s, s * 2, f, b % 2 ? 5 : -5); } for (let p = 0; p < 16; p++) this.voz('sino', l[[0, 1, 2, 3, 2, 1, 2, 3][p % 8]] + 12, t0 + p * s, s * .8, .16 * forte * (p % 4 ? .8 : 1.1)); }
    if (k === 'brega') { this.orgao(abrir(ac, 55, 3), t0, s * 15.6, .04 * forte); const l = abrir(ac, 52, 5);[0, 2, 3, 4, 3, 2, 4, 3].forEach((i, p) => this.puxa(l[i], t0 + p * 2 * s, s * 3, .17 * forte, .6)); }
    if (k === 'beiradao') { const l = abrir(ac, 59, 4); for (const [p, d] of [[2, .8], [5, .5], [6, .8], [10, .8], [13, .5], [14, .8]]) l.forEach((m, i) => this.puxa(m, t0 + p * s + i * .004, s * d, .12 * forte, .8)); }
    if (k === 'baiao' || k === 'xote') { const l = abrir(ac, 55, 3); for (const p of k === 'xote' ? [4, 12] : [2, 6, 10, 14]) for (const m of l) this.voz('sanfona', m, t0 + p * s, s * 1.4, .3 * forte); if (k === 'xote') for (const p of [2, 6, 10, 14]) l.forEach((m, i) => this.puxa(m + 12, t0 + p * s + i * .006, s, .08 * forte, .7)); }
    if (k === 'boi') { const l = abrir(ac, 67, 4); for (const [p, v] of [[0, 1], [3, .7], [4, .6], [6, .9], [8, .8], [10, .7], [11, .6], [14, .9]]) (p % 4 ? [...l].reverse() : l).forEach((m, i) => this.puxa(m, t0 + p * s + i * .008, s * 1.6, .1 * v * forte, .85)); }
    if (k === 'carimbo') { const l = abrir(ac, 62, 4); for (const [p, v] of [[0, .8], [2, 1], [3, .6], [6, 1], [8, .8], [10, 1], [11, .6], [14, 1]]) l.forEach((m, i) => this.puxa(m, t0 + p * s + i * .005, s * .8, .11 * v * forte, .97)); }
  }
}

const semente = n => () => { n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// a mesa de som: quanto de cada parte entra, acertado por medição
const MESA = { ritmo: 1.35, baixo: { tecno: .85, todos: .42 }, harmonia: { brega: 1.7, tecno: 2.4, todos: 2.9 }, melodia: { tecno: 1.5, baiao: 1.25, xote: 1.1, todos: .9 } };
// monta a música inteira num só pedaço de som, em blocos de dois compassos somados com as caudas. so: para testes, ouvir só uma parte
export async function montar(id, so = '') {
  const M = CANCOES[id], L = LEVADA[M.k], sem = [...id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7), R = semente(sem), Off = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext, CAUDA = 1.5; let S = 24000; try { new Off(1, 8, S); } catch { S = 44100; }
  const novo = d => new Off(1, Math.ceil(d * S), S), N = Math.ceil((duracao(id) + .4) * S), saida = new Float32Array(N), cordas = {}, somar = (d, t, v = 1) => { let i = Math.round(t * S), j = 0; if (i < 0) { j = -i; i = 0; } for (const n = Math.min(d.length, N - i + j); j < n; j++, i++) saida[i] += d[j] * v; };
  const q = 60 / M.bpm, s = q / 4, tem = k => !so || so === k, partes = { A: [M.A[0].split(' '), linha(M.A[1])], B: [M.B[0].split(' '), linha(M.B[1])] }, respira = () => new Promise(f => setTimeout(f));
  // cada pancada é feita três vezes, em três forças, e depois só copiada
  const pecas = Object.keys(L).filter(k => Array.isArray(L[k]) && k !== 'baixo'), FORCAS = [.3, .6, 1], C0 = novo(pecas.length * 1.8 + .1), B0 = new Banda(C0, R, cordas), pronta = {}; pecas.forEach((k, i) => FORCAS.forEach((v, j) => B0.bate(k, (i * 3 + j) * .6 + .02, v))); const b0 = (await C0.startRendering()).getChannelData(0); pecas.forEach((k, i) => pronta[k] = FORCAS.map((_, j) => b0.subarray(Math.round(((i * 3 + j) * .6 + .02) * S), Math.round(((i * 3 + j) * .6 + .59) * S))));
  const bate = (k, t, v) => { const j = v < .45 ? 0 : v < .82 ? 1 : 2; somar(pronta[k][j], t, v / FORCAS[j] * MESA.ritmo); };
  const canal = {}, no = k => { B.sai = canal[k]; return true; }; let n = 0, vA = 0, B = null, ini = 0; const fechar = async () => { if (!B) return; const C = B.C, t = ini; B = null; somar((await C.startRendering()).getChannelData(0), t); };
  for (const p of FORMA(M)) {
    const T = TAM[p], [acs, mel] = partes[p] || [p === 'z' ? [M.B[0].split(' ')[4], M.A[0].split(' ')[0]] : M.A[0].split(' ')], volta = p === 'A' ? vA++ : 0;
    for (let c = 0; c < T; c++, n++) {
      if (n % 2 === 0) { await fechar(); await respira(); ini = n * q * 4; B = new Banda(novo(q * 8 + CAUDA + (n >= compassos(M) - 2 ? .5 : 0)), R, cordas); B.eco.delayTime.value = q * .75; for (const k of ['baixo', 'harmonia', 'melodia']) { const g = B.vol(MESA[k][M.k] ?? MESA[k].todos, B.C.destination); canal[k] = g; } }
      const abs = n * q * 4 + .02, t0 = abs - ini, ac = acorde(acs[c]), fim = p === 'z' && c === 1, vira = (c % 4 === 3) && p !== 'z', forte = p === 'r' ? .55 : p === 'i' ? .8 : 1; let raiz = 36 + ac.r; if (raiz > 43) raiz -= 12;
      if (tem('ritmo')) for (const k of pecas) for (const [p16, v] of L[k]) {
        if (fim && p16) continue; if (p === 'i' && c < 2 && !['prato', 'ferro', 'maraca', 'rocar', 'curimbo', 'zabumba', 'surdo', 'bumbo'].includes(k)) continue;
        bate(k, Math.max(0, abs + p16 * s + (R() - .5) * .006), v * (.86 + R() * .22)); }
      if (vira && tem('ritmo')) { const k = { tecno: 'tom', brega: 'caixa', beiradao: 'caixa', baiao: 'bacalhau', xote: 'bacalhau', boi: 'caixinha', carimbo: 'tapa' }[M.k]; for (const [p16, v] of [[13, .55], [14, .7], [15, .85]]) bate(k, abs + p16 * s, v); }
      if (tem('baixo') && no('baixo') && !(p === 'i' && c < 2)) for (const [p16, g] of L.baixo) { if (fim && p16) continue; const terca = ac.n[1] - ac.n[0], g1 = g === 4 ? (terca + 12) % 12 : g; let m = raiz + g1; if (m > 52) m -= 12; B.baixo(M.k, m, t0 + p16 * s, fim ? q * 2.6 : q * L.dBaixo, M.k === 'tecno' ? .17 : .4); }
      if (tem('harmonia') && no('harmonia') && p !== 'r') { if (fim) for (const m of abrir(ac, 55, 5)) B.puxa(m, t0 + (m - 55) * .006, 1.4, .22, .7); else B.acompanha(M.k, ac, t0, s, forte * .9, n); }
      if (mel && tem('melodia') && no('melodia')) { const voz = p === 'B' ? (vA > 2 ? M.voz : M.outra) : volta === 1 ? M.outra : M.voz, l = mel[c];
        l.forEach((o, i) => { let t = o.t, d = o.d; const antes = i ? l[i - 1].d : 0, cedo = x => x && (x.t === 2 || x.t === 3 && c % 2); if (cedo(o) && antes >= 1) { t -= .25; d += .25; } /* chega um pouco antes, como quem toca para dançar */ if (cedo(l[i + 1]) && o.d >= 1) d -= .25;
          const v = (.84 + R() * .2) * (o.t % 1 ? .9 : 1), T0 = t0 + t * q + (R() - .5) * .008; B.voz(voz, o.n, Math.max(0, T0), Math.max(.08, d * q * .92), v);
          if (p === 'B' && d >= 1) { const m = [3, 4, 5, 8, 9].map(k => o.n - k).find(m => ac.n.includes(m % 12)); if (m) B.voz(voz, m, T0 + .006, d * q * .9, v * .5); } }); } // segunda voz no refrão
    }
  }
  await fechar(); const d = saida; let e = 0; for (let i = 0; i < N; i += 3) e += d[i] * d[i]; const g = so ? 1 : .15 / Math.sqrt(e / (N / 3)); if (!so) for (let i = 0; i < N; i++) { const x = d[i] * g; d[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .38 * Math.tanh((Math.abs(x) - .6) / .38)); } // todas saem com o mesmo volume
  const b = new AudioBuffer({ length: N, numberOfChannels: 1, sampleRate: S }); b.copyToChannel(d, 0); return b;
}

const JEITO = { // de onde sai o som: hp e lp cortam graves e agudos, meio realça, suja distorce
  bordo: { hp: 120, lp: 6200, meio: 3, fm: 1300, suja: 1.4, vol: .5 }, festa: { hp: 60, lp: 8500, meio: 1.5, fm: 1800, suja: 1.2, vol: .78 }, pilha: { hp: 420, lp: 3100, meio: 7, fm: 1500, suja: 2.6, vol: .3 },
};
export class Radio {
  constructor(A, saida, eco, branco) { Object.assign(this, { A, saida, eco, branco }); this.zero = Math.random() * 900; this.prontas = new Map(); this.vozes = {}; this.fila = Promise.resolve(); }
  get relogio() { return this.zero + this.A.currentTime; }
  pedir(id) { // guarda as quatro últimas
    let p = this.prontas.get(id); if (p) { this.prontas.delete(id); this.prontas.set(id, p); return p; } p = { b: null }; this.prontas.set(id, p); this.fila = this.fila.then(() => montar(id)).then(b => { p.b = b; }, () => { this.prontas.delete(id); }); for (const k of this.prontas.keys()) { if (this.prontas.size <= 4) break; if (this.prontas.get(k).b && !Object.values(this.vozes).some(v => v.id === k)) this.prontas.delete(k); } return p; }
  nova(k, jeito) {
    const { A } = this, J = JEITO[jeito], f = (t, h, q = .7) => { const b = A.createBiquadFilter(); b.type = t; b.frequency.value = h; b.Q.value = q; return b; }, v = { k, jeito, ganho: 0, src: null, id: '' }; v.entra = A.createGain(); const hp = f('highpass', J.hp), me = f('peaking', J.fm, .8), sh = A.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * J.suja) / Math.tanh(J.suja); } sh.curve = c; me.gain.value = J.meio; v.lp = f('lowpass', J.lp); v.g = A.createGain(); v.g.gain.value = 0; v.pan = A.createStereoPanner(); v.e = A.createGain(); v.e.gain.value = 0;
    v.entra.connect(hp).connect(me).connect(sh).connect(v.lp).connect(v.g).connect(v.pan).connect(this.saida); v.pan.connect(v.e).connect(this.eco); v.ch = A.createBufferSource(); v.ch.buffer = this.branco; v.ch.loop = true; v.cg = A.createGain(); v.cg.gain.value = 0; const cf = f('bandpass', 2300, .5); v.ch.connect(cf).connect(v.cg).connect(v.entra); v.ch.start(); return this.vozes[k] = v;
  }
  parar(v, em = .02) { if (!v.src) return; const t = this.A.currentTime; v.sg.gain.cancelScheduledValues(t); v.sg.gain.setTargetAtTime(0, t, em); v.src.stop(t + em * 6); v.src = null; }
  // fontes: [{ k, est, jeito, x, z, vol, eco }]. Quem sai da lista some aos poucos
  passo(dt, fontes, ouv) {
    const { A } = this, t = A.currentTime, viu = new Set();
    for (const o of fontes) {
      viu.add(o.k); let v = this.vozes[o.k]; let era = null; if (v && v.jeito !== o.jeito) { era = v.est; this.fechar(v); v = null; } if (!v) { v = this.nova(o.k, o.jeito); if (era === o.est) { v.est = era; v.chia = 0; } } v.sai = 0; const J = JEITO[o.jeito], dx = o.x - ouv.x, dz = o.z - ouv.z, d = Math.hypot(dx, dz), perto = 1 / (1 + (d / 26) ** 2);
      v.g.gain.setTargetAtTime(J.vol * o.vol * perto, t, .35); v.lp.frequency.setTargetAtTime(J.lp / (1 + d / 70), t, .3); v.pan.pan.setTargetAtTime(cl(-(dx * Math.cos(ouv.a) - dz * Math.sin(ouv.a)) / (d + 12), -.85, .85), t, .2); v.e.gain.setTargetAtTime((o.eco ?? .25) + Math.min(.5, d / 90), t, .5);
      if (v.est !== o.est) { v.est = o.est; this.parar(v); v.id = ''; v.chia = o.jeito === 'pilha' ? .3 : .55; } // girou o botão: chiado entre uma estação e outra
      v.chia = Math.max(0, (v.chia || 0) - dt); const ar = noAr(o.est, this.relogio), p = this.pedir(ar.id); if (v.id && v.id !== ar.id) { this.parar(v); v.id = ''; } const falta = duracao(ar.id) - ar.em;
      if (p.b && !v.src && !v.chia && v.id !== ar.id && falta > .5) { v.src = A.createBufferSource(); v.src.buffer = p.b; v.sg = A.createGain(); v.sg.gain.setValueAtTime(0, t); v.sg.gain.linearRampToValueAtTime(1, t + .12); v.src.connect(v.sg).connect(v.entra); v.src.start(t + .02, ar.em); v.id = ar.id; }
      if (ar.resta < 14) { const l = ESTACOES[o.est].m; this.pedir(l[(l.indexOf(ar.id) + 1) % l.length]); } // a próxima já vai sendo montada
      v.cg.gain.setTargetAtTime(v.chia ? .11 : v.src ? (o.jeito === 'pilha' ? .006 : .0008) : .02, t, .04);
    }
    for (const k in this.vozes) if (!viu.has(k)) { const v = this.vozes[k]; if (!v.sai) v.g.gain.setTargetAtTime(0, t, k === 'bordo' ? .12 : 1.1); if ((v.sai = (v.sai || 0) + dt) > (k === 'bordo' ? .8 : 6)) this.fechar(v); }
  }
  fechar(v) { const t = this.A.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, .06); v.src?.stop(t + .5); v.src = null; v.ch.stop(t + .5); setTimeout(() => { v.pan.disconnect(); v.e.disconnect(); }, 600); delete this.vozes[v.k]; } // some sem estalo
  tocando(k = 'bordo') { const v = this.vozes[k]; if (!v || v.sai) return ''; return v.src ? CANCOES[v.id].n : 'sintonizando'; }
  batida(k = 'bordo') { const v = this.vozes[k]; if (!v?.src) return null; const a = noAr(v.est, this.relogio); return { t: a.em * CANCOES[a.id].bpm / 60, bpm: CANCOES[a.id].bpm }; } // em tempos, para dançar junto
}
