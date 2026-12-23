// Turistas em passeio e cientistas em lugares remotos: o que cada grupo quer ver, onde se trabalha e quanto se ganha. Não depende de three.js.
// Só se olha, se escuta e se mede: ninguém captura, alimenta nem persegue bicho. Os nomes de instituição são inventados.
const seco = fase => fase === 'seca' || fase === 'vazante', entre = (h, a, b) => a < b ? h >= a && h < b : h >= a || h < b;

// das: horas em que dá para ver; onde: só perto destes lugares; raro: não entra em pedido; d: metros; s: segundos olhando
export const BICHOS = {
  garca: { n: 'Garça pescando', q: 'garças pescando', das: [6.5, 17], d: 28, s: 1.2, x: 'Fica parada no raso e levanta voo se o barco chega com pressa.' },
  pouso: { n: 'Garças no pouso', q: 'as garças no pouso', das: [18, 5.5], onde: ['lago', 'barra', 'roca'], d: 34, s: 1.2, x: 'Dormem juntas numa árvore seca da beira, que é a mesma todo dia.' },
  arara: { n: 'Arara-vermelha', q: 'araras voando', das: [5.6, 8, 16.4, 18.4], d: 42, s: 0, x: 'Voa em casal, cedo e no fim da tarde.' },
  canga: { n: 'Arara-canga', das: [5.6, 8, 16.4, 18.4], raro: 1, d: 42, s: 0, x: 'Tem uma faixa amarela na asa.' },
  papagaio: { n: 'Bando de papagaios', q: 'papagaios voltando ao pouso', das: [5.6, 8, 16.4, 18.4], d: 42, s: 0, x: 'O bando inteiro passa gritando.' },
  andorinha: { n: 'Andorinhas', das: [6, 18], raro: 1, d: 34, s: 0, x: 'Caçam inseto rente à água.' },
  urubu: { n: 'Urubus na térmica', das: [9, 16], raro: 1, d: 42, s: 0, x: 'Sobem em roda no ar quente do meio do dia.' },
  boto: { n: 'Boto-vermelho', q: 'botos', das: [6, 18], d: 30, s: 0, x: 'Aparece e some. Vá devagar e espere: quem corre atrás não vê.' },
  tucuxi: { n: 'Tucuxi', das: [6, 18], raro: 1, d: 30, s: 0, x: 'Menor e cinzento, salta mais que o boto.' },
  tracaja: { n: 'Tracajá no sol', q: 'tracajás tomando sol', das: [8.5, 16], fase: seco, d: 26, s: 1.2, x: 'Sobe na praia e no tronco nas horas de sol, mais na seca.' },
  capivara: { n: 'Capivaras', q: 'capivaras', das: [6, 18], d: 28, s: 1.2, x: 'A família pasta na beira.' },
  jacare: { n: 'Jacaré', q: 'jacarés', das: [18.8, 5], d: 28, s: 1.2, x: 'De noite, o olho brilha com a luz do barco.' },
  morcego: { n: 'Morcego-pescador', das: [18.5, 5], raro: 1, d: 30, s: 0, x: 'Pesca no escuro, arrastando os pés na água.' },
  sucuri: { n: 'Sucuri', das: [7, 17], raro: 1, d: 26, s: 1.2, x: 'Descansa na beira. Não quer nada com ninguém.' },
  jiboia: { n: 'Jiboia', das: [0, 24], raro: 1, d: 22, s: 1.2, x: 'Enrolada num galho em cima do igarapé.' },
};
// o que não é bicho: vê-se parado no meio do rio. O almoço é convite de uma vila que confia em você
export const CENAS = { por: { n: 'Pôr do sol no rio', q: 'o pôr do sol no meio do rio', das: [17.3, 18.2] }, luar: { n: 'Luar no rio', q: 'o luar na água', das: [19, 5] } };
const nomeQ = k => k.startsWith('almoco:') ? 'almoço' : (BICHOS[k] || CENAS[k])?.q || BICHOS[k]?.n.toLowerCase() || k;
export const desejo = (k, lugares) => k.startsWith('almoco:') ? `almoço com a comunidade (${lugares[k.slice(7)].n})` : nomeQ(k);

