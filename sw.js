/* Le jeu installé fonctionne aussi sans internet. À l'installation, tous ses fichiers sont gardés sur l'appareil (liste dans fichiers.js).
   Une nouvelle édition du jeu a un nouveau nom de réserve : elle est téléchargée en entier avant de remplacer l'ancienne. */
importScripts('fichiers.js');
const CACHE = 'ma-ferme-' + self.EDITION;
self.addEventListener('install', (ev) => ev.waitUntil(caches.open(CACHE).then(async (c) => {
  const L = ['./', ...self.FICHIERS];
  /* Par petits groupes, pour ne pas bloquer un appareil lent. Une seule erreur annule l'installation : l'ancienne édition reste en place. */
  for (let i = 0; i < L.length; i += 12) await c.addAll(L.slice(i, i + 12).map((u) => new Request(u, { cache: 'no-cache' })));
  await self.skipWaiting();
})));
self.addEventListener('activate', (ev) => ev.waitUntil(caches.keys().then((noms) => Promise.all(noms.filter((n) => n.startsWith('ma-ferme-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (ev) => {
  const r = ev.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async (c) => (await c.match(r, { ignoreSearch: true })) || fetch(r)));
});
