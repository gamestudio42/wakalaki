// Versão do jogo, novidades para quem joga e o relatório de problema. Nada sai daqui sozinho: a pessoa lê, e só ela envia.
export const VERSAO = '0.1.10-alpha', NOME = 'Versão alpha 0.1.10';
const PROBLEMAS = 'https://github.com/gamestudio42/wakalaki/issues/new', ZAP = 'https://wa.me/5516999630750'; // o contato só aparece no botão, nunca escrito na tela
export const NOVIDADES = [
  ['A pena inteira vale', 'No menu, tocar em qualquer ponto de uma pena abre aquela pena. Antes, perto do centro, podia abrir a vizinha.'],
  ['Telas novas', 'Menos texto e mais desenhos nas vilas, na base, na pescaria, nas opções e nos botões de toque. A explicação comprida abre no ponto de interrogação.'],
  ['Livro do rio', 'Calendário, bichos, peixes, barcos e plantas em um livro só, com modelos em 3D. Abra pela pena Livro ou pela tecla L.'],
  ['Menu das penas', 'Cada pena do menu abre outras penas: Livro, Viagem, Barco, Som e Ajustes.'],
  ['Três lugares para guardar partidas', 'A partida continua se salvando sozinha, e agora dá para guardar outras três, carregar, apagar e começar um jogo novo. Fica na entrada e na pena Ajustes, em Partidas.'],
  ['Água mais limpa', 'No rio aberto, a correnteza agora só traz o que cai da mata, e em menor quantidade. Garrafa, tábua e tambor ficaram só na frente das vilas, uma coisa ou outra.'],
  ['Limpeza da beira', 'De vez em quando, uma vila chama para limpar a frente dela. Passe devagar rente ao que está boiando, a tripulação recolhe, e você encosta para entregar. A água fica limpa por uns dias.'],
  ['Carga perdida', 'Às vezes, uma encomenda que caiu de outro barco passa boiando, com uma bandeirola vermelha. Recolha e leve de volta ao dono, que paga pelo favor.'],
  ['Gente que se mexe', 'Todo mundo no rio ganhou vida. A bordo, a tripulação anda no convés, olha os bichos, acena para a margem e se segura quando o barco bate. Nas vilas, tem gente varrendo, capinando, serrando, carregando saca e conversando. Quando a chuva chega, uns correm para o telhado, outros põem uma lona na cabeça, e a meninada continua pulando. À noite, a turma senta e cochila.'],
  ['Margens, praias e bancos de areia', 'O barco pesado agora deita na margem pelo lado, inclina e raspa. No barco de linha, no recreio e na balsa, segure Q ou E perto do raso, ou os botões de vara: a tripulação empurra o fundo. Com ré junto, sai mais depressa.'],
  ['Motor suspenso', 'Na rabeta e na voadeira, Z levanta o motor para passar no raso. Abaixado e desligado, ele ainda governa um pouco, mas pega no fundo. Suspenso, o barco só vai no remo, na vara e na correnteza.'],
  ['Leme sem motor', 'Batelão, barco de linha, recreio e balsa têm leme de verdade: com o motor parado, ele vira o barco enquanto houver água passando.'],
  ['Âncora e poita', 'X segura o barco em qualquer ponto do rio. O cabo afrouxa e estica, e o barco gira com a correnteza. X de novo recolhe.'],
  ['Rádio de bordo', 'O batelão, o barco de linha, o recreio e a balsa têm rádio: tecnobrega, brega, beiradão, forró, toada de boi e carimbó. Fica na pena Som, ou nas teclas N e V.'],
  ['Festa a bordo', 'No recreio e no barco de linha, com pelo menos quatro passageiros, dá para fazer festa. A turma dança, chega contente e paga um pouco mais. Os bichos se afastam do barulho, e com paciente a bordo não tem festa. Tecla J.'],
  ['Radinho nas vilas', 'De vez em quando, um radinho de pilha toca numa casa quando você passa.'],
  ['A trilha escuta o rio', 'A música abre quando o barco desliza, fica calma na deriva comprida e se cala quando é hora de ouvir. Entrou uma música nova, À toa.'],
  ['Pescaria', 'Na montaria ou na canoa de rabeta, aperte P. Em dupla, você rema e segura a canoa enquanto o parceiro joga a tarrafa da proa. Sozinho, pare o barco e lance a linha de mão ou o caniço. O peixe é para comer ou dar para a vila, e o defeso vale.'],
  ['Botões de toque de volta', 'No celular, os botões de remo e motor estavam sumindo da tela. Voltaram.'],
  ['Um rio mais vivo', 'Galhos com folha, palmas e cocos descem a correnteza e saem do caminho do casco. As árvores balançam e soltam frutas, que os peixes vêm comer. Na seca, o barranco pode desabar e levantar onda. A meninada pula do flutuante e empina pipa.'],
  ['Fumaça nova', 'A fumaça do motor e dos fogões agora é feita de pedaços facetados, que giram, crescem e se partem. A cor continua mostrando como está o motor.'],
  ['Visitantes no rio', 'Leve turistas para ver os bichos, devagar, e cientistas a lugares afastados, onde é preciso parar o barco e esperar. Quem já é conhecido no porto e em Barra Grande recebe os convites.'],
  ['Caderno de bichos', 'O Livro do rio guarda cada bicho que você viu de perto. São quinze.'],
  ['O jogo vira aplicativo', 'Em gamestudio42.com.br/wakalaki, toque em Instalar: o WAKALAKI ganha um ícone no computador, no tablet ou no celular, abre em tela inteira e funciona sem internet.'],
  ['Cordas, boias e redes', 'O cabo do reboque afrouxa, boia e estica de verdade, e arrebenta se você insistir com o tronco enganchado. Boias, malhadeiras, pescadores, troncos e barcos amarrados sentem o empurrão uns dos outros.'],
  ['Um rio sem fim', 'A campanha não acaba mais. As vilas chamam para mutirões, fazem pedidos na seca e na cheia, e cada ano o rio vem diferente. No fim do ano, você vê o que fez.'],
  ['Contratos com as vilas', 'Quem confia em você pode combinar três entregas, uma a cada dois dias, com um prêmio no fim.'],
  ['Melhorias para cada barco', 'Motor, tanque, casco, bancos com almofada, rádio de chamada e holofote. Instale em Porto Barranco ou em Barra Grande.'],
  ['Passageiros com hora marcada', 'Consulta, aula e reza da festa. Chegou na hora, paga 40% a mais.'],
  ['Caminhos guardados', 'Dê um nome a uma viagem que deu certo. Depois, a bússola segue por ela e o mapa mostra o caminho.'],
];
const AVISO = 'O jogo ainda está em construção: preços, regras e sons podem mudar, e alguma coisa pode falhar. A sua partida fica salva neste navegador.';

