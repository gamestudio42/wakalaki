// As partidas: a de agora, que se guarda sozinha, e três lugares para guardar outras. Cada uma aparece com o barco, o lugar, o dia e o dinheiro.
// A de agora fica em 'wakalaki-vida' (js/vida.js); os lugares, em 'wakalaki-partidas'.
import { ico } from './icones.js';
import { FROTA } from './frota.js';
import { VILAS } from './economia.js';
import { diaDe } from './calendario.js';

const LUGARES = 3, CHAVE = 'wakalaki-partidas', DOIS = n => String(n).padStart(2, '0');
export const inteira = g => g?.s?.v === 1 && !!FROTA[g.s.barco] && isFinite(g.s.din) && isFinite(g.s.t);
export const texto = g => JSON.stringify({ wakalaki: 1, d: { 'wakalaki-vida': JSON.stringify(g) } }); // o mesmo formato de js/instalar.js
export function lerTexto(t) { try { const { wakalaki, d } = JSON.parse(t.trim()), g = JSON.parse(d['wakalaki-vida']); return wakalaki === 1 && inteira(g) ? g : null; } catch { return null; } }

export function criarPartidas({ alfa, vida, ler, guardar, mini, aoEntrar, aviso }) {
  const $ = id => document.getElementById(id); let d = null, pausei = false, faz = null;
  const lugares = () => { const l = ler(CHAVE); return Array.from({ length: LUGARES }, (_, i) => inteira(l?.[i]?.g) ? l[i] : null); };
  const agora = () => { const g = vida.partida(); return inteira(g) ? g : null; };
  const igual = (a, b) => !!a && !!b && JSON.stringify([a.s, a.b]) === JSON.stringify([b.s, b.b]);
  const guardada = g => lugares().some(l => igual(l?.g, g));
  const grava = (i, g) => { const l = lugares(); l[i] = g && { em: Date.now(), g }; guardar(CHAVE, l); return g ? igual(ler(CHAVE)?.[i]?.g, g) : !ler(CHAVE)?.[i]; };
  const onde = s => s.onde === 'base' ? 'Sua base' : VILAS[s.onde]?.n || 'No rio';
  const resumo = g => `<div class="tags"><span>${ico('lugar')}${onde(g.s)}</span><span>${ico('calendario')}Dia ${diaDe(g.s.t) + 1}</span><span>${ico('preco')}R$ ${Math.round(g.s.din).toLocaleString('pt-BR')}</span></div>`;
  const data = t => { const q = new Date(t); return `${DOIS(q.getDate())}/${DOIS(q.getMonth() + 1)}, ${DOIS(q.getHours())}h${DOIS(q.getMinutes())}`; };
  const foto = g => { try { return `<img class="fig" alt="${FROTA[g.s.barco].nome}" src="${mini(g.s.barco)}">`; } catch { return `<span class="fig">${ico('barco')}</span>`; } };
  const bt = (a, i, n, c = '', rot = n) => `<button data-g="${a}" class="${c}" aria-label="${rot}">${ico(i)}${n}</button>`;
  const mostra = (h, foco) => { d = alfa.mostrar(`<div class="partidas">${h}</div>`); d.onclick = clique; (foco && d.querySelector(foco) || d.querySelector('button'))?.focus({ preventScroll: true }); };

  function lista(foco) {
    const g = agora();
    mostra(`<h2 id="alfa-t">Partidas</h2>${g ? `<section class="agora">${foto(g)}<div><b>Partida de agora</b>${resumo(g)}<small>${ico('seu')}Salva sozinha</small></div></section>` : ''}
      ${lugares().map((l, i) => l ? `<section>${foto(l.g)}<div><b>Lugar ${i + 1}</b> <small>${data(l.em)}</small>${resumo(l.g)}</div><div class="fila">${bt('carregar:' + i, 'abrir', 'Carregar', 'forte', `Carregar o lugar ${i + 1}`)}${g ? bt('salvar:' + i, 'salvar', 'Salvar', '', `Salvar no lugar ${i + 1}`) : ''}${bt('apagar:' + i, 'lixo', '', '', `Apagar o lugar ${i + 1}`)}</div></section>`
      : `<section class="vazio"><span class="fig">${ico('barco')}</span><div><b>Lugar ${i + 1}</b> <small>vazio</small></div><div class="fila">${g ? bt('salvar:' + i, 'salvar', 'Salvar', '', `Salvar no lugar ${i + 1}`) : ''}</div></section>`).join('')}
      <div class="fila pe">${bt('novo', 'mais', 'Novo jogo')}${g ? bt('copiar', 'copiar', 'Copiar') : ''}${bt('trazer', 'trazer', 'Trazer')}<button data-n="fechar">${ico('voltar')}Fechar</button></div>`, foco);
  }
  function pergunta(t, x, ops, sim) { faz = sim; mostra(`<h2 id="alfa-t">${t}</h2>${x}<div class="fila pe">${ops}${bt('lista', 'voltar', 'Voltar')}</div>`, '[data-g=lista]'); }
  function fechar() { if (pausei) { window.pausa = false; pausei = false; } if (d?.open) d.close(); }
  function entrar(g) { // g vazio: jogo novo
    if (g) { guardar('wakalaki-vida', g); if (!igual(ler('wakalaki-vida'), g)) return pergunta('Não deu para carregar', '<p>O navegador não deixou gravar. A partida guardada continua no lugar dela.</p>', '', null); }
    fechar(); aoEntrar(); vida.comecar(!g);
  }
  function trocar(g) { // antes de largar a partida de agora, pergunta se quer guardar
    const a = agora(); if (!a || guardada(a)) return entrar(g);
    const livre = lugares().findIndex(l => !l);
    pergunta(g ? 'Carregar esta partida?' : 'Começar um jogo novo?', `<p>A partida de agora sai do rio:</p><section class="agora">${foto(a)}<div>${resumo(a)}</div></section>${livre < 0 ? '<p>Os três lugares estão ocupados. Volte e salve por cima de um, se quiser ficar com ela.</p>' : ''}`,
      (livre < 0 ? '' : bt('guarda', 'salvar', 'Salvar antes', 'forte')) + bt('sim', 'seta', 'Sem salvar'), k => { if (k === 'guarda' && !grava(livre, a)) return falhou(); entrar(g); });
  }
  const falhou = () => pergunta('Não deu para salvar', '<p>O navegador está sem espaço ou não deixa gravar. Use Copiar para ficar com a partida em texto.</p>', '', null);
  function salvar(i) {
    const g = agora(), l = lugares()[i]; if (!g) return lista(); const vai = () => grava(i, g) ? (lista(`[data-g="carregar:${i}"]`), aviso(`Partida salva no lugar ${i + 1}`, 2)) : falhou();
    if (!l || igual(l.g, g)) return vai();
    pergunta('Salvar por cima?', `<p>Esta partida será trocada:</p><section>${foto(l.g)}<div><b>Lugar ${i + 1}</b> <small>${data(l.em)}</small>${resumo(l.g)}</div></section>`, bt('sim', 'salvar', 'Trocar', 'forte'), vai);
  }
  function apagar(i) {
    const l = lugares()[i]; if (!l) return lista();
    pergunta('Apagar esta partida?', `<section>${foto(l.g)}<div><b>Lugar ${i + 1}</b> <small>${data(l.em)}</small>${resumo(l.g)}</div></section><p>Não dá para desfazer.</p>`, bt('sim', 'lixo', 'Apagar', 'forte'), () => grava(i, null) ? lista() : falhou());
  }
  async function copiar(b) {
    const t = texto(agora()); try { await navigator.clipboard.writeText(t); b.lastChild.textContent = 'Copiada'; }
    catch { mostra(`<h2 id="alfa-t">Copiar partida</h2><p>Copie o texto e cole em Trazer, no outro aparelho.</p><textarea rows="4" readonly aria-label="Partida em texto"></textarea><div class="fila pe">${bt('lista', 'voltar', 'Voltar')}</div>`); const a = d.querySelector('textarea'); a.value = t; a.focus(); a.select(); }
  }
  const trazer = () => mostra(`<h2 id="alfa-t">Trazer partida</h2><p>Cole aqui o texto copiado no outro aparelho.</p><textarea rows="4" aria-label="Partida copiada"></textarea><p role="status"></p><div class="fila pe">${bt('recebe', 'trazer', 'Trazer', 'forte')}${bt('lista', 'voltar', 'Voltar')}</div>`, 'textarea');
  function clique(e) {
    const b = e.target.closest('[data-g]'); if (!b) return; const [a, i] = b.dataset.g.split(':');
    if (a === 'lista') lista(); if (a === 'novo') trocar(null); if (a === 'carregar') { const l = lugares()[i]; if (l) trocar(l.g); } if (a === 'salvar') salvar(+i); if (a === 'apagar') apagar(+i); if (a === 'copiar') copiar(b); if (a === 'trazer') trazer();
    if (a === 'recebe') { const g = lerTexto(d.querySelector('textarea').value); if (g) trocar(g); else d.querySelector('[role=status]').textContent = 'Isso não parece uma partida inteira. Copie de novo.'; }
    if (a === 'sim' || a === 'guarda') { const f = faz; faz = null; f?.(a); }
  }
  function preparar() { if (!window.pausa) { window.pausa = true; pausei = true; } }
  function abrir() { preparar(); lista(); ligar(); }
  function novo() { preparar(); trocar(null); if (d?.open) ligar(); }
  let ligado = false; function ligar() { if (ligado) return; ligado = true; d.addEventListener('close', () => { d.onclick = null; if (pausei) { window.pausa = false; pausei = false; } pintar(); }); }
  function pintar() { // a entrada: continuar, quando há partida, com o barco e o lugar dela
    const g = agora(); $('novo-ir').hidden = !g; $('vida-ir').innerHTML = g ? `${ico('barco')}<span>Continuar<small>${onde(g.s)}, dia ${diaDe(g.s.t) + 1}</small></span>` : `${ico('barco')}<span>Começar a vida no rio</span>`;
  }
  $('novo-ir').onclick = novo; $('partidas-ir').onclick = abrir; pintar();
  return { abrir, novo, pintar, lugares };
}
