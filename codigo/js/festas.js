// Festa no rio: fitas e bandeirinhas nos barcos, mastro, fogos e a procissão de São Pedro.
import * as T from 'three';
import { FROTA } from './frota.js';
import { VILA } from './vilas.js';
import { construir } from './estaleiro.js';
import { centro } from './rio.js';

const mat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), cor = new T.Color();
function varal(P, C, a, b, cai, cores, passo = .5, tam = .3, vento = 0) { // bandeirinhas penduradas num fio
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(2, Math.round(d / passo)), em = u => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(Math.PI * u) * cai, a[2] + (b[2] - a[2]) * u], tri = (p, q, r, c) => { P.push(...p, ...q, ...r); cor.set(c); for (let i = 0; i < 3; i++) C.push(cor.r, cor.g, cor.b); };
  for (let i = 0; i < n; i++) { const p = em(i / n), q = em((i + 1) / n), o = [q[0], q[1] - .035, q[2]], m = em((i + .5) / n), k = .42; tri(p, q, o, '#4a3a2a'); tri(p, o, [p[0], p[1] - .035, p[2]], '#4a3a2a'); const u = [p[0] + (q[0] - p[0]) * (1 - k * 2) / 2, m[1], p[2] + (q[2] - p[2]) * (1 - k * 2) / 2], w = [q[0] - (q[0] - p[0]) * (1 - k * 2) / 2, m[1], q[2] - (q[2] - p[2]) * (1 - k * 2) / 2], c = cores[i % cores.length]; // bandeirinha com o corte em V
    const e = vento * tam, q0 = tam * Math.sqrt(1 - vento * vento), ub = [u[0] + e, u[1] - q0, u[2]], wb = [w[0] + e, w[1] - q0, w[2]], mb = [m[0] + e * .62, m[1] - q0 * .62, m[2]]; // o vento abre as fitas para quem vê de cima
    tri(u, w, mb, c); tri(u, mb, ub, c); tri(w, wb, mb, c); }
}
const poste = (P, C, x, y0, y1, z, r, c) => { const g = new T.CylinderGeometry(r, r, y1 - y0, 5).toNonIndexed(), p = g.attributes.position; cor.set(c); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + (y0 + y1) / 2, p.getZ(i) + z); C.push(cor.r, cor.g, cor.b); } g.dispose(); };
const malha = (P, C) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, mat); m.castShadow = true; return m; };

const ALTO = { montaria: 1.9, rabeta: 2, voadeira: 2.5, batelao: 3.1, linha: 5.2, recreio: 9.6, balsa: 7 };
export function fitas(barco, K, cores) { // mastro com bandeira e varais até os cantos do barco
  const id = Object.keys(FROTA).find(k => FROTA[k] === K || FROTA[k].nome === K.nome), h = ALTO[id] || 2.5, P = [], C = [], L = K.L * .86, g = K.L > 6 ? 1.25 : K.L > 4 ? 1.1 : 1, y = K.borda + .15, z0 = K.L > 6 ? 0 : L * .3, tam = .4 * g;
  poste(P, C, 0, K.borda * .5, h + 1, z0, .04 * g, '#c49a66'); for (const s of [-1, 1]) for (const f of [1, -1]) { const z = f * L * (f > 0 ? .92 : .8), x = s * K.W * (f > 0 ? .3 : .95), meio = K.L > 6 ? h - .1 : (h + y) / 2; varal(P, C, [0, h + .1, z0], [s * K.W * .9, meio, (z0 + z) / 2], .05, cores, .42 * g, tam, s * .75); varal(P, C, [s * K.W * .9, meio, (z0 + z) / 2], [x, y, z], .05, cores, .42 * g, tam, s * .75); }
  const T3 = (a, b, d, c) => { P.push(...a, ...b, ...d); cor.set(c); for (let i = 0; i < 3; i++) C.push(cor.r, cor.g, cor.b); }, n = 5, comp = 1.5 * g, alt = .85 * g, em = (u, v) => [Math.sin(u * 5) * .13 * u + u * comp * .55, h + 1 - v * alt * .75 - u * .1, z0 - u * comp * .83 - v * alt * .5]; // a bandeira grande, ondulando para trás
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) { const a = em(i / n, k / 2), b = em((i + 1) / n, k / 2), c = em(i / n, (k + 1) / 2), d = em((i + 1) / n, (k + 1) / 2); T3(a, b, c, cores[k]); T3(b, d, c, cores[k]); }
  const m = malha(P, C); barco.add(m); return m;
}

const ponto = () => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 1, 16, 16, 16); g.addColorStop(0, '#fff'); g.addColorStop(.35, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new T.CanvasTexture(c); }; // fagulha redonda

