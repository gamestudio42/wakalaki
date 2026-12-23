// Músicas originais do jogo, tocadas na hora: violão, baixo, flauta ou sopro, maracá e tambor.
// Tom de beira de rio. Entre uma música e outra o rio fica sozinho.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), GRAU = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = n => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 12 * (+m[3] + 1) + GRAU[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }, hz = m => 440 * 2 ** ((m - 69) / 12);
const linha = s => s.split('|').map(c => { let t = 0; return c.trim().split(/\s+/).map(x => { const [n, d] = x.split(':'), o = { n: n === 'r' ? 0 : midi(n), t, d: +d }; t += +d; return o; }).filter(o => o.n); });
// acorde: baixo e quatro cordas
const AC = { G: ['G2', 'D3', 'G3', 'B3', 'D4'], 'D/F#': ['F#2', 'D3', 'A3', 'D4', 'F#4'], D: ['D2', 'A3', 'D4', 'F#4', 'A4'], Em: ['E2', 'E3', 'G3', 'B3', 'E4'], C: ['C3', 'E3', 'G3', 'C4', 'E4'], Bm: ['B2', 'D3', 'F#3', 'B3', 'D4'], Am: ['A2', 'E3', 'A3', 'C4', 'E4'], A7: ['A2', 'E3', 'G3', 'C#4', 'E4'], F: ['F2', 'C3', 'F3', 'A3', 'C4'], Dm: ['D2', 'A3', 'D4', 'F4', 'A4'], E7: ['E2', 'E3', 'G#3', 'D4', 'E4'] };
for (const k in AC) AC[k] = AC[k].map(midi);
export const MUSICAS = {
  rio: { n: 'A vida é o rio', bpm: 82, dedo: [[0, 0], [.5, 2], [1, 3], [1.5, 4], [2, 1], [2.5, 3], [3, 2], [3.5, 4]], sopro: 'flauta', maraca: .35, forma: 'iAABAz',
    A: ['G D/F# Em C G D C G', 'B4:1.5 D5:.5 E5:1 D5:1|A4:3 r:1|G4:1.5 B4:.5 D5:1 B4:1|E5:3 r:1|D5:1.5 E5:.5 G5:1 E5:1|D5:2 B4:1 A4:1|C5:1.5 B4:.5 A4:1 E4:1|G4:3 r:1'],
    B: ['Em Bm C G Am D G G', 'G5:1 E5:1 B4:2|F#5:1 D5:1 B4:2|E5:1 G5:.5 E5:.5 C5:2|D5:3 r:1|C5:1 E5:1 A5:1 G5:1|F#5:1.5 E5:.5 D5:2|B4:1 D5:1 A4:1 B4:1|G4:3 r:1'] },
  banzeiro: { n: 'Banzeiro', bpm: 114, dedo: [[0, 0], [.5, 9], [1, 9], [1.5, 1], [2, 0], [2.5, 9], [3, 9], [3.5, 9]], sopro: 'sopro', maraca: 1, tambor: 1, forma: 'iAABAAz',
    A: ['D D A7 A7 D D A7 D', 'F#5:.5 A5:.5 F#5:.5 E5:.5 D5:1 r:1|D5:.5 F#5:.5 A5:1 B5:.5 A5:.5 F#5:1|E5:.5 G5:.5 E5:.5 D5:.5 C#5:1 r:1|C#5:.5 E5:.5 G5:1 A5:.5 G5:.5 E5:1|F#5:.5 A5:.5 F#5:.5 E5:.5 D5:1 B4:1|D5:.5 E5:.5 F#5:1 D5:1 r:1|E5:.5 G5:.5 F#5:.5 E5:.5 C#5:1 A4:1|D5:2 r:2'],
    B: ['G D A7 D G D A7 D', 'B5:1 G5:1 D5:1 G5:1|A5:1.5 F#5:.5 D5:2|G5:.5 F#5:.5 E5:.5 C#5:.5 E5:1 G5:1|F#5:3 r:1|B5:1 G5:.5 B5:.5 A5:1 G5:1|F#5:1.5 E5:.5 D5:2|C#5:.5 E5:.5 G5:.5 E5:.5 C#5:1 E5:1|D5:3 r:1'] },
  remanso: { n: 'Remanso', bpm: 64, dedo: [[0, 0], [.5, 1], [1, 2], [1.5, 3], [2, 4], [2.5, 3], [3, 2], [3.5, 1]], sopro: 'flauta', maraca: 0, forma: 'iABAz',
    A: ['Am F C G Am Dm E7 Am', 'E5:3 D5:1|C5:3 A4:1|G4:2 C5:1 E5:1|D5:3 r:1|C5:2 B4:1 A4:1|F5:3 E5:1|D5:1 C5:1 B4:1 G#4:1|A4:3 r:1'],
    B: ['F C Dm Am F C E7 Am', 'A5:2 G5:1 F5:1|E5:3 r:1|F5:1.5 E5:.5 D5:1 F5:1|E5:3 r:1|C5:1 F5:1 A5:1 F5:1|G5:2 E5:2|D5:1 E5:1 B4:1 D5:1|C5:1 B4:1 A4:2'] },
  noite: { n: 'Lua no barranco', bpm: 58, dedo: [[0, 0], [1, 2], [1.5, 3], [2, 4], [3, 3], [3.5, 2]], sopro: 'flauta', maraca: 0, forma: 'iABAz',
    A: ['Em C G D Em Am Bm Em', 'E5:3 G5:1|E5:2 r:2|D5:2 B4:2|A4:3 r:1|G4:1 B4:1 E5:2|C5:2 A4:2|B4:1.5 D5:.5 F#4:2|E4:3 r:1'],
    B: ['C G Am Em C G Bm Em', 'G5:2 E5:2|D5:3 r:1|C5:1 E5:1 A5:2|G5:3 r:1|E5:1.5 G5:.5 E5:2|D5:2 B4:2|F#4:1 B4:1 D5:2|E5:3 r:1'] },
  cheia: { n: 'Águas grandes', bpm: 90, dedo: [[0, 0], [.5, 2], [1, 3], [1.5, 4], [2, 3], [2.5, 4], [3, 3], [3.5, 2]], sopro: 'flauta', maraca: .5, tambor: 1, bate: [[0, .3, 70], [2.5, .14, 70], [3, .2, 92]], forma: 'iAABAz',
    A: ['Am Am F G Am C E7 Am', 'A4:1 C5:1 E5:2|E5:1.5 D5:.5 C5:1 E5:1|F5:2 A5:1 F5:1|G5:1.5 F5:.5 D5:2|E5:1 A5:1 G5:1 E5:1|G5:2 E5:2|D5:1 B4:1 G#4:1 B4:1|A4:3 r:1'],
    B: ['F C G Am F C E7 Am', 'A5:2 C5:2|G5:1 E5:1 C5:2|B4:1 D5:1 G5:2|E5:3 r:1|F5:1 A5:1 C6:2|G5:1.5 A5:.5 G5:1 E5:1|D5:1.5 C5:.5 B4:1 G#4:1|A4:3 r:1'] },
  toa: { n: 'À toa', bpm: 60, dedo: [[0, 0], [1, 2], [1.5, 3], [2, 4], [3, 3]], sopro: 'flauta', maraca: 0, forma: 'iABz',
    A: ['C G Am F C G F C', 'G4:1 C5:1 E5:2|D5:3 r:1|C5:1 E5:1 A5:2|A5:1.5 G5:.5 F5:2|E5:1 G5:1 E5:2|D5:2 B4:2|A4:1 C5:1 F5:2|E5:3 r:1'],
    B: ['F C Dm Am F G C C', 'A5:3 G5:1|E5:3 r:1|F5:1 A5:1 F5:2|E5:3 r:1|C5:1 F5:1 A5:2|G5:2 D5:2|E5:1.5 D5:.5 C5:2|C5:3 r:1'] },
  festa: { n: 'Festa no terreiro', bpm: 126, dedo: [[0, 0], [.5, 9], [1, 9], [1.5, 1], [2, 9], [2.5, 9], [3, 0], [3.5, 9]], sopro: 'flauta', maraca: 1, tambor: 1, bate: [[0, .34, 72], [1.5, .24, 72], [2, .15, 140], [3, .2, 140], [3.5, .12, 140]], forma: 'iAABBAABAz',
    A: ['G G D D Am D G G', 'B4:.5 D5:.5 G5:.5 D5:.5 B4:.5 D5:.5 G5:1|B5:.5 A5:.5 G5:.5 E5:.5 D5:1 r:1|A4:.5 D5:.5 F#5:.5 D5:.5 A4:.5 D5:.5 F#5:1|A5:.5 G5:.5 F#5:.5 E5:.5 D5:1 r:1|C5:.5 E5:.5 A5:.5 E5:.5 C5:1 E5:1|F#5:.5 E5:.5 D5:.5 C5:.5 A4:1 D5:1|B4:.5 D5:.5 G5:1 A5:.5 G5:.5 D5:1|G5:2 r:2'],
    B: ['C G D G C G D G', 'E5:1 G5:.5 E5:.5 C5:1 E5:1|D5:1 G5:.5 D5:.5 B4:2|A4:.5 D5:.5 F#5:1 A5:.5 F#5:.5 D5:1|G5:1.5 A5:.5 B5:2|C6:1 B5:.5 A5:.5 G5:1 E5:1|D5:.5 G5:.5 B5:1 G5:1 D5:1|F#5:.5 E5:.5 D5:.5 C5:.5 A4:1 F#4:1|G4:3 r:1'] },
};
// cada momento tem as suas; a primeira da lista é a preferida
export function escolhas({ festa, chuva, noite, cheia, vila, marasmo = 0, desliza = 0 }) {
  if (!festa && chuva <= .3 && noite <= .5) { if (marasmo > .5) return ['toa', 'remanso']; if (desliza > .7 && !cheia) return vila ? ['banzeiro', 'rio'] : ['rio', 'banzeiro']; } // à toa na correnteza, ou o barco deslizando bem
  return festa ? ['festa', 'banzeiro'] : noite > .5 ? ['noite', 'remanso'] : chuva > .3 ? ['remanso', ...(cheia ? ['cheia'] : [])] : cheia ? ['cheia', 'rio', 'banzeiro'] : vila ? ['banzeiro', 'rio'] : ['rio', 'remanso', 'banzeiro'];
}
// Em que momento a viagem está. Tudo sobe e desce devagar: a música muda no compasso e só acaba no fim da frase.
// desliza: o barco vai bem; marasmo: a deriva comprida; escuta: hora de ouvir o rio; tensao: temporal e corredeira; chega: encostando numa vila
export class Momento {
  constructor() { this.desliza = this.marasmo = this.tensao = this.chega = 0; this.ouve = 0; this.descansa = 0; this.ligado = 0; this.parado = 0; this.susto = 0; this.ruma = 0; }
  get escuta() { return this.ouve > 0; }
  ouvir(s, vale = 80) { if (this.descansa > 0) return; this.ouve = Math.max(this.ouve, s); this.descansa = vale; } // depois de uma escuta, a próxima demora
  bateu() { this.susto = 8; }
  passo(dt, { vel, cruzeiro, gas, leme, chuva, corrente, amarrado, vila, hora }) {
    const vai = (k, alvo, sobe, desce) => { this[k] += (alvo - this[k]) * Math.min(1, dt / (alvo > this[k] ? sobe : desce)); }; this.ouve = Math.max(0, this.ouve - dt); this.descansa -= dt; this.susto = Math.max(0, this.susto - dt); this.ruma += (Math.abs(leme) - this.ruma) * Math.min(1, dt / 4);
    if (Math.abs(gas) > .25) { this.ligado += dt; this.parado = Math.max(0, this.parado - dt * 6); } else { if (this.ligado > 12 && !amarrado) this.ouvir(13, 45); this.ligado = 0; this.parado += dt; } // desligou o motor no meio do rio: primeiro, só o rio
    if (hora > 5 && hora < 5.8) this.ouvir(20, 60); // antes do sol, é a vez dos bichos
    vai('desliza', vel > cruzeiro * .55 && !this.susto && this.ruma < .7 ? 1 : 0, 9, 5); vai('marasmo', this.parado > 26 && vel < 2.2 && !this.susto ? 1 : 0, 9, 4);
    vai('tensao', cl(Math.max((chuva - .55) * 3, (corrente - 2.1) * 1.6, this.susto ? .6 : 0), 0, 1), 3, 7); vai('chega', amarrado || vila < 45 && vel < cruzeiro * .6 ? 1 : 0, 4, 6);
  }
}
export class Musica {
  constructor(A, saida, eco) { this.A = A; this.g = A.createGain(); this.g.gain.value = .5; this.g.connect(saida); const e = A.createGain(); e.gain.value = .3; this.g.connect(e).connect(eco); this.cordas = {}; this.fila = []; this.t0 = 0; this.pausa = 5; this.ultima = ''; this.nome = ''; this.cam = { maraca: 1, tambor: 1, grave: 1, voz: 1, dupla: 0, pulso: 0 }; this.ruido = A.createBuffer(1, A.sampleRate * .3, A.sampleRate); const d = this.ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  corda(m) { // corda dedilhada: um estalo que circula e perde brilho
    if (this.cordas[m]) return this.cordas[m]; const S = this.A.sampleRate, f = hz(m), N = Math.round(S / f), L = (m < 52 ? 2.6 : 1.9) * S | 0, b = this.A.createBuffer(1, L, S), d = b.getChannelData(0), q = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) q[i] = l += ((Math.random() * 2 - 1) - l) * .45; const p = N * .18 | 0, c = q.slice(); for (let i = 0; i < N; i++) q[i] = c[i] - c[(i + p) % N] * .7; const perda = .996 - (m - 40) * .00012;
    let max = 0; for (let i = 0; i < L; i++) { const j = i % N, k = (j + 1) % N; d[i] = q[j]; q[j] = perda * (q[j] * .58 + q[k] * .42); max = Math.max(max, Math.abs(d[i])); } for (let i = 0; i < L; i++) d[i] *= .8 / max * Math.min(1, i / 40) * Math.min(1, (L - i) / (S * .2)); b.afina = f / (S / (N + .42)); return this.cordas[m] = b;
  }
  toca(m, t, v, d = 2) { const { A } = this, n = A.createBufferSource(), g = A.createGain(); n.buffer = this.corda(m); n.playbackRate.value = n.buffer.afina; g.gain.setValueAtTime(v, t); g.gain.setTargetAtTime(0, t + d, .12); n.connect(g).connect(this.g); n.start(t); n.stop(t + d + .7); }
  ar(tipo, m, t, d, v) { const { A } = this, f = hz(tipo === 'sopro' ? m - 12 : m), o = A.createOscillator(), g = A.createGain(), vb = A.createOscillator(), vg = A.createGain(), lp = A.createBiquadFilter(); o.type = tipo === 'sopro' ? 'sawtooth' : 'triangle'; lp.type = 'lowpass'; lp.Q.value = tipo === 'sopro' ? 1.6 : .4; lp.frequency.setValueAtTime(f * 1.6, t); lp.frequency.linearRampToValueAtTime(f * (tipo === 'sopro' ? 4.2 : 3), t + .09); lp.frequency.linearRampToValueAtTime(f * 2, t + d); o.frequency.setValueAtTime(f * .985, t); o.frequency.linearRampToValueAtTime(f, t + .06); vb.frequency.value = 5.1; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .007, t + Math.min(.5, d)); vb.connect(vg).connect(o.frequency);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.linearRampToValueAtTime(v * .75, t + d * .8); g.gain.linearRampToValueAtTime(0, t + d + .06); o.connect(lp).connect(g).connect(this.g); o.start(t); vb.start(t); o.stop(t + d + .1); vb.stop(t + d + .1); this.chia(t, .09, v * .35, f * 2, 2); }
  chia(t, d, v, f, q = 1) { const { A } = this, n = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain(); n.buffer = this.ruido; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b).connect(g).connect(this.g); n.start(t, Math.random() * .15); n.stop(t + d + .01); }
  tum(t, v, f = 92) { const { A } = this, o = A.createOscillator(), g = A.createGain(); o.frequency.setValueAtTime(f * 1.5, t); o.frequency.exponentialRampToValueAtTime(f, t + .06); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(this.g); o.start(t); o.stop(t + .3); this.chia(t, .04, v * .3, 900); }
  comecar(id) { const M = MUSICAS[id]; this.ultima = id; this.nome = M.n; this.M = M; this.fila = []; this.t0 = this.A.currentTime + .15; let vez = 0; for (const p of M.forma) { if (p === 'i') { const a = M.A[0].split(' '); this.fila.push({ a: a[0] }, { a: a[3] }, { a: a[0] }, { a: a[1], pega: 1, frase: 1 }); } else if (p === 'z') { const a = M.A[0].split(' '); this.fila.push({ a: a[6] }, { a: a[0], fim: 1 }); } else { const [a, m] = M[p], l = linha(m); a.split(' ').forEach((x, i) => this.fila.push({ a: x, m: l[i], cheio: vez > 0, vez, frase: i % 4 === 3 })); vez++; } } }
  encerrar() { // acaba com calma: termina a frase e pousa no acorde da casa
    if (this.acaba || !this.fila.length) return; const i = this.fila.findIndex(c => c.frase || c.fim); if (this.fila[i]?.fim) return; this.fila = [...this.fila.slice(0, i + 1), { a: this.M.A[0].split(' ')[0], fim: 1 }]; this.acaba = true;
  }
  camadas(e) { // a cada compasso, cada camada anda um pouco para onde o momento pede
    const { desliza = 0, marasmo = 0, tensao = 0, chega = 0, ouve = 0 } = e.momento || {}, c = this.cam, calma = Math.max(marasmo, chega * .8), alvo = e.festa || this.pedida ? { maraca: 1, tambor: 1, grave: 1, voz: 1, dupla: 0, pulso: 0 } : { maraca: 1 - calma, tambor: 1 - calma * .9, grave: 1 - marasmo * .6, voz: ouve > 0 || tensao > .6 ? 0 : 1, dupla: desliza > .6 && calma < .3 ? 1 : 0, pulso: tensao }; for (const k in c) c[k] += cl(alvo[k] - c[k], -.4, .4);
  }
  passo(dt, e) {
    const mo = e.momento, solto = !e.festa && !this.pedida; this.e = e; if (solto && (mo?.ouve > 0 || e.cala)) this.encerrar();
    if (e.cede && !this.cedeu) { this.fila = []; this.pausa = 25; this.pedida = false; this.nome = ''; } this.cedeu = !!e.cede; if (e.cede) { this.g.gain.setTargetAtTime(0, this.A.currentTime, .35); return; } // o rádio e a festa a bordo ficam sozinhos
    const { A } = this, { vol, ligada } = e; if (e.festa && !this.eraFesta) { this.fila = []; this.pausa = 1.5; } if (!e.festa && this.eraFesta && this.ultima === 'festa') { this.fila = this.fila.slice(-1); this.pausa = 12; } this.eraFesta = !!e.festa; this.g.gain.setTargetAtTime(ligada ? vol * .95 * (solto && mo?.ouve > 0 ? .45 : 1) : 0, A.currentTime, solto && mo?.ouve > 0 ? 1.2 : .6); if (!ligada) { this.fila = []; this.pausa = Math.min(this.pausa, 3); this.nome = ''; return; }
    if (!this.fila.length) { if (this.t0 > A.currentTime) return; this.nome = ''; this.acaba = this.pedida = false; if (!e.festa && (mo?.ouve > 0 || e.cala)) return; const anda = !mo || e.festa ? 1 : mo.tensao > .5 ? .3 : 1 + .6 * mo.desliza + mo.marasmo; if ((this.pausa -= dt * anda) > 0) return; this.pausa = e.festa ? 6 : 55 + Math.random() * 45; const l = escolhas({ ...e, marasmo: mo?.marasmo, desliza: mo?.desliza }); this.comecar(l.find(x => x !== this.ultima) || l[0]); }
    if (this.t0 < A.currentTime - .5) this.t0 = A.currentTime + .1; // a aba dormiu
    while (this.fila.length && this.t0 < A.currentTime + .9) this.compasso(this.fila.shift());
  }
  compasso(c) {
    if (!c.pega) this.camadas(this.e || {}); const { M, cam } = this, q = 60 / M.bpm, t0 = this.t0, ac = AC[c.a], j = () => (Math.random() - .5) * .014, v = () => .8 + Math.random() * .3; this.t0 += q * 4; if (c.fim) { ac.forEach((m, i) => this.toca(m, t0 + i * .07, .3, 3.2)); return; }
    for (const [b, k] of M.dedo) { const t = Math.max(0, t0 + b * q + j()); if (k === 9) for (let i = 1; i < 5; i++) this.toca(ac[i] + 12 * (ac[i] < 52), t + i * .007, .1 * v() * (b % 1 ? 1.15 : .8), .16); else this.toca(ac[k], t, (k ? .2 : .32) * v(), k ? 1.1 : 1.6); }
    if ((c.cheio || M.tambor) && cam.grave > .1) { const G = cam.grave; this.toca(ac[0] < 40 ? ac[0] : ac[0] - 12, t0, .3 * G, q * 1.4); this.toca((ac[0] < 40 ? ac[0] : ac[0] - 12) + 7, t0 + q * (M.tambor ? 1.5 : 2), .22 * G, q); if (M.tambor) this.toca(ac[0] < 40 ? ac[0] : ac[0] - 12, t0 + q * 2, .27 * G, q); }
    if (cam.pulso > .15) { this.tum(t0, .24 * cam.pulso, 66); this.tum(t0 + q * 2.5, .15 * cam.pulso, 66); } if (M.maraca && cam.maraca > .1 && (c.m || M.tambor)) for (let i = 0; i < 8; i++) this.chia(t0 + i * .5 * q + (i % 2 ? .015 : 0), .055, .05 * M.maraca * cam.maraca * (i % 2 ? .7 : 1.1) * v(), 6800, .8); if (M.tambor && cam.tambor > .1) for (const [b, a, f] of M.bate || [[0, .3, 84], [.75, .14, 130], [1.5, .2, 130], [2, .28, 84], [2.75, .14, 130], [3.5, .18, 130]]) this.tum(t0 + b * q, a * cam.tambor, f);
    if (c.m && cam.voz > .1) for (const n of c.m) { const Z = cam.voz; const t = t0 + n.t * q + .01 + Math.abs(j()); if (c.vez === 0 && M.sopro === 'flauta') { this.toca(n.n, t, .34 * Z * v(), n.d * q); } else { this.ar(M.sopro, n.n, t, n.d * q * .93, (M.sopro === 'sopro' ? .1 : .13) * Z); const D = c.vez > 2 ? 1 : cam.dupla; if (D > .1) this.toca(n.n - 12, t, .16 * D * Z, n.d * q); } }
  }
}
