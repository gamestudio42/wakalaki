// Terreno, floresta, troncos, pedras, canoa e marcas da correnteza. Tudo gerado por código.
import * as T from 'three';
import { Barqueiro } from './barqueiro.js';
import { X0, LX, LZ, C, NX, NZ, noise, rng, smooth, centro, inclin, distFuro, distIgarape, clamp, LAGO, VELHO, PEDACOS } from './rio.js';
import { limpo } from './vilas.js';

const cor = new T.Color();
export function pintar(g, c, var_ = 0, R = Math.random) { g = g.index ? g.toNonIndexed() : g; const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i += 3) { cor.set(c).offsetHSL(0, 0, (R() - .5) * var_); for (let k = 0; k < 3; k++) cor.toArray(a, (i + k) * 3); } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }
export function juntar(l) { const g = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const tot = l.reduce((s, x) => s + x.attributes[k].array.length, 0), a = new Float32Array(tot); let o = 0; for (const x of l) { a.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(a, 3)); } return g; }
export const mat = o => new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, ...o });

export function terreno(rio) {
  const g = new T.Group(), R = rng(3), m = mat(), F = 60, c = new T.Color(), h = (i, j) => rio.leito[j * NX + i];
  const lama = new T.Color('#8a6a3e'), areia = new T.Color('#e6c98d'), terra = new T.Color('#9a6b3c'), capim = new T.Color('#5f8f37'), mato = new T.Color('#35662c'), batido = new T.Color('#c39a62');
  for (let j0 = 0; j0 < NZ - 1; j0 += F) {
    const pos = [], col = [];
    for (let j = j0; j < Math.min(j0 + F, NZ - 1); j++) for (let i = 0; i < NX - 1; i++) {
      const P = (a, b) => [X0 + a * C, h(a, b), b * C], q = [P(i, j), P(i + 1, j), P(i, j + 1), P(i + 1, j + 1)];
      for (const tri of (i + j) % 2 ? [[0, 2, 1], [1, 2, 3]] : [[0, 2, 3], [0, 3, 1]]) {
        const v = tri.map(k => q[k]), y = (v[0][1] + v[1][1] + v[2][1]) / 3, inc = Math.hypot(...rio.rampa(X0 + i * C + 1, j * C + 1)) * 2.4, n = noise(v[0][0] / 7, v[0][2] / 7);
        c.copy(lama).lerp(areia, smooth(-2, -.2, y)); c.lerp(terra, smooth(.7, 1.3, inc) * smooth(-.4, .3, y));
        c.lerp(capim, smooth(.75, 1.25, y + n * .3)); c.lerp(mato, smooth(1.4, 2, y + n * .5)); if (y > .5 && limpo(v[0][0], v[0][2])) c.lerp(batido, .3 + n * .55); c.offsetHSL(0, 0, (R() - .5) * .035);
        for (const a of v) { pos.push(...a); col.push(c.r, c.g, c.b); }
      }
    }
    const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); b.setAttribute('color', new T.Float32BufferAttribute(col, 3)); b.computeVertexNormals();
    const k = new T.Mesh(b, m); k.receiveShadow = true; k.userData = { z0: j0 * C, z1: (j0 + F) * C }; g.add(k);
  }
  return g;
}

