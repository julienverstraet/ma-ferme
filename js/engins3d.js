/* Les engins en vraie 3D (WebGL, sans bibliothèque) : les roues tournent, les outils se lèvent, les remorques suivent.
   La caméra et le soleil sont ceux des décors (outils/blender/jeu_champs.py) ; les pièces viennent de js/engins-donnees.js. */
(function () {
  'use strict';
  const RAD = Math.PI / 180, ELEV = 44 * RAD, AZIM = -55 * RAD;
  const SOLEIL = [Math.cos(ELEV) * Math.sin(AZIM), -Math.cos(ELEV) * Math.cos(AZIM), Math.sin(ELEV)];

  /* --- Matrices 4 × 4, rangées par colonnes --- */
  const fois = (a, b) => { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; };
  const bouger = (x, y, z = 0) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  const grandir = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
  /* Tourner : autour de z (le cap), de y (rouler, lever un outil), de x (pencher). */
  const tz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
  const ty = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
  const tx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
  const suite = (...m) => m.reduce(fois);
  const GRAIN = { mouton: 1, barriere: 2, portail: 2, vantail: 2, abreuvoir: 4, pierre: 4 };      // matière de chaque pièce, voir FRAGMENT

  const SOMMET = `
    attribute vec3 p; attribute vec3 n; attribute float g; attribute vec4 c;
    uniform mat4 M; uniform vec4 cam; uniform vec2 axe; uniform vec3 soleil; uniform float ombre;
    varying vec3 N, C, V, L; varying float G, A;
    void main() {
      vec3 local = p * .001; L = local;
      #ifdef TROUPEAU
      // allure.x : 0 décor, 1 mouton, 2 patte avant du chien, 3 arrière.
      if (allure.x > .5) {
        bool laine = allure.x < 1.5;
        bool avant = laine ? local.x > 0. : allure.x < 2.5;
        vec2 pas = laine && local.x * local.y < 0. ? pieds.zw : pieds.xy;
        float h = laine ? local.z : local.z + .36;
        float poids = 1. - smoothstep(.055, .34, h);
        float pli = 4. * poids * (1. - poids);
        local.x += poids * pas.x + (avant ? .62 : -.62) * pli * pas.y;
        local.z += poids * (pas.y - allure.y);
        if (laine) local.z += allure.z * smoothstep(.32, .67, local.x) * smoothstep(.3, .45, h);
      }
      #endif
      vec3 q = (M * vec4(local, 1.)).xyz;
      if (ombre > .5) q = vec3(q.xy - soleil.xy / soleil.z * max(q.z, 0.), .02);
      N = mat3(M[0].xyz, M[1].xyz, M[2].xyz) * n; C = c.rgb; A = c.a; G = g;
      float vy = q.y - cam.y, vz = cam.z - q.z, d = vy * axe.x + vz * axe.y;
      V = vec3(cam.x - q.x, -vy, vz);
      gl_Position = vec4(2. * cam.w * (q.x - cam.x), 2. * cam.w * 4. / 3. * (vy * axe.y - vz * axe.x), (d - 45.) / 35. * d, d);
    }`;
  const FRAGMENT = `
    precision highp float;
    uniform vec3 soleil; uniform float ombre, bleu, clair, grain;
    varying vec3 N, C, V, L; varying float G, A;
    /* La matière, calculée au point près : 1 laine, 2 bois, 3 poil, 4 pierre. Sans image à charger. */
    float h3(vec3 q) { q = fract(q * .3183 + .1); q *= 17.; return fract(q.x * q.y * q.z * (q.x + q.y + q.z)); }
    float bruit(vec3 q) { vec3 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), f.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), f.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
    float relief(vec3 q) {
      if (grain < 1.5) { float a = abs(2. * bruit(q * 21.) - 1.), b = abs(2. * bruit(q * 46. + 7.) - 1.); return .68 * sqrt(a) + .32 * b; }
      if (grain < 2.5) { bool montant = min(abs(q.x), abs(q.x - 2.6)) < .095; vec3 s = montant ? vec3(34., 34., 2.2) : vec3(2.2, 34., 34.); return .7 * bruit(q * s) + .3 * bruit(q * s * 2.3 + 3.); }
      if (grain < 3.5) return .6 * bruit(q * vec3(17., 75., 60.)) + .4 * bruit(q * vec3(34., 130., 110.) + 5.);
      return .6 * bruit(q * 9.) + .4 * bruit(q * 38.);
    }
    void main() {
      if (ombre > .5) { gl_FragColor = vec4(.010, .019, .006, 1.) * ombre * .54; return; }
      vec3 c = pow(C, vec3(2.2)), n = normalize(N);
      if (grain > .5) {
        float e = .006, r = relief(L), clarte = dot(c, vec3(.33)), force = grain < 1.5 ? .030 * smoothstep(.10, .30, clarte) : grain < 2.5 ? .0045 : grain < 3.5 ? .006 : .010;
        vec3 pente = vec3(relief(L + vec3(e, 0, 0)), relief(L + vec3(0, e, 0)), relief(L + vec3(0, 0, e))) - r;
        n = normalize(n - (pente - dot(pente, n) * n) * force / e);
        c *= grain < 1.5 ? mix(1., .50 + .66 * r, smoothstep(.10, .30, clarte)) : grain < 2.5 ? .62 + .72 * r : grain < 3.5 ? .68 + .62 * r : .66 + .62 * r;
      }
      vec3 v = normalize(V), h = normalize(soleil + v);
      if (dot(n, v) < 0.) n = -n;
      if (bleu > .5 && c.r > 3. * max(c.g, c.b) && c.r > .1) c = c.r * vec3(.03, .22, .92);
      float jour = max(dot(n, soleil), 0.), ciel = .5 + .5 * n.z, ao = mix(.35, 1., A), k = exp2(3. + G * 6.);
      vec3 l = c * (jour * vec3(1.75, 1.62, 1.45) * mix(.75, 1., A) + ao * mix(vec3(.14, .17, .08), vec3(.38, .46, .58), ciel));
      l += pow(max(dot(n, h), 0.), k) * G * G * 1.6 * step(.001, jour) + G * G * ao * vec3(.62, .80, 1.) * (.13 * max(n.z, 0.) + .22 * pow(1. - max(dot(n, v), 0.), 4.));
      l = l * (2.2 * l + .05) / (l * (2.0 * l + .62) + .14);      // douceur des hautes lumières, comme dans les décors
      l = mix(l, vec3(dot(l, vec3(.3, .55, .15))), .03 + .10 * max(l.r, max(l.g, l.b)));
      gl_FragColor = vec4(pow(l, vec3(1. / 2.1)), 1.) * clair;
    }`;

  /* cam : { x, y, z, vise, focale } de js/champs.js. Rend null si l'appareil n'a pas WebGL. */
  function creer(toile, cam, troupeau = false) {
    const gl = toile.getContext('webgl', { alpha: true, antialias: true, stencil: true, premultipliedAlpha: true });
    if (!gl) return null;
    const D = window.EnginsDonnees, prets = {};
    const compiler = (type, texte) => { const s = gl.createShader(type); gl.shaderSource(s, texte); gl.compileShader(s); return s; };
    /* Préparer la carte graphique peut prendre plus d'une seconde. On lance le travail, puis on revient voir à chaque image : pendant ce temps, l'écran répond.
       attente : images passées sans réponse ; sans l'extension, on ne peut que demander une fois l'écran affiché. */
    const parallele = gl.getExtension('KHR_parallel_shader_compile'); let prog, U, perdu = false, pret = false, attente = 0;
    function preparer() {
      pret = false; attente = 0;
      const sommet = troupeau ? '#define TROUPEAU\nuniform vec3 allure; uniform vec4 pieds;\n' + SOMMET : SOMMET;
      prog = gl.createProgram(); gl.attachShader(prog, compiler(gl.VERTEX_SHADER, sommet)); gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENT));
      ['p', 'n', 'g', 'c'].forEach((n, i) => gl.bindAttribLocation(prog, i, n)); gl.linkProgram(prog);
    }
    function verifier() {
      if (pret) return true;
      if (gl.isContextLost()) return false;
      if (parallele ? !gl.getProgramParameter(prog, parallele.COMPLETION_STATUS_KHR) : ++attente < 4) return false;
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { perdu = true; return false; }
      gl.useProgram(prog); pret = true;
      U = Object.fromEntries(['M', 'cam', 'axe', 'soleil', 'ombre', 'bleu', 'clair', 'grain'].map((n) => [n, gl.getUniformLocation(prog, n)]));
      if (troupeau) { U.allure = gl.getUniformLocation(prog, 'allure'); U.pieds = gl.getUniformLocation(prog, 'pieds'); }
      const l = Math.hypot(cam.vise - cam.y, cam.z); gl.uniform4f(U.cam, cam.x, cam.y, cam.z, cam.focale); gl.uniform2f(U.axe, (cam.vise - cam.y) / l, cam.z / l); gl.uniform3fv(U.soleil, SOLEIL);
      for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
      gl.enable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); return true;
    }
    preparer();
    /* Un téléphone peut reprendre la carte graphique quand le jeu passe en arrière-plan. */
    toile.addEventListener('webglcontextlost', (ev) => { ev.preventDefault(); perdu = true; });
    toile.addEventListener('webglcontextrestored', () => { for (const n of Object.keys(prets)) delete prets[n]; preparer(); perdu = false; });

    const octets = (s) => { const b = atob(s), o = new Uint8Array(b.length); for (let i = 0; i < o.length; i++) o[i] = b.charCodeAt(i); return o; };
    function piece(engin, nom) {
      const cle = engin + '/' + nom; if (prets[cle]) return prets[cle];
      if (!D[engin]) return {};      // ses pièces sont encore en route (js/suite.js)
      const L = {};
      for (const [genre, d] of Object.entries(D[engin].pieces[nom])) {
        const s = gl.createBuffer(), i = gl.createBuffer(), index = octets(d.i);
        gl.bindBuffer(gl.ARRAY_BUFFER, s); gl.bufferData(gl.ARRAY_BUFFER, octets(d.s), gl.STATIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
        L[genre] = { s, i, n: index.length / 2 };
      }
      return (prets[cle] = L);
    }
    function tracer(o, genre) {
      const q = piece(o.engin, o.piece)[genre]; if (!q) return;
      if (troupeau) {
        gl.uniform3f(U.allure, o.allure || 0, o.haut || 0, o.broute || 0);
        if (o.allure) gl.uniform4f(U.pieds, o.pas[0], o.pas[1], o.autre ? o.autre[0] : 0, o.autre ? o.autre[1] : 0);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, q.s); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i);
      gl.vertexAttribPointer(0, 3, gl.SHORT, false, 14, 0); gl.vertexAttribPointer(1, 3, gl.BYTE, true, 14, 6); gl.vertexAttribPointer(2, 1, gl.UNSIGNED_BYTE, true, 14, 9); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 14, 10);
      gl.uniformMatrix4fv(U.M, false, o.M); gl.uniform1f(U.bleu, o.bleu ? 1 : 0); gl.uniform1f(U.grain, GRAIN[o.piece] || (o.engin === 'chien' && o.piece !== 'balle' ? 3 : 0)); gl.drawElements(gl.TRIANGLES, q.n, gl.UNSIGNED_SHORT, 0);
    }
    return {
      get perdu() { return perdu; },
      /* Vrai dès que l'on peut dessiner pour de bon. */
      get pret() { return pret; },
      /* En quittant le lieu, on rend la carte graphique tout de suite : un téléphone n'en prête que quelques-unes. */
      fermer() { const q = gl.getExtension('WEBGL_lose_context'); if (q) q.loseContext(); },
      /* liste : [{ engin, piece, M, bleu }], du sol vers le ciel peu importe : la profondeur s'en charge. */
      dessiner(liste) {
        if (perdu || !verifier()) return;
        gl.viewport(0, 0, toile.width, toile.height); gl.clearColor(0, 0, 0, 0); gl.clearStencil(0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
        /* Les ombres d'abord, une seule fois par point grâce au pochoir. */
        gl.uniform1f(U.ombre, 1); gl.uniform1f(U.clair, 1); gl.disable(gl.DEPTH_TEST); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR);
        for (const o of liste) tracer(o, 'plein');
        gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.uniform1f(U.ombre, 0);
        for (const o of liste) tracer(o, 'plein');
        gl.enable(gl.BLEND); gl.depthMask(false); gl.uniform1f(U.clair, .42);
        for (const o of liste) tracer(o, 'vitre');
        gl.depthMask(true); gl.disable(gl.BLEND);
      },
    };
  }

  /* --- Sans carte graphique ---
     Un dessin simple, fait de boîtes, avec les mêmes places : on voit l'engin, son outil et le sens de la marche. image2 : du sol à l'image (js/champs.js). */
  function croquis(toile, image2, o) {
    const c = toile.getContext('2d'), W = toile.width, H = toile.height; c.clearRect(0, 0, W, H);
    if (!o) return;
    const { m, E, leve, bleu } = o, L = [];
    const boite = (x, y, a, [x0, x1, y0, y1, z0, z1], teinte) => {
      const cs = Math.cos(a), sn = Math.sin(a), pt = (u, v, z) => { const i = image2(x + cs * u - sn * v, y + sn * u + cs * v, z); return [i.x * W, i.y * H]; }, faces = [];
      for (const [u0, v0, u1, v1, nx, ny] of [[x0, y0, x1, y0, 0, -1], [x1, y0, x1, y1, 1, 0], [x1, y1, x0, y1, 0, 1], [x0, y1, x0, y0, -1, 0]]) if (sn * nx + cs * ny < 0) faces.push([[pt(u0, v0, z0), pt(u1, v1, z0), pt(u1, v1, z1), pt(u0, v0, z1)], .72]);
      faces.push([[pt(x0, y0, z1), pt(x1, y0, z1), pt(x1, y1, z1), pt(x0, y1, z1)], 1]);
      L.push({ y: y + sn * (x0 + x1) / 2 + cs * (y0 + y1) / 2, z: z0, faces, teinte });
    };
    const roue = (x, y, a, u, v, r) => boite(x, y, a, [u - r, u + r, v - .28, v + .28, 0, 2 * r], [40, 40, 42]);
    if (E.modele === 'moissonneuse') {
      for (const v of [-1.7, 1.7]) { roue(m.x, m.y, m.a, 0, v, .95); roue(m.x, m.y, m.a, -E.base, v * .8, .6); }
      boite(m.x, m.y, m.a, [-E.base - .8, 1.6, -1.5, 1.5, .8, 2.9], [226, 178, 34]); boite(m.x, m.y, m.a, [.6, 2.1, -1.1, 1.1, 2.4, 4], [70, 90, 100]); boite(m.x, m.y, m.a, [3.2, 4.6, -E.demi, E.demi, .1 + leve * .5, .9 + leve * .5], [200, 50, 30]);
    } else {
      const t = E.outil, x = m.x - Math.cos(m.a) * t.attache, y = m.y - Math.sin(m.a) * t.attache;
      if (t.modele === 'charrue') boite(m.x, m.y, m.a, [-4.4, -1.6, t.decale - t.demi, t.decale + t.demi, .1 + leve * .5, .8 + leve * .5], [60, 90, 150]);
      if (t.modele === 'semoir') boite(x, y, m.b, [-2.4, -.4, -t.demi, t.demi, .4, 1.5], [60, 120, 60]);
      if (t.modele === 'citerne') { for (const v of [-1.1, 1.1]) roue(x, y, m.b, -t.timon, v, .7); boite(x, y, m.b, [-4.9, -.8, -1, 1, .9, 2.6], [150, 185, 195]); boite(x, y, m.b, [-5.1, -4.7, -t.demi, t.demi, .8, 1], [90, 100, 105]); }
      for (const v of [-1.15, 1.15]) { roue(m.x, m.y, m.a, 0, v, 1.05); roue(m.x, m.y, m.a, E.base, v * .85, .65); }
      const teinte = bleu ? [40, 105, 200] : [196, 40, 28]; boite(m.x, m.y, m.a, [.6, E.base + .9, -.62, .62, .8, 1.95], teinte); boite(m.x, m.y, m.a, [-1.1, .9, -.95, .95, 1, 3.1], [80, 100, 110]); boite(m.x, m.y, m.a, [-1.2, 1, -1.05, 1.05, 3.1, 3.35], teinte);
    }
    c.lineJoin = 'round'; c.lineWidth = Math.max(1, W / 900); c.strokeStyle = 'rgba(20,20,20,.55)';
    for (const b of L.sort((a, d) => d.y - a.y || a.z - d.z)) for (const [pts, jour] of b.faces) { c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = `rgb(${b.teinte.map((v) => Math.round(v * jour))})`; c.fill(); c.stroke(); }
  }

  window.Engins3D = { creer, croquis, suite, bouger, grandir, tx, ty, tz };
})();
