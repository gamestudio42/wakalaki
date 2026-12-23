// O que toca no rio e quando: rádio de bordo, festa a bordo, radinho das vilas, barcos que passam com música, e o momento da viagem para a trilha.
import { ESTACOES } from './radio.js';
import { Momento } from './musica.js';
import { Baile, COM_RADIO, COM_FESTA } from './baile.js';

const LISTA = Object.keys(ESTACOES), DAVILA = { porto: ['tecno', 'brega'], sitio: ['forro', 'beiradao'], lago: ['beiradao', 'boi'], boa: ['forro', 'brega'], sumauma: ['boi', 'carimbo'], barra: ['tecno', 'forro', 'carimbo'], roca: ['beiradao', 'forro'] };
const GRANDES = ['batelao', 'linha', 'recreio', 'balsa'], sorte = l => l[Math.floor(Math.random() * l.length)];
const cruzeiro = K => K.E ? (Math.sqrt(K.l * K.l + 4 * K.q * K.E) - K.l) / (2 * K.q) : 1.6;

export class Sonoro {
  // J: { op, guardar, som, vida, sim, noite, casas, bichos, barco, id, ligar, aviso, calmo }
  constructor(J) { Object.assign(this, { J, momento: new Momento(), baile: new Baile(), festa: false, t: 0, rad: null, folga: 25, antes: '', vistos: new Map(), quadro: 0, dono: null, passa: new Map() }); const o = J.op; o.radio = !!o.radio; if (!ESTACOES[o.estacao]) o.estacao = 'tecno'; }
  get tem() { return COM_RADIO.includes(this.J.id()); }
  get salao() { return COM_FESTA.includes(this.J.id()); }
  get toca() { return this.tem && this.J.op.radio; }
  ligar(v = !this.J.op.radio) {
    const { J } = this; if (!this.tem) { J.aviso('Rádio de bordo é para barco maior: batelão, linha, recreio e balsa', 3); return; } J.ligar(); J.op.radio = v; if (!v) this.acabar(); J.guardar(); J.aviso(v ? `Rádio ligado: ${ESTACOES[J.op.estacao].n}` : 'Rádio desligado');
  }
  trocar(est) {
    const { J } = this; if (!this.tem) { this.ligar(); return; } J.ligar(); J.op.estacao = est || LISTA[(LISTA.indexOf(J.op.estacao) + (J.op.radio ? 1 : 0)) % LISTA.length]; J.op.radio = true; J.guardar(); J.aviso(`Rádio: ${ESTACOES[J.op.estacao].n}`);
  }
  naoDa() { const { vida } = this.J; return !this.salao ? 'Festa a bordo é no recreio ou no barco de linha' : vida.modo === 'vida' ? vida.V.podeFestejar() : ''; }
  festejar() {
    const { J } = this; if (this.festa) { this.acabar(); J.aviso('Acabou a festa'); return; } const nao = this.naoDa(); if (nao) { J.aviso(nao, 3); return; }
    J.ligar(); J.op.radio = true; J.guardar(); this.festa = true; J.aviso('Festa a bordo!', 2.5);
  }
  acabar() { this.festa = false; this.baile.tirar(); if (this.dono) for (const c of this.dono) c.rotation.z = 0; this.dono = null; this.J.noite.festa = null; this.J.bichos.som = 0; }
  // chamado por quadro. vila: a mais perto, com a distância; ano: festa do calendário acontecendo aqui
  passo(dt, { vila, ano, chuva, corrente, hora }) {
    const { J, momento } = this, { vida, sim, noite } = J, som = J.som(), b = sim.b, id = J.id(), l = []; this.t += dt; const vel = Math.hypot(b.vx, b.vz);
    momento.passo(dt, { vel, cruzeiro: cruzeiro(sim.T), gas: b.gas, leme: b.leme || 0, chuva, corrente, amarrado: !!vida.amarra, vila: vila?.d ?? 99, hora });
    if ((this.quadro -= dt) < 0) { this.quadro = .5; for (const [k, d] of J.bichos.avistar(b)) if (d < 30 && this.t - (this.vistos.get(k) ?? -1e3) > 150) { this.vistos.set(k, this.t); if (vel < cruzeiro(sim.T) * .8) momento.ouvir(16); } }
    if (this.festa && this.naoDa()) { const n = this.naoDa(); this.acabar(); J.aviso(n, 3); }
    if (this.toca) l.push({ k: 'bordo', est: J.op.estacao, jeito: this.festa ? 'festa' : 'bordo', x: b.x, z: b.z, vol: vida.amarra ? .8 : 1, eco: this.festa ? .42 : .18 });
    // os outros barcos grandes: um ou outro passa com o rádio ligado
    let outro = false; if (vida.modo === 'vida' && !this.toca && !ano) for (const w of vida.equipe.l) { const d = w.fase === 'vai' && isFinite(w.x) && GRANDES.includes(w.b) ? Math.hypot(w.x - b.x, w.z - b.z) : 1e9; if (d > 105) { this.passa.delete(w); continue; } if (!this.passa.has(w)) this.passa.set(w, Math.random() < .5 ? sorte(LISTA) : ''); const est = this.passa.get(w); if (est && !outro && d < 95) { outro = d < 55; l.push({ k: 'outro', est, jeito: 'bordo', x: w.x, z: w.z, vol: .8 * Math.min(1, (95 - d) / 30), eco: .3 }); } }
    const cala = this.radinho(dt, l, { vila, ano, hora, ocupado: this.toca || outro, som }); this.dancar(dt, vila, noite, id, som);
    J.bichos.som = this.festa ? 1.4 : this.toca ? .35 : 0; if (this.festa && vida.modo === 'vida' && !vida.amarra) vida.V.festejar(dt); // conta em viagem, não amarrado
    return { radios: l, cede: this.toca || outro && !ano, cala, momento };
  }
  // o radinho de pilha da vila: às vezes, de uma casa qualquer, e depois bastante silêncio
  radinho(dt, l, { vila, ano, hora, ocupado, som }) {
    let r = this.rad; this.folga -= dt; const b = this.J.sim.b, acordados = hora > 6 && hora < 21;
    if (vila && vila.id !== this.antes) { this.antes = vila.id; this.sorteia = true; } if (!vila && this.antes && (this.longe = (this.longe || 0) + dt) > 30) { this.antes = ''; } if (vila) this.longe = 0;
    if (!r && vila && acordados && !ano && !ocupado && this.folga < 0 && this.sorteia) {
      this.sorteia = false; const c = this.J.noite.lamp.filter(q => q.id === vila.id && !q.k && !q.boia); if (c.length && Math.random() < .42) { const q = sorte(c); r = this.rad = { x: q.x, z: q.z, est: sorte(DAVILA[vila.id] || LISTA), resta: 45 + Math.random() * 45, espera: 0, vol: 1 }; } else { this.folga = 100; this.sorteia = !!this.J.vida.amarra; }
    }
    if (ocupado) this.folga = Math.max(this.folga, 40); if (!r) return false; const d = Math.hypot(r.x - b.x, r.z - b.z); if (ano || ocupado || d > 110) r.resta = Math.min(r.resta, 0);
    if (!r.liga) { r.espera += dt; if (r.resta <= 0) { this.rad = null; return false; } if (!som?.musica?.nome) r.liga = true; else { if (r.espera > 60) { this.rad = null; this.folga = 60; } return true; } } // espera a trilha acabar a frase
    if ((r.resta -= dt) <= 0) { this.rad = null; this.folga = 150 + Math.random() * 120; this.sorteia = !!this.J.vida.amarra; return false; }
    l.push({ k: 'vila', est: r.est, jeito: 'pilha', x: r.x, z: r.z, vol: 1.7 * Math.min(1, r.resta / 4), eco: .3 }); return true;
  }
  dancar(dt, vila, noite, id, som) {
    const { J } = this, g = J.barco(); if (!this.festa) { if (this.baile.g) this.acabar(); return; } if (this.baile.id !== id || this.baile.g?.parent !== g) this.baile.montar(id, J.sim.T, g);
    const m = som?.radio?.batida?.('bordo'), alvo = m ? m.t : (this.bt || 0) + dt * 1.7; this.bt = m && Math.abs(alvo - this.bt) < 1 ? this.bt + dt * m.bpm / 60 + (alvo - this.bt - dt * m.bpm / 60) * .2 : alvo; const n = J.vida.modo === 'vida' ? Math.max(1, Math.floor(J.vida.V.dancam / 2)) : 9;
    noite.festa = this.baile.atualizar(dt, this.bt, noite.n, n, g, J.calmo); const s = Math.sin(this.bt * Math.PI / 2); // quem está sentado balança junto
    this.dono = g.children.find(c => c.name === 'povo')?.children || []; this.dono.forEach((c, i) => { if (c.position.y) c.rotation.z = (i % 2 ? 1 : -1) * s * .09; });
    if (vila && vila.d < 58) J.casas.vilas[vila.id]?.fila?.forEach((q, i) => { q.position.y = .48 + Math.abs(Math.sin(this.bt * Math.PI + i)) * .06; }); // no flutuante, também
  }
}
export { ESTACOES };
