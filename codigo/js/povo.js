// O povo do rio: todo mundo que aparece no jogo, a bordo e nas vilas, com corpo que se mexe e gestos que combinam com o que faz e com a hora.
// Os barcos e as vilas só dizem onde cada um está e o que faz (Povo). Quem desenha é um só (Multidao): poucas malhas para o rio inteiro.
import * as T from 'three';
import { pintar, mat } from './mata.js';

export const PELE = ['#8a5a3a', '#6f4529', '#a06b45'], PANO = ['#d8342b', '#f0c23b', '#1c8a7a', '#e8743b', '#3f6fb0', '#8d4a8f', '#5fa04a'];
const CALCA = ['#33506b', '#5a4a3a', '#33506b', '#7a3b4a', '#3f5a48'], CABELO = '#1f1712', PALHA = '#e3c57e';
const TAU = Math.PI * 2, { sin, cos, abs, min, max, hypot, atan2, sqrt } = Math, lim = (v, a, b) => v < a ? a : v > b ? b : v, volta = a => atan2(sin(a), cos(a)), macio = u => u * u * (3 - 2 * u);
export const AMB = { hora: 10, chuva: 0, vento: 0, nuvem: 0, bt: null, leme: 0, varas: false, bicho: null, barco: { x: 0, z: 0, g: null }, outros: [], cais: [] }; // o que acontece em volta: main.js preenche a cada quadro
const TODOS = new Set(), sorte = (a, b) => a + Math.random() * (b - a);

// malhas: 0 caixa, 1 cilindro que afina, 2 cabeça, 3 cabelo e fardo, 4 sombrinha
const P = { tronco: 0, quadril: 1, coxa: 2, canela: 4, pe: 6, coisa: 8, braco: 9, mao: 11, saia: 13, aba: 14, copa: 15, cabo: 16, cabeca: 17, cabelo: 18, coque: 19, fardo: 20, sombra: 21 }, N = 22, MALHA = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 2, 3, 3, 3, 4];
const TRABALHO = new Set(['mexe', 'capina', 'martela', 'serra', 'varre', 'mesa', 'carrega', 'remenda', 'cuida', 'come']);

export class Povo {
  // cada um: { x, y, z, i, senta, giro, faz, rota, cai, coberto, chapeu, abrigo, refugio }. faz: o ofício. rota: por onde anda. cai: do assento ao chão, para poder ficar de pé. abrigo: o que faz na chuva quando não há telhado: 'sombrinha', 'lona' ou 'molha' (segue de chapéu). refugio: [x, y, z] debaixo de telhado, para onde corre
  constructor(l) { this.g = new T.Group(); this.g.name = 'gente'; this.l = l.map(q => pessoa(q, l)); this.v = 0; this.tr = 0; this.salto = 0; this.x = this.z = null; this.vx = this.vz = this.ax = this.lado = this.rolo = this.arf = 0; this.ref = new WeakRef(this); TODOS.add(this.ref); }
  tranco(f) { this.salto = max(this.salto, lim(f, .3, 1.4)); }
}
function pessoa(q, l) {
  const i = abs(q.i | 0), faz = q.faz || '', p = { ...q, i, faz, x0: q.x, y0: q.y, z0: q.z, giro: q.giro || 0, saia: q.saia ?? i % 4 === 3, f: (i * 2.39 + q.x * 1.7 + q.z * .9) % TAU, m: new Float32Array(N * 12), on: new Uint8Array(N), cor: [], g: '', gt: 0, gd: 0, falta: sorte(.5, 6), vira: 0, ang: q.giro || 0, passo: 0, anda: null, no: 0, ida: 1, carga: 1, pe: q.senta ? 0 : 1, chuva: 0, par: q.par || null, k: q.k || 1, ab: q.abrigo || (faz !== 'brinca' && i % 3 === 1 ? 'lona' : 'molha'), novo: true, velho: 9, mira: null };
  let d = 2.3; if (!q.par) for (const o of l) if (o !== q) { const e = hypot(o.x - q.x, o.z - q.z); if (e < d && abs(o.y - q.y) < .6) { d = e; p.par = [o.x, o.z]; } }
  const c = new T.Color(), pele = PELE[i % 3], pano = q.cor || PANO[i % 7], baixo = CALCA[i % 5], por = (k, x) => { p.cor[k] = c.set(x).toArray(); };
  por(P.tronco, pano); por(P.quadril, baixo); for (const e of [0, 1]) { por(P.coxa + e, p.saia ? baixo : baixo); por(P.canela + e, p.saia ? pele : baixo); por(P.pe + e, pele); por(P.braco + e, pano); por(P.mao + e, pele); }
  por(P.saia, baixo); por(P.cabeca, pele); por(P.cabelo, CABELO); por(P.coque, CABELO); const palha = q.chapeu ?? i % 5 === 2, bone = !palha && i % 5 === 0; por(P.aba, palha ? PALHA : PANO[(i + 3) % 7]); por(P.copa, palha ? PALHA : PANO[(i + 3) % 7]); por(P.cabo, '#a9713c'); por(P.coisa, '#2c3338'); por(P.fardo, '#e9dcc0'); por(P.sombra, PANO[(i * 3 + 1) % 7]); p.corCoisa = p.cor[P.coisa]; p.corLona = c.set(['#2f62c4', '#e0b43a', '#3a4146'][(i / 3 | 0) % 3]).toArray();
  p.palha = palha; p.bone = bone;
  // postura: quadril, tronco, cabeça, mãos (no tronco) e pés (no chão)
  p.s = { h: q.senta ? .3 : .78, dx: 0, dz: 0, arf: 0, rol: 0, tor: 0, ch: 0, cv: 0, e: [-.27, -.06, .1], d: [.27, -.06, .1], pe: [-.09, 0, .02], pd: [.09, 0, .02], cabo: 0 }; p.a = JSON.parse(JSON.stringify(p.s)); return p;
}

