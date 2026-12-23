// Os barcos dos funcionários: escolhem o caminho por água, navegam, desviam, encostam e aparecem no mapa.
import * as T from 'three';
import { VILA, LARG } from './vilas.js';
import { FROTA } from './frota.js';
import { BARCOS, PILOTOS } from './economia.js';
import { construir } from './estaleiro.js';
import { Bordo } from './casario.js';
import { fitas } from './festas.js';
import { Rota } from './rota.js';
import { X0, NX, C, clamp, smooth } from './rio.js';

const volta = a => Math.atan2(Math.sin(a), Math.cos(a)), VE = 175, PARADO = 15, TENTA = 12; // até onde se desenha (m), tempo na parada e entre tentativas (s)
const distSeg = (px, pz, o) => { const ux = o.bx - o.ax, uz = o.bz - o.az, k = clamp(((px - o.ax) * ux + (pz - o.az) * uz) / (ux * ux + uz * uz || 1), 0, 1); return Math.hypot(px - o.ax - ux * k, pz - o.az - uz * k); };

export class Equipe {
  constructor(J) { this.enfeite = null; this.mais = []; this.J = J; this.g = new T.Group(); this.vivos = new Map(); this.rota = new Rota({ rio: J.rio, fixos: [], T: FROTA.rabeta }); this.rota.solto = 5; } // J: sim, rio, casas, cordame, vida(), acertou(w, r), fumaca()
  get l() { return this.J.vida()?.s.equipe || []; }

