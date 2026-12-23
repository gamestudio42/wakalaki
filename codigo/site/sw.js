// Guarda o jogo inteiro no aparelho, para abrir sem internet. montar.mjs preenche a versão e a lista de arquivos.
// O endereço é dividido com os outros jogos do estúdio: aqui só se mexe na pasta deste jogo e nos caches com o nome dele.
// A partida fica no localStorage, que este arquivo não alcança.
const VERSAO = '__VERSAO__', NOME = 'wakalaki-jogo-', CACHE = NOME + VERSAO, ARQUIVOS = __ARQUIVOS__;
const BASE = self.registration.scope, PAGINA = BASE + 'index.html';

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  try {
    await Promise.all(ARQUIVOS.map(async a => {
      const r = await fetch(BASE + (a === 'index.html' ? '' : a) + '?v=' + VERSAO, { cache: 'reload' }); if (!r.ok) throw new Error(a);
      // logo depois de publicar, o servidor ainda pode entregar a página antiga: nesse caso desiste e tenta na próxima visita
      if (a === 'index.html' && !(await r.clone().text()).includes(`data-versao="${VERSAO}"`)) throw new Error('página de outra versão');
      await c.put(BASE + a, r.redirected ? new Response(await r.blob(), { headers: r.headers }) : r);
    }));
  } catch (x) { await caches.delete(CACHE); throw x; }
  await self.skipWaiting(); // não interrompe ninguém: a página aberta já está inteira na memória
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(NOME) && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(BASE)) return;
  const u = new URL(e.request.url), a = (u.origin + u.pathname).slice(BASE.length) || 'index.html'; if (!ARQUIVOS.includes(a)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(a === 'index.html' ? PAGINA : BASE + a)).then(r => r || fetch(e.request)));
});