export function navegador(ua = navigator.userAgent) {
  const n = [['Edge', /edg(?:a|ios)?\/(\d+)/i], ['Opera', /opr\/(\d+)/i], ['Samsung Internet', /samsungbrowser\/(\d+)/i], ['Firefox', /(?:firefox|fxios)\/(\d+)/i], ['Chrome', /(?:chrome|crios)\/(\d+)/i], ['Safari', /version\/(\d+).*safari/i]].map(([k, r]) => [k, ua.match(r)?.[1]]).find(x => x[1]);
  const s = /android/i.test(ua) ? 'Android' : /iphone|ipad/i.test(ua) ? 'iOS' : /windows/i.test(ua) ? 'Windows' : /mac os/i.test(ua) ? 'macOS' : /linux|cros/i.test(ua) ? 'Linux' : 'outro sistema'; return `${n ? n.join(' ') : 'outro navegador'}, ${s}`;
}
const corpo = (conta, dados, m = '') => `${m}O que aconteceu${m}\n${conta.trim() || '(conte aqui)'}\n\n${m}Dados do jogo${m}\n${dados.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n`;
export const endereco = (conta, dados) => { const t = conta.trim().split('\n')[0].slice(0, 60); return `${PROBLEMAS}?title=${encodeURIComponent(`[alpha ${VERSAO.split('-')[0]}] ${t}`.trim())}&body=${encodeURIComponent(corpo(conta, dados, '**'))}`; };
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
  d.addEventListener('input', () => { if (!q('#conta')) return; conta = q('#conta').value; ligar(); });
  d.addEventListener('keydown', e => e.stopPropagation()); // digitar aqui não pilota o barco
  d.addEventListener('click', async e => {
    if (e.target === d) { d.close(); return; } const b = e.target.closest('[data-n]'), k = b?.dataset.n; if (k === 'fechar') d.close(); if (k === 'relatar') relatar(); if (k !== 'copiar') return;
    const t = corpo(conta, dados); let foi = false; try { await navigator.clipboard.writeText(t); foi = true; } catch { const a = document.createElement('textarea'); a.value = t; d.append(a); a.select(); try { foi = document.execCommand('copy'); } catch { } a.remove(); } b.textContent = foi ? 'Copiado' : 'Não deu para copiar';
  });
  const mostrar = html => { d.innerHTML = `<div class="dentro">${html}</div>`; abrir(); return d; }; // js/instalar.js usa a mesma caixa
  return { novidades, relatar, mostrar };
}
