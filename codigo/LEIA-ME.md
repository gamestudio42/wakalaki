# WAKALAKI

*A vida é o rio*

Versão alpha 0.1.10, protótipo 40: no menu, a pena inteira recebe o toque. No 39, telas novas com ícones e pouco texto, menu das penas com submenus, Livro do rio com modelos em 3D e três lugares para guardar partidas. No 38, água mais limpa, com galhos, palmas e cocos no rio aberto e pouca coisa boiando na frente das vilas, mutirão de limpeza da beira e carga perdida para devolver ao dono (js/achados.js). No 37, todos os personagens se mexem, a bordo e nas vilas, com gestos que combinam com o trabalho, a hora e o tempo. No 36, margens que seguram o casco pelo lado, tripulação com varas nos barcos grandes, motor que suspende, leme com o motor desligado e âncora. No 35, rádio de bordo com seis estações, festa a bordo, radinho nas vilas e trilha que reage à viagem. No 34, pescaria em dupla com tarrafa e sozinho na linha de mão ou no caniço. No 33, coisas boiando que o casco afasta, árvores que balançam e soltam frutas, barranco que desaba, meninada pulando do flutuante, pipas e fumaça facetada. No 32, turistas em passeio, cientistas em lugares remotos e caderno de bichos. No 31, cordas, boias, malhadeiras, pescadores, troncos e barcos parados reagem uns aos outros. No 30, caminhos guardados, que a bússola segue e o mapa mostra. No 29, passageiros com hora marcada (consulta, aula e reza). No 28, melhorias para cada barco, no porto e em Barra Grande. No 27, contratos fixos com as vilas que confiam em você. No 26, campanha sem fim, com mutirões, pedidos da época, anos diferentes e o ano que passou. No 25, aviso e passo a passo para quem joga com o jogo lento. No 24, voadeira e batelão pela metade do preço; barco de linha e recreio com o preço de antes. No 22, chamados de saúde alcançam todas as vilas e barcos parados não se atravessam. No 21, povo com braços, chapéus e saias, escadas nas casas de trás e postes fora da entrada das vilas. No 20, canal mais largo na Praia comprida e aviso quando o rio está baixo demais para o barco. No 18 os bichos seguem a hora e a época. Garças, papagaios e araras saem do pouso de manhã e voltam no fim da tarde, e as garças dormem numa árvore seca na beira; urubu só nas horas quentes, tracajá no sol; de noite, morcego pescador, coruja, bacurau e os olhos dos jacarés brilhando. Na vazante e na seca as garças se juntam, e na cheia o boto entra na mata alagada. Os flutuantes de Sumaúma e da Barra Grande ficaram em água funda também na seca. No 17 o sol cruza o céu e as sombras giram com a hora; a lua muda de fase a cada noite, da cheia, com o rio prateado, à nova, bem escura. Para ver qualquer lua, menu de testes (T). No 16 o rio cresceu de 1,2 para 4 km, com ilhas, um afluente de água escura e três comunidades novas (Vila Sumaúma, Barra Grande e Roça Velha). O mapa começa coberto de névoa e abre por onde você passa; o jogo salvo continua valendo. Entraram sucuri, jiboia e filhotes de jacaré, só como paisagem. A montaria ganhou carona até o porto, e o reboque ganhou botão no menu. No 15.1 vieram: ferramentas e peças do reparo redesenhadas, maiores e sem as mãos, e som gravado para o peixe caindo na água. No 15 veio o reparo com as mãos. No porto e na sua oficina, aba Barco, dá para raspar, calafetar e passar breu no casco, e desenrolar a hélice, limpar a vela e dar a partida no motor. Paga só o material, e o serviço bem feito rende mais. Para treinar sem gastar, menu de testes (T). No 14 vieram: a semana do rio (feira no sábado, domingo de descanso), cinco festas no ano que mudam o comércio e o movimento, barcos e vilas enfeitados, procissão de São Pedro e som novo da remada. O jogo abre na entrada, com os quadros de história na campanha. No 13 vieram as vilas que crescem e a saúde pelo rio (vacina, remédio, equipe de saúde e paciente). Já tinha comida da região (tacacá, pato no tucupi, pirarucu, beiju), marmita, pilotos contratados e rotas montadas por você, com os barcos deles navegando de verdade. Já tinha músicas para a noite, a cheia e a festa nas comunidades, e pedral com canal um pouco mais largo. As obras da base levam dias do rio, com canteiro e ajudantes, e a passagem ao lado da Ilha ficou mais larga, dia e noite, calendário com vazante, seca, enchente e cheia, lampiões, aviso de temporal, água revisada (espuma em renda, reflexo do sol mais leve), campanha enxuta com tempo que muda sozinho e um menu de testes com todos os ajustes. Já tinha base do jogador, desgaste e conserto, música, vida no rio (vilas, passageiros, carga, compra de barcos), cordas, mata miúda, bichos, pescaria e som ambiente. Sete barcos, correnteza, encalhe, cheia e seca, tempo, remo e vara.