export class Festa {
  sorteia(l) { return l[Math.random() * l.length | 0]; }
  constructor(rio, casas, equipe) { // liga e desliga conforme o dia
    Object.assign(this, { rio, casas, equipe }); this.g = new T.Group(); this.id = ''; this.vila = null; this.barcos = []; this.volta = null; this.tenta = 0; this.fila = 0; this.tf = 3;
    const N = this.N = 150, g = this.geo = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3).fill(-99), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3)); this.f = Array.from({ length: N }, () => ({ t: 9, d: 1 })); this.q = 0;
    this.pts = new T.Points(g, new T.PointsMaterial({ size: .75, map: ponto(), vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); this.pts.frustumCulled = false; this.pts.renderOrder = 8; this.g.add(this.pts);
  }
  enfeitarVila(f) { // varais do flutuante até a rua, e o mastro com a bandeira do santo
    if (this.vila) { this.vila.removeFromParent(); this.vila.geometry.dispose(); this.vila = null; } if (!f) return; const k = this.casas.vilas[f.lugar], v = k.v, t = v.terra, P = [], C = [], rua = t * (f.lugar === 'lago' ? 7.7 : 9.2), y = k.Y + 4.2, z = v.h * .9;
    for (const s of [-1, 1]) poste(P, C, rua, k.Y - 1, y, s * (z + 3), .06, '#c49a66'); poste(P, C, -t * 2, .4, 4.6, -z, .06, '#c49a66'); poste(P, C, -t * 2, .4, 4.6, z, .06, '#c49a66');
    for (const s of [-1, 1]) { varal(P, C, [rua, y, s * (z + 3)], [-t * 2, 4.6, s * z], 1, f.cores, .6, .42); varal(P, C, [rua, y, s * (z + 3)], [-t * 2, 4.6, -s * z], 1.2, f.cores, .6, .42); } varal(P, C, [rua, y, z + 3], [rua, y, -z - 3], .7, f.cores, .6, .42);
    if (f.mastro) { const x = t * (f.lugar === 'lago' ? 5.6 : 7), c = this.rio.chao(...v.mundo(x, 4.6)); poste(P, C, x, c - .3, c + 9, 4.6, .11, '#8a5a3a'); for (let i = 0; i < 5; i++) poste(P, C, x, c + 1.2 + i * 1.5, c + 1.6 + i * 1.5, 4.6, .15, i % 2 ? '#2f9a5b' : '#d8342b'); const tri = (a, b, d) => { P.push(...a, ...b, ...d); cor.set('#d8342b'); for (let i = 0; i < 3; i++) C.push(cor.r, cor.g, cor.b); }; const A = [x, c + 9, 4.6], B = [x, c + 9, 6.3], D = [x, c + 7.8, 4.6], E = [x, c + 7.8, 6.3]; tri(A, B, D); tri(B, E, D); }
    this.vila = malha(P, C); k.G.add(this.vila);
  }
  procissao(on, cores) { // cinco canoas em fila descem do porto, passam o sítio por um lado e voltam pelo outro
    if (!on) { if (this.barcos.length) { for (const b of this.barcos) { this.g.remove(b.g); b.g.traverse(o => o.geometry?.dispose()); } this.barcos = []; } this.volta = null; this.tenta = 0; return; } if (this.barcos.length || this.tenta > 0) return; this.tenta = 20;
    const B = FROTA.batelao, v = VILA.porto, p0 = v.mundo(-v.terra * 14, 6), p1 = [centro(262), 262], lado = 3.2, ida = this.equipe.caminho({ ...B, raio: B.raio + lado }, p0[0], p0[1], p1[0], p1[1]); if (!ida) return; let M = [];
    const P = [p0, ...ida]; for (let i = 0; i < P.length - 1; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]))); for (let q = 0; q < n; q++) M.push([P[i][0] + (P[i + 1][0] - P[i][0]) * q / n, P[i][1] + (P[i + 1][1] - P[i][1]) * q / n]); }
    for (let r = 0; r < 8; r++) M = M.map((m, i) => i && i < M.length - 1 ? [0, 1].map(e => (M[i - 1][e] + m[e] * 2 + M[i + 1][e]) / 4) : m); const N = M.length, faixa = s => M.map((m, i) => { const a = M[Math.max(0, i - 2)], b = M[Math.min(N - 1, i + 2)], dx = b[0] - a[0], dz = b[1] - a[1], d = Math.hypot(dx, dz) || 1; return [m[0] - dz / d * lado * s, m[1] + dx / d * lado * s]; });
    const A = faixa(1), Z = faixa(-1).reverse(), curva = (a, b) => { const cx = (a[0] + b[0]) / 2, cz = (a[1] + b[1]) / 2, ux = a[0] - cx, uz = a[1] - cz; return [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const g = i * Math.PI / 10, c = Math.cos(g), s = Math.sin(g); return [cx + ux * c + uz * s, cz + uz * c - ux * s]; }); };
    this.volta = [...A, ...curva(A[N - 1], Z[0]), ...Z, ...curva(Z[N - 1], A[0])]; this.fila = 48; ['batelao', 'rabeta', 'montaria', 'rabeta', 'rabeta'].forEach((id, i) => { const g = construir(id, FROTA[id]); fitas(g, FROTA[id], cores); this.g.add(g); this.barcos.push({ g, K: FROTA[id], x: 0, z: 0, vx: 0, vz: 0, yaw: null, at: -i * 11 - (i ? 3 : 0), f: i * 1.7 }); });
  }
  // devolve verdadeiro enquanto o jogador acompanha a procissão de perto
  atualizar(dt, tempo, f, eu, bater) {
    const id = f?.id || ''; if (id !== this.id) { this.id = id; this.enfeitarVila(f); this.equipe.enfeite = f?.cores || null; } if (this.tenta > 0) this.tenta -= dt; this.procissao(!!f?.cortejo, f?.cores); this.equipe.mais = this.barcos; let longe = 1e9;
    if (this.volta) { const L = this.volta, n = L.length, em = u => { u = ((u % n) + n) % n; const a = u | 0, k = u - a, p = L[a], q = L[(a + 1) % n]; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
      let v = 1.5; for (const b of this.barcos) if (b.yaw !== null) { const dx = eu.x - b.x, dz = eu.z - b.z, s = Math.sin(b.yaw), c = Math.cos(b.yaw), fr = dx * s + dz * c; if (fr > 0 && fr < b.K.L + eu.L + 5 && Math.abs(dx * c - dz * s) < b.K.W + eu.W + .8) v = 0; } this.v = (this.v ?? v) + (v - (this.v ?? v)) * Math.min(1, dt * 1.5); this.fila += dt * this.v; // ninguém atropela ninguém
      for (const b of this.barcos) { const u = this.fila + b.at, [x, z] = em(u), [a0, a1] = em(u - b.K.L * .6), [b0, b1] = em(u + b.K.L * .6), rumo = Math.atan2(b0 - a0, b1 - a1); if (b.yaw === null) b.yaw = rumo; b.yaw += Math.atan2(Math.sin(rumo - b.yaw), Math.cos(rumo - b.yaw)) * Math.min(1, dt * 1.5); b.x = x; b.z = z; b.vx = Math.sin(rumo) * this.v; b.vz = Math.cos(rumo) * this.v; const d = Math.hypot(x - eu.x, z - eu.z); longe = Math.min(longe, d); if (d < b.K.L + eu.L + 1) bater?.(b);
        b.g.visible = d < 170; if (!b.g.visible) continue; const B = this.rio.esteira.balanco(x, z, b.yaw, b.K.L, b.K.W); b.g.position.set(x, this.rio.nivel - b.K.calado * .12 + Math.sin(tempo * 1.1 + b.f) * .03 + B[0], z); b.g.rotation.set(Math.sin(tempo * 1.4 + b.f) * .012 + B[1], b.yaw, Math.sin(tempo * 1.2 + b.f) * .025 + B[2], 'YXZ'); b.g.updateMatrixWorld(); b.g.userData.homem?.atualizar(dt, { x, z, yaw: b.yaw, bracos: 0, rem: null, leme: 0, gas: .5 }, this.rio); } }
    this.fogos(dt, f, eu); return longe < 26;
  }
  fogos(dt, f, eu) { // poucos e altos, só de noite e perto de quem vê
    if (f?.ja && (this.tf -= dt) < 0) { const v = VILA[f.lugar], [x, z] = v.mundo(-v.terra * (6 + Math.random() * 16), (Math.random() - .5) * 36); this.tf = 5 + Math.random() * 9; if (Math.hypot(x - eu.x, z - eu.z) < 120) { const y = 15 + Math.random() * 6, c = new T.Color(this.sorteia(f.cores.filter(k => k !== '#fbf8ef'))); this.estouro?.(x, z); for (let i = 0; i < 44; i++) { const a = Math.random() * 6.283, h = Math.random() * 2 - 1, r = Math.sqrt(1 - h * h), s = 5 + Math.random() * 1.5, p = this.f[this.q = (this.q + 1) % this.N]; Object.assign(p, { x, y, z, vx: Math.sin(a) * r * s, vy: h * s, vz: Math.cos(a) * r * s, t: 0, d: 1.3 + Math.random() * .7, c }); } } }
    const P = this.geo.attributes.position, C = this.geo.attributes.color; let vivo = false; this.f.forEach((p, i) => { p.t += dt; if (p.t < p.d) { vivo = true; const k = 1 - dt * 1.3; p.vx *= k; p.vy = p.vy * k - dt * 1.6; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; P.setXYZ(i, p.x, p.y, p.z); const a = (1 - p.t / p.d) ** .7; C.setXYZ(i, p.c.r * a, p.c.g * a, p.c.b * a); } else if (P.getY(i) > -90) P.setXYZ(i, 0, -99, 0); }); this.pts.visible = vivo; if (vivo) { P.needsUpdate = true; C.needsUpdate = true; }
  }
}