// ---------- gestos: escrevem em a (alvo da postura) ----------
const mao = (v, x, y, z) => { v[0] = x; v[1] = y; v[2] = z; };
const GESTO = {
  olha: [2.2, 5], acena: [1.8, 3.2], aponta: [1.8, 3], chapeu: [1.4, 2.2], conversa: [4, 9], cintura: [4, 9], espreguica: [2.2, 3], cochila: [14, 40], fica: [5, 12], abana: [3, 6], foto: [2.5, 5], anota: [4, 8], bebe: [2, 3], agacha: [4, 8], levanta: [6, 14], palma: [3, 7], cruza: [5, 10], pula: [1.2, 2.4], senta: [15, 40], segura: [1, 1.8], binoculo: [3, 6]
};
function gesto(p, a, C, t) {
  const k = p.gt, w = p.f, l = p.i % 2 ? 1 : -1, V = l > 0 ? a.d : a.e, O = l > 0 ? a.e : a.d; // V: a mão que faz o gesto
  switch (p.g) {
    case 'acena': mao(V, l * (.34 + .17 * sin(t * 9 + w)), .98, .08); a.rol -= l * .07; a.cv -= .1; break;
    case 'aponta': mao(V, l * .16, .5, .56); a.arf += .06; break;
    case 'chapeu': mao(V, l * .15, .66, .13); a.cv += .12 * sin(k * 4); break;
    case 'conversa': { const fala = sin(t * .55 + w) > (p.i % 2 ? 0 : -.1), m = fala ? 1 : 0; mao(a.d, .24, .16 + m * .16 * sin(t * 3.1 + w), .3 + m * .08); mao(a.e, -.24, .14 + m * .14 * sin(t * 2.6 + w + 1), .28); a.cv += fala ? .05 * sin(t * 5) : .1 + .1 * max(0, sin(t * 2.2)); a.arf += .05; break; }
    case 'cintura': mao(a.d, .23, .02, .05); mao(a.e, -.23, .02, .05); break;
    case 'cruza': mao(a.d, -.06, .2, .2); mao(a.e, .06, .15, .22); break;
    case 'espreguica': { const e = macio(lim(k / .7, 0, 1)); mao(a.d, .3, .42 + .56 * e, -.06); mao(a.e, -.3, .42 + .56 * e, -.06); a.arf -= .16 * e; a.cv -= .25; break; }
    case 'cochila': { const r = sin(t * .9 + w); a.arf += p.pe > .5 ? .08 : .3 + .03 * r; a.cv = .75 + .06 * r; a.ch = l * .25; a.rol += l * .1; mao(a.d, .05, .04, .24); mao(a.e, -.05, .07, .25); break; }
    case 'abana': mao(V, l * .2, .42, .3 + .09 * sin(t * 13)); a.cv -= .12; break;
    case 'foto': mao(a.d, .1, .62, .24); mao(a.e, -.1, .6, .24); a.arf += .05; break;
    case 'binoculo': mao(a.d, .08, .64, .2); mao(a.e, -.08, .64, .2); a.arf -= .03; break;
    case 'anota': mao(O, -l * .06, .16, .32); mao(V, l * (.05 + .05 * sin(t * 7)), .2, .34); a.cv += .45; a.arf += .1; break;
    case 'bebe': { const e = macio(lim(sin(min(k, 2.4) / 2.4 * Math.PI) * 1.6, 0, 1)); mao(V, l * .08, .12 + .47 * e, .3 - .08 * e); a.cv -= .2 * e; break; }
    case 'agacha': a.h = .36; a.arf += .5; mao(a.d, .16, -.2, .4); mao(a.e, -.14, -.2, .4); a.cv -= .1; break;
    case 'palma': { const b = C.bt === null ? t * 2 : C.bt, e = abs(sin(b * Math.PI)); mao(a.d, .03 + .17 * e, .36, .34); mao(a.e, -.03 - .17 * e, .36, .34); a.rol += sin(b * Math.PI / 2) * .1; if (p.pe > .5) a.dx += sin(b * Math.PI / 2) * .07; break; }
    case 'pula': { const e = abs(sin(t * 6.5 + w)); a.sobe = e * .2; mao(a.d, .3, .6 + .3 * e, .05); mao(a.e, -.3, .6 + .3 * e, .05); break; }
    case 'segura': a.h -= p.pe > .5 ? .13 : 0; a.arf += .24; mao(a.d, .4, p.pe > .5 ? .06 : -.1, .16); mao(a.e, -.4, p.pe > .5 ? .06 : -.1, .16); a.pe[0] -= .1 * p.pe; a.pd[0] += .1 * p.pe; break;
  }
}
// ofícios: o que cada um faz enquanto trabalha. cabo: comprimento da ferramenta, com as duas mãos nela
function oficio(p, a, C, t) {
  const w = p.f; t += w;
  switch (p.faz) {
    case 'varre': { const s = sin(t * 2.7); a.arf += .2; a.tor += s * .4; mao(a.d, .16 + s * .1, .3, .3); mao(a.e, .02 + s * .2, .02, .42); a.cabo = 1; a.cv += .3; a.dx += s * .05; break; }
    case 'capina': { const u = (t * .62) % 1, e = u < .45 ? macio(u / .45) : u < .58 ? 1 - macio((u - .45) / .13) : 0; a.arf += .62 - .62 * e; a.h -= .1 * (1 - e); mao(a.d, .14, .3 + .52 * e, .4 - .1 * e); mao(a.e, -.06, .12 + .95 * e, .5 - .28 * e); a.cabo = 2; a.cv += .2; a.pd[2] += .2; a.pe[2] -= .14; break; }
    case 'martela': { const d = (t * .16) % 1 < .7, u = (t * 1.7) % 1, e = d ? (u < .6 ? macio(u / .6) : 1 - macio((u - .6) / .4)) : .2; a.arf += .34; a.h -= .06; mao(a.d, .2, .12 + .62 * e, .36 - .14 * e); mao(a.e, -.1, .06, .44); a.cabo = 3; a.cv += .3; break; }
    case 'serra': { const s = sin(t * 5.2) * ((t * .13) % 1 < .75 ? 1 : 0); a.arf += .42 + s * .05; a.h -= .05; mao(a.d, .1, .08, .34 + s * .15); mao(a.e, -.18, .02, .42); a.cabo = 4; a.cv += .25; a.pd[2] -= .22; a.pe[2] += .16; break; }
    case 'mexe': { const s = t * 1.5; a.arf += .24; a.dx += sin(s) * .07; mao(a.d, .12 + sin(s) * .16, .22, .38 + cos(s) * .1); mao(a.e, -.02 + sin(s) * .16, .06, .44 + cos(s) * .1); a.cabo = 5; a.cv += .25; a.tor += sin(s) * .16; break; }
    case 'mesa': { const s = sin(t * 4.4), c = sin(t * 3.3 + 1); a.arf += .26; mao(a.d, .13 + .06 * s, .08 + .06 * max(0, s), .4); mao(a.e, -.13 - .05 * c, .06, .38 + .04 * c); a.cv += .35; a.tor += .12 * sin(t * .8); break; }
    case 'remenda': { const s = sin(t * 2.4); a.arf += .18; mao(a.d, .14 + .1 * s, .16 + .16 * max(0, s), .32); mao(a.e, -.1, .12, .34); a.cv += .4; break; }
    case 'timao': { const g = (p.meu ? C.leme : 0) * .5, [cx, cz, dx, dz, y] = p.cana, c = cos(g), s = sin(g); mao(a.d, cx + dx * c + dz * s - p.x, y - p.y - a.h, cz - dx * s + dz * c - p.z); a.rol += g * .12; a.ch += g * .8; break; } // a mão vai com a cana
    case 'come': { const u = (t * .3) % 1, e = u < .5 ? sin(u * TAU) : 0; mao(a.d, .1, .12 + .44 * e, .36 - .08 * e); mao(a.e, -.12, .1, .36); a.arf += .12; a.cv += .2 - .2 * e; a.ch += sin(t * .4) * .5; break; }
    case 'cuida': { const s = sin(t * 1.7); a.arf += .3; mao(a.d, .12, .12 + .05 * s, .46); mao(a.e, -.1, .04, .42); a.cv += .3; break; }
    case 'corre': { const s = sin(t * 15), c = cos(t * 15); a.arf += .2; a.pd[2] = s * .36; a.pe[2] = -s * .36; a.pd[1] = max(0, c) * .2; a.pe[1] = max(0, -c) * .2; mao(a.d, .25, .1, .1 - s * .3); mao(a.e, -.25, .1, .1 + s * .3); break; }
    case 'pipa': { const s = max(0, sin(t * 1.9)) * max(0, sin(t * .47 + 1)); mao(a.d, .1, .62 - .26 * s, .34 - .12 * s); mao(a.e, -.06, .34 + .1 * s, .3); a.arf -= .12 + .1 * s; a.cv -= .55; break; }
    case 'tarrafa': { const v = p.lance || 0; if (v === 1) { mao(a.d, .34, .3, -.12); mao(a.e, .1, .26, .2); a.tor -= .35; a.h -= .08; } else if (v === 2) { mao(a.d, .18, .66, .5); mao(a.e, -.18, .66, .5); a.arf += .1; } else if (v === 3) { const s = sin(t * 4); mao(a.d, .07, .16 + .1 * s, .36 - .1 * s); mao(a.e, -.07, .16 - .1 * s, .36 + .1 * s); a.arf += .16; a.cv += .25; } else { mao(a.d, .1, .1, .3); mao(a.e, -.1, .14, .3); a.cv += .15; } break; }
    case 'nada': { const s = t * 4.6; mao(a.d, .3, .6 + .3 * sin(s), .3 + .2 * cos(s)); mao(a.e, -.3, .6 - .3 * sin(s), .3 - .2 * cos(s)); a.pd[2] += .2 * sin(s * 2); a.pe[2] -= .2 * sin(s * 2); break; }
    case 'salta': mao(a.d, .36, .9, .1); mao(a.e, -.36, .9, .1); a.pd[2] -= .1; a.pd[1] += .16; break;
    case 'danca': { const b = p.bt || 0, s = sin(b * Math.PI), h = p.dama ? -1 : 1; mao(a.d, .16, p.dama ? .42 : .22, .36); mao(a.e, -.44, .42 + .07 * sin(b * Math.PI), .24); if (p.roda) { mao(a.e, -.14, .98, .06); mao(a.d, .4, .12, .06); } a.rol += s * .1 * h; a.dx += s * .05 * h; a.pd[1] += max(0, s * h) * .13; a.pe[1] += max(0, -s * h) * .13; a.pd[2] += .1 * s * h; a.pe[2] -= .1 * s * h; break; }
  }
}

