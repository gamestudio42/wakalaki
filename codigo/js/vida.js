// Liga a economia ao rio: encostar, painel do lugar, menu Viagem e o rumo do próximo destino.
import { Vida, VILAS, CARGAS, BARCOS, LITRO, NIVEIS, FRETE_MIN, dist, reais, lugar, OBRAS, GUARDA, PRATOS, EFEITOS, PILOTOS, PARADAS, FRESCO, CARONA, ENTREGA, MELHORIAS, HORA } from './economia.js';
import { CRESCE, FRIO, MUTIROES } from './progresso.js';
import { Equipe } from './equipe.js';
import { VILA, LARG, kmEm } from './vilas.js';
import { Bordo } from './casario.js';
import { Cordame } from './cordas.js';
import { Vector3 } from 'three';
import { FROTA } from './frota.js';
import { Rota } from './rota.js';
import { Patio } from './patio.js';
import { Caminhos, MAX, metros } from './caminhos.js';
import { centro, clamp, smooth } from './rio.js';

const $ = i => document.getElementById(i), num = (v, d = 0) => v.toFixed(d).replace('.', ',');

export function criarVida(J) { // J: sim, rio, casas, aviso, embarcar, vis, ler, guardar, moeda, antes
  const { sim, rio } = J, bordo = new Bordo(), cordame = new Cordame(); let modo = '', V = null, cam = null, perto = null, amarra = null, aba = 'gente', recibo = [], tg = 0, ultimaTecla = false, reiniciar = 0;
  const salvar = () => { if (modo === 'vida') J.guardar('wakalaki-vida', { modo, s: V.s, b: { x: sim.b.x, z: sim.b.z, yaw: sim.b.yaw } }); };
  const salva = () => J.ler('wakalaki-vida');

  // ---------- peso no casco ----------
  function pesar() {
    const K = FROTA[V ? V.s.barco : J.barco()]; if (modo !== 'vida') { bordo.g.removeFromParent(); J.afundar(0); return; }
    const p = V.peso(), af = clamp(p / (1000 * K.L * K.W * 2.9), 0, K.calado * .55), k = 1 + p / K.m;
    sim.T = { ...K, m: K.m * k, I: K.I * k, calado: K.calado + af, q: K.q * (1 + .5 * af / K.calado) }; J.afundar(af); fator();
    J.grupo().add(bordo.g); bordo.mostrar(V.s.barco, V.s.carga, V.s.fretes.reduce((n, f) => n + f.q, 0), V.aBordo(), V.B.cap, V.s.melhor?.[V.s.barco]);
  }

  // motor cansado empurra menos e engasga; casco furado pesa. Nunca para de vez
  let tFalha = 0; function fator() { if (modo !== 'vida') return; const K = FROTA[V.s.barco]; sim.T.E = K.E * V.forcaMotor * (V.tem1('motor') ? 1.15 : 1); sim.T.rema = K.rema * V.animo; sim.T.vara = K.vara * V.animo; if (sim.T.q0 === undefined) sim.T.q0 = sim.T.q; sim.T.q = sim.T.q0 * V.pesoCasco; }
  // ---------- barcos parados ----------
  const LAR = { montaria: 'sitio', rabeta: 'porto', voadeira: 'porto', batelao: 'porto', linha: 'boa', recreio: 'sumauma', balsa: 'barra' }, NOPIER = ['montaria', 'rabeta', 'voadeira', 'batelao'];
  const patio = new Patio(sim, rio, () => { if (rota) rota.chave = ''; }); let parados = null; // passeio livre: { barco: lugar }
  function verPatio() {
    if (modo === 'vida') { const l = {}; for (const id of V.s.meus) if (id !== V.s.barco && !V.pilotoDe(id) && !(V.patio === 'base' && NOPIER.includes(id))) l[id] = V.patio; patio.arrumar(l, FROTA[V.s.barco]); return; } if (modo !== 'livre') { patio.arrumar({}); return; }
    const eu = J.barco(); if (!parados) { const g = J.ler('wakalaki-parados') || {}; parados = {}; for (const id in LAR) parados[id] = VILA[g[id]] && g[id] !== 'base' ? g[id] : LAR[id]; }
    if (parados[eu]) { const vago = parados[eu]; delete parados[eu]; for (const id in LAR) if (id !== eu && !parados[id]) parados[id] = vago; } for (const id in LAR) if (id !== eu && !parados[id]) parados[id] = LAR[id];
    for (const id of patio.arrumar(parados, FROTA[eu])) { for (const o of [LAR[id], 'porto', 'barra', 'boa', 'sumauma']) if (patio.cabe(o, id)) { parados[id] = o; break; } } patio.arrumar(parados); J.guardar('wakalaki-parados', parados);
  }
  function navegar(id) { // passeio livre: deixa este barco amarrado aqui e sai no outro
    const onde = amarra?.id, eu = J.barco(); if (!onde || parados[id] !== onde || eu === id) return; const novo = { ...parados, [eu]: onde }; delete novo[id]; patio.arrumar(Object.fromEntries(Object.entries(novo).filter(([k]) => k !== eu)), FROTA[id]);
    const cabe = patio.cabe(onde, eu); patio.arrumar(parados, FROTA[eu]); if (!cabe) { J.aviso(`Não cabe deixar ${artigo(eu)} parado aqui`, 3); return; }
    parados = novo; noEscuro(() => { J.embarcar(id); pesar(); verPatio(); atracar(onde); J.aviso(`Agora você navega de ${FROTA[id].nome.toLowerCase()}`, 3); pintarLivre(); if (ultimaTecla) $('soltar').focus({ preventScroll: true }); });
  }
  let trocando = false, vez = 0; const noEscuro = faz => { const n = ++vez, onde = amarra?.id; trocando = true; J.escurecer(() => { if (n !== vez) return; trocando = false; if (amarra?.id === onde) faz(); }); }; // mudar de modo no meio do escuro desiste da troca
  const desistir = () => { vez++; trocando = false; };
  const artigo = id => `${['batelao', 'linha', 'recreio', 'balsa'].includes(id) ? 'o' : 'a'} ${FROTA[id].nome.toLowerCase()}`;
  function atracar(id) { const p = pose(id); amarra = { id, ...p, t: 1, dy: 0, x0: p.x, z0: p.z, y0: p.yaw }; for (const c of cabos) c.soltar(); lancar(); J.vis.novo = true; }
  function pintarLivre() {
    if (!amarra || modo === 'vida') return; const l = amarra.id, eu = J.barco(), aqui = Object.keys(LAR).filter(k => parados[k] === l), fora = Object.keys(LAR).filter(k => parados[k] && parados[k] !== l);
    $('praca-topo').innerHTML = `<div><h2>${l === 'base' ? 'Terreno em frente ao porto' : VILAS[l].n}</h2><small>Você está ${eu === 'balsa' ? 'no' : ['batelao', 'linha', 'recreio'].includes(eu) ? 'no' : 'na'} ${FROTA[eu].nome.toLowerCase()}</small></div>`; $('praca-abas').innerHTML = '';
    $('praca-corpo').innerHTML = `<h3>Barcos parados aqui</h3>${aqui.length ? `<ul>${aqui.map(k => `<li><div><b>${FROTA[k].nome}</b><small>${(matchMedia('(pointer:coarse)').matches && FROTA[k].toque || FROTA[k].sobre)}</small></div>${bt(`navegar:${k}`, 'Navegar', 0, 'sim')}</li>`).join('')}</ul><p>O seu fica amarrado aqui até você voltar.</p>` : '<p>Nenhum por enquanto.</p>'}<h3>No resto do rio</h3><ul>${fora.map(k => `<li><div><b>${FROTA[k].nome}</b></div><small>${VILAS[parados[k]].n}</small></li>`).join('')}</ul>`;
  }
  const verBase = () => (verPatio(), modo === 'vida') ? J.casas.base(k => V.temObra(k), V.s.meus.filter(id => !V.pilotoDe(id)), V.s.barco, V.temObra('terreno') ? 'Sua base' : 'Vende-se', V.etapas) : J.casas.base(() => false, [], '', 'Vende-se');

  const arte = l => { const m = modo === 'vida' && V.vila(l).mostra; return m && m.ate > V.s.t ? MUTIROES[m.id]?.arte || '' : ''; };
  const feitas = (l, k) => modo === 'vida' && (k === 'luz' ? arte(l) === 'luz' : V.temNa(l, k));
  const verVilas = () => { for (const l in CRESCE) { const v = modo === 'vida' ? V.vila(l) : { feitas: [], faz: null }; J.casas.vilas[l].crescerPara(v.feitas, v.faz ? { [v.faz.id]: v.faz.ate - V.s.t > CRESCE[l].find(o => o.id === v.faz.id).dias * 12 ? 2 : 1 } : {}, arte(l)); } };
  function lerAno() { if (V.s.lerAno && amarra?.t >= 1 && !$('praca').hidden && !trocando && window.anoQuePassou?.()) { V.s.lerAno = false; salvar(); } }
  let recado = '', tRecado = 0; function verRecados() { recado = ''; if (!V.recados?.length || performance.now() < tRecado) return 0; tRecado = performance.now() + 4000; const r = V.recados.splice(0, 1); /* um aviso por vez */ for (const { novo: a, feito: b, fim: c, entrega: d, faltou: e, acabou: f, proposta: g, v } of r) { if (g) { J.aviso(recado = `${VILAS[g.l].n} tem uma proposta de contrato, na aba Vila`, 4); continue; } if (d || e || f) { const c = d || e || f, n = VILAS[c.l].n, q = CARGAS[c.k].n.toLowerCase(); J.aviso(recado = d ? `${n}: entrega ${c.i + 1} de ${c.n} do contrato feita` : e ? `${n} ficou sem ${q}: mais uma falta encerra o contrato` : c.faltas > 1 ? `${n} encerrou o contrato de ${q}` : v ? `${n}: contrato cumprido. +${reais(v)}` : `${n}: contrato encerrado, sem prêmio por causa da falta`, 5); if (v) J.moeda(v); continue; } const m = a || b || c, T = MUTIROES[m.id], n = VILAS[m.l].n; J.aviso(recado = a ? `${n} pede ajuda: ${T.n.toLowerCase()}` : b ? `${n}: ${T.fim[0].toLowerCase()}${T.fim.slice(1)}. +${reais(m.premio)}` : `${n}: passou o prazo de ${T.n.toLowerCase()}`, 5); if (b) J.moeda(m.premio); } return r.length; }
  function olharVilas() { const y0 = V.s.ano?.y, l = V.andarVilas(), n = V.novas || []; V.novas = []; if (y0 !== undefined && V.s.lerAno && V.s.ano.y !== y0) J.aviso('Virou o ano no rio. O almanaque conta como foi', 5); if (verRecados()) { verVilas(); salvar(); if (amarra && !$('praca').hidden) pintar(); } lerAno(); if (n.length && !l.length) J.aviso(`${VILAS[n[0].l].n}: começou a obra, ${n[0].o.n.toLowerCase()}`, 4); if (l.length) { J.aviso(`${VILAS[l[0].l].n} cresceu: ${l[0].o.n.toLowerCase()}`, 5); J.moeda(1); salvar(); } verVilas(); if ((l.length || n.length) && amarra && !$('praca').hidden) pintar(); return l; }

  // ---------- encostar e soltar ----------
  const frouxo = () => Math.hypot(sim.b.vx, sim.b.vz);
  function procurar() {
    perto = null; if (!modo || amarra) return; const b = sim.b, K = sim.T;
    for (const id in VILA) { const v = VILA[id], [a, l] = v.local(b.x, b.z); if (Math.abs(l) > v.h + K.L + 4 || Math.abs(a) > LARG + K.L + 6) continue; const s = Math.sin(b.yaw), c = Math.cos(b.yaw); let d = 1e9; for (let f = -1; f <= 1; f += .25) { const [x, z] = v.local(b.x + s * f * K.meio, b.z + c * f * K.meio); d = Math.min(d, Math.hypot(Math.max(0, Math.abs(x) - LARG), Math.max(0, Math.abs(z) - v.h)) - K.raio); } if (d < 5) perto = id; }
  }
  function pose(id) { // encostado no flutuante; nas pontas do trecho, já de proa para a saída
    const v = VILA[id], b = sim.b, K = sim.T, [, l] = v.local(b.x, b.z), reto = id === 'porto' || id === 'base' || id !== 'boa' && Math.cos(b.yaw - v.yaw) >= 0, folga = Math.max(0, v.h - K.L * .6); const yaw = v.yaw, p0 = LARG + K.W + .25, l0 = clamp(l, -folga, folga); let m = null;
    for (let a = p0; a < p0 + 9; a += .5) for (const q of [l0, 0, folga, -folga]) { const [x, z] = v.mundo(-v.terra * a, q); if (rio.prof(x, z) <= K.calado + .15 && a < p0 + 8.5) continue; m ||= { x, z }; if (patio.livre(x, z, yaw, K)) return { x, z, yaw: yaw + (reto ? 0 : Math.PI) }; } // desvia dos barcos parados
    return { ...m, yaw: v.yaw + (reto ? 0 : Math.PI) };
  }
  // ---------- cordas ----------
  let cabos = [], laco = null, mira = null;
  const noBarco = (f, id) => p => { const K = sim.T, v = VILA[id], l = -v.terra * (Math.cos(sim.b.yaw - v.yaw) >= 0 ? 1 : -1); return J.grupo().localToWorld(p.set(-l * K.W * .5, K.borda * .95 + (f > 0 ? K.borda * .35 : 0), f * K.L * .74)); };
  const cabeco = (id, z) => p => { const k = J.casas.vilas[id], v = k.v; return k.flut.localToWorld(p.set(-v.terra * 2.1, 1.02, z * (v.h - .35))); };
  const popa = p => J.grupo().localToWorld(p.set(0, sim.T.borda * .9, -sim.T.L * .92));
  const naTora = q => p => { const t = q.t, h = t.h * .9 * q.p; return p.set(t.x + Math.sin(t.yaw) * h, Math.max(rio.nivel, rio.chao(t.x, t.z)) + t.r * .8, t.z + Math.cos(t.yaw) * h); };
  function lancar() { if (amarra.t === 1) { const g = J.grupo(); g.position.set(amarra.x, rio.nivel, amarra.z); g.rotation.set(0, amarra.yaw, 0); g.updateMatrixWorld(); cordame.limpar(); } /* já amarrado: a corda nasce no lugar certo */ const id = amarra.id, reto = Math.cos(amarra.yaw - VILA[id].yaw) >= 0 ? 1 : -1; cabos = [1, -1].map(f => cordame.jogar(noBarco(f, id), cabeco(id, f * reto), 1.06)); cabos[1].t = -.35; J.chicote(); }
  function largarTora() { if (!laco) return; laco.c.soltar(); laco = null; sim.reboque = null; }
  function lacar() { // G: joga o laço no tronco mais perto, ou solta o que vem a reboque
    if (laco) { largarTora(); J.aviso('Tronco solto'); return; } if (amarra || !mira) { if (!amarra) J.aviso('Chegue devagar perto de um tronco à deriva'); return; }
    const q = { ...mira, L: 1e3 }; laco = { q, c: cordame.jogar(popa, naTora(q), 1.01) }; J.chicote();
  }
  const pt = new Vector3();
  function verCordas(dt) {
    cordame.passo(dt, rio.nivel); mira = null; const b = sim.b;
    if (laco) { if (laco.c.presa && !sim.reboque) { popa(pt); const e = naTora(laco.q)(new Vector3()); laco.q.L = Math.max(sim.T.W + laco.q.t.h * .3 + 2.6, Math.min(8, Math.hypot(pt.x - e.x, pt.z - e.z))); sim.reboque = laco.q; J.aviso('Laçou! Leve o tronco até um flutuante. G solta', 3.5); } else if (sim.reboque && sim.reboque.d > sim.reboque.L + 6) { J.aviso('A corda arrebentou'); largarTora(); } return; }
    if (amarra || Math.hypot(b.vx, b.vz) > 3.4) return; popa(pt); let m = 9; for (let i = 0; i < sim.cfg.deriva; i++) { const t = sim.troncos[i]; for (const p of [-1, 1]) { const d = Math.hypot(t.x + Math.sin(t.yaw) * t.h * p - pt.x, t.z + Math.cos(t.yaw) * t.h * p - pt.z); if (d < m) { m = d; mira = { t, p }; } } }
  }

  const v0 = id => id === 'base' && !(V && modo === 'vida' && V.temObra('terreno')) ? 'Terreno à venda' : lugar(id).n;
  function encostar(id, ja) {
    const p = pose(id), b = sim.b; amarra = { id, ...p, t: ja ? 1 : 0, espera: ja ? 0 : .5, x0: b.x, z0: b.z, y0: b.yaw, dy: Math.atan2(Math.sin(p.yaw - b.yaw), Math.cos(p.yaw - b.yaw)) }; if (ja) { sim.por(p.x, p.z, p.yaw); amarra.x0 = p.x; amarra.z0 = p.z; amarra.y0 = p.yaw; amarra.dy = 0; J.vis.novo = true; }
    J.fechar(); b.rem = null; b.gas = 0; perto = null; const tora = laco && sim.reboque?.t; largarTora(); for (const c of cabos) c.soltar(); lancar();
    if (modo !== 'vida') { amarra.abre = 1.5; return; }
    cam.chegar(id, b.x, b.z, V.s.barco); nomeNovo = null; const antes = V.s.conf[id]; recibo = V.chegar(id); if (recibo.some(x => x.v)) J.marco('chegada'); if (V.agora?.festa?.lugar === id) J.marco('festa'); if (tora) { recibo.push(V.tronco(tora.m)); sim.soltar(tora, 40); } aba = id === 'base' ? 'base' : 'gente'; if (id !== 'base' && V.nivel(id) > NIVEIS.filter(([m]) => antes >= m).length - 1) J.aviso(`${VILAS[id].n}: ${NIVEIS[V.nivel(id)][1].toLowerCase()}`, 3);
    pesar(); if (ja) mostrar(); else amarra.abre = 1.5; salvar();
  }
  function mostrar() { if (modo !== 'vida') { $('praca-corpo').scrollTop = 0; $('praca').hidden = false; pintarLivre(); if (ultimaTecla) $('soltar').focus({ preventScroll: true }); return; } if (recibo.length) J.moeda(recibo.reduce((n, r) => n + r.v, 0)); abrir(); }
  function soltar() {
    if (!amarra || trocando) return; if (modo === 'vida') cam.sair(amarra.id); const v = VILA[amarra.id], b = sim.b; amarra = null; b.vx = -v.terra * v.c * .7; b.vz = v.terra * v.s * .7; b.r = 0; for (const c of cabos) c.soltar(); cabos = []; J.chicote(); if (modo !== 'vida') { $('praca').hidden = true; $('tela').focus({ preventScroll: true }); return; }
    if (V.s.gente.some(p => p.saude === 'paciente')) J.marco('travessia'); V.partir(); recibo = []; $('praca').hidden = true; $('tela').focus({ preventScroll: true }); pesar(); salvar();
    const sg = cam.seguindo; if (sg) { avisarAgua(sg, `Seguindo ${sg.nome}`); return; } const d = destino(); if (d) J.aviso(`Rumo a ${VILAS[d].n}${VILAS[d].km > v.km ? ', rio abaixo' : ', rio acima'}`, 3);
  }
  function amarrar(dt) { // depois da física: segura o barco no lugar
    if (!amarra) return; const b = sim.b, m = amarra; if (m.abre > 0 && (m.abre -= dt) <= 0) mostrar(); if (m.espera > 0) { m.espera -= dt; b.vx *= .97; b.vz *= .97; m.x0 = b.x; m.z0 = b.z; m.dy = Math.atan2(Math.sin(m.yaw - b.yaw), Math.cos(m.yaw - b.yaw)); m.y0 = b.yaw; return; } m.t = Math.min(1, m.t + dt / (1.1 + Math.abs(m.dy) * 1.1)); const k = smooth(0, 1, m.t); b.x = m.x0 + (m.x - m.x0) * k; b.z = m.z0 + (m.z - m.z0) * k; b.yaw = m.y0 + m.dy * k; b.vx = b.vz = b.r = 0; b.uf = b.ul = 0; if (m.t >= 1) { m.x0 = m.x; m.z0 = m.z; m.y0 = m.y0 + m.dy; m.dy = 0; b.yaw = m.y0; }
  }
  const olhar = () => { if (!amarra) return null; const v = VILA[amarra.id]; return Math.atan2(v.terra * v.c, -v.terra * v.s) + v.terra * .35; };
  function engasga(ent) { const t = V.s.t * 60; if (t > tFalha || tFalha - t > 9) { tFalha = t + 1.2 + Math.random() * 5 * (1.2 - V.falha); J.falhou(); engasga.fim = t + .25 + V.falha * .3; } return t < (engasga.fim || 0) && engasga.fim - t < 2 ? { ...ent, gas: ent.gas * .1 } : ent; }
  const comando = ent => amarra ? { gas: 0, leme: 0 } : modo === 'vida' && V.B.tanque && V.litros <= 0 ? { gas: 0, leme: ent.leme } : modo === 'vida' && V.falha > 0 && ent.gas > 0 ? engasga(ent) : ent;
  function passo(dt) { verCordas(dt); if (modo !== 'vida') return; const a = V.passo(dt, sim.b.gas, { toca: sim.b.toca, mato: sim.b.helice }); if (V.s.onde === null) { fator(); if (!amarra) cam.passar(sim.b.x, sim.b.z, rio.nivel); } if (a) J.aviso(a === 'Acabou a gasolina' ? (sim.T.rema ? 'Acabou a gasolina: vá no remo, ou R chama reboque' : 'Acabou a gasolina: R chama reboque') : a, 4); if ((tObra += dt) > 1.5) { tObra = 0; olharVilas(); if (Object.keys(V.fazendo).length) olharObras(); } if ((tg += dt) > 15) { tg = 0; salvar(); } }
  let pedeReboque = 0; function rebocar() { if (amarra) return; if (pedeReboque < performance.now()) { pedeReboque = performance.now() + 5000; J.aviso(`Reboque até ${lugar(V.paraOnde).n}: ${reais(V.custoReboque)}. Peça de novo para confirmar`, 5); return; } pedeReboque = 0; cam.largar(); const onde = V.paraOnde, v = V.rebocar(); J.aviso(`Rebocado até ${lugar(onde).n}: ${reais(v)}`, 3.5); encostar(onde, true); }

  // ---------- caminhos guardados ----------
  let nomeNovo = null, pedeApagar = {}; const nivelR = n => `${n < 0 ? '-' : ''}${num(Math.abs(n), 1)} m`;
  const avisarAgua = (r, t) => { const d = cam.baixou(r, rio.nivel); J.aviso(d ? `${t}. O rio está ${num(d, 1)} m mais baixo que naquele dia: olho no fundo` : t, d ? 5 : 3); };
  const nomePadrao = f => `${lugar(f.de).curto || lugar(f.de).n} a ${lugar(f.para).curto || lugar(f.para).n}`;
  function guardarCaminho() { // na aba do lugar, logo depois de uma viagem
    const f = V.s.feito; if (!f) return ''; if (V.s.rotas.length >= MAX) return `<h3>Caminho desta viagem</h3><p>Já são ${MAX} caminhos guardados. Para guardar este, apague um na folha Viagem.</p>`;
    return `<h3>Caminho desta viagem</h3><p>Guarde para a bússola mostrar de novo: ${num(metros(f.p) / 1000, 1)} km.</p><div class="end"><input type="text" id="nome-caminho" maxlength="32" autocomplete="off" aria-label="Nome do caminho" value="${(nomeNovo ?? nomePadrao(f)).replace(/[<>&"]/g, '')}"><button data-a="caminho">Guardar</button></div>`;
  }
  function verCaminhos() { // na folha Viagem
    const l = V.s.rotas; if (!l.length) return ''; const sg = V.s.segue?.id;
    return `<h2>Caminhos guardados</h2>${l.map(r => { const d = cam.baixou(r, rio.nivel); return `<p class="caminho"><b>${r.nome}</b><br>${num(metros(r.p) / 1000, 1)} km, de ${FROTA[r.barco]?.nome.toLowerCase() || 'barco'}, com o rio em ${nivelR(r.n)}${d ? `<br><b class="baixo">Hoje está ${num(d, 1)} m mais baixo</b>` : ''}</p><div class="fila"><button data-v="${sg === r.id ? 'parar' : 'seguir'}:${r.id}" aria-pressed="${sg === r.id}">${sg === r.id ? 'Parar de seguir' : 'Seguir'}</button><button data-v="apagar:${r.id}">${pedeApagar.id === r.id && pedeApagar.ate > performance.now() ? 'Toque de novo para apagar' : 'Apagar'}</button></div>`; }).join('')}`;
  }
  function cliqueCaminho(a, id) {
    const r = cam.rota(id); if (!r) return; if (a === 'seguir') { cam.seguir(id, sim.b.x, sim.b.z); avisarAgua(r, `Seguindo ${r.nome}`); } if (a === 'parar') cam.parar();
    if (a === 'apagar') { if (pedeApagar.id === id && pedeApagar.ate > performance.now()) { cam.apagar(id); pedeApagar = {}; if (amarra) pintar(); } else pedeApagar = { id, ate: performance.now() + 4000 }; } salvar();
  }
  $('praca').addEventListener('input', e => { if (e.target.id === 'nome-caminho') nomeNovo = e.target.value; });
  $('praca').addEventListener('keydown', e => { if (e.target.id !== 'nome-caminho') return; if (e.code === 'Enter') { e.preventDefault(); $('praca').querySelector('[data-a="caminho"]').click(); } if (e.code === 'Escape') e.target.blur(); if (e.code !== 'Tab') e.stopPropagation(); });

  // ---------- para onde ir ----------
  function destino() { if (!V) return null; const l = [...V.s.gente, ...V.s.volumes, ...V.s.fretes].map(p => p.para); if (!l.length) return null; const m = V.s.onde ? lugar(V.s.onde).km : kmAqui(); return l.sort((a, b) => Math.abs(VILAS[a].km - m) - Math.abs(VILAS[b].km - m))[0]; }
  const kmAqui = () => kmEm(sim.b.x, sim.b.z);
  const rota = new Rota(sim);
  let semCaminho = ''; function rumo() { // direção no mundo, pelo caminho que este barco consegue fazer
    if (modo === 'vida' && !amarra) { const c = cam.rumo(sim.b.x, sim.b.z); if (c === 'fim') { J.aviso(`Fim do caminho: ${cam.seguindo.nome}`, 3); cam.parar(); } else if (c !== null) return c; }
    const id = modo === 'vida' && !amarra && destino(); if (!id) return null; const v = VILA[id], [x, z] = v.mundo(-v.terra * (LARG + sim.T.W + .5), 0); const r = rota.rumo(id, x, z, sim.b.x, sim.b.z); if (!rota.seco) { semCaminho = ''; return r; } if (semCaminho !== id) { semCaminho = id; J.aviso(`Rio baixo demais até ${v.n} para este barco`, 5); } return null;
  }

  // ---------- painel do lugar ----------
  const bt = (a, t, off, cls = '') => `<button data-a="${a}" ${off ? 'disabled' : ''} class="${cls}">${t}</button>`, para = p => `<small>para ${VILAS[p.para].n}</small>`;
  const prazoHora = p => { const f = p.hora.t - V.s.t; return f > 0 ? `faltam ${Math.ceil(f)} h` : f > -2 ? 'atrasou, paga o normal' : 'perdeu a hora, paga menos'; };
  function linhaGente(p, i, tipo, meu) {
    const min = meu ? p.ate - V.s.t : p.prazo, nome = tipo === 'gente' && p.n > 1 ? `${p.nome}, ${p.n} pessoas` : tipo === 'fretes' ? `${p.nome}, ${p.q} sacas` : p.nome;
    return `<li><div><b>${nome}</b>${para(p)}${tipo === 'gente' && !meu ? `<q>${p.fala}</q>` : ''}${p.hora ? `<small class="hora">${HORA[p.hora.m][2].toUpperCase()}${HORA[p.hora.m].slice(3)} às ${p.hora.h}h: ${prazoHora(p)}${meu ? '' : '. Na hora, paga 40% a mais'}</small>` : ''}${p.frio !== undefined ? `<small>${p.frio > 0 ? `caixa térmica: frio por mais ${Math.ceil(p.frio)} h` : 'esquentou, não serve mais'}</small><meter min="0" max="${FRIO}" low="4" high="7" optimum="${FRIO}" value="${Math.max(0, p.frio)}"></meter>` : ''}${p.prazo && (tipo === 'volumes' || p.saude) ? `<small>${min > 0 ? `prazo: ${Math.ceil(min)} h` : 'atrasada, paga metade'}</small>` : ''}</div><span class="din">${reais(p.paga)}</span>${meu ? (p.de === V.s.onde && !(p.frio <= 0) ? bt(`deixar:${tipo}:${i}`, 'Deixar') : '') : bt(`${p.saude ? 'levarsaude' : `levar:${tipo}`}:${i}`, 'Levar', tipo === 'gente' ? V.aBordo() + p.n > V.B.gente : tipo === 'fretes' && p.q > V.livre(), 'sim')}</li>`;
  }
  function abaGente(l) {
    const s = V.s, p = s.praca[l], esp = ['gente', 'volumes', 'fretes'].flatMap(t => p[t].map((x, i) => linhaGente(x, i, t))), meu = ['gente', 'volumes', 'fretes'].flatMap(t => s[t].map((x, i) => linhaGente(x, i, t, true)));
    const sd = (p.saude || []).map((x, i) => linhaGente(x, i, x.n ? 'gente' : 'volumes')); const f = V.festa, dia = f?.lugar === l ? `<p>${f.n}: ${f.d}</p>` : V.folga ? '<p>Domingo: muita gente visitando, frete só amanhã.</p>' : ''; return `${dia}${sd.length ? `<h3>Saúde pelo rio</h3><ul>${sd.join('')}</ul>` : ''}<h3>Esperando barco</h3>${esp.length ? `<ul>${esp.join('')}</ul>` : '<p>Ninguém agora. Dê uma volta e passe de novo.</p>'}${guardarCaminho()}<h3>A bordo, ${V.aBordo()} de ${V.B.gente}</h3>${meu.length ? `<ul>${meu.join('')}</ul>` : '<p>Só você.</p>'}${comer(l)}`;
  }
  const animo = v => v > .8 ? 'De barriga cheia' : v > .5 ? 'Bem disposto' : v > .3 ? 'Já dá para comer' : 'Com fome, o braço rende menos', efeito = () => { const b = V.s.bom; return b && b.ate > V.s.t ? EFEITOS[b.k] : ''; };
  const barraFome = () => `<li><div><b>Disposição</b><small>${animo(V.s.disp)}${efeito() ? `; ${efeito()}` : ''}</small><meter min="0" max="1" low=".3" high=".5" optimum="1" value="${V.s.disp}"></meter></div></li>`;
  function comer(l) {
    const s = V.s, cheio = s.disp > .97; if (l === 'base') return `<h3>Comer</h3><ul>${barraFome()}<li><div><b>Comida da base</b><small>${V.panela || 'Guarde peixe, rancho ou farinha, ou construa a casa com fogão.'}</small></div>${bt('emcasa', 'Comer', !V.panela || cheio, 'sim')}</li></ul>`;
    return `<h3>Comer</h3><ul>${barraFome()}${V.pratos(l).map(k => { const p = PRATOS[k]; return `<li><div><b>${p.n}</b><small>${p.d}${p.bom ? ` Efeito: ${EFEITOS[p.bom[0]]}.` : ''}</small></div><span class="din">${reais(p.preco)}</span>${bt(`comer:${k}`, 'Comer', s.din < p.preco || cheio && !p.bom, 'sim')}</li>`; }).join('')}<li><div><b>Marmita para a viagem</b><small>${s.marmita ? `${s.marmita} a bordo` : 'Coma no caminho, quando quiser.'}</small></div><span class="din">${reais(8)}</span>${bt('marmita', 'Levar', s.din < 8 || s.marmita > 1)}</li></ul>`;
  }
  function abrirMarmita() { if (!V.abrirMarmita()) { J.aviso('Não tem marmita a bordo. Vendem nas vilas'); return; } fator(); J.aviso('Marmita boa! Disposição renovada', 2.5); salvar(); }

  // ---------- a vila e o que ela precisa ----------
  function abaVila(l) {
    const v = V.vila(l), o = V.proxima(l), f = v.faz && CRESCE[l].find(x => x.id === v.faz.id), h = f ? Math.ceil(v.faz.ate - V.s.t) : 0, falta = (k, n, tem) => `<li><div><b>${n}</b><small>${tem >= k ? 'já chegou tudo' : `chegaram ${tem} de ${k}`}</small><meter min="0" max="${k}" value="${tem}"></meter></div></li>`;
    let t = f ? `<h3>Em obra</h3><ul><li><div><b>${f.n}</b><small>${f.d}</small><small>Pronto em ${h > 23 ? `${h / 24 | 0} dia${h > 47 ? 's' : ''}${h % 24 ? ` e ${h % 24} h` : ''}` : `${h} h`} do rio</small></div></li></ul>` : o ? `<h3>A vila sonha com: ${o.n.toLowerCase()}</h3><p>${o.d} Venda aqui o que falta, ou mande a sua equipe trazer.</p><ul>${Object.keys(o.pede).map(k => falta(o.pede[k], CARGAS[k].n, v.rec[k] || 0)).join('')}${o.vacina ? falta(o.vacina, 'Caixa de vacinas', v.saude.vacina || 0) : ''}${o.remedio ? falta(o.remedio, 'Remédios da farmácia básica', v.saude.remedio || 0) : ''}</ul>${o.vacina || o.remedio ? '<p>Vacina e remédio saem do Porto Barranco, na aba Gente.</p>' : ''}` : '<p class="oi">A vila está pronta e bonita. Daqui para a frente, ela chama você para os mutirões.</p>';
    t = contrato(l) + mutirao(l) + (o || f || !mutirao(l) ? t : '');
    if (l !== 'porto') { const d = k => v[k] === null || v[k] === undefined ? 'ainda não veio' : V.s.t - v[k] < 24 ? 'veio hoje' : `há ${Math.floor((V.s.t - v[k]) / 24)} dia${V.s.t - v[k] >= 48 ? 's' : ''}`; t += `<h3>Saúde</h3><p>Vacinação: ${d('vacina')}<br>Remédios: ${d('remedio')}<br>Equipe de saúde: ${d('equipe')}</p>`; }
    return t + (v.feitas.length ? `<h3>O que você ajudou a fazer</h3><p>${v.feitas.map(k => CRESCE[l].find(x => x.id === k)?.n).join(', ')}</p>` : '');
  }

  // ---------- mutirões ----------
  const resta = h => h > 23 ? `${h / 24 | 0} dia${h > 47 ? 's' : ''}` : `${Math.max(1, Math.ceil(h))} h`;
  function mutirao(l) {
    const m = V.mut.l.find(m => m.l === l), v = V.vila(l), T = m && MUTIROES[m.id]; let t = ''; if (v.mostra?.ate > V.s.t) t = `<p class="oi">${MUTIROES[v.mostra.id].fim}. Foi com a sua ajuda.</p>`; if (!m) return t;
    return `${t}<h3>${T.epoca ? 'Pedido da época' : 'Mutirão'}: ${T.n.toLowerCase()}</h3><p>${T.d} Venda aqui o que falta.</p><ul>${Object.keys(m.pede).map(k => `<li><div><b>${CARGAS[k].n}</b><small>${(m.rec[k] || 0) >= m.pede[k] ? 'já chegou tudo' : `chegaram ${m.rec[k] || 0} de ${m.pede[k]}`}</small><meter min="0" max="${m.pede[k]}" value="${m.rec[k] || 0}"></meter></div></li>`).join('')}</ul><p>Prazo: ${resta(m.ate - V.s.t)} do rio. Além do preço de cada saca, a vila junta ${reais(m.premio)} para o seu barco.</p>`;
  }
  function contrato(l) {
    const c = V.contrato(l), o = V.contratos.prop[l], x = c || o; if (!x) return ''; const n = CARGAS[x.k].n, de = Object.keys(CARGAS[x.k].o).map(p => VILAS[p].n).join(' ou '), preco = `${reais(x.paga)} por saca, preço combinado`;
    if (!c) return `<h3>Proposta de contrato</h3><p>${x.q} sacas de ${n.toLowerCase()} a cada dois dias, ${x.n} vezes. ${preco}, mais ${reais(x.premio)} no fim se nada faltar. Vende em ${de}.</p><p>Uma falta tira o prêmio. Duas encerram o contrato, sem multa.</p><div class="fila">${bt('assinar', 'Aceitar', V.contratos.l.length > 1, 'sim')}${bt('recusar', 'Agora não')}</div>`;
    return `<h3>Contrato: ${n.toLowerCase()}</h3><ul><li><div><b>Entrega ${c.i + 1} de ${c.n}</b><small>${c.tem >= c.q ? `Feita. A próxima começa em ${resta(c.de + ENTREGA * (c.i + 1) - V.s.t)}` : `chegaram ${c.tem} de ${c.q}, prazo: ${resta(c.de + ENTREGA * (c.i + 1) - V.s.t)}`}</small><meter min="0" max="${c.q}" value="${c.tem}"></meter></div></li></ul><p>${preco}. ${c.faltas ? 'Já houve uma falta: outra encerra o contrato.' : `Prêmio no fim: ${reais(c.premio)}.`} Vende em ${de}. Os seus pilotos também podem entregar.</p>`;
  }
  const verContratos = () => V.contratos.l.length ? `<h2>Contratos</h2>${V.contratos.l.map(c => `<p><b>${VILAS[c.l].n}</b>, entrega ${c.i + 1} de ${c.n}: ${c.tem >= c.q ? 'feita' : `faltam ${c.q - c.tem} de ${CARGAS[c.k].n.toLowerCase()}`}. ${c.tem >= c.q ? 'Próxima começa em' : 'Prazo:'} ${resta(c.de + ENTREGA * (c.i + 1) - V.s.t)}</p>`).join('')}` : '';
  const verMutiroes = () => verContratos() + (V.mut.l.length ? `<h2>Mutirões</h2>${V.mut.l.map(m => `<p><b>${VILAS[m.l].n}</b>, ${MUTIROES[m.id].n.toLowerCase()}: ${Object.keys(m.pede).filter(k => (m.rec[k] || 0) < m.pede[k]).map(k => `${m.pede[k] - (m.rec[k] || 0)} de ${CARGAS[k].n.toLowerCase()}`).join(' e ')}. Prazo: ${resta(m.ate - V.s.t)}</p>`).join('')}` : '');

  // ---------- equipe e rotas ----------
  const curto = l => VILAS[l].curto;
  let ficha = null; const nl = l => VILAS[l].n, carregos = (r, i) => ['melhor', ...Object.keys(CARGAS).filter(k => CARGAS[k].o[r[i].l] && r.some((p, j) => j !== i && CARGAS[k].v[p.l])), 'gente'], nomeLeva = k => k === 'melhor' ? 'a carga que mais rende' : k === 'gente' ? 'só gente e frete' : CARGAS[k].n.toLowerCase();
  const fichaNova = () => { const p = Object.keys(PILOTOS).find(k => !V.s.equipe.some(w => w.p === k)), b = V.livres().slice(-1)[0]; return p && b ? { p, b, rota: [{ l: 'porto', leva: 'melhor' }, { l: 'boa', leva: 'melhor' }] } : null; };
  const situacao = w => w.fase === 'espera' ? `Esperando a água subir para ir a ${w.volta ? 'sua base' : nl(w.rota[w.i].l)}` : w.fase === 'parado' ? `${V.folga && !w.volta ? 'Domingo de descanso' : 'Parado'} em ${w.onde === 'base' ? 'sua base' : nl(w.onde)}` : w.fase === 'parte' ? 'Soltando as cordas' : w.volta ? 'Voltando para a sua base' : `Indo para ${nl(w.rota[w.i].l)}`;
  const levando = w => { const c = Object.entries(w.carga).map(([k, c]) => `${c.q} de ${CARGAS[k].n.toLowerCase()}`); if (w.frete) c.push(`${w.frete} de frete`); if (w.gente) c.push(w.gente > 1 ? `${w.gente} pessoas` : '1 pessoa'); return c.length ? 'Leva ' + lista(c) : ''; };
  function abaEquipe() {
    if (ficha?.w && !V.s.equipe.includes(ficha.w)) ficha = null; const s = V.s, muda = ficha?.w; let h = ''; if (ficha && !muda && (!V.livres().includes(ficha.b) || s.equipe.some(w => w.p === ficha.p))) ficha = null;
    if (s.equipe.length) h += `<h3>No rio</h3><ul>${s.equipe.map((w, i) => `<li><div><b>${PILOTOS[w.p].n}, ${FROTA[w.b].nome.toLowerCase()}</b><small>${situacao(w)}. ${levando(w)}</small><small>${w.rota.map(p => nl(p.l)).join(', ')}</small><small>Já rendeu ${reais(w.ganho)} para você</small></div>${w.volta || w.chamado ? '<small>chamado de volta</small>' : bt(`mudar:${i}`, 'Rota') + bt(`chamar:${i}`, 'Chamar')}</li>`).join('')}</ul>`;
    if (!ficha) ficha = fichaNova(); if (!ficha) return h + (s.equipe.length ? (Object.keys(PILOTOS).length === s.equipe.length ? '<p>Todos os pilotos já estão no rio.</p>' : '<p>Para mandar mais um, é preciso outro barco a motor parado no trapiche.</p>') : '<p class="oi">Tem gente boa procurando trabalho. Compre um segundo barco a motor e mande um piloto fazer a rota que você montar.</p>');
    const F = ficha, P = PILOTOS[F.p], ok = V.rotaBoa(F.rota);
    if (!muda) h += `<h3>Quem pilota</h3><div class="fila">${Object.keys(PILOTOS).map(k => `<button data-a="piloto:${k}" aria-pressed="${F.p === k}" ${s.equipe.some(w => w.p === k) ? 'disabled' : ''}>${PILOTOS[k].n}</button>`).join('')}</div><p>${P.t[0].toUpperCase()}${P.t.slice(1)}. ${P.d} Fica com ${P.parte * 100}% do lucro.</p><h3>Barco</h3><div class="fila">${V.livres().map(b => `<button data-a="casco:${b}" aria-pressed="${F.b === b}">${FROTA[b].nome}</button>`).join('')}</div>`;
    else h += `<h3>Nova rota de ${P.n}</h3>`;
    h += `${muda ? '' : '<h3>Rota</h3>'}<ul>${F.rota.map((p, i) => `<li><div><b>${i + 1}. ${nl(p.l)}</b><small>Embarca ${nomeLeva(p.leva)}</small></div>${bt(`leva:${i}`, 'Trocar carga')}${F.rota.length > 2 ? bt(`tirar:${i}`, 'Tirar') : ''}</li>`).join('')}</ul>${F.rota.length < PARADAS ? `<div class="fila">${Object.keys(VILAS).filter(l => l !== F.rota[F.rota.length - 1].l).map(l => `<button data-a="parada:${l}" aria-label="Parar também em ${nl(l)}">+ ${curto(l)}</button>`).join('')}</div>` : ''}<div class="fila" style="margin-top:10px">${muda ? bt('gravar', 'Usar esta rota', !ok) + bt('largar', 'Deixar como estava') : bt('mandar', `Mandar ${P.n} para o rio`, !ok, 'sim')}</div><p>${ok ? 'Depois da última parada ele volta para a primeira. Ele compra a carga fiado, paga na venda, e cuida da gasolina e do motor.' : 'A mesma vila não pode vir duas vezes seguidas, nem ser a primeira e a última.'}</p>`; return h;
  }
  function cliqueEquipe(a, x) { // devolve o aviso, ou undefined se o clique não era daqui
    const s = V.s, F = ficha; if (a === 'piloto') F.p = x; else if (a === 'casco') F.b = x; else if (a === 'parada') F.rota.push({ l: x, leva: 'melhor' }); else if (a === 'tirar') { F.rota.splice(+x, 1); F.rota.forEach((p, i) => { if (!carregos(F.rota, i).includes(p.leva)) p.leva = 'melhor'; }); }
    else if (a === 'leva') { const p = F.rota[+x], l = carregos(F.rota, +x); p.leva = l[(l.indexOf(p.leva) + 1) % l.length]; } else if (a === 'largar') ficha = null; else if (a === 'mudar') { const w = s.equipe[+x]; ficha = { w, p: w.p, b: w.b, rota: w.rota.map(p => ({ ...p })) }; } else if (a === 'gravar') { V.mudarRota(F.w, F.rota); equipe.sair(F.w); ficha = null; return 'Rota nova combinada'; }
    else if (a === 'chamar') { const w = s.equipe[+x]; if (w.fase === 'vai' || w.fase === 'encosta') w.chamado = true; else w.volta = true; return `${PILOTOS[w.p].n} acerta a próxima parada e volta`; } else if (a === 'mandar') { const w = V.contratar(F.p, F.b, F.rota); ficha = null; if (!w) return 'Não deu para sair agora'; verBase(); return `${PILOTOS[w.p].n} já vai para o rio`; } else return undefined; return '';
  }
  const equipe = new Equipe({ sim, rio, casas: J.casas, cordame, vida: () => modo === 'vida' ? V : null, amarrado: () => !!amarra, fumaca: J.fumaca,
    acertou(w, r) { if (r.seu > 0 && !(amarra && !$('praca').hidden)) J.aviso(`${PILOTOS[w.p].n} rendeu ${reais(r.seu)} em ${nl(r.l)}`, 2.6); if (amarra && aba === 'equipe') pintar(); },
    voltou(w) { V.dispensar(w); J.aviso(`${PILOTOS[w.p].n} voltou: ${FROTA[w.b].nome.toLowerCase()} no trapiche`, 3); verBase(); if (amarra) pintar(); salvar(); } });

  function abaCarga(l) {
    const s = V.s, est = k => { const c = s.carga[k], e = CARGAS[k]; return c && c.vida < .97 && (e.vida || e.amassa) ? `, ${e.amassa ? 'inteira' : k === 'gelo' ? 'sobra' : 'fresco'} ${Math.round(c.vida * 100)}%` : ''; };
    const vende = Object.keys(s.carga).map(k => { const p = V.valor(l, k), m = V.melhor(k, l), q = s.carga[k].q; return `<li><div><b>${V.nome(k)}</b><small>${q} a bordo${est(k)}</small>${m && (!p || m.p > p) ? `<small>${VILAS[m.l].n} pagava ${reais(m.p)}</small>` : ''}</div>${p ? `<span class="din">${reais(p)}</span>${bt(`vender:${k}:1`, 'Vender 1')}${q > 1 ? bt(`vender:${k}:999`, `Tudo, ${reais(V.renda(l, k, q))}`, 0, 'sim') : ''}` : '<small>não compram aqui</small>'}</li>`; });
    const compra = Object.keys(CARGAS).filter(k => CARGAS[k].o[l]).map(k => { if (!V.naEpoca(k)) return `<li><div><b>${V.nome(k)}</b><small>Fora de época. Aparece na ${CARGAS[k].epoca.join(' e na ')}.</small></div></li>`; if (!V.aberta(l, k)) return `<li><div><b>${V.nome(k)}</b><small>Só vendem para quem já conhecem. Cumpra entregas aqui.</small></div></li>`; const p = V.compra(l, k), m = V.melhor(k, l), off = p > s.din || V.livre() < 1, vai = Object.keys(CARGAS[k].v).filter(x => x !== l); return `<li><div><b>${V.nome(k)}</b><small>${m ? `${VILAS[m.l].n} pagava ${reais(m.p)}` : `dizem que vende em ${VILAS[vai[0]].n}`}</small>${(c => c ? `<small>contrato em ${VILAS[c.l].n}: faltam ${c.q - c.tem}</small>` : '')(V.contratos.l.find(c => c.k === k && c.l !== l && c.tem < c.q))}${(q => q ? `<small>mutirão em ${VILAS[q.l].n}: faltam ${q.pede[k] - (q.rec[k] || 0)}</small>` : '')(V.precisa(k, l))}${FRESCO[k] ? `<small>estraga em ${CARGAS[k].vida} h; 1 gelo cuida de 5</small>` : ''}</div><span class="din">${reais(p)}</span>${bt(`comprar:${k}:1`, 'Comprar 1', off)}${bt(`comprar:${k}:${V.B.cap > 20 ? 10 : 999}`, V.B.cap > 20 ? '+10' : 'Encher', off)}</li>`; });
    const dia = V.festa?.lugar === l ? '<p>Dia de festa: pagam mais por comida e gelo.</p>' : l === 'porto' && V.dia === 6 && V.hora < 13 ? '<p>Dia de feira: a colheita vale mais até o meio-dia.</p>' : ''; return `${dia}<h3>Sua carga, ${V.sacas()} de ${V.B.cap} sacas</h3>${vende.length ? `<ul>${vende.join('')}</ul>` : '<p>Porão vazio.</p>'}<h3>À venda aqui</h3>${compra.length ? `<ul>${compra.join('')}</ul>` : '<p>Nada à venda agora.</p>'}`;
  }
  // conserto com as mãos: paga só o material, no fim, e o serviço bem feito recupera mais (js/reparo.js)
  const material = k => Math.ceil(V.preparo(k) * .4);
  function consertarAMao(k) {
    const h = V.saude(), v0 = V; window.aoConsertar({ parte: k, barco: V.s.barco, saude: h[k] }, nota => {
      if (nota === null || V !== v0) return; const custo = material(k), pago = Math.min(V.s.din, custo), q = custo ? pago / custo : 1; V.s.din -= pago; h[k] += (window.aoConsertar.renda(h[k], nota) - h[k]) * q; J.obra(); if (q < 1) J.aviso('O dinheiro só deu para parte do material', 3); pesar(); pintar(); salvar();
    });
  }
  function abaBarco(l) {
    const s = V.s, B = V.B, p = V.litro(l), falta = B.tanque - V.litros; let h = `<h3>${FROTA[s.barco].nome}</h3>`;
    if (B.tanque) h += `<ul><li><div><b>Tanque</b><small>${num(V.litros, 1)} de ${B.tanque} litros</small><meter min="0" max="${B.tanque}" low="${B.tanque * .25}" value="${V.litros}"></meter></div>${p ? `<span class="din">${reais(falta * p)}</span>${bt('tanque', falta * p > s.din ? 'Pôr o que der' : 'Encher', falta < .05, 'sim')}` : '<small>aqui não tem gasolina</small>'}</li></ul>`; else h += `<p>Vai no braço. Não gasta gasolina.</p>${l === 'porto' || l === 'base' ? '' : `<ul><li><div><b>Carona até Porto Barranco</b><small>Sua canoa sobe amarrada num barco que vai para lá.</small></div><span class="din">${reais(CARONA)}</span>${bt('carona', 'Ir de carona', 0, 'sim')}</li></ul>`}`;
    const s1 = V.saude(), estado = v => v > .85 ? 'em ordem' : v > .6 ? 'gasto' : v > .35 ? 'cansado, perde força' : 'ruim, precisa de conserto', po = V.podeConsertar(); h += `<h3>${l === 'base' && po ? 'Sua oficina, metade do preço' : 'Conserto'}</h3><ul>${[['casco', 'Casco'], ...(B.tanque ? [['motor', 'Motor']] : [])].map(([k, n]) => `<li><div><b>${n}</b><small>${estado(s1[k])}</small><meter min="0" max="1" low=".35" high=".6" optimum="1" value="${s1[k]}"></meter></div>${s1[k] > .995 ? '<small>novo</small>' : po ? `<span class="din">${reais(V.preparo(k))}</span>${bt(`consertar:${k}`, V.preparo(k) > s.din ? 'Consertar o que der' : 'Consertar', s.din < 1, 'sim')}` : ''}</li>${po && s1[k] <= .995 && window.aoConsertar ? `<li><div><b>${n}, com as mãos</b><small>Você paga só o material. Serviço bem feito rende mais.</small></div><span class="din">${reais(material(k))}</span>${bt(`amao:${k}`, 'Fazer', s.din < 1)}</li>` : ''}`).join('')}</ul>${po ? '' : `<p>${l === 'base' ? 'Construa a oficina para consertar aqui.' : 'Conserto em Porto Barranco, em Barra Grande ou na sua oficina.'}</p>`}`;
    const pode = l === 'porto' || l === 'barra', ms = Object.keys(MELHORIAS).filter(k => !MELHORIAS[k].motor || B.tanque), tem = ms.filter(k => V.tem1(k)); if (pode) h += `<h3>Melhorias deste barco</h3><ul>${ms.map(k => `<li><div><b>${MELHORIAS[k].n}</b><small>${MELHORIAS[k].d}</small></div>${V.tem1(k) ? '<small>instalado</small>' : `<span class="din">${reais(V.custoMelhoria(k))}</span>${bt(`melhorar:${k}`, 'Instalar', V.custoMelhoria(k) > s.din, 'sim')}`}</li>`).join('')}</ul>`; else if (tem.length) h += `<h3>Melhorias deste barco</h3><p>${lista(tem.map(k => MELHORIAS[k].n.toLowerCase()))}.</p>`;
    if (l === 'base') return h + (V.temObra('trapiche') ? (s.meus.length > 1 ? `<h3>No trapiche</h3><ul>${s.meus.filter(id => id !== s.barco && !V.pilotoDe(id)).map(id => `<li><div><b>${FROTA[id].nome}</b><small>${BARCOS[id].cap} sacas, ${BARCOS[id].gente} ${BARCOS[id].gente > 1 ? 'pessoas' : 'pessoa'}</small>${V.podeTrocar(id) ? '' : '<small>a carga não cabe nele</small>'}</div>${bt(`usar:${id}`, 'Usar', !V.podeTrocar(id), 'sim')}</li>`).join('')}</ul>` : '<h3>No trapiche</h3><p>Compre outro barco no porto, e o que você deixar fica amarrado aqui.</p>') : '');
    if (l !== 'porto') return h + '<p>Barcos se compram e se trocam em Porto Barranco.</p>';
    const ids = Object.keys(BARCOS), topo = Math.max(...s.meus.map(x => ids.indexOf(x)));
    return h + `<h3>Barcos do porto</h3><ul>${ids.filter((id, i) => id !== s.barco && !V.pilotoDe(id) && (s.meus.includes(id) || i <= topo + 2)).map(id => { const x = BARCOS[id], meu = s.meus.includes(id), cabe = V.podeTrocar(id); return `<li><div><b>${FROTA[id].nome}</b><small>${x.cap} sacas, ${x.gente} ${x.gente > 1 ? 'pessoas' : 'pessoa'}</small>${cabe ? '' : '<small>a carga não cabe nele</small>'}</div>${meu ? V.patio === 'porto' ? bt(`usar:${id}`, 'Usar', !cabe, 'sim') : '<small>está no seu trapiche</small>' : `<span class="din">${reais(x.preco)}</span>${bt(`barco:${id}`, 'Comprar', x.preco > s.din || !cabe, 'sim')}`}</li>`; }).join('')}</ul>`;
  }
  const lista = l => l.join(', ').replace(/, ([^,]*)$/, ' e $1');
  const prazo = k => { const h = Math.ceil(V.falta(k)); const d = h / 24 | 0, r = h % 24; return `Pronto em ${[d && `${d} dia${d > 1 ? 's' : ''}`, r && `${r} h`].filter(Boolean).join(' e ') || 'instantes'} do rio`; };
  function olharObras() { const l = V.andarObras(); if (l.length) { J.aviso(`${lista(l.map(k => OBRAS[k].n))}: obra pronta na sua base`, 4); salvar(); if (amarra?.id === 'base') { pesar(); pintar(); } } verBase(); return l; }
  let tObra = 0;
  function abaBase() {
    const s = V.s, tem = k => V.temObra(k); if (!tem('terreno')) return `<p class="oi">Terreno na beira, em frente ao porto. Água funda na frente e sombra boa atrás.</p><ul><li><div><b>${OBRAS.terreno.n}</b><small>${OBRAS.terreno.d}</small></div><span class="din">${reais(OBRAS.terreno.preco)}</span>${bt('obra:terreno', 'Comprar', s.din < OBRAS.terreno.preco, 'sim')}</li></ul>`;
    const faz = Object.keys(V.fazendo), falta = Object.keys(OBRAS).filter(k => !tem(k) && !V.fazendo[k]), feito = Object.keys(OBRAS).filter(k => k !== 'terreno' && tem(k)); return `${tem('terreno') ? `<ul><li><div><b>${tem('casa') ? 'Dormir em casa' : 'Dormir na rede'}</b><small>Você acorda com o sol. Preços e filas se renovam, mas carga fresca envelhece.</small></div>${bt('dormir', 'Dormir', 0, 'sim')}</li></ul>` : '<p class="oi">A rede está armada e o rio passa na porta.</p>'}${faz.length ? `<h3>Em obra</h3><ul>${faz.map(k => `<li><div><b>${OBRAS[k].n}</b><small>${prazo(k)}</small></div></li>`).join('')}</ul>` : ''}${falta.length ? `<h3>Construir</h3><ul>${falta.map(k => `<li><div><b>${OBRAS[k].n}</b><small>${OBRAS[k].d} ${OBRAS[k].dias > 1 ? `Leva ${OBRAS[k].dias} dias.` : 'Leva 1 dia.'}</small></div><span class="din">${reais(OBRAS[k].preco)}</span>${bt(`obra:${k}`, 'Construir', s.din < OBRAS[k].preco, 'sim')}</li>`).join('')}</ul>` : faz.length ? '' : '<p>Tudo construído. Que beleza de base.</p>'}${comer('base')}${feito.length ? `<h3>Pronto</h3><p>${feito.map(k => OBRAS[k].n).join(', ')}</p>` : ''}`;
  }
  function abaGuarda() {
    const s = V.s, fila = (g, a, t) => Object.keys(g).map(k => `<li><div><b>${CARGAS[k].n}</b><small>${g[k].q} sacas${g[k].vida < .97 ? `, ${Math.round(g[k].vida * 100)}%` : ''}</small></div>${bt(`${a}:${k}:1`, t + ' 1')}${g[k].q > 1 ? bt(`${a}:${k}:999`, 'Tudo', 0, 'sim') : ''}</li>`).join('');
    return `<h3>Guardado, ${V.guardado()} de ${GUARDA} sacas</h3>${V.guardado() ? `<ul>${fila(s.base.guarda, 'pegar', 'Pegar')}</ul>` : '<p>Depósito vazio.</p>'}<h3>No barco, ${V.sacas()} de ${V.B.cap} sacas</h3>${Object.keys(s.carga).length ? `<ul>${fila(s.carga, 'guardar', 'Guardar')}</ul>` : '<p>Porão vazio.</p>'}`;
  }
  function pintar() {
    if (!amarra) return; const l = amarra.id, base = l === 'base', L = lugar(l), s = V.s, foco = ultimaTecla && document.activeElement?.dataset?.a, rolo = $('praca-corpo').scrollTop;
    $('praca-topo').innerHTML = `<div><h2>${base ? v0('base') : L.n}</h2><small>${base ? 'Em frente a Porto Barranco' : NIVEIS[V.nivel(l)][1]}</small></div><strong>${reais(s.din)}</strong>`;
    $('praca-abas').innerHTML = (base ? [['base', 'Base'], ...(V.temObra('deposito') ? [['guarda', 'Depósito']] : []), ...(V.temObra('trapiche') ? [['equipe', 'Equipe']] : []), ['barco', 'Barco']] : [['gente', 'Gente'], ['carga', 'Mercado'], ['vila', 'Vila'], ['barco', 'Barco']]).map(([k, n]) => `<button data-a="aba:${k}" aria-pressed="${aba === k}">${n}</button>`).join('');
    $('praca-corpo').innerHTML = (recibo.length ? `<ul class="recibo">${recibo.map(r => `<li><div><b>${r.t}</b><small>${r.obs}</small></div>${r.v ? `<span class="din">+${reais(r.v)}</span>` : ''}</li>`).join('')}</ul>` : base ? '' : `<p class="oi">“${oi}”<small>${L.quem}</small></p>`) + { gente: abaGente, carga: abaCarga, barco: abaBarco, base: abaBase, guarda: abaGuarda, equipe: abaEquipe, vila: abaVila }[aba](l) + (aba === 'base' ? guardarCaminho() : '');
    $('praca-corpo').scrollTop = rolo; if (foco) ($('praca').querySelector(`[data-a="${foco}"]:not(:disabled)`) || $('soltar')).focus(); const f = J.casas.vilas[l].fila, n = base ? 0 : s.praca[l].gente.length; verBase(); f.forEach((q, i) => q.visible = i < n);
  }
  let oi = ''; function abrir() { const L = lugar(amarra.id); oi = L.oi && L.oi[Math.floor(Math.random() * L.oi.length)]; $('praca-corpo').scrollTop = 0; $('praca').hidden = false; pintar(); if (ultimaTecla) $('soltar').focus({ preventScroll: true }); }
  $('praca').onclick = e => {
    const b = e.target.closest('[data-a]'); if (!b || !amarra || trocando) return; ultimaTecla = e.detail === 0; const [a, x, y] = b.dataset.a.split(':'); let av = ''; if (modo !== 'vida') { if (a === 'navegar') navegar(x); return; }
    if (a === 'aba') { aba = x; recibo = []; $('praca-corpo').scrollTop = 0; } if (a === 'levar') av = V.aceitar(x, +y); if (a === 'levarsaude') av = V.aceitarSaude(+x); if (a === 'deixar') V.desistir(x, +y); if (a === 'melhorar') { av = V.melhorar(x); if (!av) { J.obra(); av = `${MELHORIAS[x].n}: instalado`; } } if (a === 'assinar' && V.assinar(amarra.id)) av = 'Contrato combinado, com aperto de mão'; if (a === 'recusar') V.recusar(amarra.id); if (a === 'caminho' && cam.guardar(nomeNovo ?? nomePadrao(V.s.feito))) { nomeNovo = null; av = 'Caminho guardado. Ele está na folha Viagem e no mapa'; } if (a === 'comprar') V.comprar(x, +y); if (a === 'vender') { const v = V.vender(x, +y); if (v) J.moeda(v); } if (a === 'tanque') V.abastecer(); if (a === 'consertar' && V.consertar(x)) J.obra(); if (a === 'amao') { consertarAMao(x); return; } if (a === 'guardar') V.mover(x, +y, true); if (a === 'pegar') V.mover(x, +y, false);
    if (a === 'obra' && V.construir(x)) { J.obra(); av = x === 'terreno' ? 'O terreno é seu' : `${OBRAS[x].n}: os ajudantes já começaram`; } if (a === 'dormir') { const ruim = V.dormir(); J.dormir(); const l = olharObras(), g = olharVilas(); av = g.length ? `Bom dia! ${VILAS[g[0].l].n} cresceu: ${g[0].o.n.toLowerCase()}` : l.length ? `Bom dia! Ficou pronto: ${lista(l.map(k => OBRAS[k].n.toLowerCase()))}` : recado ? `Bom dia! ${recado}` : 'Bom dia! O rio já mudou de humor'; if (ruim) av = ruim; }
    if (a === 'carona' && V.carona()) { V.partir(); for (const c of cabos) c.soltar(); cabos = []; J.dormir(); encostar('porto', true); J.aviso('A carona deixou você em Porto Barranco', 3); return; }
    if (a === 'comer' && V.comer(x)) av = PRATOS[x].bom ? `${PRATOS[x].n}: ${EFEITOS[PRATOS[x].bom[0]]}` : `${PRATOS[x].n}: que delícia`; if (a === 'emcasa' && V.comerEmCasa()) av = 'Barriga cheia, pé na areia'; if (a === 'marmita' && V.levarMarmita()) av = 'Marmita a bordo. No rio, F abre'; if (aba === 'equipe') av = cliqueEquipe(a, x) || av;
    if (a === 'barco' && V.comprarBarco(x) || a === 'usar' && V.usarBarco(x)) { const velho = J.barco(); noEscuro(() => { J.embarcar(x); pesar(); verBase(); atracar(amarra.id); pintar(); salvar(); }); if (a === 'barco') { J.moeda(1); av = `${FROTA[x].nome}: é sua embarcação agora`; } else av = `Agora você navega de ${FROTA[x].nome.toLowerCase()}`; av += `. ${artigo(velho)[0].toUpperCase()}${artigo(velho).slice(1)} ficou ${V.patio === 'base' ? 'no trapiche' : 'aqui no porto'}`; J.aviso(av, 4); return; }
    if (av) J.aviso(av, 2.5); if (a === 'vender') olharVilas(); if (a !== 'aba') pesar(); pintar(); salvar();
  };
  $('soltar').onclick = soltar; $('laca').onclick = () => { lacar(); $('tela').focus(); }; $('encosta').onclick = () => { if (perto) encostar(perto); };

  // ---------- menu Viagem ----------
  let jaViagem = '', dedo = false; $('viagem').addEventListener('pointerdown', () => dedo = true); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => setTimeout(() => dedo = false)); // só redesenha se mudou, e nunca no meio de um toque
  function viagem() {
    if (dedo) return; const h = { set innerHTML(t) { if (t !== jaViagem) { jaViagem = t; $('viagem').innerHTML = t; } } }; if (modo !== 'vida') { h.innerHTML = `<h2>Passeio livre</h2><p>Sem dinheiro e sem pressa. Os outros barcos estão parados pelo rio: encoste perto de um e saia nele.</p><p>${Object.keys(LAR).filter(k => parados?.[k]).map(k => `${FROTA[k].nome}: ${VILAS[parados[k]].n}`).join('<br>')}</p><div class="fila"><button data-v="vida">${salva()?.s ? 'Voltar à vida no rio' : 'Começar a vida no rio'}</button></div>`; return; }
    const s = V.s, l = [...s.gente, ...s.volumes, ...s.fretes], c = Object.entries(s.carga), ds = [...new Set(l.map(p => p.para))]; const foco = document.activeElement?.dataset?.v;
    h.innerHTML = `<h2>${reais(s.din)}</h2><p>${V.B.tanque ? `Tanque: ${num(V.litros, 1)} de ${V.B.tanque} litros<br>` : ''}Carga: ${V.sacas()} de ${V.B.cap} sacas<br>Gente: ${V.aBordo()} de ${V.B.gente}<br>Casco: ${Math.round(V.saude().casco * 100)}%${V.B.tanque ? `, motor: ${Math.round(V.saude().motor * 100)}%` : ''}<br>${animo(s.disp)}${efeito() ? `; ${efeito()}` : ''}</p>${s.marmita && !s.onde ? `<div class="fila"><button data-v="marmita">Abrir a marmita (${s.marmita})</button></div>` : ''}${s.onde ? '' : `<div class="fila"><button data-v="reboque">${pedeReboque > performance.now() ? `Confirmar: ${reais(V.custoReboque)}` : 'Chamar reboque'}</button></div>`}${s.equipe.length ? `<h2>Equipe</h2><p>${s.equipe.map(w => `${PILOTOS[w.p].n}: ${situacao(w).toLowerCase().replace(new RegExp(' (' + Object.values(VILAS).map(v => v.n.toLowerCase()).join('|') + ')'), m => ' ' + Object.values(VILAS).find(v => v.n.toLowerCase() === m.slice(1)).n)}, ${reais(w.ganho)}`).join('<br>')}</p>` : ''}${verMutiroes()}${verCaminhos()}${s.sujeira > .15 ? `<p>Tem óleo no rio: o peixe ficou mais caro e os bichos somem.</p>` : ''}${ds.map(d => `<h2>Para ${VILAS[d].n}</h2><p>${l.filter(p => p.para === d).map(p => p.nome + (p.hora ? `, às ${p.hora.h}h: ${prazoHora(p)}` : '') + (p.ate ? (p.ate > s.t ? `, ${Math.ceil(p.ate - s.t)} h` : ', atrasada') : '')).join('<br>')}</p>`).join('')}${c.length ? `<h2>Porão</h2><p>${c.map(([k, x]) => `${CARGAS[k].n}: ${x.q}${x.vida < .97 ? `, ${Math.round(x.vida * 100)}%` : ''}`).join('<br>')}</p>` : ''}<h2>Confiança</h2><p>${Object.keys(VILAS).filter(k => V.s.praca[k] || V.s.conf[k] > 0).map(k => `${VILAS[k].n}: ${NIVEIS[V.nivel(k)][1].toLowerCase()}`).join('<br>') || 'Você ainda não parou em nenhuma vila.'}</p><div class="fila" style="margin-top:12px"><button data-v="livre">Passeio livre</button><button data-v="zero">${reiniciar > performance.now() ? 'Toque de novo para apagar' : 'Recomeçar'}</button></div>`; if (foco) $('viagem').querySelector(`[data-v="${foco}"]`)?.focus();
  }
  $('viagem').onclick = e => { const v = e.target.dataset?.v; dedo = false; if (v?.includes(':')) { const [a, id] = v.split(':'); cliqueCaminho(a, +id); } if (v === 'marmita') abrirMarmita(); if (v === 'reboque') { rebocar(); if (amarra) return; } if (v === 'vida') comecar(); if (v === 'livre') livre(); if (v === 'vida' || v === 'livre') { viagem(); if ($('praca').hidden) $('tela').focus({ preventScroll: true }); return; } if (v === 'zero') { if (reiniciar > performance.now()) { reiniciar = 0; comecar(true); } else { reiniciar = performance.now() + 4000; } } viagem(); };

  // ---------- modos ----------
  function comecar(zero) {
    desistir(); const g = zero ? null : salva(); modo = 'vida'; ficha = null; equipe.limpar(); amarra = null; laco = null; sim.reboque = null; cabos = []; cordame.limpar(); V = new Vida(g?.s); cam = new Caminhos(V.s); nomeNovo = null; document.body.dataset.modo = modo; J.aoTrocarModo(modo); J.embarcar(V.s.barco); pesar(); const b = J.antes?.vida ?? g?.b;
    if (V.s.onde || !g) { const id = V.s.onde || 'porto', novo = !g; if (novo) encostar(id, true); else { const p = pose(id); sim.por(p.x, p.z, p.yaw); amarra = { id, ...p, t: 1, x0: p.x, z0: p.z, y0: p.yaw, dy: 0 }; recibo = []; if (id !== 'base') V.praca(id); aba = id === 'base' ? 'base' : 'gente'; cordame.limpar(); lancar(); abrir(); J.vis.novo = true; } } else if (b) { sim.por(b.x, b.z, b.yaw); J.vis.novo = true; }
    verBase(); verVilas(); salvar(); J.partiu();
  }
  function livre() { desistir(); salvar(); if (salva()) J.guardar('wakalaki-vida', { ...salva(), modo: 'livre' }); modo = 'livre'; amarra = null; perto = null; laco = null; sim.reboque = null; cabos = []; cordame.limpar(); document.body.dataset.modo = modo; J.aoTrocarModo(modo); $('praca').hidden = true; const meu = J.ler('wakalaki-barco'); if (FROTA[meu] && meu !== J.barco()) { J.embarcar(meu); J.caber(); } sim.T = FROTA[J.barco()]; pesar(); verBase(); verVilas(); J.casas.vilas.base.fila.forEach(q => q.visible = false); J.partiu(); }
  function quadro() { // junto com os mostradores
    procurar(); const e = $('encosta'), v = frouxo(), g = $('laca'); g.hidden = !!perto || !!amarra || !(mira || laco); if (!g.hidden) g.textContent = (matchMedia('(pointer:coarse)').matches ? '' : 'G: ') + (laco ? 'soltar o tronco' : 'laçar o tronco'); e.hidden = !perto; if (perto) { e.disabled = v > 2.6; e.textContent = v > 2.6 ? 'Devagar para encostar' : (matchMedia('(pointer:coarse)').matches ? '' : 'Espaço: ') + (matchMedia('(pointer:coarse)').matches ? 'Encostar em ' : 'encostar em ') + (perto === 'base' ? (V && modo === 'vida' && V.temObra('terreno') ? 'na sua base' : 'no terreno à venda') : VILAS[perto].n); if (perto === 'base') e.textContent = e.textContent.replace('em na', 'na').replace('em no', 'no'); }
  }
  function tecla(e) { // devolve true quando a tecla já foi usada
    ultimaTecla = true; if (e.code === 'KeyG') { lacar(); return true; } if (e.code === 'KeyF' && modo === 'vida' && !amarra) { abrirMarmita(); return true; }
    if (e.code === 'Space') { if (['INPUT', 'SELECT', 'SUMMARY'].includes(e.target.tagName) || e.target.tagName === 'BUTTON' && e.target.id !== 'soltar') return true; e.preventDefault(); if (amarra) soltar(); else if (perto && frouxo() <= 2.6) encostar(perto); return true; }
    if (amarra && modo !== 'vida') { if (['KeyW', 'ArrowUp', 'KeyS', 'ArrowDown', 'KeyR', 'KeyB'].includes(e.code)) soltar(); return false; }
    if (amarra) { if (['KeyW', 'ArrowUp'].includes(e.code) && !$('praca').contains(document.activeElement)) { soltar(); return false; } return !['KeyT', 'KeyM', 'KeyC', 'KeyH', 'Escape', 'Tab', 'Enter'].includes(e.code); }
    if (modo !== 'vida') return false; if (e.code === 'KeyB') { J.aviso(V.temObra('trapiche') ? 'Seus barcos ficam no trapiche da sua base' : 'Seus barcos ficam em Porto Barranco'); return true; } if (e.code === 'KeyR') { rebocar(); return true; } return false;
  }
  function riscar(c, px, pz) { // os caminhos no mapa: o seguido forte, os outros fininhos
    const sg = V.s.segue?.id; c.save(); c.lineJoin = c.lineCap = 'round'; for (const r of [...V.s.rotas].sort((a, b) => (a.id === sg) - (b.id === sg))) { const eu = r.id === sg; c.beginPath(); for (const [x, z] of r.p) c.lineTo(px(x), pz(z)); if (eu) { c.setLineDash([]); c.strokeStyle = '#2b1a10'; c.lineWidth = 6; c.stroke(); } c.setLineDash(eu ? [] : [3, 6]); c.strokeStyle = eu ? '#f0b62e' : '#fbf1d8'; c.lineWidth = eu ? 3.5 : 2; c.stroke(); } c.restore();
  }
  function mapa(c, px, pz, ve = () => true) { const l = V && modo === 'vida' ? new Set([...V.s.gente, ...V.s.volumes, ...V.s.fretes].map(p => p.para)) : new Set(); if (V && modo === 'vida') riscar(c, px, pz); c.save(); c.font = '700 17px Rubik, sans-serif'; c.lineJoin = 'round'; for (const id in VILA) { const v = VILA[id]; if (!l.has(id) && !ve(v.x, v.z)) continue; const x = px(v.x), z = pz(v.z), esq = x > 85; c.beginPath(); c.arc(x, z, 6, 0, 7); c.fillStyle = l.has(id) ? '#c5301f' : '#fbf1d8'; c.strokeStyle = '#2b1a10'; c.lineWidth = 3; c.fill(); c.stroke(); const n = id === 'base' ? (V && modo === 'vida' && V.temObra('terreno') ? 'Base' : 'À venda') : v.curto; c.textAlign = esq ? 'right' : 'left'; c.strokeStyle = '#fbf1d8'; c.lineWidth = 4; const tx = x + (esq ? -11 : 11); const ty = z + (id === 'base' ? 20 : -9); c.strokeText(n, tx, ty); c.fillStyle = '#2b1a10'; c.fillText(n, tx, ty); } for (const q of patio.l.values()) if (ve(q.x, q.z)) { c.save(); c.translate(px(q.x), pz(q.z)); c.rotate(-q.yaw); c.beginPath(); c.ellipse(0, 0, 3, 3 + q.K.L * .5, 0, 0, 7); c.fillStyle = '#f0b62e'; c.strokeStyle = '#2b1a10'; c.lineWidth = 2; c.fill(); c.stroke(); c.restore(); } c.restore(); if (modo === 'vida') equipe.mapa(c, px, pz); }

  const destinos = () => modo === 'vida' ? [...new Set([...V.s.gente, ...V.s.volumes, ...V.s.fretes].map(p => p.para))] : [];
  return { patio, verPatio, destinos, bordo, cordame, equipe, feitas, lacar, get laco() { return laco; }, get mira() { return mira; }, rota, amarrar, olhar, comando, passo, quadro, tecla, rumo, mapa, viagem, comecar, livre, salvar, soltar, encostar, pesar, get modo() { return modo; }, get V() { return V; }, get cam() { return cam; }, get amarra() { return amarra; }, get perto() { return perto; }, temSalvo: () => !!salva()?.s, eraVida: () => salva()?.modo === 'vida', estado: () => modo === 'vida' ? { x: sim.b.x, z: sim.b.z, yaw: sim.b.yaw } : null };
}
