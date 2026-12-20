/* Salro Manual — service worker
   Regras da casa (spec §6.2):
   - Guarda SÓ os arquivos do próprio app. Respostas externas (ponte/nuvem, APIs)
     NUNCA entram no cache — vão sempre à rede.
   - Troca de versão é atômica: um único nome de cache por versão; ao ativar,
     todos os caches antigos são apagados. */
const CACHE = 'salro-manual-v1-3-0'; // publicado 2026-12-20
const SHELL = [
  './',
  './index.html',
  './app.js',
  './styles.css',
  './manifest.webmanifest',
  './content/book.json',
  './content/problemas.json'
];
/* Ícones: entram no cache quando existirem no servidor (upload separado),
   sem travar a instalação do núcleo. */
const ICONS = ['./image.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL)
        .then(() => Promise.all(ICONS.map((u) => cache.add(u).catch(() => {})))))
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
  event.respondWith(
    fetch(req)
      .then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