  // ---------- lugar de encostar e caminho ----------
  livreEm(x, z, yaw, K, w, folga = .5) {
    const { rio, sim } = this.J, s = Math.sin(yaw), c = Math.cos(yaw);
    for (const f of [-1, -.5, 0, .5, 1]) for (const l of [-1, 1]) if (rio.prof(x + s * f * K.L + c * l * K.W, z + c * f * K.L - s * l * K.W) < K.calado + .2) return false;
    const casco = { ax: x - s * K.meio, az: z - c * K.meio, bx: x + s * K.meio, bz: z + c * K.meio };
    for (const o of sim.perto(x, z, K.L + 4)) if (rio.nivel - o.topo < K.calado + .1) for (let q = 0; q <= 1; q += .25) if (distSeg(o.ax + (o.bx - o.ax) * q, o.az + (o.bz - o.az) * q, casco) < K.raio + o.r + folga) return false;
    for (const o of this.l) if (o !== w && o.alvo && Math.hypot(o.alvo.x - x, o.alvo.z - z) < K.L + FROTA[o.b].L + 2) return false;
    return true;
  }
  ponto(id, w) { // na ponta do flutuante, sem tomar o lado onde o jogador encosta
    const v = VILA[id], K = FROTA[w.b]; let m = null;
    for (let b = v.h + K.L + 1.5; b < v.h + K.L + 46; b += 2) for (const lado of [1, -1]) for (let a = 0; a < 40; a += 2) {
      const nota = b - v.h - K.L + a * .8; if (m && nota >= m.nota) break; const [x, z] = v.mundo(-v.terra * a, lado * b); if (this.livreEm(x, z, v.yaw, K, w)) { m = { x, z, yaw: v.yaw, nota, lado }; break; }
    } return m;
  }
  caminho(K, x, z, ax, az, w) {
    const { sim, rio, vida } = this.J, R = this.rota, extra = []; const poe = (o, k) => { const s = Math.sin(o.yaw) * k.meio, c = Math.cos(o.yaw) * k.meio; extra.push({ ax: o.x - s, az: o.z - c, bx: o.x + s, bz: o.z + c, r: k.raio, topo: 99 }); };
    if (this.J.amarrado()) poe(sim.b, sim.T); for (const o of this.l) if (o !== w && o.fase === 'parado') poe(o, FROTA[o.b]);
    R.sim = { rio, fixos: extra.length ? [...sim.fixos, ...extra] : sim.fixos, T: K }; R.calcular(ax, az, z);
    let n = R.celula(x, z); if (R.d[n] > 1e8) { let r = 1e9, m = -1; for (let b = -12; b <= 12; b++) for (let e = -12; e <= 12; e++) { const q = n + b * NX + e; if (R.d[q] < 1e8 && b * b + e * e < r) { r = b * b + e * e; m = q; } } if (m < 0) return null; n = m; }
    const P = []; for (let g = 0; g < 4000; g++) { let m = n; P.push([X0 + n % NX * C, Math.floor(n / NX) * C]); for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) { const q = n + b * NX + e; if (R.d[q] < R.d[m]) m = q; } if (m === n) break; n = m; }
    P.push([ax, az]); const pede = K.raio + .3 + Math.min(1.4, K.L * .16), reta = (a, b) => { const q = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / C); for (let i = 1; i < q; i++) if (R.folga[R.celula(a[0] + (b[0] - a[0]) * i / q, a[1] + (b[1] - a[1]) * i / q)] < pede) return false; return true; };
    const S = []; let i = 0; while (i < P.length - 1) { let j = i + 1; while (j < P.length - 1 && j - i < 22 && reta(P[i], P[j + 1])) j++; S.push(P[j]); i = j; } return S; // corta os degraus da grade
  }

  // ---------- viagem ----------
  destino(w) { return w.volta ? 'base' : w.rota[w.i].l; }
  sair(w) {
    const id = this.destino(w), K = FROTA[w.b], p = this.ponto(id, w), cam = p && this.caminho(K, w.x, w.z, p.x, p.z, w); w.t = 0; w.nivel = this.J.rio.nivel;
    if (!cam) { if (w.chamado && !w.volta) { w.chamado = false; w.volta = true; this.sair(w); return; } if (w.volta) { this.J.voltou(w); return; } w.fase = 'espera'; return; }
    w.alvo = p; w.cam = cam; w.k = 0; w.re = 0; if (w.fase !== 'vai') w.xa = undefined; w.fase = 'vai'; w.onde = null; this.vivos.get(w)?.corda?.soltar();
  }
  nascer(w) { const K = FROTA[w.b], p = this.ponto('base', w) || { x: VILA.base.x, z: VILA.base.z, yaw: VILA.base.yaw }; Object.assign(w, { alvo: p, x: p.x, z: p.z, yaw: p.yaw, vx: 0, vz: 0, w: 0, v: 0, ex: 0, ez: 0 }); }
  outros(w) { // colegas, procissão e o jogador
    const { sim } = this.J, l = this.l.filter(o => o !== w && isFinite(o.x)).map(o => ({ ...o, K: FROTA[o.b], parado: o.fase !== 'vai' })); l.push(...this.mais.filter(o => o.yaw !== null)); l.push({ x: sim.b.x, z: sim.b.z, yaw: sim.b.yaw, vx: sim.b.vx, vz: sim.b.vz, K: sim.T, parado: this.J.amarrado(), eu: true }); return l; }
  desatolar(w) { // seis segundos sem sair do lugar: enganchou num galho. Dá ré, abre para um lado e procura o caminho de novo
    const d = Math.hypot(w.x - (w.xa ?? 1e6), w.z - w.za); w.xa = w.x; w.za = w.z; if (d > 3) { w.presa = 0; return; } const b = this.J.sim.b; w.presa = (w.presa || 0) + 1;
    if (w.presa > 3 && Math.hypot(b.x - w.x, b.z - w.z) > 110) { [w.x, w.z] = w.cam[w.k]; w.presa = 0; } else w.re = 2.5 + w.presa; // longe dos olhos do jogador, passa adiante
  }
  andar(w, dt) {
    if (w.re > 0) { w.re -= dt; w.v += (-1.5 - w.v) * Math.min(1, dt * 1.4); w.yaw += (w.presa % 2 ? .1 : -.1) * dt; w.vx = Math.sin(w.yaw) * w.v; w.vz = Math.cos(w.yaw) * w.v; w.x += w.vx * dt; w.z += w.vz * dt; this.escorar(w, FROTA[w.b], dt); if (w.re <= 0) { w.v = 0; this.sair(w); } return; }
    const K = FROTA[w.b], { rio } = this.J, P = w.cam, ult = P.length - 1, La = K.L * .5 + 1.5; while (w.k < ult && Math.hypot(P[w.k][0] - w.x, P[w.k][1] - w.z) < La) w.k++;
    const [ax, az] = P[w.k], D = Math.hypot(ax - w.x, az - w.z), fim = w.k === ult; let quer = Math.atan2(ax - w.x, az - w.z), v = BARCOS[w.b].v / 3.6 * PILOTOS[w.p].v;
    if (fim) v = Math.min(v, .7 + Math.max(0, D - K.L) * .22); if (fim && D < Math.max(2.5, K.L * .8)) { w.fase = 'encosta'; w.t = 0; w.de = { x: w.x, z: w.z, yaw: w.yaw }; w.para = w.alvo.yaw + (Math.cos(w.yaw - w.alvo.yaw) < 0 ? Math.PI : 0); return; }
    const s = Math.sin(w.yaw), c = Math.cos(w.yaw), [cu, cv] = rio.corrente(w.x, w.z); v = Math.max(v * .35, v + (cu * s + cv * c) * .6);
    for (const o of this.outros(w)) { // cada um puxa para a sua direita; atrás de alguém, espera
      const dx = o.x - w.x, dz = o.z - w.z, f = dx * s + dz * c, l = dx * c - dz * s, alcance = K.L + o.K.L + 7 + w.v * 2.2; if (f < 0 || f > alcance || Math.abs(l) > K.W + o.K.W + 2.2) continue;
      const mesmo = !o.parado && Math.sin(o.yaw) * s + Math.cos(o.yaw) * c > .3, lado = l < -.6 ? 1 : -1, perto = 1 - f / alcance; const passa = mesmo && v > w.v * .5 && v > Math.hypot(o.vx, o.vz) + 1.2 && !o.eu; if (mesmo && !passa) v = Math.min(v, Math.max(.3, o.vx * s + o.vz * c - .2 + (f - K.L - o.K.L) * .2)); else { if (!passa) v = Math.min(v, Math.max(.5, v * (1 - perto * .8)));
        if (this.folgado(w, K, w.yaw + lado * .5)) quer = w.yaw + lado * .55; else if (passa) v = Math.min(v, Math.hypot(o.vx, o.vz) + .1); } }
    const erro = volta(quer - w.yaw), gira = clamp(1.1 - Math.abs(erro) * 1.1, .18, 1), wm = Math.max(.22, w.v / (K.L * 1.7)); w.leme = clamp(-erro * 2, -1, 1);
    w.w += (clamp(erro * 1.6, -wm, wm) - w.w) * Math.min(1, dt * 2.2 * Math.min(1, 5 / K.L)); w.yaw += w.w * dt; w.v += clamp(v * gira - w.v, -1.4 * dt, 5 / (K.L + 2) * dt);
    w.vx = Math.sin(w.yaw) * w.v; w.vz = Math.cos(w.yaw) * w.v; w.x += w.vx * dt; w.z += w.vz * dt; this.escorar(w, K, dt);
  }
  escorar(w, K, dt) { // a vara afasta o casco do flutuante, do galho e da beira
    const { rio, sim } = this.J, s = Math.sin(w.yaw), c = Math.cos(w.yaw), perto = [...sim.perto(w.x, w.z, K.L + 3)].filter(o => rio.nivel - o.topo < K.calado); let px = 0, pz = 0, g = 0;
    for (const f of [-1, -.5, 0, .5, 1]) {
      const rx = s * f * K.meio, rz = c * f * K.meio, x = w.x + rx, z = w.z + rz, soma = (nx, nz, p) => { px += nx * p; pz += nz * p; g += (rz * nx - rx * nz) * p / (K.L * K.L); };
      for (const o of perto) { const ux = o.bx - o.ax, uz = o.bz - o.az, k = clamp(((x - o.ax) * ux + (z - o.az) * uz) / (ux * ux + uz * uz || 1), 0, 1), dx = x - o.ax - ux * k, dz = z - o.az - uz * k, d = Math.hypot(dx, dz) || .01, p = K.raio + o.r + .2 - d; if (p > 0) soma(dx / d, dz / d, p); }
      const raso = K.calado + .15 - rio.prof(x, z); if (raso > 0) { const [hx, hz] = rio.rampa(x, z), m = Math.hypot(hx, hz) || 1; soma(-hx / m, -hz / m, Math.min(1, raso * 3)); }
    } const m = Math.hypot(px, pz); if (!m) return; const q = Math.min(1, 1.6 / m) * dt * 2.2; w.x += px * q; w.z += pz * q; w.yaw += clamp(g, -.25, .25) * dt * 2.2;
  }
  folgado(w, K, rumo) { // dá para abrir para esse lado sem raso, tronco ou galho?
    const { rio, sim } = this.J, s = Math.sin(rumo), c = Math.cos(rumo); for (const q of [1.2, 2, 3]) if (rio.prof(w.x + s * K.L * q, w.z + c * K.L * q) < K.calado + .5) return false;
    const via = { ax: w.x, az: w.z, bx: w.x + s * K.L * 3, bz: w.z + c * K.L * 3 }; for (const o of sim.perto(w.x + s * K.L * 1.5, w.z + c * K.L * 1.5, K.L * 1.5 + 3)) if (rio.nivel - o.topo < K.calado && Math.min(distSeg(o.ax, o.az, via), distSeg(o.bx, o.bz, via)) < K.raio + o.r + .6) return false; return true;
  }
  encostar(w, dt) {
    const d = w.de, p = w.alvo, dur = 3 + FROTA[w.b].L * .35; w.t += dt; const k = smooth(0, 1, Math.min(1, w.t / dur)), x = d.x + (p.x - d.x) * k, z = d.z + (p.z - d.z) * k; w.vx = (x - w.x) / dt; w.vz = (z - w.z) / dt; w.x = x; w.z = z; w.yaw = d.yaw + volta(w.para - d.yaw) * k; w.v = Math.hypot(w.vx, w.vz);
    if (w.t < dur) return; w.fase = 'parado'; w.t = 0; w.v = w.vx = w.vz = w.w = 0; const id = this.destino(w); w.onde = id;
    if (!w.volta) { const V = this.J.vida(), r = V.acertar(w, id); w.i = (w.i + 1) % w.rota.length; if (w.chamado) { w.chamado = false; w.volta = true; } else V.embarcarCarga(w, id); this.J.acertou(w, r); }
  }
  bater(w, dt) { // o jogador encosta nele como em qualquer coisa que boia
    const { sim } = this.J, b = sim.b, K = FROTA[w.b]; w.x += w.ex * dt; w.z += w.ez * dt; w.ex *= 1 - dt * .8; w.ez *= 1 - dt * .8;
    { const p = { x: w.x, z: w.z, yaw: w.yaw, vx: w.vx, vz: w.vz, w: w.w, h: K.meio, r: K.raio, m: K.m * 6 }, Ip = p.m * p.h * p.h / 3, n = sim.cfg.deriva | 0; for (let i = 0; i < n; i++) { const t = sim.troncos[i]; if (Math.abs(t.z - w.z) < K.L + 5 && Math.abs(t.x - w.x) < K.L + 5) sim.colidir(t, t.h, t.r, t.m, t.m * t.h * t.h / 3, p, Ip); } for (const o of sim.canoas) if (Math.abs(o.z - w.z) < K.L + 4 && Math.abs(o.x - w.x) < K.L + 4) sim.colidir(o, o.h, o.r, o.m, o.I, p, Ip); } // tronco e canoa de pescador saem da frente dele
    if (this.J.amarrado() || Math.hypot(b.x - w.x, b.z - w.z) > K.L + sim.T.L + 1) return;
    const m = sim.T.m * sim.cfg.massa, I = sim.T.I * sim.cfg.massa, o = { x: w.x, z: w.z, yaw: w.yaw, vx: w.vx + w.ex, vz: w.vz + w.ez, w: w.w, h: K.meio, r: K.raio, m: K.m * (w.fase === 'parado' ? 6 : 1.5) }; sim.colidir(b, sim.T.meio, sim.T.raio, m, I, o, o.m * o.h * o.h / 3); w.ex = clamp(o.vx - w.vx, -3, 3); w.ez = clamp(o.vz - w.vz, -3, 3); w.w = clamp(o.w, -.6, .6); if (w.fase === 'vai') { w.x = o.x; w.z = o.z; }
  }
  passo(dt) { // em segundos, junto com a física
    const V = this.J.vida(); if (!V) return; for (const w of [...this.l]) {
      if (!isFinite(w.x)) this.nascer(w); w.ex ||= 0; w.ez ||= 0; const corre = !V.s.onde; // o relógio do rio para quando o jogador está amarrado: quem está na parada espera junto
      if (w.fase === 'vai') { if (!w.cam) { this.sair(w); if (w.fase !== 'vai') continue; } this.andar(w, dt); if (corre) V.navegou(w, dt / 60); if ((w.t += dt) > 6) { w.t = 0; this.desatolar(w); if (Math.abs(this.J.rio.nivel - w.nivel) > .25) this.sair(w); } }
      else if (w.fase === 'encosta') { if (!w.de) { w.fase = 'vai'; w.cam = null; } else this.encostar(w, dt); }
      else if (w.fase === 'parado' && V.folga && !w.volta) w.t = 0; // domingo é de descanso
      else if (corre || w.volta || w.fase === 'parte') { w.t += dt; if (w.fase === 'parado' && w.volta && w.onde === 'base') { if (w.t > 2) this.J.voltou(w); } else if (w.t > (w.fase === 'espera' ? TENTA : w.fase === 'parte' ? 1.5 : PARADO)) this.sair(w); }
      this.bater(w, dt);
    }
  }

  // ---------- desenho ----------
  limpar() { for (const [w, q] of this.vivos) this.tirar(w, q); }
  tirar(w, q) { q.corda?.soltar(); this.g.remove(q.g); q.g.traverse(o => o.geometry?.dispose()); this.vivos.delete(w); }
  desenhar(dt, tempo, alvo) {
    const { rio, casas, cordame } = this.J, V = this.J.vida(); for (const [w, q] of [...this.vivos]) if (!V || !this.l.includes(w)) this.tirar(w, q); if (!V) return;
    for (const w of this.l) { if (!isFinite(w.x)) continue; const K = FROTA[w.b], d = Math.hypot(w.x - alvo.x, w.z - alvo.z); let q = this.vivos.get(w);
      if (!q) { if (d > VE) continue; q = { g: construir(w.b, K), bordo: new Bordo(), marca: '', arf: 0, f: Math.random() * 6 }; q.g.add(q.bordo.g); this.g.add(q.g); this.vivos.set(w, q); }
      q.g.visible = d < VE; if (!q.g.visible) { q.corda?.soltar(); q.corda = null; continue; }
      const marca = Object.entries(w.carga).map(([k, c]) => k + c.q) + '|' + w.gente + '|' + w.frete; if (marca !== q.marca) { q.marca = marca; q.bordo.mostrar(w.b, w.carga, w.frete || 0, w.gente, BARCOS[w.b].cap); }
      if (q.festa !== this.enfeite) { q.festa = this.enfeite; q.fitas?.removeFromParent(); q.fitas?.geometry.dispose(); q.fitas = this.enfeite ? fitas(q.g, K, this.enfeite) : null; }
      const B = rio.esteira.balanco(w.x, w.z, w.yaw, K.L, K.W, w), Bb = K.balanco, plana = K.planeio ? clamp((w.v - 3) / 5, 0, 1) : 0; q.arf += (-plana * .07 - q.arf) * Math.min(1, dt * 2); q.g.position.set(w.x, rio.nivel - K.calado * .12 + plana * .16 + Math.sin(tempo * 1.1 + q.f) * .03 * K.balanco + B[0] * Bb, w.z); q.g.rotation.set(q.arf + Math.sin(tempo * 1.6 + q.f) * .012 * K.balanco + B[1] * Bb, w.yaw, clamp(w.w * w.v * .04, -.12, .12) + Math.sin(tempo * 1.2 + q.f) * .02 * K.balanco + B[2] * Bb, 'YXZ');
      const u = q.g.userData; if (u.motor) u.motor.rotation.y = (w.leme || 0) * .4; q.g.updateMatrixWorld(); u.homem?.atualizar(dt, { x: w.x, z: w.z, yaw: w.yaw, bracos: 0, rem: null, leme: w.leme || 0, gas: w.fase === 'vai' ? .7 : 0 }, rio);
      if (w.fase === 'parado' && w.alvo && !q.corda) { const v = VILA[w.onde], k = casas.vilas[w.onde], lado = w.alvo.lado, pr = Math.cos(w.yaw - v.yaw) * lado > 0 ? -1 : 1; if (Math.hypot(w.x - v.x, w.z - v.z) < v.h + K.L + 9) q.corda = cordame.jogar(p => q.g.localToWorld(p.set(0, K.borda * 1.05, pr * K.L * .8)), p => k.flut.localToWorld(p.set(-v.terra * (LARG - .4), 1.02, lado * (v.h - .35))), 1.05); } else if (w.fase !== 'parado' && q.corda) { q.corda.soltar(); q.corda = null; }
      if (w.fase === 'vai' && (q.fum = (q.fum || 0) - dt) < 0) { q.fum = .5; this.J.fumaca(q.g, w); }
    }
  }
  // o mais perto do jogador, para o som do motor
  ouvir(x, z) { let m = null; for (const w of this.l) if (w.fase === 'vai' && isFinite(w.x)) { const d = Math.hypot(w.x - x, w.z - z); if (d < 70 && (!m || d < m.d)) m = { w, d }; } return m; }
  lampioes(nivel) { return this.l.filter(w => isFinite(w.x)).map(w => { const K = FROTA[w.b], g = K.L > 5; return { x: w.x + Math.sin(w.yaw) * K.L * .8, z: w.z + Math.cos(w.yaw) * K.L * .8, y: nivel + (g ? 2.4 + K.borda : .85), r: g ? 1.1 : .75 }; }); }
  mapa(c, px, pz) { for (const w of this.l) if (isFinite(w.x)) { c.save(); c.translate(px(w.x), pz(w.z)); c.rotate(-w.yaw); c.beginPath(); c.moveTo(0, -11); c.lineTo(7, 8); c.lineTo(-7, 8); c.closePath(); c.fillStyle = PILOTOS[w.p].cor; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke(); c.fill(); c.restore(); } }
}
