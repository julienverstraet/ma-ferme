/* Dessiner un bonnet et le mettre sur la tête du fermier. Un bonnet est décrit en quelques mots { forme, bandes, revers, pompon } : aucune image n'est gardée avec la partie.
   js/tricot-donnees.js donne, pour chaque forme, une image à colorier : rouge = gris du tricot, vert = zone (85 revers, 170 corps, 255 pompon), bleu = hauteur. */
(function () {
  'use strict';
  const P = window.Projets, lues = new Map(), faits = new Map(), GARDE = 40;
  const lire = (src) => { if (!lues.has(src)) lues.set(src, new Promise((oui, non) => { const i = new Image(); i.onload = () => oui(i); i.onerror = non; i.src = src; })); return lues.get(src); };
  const toile = (l, k = l) => { const c = document.createElement('canvas'); c.width = l; c.height = k; return c; };
  const rvb = (c) => { const h = P.LAINES[c][2]; return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const ECRU = [226, 218, 202];
  /* Les pixels d'une forme, et les hauteurs du bas et du haut du corps : lus une seule fois. */
  const formes = new Map();
  async function forme(nom) {
    if (formes.has(nom)) return formes.get(nom);
    const im = await lire(window.TricotDonnees.bonnets[nom]), c = toile(im.naturalWidth), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let h0 = 255, h1 = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 1] === 170) { if (d[i + 2] < h0) h0 = d[i + 2]; if (d[i + 2] > h1) h1 = d[i + 2]; }
    const f = { d, l: c.width, h0, h1 }; formes.set(nom, f); return f;
  }
  /* m.bandes peut contenir des rangs pas encore tricotés (null) : ils restent en laine écrue, un peu transparents. */
  async function dessiner(m) {
    const cle = JSON.stringify(m); if (faits.has(cle)) return faits.get(cle);
    const f = await forme(m.forme + (m.pompon ? '-pompon' : '')), c = toile(f.l), x = c.getContext('2d'), im = x.createImageData(f.l, f.l), o = im.data, n = m.bandes.length, B = m.bandes.map((b) => (b ? rvb(b) : null)), R = rvb(m.revers), Q = m.pompon ? rvb(m.pompon) : R;
    for (let i = 0; i < o.length; i += 4) {
      const a = f.d[i + 3]; if (!a) continue; const z = f.d[i + 1], g = f.d[i] / 240; let q = z > 212 ? Q : R, alpha = a;
      if (z > 128 && z <= 212) { const t = Math.min(n - 1, Math.max(0, Math.floor((f.d[i + 2] - f.h0) / (f.h1 - f.h0 + 1) * n))); q = B[t]; if (!q) { q = ECRU; alpha = a * .42; } }
      const e = .34 + .74 * g, blanc = Math.max(0, g - .78) * 70; o[i] = Math.min(255, q[0] * e + blanc); o[i + 1] = Math.min(255, q[1] * e + blanc); o[i + 2] = Math.min(255, q[2] * e + blanc); o[i + 3] = alpha;
    }
    x.putImageData(im, 0, 0); if (faits.size >= GARDE) faits.delete(faits.keys().next().value); faits.set(cle, c); return c;
  }
  /* Le fermier avec son bonnet : le chapeau de paille et le haut des cheveux sont déjà effacés de l'image. */
  const portraits = new Map();
  async function habiller(avatar, m) {
    const cle = avatar + JSON.stringify(m); if (portraits.has(cle)) return portraits.get(cle);
    const D = window.TricotDonnees, t = D.tetes[avatar], [tete, b] = await Promise.all([lire(t.src), dessiner(m)]), T = tete.naturalWidth, c = toile(T), x = c.getContext('2d'); x.drawImage(tete, 0, 0);
    const l = t.l * 1.07 / D.large * T; x.drawImage(b, t.x * T - l / 2, t.y * T - D.bas[m.forme] * l, l, l); const url = c.toDataURL('image/webp', .9); if (portraits.size >= GARDE) portraits.delete(portraits.keys().next().value); portraits.set(cle, url); return url;
  }
  /* Une image posée tout de suite, remplie dès que le bonnet est dessiné. */
  function image(m, alt = '') { const c = toile(400); c.className = 'bonnet-dessin'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', alt); dessiner(m).then((d) => c.getContext('2d').drawImage(d, 0, 0)); return c; }
  window.Bonnet = { dessiner, habiller, image, rvb };
})();
