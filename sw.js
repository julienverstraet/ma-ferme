/* Le jeu installé fonctionne aussi sans internet : tous ses fichiers sont gardés sur l'appareil (liste et empreintes dans fichiers.js).
   Une nouvelle édition a un nouveau nom de réserve : elle est complétée en entier avant de remplacer l'ancienne.
   Les navigateurs coupent une installation de plus de 5 minutes. Celle-ci s'arrête donc d'elle-même avant, garde ce qu'elle a déjà,
   et js/plein-ecran.js la relance : elle reprend où elle en était. Un fichier inchangé est repris de l'ancienne édition, sans téléchargement. */
importScripts('fichiers.js');
const CACHE = 'ma-ferme-' + self.EDITION, DUREE = 200000, ENSEMBLE = 3;      // trois à la fois : on joue pendant ce temps, et la connexion doit rester libre

/* Un lieu qui s'ouvre passe avant : la page prévient (js/suite.js), et l'installation se tait un instant. */
let pause = 0; self.addEventListener('message', (ev) => { if (ev.data && ev.data.attends) pause = Date.now() + Math.min(3000, ev.data.attends); });
/* D'abord ce que l'enfant ouvre en premier : le jeu, puis les ateliers de la ferme, puis le reste. */
const ORDRE = [/^(\.\/|index|css|js|polices)/, /^images\/(icones|mains|portraits)/, /^images\/(poulailler|etable|pre|potager|champs)|decors\/4x3\/(ferme|poulailler|etable|traite|pre|potager|champs|maison)/, /./], rang = (u) => ORDRE.findIndex((q) => q.test(u));

const empreinte = async (corps) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', corps))].slice(0, 8).map((o) => o.toString(16).padStart(2, '0')).join('');
async function installer() {
  const fin = Date.now() + DUREE, c = await caches.open(CACHE);
  const deja = new Set((await c.keys()).map((r) => r.url));
  const avant = await Promise.all((await caches.keys()).filter((n) => n.startsWith('ma-ferme-') && n !== CACHE).map((n) => caches.open(n)));
  /* './' est la même page que index.html. */
  const L = [['./', self.EMPREINTES[self.FICHIERS.indexOf('index.html')]], ...self.FICHIERS.map((u, i) => [u, self.EMPREINTES[i]])].filter(([u]) => !deja.has(new URL(u, location.href).href)).sort(([a], [b]) => rang(a) - rang(b));
  const poser = async (u, bonne, rep) => {
    if (!rep || !rep.ok || await empreinte(await rep.clone().arrayBuffer()) !== bonne) return false;
    await c.put(u, rep); return true;
  };
  let i = 0, erreur = null;
  const ouvrier = async () => {
    while (i < L.length && !erreur) {
      while (Date.now() < pause && Date.now() < fin) await new Promise((r) => setTimeout(r, 200));
      if (Date.now() > fin) throw erreur = new Error('suite au prochain passage');
      const [u, bonne] = L[i++];
      try {
        let bon = false;
        for (const a of avant) if (await poser(u, bonne, await a.match(u))) { bon = true; break; }
        /* Un fichier qui n'a pas la bonne empreinte vient d'une autre édition : on attend que le site soit à jour. */
        if (!bon && !await poser(u, bonne, await fetch(new Request(u, { cache: 'no-cache', priority: 'low' })))) throw new Error('fichier à reprendre : ' + u);
      } catch (e) { erreur = e; throw e; }
    }
  };
  const faits = await Promise.allSettled(Array.from({ length: ENSEMBLE }, ouvrier));
  if (erreur || faits.some((f) => f.status === 'rejected')) throw erreur;
  await self.skipWaiting();
}
self.addEventListener('install', (ev) => ev.waitUntil(installer()));
self.addEventListener('activate', (ev) => ev.waitUntil(caches.keys().then((noms) => Promise.all(noms.filter((n) => n.startsWith('ma-ferme-') && n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (ev) => {
  const r = ev.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  ev.respondWith(caches.open(CACHE).then(async (c) => (await c.match(r, { ignoreSearch: true })) || fetch(r)));
});
