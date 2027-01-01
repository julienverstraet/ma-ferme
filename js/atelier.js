/* Ce que tous les ateliers partagent : décor, consigne, barre d'outils, et la main de l'enfant.
   Positions et largeurs en fraction du décor 4:3. */
(function () {
  'use strict';
  const { h, trace, image, icone, ecouter } = window.Interface;

  const calme = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entre = (a, b) => a + Math.random() * (b - a);
  const borner = (v, a, b) => Math.min(b, Math.max(a, v));
  const place = ([x, y, l, k]) => ({ left: x * 100 + '%', top: y * 100 + '%', width: l * 100 + '%', height: k * 100 + '%' });

  /* --- Trois niveaux d'aide, au choix pour chaque ferme ---
     apprenti : contours tout de suite, la main montre le geste ; fermier : contours après 8 s, la main après 15 s ; expert : seulement avec le bouton « Aide ». */
  const AIDES = { apprenti: [0, 4000], fermier: [8000, 15000], expert: [Infinity, Infinity] };
  let niveau = 'apprenti', aider = [];
  const regler = (n) => { niveau = AIDES[n] ? n : 'apprenti'; aider = []; };
  const demanderAide = () => aider.forEach((fn) => fn());

  /* Consigne en haut de l'écran. dire(phrase) ne fait rien si la phrase n'a pas changé. */
  function consigne() {
    const e = h('div.consigne', { role: 'status' });
    let dite = '';
    /* lu : ce que dit la voix, quand elle en dit plus que l'écran (une devinette affichée ailleurs). */
    e.dire = (texte, lu) => {
      if (texte + (lu || '') === dite) return;
      window.Voix.arreter(); dite = texte + (lu || '');
      e.replaceChildren(h('p', {}, texte), ecouter(lu || texte, 'la consigne'),
        h('button.ecouter.aide', { type: 'button', 'aria-label': 'Aide : montre-moi', onclick: demanderAide }, trace('idee')));
    };
    return e;
  }

  /* outils : [[id, nom, icône]]. maj(choisi, fait, attend) : fait(id) dit si l'outil a fini son travail, attend(id) s'il n'a rien à faire pour le moment.
     Sur un téléphone, on ne voit que l'outil choisi et les deux suivants ; « Autres » montre tout. */
  const VUS = 3;
  function barre(outils, choisir) {
    const boutons = outils.map(([id, nom, ic]) => h('button.outil', { type: 'button', onclick: () => { ouvrir(false); choisir(id); } }, icone(ic), nom, h('span.coche', {}, trace('ok'))));
    const autres = h('button.outil.autres', { type: 'button', 'aria-expanded': 'false', onclick: () => ouvrir(!e.classList.contains('ouverte')) }, trace('points'), h('span', {}, 'Autres'));
    const e = h('div.outils', { role: 'group', 'aria-label': 'Outils' }, boutons, outils.length > VUS + 1 ? autres : null);
    e.style.setProperty('--n', outils.length);      // la colonne entière tient dans l'écran (css/jeu.css)
    const ouvrir = (oui) => { e.classList.toggle('ouverte', oui); autres.setAttribute('aria-expanded', String(oui)); };
    e.maj = (choisi, fait, attend = () => false) => {
      const reste = outils.map((o) => o[0]).filter((id) => id !== choisi), utiles = reste.filter((id) => !fait(id) && !attend(id));
      const vus = [choisi, ...utiles, ...reste.filter((id) => !utiles.includes(id))].slice(0, outils.length > VUS + 1 ? VUS : outils.length);
      const caches = outils.length > VUS + 1 ? outils.filter(([id]) => !vus.includes(id) && !fait(id)).length : 0; autres.lastChild.textContent = caches ? `Autres\u00a0${caches}` : 'Autres'; autres.setAttribute('aria-label', caches ? `Autres outils : encore ${caches} à faire` : 'Autres outils');
      outils.forEach(([id, nom], i) => {
        const b = boutons[i], f = fait(id);
        b.setAttribute('aria-pressed', String(id === choisi));
        b.classList.toggle('fait', f); b.classList.toggle('attend', attend(id)); b.classList.toggle('loin', !vus.includes(id));
        b.setAttribute('aria-label', nom + (f ? ', terminé' : ''));
      });
    };
    return e;
  }

  /* --- La main ---
     Point de contact de chaque pose, en fraction de l'image : c'est lui qui se place en (x, y). */
  const CONTACT = { ouverte: [.36, .42], poing: [.36, .45], pince: [.14, .67], doigt: [.21, .26] };

  /* Une étape : { x, y, pose, objet, tourne, duree, bout, fait }.
     objet : { src, l, ax, ay, tourne, bout, k } = image tenue sous la main ; ax, ay = point tenu, en fraction de l'image ;
       bout = là où l'outil agit (dents, poils, lame), k = hauteur / largeur de l'image.
     bout: true dans une étape : (x, y) est la place du bout de l'outil, et la main se met où il faut.
     fait() est appelé quand la main est arrivée. */
  function ecart(o, tourne = 0) {
    const a = ((o.tourne || 0) + tourne) * Math.PI / 180, x = (o.bout[0] - o.ax) * o.l, y = (o.bout[1] - o.ay) * o.l * o.k;
    return [x * Math.cos(a) - y * Math.sin(a), (x * Math.sin(a) + y * Math.cos(a)) * 4 / 3];
  }
  const auBout = (et, o) => { if (!et.bout || !o || !o.bout) return et; const [dx, dy] = ecart(o, et.tourne); return { ...et, x: et.x - dx, y: et.y - dy }; };
  /* Rien ne bouge tout seul pendant que l'enfant touche l'écran ou écoute une phrase. */
  let appuis = 0;
  if (typeof document !== 'undefined') { document.addEventListener('pointerdown', () => { appuis = performance.now(); }, true); for (const t of ['pointerup', 'pointercancel']) document.addEventListener(t, () => { appuis = 0; }, true); }

  function main(decor, avatar, taille) {
    const poses = Object.fromEntries(Object.keys(CONTACT).map((n) => [n, image(`images/mains/main${avatar}-${n}.webp`)]));
    const tenu = h('div.tenu'), e = h('div.main', { 'aria-hidden': 'true' }, tenu, Object.values(poses));
    for (const [n, [x, y]] of Object.entries(CONTACT)) Object.assign(poses[n].style, { left: `calc(var(--m) * ${-x})`, top: `calc(var(--m) * ${-y})` });
    decor.append(e);

    let ici = { x: .9, y: 1.05, tourne: 0 }, file = [], encours = false, jeton = 0, minuteur = 0, mort = false, suivie = false, exemple = null, dernier = null, garde = null, suite = null;
    const pause = (ms) => new Promise((r) => { setTimeout(r, ms); });
    const visible = (oui, claire) => { e.classList.toggle('visible', oui); e.classList.toggle('exemple', Boolean(claire)); };

    function prendre(o) {
      if (o === dernier) return;
      /* Un petit bruit quand la main prend ou pose, mais pas quand elle montre l'exemple. */
      if (!e.classList.contains('exemple') && e.classList.contains('visible') && !o !== !dernier) window.Sons.jouer(o ? 'prendre' : 'poser');
      dernier = o; tenu.replaceChildren();
      if (!o) return;
      const i = image(o.src);
      Object.assign(i.style, { width: `calc(var(--w) * ${o.l})`, left: `calc(var(--w) * ${-o.l * o.ax})`, top: `calc(var(--w) * ${-o.l * o.ay * (o.k || 1)})`, transformOrigin: `${o.ax * 100}% ${o.ay * 100}%`, transform: `rotate(${o.tourne || 0}deg)` });
      tenu.append(i);
      if (o.src.includes('tenu-biberon')) {
        // Réutiliser le verre du biberon pour dessiner la partie vidée.
        const vide = i.cloneNode();
        vide.className = 'biberon-vide';
        Object.assign(vide.style,{filter:'brightness(.78) saturate(.6)',opacity:'.76',
          clipPath:'inset(36% 6% 64% 6% round 8%)',transition:calme()?'none':'clip-path .5s ease'});
        tenu.append(vide);
      }
    }
    const ou = (p) => `translate(${p.x * decor.clientWidth}px, ${p.y * decor.clientHeight}px) rotate(${p.tourne || 0}deg)`;
    function poser(et) {
      e.style.setProperty('--w', decor.clientWidth + 'px'); e.style.setProperty('--m', decor.clientWidth * taille + 'px');
      if (et.pose) for (const [n, i] of Object.entries(poses)) i.classList.toggle('visible', n === et.pose);
      if ('objet' in et) prendre(et.objet);
    }
    async function etape(brute, vite) {
      const et = auBout(brute, 'objet' in brute ? brute.objet : dernier);
      poser(et);
      const but = { x: et.x ?? ici.x, y: et.y ?? ici.y, tourne: et.tourne ?? 0 }, ms = calme() ? 0 : (et.duree ?? 300) * vite;
      e.style.transform = ou(but);
      if (ms) e.animate([{ transform: ou(ici) }, { transform: ou(but) }], { duration: ms, easing: et.droit ? 'linear' : 'ease-in-out' });
      ici = but;
      if (ms) await pause(ms);
    }

    async function vider() {
      if (encours) return;
      encours = true; jeton++;
      while (file.length && !mort) {
        const etapes = file.shift();
        if (!e.classList.contains('visible')) ici = { x: etapes[0].x + .1, y: etapes[0].y + .16, tourne: 0 };
        visible(true);
        /* L'enfant va vite ? La main aussi. */
        for (const et of etapes) { if (mort) return; await etape(et, 1 / (1 + file.length * .8)); if (!mort && et.fait) et.fait(); }
      }
      encours = false;
      if (mort) return;
      if (!suivie) { if (garde) poser(garde); else { prendre(null); visible(false); } }
      const fn = suite; suite = null; if (fn) fn();
      relancer();
    }

    /* Exemple : la main mime le geste attendu, après un petit moment sans rien toucher. */
    function relancer(ms = AIDES[niveau][1]) {
      clearTimeout(minuteur);
      if (exemple && !mort && ms < Infinity) minuteur = setTimeout(mimer, ms);
    }
    async function mimer() {
      if (encours || suivie || mort || !exemple) return;
      if ((appuis && performance.now() - appuis < 20000) || window.Voix.parle) { relancer(1500); return; }
      const moi = ++jeton, etapes = calme() ? exemple.slice(0, 1) : exemple;
      if (!garde) ici = { x: etapes[0].x + .05, y: etapes[0].y + .09, tourne: 0 };
      visible(true, !garde);
      for (const et of etapes) { await etape(et, 1.5); if (moi !== jeton || mort) return; }
      if (calme()) return;
      await pause(350);
      if (moi !== jeton || mort) return;
      if (!garde) visible(false);
      relancer(Math.max(garde ? 5000 : 3500, AIDES[niveau][1]));
    }

    aider.push(() => relancer(60));
    return {
      /* Appelle fn quand la main a fini ses gestes : la consigne ne parle jamais d'un dépôt qu'on ne voit pas encore. */
      apres(fn) { if (encours || file.length) suite = fn; else fn(); },
      /* Ajoute un geste à la suite des autres : aucun ne se perd si l'enfant touche très vite. */
      faire(etapes) { clearTimeout(minuteur); file.push(etapes); vider(); },
      montrer(etapes) {
        exemple = etapes;
        if (encours || suivie) return;
        jeton++; if (!garde) visible(false); relancer();
      },
      /* L'enfant tient un objet : la main reste visible et suit le doigt. et : { pose, objet }, ou null quand elle est vide. */
      garder(et) { garde = et; },
      bouger(x, y) {
        if (!garde || encours || suivie || mort) return;
        jeton++; relancer(); if (e.getAnimations) e.getAnimations().forEach((a) => a.cancel());
        poser(garde); ici = { ...auBout({ x, y, bout: true }, garde.objet), tourne: 0 }; e.style.transform = ou(ici); visible(true);
      },
      /* Montre tout de suite le geste, sauf si l'enfant a choisi de tout faire seul. */
      vite() { if (AIDES[niveau][1] < Infinity) relancer(60); },
      /* La main suit le doigt, par exemple avec l'arrosoir. */
      suivre(brute) { const et = auBout(brute, 'objet' in brute ? brute.objet : dernier); clearTimeout(minuteur); jeton++; suivie = true; poser(et); ici = { x: et.x, y: et.y, tourne: et.tourne || 0 }; e.style.transform = ou(ici); visible(true); },
      /* etapes : gestes à enchaîner depuis l'endroit où le doigt s'est levé. */
      lacher(etapes) { suivie = false; if (etapes) { file.push(etapes); vider(); return; } if (!encours) { if (!garde) visible(false); relancer(); } },
      get occupee() { return encours; },
      quitter() { mort = true; clearTimeout(minuteur); },
    };
  }

  /* Les outils que la main tient. l : largeur, en fraction du décor. */
  const outil = (nom, k, ax, ay, bout, tourne = 0) => (l) => ({ src: `images/icones/${nom}.png`, l, k, ax, ay, bout, tourne });
  const TENUS = { brosse: outil('brosse', 1, .5, .4, [.5, .64]), tondeuse: outil('tondeuse', 1, .42, .5, [.86, .47]), rateau: outil('rateau-main', 454 / 128, .5, .33, [.5, .95], 12), pelle: outil('pelle-main', 346 / 420, .62, .40, [.09, .87]), pellePleine: outil('pelle-pleine', 346 / 420, .62, .40, [.09, .87]) };
  /* Petite pelle et louche, tenues par le bout du manche, vides ou pleines (images de outils/blender/jeu_outils_pleins.py). bout : le bord par où ça verse. */
  const PUISOIRS = { pelle: { l: .19, k: 142 / 482, ax: .13, ay: .45, bout: [.97, .80] }, louche: { l: .20, k: 140 / 472, ax: .14, ay: .12, bout: [.96, .55] } };
  const puisoir = (nom, contenu) => ({ ...PUISOIRS[nom], src: `images/icones/main-${nom}-${contenu}.webp` });

  /* L'arrosoir, tenu par l'anse. Penché de 28°, sa pomme arrive en (x + .59 l, y + .22 l). */
  const arrosoir = (l, nom = 'arrosoir') => ({ src: `images/icones/${nom}.png`, l, ax: .3, ay: .34 });
  const POMME = { x: .59, y: .22 };

  /* Un filet d'eau dessiné sur un canvas placé en « haut » du décor. */
  function eau(c, r, W, H, x, y0, y1, l) {
    window.Sons.tenir('eau', .5);
    c.setTransform(r, 0, 0, r, 0, 0); c.strokeStyle = 'rgba(190,222,240,.9)'; c.lineWidth = W * .0016; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = entre(x - l, x + l) * W, b = entre(y0, y1) * H; c.moveTo(a, b); c.lineTo(a + W * .001, b + H * .016); }
    c.stroke();
  }

  /* --- Frotter ---
     Une image (boue, laine) posée sur le décor s'efface là où passe le bout de l'outil. Dès que l'outil est en main, c'est lui qui compte :
     on peut frotter en partant du dos, du bord, ou sans lever le doigt depuis l'endroit où on l'a pris.
     o : { decor, main, avant, libelle, src, pos, cases, colonnes, fait, rayon, outil, tenu, permis, trait, garder, fini }
       cases : numéros des cases à frotter ; fait : tableau de 0 et de 1, rempli ici ; rayon : en fraction de la largeur du décor ;
       outil : étape de main tenue sous le doigt ; tenu() : l'enfant a l'outil en main ; permis() : accepte ou non le début du geste ;
       trait(x, y, long) : à chaque passage ; garder() : à la fin de chaque geste ; voisins() : images à frotter ensemble, quand elles se touchent ; fini() : tout est propre. */
  let balaye = false;
  function frotter(o) {
    const [x0, y0, l, k] = o.pos, C = [720, Math.round(720 * k / l * .75)], ASSEZ = .86, lignes = o.fait.length / o.colonnes;
    const toile = h('canvas.couche', { style: place(o.pos), 'aria-hidden': 'true', width: C[0], height: C[1] }), c = toile.getContext('2d');
    const zone = h('button.zone.frotter', { type: 'button', 'aria-label': o.libelle, style: place(o.pos), onclick: (ev) => { if (termine || (ev.detail && o.tenu())) return; if (o.permis() && !ev.detail) seul(); } });
    /* Le geste part de n'importe où dans le décor, si le bout de l'outil touche ce qu'il faut enlever. */
    const toucheSale = ([x, y]) => o.cases.some((m) => { if (o.fait[m]) return false; const [a, b] = centre(m); return Math.hypot(a - x, (b - y) * .75) < o.rayon * 1.15; });
    const gestes = {
      pointerdown: (ev) => { if (!ev.button) commencer(ev); },
      pointermove: (ev) => { if (tient) { if (ev.pointerId !== doigt) return; const p = ou(ev); passer(...tient, ...p); tient = p; } else if (ev.buttons & 1) commencer(ev); },
      pointerup: (ev) => { if (ev.pointerId === doigt) lever(); }, pointercancel: (ev) => { if (ev.pointerId === doigt) lever(); },
    };
    for (const [nom, fn] of Object.entries(gestes)) o.decor.addEventListener(nom, fn, true);
    function commencer(ev) {
      if (termine || tient || balaye || !ev.isPrimary || !o.tenu()) return;
      const p = ou(ev); if (!toucheSale(p) || !o.permis()) return;
      ev.stopPropagation(); balaye = true; doigt = ev.pointerId; tient = p; passer(...p, ...p);
      try { zone.setPointerCapture(doigt); } catch { /* pointeur déjà relâché */ }
    }
    let tient = null, doigt = null, termine = false;
    const ou = (ev) => { const d = o.decor.getBoundingClientRect(); return [(ev.clientX - d.left) / d.width, (ev.clientY - d.top) / d.height]; };
    const pixel = (x, y) => [(x - x0) / l * C[0], (y - y0) / k * C[1]], R = o.rayon / l * C[0];
    const centre = (n) => [x0 + (n % o.colonnes + .5) / o.colonnes * l, y0 + (Math.floor(n / o.colonnes) + .5) / lignes * k];
    function tampon(x, y, r) {
      const [a, b] = pixel(x, y), g = c.createRadialGradient(a, b, r * .55, a, b, r);
      g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = g; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill();
    }
    function trace(ax, ay, bx, by) {
      if (termine) return;
      const long = Math.hypot(bx - ax, (by - ay) * .75), n = Math.max(1, Math.ceil(long / o.rayon * 4));
      for (let i = 1; i <= n; i++) tampon(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, R);
      for (const m of o.cases) {
        if (o.fait[m]) continue;
        const [x, y] = centre(m), t = long ? borner(((x - ax) * (bx - ax) + (y - ay) * (by - ay) * .5625) / long ** 2, 0, 1) : 1;
        if (Math.hypot(x - ax - (bx - ax) * t, (y - ay - (by - ay) * t) * .75) < o.rayon * .85) o.fait[m] = 1;
      }
      if (o.cases.some((m) => { const [x, y] = centre(m); return Math.hypot(x - bx, (y - by) * .75) < o.rayon; })) o.trait(bx, by, long);
      if (!termine && o.cases.filter((m) => o.fait[m]).length >= o.cases.length * ASSEZ) {
        termine = true; toile.style.transition = 'opacity .6s'; toile.style.opacity = 0; zone.remove(); for (const [nom, fn] of Object.entries(gestes)) o.decor.removeEventListener(nom, fn, true); o.fini();
      }
    }
    function passer(ax, ay, bx, by) { o.main.suivre({ x: bx, y: by, bout: true, ...o.outil }); for (const v of o.voisins ? o.voisins() : [soi]) v.tracer(ax, ay, bx, by); if (termine) lever(); }
    function lever() { if (!tient) return; tient = null; doigt = null; setTimeout(() => { balaye = false; }); o.main.lacher(); o.garder(); }
    /* Au clavier : la main fait trois allers-retours toute seule. */
    function seul() {
      const etapes = []; let avant = null;
      for (let i = 0; i < 5; i++) for (const x of i % 2 ? [.95, .5, .05] : [.05, .5, .95]) {
        const p = [x0 + x * l, y0 + (.1 + .2 * i) * k];
        etapes.push({ x: p[0], y: p[1], bout: true, ...o.outil, duree: 130, droit: true, fait: () => { if (!termine) trace(...(avant || p), ...p); avant = p; } });
      }
      etapes.push({ duree: 50, fait: () => { if (!termine) { o.fait.fill(1); trace(...avant, ...avant); } } });
      o.main.faire(etapes);
    }
    const im = new Image();
    im.onload = () => { c.globalCompositeOperation = 'source-over'; c.drawImage(im, 0, 0, ...C); const r = Math.max(l / o.colonnes / l * C[0], C[1] / lignes) * .95; for (const m of o.cases) if (o.fait[m]) tampon(...centre(m), r); if (o.pret) o.pret(); };
    im.src = (window.Betes && window.Betes[o.src]) || o.src;
    const soi = { toile, zone, fait: o.fait, tracer: trace };
    return soi;
  }

  /* --- Fin d'atelier et repos ---
     Les animaux ne redemandent pas tout de suite : on propose d'aller ailleurs, là où il reste du travail. */
  const LIEUX = { etable: ['L’étable', 'vache'], pre: ['Le pré', 'mouton'], poulailler: ['Le poulailler', 'poule'], potager: ['Le potager', 'carotte'], champs: ['Les champs', 'moissonneuse'] };
  function ailleurs(jeu, ici, n = 2) {      // l'étable et le pré ont déjà un bouton l'un vers l'autre
    const S = window.Sauvegarde, f = jeu.ferme, pret = (id) => (id === 'potager' ? true : id === 'champs' ? f.saison === 'hiver' || f.champs.parcelles.some((q) => q.etape !== 'attendre') : !S.attente(f, id));
    return Object.keys(LIEUX).filter((id) => id !== ici && !(ici === 'pre' && id === 'etable') && !(ici === 'etable' && id === 'pre') && pret(id)).slice(0, n).map((id) => h('button.bouton.doux', { type: 'button', onclick: () => jeu.aller(id) }, icone(LIEUX[id][1]), LIEUX[id][0]));
  }
  /* Une phrase courte, que l'on peut écouter, fermer et rouvrir. Elle ne revient pas toute seule, et rien n'oblige à partir. */
  function message(parent, texte, extra = [], devant = null) {      // extra : boutons derrière « Où aller ? » ; devant : bouton toujours visible
    let boite = null;
    const rouvrir = h('button.pastille.rouvrir', { type: 'button', onclick: () => ouvrir(true) }, trace('info'), 'Message');
    const touche = (ev) => { if (ev.key === 'Escape' && boite && !document.querySelector('.voile, dialog[open]')) fermer(); };
    function ouvrir(focus) {
      rouvrir.remove();
      const ou = h('div.suites', { hidden: '' }, extra), plus = extra.length ? h('button.bouton.doux', { type: 'button', 'aria-expanded': 'false', onclick: () => { const oui = ou.hidden; ou.hidden = !oui; plus.setAttribute('aria-expanded', String(oui)); } }, trace('route'), 'Où aller ?') : null;
      const x = h('button.fermer', { type: 'button', 'aria-label': 'Fermer le message', onclick: fermer }, trace('fermer'));
      boite = h('aside.bulle.repos', { role: 'status' }, h('p', {}, texte), ecouter(texte, 'le message'), devant, plus, x, ou);
      parent.append(boite); if (focus) x.focus({ preventScroll: true });
    }
    function fermer() { window.Voix.arreter(); boite.remove(); boite = null; parent.append(rouvrir); rouvrir.focus({ preventScroll: true }); }
    document.addEventListener('keydown', touche); ouvrir(false);
    return { fermer: () => { if (boite) fermer(); }, quitter() { document.removeEventListener('keydown', touche); } };
  }
  /* Un vrai choix, sans bonne ni mauvaise réponse. options : [{ id, nom, texte, icone }] ; suite(id) quand l'enfant a choisi. */
  function choix(parent, question, options, suite) {
    const voile = h('div.voile.clair', {}, h('div.decouverte', { role: 'group', 'aria-label': question }, h('header', {}, h('h2', {}, question), ecouter([question, ...options.map((o) => `${o.nom}.`)].join(' '), 'la question')),
      h('div.trois-champs' + (options.length === 2 ? '.deux' : options.length === 4 ? '.quatre-cartes' : ''), {}, options.map((o) => h('button.champ-carte', { type: 'button', onclick: () => { window.Voix.arreter(); voile.remove(); window.Sons.jouer('poser'); suite(o.id); } }, icone(o.icone), h('b', {}, o.nom), o.texte ? h('span', {}, o.texte) : null)))));
    parent.append(voile); voile.querySelector('.champ-carte').focus({ preventScroll: true });
    return voile;
  }
  /* Où poser le doigt pour conduire : trois chevrons au sol, puis un rond qui respire. pt(u, v) : mètres devant et à côté de l'engin -> pixels ;
     u0 : début du repère. Quand il sort de l'image (marche arrière au bord), il se rapproche de l'engin. */
  function repere(c, W, H, pt, u0, t, { large = 1, pas = 1.2, pale = 1 } = {}) {
    const vu = (u) => { const [x, y] = pt(u, 0); return x > W * .05 && x < W * .95 && y > H * .2 && y < H * .93; }, loin = pas * 3 + 1.4;
    const mini = u0 * .6; while (u0 > mini && !vu(u0 + loin)) u0 -= .4;
    if (!vu(u0 + loin)) return false;      // pas la place de ce côté : l'atelier le dit
    const trait = () => { c.closePath(); c.lineJoin = 'round'; c.lineWidth = Math.max(2, W * .003); c.strokeStyle = 'rgba(40,30,0,.7)'; c.stroke(); c.fillStyle = '#ffd02e'; c.fill(); };
    for (let n = 0; n < 3; n++) {
      const u = u0 + n * pas, l = large;
      c.globalAlpha = (calme() ? 1 : .55 + .45 * Math.max(0, Math.cos(t * 4 - n * .9))) * pale;
      c.beginPath(); [[u, l], [u + .8 * l, 0], [u, -l], [u + .5 * l, -l], [u + 1.3 * l, 0], [u + .5 * l, l]].forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](...pt(...q))); trait();
    }
    const [x, y] = pt(u0 + loin, 0), r = Math.max(13, W * .019) * (calme() ? 1 : 1 + .12 * Math.sin(t * 4));
    c.globalAlpha = pale; c.beginPath(); c.arc(x, y, r, 0, 7); c.closePath(); c.lineWidth = Math.max(5, W * .007); c.strokeStyle = 'rgba(40,30,0,.6)'; c.stroke(); c.lineWidth = Math.max(3, W * .0045); c.strokeStyle = '#ffd02e'; c.stroke(); c.globalAlpha = .35 * pale; c.fillStyle = '#ffd02e'; c.fill();
    c.globalAlpha = 1; return true;
  }

  /* « Il t'en reste 3 » ou « Le voisin t'en prête » : ce que la réserve permet. */
  const enReserve = (f, produit, n = 1) => { const S = window.Sauvegarde, s = S.stock(f, produit); return s >= n ? `Dans ta réserve : ${s}` : 'Le voisin t’en prête'; };
  /* La paille rangée ici après la dernière moisson : une belle pile de bottes. */
  const pile = (f, lieu, places) => (f.choix.paille === lieu ? places.map(([x, y, l], i) => { const im = image('images/icones/paille.png', '', 'morceau visible'); Object.assign(im.style, place([x, y, l, l * 4 / 3]), { zIndex: 1 + i }); return im; }) : []);
  const repos = (jeu, ici, parent, texte, devant) => {
    const haut = parent.querySelector('.haut');
    if (haut && window.Sauvegarde.LIEUX_PHOTO.includes(ici) && !haut.querySelector('.appareil')) haut.append(window.Album.declencheur(jeu.ferme, ici, jeu.enregistrer));
    /* Venu pour un projet ou une mission : le retour passe devant. Fermer le message, c'est rester ici. */
    if (jeu.but && jeu.but.projet) {
      const la = h('button.bouton.premier', { type: 'button', onclick: () => jeu.aller(jeu.but.retour) }, icone(jeu.but.icone), jeu.but.long); let mot = null;
      const rester = h('button.bouton.doux', { type: 'button', onclick: () => mot.fermer() }, trace('main'), 'Rester ici'); mot = message(parent, texte, devant ? [devant] : ailleurs(jeu, ici), h('span.retour-projet', {}, la, rester)); return mot;
    }
    return message(parent, texte, ailleurs(jeu, ici), devant);
  };

  /* --- Contours lumineux ---
     Ce qu'il faut toucher s'entoure d'un trait clair qui respire. Les tracés sont dans un repère de 1000 x 750 (js/morceaux.js). */
  const SVG = (nom, props) => { const e = document.createElementNS('http://www.w3.org/2000/svg', nom); for (const [k, v] of Object.entries(props)) e.setAttribute(k, v); return e; };
  function lueurs(decor) {
    const svg = SVG('svg', { viewBox: '0 0 1000 750', class: 'lueurs', 'aria-hidden': 'true' }), traits = {};
    let liees = {};
    decor.append(svg);
    /* Le contour attend un peu si l'enfant a choisi de chercher tout seul. */
    let minuteur = 0;
    const voir = (oui) => svg.classList.toggle('discret', !oui);
    const patienter = () => { clearTimeout(minuteur); const ms = AIDES[niveau][0]; voir(!ms); if (ms && ms < Infinity) minuteur = setTimeout(() => voir(true), ms); };
    aider.push(() => voir(true)); decor.addEventListener('pointerdown', patienter); patienter();
    return {
      tracer(id, d) {
        if (!traits[id]) { traits[id] = SVG('g', {}); for (const c of ['halo', 'trait', 'clair']) traits[id].append(SVG('path', { class: c })); svg.append(traits[id]); }
        for (const t of traits[id].children) t.setAttribute('d', d);
      },
      decaler(id, dx, dy) { if (traits[id]) traits[id].setAttribute('transform', `translate(${dx * 1000} ${dy * 750})`); },
      montrer(id, oui) { if (traits[id]) traits[id].classList.toggle('visible', Boolean(oui)); if (liees[id]) liees[id].classList.toggle('devant', Boolean(oui)); },
      /* Un objet qui brille passe devant ses voisins : le toucher prend toujours celui-là. */
      lier(zones) { liees = zones; },
      /* Pendant que la main travaille, plus rien ne brille : on ne touche pas une cible déjà servie. */
      eteindre(sauf) { for (const id of Object.keys(traits)) if (id !== sauf) { traits[id].classList.remove('visible'); if (liees[id]) liees[id].classList.remove('devant'); } },
    };
  }
  const bordOvale = (x, y, rx, ry) => `M${(x - rx) * 1000} ${y * 750}a${rx * 1000} ${ry * 750} 0 1 0 ${rx * 2000} 0a${rx * 1000} ${ry * 750} 0 1 0 ${-rx * 2000} 0Z`;
  const bordPoints = (L) => 'M' + L.map(([x, y]) => `${(x * 1000).toFixed(0)} ${(y * 750).toFixed(0)}`).join(' ') + 'Z';

  /* La zone à toucher suit la forme de l'objet, un peu élargie : elle ne prend pas la place des voisins. */
  function silhouette(el, bord, marge = .014) {
    const pts = bord.slice(1).split('Z')[0].split(/[ M]+/).map(Number), L = [];
    for (let i = 0; i + 1 < pts.length; i += 2) L.push([pts[i] / 1000, pts[i + 1] / 750]);
    const sens = L.reduce((a, [x, y], i) => { const [u, v] = L[(i + 1) % L.length]; return a + x * v - u * y; }, 0) > 0 ? 1 : -1, n = L.length;
    const G = L.map(([x, y], i) => { const [a, b] = L[(i + n - 2) % n], [u, v] = L[(i + 2) % n], dx = u - a, dy = (v - b) * .75, d = Math.hypot(dx, dy) || 1; return [x + dy / d * marge * sens, y - dx / d * marge * sens * 4 / 3]; });
    const xs = G.map((p) => p[0]), ys = G.map((p) => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), l = Math.max(...xs) - x0, k = Math.max(...ys) - y0;
    Object.assign(el.style, place([x0, y0, l, k])); el.classList.add('silhouette');
    el.style.setProperty('--forme', `polygon(${G.map(([x, y]) => `${((x - x0) / l * 100).toFixed(1)}% ${((y - y0) / k * 100).toFixed(1)}%`).join(',')})`);
  }

  /* --- Prendre un objet pour s'en servir ---
     objets : { id: { nom, zone: [x, y, l, h], bord (facultatif : tracé, la zone suit alors la forme), image (facultative : cachée quand l'objet est en main), tenu: { pose, objet }, ici: [x, y] point où la main le saisit,
       reserve: true si on en prend un peu à chaque fois (paille, foin), permis(), refus() : dit pourquoi c'est trop tôt et rend vrai, glisser(x, y) : appelé quand le bout de l'outil passe là, doigt posé, repose() : l'enfant l'a remis à sa place } }.
     pris(id) est appelé dès que l'objet est en main. Pendant ce temps, le décor porte la classe « tient » : le corps des animaux ne réagit plus sous l'outil.
     On repose un objet avec le bouton « Reposer ». Un objet glissé jusqu'à sa cible s'en sert en levant le doigt. */
  const SEUIL = 14;      // en pixels de l'écran : en dessous, le doigt n'a pas bougé
  function prises({ decor, main, objets, pris }) {
    let tenu = null, glisse = null, doigt = null;
    const zones = {}, poser = h('button.pastille.reposer', { type: 'button', hidden: '', onclick: () => { const id = tenu; ranger(); if (id && objets[id].repose) objets[id].repose(); if (id) zones[id].focus({ preventScroll: true }); } }, trace('reposer'), 'Reposer');
    decor.parentNode.append(poser);
    const noter = () => { poser.hidden = !tenu; decor.classList.toggle('tient', Boolean(tenu)); };
    for (const [id, o] of Object.entries(objets)) {
      zones[id] = h('button.zone.prise', { type: 'button', 'aria-label': o.nom, style: { ...place(o.zone), zIndex: o.z || 905 },
        onpointerdown: (ev) => { if (ev.button || !ev.isPrimary) return; if (prendre(id)) { doigt = ev.pointerId; glisse = { x: ev.clientX, y: ev.clientY, bouge: false }; if (zones[id].releasePointerCapture) try { zones[id].releasePointerCapture(ev.pointerId); } catch { /* rien à relâcher */ } } },
        onclick: (ev) => { if (!ev.detail) prendre(id); } });
      if (o.bord) silhouette(zones[id], o.bord, o.marge);
      decor.append(zones[id]);
    }
    const ou = (ev) => { const d = decor.getBoundingClientRect(); return [(ev.clientX - d.left) / d.width, (ev.clientY - d.top) / d.height]; };
    const suivre = (ev) => {
      if (!tenu || !ev.isPrimary) return;
      if (glisse && Math.hypot(ev.clientX - glisse.x, ev.clientY - glisse.y) > SEUIL) glisse.bouge = true;
      const [x, y] = ou(ev); main.bouger(x, y);
      if (objets[tenu].glisser && (ev.buttons & 1) && (!glisse || glisse.bouge)) { objets[tenu].glisser(x, y); main.bouger(x, y); }
    };
    decor.addEventListener('pointermove', suivre); decor.addEventListener('pointerdown', suivre);
    decor.addEventListener('pointerup', (ev) => {
      const g = glisse; if (doigt !== null && ev.pointerId !== doigt) return;
      glisse = null; doigt = null;
      if (balaye || !g || !g.bouge || !tenu || objets[tenu].glisser) return;
      const el = document.elementsFromPoint(ev.clientX, ev.clientY).find((v) => v.matches('.zone, .sol') && !v.matches('.prise, .corps, .frotter') && decor.contains(v));
      if (el) el.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: ev.clientX, clientY: ev.clientY }));
    });
    decor.addEventListener('pointercancel', (ev) => { if (doigt === null || ev.pointerId === doigt) { glisse = null; doigt = null; } });
    const sortis = new Set();
    const montrer = (id, oui) => { const i = objets[id].image; if (i && !objets[id].reserve) i.classList.toggle('visible', oui); };
    function prendre(id) {
      const o = objets[id];
      if (tenu === id || (o.permis && !o.permis()) || (o.refus && o.refus())) return false;
      if (tenu) { const avant = tenu; ranger(); if (objets[avant].repose) objets[avant].repose(); }
      tenu = id; sortis.add(id); zones[id].classList.add('en-main'); noter();
      const [x, y] = o.ici;
      main.garder(o.tenu);
      main.faire([{ x, y, pose: 'ouverte', objet: null, duree: 220 }, { ...o.tenu, duree: 60, fait: () => montrer(id, false) }]);
      pris(id);
      return true;
    }
    /* Remet l'objet à sa place. */
    function ranger() {
      if (!tenu) return;
      const id = tenu, [x, y] = objets[id].ici; tenu = null; zones[id].classList.remove('en-main'); main.garder(null); noter();
      main.faire([{ x, y, duree: 420, fait: () => { if (tenu !== id) { sortis.delete(id); montrer(id, true); } } }, { pose: 'ouverte', objet: null, duree: 160 }]);
    }
    return {
      zones, prendre, ranger,
      /* L'objet tenu change d'aspect : la pelle se charge, puis se vide. */
      changer(t) { if (tenu) main.garder(t); },
      /* Un objet dont on n'a plus besoin laisse passer le doigt vers ce qui est derrière lui. */
      maj() { for (const [id, o] of Object.entries(objets)) zones[id].classList.toggle('dort', Boolean(o.permis) && !o.permis()); },
      get tenu() { return tenu; },
      /* Tenu, ou encore dans la main qui le rapporte : on ne le voit pas à sa place. */
      sorti: (id) => sortis.has(id),
      /* L'objet a servi en entier (une brassée de foin, une poignée) : la main est vide. */
      vider() { if (tenu) { sortis.delete(tenu); zones[tenu].classList.remove('en-main'); } tenu = null; main.garder(null); noter(); },
      /* Ce que la main mime pour montrer quel objet prendre. */
      exemple(id) { const [x, y] = objets[id].ici; return [{ x, y: y + .01, pose: 'ouverte', objet: null, duree: 450 }, { pose: 'poing', duree: 350 }, { pose: 'ouverte', duree: 350 }]; },
    };
  }

  /* Sur un écran tactile, un doigt qui glisse ne produit pas de clic. Un enfant glisse souvent en touchant un œuf ou une carotte :
     dans ce cas, on rejoue le clic à l'endroit où le doigt s'est posé. Les zones que l'on frotte ou que l'on glisse gèrent leurs gestes elles-mêmes. */
  if (typeof document !== 'undefined') {
    let touche = null, clics = 0;
    document.addEventListener('click', () => { clics++; }, true);
    document.addEventListener('pointerdown', (ev) => {
      const zone = ev.isPrimary && ev.pointerType === 'touch' && ev.target.closest && ev.target.closest('.zone, .sol');
      touche = zone && !zone.matches('.frotter, .terrain, .terrain-roue, .botte, .graine, .prise') ? { zone, x: ev.clientX, y: ev.clientY, clics } : null;
    }, true);
    document.addEventListener('pointerup', (ev) => {
      const t = touche; touche = null;
      if (!t || balaye || !ev.isPrimary || Math.hypot(ev.clientX - t.x, ev.clientY - t.y) < 8) return;
      setTimeout(() => { if (clics === t.clics && t.zone.isConnected) t.zone.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: t.x, clientY: t.y })); }, 80);
    }, true);
  }

  /* --- Lait ---
     Filet qui s'amincit en tombant, avec un reflet, un léger tremblement et des gouttes. w : largeur en haut, en pixels. */
  function filet(c, x0, y0, x1, y1, w, t, force = 1) {
    if (force <= 0) return;
    const n = 14, bord = [], autre = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, x = x0 + (x1 - x0) * Math.sqrt(k), y = y0 + (y1 - y0) * k, l = w * (.62 / Math.sqrt(1 + 3.2 * k) + .2) * (1 + .13 * Math.sin(k * 17 - t * 26) + .07 * Math.sin(k * 41 - t * 47)) * Math.min(1, force * 1.6), b = w * .1 * k * Math.sin(k * 9 - t * 15);
      bord.push([x + b - l / 2, y]); autre.unshift([x + b + l / 2, y]);
    }
    const tour = [...bord, ...autre], g = c.createLinearGradient(x0 - w / 2, 0, x0 + w / 2, 0); g.addColorStop(0, '#d9d2c2'); g.addColorStop(.3, '#fffdf7'); g.addColorStop(.62, '#fbf7ec'); g.addColorStop(1, '#c9c1b0');
    c.beginPath(); tour.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = Math.max(.6, w * .12); c.lineCap = 'round'; c.beginPath(); bord.slice(1, -2).forEach(([x, y], i) => { const X = x + w * .2; if (i) c.lineTo(X, y); else c.moveTo(X, y); }); c.stroke();
  }
  /* Là où le lait tombe : des ronds qui s'élargissent, un peu de mousse. rx, ry : ouverture du seau. */
  function mousse(c, x, y, rx, ry, t, force) {
    c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.clip();
    for (let i = 0; i < 3; i++) { const k = (t * 1.7 + i / 3) % 1; c.strokeStyle = `rgba(176,166,146,${.5 * (1 - k) * force})`; c.lineWidth = Math.max(.7, rx * .05); c.beginPath(); c.ellipse(x, y, rx * k, ry * k, 0, 0, 7); c.stroke(); }
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + Math.floor(t * 5 + i * .3), r = rx * (.08 + .2 * ((i * .618) % 1)); c.fillStyle = `rgba(255,255,255,${.85 * force})`; c.beginPath(); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * ry / rx, rx * (.035 + .03 * (i % 3)), 0, 7); c.fill(); }
    c.restore();
  }

  /* Une petite page posée sur l'écran : un titre, une phrase et des boutons. Rend l'élément, à enlever pour fermer. */
  function annonce(ecran, ic, titre, texte, boutons) {
    const p = h('div.voile', {}, h('div.decouverte.large', { role: 'dialog', 'aria-modal': 'true', 'aria-label': titre }, h('header', {}, icone(ic), h('h2', {}, titre), ecouter(`${titre} ${texte}`, 'la phrase')), h('p.question', {}, texte), h('div.rangee.fin', {}, boutons)));
    ecran.append(p); const premier = p.querySelector('.premier'); if (premier) premier.focus({ preventScroll: true });
    return p;
  }

  /* --- Le cadrage : tout ce qu'on touche reste à l'écran, à côté des boutons ---
     Part du décor à garder visible, du haut vers le bas. Le CSS (.cadree) en tire la taille de l'image ; le décor flou habille ce qui reste autour. */
  const CADRES = { moulin: [.05, .93], etable: [.12, .93], pre: [.13, .95], poulailler: [.10, .93], potager: [.10, .93], verger: [.13, .97], chat: [.13, .95], niche: [.13, .95], oies: [.13, .95], maison: [.10, .82] };
  function cadrer(e, id) {
    const decor = e.querySelector(':scope > .decor'), fond = decor && decor.querySelector(':scope > img'); if (!fond || !e.matches('.panneau:not(.amenager)')) return;
    const [haut, bas] = e.cadre || CADRES[id] || [.13, .93]; e.classList.add('cadree'); e.style.setProperty('--y0', haut); e.style.setProperty('--y1', bas);
    const flou = document.createElement('img'); flou.className = 'autour'; flou.alt = ''; flou.src = fond.src; e.prepend(flou);
  }
  window.Atelier = { puisoir, cadrer, CADRES, annonce, repere, AIDES, choix, enReserve, pile, regler, aider: (fn) => { aider.push(fn); return () => { aider = aider.filter((g) => g !== fn); }; }, ailleurs, message, repos, silhouette, TENUS, ecart, filet, mousse, lueurs, bordOvale, bordPoints, prises, calme, entre, borner, place, consigne, barre, main, arrosoir, POMME, eau, frotter };
})();
