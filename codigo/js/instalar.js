// Instalar o jogo pelo navegador, avisar que há versão nova e levar a partida para o ícone no iPad, iPhone e Mac.
// Só funciona no link público: `npm run site` põe o manifesto na página. No arquivo jogar.html, no artifact e dentro de outra página, nada disto aparece.
const LIGADO = !!document.querySelector('link[rel=manifest]') && self === top && isSecureContext;
const ua = navigator.userAgent, IOS = /iphone|ipad|ipod/i.test(ua) || /macintosh/i.test(ua) && navigator.maxTouchPoints > 1, MAC = !IOS && /macintosh/i.test(ua) && /version\/.*safari/i.test(ua), ANDROID = /android/i.test(ua);
const modo = m => matchMedia(`(display-mode: ${m})`).matches, INSTALADO = navigator.standalone === true || ['standalone', 'fullscreen', 'minimal-ui'].some(modo);
const SEPARADO = IOS || MAC; // na Apple, o ícone não enxerga a partida que ficou no Safari
const MINHA = /^(wakalaki|rios)-[a-z]+$/, HORA = 36e5;

let convite = null, mudou = () => { };
// O navegador pode oferecer a instalação antes de o rio ficar pronto, por isso a escuta começa já
if (LIGADO) addEventListener('beforeinstallprompt', e => { e.preventDefault(); convite = e; mudou(); });

const temPartida = () => { try { return !!JSON.parse(localStorage.getItem('wakalaki-vida'))?.s; } catch { return false; } };
export function levar() { const d = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (MINHA.test(k)) d[k] = localStorage.getItem(k); } return JSON.stringify({ wakalaki: 1, d }); }
export function trazer(texto) { // devolve false se não for uma partida inteira
  try {
    const { wakalaki, d } = JSON.parse(texto.trim()); if (wakalaki !== 1 || !JSON.parse(d['wakalaki-vida'])?.s) return false;
    const l = Object.entries(d).filter(([k, v]) => MINHA.test(k) && typeof v === 'string'); l.forEach(([, v]) => JSON.parse(v)); l.forEach(([k, v]) => localStorage.setItem(k, v)); return true;
  } catch { return false; }
}

const SETA = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="vertical-align:-4px" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 10H5v11h14V10h-3M12 15V3M8 7l4-4 4 4"/></svg>';
function passos() {
  if (IOS) return `<ol><li>Toque em <b>Compartilhar</b> ${SETA}, na barra do Safari. Se não estiver à vista, toque antes nos três pontos.</li><li>Role a lista e escolha <b>Adicionar à Tela de Início</b>.</li><li>Se aparecer <b>Abrir como App da Web</b>, deixe ligado. Toque em <b>Adicionar</b>.</li></ol><p>Abriu este link dentro de outro aplicativo? Abra antes no Safari.</p>`;
  if (MAC) return '<ol><li>No menu do Safari, abra <b>Arquivo</b>.</li><li>Escolha <b>Adicionar ao Dock</b> e confirme.</li></ol>';
  if (ANDROID) return '<ol><li>Abra o menu do navegador, nos três pontos ou três riscos.</li><li>Escolha <b>Instalar</b> ou <b>Adicionar à tela inicial</b> e confirme.</li></ol>';
  return '<p>No Chrome ou no Edge, clique no ícone de instalar, no lado direito da barra de endereço. Se o seu navegador não tem essa opção, abra este link em um desses dois.</p>';
}

export function criarInstalar(alfa) {
  if (!LIGADO) return;
  const na = document.getElementById('instala-ir'), nas = document.getElementById('ir-instalar'); let nova = false, feito = false;
  const quer = () => nova ? 'nova' : INSTALADO ? SEPARADO && !temPartida() ? 'trazer' : '' : feito ? '' : 'instalar';
  mudou = () => {
    const q = quer(); nas.hidden = !q; na.hidden = !q || q === 'instalar' && !convite && !SEPARADO; // na entrada, só convida quando dá para instalar ali mesmo
    na.textContent = { nova: 'Atualizar', trazer: 'Trazer partida', instalar: 'Instalar' }[q] || ''; nas.textContent = { nova: 'Usar a versão nova', trazer: 'Trazer partida', instalar: 'Instalar o jogo' }[q] || '';
  };
  const fechar = '<button data-n="fechar">Fechar</button>';
  function guia() {
    const leva = SEPARADO && temPartida();
    const d = alfa.mostrar(`<h2 id="alfa-t">Instalar o jogo</h2><p>O WAKALAKI vira um ícone no aparelho, abre em tela inteira e funciona sem internet.</p>${passos()}${leva ? '<h2>Leve a sua partida</h2><p>O ícone guarda uma partida separada da que está no Safari. Copie a sua aqui. Depois, abra o jogo pelo ícone, toque em <b>Trazer partida</b> e cole.</p>' : ''}<div class="fila">${leva ? '<button data-i="levar" class="forte">Copiar partida</button>' : ''}${fechar}</div>`);
    const b = d.querySelector('[data-i=levar]'); if (!b) return;
    b.onclick = async () => { const t = levar(); try { await navigator.clipboard.writeText(t); b.textContent = 'Partida copiada'; } catch { const a = document.createElement('textarea'); a.readOnly = true; a.rows = 3; a.value = t; a.setAttribute('aria-label', 'Partida para copiar'); b.parentElement.before(a); a.focus(); a.select(); b.textContent = 'Copie o texto acima'; } };
  }
  function receber() {
    const d = alfa.mostrar(`<h2 id="alfa-t">Trazer partida</h2><p>No Safari, abra o jogo, toque em <b>Instalar</b> e em <b>Copiar partida</b>. Depois cole aqui.</p><textarea id="partida" rows="4" aria-label="Partida copiada"></textarea><p id="partida-r" role="status"></p><div class="fila"><button data-i="trazer" class="forte">Trazer partida</button>${fechar}</div>`);
    d.querySelector('[data-i=trazer]').onclick = () => { if (!temPartida() && trazer(d.querySelector('#partida').value)) location.reload(); else d.querySelector('#partida-r').textContent = 'Isso não parece uma partida inteira. Copie de novo e cole aqui.'; };
  }
  na.onclick = nas.onclick = async () => {
    const q = quer(); if (q === 'nova') return location.reload(); // a partida é salva ao sair da página
    if (q === 'trazer') return receber(); if (!convite) return guia();
    const c = convite; convite = null; c.prompt(); await c.userChoice; mudou(); // cada convite do navegador vale uma vez
  };
  addEventListener('appinstalled', () => { feito = true; convite = null; mudou(); });

  const s = navigator.serviceWorker;
  if (s) {
    // sw.js guarda o jogo inteiro. Esta página já está toda na memória: a versão nova só entra quando ela abrir de novo.
    let tinha = !!s.controller; s.addEventListener('controllerchange', () => { if (tinha) { nova = true; mudou(); } tinha = true; });
    s.register('sw.js', { updateViaCache: 'none' }).then(r => { let t = Date.now(); const ver = () => { if (document.hidden || Date.now() - t < HORA) return; t = Date.now(); r.update().catch(() => { }); }; document.addEventListener('visibilitychange', ver); setInterval(ver, HORA / 4); }).catch(() => { });
  }
  if (INSTALADO) {
    navigator.storage?.persist?.().catch(() => { }); // pede para o navegador não apagar a partida
    if (!SEPARADO) for (const k of ['vida-ir', 'livre-ir']) document.getElementById(k).addEventListener('click', () => { if (!modo('fullscreen')) document.documentElement.requestFullscreen?.().catch(() => { }); });
  }
  mudou();
}