function modelos() {
  const R = rng(11), copa = (r, x, y, z, a, c) => { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; const f = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); f.has(k) || f.set(k, .82 + R() * .36); const s = f.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s * a, p.getZ(i) * s); } g.translate(x, y, z); return pintar(g, c, .07, R); };
  const tr = (r0, r1, h, c, x = 0, z = 0) => pintar(new T.CylinderGeometry(r0, r1, h, 5, 1, true).translate(x, h / 2 - .6, z), c, .04, R);
  const comum = juntar([tr(.16, .3, 5.6, '#6d5138'), copa(2.1, 0, 5.6, 0, .72, '#3f8a34'), copa(1.5, 1.2, 4.7, .5, .7, '#357a2e'), copa(1.35, -.9, 4.5, -.8, .7, '#4c9a3a')]);
  const alta = juntar([tr(.28, .62, 11, '#8d7a62'), copa(3.4, 0, 11, 0, .42, '#2f7434'), copa(2.3, 2, 10.2, 1, .45, '#28672f'), copa(2.1, -1.9, 10.1, -1, .45, '#3a8238')]);
  const folhas = []; for (let i = 0; i < 9; i++) { const g = new T.BufferGeometry(), L = 2.3; g.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, .34, .35, L * .5, -.34, .35, L * .5, -.34, .35, L * .5, .34, .35, L * .5, 0, -.75, L], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(12), 2)); g.rotateX(i % 2 ? -.25 : .15).rotateY(i * .698).translate(0, 7, 0); folhas.push(pintar(g, i % 2 ? '#5aa53c' : '#458f35', .05, R)); }
  const acai = juntar([tr(.09, .15, 7.7, '#9b8768'), ...folhas]);
  const moita = juntar([copa(.95, 0, .35, 0, .7, '#4f9a3a'), copa(.65, .8, .2, .3, .7, '#64ad45')]);
  const cap = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .12 + i * .045, g = new T.BufferGeometry(), h = .8 + R() * .7; g.setAttribute('position', new T.Float32BufferAttribute([-.07, -.3, 0, .07, -.3, 0, 0, h, .28], 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(6), 2)); g.rotateY(a).translate(Math.sin(a) * r * 1.6, 0, Math.cos(a) * r * 1.6); cap.push(pintar(g, i % 2 ? '#93bf4a' : '#7bae3f', .06, R)); }
  return { comum, alta, acai, moita, capim: juntar(cap) };
}

// uniforme partilhado: abre um "vidro" pontilhado nas copas que cobrem o barco
export const vidro = { uAlvo: { value: new T.Vector3() }, uAbre: { value: 1 }, uTempo: { value: 0 }, uBal: { value: 1 }, uNivel: { value: 0 }, uCasco: { value: new T.Vector4(0, 1, 3, .6) }, tOnda: { value: null }, uOndaC: { value: new T.Vector2() }, uTranco: { value: new T.Vector4(0, 0, 0, 0) } }; // uCasco: seno e cosseno do rumo, meio comprimento, meia largura
// afasta a planta inteira para fora do contorno do barco; raio é o tamanho dela
const ABRE = raio => `vec2 pc=instanceMatrix[3].xz-uAlvo.xz, eixo=uCasco.xy; float al=clamp(dot(pc,eixo),-uCasco.z,uCasco.z); vec2 fo=pc-eixo*al; float df=length(fo), rm=uCasco.w+length(instanceMatrix[0].xyz)*${raio}+.12, rf=rm*2.3; vec2 sai=df<rf?(df>.01?fo/df:vec2(eixo.y,-eixo.x))*(rm+df*(rf-rm)/rf-df):vec2(0.);`;
// a onda dos barcos, lida da mesma simulação que desenha a água: altura e inclinação
const ONDA = `uniform sampler2D tOnda; uniform vec2 uOndaC;
vec3 ondaEm(vec2 p){ vec2 q=(p-uOndaC)/128.+.5; if(abs(q.x-.5)>.47||abs(q.y-.5)>.47) return vec3(0.); float k=.5/128., a=texture2D(tOnda,q+vec2(k,0.)).r,b=texture2D(tOnda,q-vec2(k,0.)).r,c=texture2D(tOnda,q+vec2(0.,k)).r,d=texture2D(tOnda,q-vec2(0.,k)).r; return clamp(vec3((a+b+c+d)*.25,a-b,c-d),-.3,.3); }
`;
export function matMata(balanco, raio = 0) {
  const m = mat({ side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, vidro);
    s.vertexShader = (raio ? ONDA + 'uniform float uNivel;\n' : '') + 'uniform float uTempo,uBal; uniform vec3 uAlvo; uniform vec4 uCasco,uTranco;\n' + (raio ? s.vertexShader.replace('#include <project_vertex>', `${ABRE(raio)} vec4 mvPosition=instanceMatrix*vec4(transformed,1.); mvPosition.xz+=sai; vec4 pe=instanceMatrix[3]; if(pe.y<uNivel+.15) mvPosition.xz-=ondaEm(pe.xz).yz*clamp(mvPosition.y-pe.y,0.,2.5)*1.7; mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`) : s.vertexShader).replace('#include <begin_vertex>', `#include <begin_vertex>
      float fz=instanceMatrix[3].x*.13+instanceMatrix[3].z*.17; transformed.x+=sin(uTempo*1.3+fz)*max(position.y,0.)*${balanco}*uBal; transformed.z+=cos(uTempo*1.1+fz)*max(position.y,0.)*${balanco}*uBal;
      vec2 dT=instanceMatrix[3].xz-uTranco.xy; float fT=uTranco.z*exp(-dot(dT,dT)*.4)*max(position.y,0.); transformed.x+=sin(uTempo*19.)*fT; transformed.z+=cos(uTempo*16.)*fT*.7;`);
    s.fragmentShader = 'uniform vec3 uAlvo; uniform float uAbre;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', `
      vec4 av=viewMatrix*vec4(uAlvo,1.); vec3 pv=-vViewPosition; if(pv.z>av.z+1.){ float lado=distance(pv.xy/-pv.z,av.xy/-av.z)*-av.z;
      float d=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(smoothstep(4.5,11.,lado/uAbre)<d) discard; }`);
  }; return m;
}

