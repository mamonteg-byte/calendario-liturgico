// Guarda la app para usarla sin conexión; con conexión busca siempre la versión nueva.
const CACHE = 'liturgico-27';
const ARCHIVOS = ['./', 'index.html', 'salterio.css', 'salterio.js', 'ajustes.js', 'dias.json', 'manifest.json', 'iconos/180.png', 'iconos/192.png', 'iconos/512.png', 'iconos/mascara-512.png',
  ...['eb-garamond-latin-400-normal', 'eb-garamond-latin-400-italic', 'eb-garamond-latin-600-normal', 'uncial-antiqua-latin-400-normal', 'space-grotesk-latin-400-normal', 'space-grotesk-latin-700-normal'].map(f => `fuentes/${f}.woff2`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('liturgico-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), corte = new AbortController(), t = setTimeout(() => corte.abort(), 4000);
    try {
      const r = await fetch(e.request, { signal: corte.signal, cache: 'no-cache' });
      if (r.ok) { await c.put(e.request, r.clone()); return r; }
      return (await c.match(e.request, { ignoreSearch: true })) || r;
    } catch (err) {
      return (await c.match(e.request, { ignoreSearch: true })) || Response.error();
    } finally { clearTimeout(t); }
  })());
});
