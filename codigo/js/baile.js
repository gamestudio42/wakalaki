// Festa a bordo: gambiarra de luzes, caixas de som e gente dançando em par, no compasso do rádio. Monta em cima do barco e sai inteira quando a festa acaba.
import * as T from 'three';
import { Obra, PANO } from './estaleiro.js';
import { meiaBoca } from './frota.js';

export const COM_RADIO = ['batelao', 'linha', 'recreio', 'balsa'], COM_FESTA = ['linha', 'recreio'];
const LUZES = ['#ff5a3c', '#ffd23c', '#3cd0ff', '#ff5fb4', '#5fe06a'].map(c => new T.Color(c)), PELE = ['#8a5a3a', '#6f4529', '#a06b45'];
// onde cada par dança: [x, y, z]; luz: por onde passa o fio; caixa: onde ficam as caixas de som
const SALAO = {
  recreio: { pares: [[.1, 6.17, -.6], [-.1, 6.17, -4.3], [-1.05, 6.17, -6.7], [.95, 6.17, -7], [1.35, 6.17, -3.4], [-.1, 6.17, -2.2]], postes: [[-2.15, 6.1, -9.6, 2.3], [2.15, 6.1, -9.6, 2.3], [-2.3, 6.1, -4.4, 2.3], [2.3, 6.1, -4.4, 2.3]],
    fios: [[[-1.6, 8.05, 2], [-2.3, 8.4, -4.4]], [[-2.3, 8.4, -4.4], [-2.15, 8.4, -9.6]], [[1.6, 8.05, 2], [2.3, 8.4, -4.4]], [[2.3, 8.4, -4.4], [2.15, 8.4, -9.6]], [[-2.15, 8.4, -9.6], [2.15, 8.4, -9.6]], [[-2.3, 8.4, -4.4], [2.3, 8.4, -4.4]]], caixas: [[-1.35, 6.17, 1.6], [1.35, 6.17, 1.6]], luz: [0, 8.9, -4] },
  linha: { pares: [[-.62, .98, -6.35], [.6, .98, -6.35], [.5, 1.27, 5.6]], postes: [], fios: [], caixas: [[-.9, 3.12, 2.9], [.9, 3.12, 2.9]], luz: [0, 2.7, -8.2], forca: .5 },
};
function dancarino(i, dama) { // sem rosto, como o resto do povo do rio; as pernas são à parte
  const o = new Obra(), pele = PELE[(i * 2 + dama) % 3], pano = PANO[(i * 3 + dama * 2) % 7];
  o.caixa(dama ? .32 : .38, .5, .24, pano, 0, 1, 0).geo(new T.IcosahedronGeometry(.15, 1), pele, 0, 1.4, 0).geo(new T.IcosahedronGeometry(.155, 0), '#1f1712', 0, 1.47, -.03);
  if (dama) o.geo(new T.CylinderGeometry(.17, .36, .46, 9), pano, 0, .62, 0).geo(new T.IcosahedronGeometry(.13, 0).scale(1, 1.7, .7), '#1f1712', 0, 1.3, -.12).geo(new T.IcosahedronGeometry(.05, 0), '#f0c23b', .12, 1.52, -.02);
  else if (i % 2) o.geo(new T.CylinderGeometry(.29, .31, .035, 9), '#e3c57e', 0, 1.51, 0).geo(new T.CylinderGeometry(.12, .16, .13, 8), '#e3c57e', 0, 1.58, 0);
  // um braço no ombro ou na cintura de quem dança junto, o outro estendido de mão dada
  o.barra([.2, 1.18, 0], [.27, dama ? 1.16 : 1.02, .2], .06, pano).barra([.27, dama ? 1.16 : 1.02, .2], [.12, dama ? 1.2 : .95, .38], .046, pele).barra([-.2, 1.18, 0], [-.36, 1.1, .14], .06, pano).barra([-.36, 1.1, .14], [-.5, 1.24, .27], .046, pele);
  return o.fim();
}
const halo = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.25, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); };
const o_ = new T.Object3D(), c_ = new T.Color();

