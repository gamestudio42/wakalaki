// A luz de cada hora: sol, céu, névoa, cor da água, lampiões e vaga-lumes.
import * as T from 'three';
import { rng, clamp } from './rio.js';
import { VILA } from './vilas.js';
import { LUAS, luarDe } from './calendario.js';

const C = c => new T.Color(c), NOITE = ['#a9c0ff', 1.15, '#86a6dc', 1, '#2c4060', '#6884b0', .85];
// hora, cor e força do sol (ou da lua), cor e força do céu, névoa, luz sobre a água, altura do sol
const HORAS = nevoa => [[0, ...NOITE], [4.7, ...NOITE],
  [5.4, '#c0a0b0', .06, '#8d93b8', .8, '#646a86', '#8488a4', .5], [6.3, '#ffb47c', 1.6, '#cdb9bd', 1.15, '#cfa999', '#e0c2ac', .4], [7.5, '#ffd9a6', 2.6, '#d7e2e4', 1.38, '#d6cfb8', '#f8ead6', .6],
  [8.8, '#ffe9c2', 3.1, '#d7ecf0', 1.5, nevoa, '#ffffff', .78], [15.4, '#ffe9c2', 3.1, '#d7ecf0', 1.5, nevoa, '#ffffff', .78],
  [16.9, '#ffca86', 2.8, '#e4d9cb', 1.4, '#dcc8a3', '#fbe4c6', .6], [17.9, '#ff9a5e', 1.8, '#c3a5ad', 1.1, '#c08f83', '#ecbba0', .4], [18.7, '#c08aa0', .06, '#8680ac', .8, '#5c5474', '#7d7695', .5],
  [19.6, ...NOITE], [24, ...NOITE]].map(l => l.map(v => typeof v === 'string' ? C(v) : v));
// a noite sem lua, a noite de lua quase cheia (NOITE) e a de lua cheia: cor e força da lua, cor e força do céu, névoa e luz sobre a água
const LUAR = [['#8fa4d8', .1, '#6c86bd', .8, '#1a2740', '#4a5f8a'], NOITE.slice(0, 6), ['#cfdcff', 1.75, '#93b0e2', 1.06, '#3a5276', '#87a1cd']].map(l => l.map(v => typeof v === 'string' ? C(v) : v)), GIRO = Math.PI * 75 / 180 / 6;
const CASAS = { porto: [[18, -8.5], [16.4, 6.5], [16.2, 13], [16.6, 19.5], [16.5, -18.6], [9.4, 4.8]], sitio: [[15.6, 0]], lago: [[13.6, -7.4], [13.8, 0], [13.5, 7.6]], boa: [[23.5, 0], [15.6, 8], [15.8, 14.6], [15.7, -14.8], [15, -7.6]], sumauma: [[17, -7.4], [16, 5.8], [15.8, 12.6], [23.6, -14.6], [15.7, -17]], barra: [[17.4, 6.4], [17.2, 13], [17.3, 19.6], [17, -20.4], [18, -10], [25.6, 9.6], [25.8, -5.4]], roca: [[15.4, 5.6], [15.6, 12.4], [15.6, -6.6]], base: [] }, CRESCIDAS = { porto: [[11.4, 25, 'feira'], [26.4, -8, 'rua'], [26.4, 25, 'rua']], sitio: [[15.4, 7.6, 'filho']], lago: [[12.6, 13.4, 'gelo'], [13.2, -13.6, 'posto'], [20.4, 3.6, 'casa']], boa: [[15.6, 21, 'posto'], [16.4, -22, 'escola'], [23.4, 9, 'casas'], [23.4, -8.6, 'casas']], sumauma: [[15.8, 19.4, 'posto'], [23.6, 6, 'casas'], [23.8, -21, 'casas']], barra: [[14, 17.2, 'mercado'], [17.2, 26, 'posto'], [25.8, 16.8, 'casas'], [25.6, 23.4, 'casas'], [25.6, -15, 'casas']], roca: [[15.8, -14.4, 'escola'], [23.6, 11.2, 'casas']] };
const VAGA = 44, FOCOS = 3, OUTROS = 3; // lampiões dos barcos da equipe

