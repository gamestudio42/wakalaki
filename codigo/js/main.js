import * as T from 'three';
import { Rio, LUGARES, X0, LX, LZ, NX, NZ, clamp, centro, inclin } from './rio.js';
import { Sim, PADRAO, PUXA } from './barco.js';
import { FROTA } from './frota.js';
import { construir } from './estaleiro.js';
import { Festa, fitas } from './festas.js';
import { relogio, nivelDe, data, horas, FASES, chegada, festaDe, proximaFesta, quando, semanaDe, diaDe, SEMANA, LUAS, luaDe } from './calendario.js';
import { Noite } from './noite.js';
import { Clima, Chuva, TEMPOS, TURNO } from './clima.js';
import { Agua } from './agua.js';
import { baliza, casario } from './casario.js';
import { BICHOS as CADERNO } from './visitas.js';
import { lerPlaca, maquina, guia, Vigia } from './lento.js';
import { criarAlfa } from './alfa.js';
import { criarInstalar } from './instalar.js';
import { ico } from './icones.js';
import { criarPenas } from './penas.js';
import { criarLivro, CAPITULOS } from './livro.js';
import { criarVida } from './vida.js';
import { criarPesca } from './pesca.js';
import { criarPartidas } from './partidas.js';
import { criarDupla } from './dupla.js';
import { miudezas, Boiando, Fumaca, Oleo } from './miudezas.js';
import { Bichos } from './bichos.js';
import { Criacao, Pescaria } from './aldeia.js';
import { VILA } from './vilas.js';
import * as calendario from './calendario.js';
import { Sonoro, ESTACOES } from './sonoro.js';
import { Soltos } from './soltos.js';
import { Achados } from './achados.js';
import { Nevoa } from './nevoa.js';
import { VILAS } from './economia.js';
import { Som } from './som.js';
import { terreno, floresta, obstaculos, plantas, troncosDeriva, Marcas, vidro, mostrarPerto } from './mata.js';
import { Vareiros } from './vareiros.js';
import { Multidao, AMB } from './povo.js';
import { Fundeio } from './ancora.js';

const $ = i => document.getElementById(i), NEVOA = '#cbdccb', H = 1 / 60;
const AJ = [ // ajustes do painel: chave, nome, mín, máx, passo, formato
  ['nivel', 'Nível do rio', -1.5, 3, .1, v => (v > 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' m'], ['corrente', 'Força da correnteza', 0, 2.5, .05, v => v.toFixed(2).replace('.', ',') + '×'],
  ['potencia', 'Potência do motor', .4, 2.5, .05, v => v.toFixed(2).replace('.', ',') + '×'], ['massa', 'Peso e inércia', .5, 3, .05, v => v.toFixed(2).replace('.', ',') + '×'],
  ['lateral', 'Resistência de lado', .2, 2.5, .05, v => v.toFixed(2).replace('.', ',') + '×'], ['giro', 'Resposta da direção', .4, 2, .05, v => v.toFixed(2).replace('.', ',') + '×'],
  ['ondas', 'Tamanho das ondas', 0, 2.5, .05, v => v.toFixed(2).replace('.', ',') + '×'], ['deriva', 'Troncos à deriva', 0, 30, 1, v => v.toFixed(0)]];
const MODOS = { Relaxante: { corrente: .7, potencia: 1.15, massa: .8, lateral: 1.4, giro: 1.25 }, Equilibrada: { corrente: 1, potencia: 1, massa: 1, lateral: 1, giro: 1 }, Tensa: { corrente: 1.6, potencia: 1, massa: 1.5, lateral: .6, giro: .85 } };
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };

const NOMES = ['Enchendo o rio', 'Plantando a mata', 'Espalhando folhas e flores', 'Levantando as vilas', 'Soltando os bichos', 'Amarrando as cordas'];
const etapa = i => { $('carga-t').textContent = NOMES[i] + '…'; $('carga').style.setProperty('--p', (i + .6) / NOMES.length); return new Promise(f => setTimeout(f, 34)); }; // deixa a tela respirar entre uma parte e outra

