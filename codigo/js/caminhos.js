// Os caminhos que o jogador fez e guardou: gravar, enxugar, seguir e avisar da água. Não depende de three.js.
export const MAX = 6; // caminhos guardados
const PASSO = 8, LARGO = 3; // metros entre um ponto e outro, e quanto o caminho enxuto pode se afastar do feito

const reta = (p, a, b) => { const x = b[0] - a[0], z = b[1] - a[1], q = x * x + z * z, k = q ? Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * z) / q)) : 0; return { d: Math.hypot(a[0] + x * k - p[0], a[1] + z * k - p[1]), k }; };
export const metros = p => p.reduce((n, q, i) => i ? n + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
export function enxugar(p, e = LARGO) { // tira os pontos que estão quase na mesma reta
  const fica = new Set([0, p.length - 1]), pilha = [[0, p.length - 1]];
  while (pilha.length) { const [a, b] = pilha.pop(); let m = 0, q = 0; for (let i = a + 1; i < b; i++) { const { d } = reta(p[i], p[a], p[b]); if (d > m) { m = d; q = i; } } if (m > e) { fica.add(q); pilha.push([a, q], [q, b]); } }
  return p.filter((_, i) => fica.has(i));
}

export class Caminhos { // s: a partida salva. s.trilha é a viagem de agora, s.feito a última que acabou, s.rotas as guardadas, s.segue a que a bússola mostra
  constructor(s) { this.s = s; if (!Array.isArray(s.rotas)) s.rotas = []; if (s.segue && !this.rota(s.segue.id)) s.segue = null; }
  rota(id) { return this.s.rotas.find(r => r.id === id); }
  get seguindo() { return this.s.segue ? this.rota(this.s.segue.id) : null; }
  sair(de) { this.s.trilha = { de, p: [], n: 9 }; this.s.feito = null; }
  passar(x, z, nivel) { // enquanto navega
    const t = this.s.trilha; if (!t) return; const u = t.p.at(-1), d = u ? Math.hypot(x - u[0], z - u[1]) : 99; t.n = Math.min(t.n, nivel); if (d < PASSO) return; if (u && d > 80) { this.s.trilha = null; return; } // pulou de lugar: não é viagem
    t.p.push([Math.round(x), Math.round(z)]); if (t.p.length > 1200) t.p = enxugar(t.p);
  }
  chegar(para, x, z, barco) { const t = this.s.trilha; this.s.trilha = null; if (this.s.segue) this.s.segue = null; if (!t || t.de === para || t.p.length < 5) return; t.p.push([Math.round(x), Math.round(z)]); this.s.feito = { de: t.de, para, barco, n: Math.round(t.n * 10) / 10, p: enxugar(t.p) }; }
  largar() { this.s.trilha = this.s.segue = null; }
  guardar(nome) { const s = this.s, f = s.feito; if (!f || s.rotas.length >= MAX) return false; const id = Math.max(0, ...s.rotas.map(r => r.id)) + 1; s.rotas.push({ id, nome: nome.replace(/[<>&"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 32) || 'Meu caminho', ...f }); s.feito = null; return true; }
  apagar(id) { const s = this.s; s.rotas = s.rotas.filter(r => r.id !== id); if (s.segue?.id === id) s.segue = null; }
  // vai da ponta mais perto para a outra; no meio do caminho, continua no sentido em que foi feito
  seguir(id, x, z) { const r = this.rota(id); if (!r) return; const a = r.p[0], b = r.p.at(-1), da = Math.hypot(a[0] - x, a[1] - z), db = Math.hypot(b[0] - x, b[1] - z); this.s.segue = { id, volta: db < da && db < 150, i: -1 }; }
  parar() { this.s.segue = null; }
  // direção até um ponto um pouco à frente, no caminho seguido. null quando não há; 'fim' ao chegar na ponta
  rumo(x, z, frente = 35) {
    const g = this.s.segue, r = this.seguindo; if (!r) return null; const p = g.volta ? [...r.p].reverse() : r.p, a = [x, z];
    const perto = (de, ate) => { let m = { d: 1e9 }; for (let i = de; i < ate; i++) { const q = reta(a, p[i], p[i + 1]); if (q.d < m.d) m = { ...q, i }; } return m; };
    let m = g.i < 0 ? perto(0, p.length - 1) : perto(Math.max(0, g.i - 1), Math.min(p.length - 1, g.i + 5)); if (m.d > 90) m = perto(0, p.length - 1); g.i = m.i;
    if (Math.hypot(p.at(-1)[0] - x, p.at(-1)[1] - z) < 25 && m.i >= p.length - 3) return 'fim';
    let i = m.i, u = [p[i][0] + (p[i + 1][0] - p[i][0]) * m.k, p[i][1] + (p[i + 1][1] - p[i][1]) * m.k], falta = Math.max(12, frente - m.d * .5); while (i < p.length - 1) { const v = p[i + 1], d = Math.hypot(v[0] - u[0], v[1] - u[1]); if (d >= falta) { u = [u[0] + (v[0] - u[0]) * falta / d, u[1] + (v[1] - u[1]) * falta / d]; break; } falta -= d; u = v; i++; }
    return Math.atan2(u[0] - x, u[1] - z);
  }
  baixou(r, nivel) { const d = Math.round((r.n - nivel) * 10) / 10; return d >= .2 ? d : 0; } // quanto o rio está mais baixo que no dia do caminho
}
