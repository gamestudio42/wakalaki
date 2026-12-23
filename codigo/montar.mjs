// Junta index.html, js/ e three.js em um único jogar.html, que abre com dois cliques.
import { build } from 'esbuild'; import fs from 'fs';
const r = await build({ entryPoints: ['js/main.js'], bundle: true, minify: true, format: 'iife', charset: 'utf8', write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const h = fs.readFileSync('index.html', 'utf8').replace(/<script type="importmap">.*?<\/script>\n?/s, '').replace('<script type="module" src="js/main.js"></script>', () => `<script>${js}</script>`);
const pronto = h.replace(/<script src="(js\/(?:arte|quadros|almanaque|reparo)\.js)"><\/script>/g, (_, f) => `<script>${fs.readFileSync(f, 'utf8')}</script>`);
// Na pasta do computador o jogo fica um nível acima, fora de codigo/.
const saida = fs.existsSync('../jogar.html') ? '../jogar.html' : 'jogar.html';
fs.writeFileSync(saida, pronto); console.log(saida + ' pronto');

// `npm run site`: a pasta que vai para o link público, com o que torna o jogo instalável. O jogar.html continua igual.
if (process.argv[2] === '--site') {
  const { createHash } = await import('crypto'), pasta = process.argv[3] || '../_site'; fs.rmSync(pasta, { recursive: true, force: true }); fs.cpSync('site', pasta, { recursive: true });
  const troca = (t, de, para) => { if (!t.includes(de)) throw new Error('não achei no index.html: ' + de); return t.replace(de, () => para); }, letras = fs.readFileSync('site/fontes/fontes.css', 'utf8').trim(); fs.rmSync(pasta + '/fontes/fontes.css');
  const cabeca = `<link rel="manifest" href="manifesto.webmanifest"><link rel="apple-touch-icon" href="icones/apple-180.png"><meta name="theme-color" content="#1f130b"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="WAKALAKI">\n<style>${letras}</style>`;
  let p = troca(pronto, pronto.match(/<link rel="stylesheet" href="https:\/\/fonts[^>]*>/)?.[0] || 'as fontes', cabeca);
  const lista = ['index.html', 'manifesto.webmanifest', ...['icones', 'fontes'].flatMap(d => fs.readdirSync(`${pasta}/${d}`).filter(f => !f.endsWith('.txt')).sort().map(f => `${d}/${f}`))];
  const sw = fs.readFileSync('site/sw.js', 'utf8'), soma = createHash('sha256').update(p).update(sw); for (const f of lista.slice(1)) soma.update(f).update(fs.readFileSync(`${pasta}/${f}`));
  const versao = soma.digest('hex').slice(0, 12); // muda sozinha quando qualquer arquivo muda
  p = troca(p, '<html lang="pt-BR">', `<html lang="pt-BR" data-versao="${versao}">`); fs.writeFileSync(pasta + '/index.html', p);
  fs.writeFileSync(pasta + '/sw.js', sw.replace('__VERSAO__', versao).replace('__ARQUIVOS__', JSON.stringify(lista))); console.log(`${pasta} pronta, versão ${versao}`);
}
