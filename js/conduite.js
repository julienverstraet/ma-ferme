/* La conduite : les roues avant tournent peu à peu, l'engin prend de l'élan, et une remorque suit son tracteur.
   Rien que des calculs, sans affichage. Mètres, secondes et radians ; x vers la droite, y vers le fond. */
(function (racine) {
  'use strict';
  const borner = (v, a, b) => Math.min(b, Math.max(a, v));
  const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  /* E : { base : entre les deux essieux ; braque : angle des roues, au plus ; vite, reculer : m/s ;
           attache : du pont arrière au crochet ; timon : du crochet aux roues de la remorque (0 : outil porté) }
     m : { x, y : milieu de l'essieu qui ne tourne pas ; a : cap ; v : vitesse ; d : angle des roues ; b : cap de la remorque ; elan : accélération ressentie } */
  const nouveau = (x, y, a = 0) => ({ x, y, a, v: 0, d: 0, b: a, elan: 0, route: 0 });

  /* Lâcher le doigt arrête l'engin en moins de 0,4 seconde, sans à-coup. */
  const ELAN = 1.7, FREIN = 10.5;
  /* ordre : { volant : -1 (gauche) à 1 (droite) ; gaz : -1, 0 ou 1 } ; bords : { x0, x1, y0, y1 } */
  function avancer(m, E, ordre, dt, bords, frein = 1) {
    const vise = -borner(ordre.volant, -1, 1) * E.braque, but = ordre.gaz > 0 ? E.vite * frein : ordre.gaz < 0 ? -E.reculer : 0;
    m.d += borner(vise - m.d, -E.braque * 1.9 * dt, E.braque * 1.9 * dt);
    const pas = (Math.abs(but) > Math.abs(m.v) && but * m.v >= 0 ? ELAN : but * m.v > 0 ? 3.2 : FREIN) * dt, avant = m.v;
    m.v += borner(but - m.v, -pas, pas);
    m.elan += ((m.v - avant) / dt - m.elan) * Math.min(1, dt * 6);
    if (Math.abs(m.v) < .01 && !but) { m.v = 0; return m; }
    const tourne = m.v * Math.tan(m.d) / E.base, x = m.x, y = m.y;
    m.a = angle(m.a + tourne * dt); m.x += Math.cos(m.a) * m.v * dt; m.y += Math.sin(m.a) * m.v * dt;
    /* Au bord du terrain, l'engin ralentit et glisse le long de la limite : les roues ne patinent pas, et il peut encore tourner. */
    if (bords && (m.x < bords.x0 || m.x > bords.x1 || m.y < bords.y0 || m.y > bords.y1)) {
      m.x = borner(m.x, bords.x0, bords.x1); m.y = borner(m.y, bords.y0, bords.y1);
      const reel = Math.abs((m.x - x) * Math.cos(m.a) + (m.y - y) * Math.sin(m.a)) / dt;
      m.v = Math.sign(m.v) * Math.max(reel, Math.min(Math.abs(m.v), .9)); m.route += Math.sign(m.v) * reel * dt;
    } else m.route += m.v * dt;
    if (!E.timon) { m.b = m.a; return m; }
    const e = angle(m.a - m.b);
    /* En marche arrière, une vraie remorque part de travers : ici, elle se remet doucement droite. */
    m.b += (m.v >= 0 ? (m.v * Math.sin(e) - E.attache * tourne * Math.cos(e)) / E.timon : e * .8 * -m.v / E.timon) * dt;
    m.b = angle(m.a - borner(angle(m.a - m.b), -1, 1));
    return m;
  }

  /* Roues à tourner pour aller vers un point, comme un conducteur qui regarde où il va : l'essieu suit l'arc de cercle qui passe par ce point.
     Le même arc sert en marche arrière, avec le point derrière l'engin. */
  function versLePoint(m, E, x, y, recule = false) {
    const dx = x - m.x, dy = y - m.y, ecart = angle(Math.atan2(dy, dx) - m.a), face = recule ? Math.abs(ecart) > 1.57 : Math.abs(ecart) < 1.57;
    return borner(-Math.atan2(2 * E.base * (face ? Math.sin(ecart) : Math.sign(ecart) || 1), Math.max(2.5, Math.hypot(dx, dy))) / E.braque, -1, 1);
  }
  /* Roues presque droites : l'engin s'aligne tout seul sur le rang le plus proche. */
  function redresser(m, volant, recule = false) {
    if (Math.abs(volant) > .12) return volant;
    const rang = Math.abs(m.a) < Math.PI / 2 ? 0 : Math.PI, ecart = angle(rang - m.a);
    return Math.abs(ecart) < .3 ? borner(-ecart * 1.6, -.3, .3) * (recule ? -1 : 1) : volant;
  }

  const api = { nouveau, avancer, versLePoint, redresser, angle };
  racine.Conduite = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
