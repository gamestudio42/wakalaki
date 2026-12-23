// A pesca em dupla: você rema e segura a canoa, o parceiro joga a tarrafa da proa. Acontece no próprio rio, sem parar o tempo.
// Tarrafa e não fisga: o Decreto 14.084/2009 de Rondônia proíbe a fisga e libera a tarrafa de malha 50 mm ao pescador profissional.
import * as T from 'three';
import { Obra } from './estaleiro.js';
import { defeso } from './economia.js';
import { ico } from './icones.js';
import { FROTA } from './frota.js';
import { clamp } from './rio.js';
import { VILA } from './vilas.js';
import { PEIXES, COTA, vedado, ambiente, sortearRede, guardarPeixe, cabeHoje, anotar, porque, pesoDe } from './pesca.js';

const BARCOS = { montaria: [.12, 1.42], rabeta: [.14, 2.35] }; // canoas de remo com a proa livre: altura e lugar de quem joga
const PERTO = 1.5, LONGE = 6.8, ABRE = .85; // alcance do lance, medido da proa, e meia abertura em radianos
const N = 16, TAU = Math.PI * 2, volta = a => Math.atan2(Math.sin(a), Math.cos(a)), R = Math.random;

export function criarDupla({ rio, sim, rel, vida, aviso, vis, cena, grupo, bichos, pescaria, soar }) {
  let on = false, est = '', t = 0, card = null, homem = null, casco = null, barcoT = null, mira = 0, firmes = 0, nMira = 0, q = 1, erros = 0, rede = null, bat = 0, tocou = null, som = 0, passada = 0, lances = 0, V = null, parado = null;
  const dedo = () => matchMedia('(pointer:coarse)').matches, dono = () => vida.modo === 'vida' ? vida.V : null, qual = () => Object.keys(BARCOS).find(k => FROTA[k].nome === sim.T.nome);

  // ---------- desenho: cardume, alcance e quem vai na proa ----------
  const g = new T.Group(); g.visible = false; cena.add(g);
  const fo = new T.Shape(); fo.moveTo(0, .34); fo.quadraticCurveTo(.13, .12, .03, -.2); fo.lineTo(.12, -.36); fo.lineTo(0, -.29); fo.lineTo(-.12, -.36); fo.lineTo(-.03, -.2); fo.quadraticCurveTo(-.13, .12, 0, .34);
  const peixes = new T.InstancedMesh(new T.ShapeGeometry(fo, 4).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#2a2417', transparent: true, opacity: .62, side: T.DoubleSide, depthWrite: false }), N); peixes.frustumCulled = false; peixes.renderOrder = 3; g.add(peixes);
  const p = []; for (let i = 0; i <= 18; i++) { const a = -ABRE + 2 * ABRE * i / 18; p.push(new T.Vector3(Math.sin(a) * LONGE, 0, Math.cos(a) * LONGE)); } for (let i = 18; i >= 0; i--) { const a = -ABRE + 2 * ABRE * i / 18; p.push(new T.Vector3(Math.sin(a) * PERTO, 0, Math.cos(a) * PERTO)); }
  const leque = new T.LineLoop(new T.BufferGeometry().setFromPoints(p), new T.LineBasicMaterial({ color: '#fbf1d8', transparent: true, opacity: .7, depthWrite: false })); leque.frustumCulled = false; leque.renderOrder = 3; g.add(leque);
  const cClaro = new T.Color('#fbf1d8'), cBom = new T.Color('#f0b62e'), M = new T.Matrix4(), Q = new T.Quaternion(), Y = new T.Vector3(0, 1, 0), S = new T.Vector3(), O = new T.Vector3(), nada = new T.Matrix4().makeScale(0, 0, 0);
  function embarcaParceiro() {
    const [y, z] = BARCOS[qual()], o = new Obra(); o.gente(0, 0, 0, 2, false, 0, 'tarrafa'); homem = o.fim(); homem.userData.povo.solto = true; homem.position.set(0, y, z); casco = grupo(); casco.add(homem); barcoT = sim.T;
    if (!rede && pescaria.gente[0]) { rede = pescaria.gente[0].rede.clone(); rede.visible = false; rede.frustumCulled = false; cena.add(rede); }
  }
  function descarta() { homem?.removeFromParent(); homem?.traverse(o => o.geometry?.dispose()); homem = casco = null; if (rede) rede.visible = false; }

  // ---------- a caixa de baixo ----------
  document.head.insertAdjacentHTML('beforeend', `<style>#dupla{position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:3;box-sizing:border-box;width:min(430px,calc(100vw - 32px));padding:10px 14px 12px;border:3px solid var(--papel);background:var(--tinta);color:var(--papel);display:grid;grid-template-columns:auto 1fr auto;gap:4px 14px;align-items:center}#dupla[hidden]{display:none}
#dupla b{font:700 19px/1.15 var(--letra);display:block}#dupla small{font-size:15px;line-height:1.3;display:block}#dupla i{width:30px;height:30px;display:grid;place-items:center;transition:opacity .2s}#dupla i svg{width:30px;height:30px}#dupla button{font:700 17px/1 var(--letra);min-height:44px;padding:5px 14px 0;border:2px solid var(--papel);background:var(--tinta);color:var(--papel)}#dupla button:hover:enabled,#dupla .sim{background:var(--azul)}#dupla button:disabled{opacity:.6}
#dupla .mira{grid-column:1/-1;height:12px;border:2px solid var(--papel);margin-top:4px}#dupla .mira span{display:block;height:100%;width:0;background:var(--amar)}#dupla .esc{grid-column:1/-1;display:grid;gap:8px}#dupla .esc button{padding:9px 14px 7px;text-align:left}#dupla .esc .ico{float:left;width:30px;height:30px;margin:1px 12px 0 0;color:var(--amar)}#dupla .esc [data-d=nada]{line-height:30px}#dupla .esc small{font:400 15px/1.3 Rubik,sans-serif;margin-top:3px}
body:has(#praca:not([hidden])) #dupla,body:has(#abertura:not(.foi)) #dupla{display:none}@media(pointer:coarse){#dupla{bottom:228px}}@media(pointer:coarse) and (max-width:560px){#dupla:not(:has(.esc)){top:92px;bottom:auto}}@media(pointer:coarse) and (max-width:900px){body:has(.folha:not([hidden],dialog)) #dupla{display:none}}
@media(max-height:480px){#dupla{padding:6px 10px 8px}#dupla small{font-size:13px}#dupla b{font-size:16px}#dupla button{min-height:38px}body:has(.folha:not([hidden],dialog)) #dupla{display:none}}@media(max-height:480px) and (pointer:coarse){#dupla{bottom:10px;width:min(360px,calc(100vw - 330px))}}</style>`);
  const cx = document.createElement('div'); cx.id = 'dupla'; cx.hidden = true; document.body.append(cx); const $q = s => cx.querySelector(s); let menu = false, dito = '';
  const dizer = (h, s) => { if (dito === h + s) return; dito = h + s; $q('b').textContent = h; $q('small').textContent = s; };
  const tela = () => document.getElementById('tela').focus({ preventScroll: true });
  function escolher() { // P abre a pergunta; em barco sem proa livre vai direto para a linha
    if (on) { encerrar('O parceiro desceu. Boa pescaria'); return true; } if (menu) { fecharMenu(); return true; } if (!qual() || !vida.modo || vida.amarra || window.pausa) return false;
    const d = dono() && defeso(rel.ano), v = vedado(sim.b.x, sim.b.z), nao = v ? `Proibido aqui: menos de 200 m ${v.n}.` : d ? 'No defeso, de 15 de novembro a 15 de março, só linha ou caniço.' : '';
    menu = true; cx.innerHTML = `<div class="esc" role="group" aria-label="Jeito de pescar"><button data-d="dupla" class="${nao ? '' : 'sim'}" ${nao ? 'disabled' : ''}>${ico('tarrafa')}Em dupla, na tarrafa<small>${nao || 'Você rema, o parceiro lança'}</small></button><button data-d="linha">${ico('linha')}Sozinho, na linha<small>De barco parado</small></button><button data-d="nada">${ico('voltar')}Agora não</button></div>`; cx.hidden = false; document.getElementById('pescar').hidden = true; $q('button:enabled').focus({ preventScroll: true }); return true;
  }
  function fecharMenu() { menu = false; cx.hidden = true; tela(); }
  cx.onclick = e => { const d = e.target.closest('[data-d]')?.dataset.d; if (!d) return; if (d === 'sai') return encerrar('O parceiro desceu. Boa pescaria'); fecharMenu(); if (d === 'dupla') comecar(); if (d === 'linha') window.pescaria.abrir(); };
  addEventListener('keydown', e => { if (e.code === 'Escape' && menu) { e.stopImmediatePropagation(); fecharMenu(); } }, true);

  // ---------- começar e parar ----------
  function comecar() {
    if (on || !qual()) return false; on = true; V = dono(); bat = sim.batidas; lances = 0; tocou = null; embarcaParceiro(); g.visible = true; dito = '';
    cx.innerHTML = '<i><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 2 25 27 15 21 5 27Z" fill="#f0b62e"/></svg></i><div aria-live="polite"><b></b><small></small></div><button data-d="sai">Parar</button><div class="mira" aria-hidden="true"><span></span></div>'; cx.hidden = false; procurar(); return true;
  }
  function encerrar(h) { if (!on) return; on = false; est = ''; g.visible = false; cx.hidden = true; card = null; descarta(); if (h) aviso(h, 3); }
  const serve = (x, z) => { const h = rio.prof(x, z); if (h < .8 || h > 3 || vedado(x, z)) return false; const [u, v] = rio.corrente(x, z); if (Math.hypot(u, v) > .42) return false; for (const a of [0, 1.57, 3.14, 4.71]) if (rio.prof(x + Math.sin(a) * 3.5, z + Math.cos(a) * 3.5) < .5) return false; for (const o of sim.perto(x, z, 3)) if (sim.ativo(o) && Math.hypot((o.ax + o.bx) / 2 - x, (o.az + o.bz) / 2 - z) < 3 + o.r) return false; return !Object.values(VILA).some(w => Math.hypot(w.x - x, w.z - z) < w.h + 6); };
  const beirada = (o, x, z) => { const u = o.bx - o.ax, v = o.bz - o.az, k = clamp(((x - o.ax) * u + (z - o.az) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(o.ax + u * k - x, o.az + v * k - z); };
  const livre = (x0, z0, x1, z1) => { for (let i = 1; i < 12; i++) { const x = x0 + (x1 - x0) * i / 12, z = z0 + (z1 - z0) * i / 12; if (rio.prof(x, z) < sim.T.calado + .1) return false; for (const o of sim.perto(x, z, 2)) if (sim.ativo(o) && beirada(o, x, z) < o.r + 1) return false; } return true; }; // nada de trapiche ou tronco no meio do caminho
  function achar(de, ate) { const b = sim.b; for (let i = 0; i < 260; i++) { const a = R() * TAU, d = de + (ate - de) * R(), x = b.x + Math.sin(a) * d, z = b.z + Math.cos(a) * d; if (serve(x, z) && livre(b.x, b.z, x, z)) return { x, z }; } return null; }
  const desvio = p => Math.abs(volta(Math.atan2(p.x - sim.b.x, p.z - sim.b.z) - sim.b.yaw)); // de preferência, à frente da proa
  function procurar(perto) {
    const s = [0, 1, 2, 3].map(() => achar(perto ? 16 : 18, 34)).filter(Boolean).sort((p, q) => desvio(p) - desvio(q))[0] || achar(20, 60) || achar(30, 110); mira = 0; card = s && { ...s, a: R() * TAU, susto: 0, f: R() * 9, n: 0 }; est = card ? 'busca' : 'vazio'; t = 0;
  }
  function espantou() { est = 'fugiu'; t = 0; soar('peixe', card.x, card.z); for (let i = 0; i < 3; i++) bichos.respingo(card.x + R() * 2 - 1, card.z + R() * 2 - 1, 4, 1.8); dizer('O cardume se espantou', 'Chegue com remada leve, sem bater no casco.'); }

  function resultado() {
    const b = sim.b, lugar = ambiente(rio, card.x, card.z), fase = V ? rel.fase : 'vazante', bom = clamp(q * (1 - erros), 0, 1), n = bom < .22 ? 0 : Math.max(1, Math.round(bom * (5 + R() * 5))), l = []; for (let i = 0; i < n; i++) { const f = sortearRede({ onde: lugar, hora: rel.hora, fase }); if (f) l.push(f); } lances++; est = 'mostra'; t = 0;
    if (!l.length) return dizer('A rede veio vazia', erros > .4 ? 'A canoa correu demais na hora de puxar.' : 'Na próxima, deixe a canoa mais quieta.');
    soar('peixe', b.x, b.z); const c = {}; for (const f of l) c[f.k] = (c[f.k] || 0) + 1; const veio = Object.entries(c).map(([k, m]) => `${m} ${PEIXES[k].n.toLowerCase()}${m > 1 ? (/[rl]$/.test(k) ? 'es' : 's') : ''}`).join(', '), total = l.reduce((s, f) => s + f.kg, 0), h = `Veio ${veio}`;
    if (!V) return dizer(h, `${pesoDe(total)}. No passeio livre, tudo volta para o rio.`);
    for (const f of l) anotar(V, f); let meu = 0; for (const f of l.sort((x, y) => x.kg - y.kg)) if (meu + f.kg <= Math.max(total / 3, l[0].kg) && !porque(f, rel.ano) && cabeHoje(V, f.kg) && guardarPeixe(V, f)) meu += f.kg; // a parte de quem rema: um terço, para comer
    vida.salvar(); dizer(h, meu ? `Sua parte: ${pesoDe(meu)}, para comer. O resto é do parceiro.` : `Você já tem os ${COTA} kg de hoje. Este lance é do parceiro.`);
  }

  // ---------- a cada quadro, com o rio andando ----------
  const proa = () => { const b = sim.b, z = BARCOS[qual()][1]; return [b.x + Math.sin(b.yaw) * z, b.z + Math.cos(b.yaw) * z]; };
  function atualizar(dt, tempo) {
    if (menu && (vida.amarra || !qual() || !vida.modo)) fecharMenu(); if (!on) return;
    if (!vida.modo || vida.amarra || sim.T !== barcoT || grupo() !== casco || dono() !== V) return encerrar(); const b = sim.b; if (V && defeso(rel.ano)) return encerrar('Começou o defeso: a tarrafa fica guardada até 15 de março'); if (vedado(b.x, b.z)) return encerrar(`Aqui é proibido pescar: fica a menos de 200 m ${vedado(b.x, b.z).n}`);
    t += dt; const [px, pz] = proa(), nv = rio.nivel; leque.position.set(px, nv + .13, pz); leque.rotation.y = b.yaw; let dentro = false, d = 1e9, a = 0, firme = 0;
    if (est === 'vazio') { dizer('Nenhum cardume por aqui', 'Reme para a beira ou para o lago, de água mansa.'); if (t > 4) procurar(); }
    if (card) {
      const c = card; d = Math.hypot(c.x - px, c.z - pz); a = volta(Math.atan2(c.x - px, c.z - pz) - b.yaw); dentro = d > PERTO && d < LONGE && Math.abs(a) < ABRE;
      const v = Math.hypot(b.vx, b.vz); firme = clamp(1.25 - v / .75 - Math.abs(b.r) / .45, 0, 1);
      if (est === 'busca') {
        if (d > 130) return procurar(); // ficou para trás
        // o que o peixe sente: motor, pressa, remada forte e pancada, sempre mais de perto
        const db = Math.hypot(c.x - b.x, c.z - b.z), sente = clamp(1 - (db - 3) / 11, 0, 1); let s = 0; if (Math.abs(b.gas) > .15) s += 1.1 * clamp(1 - (db - 6) / 26, 0, 1) * dt; s += sente * Math.max(0, Math.abs(b.uf) - 1.1) * .7 * dt; if (db < sim.T.L * .8) s += .9 * dt;
        if (b.rem?.tocou && b.rem !== tocou) { tocou = b.rem; s += sente * .055 * b.rem.forca * (1 + Math.abs(b.uf)); } if (sim.batidas !== bat) { bat = sim.batidas; s += sente * .6; } c.susto = clamp(c.susto + s - .075 * dt, 0, 1); if (c.susto >= 1) espantou();
        else if (dentro) {
          mira = clamp(mira + (firme > .12 ? firme / 1.6 : -.2) * dt, 0, 1); firmes += firme * dt; nMira += dt;
          dizer(firme > .5 ? 'Segure assim' : 'Agora segure a canoa', firme > .5 ? 'O parceiro está mirando.' : dedo() ? 'Segure o botão de remo para frear.' : 'Segure Q ou E para frear com o remo.');
          if (mira >= 1) { est = 'lanca'; t = 0; q = .35 + .65 * clamp(firmes / nMira, 0, 1); q *= 1 - .45 * c.susto; erros = 0; parado = [b.x, b.z]; c.ax = px; c.az = pz; soar('laco', px, pz); dizer('Lançou', 'Segure firme enquanto a rede abre.'); }
        } else {
          mira = Math.max(0, mira - .6 * dt); if (!mira) firmes = nMira = 0; const lado = Math.abs(a) < .45 ? 'à frente' : Math.abs(a) > 2.5 ? 'atrás' : a > 0 ? 'à esquerda' : 'à direita';
          if (c.susto > .5) dizer('O cardume está arisco', 'Pare de remar um pouco e deixe acalmar.'); else if (d < 13) dizer(d < PERTO ? 'Perto demais: recue devagar' : 'Agora, remada leve', `Ponha a proa no cardume, a ${LONGE | 0} m ou menos.`); else dizer(`Cardume a ${Math.round(d / 5) * 5} m, ${lado}`, 'Siga a seta. De perto, vá devagar.');
        }
      } else if (est === 'lanca' && t > 1.05) { est = 'puxa'; t = 0; soar('peixe', c.x, c.z); bichos.anel(c.x, c.z, 2.6, 2.2); bichos.respingo(c.x, c.z, 9, 2); dizer('Segure: a rede está vindo', 'Se a canoa correr, o peixe escapa.'); }
      else if (est === 'puxa') { const cor = Math.hypot(b.x - parado[0], b.z - parado[1]); erros = clamp((cor - 1.6) / 4, 0, 1); if (t > 4.2) resultado(); }
      else if (est === 'mostra' && t > 5 || est === 'fugiu' && t > 3) return procurar(est === 'fugiu');
      if ((som -= dt) < 0) { som = 1.1 + R() * 1.3; if (est === 'busca') { const e = R() * TAU, r = R() * 1.6; bichos.anel(c.x + Math.sin(e) * r, c.z + Math.cos(e) * r, .7 + .5 * R(), 1.5); if (R() < .35) { bichos.respingo(c.x + Math.sin(e) * r, c.z + Math.cos(e) * r, 3, 1.3); if (d < 30) soar('peixe', c.x, c.z); } } }
    }
    desenhar(dt, tempo, px, pz, a, d, dentro); passada = d;
  }
  function desenhar(dt, tempo, px, pz, a, d, dentro) {
    const nv = rio.nivel, c = card, vivo = c && (est === 'busca' || est === 'lanca' || est === 'fugiu'); for (let i = 0; i < N; i++) { if (!vivo) { peixes.setMatrixAt(i, nada); continue; } const f = i * 2.4 + c.f, som_ = est === 'fugiu' ? t * 5 : 0, r = .5 + 1.25 * ((i * .618) % 1) + som_, w = f + tempo * (.55 + .9 * c.susto) * (i % 2 ? 1 : .8); S.setScalar((.85 + (i % 4) * .12) * (est === 'fugiu' ? Math.max(0, 1 - t / 1.1) : 1)); Q.setFromAxisAngle(Y, som_ ? f : w + Math.PI / 2); M.compose(O.set(c.x + Math.sin(som_ ? f : w) * r, nv + .1, c.z + Math.cos(som_ ? f : w) * r * .8), Q, S); peixes.setMatrixAt(i, M); } peixes.instanceMatrix.needsUpdate = true;
    leque.visible = est === 'busca' && d < 17; leque.material.color.copy(dentro ? cBom : cClaro); const barra = $q('.mira span'); barra.style.width = `${Math.round((est === 'busca' ? mira : est === 'puxa' ? 1 - erros : est === 'lanca' ? 1 : 0) * 100)}%`; $q('i').style.opacity = est === 'busca' ? 1 : .25; if (c) $q('i').style.transform = `rotate(${vis.ang + vis.giro - Math.atan2(c.x - px, c.z - pz)}rad)`;
    // o parceiro acompanha o peixe com o corpo e joga
    const alvo = c && d < 20 && est !== 'mostra' && est !== 'fugiu' ? clamp(a, -1, 1) : 0, gesto = est === 'lanca' ? Math.sin(Math.min(1, t / .55) * Math.PI) : 0; homem.rotation.y += (alvo - gesto * .7 * Math.sign(alvo || 1) - homem.rotation.y) * Math.min(1, dt * (gesto ? 11 : 4)); homem.userData.povo.l[0].lance = est === 'lanca' ? (t < .3 ? 1 : 2) : est === 'puxa' ? 3 : 0;
    if (!rede) return; if (est !== 'lanca' && est !== 'puxa') { rede.visible = false; return; } rede.visible = true; const w = est === 'lanca' ? clamp(t / 1.05, 0, 1) : 1, vem = est === 'puxa' ? clamp((t - .9) / 3.1, 0, 1) : 0, abre = w * w * (3 - 2 * w), x0 = est === 'lanca' ? c.ax : c.x, z0 = est === 'lanca' ? c.az : c.z, x1 = est === 'lanca' ? c.x : px, z1 = est === 'lanca' ? c.z : pz, u = est === 'lanca' ? w : vem, larg = (.25 + abre * 2.15) * (1 - vem * .82);
    rede.position.set(x0 + (x1 - x0) * u, nv + (est === 'lanca' ? 1.5 * (1 - w) + 3.2 * w * (1 - w) + .1 : .06 - Math.min(.4, t * .5) + vem * .75), z0 + (z1 - z0) * u); rede.rotation.y = tempo * .6; rede.scale.set(larg, .5 + (1 - abre) * .9 - (est === 'puxa' ? .3 : 0) + vem * .8, larg);
  }
  return window.dupla = { atualizar, escolher, comecar, encerrar, procurar, serve, get ativa() { return on || menu; }, get on() { return on; }, get est() { return est; }, get card() { return card; }, get mira() { return mira; }, get q() { return q; }, get erros() { return erros; }, get lances() { return lances; }, get homem() { return homem; }, get d() { return passada; } }; // para testes no console
}
