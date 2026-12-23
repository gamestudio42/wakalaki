// Hora do dia e época do ano. Não depende de three.js: a economia e os testes também usam.
export const DIA = 24, ANO = 240; // minutos de jogo: uma hora do rio por minuto, dez dias por ano
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const FASES = {
  vazante: { n: 'Vazante', ate: .6, d: 'A água desce e as praias começam a aparecer.', chega: 'A vazante começou: a água vai descer' },
  seca: { n: 'Seca', ate: .83, d: 'Bancos à mostra. Barco grande anda só no canal.', chega: 'A seca chegou: cuidado com os bancos' },
  enchente: { n: 'Enchente', ate: 1.12, d: 'O rio sobe, corre mais e traz troncos.', chega: 'A enchente começou: olho nos troncos' },
  cheia: { n: 'Cheia', ate: 1.37, d: 'O rio entra na mata e os atalhos abrem.', chega: 'A cheia chegou: os atalhos abriram' },
};
export function relogio(t, maisHoras = 0, maisAno = 0) { // o jogo novo começa às 7 da manhã, em julho. u conta os anos sem voltar a zero
  const x = v => v - Math.floor(v), u = .525 + t / ANO + maisAno, ano = x(u); return { hora: x((7 + t + maisHoras) / 24) * 24, ano, u, fase: faseDe(ano) };
}
export function faseDe(ano) { const a = ano < .37 ? ano + 1 : ano; for (const k in FASES) if (a < FASES[k].ate) return k; return 'vazante'; }
// Cada ano o rio é um pouco diferente: a cheia (metades pares de u) e a seca (ímpares) vêm fracas, comuns ou fortes. O primeiro ano é sempre comum
export function forcaDe(m) { if (m < 3) return 0; const q = Math.sin(m * 127.1 + 3.7) * 43758.5453, r = q - Math.floor(q); return r < .33 ? -1 : r < .6 ? 0 : 1; }
const ALTURA = { cheia: [.8, 1.1, 1.3], seca: [.8, 1.1, 1.2] }; // com seca mais funda que -0,9 m, a rabeta carregada não chega à Roça Velha
// pico no começo de abril e fundo no começo de outubro, em degraus de 10 cm
export function nivelDe(u) { const m = Math.floor(u * 2), c = Math.cos((u - .25) * Math.PI * 2); return Math.round((.3 + ALTURA[m & 1 ? 'seca' : 'cheia'][forcaDe(m) + 1] * c) * 10) / 10; }
export const DIZER = { cheia: ['cheia pequena', 'cheia comum', 'cheia grande'], seca: ['seca leve', 'seca comum', 'seca forte'] };
export const comoVem = m => DIZER[m & 1 ? 'seca' : 'cheia'][forcaDe(m) + 1];
export function chegada(fase, u) { const m = Math.floor(u * 2), f = fase === 'enchente' ? m + (m & 1) : fase === 'vazante' ? m + (m & 1 ^ 1) : 0; return FASES[fase].chega + (f && forcaDe(f) ? `. Vem ${comoVem(f)} por aí` : ''); }
export function data(ano) { const m = ano * 12, k = m % 1; return `${k < .34 ? 'começo' : k < .67 ? 'meados' : 'fim'} de ${MESES[m | 0]}`; }
export const horas = h => `${h | 0}h${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`;
export function ateAmanhecer(t) { let f = 6 - relogio(t).hora; if (f < 4) f += 24; return f; } // horas de sono, pelo menos uma boa madorna

// a semana do rio: o jogo começa numa sexta. Sábado tem feira no porto e domingo é descanso
export const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export const diaDe = t => Math.floor((7 + t) / DIA), semanaDe = t => (((diaDe(t) + 5) % 7) + 7) % 7;
// cada dia do jogo vale um mês e pouco, e o ano tem dez: a festa cai sempre na mesma época do rio
export const FESTAS = {
  0: { id: 'festejo', n: 'Festejo de Boa Espera', em: 'em Boa Espera', lugar: 'boa', d: 'Reza, dança e o boi-curumim das crianças.', cores: ['#2f62c4', '#fbf8ef', '#d8342b', '#fbf8ef'] },
  1: { id: 'praia', n: 'Festival de praia', em: 'no Sítio do Raimundo', lugar: 'sitio', d: 'O rio baixou e a areia virou praia.', cores: ['#f0b62e', '#2f9a8a', '#e8743b', '#fbf8ef'] },
  5: { id: 'sebastiao', n: 'Festa de São Sebastião', em: 'no Lago do Puraquê', lugar: 'lago', d: 'Levantam o mastro com a bandeira do santo.', cores: ['#d8342b', '#fbf8ef', '#2f9a5b', '#fbf8ef'], mastro: 1 },
  8: { id: 'auxiliadora', n: 'Festa da Auxiliadora', em: 'no Porto Barranco', lugar: 'porto', d: 'O porto enfeita as ruas para a padroeira.', cores: ['#6fa8dc', '#fbf8ef', '#e87fb5', '#fbf8ef'] },
  9: { id: 'pedro', n: 'Festa de São Pedro', em: 'no Porto Barranco', lugar: 'porto', d: 'De manhã, os pescadores saem em procissão no rio, com fitas azuis e brancas.', cores: ['#2f62c4', '#fbf8ef'], procissao: 1 },
};
// a lua muda uma fase por noite, em oito noites. A noite vira ao meio-dia, para não trocar de lua na madrugada
export const LUAS = [['Lua nova', 0], ['Lua crescente fina', .2], ['Quarto crescente', .5], ['Quase cheia', .8], ['Lua cheia', 1], ['Começo da minguante', .8], ['Quarto minguante', .5], ['Lua minguante fina', .2]].map(([n, luz], i) => ({ i, n, luz, alta: (12 + i * 3) % 24 })); // alta: a hora em que ela passa no ponto mais alto
export const luaDe = t => LUAS[(((Math.floor((7 + t + 12) / DIA) + 3) % 8) + 8) % 8]; // a segunda noite do jogo é de lua cheia
export function luarDe(lua, h) { const d = ((h - lua.alta + 36) % 24) - 12; return { d, f: lua.luz * Math.max(0, Math.min(1, 6.5 - Math.abs(d))) }; } // horas desde o ponto alto e quanto clareia

export const quando = n => n === 1 ? 'amanhã' : `em ${n} dias`;
export function festaDe(t) { const f = FESTAS[((diaDe(t) % 10) + 10) % 10], h = relogio(t).hora; return f ? { ...f, ja: h >= 18, cortejo: !!f.procissao && h >= 7.5 && h < 13 } : null; }
export function proximaFesta(t) { for (let i = 1; i <= 10; i++) { const f = FESTAS[(((diaDe(t) + i) % 10) + 10) % 10]; if (f) return { ...f, dias: i }; } return null; }
