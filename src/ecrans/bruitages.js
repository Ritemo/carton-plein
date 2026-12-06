// =====================================================================
// BRUITAGES ENREGISTRÉS (licence CC0) : frappe, touche, applaudissements, cartes, souffle
// Ils remplacent les sons de synthèse quand ils sont prêts ; sinon la synthèse prend le relais.
// =====================================================================
const BR = { buf: {}, debut: {}, charge: false };
function chargerBruitages() {
  if (BR.charge || !Son.ctx || typeof BRUITAGES_DATA === 'undefined') return; BR.charge = true;
  Object.entries(BRUITAGES_DATA).forEach(([nom, url]) => {
    fetch(url).then(r => r.arrayBuffer()).then(a => Son.ctx.decodeAudioData(a)).then(b => {
      // le mp3 commence par un court silence : on part du premier son audible, pour rester synchro avec l'image
      const x = b.getChannelData(0); let i = 0; while (i < x.length && Math.abs(x[i]) < 0.01) i++;
      BR.buf[nom] = b; BR.debut[nom] = Math.max(0, i / b.sampleRate - 0.003);
    }).catch(() => { });
  });
}
function jouerBruitage(nom, v = 1, vitesse = 1, decale = 0) {
  const c = Son.ctx, b = BR.buf[nom]; if (!c || !Son.on || !b) return false;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = vitesse; g.gain.value = v;
  s.connect(g).connect(c.destination); s.start(c.currentTime + decale, BR.debut[nom] || 0); return true;
}
// on branche les bruitages sur les sons existants (même nom, même moment)
(function brancher() {
  const init = Son.init.bind(Son); Son.init = function () { init(); chargerBruitages(); };
  const synth = { frappe: Son.frappe.bind(Son), touche: Son.touche.bind(Son), but: Son.but.bind(Son), arret: Son.arret.bind(Son) };
  Son.frappe = function () { if (!jouerBruitage('frappe', 0.9, 0.92 + Math.random() * 0.1)) synth.frappe(); };
  Son.touche = function () { if (!jouerBruitage('touche', 0.75, 0.95 + Math.random() * 0.15)) synth.touche(); };
  Son.but = function () {
    if (!jouerBruitage('applaudir', 0.6)) return synth.but();
    jouerBruitage('frappeForte', 0.5); [523, 659, 784, 1047].forEach((f, i) => this.ton(f, 0.22, 'square', 0.05, 0.12 * i));
  };
  Son.arret = function () {
    if (!jouerBruitage('frappeForte', 0.8)) return synth.arret();
    jouerBruitage('applaudirPeu', 0.45, 1, 0.08); this.ton(523, 0.12, 'square', 0.05); this.ton(784, 0.2, 'square', 0.05, 0.1);
  };
  Son.carte = function (glisse) { if (!jouerBruitage(glisse ? 'carteGlisse' : 'carteTouche', glisse ? 0.7 : 0.6, 0.95 + Math.random() * 0.1)) this.souffle(0.06, 2600, 0.14, 'highpass'); };
  Son.vent = function () { jouerBruitage('souffleRapide', 0.45); };
})();
