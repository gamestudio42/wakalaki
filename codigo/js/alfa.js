// Versão do jogo, novidades para quem joga e o relatório de problema. Nada sai daqui sozinho: a pessoa lê, e só ela envia.
export const VERSAO = '0.1.0-alpha', NOME = 'Versão alpha 0.1.0';
const PROBLEMAS = 'https://github.com/gamestudio42/wakalaki/issues/new', ZAP = 'https://wa.me/5516999630750'; // o contato só aparece no botão, nunca escrito na tela
export const NOVIDADES = [
  ['Um rio sem fim', 'A campanha não acaba mais. As vilas chamam para mutirões, fazem pedidos na seca e na cheia, e cada ano o rio vem diferente. No fim do ano, você vê o que fez.'],
  ['Contratos com as vilas', 'Quem confia em você pode combinar três entregas, uma a cada dois dias, com um prêmio no fim.'],
  ['Melhorias para cada barco', 'Motor, tanque, casco, bancos com almofada, rádio e holofote. Instale em Porto Barranco ou em Barra Grande.'],
  ['Passageiros com hora marcada', 'Consulta, aula e reza da festa. Chegou na hora, paga 40% a mais.'],
  ['Caminhos guardados', 'Dê um nome a uma viagem que deu certo. Depois, a bússola segue por ela e o mapa mostra o caminho.'],
];
const AVISO = 'O jogo ainda está em construção: preços, regras e sons podem mudar, e alguma coisa pode falhar. A sua partida fica salva neste navegador.';

export function navegador(ua = navigator.userAgent) {
  const n = [['Edge', /edg(?:a|ios)?\/(\d+)/i], ['Opera', /opr\/(\d+)/i], ['Samsung Internet', /samsungbrowser\/(\d+)/i], ['Firefox', /(?:firefox|fxios)\/(\d+)/i], ['Chrome', /(?:chrome|crios)\/(\d+)/i], ['Safari', /version\/(\d+).*safari/i]].map(([k, r]) => [k, ua.match(r)?.[1]]).find(x => x[1]);
  const s = /android/i.test(ua) ? 'Android' : /iphone|ipad/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : /linux|cros/i.test(ua) ? 'Linux' : 'outro sistema'; return `${n ? n.join(' ') : 'outro navegador'}, ${s}`;
}
const corpo = (conta, dados, m = '') => `${m}O que aconteceu${m}\n${conta.trim() || '(conte aqui)'}\n\n${m}Dados do jogo${m}\n${dados.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`;
export const endereco = (conta, dados) => { const t = conta.trim().split('\n')[0].slice(0, 60); return `${PROBLEMAS}?title=${encodeURIComponent(`[alpha 0.1.0] ${t}`.trim())}&body=${encodeURIComponent(corpo(conta, dados, '**'))}`; };
export const zap = (conta, dados) => `${ZAP}?text=${encodeURIComponent(`WAKALAKI, problema na ${NOME.toLowerCase()}\n\n${corpo(conta, dados)}`)}`;

export function criarAlfa(dadosDoJogo) {
  const d = document.createElement('dialog'), q = s => d.querySelector(s), limpo = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); let dados = [], conta = ''; d.id = 'alfa-caixa'; d.className = 'folha'; d.setAttribute('aria-labelledby', 'alfa-t'); document.body.append(d);
  const abrir = () => { if (!d.open) d.showModal(); d.querySelector('.dentro').scrollTop = 0; };
  function novidades() {
    d.innerHTML = `<div class="dentro"><h2 id="alfa-t">${NOME}</h2><p>${AVISO}</p>${NOVIDADES.map(([t, x]) => `<p><b>${t}.</b> ${x}</p>`).join('')}<div class="fila"><button data-n="fechar" class="forte" autofocus>Fechar</button><button data-n="relatar">Relatar problema</button></div></div>`; abrir();
  }
  function relatar() {
    dados = [['Versão', VERSAO], ...dadosDoJogo(), ['Navegador', navegador()], ['Tela', `${innerWidth} x ${innerHeight}, escala ${Math.round(devicePixelRatio * 100) / 100}`]];
    d.innerHTML = `<div class="dentro"><h2 id="alfa-t">Relatar problema</h2><label for="conta">O que aconteceu? O que você estava fazendo?</label><textarea id="conta" rows="4" maxlength="1200" autofocus>${limpo(conta)}</textarea><p>Vai junto, para ajudar a achar o defeito:</p><ul>${dados.map(([k, v]) => `<li>${k}: ${limpo(v)}</li>`).join('')}</ul><div class="fila"><a class="forte" data-l="zap" target="_blank" rel="noopener noreferrer">WhatsApp</a><a data-l="git" target="_blank" rel="noopener noreferrer">GitHub</a><button data-n="copiar">Copiar relatório</button><button data-n="fechar">Fechar</button></div><p>Cada botão abre com o relatório já escrito, e só vai se você enviar por lá. No WhatsApp, quem faz o jogo vê o seu número. No GitHub, precisa de uma conta gratuita e o relato fica público: não escreva dados pessoais.</p></div>`; ligar(); abrir(); q('#conta').focus();
  }
  const ligar = () => { q('[data-l=zap]').href = zap(conta, dados); q('[data-l=git]').href = endereco(conta, dados); };
  d.addEventListener('input', () => { conta = q('#conta').value; ligar(); });
  d.addEventListener('keydown', e => e.stopPropagation()); // digitar aqui não pilota o barco
  d.addEventListener('click', async e => {
    if (e.target === d) { d.close(); return; } const b = e.target.closest('[data-n]'), k = b?.dataset.n; if (k === 'fechar') d.close(); if (k === 'relatar') relatar(); if (k !== 'copiar') return;
    const t = corpo(conta, dados); let foi = false; try { await navigator.clipboard.writeText(t); foi = true; } catch { const a = document.createElement('textarea'); a.value = t; d.append(a); a.select(); try { foi = document.execCommand('copy'); } catch { } a.remove(); } b.textContent = foi ? 'Copiado' : 'Não deu para copiar';
  });
  return { novidades, relatar };
}