export class Baile {
  constructor() { this.g = null; this.id = ''; this.t = 0; }
  montar(id, K, barco) {
    this.tirar(); const S = SALAO[id]; if (!S) return; this.id = id; this.S = S; const g = this.g = new T.Group(), fixo = new Obra(), pontos = [];
    const fios = [...S.fios]; if (id === 'linha') { const p = (l, z) => [l * (meiaBoca(K, z / K.L) + .2), 3, z]; for (const l of [-1, 1]) for (let i = 0; i < 3; i++) fios.push([p(l, 3.5 - i * 3.3), p(l, .2 - i * 3.3)]); }
    for (const [x, y, z, h] of S.postes) fixo.poste(.035, h, '#e9e3d3', x, y, z);
    for (const [a, b] of fios) { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / .72)), em = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * .3, a[2] + (b[2] - a[2]) * u]; for (let i = 0; i < n; i++) { fixo.barra(em(i / n), em((i + 1) / n), .012, '#2b2320'); const p = em((i + .5) / n); pontos.push([p[0], p[1] - .09, p[2]]); } }
    this.cones = []; for (const [x, y, z] of S.caixas) { const k = new Obra(), t = z > 2 && id === 'linha' ? .7 : 1; k.caixa(.62 * t, .95 * t, .5 * t, '#23211f', 0, .48 * t, 0).geo(new T.CylinderGeometry(.21 * t, .21 * t, .04, 12).rotateX(Math.PI / 2), '#6b6660', 0, .3 * t, -.26 * t).geo(new T.CylinderGeometry(.12 * t, .12 * t, .04, 10).rotateX(Math.PI / 2), '#8f8a80', 0, .7 * t, -.26 * t); const m = k.fim(); m.position.set(x, y, z); g.add(m); this.cones.push(m); }
    if (fixo.l.length) g.add(fixo.fim());
    const n = this.n = pontos.length; this.bulbo = new T.InstancedMesh(new T.IcosahedronGeometry(.085, 0), new T.MeshBasicMaterial(), n); pontos.forEach((p, i) => { o_.position.set(...p); o_.rotation.set(0, 0, 0); o_.scale.setScalar(1); o_.updateMatrix(); this.bulbo.setMatrixAt(i, o_.matrix); this.bulbo.setColorAt(i, LUZES[i % 5]); }); this.bulbo.frustumCulled = false; g.add(this.bulbo);
    const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pontos.flat(), 3)); q.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); this.brilho = new T.Points(q, new T.PointsMaterial({ size: 1.5, map: halo(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); this.brilho.renderOrder = 8; this.brilho.frustumCulled = false; g.add(this.brilho);
    this.pares = S.pares.map((p, i) => { const a = dancarino(i, 0), b = dancarino(i, 1); g.add(a, b); return { p, a, b, f: i * 2.4, giro: i % 2 ? 1 : -1 }; }); this.pernas = new T.InstancedMesh(new T.BoxGeometry(.13, .78, .18).translate(0, -.39, 0), new T.MeshLambertMaterial(), S.pares.length * 4); this.pernas.frustumCulled = false; for (let i = 0; i < S.pares.length * 4; i++) this.pernas.setColorAt(i, c_.set(i % 4 > 1 ? PELE[(i >> 2) % 3] : ['#33506b', '#5a4a3a', '#3f5a48'][(i >> 2) % 3])); g.add(this.pernas); barco.add(g);
  }
  tirar() { if (!this.g) return; this.g.removeFromParent(); this.g.traverse(m => m.geometry?.dispose()); this.brilho.material.map.dispose(); this.brilho.material.dispose(); this.bulbo.material.dispose(); this.pernas.material.dispose(); this.bulbo.dispose(); this.pernas.dispose(); this.g = null; this.id = ''; }
  // t: tempos da música, contados desde o começo; noite: 0 a 1; pares: quantos dançam. Devolve a luz para a noite
  atualizar(dt, t, noite, quantos, barco, calmo) {
    if (!this.g) return null; const bate = Math.exp(-(t % 1) * 3.2), passo = Math.floor(t); // calmo: quem pede menos movimento vê as luzes acesas, sem piscar
    this.pares.forEach((P, i) => {
      const on = i < quantos; P.a.visible = P.b.visible = on; const u = t + P.f * 4, c = u % 32, abre = c > 24 ? Math.sin((c - 24) / 8 * Math.PI) : 0, roda = c > 26 && c < 30 ? (c - 26) / 4 * Math.PI * 2 : 0, gira = u * .11 * P.giro + P.f, vai = Math.sin(u * Math.PI / 2) * .13, sobe = Math.abs(Math.sin(u * Math.PI)) * .045; // dois para lá, dois para cá, e de vez em quando ela roda
      const s = Math.sin(gira), k = Math.cos(gira), cx = P.p[0] + k * vai, cz = P.p[2] - s * vai, d = .24 + abre * .2;
      [[P.a, -d, gira, 0], [P.b, d, gira + Math.PI + roda, 1]].forEach(([m, l, a, dama]) => {
        m.position.set(cx + s * l, P.p[1] + sobe, cz + k * l); m.rotation.set(0, a, Math.sin(u * Math.PI / 2) * .07); for (const e of [0, 1]) { const w = Math.sin(u * Math.PI + (e ? Math.PI : 0) + (dama ? Math.PI : 0)), x = e ? .09 : -.09; o_.position.set(m.position.x + Math.cos(a) * x, m.position.y + .78, m.position.z - Math.sin(a) * x); o_.rotation.set(Math.max(0, w) * .5 - .1, a, 0, 'YXZ'); o_.scale.setScalar(on ? 1 : 0); o_.updateMatrix(); this.pernas.setMatrixAt(i * 4 + dama * 2 + e, o_.matrix); }
      });
    }); this.pernas.instanceMatrix.needsUpdate = true; for (const m of this.cones) m.scale.setScalar(1 + bate * .035);
    const C = this.brilho.geometry.attributes.color, q = calmo ? 0 : passo; for (let i = 0; i < this.n; i++) { const f = calmo ? .75 : (i + q) % 3 ? .38 + .2 * bate : 1; c_.copy(LUZES[(i + (calmo ? 0 : passo >> 2)) % 5]).multiplyScalar(f); this.bulbo.setColorAt(i, c_); C.setXYZ(i, c_.r * noite, c_.g * noite, c_.b * noite); } this.bulbo.instanceColor.needsUpdate = C.needsUpdate = true; this.brilho.visible = noite > .02;
    const p = barco.localToWorld(o_.position.set(...this.S.luz)); return { x: p.x, y: p.y, z: p.z, f: (this.S.forca || 1) * (calmo ? .8 : .6 + .4 * bate), cor: LUZES[(calmo ? 1 : passo >> 1) % 5] };
  }
}