// s: segundos de trabalho no ponto; das: horas em que dá para fazer; como: o ponto pede a mesma água que esta vila
export const PONTOS = {
  encontro: { n: 'Encontro das águas', x: -42, z: 3290, km: 3.23, como: 'barra', das: [6, 18], s: 45, q: 2, faz: 'medir a água barrenta e a escura', fala: 'Onde o Garças entra, as duas águas correm lado a lado. Quero medir as duas.', verbo: 'Medindo a água' },
  ninhal: { n: 'Pouso das garças', x: 104, z: 2944, km: 3.5, como: 'roca', das: [15.5, 18.5], peso: 4, s: 45, q: 1, faz: 'contar as aves que chegam para dormir', fala: 'Elas voltam no fim da tarde. A gente conta de longe, sem fazer barulho.', verbo: 'Contando as aves' },
  jacares: { n: 'Lago do Puraquê', x: -96, z: 716, km: .65, como: 'lago', das: [19, 4], s: 45, q: 1, faz: 'contar jacarés pelo brilho dos olhos', fala: 'De noite é só passar a lanterna e contar os olhos. Ninguém toca em nada.', verbo: 'Contando os olhos' },
  tabuleiro: { n: 'Praia comprida', x: -24, z: 1596, km: 1.54, como: 'sumauma', das: [8, 16], peso: 3, fase: seco, s: 40, q: 1, faz: 'contar tracajás na praia', fala: 'Com binóculo, do barco mesmo. Se a gente descer, elas correm.', verbo: 'Contando tracajás' },
  remanso: { n: 'Remanso de baixo', x: -16, z: 3750, km: 3.69, como: 'barra', das: [0, 24], peso: .3, s: 55, q: 3, faz: 'gravar o som dos botos', fala: 'O microfone vai na água. Com motor ligado, só se ouve motor.', verbo: 'Gravando debaixo d’água' },
};
export const RAIO = 24, DURA = 7, CALMA = 3.6; // metros em volta do ponto; horas do passeio; m/s para olhar sem espantar

const cabeNa = (h, das) => { for (let i = 0; i < das.length; i += 2) if (entre(h, das[i], das[i + 1])) return true; return false; };
export const naHoraDe = (k, h) => cabeNa(h, (BICHOS[k] || CENAS[k] || PONTOS[k]).das);
const algumaHora = (o, h, horas) => { let n = 0; for (let i = .5; i < horas; i += .5) if (cabeNa((h + i) % 24, o.das)) n += .5; return n; };

export function ofertaPasseio(V, l) { // três desejos que cabem nas horas do passeio, nesta época
  const h = V.hora, fase = V.fase || V.agora?.fase, ks = [], lua = V.agora?.lua;
  for (const k in BICHOS) { const o = BICHOS[k]; if (o.raro || o.fase && !o.fase(fase) || o.onde && !o.onde.includes(l)) continue; const n = algumaHora(o, h, DURA - 1); if (n >= 1) ks.push(k); }
  if (algumaHora(CENAS.por, h, DURA - 1.5) >= .5) ks.push('por'); if (lua?.luz >= .8 && algumaHora(CENAS.luar, h, DURA - 1) >= 3) ks.push('luar');
  const perto = Object.keys(V.lugares).filter(x => x !== l && x !== 'porto' && V.nivel(x) >= 2 && V.dist(l, x) / V.B.v * 60 < 2 && V.passa(x)); if (perto.length && h > 8 && h < 12) ks.push('almoco:' + V.sorteia(perto));
  if (ks.length < 3) return null; const quer = []; while (quer.length < 3) quer.push(...ks.splice(Math.floor(V.R() * ks.length), 1));
  const n = Math.min(V.B.gente - V.aBordo(), V.B.gente > 8 ? 4 + Math.floor(V.R() * 9) : 1 + Math.floor(V.R() * V.B.gente)); if (n < 1) return null;
  return { visita: 'passeio', nome: n > 1 ? 'Turistas em passeio' : 'Turista com binóculo', n, de: l, para: l, quer, viu: {}, humor: 1, paga: n * 6 };
}
export function ofertaExpedicao(V, l) { // só pontos que dão tempo de alcançar na hora certa
  const h = V.hora, fase = V.fase || V.agora?.fase, op = Object.keys(PONTOS).filter(k => { const o = PONTOS[k], d = Math.abs(o.km - V.lugares[l].km), t = d / V.B.v * 60 * 1.25; if (o.fase && !o.fase(fase) || !V.passa(o.como, V.s.barco, 24) || k === V.s.ultimoPonto) return false; return cabeNa((h + t + .3) % 24, o.das) && cabeNa((h + t * 1.5 + 1.5) % 24, o.das); });
  if (!op.length || op.length === 1 && op[0] === 'remanso' && V.R() < .7) return null; let r = V.R() * op.reduce((n, k) => n + (PONTOS[k].peso || 1), 0); const k = op.find(k => (r -= PONTOS[k].peso || 1) <= 0) || op[0], o = PONTOS[k], n = Math.min(V.B.gente, 2), d = Math.abs(o.km - V.lugares[l].km);
  return { visita: 'expedicao', nome: 'Equipe da Estação do Remanso', n, q: o.q, ponto: k, de: l, para: l, fez: 0, eq: 1, humor: 1, paga: Math.round(80 + 62 * d) };
}
export const acabou = (p, t) => p.visita === 'expedicao' ? p.fez >= 1 : Object.keys(p.viu).length > 0 || t - p.ini > 2; // quem ainda nem começou continua a bordo
export function acerto(p, t) { // [valor, comentário, bom]
  const h = p.humor;
  if (p.visita === 'expedicao') { const v = p.paga * (.7 + .3 * p.eq) * (p.eq > .95 ? 1.15 : 1); return [Math.round(v), p.eq > .95 ? `${PONTOS[p.ponto].n}: medida perfeita, com bônus` : p.eq > .6 ? `${PONTOS[p.ponto].n}: trabalho feito, equipamento sacudido` : `${PONTOS[p.ponto].n}: trabalho feito, equipamento avariado`, p.eq > .6]; }
  const viu = Object.keys(p.viu), quis = p.quer.filter(k => p.viu[k]).length, tarde = t > p.ate, v = p.n * (6 + 3 * Math.min(6, viu.length) + 6 * quis) * (.55 + .45 * h) * (tarde ? .7 : 1);
  return [Math.round(v), `${viu.length ? `viram ${quis} de 3 desejos e ${viu.length - quis} surpresa${viu.length - quis === 1 ? '' : 's'}` : 'não viram quase nada'}${tarde ? ', voltaram tarde' : h < .6 ? ', viagem sacudida' : ''}`, viu.length > 1 && h > .6];
}