// ---------- quem escolhe o gesto ----------
const peso = l => { let t = 0; for (const x of l) t += x[1]; let r = Math.random() * t; for (const x of l) if ((r -= x[1]) < 0) return x[0]; return l[0][0]; };
const escolher = (p, Q, C) => { const g = sortear(p, Q, C); return p.faz === 'timao' && (g === 'cochila' || g === 'levanta') ? 'olha' : g; }; // quem está no leme não dorme
function sortear(p, Q, C) {
  const em = Q.solto, noite = C.hora > 20.2 || C.hora < 5.2, sesta = C.hora > 12.2 && C.hora < 14.2, pe = p.pe > .5, l = [['', 3]], amigo = Q.amigo, trab = TRABALHO.has(p.faz), par = p.par;
  if (p.tipo === 'paciente') { l.push(['cochila', 6], ['olha', 1]); return peso(l); }
  if (C.bt !== null && (em && Q.meu || p.fila && Q.damigo < 38)) return peso([['palma', 6], ['', 1], ['acena', 1], ['conversa', 1]]);
  if (noite) { l.push(['cochila', pe ? 0 : 9], ['olha', 1], ['espreguica', .6], ['conversa', par ? 1.5 : 0]); if (pe && !em && !p.rota) l.push(['senta', 8]); return peso(l); }
  if (C.chuva > .3 && !p.coberto && !p.salvo && p.faz !== 'brinca') return peso([['', 4], ['olha', 1], ['conversa', par ? 1 : 0]]);
  if (amigo && !trab) l.push(['acena', em ? 5 : 7]); else if (amigo) l.push(['acena', 1.6]);
  if (C.bicho && em) { l.push(['aponta', 4], ['olha', 3]); if (p.tipo === 'passeio') l.push(['foto', 8], ['binoculo', 5]); }
  if (p.tipo === 'expedicao') l.push(['anota', 5], ['binoculo', 3], ['conversa', 2]); if (p.tipo === 'passeio') l.push(['foto', 2], ['aponta', 1], ['binoculo', 1.5]);
  if (p.faz === 'brinca') { l.push(['pula', 9], ['acena', 2], ['agacha', 2]); return peso(l); }
  if (trab) { l.push(['', 5], ['chapeu', 1], ['olha', .6], ['espreguica', sesta ? 1 : .4]); if (sesta && pe) l.push(['senta', 2]); return peso(l); } // para um pouco, enxuga a testa e volta ao serviço
  l.push(['olha', 3], ['chapeu', p.palha || p.bone ? 1.4 : .5], ['espreguica', C.hora < 8 ? 2 : .6], ['abana', C.hora > 10 && C.hora < 16 ? 2 : .4], ['conversa', par ? 4 : 0], ['bebe', C.hora < 9 ? 1.5 : .7]);
  if (pe) l.push(['cintura', 1.5], ['cruza', 1.3], ['agacha', p.senta ? 0 : .7]); else if (p.cai !== undefined && Q.v < 2.6 && Q.mexe < .4) l.push(['levanta', 2]);
  if (!pe && em && (Q.marasmo > 25 || sesta)) l.push(['cochila', sesta ? 3 : 2]);
  return peso(l);
}

