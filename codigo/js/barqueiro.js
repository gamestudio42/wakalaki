// O barqueiro, o remo e a vara. Mãos, joelhos e cotovelos seguem as ferramentas (dois ossos por membro).
// Tudo nas medidas da canoa: +z é a proa, +x é a esquerda.
import * as T from 'three';
import { PUXA } from './barco.js';
import { clamp, smooth } from './rio.js';
import { AMB } from './povo.js';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), UP = V(0, 1, 0), REMO = 1.6, VARA = 3.7;
const a_ = V(), b_ = V(), c_ = V(), X = V(), Z = V(), M = new T.Matrix4();

export class Barqueiro {
  // op: o = [altura, avanço] do assento, W = meia boca, remo = tem remo, joelho = sem rabeta na mão, vara = [x, z] de onde ela fica guardada
  constructor(casco, add0, { o = [0, 0], W = .62, remo = true, joelho = false, vara = [-.2, 2.25], comp = VARA, fundo = 2.2, cor = '#f3efe4' } = {}) { this.comp = comp; this.fundo = fundo; this.x = 0;
    const barco = new T.Group(); casco.add(barco); barco.position.set(0, o[0], o[1]); const add = (g, c, x, y, z, pai = barco) => add0(g, c, x, y, z, pai);
    this.barco = barco; this.o = o; this.W = W; this.joelho = joelho; const cil = (r0, r1) => new T.CylinderGeometry(r1, r0, 1, 6).translate(0, .5, 0), PELE = '#8a5a3a', CALCA = '#33506b', CAMISA = cor;
    this.tronco = new T.Group(); barco.add(this.tronco); const t = this.tronco; t.rotation.order = 'YXZ';
    add(new T.BoxGeometry(.36, .2, .28), CALCA, 0, .02, 0, t); add(new T.BoxGeometry(.42, .48, .25), CAMISA, 0, .34, 0, t); add(new T.CylinderGeometry(.06, .07, .12, 6), PELE, 0, .62, 0, t);
    const c = this.cabeca = new T.Group(); c.position.set(0, .64, .02); c.rotation.order = 'YXZ'; t.add(c); add(new T.IcosahedronGeometry(.15, 1), PELE, 0, .12, 0, c); add(new T.CylinderGeometry(.33, .35, .035, 9), '#e8c977', 0, .21, 0, c); add(new T.CylinderGeometry(.13, .17, .15, 8), '#e8c977', 0, .29, 0, c);
    this.casco = casco; this.t = Math.random() * 9; this.gesto = ''; this.tg = 2 + Math.random() * 5; this.dg = 0; this.olho = this.rosto = this.queixo = this.rola = this.susto = 0;
    this.bracos = [1, -1].map(l => ({ l, cima: add(cil(.075, .06), CAMISA, 0, 0, 0), baixo: add(cil(.05, .04), PELE, 0, 0, 0), mao: add(new T.IcosahedronGeometry(.065, 0), PELE, 0, 0, 0), m: V(l * .2, .5, -1.6) }));
    this.pernas = [1, -1].map(l => ({ l, cima: add(cil(.09, .075), CALCA, 0, 0, 0), baixo: add(cil(.07, .05), CALCA, 0, 0, 0), pe: add(new T.BoxGeometry(.1, .06, .22), PELE, l * .15, .13, -1.5) }));
    // remo: pá larga e punho em T; a origem é a ponta da pá
    this.remo = new T.Group(); barco.add(this.remo); const pa = new T.Shape(); // um pouco maior que o real, para ler bem da câmera alta
    pa.moveTo(0, 0); pa.bezierCurveTo(.13, .03, .19, .2, .16, .36); pa.bezierCurveTo(.13, .5, .03, .54, .025, .6); pa.lineTo(-.025, .6); pa.bezierCurveTo(-.03, .54, -.13, .5, -.16, .36); pa.bezierCurveTo(-.19, .2, -.13, .03, 0, 0);
    add(new T.ExtrudeGeometry(pa, { depth: .03, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.015).scale(1.25, 1.1, 1.3), '#e08a35', 0, 0, 0, this.remo); add(new T.CylinderGeometry(.036, .04, 1.05, 6), '#dba561', 0, 1.07, 0, this.remo); add(new T.BoxGeometry(.18, .05, .05), '#a5652c', 0, REMO, 0, this.remo);
    this.vara = new T.Group(); barco.add(this.vara); add(new T.CylinderGeometry(.036, .048, comp, 6), '#e3c17c', 0, comp / 2, 0, this.vara);
    const guardado = (p, d) => ({ p, d, p0: p.clone(), d0: d.clone() });
    this.gR = guardado(V(.27, .39, .62), V(-.03, .015, -1)); this.gV = guardado(V(vara[0], .42, vara[1]), V(-.05, 0, -1)); this.gR.d0.normalize(); this.gV.d0.normalize();
    this.remo.visible = remo; this.pe = 0; this.usa = 0; this.inc = 0; this.torce = 0; this.fincada = null; this.lado = 1; this.ponta = V(); this.dir = V(0, 1, 0);
  }

  pose(obj, p, d) { Z.set(0, 0, 1); if (Math.abs(d.z) > .9) Z.set(0, 1, 0); X.crossVectors(d, Z).normalize(); Z.crossVectors(X, d).normalize(); obj.position.copy(p); obj.quaternion.setFromRotationMatrix(M.makeBasis(X, d, Z)); }
  osso(m, a, b) { a_.subVectors(b, a); const L = a_.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(UP, a_.divideScalar(L || 1)); m.scale.set(1, L, 1); }
  membro(cima, baixo, a, b, L1, L2, polo) { // acha o cotovelo ou o joelho
    b_.subVectors(b, a); const D = Math.max(.05, b_.length()); b_.divideScalar(D); const e = Math.max(1, D / (L1 + L2 - .005)); L1 *= e; L2 *= e;
    const x = (D * D + L1 * L1 - L2 * L2) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - x * x)); c_.copy(polo).addScaledVector(b_, -polo.dot(b_)).normalize();
    const j = V().copy(a).addScaledVector(b_, x).addScaledVector(c_, h); this.osso(cima, a, j); this.osso(baixo, j, b);
  }

  tranco(v) { this.susto = Math.max(this.susto, clamp(v * .4, .3, 1.2)); }
  // o que faz enquanto as mãos estão livres: olha a margem, acena para quem passa, ajeita o chapéu, estica as costas
  descansa(dt, b, ativo) {
    this.t += dt; this.dg += dt; this.susto = Math.max(0, this.susto - dt * 1.3); const eu = AMB.barco.g === this.casco; if (ativo) { this.gesto = ''; this.tg = 1.5; }
    if ((this.tg -= dt) < 0) { if (this.gesto) { this.gesto = ''; this.olho = 0; this.tg = 1.5 + Math.random() * 5; } else {
      let p = null, m = 40; for (const q of eu ? [...AMB.cais, ...AMB.outros] : [[AMB.barco.x, AMB.barco.z]]) { const d = Math.hypot(q[0] - b.x, q[1] - b.z); if (d > 3 && d < m) { m = d; p = q; } } const s = Math.random(); this.gesto = p && s < .55 ? 'acena' : eu && AMB.bicho && s < .8 ? 'olha' : s < .75 ? 'olha' : s < .9 ? 'chapeu' : 'estica'; this.dg = 0; this.tg = this.gesto === 'acena' ? 1.8 + Math.random() : this.gesto === 'olha' ? 2 + Math.random() * 2 : 1.6;
      const q = this.gesto === 'acena' ? p : this.gesto === 'olha' && eu ? AMB.bicho : null, a = q ? Math.atan2(q[0] - b.x, q[1] - b.z) - b.yaw : (Math.random() - .5) * 2.4; this.olho = this.gesto === 'acena' || this.gesto === 'olha' ? clamp(Math.atan2(Math.sin(a), Math.cos(a)), -1.25, 1.25) : 0; } }
    const k = 1 - Math.exp(-dt * 6); this.rosto += ((ativo ? 0 : this.olho || (b.leme || 0) * .55 + Math.sin(this.t * .27) * .25) - this.rosto) * k; this.queixo += ((this.gesto === 'estica' ? -.3 : this.gesto === 'chapeu' ? .14 : 0) - this.queixo) * k; this.rola += (clamp(-(b.rolo || 0) * .8 + (b.r || 0) * .1, -.25, .25) - this.rola) * k; this.cabeca.rotation.set(this.queixo - this.tronco.rotation.x * .5, this.rosto * .75, 0);
  }

  atualizar(dt, b, rio) {
    const q = b.rem, ativo = b.bracos > 0, vara = !!b.vara, s = k => 1 - Math.exp(-dt * k); if (q) this.lado = q.lado;
    const p = q ? q.t / q.dur : 1, k = clamp((p - PUXA[0]) / (PUXA[1] - PUXA[0]), 0, 1), l = this.lado, dentro = q && p > PUXA[0] && p < PUXA[1], f = q?.re ? 1 - k : k; // f: 0 = alcance à frente, 1 = fim da puxada atrás
    this.pe += ((ativo && vara ? 1 : 0) - this.pe) * s(5); const quadril = V(0, .42 + .52 * this.pe, -2 + .12 * this.pe);

    // para onde vai a ponta e onde fica a mão de cima (remo) ou o meio das mãos (vara)
    const ponta = V(), mao = V(); const volta = smooth(PUXA[1], 1, p), ida = q ? smooth(0, PUXA[0], p) : 0;
    if (vara) {
      const px = l * (this.W + .1), chao = clamp(rio.prof(b.x + Math.sin(b.yaw) * (this.o[1] - 1.8) + Math.cos(b.yaw) * this.x * 1.15, b.z + Math.cos(b.yaw) * (this.o[1] - 1.8) - Math.sin(b.yaw) * this.x * 1.15), .1, this.fundo) + this.o[0];
      mao.set(l * .3, quadril.y + .42 - .2 * k, quadril.z + (q?.re ? .3 - .1 * k : .42 - .3 * k));
      if (dentro) { // a ponta fica parada no fundo enquanto a canoa anda
        if (!this.fincada) this.fincada = this.barco.localToWorld(V(px, -chao, quadril.z + (q.re ? .95 : -.1))); ponta.copy(this.fincada); this.barco.worldToLocal(ponta);
      } else { this.fincada = null; const e = q && p < .5 ? ida : 0; ponta.set(px + .15 * (1 - e), -.15 + (-chao + .15) * e, quadril.z + (q?.re ? .8 : .1 - .4 * (1 - e) * (q ? 1 - volta : 0))); }
    } else {
      this.fincada = null; const zz = 1.02 - 1.6 * f;
      if (dentro) { ponta.set(l * (this.W + .24 + .1 * Math.sin(Math.PI * f)), -.42 + .14 * (2 * f - 1) ** 2, quadril.z + zz); mao.set(l * (.42 + .05 * f), quadril.y + .62 - .1 * f, quadril.z + .52 - .3 * f); }
      else { const frente = q?.re ? -.58 : 1.02, tras = q?.re ? 1.02 : -.58, z = !q ? .55 : p < .5 ? frente : tras + (.55 - tras) * volta, alt = !q ? .28 : p < .5 ? .3 - .55 * ida ** 2 : -.25 + .53 * Math.sin(volta * Math.PI / 2); ponta.set(l * (this.W + .4), alt, quadril.z + z); mao.set(l * .3, quadril.y + .52, quadril.z + .42); }
    }
    const g = vara ? this.gV : this.gR, o = vara ? this.gR : this.gV, r = dentro ? 30 : 15, dir = V().subVectors(mao, ponta); const Dm = dir.length(); dir.divideScalar(Dm);
    // fora de uso, a ferramenta volta para dentro da canoa
    const cruza = ativo && !dentro ? clamp(1 - Math.abs(g.p.x) / .7, 0, 1) * .5 : 0; ponta.y += cruza;
    const vai = (g, p, d, r) => { g.p.lerp(p, s(r)); g.d.lerp(d, s(r)).normalize(); }; vai(g, ativo ? ponta : g.p0, ativo ? dir : g.d0, ativo ? r : 7); vai(o, o.p0, o.d0, 7);
    if (dentro && vara) g.p.copy(ponta); this.pose(this.remo, this.gR.p, this.gR.d); this.pose(this.vara, this.gV.p, this.gV.d); this.ponta.copy(g.p); this.dir.copy(g.d);
    this.usa += ((ativo ? 1 : 0) - this.usa) * s(8);

    const esforco = dentro ? Math.sin(Math.PI * k) : 0, reto = vara ? .1 + .22 * esforco : q ? .34 - .34 * f : .1;
    this.inc += ((ativo ? reto : .04) - this.inc) * s(10); this.torce += ((ativo ? l * (vara ? .25 : .3 - .55 * f) * -1 : -.12) - this.torce) * s(9);
    this.descansa(dt, b, ativo); const solta = 1 - this.usa, resp = Math.sin(this.t * 1.7); quadril.y += resp * .005;
    const t = this.tronco; t.position.copy(quadril); t.rotation.set(this.inc + (this.susto * .25 + (this.gesto === 'estica' ? -.18 : 0) + resp * .012) * solta, this.torce + this.rosto * .35 * solta, this.rola + Math.sin(this.t * .5) * .02 * solta); t.updateMatrix();
    for (const B of this.bracos) {
      const mesmo = B.l === l, ombro = V(B.l * .22, .5, 0).applyMatrix4(t.matrix), livre = B.l > 0 ? V(.17, quadril.y + .17, quadril.z + .36) : this.punho(b, quadril); // mão esquerda no joelho, direita na cana do motor
      if (B.l > 0 && this.usa < .3) { const g = this.gesto; if (this.susto > .2) livre.set(this.W * .8, quadril.y + .05, quadril.z + .2); else if (g) { const G = { acena: [.42 + .16 * Math.sin(this.t * 9), 1.02, .1], chapeu: [.17, .8, .14], estica: [.32, .9, -.05] }[g]; if (G) livre.set(...G).applyMatrix4(t.matrix); } } this.ma ||= {}; const ma = this.ma[B.l] ||= livre.clone(); ma.lerp(livre, B.l > 0 ? s(9) : 1); livre.copy(ma);
      const alt = vara ? clamp(Dm + (mesmo ? -.22 : .22), .3, this.comp - .05) : mesmo ? .78 : REMO, pega = V().copy(g.p).addScaledVector(g.d, alt), m = livre.lerp(pega, this.usa); B.m.copy(m); B.mao.position.copy(m);
      this.membro(B.cima, B.baixo, ombro, m, .31, .31, a_.set(B.l * .8, -1, -.35).clone());
    }
    for (const P of this.pernas) { const pe = V(P.l * .15, .15, -1.52 - .2 * this.pe); P.pe.position.set(pe.x, .13, pe.z + .05); this.membro(P.cima, P.baixo, V(P.l * .1, quadril.y, quadril.z), pe, .42, .42, V(P.l * .25, .5, 1)); }
  }
  punho(b, quadril) { // a cana gira com o motor, e a mão vai junto; com o motor suspenso ela solta e descansa no joelho
    const m = this.casco.userData.motor, j = V(-.17, quadril.y + .17, quadril.z + .36); if (this.joelho || !m) return j; const alto = smooth(.15, .5, b.sobe || 0); m.updateMatrix(); if (!this.cana) { const g = m.clone(false); g.rotation.set(0, 0, 0); g.updateMatrix(); this.cana = V(-.04, .74, -2.62).add(this.barco.position).applyMatrix4(g.matrix.invert()); }
    return V().copy(this.cana).applyMatrix4(m.matrix).sub(this.barco.position).lerp(j, alto);
  }
  furo(sai, nivel) { // ponto do mundo em que a ferramenta cruza a superfície
    a_.copy(this.dir).transformDirection(this.barco.matrixWorld); this.barco.localToWorld(sai.copy(this.ponta)); return sai.addScaledVector(a_, clamp((nivel - sai.y) / Math.max(.2, a_.y), 0, 3));
  }
}