async function iniciar(antes = {}) {
  let R; try { R = new T.WebGLRenderer({ canvas: $('tela'), antialias: true, powerPreference: 'high-performance' }); } catch { $('carga-t').textContent = 'Seu navegador não conseguiu abrir o 3D (WebGL 2). Ative a aceleração de hardware e recarregue.'; return; }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
  const cena = new T.Scene(); cena.background = new T.Color(NEVOA); cena.fog = new T.Fog(NEVOA, 110, 230);
  const cam = new T.PerspectiveCamera(42, 1, 1, 420), solDir = new T.Vector3(-.55, .78, -.32).normalize();
  const sol = new T.DirectionalLight('#ffe9c2', 3.1); sol.castShadow = true; Object.assign(sol.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 10, far: 240 }); sol.shadow.bias = -.0008; sol.shadow.normalBias = .12;
  const ceu = new T.HemisphereLight('#d7ecf0', '#6f7d3f', 1.5); cena.add(sol, sol.target, ceu);

  await etapa(0); const rio = new Rio(), ob = obstaculos(rio); await etapa(1); const mata = floresta(rio); rio.resolver(); const beira = plantas(rio); await etapa(2); const miudo = miudezas(rio); await etapa(3); const casas = casario(rio); await etapa(4);
  const sim = new Sim(rio, [...ob.fixos, ...mata.fixos, ...beira.fixos, ...miudo.fixos, ...casas.fixos]), agua = new Agua(rio, solDir, NEVOA), deriva = troncosDeriva(sim), marcas = new Marcas(rio), chuva = new Chuva();
  const clima = new Clima(antes.clima || ler('wakalaki-tempo'));
  let som = null, mudo = !!ler('wakalaki-mudo'), volume = ler('wakalaki-volume') ?? .8; const soar = (k, x, z, v) => som?.soar?.(k, x, z, v);
  const bichos = new Bichos(rio, soar), boiando = new Boiando(rio), fumaca = new Fumaca(130), oleo = new Oleo(rio), criacao = new Criacao(rio), pesca = new Pescaria(rio, { soar, jogou: () => marco('tarrafa'), anel: (x, z, r, d) => bichos.anel(x, z, r, d), respingo: (x, z, n, v) => bichos.respingo(x, z, n, v) });
  const ponta = baliza(), chao = terreno(rio); let barco = new T.Group(), homem = null; sim.plantas = beira.touceiras; sim.canoas = pesca.canoas; cena.add(chao, beira.g, ob.g, mata.g, agua.malha, barco, deriva, marcas.g, chuva.m, casas.g, miudo.g, bichos.g, ponta, boiando.g, fumaca.m, oleo.m, criacao.g, pesca.g); await etapa(5);

  const noite = new Noite(rio, solDir, NEVOA); cena.add(noite.g); agua.mu.uLuz.value = noite.luz; agua.mu.uLamp.value = noite.uLamp; agua.mu.uLua.value = noite.uLua;
  // a campanha segue o relógio dela; no passeio livre a hora fica onde o menu de testes deixar
  const rel = { hora: 10, maisHora: 0, maisAno: 0, maisLua: 0, lua: LUAS[3], livre: clamp(ler('wakalaki-hora') ?? 10, 0, 24), ano: .6, fase: 'vazante', nivel: 0, antes: '' }; let vida = null;
  // primeiros momentos da campanha, para os quadros de história: quem quiser ouvir põe uma função em window.aoMarco
  const marco = k => { if (vida?.modo === 'vida') window.aoMarco?.(k); };
  const onde = f => f.em && f.n.includes(f.em.replace(/^\S+ /, '')) ? '' : `, ${f.em}`; // não repete o lugar que já está no nome
  const verRelogio = () => { if (vida?.modo === 'vida') { Object.assign(rel, relogio(vida.V.s.t, rel.maisHora, rel.maisAno)); vida.V.fase = rel.fase; rel.desvio = rel.maisHora + Math.round(rel.maisAno * 10) * 24; vida.V.agora = rel; rel.nivel = nivelDe(rel.u); if (rel.antes && rel.antes !== rel.fase) { aviso(chegada(rel.fase, rel.u), 5); marco(rel.fase); } rel.antes = rel.fase; const t = vida.V.tt, f = festaDe(t), d = diaDe(t); if (rel.dia !== d && rel.hora >= 6) { rel.dia = d; const w = semanaDe(t); if (f) aviso(`Hoje tem ${f.n}${onde(f)}`, 6); else if (w === 6) aviso('Sábado: feira no porto até o meio-dia', 4.5); else if (w === 0) aviso('Domingo: dia de visita. Os pilotos descansam', 4.5); } rel.festa = f; rel.lua = LUAS[(luaDe(t).i + rel.maisLua) % 8]; } else { rel.festa = null; rel.lua = LUAS[(3 + rel.maisLua) % 8]; rel.hora = rel.livre; rel.nivel = 0; rel.antes = ''; rel.dia = undefined; } };
  // ---------- ajustes ----------
  const cfg = sim.cfg; for (const [k, , a, b] of AJ) { const v = antes.cfg?.[k] ?? ler('rios-ajustes')?.[k]; if (typeof v === 'number') cfg[k] = clamp(v, a, b); }
  const DORIO = ['nivel', 'corrente', 'deriva'], linha = (id, n, a, b, p) => `<label for="${id}"><span>${n}</span><output id="o-${id}"></output><input type="range" id="${id}" min="${a}" max="${b}" step="${p}"></label>`;
  const VENTOS = ['rio abaixo', 'abaixo, à esquerda', 'margem esquerda', 'acima, à esquerda', 'rio acima', 'acima, à direita', 'margem direita', 'abaixo, à direita'], pct = v => Math.round(v * 100) + '%';
  const TJ = [['chuva', 'Chuva', 0, 1, .05, pct], ['vento', 'Vento', 0, 1, .05, pct], ['nuvem', 'Nuvens', 0, 1, .05, pct], ['rumo', 'Vento sopra para', 0, 315, 45, v => VENTOS[Math.round(v / 45) % 8]]];
  const lista = l => l.map(([k, n, x, y, p]) => linha('a-' + k, n, x, y, p)).join('');
  $('s-tempo').innerHTML = lista(TJ); $('s-hora').innerHTML = linha('a-hora', 'Hora do dia', 0, 24, .5) + linha('a-lua', 'Lua', 0, 7, 1) + `<div class="so-vida">${linha('a-ano', 'Época do ano', 0, .99, .01)}</div>`; $('a-hora').oninput = e => { const v = +e.target.value; if (vida.modo === 'vida') rel.maisHora += v - rel.hora; else guardar('wakalaki-hora', rel.livre = v); verRelogio(); verHora(); }; $('a-lua').oninput = e => { rel.maisLua = (rel.maisLua + +e.target.value - rel.lua.i + 8) % 8; verRelogio(); verHora(); }; $('a-ano').oninput = e => { rel.maisAno += +e.target.value - rel.ano; verRelogio(); verHora(); };
  const verHora = () => { $('a-hora').value = rel.hora; $('o-a-hora').textContent = horas(rel.hora); $('a-lua').value = rel.lua.i; $('o-a-lua').textContent = rel.lua.n; $('a-ano').value = rel.ano; $('o-a-ano').textContent = data(rel.ano); };
  $('s-rio').innerHTML = lista(AJ.filter(x => DORIO.includes(x[0]))); $('s-barco').innerHTML = lista(AJ.filter(x => !DORIO.includes(x[0])));
  const mandarNoRio = () => { rio.alvo = clamp(cfg.nivel + rel.nivel + clima.nivel, -1.5, 3.6); rio.forca = cfg.corrente * clima.forca * (1 + .35 * Math.min(0, rel.nivel)); };
  const aplicar = () => { mandarNoRio(); for (const [k, , , , , f] of AJ) { $('a-' + k).value = cfg[k]; $('o-a-' + k).textContent = f(cfg[k]); } for (const b of $('modos').children) b.ariaPressed = Object.entries(MODOS[b.textContent]).every(([k, v]) => cfg[k] === v); if (vida && vida.modo !== 'vida') guardar('rios-ajustes', cfg); };
  for (const [k] of AJ) $('a-' + k).oninput = e => { cfg[k] = +e.target.value; aplicar(); };
  for (const m in MODOS) { const b = document.createElement('button'); b.textContent = m; b.onclick = () => { Object.assign(cfg, MODOS[m]); aplicar(); }; $('modos').append(b); }
  const ir = l => { if (vida?.amarra) vida.soltar(); const x = l.x ?? centro(l.z), yaw = l.yaw ?? Math.atan2(inclin(l.z), 1); sim.por(x, l.z, yaw); caber(); agua.limpo = false; vis.novo = true; };
  // ---------- frota ----------
  for (const e of document.querySelectorAll('[data-ico]')) e.outerHTML = ico(e.dataset.ico);
  document.addEventListener('click', e => { const c = e.target.closest?.('[data-livro]')?.dataset.livro; if (c) { abrirMenu(false); livro?.abrir(c); } });
  let idBarco = 'rabeta', mapaN = null, afunda = 0; const prontos = {};
  const cabe = (x, z, yaw) => { const K = sim.T, s = Math.sin(yaw), c = Math.cos(yaw); for (const f of [-1, -.5, 0, .5, 1]) for (const w of [-1, 0, 1]) if (rio.prof(x + s * f * K.meio + c * w * K.raio, z + c * f * K.meio - s * w * K.raio) < K.calado + .15) return false; for (const o of sim.perto(x, z, K.L + 2)) if (sim.ativo(o)) for (let f = -1; f <= 1; f += .1) if (Math.hypot((o.ax + o.bx) / 2 - x - s * f * K.L, (o.az + o.bz) / 2 - z - c * f * K.L) < K.raio + o.r + 1) return false; return true; };
  function caber() { // se o barco não couber ali, vai para o canal mais perto
    const b = sim.b; if (cabe(b.x, b.z, b.yaw)) return; for (let d = 0; d < 400; d += 4) for (const z of [b.z + d, b.z - d]) { if (z < 70 || z > LZ - 70) continue; const yaw = Math.atan2(inclin(z), 1); for (const w of [0, 4, -4, 8, -8]) if (cabe(centro(z) + w, z, yaw)) { sim.por(centro(z) + w, z, yaw); if (d > 12) aviso('Não coube ali: fica no canal', 2.5); return; } }
  }
  function embarcar(id, quieto) {
    idBarco = id; const K = FROTA[id], g = prontos[id] ||= construir(id, K); cena.remove(barco); barco = g; homem = g.userData.homem || null; cena.add(g); sim.trocar(K); agua.casco(K); agua.limpo = false; mapaN = null; vidro.uAbre.value = Math.max(1, K.L / 6);
    vis.dist = K.cam; if (!quieto) { caber(); vis.novo = true; } if (vida?.modo !== 'vida') { guardar('wakalaki-barco', id); if (vida) { vida.pesar(); vida.verPatio(); } } $('sobre').textContent = matchMedia('(pointer:coarse)').matches && K.toque || K.sobre; for (const b of $('frota').children) b.ariaPressed = b.dataset.b === id;
  }
  for (const id in FROTA) { const b = document.createElement('button'); b.textContent = FROTA[id].nome; b.dataset.b = id; b.onclick = () => { if (vida.amarra && vida.modo !== 'vida') vida.soltar(); embarcar(id); $('tela').focus(); }; $('frota').append(b); }

  const vis = { dist: 44, giro: 0, ang: 0, novo: true, segue: true };
  for (const l of LUGARES) { const b = document.createElement('button'); b.textContent = l.n; b.onclick = () => { ir(l); $('tela').focus(); }; $('lugares').append(b); }
  const verTempo = () => { for (const [k, , , , , f] of TJ) { const v = k === 'rumo' ? clima.rumo : clima.alvo[k]; $('a-' + k).value = v; $('o-a-' + k).textContent = f(v); } for (const b of $('tempos').children) b.ariaPressed = b.textContent === 'Automático' ? clima.auto : !clima.auto && Object.entries(TEMPOS[b.textContent]).every(([k, v]) => clima.alvo[k] === v); if (vida && vida.modo !== 'vida') guardar('wakalaki-tempo', { auto: clima.auto, alvo: clima.alvo, rumo: clima.rumo }); };
  for (const [k] of TJ) $('a-' + k).oninput = e => { clima.auto = false; if (k === 'rumo') clima.rumo = +e.target.value; else clima.alvo[k] = +e.target.value; verTempo(); };
  for (const n of [...Object.keys(TEMPOS), 'Automático']) { const b = document.createElement('button'); b.textContent = n; b.onclick = () => { clima.auto = n === 'Automático'; if (!clima.auto) clima.alvo = { ...TEMPOS[n] }; verTempo(); }; $('tempos').append(b); }
  clima.aoMudar = verTempo; verTempo();
  $('zerar').onclick = () => { Object.assign(cfg, PADRAO); aplicar(); };
  $('copiar').onclick = async () => { const t = 'Ajustes WAKALAKI: ' + AJ.map(([k, n, , , , f]) => `${n} ${f(cfg[k])}`).join(', ') + '. Tempo: ' + TJ.map(([k, n, , , , f]) => `${n} ${f(k === 'rumo' ? clima.rumo : clima.alvo[k])}`).join(', '); try { await navigator.clipboard.writeText(t); $('copiar').textContent = 'Copiado'; } catch { $('copiar').textContent = 'Não deu para copiar'; } setTimeout(() => $('copiar').textContent = 'Copiar ajustes', 1600); };
  $('v-setas').onchange = e => marcas.setas.visible = e.target.checked; $('v-prof').onchange = e => agua.mu.uModo.value = e.target.checked ? 1 : 0;