// Monta uma função por pedaços do rio e guarda cada um num grupo, que some quando está longe
const porPedaco = (faz, junta) => rio => { const g = new T.Group(), tudo = { g }; PEDACOS.forEach(([z0, z1], n) => { const p = faz(rio, z0, z1, n); p.g.userData = { z0, z1 }; g.add(p.g); for (const k of junta) (tudo[k] ||= []).push(...p[k]); }); return tudo; };
export const floresta = porPedaco(florestaEm, ['fixos']), plantas = porPedaco(plantasEm, ['touceiras', 'fixos']);
export function mostrarPerto(g, z, alcance) { for (const c of g.children) { const u = c.userData; c.visible = z > u.z0 - alcance && z < u.z1 + alcance; } }

export const arvores = () => MODELOS ||= modelos(), PLANTAS = {}; // PLANTAS: as da beira, para o Livro do rio
export const arvore = () => arvores().comum; // a mesma árvore da mata, para quem precisa de uma solta
let MODELOS; function florestaEm(rio, z0, z1, n) {
  const R = rng(21 + n * 101), g = new T.Group(), M = MODELOS ||= modelos(), F = 50, fixos = [], mm = matMata('.012'), mc = matMata('.06'), inst = [];
  const o = new T.Object3D(), sorte = [];
  for (let z = z0 + (n ? 0 : 4); z < z1; z += 4.6) for (let x = X0 + 4; x < X0 + LX - 3; x += 4.6) {
    const px = x + (R() - .5) * 4, pz = z + (R() - .5) * 4, y = rio.chao(px, pz), dens = noise(px / 26, pz / 26), dx = Math.abs(px - centro(pz));
    if (y < 1.25 || distFuro(px, pz) < 6.5 || distIgarape(px, pz) < 7.5 || (dx > 95 && R() < .35)) { if (y > .15 && y < 1.3 && noise(px / 9, pz / 9) > .45) sorte.push(['capim', px, pz, y, .8 + R() * .7]); continue; }
    const s = R(), tipo = s < .5 ? 'comum' : s < .64 ? 'alta' : s < .83 ? 'acai' : 'moita';
    if (dens < .24 && R() < .75) { sorte.push([R() < .5 ? 'moita' : 'capim', px, pz, y, 1]); continue; }
    const e = .78 + R() * .5; sorte.push([tipo, px, pz, y, e]);
    if (tipo !== 'moita') fixos.push({ ax: px, az: pz, bx: px, bz: pz, r: { comum: .28, alta: .55, acai: .15 }[tipo] * e, topo: 20, arv: 1 });
  }
  const fora = sorte.filter(s => s[0] === 'capim' ? !limpo(s[1], s[2], -3) : !limpo(s[1], s[2])), livres = fixos.filter(f => !limpo(f.ax, f.az));
  const grupos = {}; for (const s of fora) (grupos[s[0] + '|' + Math.floor(s[2] / F) + '|' + Math.floor(s[1] / F)] ||= []).push(s);
  for (const k in grupos) {
    const l = grupos[k], t = k.split('|')[0], im = new T.InstancedMesh(M[t], t === 'capim' ? mc : mm, l.length);
    l.forEach(([, x, z, y, e], i) => { o.position.set(x, y, z); o.rotation.set((R() - .5) * .08, R() * 6.28, (R() - .5) * .08); o.scale.set(e, e * (.88 + R() * .28), e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cor.setHSL(.2 + R() * .1, .25, .78 + R() * .2)); });
    im.computeBoundingSphere(); im.castShadow = t !== 'capim'; im.receiveShadow = true; g.add(im);
  }
  return { g, fixos: livres };
}

