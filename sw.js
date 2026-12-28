// Guarda la app para usarla sin conexión; con conexión busca siempre la versión nueva.
const CACHE = 'liturgico-36';
const ARCHIVOS = ['./', 'index.html', 'salterio.css', 'salterio.js', 'ajustes.js', 'dias.json', 'manifest.json', 'iconos/180.png', 'iconos/192.png', 'iconos/512.png', 'iconos/mascara-512.png',
  ...['eb-garamond-latin-400-normal', 'eb-garamond-latin-400-italic', 'eb-garamond-latin-600-normal', 'uncial-antiqua-latin-400-normal', 'space-grotesk-latin-400-normal', 'space-grotesk-latin-700-normal'].map(f => `fuentes/${f}.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('liturgico-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
let lenta = 0; // hasta cuándo se da por lenta la red
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  // Si la red tarda más de 3 s se muestra lo guardado, pero la descarga sigue y deja lista la versión nueva.
  const red = (async () => {
    const r = await fetch(e.request, { cache: 'no-cache' });
    if (r.ok) await (await caches.open(CACHE)).put(e.request, r.clone());
    return r;
  })();
  const guardado = async () => (await caches.open(CACHE)).match(e.request, { ignoreSearch: true });
  e.waitUntil(red.catch(() => {}));
  e.respondWith((async () => {
    let t;
    const r = await Promise.race([red.catch(() => null), new Promise(ok => { t = setTimeout(() => { lenta = Date.now() + 20000; ok(); }, Date.now() < lenta ? 200 : 3000); })]);
    clearTimeout(t);
    if (r?.ok) return r;
    return (await guardado()) || red.catch(() => Response.error());
  })());
});
