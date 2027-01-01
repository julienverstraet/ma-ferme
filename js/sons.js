/* Les bruits de la ferme : quelques enregistrements libres (js/sons-donnees.js) et des sons fabriqués ici.
   Rien ne joue avant la première touche : les navigateurs l'interdisent. Le réglage reste sur l'appareil, à part des fermes. */
(function () {
  'use strict';
  const CLE = 'ferme.sons';
  const entre = (a, b) => a + Math.random() * (b - a);
  let actif = true;
  try { actif = localStorage.getItem(CLE) !== 'non'; } catch { /* stockage interdit : les sons restent allumés */ }

  let ctx = null, sortie = null, souffle = null, decor = '';
  const tampons = {}, tenus = {};

  function demarrer() {
    if (!actif) return;
    if (!ctx) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      ctx = new A(); sortie = ctx.createGain(); sortie.connect(ctx.destination);
      const n = ctx.sampleRate; souffle = ctx.createBuffer(1, n, n);
      const d = souffle.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      decoder();
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  /* Les enregistrements arrivent après le premier écran (js/suite.js) : on les prépare dès qu'ils sont là et que le son est permis. */
  let decodes = false;
  function decoder() {
    if (decodes || !ctx || !window.SonsDonnees) return; decodes = true;
      for (const [nom, s] of Object.entries(window.SonsDonnees)) {
        const brut = atob(s.d), o = new Uint8Array(brut.length); for (let i = 0; i < o.length; i++) o[i] = brut.charCodeAt(i);
        ctx.decodeAudioData(o.buffer, (b) => { tampons[nom] = b; if (decor && s.b) ambiance(decor); }, () => {});
      }
  }
  window.Suite.apres('sons-donnees', decoder);
  /* « click » compte aussi : sur certains appareils, le seul début d'une touche ne suffit pas à autoriser le son. */
  for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) document.addEventListener(ev, demarrer, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else demarrer(); });
  const pret = () => actif && ctx && ctx.state === 'running';

  /* --- Sons fabriqués --- */
  function volume(v, duree, attaque = .008, t = ctx.currentTime) {
    const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + attaque); g.gain.exponentialRampToValueAtTime(.0001, t + duree); g.connect(sortie); return g;
  }
  function note(f, v, duree, t = ctx.currentTime, forme = 'sine', vers = f) {
    const o = ctx.createOscillator(); o.type = forme; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(vers, t + duree);
    o.connect(volume(v, duree, .008, t)); o.start(t); o.stop(t + duree + .02);
  }
  function frou(f, q, v, duree, t = ctx.currentTime) {      // un souffle filtré : paille, brosse, eau
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = souffle; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q;
    s.connect(b); b.connect(volume(v, duree, Math.min(.03, duree / 3), t)); s.start(t, Math.random()); s.stop(t + duree + .02);
  }
  const FAITS = {
    prendre: () => note(320, .16, .09, undefined, 'sine', 620),
    poser: () => { note(210, .16, .1, undefined, 'sine', 120); frou(900, .8, .05, .08); },
    bois: () => { const t = ctx.currentTime; note(150, .2, .09, t, 'triangle', 90); frou(520, 1.6, .16, .07, t); frou(1100, 2, .05, .04, t + .05); },
    rouet: () => { const t = ctx.currentTime; for (let i = 0; i < 9; i++) frou(i % 3 ? 1700 : 1250, 6, .09, .025, t + i * .13); },
    paille: () => { const t = ctx.currentTime; for (let i = 0; i < 4; i++) frou(entre(2200, 4200), 1, .09, .09, t + i * .06); },
    grains: () => { const t = ctx.currentTime; for (let i = 0; i < 7; i++) frou(entre(3500, 6000), 3, .07, .03, t + i * .025 + entre(0, .02)); },
    lait: () => frou(entre(2400, 3000), 1.4, .13, .16),
    reussite: () => { const t = ctx.currentTime; [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => { note(f, .13, .55, t + i * .11, 'triangle'); note(f * 2, .03, .4, t + i * .11); }); },
    declic: () => { const t = ctx.currentTime; frou(4200, 2, .025, .22, t); frou(2600, 2, .04, .2, t + .09); },
    juste: () => { const t = ctx.currentTime; note(783.99, .12, .35, t, 'triangle'); note(1046.5, .12, .5, t + .12, 'triangle'); },
    ronron: () => { const t = ctx.currentTime; for (let i = 0; i < 26; i++) frou(i % 13 < 7 ? 95 : 125, 1.2, .5 * Math.sin(Math.PI * (i % 13 + 1) / 14), .055, t + i * .048); },
    piou: () => { const t = ctx.currentTime; [0, .17, .38].forEach((x) => note(entre(2900, 3300), .07, .09, t + x, 'sine', 4300)); },
    grillon: () => { const t = ctx.currentTime; for (let i = 0; i < 5; i++) note(4300, .016, .035, t + i * .055, 'sine'); },
    sabots: () => { const t = ctx.currentTime; [0, .13, .32, .45].forEach((x) => { note(520, .14, .06, t + x, 'triangle', 240); frou(1400, 2, .10, .05, t + x); }); },
    /* Un canard : un bourdonnement passé dans un nez. L'oie est la même, plus grave et plus longue. */
    canard: () => coin(3, 165, 1250), oie: () => coin(2, 120, 950, .26), lapin: () => { const t = ctx.currentTime; for (let i = 0; i < 5; i++) frou(2600, 2, .10, .045, t + i * .11); },
  };
  function coin(n, f, nez, long = .15) {
    for (let i = 0; i < n; i++) {
      const t = ctx.currentTime + i * (long + .07), o = ctx.createOscillator(), b = ctx.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.15, t); o.frequency.linearRampToValueAtTime(f * .85, t + long); b.type = 'bandpass'; b.frequency.value = nez * entre(.95, 1.05); b.Q.value = 3.5;
      o.connect(b); b.connect(volume(.34 * (1 - i * .12), long, .012, t)); o.start(t); o.stop(t + long + .02);
    }
  }

  /* --- Enregistrements --- */
  function lire(nom, v, vitesse, boucle) {
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = tampons[nom]; s.playbackRate.value = vitesse; g.gain.value = v; s.connect(g); g.connect(sortie);
    if (boucle) { s.loop = true; s.loopStart = .06; s.loopEnd = Math.min(tampons[nom].duration, .06 + window.SonsDonnees[nom].b); }      // un MP3 ajoute un petit silence au début
    s.start(0, boucle ? .06 : 0);
    return { s, g };
  }
  function jouer(nom, v = 1, vitesse = 1) {
    if (!pret()) return;
    if (FAITS[nom]) FAITS[nom](); else if (tampons[nom]) lire(nom, v, vitesse);
  }
  /* Un bruit qui dure tant qu'on le redemande : l'eau qui coule, le moteur, la brosse. */
  function tenir(nom, v, vitesse = 1, reste = 220) {
    if (!pret()) return;
    let b = tenus[nom];
    if (!b) {
      if (nom === 'brosse') {
        const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = souffle; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7; s.connect(f); f.connect(g); g.connect(sortie); s.start();
        b = { s, g };
      } else if (tampons[nom]) b = lire(nom, 0, vitesse, true);
      else return;
      b.g.gain.value = 0; tenus[nom] = b;
    }
    b.g.gain.setTargetAtTime(v, ctx.currentTime, .08); b.s.playbackRate.setTargetAtTime(vitesse, ctx.currentTime, .15);
    clearTimeout(b.fin);
    if (reste) b.fin = setTimeout(() => lacher(nom), reste);
  }
  function lacher(nom) {
    const b = tenus[nom]; if (!b) return;
    clearTimeout(b.fin); delete tenus[nom];
    b.g.gain.setTargetAtTime(0, ctx.currentTime, .1); b.s.stop(ctx.currentTime + .7);
  }

  /* --- Ambiance : le vent quand il fait froid, et de temps en temps un oiseau, un grillon, une bête --- */
  let hasard = 0;
  const AMBIANCES = {      // [bruit, volume], délai en secondes
    printemps: { de: [['oiseaux', .5], ['oiseaux', .4], ['mouton', .12], ['poule', .12]], delai: [5, 11] },
    ete: { de: [['oiseaux', .4], ['grillon', 1], ['grillon', 1], ['vache', .12]], delai: [4, 10] },
    automne: { vent: .22, de: [['oiseaux', .25], ['vache', .1]], delai: [9, 18] },
    hiver: { vent: .34, de: [], delai: [20, 20] },
    poulailler: { de: [['poule', .45], ['poule', .3]], delai: [6, 13] },
    etable: { de: [['vache', .3]], delai: [16, 30] },
  };
  /* Chez la chèvre, les lapins et les oies, les mêmes saisons, sans vache ni mouton au loin : on croirait que c'est l'animal que l'on soigne. */
  for (const s of ['printemps', 'ete', 'automne', 'hiver']) AMBIANCES['amis-' + s] = { ...AMBIANCES[s], de: AMBIANCES[s].de.filter(([n]) => n !== 'vache' && n !== 'mouton') };
  function ambiance(nom) {
    clearTimeout(hasard);
    const a = AMBIANCES[nom]; decor = a ? nom : '';
    if (a && a.vent) tenir('vent', a.vent, 1, 0); else lacher('vent');
    if (!a || !a.de.length) return;
    const suite = () => { hasard = setTimeout(() => { const [n, v] = a.de[Math.floor(Math.random() * a.de.length)]; jouer(n, v, entre(.92, 1.08)); suite(); }, entre(...a.delai) * 1000); };
    suite();
  }

  window.Sons = {
    jouer, tenir, lacher, ambiance,
    get actif() { return actif; },
    regler(oui) {
      actif = oui;
      try { localStorage.setItem(CLE, oui ? 'oui' : 'non'); } catch { /* réglage gardé jusqu'à la fermeture */ }
      if (oui) { demarrer(); if (ctx) sortie.gain.setTargetAtTime(1, ctx.currentTime, .05); } else if (ctx) { Object.keys(tenus).forEach(lacher); sortie.gain.setTargetAtTime(0, ctx.currentTime, .05); }
    },
    /* Pendant que la voix parle, les bruits passent derrière. */
    baisser(oui) { if (ctx && actif) sortie.gain.setTargetAtTime(oui ? .18 : 1, ctx.currentTime, .12); },
  };
})();