// um ícone só: a bússola abre o leque, e cada item liga ou desliga uma parte da tela
  const op = { musica: .6, radio: false, estacao: 'tecno', tremor: true, segue: true, ...ler('wakalaki-config') }; const guardarOp = () => guardar('wakalaki-config', op);
  // a campanha começa sempre no padrão e com o tempo por conta própria; os ajustes guardados são do passeio livre
  const aoTrocarModo = m => {
    const v = m === 'vida', g = v ? {} : ler('rios-ajustes'), t = v ? null : ler('wakalaki-tempo');
    Object.assign(cfg, PADRAO); for (const [k, , a, b] of AJ) if (typeof g?.[k] === 'number') cfg[k] = clamp(g[k], a, b); aplicar();
    rel.maisHora = rel.maisAno = rel.maisLua = 0; rel.antes = ''; clima.campanha = v; clima.turno = v ? 180 : TURNO; if (v) { if (!clima.auto) { clima.auto = true; clima.t = 0; clima.atual = 'Sol'; clima.alvo = { ...TEMPOS.Sol }; } } else if (t) { clima.auto = !!t.auto; clima.rumo = t.rumo || 0; clima.alvo = { ...TEMPOS.Sol, ...t.alvo }; } verTempo();
    for (const k of ['v-setas', 'v-prof']) if (v && $(k).checked) $(k).click();
  };
  const FOLHAS = ['viagem', 'tempo', 'barco', 'config', 'testes'], tela = { painel: false, mapa: false, ...ler('wakalaki-tela') }; let folha = null;
  const pintarMenu = () => { for (const k of ['painel', 'mapa']) $(k).hidden = !tela[k]; for (const k of FOLHAS) $('f-' + k).hidden = folha !== k; $('f-lento').hidden = folha !== 'lento'; };
  const verFolha = (k, g) => { folha = k; if (k === 'viagem') vida.viagem(); if (k === 'barco') verRadio(); pintarMenu(); penas.naFolha(k, g); }, ligaTela = k => { tela[k] = !tela[k]; guardar('wakalaki-tela', tela); pintarMenu(); };
  // cada pena abre outro leque de penas ou faz uma coisa só
  const penas = criarPenas({ menu: $('menu'), aoVoltarDaFolha: () => { folha = null; pintarMenu(); }, aoFechar: () => $('tela').focus({ preventScroll: true }), grupos: {
    raiz: [{ id: 'g-livro', n: 'Livro', diz: 'Livro do rio', i: 'livro', leva: 'livro', marca: () => livro?.novos() > 0 }, { id: 'g-viagem', n: 'Viagem', i: 'viagem', leva: 'viagem' }, { id: 'g-barco', n: 'Barco', i: 'barco', leva: 'barco' }, { id: 'g-som', n: 'Som', i: 'som', leva: 'som' }, { id: 'g-ajustes', n: 'Ajustes', i: 'ajustes', leva: 'ajustes' }],
    livro: Object.entries(CAPITULOS).map(([k, c]) => ({ id: 'l-' + k, n: c.n, i: c.i, ao: () => { abrirMenu(false); livro.abrir(k); }, marca: () => k === 'bichos' && livro?.novos() > 0 })),
    viagem: [{ id: 'm-viagem', n: 'Pedidos', i: 'viagem', ao: () => verFolha('viagem') }, { id: 'm-mapa', n: 'Mapa', i: 'mapa', on: () => tela.mapa, ao: () => ligaTela('mapa') }, { id: 'm-painel', n: 'Medidor', diz: 'Velocidade e fundo', i: 'painel', on: () => tela.painel, ao: () => ligaTela('painel') }, { id: 'm-tempo', n: 'Tempo', diz: 'Tempo e rio', i: 'tempo', ao: () => verFolha('tempo') }],
    barco: [{ id: 'm-barco', n: 'Dirigir', diz: 'O barco e como dirigir', i: 'leme', ao: () => verFolha('barco') }, { id: 'm-motor', n: 'Motor', i: 'motor', tem: () => !!sim.T.suspende && !!sim.T.E, on: () => sim.b.alto, muda: () => ['motor', sim.b.alto ? 'Abaixar' : 'Suspender'], ao: () => suspender() }, { id: 'm-ancora', n: 'Âncora', i: 'ancora', on: () => !!sim.ancora, muda: () => ['ancora', sim.T.poita[0] === 'poita' ? 'Poita' : 'Âncora'], ao: () => fundear() }, { id: 'm-pescar', n: 'Pescar', i: 'pescar', ao: () => { abrirMenu(false); $('pescar').click(); } }],
    som: [{ id: 'm-som', n: 'Som', i: 'som', on: () => !mudo, muda: () => [mudo ? 'mudo' : 'som', mudo ? 'Mudo' : 'Ligado'], ao: () => $('c-som').click() }, { id: 'm-volume', n: 'Volume', i: 'volume', ao: () => verFolha('config') }, { id: 'm-outra', n: 'Música', diz: 'Tocar outra música', i: 'musica', ao: () => { $('outra').click(); aviso('Outra música', 1.6); } }, { id: 'm-radio', n: 'Rádio', diz: 'Rádio de bordo', i: 'radio', tem: () => sonoro.tem, on: () => sonoro.toca, ao: () => sonoro.ligar() }, { id: 'm-estacao', n: 'Estação', diz: 'Trocar a estação', i: 'estacao', tem: () => sonoro.tem, ao: () => sonoro.trocar() }],
    ajustes: [{ id: 'm-partidas', n: 'Partidas', diz: 'Salvar e carregar', i: 'partidas', ao: () => { abrirMenu(false); partidas.abrir(); } }, { id: 'm-config', n: 'Opções', i: 'ajustes', ao: () => verFolha('config') }, { id: 'm-camera', n: 'Câmera', diz: 'Câmera acompanha o barco', i: 'camera', on: () => vis.segue, ao: () => $('c-segue').click() }, { id: 'm-cheia', n: 'Cheia', diz: 'Tela cheia', i: 'cheia', tem: () => document.fullscreenEnabled, ao: () => $('cheia').click() }, { id: 'm-testes', n: 'Testes', diz: 'Menu de testes', i: 'testes', ao: () => verFolha('testes') }],
  } }); let livro = null, partidas = null;
  const abrirMenu = v => { folha = null; pintarMenu(); if (v) penas.ir('raiz'); else penas.fechar(); };
  pintarMenu();
  const abrirTestes = () => { if (folha === 'testes') abrirMenu(false); else verFolha('testes', 'ajustes'); }; $('ir-testes').onclick = abrirTestes;
  const partiu = () => { $('abertura').classList.add('foi'); $('abertura').inert = true; if (vida && !vida.modo) vida.livre(); };

  let escala = 1; const tam = () => { R.setPixelRatio(Math.min(devicePixelRatio, 1.5) * escala); R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); };
  const placa = lerPlaca(R.getContext()), vigia = new Vigia(); const qualidade = (q, escolheu) => { const [e, s, n] = { baixa: [.7, 0, 256], media: [.85, 1024, 256], alta: [1, 2048, 512] }[q]; escala = e; sol.castShadow = !!s; if (s) { sol.shadow.mapSize.set(s, s); sol.shadow.map?.dispose(); sol.shadow.map = null; } agua.resolucao(n); miudo.densidade({ baixa: .4, media: .72, alta: 1 }[q]); tam(); $('qual').value = q; vigia.zerar(); if (escolheu) guardar('rios-qualidade', q); };
  $('qual').onchange = e => qualidade(e.target.value, true); const q0 = ler('rios-qualidade'); qualidade(['baixa', 'media', 'alta'].includes(q0) ? q0 : placa.tipo === 'integrada' ? 'media' : 'alta'); addEventListener('resize', tam); // quem nunca escolheu começa em Média na placa integrada
  const verLento = () => { $('lento-guia').innerHTML = guia({ placa, qual: $('qual').value, maq: maquina() }); }, abrirLento = () => { $('lento').hidden = true; verLento(); verFolha('lento', 'ajustes'); $('f-lento').querySelector('.dentro').scrollTop = 0; };
  $('ir-lento').onclick = $('lento-como').onclick = abrirLento; $('lento-nao').onclick = () => { $('lento').hidden = true; $('tela').focus({ preventScroll: true }); };
  $('lento-guia').onclick = async e => {
    const b = e.target.closest('[data-l]'), k = b?.dataset.l; if (!k) return; if (k !== 'copiar') { qualidade(k, true); verLento(); $('f-lento').querySelector('.dentro').focus(); return; }
    const c = $('lento-end'); let foi = false; try { await navigator.clipboard.writeText(c.value); foi = true; } catch { c.focus(); c.select(); try { foi = document.execCommand('copy'); } catch { } } b.textContent = foi ? 'Copiado' : 'Use Ctrl+C';
  };
  const alfa = criarAlfa(() => { // o que ajuda a achar um defeito, sem nada da pessoa
    const b = sim.b, [id, d] = Object.keys(VILA).map(k => [k, Math.hypot(VILA[k].x - b.x, VILA[k].z - b.z)]).sort((p, q) => p[1] - q[1])[0], jogo = vida?.modo ? [['Modo', vida.modo === 'vida' ? `vida no rio, dia ${Math.floor(vida.V.s.t / 24) + 1}` : 'passeio livre'], ['Barco', sim.T.nome.toLowerCase()], ['Lugar', `${Math.round(d)} m de ${VILA[id].n} (x ${Math.round(b.x)}, z ${Math.round(b.z)})`], ['Rio', `${rio.nivel.toFixed(1).replace('.', ',')} m, ${horas(rel.hora)}, chuva ${Math.round(clima.chuva * 100)}%`]] : [['Modo', 'tela de entrada']];
    return [...jogo, ['Placa de vídeo', placa.nome || placa.tipo], ['Imagem', `qualidade ${$('qual').selectedOptions[0].textContent.toLowerCase()}, ${$('fps').textContent}`]];
  }); $('alfa-ir').onclick = $('ir-novidades').onclick = () => alfa.novidades(); $('ir-relatar').onclick = () => alfa.relatar(); criarInstalar(alfa);
  const medir = (fps, seg) => { // chamado duas vezes por segundo
    if (folha === 'lento') { $('lento-fps').textContent = `${fps} fps`; return; } if (!vigia.passo(fps, seg, vida.modo && !vida.amarra && !folha && $('praca').hidden)) return;
    vigia.zerar(); if (ler('wakalaki-lento') === placa.nome + placa.tipo) return; guardar('wakalaki-lento', placa.nome + placa.tipo); $('lento').hidden = false; // uma vez por placa
  };

  // ---------- controles ----------
  const tec = new Set(), MAPA = { KeyW: 'f', ArrowUp: 'f', KeyS: 't', ArrowDown: 't', KeyA: 'e', ArrowLeft: 'e', KeyD: 'd', ArrowRight: 'd' };
  const remar = (lado, re) => { if (!vida.modo) return; ligarSom(); partiu(); if (vida.amarra) return; const nao = sim.remar(lado, re || tec.has('t'), true); if (nao) { if (Math.abs(sim.b.uf) > .9) sim.mao = lado; else aviso(nao); } };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const range = e.target.type === 'range' && e.code.startsWith('Arrow'), campo = e.target.tagName === 'SELECT'; if (range || campo || !vida.modo) return; if (vida.tecla(e)) return; // na entrada, só os botões escolhem o modo
   
    if (MAPA[e.code]) { tec.add(MAPA[e.code]); e.preventDefault(); ligarSom(); partiu(); }
    if (e.repeat) return; if (e.code === 'KeyQ' || e.code === 'KeyE') { remar(e.code === 'KeyQ' ? 1 : -1, e.shiftKey); e.preventDefault(); } if (e.code === 'KeyB') { const l = Object.keys(FROTA), i = l.indexOf(idBarco); embarcar(l[(i + (e.shiftKey ? l.length - 1 : 1)) % l.length]); aviso(sim.T.nome); } if (e.code === 'KeyZ') suspender(); if (e.code === 'KeyX') fundear(); if (e.code === 'KeyH') penas.nivel ? penas.voltar(true) : penas.ir('raiz', true); if (e.code === 'KeyN') sonoro.ligar(); if (e.code === 'KeyV') sonoro.trocar(); if (e.code === 'KeyJ') sonoro.festejar(); if (e.code === 'KeyT') abrirTestes(); if (e.code === 'Escape' && penas.nivel) penas.voltar($('menu').contains(document.activeElement) || !!document.activeElement.closest?.('.folha')); if (e.code === 'KeyL') livro.abrir(); if (e.code === 'KeyR') ir(LUGARES[0]); if (e.code === 'KeyC') { vis.segue = !vis.segue; op.segue = vis.segue; guardarOp(); verOp(); aviso(vis.segue ? 'Câmera acompanha o barco' : 'Câmera fixa'); } if (e.code === 'KeyM') { mudo = !mudo; verOp(); aviso(mudo ? 'Som desligado' : 'Som ligado'); guardar('wakalaki-mudo', mudo); }
  });
  // suspender o motor e soltar a âncora: tecla, botão de toque ou a folha Barco
  const dedo = matchMedia('(pointer:coarse)').matches, tcl = (k, t) => dedo ? t : k;
  const suspender = () => { if (!vida.modo || vida.amarra) return; ligarSom(); partiu(); const r = sim.suspender(); if (r === null) return aviso(sim.T.E ? 'Aqui o motor fica dentro do casco: não dá para suspender' : 'Esta canoa não tem motor', 2.6); soar('motorSobe'); aviso(r ? `Motor suspenso: passa no raso, sem hélice${sim.T.guia > .5 ? ' e sem leme' : ''}` : 'Motor na água', 2.6); verComandos(); };
  const fundear = () => { if (!vida.modo || vida.amarra) return; ligarSom(); partiu(); const [n] = sim.T.poita, tinha = sim.ancora; if (tinha?.fase === 'sobe') return; sim.fundear(); aviso(tinha ? `Recolhendo a ${n}` : `${n === 'poita' ? 'Poita' : 'Âncora'} no fundo. ${tcl('X recolhe', 'Toque de novo para recolher')}`, 2.6); verComandos(); };
  const verComandos = () => { if (penas.nivel) penas.pintar(); const K = sim.T, n = K.poita[0], tem = !!K.suspende && !!K.E, a = !!sim.ancora, c = `${tem}${sim.b.alto}${n}${a}`; if (c === cmds) return; cmds = c; for (const e of [$('t-motor'), $('b-motor')]) { e.hidden = !tem; e.ariaPressed = !!sim.b.alto; } $('b-motor').textContent = sim.b.alto ? 'Abaixar o motor' : 'Suspender o motor'; $('t-motor').innerHTML = ico('motor') + (sim.b.alto ? 'Baixar' : 'Subir'); for (const e of [$('t-ancora'), $('b-ancora')]) e.ariaPressed = a; $('t-ancora').innerHTML = `${ico('ancora')}${a ? 'Puxar' : 'Soltar'}`; $('b-ancora').textContent = a ? `Recolher a ${n}` : `Soltar a ${n}`; }; let cmds = '';
  $('t-motor').onclick = $('b-motor').onclick = suspender; $('t-ancora').onclick = $('b-ancora').onclick = fundear;
  const largar = () => { sim.soltarRemo(1); sim.soltarRemo(-1); }; addEventListener('keyup', e => { tec.delete(MAPA[e.code]); if (e.code === 'KeyQ' || e.code === 'KeyE') sim.soltarRemo(e.code === 'KeyQ' ? 1 : -1); }); addEventListener('blur', () => { tec.clear(); largar(); });
  for (const b of $('toque').children) { b.oncontextmenu = e => e.preventDefault(); if (b.id) continue; b.onpointerdown = e => { b.setPointerCapture(e.pointerId); if (b.dataset.r) return remar(+b.dataset.r); if (!vida.modo) return; tec.add(b.dataset.k); ligarSom(); partiu(); }; b.onpointerup = b.onpointercancel = () => b.dataset.r ? sim.soltarRemo(+b.dataset.r) : tec.delete(b.dataset.k); }
  let arr = null; $('tela').onpointerdown = e => { arr = e.clientX; $('tela').setPointerCapture(e.pointerId); }; $('tela').onpointermove = e => { if (arr !== null) { vis.giro -= (e.clientX - arr) * .006; arr = e.clientX; } }; $('tela').onpointerup = $('tela').onpointercancel = () => arr = null;
  $('tela').addEventListener('wheel', e => { e.preventDefault(); vis.dist = clamp(vis.dist * Math.exp(e.deltaY * .001), Math.max(30, sim.T.cam * .68), Math.max(95, sim.T.cam * 1.35)); }, { passive: false });

  // ---------- som sintetizado ----------
  function ligarSom() { if (som) { if (som.A?.state === 'suspended') som.A.resume(); return; } try { som = new Som(); som.vol = volume; } catch { som = {}; } }
  $('volume').value = volume; $('volume').oninput = e => { volume = +e.target.value; if (som) som.vol = volume; if (mudo && volume) { mudo = false; guardar('wakalaki-mudo', false); } guardar('wakalaki-volume', volume); ligarSom(); };
  $('musica').oninput = e => { op.musica = +e.target.value; guardarOp(); verOp(); ligarSom(); }; $('c-som').onchange = e => { mudo = !e.target.checked; guardar('wakalaki-mudo', mudo); ligarSom(); }; $('c-tremor').onchange = e => { op.tremor = e.target.checked; guardarOp(); }; $('c-segue').onchange = e => { vis.segue = op.segue = e.target.checked; guardarOp(); };
  $('outra').onclick = () => { ligarSom(); const m = som?.musica; if (!m) return; if (!op.musica) { op.musica = .6; guardarOp(); verOp(); } if (sonoro.toca) sonoro.ligar(false); const l = ['rio', 'banzeiro', 'remanso', 'toa', 'noite', 'cheia', 'festa']; m.g.gain.setTargetAtTime(0, som.A.currentTime, .1); setTimeout(() => { m.comecar(l[(l.indexOf(m.ultima) + 1) % l.length]); m.pedida = true; m.acaba = false; m.t0 += .9; $('toca').textContent = 'Tocando: ' + m.nome; }, 60); };
  $('cheia').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => aviso('A tela cheia não está liberada aqui')); }; if (!document.fullscreenEnabled) $('cheia').hidden = true;
  function verOp() { $('musica').value = op.musica; $('volume').value = volume; $('c-som').checked = !mudo; $('c-tremor').checked = op.tremor; $('c-segue').checked = vis.segue; } vis.segue = op.segue; verOp();
  let toque = {}, tMata = 0, mataPerto = 0; const TIPO = { rabeta: 'leve', voadeira: 'agudo' };
  function tocar(dt) {
    const b = sim.b, K = sim.T, a = Math.abs(b.gas), [h0, h1, vol] = K.som;
    if ((tMata -= dt) < 0) { tMata = .4; let n = 0; for (let i = 0; i < 12; i++) { const g = i * .5236, r = 12 + i % 3 * 12; if (rio.chao(b.x + Math.sin(g) * r, b.z + Math.cos(g) * r) > 1.2) n++; } mataPerto = clamp(.12 + n / 7, 0, 1); }
    let vila = null; for (const id in VILA) { const v = VILA[id], [x, z] = v.mundo(v.terra * 16, 0), d = Math.hypot(x - b.x, z - b.z); if (d < Math.min(58, vila?.d ?? 58) && (id !== 'base' || vida.modo === 'vida' && vida.V.temObra('terreno'))) vila = { id, x, z, d }; } if (vila && vila.id !== vilaAntes && vila.id === 'boa') soar('sino', vila.x, vila.z); if (vila || !vilaAntes) vilaAntes = vila?.id || ''; else if (tempo % 20 < dt) vilaAntes = '';
    { const [u, v] = rio.corrente(sim.b.x, sim.b.z); toque = sonoro.passo(dt, { vila, ano: !!(rel.festa?.ja && vila?.id === rel.festa.lugar), chuva: clima.chuva, corrente: Math.hypot(u, v), hora: rel.hora }); } if (!som?.passo) return; martelar(dt, vila); const [u, v] = rio.corrente(b.x, b.z), ano = !!(rel.festa?.ja && vila?.id === rel.festa.lugar); som.passo(dt, { ...toque, x: b.x, z: b.z, ang: vis.ang + vis.giro, mudo: mudo || document.hidden, motor: motorOuvido(b, a, !K.E || b.alto || b.bracos > 0 || vida.amarra ? 0 : vol, h0, h1), vel: b.uf, corrente: Math.hypot(u, v), mata: mataPerto, lago: clamp(1 - (Math.hypot(b.x + 100, b.z - 716) - 24) / 40, 0, 1), chuva: clima.chuva, vento: clima.vento, vila, preso: !!vida.amarra, puxa: !!sim.reboque, musica: op.musica, noite: noite.n, hora: rel.hora, cheia: rio.nivel > .9 || vida.modo === 'vida' && rel.fase === 'cheia', festa: ano, falha: vida.modo === 'vida' ? vida.V.falha : 0, madeira: idBarco !== 'voadeira' });
  }
  function motorOuvido(b, a, vol, h0, h1) { // parado ou no remo, dá para ouvir o motor de quem passa
    const o = vol ? null : vida.modo === 'vida' && vida.equipe.ouvir(b.x, b.z); if (!o) return [(h0 + a * h1) * .5, a, vol, TIPO[idBarco] || 'grave']; const [q0, q1, qv] = FROTA[o.w.b].som; return [(q0 + .7 * q1) * .5, .7, qv * .8 * (1 - o.d / 70) ** 2, TIPO[o.w.b] || 'grave'];
  }
  let tMart = 6; const martelar = (dt, vila) => { if (vila?.id !== 'base' || (tMart -= dt) > 0) return; tMart = 5 + Math.random() * 9; if (rel.hora > 6 && rel.hora < 18 && Object.keys(vida.V.fazendo).length) soar('martelo', vila.x, vila.z); };
  let vilaAntes = ''; clima.aoTrovejar = () => soar('trovao'); clima.aoFechar = () => { if (vida.modo === 'vida') { aviso(vida.amarra ? 'Vem temporal: melhor esperar amarrado' : 'Vem temporal: procure um lugar para amarrar', 5); soar('trovao'); } };
  rio.esteira.aoBater = o => { soar('beira', o.x, o.z, Math.min(1, o.f * 5)); if (o.f > .09) bichos.respingo(o.x, o.z, 4, 1.3); };
  let tPa = 0; sim.aoSegurar = (q, v) => { if (q.vara && !avisouVara) { avisouVara = true; aviso('Raso: agora é na vara', 2.5); } soar('pa', undefined, undefined, .5 + Math.min(1, v * .25)); };
  sim.aoRemar = q => { if (q.vara && !avisouVara) { avisouVara = true; aviso('Raso: agora é na vara', 2.5); } soar(q.vara ? 'vara' : 'remo'); };
  sim.aoVarar = () => soar('vara'); sim.aoGarrar = () => aviso(`A ${sim.T.poita[0]} está arrastando: a força é maior que ela`, 3.5);
  let tErg = -9, tRaspa = 0, tHel = 0, avisouGuia = false; sim.aoErguido = () => { if (tempo - tErg < 4) return; tErg = tempo; aviso(`O motor está suspenso: ${tcl('Z abaixa', 'toque em Baixar motor')}`, 2.6); };
  sim.aoEncalhar = v => { if (vida.amarra) return; soar('areia', sim.b.x, sim.b.z, clamp(v / 4, .3, 1)); tremor = Math.max(tremor, Math.min(.35, v * .06)); if (vida.modo === 'vida') vida.V.bater(v * .25); };
  function rente(dt) { // hélice no fundo e barco sem leme: avisa uma vez e deixa a pessoa decidir
    const b = sim.b, K = sim.T; if (vida.amarra) return; const g = Math.abs(b.gas), bate = b.raspa > (K.rabo ? .2 : .35) && (g > .3 || K.rabo && !b.alto && b.bracos <= 0);
    if (bate && g > .3 && (tHel -= dt) < 0) { tHel = .5; soar('raspa', b.x, b.z, b.raspa); } tRaspa = bate ? tRaspa + dt : Math.min(0, tRaspa + dt); if (tRaspa > .8) { tRaspa = -14; aviso(K.suspende ? `${g > .3 ? 'A hélice bate' : 'O motor pega'} no fundo: ${tcl('Z suspende o motor', 'toque em Subir motor')}` : 'A hélice está perto do fundo: alivie o motor', 3.5); }
    if (!avisouGuia && b.alto && K.guia > .5 && Math.abs(b.leme) > .6 && b.bracos <= 0) { avisouGuia = true; aviso('Com o motor suspenso não há leme: vire no remo', 3); }
  }
  const pancada = v => soar('pancada', sim.b.x, sim.b.z, clamp(v * .3, .3, 1));

  // ---------- mostradores ----------
  let avT = 0, tremor = 0, preso = 0, avisouVara = false, enrolou = false; const aviso = (t, s = 1.8) => { $('aviso').textContent = t; $('aviso').hidden = false; avT = s; };
  sim.aoBater = (v, x, z) => { if (vida.amarra) return; if (v > 1) sonoro.momento.bateu(); if (v > .6) { homem?.tranco(v); barco.traverse(o => o.userData.povo?.tranco(v * .4)); } soltos.tranco(x, z, v); if (vida.modo === 'vida') vida.V.bater(v); if (tremor < .15) { pancada(v); } tremor = Math.max(tremor, Math.min(.7, v * .12)); };
  let tToque = 0; sim.aoTocar = (v, x, z) => { if (tempo - tToque < .5 || Math.hypot(x - sim.b.x, z - sim.b.z) > 45) return; tToque = tempo; soar('madeira', x, z); if (v > .8) bichos.respingo(x, z, 4, 1.2); };
  const mp = $('mapa').getContext('2d'), fundo = document.createElement('canvas'); fundo.width = NX; fundo.height = NZ;
  function mapa() {
    if (mapaN === null || Math.abs(mapaN - rio.nivel) > .08) { // redesenha quando a água sobe ou desce
      mapaN = rio.nivel; const c = fundo.getContext('2d'), im = c.createImageData(NX, NZ);
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const d = rio.nivel - rio.leito[j * NX + i], k = ((NZ - 1 - j) * NX + NX - 1 - i) * 4, q = d < 0 ? (rio.leito[j * NX + i] < 1 ? [232, 206, 146] : [66, 116, 58]) : d < sim.T.calado ? [214, 150, 84] : d < sim.T.calado + .66 ? [178, 190, 170] : d < 2.5 ? [92, 146, 178] : [28, 88, 146]; im.data.set([...q, 255], k); }
      c.putImageData(im, 0, 0);
    }
    // à esquerda, 1,2 km em volta do barco; à direita, o rio inteiro
    const W = 170, A = mp.canvas.height, V = 1200, b = sim.b, z0 = clamp(b.z - V * .42, 0, LZ - V), px = x => (1 - (x - X0) / LX) * W, pz = z => (1 - (z - z0) / V) * A, H = NZ - 1, nv = vida.modo === 'vida' ? nevoa.imagem() : null, rec = (im, h, x, w) => mp.drawImage(im, 0, (1 - (z0 + V) / LZ) * h, im.width, V / LZ * h, x, 0, w, A);
    mp.clearRect(0, 0, mp.canvas.width, A); mp.save(); mp.beginPath(); mp.rect(0, 0, W, A); mp.clip(); rec(fundo, H, 0, W); if (nv) rec(nv, nv.height, 0, W);
    mp.fillStyle = '#5a3a1c'; for (let i = 0; i < cfg.deriva; i++) { const t = sim.troncos[i]; if (!nv || nevoa.tem(t.x, t.z)) mp.fillRect(px(t.x) - 2, pz(t.z) - 2, 4, 4); }
    vida.mapa(mp, px, pz, (x, z) => !nv || nevoa.tem(x, z)); mp.save(); mp.translate(px(b.x), pz(b.z)); mp.rotate(-b.yaw); mp.beginPath(); mp.moveTo(0, -13); mp.lineTo(8, 9); mp.lineTo(-8, 9); mp.closePath(); mp.fillStyle = '#e0352b'; mp.strokeStyle = '#fff'; mp.lineWidth = 3; mp.stroke(); mp.fill(); mp.restore(); mp.restore();
    const X = 178, w = 52, qx = x => X + (1 - (x - X0) / LX) * w, qz = z => (1 - z / LZ) * A, ponto = (x, z, r, c) => { mp.beginPath(); mp.arc(qx(x), qz(z), r, 0, 7); mp.fillStyle = c; mp.fill(); }; mp.drawImage(fundo, X, 0, w, A); if (nv) mp.drawImage(nv, X, 0, w, A);
    const vai = vida.destinos(); for (const id in VILA) if (id !== 'base') { const v = VILA[id], d = vai.includes(id); if (d || !nv || nevoa.tem(v.x, v.z)) { ponto(v.x, v.z, 5.5, '#2b1a10'); ponto(v.x, v.z, 3.6, d ? '#e0352b' : '#fbf1d8'); } }
    if (vida.campo) { ponto(vida.campo.x, vida.campo.z, 6, '#2b1a10'); ponto(vida.campo.x, vida.campo.z, 4, '#f0b62e'); }
    mp.strokeStyle = '#fbf1d8'; mp.lineWidth = 3; mp.strokeRect(X + 1.5, qz(z0 + V) + 1.5, w - 3, V / LZ * A - 3); ponto(b.x, b.z, 6, '#fff'); ponto(b.x, b.z, 4, '#e0352b');
  }
  // ---------- névoa: o mapa abre onde o barco passa, onde os pilotos passam e em volta de quem já confia em você ----------
  const nevoa = new Nevoa(); let donoNevoa = null; const vistos = new Set(), ACHAR = LUGARES.filter(l => l.d);
  let hudVara = false; function explorar() {
    const V = vida?.modo === 'vida' ? vida.V : null; if (!V) { donoNevoa = null; return; } const s = V.s, b = sim.b;
    if (donoNevoa !== V) { donoNevoa = V; nevoa.ler(s.mapa); if (s.mapa === undefined && (s.t > .5 || s.viagens)) nevoa.faixa(0, 1200); vistos.clear(); nevoa.abrir(b.x, b.z, 90); nevoa.abrir(VILA.porto.x, VILA.porto.z, 130); for (const l in VILA) if (nevoa.tem(VILA[l].x, VILA[l].z)) vistos.add(l); for (const l of ACHAR) if (nevoa.tem(l.x ?? centro(l.z), l.z)) vistos.add(l.n); s.mapa = nevoa.texto(); }
    let novo = nevoa.abrir(b.x, b.z, 90); for (const w of s.equipe) if (isFinite(w.x)) novo = nevoa.abrir(w.x, w.z, 60) || novo; for (const l in VILAS) if (V.nivel(l) > 1) novo = nevoa.abrir(VILA[l].x, VILA[l].z, 230) || novo; if (!novo) return; s.mapa = nevoa.texto();
    for (const l in VILAS) if (!vistos.has(l) && Math.hypot(VILA[l].x - b.x, VILA[l].z - b.z) < 95) { vistos.add(l); aviso(`${VILAS[l].n} entrou no seu mapa`, 4); return; } for (const l of ACHAR) if (!vistos.has(l.n) && Math.hypot((l.x ?? centro(l.z)) - b.x, l.z - b.z) < 90) { vistos.add(l.n); aviso(`${l.n}: ${l.d}`, 5); return; }
  }
  const troca = (id, k) => { const e = $(id); if (e.dataset.i !== k) { e.dataset.i = k; e.innerHTML = ico(k); } };
  function hud(fps) { verComandos(); const tv = !!sim.T.galera; if (tv !== hudVara) { hudVara = tv; for (const e of $('toque').querySelectorAll('[data-r]')) e.innerHTML = `${ico('remo')}${tv ? 'Vara' : 'Remo'}<br>${e.dataset.r > 0 ? 'esq.' : 'dir.'}`; }
    const b = sim.b, [u, v] = rio.corrente(b.x, b.z), s = Math.hypot(u, v), sob = Math.max(0, rio.prof(b.x + Math.sin(b.yaw) * sim.T.L * .87, b.z + Math.cos(b.yaw) * sim.T.L * .87)), CAL = sim.T.calado;
    const fav = s < .15 ? 0 : (u * Math.sin(b.yaw) + v * Math.cos(b.yaw)) / s, rot = `rotate(${vis.ang + vis.giro - Math.atan2(u, v)}rad)`, est = b.toca > 0 || sob < CAL + .1 ? 'perigo' : sob < CAL + .66 ? 'raso' : '';
    $('agulha').style.transform = `${rot} scale(${clamp(.55 + s * .3, .55, 1.1)})`; $('bussola').dataset.e = est; vida.quadro(); const ru = vida.rumo(); $('rumo').hidden = ru === null; if (ru !== null) $('rumo').style.transform = `rotate(${vis.ang + vis.giro - ru}rad)`; if (folha === 'viagem' && fps) vida.viagem();
    if (b.toca > .05 && !vida.amarra) { if (++preso === 12) aviso(sim.T.galera ? `Encalhou: dê ré e segure ${tcl('Q ou E', 'um botão de vara')}, a tripulação empurra` : tcl('Encalhou: dê ré, ou Shift + Q e E na vara', 'Encalhou: dê ré, ou Ré com o remo'), 3.5); } else preso = 0; if (b.helice > .6 && !enrolou) { enrolou = true; aviso(`${sim.rede ? 'Malhadeira' : 'Aguapé'} na hélice: ${sim.T.rema ? (sim.T.suspende === 1 && !b.alto ? tcl('Z suspende o motor, e vá no remo', 'suba o motor e vá no remo') : 'vá no remo') : 'pare o motor'}`, 3); } else if (b.helice < .1) enrolou = false;
    if (folha === 'barco' && fps) verRadio(); if (folha === 'config' && fps) $('toca').textContent = toque.cede ? 'A trilha descansa enquanto o rádio toca' : som?.musica?.nome ? 'Tocando: ' + som.musica.nome : 'As músicas vêm e vão, com silêncio entre elas'; if (folha === 'testes' && fps && document.activeElement?.type !== 'range') verHora(); if (folha === 'tempo') { const c = clima, V = vida.modo === 'vida'; $('data').textContent = V ? `${SEMANA[vida.V.dia][0].toUpperCase()}${SEMANA[vida.V.dia].slice(1)}, ${horas(rel.hora)}` : horas(rel.hora); const d = rel.hora > 5.5 && rel.hora < 18.5, v = c.vento, chuva = rio.nivel - cfg.nivel - rel.nivel;
      troca('i-ceu', c.chuva > .1 ? 'tempo' : c.nuvem > .35 ? 'nuvem' : d ? 'sol' : 'lua'); $('ceu').textContent = c.chuva > .7 ? 'Temporal' : c.chuva > .1 ? 'Chuva' : c.nuvem > .35 ? 'Nublado' : d ? 'Sol' : 'Céu limpo';
      troca('i-vento', v < .1 ? 'vento' : 'seta'); $('i-vento').style.transform = v < .1 ? '' : `rotate(${vis.ang + vis.giro - c.rad}rad)`; $('vento').textContent = v < .1 ? 'Sem vento' : v < .3 ? 'Vento fraco' : v < .7 ? 'Vento médio' : 'Vento forte'; $('vento').title = v < .1 ? '' : 'para ' + VENTOS[Math.round(c.rumo / 45) % 8];
      troca('i-rio', { subindo: 'subindo', baixando: 'descendo' }[c.tendencia] || 'parado'); $('rio').textContent = `Rio ${c.tendencia}${chuva > .04 ? ', +' + chuva.toFixed(1).replace('.', ',') + ' m de chuva' : ''}`; if (V) { troca('i-fase', 'fundo'); $('fase').textContent = FASES[rel.fase].n; const f = rel.festa, p = proximaFesta(vida.V.tt), t = `${ico('festa')}<span><b>${f ? f.n : p?.n || ''}</b><br>${f ? 'Hoje' + onde(f) : p ? quando(p.dias) : ''}${!f && vida.V.dia === 6 ? '. Hoje tem feira no porto' : ''}</span>`; $('festa').hidden = !f && !p; if ($('festa').dataset.t !== t) { $('festa').dataset.t = t; $('festa').innerHTML = t; } } else $('festa').hidden = true; }
    if (tela.painel) { $('vel').textContent = (Math.hypot(b.vx, b.vz) * 3.6).toFixed(0); $('prof').textContent = sob.toFixed(1).replace('.', ','); $('hprof').dataset.e = est; $('cor').textContent = (s * 3.6).toFixed(1).replace('.', ','); $('cormsg').textContent = s < .15 ? 'parada' : fav > .5 ? 'a favor' : fav < -.5 ? 'contra' : 'de lado'; }
    if (fps) explorar(); if (fps) $('fps').textContent = fps + ' fps'; if (tela.mapa) mapa();
  }

  // ---------- laço principal ----------
  const alvo = new T.Vector3(), des = new T.Vector3(); let tempo = 0, quadroN = 9, zPerto = 1e9, ac = 0, qf = 0, tf = 0, lado = 0;
  function obstPerto() {
    const b = sim.b, l = []; const inclui = (ax, az, bx, bz, r, topo, vx, vz) => { const mx = (ax + bx) / 2, mz = (az + bz) / 2, d = Math.hypot(mx - b.x, mz - b.z); if (d > 60) return; const cob = rio.nivel - topo; if (cob > 1.1 || rio.prof(mx, mz) < .05) return; const [u, v] = rio.corrente(mx, mz); l.push({ d, ax, az, bx, bz, r, solido: cob < .1 ? 1 : 0, esp: clamp((Math.hypot(u - vx, v - vz) - .25) * (1 - Math.max(0, cob) / 1.1), 0, 2) }); };
    for (const o of ob.fixos) inclui(o.ax, o.az, o.bx, o.bz, o.r, o.topo, 0, 0); for (const o of casas.fixos) if (!o.casa) inclui(o.ax, o.az, o.bx, o.bz, o.r, o.topo, 0, 0);
    if (rio.nivel > 1) for (const o of sim.perto(b.x, b.z, 14)) if (o.arv) inclui(o.ax, o.az, o.bx, o.bz, o.r, o.topo, 0, 0);
    for (let i = 0; i < cfg.deriva; i++) { const t = sim.troncos[i], s = Math.sin(t.yaw) * t.h, c = Math.cos(t.yaw) * t.h; inclui(t.x - s, t.z - c, t.x + s, t.z + c, t.r, rio.nivel + .1, t.vx, t.vz); }
    if (vida.modo === 'vida') for (const w of vida.equipe.l) if (isFinite(w.x)) { const K = FROTA[w.b], s = Math.sin(w.yaw) * K.meio, c = Math.cos(w.yaw) * K.meio; inclui(w.x - s, w.z - c, w.x + s, w.z + c, K.raio, rio.nivel + .1, w.vx, w.vz); }
    return l.sort((a, b) => a.d - b.d);
  }
  const cFe_ = new T.Color(), cFechado = new T.Color('#8fa19f'), ceuL = agua.mu.uCeu.value.clone(), ceuF = new T.Color('#9fb0b0'), calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function ambiente() { // com sol, tudo igual ao original; as nuvens tiram sol, cor e alcance
    const n = clima.nuvem, q = clima.chuva, f = calmo ? 0 : clima.raio * clima.raio, u = agua.mu, L = noite; L.definir(rel.hora, rel.lua); sol.color.copy(L.sol); ceu.color.copy(L.ceu); sol.intensity = L.solF * (1 - .758 * n); ceu.intensity = L.ceuF * (1 + .167 * n - .3 * q) + f * 1.6;
    cena.fog.color.copy(L.nev).lerp(cFe_.copy(cFechado).multiply(L.luz), n); cena.background.copy(cena.fog.color); cena.fog.near = 110 - 72 * q; cena.fog.far = 230 - 95 * q;
    u.uNevoa.value.copy(cena.fog.color); u.uNev.value.set(cena.fog.near, cena.fog.far); u.uNub.value = n; u.uChuva.value = q; u.uVento.value = clima.vento; u.uCeu.value.copy(ceuL).lerp(ceuF, n);
  }
  let tFum = 0; const FOGAO = { porto: [[19.6, 8.3], [19.4, -17]], sitio: [[18, 1.6]], lago: [[16.4, -6]], boa: [[15, -8], [18.8, 9.6]], sumauma: [[18.4, 7.4], [25.8, -13.2]], barra: [[19.8, 8], [19.6, -18.8], [28, 11]], roca: [[15.6, -7], [17.8, 7]], base: [[17.6, 1.6]] };
  let tEsc = 0, tOleo = 0; const ESCAPE = { batelao: [.75, 1.5, -3.6], linha: [1.1, 3.6, -4.4], recreio: [1.6, 9, -6], balsa: [1.4, 6.5, -14] }, cClara = new T.Color('#dfe3e4'), cPreta = new T.Color('#2f2c2a'), pe = new T.Vector3();
  function escape(dt) { // o motor solta fumaça: rala quando está em ordem, preta quando está cansado
    const K = sim.T, b = sim.b, V = vida.modo === 'vida' ? vida.V : null, f = V ? V.fumo : 0, g = Math.abs(b.gas); bichos.medo = f * g; bichos.sujo = V ? V.s.sujeira : 0; oleo.atualizar(dt); if (!K.E || vida.amarra || b.alto || b.bracos > 0) return;
    const mot = barco.userData.motor, e = ESCAPE[idBarco]; mot ? mot.getWorldPosition(pe) && (pe.y += .35) : e && barco.localToWorld(pe.set(...e)); if ((tEsc -= dt) < 0) { tEsc = .34 - .22 * Math.max(g, f); const gr = K.L > 4 ? 1.5 : .8; if (g > .15 || f > .3) fumaca.soltar(pe.x, pe.y, pe.z, (.11 + .09 * g + .34 * f * (.4 + g)) * gr, cor_.lerpColors(cClara, cPreta, Math.min(1, f * 1.5)), 1 + f * 2.4, b.vx * .25, b.vz * .25); }
    if (f > .1 && g > .1 && (tOleo -= dt) < 0) { tOleo = 1.5 - f; oleo.soltar(b.x - Math.sin(b.yaw) * K.L * 1.1, b.z - Math.cos(b.yaw) * K.L * 1.1); }
  }
  const cor_ = new T.Color();
  const soprar = (g, w) => { const mot = g.userData.motor, e = ESCAPE[w.b]; if (mot) { mot.getWorldPosition(pe); pe.y += .35; } else if (e) g.localToWorld(pe.set(...e)); else return; fumaca.soltar(pe.x, pe.y, pe.z, FROTA[w.b].L > 4 ? .24 : .13, cClara, 1, w.vx * .25, w.vz * .25); };
  function fumegar(dt) { // fogão a lenha das casas
    if ((tFum -= dt) < 0) { tFum = .55; for (const id in FOGAO) { if (id === 'base' && !(vida.modo === 'vida' && vida.V.temObra('casa'))) continue; const v = VILA[id]; if (Math.hypot(v.x - sim.b.x, v.z - sim.b.z) < 95) for (const [a, l] of FOGAO[id]) { const [x, z] = v.mundo(v.terra * a, l); fumaca.soltar(x, 3.9 + 3.6, z, .3, '#ece8de', 4.2); } } }
    escape(dt); fumaca.atualizar(dt, clima.empurrao(tempo));
  }
  const pa = new T.Vector3();
  function remoNaAgua() { // onde a pá ou a vara fura a superfície, para a água responder ali
    const u = agua.su.uRemo.value, q = sim.b.rem, k = q ? (q.t / q.dur - PUXA[0]) / (PUXA[1] - PUXA[0]) : -1; if (k <= 0 || k >= 1) { u.z = 0; return; }
    if (!homem) { u.z = 0; return; } homem.furo(pa, rio.nivel); const v = Math.abs(sim.b.uf), f = q.mao ? Math.min(1, v * .45) : Math.sin(Math.PI * k); u.set(pa.x, pa.z, f * (q.vara ? .35 : 1), -1);
    if (q.mao && v > .9 && (tPa -= H) < 0) { tPa = .16 + .5 / v; bichos.respingo(pa.x, pa.z, 2 + Math.min(4, v | 0), 1 + Math.min(1.6, v * .3)); if (Math.random() < .5) soar('pa', undefined, undefined, Math.min(.9, v * .2)); }
  }
  // tudo que tem casco ou tora por perto, para boia, rede e folha saírem da frente. Os objetos são reaproveitados
  const corpos = [], reserva = []; function juntarCorpos() {
    const b = sim.b; corpos.length = 0; const poe = (x, z, yaw, L, W, vx, vz, dono) => { if (Math.abs(z - b.z) > 150) return; const q = reserva[corpos.length] ||= {}; q.x = x; q.z = z; q.s = Math.sin(yaw); q.c = Math.cos(yaw); q.L = L; q.W = W; q.vx = vx; q.vz = vz; q.eu = dono === b; q.dono = dono; corpos.push(q); };
    poe(b.x, b.z, b.yaw, sim.T.meio, sim.T.raio, b.vx, b.vz, b); for (const w of vida.equipe.l) if (isFinite(w.x)) poe(w.x, w.z, w.yaw, FROTA[w.b].meio, FROTA[w.b].raio, w.vx, w.vz, w); for (const w of vida.equipe.mais) if (w.yaw !== null) poe(w.x, w.z, w.yaw, w.K.meio, w.K.raio, w.vx, w.vz, w);
    for (const q of vida.patio.l.values()) poe(q.x + q.ex, q.z + q.ez, q.yaw, q.K.meio, q.K.raio, q.vx, q.vz, q); for (const c of sim.canoas) poe(c.x, c.z, c.yaw, c.h, c.r, c.vx, c.vz, c); for (let i = 0; i < cfg.deriva; i++) { const t = sim.troncos[i]; poe(t.x, t.z, t.yaw, t.h, t.r, t.vx, t.vz, t); }
  }
  function avancar(dt) {
    const ent = { gas: (tec.has('f') ? 1 : 0) - (tec.has('t') ? 1 : 0), leme: (tec.has('d') ? 1 : 0) - (tec.has('e') ? 1 : 0) };
    const cmd = vida.comando(ent); vida.passo(dt);
    ac = Math.min(ac + dt, H * 4); let ob_ = null; while (ac >= H) { ac -= H; tempo += H; clima.passo(H); verRelogio(); mandarNoRio(); sim.vento = clima.empurrao(tempo); rio.atualizar(H); sim.passo(H / 2, cmd); sim.passo(H / 2, cmd); vida.equipe.passo(H); rio.esteira.passo(H); if (!vida.amarra) rio.esteira.marcar(sim, sim.b.x, sim.b.z, sim.T, sim.b.uf); for (const w of vida.equipe.l) if (isFinite(w.x)) rio.esteira.marcar(w, w.x, w.z, FROTA[w.b], w.fase === 'vai' ? w.v : 0); vida.amarrar(H); ob_ ||= obstPerto(); remoNaAgua(); agua.passo(R, sim, tempo, ob_); }
    casas.atualizar(tempo, rio.nivel); { const p = vida.campo; ponta.visible = !!p; if (p) { ponta.position.set(p.x, rio.nivel + Math.sin(tempo * 1.7) * .06, p.z); ponta.rotation.set(Math.sin(tempo * 1.3) * .07, tempo * .1, Math.cos(tempo * 1.1) * .07); } } ambiente(); vidro.uTempo.value = tempo; vidro.uNivel.value = rio.nivel; vidro.tOnda.value = agua.mu.tSim.value; vidro.uOndaC.value.copy(agua.com.uCentro.value); vidro.uBal.value = 1 + clima.vento * 3; marcas.atualizar(dt, sim.b); miudo.atualizar(alvo.x, alvo.z, Math.max(0, vis.dist - 44) * .8); { const a = 240 + Math.max(0, vis.dist - 44); if ((quadroN = (quadroN + 1) % 10) === 0 || vis.novo || Math.abs(sim.b.z - zPerto) > 60) { zPerto = sim.b.z; for (const g of [chao, mata.g, beira.g]) mostrarPerto(g, sim.b.z, a); rio.foco = sim.b.z; } } juntarCorpos(); boiando.atualizar(dt, sim.b, sim.T, tempo, corpos); bichos.atualizar(dt, sim.b, tempo, clima, rel); criacao.atualizar(dt, sim.b, tempo); sim.rede = pesca.atualizar(dt, sim.b, sim.T, tempo, clima.vento, corpos); fumegar(dt); soltos.atualizar(dt, sim.b, sim.T, tempo, corpos, clima, rel.hora, sim.vento, casas.vilas); achados.atualizar(dt, sim.b, tempo, corpos, vida);
    const b = sim.b, onda = (Math.sin(b.x * .5 + tempo * 1.1) * .022 + Math.sin(b.z * .36 - tempo * 1.4 + b.x * .2) * .028) * (1 + clima.vento * 2.4) * sim.T.balanco, bal = (1 + clima.vento * 2.6) * sim.T.balanco;
    // a proa pode empinar: o casco sobe junto e a popa continua fora d'água
    const K = sim.T, seco = Math.max(0, K.L * .97 * Math.sin(Math.max(0, -b.arf)) + .3 * clamp(b.uf / 4, 0, 1) - Math.max(.1, K.borda - afunda - .16)) + (K.planeio ? .1 * clamp((b.uf - 4) / 4, 0, 1) : 0);
    const O = rio.esteira.balanco(b.x, b.z, b.yaw, K.L, K.W, sim), Ob = K.balanco * (b.toca > .05 ? .2 : 1); // a onda dos outros barcos
    barco.position.set(b.x, rio.nivel + onda + O[0] * Ob + b.toca * .8 + Math.min(Math.abs(b.uf), 6) * .022 / Math.max(1, sim.T.L / 3.75) + seco - afunda, b.z); barco.rotation.set(b.arf + Math.sin(tempo * 1.7) * .012 * bal + O[1] * Ob, b.yaw, b.rolo + Math.sin(tempo * 1.25) * .02 * bal + O[2] * Ob, 'YXZ'); const mot = barco.userData.motor; if (barco.userData.cana) barco.userData.cana.rotation.y = b.leme * .5; if (mot) { mot.rotation.y = b.leme * .56; mot.rotation.x = b.sobe * b.sobe * (3 - 2 * b.sobe) * (K.suspende === 1 ? 1.05 : .62); } barco.updateMatrixWorld(); homem?.atualizar(dt, b, rio); vareiros.atualizar(dt, barco, idBarco, K, b, rio); fundeio.atualizar(dt); rente(dt);
    for (const m of deriva.children) { const { t, f } = m.userData; m.visible = sim.troncos.indexOf(t) < cfg.deriva; const B = rio.esteira.balanco(t.x, t.z, t.yaw, t.h, t.r); m.position.set(t.x, rio.nivel - t.r * .35 + Math.sin(tempo + f) * .03 + B[0] * .8 + Math.max(0, t.r - rio.prof(t.x, t.z)), t.z); m.rotation.set(Math.sin(tempo * .8 + f) * .02 + B[1], t.yaw, Math.sin(tempo * .5 + f) * .15 + B[2] * 1.5, 'YXZ'); }
    vida.equipe.desenhar(dt, tempo, alvo); vida.patio.atualizar(dt, tempo, alvo, sim.vento); dupla.atualizar(dt, tempo); festejar(dt, b, K); const mira = vida.olhar() ?? b.yaw; if (vis.novo) vis.ang = mira; else if (vis.segue || vida.amarra) { const d = Math.atan2(Math.sin(mira - vis.ang), Math.cos(mira - vis.ang)); vis.ang += d * Math.min(1, dt * 1.5); }
    if (vis.segue && arr === null && Math.abs(b.uf) > 1) vis.giro *= 1 - Math.min(1, dt * .5);
    const frente = vis.dist * (vida.amarra ? .16 : .07); des.set(b.x + b.vx * .45 + Math.sin(vis.ang) * frente, rio.nivel, b.z + b.vz * .45 + Math.cos(vis.ang) * frente); vis.novo ? alvo.copy(des) : alvo.lerp(des, Math.min(1, dt * 4)); vis.novo = false;
    const g = vis.ang + vis.giro, el = .86, hor = Math.cos(el) * vis.dist; tremor = Math.max(0, tremor - dt * 1.6); const tr = calmo || !op.tremor ? 0 : tremor;
    cam.position.set(alvo.x - Math.sin(g) * hor + Math.sin(tempo * 71) * tr * .5, alvo.y + Math.sin(el) * vis.dist, alvo.z - Math.cos(g) * hor + Math.cos(tempo * 83) * tr * .5); cam.lookAt(alvo); lado += ((vida.amarra && innerWidth > 760 ? 1 : 0) - lado) * Math.min(1, dt * 4); if (lado > .002) cam.setViewOffset(innerWidth, innerHeight, -218 * lado, 0, innerWidth, innerHeight); else if (cam.view) cam.clearViewOffset(); chuva.atualizar(clima, alvo, tempo); vidro.uAlvo.value.copy(barco.position); vidro.uCasco.value.set(Math.sin(b.yaw), Math.cos(b.yaw), Math.max(.3, K.L - K.W * .4), K.W);
    noite.mirar(sol, alvo);
    if (avT > 0 && (avT -= dt) <= 0) $('aviso').hidden = true; noite.feitas = vida.feitas; noite.holofote = vida.modo === 'vida' && vida.V.tem1('radio'); noite.outros = vida.equipe.lampioes(rio.nivel); noite.atualizar(dt, tempo, cena, barco, K, b, alvo, vida.modo === 'vida' && vida.V.temObra('terreno')); povoar(dt, b); tocar(dt);
  }
  const multidao = new Multidao(cena); let tPovo = 0;
  function povoar(dt, b) { // conta ao povo o que acontece em volta, e desenha todo mundo
    AMB.hora = rel.hora; AMB.chuva = clima.chuva; AMB.vento = clima.vento; AMB.nuvem = clima.nuvem || 0; AMB.bt = sonoro?.festa ? sonoro.bt || 0 : null; AMB.leme = b.leme || 0; AMB.varas = vareiros.t > 0; Object.assign(AMB.barco, { x: b.x, z: b.z, g: barco });
    if ((tPovo -= dt) < 0) { tPovo = .5; AMB.cais = Object.values(casas.vilas).filter(k => k.fila.some(q => q.visible)).map(k => [k.v.x, k.v.z]); AMB.outros = vida.equipe.l.filter(w => isFinite(w.x)).map(w => [w.x, w.z]); let m = 34; AMB.bicho = null; for (const [, d, x, z] of bichos.avistar(b)) if (d < m) { m = d; AMB.bicho = [x, z]; } }
    multidao.atualizar(dt, AMB, cam, alvo);
  }
  const moeda = v => { if (v > 0) soar('moeda'); }, chicote = () => soar('laco');
  vida = criarVida({ bichos, clima, nevoa: p => { nevoa.abrir(p.x, p.z, 45); }, marco, escurecer: faz => { $('noite').classList.add('foi'); setTimeout(() => { faz(); $('noite').classList.remove('foi'); }, 720); }, aoTrocarModo, chicote, fumaca: soprar, obra: () => soar('martelo'), dormir: () => { $('noite').classList.add('foi'); setTimeout(() => $('noite').classList.remove('foi'), 1300); clima.t = 1e3; }, falhou: () => { soar('falha'); const m = barco.userData.motor; if (m) m.getWorldPosition(pe); else barco.localToWorld(pe.set(0, 1.5, -sim.T.L * .7)); for (let i = 0; i < 4; i++) fumaca.soltar(pe.x, pe.y + .3, pe.z, .3, '#2f2c2a', 2.6); }, sim, rio, casas, aviso, embarcar: id => embarcar(id, true), caber, vis, ler, guardar, moeda, partiu, fechar: () => { abrirMenu(false); $('aviso').hidden = true; avT = 0; }, antes, partidas: () => partidas.abrir(), barco: () => idBarco, grupo: () => barco, afundar: v => { if (Math.abs(v - afunda) > .02) mapaN = null; afunda = v; } });
  const soltos = new Soltos(rio, sim, { soar, anel: (x, z, r, d) => bichos.anel(x, z, r, d), respingo: (x, z, n, v) => bichos.respingo(x, z, n, v), peixe: (x, z) => { const p = bichos.peixes.find(p => p.t > 2); if (p) Object.assign(p, { x, z, a: Math.random() * 6.28, t: 0, s: 0, h: .35 }); }, pingo: (x, z, r, f, l) => agua.pingo(x, z, r, f, l) }); cena.add(soltos.g); const achados = new Achados(rio, sim, { soar, aviso, pesar: () => { vida.pesar(); vida.salvar(); }, anel: (x, z, r, d) => bichos.anel(x, z, r, d), respingo: (x, z, n, v) => bichos.respingo(x, z, n, v) }); cena.add(achados.g); vida.patio.redes = pesca.flut; cena.add(vida.cordame.g, vida.equipe.g, vida.patio.g); const festa = new Festa(rio, casas, vida.equipe); festa.estouro = (x, z) => soar('fogos', x, z); cena.add(festa.g);
  criarPesca({ rio, sim, rel, vida, aviso }); const dupla = criarDupla({ rio, sim, rel, vida, aviso, vis, cena, grupo: () => barco, bichos, pescaria: pesca, soar });
  const bateFesta = q => { if (vida.amarra) return; const K = sim.T, m = K.m * cfg.massa; sim.colidir(sim.b, K.meio, K.raio, m, K.I * cfg.massa, { x: q.x, z: q.z, yaw: q.yaw, vx: q.vx, vz: q.vz, w: 0, h: q.K.meio, r: q.K.raio, m: q.K.m * 6 }, q.K.m * 6 * q.K.meio ** 2 / 3); };
  function festejar(dt, b, K) { // o barco do jogador também sai enfeitado
    const f = vida.modo === 'vida' ? rel.festa : null, u = barco.userData; if (u.festa !== (f?.id || '')) { u.festa = f?.id || ''; u.fitas?.removeFromParent(); u.fitas?.geometry.dispose(); u.fitas = f ? fitas(barco, K, f.cores) : null; }
    if (festa.atualizar(dt, tempo, f, { x: b.x, z: b.z, L: K.L, W: K.W }, bateFesta) && !vida.amarra && vida.V.acompanhar(dt)) { aviso('Você acompanhou São Pedro: as comunidades confiam mais em você', 6); soar('sino', b.x, b.z); }
  }
  // ---------- rádio de bordo ----------
  const sonoro = new Sonoro({ op, guardar: () => { guardarOp(); verRadio(); }, som: () => som, vida, sim, noite, casas, bichos, barco: () => barco, id: () => idBarco, ligar: () => { ligarSom(); if (mudo) { mudo = false; guardar('wakalaki-mudo', false); verOp(); } }, aviso, calmo });
  for (const k in ESTACOES) { const q = document.createElement('button'); q.textContent = ESTACOES[k].n; q.dataset.e = k; q.onclick = () => sonoro.trocar(k); $('estacoes').append(q); } $('r-liga').onclick = () => sonoro.ligar(); $('r-festa').onclick = () => { sonoro.festejar(); verRadio(); };
  function verRadio() {
    const on = sonoro.toca, n = sonoro.salao ? sonoro.naoDa() : ''; $('radio').hidden = !sonoro.tem; $('r-liga').textContent = on ? 'Desligar o rádio' : 'Ligar o rádio'; $('r-liga').ariaPressed = on; for (const q of $('estacoes').children) q.ariaPressed = on && q.dataset.e === op.estacao; $('r-festa').hidden = !sonoro.salao; $('r-festa').textContent = sonoro.festa ? 'Acabar a festa' : 'Festa a bordo'; $('r-festa').ariaPressed = sonoro.festa; $('r-festa').disabled = !!n && !sonoro.festa;
    const m = som?.radio?.tocando?.('bordo'); $('r-toca').textContent = n && !sonoro.festa ? n + '.' : !on ? 'Seis estações, com música o dia inteiro.' : mudo ? 'O som do jogo está desligado.' : m === 'sintonizando' || !m ? 'Procurando a estação' : 'Tocando: ' + m;
  }
  const cq = { ini: 0, q: 0 };
  function quadro(ms) {
    const dt = Math.min((ms - (tf || ms)) / 1000, .1); tf = ms; if (window.pausa) return; avancar(dt); R.render(cena, cam); let f = 0; cq.q++; if (ms - cq.ini > 500) { f = Math.round(cq.q * 1000 / (ms - cq.ini)); medir(f, (ms - cq.ini) / 1000); cq.ini = ms; cq.q = 0; } if (qf++ % 4 === 0 || f) hud(f);
  }
  const vareiros = new Vareiros(), fundeio = new Fundeio(cena, { sim, rio, cordame: vida.cordame, grupo: () => barco, soar, respingo: (x, z, n, v) => bichos.respingo(x, z, n, v) });
  aplicar(); rio.nivel = rio.alvo; rio.resolver(); embarcar(FROTA[antes.barco] ? antes.barco : FROTA[ler('wakalaki-barco')] ? ler('wakalaki-barco') : 'rabeta', true); ir(LUGARES[0]); if (antes.b && typeof antes.b.x === 'number') sim.por(antes.b.x, antes.b.z, antes.b.yaw);
  $('vida-ir').onclick = () => { ligarSom(); vida.comecar(); }; $('livre-ir').onclick = () => { ligarSom(); vida.livre(); $('tela').focus(); }; addEventListener('pagehide', () => vida.salvar());
  if (antes.vida) vida.comecar(); else if (antes.modo === 'livre') vida.livre();
  window.claude?.hot?.snapshot?.(() => (vida.salvar(), { modo: vida.modo, vida: vida.estado(), barco: vida.modo === 'vida' ? ler('wakalaki-barco') : idBarco, clima: clima.estado(), cfg, b: { x: sim.b.x, z: sim.b.z, yaw: sim.b.yaw } }));
  avancar(H); miudo.atualizar(alvo.x, alvo.z, 60); R.compile(cena, cam); R.render(cena, cam); $('carga').hidden = true; window.jogo = { sonoro, op, noite, caderno: CADERNO, soltos, achados, rel, calendario, lugares: VILAS, nevoa, explorar, festa, bichos, boiando, miudo, pesca, criacao, fumaca, som: () => som, vida, casas, FROTA, embarcar, clima, rio, sim, agua, vis, tec, vareiros, fundeio, multidao, avancar, hud, ir, R, cena, cam, aplicar, livro: livro = criarLivro({ R, vida, rel, bichos, tec, idBarco: () => idBarco }), penas, partidas: partidas = criarPartidas({ alfa, vida, ler, guardar, aviso, mini: id => livro.mini(id), aoEntrar: () => { abrirMenu(false); ligarSom(); } }) }; penas.pintar(); // para testes no console
  if (!window.semLaco) R.setAnimationLoop(quadro);
}
const h = window.claude?.hot; requestAnimationFrame(() => setTimeout(() => h?.ready ? h.ready(iniciar) : iniciar(h?.data ?? {}), 30));
