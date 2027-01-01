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
    // Pour le cou large, répartir la rotation jusque dans l'épaule.
    const raccord = o.epaule ? (s + .45) / 1.28 : s / o.d;
    return doux(raccord) * (1 - doux((t - o.l) / (o.l * .6)));
  }
  /* Déplace un point. poidsFaits : poids déjà calculés, pour ne pas les refaire à chaque image. */
  function deformer(os, souffle, x, y, poidsFaits) {
    let X = x, Y = y * K;
    os.forEach((o, i) => {
      const w = poidsFaits ? poidsFaits[i] : poids(o, x, y);
      if (!w || !o.a) return;
      const c = Math.cos(o.a * w), s = Math.sin(o.a * w), px = o.p[0], py = o.p[1] * K, a = X - px, b = Y - py;
      X = px + a * c - b * s; Y = py + a * s + b * c;
      if (o.epaule) {
        // Conserver du volume perpendiculairement à l'axe du cou en flexion.
        const dx = o.q[0] - px, dy = o.q[1] * K - py;
        const largeur = (b * dx - a * dy) / (dx * dx + dy * dy);
        const k = largeur * w * (1 - w) * o.a * o.a * .95;
        const flexion = doux(o.a / .71);
        X += .031 * doux(w) * flexion - k * (dy * c + dx * s);
        Y += k * (dx * c - dy * s);
        // Le haut de l'épaule reste dans le prolongement du dos. Le bas
        // accompagne la gorge, sans tirer sur la patte avant ni sur la joue.
        const dos = doux((px + .033 - x) / .067) * doux((o.p[1] - y) / .08);
        const garrot = y * K + .016 * flexion * doux((x - px + .077) / .068) * doux((py - y * K - .06) / .031);
        Y += (garrot - Y) * dos;
        const gorge = doux((x - px - .007) / .025) * doux((px + .075 - x) / .044);
        Y += .023 * flexion * gorge * doux((y - .345) / .065) * doux(w / .36);
      }
    });
    if (souffle) {
      const a = (x - souffle.x) / souffle.rx, b = (y - souffle.y) / souffle.ry, w = Math.max(0, 1 - a * a - b * b);
      Y += w * souffle.a * (y > souffle.y ? 1 : -1) * Math.abs(b);
    }
    return [X, Y / K];
  }

  const SOMMET = 'attribute vec2 p,u;varying vec2 v;void main(){v=u;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0.,1.);}';
  // Paupières en coordonnées de texture, solidaires de la tête.
  const POINT = `precision mediump float;
    varying vec2 v; uniform sampler2D t; uniform float o, ferme;
    uniform vec4 gauche, droite;
    vec4 oeil(vec4 c, vec4 r) {
      vec2 d=(v-r.xy)/r.zw;
      float bord=dot(d,d);
      if(bord>=1.) return c;
      vec4 peau=texture2D(t,vec2(v.x,r.y+sign(d.y+.001)*r.w*.93));
      peau.rgb*=.57+.43*smoothstep(.0,.23,abs(d.y-.08+.26*d.x*d.x));
      return mix(c,peau,(1.-smoothstep(.48,1.,bord))*ferme);
    }
    void main(){vec4 c=texture2D(t,v);if(ferme>.001)c=oeil(oeil(c,gauche),droite);gl_FragColor=c*o;}`;

  function creer(decor, z) {
    const { h } = window.Interface, toile = h('canvas.couche', { 'aria-hidden': 'true', style: { zIndex: z || 1, left: 0, top: 0, width: '100%', height: '100%' } });
    decor.append(toile);
    let g = toile.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }), dessin = toile, c2 = null;
    const pieces = [];
    let prog, tampon, places = {};
    const grilles = new Map();
    if (g) {
      const lire = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); return s; };
      prog = g.createProgram(); g.attachShader(prog, lire(g.VERTEX_SHADER, SOMMET)); g.attachShader(prog, lire(g.FRAGMENT_SHADER, POINT)); g.linkProgram(prog); g.useProgram(prog);
      places = { p: g.getAttribLocation(prog, 'p'), u: g.getAttribLocation(prog, 'u'), o: g.getUniformLocation(prog, 'o') };
      for (const cle of ['gauche','droite','ferme']) places[cle] = g.getUniformLocation(prog, cle);
      tampon = g.createBuffer(); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    }
    else c2 = toile.getContext('2d');
    let limite = 2, dernier = 0, lent = 0;
    const mesurer = () => { const r = Math.min(limite, devicePixelRatio || 1, 2000 / Math.max(1, decor.clientWidth)); dessin.width = decor.clientWidth * r; dessin.height = decor.clientHeight * r; };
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
      /* La queue suit aussi les gestes du corps entier (bond, balancement) : sinon, elle s'en détache. */
      if (queue) Object.defineProperties(queue, Object.fromEntries(['dx', 'dy', 'vie', 'geste'].map((n) => [n, { get: () => piece[n] }])));
      piece.sol = sol;
      const cle = n + '/' + m;
      if (g && !grilles.has(cle)) {
        const index = g.createBuffer();
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, index);
        g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(liens), g.STATIC_DRAW);
        grilles.set(cle, index);
      }
      pieces.push({ piece, points, donnees, liens: liens.length, index: grilles.get(cle) });
      return piece;
    }
    function dessiner() {
      if (!dessin.width || document.hidden) return;
      const maintenant = performance.now(), intervalle = maintenant - dernier;
      dernier = maintenant;
      if (intervalle < 120) lent = Math.max(0, lent + (intervalle > 37 ? 1 : -2));
      if (lent > 36 && dessin.width > decor.clientWidth * 1.1) {
        limite = Math.max(1, dessin.width / decor.clientWidth * .75);
        lent = 0; mesurer();
      }
      if (!g) { c2.clearRect(0, 0, dessin.width, dessin.height); for (const { piece: p } of pieces) if (p.visible && p.source) { c2.globalAlpha = p.opacite; c2.drawImage(p.source, (p.pos[0] + (p.dx || 0)) * dessin.width, (p.pos[1] + (p.dy || 0)) * dessin.height, p.pos[2] * dessin.width, p.pos[3] * dessin.height); } return; }
      g.viewport(0, 0, toile.width, toile.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (const { piece: p, points, donnees, liens, index } of pieces) {
        if (!p.visible || !p.source || p.opacite <= 0) continue;
        if (!p.texture) { p.texture = g.createTexture(); g.bindTexture(g.TEXTURE_2D, p.texture); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); }
        g.bindTexture(g.TEXTURE_2D, p.texture);
        if (p.neuve) { try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p.source); } catch { p.visible = false; } p.neuve = false; }
        points.forEach((q, i) => {
          const xy = deformer(p.os, p.souffle, q.x, q.y, q.w);
          if (p.geste) p.geste(xy, q.u, q.v);
          if (p.vie) p.vie(xy, q.u, q.v, q.x, q.y);
          donnees[i * 4] = xy[0] + (p.dx || 0); donnees[i * 4 + 1] = xy[1] + (p.dy || 0); donnees[i * 4 + 2] = q.u; donnees[i * 4 + 3] = q.v;
        });
        g.bindBuffer(g.ARRAY_BUFFER, tampon); g.bufferData(g.ARRAY_BUFFER, donnees, g.DYNAMIC_DRAW);
        g.enableVertexAttribArray(places.p); g.vertexAttribPointer(places.p, 2, g.FLOAT, false, 16, 0); g.enableVertexAttribArray(places.u); g.vertexAttribPointer(places.u, 2, g.FLOAT, false, 16, 8);
        g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, index);
        g.uniform1f(places.o, p.opacite * (p.ombre ?? 1));
        g.uniform1f(places.ferme, p.yeux ? p.ferme || 0 : 0);
        if (p.yeux && p.ferme) {
          g.uniform4fv(places.gauche, p.yeux[0]);
          g.uniform4fv(places.droite, p.yeux[1] || [-1,-1,1,1]);
        }
        g.drawElements(g.TRIANGLES, liens, g.UNSIGNED_SHORT, 0);
      }
    }
    const sortir = () => {
      dessin.style.opacity = 0; decor.classList.add('sans-animal');
    };
    return { toile, ajouter, dessiner, sortir, quitter() { observateur.disconnect(); const perte = g && g.getExtension('WEBGL_lose_context'); if (perte) perte.loseContext(); } };
  }

  /* Rapproche une valeur de son but, sans à-coup. */
  const vers = (v, but, vite, dt) => v + (but - v) * (1 - Math.exp(-vite * dt));

  // Ressort à amortissement critique. La vitesse reste continue si la cible change.
  // Chaque os porte sa propre vitesse, en radians par seconde.
  function articuler(os, cible, rythme, dt) {
    const ecart = os.a - cible, vitesse = os.vitesse || 0;
    const b = vitesse + rythme * ecart, e = Math.exp(-rythme * dt);
    os.a = cible + (ecart + b * dt) * e;
    os.vitesse = (vitesse - rythme * b * dt) * e;
  }
  // L'oreille démarre et revient au repos sans coupure.
  const oreille = (t) => t < .7 ? Math.sin(Math.PI * t / .7) ** 2 * Math.sin(t * 18) : 0;
  const yeux = {
    chat: [[.667,.292,.05,.024],[.82,.278,.043,.023]], niche: [[.782,.27,.03,.023]],
    poney: [[.783,.3,.023,.023]], chevre: [[.765,.32,.027,.02]], etable: [[.795,.29,.023,.024]],
    lapins0: [[.764,.715,.04,.055]], lapins1: [[.716,.508,.038,.037]], lapins2: [[.697,.512,.041,.046]],
    oies0: [[.77,.178,.028,.022]], oies1: [[.22,.177,.028,.022]]
  };
  // Une horloge par animal. Les couches de saleté et de laine suivent le même geste.
  function animer(decor, corps, id, numero = '') {
    const [x,y,l,h] = corps.pos;
    corps.yeux = yeux[id + numero];
    let delai = 1 + Math.random()*4, repos = 2 + Math.random()*4, t = 0, geste = 9, variante = 0;
    let doigt = 0, vise = 0, emotion = 0, brosse = 0, bx, by, accueil = 0;
    let bebe;
    const chat = id === 'chat', chien = id === 'niche', petit = id === 'petits';
    const a = { regard: 0, elan: 0, plaisir: 0, nez: 0, bond: 0,
      toucher() { emotion = 1.4; },
      brosser(X,Y) { bx = X; by = Y; brosse = .28; },
      pas(dt, calme, libre, couche, bouche = 0) {
        if (bebe===undefined) bebe = decor.querySelector('.petit-ferme.en-atelier');
        if (bebe?.suivre && (numero==='' || numero===0)) {
          const cou = corps.os.find(os => os.d===.95 || os.d===.8 && id==='pre');
          bebe.suivre(x+l/2+(corps.dx||0),Math.abs(cou?.a||0)>.19 || emotion>0,dt,calme);
        }
        t += dt; delai -= dt; repos -= dt; geste += dt;
        if (delai < -.22) delai = 2.4 + Math.random()*5;
        if (repos < 0 && libre) { variante = (variante+1)%3; geste = 0; repos = 4 + Math.random()*5; }
        doigt -= dt; emotion -= dt; brosse -= dt;
        a.regard = vers(a.regard, !calme && libre && doigt>0 ? vise : 0, 6, dt);
        const plaisir = doux(emotion/.4)*doux((1.4-emotion)/.34);
        a.plaisir = calme ? 0 : plaisir;
        corps.ferme = calme ? 0 : Math.max(doux(-delai/.08)*doux((.22+delai)/.09), plaisir);
        accueil = vers(accueil, libre && !calme ? 1 : 0, 12, dt);
        const u = geste / (petit ? 1.15 : 1.85), phase = Math.sin(Math.PI*Math.min(1,u))**2 * accueil;
        const bat = Math.sin(t*16), gratte = Math.sin(u*14), lever = phase * Math.max(0,gratte);
        a.elan = phase;
        a.nez = phase * (chat ? (variante===1 ? .24 : .13) : chien ? -.11 : id==='oies' ? -.09 : .075) + a.regard - .033*a.plaisir;
        const saute = petit || id==='lapins' || id==='chevre';
        const saut1 = (v) => Math.sin(Math.PI*doux((v-.24)/.36)) * h * (petit ? .105 : .065);
        a.bond = saute && variante===1 ? accueil * saut1(u) : 0;
        const souffle = !calme && (chien || id==='lapins') ? Math.sin(t*(chien?10:21)) : 0;
        const pince = calme ? 0 : doux(brosse/.28);
        const patte = id==='poney' || id==='etable' || chat || chien;
        const poids = phase * (chat ? Math.sin(u*19) : gratte);
        const salut = (chat || chien) && !calme ? doux((.94-t)/.94) : 0;
        const avance = -.058*salut, saut = Math.sin(salut*Math.PI*2)**2*.023;
        const vie = (xy,U,V,X,Y) => {
          const haut = 1-doux((V-.42)/.46), pied = doux((V-.63)/.27);
          xy[0] += l * haut * (.015*poids*(corps.tenue ?? 1) + .015*a.plaisir);      // tenue : un dos qui reste droit (l'agneau)
          if (patte) {
            const appui = pied*doux((U-.42)/.15)*doux((.84-U)/.13);
            xy[1] -= h * appui * (id==='etable' ? .022 : .048)*lever;
            xy[0] += l * appui * .031*poids;
          }
          if (id==='oies') {
            const aile = doux((V-.34)/.19)*doux((.83-V)/.18)*(numero ? U : 1-U);
            xy[1] -= h*aile*.14*phase*(1+.5*bat);
          }
          /* Le lapin décolle et se pose par l'avant ; les pattes arrière suivent. */
          if (id==='lapins' && a.bond) xy[1] -= accueil*(saut1(u+(U-.5)*.15)-saut1(u));
          if (id==='poney') xy[0] += l*.016*phase*bat*doux((.71-U)/.17)*haut;
          if (chat || chien) xy[1] += h*haut*phase*(variante===1 ? .105+.018*bat : .038);
          if (souffle || bouche) xy[1] += h*(souffle*.009+bouche*.018)*haut*doux((U-.59)/.25);
          if (pince) {
            const r = ((X-bx)**2+(Y-by)**2*.56)/.0016;
            if (r<1) xy[1] += .0035*pince*(1-r)**2;
          }
        };
        corps.vie = vie;
        if (couche) couche.vie = vie;
        if (!corps.geste) bouger(corps,couche,avance,-saut-a.bond);
      }
    };
    function regarder(ev) {
      const r = decor.getBoundingClientRect();
      vise = Math.max(-.08,Math.min(.08,((ev.clientY-r.top)/r.height-y-h*.33)*.32));
      doigt = 1.65;
    }
    decor.addEventListener('pointermove', regarder, {passive:true});
    decor.addEventListener('pointerdown', regarder, {passive:true});
    return a;
  }
  function bouger(corps, couche, dx, dy) {
    corps.dx = dx; corps.dy = dy;
    if (couche) { couche.dx = dx; couche.dy = dy; }
    if (corps.sol) { corps.sol.dx = dx; corps.sol.ombre = Math.max(.32,1+dy*8); }
  }
  // Aucun changement de cible pendant un geste. La première touche coupe le zoom.
  function rapprocher(decor, x, y, duree=1400, force=1.045) {
    if (window.Atelier.calme() || !decor.animate) return;
    decor.camera?.cancel();
    const cadre = (scale) => ({ scale: String(scale), transformOrigin: (100*x)+'% '+(100*y)+'%' });
    const anim = decor.camera = decor.animate([cadre(1),cadre(force),cadre(1)],{duration:duree,easing:'ease-in-out'});
    const stop = () => anim.cancel();
    decor.addEventListener('pointerdown', stop, true);
    anim.oncancel = anim.onfinish = () => decor.removeEventListener('pointerdown',stop,true);
  }
  // Paramétrage en temps normalisé pour que les appuis et le contact restent
  // synchrones même lorsque l'écran saute une image.
  function poursuite(u, chat, portee, hauteur, rang) {
    const rampe = (a,b) => doux((u-a)/(b-a));
    const aller = rampe(.12,.46), retour = rampe(.56,.84);
    const pret = rampe(0,.14)-rampe(.14,.28);
    const prise = rampe(.32,.47)-rampe(.49,.65);
    const depot = rampe(.68,.81)-rampe(.84,.98);
    const foulee = (aller+retour)*Math.PI*(chat ? 2 : 3);
    const envol = Math.sin(foulee)**2;
    const dx = portee*(aller-retour)-.022*pret;
    const dy = -envol*(chat ? .071 : .042);
    const pli = .42*pret+prise+(chat ? 0 : .68*depot);
    const patte = Math.sin(2*foulee);
    const frappe = rampe(.43,.51)-rampe(.52,.63);
    const roule = rampe(0,.46), renvoi = chat ? rampe(.51,.89) : rampe(.81,1);
    const rebond = Math.abs(Math.sin(roule*Math.PI*(rang===2 ? 3 : 2))) * (1-roule);
    const bond = chat ? 0 : hauteur*rebond + .07*Math.abs(Math.sin(renvoi*Math.PI*2))*(1-renvoi);
    return {dx,dy,pli,patte,envol,frappe,roule,renvoi,bond,pret};
  }
  function ondes(c,W,H,x,y,l,t) {
    c.save();
    for (const decalage of [0,.5]) {
      const k = (2-t+decalage)%1;
      c.beginPath(); c.ellipse(x*W,y*H,W*l*k,H*l*k*.31,0,0,7);
      c.strokeStyle = 'rgba(255,255,255,'+.76*(1-k)*doux(t/.35)+')';
      c.lineWidth = Math.max(1,W*.0014); c.stroke();
    }
    c.restore();
  }
  racine.Marionnettes = { ondes, poursuite, animer, bouger, rapprocher, creer, deformer, poids, vers, articuler, oreille, doux };
  if (typeof module !== 'undefined') module.exports = racine.Marionnettes;
})(typeof window !== 'undefined' ? window : globalThis);
