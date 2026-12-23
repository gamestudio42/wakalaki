// A névoa do mapa: o que o jogador ainda não viu fica coberto e vai abrindo conforme ele navega.
import { X0, LX, LZ } from './rio.js';

const P = 20, I = LX / P, J = LZ / P; // casas de 20 m
export class Nevoa {
  constructor() { this.v = new Uint8Array(I * J); this.tela = document.createElement('canvas'); this.tela.width = I; this.tela.height = J; this.suja = true; }
  tem(x, z) { const i = Math.floor((x - X0) / P), j = Math.floor(z / P); return !!this.v[Math.max(0, Math.min(J - 1, j)) * I + Math.max(0, Math.min(I - 1, i))]; }
  abrir(x, z, r) { // devolve true se apareceu algo novo
    let novo = false; for (let j = Math.max(0, Math.floor((z - r) / P)); j <= Math.min(J - 1, Math.floor((z + r) / P)); j++) for (let i = Math.max(0, Math.floor((x - r - X0) / P)); i <= Math.min(I - 1, Math.floor((x + r - X0) / P)); i++) if (!this.v[j * I + i] && Math.hypot(X0 + (i + .5) * P - x, (j + .5) * P - z) < r) { this.v[j * I + i] = 1; novo = true; }
    if (novo) this.suja = true; return novo;
  }
  faixa(z0, z1) { for (let j = Math.floor(z0 / P); j < Math.min(J, z1 / P); j++) this.v.fill(1, j * I, (j + 1) * I); this.suja = true; }
  // vai no jogo salvo como texto curto: seis casas por letra
  texto() { let t = ''; for (let k = 0; k < this.v.length; k += 6) { let n = 0; for (let b = 0; b < 6; b++) n |= (this.v[k + b] || 0) << b; t += String.fromCharCode(48 + n); } return t.replace(/0+$/, ''); }
  ler(t) { this.v.fill(0); for (let k = 0; k < (t || '').length; k++) { const n = t.charCodeAt(k) - 48; for (let b = 0; b < 6 && k * 6 + b < this.v.length; b++) this.v[k * 6 + b] = n >> b & 1; } this.suja = true; }
  imagem() { // um ponto por casa; esticada, a borda fica macia
    if (this.suja) { this.suja = false; const c = this.tela.getContext('2d'), im = c.createImageData(I, J); for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const k = ((J - 1 - j) * I + I - 1 - i) * 4, m = (i * 7 + j * 13) % 5 * 3; im.data.set([222 - m, 205 - m, 164 - m, this.v[j * I + i] ? 0 : 255], k); } c.putImageData(im, 0, 0); } return this.tela;
  }
}
