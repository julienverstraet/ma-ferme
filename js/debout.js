/* Le chien et le chat debout : ils se lèvent, courent, attrapent et rapportent. Un seul dessin, sur une toile simple (sans 3D), posé devant le décor.
   Chaque patte garde son point d'appui au sol tant que le corps avance dessus, puis se lève et va se poser plus loin : les longueurs des os ne changent jamais.
   Morceaux du pelage : outils/blender/preparer_debout.py. Repère du corps : le profil tourné vers la droite, sol à y = 600, milieu à x = 445. */
(function (racine) {
  'use strict';
  const doux = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); }, borner = (v, a, b) => Math.min(b, Math.max(a, v)), tendre = (v, but, vite, dt) => v + (but - v) * (1 - Math.exp(-vite * dt));
  const MILIEU = 445, SOL = 600, K = .75;
  /* Os de chaque silhouette. pattes : [racine, longueurs, appui au repos, genou en avant (1) ou coude en arrière (-1), inclinaison du pied]. */
  const CORPS = {
    niche: { u: .000513, hanche: [300, 322], epaule: [590, 322], tete: [72, -92], museau: [136, -30], avant: [[0, 22], [98, 112, 88], 606, -1, .04], arriere: [[-8, 18], [122, 118, 92], 272, 1, -.30], queue: [[-44, -18], 175, 2.55], larges: { bras: 1.1, avant: .92, pied: .95, cuisse: 1.15, jambe: .95, canon: .92 }, foulee: 300, allure: [0, .5, .5, 0], vite: .52, pas: .24 },
    chat: { u: .000547, hanche: [300, 372], epaule: [590, 372], tete: [32, -50], museau: [95, -8], avant: [[-4, 16], [92, 104, 58], 590, -1, .03], arriere: [[-6, 10], [116, 104, 74], 290, 1, -.34], queue: [[-62, -34], 262, 4.35], larges: { bras: 1, avant: .86, pied: .9, cuisse: 1.05, jambe: .84, canon: .86 }, foulee: 330, allure: [0, .12, .55, .67], vite: .50, pas: .2 },
  };
  /* Le genou ou le coude entre deux points : les deux os gardent leur longueur. sens : de quel côté ça plie. */
  function plier(A, B, l1, l2, sens) {
    let dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy) || 1e-6; const max = (l1 + l2) * .995, min = Math.abs(l1 - l2) + 2; let bout = B;
    if (d > max || d < min) { const q = borner(d, min, max); bout = [A[0] + dx / d * q, A[1] + dy / d * q]; dx = bout[0] - A[0]; dy = bout[1] - A[1]; d = q; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); return { genou: [A[0] + dx / d * a + dy / d * h * sens, A[1] + dy / d * a - dx / d * h * sens], bout };
  }

  function creer(decor, id, robe, { z = 5, calme = false } = {}) {
    const { h } = window.Interface, D = window.DeboutDonnees, G = D[id], O = CORPS[id], chat = id === 'chat', e1 = D.echelle;
    const toile = h('canvas.couche.debout', { 'aria-hidden': 'true', style: { zIndex: z, left: 0, top: 0, width: '100%', height: '100%', opacity: 0 } }), c = toile.getContext('2d'); decor.append(toile);
    const charge = (n) => { const im = new Image(); im.src = `images/petits/debout-${id}-${n}.webp`; return im; }, peau = charge(robe), boue = charge('boue'); let ombree = null;
    /* Les pattes du côté caché sont un peu plus sombres. */
    peau.onload = () => { ombree = document.createElement('canvas'); ombree.width = peau.naturalWidth; ombree.height = peau.naturalHeight; const q = ombree.getContext('2d'); q.drawImage(peau, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(12,10,20,.34)'; q.fillRect(0, 0, ombree.width, ombree.height); };
    let W = 0, H = 0, res = 1; const voir = new ResizeObserver(() => { W = decor.clientWidth; H = decor.clientHeight; res = Math.min(2, devicePixelRatio || 1); toile.width = W * res; toile.height = H * res; }); voir.observe(decor);
    /* x, y : le point du sol sous le corps, en fraction du décor. s : 1 vers la droite, -1 vers la gauche ; tourne : 0 à 1 pendant un demi-tour. */
    const q = { x: .5, y: .77, s: 1, tourne: 1, vers: 1, v: 0, cap: [0, 0], phase: 0, baisse: 0, bas: 0, tete: 0, nez: 0, gueule: 0, queue: 0, sale: 0, pattes: null, patte: null, t: 0, vu: 0 };
    const taille = () => 1 + (q.y - .77) * 1.15, unite = () => O.u * taille();
    const LEGS = [{ av: 1, loin: 0 }, { av: 1, loin: 1 }, { av: 0, loin: 0 }, { av: 0, loin: 1 }];      // près-avant, loin-avant, près-arrière, loin-arrière
    const ecart = (l) => (l.loin ? 14 : 0), repos = (l) => [(l.av ? O.avant : O.arriere)[2] + ecart(l) - MILIEU, l.loin ? -13 : 0];
    const monde = ([lx, ly]) => [q.x + lx * q.s * unite(), q.y + ly * unite() / K];
    function poserPattes() { q.pattes = LEGS.map((l) => { const [x, y] = monde(repos(l)); return { x, y, haut: 0, leve: false, x0: x, y0: y }; }); }
    /* Avancer d'un pas de temps vers un point. Rend vrai à l'arrivée. */
    function marcher(but, dt, vite = 1) {
      const dx = but[0] - q.x, dy = (but[1] - q.y) * K, d = Math.hypot(dx, dy); if (d < .002) { q.v = 0; return true; }
      if (Math.abs(dx) > (.11)) tourner(Math.sign(dx)); const plein = O.vite * vite * taille(); q.v = Math.min(plein, q.v + dt * 1.7 * vite, Math.sqrt(2 * 1.1 * vite * d) + .03); if (q.tourne < 1) q.v = Math.min(q.v, .1);
      const p = Math.min(d, q.v * dt); q.x += dx / d * p; q.y += dy / d * p / K; q.cap = [dx / d, dy / d]; q.phase += p / (O.foulee * unite()); if (d - p < .002) q.v = 0; return d - p < .002;
    }
    function tourner(s) { if (s !== q.vers) { q.vers = s; q.tourne = 0; } }
    function bougerPattes(dt) {
      const cours = doux(q.v / .2), u = unite(), pied = (chat ? .42 : .46), envoi = q.v > .004;
      LEGS.forEach((l, i) => {
        const g = q.pattes[i], r = monde(repos(l)), f = (q.phase + O.allure[i]) % 1, loin = Math.hypot(g.x - r[0], (g.y - r[1]) * K) / u;
        if (envoi) {
          if (f < pied) { if (g.leve) { g.leve = false; g.haut = 0; } if (loin > O.foulee * pied * .62) { g.leve = true; g.x0 = g.x; g.y0 = g.y; } }      // trop loin du corps : on raccourcit la foulée
          else if (!g.leve) { g.leve = true; g.x0 = g.x; g.y0 = g.y; }
          if (g.leve) { const k = f < pied ? 1 : doux((f - pied) / (1 - pied)), av = O.foulee * pied * .5 * u * (.35 + .65 * cours), bx = r[0] + q.cap[0] * av, by = r[1] + q.cap[1] * av / K; g.x = g.x0 + (bx - g.x0) * k; g.y = g.y0 + (by - g.y0) * k; g.haut = Math.sin(Math.PI * k) * (l.av ? 44 : 34) * (.5 + .5 * cours); if (f < pied) { g.leve = false; g.haut = 0; } }
        } else if (g.leve || loin > 16) {      // à l'arrêt, chaque patte revient sous le corps, l'une après l'autre
          if (!g.leve) { if (q.pattes.some((x) => x.leve)) return; g.leve = true; g.x0 = g.x; g.y0 = g.y; g.k = 0; }
          g.k = Math.min(1, (g.k || 0) + dt / .14); const k = doux(g.k); g.x = g.x0 + (r[0] - g.x0) * k; g.y = g.y0 + (r[1] - g.y0) * k; g.haut = Math.sin(Math.PI * k) * 22; if (g.k === 1) { g.leve = false; g.haut = 0; g.k = 0; }
        }
      });
    }

    /* --- Dessin --- */
    function os(im, n, A, B, large, sombre) {      // le morceau n, de A à B : il garde son épaisseur
      const [x, y, l, k, ax, ay, bx, by] = G[n], L0 = Math.hypot(bx - ax, by - ay), L = Math.hypot(B[0] - A[0], B[1] - A[1]), t = Math.atan2(B[1] - A[1], B[0] - A[0]) - Math.atan2(by - ay, bx - ax), a0 = Math.atan2(by - ay, bx - ax), sl = L / L0, sw = large / e1;
      c.save(); c.translate(A[0], A[1]); c.rotate(t + a0); c.scale(sl, sw); c.rotate(-a0); c.drawImage(sombre && im === peau ? ombree || im : im, x, y, l, k, -ax, -ay, l, k); c.restore();
    }
    const rot = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
    function squelette() {
      const rebond = doux(q.v / .2), pas = Math.sin(q.phase * Math.PI * (chat ? 2 : 4) + .6), dz = -rebond * (chat ? 20 : 9) * (pas * .5 + .5) + q.bas, galop = chat ? Math.sin(q.phase * Math.PI * 2 + 2.2) * .075 * rebond : .012 * pas * rebond, souffle = Math.sin(q.t * 3.1) * 1.2;
      const p = q.baisse + galop, ha = [O.hanche[0], O.hanche[1] + dz + souffle * .4], dos = [O.epaule[0] - O.hanche[0], O.epaule[1] - O.hanche[1]], ep = plus(ha, rot(dos, p)); return { ha, ep, p };
    }
    /* Le bout du museau, en fraction du décor : c'est là que tient la balle. */
    function museau() { const { ep, p } = squelette(), n = plus(ep, rot(O.tete, p)), m = plus(n, rot(O.museau, p * .5 + q.nez)); return [q.x + (m[0] - MILIEU) * q.s * largeur() * unite(), q.y + (m[1] - SOL) * unite() / K]; }
    const largeur = () => (q.tourne >= 1 ? 1 : Math.max(.42, Math.abs(Math.cos(Math.PI * q.tourne))));
    function patte(im, i, S, l, sombre) {
      const d = l.av ? O.avant : O.arriere, [L1, L2, L3] = d[1], g = q.pattes[i], u = unite(); let P = [(g.x - q.x) / (u * q.s * largeur()) + MILIEU, SOL + (g.y - q.y) * K / u - g.haut], pl = g.haut / 44, inc = d[4] + (l.av ? .9 * pl : .55 * pl);
      P[0] = borner(P[0], S[0] - 190, S[0] + 190); if (q.patte && i === 0) { const k = q.patte.k, m = [(q.patte.x - q.x) / (u * q.s * largeur()) + MILIEU, SOL + (q.patte.y - q.y) * K / u]; P = [P[0] + (m[0] - P[0]) * k, P[1] + (m[1] - P[1]) * k]; inc += -.55 * k; }
      const A = plus(S, d[0]), haut = [P[0] - Math.sin(-inc) * -L3, P[1] - Math.cos(inc) * L3], { genou, bout } = plier(A, haut, L1, L2, d[3]), ec = [bout[0] - haut[0], bout[1] - haut[1]], fin = plus(P, ec);
      const w = O.larges; if (l.av) { os(im, 'pied', bout, fin, w.pied, sombre); os(im, 'avant', genou, bout, w.avant, sombre); os(im, 'bras', A, genou, w.bras, sombre); } else { os(im, 'pied', bout, fin, w.canon, sombre); os(im, 'avant', genou, bout, w.jambe, sombre); os(im, 'cuisse', A, genou, w.cuisse, sombre); }
    }
    function corps(im) {
      const { ha, ep, p } = squelette(), rootQ = plus(ha, rot(O.queue[0], p)), bat = q.queue * Math.sin(q.t * 13), aq = O.queue[2] + p + .10 * Math.sin(q.t * 2.3) + bat * .22 + (chat ? .25 : -.35) * doux(q.v / .25), bq = plus(rootQ, rot([O.queue[1], 0], aq));
      patte(im, 3, ha, LEGS[3], true); patte(im, 1, ep, LEGS[1], true); os(im, 'queue', rootQ, bq, 1, false); os(im, 'tronc', ha, ep, 1, false); patte(im, 2, ha, LEGS[2], false); patte(im, 0, ep, LEGS[0], false);
      const n = plus(ep, rot(O.tete, p)), t = G.tete, base = Math.atan2(t[7] - t[5], t[6] - t[4]), l = Math.hypot(t[6] - t[4], t[7] - t[5]) / e1, a = base + p * .5 + q.nez, N = plus(n, [0, 0]);
      if (G.machoire && q.gueule > .02) {      // la gueule s'ouvre : le fond sombre, puis la mâchoire qui descend
        const r0 = [62, 22], R = (v) => plus(N, rot(v, p * .5 + q.nez)), A0 = R([64, -48]), ou = .40 * q.gueule, B0 = plus(A0, rot([78, 0], p * .5 + q.nez + ou)), C0 = R([142, -50]); if (im === peau) { c.fillStyle = '#5b1d22'; c.beginPath(); c.moveTo(...A0); c.lineTo(...C0); c.lineTo(...B0); c.fill(); } os(im, 'machoire', A0, B0, 1.5, false); void r0;
      }
      os(im, 'tete', N, plus(N, rot([l, 0], a)), 1, false);
    }
    function dessiner() {
      if (!W || !peau.naturalWidth) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, toile.width, toile.height); if (q.vu <= 0) return;
      const px = unite() * W * res, X = q.x * W * res, Y = q.y * H * res, sx = q.s * largeur(); c.globalAlpha = 1;
      /* L'ombre : une grande, douce, sous le ventre, et une petite sous chaque patte posée. */
      const tache = (x, y, l, k, f) => { c.save(); c.translate(x, y); c.scale(l, k); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(24,26,34,${f})`); g.addColorStop(1, 'rgba(24,26,34,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
      tache(X, Y - 4 * px, 245 * px * Math.max(.5, largeur()), 34 * px, .34); for (const g of q.pattes) if (g.haut < 20) tache(g.x * W * res + 6 * px * q.s, g.y * H * res, 42 * px, 11 * px, .30 * (1 - g.haut / 20));
      c.setTransform(px * sx, 0, 0, px, X, Y); c.translate(-MILIEU, -SOL); corps(peau); if (q.sale > .02 && boue.naturalWidth) { c.globalAlpha = q.sale; corps(boue); c.globalAlpha = 1; }
    }
    function pas(dt) { q.t += dt; if (q.tourne < 1) { const a = q.tourne; q.tourne = Math.min(1, q.tourne + dt / .22); if (a < .5 && q.tourne >= .5) { q.s = q.vers; poserPattes(); } } bougerPattes(dt); }
    return { q, marcher, tourner, museau, pas, dessiner, poserPattes, unite, toile, O, pret: () => Boolean(peau.naturalWidth), quitter() { voir.disconnect(); }, montrer(v) { q.vu = v; toile.style.opacity = v; } };
  }

  /* --- Un échange --- Le jouet part, l'animal se lève et va le chercher. Le chien le rapporte ; le chat le bloque d'une patte et le renvoie.
     e.jouet : { x, y, z } en fraction du décor (z : hauteur). Une seule horloge : ce que l'on voit et ce que fait le jouet ne se séparent jamais. */
  function echanger(A, { depart, cible, hauteur, coussin, chemin, rayon, vite = 1, leve = false }) {
    const q = A.q, chien = A.O === CORPS.niche, j = { x: depart[0], y: depart[1], z: 0, tourne: 0 }, e = { jouet: j, phase: 'envoi', t: 0, touche: false, rendu: false, fini: false, vite }; let route = null, but = null, tenu = null, duree = 1;
    const cote = (p) => (p[0] > q.x ? 1 : -1), devant = (p, s) => { const m = (chien ? A.O.epaule[0] + A.O.tete[0] + 112 : A.O.epaule[0] + 78) - MILIEU; return [p[0] - s * m * A.O.u * (1 + (p[1] - .77) * 1.15), p[1]]; };
    /* De quel côté se placer : le plus court, sans marcher dans la gamelle ni sortir du décor. */
    const placer = (p) => { const S = [1, -1].map((s) => { const o = devant(p, s), d = Math.hypot(o[0] - q.x, (o[1] - q.y) * K), loin = Math.abs(o[0] - q.x) > .11 && Math.sign(o[0] - q.x) !== s; return [d + (loin ? .14 : 0) + (o[0] < .13 || o[0] > .9 || !chemin([q.x, q.y], o) ? 9 : 0), s, o]; }).sort((a, b) => a[0] - b[0])[0]; face = S[1]; return S[2]; }; let face = 1;
    const aller = (p) => { but = p; route = chemin([q.x, q.y], p) || [p]; }, avancer = (dt, v) => { if (!route.length) return true; if (A.marcher(route[0], dt, v)) route.shift(); return !route.length; };
    const passer = (n) => { e.phase = n; e.t = 0; };
    /* Un grand pas de temps (téléphone lent) est découpé : aucune étape n'est sautée. */
    e.pas = (dt) => { let r = dt * e.vite; while (r > 0 && !e.fini) { const d = Math.min(.02, r); r -= d; un(d); } };
    function un(dt) {
      e.t += dt; const vole = e.vol !== undefined ? e.vol : 0;
      if (['envoi', 'course'].includes(e.phase)) {      // le jouet : des rebonds de plus en plus bas, ou une pelote qui roule
        e.vol = Math.min(1, vole + dt / duree); const k = e.vol, r = chien ? k * .25 + .75 * (1 - (1 - k) ** 1.6) : 1 - (1 - k) ** 2.1; j.x = depart[0] + (cible[0] - depart[0]) * r; j.y = depart[1] + (cible[1] - depart[1]) * r; j.tourne = (j.x - depart[0]) * (chien ? 620 : 900);
        j.z = chien ? hauteur * Math.abs(Math.sin(Math.PI * 3 * k ** .85)) * (1 - k) ** 1.15 + (k < .12 ? 0 : 0) : 0;
      }
      if (e.phase === 'envoi') {
        if (!e.parti) { e.parti = true; const d = Math.hypot(cible[0] - q.x, (cible[1] - q.y) * K); duree = Math.max(.95, .55 + d / (A.O.vite * .8)); }
        /* Le chien se lève dès que la balle part ; le chat attend, aplati sur ses pattes arrière. */
        if (leve) { q.bas = tendre(q.bas, 0, 9, dt); q.baisse = tendre(q.baisse, 0, 9, dt); if (e.t >= .16) { aller(placer(cible)); passer('course'); } A.pas(dt); return; }      // il attendait debout
        q.vu = doux(e.t / .16); q.bas = (chien ? 46 : 62) * (1 - doux((e.t - .08) / (chien ? .22 : .42))); q.baisse = (chien ? -.16 : .05) * (1 - doux((e.t - .05) / .3)); if (e.t < .05) { if (q.s !== 1) { q.s = q.vers = 1; } A.poserPattes(); }
        if (e.t >= (chien ? .26 : .46)) { aller(placer(cible)); passer('course'); }
      } else if (e.phase === 'course') {
        q.bas = tendre(q.bas, chien ? 4 : 26, 8, dt); q.nez = tendre(q.nez, .10, 8, dt); q.queue = tendre(q.queue, chien ? .6 : .2, 5, dt);
        if (avancer(dt, 1) && e.vol >= (chien ? .9 : .97)) { A.tourner(face); if (q.tourne >= 1) passer('contact'); }
      } else if (e.phase === 'contact') {
        if (chien) {      // la tête descend, la gueule s'ouvre, puis se referme sur la balle
          const k = doux(e.t / .2); q.baisse = .40 * k; q.bas = 4 + 58 * k; q.nez = .10 + .72 * k; q.gueule = doux(e.t / .14) * (1 - .45 * doux((e.t - .22) / .1)); if (e.t < .2) { j.z = Math.max(j.z - dt * .1, 0); }
          if (!tenu && e.t >= .2) { const m = A.museau(); tenu = [j.x - m[0], j.y - j.z - m[1], 0]; e.touche = true; } if (e.t > .34) { aller(placer(depart)); passer('retour'); }
        } else {      // la patte se pose sur la pelote, la retient, puis la repousse
          const k = doux(e.t / .17); q.baisse = .16 * k; q.bas = 26 + 12 * k; q.nez = .10 + .22 * k; const poussee = doux((e.t - .46) / .12); q.patte = { x: j.x + cote(cible) * .004 - q.s * .012 * 0, y: j.y - rayon * 1.25, k: k * (1 - doux((e.t - .62) / .16)) };
          if (!e.touche && e.t > .15) e.touche = true; if (e.t > .15 && e.t < .46) { j.x = cible[0] + q.s * .006 * Math.sin((e.t - .15) * 22); j.tourne = (j.x - depart[0]) * 900; } if (poussee > 0) passer('renvoi');
        }
      } else if (e.phase === 'retour') {
        q.baisse = tendre(q.baisse, 0, 9, dt); q.bas = tendre(q.bas, 2, 9, dt); q.nez = tendre(q.nez, -.10, 9, dt); q.gueule = .5; if (avancer(dt, .92)) { A.tourner(face); if (q.tourne >= 1) passer('depot'); }
      } else if (e.phase === 'depot') {      // il baisse la tête et pose la balle exactement à sa place
        const k = doux(e.t / .24); q.baisse = .40 * k; q.bas = 2 + 60 * k; q.nez = -.10 + .92 * k; if (!e.rendu) { tenir(dt); const r = doux((e.t - .08) / .2); j.x += (depart[0] - j.x) * r; j.y += (depart[1] - j.y) * r; j.z *= 1 - r; } q.gueule = .5 + .5 * doux((e.t - .16) / .08) - doux((e.t - .30) / .14);
        if (e.t >= .28 && !e.rendu) { tenu = null; Object.assign(j, { x: depart[0], y: depart[1], z: 0, tourne: 0 }); e.rendu = true; } if (e.t > .46) passer('attente');
      } else if (e.phase === 'renvoi') {
        const k = Math.min(1, e.t / .95), r = 1 - (1 - k) ** 1.9; if (!e.rendu) { j.x = cible[0] + (depart[0] - cible[0]) * r; j.y = cible[1] + (depart[1] - cible[1]) * r; j.tourne = (j.x - depart[0]) * 900; }
        const p = doux((e.t + .05) / .12) - doux((e.t - .12) / .16); q.patte = { x: cible[0] + (cote(depart) * .03) * doux(e.t / .12), y: cible[1] - rayon * 1.1, k: Math.max(0, p) }; if (e.t > .3) { q.patte = null; A.tourner(cote(depart)); }
        q.baisse = tendre(q.baisse, 0, 6, dt); q.bas = tendre(q.bas, 6, 6, dt); q.nez = tendre(q.nez, .12, 6, dt); if (k === 1 && !e.rendu) { Object.assign(j, { x: depart[0], y: depart[1], tourne: 0 }); e.rendu = true; passer('attente'); }
      } else if (e.phase === 'attente') {      // une relance déjà préparée part tout de suite ; sinon il retourne s'asseoir
        q.baisse = tendre(q.baisse, 0, 8, dt); q.bas = tendre(q.bas, 0, 8, dt); q.nez = tendre(q.nez, chien ? -.12 : .05, 8, dt); q.gueule = tendre(q.gueule, 0, 9, dt); q.queue = tendre(q.queue, 1, 5, dt); if (e.t > .28) { e.libre = true; if (e.t > .5) { aller(coussin); passer('coussin'); } }
      } else if (e.phase === 'coussin') {
        q.nez = tendre(q.nez, 0, 6, dt); if (avancer(dt, .62)) { A.tourner(1); if (q.tourne >= 1) passer('assis'); }
      } else if (e.phase === 'assis') { const k = doux(e.t / .24); q.bas = 50 * k; q.baisse = -.20 * k; q.vu = 1 - doux((e.t - .14) / .16); if (e.t > .32) { q.bas = q.baisse = q.nez = q.gueule = 0; q.queue = .3; q.vu = 0; e.fini = true; } }
      A.pas(dt); if (chien && ((e.phase === 'contact' && tenu) || e.phase === 'retour' || (e.phase === 'depot' && !e.rendu && e.t < .08))) tenir(dt);
    }
    function tenir(dt) { const m = A.museau(), g = tenu || [0, 0]; g[0] = tendre(g[0], q.s * rayon * .25, 14, dt); g[1] = tendre(g[1], rayon * 1.75, 14, dt); j.x = m[0] + g[0]; j.y = q.y; j.z = q.y - (m[1] + g[1]) - rayon * 0; j.z = Math.max(0, j.z); }
    /* L'enfant prend la brosse, ou lance encore : on finit le contact, plus vite, sans couper un geste. */
    e.presser = () => { e.vite = Math.max(e.vite, 1.7); }; e.chien = chien; return e;
  }
  const api = { creer, echanger, plier, CORPS };
  racine.Debout = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
