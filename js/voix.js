/* Voix de synthèse de l'appareil. Rien n'est envoyé par le jeu ; aucune voix n'est fournie avec lui. */
(function () {
  'use strict';
  const synth = window.speechSynthesis;
  let voix = null;

  function choisir() {
    const fr = synth ? synth.getVoices().filter((v) => /^fr([-_]|$)/i.test(v.lang)) : [];
    /* Une voix de l'appareil d'abord : elle marche sans internet, et rien ne sort de l'appareil. */
    const note = (v) => (v.localService ? 2 : 0) + (/^fr[-_]FR/i.test(v.lang) ? 1 : 0);
    voix = fr.sort((a, b) => note(b) - note(a))[0] || null;
  }
  if (synth) {
    choisir();
    if (synth.addEventListener) synth.addEventListener('voiceschanged', choisir);
  }

  window.Voix = {
    /* Certains appareils ne donnent la liste des voix qu'un peu plus tard. */
    disponible() { if (!voix) choisir(); return Boolean(voix); },
    get parle() { return Boolean(synth && synth.speaking); },
    arreter() { if (synth) synth.cancel(); window.Sons.baisser(false); },
    dire(phrase, fini = () => {}) {
      if (!synth) { fini(); return; }
      if (!voix) choisir();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(window.Prononcer(phrase));
      u.lang = 'fr-FR';
      if (voix) u.voice = voix;
      u.rate = 0.9;
      u.onend = u.onerror = () => { window.Sons.baisser(false); fini(); };
      window.Voix.enCours = u;   // garder une référence, sinon « onend » peut ne jamais arriver
      window.Sons.baisser(true);
      synth.speak(u);
    },
  };
})();
