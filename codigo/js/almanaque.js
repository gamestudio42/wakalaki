// Calendário do rio: o ano em dez dias, com as fases, as festas, a feira e o ponto de hoje. Cada dia é uma pena da roda.
// Lê as datas de window.jogo.calendario (js/calendario.js) e para o jogo com window.pausa. Desenho próprio, sem grafismo de nenhum povo.
(() => {
const C = { tinta: '#1f130b', palha: '#fbf1d8', verm: '#c5301f', amar: '#f0b62e', azul: '#17559c', claro: '#2a6fb8', noite: '#0c2440', cipo: '#8a5a2a' };
const COR = { cheia: [C.azul, C.palha, C.palha], vazante: [C.cipo, C.palha, C.amar], seca: [C.verm, C.palha, C.amar], enchente: [C.palha, C.azul, C.claro] };
const ANEL = { cheia: C.claro, vazante: C.cipo, seca: C.verm, enchente: C.palha };
const f = n => +n.toFixed(1), O = 400, TAU = Math.PI * 2;
const giro = ano => (ano - .25) * TAU; // o pico da cheia, em abril, fica no alto da roda
const em = (r, a) => [f(O + Math.sin(a) * r), f(O - Math.cos(a) * r)];
const arco = (r, a, b, volta) => { const [x, y] = em(r, volta ? b : a), [X, Y] = em(r, volta ? a : b); return `M${x} ${y}A${r} ${r} 0 ${Math.abs(b - a) > Math.PI ? 1 : 0} ${volta ? 0 : 1} ${X} ${Y}`; };
const maiuscula = s => s[0].toUpperCase() + s.slice(1);

function pena(id, a, r, L, W, [base, faixa, ponta], hoje) { // de pé, da base (0,0) à ponta (0,-L)
  const v = `M0 0C${f(-W * .75)} ${f(-L * .22)} ${-W} ${f(-L * .55)} ${f(-W * .96)} ${f(-L * .8)}C${f(-W * .9)} ${f(-L * .94)} ${f(-W * .42)} ${-L} 0 ${-L}C${f(W * .42)} ${-L} ${f(W * .9)} ${f(-L * .94)} ${f(W * .96)} ${f(-L * .8)}C${W} ${f(-L * .55)} ${f(W * .75)} ${f(-L * .22)} 0 0Z`, d = W * .7;
  const ch = (p, q, c) => `<path d="M${-W} ${f(-L * p + d)}L0 ${f(-L * p)} ${W} ${f(-L * p + d)}V${f(-L * q + d)}L0 ${f(-L * q)} ${-W} ${f(-L * q + d)}Z" fill="${c}"/>`;
  const [x, y] = em(r, a); return `<g transform="translate(${x} ${y}) rotate(${f(a * 360 / TAU)})"><clipPath id="${id}"><path d="${v}"/></clipPath><g clip-path="url(#${id})"><path d="M${-W} 0V${-L}H${W}V0Z" fill="${base}"/>${ch(.36, .43, faixa)}${ch(.48, .52, faixa)}${ch(.62, 1.6, ponta)}</g><path d="M0 0V${f(-L * .6)}" stroke="${faixa}" stroke-width="3"/>${hoje ? `<path d="${v}" fill="none" stroke="${C.palha}" stroke-width="5"/><path d="${v}" fill="none" stroke="${C.verm}" stroke-width="1.5"/>` : ''}</g>`;
}
function roda(K, t, dias, vivo, y = null) { // y: desenha um ano que já passou
  const { relogio, FASES, nivelDe, SEMANA } = K, r = relogio(t), agora = r.ano, m0 = Math.floor(r.u * 2), real = a => { if (y !== null) return y + a; const v = Math.floor(r.u) + a; return Math.floor(v * 2) < m0 ? v + 1 : v; }; let b = '';
  // as quatro fases em volta, nos limites exatos do jogo
  let de = Object.values(FASES).pop().ate - 1; for (const k in FASES) {
    const ate = FASES[k].ate, a = giro(de), z = giro(ate), m = (a + z) / 2, baixo = Math.cos(m) < 0; b += `<path d="${arco(343, a + .012, z - .012)}" fill="none" stroke="${ANEL[k]}" stroke-width="16"/><path id="al-${k}" d="${arco(baixo ? 382 : 362, a, z, baixo)}" fill="none"/><text class="fase" dy="0"><textPath href="#al-${k}" startOffset="50%" text-anchor="middle">${FASES[k].n}</textPath></text>`; de = ate;
  }
  // a água no meio sobe e desce com o rio
  const raio = u => 60 + (nivelDe(real(u)) + .9) * 34, beira = q => { const p = []; for (let i = 0; i < 120; i++) { const u = i / 120; p.push(em(raio(u) * q + (i % 2 ? 2.5 : -2.5), giro(u)).join(' ')); } return `M${p.join('L')}Z`; };
  b += `<path d="${beira(1)}" fill="${C.azul}" stroke="${C.palha}" stroke-width="3"/>` + [.82, .64, .46].map((q, i) => `<path d="${beira(q)}" fill="none" stroke="${i % 2 ? C.palha : C.claro}" stroke-width="${i % 2 ? 2 : 5}"/>`).join('') + [30, 20, 10].map((r, i) => `<path d="M${O - r} ${O}L${O} ${O - r} ${O + r} ${O} ${O} ${O + r}Z" fill="${[C.verm, C.tinta, C.amar][i]}"/>`).join('');
  // uma pena por dia, começando em hoje
  for (const d of [...dias].reverse()) {
    const a = giro(d.meio), hoje = vivo && d.i === 0; b += pena(`al-p${d.i}`, a, 148, 144, 44, COR[d.fase], hoje);
    if (d.festa && y === null) { const [x, y] = em(246, a), r = 29; b += `<path d="M${x - r} ${y}L${x} ${y - r} ${x + r} ${y} ${x} ${y + r}Z" fill="${C.tinta}" stroke="${C.palha}" stroke-width="3"/><text class="num" x="${x}" y="${y + 10}">${d.num}</text>`; }
    if (vivo) { const [x, y] = em(313, a); b += `<text class="dia${d.sem === 6 ? ' feira' : ''}" x="${x}" y="${y + 6}">${SEMANA[d.sem].slice(0, 3)}</text>`; }
  }
  if (vivo) { const a = giro(agora), g = f(a * 360 / TAU), [x, y] = em(raio(agora) + 6, a); b += `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M-46 -13L-30 1H30L46 -13 29 17H-29Z" fill="${C.verm}" stroke="${C.palha}" stroke-width="4"/><path d="M-9 -1L-11 -20 -5 -28H5L11 -20 9 -1Z" fill="${C.tinta}" stroke="${C.palha}" stroke-width="3"/><ellipse cy="-36" rx="7" ry="9" fill="${C.tinta}" stroke="${C.palha}" stroke-width="3"/></g>`; }
  return `<svg viewBox="0 0 800 800" role="img" aria-label="Roda do ano do rio, com dez dias${y === null ? ', quatro fases e cinco festas' : ' e quatro fases'}">${b}</svg>`;
}

// as oito noites que vêm; ao sul do equador a lua cresce pela esquerda
function luas(K, t, agora) {
  const troca = agora.i - K.luaDe(t).i, noites = Array.from({ length: 8 }, (_, i) => K.LUAS[((K.luaDe(t + i * K.DIA).i + troca) % 8 + 8) % 8]), n = noites.findIndex(l => l.luz === 1), r = 11;
  const lua = (l, i) => `<svg viewBox="-15 -15 30 30" aria-hidden="true"><circle r="${r}" fill="${C.noite}" stroke="${i ? '#8a7a5c' : C.amar}" stroke-width="${i ? 1.5 : 3}"/>${l.luz ? `<path d="M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${f(r * Math.abs(1 - 2 * l.luz))} ${r} 0 0 ${l.luz < .5 ? 1 : 0} 0 ${-r}Z" fill="${C.palha}"${l.i > 4 ? ' transform="scale(-1 1)"' : ''}/>` : ''}</svg>`;
  return `<div class="luas"><div>${noites.map(lua).join('')}</div><p><b>${agora.n}</b>${n ? `, cheia ${n === 1 ? 'na próxima noite' : `em ${n} noites`}` : ', noite clara'}.</p></div>`;
}

const ESTILO = `#almanaque{position:fixed;inset:0;z-index:8;overflow:auto;background:var(--tinta);color:var(--papel);animation:al-abre .4s}
#almanaque .miolo{min-height:100%;box-sizing:border-box;max-width:1240px;margin:auto;padding:max(20px,env(safe-area-inset-top)) 24px max(20px,env(safe-area-inset-bottom));display:grid;grid-template-columns:minmax(0,1.15fr) minmax(300px,1fr);gap:16px 40px;align-items:center}
#almanaque svg{display:block;width:100%;height:auto;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px)}#almanaque text{font-family:var(--letra);font-weight:700;text-anchor:middle;fill:var(--papel)}#almanaque .fase{font-size:27px;letter-spacing:1px}#almanaque .num{font-size:30px;fill:var(--amar)}#almanaque .dia{font-size:19px}#almanaque .feira{fill:var(--amar)}
#almanaque h2{font:700 30px/1.15 var(--letra);margin:0 0 4px;color:var(--papel);background:none;padding:0}#almanaque h2::after,#almanaque h2::before{content:none}#almanaque p{margin:0}
#almanaque .faixa{height:20px;margin:14px 0;background:var(--faixa) left center/24px 20px repeat-x}
#almanaque ol{list-style:none;margin:0;padding:0}#almanaque li{display:grid;grid-template-columns:34px 1fr;gap:2px 10px;padding:6px 0;border-bottom:1px solid #6b4a2b}#almanaque li>i{grid-row:1/3;font:700 22px/1.2 var(--letra);color:var(--amar);text-align:center}
#almanaque li b{font:700 19px/1.2 var(--letra)}#almanaque li small{font-size:15px;line-height:1.35;color:#e5d3ab}#almanaque li.hoje{background:var(--verm);border-color:var(--papel)}#almanaque li.hoje small,#almanaque li.hoje i{color:var(--papel)}
#almanaque button{margin-top:16px;font:700 18px/1 var(--letra);padding:6px 26px 0;min-height:48px;border:3px solid var(--papel);background:var(--tinta);color:var(--papel)}#almanaque button:hover{background:var(--azul)}
#almanaque .conta li{grid-template-columns:1fr}#almanaque.de-bichos .miolo{grid-template-columns:1fr auto;max-width:980px;align-content:start}#almanaque.de-bichos .faixa,#almanaque.de-bichos ol{grid-column:1/-1;margin:0}#almanaque.de-bichos ol{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:0 28px}#almanaque.de-bichos li{align-content:start}#almanaque .falta{opacity:.65}#almanaque.de-bichos button{margin-top:0;align-self:center}#almanaque .botoes{display:flex;flex-wrap:wrap;gap:0 12px}#almanaque .luas{display:flex;flex-wrap:wrap;align-items:center;gap:4px 14px;margin-top:10px}#almanaque .luas div{display:flex}#almanaque .luas svg{width:30px;height:30px}
@keyframes al-abre{from{opacity:0}}
@media(max-width:760px) and (orientation:portrait){#almanaque.de-bichos .miolo{grid-template-columns:1fr}#almanaque.de-bichos button{position:static;box-shadow:none}#almanaque .miolo{grid-template-columns:1fr;align-items:start;padding-left:16px;padding-right:16px}#almanaque svg{max-height:none}#almanaque .dia{font-size:20px}#almanaque .fase{font-size:32px}#almanaque button{position:sticky;bottom:12px;width:100%;box-shadow:0 0 0 16px var(--tinta)}}
@media(max-height:480px){#almanaque button{position:sticky;bottom:12px;width:100%;min-height:44px;box-shadow:0 0 0 12px var(--tinta)}#almanaque .miolo{align-items:start}#almanaque svg{position:sticky;top:20px}}`;
document.head.insertAdjacentHTML('beforeend', `<style>${ESTILO}</style>`);

let caixa = null, volta = null;
function abrir() {
  const J = window.jogo, K = J?.calendario; if (caixa || !K || window.pausa || document.querySelector('#quadro,#reparo,#abertura:not(.foi)')) return;
  const vivo = J.vida.modo === 'vida', t = vivo ? J.vida.V.tt : 0, hoje = K.diaDe(t), r = K.relogio(t), dias = []; let num = 0;
  for (let i = 0; i < 10; i++) { const d = hoje + i, meio = K.relogio(d * K.DIA + 5).ano, festa = K.FESTAS[(d % 10 + 10) % 10]; dias.push({ i, meio, fase: K.faseDe(meio), sem: K.semanaDe(d * K.DIA + 5), festa, num: festa ? ++num : 0 }); }
  const falta = d => d.i ? `${maiuscula(K.quando(d.i))}, ${K.SEMANA[d.sem]}` : r.hora < 18 ? 'Hoje, a partir das 18h' : 'Hoje, agora';
  const feira = dias.find(d => d.sem === 6), folga = dias.find(d => d.sem === 0), semana = d => d.i ? K.quando(d.i) : 'hoje';
  const topo = vivo ? `<h2 id="al-t">${maiuscula(K.SEMANA[K.semanaDe(t)])}, ${K.data(r.ano)}</h2><p>${K.FASES[r.fase].n}. ${K.FASES[r.fase].d} A canoa mostra onde você está no ano.</p><p style="margin-top:6px"><b>O rio:</b> ${prever(K, r.u)}</p>` : '<h2 id="al-t">O ano do rio</h2><p>No passeio livre o calendário não anda. Na campanha, cada pena é um dia, e a canoa mostra onde você está.</p>';
  moldura(J);
  caixa.innerHTML = `<div class="miolo"><div>${roda(K, t, dias, vivo)}</div><div>${topo}<div class="faixa"></div><ol>${dias.filter(d => d.festa).map(d => `<li${vivo && !d.i ? ' class="hoje"' : ''}><i>${d.num}</i><b>${d.festa.n}</b><small>${vivo ? `${falta(d)}, ` : `${maiuscula(K.data(d.meio))}, `}${d.festa.em}. ${d.festa.d}</small></li>`).join('')}</ol>${vivo ? `<p style="margin-top:12px"><b>Feira no porto:</b> sábado, ${semana(feira)}. <b>Descanso:</b> domingo, ${semana(folga)}.</p>${K.luaDe && J.rel?.lua ? luas(K, t, J.rel.lua) : ''}` : '<p style="margin-top:12px">Todo sábado tem feira no porto, e domingo é dia de descanso.</p>'}<div class="botoes"><button>Voltar ao rio</button>${vivo && J.vida.V.s.passado ? '<button class="passou">O ano que passou</button>' : ''}${vivo ? '<button class="caderno">Caderno de bichos</button>' : ''}</div></div></div>`;
  document.body.append(caixa); const b = caixa.querySelector('button'); b.onclick = fechar; b.focus({ preventScroll: true }); const p = caixa.querySelector('.passou'); if (p) p.onclick = () => { fechar(); passou(); }; const q = caixa.querySelector('.caderno'); if (q) q.onclick = () => { fechar(); caderno(); };
}
const moldura = J => { J.tec.clear(); window.pausa = true; volta = document.activeElement; caixa = document.createElement('div'); caixa.id = 'almanaque'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-labelledby', 'al-t'); };
const prever = (K, u) => { const m = Math.floor(u * 2); return `este ano, ${K.comoVem(m)}. Depois vem ${K.comoVem(m + 1)}.`; }; // a cheia ou a seca de agora e a próxima
// o ano que passou: o que você fez e como o rio foi. Abre sozinho na primeira parada depois da virada
function passou() {
  const J = window.jogo, K = J?.calendario, V = J?.vida.V, a = V?.s.passado; if (caixa || !a || J.vida.modo !== 'vida' || window.pausa || document.querySelector('#quadro,#reparo,#abertura:not(.foi)')) return false;
  const n = v => Math.round(v || 0).toLocaleString('pt-BR'), um = (v, s, p) => `${n(v)} ${Math.round(v) === 1 ? s : p}`, L = window.jogo.lugares, vilas = Object.keys(a.vilas).sort((p, q) => a.vilas[q] - a.vilas[p]).map(l => L[l].n), dias = Array.from({ length: 10 }, (_, i) => { const meio = (i + .5) / 10; return { i, meio, fase: K.faseDe(meio) }; });
  const linhas = [['Gente', a.gente ? um(a.gente, 'pessoa chegou', 'pessoas chegaram') + ' aonde precisava' : 'Ninguém viajou com você'], ['Carga', [a.sacas && um(a.sacas, 'saca entregue', 'sacas entregues'), a.encomendas && um(a.encomendas, 'encomenda', 'encomendas')].filter(Boolean).join(' e ') || 'Nenhuma saca vendida'], a.saude && ['Saúde', um(a.saude, 'viagem de saúde', 'viagens de saúde')], (a.passeios || a.expedicoes) && ['Visitantes', [a.passeios && um(a.passeios, 'passeio', 'passeios'), a.expedicoes && um(a.expedicoes, 'expedição', 'expedições')].filter(Boolean).join(' e ')], (a.obras || a.mutiroes || a.contratos) && ['Vilas', [a.obras && um(a.obras, 'obra pronta', 'obras prontas'), a.mutiroes && um(a.mutiroes, 'mutirão', 'mutirões'), a.contratos && um(a.contratos, 'contrato cumprido', 'contratos cumpridos')].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' e $1')], vilas.length && ['Quem viu você chegar', vilas.join(', ')], ['Dinheiro que entrou', 'R$ ' + n(a.ganho)]].filter(Boolean);
  moldura(J); caixa.innerHTML = `<div class="miolo"><div>${roda(K, 0, dias, false, a.y)}</div><div><h2 id="al-t">O ano que passou</h2><p>${a.dias < 1 ? 'A conta começou no fim do ano.' : a.dias < 9 ? `Foram ${um(a.dias, 'dia', 'dias')} no rio.` : 'Um ano inteiro no rio.'} Teve ${a.dias < 6 ? '' : K.comoVem(a.y * 2) + ' e '}${K.comoVem(a.y * 2 + 1)}.</p><div class="faixa"></div><ol class="conta">${linhas.map(([t, v]) => `<li><b>${t}</b><small>${v}</small></li>`).join('')}</ol><p style="margin-top:12px"><b>No ano que começa:</b> ${K.comoVem(a.y * 2 + 2)} e ${K.comoVem(a.y * 2 + 3)}.</p><button>Seguir no rio</button></div></div>`;
  document.body.append(caixa); const b = caixa.querySelector('button'); b.onclick = fechar; b.focus({ preventScroll: true }); return true;
}
// o caderno: cada bicho entra quando você passa devagar por ele. O que falta mostra só a hora
function caderno() {
  const J = window.jogo, B = J.caderno, C = J.vida.V.s.caderno || {}, L = Object.keys(B), n = L.filter(k => C[k]).length, h = x => `${x | 0}h`; moldura(J); caixa.classList.add('de-bichos');
  const quando = d => d[0] === 0 && d[1] === 24 ? 'a qualquer hora' : Array.from({ length: d.length / 2 }, (_, i) => `das ${h(d[i * 2])} às ${h(d[i * 2 + 1])}`).join(' e ');
  caixa.innerHTML = `<div class="miolo"><div><h2 id="al-t">Caderno de bichos</h2><p>${n} de ${L.length} vistos. Passe devagar e com pouco motor: quem chega manso vê mais.</p></div><button>Voltar ao rio</button><div class="faixa"></div><ol class="conta">${L.sort((a, b) => !!C[b] - !!C[a]).map(k => C[k] ? `<li><b>${B[k].n}</b><small>${B[k].x} Visto ${C[k].n === 1 ? 'uma vez' : `${C[k].n} vezes`}.</small></li>` : `<li class="falta"><b>Ainda não visto</b><small>Procure ${quando(B[k].das)}.</small></li>`).join('')}</ol></div>`;
  document.body.append(caixa); const b = caixa.querySelector('button'); b.onclick = fechar; b.focus({ preventScroll: true });
}
window.anoQuePassou = passou;
function fechar() { if (!caixa) return; caixa.remove(); caixa = null; window.pausa = false; (volta?.isConnected && volta !== document.body ? volta : document.getElementById('tela')).focus({ preventScroll: true }); }
// L abre e fecha; com o calendário aberto nenhuma tecla chega ao barco
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.type === 'text' || document.querySelector('dialog[open]')) return; if (!caixa) { if (e.code === 'KeyL' && !e.repeat) abrir(); return; }
  e.stopImmediatePropagation(); if (e.code === 'Tab') e.preventDefault(); if (['Escape', 'KeyL'].includes(e.code) && !e.repeat) { e.preventDefault(); fechar(); }
}, true);
document.getElementById('festa').insertAdjacentHTML('afterend', '<div class="fila"><button id="ver-almanaque">Ver o calendário</button></div>'); document.getElementById('ver-almanaque').onclick = abrir;
})();