**Para jogar:** abra `jogar.html` com dois cliques. Funciona sem internet. Na pasta do computador, ele fica um nível acima, fora de `codigo/`.

**Controles:** WASD ou setas pilotam, arrastar gira a câmera, a roda do mouse dá zoom. Q e E remam (esquerda e direita), com Shift para trás; no raso viram vara, e nos barcos grandes chamam a tripulação com varas. Z suspende o motor da rabeta e da voadeira, X solta e recolhe a âncora. Apertar põe a pá na água e soltar puxa: segurar um instante rende mais, e segurar sem acelerar freia e vira o barco para aquele lado (nos barcos sem remo, quem faz isso é o leme com a máquina em ré). F abre a marmita na vida no rio. Espaço joga e solta as cordas perto de um flutuante, G laça um tronco. P pesca. H abre o menu, L abre o Livro do rio, T abre o menu de testes, C fixa a câmera, M corta o som. No passeio livre, B troca de barco e R volta ao início; na vida no rio, R chama reboque.

## Arquivos

- `jogar.html`: o jogo inteiro em um arquivo só. É gerado, não edite.
- `index.html`: página, painel e mostradores.
- `js/arte.js`: logo e capa de abertura, desenhados em SVG por código.
- `js/quadros.js`: os seis quadros de história da campanha, desenhados por código. Cada um aparece uma vez, quando o jogo chama `window.aoMarco(nome)`; os vistos ficam em `V.s.quadros`. Para rever, menu de testes (T).
- `js/reparo.js`: o minigame de reparo do casco e do motor. `js/vida.js` abre com `window.aoConsertar` e recebe a nota do serviço.
- `js/rio.js`: leito, ilhas, afluente, profundidade e correnteza.
- `js/caminhos.js`: os caminhos que o jogador guarda, e a direção para segui-los.
- `js/alfa.js`: número da versão, novidades e relatório de problema.
- `js/instalar.js`: o convite para instalar, o aviso de versão nova e a partida levada para o ícone no iPad, iPhone e Mac. Só aparece no link público.
- `site/`: o que só vai para o link público: `sw.js` (guarda o jogo para abrir sem internet), manifesto, ícones e letras.
- `js/visitas.js`: turistas, cientistas, pontos de trabalho e os bichos do livro.
- `js/pesca.js`: regras da pesca, peixes e a tela da linha de mão e do caniço.
- `js/dupla.js`: a pesca em dupla, com o parceiro jogando a tarrafa da proa.
- `js/nevoa.js`: a névoa do mapa e o que já foi explorado.
- `js/barco.js`: física da canoa, troncos à deriva e colisões.
- `js/frota.js`: medidas e comportamento de cada barco.
- `js/estaleiro.js`: o desenho dos barcos.
- `js/barqueiro.js`: o barqueiro, o remo e a vara, com a animação.
- `js/povo.js`: todo o resto da gente, a bordo e nas vilas. `Povo` diz onde cada um está e o que faz, `Multidao` desenha todos juntos. Para pôr alguém novo: `obra.gente(x, y, z, número, sentado, giro, { faz, rota, coberto })`.
- `js/vareiros.js`: a tripulação com varas nos barcos grandes, que só aparece enquanto empurra.
- `js/ancora.js`: o cabo, a âncora e a poita. A força que segura o barco fica em `js/barco.js`.
- `js/clima.js`: chuva, vento, nuvens e o efeito no rio.
- `js/calendario.js`: hora do dia, data e as quatro fases do rio, e a força da cheia e da seca de cada ano.
- `js/almanaque.js`: a roda do calendário, que o livro mostra, e a tela do ano que passou. Lê `window.jogo.calendario`.
- `js/livro.js`: o Livro do rio (tecla L), com calendário, bichos, peixes, barcos e plantas. O que já foi visto fica em `V.s.livro`.
- `js/penas.js`: o menu em leques de penas. Os itens ficam em `grupos`, em `js/main.js`, até cinco por leque.
- `js/partidas.js`: a partida de agora e os três lugares para guardar outras: salvar, carregar, apagar, novo jogo, copiar e trazer.
- `js/icones.js` e `js/figuras.js`: os ícones de traço e os desenhos coloridos de cargas, obras e gente.
- `js/festas.js`: bandeirinhas, mastro, fogos e a procissão no rio. As datas ficam em `js/calendario.js`.
- `js/noite.js`: a luz de cada hora, os lampiões e os vaga-lumes.
- `js/agua.js`: ondas, espuma e visual da água.
- `js/mata.js`: terreno, floresta, pedras, troncos e canoa.
- `js/soltos.js`: coisas boiando, frutas, barranco que cai, meninada e pipas.
- `js/miudezas.js`: capins, flores, cipós, raízes, galhos caídos, folhas boiando e fumaça.
- `js/bichos.js`: garças, araras, papagaios, urubus, andorinhas, botos, peixes, jacaré e filhotes, sucuri, jiboia, morcegos, tracajás, capivaras e borboletas.
- `js/vilas.js`, `js/casario.js` e `js/aldeia.js`: lugar, casas e miudezas das vilas, boias, malhadeira e tarrafa.
- `js/economia.js` e `js/vida.js`: passageiros, carga, preços, compra de barcos, comida, contas da equipe e os painéis.
- `js/progresso.js`: as obras de cada vila, os mutirões, os pedidos da época e o que cada um pede.
- `js/equipe.js`: os barcos dos funcionários: caminho, navegação, desvio e atracação.
- `js/cordas.js` e `js/rota.js`: cordas de atracar e rebocar, e o caminho apontado pela bússola.
- `js/lento.js`: qual placa de vídeo está em uso, o aviso de jogo lento e o passo a passo para resolver.
- `js/som.js`: o som, gerado na hora.
- `js/amostras.js`: gravações reais. O peixe caindo na água vem de "Water splash", de Adam_N, no Freesound (164592 a 164595), licença CC0.
- `js/musica.js`: as músicas originais da trilha, com notas e acordes escritos no próprio arquivo, e `Momento`, que diz à trilha como está a viagem.
- `js/radio.js`: as seis estações e as doze músicas do rádio, também originais e montadas na hora, e o som de cada alto-falante.
- `js/sonoro.js`: o que toca e quando: rádio de bordo, festa, radinho das vilas e barcos que passam com música.
- `js/baile.js`: a festa a bordo, com luzes, caixas de som e pares dançando no compasso.
- `js/main.js`: câmera, controles, painel e laço do jogo.
- O documento de design fica só na pasta do computador, em `documentos/GDD.md`.

## Depois de mexer no código

Com o Node.js instalado, rode nesta pasta `npm install` (só na primeira vez) e `npm run montar` para gerar de novo o `jogar.html`.

Para o link público, `npm run site` gera a pasta `_site`, um nível acima, com o jogo instalável. A versão de `sw.js` muda sozinha quando qualquer arquivo muda. Quem já instalou recebe a versão nova na próxima vez que abrir com internet, e a partida continua.

**Barcos parados:** `js/patio.js` escolhe a vaga perto de cada flutuante, desenha estacas e cordas e faz o casco parado bater. No passeio livre a troca é encostar e tocar em Navegar; na campanha, o barco que você deixa fica no porto, ou no trapiche quando ele existe. `js/esteira.js` é a onda dos barcos que balança o que boia.
