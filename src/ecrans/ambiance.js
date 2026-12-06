// =====================================================================
// AMBIANCE : musique de menu discrète, chants de supporters, logo
// Règles : jamais en match (sauf chants courts), volume bas, deux boucles puis silence,
// et un réglage « Musique » pour la couper.
// =====================================================================
const MUSIQUE_CLE = 'carton-plein-musique';
const Musique = {
  gain: null, timer: null, joue: false, finA: 0, boucles: 0,
  active() { try { return localStorage.getItem(MUSIQUE_CLE) !== 'non'; } catch (e) { return true; } },
  regler(oui) { try { localStorage.setItem(MUSIQUE_CLE, oui ? 'oui' : 'non'); } catch (e) { } if (!oui) this.stop(true); },
  // entrée sur un écran de menu : on lance si rien ne joue et si on n'a pas joué il y a moins de 3 minutes
  entrer() {
    if (!this.active() || !Son.ctx || !Son.on || this.joue || document.body.classList.contains('match')) return;
    if (Date.now() - this.finA < 180000 && this.finA) return;
    this.lancer();
  },
  lancer() {
    const c = Son.ctx; if (!c) return;
    this.gain = c.createGain(); this.gain.gain.value = 0.0001; this.gain.connect(c.destination);
    this.gain.gain.linearRampToValueAtTime(0.13, c.currentTime + 2.5);
    this.joue = true; this.boucles = 0; this.boucle(c.currentTime + 0.1);
  },
  // une boucle de 8 mesures (environ 16 s) : accords doux, basse, petite mélodie pincée
  boucle(t0) {
    const c = Son.ctx, g = this.gain; if (!c || !g || !this.joue) return;
    const temps = 0.5; // 120 bpm
    const grille = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]; // Do7M, la-7, Fa7M, Sol
    const melo = [72, 74, 76, 79, 76, 74, 72, 69, 71, 72, 74, 72, 69, 67, 69, 71];
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    const note = (m, t, d, type, v, att = 0.02) => { const o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.value = hz(m); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(v, t + att); e.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(e).connect(g); o.start(t); o.stop(t + d + 0.05); };
    for (let mes = 0; mes < 8; mes++) {
      const acc = grille[mes % 4], t = t0 + mes * 4 * temps;
      acc.forEach(m => note(m, t, 4 * temps * 0.95, 'sine', 0.05, 0.25));
      note(acc[0] - 12, t, temps * 1.6, 'triangle', 0.09); note(acc[0] - 12, t + 2 * temps, temps * 1.4, 'triangle', 0.07);
      if (mes >= 2) [0, 1].forEach(k => note(melo[(mes * 2 + k) % melo.length], t + (k * 2 + 1) * temps, temps * 1.2, 'triangle', 0.035));
    }
    const fin = t0 + 8 * 4 * temps;
    this.boucles++;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (!this.joue) return; if (this.boucles >= 2) this.stop(); else this.boucle(fin); }, (fin - c.currentTime - 0.3) * 1000);
  },
  stop(vite) {
    clearTimeout(this.timer); if (!this.joue) return;
    this.joue = false; this.finA = Date.now();
    const c = Son.ctx, g = this.gain; if (!c || !g) return;
    g.gain.cancelScheduledValues(c.currentTime); g.gain.setValueAtTime(g.gain.value, c.currentTime); g.gain.linearRampToValueAtTime(0.0001, c.currentTime + (vite ? 0.4 : 3));
    setTimeout(() => { try { g.disconnect(); } catch (e) { } }, vite ? 600 : 3300);
  }
};

