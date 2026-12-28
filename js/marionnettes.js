/* Marionnettes : une image d'animal découpée devient vivante. L'image est posée sur une grille de points ;
   chaque « os » fait tourner la partie du corps qu'il tient (cou, queue, oreille), et le ventre respire.
   Un seul canvas WebGL par décor. Sans WebGL, l'animal reste simplement immobile.

   Un os : { p: pivot, q: bout, l: demi-largeur, d: longueur du raccord (0 à 1), a: angle en radians }.
   Les os se rangent du bout du corps vers le tronc : l'oreille, puis la tête, puis le cou.
   Positions en fraction du décor 4:3. */
(function (racine) {
  'use strict';
  const doux = (v) => { const t = Math.min(1, Math.max(0, v)); return t * t * (3 - 2 * t); };
  const K = .75;      // hauteur du décor pour une largeur de 1

  /* Part du mouvement de l'os que suit le point (x, y), entre 0 et 1. */
  function poids(o, x, y) {
    const dx = o.q[0] - o.p[0], dy = (o.q[1] - o.p[1]) * K, n = dx * dx + dy * dy, vx = x - o.p[0], vy = (y - o.p[1]) * K;
    const s = (vx * dx + vy * dy) / n, t = Math.abs(vx * dy - vy * dx) / Math.sqrt(n);
    return doux(s / o.d) * (1 - doux((t - o.l) / (o.l * .6)));
  }
  /* Déplace un point. poidsFaits : poids déjà calculés, pour ne pas les refaire à chaque image. */
  function deformer(os, souffle, x, y, poidsFaits) {
    let X = x, Y = y * K;
    os.forEach((o, i) => {
      const w = poidsFaits ? poidsFaits[i] : poids(o, x, y);
      if (!w || !o.a) return;
      const c = Math.cos(o.a * w), s = Math.sin(o.a * w), px = o.p[0], py = o.p[1] * K, a = X - px, b = Y - py;
      X = px + a * c - b * s; Y = py + a * s + b * c;
    });
    if (souffle) {
      const a = (x - souffle.x) / souffle.rx, b = (y - souffle.y) / souffle.ry, w = Math.max(0, 1 - a * a - b * b);
      Y += w * souffle.a * (y > souffle.y ? 1 : -1) * Math.abs(b);
    }
    return [X, Y / K];
  }

  const SOMMET = 'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  const POINT = 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float o;void main(){gl_FragColor=texture2D(t,v)*o;}';

  function creer(decor, z) {
    const { h } = window.Interface, toile = h('canvas.couche', { 'aria-hidden': 'true', style: { zIndex: z || 1, left: 0, top: 0, width: '100%', height: '100%' } });
    decor.append(toile);
    let g = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }), dessin = toile, c2 = null;
    const pieces = [];
    let prog, tampon, indices, places = {};
    if (g) {
      const lire = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; };
      prog = g.createProgram(); g.attachShader(prog, lire(g.VERTEX_SHADER, SOMMET)); g.attachShader(prog, lire(g.FRAGMENT_SHADER, POINT)); g.linkProgram(prog); g.useProgram(prog);
      places = { p: g.getAttribLocation(prog, 'p'), u: g.getAttribLocation(prog, 'u'), o: g.getUniformLocation(prog, 'o') };
      tampon = g.createBuffer(); indices = g.createBuffer(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }
    else c2 = toile.getContext('2d');
    const mesurer = () => { const r = Math.min(2, devicePixelRatio || 1); dessin.width = decor.clientWidth * r; dessin.height = decor.clientHeight * r; };
    /* L'appareil peut reprendre le 3D en cours de jeu : les animaux restent alors visibles, dessinés à plat sur une autre toile. */
    toile.addEventListener('webglcontextlost', () => {
      if (!g || !toile.isConnected) return;
      g = null; dessin = h('canvas.couche', { 'aria-hidden': 'true', style: { zIndex: toile.style.zIndex, left: 0, top: 0, width: '100%', height: '100%' } });
      toile.after(dessin); toile.style.display = 'none'; c2 = dessin.getContext('2d'); mesurer();
    });
    const observateur = new ResizeObserver(mesurer);
    observateur.observe(decor);

    /* source : adresse d'une image, ou un canvas que l'on peut redessiner (appeler alors piece.change()). */
    function ajouter({ source, pos, os = [], souffle = null, grille = [30, 22] }) {
      /* L'ombre portée ne suit pas l'animal : posée dessous, elle reste sur le décor. */
      const ombre = typeof source === 'string' ? source.replace('.webp', '-ombre.webp') : '', sol = racine.Betes[ombre] ? ajouter({ source: ombre, pos, grille: [1, 1] }) : null;
      /* La queue découpée à part se dessine derrière le corps : elle est seule à suivre l'os « seul », et la patte reste en place. */
      const derriere = typeof source === 'string' ? source.replace('.webp', '-queue.webp') : '', queue = racine.Betes[derriere] ? ajouter({ source: derriere, pos, os: os.filter((o) => o.seul).map((o) => Object.defineProperty({ ...o, seul: false }, 'a', { get: () => o.a })), souffle, grille }) : null;
      os = os.filter((o) => !o.seul);
      const [n, m] = grille, points = [], donnees = new Float32Array((n + 1) * (m + 1) * 4), liens = [];
      for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = pos[0] + pos[2] * i / n, y = pos[1] + pos[3] * j / m; points.push({ x, y, u: i / n, v: j / m, w: os.map((o) => poids(o, x, y)) }); }
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; liens.push(a, b, a + 1, a + 1, b, b + 1); }
      const piece = { os, souffle, visible: true, opacite: 1, texture: null, neuve: true, source, pos, change() { piece.neuve = true; } };
      if (typeof source === 'string') { const im = new Image(); piece.source = null; im.onload = () => { piece.source = im; piece.neuve = true; }; im.src = racine.Betes[source] || source; }
      let perdue = false; for (const autre of [sol, queue]) if (autre) Object.defineProperties(autre, { visible: { get: () => piece.visible && !perdue, set() { perdue = true; } }, opacite: { get: () => piece.opacite } });
      pieces.push({ piece, points, donnees, liens: new Uint16Array(liens) });
      return piece;
    }
    function dessiner() {
      if (!dessin.width) return;
      if (!g) { c2.clearRect(0, 0, dessin.width, dessin.height); for (const { piece: p } of pieces) if (p.visible && p.source) { c2.globalAlpha = p.opacite; c2.drawImage(p.source, p.pos[0] * dessin.width, p.pos[1] * dessin.height, p.pos[2] * dessin.width, p.pos[3] * dessin.height); } return; }
      g.viewport(0, 0, toile.width, toile.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (const { piece: p, points, donnees, liens } of pieces) {
        if (!p.visible || !p.source || p.opacite <= 0) continue;
        if (!p.texture) { p.texture = g.createTexture(); g.bindTexture(g.TEXTURE_2D, p.texture); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); }
        g.bindTexture(g.TEXTURE_2D, p.texture);
        if (p.neuve) { try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p.source); } catch { p.visible = false; } p.neuve = false; }
        points.forEach((q, i) => { const [x, y] = deformer(p.os, p.souffle, q.x, q.y, q.w); donnees[i * 4] = x; donnees[i * 4 + 1] = y + (p.dy || 0); donnees[i * 4 + 2] = q.u; donnees[i * 4 + 3] = q.v; });
        g.bindBuffer(g.ARRAY_BUFFER, tampon); g.bufferData(g.ARRAY_BUFFER, donnees, g.DYNAMIC_DRAW);
        g.enableVertexAttribArray(places.p); g.vertexAttribPointer(places.p, 2, g.FLOAT, false, 16, 0); g.enableVertexAttribArray(places.u); g.vertexAttribPointer(places.u, 2, g.FLOAT, false, 16, 8);
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, indices); g.bufferData(g.ELEMENT_ARRAY_BUFFER, liens, g.DYNAMIC_DRAW); g.uniform1f(places.o, p.opacite);
        g.drawElements(g.TRIANGLES, liens.length, g.UNSIGNED_SHORT, 0);
      }
    }
    /* L'animal s'en va par la droite. tout : déjà parti, sans le montrer. */
    const sortir = (tout) => { const t = toile.style; if (!tout) t.transition = 'transform 2.6s ease-in, opacity .5s 2.2s'; t.transform = 'translateX(75%)'; t.opacity = 0; decor.classList.add('sans-animal'); };
    return { toile, ajouter, dessiner, sortir, quitter() { observateur.disconnect(); const perte = g && g.getExtension('WEBGL_lose_context'); if (perte) perte.loseContext(); } };
  }

  /* Rapproche une valeur de son but, sans à-coup. */
  const vers = (v, but, vite, dt) => v + (but - v) * (1 - Math.exp(-vite * dt));

  racine.Marionnettes = { creer, deformer, poids, vers };
  if (typeof module !== 'undefined') module.exports = racine.Marionnettes;
})(typeof window !== 'undefined' ? window : globalThis);