// ---------- contas de matriz: 3 x 4, coluna a coluna ----------
const bloco = (m, k, ax, ay, az, bx, by, bz, cx, cy, cz, x, y, z) => { k *= 12; m[k] = ax; m[k + 1] = ay; m[k + 2] = az; m[k + 3] = bx; m[k + 4] = by; m[k + 5] = bz; m[k + 6] = cx; m[k + 7] = cy; m[k + 8] = cz; m[k + 9] = x; m[k + 10] = y; m[k + 11] = z; };
// osso de A a B; o lado de fora aponta para a direita da pessoa
function osso(m, k, ax, ay, az, bx, by, bz, w, d, rx, ry, rz, meio) {
  let ux = bx - ax, uy = by - ay, uz = bz - az; const L = hypot(ux, uy, uz) || .001; ux /= L; uy /= L; uz /= L; let cx = ry * uz - rz * uy, cy = rz * ux - rx * uz, cz = rx * uy - ry * ux; const n = hypot(cx, cy, cz) || 1; cx /= n; cy /= n; cz /= n; const ex = uy * cz - uz * cy, ey = uz * cx - ux * cz, ez = ux * cy - uy * cx;
  bloco(m, k, ex * w, ey * w, ez * w, ux * L, uy * L, uz * L, cx * d, cy * d, cz * d, meio ? (ax + bx) / 2 : ax, meio ? (ay + by) / 2 : ay, meio ? (az + bz) / 2 : az);
}
const J_ = [0, 0, 0]; // cotovelo ou joelho, puxado para o lado do polo
function junta(ax, ay, az, b, L, px, py, pz) {
  let dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, D = hypot(dx, dy, dz) || .001; dx /= D; dy /= D; dz /= D; if (D > 2 * L - .01) { D = 2 * L - .01; b[0] = ax + dx * D; b[1] = ay + dy * D; b[2] = az + dz * D; }
  const h = sqrt(max(0, L * L - D * D / 4)), q = px * dx + py * dy + pz * dz; px -= q * dx; py -= q * dy; pz -= q * dz; const n = hypot(px, py, pz) || 1; J_[0] = ax + dx * D / 2 + px / n * h; J_[1] = ay + dy * D / 2 + py / n * h; J_[2] = az + dz * D / 2 + pz / n * h;
}
const e_ = [0, 0, 0], B_ = new Float32Array(9);
function montar(p) { // da postura às peças, no espaço de quem está no chão
  const s = p.s, m = p.m, on = p.on, ca = cos(p.ang), sa = sin(p.ang), X = p.x, Y = p.y + (s.sobe || 0), Z = p.z; on.fill(1);
  // base do tronco: torce, inclina para a frente e para o lado
  const ty = s.tor, c1 = cos(ty), s1 = sin(ty), c2 = cos(s.arf), s2 = sin(s.arf), c3 = cos(s.rol), s3 = sin(s.rol);
  let rx = c1 * c3 + s1 * s2 * s3, ry = c2 * s3, rz = -s1 * c3 + c1 * s2 * s3, ux = -c1 * s3 + s1 * s2 * c3, uy = c2 * c3, uz = s1 * s3 + c1 * s2 * c3, fx = s1 * c2, fy = -s2, fz = c1 * c2;
  const hx = s.dx, hy = s.h, hz = s.dz, T3 = (v, o) => { o[0] = hx + rx * v[0] + ux * v[1] + fx * v[2]; o[1] = hy + ry * v[0] + uy * v[1] + fy * v[2]; o[2] = hz + rz * v[0] + uz * v[1] + fz * v[2]; };
  const r = 1 + s.ar * .03; bloco(m, P.tronco, rx * .38, ry * .38, rz * .38, ux * .5, uy * .5, uz * .5, fx * .24 * r, fy * .24 * r, fz * .24 * r, hx + ux * .22, hy + uy * .22, hz + uz * .22);
  // cabeça e chapéu
  const a = s.tor + s.ch, b = s.arf * .5 + s.cv, k1 = cos(a), q1 = sin(a), k2 = cos(b), q2 = sin(b), HR = [k1, 0, -q1], HU = [q1 * q2, k2, k1 * q2], HF = [q1 * k2, -q2, k1 * k2], nx = hx + ux * .47, ny = hy + uy * .47, nz = hz + uz * .47;
  const naCabeca = (k, sx, sy, sz, y, z) => bloco(m, k, HR[0] * sx, HR[1] * sx, HR[2] * sx, HU[0] * sy, HU[1] * sy, HU[2] * sy, HF[0] * sz, HF[1] * sz, HF[2] * sz, nx + HU[0] * y + HF[0] * z, ny + HU[1] * y + HF[1] * z, nz + HU[2] * y + HF[2] * z);
  naCabeca(P.cabeca, .15, .15, .15, .15, 0); naCabeca(P.cabelo, .155, .155, .155, .22, -.03); p.saia ? naCabeca(P.coque, .13, .21, .09, .05, -.11) : on[P.coque] = 0;
  if (p.palha) { const w = p.chapeu ? .37 : .32; naCabeca(P.aba, w, p.chapeu ? .1 : .04, w, .25, 0); naCabeca(P.copa, .17, .14, .17, p.chapeu ? .31 : .28, 0); } else if (p.bone) { on[P.aba] = 0; naCabeca(P.copa, .172, .16, .172, .235, -.01); } else on[P.aba] = on[P.copa] = 0;
  // braços
  for (const l of [0, 1]) { const g = l ? 1 : -1, v = l ? s.d : s.e, ox = hx + rx * g * .22 + ux * .42, oy = hy + ry * g * .22 + uy * .42, oz = hz + rz * g * .22 + uz * .42; T3(v, e_); const alto = v[1] > .5 ? 1 : 0; junta(ox, oy, oz, e_, .285, rx * g * (.5 + alto) - ux - fx * (alto ? 0 : .5), ry * g * (.5 + alto) - uy, rz * g * (.5 + alto) - uz - fz * (alto ? 0 : .5)); osso(m, P.braco + l, ox, oy, oz, J_[0], J_[1], J_[2], .064, .064, rx, ry, rz); osso(m, P.mao + l, J_[0], J_[1], J_[2], e_[0], e_[1], e_[2], .05, .05, rx, ry, rz); if (l) { B_[0] = e_[0]; B_[1] = e_[1]; B_[2] = e_[2]; } else { B_[3] = e_[0]; B_[4] = e_[1]; B_[5] = e_[2]; } }
  // pernas
  const sent = p.pe < .5; if (p.saia && !sent) { bloco(m, P.saia, .3, 0, 0, 0, .52, 0, 0, 0, .31, hx * .6, hy - .52, hz * .6 + .03); on[P.quadril] = on[P.coxa] = on[P.coxa + 1] = 0; } else { on[P.saia] = 0; bloco(m, P.quadril, .33, 0, 0, 0, .2, 0, 0, 0, .27, hx, hy - .02, hz); }
  for (const l of [0, 1]) { const g = l ? 1 : -1, v = l ? s.pd : s.pe; e_[0] = v[0]; e_[1] = v[1] + .04; e_[2] = v[2]; const x = hx + g * .09; junta(x, hy, hz, e_, .39, g * .15, .35, 1); osso(m, P.coxa + l, x, hy, hz, J_[0], J_[1], J_[2], .145, .17, 1, 0, 0, 1); osso(m, P.canela + l, J_[0], J_[1], J_[2], e_[0], e_[1], e_[2], .12, .14, 1, 0, 0, 1); bloco(m, P.pe + l, .12, 0, 0, 0, .06, 0, 0, 0, .25, e_[0], e_[1] - .01, e_[2] + .05); }
  // o que está nas mãos
  on[P.cabo] = on[P.coisa] = on[P.fardo] = on[P.sombra] = 0; const f = p.cabo; if (f) { const D = [0, 1, 2].map(i => B_[i]), E = [3, 4, 5].map(i => B_[i]); let vx = E[0] - D[0], vy = E[1] - D[1], vz = E[2] - D[2]; const n = hypot(vx, vy, vz) || 1; vx /= n; vy /= n; vz /= n; on[P.cabo] = 1; const caixa = (w, h, d, x, y, z) => { on[P.coisa] = 1; bloco(m, P.coisa, w, 0, 0, 0, h, 0, 0, 0, d, x, y, z); };
    if (f === 1) { const c = lim(D[1] / max(.25, -vy), .4, 1.25), py = max(.08, D[1] + vy * c); osso(m, P.cabo, D[0] - vx * .25, D[1] - vy * .25, D[2] - vz * .25, D[0] + vx * c, D[1] + vy * c, D[2] + vz * c, .03, .03, 1, 0, 0); caixa(.36, .16, .12, D[0] + vx * c, py, D[2] + vz * c); }
    if (f === 2) { osso(m, P.cabo, D[0] - vx * .2, D[1] - vy * .2, D[2] - vz * .2, D[0] + vx * 1.05, D[1] + vy * 1.05, D[2] + vz * 1.05, .03, .03, 1, 0, 0); caixa(.2, .16, .06, D[0] + vx * 1.05, D[1] + vy * 1.05 - .05, D[2] + vz * 1.05); }
    if (f === 3) { osso(m, P.cabo, D[0], D[1] - .02, D[2] - .02, D[0], D[1] + .16, D[2] + .24, .02, .02, 1, 0, 0); caixa(.09, .09, .2, D[0], D[1] + .16, D[2] + .24); }
    if (f === 4) { on[P.cabo] = 0; caixa(.03, .14, .7, D[0], D[1] - .02, D[2] + .34); }
    if (f === 5) { osso(m, P.cabo, D[0] - vx * .2, D[1] + .12, D[2] - .06, E[0], E[1] - .3, E[2] + .5, .03, .03, 1, 0, 0); } }
  if (p.g === 'foto' || p.g === 'binoculo') { on[P.coisa] = 1; bloco(m, P.coisa, HR[0] * .22, 0, HR[2] * .22, 0, .12, 0, HF[0] * .1, 0, HF[2] * .1, (B_[0] + B_[3]) / 2, (B_[1] + B_[4]) / 2 + .03, (B_[2] + B_[5]) / 2 + .04); }
  if (p.g === 'anota') { on[P.coisa] = 1; bloco(m, P.coisa, .24, 0, 0, 0, .03, 0, 0, 0, .3, (B_[0] + B_[3]) / 2, (B_[1] + B_[4]) / 2 - .04, (B_[2] + B_[5]) / 2 + .04); }
  if (p.leva) { on[P.fardo] = 1; bloco(m, P.fardo, .3, 0, 0, 0, .2, 0, 0, 0, .24, hx + .14, hy + .72, hz + .02); }
  p.cor[P.coisa] = p.corCoisa; if (p.chuva > .02 && p.ab === 'sombrinha') { // no vento forte ela treme, e às vezes vira do avesso
    const w = .56 * p.chuva * (p.avesso ? .8 : 1), q = p.treme, X = B_[3] * .4 + q, Y = B_[4] + (p.avesso ? .9 : .62), Z = B_[5] * .5 + q * .6; on[P.sombra] = 1; on[P.cabo] = 1; osso(m, P.cabo, B_[3], B_[4] - .1, B_[5], X, B_[4] + .78, Z, .018, .018, 1, 0, 0); bloco(m, P.sombra, w, q * w * 2, 0, -q, p.avesso ? -.3 : .26, 0, 0, q * w, w, X, Y, Z);
  } else if (p.chuva > .02) { on[P.cabo] = 0; on[P.coisa] = 1; p.cor[P.coisa] = p.corLona; const q = p.treme * .8, w = .2 + .56 * p.chuva; bloco(m, P.coisa, w, q, 0, 0, .045, 0, 0, -.14 + q, .66, (B_[0] + B_[3]) / 2, max((B_[1] + B_[4]) / 2, hy + .86) + .03, (B_[2] + B_[5]) / 2 - .16); } // lona esticada em cima da cabeça
  // da pessoa para o grupo
  for (let k = 0; k < N; k++) if (on[k]) { const o = k * 12; for (let c = 0; c < 12; c += 3) { const x = m[o + c], z = m[o + c + 2]; m[o + c] = x * ca + z * sa; m[o + c + 2] = -x * sa + z * ca; } if (p.k !== 1) for (let c = 0; c < 12; c++) m[o + c] *= p.k; m[o + 9] += X; m[o + 10] += Y; m[o + 11] += Z; }
}

