/* Salro Manual — service worker
   Regras da casa (spec §6.2):
   - Guarda SÓ os arquivos do próprio app. Respostas externas (ponte/nuvem, APIs)
     NUNCA entram no cache — vão sempre à rede.
   - Troca de versão é atômica: um único nome de cache por versão; ao ativar,
     todos os caches antigos são apagados. */
const CACHE = 'salro-manual-v1-17-15';
const SHELL = [
  './',
  './index.html',
  './app.js',
  './styles.css',
  './manifest.webmanifest',
  './aviso-atualizacao.js',
  './content/book.json',
  './content/problemas.json'
];
/* Ícones: entram no cache quando existirem no servidor (upload separado),
   sem travar a instalação do núcleo. */
const ICONS = ['./icon-180.png?v=1175', './icon-192.png?v=1175', './icon-512.png?v=1175', './icon-maskable-192.png?v=1175', './icon-maskable-512.png?v=1175', './favicon-32.png?v=1175', './icon.svg?v=1175'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL)
        .then(() => Promise.all(ICONS.map((u) => cache.add(u).catch(() => {/* rede/resposta falhou: segue com o que já está na tela */})))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // externo: rede pura, sem cache
  if (/\/versao\.json$/.test(url.pathname)) return; // aviso de atualização: sempre rede, nunca cache
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {/* rede/resposta falhou: segue com o que já está na tela */});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
