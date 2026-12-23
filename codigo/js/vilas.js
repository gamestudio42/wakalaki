// Onde fica cada lugar no rio e o terreno limpo em volta. Não depende de three.js.
import { VILAS, BASE } from './economia.js';
import { centro, inclin, noise, distAfluente } from './rio.js';

export const LARG = 2.5; // meia largura do flutuante
const LIMPO = { porto: [27, 34], sitio: [12, 20], lago: [15, 21], boa: [24, 32], sumauma: [24, 36], barra: [28, 33], roca: [22, 40], base: [15, 21] }; // meia frente e fundo do terreno
export const VILA = {};
const TODOS = { ...VILAS, base: BASE };
for (const id in TODOS) {
  const v = TODOS[id], lago = v.x !== undefined, yaw = lago ? v.yaw || 0 : Math.atan2(inclin(v.z), 1), s = Math.sin(yaw), c = Math.cos(yaw);
  const x = lago ? v.x : centro(v.z) + v.fora * c, z = lago ? v.z : v.z - v.fora * s, h = v.comp / 2;
  VILA[id] = { id, ...v, x, z, yaw, s, c, h, frente: LIMPO[id][0], fundo: LIMPO[id][1], doca: { ax: x - s * (h - 1.5), az: z - c * (h - 1.5), bx: x + s * (h - 1.5), bz: z + c * (h - 1.5), r: LARG, topo: 20 },
    local: (px, pz) => [(px - x) * c - (pz - z) * s, (px - x) * s + (pz - z) * c], // [para a esquerda, ao longo]
    mundo: (a, b) => [x + a * c + b * s, z - a * s + b * c] };
}
// onde nascem as construções novas de cada vila: [terra adentro, ao longo da margem]
export const NOVAS = { porto: { feira: [[10.6, 25]], rua: [[26.4, -8], [26.4, 25]] }, sitio: { filho: [[15.4, 7.6]] }, lago: { gelo: [[12.6, 13.4]], posto: [[13.2, -13.6]], casa: [[20.4, 3.6]] }, boa: { posto: [[15.6, 21]], escola: [[16.4, -22]], casas: [[23.4, 9], [23.4, -8.6]] },
  sumauma: { posto: [[15.8, 19.4]], casas: [[23.6, 6], [23.8, -21]] }, barra: { mercado: [[10.6, 17.2]], posto: [[17.2, 26]], casas: [[25.8, 16.8], [25.6, 23.4], [25.6, -15]] }, roca: { escola: [[15.8, -14.4]], casas: [[23.6, 11.2]] } };
const PONTOS = Object.entries(NOVAS).flatMap(([id, n]) => Object.values(n).flat().map(([a, b]) => VILA[id].mundo(VILA[id].terra * a, b)));
export const VAGA = { montaria: [1, 5.1], rabeta: [-1, 4], voadeira: [-1, -4], batelao: [1, -3.5] }; // no trapiche da base: [lado, ao longo], a partir do meio dele
// a que altura do rio (km) está um ponto, contando a subida pelo afluente
export const kmEm = (x, z) => z > 560 && z < 750 && x < centro(z) - 40 ? .65 : z > 2700 && distAfluente(x, z) < 26 ? 3.2 + Math.max(0, 3240 - z) / 1000 : (z - 60) / 1000;
export function limpo(px, pz, folga = 0) { // 1 dentro do terreno da vila, 0 fora
  for (const [x, z] of PONTOS) if (Math.hypot(px - x, pz - z) < 5.5 + folga) return 1; // nenhuma árvore em cima de casa
  const q = noise(px / 7 + 3, pz / 7) * 9 - 5;
  for (const id in VILA) { const v = VILA[id], [a, b] = v.local(px, pz), t = a * v.terra; if (t > -5 - folga && t < v.fundo + folga + q && Math.abs(b) < v.frente + folga + q) return 1; } return 0;
}
