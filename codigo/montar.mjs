// Junta index.html, js/ e three.js em um único jogar.html, que abre com dois cliques.
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['js/main.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const h = fs.readFileSync('index.html', 'utf8').replace(/<script type="importmap">.*?<\/script>\n?/s, '').replace('<script type="module" src="js/main.js"></script>', () => `<script>${js}</script>`);
const pronto = h.replace(/<script src="(js\/(?:arte|quadros|almanaque|reparo)\.js)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(f, 'utf8')}</script>`);
// Na pasta do computador o jogo fica um nível acima, fora de codigo/.
const saida = fs.existsSync('../jogar.html') ? '../jogar.html' : 'jogar.html';
fs.writeFileSync(saida, pronto); console.log(saida + ' pronto');