// ---------- um quadro de cada pessoa ----------
const mira = (p, a, x, z, forca = 1) => { const d = volta(atan2(x - p.x, z - p.z) - p.ang); a.tor += lim(d, -.75, .75) * .75 * forca; a.ch += lim(d - a.tor, -.8, .8) * forca; return d; };
function viver(p, Q, C, dt, t) {
  const a = p.a, em = Q.solto, trab = TRABALHO.has(p.faz), noite = C.hora > 19.6 || C.hora < 5.2, chove = C.chuva > .3, molha = chove && !p.coberto && !(p.refugio && p.salvo) && p.faz !== 'timao' && p.faz !== 'brinca' && p.faz !== 'corre' && p.faz !== 'tarrafa' && p.faz !== 'danca' && p.faz !== 'nada' && p.faz !== 'salta', parou = noite || molha && (p.ab !== 'molha' || C.chuva > .75), novo = p.novo; p.novo = false;
  p.gt += dt; p.falta -= dt; if (Q.salto > .28 && em && p.g !== 'segura') { p.g = 'segura'; p.gt = 0; p.gd = 1 + Q.salto * .6; p.falta = p.gd + sorte(.5, 2); }
  if (p.g && p.gt > p.gd || p.g === 'cochila' && (amigoPerto(Q) && !noite && Math.random() < dt * .1)) { p.g = ''; p.falta = p.faz === 'brinca' ? sorte(.3, 1.5) : sorte(1.2, trab ? 9 : 6) * (Q.meu ? .6 : 1); }
  if (!p.g && p.falta < 0 && !p.anda && p.faz !== 'danca' && p.faz !== 'nada' && p.faz !== 'salta' && !(p.faz === 'tarrafa' && p.lance) && !(p.faz === 'pipa' && Math.random() < .8)) { p.g = escolher(p, Q, C); p.gt = 0; if (p.g) { const G = GESTO[p.g]; p.gd = sorte(G[0], G[1]); p.mira = p.g === 'conversa' || p.g === 'bebe' ? null : p.g === 'acena' ? Q.amigo : (p.g === 'aponta' || p.g === 'foto' || p.g === 'binoculo') && C.bicho || (p.g === 'olha' ? Q.amigo && Math.random() < .5 ? Q.amigo : C.bicho && Math.random() < .7 ? C.bicho : [sorte(-20, 20), sorte(-20, 20), 1] : null); } else p.falta = trab ? sorte(5, 14) : sorte(1, 4); }
  // de pé ou sentado
  const quer = p.senta ? (p.g === 'levanta' || p.g === 'palma' && p.cai !== undefined && p.i % 3 === 1 ? 1 : 0) : p.g === 'senta' ? 0 : 1; p.pe += lim(quer - p.pe, -dt * 1.5, dt * 1.5); const E = macio(lim(p.pe, 0, 1)), cai = p.cai || 0;
  const alto = .78 - (p.senta ? cai : 0), baixo = p.senta ? .3 : .13; a.h = baixo + (alto - baixo) * E; a.dx = a.dz = a.rol = a.tor = a.ch = a.sobe = 0; a.arf = .02; a.cv = 0; a.cabo = 0;
  const y0 = p.senta ? -cai * E : 0, zs = p.senta ? .5 : .56; a.pe[0] = -.09; a.pd[0] = .09; a.pe[1] = a.pd[1] = y0; a.pe[2] = a.pd[2] = .02 + zs * (1 - E);
  const jeito = p.i % 3, s1 = sin(t * .62 + p.f), s2 = sin(t * .37 + p.f * 2); a.ar = sin(t * 1.7 + p.f); a.h += a.ar * .006;
  if (E > .5) { a.dx = s1 * .035; a.rol = -s1 * .035; a.tor = s2 * .12; a.ch = sin(t * .23 + p.f) * .35; mao(a.e, -.27, -.06, .1 + s1 * .03); mao(a.d, .27, -.06, .1 - s1 * .03); if (jeito === 1) mao(a.d, .2, .06, .12); else if (jeito === 2) { mao(a.d, -.02, .16, .22); mao(a.e, .02, .13, .24); } }
  else { a.rol = s2 * .03; a.arf = .05 + .02 * a.ar; a.ch = sin(t * .23 + p.f) * .4; mao(a.e, -.13, .02, .26); mao(a.d, .13, .02, .26); }
  // anda pelo convés ou pela passarela
  if (p.refugio && (chove || p.salvo || p.fora)) fugir(p, a, dt, t, chove); else if (p.rota) andar(p, Q, C, a, dt, t, parou && !em); p.leva = p.faz === 'carrega' && p.anda && p.carga;
  // corpo em barco: fica em pé enquanto o casco inclina, e a inércia puxa
  if (em) { a.rol += lim(-Q.rolo * .8 + Q.lado * .05, -.3, .3) * (p.pe > .5 ? 1 : .6); a.arf += lim(Q.arf * .7 - Q.ax * .06, -.24, .24); if (Q.mexe > .5 && p.pe > .5) { a.pe[0] -= .07; a.pd[0] += .07; a.h -= .03; } }
  let gira = 0; if (!p.anda) {
    const ocup = p.faz && !p.g && !(parou && trab); if (ocup) { oficio(p, a, C, t); } else if (p.faz === 'timao') oficio(p, a, C, t);
    if (p.g) { gesto(p, a, C, t); const m = p.mira || (p.g === 'conversa' && p.par); if (m) { let x = m[0], z = m[1]; if (m === p.par) { } else if (m[2] === 1) { x += p.x; z += p.z; } else { const e = Q.inv; const wx = x, wz = z; x = e[0] * wx + e[8] * wz + e[12]; z = e[2] * wx + e[10] * wz + e[14]; } const d = volta(atan2(x - p.x, z - p.z) - p.giro); if (p.pe > .5 && p.faz !== 'timao') gira = d; else if (abs(d) > 1.9) { a.tor += Math.sign(d) * .3; } mira(p, a, x, z); } }
    p.vira += (gira - p.vira) * (1 - Math.exp(-dt * 4)); p.ang += volta(p.giro + p.vira - p.ang) * (1 - Math.exp(-dt * 7));
  }
  // chuva: abre a sombrinha, encolhe e segura o cabo
  const sol = p.ab === 'sombrinha' && !p.coberto && !chove && C.hora > 10.5 && C.hora < 14.5 && C.nuvem < .5 && C.vento < .5 && !p.anda, abre = sol || molha && p.ab !== 'molha'; p.chuva += lim((abre ? 1 : 0) - p.chuva, -dt * 1.6, dt * 1.6); p.treme = C.vento > .4 ? sin(t * 17 + p.f) * .05 * C.vento : 0; p.avesso = C.vento > .7 && sin(t * .5 + p.f) > .8; // sombrinha também no sol do meio-dia
  if (p.chuva > .02 && p.ab === 'sombrinha') { mao(a.e, -.1, .34, .26); a.rol += .02; if (p.pe < .5) a.arf += .06; } else if (p.chuva > .02) { mao(a.d, .27, .82, .1); mao(a.e, -.27, .82, .1); a.arf += .06; a.cv += .1; } else if (molha && !p.g && !p.anda && !(p.faz && !parou)) { mao(a.d, -.08, .18, .2); mao(a.e, .08, .13, .22); a.arf += .14; a.cv += .22; a.h -= .02; }
  p.cabo = p.chuva > .02 ? 0 : a.cabo;
  // a postura vai atrás do alvo
  if (p.teto) { a.d[1] = min(a.d[1], p.teto); a.e[1] = min(a.e[1], p.teto); }
  const s = p.s, k = novo ? 1 : 1 - Math.exp(-dt * 11), kl = novo ? 1 : 1 - Math.exp(-dt * 6); for (const q of ['h', 'dx', 'dz', 'arf', 'rol', 'tor', 'ch', 'cv']) s[q] += (a[q] - s[q]) * kl; s.ar = a.ar; s.sobe = a.sobe; for (const q of ['e', 'd', 'pe', 'pd']) for (let i = 0; i < 3; i++) s[q][i] += (a[q][i] - s[q][i]) * k;
  montar(p);
}
const amigoPerto = Q => Q.amigo && Q.damigo < 14;
// corre para debaixo do telhado quando a chuva chega, e volta para o lugar quando passa
function fugir(p, a, dt, t, chove) {
  const [x, y, z] = chove ? p.refugio : [p.x0, p.y0, p.z0], dx = x - p.x, dz = z - p.z, d = hypot(dx, dz); p.fora = true; if (d < .04) { p.salvo = chove; p.anda = null; if (!chove) { p.fora = false; p.no = 0; p.ida = 1; p.espera = sorte(2, 8); p.giro = p.volta ?? p.giro; } return; } if (p.volta === undefined) p.volta = p.giro;
  p.anda = true; p.g = ''; const v = chove ? 2.3 : .95, e = min(d, v * dt); p.x += dx / d * e; p.z += dz / d * e; p.y = y; p.ang += volta(atan2(dx, dz) - p.ang) * (1 - Math.exp(-dt * 9)); p.vira = 0; p.passo += e * (chove ? 3.2 : 4.6); const s = sin(p.passo), c = cos(p.passo), f = chove ? .34 : .27; a.pd[2] = s * f; a.pe[2] = -s * f; a.pd[1] = max(0, c) * .15; a.pe[1] = max(0, -c) * .15; a.arf = chove ? .24 : .06; mao(a.d, .26, .06, .08 - s * .26); chove ? mao(a.e, -.1, .74, .12) : mao(a.e, -.26, .06, .08 + s * .26);
}
function andar(p, Q, C, a, dt, t, fica) {
  const R = p.rota; if (p.anda) {
    const [x, y, z] = R[p.no], dx = x - p.x, dz = z - p.z, d = hypot(dx, dz), v = (p.vel || (p.leva ? .75 : .95)) * (C.chuva > .3 && !p.coberto ? 1.5 : 1), e = min(d, v * dt), an = atan2(dx, dz); p.ang += volta(an - p.ang) * (1 - Math.exp(-dt * 7)); if (d > .001) { p.x += dx / d * e; p.z += dz / d * e; const T0 = R[p.no - p.ida] || R[p.no], tot = hypot(T0[0] - x, T0[2] - z) || 1; p.y = y + (T0[1] - y) * lim((d - e) / tot, 0, 1); } p.passo += e * (p.vel ? 3.4 : 4.6) / p.k;
    const s = sin(p.passo), c = cos(p.passo); a.h = .755 + abs(c) * .02; a.pd[2] = s * .27; a.pe[2] = -s * .27; a.pd[1] = max(0, c) * .12; a.pe[1] = max(0, -c) * .12; a.tor = -s * .1; a.arf = .06; a.ch = sin(t * .5 + p.f) * .3; mao(a.d, .27, -.02, .04 - s * .24); mao(a.e, -.27, -.02, .04 + s * .24); if (p.faz === 'carrega' && p.carga) { mao(a.d, .26, .7, .12); a.rol = -.07; }
    if (d < .05) { const n = p.no + p.ida; if (n < 0 || n >= R.length || p.pausa?.includes(p.no) && Math.random() < .5) { if (n < 0 || n >= R.length) p.ida = -p.ida; p.anda = null; p.carga = p.ida > 0 ? 1 : 0; p.giro = p.olhar?.[p.no] ?? p.ang; p.vira = 0; p.falta = sorte(.4, 2); p.espera = p.faz === 'carrega' || p.vel ? sorte(.8, 2.5) : sorte(5, 15); } else p.no = n; }
    return;
  }
  if (Q.meu && C.varas && p.no > 0) { p.ida = -1; p.no--; p.anda = true; return; } // os vareiros precisam do lugar: volta para casa
  p.espera = (p.espera ?? sorte(1, 8)) - dt; if (fica || p.g || p.espera > 0 || Q.meu && (C.varas || C.bt !== null || Q.salto > .2 || Q.mexe > .7)) return; const n = p.no + p.ida; if (n < 0 || n >= R.length) p.ida = -p.ida; p.no += p.ida; p.anda = true;
}