export class Noite {
  constructor(rio, solDir, nevoa) {
    this.rio = rio; this.H = HORAS(nevoa); this.dir = solDir; this.base = solDir.clone(); this.az = Math.atan2(solDir.x, solDir.z); this.lado = Math.hypot(solDir.x, solDir.z); this.uLua = new T.Vector4(); this.c = C('#fff'); this.sombra = solDir.clone(); this.sx = new T.Vector3(); this.sy = new T.Vector3(); this.outros = []; this.holofote = false; this.feitas = () => false; this.n = 0; this.sol = C('#fff'); this.solF = 3.1; this.ceu = C('#fff'); this.ceuF = 1.5; this.nev = C('#fff'); this.luz = C('#fff'); this.R = rng(77); this.mats = null;
    this.lamp = []; for (const id in CASAS) { const v = VILA[id], Y = 3.9; for (const [a, l] of CASAS[id]) { const [x, z] = v.mundo(v.terra * (l === 4.8 ? a : a - 4.6), l); this.lamp.push({ id, x, z, y: Y + (l === 4.8 ? 7.6 : 2.1), r: 1.1 }); } for (const [a, l, k] of CRESCIDAS[id] || []) { const [x, z] = v.mundo(v.terra * (a - 4.4), l); this.lamp.push({ id, x, z, y: Y + 2.1, r: 1.1, k }); } if (id !== 'base') for (const l of [3, 8.2]) { const [x, z] = v.mundo(v.terra * (id === 'lago' ? 6 : 7.5), l); this.lamp.push({ id, x, z, y: Y + 2.8, r: 1.1, k: 'luz' }); } /* mutirão da luz */ const [x, z] = v.mundo(-v.terra * 2.3, v.h - 1.2); this.lamp.push({ id, x, z, y: 2.6, boia: 1, r: .8 }); }
    const n = this.total = this.lamp.length + 1 + VAGA + OUTROS, g = new T.BufferGeometry(); this.p = new Float32Array(n * 3); this.a = new Float32Array(n * 2); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('a', new T.BufferAttribute(this.a, 2)); this.geo = g;
    this.u = { uE: { value: 800 } }; this.pts = new T.Points(g, new T.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: 'attribute vec2 a; uniform float uE; varying vec2 vA; void main(){ vA=a; vec4 q=modelViewMatrix*vec4(position,1.); q.z+=1.6; gl_Position=projectionMatrix*q; gl_PointSize=a.x*uE/-q.z; }',
      fragmentShader: 'varying vec2 vA; void main(){ float d=length(gl_PointCoord-.5)*2.; if(d>1.||vA.y<.01) discard; vec3 c=vA.x<.4?vec3(.75,1.,.3):vec3(1.,.66,.28); float k=pow(1.-d,3.)*.75+smoothstep(.26,.1,d); gl_FragColor=vec4(c+smoothstep(.2,.05,d)*.5,k*vA.y); }' }));
    this.pts.frustumCulled = false; this.pts.renderOrder = 7; this.focos = Array.from({ length: FOCOS }, () => new T.PointLight('#ffb35c', 0, 19, 1.6)); this.uLamp = Array.from({ length: FOCOS }, () => new T.Vector4());
    this.vaga = Array.from({ length: VAGA }, () => ({ x: 1e6, z: 0, y: 0, f: this.R() * 9, v: 1.2 + this.R() })); this.g = new T.Group(); this.g.add(this.pts, ...this.focos); this.v = new T.Vector3();
  }
  definir(h, lua = LUAS[3]) { // cores e forças para esta hora e esta lua
    const H = this.H; let i = 0; while (i < H.length - 2 && H[i + 1][0] <= h) i++; const a = H[i], b = H[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    this.sol.lerpColors(a[1], b[1], k); this.solF = a[2] + (b[2] - a[2]) * k; this.ceu.lerpColors(a[3], b[3], k); this.ceuF = a[4] + (b[4] - a[4]) * k; this.nev.lerpColors(a[5], b[5], k); this.luz.lerpColors(a[6], b[6], k);
    
    // de noite a luz é a da lua: cada fase nasce, sobe e se põe na sua hora
    const dia = h > 5.4 && h < 18.7, { d, f } = luarDe(lua, h), q = (a[2] === NOITE[1] ? 1 - k : 0) + (b[2] === NOITE[1] ? k : 0);
    if (q > 0) { const [x, y, w] = f < .8 ? [LUAR[0], LUAR[1], f / .8] : [LUAR[1], LUAR[2], (f - .8) / .2], m = LUAR[1], c = this.c, cor = (o, i) => { c.lerpColors(x[i], y[i], w); o.r += (c.r - m[i].r) * q; o.g += (c.g - m[i].g) * q; o.b += (c.b - m[i].b) * q; }; cor(this.sol, 0); cor(this.ceu, 2); cor(this.nev, 4); cor(this.luz, 5); this.solF += (x[1] + (y[1] - x[1]) * w - m[1]) * q; this.ceuF += (x[3] + (y[3] - x[3]) * w - m[3]) * q; }
    this.luar = f; this.uLua.set(f * q, Math.cos(lua.i * Math.PI / 4), lua.i <= 4 ? -1 : 1, q * (1 - Math.min(1, f / .8)));
    // o sol nasce rio abaixo e se põe rio acima; ao meio-dia fica onde sempre esteve. A troca com a lua é no escuro, quando não há sombra
    const az = this.az - (dia ? h - 12 : clamp(d, -6.5, 6.5)) * GIRO; this.dir.set(Math.sin(az) * this.lado, a[7] + (b[7] - a[7]) * k, Math.cos(az) * this.lado).normalize(); this.n = h > 12 ? clamp((h - 17.7) / 1.1, 0, 1) : clamp((6.1 - h) / .9, 0, 1);
  }
  mirar(sol, alvo) { // a sombra anda em passos menores que um ponto do mapa de sombras, e o mapa encaixa na própria grade: assim ela gira sem tremer
    const s = this.sombra; if (s.dot(this.dir) < .99997) s.copy(this.dir); const x = this.sx.set(s.z, 0, -s.x).normalize(), y = this.sy.crossVectors(s, x), p = 150 / (sol.shadow.mapSize.x || 1024), v = sol.target.position;
    const a = Math.round((alvo.x * x.x + alvo.z * x.z) / p) * p, b = Math.round((alvo.x * y.x + alvo.z * y.z) / p) * p, q = -b * y.y / s.y; v.copy(x).multiplyScalar(a).addScaledVector(y, b).addScaledVector(s, q); sol.position.copy(v).addScaledVector(s, 120);
  }
  tingir(cena) { // o que não recebe luz (anéis, riscos, brilho próprio) escurece junto
    if (!this.mats) { const s = new Set(); cena.traverse(o => { for (const m of [o.material].flat()) if (m && o !== this.pts && o.renderOrder !== 5) { if (m.isMeshBasicMaterial) s.add([m, m.color, m.color.clone()]); else if (m.emissive?.getHex()) s.add([m, m.emissive, m.emissive.clone()]); } }); this.mats = [...s]; }
    for (const [, c, b] of this.mats) c.copy(b).multiply(this.luz);
  }
  atualizar(dt, tempo, cena, barco, K, b, alvo, comBase) {
    const n = this.n, { p, a, rio, lamp } = this; this.g.visible = true; this.pts.visible = n > .01; if ((this.tt = (this.tt || 0) - dt) < 0 || Math.abs(n - this.nn) > .02) { this.tt = .5; this.nn = n; this.tingir(cena); }
    const luz = this.focos; if (n <= .01) { for (let i = 0; i < FOCOS; i++) { luz[i].intensity = 0; this.uLamp[i].w = 0; } return; }
    const grande = K.L > 5, treme = k => .93 + .07 * Math.sin(tempo * 7.3 + k * 2.1) * Math.sin(tempo * 4.1 + k); let i = 0; const por = (x, y, z, r, f) => { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; a[i * 2] = r; a[i * 2 + 1] = f; i++; };
    const w = barco.localToWorld(this.v.set(0, grande ? 2.4 + K.borda : .85, K.L * .8)); por(w.x, w.y, w.z, grande ? 1.1 : .75, n); luz[0].position.set(w.x, w.y + .9, w.z); const escuro = 1.4 - .4 * Math.min(1, this.luar / .8); const H = this.holofote ? 1 : 0; luz[0].distance = 19 + H * 13; if (H) luz[0].position.add(this.v.set(Math.sin(b.yaw) * 5, 1.5, Math.cos(b.yaw) * 5)); luz[0].intensity = (grande ? 46 : 26) * (1 + H * 1.3) * escuro * n * (H ? 1 : treme(0)); this.uLamp[0].set(w.x + Math.sin(b.yaw) * (1.6 + H * 5), w.z + Math.cos(b.yaw) * (1.6 + H * 5), (grande ? 11 : 7.5) * (1 + H * .7) * escuro, n * treme(0));
    const F = this.festa; if (F) { luz[0].color.lerp(this.c.set(F.cor), Math.min(1, dt * 9)); luz[0].position.set(F.x, F.y, F.z); luz[0].distance = 26; luz[0].intensity = 52 * n * F.f; } else if (this.eraF) luz[0].color.set('#ffb35c'); this.eraF = !!F; // a festa a bordo usa a lâmpada do próprio barco, sem luz a mais para a placa
    lamp.forEach((l, k) => { const y = l.boia ? Math.max(rio.nivel, rio.chao(l.x, l.z)) + l.y : l.y, on = l.id === 'base' && !comBase || l.k && !this.feitas(l.id, l.k) ? 0 : n; l.d = on ? (l.x - alvo.x) ** 2 + (l.z - alvo.z) ** 2 : 1e9; l.yy = y; por(l.x, y, l.z, l.r, on * treme(k + 3)); });
    const perto = lamp.filter(l => l.d < 7000).sort((q, r) => q.d - r.d); for (let k = 1; k < FOCOS; k++) { const l = perto[k - 1]; if (!l) { luz[k].intensity = 0; this.uLamp[k].w = 0; continue; } const some = clamp((7000 - l.d) / 2500, 0, 1); luz[k].position.set(l.x, l.yy + .3, l.z); luz[k].intensity = 34 * escuro * n * some * treme(k); this.uLamp[k].set(l.x, l.z, l.boia ? 9 : 6, n * some * treme(k)); }
    for (const v of this.vaga) { // vaga-lumes piscando na beira
      if ((v.x - alvo.x) ** 2 + (v.z - alvo.z) ** 2 > 2300) { v.x = 1e6; for (let q = 0; q < 3; q++) { const g = this.R() * 6.283, r = 10 + this.R() * 36, x = alvo.x + Math.sin(g) * r, z = alvo.z + Math.cos(g) * r, c = rio.chao(x, z); if (c > rio.nivel + .1 && c < rio.nivel + 4) { v.x = x; v.z = z; v.y = c + .8 + this.R() * 1.6; break; } } }
      const s = tempo * .35 + v.f; por(v.x + Math.sin(s * 1.7) * 1.2, v.y + Math.sin(s * 2.3) * .4, v.z + Math.cos(s * 1.3) * 1.2, .38, n * clamp(Math.sin(tempo * v.v + v.f) * 1.6 - .5, 0, 1)); }
    for (let k = 0; k < OUTROS; k++) { const o = this.outros[k]; o ? por(o.x, o.y, o.z, o.r, n * treme(k + 9)) : por(0, -50, 0, 0, 0); }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.a.needsUpdate = true;
  }
}
