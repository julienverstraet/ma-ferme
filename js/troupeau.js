/* Le chien de berger et les moutons : rien que des calculs, sans affichage (l'écran est dans js/chien.js). Unités : mètres.
   Le pré est un rectangle ; l'enclos est à droite, son portail ouvert est sur le côté gauche. Un mouton s'écarte du chien, reste avec les autres, et entre s'il est poussé vers le portail. */
(function (racine) {
  'use strict';
  const PRE = { x0: -10.8, x1: 1.7, y0: .6, y1: 9.9 }, PARC = { x0: 3.3, x1: 8.8, y0: .9, y1: 9.6 }, PORTAIL = { x: 2.5, y: 5.25, demi: 1.25 };
  const PEUR = 5.2, ALLURE = 2.7, COURSE = 5.4, borner = (v, a, b) => Math.min(b, Math.max(a, v));
  const DEPARTS = [[[-6.5, 7.6]], [[-7.6, 7.4], [-3.4, 8.6], [-8.4, 2.6]], [[-3.0, 1.6], [-8.8, 8.6], [-6.2, 4.4]], [[-9.6, 5.2], [-1.8, 9.0], [-4.8, 1.4]]];
  const PLACES = [[7.6, 7.6], [6.2, 3.0], [8.0, 4.6]];
  const troupeau = (n = 0) => DEPARTS[n === 0 ? 0 : 1 + (n - 1) % (DEPARTS.length - 1)].map(([x, y], i) => ({ i, x, y, a: i * 2 + .4, v: 0, dedans: false, pas: 0 }));
  const angle = (a, b, k) => a + borner(Math.atan2(Math.sin(b - a), Math.cos(b - a)), -k, k);

  // Une foulée avance avec la distance réellement franchie, même contre la clôture.
  function foulee(q, x, y, dt, longueur) {
    const d = Math.hypot(q.x - x, q.y - y);
    q.pas = ((q.pas || 0) + d / longueur) % 1;
    const amplitude = borner(d / Math.max(dt * .65, .0001), 0, 1);
    q.appui = amplitude + ((q.appui || 0) - amplitude) * Math.exp(-18 * dt);
  }
  // En appui, le pied recule de la distance avancée par le corps. Dans l'air,
  // il revient par une courbe dont la vitesse aux extrémités rejoint celle du sol.
  function patte(phase, longueur, hauteur, amplitude) {
    const u = phase % 1, t = Math.max(0, 2 * u - 1);
    const lever = 16 * t * t * (1 - t) * (1 - t);
    return [longueur * amplitude * (.25 - u + t * t * (3 - 2 * t)), hauteur * amplitude * lever];
  }
  const PAS_CHIEN = 1.64, PAS_MOUTON = 1.16;

  /* chien : { x, y, calme } ; calme : assis ou couché, il fait moins peur. */
  function avancer(T, chien, dt) {
    const dehors = T.filter((m) => !m.dedans);
    for (const m of T) {
      let fx = 0, fy = 0;
      if (m.dedans) { const [px, py] = PLACES[m.i], d = Math.hypot(px - m.x, py - m.y); if (d > .3) { fx = (px - m.x) / d * .55; fy = (py - m.y) / d * .55; } }
      else {
        const dx = m.x - chien.x, dy = m.y - chien.y, d = Math.hypot(dx, dy) || .01, r = chien.calme ? 2.2 : PEUR, peur = Math.max(0, 1 - d / r);
        if (peur) {
          fx = dx / d * peur * 1.9; fy = dy / d * peur * 1.9;
          if (dehors.length > 1) { const gx = dehors.reduce((s, q) => s + q.x, 0) / dehors.length - m.x, gy = dehors.reduce((s, q) => s + q.y, 0) / dehors.length - m.y, g = Math.hypot(gx, gy); if (g > .9) { fx += gx / g * .35; fy += gy / g * .35; } }
          /* Près du portail, il voit l'entrée et la choisit, sauf si le chien est devant. */
          const ex = PORTAIL.x + .9 - m.x, ey = PORTAIL.y - m.y, e = Math.hypot(ex, ey); if (e < 5.2 && chien.x < m.x + 1.2) { const k = 1.15 * (1 - e / 7); fx += ex / e * k; fy += ey / e * k; }
          /* Contre une clôture, il longe au lieu de rester bloqué. */
          if (m.x < PRE.x0 + .5 && fx < 0) fy += Math.sign(fy || PORTAIL.y - m.y) * .4; if (m.y > PRE.y1 - .5 && fy > 0) fx += .45; if (m.y < PRE.y0 + .5 && fy < 0) fx += .45;
        }
      }
      for (const q of T) if (q !== m) { const x = m.x - q.x, y = m.y - q.y, d = Math.hypot(x, y) || .01; if (d < 1.7) { fx += x / d * (1.7 - d) * .8; fy += y / d * (1.7 - d) * .8; } }
      const f = Math.hypot(fx, fy), but = f < .06 ? 0 : borner(f, .25, 1) * ALLURE; m.v += borner(but - m.v, -5 * dt, 5 * dt); if (f > .06) m.a = angle(m.a, Math.atan2(fy, fx), 5 * dt);
      if (m.v > .02) {
        const x = m.x, y = m.y, ux = f > .06 ? fx / f : Math.cos(m.a), uy = f > .06 ? fy / f : Math.sin(m.a); m.x += ux * m.v * dt; m.y += uy * m.v * dt;
        if (m.dedans) { m.x = borner(m.x, x < PARC.x0 ? x : PARC.x0, PARC.x1); m.y = borner(m.y, PARC.y0, PARC.y1); }
        else {
          const face = Math.abs(m.y - PORTAIL.y) < PORTAIL.demi; m.x = borner(m.x, PRE.x0, face ? 9 : PRE.x1); m.y = borner(m.y, PRE.y0, PRE.y1);
          if (m.x > PRE.x1) m.y = borner(m.y, PORTAIL.y - PORTAIL.demi, PORTAIL.y + PORTAIL.demi); if (m.x > PORTAIL.x + .5) m.dedans = true;
        }
        foulee(m, x, y, dt, PAS_MOUTON);
      } else foulee(m, m.x, m.y, dt, PAS_MOUTON);
    }
  }
  /* Où le chien doit aller, tout seul, pour ramener le troupeau : derrière le mouton qui s'éloigne, puis derrière le groupe. Il contourne sans foncer dedans. */
  function idee(T, chien) {
    const L = T.filter((m) => !m.dedans); if (!L.length) return null;
    const g = { x: L.reduce((s, m) => s + m.x, 0) / L.length, y: L.reduce((s, m) => s + m.y, 0) / L.length }, loin = L.reduce((a, m) => (Math.hypot(m.x - g.x, m.y - g.y) > Math.hypot(a.x - g.x, a.y - g.y) ? m : a)), groupe = Math.hypot(loin.x - g.x, loin.y - g.y) < 2.4;
    const qui = groupe ? g : loin, vers = groupe ? { x: PORTAIL.x + .6, y: PORTAIL.y } : g, d = Math.hypot(vers.x - qui.x, vers.y - qui.y) || 1, r = groupe ? 2.4 + L.length * .35 : 2.3;
    const but = { x: qui.x - (vers.x - qui.x) / d * r, y: qui.y - (vers.y - qui.y) / d * r }, a = Math.atan2(chien.y - qui.y, chien.x - qui.x), b = Math.atan2(but.y - qui.y, but.x - qui.x), e = Math.atan2(Math.sin(b - a), Math.cos(b - a));
    if (Math.abs(e) > .7) { const large = r + 2.2, sens = Math.sign(e), test = (s) => ({ x: qui.x + Math.cos(a + s * .7) * large, y: qui.y + Math.sin(a + s * .7) * large }), libre = (p) => p.x > PRE.x0 && p.x < PRE.x1 && p.y > PRE.y0 && p.y < PRE.y1, p = test(sens), q = test(-sens); return limiter(!libre(p) && libre(q) && Math.abs(e) > 1.6 ? q : p); }
    return limiter(but);
  }
  const limiter = (p) => ({ x: borner(p.x, PRE.x0, PRE.x1), y: borner(p.y, PRE.y0, PRE.y1) });
  /* Le chien trotte vers son but, tourne en douceur et ralentit en arrivant. Rend vrai quand il y est. */
  function courir(c, but, dt, vite = COURSE) {
    const d = but ? Math.hypot(but.x - c.x, but.y - c.y) : 0, la = !but || d < .25, v = la ? 0 : Math.min(vite, .8 + d * 2.2); c.v += borner(v - c.v, -14 * dt, 9 * dt);
    const x = c.x, y = c.y;
    if (!la) { c.a = angle(c.a, Math.atan2(but.y - c.y, but.x - c.x), 9 * dt); const k = Math.max(.25, Math.cos(Math.atan2(but.y - c.y, but.x - c.x) - c.a)); c.x += Math.cos(c.a) * c.v * k * dt; c.y += Math.sin(c.a) * c.v * k * dt; if (d < .6) { c.x += (but.x - c.x) * Math.min(1, dt * 6); c.y += (but.y - c.y) * Math.min(1, dt * 6); } }
    const p = limiter(c); c.x = p.x; c.y = p.y; foulee(c, x, y, dt, PAS_CHIEN); return la;
  }
  const rentres = (T) => T.filter((m) => m.dedans).length;

  const api = { PRE, PARC, PORTAIL, troupeau, avancer, idee, courir, limiter, rentres, patte, PAS_CHIEN, PAS_MOUTON };
  racine.Troupeau = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