// ---------- o desenho ----------
const M4 = new T.Matrix4(), V3 = new T.Vector3(), ESF = new T.Sphere(), FR = new T.Frustum();
const claro = g => pintar(g, '#ffffff', .05);
export class Multidao {
  constructor(cena, max_ = 150) {
    const sombrinha = pintar(new T.ConeGeometry(1, 1, 8, 1, true).translate(0, .5, 0), '#ffffff', 0); { const c = sombrinha.attributes.color; for (let i = 0; i < c.count; i++) if ((i / 3 | 0) / (c.count / 3) * 8 % 2 < 1) c.setXYZ(i, 1, 1, 1); else c.setXYZ(i, .66, .66, .66); }
    const G = [claro(new T.BoxGeometry(1, 1, 1)), claro(new T.CylinderGeometry(.68, 1, 1, 6).translate(0, .5, 0)), claro(new T.IcosahedronGeometry(1, 1)), claro(new T.IcosahedronGeometry(1, 0)), sombrinha], Q = [9, 8, 1, 3, 1];
    this.im = G.map((g, k) => { const n = max_ * Q[k], m = new T.InstancedMesh(g, mat(k === 4 ? { side: T.DoubleSide } : {}), n); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = k < 2; m.count = 0; m.name = 'povo'; cena.add(m); return m; }); this.max = max_; this.marca = 0; this.n = 0; this.t = 0; this.q = 0;
  }
  // C: { hora, chuva, bt, leme, varas, bicho, apito, barco: { x, z, g }, outros: [[x, z]], cais: [[x, z]] }; alvo: para onde a câmera olha
  atualizar(dt, C, cam, alvo) {
    this.t += dt; this.q++; const t = this.t, im = this.im, n = [0, 0, 0, 0, 0]; cam.updateMatrixWorld(); FR.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let marca = 0, gente = 0; const B = C.barco;
    for (const r of TODOS) {
      const Q = r.deref(); if (!Q) { TODOS.delete(r); continue; } let o = Q.g, ve = true; for (; ve && o.parent; o = o.parent) ve = o.visible; if (!ve || !o.isScene) { Q.x = null; continue; }
      Q.g.updateWorldMatrix(true, false); const e = Q.g.matrixWorld.elements, x = e[12], z = e[14], dl = hypot(x - alvo.x, z - alvo.z); if (dl > 190) continue; Q.meu = false; for (let k = Q.g; k; k = k.parent) if (k === B.g) Q.meu = true;
      // como o chão dele se mexe
      if (Q.meu) Q.solto = true; if (Q.solto) this.sentir(Q, e, x, z, dt); else { Q.mexe = 0; Q.v = 0; } Q.salto = max(0, Q.salto - dt * 1.1);
      Q.inv ||= new Float32Array(16); M4.copy(Q.g.matrixWorld).invert(); Q.inv.set(M4.elements);
      // a quem acenar: do cais ao barco, do barco ao cais e a outro barco
      if (((this.q + (Q.id ||= 1 + (Math.random() * 97 | 0))) % 20) === 0 || Q.amigo === undefined) { Q.amigo = null; Q.damigo = 99; const tenta = (a, b, m) => { const d = hypot(a - x, b - z); if (d > 4 && d < m && d < Q.damigo) { Q.damigo = d; Q.amigo = [a, b]; } }; if (Q.meu) { for (const c of C.cais) tenta(c[0], c[1], 34); for (const c of C.outros) tenta(c[0], c[1], 40); } else tenta(B.x, B.z, Q.solto ? 40 : 38); }
      const escuro = C.hora < 6.4 || C.hora > 18.2;
      for (const p of Q.l) {
        if (p.dia && (escuro || C.vento > .7)) continue; p.meu = Q.meu; // criança dorme cedo
        V3.set(p.x, p.y + .8, p.z).applyMatrix4(Q.g.matrixWorld); ESF.center.copy(V3); ESF.radius = 4; if (!p.novo && !FR.intersectsSphere(ESF)) { p.velho += dt; continue; } const d = hypot(V3.x - alvo.x, V3.z - alvo.z), cada = Q.meu || d < 48 ? 1 : d < 85 ? 3 : 9; p.velho += dt; // de longe, mexe menos
        if (p.novo || (this.q + p.i * 5) % cada === 0) { viver(p, Q, C, min(p.velho, .25), t); p.velho = 0; } if (gente >= this.max) continue; gente++;
        const m = p.m, on = p.on; let h = 0; for (let k = 0; k < N; k++) if (on[k]) {
          const q = MALHA[k], i = n[q]++, a = im[q].instanceMatrix.array, w = i * 16, u = k * 12; h |= 1 << k; for (let c = 0; c < 4; c++) { const X = m[u + c * 3], Y = m[u + c * 3 + 1], Z = m[u + c * 3 + 2], g = c === 3 ? 1 : 0; a[w + c * 4] = e[0] * X + e[4] * Y + e[8] * Z + e[12] * g; a[w + c * 4 + 1] = e[1] * X + e[5] * Y + e[9] * Z + e[13] * g; a[w + c * 4 + 2] = e[2] * X + e[6] * Y + e[10] * Z + e[14] * g; a[w + c * 4 + 3] = g; }
          const b = im[q].instanceColor.array, c = p.cor[k]; if (b[i * 3] !== Math.fround(c[0]) || b[i * 3 + 1] !== Math.fround(c[1]) || b[i * 3 + 2] !== Math.fround(c[2])) { b[i * 3] = c[0]; b[i * 3 + 1] = c[1]; b[i * 3 + 2] = c[2]; marca |= 1 << q; }
        }
      }
    }
    im.forEach((m, k) => { m.count = n[k]; m.visible = n[k] > 0; if (!n[k]) return; const a = m.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, n[k] * 16); a.needsUpdate = true; if (marca & 1 << k) { const c = m.instanceColor; c.clearUpdateRanges(); c.addUpdateRange(0, n[k] * 3); c.needsUpdate = true; } }); this.n = gente;
  }
  sentir(Q, e, x, z, dt) {
    const fx = e[8], fz = e[10], rolo = Math.asin(lim(e[1], -1, 1)), arf = -Math.asin(lim(e[9], -1, 1)); if (Q.x === null || hypot(x - Q.x, z - Q.z) > 3 || dt < .001) { Q.x = x; Q.z = z; Q.rolo = rolo; Q.arf = arf; Q.v ||= 0; Q.mexe ||= 0; Q.marasmo ||= 0; return; }
    const vx = (x - Q.x) / dt, vz = (z - Q.z) / dt, k = min(1, dt * 5), ax = (vx - Q.vx) * 5, az = (vz - Q.vz) * 5; Q.vx += (vx - Q.vx) * k; Q.vz += (vz - Q.vz) * k; Q.x = x; Q.z = z; const fr = ax * fx + az * fz, la = ax * fz - az * fx; Q.ax += (lim(fr, -4, 4) - Q.ax) * k; Q.lado += (lim(la, -4, 4) - Q.lado) * k;
    const gira = abs(rolo - Q.rolo) + abs(arf - Q.arf); Q.rolo = rolo; Q.arf = arf; Q.v = hypot(Q.vx, Q.vz); Q.mexe = (Q.mexe || 0) + (min(1.5, gira / dt * 3 + hypot(Q.ax, Q.lado) * .28) - (Q.mexe || 0)) * min(1, dt * 2); Q.marasmo = Q.mexe < .5 ? (Q.marasmo || 0) + dt : max(0, (Q.marasmo || 0) - dt * 4); if (Q.mexe > .95) Q.salto = max(Q.salto, .5);
  }
}
