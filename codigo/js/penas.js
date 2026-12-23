// O menu das penas: a bússola abre um leque, e cada pena abre outro leque ou faz uma coisa. O centro sempre volta um passo.
// grupos: { raiz: [item], livro: [item], ... }. item: { id, n (nome curto), i (ícone), leva (outro leque), ao (o que faz), tem (aparece?), on (está ligado?), marca (tem novidade?) }
import { ico } from './icones.js';
const CORES = [['#f0b62e', '#c5301f'], ['#17559c', '#f0b62e'], ['#c5301f', '#f0b62e'], ['#1f7a5c', '#fbf1d8'], ['#c5301f', '#17559c'], ['#17559c', '#c5301f']];
export function criarPenas({ menu, grupos, aoVoltarDaFolha, aoFechar }) {
  const centro = menu.querySelector('#bussola'), caixa = menu.querySelector('#leque'); let nivel = null, folha = null; const veio = {};
  for (const g in grupos) {
    const d = document.createElement('div'); d.className = 'leque'; d.dataset.g = g; d.setAttribute('role', 'group'); d.setAttribute('aria-label', g === 'raiz' ? 'Menu' : grupos.raiz.find(o => o.leva === g).n);
    grupos[g].forEach((o, i) => {
      const b = o.b = document.createElement('button'), [a, c] = CORES[(i + (g === 'raiz' ? 0 : 1)) % CORES.length]; b.id = o.id; b.setAttribute('aria-label', o.diz || o.n); if (o.leva) b.setAttribute('aria-haspopup', 'true'); b.style.cssText = `--c1:${a};--c2:${c}`;
      b.innerHTML = `<svg class="pena" viewBox="0 0 146 46" aria-hidden="true"><use href="#pena"/><path class="alvo" d="M14 23C40 8 85 1 118 2c18 1 27 11 27 21s-9 20-27 21C85 45 40 38 14 23z"/></svg><i>${ico(o.i)}<span>${o.n}</span></i>`;
      b.onclick = e => { if (!o.leva) { o.ao(); pintar(); return; } veio[o.leva] = b; ir(o.leva, e.detail === 0); }; d.append(b);
    }); caixa.append(d);
  }
  function pintar() {
    const aberto = nivel !== null; menu.classList.toggle('aberto', aberto); menu.classList.toggle('na-folha', aberto && !!folha); menu.dataset.nivel = nivel || '';
    centro.setAttribute('aria-expanded', aberto); centro.setAttribute('aria-label', !aberto ? 'Abrir o menu. A seta mostra a correnteza' : folha || nivel !== 'raiz' ? 'Voltar' : 'Fechar o menu'); let algum = false;
    for (const d of caixa.children) {
      const g = d.dataset.g, on = aberto && !folha && g === nivel; d.classList.toggle('aberto', on); d.inert = !on; let i = 0;
      for (const o of grupos[g]) { o.b.hidden = !!o.tem && !o.tem(); if (o.b.hidden) continue; o.b.style.setProperty('--i', i++); if (o.on) o.b.ariaPressed = !!o.on(); const m = !!o.marca?.(); algum ||= m; o.b.classList.toggle('novo', m); if (o.muda) { const [ic, n] = o.muda(); if (o.b.dataset.ic !== ic + n) { o.b.dataset.ic = ic + n; o.b.querySelector('i').innerHTML = `${ico(ic)}<span>${n}</span>`; o.b.setAttribute('aria-label', n); } } }
    }
    menu.classList.toggle('novo', algum && !aberto);
  }
  const focar = g => [...caixa.children].find(d => d.dataset.g === g)?.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
  function ir(g, teclado) { nivel = g; folha = null; pintar(); if (teclado && g) focar(g); }
  function voltar(teclado) { // folha, leque de dentro, primeiro leque, fechado
    if (folha) { folha = null; aoVoltarDaFolha(); pintar(); if (teclado) focar(nivel); return; }
    if (nivel === 'raiz' || nivel === null) { nivel = null; pintar(); aoFechar(); if (teclado) centro.focus({ preventScroll: true }); return; } const b = veio[nivel]; nivel = 'raiz'; pintar(); if (teclado) (b || centro).focus({ preventScroll: true });
  }
  centro.onclick = e => nivel === null ? ir('raiz', e.detail === 0 && document.activeElement === centro) : voltar(e.detail === 0); for (const d of caixa.children) d.inert = true;
  return { ir, voltar, pintar, fechar() { nivel = null; folha = null; pintar(); }, naFolha(f, g) { folha = f; nivel = g || nivel || 'raiz'; pintar(); }, get nivel() { return nivel; } };
}