export class Olhar { // junta o que está à vista e conta para o passeio, para a expedição e para o caderno
  constructor() { this.t = {}; this.parado = 0; this.diz = 0; }
  // o: { x, z, vel, gas, hora, t, nuvem, chuva, lua, vistos: [[bicho, metros]] }. devolve o aviso, ou ''
  passo(V, dt, o) {
    const s = V.s, C = s.caderno ||= {}, calmo = o.vel < CALMA && Math.abs(o.gas) < .75; let av = ''; const tour = s.gente.find(p => p.visita === 'passeio'), exp = s.gente.find(p => p.visita === 'expedicao'), agora = new Set();
    this.parado = o.vel < 1.4 && Math.abs(o.gas) < .1 ? this.parado + dt : 0;
    if (calmo) for (const [k, d] of o.vistos) if (BICHOS[k] && d < BICHOS[k].d) agora.add(k);
    for (const k in this.t) if (!agora.has(k)) this.t[k] = 0; const ve = [];
    for (const k of agora) { this.t[k] = (this.t[k] || 0) + dt; if (this.t[k] >= BICHOS[k].s) ve.push(k); }
    if (this.parado > 6 && o.chuva < .3 && o.nuvem < .7) { if (naHoraDe('por', o.hora)) ve.push('por'); if (naHoraDe('luar', o.hora) && o.lua > .15) ve.push('luar'); }
    for (const k of ve) {
      if (BICHOS[k]) { const c = C[k]; if (!c) { C[k] = { t: s.t, n: 1, u: s.t }; av ||= `Novo no caderno: ${BICHOS[k].n.toLowerCase()}`; } else if (s.t - c.u > 1) { c.n++; c.u = s.t; } }
      if (tour && !tour.viu[k]) { tour.viu[k] = s.t; const quis = tour.quer.includes(k), f = tour.quer.filter(q => !tour.viu[q]).length; if (quis || !av?.startsWith('Os visitantes')) av = quis ? `Os visitantes viram ${nomeQ(k)}!${f ? '' : ' Viram tudo o que queriam'}` : `Surpresa no passeio: ${(BICHOS[k] || CENAS[k]).n.toLowerCase()}`; }
    }
    if (tour && !tour.av && tour.ate - s.t < 1.5) { tour.av = 1; av ||= `Passeio acabando: volte a ${V.lugares[tour.para].n}`; }
    if (exp && exp.fez < 1) {
      const P = PONTOS[exp.ponto], d = Math.hypot(P.x - o.x, P.z - o.z); if ((this.diz -= dt) < 0) this.diz = 0;
      if (d < RAIO) {
        const hora = naHoraDe(exp.ponto, o.hora), quieto = Math.abs(o.gas) < .1 && o.vel < 1.8;
        if (hora && quieto) { const a = exp.fez; exp.fez = Math.min(1, exp.fez + dt / P.s); if (exp.fez >= 1) { s.ultimoPonto = exp.ponto; return `Pronto: a equipe terminou de ${P.faz}. Agora é voltar a ${V.lugares[exp.para].n}`; } if (!this.diz || Math.floor(a * 4) !== Math.floor(exp.fez * 4)) { this.diz = 3; av = `${P.verbo}: ${Math.round(exp.fez * 100)}%. Fique por perto, sem motor`; } }
        else if (!this.diz) { this.diz = 6; av = !hora ? `${P.n}: este trabalho começa às ${P.das[0] | 0}h${P.das[0] % 1 ? '30' : ''}` : 'Chegamos. Desligue o motor e pare o barco'; }
      }
    }
    return av;
  }
}