// Plantas da beira e da água parada. As que boiam sobem com o rio e se abrem para o barco passar.
function matBoia(raio) {
  const m = mat({ side: T.DoubleSide });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, vidro);
    s.vertexShader = ONDA + 'uniform float uTempo,uNivel,uBal; uniform vec3 uAlvo; uniform vec4 uCasco; attribute float aChao;\n' + s.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition=instanceMatrix*vec4(transformed,1.); vec2 c=instanceMatrix[3].xz; ${ABRE(raio)}
      mvPosition.xz+=sai; float agua=step(aChao,uNivel);
      mvPosition.y+=max(uNivel,aChao)+agua*sin(uTempo*1.2+c.x*.7+c.y*.9)*.03*uBal-smoothstep(rf,rm*.4,df)*.05*agua; vec3 on=ondaEm(c)*agua; vec2 dc=mvPosition.xz-c; mvPosition.y+=on.x*1.2+dot(on.yz,dc)*1.1; mvPosition.xz-=on.yz*.5; mvPosition=modelViewMatrix*mvPosition; gl_Position=projectionMatrix*mvPosition;`); };
  return m;
}
function plantasEm(rio, z0, z1, parte) {
  const R = rng(63 + parte * 101), g = new T.Group(), touceiras = [], o = new T.Object3D(), tri = (v, c) => { const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); b.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2)); return pintar(b, c, .06, R); };
  const ag = []; for (let i = 0; i < 7; i++) { const a = i * .9, s = Math.sin(a), c = Math.cos(a), e = .3 + R() * .14, h = .16 + R() * .16, l = .15; ag.push(tri([s * .06, .02, c * .06, s * e + c * l, h, c * e - s * l, s * e - c * l, h, c * e + s * l, s * e + c * l, h, c * e - s * l, s * (e + .2), h + .05, c * (e + .2), s * e - c * l, h, c * e + s * l], i % 2 ? '#5fa83a' : '#4b9133')); }
  const aguape = juntar(ag), flor = juntar([...ag, pintar(new T.ConeGeometry(.12, .34, 5).translate(0, .38, 0), '#b79be0', .08, R)]);
  const pad = new T.CylinderGeometry(1, .96, .13, 14, 1, true).translate(0, .11, 0), disco = new T.CircleGeometry(.97, 14, .16, 6.0).rotateX(-Math.PI / 2).translate(0, .1, 0);
  const vitoria = juntar([pintar(pad, '#a5533f', .05, R), pintar(disco, '#6fae45', .07, R)]), florV = juntar([pintar(new T.ConeGeometry(.26, .3, 7, 1, true).rotateX(Math.PI).translate(0, .16, 0), '#f6e6ec', .03, R), pintar(new T.ConeGeometry(.12, .24, 6).translate(0, .16, 0), '#e58fb0', .04, R)]);
  const an = []; for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3, s = Math.sin(a), c = Math.cos(a), x = s * .5, z = c * .5, h = 1.3 + R() * .7; an.push(tri([0, -.4, 0, .05, -.4, .03, x * .7, h, z * .7, x * .4 + c * .3, h - .05, z * .4 - s * .3, x * .4 - c * .3, h - .05, z * .4 + s * .3, x * 2.3, h - .25, z * 2.3], i % 2 ? '#3f8f3c' : '#56a545')); }
  const aninga = juntar(an);
  const bu = [pintar(new T.CylinderGeometry(.17, .22, 8.6, 6).translate(0, 3.7, 0), '#8c8170', .04, R)]; for (let i = 0; i < 11; i++) { const a = i * 1.71, inc = -.5 + (i % 4) * .36, f = new T.CircleGeometry(1.25, 7, 0, 4.2).rotateZ(-.53).rotateX(-Math.PI / 2 + inc).translate(0, 0, 1.5).rotateY(a).translate(0, 8, 0); bu.push(pintar(f, i % 2 ? '#4e9a43' : '#3c8438', .06, R)); }
  const buriti = juntar(bu); Object.assign(PLANTAS, { flor, vitoria, florV, aninga, buriti }); const fixos = [], L = { aguape: [], flor: [], vitoria: [], florV: [], aninga: [], buriti: [] };
  for (let z = parte ? z0 - 50 : 60; z < z1 - 50; z += 5) for (let x = X0 + 14; x < X0 + LX - 14; x += 5) { // tapetes onde a água é mansa e rasa
    const px = x + (R() - .5) * 4, pz = z + (R() - .5) * 4, y = rio.chao(px, pz), [u, v] = rio.corrente(px, pz), ig = distIgarape(px, pz); if (y > -.35 || y < -2.7 || Math.hypot(u, v) > (ig < 9 ? .3 : .2)) continue;
    if (noise(px / 13 + 7, pz / 13) < (ig < 9 ? .55 : .6)) continue; const lago = Math.hypot(px - LAGO.x, pz - LAGO.z) < LAGO.r - 3;
    if (lago) { for (let i = 0; i < 2; i++) { const e = .55 + R() * .75, a = [px + (R() - .5) * 4.5, pz + (R() - .5) * 4.5, e]; L.vitoria.push(a); if (R() < .22) L.florV.push([a[0] + e * 1.15, a[1], 1]); } touceiras.push({ x: px, z: pz, r: 2.2 }); continue; }
    const r = 2.2 + R() * 1.5, n = r * r * 4 | 0; touceiras.push({ x: px, z: pz, r }); for (let i = 0; i < n; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * r; if (rio.chao(px + Math.sin(a) * q, pz + Math.cos(a) * q) < -.12) (R() < .14 ? L.flor : L.aguape).push([px + Math.sin(a) * q, pz + Math.cos(a) * q, .75 + R() * .6]); }
  }
  for (let i = 0; i < (parte ? 3200 : 9000); i++) { const x = X0 + 10 + R() * (LX - 20), z = parte ? z0 - 30 + R() * 400 : 30 + R() * (VELHO - 60), ig = distIgarape(x, z); if (ig < 4 || ig > 15) continue; const y = rio.chao(x, z); if (y > -.3 && y < .9 && R() < .75) L.aninga.push([x, z, .7 + R() * .6]); else if (y > .7 && ig > 7 && R() < .2) { const e = .75 + R() * .4; L.buriti.push([x, z, e]); fixos.push({ ax: x, az: z, bx: x, bz: z, r: .22 * e, topo: 20, arv: 1 }); } }
  for (const k in L) L[k] = L[k].filter(p => !limpo(p[0], p[1], 3)); const ficam = touceiras.filter(p => !limpo(p.x, p.z, 3)), firmes = fixos.filter(f => !limpo(f.ax, f.az, 3));
  const boia = matBoia('.62'), larga = matBoia('1.05'), beira = matMata('.018', '1.1'), alta = matMata('.012');
  for (const [k, geo, m, b] of [['aguape', aguape, boia, 1], ['flor', flor, boia, 1], ['vitoria', vitoria, larga, 1], ['florV', florV, larga, 1], ['aninga', aninga, beira], ['buriti', buriti, alta]]) {
    const gr = {}; for (const p of L[k]) (gr[Math.floor(p[1] / 60) + '|' + Math.floor(p[0] / 60)] ||= []).push(p);
    for (const q in gr) { const l = gr[q], ge = b ? geo.clone() : geo, im = new T.InstancedMesh(ge, m, l.length), ch = new Float32Array(l.length); l.forEach(([x, z, e], i) => { ch[i] = rio.chao(x, z); o.position.set(x, b ? 0 : ch[i], z); o.rotation.set(0, R() * 6.28, 0); o.scale.setScalar(e); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, cor.setHSL(.2 + R() * .08, .2, .82 + R() * .16)); }); if (b) ge.setAttribute('aChao', new T.InstancedBufferAttribute(ch, 1)); im.computeBoundingSphere(); im.boundingSphere.radius += 5; im.castShadow = k === 'buriti'; im.receiveShadow = !b; g.add(im); }
  }
  return { g, touceiras: ficam, fixos: firmes };
}

function troncoGeo(L, r, R, galhos = 3) {
  const l = [pintar(new T.CylinderGeometry(r * .72, r, L, 7, 3).rotateX(Math.PI / 2), '#6b4a2c', .07, R)];
  for (let i = 0; i < galhos; i++) { const h = .5 + R() * .9; l.push(pintar(new T.CylinderGeometry(.03, r * .34, h, 4).translate(0, h / 2, 0).rotateX(.7).rotateZ((R() - .5) * 2.4).translate(0, r * .4, (R() - .3) * L * .6), '#7d5a38', .05, R)); }
  return juntar(l);
}

export function obstaculos(rio) {
  const R = rng(8), g = new T.Group(), fixos = [], m = mat();
  const tronco = (z, lado, ang, L, topo, inc) => { // tronco preso no fundo
    const x = centro(z) + lado, r = .26 + R() * .16, k = new T.Mesh(troncoGeo(L, r, R, 4), m); k.position.set(x, topo - r - Math.abs(Math.sin(inc)) * L * .5, z); k.rotation.set(inc, ang, 0, 'YXZ'); k.castShadow = k.receiveShadow = true; g.add(k);
    const h = L / 2 * Math.cos(inc), s = Math.sin(ang), c = Math.cos(ang), N = 5; // quanto mais fundo o trecho, mais alta a água precisa estar para passar
    for (let i = 0; i < N; i++) { const a = -1 + 2 * i / N, b = a + 2 / N, y = topo - (1 + ((a + b) / 2) * Math.sign(inc || 1)) * Math.abs(Math.sin(inc)) * L * .5; fixos.push({ ax: x + s * h * a, az: z + c * h * a, bx: x + s * h * b, bz: z + c * h * b, r, topo: y }); }
    for (let a = -h; a <= h; a += 1.5) rio.obstruir(x + s * a, z + c * a, .35);
  };
  tronco(368, -6, 1.1, 8, .75, -.12); tronco(382, 5, -.7, 7, .5, -.1); tronco(394, -13, .4, 9, .9, -.16); tronco(378, 14, 1.3, 6, -.2, 0); tronco(404, 2, 1.5, 7, -.7, 0); tronco(414, 13, .9, 8, .6, -.14);
  tronco(545, -11, .9, 9, .7, -.13); tronco(560, 6, -.9, 7, -.45, 0); tronco(815, 9, 1.2, 8, .6, -.12); tronco(868, -12, .5, 8, .8, -.15); tronco(925, 6, 1.3, 7, -.6, 0); tronco(240, 12, .8, 7, .6, -.12); tronco(1068, -10, 1.1, 8, .7, -.13);
  const pedra = (x, z, r, topo) => { // o desenho e a colisão usam o mesmo raio na linha d'água
    const b = new T.IcosahedronGeometry(1, 1), p = b.attributes.position, f = new Map(); for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(2)).join(); f.has(k) || f.set(k, .86 + R() * .26); const s = f.get(k); p.setXYZ(i, p.getX(i) * s, p.getY(i) * s, p.getZ(i) * s); }
    const H = Math.max(1.1, r), k = new T.Mesh(pintar(b, '#75695c', .1, R), m); k.scale.set(r * 1.1, H, r * 1.1); k.position.set(x, topo - H, z); k.rotation.y = R() * 6; k.castShadow = k.receiveShadow = true; g.add(k); fixos.push({ ax: x, az: z, bx: x, bz: z, r, topo }); rio.obstruir(x, z, .2);
  };
  for (const [z, l, r, t] of [[978, -9, 1.7, .8], [986, 9, 1.4, .5], [994, -8, 1.2, -.3], [1001, 12, 1.9, 1.1], [1004, -11, 1.5, .4], [1012, 9.5, 1.6, .7], [1019, -9.5, 1.1, -.5], [1024, 11, 1.3, .3], [1030, -13, 1.8, .9], [720, -40, 1.5, .5], [648, 14, 1.3, -.2]]) pedra(centro(z) + l, z, r, t);
  // daqui para baixo, o rio novo
  for (const [z, l, ...q] of [[1352, 20, .9, 8, .7, -.13], [1462, -33, .5, 9, .8, -.14], [1480, -33, 1.2, 7, .3, -.1], [1700, 20, 1.1, 8, .6, -.12], [1912, 22, .8, 8, .7, -.13], [1990, -46, 1.2, 9, .9, -.15], [2150, 43, .6, 8, .7, -.12], [2345, 17, .9, 8, .7, -.13], [2408, -16, 1.2, 9, .8, -.14], [2496, 15, .4, 8, .6, -.12], [2632, -17, 1, 8, .7, -.13], [2715, -20, .7, 9, .8, -.14], [2905, 21, 1.1, 8, .6, -.12], [3140, -23, .6, 9, .8, -.14], [3410, 27, 1, 8, .7, -.13], [3505, -34, .5, 9, .8, -.14], [3560, -38, 1.2, 8, .5, -.12], [3785, -26, .8, 8, .7, -.13], [3905, 24, 1.1, 9, .7, -.13]]) tronco(z, l, ...q);
  for (const [z, l, r, t] of [[2424, -19, 1.7, .9], [2432, -17, 1.2, .3], [2441, -20, 1.9, 1.1], [2538, 18, 1.6, .8], [2550, 20, 1.3, .5], [2571, 19, 1.8, 1], [2664, 21, 1.5, .7], [3052, 26, 1.6, .8], [3062, 24, 1.2, .3], [3585, 43, 1.7, .9], [3600, 41, 1.3, .4]]) pedra(centro(z) + l, z, r, t);
  for (const [x, z, r, t] of [[80, 2962, 1.3, .6], [113, 2978, 1.5, .8], [110, 2966, 1.1, .3], [47, 3094, 1.2, .5], [72, 3088, 1.4, .7], [128, 2790, 1.5, .8], [106, 2742, 1.7, 1]]) pedra(x, z, r, t);
  return { g, fixos };
}

export function troncosDeriva(sim) {
  const R = rng(31), g = new T.Group(), m = mat();
  for (const t of sim.troncos) { const k = new T.Mesh(troncoGeo(t.h * 2 + t.r, t.r, R, 2), m); k.castShadow = k.receiveShadow = true; k.userData = { t, f: R() * 6 }; g.add(k); }
  return g;
}

export function canoa() {
  const g = new T.Group(), S = 18, L = 3.45, P = [];
  const w = s => s > 0 ? .62 * (1 - s ** 2.6) + .02 : .62 - .2 * s * s, topo = s => .36 + (s > 0 ? .42 * s ** 3 : .1 * s * s), fundo = s => -.3 + (s > 0 ? .62 * s ** 4 : .1 * s * s);
  for (let i = 0; i <= S; i++) { const s = -1 + 2 * i / S, a = w(s), t = topo(s), f = fundo(s), z = s * L; P.push([[-a, t, z], [-a * .93, t - .15, z], [-a * .55, f, z], [a * .55, f, z], [a * .93, t - .15, z], [a, t, z], [a * .82, t, z], [a * .6, .1, z], [-a * .6, .1, z], [-a * .82, t, z]]); }
  const v = [], c = [], cs = ['#d8342b', '#f4efe2', '#e9e2d2', '#f4efe2', '#d8342b', '#f0c23b', '#9a6a3c', '#87592f', '#9a6a3c', '#f0c23b'];
  const tri = (a, b, d, k) => { v.push(...a, ...b, ...d); cor.set(k); for (let i = 0; i < 3; i++) c.push(cor.r, cor.g, cor.b); };
  for (let i = 0; i < S; i++) for (let k = 0; k < 10; k++) { const n = (k + 1) % 10, a = P[i][k], b = P[i][n], d = P[i + 1][k], e = P[i + 1][n], q = (k === 1 || k === 3) ? '#1c5fae' : cs[k]; tri(a, b, d, k === 2 ? '#1c5fae' : q); tri(b, e, d, k === 2 ? '#1c5fae' : q); }
  for (let k = 1; k < 9; k++) tri(P[0][0], P[0][k + 1], P[0][k], '#f4efe2');
  const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(v, 3)); b.setAttribute('color', new T.Float32BufferAttribute(c, 3)); b.computeVertexNormals();
  const casco = new T.Mesh(b, mat({ side: T.DoubleSide })); casco.castShadow = casco.receiveShadow = true; g.add(casco);
  const add = (geo, cr, x, y, z, pai = g) => { const m = new T.Mesh(pintar(geo, cr, .03), mat()); m.position.set(x, y, z); m.castShadow = true; pai.add(m); return m; };
  for (const z of [-1.5, 0, 1.4]) add(new T.BoxGeometry(1.0, .05, .24), '#b98248', 0, .28, z);
  add(new T.BoxGeometry(.5, .34, .42), '#c99b56', -.05, .36, .7); add(new T.BoxGeometry(.36, .28, .3), '#3f7d4a', .12, .33, 2); // carga
  // rabeta: motor com eixo comprido
  const mot = new T.Group(); mot.rotation.order = 'YXZ'; mot.position.set(0, .5, -3.2); g.add(mot); add(new T.BoxGeometry(.34, .32, .42), '#c8352b', 0, .14, 0, mot); add(new T.BoxGeometry(.26, .1, .3), '#2b2b2b', 0, .35, 0, mot);
  const eixo = add(new T.CylinderGeometry(.03, .03, 1.7, 5).rotateX(Math.PI / 2), '#5b5f63', 0, -.27, -.85, mot); eixo.rotation.x = -.42; add(new T.CylinderGeometry(.022, .022, .8, 5).rotateX(Math.PI / 2), '#333333', 0, .2, .55, mot);
  g.userData.motor = mot; g.userData.homem = new Barqueiro(g, add); return g;
}

export class Marcas { // riscos de fluxo, folhas e setas de teste
  constructor(rio) {
    this.rio = rio; this.g = new T.Group(); this.R = rng(77); this.o = new T.Object3D(); this.n = 240; this.f = 70;
    const r = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mr = new T.MeshBasicMaterial({ color: '#fff3d8', transparent: true, opacity: .38, depthWrite: false });
    this.riscos = new T.InstancedMesh(r, mr, this.n); this.riscos.renderOrder = 2;
    const fg = new T.BufferGeometry(); fg.setAttribute('position', new T.Float32BufferAttribute([0, 0, -.2, -.1, 0, 0, .1, 0, 0, -.1, 0, 0, 0, 0, .2, .1, 0, 0], 3)); fg.computeVertexNormals();
    this.folhas = new T.InstancedMesh(fg, new T.MeshLambertMaterial({ side: T.DoubleSide }), this.f); this.folhas.renderOrder = 2; for (let i = 0; i < this.f; i++) this.folhas.setColorAt(i, cor.set(['#8fae3c', '#c98f2f', '#5f8f37', '#b5642a'][i % 4]));
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute([-.05, 0, 0, .05, 0, 0, .05, 0, .7, -.05, 0, 0, .05, 0, .7, -.05, 0, .7, -.17, 0, .68, .17, 0, .68, 0, 0, 1], 3));
    this.setas = new T.InstancedMesh(sg, new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false, transparent: true }), 625); this.setas.renderOrder = 5; this.setas.visible = false;
    for (const m of [this.riscos, this.folhas, this.setas]) { m.frustumCulled = false; this.g.add(m); }
    this.p = Array.from({ length: this.n + this.f }, () => ({ x: 1e6, z: 0, t: 0, d: 1, a: this.R() * 6 }));
  }
  atualizar(dt, b) {
    const { rio, R, o } = this;
    this.p.forEach((p, i) => {
      const risco = i < this.n; p.t += dt; const [u, v] = rio.corrente(p.x, p.z), s = Math.hypot(u, v); p.x += u * dt; p.z += v * dt; const prof = rio.prof(p.x, p.z);
      if (p.t > p.d || Math.abs(p.x - b.x) > 68 || Math.abs(p.z - b.z) > 68 || prof < .06) { p.x = b.x + (R() - .5) * 130; p.z = b.z + (R() - .5) * 130; p.t = 0; p.d = risco ? 1.6 + R() * 2.4 : 14 + R() * 20; if (rio.prof(p.x, p.z) < .3) p.t = p.d; }
      const k = Math.sin(Math.PI * clamp(p.t / p.d, 0, 1)); o.position.set(p.x, rio.nivel + (risco ? .07 : .06), p.z);
      if (risco) { o.rotation.y = Math.atan2(u, v); o.scale.set(.055 * k, 1, s < .2 ? 0 : (.2 + s * .55) * k); } else { p.a += dt * (.2 + s * .3); o.rotation.y = p.a; o.scale.setScalar(Math.min(1, k * 6)); }
      o.updateMatrix(); risco ? this.riscos.setMatrixAt(i, o.matrix) : this.folhas.setMatrixAt(i - this.n, o.matrix);
    });
    this.riscos.instanceMatrix.needsUpdate = this.folhas.instanceMatrix.needsUpdate = true;
    if (this.setas.visible) {
      const gx = Math.round(b.x / 4) * 4, gz = Math.round(b.z / 4) * 4; let k = 0;
      for (let i = -12; i <= 12; i++) for (let j = -12; j <= 12; j++, k++) { const x = gx + i * 4, z = gz + j * 4, [u, v] = rio.corrente(x, z), s = Math.hypot(u, v); o.position.set(x, rio.nivel + .3, z); o.rotation.y = Math.atan2(u, v); o.scale.setScalar(s < .04 || rio.prof(x, z) < .05 ? 0 : .5 + s * 1.5); o.updateMatrix(); this.setas.setMatrixAt(k, o.matrix); this.setas.setColorAt(k, cor.setHSL(.55 - clamp(s / 2.6, 0, 1) * .55, 1, .55)); }
      this.setas.instanceMatrix.needsUpdate = true; this.setas.instanceColor.needsUpdate = true;
    }
  }
}