// chant de supporters : « Al-lez ! » sur deux notes puis trois clappements, court (environ 2 s)
function chantSupporters(force = 1) {
  if (!Son.ctx || !Son.on || REDUIT) return;
  const c = Son.ctx, t0 = c.currentTime + 0.05;
  const voix = (t, d, f1, f2, v) => {
    // une foule qui chante : bruit filtré sur deux formants de voyelle
    [f1, f2].forEach((f, i) => { const s = Son.bruit(d), fi = c.createBiquadFilter(), g = c.createGain(); fi.type = 'bandpass'; fi.frequency.value = f; fi.Q.value = 6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * (i ? 0.6 : 1) * force, t + 0.06); g.gain.setValueAtTime(v * (i ? 0.6 : 1) * force, t + d * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(fi).connect(g).connect(c.destination); s.start(t); s.stop(t + d + 0.05); });
  };
  const clap = t => { const s = Son.bruit(0.08), fi = c.createBiquadFilter(), g = c.createGain(); fi.type = 'highpass'; fi.frequency.value = 1400; g.gain.setValueAtTime(0.3 * force, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.08); s.connect(fi).connect(g).connect(c.destination); s.start(t); s.stop(t + 0.1); };
  voix(t0, 0.32, 700, 1150, 0.5); voix(t0 + 0.36, 0.5, 520, 1800, 0.55); // « Al-lez »
  [0.95, 1.2, 1.45].forEach(d => clap(t0 + d));
}

// logo Carton Plein : une carte inclinée, un ballon, le mot-symbole
function logoSVG(w = 260) {
  return `<svg viewBox="0 0 270 150" width="${w}" class="logo-svg" role="img" aria-label="Carton Plein">
    <defs><linearGradient id="lgCarte" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#f4a700"/></linearGradient>
    <linearGradient id="lgCarte2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff7a6a"/><stop offset="1" stop-color="#d7261f"/></linearGradient></defs>
    <g transform="translate(40 76) rotate(-14)"><rect x="-26" y="-36" width="52" height="72" rx="8" fill="url(#lgCarte2)" stroke="#000" stroke-width="4"/></g>
    <g transform="translate(58 72) rotate(8)"><rect x="-26" y="-36" width="52" height="72" rx="8" fill="url(#lgCarte)" stroke="#000" stroke-width="4"/>
      <circle cx="0" cy="0" r="17" fill="#fff" stroke="#000" stroke-width="3"/><path d="M0 -7 l6.6 4.8 -2.5 7.8 h-8.2 l-2.5 -7.8z" fill="#000"/><path d="M0 -7 V-17 M6.6 -2.2 L16 -5 M4.1 5.6 L10 13.5 M-4.1 5.6 L-10 13.5 M-6.6 -2.2 L-16 -5" stroke="#000" stroke-width="2"/></g>
    <text x="98" y="68" font-size="40" textLength="160" lengthAdjust="spacingAndGlyphs" font-weight="900" fill="#ffd23f" stroke="#000" stroke-width="7" paint-order="stroke" font-family="inherit" letter-spacing="-1">CARTON</text>
    <text x="100" y="112" font-size="40" textLength="118" lengthAdjust="spacingAndGlyphs" font-weight="900" fill="#fff" stroke="#000" stroke-width="7" paint-order="stroke" font-family="inherit" letter-spacing="-1">PLEIN</text>
    <path d="M100 122 q60 10 150 -4" stroke="#ffd23f" stroke-width="5" fill="none" stroke-linecap="round"/>
  </svg>`;
}

// compteur d'images par seconde (réglage) : moyenne sur une seconde et pire image, pour juger la fluidité réelle
const Fps = {
  el: null, raf: 0,
  actif() { try { return localStorage.getItem('carton-plein-fps') === '1'; } catch (e) { return false; } },
  basculer() { const on = !this.actif(); try { localStorage.setItem('carton-plein-fps', on ? '1' : '0'); } catch (e) { } on ? this.lancer() : this.stop(); },
  lancer() {
    if (this.raf) return;
    this.el = document.createElement('div'); this.el.className = 'fps'; document.body.appendChild(this.el);
    let n = 0, t0 = performance.now(), last = t0, pire = 0;
    const pas = now => { n++; pire = Math.max(pire, now - last); last = now;
      if (now - t0 >= 1000) { const f = Math.round(n * 1000 / (now - t0)); this.el.textContent = `${f} i/s · pire ${Math.round(pire)} ms`; this.el.className = 'fps ' + (f >= 55 ? 'ok' : f >= 40 ? 'moyen' : 'bas'); n = 0; t0 = now; pire = 0; }
      this.raf = requestAnimationFrame(pas); };
    this.raf = requestAnimationFrame(pas);
  },
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; if (this.el) this.el.remove(); this.el = null; }
};
if (Fps.actif()) (document.readyState !== 'loading' ? Fps.lancer() : document.addEventListener('DOMContentLoaded', () => Fps.lancer()));
