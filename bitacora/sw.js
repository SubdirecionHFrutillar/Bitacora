/* Service worker de la Bitácora de Ambulancia HF (alcance: solo la carpeta /bitacora/).
 * - Guarda la app completa en caché al instalarse: abre aunque no haya señal.
 * - NUNCA intercepta la API (script.google.com): los envíos van siempre directo a la red.
 * - Cada publicación tiene su propio nombre de caché; la app muestra "Actualizar" cuando hay versión nueva
 *   y al pulsarlo se activa (SKIP_WAITING). Las cachés anteriores se borran al activar.
 * Generado por scripts/build.py: no editar dist/bitacora/sw.js a mano. */
const VERSION = '2026.11.29-dc5c3c';
const CACHE = 'bitacora-' + VERSION;
const ARCHIVOS = [
  "./",
  "./index.html",
  "./alta.html",
  "./manifest.json",
  "./app.js?v=2026.11.29-dc5c3c",
  "./app.css?v=2026.11.29-dc5c3c",
  "./fonts/gobcl-bold.woff2",
  "./fonts/gobcl-heavy.woff2",
  "./fonts/gobcl-regular.woff2",
  "./icons/ambulancia-180.png",
  "./icons/ambulancia-192.png",
  "./icons/ambulancia-32.png",
  "./icons/ambulancia-512.png",
  "./icons/ambulancia-maskable-512.png",
  "./icons/ambulancia.svg"
];
const BASE = new URL('./', self.location).pathname;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((ks) => Promise.all(ks.filter((k) => k.startsWith('bitacora-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('message', (e) => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;   // API y otros sitios: red directa
  if (req.mode === 'navigate' && url.pathname.endsWith('/alta.html')) {
    e.respondWith(fetch(req).catch(() => caches.match('./alta.html', { ignoreSearch: true })));
    return;
  }
  if (req.mode === 'navigate') {
    e.respondWith(caches.match('./index.html', { ignoreSearch: true }).then((r) => r || fetch(req)));
    return;
  }
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
