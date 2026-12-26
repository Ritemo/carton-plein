// =====================================================================
// L'ACTION EN IMAGES : le match vu d'en haut, comme à la télé
// =====================================================================
// Chaque carte jouée devient un geste : passe, course, dribble, centre, tête, frappe ;
// en défense : marquage, interception, tacle, parade.
// Règles de finition :
// - le ballon va toujours vers un joueur (coéquipier, adversaire, gardien) ou dans le filet ;
// - les points, le son et l'effet visuel tombent au contact du ballon ;
// - le tir final part avec le résultat ; le son du but arrive quand le ballon touche le filet ;
// - une caméra suit le ballon et se rapproche du but au moment du tir (ralenti).
// Le terrain est dessiné à la verticale (on attaque vers le haut). Les gestes raisonnent
// en coordonnées « terrain » : x de 0 (notre but) à 300 (le leur), y de 0 à 100 (largeur).
const ORDRE_GESTE = { passe: 0, course: 1, dribble: 1, centre: 2, tete: 3, frappe: 3, marquage: 0, interception: 1, tacle: 2, gardien: 3 };
const NS = 'http://www.w3.org/2000/svg';
let SCENE = null;
// Rythme : LENT multiplie toutes les durées. Toucher l'écran accélère sans à-coup.
let LENT = 1.5;
const LENT_NORMAL = 1.5, LENT_RAPIDE = 0.55;
const plusTard = (f, ms) => setTimeout(f, ms * LENT); // compatibilité

function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v)); if (parent) parent.appendChild(e); return e; }
const proj = (x, y) => [y * 1.9, 300 - x];
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const hasardFx = (a, b) => a + Math.random() * (b - a);

// ---------- horloge d'animation : une seule boucle, accélérable ----------
const ANIM = { tw: new Set(), continu: new Set(), raf: 0, last: 0 };
function boucleAnim(now) {
  const brut = Math.min(50, now - ANIM.last), dt = brut / (LENT * (ANIM.ralenti || 1)); ANIM.last = now;
  ANIM.tw.forEach(tw => { tw.t += tw.reel ? brut : dt; const u = Math.min(1, tw.t / tw.d); tw.step(u); if (u >= 1) { ANIM.tw.delete(tw); tw.res(); } });
  ANIM.continu.forEach(f => f(dt, brut));
  ANIM.raf = ANIM.tw.size || ANIM.continu.size ? requestAnimationFrame(boucleAnim) : 0;
}
function demarrerAnim() { if (!ANIM.raf) { ANIM.last = performance.now(); ANIM.raf = requestAnimationFrame(boucleAnim); } }
function tween(d, step, reel) { return new Promise(res => { ANIM.tw.add({ t: 0, d: Math.max(1, d), step, res, reel }); demarrerAnim(); }); }
function finirAnims() { ANIM.tw.forEach(tw => { try { tw.step(1); } catch (e) { } tw.res(); }); ANIM.tw.clear(); ANIM.continu.clear(); if (ANIM.raf) cancelAnimationFrame(ANIM.raf); ANIM.raf = 0; }
const attendre = d => tween(d, () => { });
const doux = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const frappe = u => 1 - Math.pow(1 - u, 2.2);
// au contact : le son part maintenant, et l'image attend le temps que le son sorte du haut-parleur
async function contact(fn) { fn(); const l = Son.latence() * 1000; if (l > 15) await sleep(l); }

// ---------- objets du terrain ----------
function poser(o, x, y, pousse) {
  const dx = x - o.x, dy = y - o.y; o.x = x; o.y = y;
  const [sx, sy] = proj(x, y); o.g.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
  if (o.tag) o.tag.setAttribute('transform', `translate(${sx.toFixed(1)},${(sy - 16).toFixed(1)})`);
  const d = Math.hypot(dx, dy * 1.9);
  if (o.joueur && d > 0.05 && !pousse) {
    // il se tourne en douceur vers sa course, et ses jambes et ses bras battent la mesure
    const cible = Math.atan2(-dx, dy * 1.9) * 180 / Math.PI; let dA = ((cible - o.ang + 540) % 360) - 180;
    o.ang += dA * Math.min(1, 0.35 + d * 0.08); o.vit = (o.vit || 0) * 0.7 + d * 0.3;
    const et = Math.min(0.14, o.vit * 0.05); // étirement de course
    if (!o.plonge && !o.spin) o.corps.setAttribute('transform', `rotate(${o.ang.toFixed(0)}) scale(${(1 - et * 0.5).toFixed(3)},${(1 + et).toFixed(3)})`);
    o.phase = (o.phase || 0) + d * 0.55; o.tPose = performance.now(); o.repos = false; membres(o, Math.sin(o.phase));
  }
  if (o.motif && d > 0.02) { o.rot = (o.rot || 0) + d * 22; o.motif.setAttribute('transform', `rotate(${(o.rot % 360).toFixed(0)})`); }
}
function membres(o, k) {
  const [jg, jd, bg, bd] = o.membres;
  jg.setAttribute('transform', `translate(${(2.4 * k).toFixed(2)},0)`); jd.setAttribute('transform', `translate(${(-2.4 * k).toFixed(2)},0)`);
  bg.setAttribute('transform', `translate(${(-1.5 * k).toFixed(2)},0)`); bd.setAttribute('transform', `translate(${(1.5 * k).toFixed(2)},0)`);
}
// gestes du corps : jambe de frappe tendue, glissade (les deux jambes en avant)
function poseFrappe(o, d = 220) { if (!o || !o.membres) return Promise.resolve(); return tween(d, u => { const k = u < 0.4 ? -1.2 * (u / 0.4) : -1.2 + 3.2 * ((u - 0.4) / 0.6); const [jg] = o.membres; jg.setAttribute('transform', `translate(${(2.4 * k).toFixed(2)},0)`); }); }
function poseGlissade(o, d = 300) { if (!o || !o.membres) return Promise.resolve(); return tween(d, u => { const k = Math.sin(Math.min(1, u * 1.4) * Math.PI / 2) * 1.8; const [jg, jd] = o.membres; jg.setAttribute('transform', `translate(${(2.4 * k).toFixed(2)},0)`); jd.setAttribute('transform', `translate(${(1.6 * k).toFixed(2)},0)`); }); }
const ecran = o => proj(o.x, o.y);
// un objet en mouvement commandé est « occupé » : l'ambiance ne le déplace pas ; à l'arrivée, c'est sa nouvelle place
function aller(o, x, y, d, e) {
  const x0 = o.x, y0 = o.y; e = e || doux; o.occ = (o.occ || 0) + 1;
  return tween(d, u => { const k = e(u); poser(o, x0 + (x - x0) * k, y0 + (y - y0) * k); }).then(() => { o.occ--; if (o.ancre) { o.ancre.x = o.x; o.ancre.y = o.y; } });
}
// plongeon du gardien : il s'étire sur le côté
function plongerGardien(o, x, y, d) {
  o.plonge = true;
  return Promise.all([aller(o, x, y, d, frappe), tween(d, u => o.saut.setAttribute('transform', `scale(${(1 + 0.45 * Math.sin(Math.PI * Math.min(1, u * 1.3))).toFixed(3)},${(1 - 0.12 * Math.sin(Math.PI * u)).toFixed(3)})`))]);
}
// le son part quand le ballon arrive à l'œil (92 % du trajet), en avance de la latence du haut-parleur
function allerSon(o, x, y, d, e, fn) {
  e = e || doux; let uc = 1; for (let u = 0; u <= 1; u += 0.01) if (e(u) >= 0.92) { uc = u; break; }
  const x0 = o.x, y0 = o.y; let fait = false;
  return tween(d, u => {
    const k = e(u); poser(o, x0 + (x - x0) * k, y0 + (y - y0) * k);
    if (!fait && u >= uc - Son.latence() * 1000 / (d * LENT)) { fait = true; fn(); }
  }).then(() => { if (!fait) fn(); });
}
// course en arc (bend : écart du sommet de la courbe, en unités de terrain) : plus naturel qu'une ligne droite
function courbe(o, x, y, d, bend, e) {
  const x0 = o.x, y0 = o.y, dx = x - x0, dy = y - y0, l = Math.hypot(dx, dy) || 1, cx = (x0 + x) / 2 - dy / l * bend, cy = (y0 + y) / 2 + dx / l * bend;
  e = e || doux; o.occ = (o.occ || 0) + 1;
  return tween(d, u => { const k = e(u), a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k; poser(o, a * x0 + b * cx + c * x, a * y0 + b * cy + c * y); })
    .then(() => { o.occ--; if (o.ancre) { o.ancre.x = o.x; o.ancre.y = o.y; } });
}
// durée d'un déplacement à vitesse de course constante (les joueurs ne se téléportent plus sur les longues distances)
const tempsCourse = (o, x, y, v = 0.085, min = 260, max = 900) => borne(Math.hypot(x - o.x, (y - o.y) * 1.9) / v, min, max);
const unDe = L => L[Math.floor(Math.random() * L.length)];
// en attaque on avance toujours : x plus grand (vers le but adverse), jamais vers l'arrière
const avant = (x, d, max = 266) => Math.max(x, Math.min(x + d, max));
// le défenseur adverse le plus proche devant le porteur (sinon le plus proche tout court)
const defDevant = (sc, o) => { const L = sc.eux.def.filter(d => d.x > o.x + 4); return plusProche(L.length ? L : sc.eux.def, o); };
function hauteur(b, h) { b.h = h; b.corps.setAttribute('transform', `translate(0,${(-h).toFixed(2)}) scale(${(1 + h * 0.05).toFixed(3)})`); b.ombre.setAttribute('opacity', Math.max(0.12, 0.42 - h * 0.025).toFixed(2)); }
function lober(b, x, y, d, h) { const x0 = b.x, y0 = b.y; return tween(d, u => { const k = doux(u); poser(b, x0 + (x - x0) * k, y0 + (y - y0) * k); hauteur(b, 4 * u * (1 - u) * h); }); }
function sauter(o, d) { return tween(d || 260, u => o.saut.setAttribute('transform', `scale(${(1 + 0.35 * Math.sin(Math.PI * u)).toFixed(3)})`)); }
function vaciller(o, d) { const x0 = o.x, y0 = o.y; return tween(d || 300, u => poser(o, x0 + Math.sin(u * Math.PI * 5) * 2 * (1 - u), y0)); }

// ---------- couleurs ----------
const rgbDe = h => { const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(h || ''); return m ? m.slice(1).map(x => parseInt(x, 16)) : [128, 128, 128]; };
const ecart = (a, b) => { const x = rgbDe(a), y = rgbDe(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
const clair = h => { const [r, g, b] = rgbDe(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6; };
// maillot adverse : sa couleur, sinon sa deuxième, sinon rouge ou noir, jamais confondu avec le mien
function maillotAdverse(moi, eq) {
  for (const c of [eq.c1, eq.c2, '#c62828', '#1b1f2a']) if (c && ecart(c, moi) > 150 && ecart(c, '#ffffff') > 120) return c; // jamais blanc : c'est la couleur du ballon
  return '#1b1f2a';
}

// ---------- décor ----------
function dessinerTerrain(cam, c1, c2) {
  const defs = el('defs', {}, cam);
  defs.innerHTML = `<radialGradient id="taLum" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".10"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>
    <pattern id="taFilet" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0H3M0 0V3" stroke="rgba(255,255,255,.55)" stroke-width=".45" fill="none"/></pattern>`;
  // tribunes et public aux couleurs du club qui reçoit
  el('rect', { x: -60, y: -60, width: 310, height: 420, fill: '#1a1238' }, cam);
  const foule = el('g', { class: 'ta-foule' }, cam), coul = [c1, c1, c1, c2, c2, '#f1f1f1', '#3a3560', '#5b4f8a'];
  const point = (x, y) => el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 1.9, fill: coul[Math.floor(Math.random() * coul.length)] }, foule);
  for (let r = 0; r < 3; r++) {
    for (let y = -36; y <= 336; y += 5.5) { point(-14 - r * 6 + hasardFx(-0.6, 0.6), y); point(204 + r * 6 + hasardFx(-0.6, 0.6), y); }
    for (let x = -8; x <= 198; x += 5.5) { point(x, -18 - r * 6 + hasardFx(-0.6, 0.6)); point(x, 318 + r * 6 + hasardFx(-0.6, 0.6)); }
  }
  el('rect', { x: -7, y: -9, width: 204, height: 318, rx: 3, fill: '#267a3c' }, cam);
  // pelouse tondue en bandes
  for (let i = 0; i < 12; i++) el('rect', { x: 0, y: i * 25, width: 190, height: 25, fill: i % 2 ? '#2e9a4b' : '#33a552' }, cam);
  el('rect', { x: 0, y: 0, width: 190, height: 300, fill: 'url(#taLum)' }, cam);
  const L = el('g', { fill: 'none', stroke: 'rgba(255,255,255,.85)', 'stroke-width': 0.9 }, cam);
  el('rect', { x: 1, y: 1, width: 188, height: 298 }, L);
  el('line', { x1: 1, y1: 150, x2: 189, y2: 150 }, L); el('circle', { cx: 95, cy: 150, r: 24 }, L);
  el('circle', { cx: 95, cy: 150, r: 1.2, fill: 'rgba(255,255,255,.85)' }, L);
  el('rect', { x: 38, y: 1, width: 114, height: 44 }, L); el('rect', { x: 66, y: 1, width: 58, height: 15 }, L);
  el('circle', { cx: 95, cy: 32, r: 1, fill: 'rgba(255,255,255,.85)' }, L); el('path', { d: 'M 77.3 45 A 22 22 0 0 0 112.7 45' }, L);
  el('rect', { x: 38, y: 255, width: 114, height: 44 }, L); el('rect', { x: 66, y: 284, width: 58, height: 15 }, L);
  el('circle', { cx: 95, cy: 268, r: 1, fill: 'rgba(255,255,255,.85)' }, L); el('path', { d: 'M 77.3 255 A 22 22 0 0 1 112.7 255' }, L);
  ['M1 5 A4 4 0 0 0 5 1', 'M185 1 A4 4 0 0 0 189 5', 'M1 295 A4 4 0 0 1 5 299', 'M185 299 A4 4 0 0 1 189 295'].forEach(d => el('path', { d }, L));
  // les buts, avec un filet qui peut se gonfler
  const but = (haut) => {
    const g = el('g', { transform: `translate(95,${haut ? 0 : 300})` }, cam), filet = el('g', {}, g), s = haut ? -1 : 1;
    el('rect', { x: -17, y: haut ? -9 : 0, width: 34, height: 9, fill: 'url(#taFilet)', stroke: 'rgba(255,255,255,.7)', 'stroke-width': 0.5 }, filet);
    el('path', { d: `M-17 0 V${9 * s} H17 V0`, fill: 'none', stroke: '#fff', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }, g);
    return filet;
  };
  return { filetHaut: but(true), filetBas: but(false), foule };
}
// météo par-dessus la caméra
function meteoScene(racine, met) {
  const g = el('g', { class: 'ta-meteo', 'pointer-events': 'none' }, racine), parts = [];
  if (met === 'nocturne') {
    g.innerHTML = `<defs><radialGradient id="taSpot"><stop offset="0" stop-color="#fff7c2" stop-opacity=".45"/><stop offset="1" stop-color="#fff7c2" stop-opacity="0"/></radialGradient></defs>`;
    // v89 : plus de voile sombre sur le terrain (il ne couvrait qu'une partie de l'image quand la caméra bougeait) : juste la lumière des projecteurs
    [[0, 0], [190, 0], [0, 300], [190, 300]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 120, fill: 'url(#taSpot)', opacity: 0.6 }, g));
    return null;
  }
  if (met === 'soleil') return null;
  const n = { pluie: 38, neige: 42, vent: 9 }[met] || 0;
  for (let i = 0; i < n; i++) {
    const p = { x: hasardFx(-20, 200), y: hasardFx(-10, 310), v: hasardFx(0.8, 1.2) };
    p.e = met === 'pluie' ? el('line', { x1: 0, y1: 0, x2: -2, y2: 7, stroke: 'rgba(200,225,255,.55)', 'stroke-width': 0.7 }, g)
      : met === 'neige' ? el('circle', { r: hasardFx(0.7, 1.6), fill: '#fff', opacity: 0.85 }, g)
        : el('line', { x1: 0, y1: 0, x2: 16, y2: 0, stroke: 'rgba(255,255,255,.28)', 'stroke-width': 0.8, 'stroke-linecap': 'round' }, g);
    parts.push(p);
  }
  return (dt, brut) => parts.forEach(p => {
    if (met === 'pluie') { p.y += brut * 0.42 * p.v; p.x -= brut * 0.11 * p.v; }
    else if (met === 'neige') { p.y += brut * 0.035 * p.v; p.x += Math.sin((p.y + p.v * 50) / 18) * 0.15; }
    else { p.x += brut * 0.3 * p.v; }
    if (p.y > 310) { p.y = -10; p.x = hasardFx(-20, 210); } if (p.x > 215) { p.x = -20; p.y = hasardFx(0, 300); } if (p.x < -25) p.x = 210;
    p.e.setAttribute('transform', `translate(${p.x.toFixed(1)},${p.y.toFixed(1)})`);
  });
}

// ---------- effets ----------
function fxAnneau(sc, sx, sy, coul) {
  const c = el('circle', { cx: sx, cy: sy, r: 3, fill: 'none', stroke: coul || '#ffd23f', 'stroke-width': 1.6 }, sc.fx);
  tween(420, u => { c.setAttribute('r', (3 + 13 * frappe(u)).toFixed(1)); c.setAttribute('opacity', (1 - u).toFixed(2)); }, true).then(() => c.remove());
}
function fxPoints(sc, sx, sy, txt) {
  const t = el('text', { x: sx, y: sy - 12, class: 'fx-pts' }, sc.fx); t.textContent = txt;
  tween(1000, u => { t.setAttribute('y', (sy - 12 - 20 * frappe(u)).toFixed(1)); t.setAttribute('opacity', (u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4).toFixed(2)); }, true).then(() => t.remove());
}
function fxPoussiere(sc, sx, sy) {
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * Math.PI * 2, d = hasardFx(6, 13), c = el('circle', { cx: sx, cy: sy, r: hasardFx(0.8, 1.6), fill: i % 2 ? '#e9e2c9' : '#a8d5a0' }, sc.fx);
    tween(460, u => { const k = frappe(u); c.setAttribute('cx', (sx + Math.cos(a) * d * k).toFixed(1)); c.setAttribute('cy', (sy + Math.sin(a) * d * k).toFixed(1)); c.setAttribute('opacity', (1 - u).toFixed(2)); }, true).then(() => c.remove());
  }
}
function fxTrace(sc, a, b) {
  const l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#fff', 'stroke-width': 1, 'stroke-dasharray': '2 3', 'stroke-linecap': 'round' }, sc.fxSous);
  tween(900, u => l.setAttribute('opacity', (0.7 * (1 - u)).toFixed(2)), true).then(() => l.remove());
}
function fxEtincelle(sc, sx, sy) {
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, l = el('line', { stroke: '#fff7c2', 'stroke-width': 1.3, 'stroke-linecap': 'round' }, sc.fx);
    tween(380, u => { const r1 = 4 + 8 * u, r2 = 6 + 12 * u; l.setAttribute('x1', sx + Math.cos(a) * r1); l.setAttribute('y1', sy + Math.sin(a) * r1); l.setAttribute('x2', sx + Math.cos(a) * r2); l.setAttribute('y2', sy + Math.sin(a) * r2); l.setAttribute('opacity', 1 - u); }, true).then(() => l.remove());
  }
}
function fxConfettis(sc, sx, sy, cols) {
  for (let i = 0; i < 46; i++) {
    const r = el('rect', { width: 2.4, height: 1.4, fill: cols[i % cols.length] }, sc.fx), vx = hasardFx(-38, 38), vy = hasardFx(-30, 8), rot = hasardFx(-720, 720);
    tween(1700, u => { const x = sx + vx * u, y = sy + vy * u + 70 * u * u; r.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${(rot * u).toFixed(0)})`); r.setAttribute('opacity', (1 - u * u).toFixed(2)); }, true).then(() => r.remove());
  }
}
function fxDrapeau(sc, x, y) {
  // le juge de touche, sur la ligne, lève son drapeau (rouge et jaune) au niveau du hors-jeu
  const [sx, sy] = proj(x, y < 50 ? -3 : 103), g = el('g', { transform: `translate(${sx.toFixed(1)},${sy.toFixed(1)})` }, sc.fx);
  el('circle', { r: 2.6, fill: '#222' }, g); el('line', { x1: 0, y1: 0, x2: 0, y2: -2, stroke: '#ddd', 'stroke-width': 0.8 }, g);
  const dr = el('g', {}, g); el('rect', { x: 0, y: -11, width: 6, height: 4.4, fill: '#ffd23f' }, dr); el('rect', { x: 0, y: -11, width: 3, height: 2.2, fill: '#e53935' }, dr); el('rect', { x: 3, y: -8.8, width: 3, height: 2.2, fill: '#e53935' }, dr); el('line', { x1: 0, y1: 0, x2: 0, y2: -11, stroke: '#fff', 'stroke-width': 0.7 }, dr);
  tween(260, u => dr.setAttribute('transform', `rotate(${(90 - 90 * u).toFixed(0)})`), true).then(() => tween(900, u => dr.setAttribute('transform', `rotate(${(Math.sin(u * Math.PI * 6) * 14).toFixed(0)})`), true)).then(() => setTimeout(() => g.remove(), 900));
}
function fxFilet(filet) { return tween(520, u => filet.setAttribute('transform', `scale(1,${(1 + 0.6 * Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u * 0.6)).toFixed(3)})`), true); }
function fxFoule(sc) { return tween(1500, u => sc.foule.setAttribute('transform', `translate(0,${(-1.6 * Math.abs(Math.sin(u * Math.PI * 6)) * (1 - u)).toFixed(2)})`), true); }
function banniere(sc, txt, cls, sous) {
  const b = document.createElement('div'); b.className = 'ap-ban lil ' + (cls || ''); b.textContent = txt;
  if (sous) { const s = document.createElement('small'); s.textContent = sous; b.appendChild(s); }
  sc.ov.querySelector('.ap-terrain').appendChild(b); setTimeout(() => b.remove(), 1900);
}
function eclair(sc) { const f = document.createElement('div'); f.className = 'ap-eclair'; sc.ov.querySelector('.ap-terrain').appendChild(f); setTimeout(() => f.remove(), 500); }

// ---------- commentaire ----------
const COMM = {
  passe: ['{n} trouve {m}', '{n} glisse le ballon à {m}', 'Passe propre de {n} pour {m}', '{n} lance {m}'],
  passeVa: ['{n} joue en appui et repart', 'Passe et va de {n}'],
  uneDeux: ['Une-deux pour {n} !', '{n} combine et file'],
  course: ['{n} s’envole balle au pied', '{n} prend le couloir', 'Accélération de {n}'],
  longue: ['{n} traverse le terrain !', 'Quelle chevauchée de {n} !'],
  dribble: ['{n} efface son vis-à-vis', 'Crochet de {n} !', '{n} élimine son défenseur'],
  double: ['{n} en dribble deux !', 'Double crochet de {n} !'],
  centre: ['Centre de {n}…', '{n} déborde et centre', 'Ballon brossé de {n}'],
  tete: ['{n} s’élève…', '{n} attaque le ballon de la tête'],
  frappe: ['{n} arme sa frappe…', '{n} se met en position de tir', '{n} ajuste…'],
  contre: ['Frappe de {n}, contrée !', '{n} tente, ça rebondit'],
  talon: ['Talonnade de {n} pour {m} !', '{n} décale du talon', 'Une touche de balle, et {m} file'],
  volee: ['Reprise de volée de {n} !', '{n} la reprend du plat du pied', 'Volée de {n} !'],
  plongeante: ['Tête plongeante de {n} !', '{n} se jette !'],
  feinteTir: ['{n} feinte la frappe…', 'Crochet de {n} avant de tirer'],
  epaule: ['Duel épaule contre épaule pour {n}', '{n} met le corps'],
  debordement: ['{n} déborde le long de la ligne !', '{n} prend le couloir et file', 'Débordement de {n}'],
  loin: ['{n} tente sa chance de loin !', 'Frappe lointaine de {n} !', '{n} arme de 25 mètres'],
  enroule: ['{n} enroule sa frappe !', 'Frappe brossée de {n}', '{n} ouvre le pied'],
  pique: ['{n} tente le piqué !', 'Petite balle piquée de {n}', '{n} lobe le gardien !'],
  ciseau: ['Ciseau retourné de {n} !', '{n} tente l’acrobatie !', 'Retourné de {n} !'],
  culotte: ['{n} lui colle aux basques', 'Marquage à la culotte de {n}', '{n} ne le lâche pas d’une semelle'],
  anticipation: ['{n} a tout lu !', 'Anticipation parfaite de {n}', '{n} coupe la trajectoire'],
  controle: ['Contrôle orienté de {n}', '{n} se retourne d’un contrôle', '{n} amortit et pivote'],
  claquette: ['Claquette de {n} !', '{n} détourne du bout des doigts !', 'Envolée de {n} !'],
  poingsRate: ['{n} boxe… mais pas assez loin !', 'Sortie aux poings de {n}, le ballon retombe devant le but'],
  relance: ['{n} récupère et relance', 'Récupération de {n}, relance immédiate'],
  passeProf: ['{n} glisse en profondeur pour {m}', 'Ballon dans la course de {m}', 'Ouverture de {n} !'],
  passeLongue: ['Transversale de {n} vers {m}', 'Longue passe de {n}', 'Changement d’aile de {n}'],
  diagonale: ['{n} repique dans l’axe', '{n} rentre intérieur'],
  petitPont: ['Petit pont de {n} !', '{n} passe entre les jambes !'],
  roulette: ['Roulette de {n} !', '{n} tourne autour de son défenseur'],
  centreTendu: ['Centre tendu de {n}', '{n} rabat fort devant le but'],
  retrait: ['{n} va au bout et met en retrait', 'Retrait de {n}'],
  passeAdv: ['Ils font tourner', 'Le porteur décale'],
  tacleDebout: ['{n} met le pied', '{n} gêne sans se jeter'],
  intercTete: ['{n} coupe de la tête !', 'Jaillissement de {n}'],
  sortie: ['{n} sort à sa rencontre !', 'Sortie de {n}'],
  marquage: ['{n} colle son attaquant', '{n} ne lâche pas son homme'],
  interception: ['{n} coupe la trajectoire !', 'Interception de {n} !'],
  tacle: ['Tacle de {n} !', '{n} glisse et gêne le porteur'],
  gardien: ['{n} se place sur sa ligne', '{n} est prêt'],
  doubleParade: ['{n} est sur tous les ballons', '{n} se démultiplie'],
  // v86 : nouveaux gestes
  uneDeuxVrai: ['Une-deux entre {n} et {m} !', '{n} joue en remise avec {m} et file', 'Une-deux express de {n} !'],
  reprise: ['Reprise de volée de {n} !', '{n} reprend le ballon en pleine course !', 'Volée immédiate de {n} !'],
  maillotSubi: ['{n} se fait tirer le maillot… et se libère !', 'On tire le maillot de {n}, il résiste !', '{n} traîne son défenseur accroché au maillot !'],
  maillot: ['{n} tire le maillot de son attaquant !', 'Tirage de maillot de {n}, l’arbitre laisse jouer', '{n} s’accroche au maillot !'],
  sombrero: ['Sombrero de {n} !', '{n} lobe son défenseur et récupère derrière !', 'Coup du chapeau de {n} !'],
  tacleRetour: ['Retour de {n} !', '{n} revient de nulle part !', 'Course de {n} pour revenir tacler'],
  poings: ['{n} boxe le ballon des deux poings !', 'Sortie aérienne de {n} !', '{n} dégage des poings']
};
// v86 : un joueur en tire un autre par le maillot (bras tendu qui suit les deux joueurs pendant d ms)
function fxTirage(sc, tireur, tire, d, coul) {
  // bras tendu (contour noir), main serrée sur le maillot, tissu qui s'étire en pointe, petits traits d'effort
  const g = el('g', {}, sc.fx), bord = el('line', { stroke: '#000', 'stroke-width': 4, 'stroke-linecap': 'round' }, g), l = el('line', { stroke: coul || '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, g);
  const tissu = el('path', { fill: '#fff', stroke: '#000', 'stroke-width': 0.5, opacity: 0.95 }, g), m = el('circle', { r: 2, fill: '#e9b98f', stroke: '#000', 'stroke-width': 0.5 }, g);
  const traits = el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 0.9, 'stroke-linecap': 'round' }, g);
  return tween(d, u => {
    const [ax, ay] = ecran(tireur), [bx, by] = ecran(tire), k = 0.78, hx = ax + (bx - ax) * k, hy = ay + (by - ay) * k;
    const e = 1 + 0.5 * Math.sin(u * Math.PI * 5), dx = (bx - hx) * e, dy = (by - hy) * e;
    for (const L of [bord, l]) { L.setAttribute('x1', ax.toFixed(1)); L.setAttribute('y1', ay.toFixed(1)); L.setAttribute('x2', hx.toFixed(1)); L.setAttribute('y2', hy.toFixed(1)); }
    tissu.setAttribute('d', `M${(hx + dx * 0.9 - dy * 0.35).toFixed(1)} ${(hy + dy * 0.9 + dx * 0.35).toFixed(1)} L${hx.toFixed(1)} ${hy.toFixed(1)} L${(hx + dx * 0.9 + dy * 0.35).toFixed(1)} ${(hy + dy * 0.9 - dx * 0.35).toFixed(1)} Z`);
    m.setAttribute('cx', hx.toFixed(1)); m.setAttribute('cy', hy.toFixed(1));
    const t = 3 + 2 * Math.sin(u * Math.PI * 8);
    traits.setAttribute('d', `M${(bx + 6).toFixed(1)} ${(by - 6).toFixed(1)} l${t.toFixed(1)} ${(-t).toFixed(1)} M${(bx + 8).toFixed(1)} ${by.toFixed(1)} l${(t + 1).toFixed(1)} 0 M${(bx + 6).toFixed(1)} ${(by + 6).toFixed(1)} l${t.toFixed(1)} ${t.toFixed(1)}`);
  }, true).then(() => g.remove());
}
const phrase = (k, n, m) => { const L = COMM[k]; return L[Math.floor(Math.random() * L.length)].replace('{n}', n).replace('{m}', m || ''); };
const nomCourt = ji => { const n = (C.effectif[ji] || {}).nom || ''; const p = n.split(' '); return p.length > 1 ? p.slice(1).join(' ') : n; };

// ---------- jetons de joueurs ----------
// Joueur vu d'en haut : épaules aux couleurs du maillot, tête, bras et jambes qui bougent quand il court.
// Le groupe « corps » tourne dans le sens de la course (local +x = vers l'avant).
const CHEVEUX = ['#2b1d12', '#3b2a1a', '#111111', '#6b4423', '#c99a55', '#1d1d1d'];
function jeton(sc, x, y, o) {
  const g = el('g', { class: 'tk' + (o.part ? ' part' : '') }, sc.calque);
  el('ellipse', { cx: 1.6, cy: 2.6, rx: 6.6, ry: 5.2, fill: '#000', opacity: 0.3 }, g);
  el('circle', { r: 10.5, class: 'tk-anneau' }, g);
  const saut = el('g', {}, g), corps = el('g', {}, saut);
  const peau = o.gk ? o.c2 : '#e9b98f', sombre = '#151515', bas = o.gk ? '#1c1240' : (clair(o.c2) ? '#2a2a3a' : o.c2);
  // vu de dessus : jambes et bras en capsules (ils battent la foulée), short, épaules, tête
  const jambe = cy => { const g = el('g', {}, corps); el('rect', { x: -1.2, y: cy - 1.15, width: 4.6, height: 2.3, rx: 1.15, fill: o.gk ? '#f0f0f0' : (clair(o.c1) ? '#e8e8e8' : o.c1), stroke: '#000', 'stroke-width': 0.45 }, g); el('rect', { x: 2.6, y: cy - 1.25, width: 2.2, height: 2.5, rx: 1.1, fill: sombre }, g); return g; };
  const jg = jambe(-2.1), jd = jambe(2.1);
  el('ellipse', { cx: -0.6, rx: 2.4, ry: 3.6, fill: bas, stroke: '#000', 'stroke-width': 0.45 }, corps); // short
  const bras = cy => { const g = el('g', {}, corps); el('rect', { x: -2.2, y: cy - 1, width: 4.2, height: 2, rx: 1, fill: o.c1, stroke: '#000', 'stroke-width': 0.4 }, g); el('circle', { cx: 2.1, cy, r: 1.05, fill: o.gk ? o.c2 : peau, stroke: '#000', 'stroke-width': 0.35 }, g); return g; };
  const bg = bras(-6.2), bd = bras(6.2);
  // maillot : épaules arrondies ; liseré de la deuxième couleur (sauf si elle est claire et le maillot foncé)
  el('rect', { x: -3.4, y: -5.9, width: 6.8, height: 11.8, rx: 3.3, fill: o.c1, stroke: clair(o.c2) && !clair(o.c1) ? '#111' : o.c2, 'stroke-width': 0.9 }, corps);
  if (clair(o.c2) && !clair(o.c1)) el('rect', { x: -0.6, y: -5.4, width: 1.2, height: 10.8, rx: 0.6, fill: o.c2, opacity: 0.85 }, corps);
  el('ellipse', { cx: -1.2, cy: 0, rx: 2.2, ry: 4.6, fill: '#fff', opacity: 0.16 }, corps); // reflet sur le dos
  el('circle', { r: 2.75, cx: 0.5, fill: peau, stroke: '#000', 'stroke-width': 0.55 }, corps);
  el('path', { d: 'M-1.9 -1.9 A2.75 2.75 0 0 1 3 -0.9 L3 0.9 A2.75 2.75 0 0 1 -1.9 1.9 Z', fill: CHEVEUX[(o.num || x | 0) % CHEVEUX.length] }, corps); // cheveux (le visage regarde vers l'avant)
  if (o.num != null && !o.part) { const b = el('g', { transform: 'translate(5.2,4.6)', class: 'tk-badge' }, g); el('circle', { r: 3.1, fill: '#120a33', stroke: o.c1, 'stroke-width': 0.8 }, b); const t = el('text', { y: 1.5, class: 'tk-num', fill: '#fff' }, b); t.textContent = o.num; }
  if (o.nom) {
    const tag = el('g', { class: 'tk-tag', transform: 'translate(0,-16)' }, sc.etiquettes || g), w = o.nom.length * 3.3 + 8; // les noms passent au-dessus de tous les joueurs
    el('rect', { x: -w / 2, y: -5, width: w, height: 9, rx: 4.5, fill: '#120a33', stroke: '#ffd23f', 'stroke-width': 0.6 }, tag);
    const t = el('text', { y: 1.8, class: 'tk-nom' }, tag); t.textContent = o.nom;
    var etiquette = (nom) => { const w2 = nom.length * 3.3 + 8; tag.firstChild.setAttribute('x', -w2 / 2); tag.firstChild.setAttribute('width', w2); t.textContent = nom; };
  }
  const j = { g, saut, corps, membres: [jg, jd, bg, bd], x, y, joueur: true, etiquette, ang: o.vers || -90, ancre: { x, y }, tag: o.nom && sc.etiquettes ? g.ownerDocument && sc.etiquettes.lastChild : null };
  poser(j, x, y); j.corps.setAttribute('transform', `rotate(${j.ang})`); return j;
}

function creerScene(r) {
  if (!r.valides.length) return null;
  LENT = (() => { try { return localStorage.getItem('carton-plein-rapide') ? 0.2 : LENT_NORMAL; } catch (e) { return LENT_NORMAL; } })();
  finirAnims();
  const att = enAttaque();
  const X_POSTE = { 'Défenseur': 122, 'Latéral': 150, 'Milieu': 172, 'Meneur': 192, 'Ailier': 214, 'Buteur': 230, 'Gardien': 8 }, X_LIGNE = { DEF: 122, MIL: 172, ATT: 230 };
  const xDe = ji => { const j = C.effectif[ji] || {}; return X_POSTE[j.p] || X_LIGNE[j.l] || 172; };
  // une Frappe enroulée qui sert de Centre (Centre-Tête sans carte Centre) s'anime comme un centre enroulé
  const ctSansCentre = att => att && r.combo && r.combo.id === 'ct' && !r.valides.some(c => c.t === 'centre');
  const rp = r.pts.map(p => (ctSansCentre(enAttaque()) && p.c.t === 'frappe' && p.c.sp ? { ...p, c: { ...p.c, t: 'centre', enroule: true } } : p));
  const pts = [...rp].sort((a, b) => ((ORDRE_GESTE[a.c.t] ?? 2) - (ORDRE_GESTE[b.c.t] ?? 2)) || (enAttaque() ? xDe(a.c.ji) - xDe(b.c.ji) : 0));
  const buteur = att ? buteurDe(r) : null;
  if (att) { const k = pts.findIndex(p => (p.c.t === 'frappe' || p.c.t === 'tete') && p.c.ji === buteur); if (k >= 0) pts.push(pts.splice(k, 1)[0]); }
  // corner : celui qui a le Centre tire le corner, depuis le poteau de corner
  const corner = att && S.type === 'corner' && S.cornerZone && pts.some(p => p.c.t === 'centre') ? S.cornerZone : null;
  if (corner) { const k = pts.findIndex(p => p.c.t === 'centre'); if (k > 0) pts.unshift(pts.splice(k, 1)[0]); }
  const ancien = $('#actionPlein'); if (ancien) ancien.remove();
  const ov = document.createElement('div'); ov.id = 'actionPlein';
  const R = refCible(), sb = att ? seuilBut() : 1, F = S.fourchette;
  const piste = S.comp === 'direct' ? '' : degradeJauge(zonesJauge(att, sb), att), reperes = '';
  const eqP = S.eq.p, eqA = S.eq.ia;
  ov.innerHTML = `<div class="ap-haut lil">${att ? 'Ton attaque' : 'Ta défense'} · ${r.combo.nom}</div>
    <div class="ap-terrain">
      <div class="ap-score"><b class="lil">${eqP.court}</b><span class="lil" id="apSc">${S.score.p} - ${S.score.ia}</span><b class="lil">${eqA.court}</b><i>${S.minute || 0}’</i></div>
      <div class="ap-comm" id="apLeg">&nbsp;</div>
    </div>
    <div class="ap-cartes">${pts.map((p, i) => `<span class="ap-ch k-${couleurCarte(p.c.enroule ? { ...p.c, t: 'frappe' } : p.c)}" data-i="${i}"><span class="apc-face">${img(ICT[p.c.enroule ? 'frappe' : p.c.t] || 'ballon', 'mini-ic')}<b>+${p.v}</b><small>${C.effectif[p.c.ji] ? nomCourt(p.c.ji) : ''}</small></span><span class="apc-dos"></span></span>`).join('')}</div>
    <div class="ap-calc lil"><span id="apPts">0</span><small>points</small><b>×</b><span id="apMult">${fmt(r.combo.mult)}</span><small>combo</small><b>=</b><span id="apTot" class="tot">?</span></div>
    <div class="ap-jauge ${piste ? 'thermo' : ''}" style="${piste ? `--piste:${piste}` : ''}"><i id="apFill" style="${piste ? `background:${piste}` : ''}"></i>${reperes}</div>
    <div class="ap-cible">${S.comp === 'direct' ? 'Contre le choix de ton adversaire' : att ? `Mur : ${F ? `${F[0]} à ${F[1]}` : S.cible}` : `Leur attaque : ${F ? `${F[0]} à ${F[1]}` : S.cible}`}</div>
    <div class="ap-astuce">Touche l’écran pour accélérer</div>`;
  document.body.appendChild(ov);
  ov.onpointerdown = () => { LENT = Math.min(LENT, LENT_RAPIDE); ov.querySelector('.ap-astuce').style.opacity = 0; };
  requestAnimationFrame(() => ov.classList.add('on'));

  // couleurs : mes maillots, les leurs, les gardiens
  // maillot blanc : on prend la deuxième couleur, pour ne jamais confondre un joueur avec le ballon
  const blanc = c => ecart(c || '#888888', '#ffffff') <= 120;
  const moiC1 = blanc(eqP.c1) ? (eqP.c2 && !blanc(eqP.c2) ? eqP.c2 : '#2f7de1') : (eqP.c1 || '#2f7de1'), moiC2 = blanc(eqP.c1) ? '#ffffff' : (eqP.c2 && ecart(eqP.c2, moiC1) > 60 ? eqP.c2 : (clair(moiC1) ? '#1c1240' : '#ffffff'));
  const euxC1 = maillotAdverse(moiC1, eqA), euxC2 = euxC1 === eqA.c1 && eqA.c2 && ecart(eqA.c2, euxC1) > 60 ? eqA.c2 : (clair(euxC1) ? '#111' : '#fff');
  // gardiens : une couleur qu'aucune des deux équipes ne porte
  const GK = ['#7ee081', '#ffb703', '#b388ff', '#ff6b9a', '#4dd0e1', '#c6ff3d'];
  const gkPour = (...evit) => GK.find(c => evit.every(e => ecart(c, e) > 140)) || '#7ee081';
  const gkMoi = [gkPour(moiC1, euxC1), '#111'], gkEux = [gkPour(moiC1, euxC1, gkMoi[0]), '#111'];
  const domicile = S.dom ? eqP : eqA;

  // deux couches : le cadre (mise en page + météo, fixe) et la caméra, un grand dessin déplacé par la carte graphique.
  // La caméra ne redessine plus tout le terrain à chaque image : seuls les joueurs et le ballon qui bougent sont repeints.
  const zone = ov.querySelector('.ap-terrain');
  const couche = document.createElement('div'); couche.className = 'ap-cam'; const interieur = document.createElement('div'); interieur.className = 'ap-cam-in'; couche.appendChild(interieur); zone.appendChild(couche);
  const racine = el('svg', { viewBox: '0 0 190 300', class: 'terrain-action', 'aria-label': 'L’action sur le terrain' }, zone);
  // le grand dessin couvre aussi les tribunes (de -60 à +60 autour du terrain) : rien n'est coupé quand la caméra se déplace
  const RES = 1.45, MARGE = 60, grand = el('svg', { viewBox: `${-MARGE} ${-MARGE} ${190 + 2 * MARGE} ${300 + 2 * MARGE}`, class: 'terrain-cam' }, interieur);
  const taille = () => { const r = racine.getBoundingClientRect(); grand.setAttribute('width', (r.width * RES * (190 + 2 * MARGE) / 190).toFixed(0)); grand.setAttribute('height', (r.height * RES * (300 + 2 * MARGE) / 300).toFixed(0)); return r.width / 190; };
  let pxU = taille();
  const cam = el('g', {}, grand);
  const decor = dessinerTerrain(cam, domicile.c1 || '#888', domicile.c2 || '#ddd');
  const sc = { ov, att, pts, buteur, i: 0, dernier: null, porteur: null, tireur: null, joueurs: {}, partenaires: [], eux: {} };
  sc.coul = { moiC1, moiC2, euxC1, euxC2, gkMoi, gkEux };
  sc.foule = decor.foule; sc.filetHaut = decor.filetHaut; sc.filetBas = decor.filetBas;
  sc.fxSous = el('g', {}, cam); sc.trace = el('polyline', { fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.45 }, cam);
  sc.calque = el('g', {}, cam);
  const calqueBallon = el('g', {}, cam); sc.fx = el('g', {}, cam); sc.etiquettes = el('g', {}, cam);
  const meteo = meteoScene(racine, S.meteo);

  // mes joueurs (ceux qui ont une carte), à leur poste
  const POSTE_ATT = { 'Défenseur': [122, [40, 60]], 'Latéral': [150, [14, 86]], 'Milieu': [172, [38, 62]], 'Meneur': [192, [50]], 'Ailier': [214, [16, 84]], 'Buteur': [230, [50]] };
  const POSTE_DEF = { 'Défenseur': [52, [40, 60]], 'Latéral': [66, [16, 84]], 'Milieu': [98, [36, 64]], 'Meneur': [112, [50]], 'Ailier': [126, [18, 82]], 'Buteur': [140, [50]] };
  const LIGNE = { DEF: 'Défenseur', MIL: 'Milieu', ATT: 'Buteur' }, vus = {}, places = [];
  pts.forEach(({ c }) => {
    if (sc.joueurs[c.ji]) return;
    const j = C.effectif[c.ji] || { l: 'MIL' };
    let x, y;
    if (j.p === 'Gardien' || c.t === 'gardien') { x = 8; y = 50; }
    else {
      const P = (att ? POSTE_ATT : POSTE_DEF)[j.p] || (att ? POSTE_ATT : POSTE_DEF)[LIGNE[j.l] || 'Milieu'];
      const k = vus[j.p] = (vus[j.p] || 0) + 1; x = P[0]; y = P[1][(k - 1) % P[1].length];
      while (places.some(p => Math.abs(p[0] - x) < 9 && Math.abs(p[1] - y) < 9)) { y = y > 50 ? y - 12 : y + 12; x += 4; }
    }
    const gk = j.p === 'Gardien' || c.t === 'gardien';
    // un seul gardien dans le but : si deux gardiens ont une carte, ils partagent le même jeton
    if (gk && sc.jetonGardien) { sc.joueurs[c.ji] = sc.jetonGardien; return; }
    places.push([x, y]);
    sc.joueurs[c.ji] = jeton(sc, x, y, { gk, c1: gk ? gkMoi[0] : moiC1, c2: gk ? gkMoi[1] : moiC2, num: c.ji + 1, nom: nomCourt(c.ji), vers: att ? -90 : 90 });
    if (gk) sc.jetonGardien = sc.joueurs[c.ji];
  });
  if (att) {
    const pris = new Set(Object.keys(sc.joueurs).map(ji => +ji + 1)), libres = [7, 11, 9, 10, 14, 17, 19, 21].filter(n => !pris.has(n));
    sc.partenaires = [jeton(sc, 200, 28, { c1: moiC1, c2: moiC2, num: libres[0], part: true }), jeton(sc, 204, 74, { c1: moiC1, c2: moiC2, num: libres[1], part: true })];
    const ad = (x, y) => jeton(sc, x, y, { c1: euxC1, c2: euxC2, vers: 90 });
    sc.eux = { gk: jeton(sc, 291, 50, { gk: true, c1: gkEux[0], c2: gkEux[1], vers: 90 }), def: [ad(252, 36), ad(254, 64), ad(234, 50)], mil: Object.keys(sc.joueurs).length >= 3 ? [ad(204, 50)] : [ad(206, 22), ad(198, 78)] }; // moins de monde quand beaucoup de mes joueurs sont à l'image
  } else {
    sc.gardien = sc.jetonGardien || jeton(sc, 8, 50, { gk: true, c1: gkMoi[0], c2: gkMoi[1], num: 1, part: true, vers: -90 });
    const ad = (x, y) => jeton(sc, x, y, { c1: euxC1, c2: euxC2, vers: 90 });
    sc.eux = { porteur: ad(200, 50), appui: [ad(178, 24), ad(170, 76)], fond: [ad(238, 38), ad(242, 64)] };
  }
  // ballon : ombre au sol, ballon qui peut monter, motif qui tourne quand il roule
  const B = { g: el('g', {}, calqueBallon), x: 0, y: 0, h: 0 };
  B.ombre = el('ellipse', { cx: 1, cy: 1.6, rx: 2.8, ry: 2.2, fill: '#000', opacity: 0.42 }, B.g);
  B.corps = el('g', {}, B.g); el('circle', { r: 2.9, fill: '#fff', stroke: '#111', 'stroke-width': 0.6 }, B.corps);
  B.motif = el('g', {}, B.corps); [[0, 0, 1], [1.8, -1.2, 0.6], [-1.7, 1.1, 0.6], [0.4, 2, 0.5]].forEach(([x, y, r]) => el('circle', { cx: x, cy: y, r, fill: '#111' }, B.motif));
  sc.ballon = B;
  if (att && corner && sc.joueurs[pts[0].c.ji]) { sc.corner = corner; sc.porteur = pts[0].c.ji; const p = sc.joueurs[sc.porteur], cy = p.y > 50 ? 97 : 3; poser(p, 297, cy); poser(B, 293.5, cy + (cy < 50 ? 1.5 : -1.5)); }
  else if (att) { sc.porteur = pts[0].c.ji; const p = sc.joueurs[sc.porteur]; poser(B, p.x + 4.5, p.y); }
  else poser(B, sc.eux.porteur.x - 4.5, sc.eux.porteur.y);

  // caméra : suit le ballon avec un peu d'avance vers le but, se rapproche au moment du tir
  const [bx, by] = ecran(B);
  sc.cam = { x: bx, y: by + (att ? -30 : 30), z: 1.22, tz: 1.22, shake: 0, focus: null };
  const hist = [];
  ANIM.continu.add((dt, brut) => {
    const K = sc.cam, [sx, sy] = ecran(B);
    const va = hist.length > 3 ? [(hist[hist.length - 1][0] - hist[0][0]) / hist.length, (hist[hist.length - 1][1] - hist[0][1]) / hist.length] : [0, 0];
    const [tx, ty] = typeof K.focus === 'function' ? K.focus() : K.focus || [sx * 0.85 + 95 * 0.15 + va[0] * 6, sy + (att ? -32 : 32) + va[1] * 6];
    const k = 1 - Math.exp(-dt / 230);
    K.x += (tx - K.x) * k; K.y += (ty - K.y) * k; K.z += (K.tz - K.z) * (1 - Math.exp(-dt / 320));
    const hw = 95 / K.z, hh = 150 / K.z;
    const cx = hw - 14 > 190 - hw + 14 ? 95 : borne(K.x, hw - 14, 190 - hw + 14), cy = borne(K.y, hh - 24, 300 - hh + 24);
    const ox = K.shake ? hasardFx(-K.shake, K.shake) : 0, oy = K.shake ? hasardFx(-K.shake, K.shake) : 0;
    K.shake = K.shake > 0.05 ? K.shake * Math.exp(-brut / 140) : 0;
    if (!pxU) pxU = taille();
    interieur.style.transform = `translate3d(${((95 - (cx - ox + MARGE) * K.z) * pxU).toFixed(2)}px,${((150 - (cy - oy + MARGE) * K.z) * pxU).toFixed(2)}px,0) scale(${(K.z / RES).toFixed(4)})`;
    // traînée du ballon quand il va vite
    hist.push([sx, sy - (B.h || 0)]); if (hist.length > 7) hist.shift();
    const v = Math.hypot(hist[hist.length - 1][0] - hist[0][0], hist[hist.length - 1][1] - hist[0][1]);
    sc.trace.setAttribute('points', v > 14 ? hist.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') : '');
  });
  if (meteo) ANIM.continu.add(meteo);
  // ambiance chorégraphiée : chaque joueur tient son couloir. L'équipe qui défend bouge en bloc (lignes qui coulissent
  // ensemble), un seul défenseur sort au contact du porteur ; ceux qui attaquent sans ballon restent à leur place.
  const gks = att ? [sc.eux.gk] : [sc.gardien];
  const mesJ = new Set(Object.values(sc.joueurs));
  const bloc = att ? { lignes: [{ L: sc.eux.def, dx: 0 }, { L: sc.eux.mil, dx: -36 }] } : { lignes: [{ L: [...mesJ].filter(o => o !== sc.gardien), dx: 0 }] };
  bloc.lignes.forEach(l => l.L.forEach(o => (o.couloir = o.y)));
  const soutien = att ? [...sc.partenaires, ...mesJ] : [...(sc.eux.appui || []), ...(sc.eux.fond || [])];
  const tous = [...new Set([...bloc.lignes.flatMap(l => l.L), ...soutien, ...gks, ...(att ? [] : [sc.eux.porteur])])].filter(Boolean);
  ANIM.continu.add(dt => {
    const vmax = 0.0085 * dt, now = performance.now();
    // chaque joueur a une vitesse : il accélère, file, puis freine en arrivant (plus de glissade d'un coup)
    const viser = (o, tx, ty, v = vmax) => {
      if (!(dt > 0)) return;
      const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy), vm = v / dt, voulu = d < 0.3 ? 0 : Math.min(vm, d / 260);
      const k = 1 - Math.exp(-dt / 220); o.vx = (o.vx || 0) + ((d ? dx / d * voulu : 0) - (o.vx || 0)) * k; o.vy = (o.vy || 0) + ((d ? dy / d * voulu : 0) - (o.vy || 0)) * k;
      if (Math.hypot(o.vx, o.vy) * dt < 0.02) return;
      if (!isFinite(o.vx) || !isFinite(o.vy)) { o.vx = o.vy = 0; return; }
      poser(o, o.x + o.vx * dt, o.y + o.vy * dt); o.ancre.x = o.x; o.ancre.y = o.y;
    };
    const libre = o => o && !(o.occ > 0) && !o.plonge;
    // ligne de la défense : elle recule quand le ballon avance, et glisse vers le côté du ballon
    const ligneX = att ? borne(B.x + 30, 200, 264) : borne(B.x - 34, 26, 120), glisse = (B.y - 50) * 0.28;
    // le presseur ne change pas à chaque image : un autre ne prend le relais que s'il est nettement mieux placé
    const cands = bloc.lignes[0].L.filter(libre).sort((a, b) => Math.abs(a.couloir - B.y) - Math.abs(b.couloir - B.y));
    if (!sc.presseur || !libre(sc.presseur) || (cands[0] && Math.abs(sc.presseur.couloir - B.y) - Math.abs(cands[0].couloir - B.y) > 14)) sc.presseur = cands[0];
    const presseur = sc.presseur;
    bloc.lignes.forEach(l => l.L.forEach(o => {
      if (!libre(o) || o === sc.gardien) return;
      if (o === presseur) {
        // il sort sur le porteur, en gardant 9 unités de distance
        const vx = att ? Math.max(B.x + 9, Math.min(ligneX, B.x + 22)) : Math.min(B.x - 9, Math.max(ligneX, B.x - 22));
        return viser(o, vx, o.couloir + (B.y - o.couloir) * 0.6, vmax * 1.2);
      }
      viser(o, ligneX + (att ? l.dx : -l.dx), borne(o.couloir + glisse, 8, 92));
    }));
    // l'équipe qui a le ballon : chacun reste dans son couloir, en suivant un peu la progression du ballon
    soutien.forEach(o => { if (!libre(o) || mesJ.has(o) && att) return; viser(o, o.ancre.x + (B.x - o.ancre.x) * 0.03, o.ancre.y, vmax * 0.6); });
    gks.forEach(o => { if (libre(o)) viser(o, o.ancre.x, 50 + (B.y - 50) * 0.35); });
    // sécurité : deux joueurs ne se chevauchent jamais
    for (let a = 0; a < tous.length; a++) for (let b = a + 1; b < tous.length; b++) {
      const p = tous[a], q = tous[b], dx = q.x - p.x, dy = (q.y - p.y) * 1.9, d = Math.hypot(dx, dy);
      if (d >= 11 || d < 0.01) continue;
      const f = (11 - d) * 0.025, ux = dx / d, uy = dy / d / 1.9;
      if (libre(p)) poser(p, p.x - ux * f, p.y - uy * f, true);
      if (libre(q)) poser(q, q.x + ux * f, q.y + uy * f, true);
    }
    // à l'arrêt, les jambes reviennent au repos
    tous.forEach(o => { if (!o.repos && o.membres && now - (o.tPose || 0) > 140) { o.repos = true; membres(o, 0); } });
  });
  demarrerAnim();
  const legende = ov.querySelector('#apLeg');
  sc.dire = (x, y, txt) => { legende.textContent = txt; legende.classList.remove('ta-pop'); void legende.offsetWidth; legende.classList.add('ta-pop'); };
  sc.actif = o => { sc.calque.querySelectorAll('.tk.actif').forEach(e => e.classList.remove('actif')); sc.etiquettes.querySelectorAll('.tk-tag.on').forEach(e => e.classList.remove('on')); if (o) { o.g.classList.add('actif'); if (o.tag) o.tag.classList.add('on'); } };
  return sc;
}

const pied = (sc, o) => ({ x: o.x + (sc.att ? 4.5 : -4.5), y: o.y });
async function passerA(sc, vers, d, lob) {
  const cible = pied(sc, vers);
  fxTrace(sc, ecran(sc.ballon), proj(cible.x, cible.y));
  const loin = Math.hypot(cible.x - sc.ballon.x, (cible.y - sc.ballon.y) * 1.9) > 55;
  if (lob) await lober(sc.ballon, cible.x, cible.y, d, 9); else if (loin) await lober(sc.ballon, cible.x, cible.y, d, 3); else await aller(sc.ballon, cible.x, cible.y, d, frappe);
  // contrôle orienté : le receveur amortit et pousse le ballon d'un petit pas vers l'avant
  if (vers && vers.joueur && !vers.plonge) {
    const s = sc.att ? 1 : -1, cx = vers.x + s * 5, cy = vers.y + (vers.y < 50 ? 1.5 : -1.5);
    Son.touche();
    await Promise.all([aller(sc.ballon, cx + s * 4.5, cy, 150, frappe), aller(vers, cx, cy, 170)]);
  }
}
const plusProche = (L, o) => L.reduce((a, b) => (Math.hypot(b.x - o.x, b.y - o.y) < Math.hypot(a.x - o.x, a.y - o.y) ? b : a));

// vie sans ballon : appels en profondeur ou dans l'intervalle en attaque, marquage des appuis en défense
function appels(sc, moi, lui) {
  // chorégraphie : seul le prochain receveur bouge, il prépare son appel dans son couloir (jamais vers l'arrière)
  if (!sc || REDUIT || !sc.att || !lui || lui === moi || lui.occ > 0) return;
  const nx = avant(Math.max(lui.x, moi.x - 6), 10, 258);
  courbe(lui, nx, lui.y, tempsCourse(lui, nx, lui.y, 0.06, 600, 1000), 0);
}
// un geste par carte ; impact() tombe au contact du ballon (points + son + effet)
async function gesteSuivant(sc, impact) {
  if (!sc || sc.i >= sc.pts.length) { if (impact) impact(); return; }
  const k = sc.i++, P = sc.pts[k], c = P.c, moi = sc.joueurs[c.ji], nom = nomCourt(c.ji), meme = sc.dernier === c.ji;
  // v89 : la défense va-t-elle échouer ? Alors le dernier geste ne doit pas avoir l'air d'un dégagement réussi
  sc.rate = !sc.att && !!sc.prevue && sc.prevue !== 'stoppe' && k === sc.pts.length - 1;
  const suivant = sc.pts[k + 1] ? sc.pts[k + 1].c : null, lui = suivant ? sc.joueurs[suivant.ji] : null;
  const puce = sc.ov.querySelector(`.ap-ch[data-i="${k}"]`); if (puce) puce.classList.add('en-cours');
  let fait = false;
  const touche = () => {
    if (fait) return; fait = true; if (impact) impact();
    const [sx, sy] = ecran(moi); fxAnneau(sc, sx, sy); fxPoints(sc, sx, sy, '+' + P.v);
    if (puce) { puce.classList.remove('en-cours'); puce.classList.add('fait'); }
  };
  sc.dernier = c.ji; sc.actif(moi); if (moi.etiquette) moi.etiquette(nom);
  appels(sc, moi, lui);
  try {
    if (sc.att) await gesteAttaque(sc, c, moi, nom, meme, suivant, lui, touche);
    else await gesteDefense(sc, c, moi, nom, meme, touche);
  } finally { touche(); }
  await attendre(140);
}

async function gesteAttaque(sc, c, moi, nom, meme, suivant, lui, touche) {
  const B = sc.ballon;
  // le ballon n'est pas à lui : un coéquipier lui donne d'abord
  if (sc.porteur !== c.ji) {
    // s'il est loin derrière le ballon, il monte d'abord en soutien : la passe ne repart pas en arrière sur 50 mètres
    if (moi.x < B.x - 16) {
      const sx = B.x - 10, sy = borne(moi.y + (B.y - moi.y) * 0.45 + (moi.y < B.y ? -10 : 10), 10, 90);
      await courbe(moi, sx, sy, tempsCourse(moi, sx, sy, 0.085, 380, 720), moi.y < 50 ? 4 : -4);
    }
    await contact(() => Son.touche()); await passerA(sc, moi, tempsCourse(sc.ballon, moi.x, moi.y, 0.16, 260, 520)); sc.porteur = c.ji;
  }
  // le milieu adverse se replace un peu à chaque geste
  sc.eux.mil.forEach(m => { if (!(m.occ > 0)) aller(m, Math.max(m.x - 6, 170), m.y + (moi.y - m.y) * 0.06, 600); });
  switch (c.t) {
    case 'passe': {
      if (lui && lui !== moi) {
        const dist = Math.hypot(lui.x - moi.x, (lui.y - moi.y) * 1.9), loin = dist > 75;
        // v88 : le geste de la carte décide de l'animation (la Passe courte se joue parfois en une-deux)
        const g = gesteDe(c), v = window.PASSE_TEST || (g === 'transversale' ? 'longue' : g === 'talonnade' ? 'talon' : g === 'profondeur' ? 'profondeur' : dist < 70 && Math.random() < 0.35 ? 'uneDeux' : 'sol');
        sc.dernierePasse = v;
        if (v === 'talon') {
          // talonnade : il laisse filer et dévie du talon, le receveur part dans l'intervalle
          sc.dire(0, 0, phrase('talon', nom, nomCourt(suivant.ji)));
          const rx = avant(Math.max(lui.x, moi.x), 14, 262), ry = borne(lui.y, 12, 88);
          aller(lui, rx - 4.5, ry, 420);
          await Promise.all([aller(moi, moi.x + 3, moi.y, 160), tween(160, u => moi.corps.setAttribute('transform', `rotate(${(moi.ang + 25 * Math.sin(u * Math.PI)).toFixed(0)})`))]);
          await contact(touche); fxTrace(sc, ecran(B), proj(rx, ry));
          await aller(B, rx, ry, 360, frappe);
          sc.porteur = suivant.ji; break;
        }
        if (v === 'uneDeux') {
          // une-deux : il donne à son partenaire, qui remise en une touche ; il a pris le défenseur de vitesse et reçoit derrière lui
          sc.dire(0, 0, phrase('uneDeuxVrai', nom, nomCourt(suivant.ji)));
          const d = defDevant(sc, moi), px = borne(lui.x + 4, 60, 250), py = lui.y, nx = avant(Math.max(moi.x, d.x), 18, 262), ny = borne(moi.y + (py - moi.y) * 0.25, 10, 90);
          aller(lui, px, py, 260);
          await attendre(60); await contact(touche); fxTrace(sc, ecran(B), proj(px - 4.5, py));
          await passerA(sc, { x: px - 4.5, y: py }, 300);
          const course = courbe(moi, nx, ny, 560, moi.y < 50 ? -6 : 6); aller(d, d.x - 3, d.y + (ny - d.y) * 0.2, 500); vaciller(d, 420);
          await attendre(120); await contact(() => Son.touche()); fxTrace(sc, ecran(B), proj(nx + 4.5, ny));
          await passerA(sc, { x: nx + 4.5, y: ny }, 340); await course;
          sc.porteur = c.ji; break; // le ballon lui revient : la carte suivante repartira de lui
        }
        sc.dire(0, 0, phrase(v === 'longue' ? 'passeLongue' : v === 'profondeur' ? 'passeProf' : 'passe', nom, nomCourt(suivant.ji)));
        if (v === 'profondeur') {
          // le ballon part dans l'espace, le receveur s'élance dessus en courbe
          const rx = Math.max(borne(lui.x + 26, 70, 256), avant(moi.x, 30)), ry = borne(lui.y + (lui.y < 50 ? -6 : 6), 10, 90), dCourse = tempsCourse(lui, rx - 4.5, ry, 0.1, 420, 760);
          courbe(lui, rx - 4.5, ry, dCourse, unDe([-8, 8]));
          await attendre(80); await contact(touche); fxTrace(sc, ecran(B), proj(rx, ry));
          await aller(B, rx, ry, dCourse * 0.92, frappe);
        } else {
          const rx = Math.max(borne(lui.x + (v === 'sol' ? 6 : 10), 60, 256), avant(moi.x, 16)), ry = lui.y;
          aller(lui, rx, ry, tempsCourse(lui, rx, ry, 0.08, 300, 520));
          await attendre(90); await contact(touche);
          if (v === 'longue') { fxTrace(sc, ecran(B), proj(rx + 4.5, ry)); await lober(B, rx + 4.5, ry, 620, 10); } else await passerA(sc, { x: rx, y: ry }, 360);
        }
        sc.porteur = suivant.ji;
      } else {
        sc.dire(0, 0, phrase(meme ? 'uneDeux' : 'passeVa', nom));
        const p = sc.partenaires.reduce((a, b) => (Math.abs(b.y - moi.y) > Math.abs(a.y - moi.y) ? b : a));
        const px = avant(moi.x, 28, 256), py = p.y < 50 ? 26 : 74;
        aller(p, px, py, 320);
        await contact(touche); await passerA(sc, { x: px, y: py }, 320);
        const nx = avant(moi.x, 40, 262), course = courbe(moi, nx, moi.y, 540, py < 50 ? 6 : -6);
        await attendre(150); await contact(() => Son.touche()); await passerA(sc, { x: nx, y: moi.y }, 360); await course;
      }
      break;
    }
    case 'course': {
      const g = gesteDe(c), v = window.COURSE_TEST === 'debord' || g === 'debordement' ? 'debord' : g === 'diagonale' ? 'diagonale' : meme ? 'longue' : 'droite';
      if (v === 'debord') {
        // débordement : il file le long de la ligne de touche, le défenseur court après lui sans le rattraper
        sc.dire(0, 0, phrase('debordement', nom));
        const ty = moi.y < 50 ? 7 : 93, nx = avant(moi.x, 50, 258), d = plusProche(sc.eux.def, { x: nx, y: ty });
        await contact(touche);
        const dur = tempsCourse(moi, nx, ty, 0.07, 640, 900);
        aller(d, nx - 12, ty + (ty < 50 ? 6 : -6), dur * 1.05);
        await Promise.all([courbe(moi, nx, ty, dur, ty < 50 ? -5 : 5), courbe(B, nx + 7, ty, dur * 0.97, ty < 50 ? -5 : 5, doux), attendre(dur * 0.3).then(() => Son.touche()), attendre(dur * 0.65).then(() => Son.touche())]);
        vaciller(d, 300); await aller(B, nx + 4.5, ty, 120);
        break;
      }
      sc.dire(0, 0, phrase(v === 'diagonale' ? 'diagonale' : meme ? 'longue' : 'course', nom));
      const nx = avant(moi.x, meme ? 44 : 34, 262), ny = v === 'diagonale' ? borne(moi.y + (50 - moi.y) * 0.45, 14, 86) : moi.y;
      await contact(touche);
      const d = defDevant(sc, { x: nx, y: ny }); aller(d, Math.max(nx + 10, d.x - 6), d.y + (ny - d.y) * 0.35, 640);
      const dur = tempsCourse(moi, nx, ny, 0.075, 520, 760), bend = v === 'diagonale' ? (moi.y < 50 ? 7 : -7) : 0;
      if (advActif('horsjeu')) {
        // ils ont joué le hors-jeu : il part trop tôt, le drapeau se lève, coup de sifflet
        await courbe(moi, nx, ny, dur * 0.7, bend); fxDrapeau(sc, nx, ny); Son.sifflet(false); sc.dire(0, 0, `${nom} est hors-jeu`);
        await attendre(700); await aller(B, moi.x + 4.5, moi.y, 120); break;
      }
      if (window.COURSE_TEST === 'maillot' || (!window.COURSE_TEST && Math.random() < 0.25)) {
        // un défenseur le rattrape et le tire par le maillot : il ralentit, puis s'arrache
        sc.dire(0, 0, phrase('maillotSubi', nom));
        const dm = plusProche(sc.eux.def.concat(sc.eux.mil || []), moi), mx = moi.x + (nx - moi.x) * 0.45, my = moi.y + (ny - moi.y) * 0.45;
        await Promise.all([courbe(moi, mx, my, dur * 0.45, bend), courbe(B, mx + 7, my, dur * 0.44, bend, doux), aller(dm, mx - 11, my + (my < 50 ? 3 : -3), dur * 0.4)]);
        const tz0 = sc.cam.tz; sc.cam.tz = 1.6;
        const t = fxTirage(sc, dm, moi, 760, sc.coul.euxC1);
        await Promise.all([aller(moi, mx + 4, my, 760), aller(dm, mx - 7, my + (my < 50 ? 3 : -3), 760), vaciller(moi, 700), aller(B, mx + 9, my, 760)]); await t;
        Son.touche(); vaciller(dm, 360); sc.cam.tz = tz0;
        await Promise.all([courbe(moi, nx, ny, dur * 0.5, bend), courbe(B, nx + 7, ny, dur * 0.48, bend, doux)]);
        await aller(B, nx + 4.5, ny, 120);
        break;
      }
      // le ballon est poussé devant, par petites touches
      await Promise.all([courbe(moi, nx, ny, dur, bend), courbe(B, nx + 7, ny, dur * 0.97, bend, doux), attendre(dur * 0.45).then(() => Son.touche())]);
      await aller(B, nx + 4.5, ny, 120);
      break;
    }
    case 'dribble': {
      const v = window.DRIBBLE_TEST || ({ crochet: 'crochet', petitpont: 'petitPont', roulette: 'roulette', sombrero: 'sombrero' }[gesteDe(c)] || 'crochet'); // DRIBBLE_TEST : robots de capture
      // pas de texte : le geste se voit en gros plan (vue TV), puis on revient au terrain
      const tz0 = sc.cam.tz;
      const d = defDevant(sc, moi);
      const fx = Math.max(moi.x + 14, Math.min(d.x - 14, 246)), fy = d.y, my = moi.y + (fy - moi.y) * 0.6;
      await Promise.all([aller(d, fx + 8, fy, 380), aller(moi, fx - 8, my, 380), aller(B, fx - 3.5, my, 380)]);
      const cote = fy > 50 ? -1 : 1, px = avant(fx, 20, 262), py = borne(fy + cote * 16, 12, 88);
      await contact(touche);
      if (!REDUIT && v !== 'sombrero') { sc.nbDribbles = (sc.nbDribbles || 0) + 1; await cameraDribble(sc, v, c.ji); sc.dire(0, 0, '\u00a0'); }
      if (v === 'sombrero') {
        // il soulève le ballon par-dessus le défenseur et le récupère de l'autre côté
        sc.dire(0, 0, phrase('sombrero', nom));
        const l = lober(B, fx + 20, fy, 520, 9); await attendre(80);
        await Promise.all([l, courbe(moi, fx + 15, fy, 520, cote * 10), tween(300, u => { if (d.saut) d.saut.setAttribute('transform', `scale(${(1 + 0.2 * Math.sin(Math.PI * u)).toFixed(3)})`); })]);
        vaciller(d, 360); await aller(B, fx + 19.5, fy, 80);
      } else if (v === 'petitPont') {
        membres(d, 2.6); // il écarte les jambes
        // le ballon passe entre ses jambes, le dribbleur fait le tour
        await Promise.all([aller(B, fx + 22, fy, 320, frappe), courbe(moi, fx + 18, fy, 460, cote * 14), vaciller(d, 420)]);
        await aller(B, fx + 22.5, fy, 80);
      } else if (v === 'roulette') {
        // il tourne sur lui-même en passant
        const a0 = moi.ang; moi.spin = true; await Promise.all([courbe(moi, px, py, 480, cote * 6), aller(B, px + 4.5, py, 480), tween(480, u => { moi.corps.setAttribute('transform', `rotate(${(a0 + 360 * doux(u)).toFixed(0)})`); }), vaciller(d, 440)]); moi.spin = false;
      } else {
        await Promise.all([courbe(moi, px, py, 440, cote * 4), aller(B, px + 4.5, py, 440), vaciller(d, 440)]);
      }
      aller(d, d.x - 6, d.y, 320); sc.cam.tz = tz0;
      break;
    }
    case 'centre': {
      // le corner : pas de course, il frappe depuis le poteau de corner vers la zone choisie
      const cz = sc.corner && !sc.cornerFait ? sc.corner : null; if (cz) sc.cornerFait = true;
      const v = cz ? (cz === 'retrait' ? 'retrait' : 'haut') : c.enroule ? 'haut' : ({ aerien: 'haut', tendu: 'tendu', retrait: 'retrait' }[gesteDe(c)] || 'haut'), aile = cz ? moi.y : moi.y < 50 ? 12 : 88, wx = cz ? moi.x : v === 'retrait' ? Math.max(282, moi.x) : Math.max(moi.x + 6, borne(moi.x + 24, 200, 254));
      if (cz) { sc.dire(0, 0, `${nom} tire le corner`); sc.cam.tz = 1.35; await attendre(520); }
      else {
        sc.dire(0, 0, c.enroule ? `${nom} enroule un centre du pied` : phrase(v === 'haut' ? 'centre' : v === 'tendu' ? 'centreTendu' : 'retrait', nom));
        await Promise.all([courbe(moi, wx, aile, tempsCourse(moi, wx, aile, 0.09, 420, 700), aile < 50 ? 6 : -6), aller(B, wx + (v === 'retrait' ? 3 : 4.5), aile, tempsCourse(moi, wx, aile, 0.09, 420, 700))]);
      }
      const recv = lui && lui !== moi ? lui : sc.partenaires[aile < 50 ? 1 : 0];
      const cx = cz === 'premier' ? 279 : cz === 'retrait' ? 244 : v === 'retrait' ? 248 : 263, cy = cz === 'premier' ? (aile < 50 ? 40 : 60) : cz === 'retrait' ? (aile < 50 ? 30 : 70) : cz ? 50 : v === 'retrait' ? (aile < 50 ? 40 : 60) : aile < 50 ? 56 : 44;
      courbe(recv, cx - 4.5, cy, 560, unDe([-6, 6])); aller(sc.eux.def[2], cx + 7, cy + (aile < 50 ? 9 : -9), 600);
      sc.cam.tz = 1.4;
      await attendre(100); await contact(touche);
      fxTrace(sc, ecran(B), proj(cx, cy));
      if (v === 'haut') await lober(B, cx, cy, 560, 12); else if (v === 'tendu') await lober(B, cx, cy, 380, 3); else await aller(B, cx, cy, 380, frappe);
      sc.porteur = lui && lui !== moi ? suivant.ji : null;
      break;
    }
    case 'tete':
    case 'frappe': {
      const final = !suivant || (sc.buteur === c.ji && !sc.pts.slice(sc.i).some(p => p.c.t === 'frappe' || p.c.t === 'tete'));
      if (final) {
        const tx = c.t === 'tete' ? Math.max(263, moi.x) : Math.max(Math.min(moi.x, 262), borne(Math.max(moi.x, 238), 230, 248)), ty = c.t === 'tete' ? borne(moi.y, 44, 56) : borne(moi.y, 34, 66);
        sc.dire(0, 0, phrase(c.t === 'tete' ? 'tete' : 'frappe', nom));
        sc.cam.tz = 1.55;
        const d = plusProche(sc.eux.def, { x: tx, y: ty }); aller(d, tx + 9, ty + (ty > 50 ? -6 : 6), 420);
        const apresCentre = (B.h || 0) > 0.5 || (sc.pts[sc.i - 2] && sc.pts[sc.i - 2].c.t === 'centre') || (sc.dernierePasse === 'longue' && Math.random() < 0.7);
        // v88 : le geste de la carte (Reprise de volée, Tir de loin, Enroulé, Piqué, Ciseau retourné, Tête plongeante…)
        const gc = gesteDe(c);
        const v = window.FRAPPE_TEST || (c.t === 'tete' ? (gc === 'plongeante' ? 'plongeante' : Math.random() < 0.4 ? 'teteSmash' : 'tete') : { reprise: 'volee', loin: 'loin', enroule: 'enroule', pique: 'pique', ciseau: 'ciseau' }[gc] || unDe(['feinteTir', 'controle', 'frappe', 'frappe']));
        if (!['tete', 'frappe', 'teteSmash'].includes(v)) sc.dire(0, 0, phrase(v === 'volee' ? (Math.random() < 0.5 ? 'reprise' : 'volee') : v, nom));
        if (v === 'loin') {
          // tir de loin : il arme à 25 mètres, la frappe traverse tout le terrain
          const lx = Math.max(Math.min(moi.x + 6, 214), moi.x - 8), ly = borne(moi.y, 30, 70);
          await Promise.all([courbe(moi, lx - 4.5, ly, tempsCourse(moi, lx - 4.5, ly, 0.09, 300, 520), unDe([-4, 4])), aller(B, lx, ly, tempsCourse(moi, lx - 4.5, ly, 0.09, 300, 520))]);
          sc.cam.tz = 1.3; await poseFrappe(moi, 260); await contact(touche);
          sc.tireur = { o: moi, t: c.t, ji: c.ji, geste: 'loin', carte: gc }; sc.porteur = c.ji;
          break;
        }
        if (v === 'enroule') {
          // enroulé : il ouvre le pied, le ballon tourne autour du défenseur vers le petit filet
          await Promise.all([courbe(moi, tx - 8, ty, tempsCourse(moi, tx - 8, ty, 0.09, 320, 520), unDe([-4, 4])), aller(B, tx - 3.5, ty, tempsCourse(moi, tx - 8, ty, 0.09, 320, 520))]);
          const a0 = moi.ang; await Promise.all([poseFrappe(moi, 220), tween(220, u => moi.corps.setAttribute('transform', `rotate(${(a0 + (ty < 50 ? 1 : -1) * 22 * Math.sin(u * Math.PI)).toFixed(0)})`))]);
          await contact(touche); const ex = Math.min(tx + 18, 268), ey = borne(ty + (ty < 50 ? 12 : -12), 38, 62);
          fxTrace(sc, ecran(B), proj(ex, ey)); await courbe(B, ex, ey, 360, ty < 50 ? -14 : 14, frappe);
          sc.tireur = { o: moi, t: c.t, ji: c.ji, geste: 'frappe', carte: gc }; sc.porteur = c.ji;
          break;
        }
        if (v === 'pique') {
          // piqué : seul face au gardien, il le voit avancer et glisse le ballon par-dessus
          await Promise.all([courbe(moi, tx - 2, ty, tempsCourse(moi, tx - 2, ty, 0.09, 300, 520), unDe([-3, 3])), aller(B, tx + 2.5, ty, tempsCourse(moi, tx - 2, ty, 0.09, 300, 520))]);
          const gk = sc.eux.gk; if (gk) aller(gk, Math.max(gk.x - 14, tx + 12), ty, 320);
          await attendre(200); await contact(touche); sc.cam.tz = 1.6;
          await lober(B, Math.min(tx + 16, 270), ty, 380, 9);
          sc.tireur = { o: moi, t: c.t, ji: c.ji, geste: 'frappe', carte: gc }; sc.porteur = c.ji;
          break;
        }
        if (v === 'ciseau') {
          // ciseau retourné : dos au but, il se couche en l'air et reprend le ballon par-dessus sa tête
          await Promise.all([courbe(moi, tx - 1, ty, tempsCourse(moi, tx - 1, ty, 0.09, 280, 480), unDe([-4, 4])), lober(B, tx + 2, ty, 420, 9)]);
          const a0 = moi.ang; sc.cam.tz = 1.7; moi.plonge = true;
          await Promise.all([sauter(moi, 380), tween(380, u => moi.corps.setAttribute('transform', `rotate(${(a0 + 180 * doux(u)).toFixed(0)}) scale(${(1 + 0.3 * Math.sin(u * Math.PI)).toFixed(2)})`))]);
          const [vx, vy] = ecran(B); fxEtincelle(sc, vx, vy); await contact(touche);
          setTimeout(() => { moi.plonge = false; }, 500 * LENT);
          sc.tireur = { o: moi, t: c.t, ji: c.ji, geste: 'retournee', carte: gc }; sc.porteur = c.ji;
          break;
        }
        if (v === 'feinteTir') {
          // il arme, le défenseur se jette, il crochète et se remet en position
          await Promise.all([courbe(moi, tx - 10, ty, tempsCourse(moi, tx - 10, ty, 0.09, 300, 520), 3), aller(B, tx - 5.5, ty, tempsCourse(moi, tx - 10, ty, 0.09, 300, 520))]);
          const dj = plusProche(sc.eux.def, moi); await Promise.all([aller(dj, moi.x + 7, moi.y + 2, 220), tween(200, u => moi.corps.setAttribute('transform', `rotate(${(moi.ang - 30 * Math.sin(u * Math.PI)).toFixed(0)})`))]);
          const ny = borne(ty + (ty > 50 ? -9 : 9), 30, 70); vaciller(dj, 380);
          await Promise.all([courbe(moi, tx - 4.5, ny, 300, ty > 50 ? -4 : 4), aller(B, tx, ny, 300)]);
        } else if (v === 'controle') {
          // contrôle orienté : il amortit, pivote d'un coup de rein et se met sur son bon pied
          await Promise.all([courbe(moi, tx - 9, ty, tempsCourse(moi, tx - 9, ty, 0.09, 300, 520), unDe([-3, 3])), aller(B, tx - 6, ty, tempsCourse(moi, tx - 9, ty, 0.09, 300, 520))]);
          await contact(() => Son.touche()); const a0 = moi.ang, s = ty < 50 ? 1 : -1, ny = borne(ty + s * 7, 30, 70);
          await Promise.all([tween(240, u => moi.corps.setAttribute('transform', `rotate(${(a0 + s * 110 * Math.sin(u * Math.PI)).toFixed(0)})`)), aller(B, tx - 3, ny, 240, doux)]);
          await courbe(moi, tx - 6.5, ny, 200, s * 2);
        } else if (v === 'teteSmash') {
          // tête smashée : il s'élève plus haut que tout le monde et frappe le ballon vers le sol
          await Promise.all([courbe(moi, tx - 4.5, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 300, 520), unDe([-4, 4])), lober(B, tx, ty, 380, 8)]);
          const a0 = moi.ang; sc.cam.tz = 1.5;
          await Promise.all([sauter(moi, 340), tween(340, u => moi.corps.setAttribute('transform', `rotate(${a0}) scale(${(1 + 0.4 * Math.sin(u * Math.PI)).toFixed(2)})`))]);
        } else if (v === 'plongeante') {
          // il se jette à l'horizontale, le ballon arrive à hauteur de tête
          await Promise.all([courbe(moi, tx - 12, ty, tempsCourse(moi, tx - 12, ty, 0.09, 300, 520), unDe([-4, 4])), aller(B, tx - 3, ty, 300)]);
          moi.plonge = true; const a0 = moi.ang;
          await Promise.all([aller(moi, tx - 6.5, ty, 220, frappe), sauter(moi, 260), tween(220, u => moi.corps.setAttribute('transform', `rotate(${(a0 + (ty < 50 ? 1 : -1) * 70 * doux(u)).toFixed(0)}) scale(1,${(1 + 0.35 * u).toFixed(2)})`))]);
          setTimeout(() => { moi.plonge = false; }, 500 * LENT);
        } else if (v === 'volee') {
          // le ballon arrive en l'air : il pivote et frappe avant qu'il ne touche le sol
          await Promise.all([courbe(moi, tx - 4.5, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 280, 480), unDe([-5, 5])), lober(B, tx, ty, 380, 7)]);
          // il lève la jambe à hauteur de ballon (ciseau du corps), le ballon part sans toucher le sol
          const a0 = moi.ang; sauter(moi, 240); tween(240, u => moi.corps.setAttribute('transform', `rotate(${(a0 + 60 * Math.sin(u * Math.PI)).toFixed(0)}) scale(${(1 + 0.15 * Math.sin(u * Math.PI)).toFixed(2)},1)`));
          const [vx, vy] = ecran(B); fxEtincelle(sc, vx, vy);
        } else {
          await Promise.all([courbe(moi, tx - 4.5, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 320, 560), unDe([-4, 4])), aller(B, tx, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 320, 560))]);
          if (c.t === 'tete') sauter(moi, 280);
        }
        if (c.t !== 'tete' && v !== 'plongeante') await poseFrappe(moi, 200);
        const vTv = v === 'teteSmash' ? 'tete' : v === 'controle' || v === 'feinteTir' ? 'frappe' : v;
        await contact(touche);
        sc.tireur = { o: moi, t: c.t, ji: c.ji, geste: vTv, carte: gc, smash: v === 'teteSmash' }; sc.porteur = c.ji; // le ralenti reprendra le même geste
      } else {
        sc.dire(0, 0, phrase('contre', nom));
        const d = plusProche(sc.eux.def, moi); await aller(d, moi.x + 15, moi.y + 1.5, 300);
        await poseFrappe(moi, 160);
        await contact(() => { touche(); Son.frappe(); });
        await aller(B, d.x - 4.5, d.y, 150, frappe); poseGlissade(d, 220); vaciller(d, 280);
        const [sx, sy] = ecran(B); fxPoussiere(sc, sx, sy);
        await aller(B, moi.x + 5.5, moi.y + (moi.y < 50 ? 3 : -3), 260, frappe); // le contre lui revient dans les pieds
        sc.porteur = c.ji;
      }
      break;
    }
    default: await contact(touche); await aller(moi, moi.x + 12, moi.y, 300);
  }
}

async function gesteDefense(sc, c, moi, nom, meme, touche) {
  const B = sc.ballon;
  // l'adversaire ne fait pas que dribbler : parfois il décale sur un partenaire, qui devient le porteur
  if (c.t !== 'gardien' && Math.random() < 0.4) {
    const P0 = sc.eux.porteur, cand = sc.eux.appui.filter(a => a.x < P0.x + 10);
    if (cand.length) {
      const a = unDe(cand); sc.dire(0, 0, phrase('passeAdv'));
      await contact(() => Son.touche()); fxTrace(sc, ecran(B), proj(a.x - 4.5, a.y));
      await aller(B, a.x - 4.5, a.y, tempsCourse(B, a.x, a.y, 0.16, 280, 480), frappe);
      sc.eux.appui = sc.eux.appui.map(x => (x === a ? P0 : x)); sc.eux.porteur = a;
      aller(P0, Math.max(70, P0.x - 14), P0.y + (P0.y < 50 ? -10 : 10), 520); // celui qui a donné repart en appel
    }
  }
  const P = sc.eux.porteur;
  const nx = Math.max(60, P.x - 26), ny = 50 + (P.y - 50) * 0.7;
  const avance = Promise.all([courbe(P, nx, ny, 560, unDe([-5, 0, 5])), aller(B, nx - 4.5, ny, 560)]);
  sc.eux.appui.forEach(a => aller(a, Math.max(70, a.x - 18), a.y, 580));
  switch (c.t) {
    case 'marquage': {
      const gm = window.DEF_TEST || gesteDe(c);
      if (gm === 'maillot') {
        // il s'accroche au maillot du porteur : bras tendu, le porteur ralentit et perd le fil
        sc.dire(0, 0, phrase('maillot', nom));
        await Promise.all([avance, courbe(moi, nx + 11, ny + (ny < 50 ? 4 : -4), 560, 3)]);
        await contact(touche);
        const tz0 = sc.cam.tz; sc.cam.tz = 1.6; // on zoome sur la faute
        const t = fxTirage(sc, moi, P, 800, sc.coul.moiC1);
        await Promise.all([aller(P, P.x - 4, P.y, 800), aller(moi, moi.x - 3, moi.y, 800), vaciller(P, 680), aller(B, B.x - 6, B.y + (ny < 50 ? -5 : 5), 700)]); await t;
        sc.cam.tz = tz0; await aller(B, pied(sc, P).x, P.y, 220);
        break;
      }
      if (gm === 'culotte') {
        // à la culotte : il colle au porteur pendant toute son avancée, comme son ombre, puis lui chipe le ballon
        sc.dire(0, 0, phrase('culotte', nom));
        const ox = 5, oy = ny < 50 ? 5 : -5;
        await Promise.all([avance, courbe(moi, nx + ox, ny + oy, 560, 2)]);
        await contact(touche);
        await Promise.all([aller(moi, P.x - 1, P.y + oy * 0.4, 200), vaciller(P, 380), aller(B, P.x - 8, P.y + oy * 1.4, 260, frappe)]);
        await aller(B, pied(sc, P).x, P.y, 220);
        break;
      }
      sc.dire(0, 0, phrase('marquage', nom));
      const cible = sc.eux.appui.reduce((a, b) => (Math.abs(b.x - nx) < Math.abs(a.x - nx) ? b : a));
      await attendre(170); await contact(touche);
      await courbe(moi, Math.max(62, cible.x - 10), cible.y + (cible.y < 50 ? 6 : -6), tempsCourse(moi, cible.x - 10, cible.y, 0.09, 380, 620), 4);
      await avance;
      break;
    }
    case 'interception': {
      const v = window.DEF_TEST || gesteDe(c) || 'pied';
      sc.dire(0, 0, phrase(v === 'tete' ? 'intercTete' : v === 'anticipation' ? 'anticipation' : 'interception', nom));
      if (v === 'anticipation') {
        // anticipation : il a lu la passe avant qu'elle parte, il se place devant le receveur et attend le ballon
        const ap = sc.eux.appui[0];
        await Promise.all([avance, courbe(moi, ap.x - 7, ap.y + (ap.y < 50 ? 2 : -2), 500, 4)]);
        await contact(() => Son.touche()); fxTrace(sc, ecran(B), proj(ap.x - 3, ap.y));
        await allerSon(B, moi.x + 3, moi.y, 300, frappe, touche); vaciller(ap, 320);
        await aller(B, pied(sc, P).x, P.y, 340, frappe);
        break;
      }
      await avance;
      const ap = sc.eux.appui[0], mx = (P.x + ap.x) / 2, my = (P.y + ap.y) / 2;
      courbe(moi, mx, my, 360, 5);
      await attendre(150); await contact(() => Son.touche());
      fxTrace(sc, ecran(B), proj(ap.x, ap.y));
      if (v === 'tete') { const l = lober(B, mx + 3, my, 300, 7); await attendre(240); sauter(moi, 260); touche(); await l; }
      else await allerSon(B, mx + 3, my, 280, frappe, touche);
      await aller(B, pied(sc, P).x, P.y, 340, frappe);
      break;
    }
    case 'tacle': {
      const v = window.DEF_TEST || gesteDe(c) || 'debout';
      if (v === 'epaule') {
        // duel d'épaule : les deux courent collés, épaule contre épaule, le porteur est déséquilibré
        sc.dire(0, 0, phrase('epaule', nom));
        await Promise.all([avance, courbe(moi, nx + 2, ny + (ny < 50 ? 7 : -7), 560, 3)]);
        await contact(touche); const tz0 = sc.cam.tz; sc.cam.tz = 1.5;
        await Promise.all([aller(moi, P.x + 1, P.y + (ny < 50 ? 3.5 : -3.5), 160), vaciller(P, 360), vaciller(moi, 300), aller(B, B.x - 3, B.y + (ny < 50 ? -4 : 4), 260, frappe)]);
        sc.cam.tz = tz0; await aller(B, pied(sc, P).x, P.y, 220);
        break;
      }
      sc.dire(0, 0, phrase(v === 'glisse' ? 'tacle' : v === 'retour' ? 'tacleRetour' : 'tacleDebout', nom));
      if (v === 'retour') {
        // il était battu : il revient de derrière à toute vitesse et tacle par le côté au dernier moment
        await Promise.all([avance, courbe(moi, nx + 6, ny + (ny < 50 ? 6 : -6), 560, ny < 50 ? 8 : -8)]);
        moi.plonge = true; poseGlissade(moi, 300);
        await allerSon(moi, B.x - 1, B.y + (ny < 50 ? 3 : -3), 240, frappe, touche);
        setTimeout(() => { moi.plonge = false; }, 400 * LENT);
        const [sx, sy] = ecran(B); fxPoussiere(sc, sx, sy);
        await Promise.all([vaciller(P, 380), aller(B, B.x - 10, B.y + (ny < 50 ? -12 : 12), 260, frappe)]);
        await aller(B, pied(sc, P).x, P.y, 300);
        break;
      }
      await avance;
      if (v === 'glisse') {
        // tacle glissé : il part de loin, file au ras du sol
        await aller(moi, B.x - 16, B.y + 7, 220);
        moi.plonge = true; poseGlissade(moi, 320);
        await allerSon(moi, B.x - 4.5, B.y + 0.5, 260, frappe, touche); // son pied (devant lui) touche le ballon
        setTimeout(() => { moi.plonge = false; }, 400 * LENT);
        const [sx, sy] = ecran(P); fxPoussiere(sc, sx, sy); fxPoussiere(sc, sx - 6, sy + 3);
      } else {
        await allerSon(moi, B.x - 5, B.y + 1.5, 300, doux, touche);
      }
      // le ballon part de SON pied, vers l'avant et de côté
      await Promise.all([vaciller(P, 380), aller(B, moi.x + 10, moi.y + (moi.y < 50 ? 9 : -9), 240, frappe)]);
      await aller(B, pied(sc, P).x, P.y, 280);
      aller(moi, moi.x - 6, moi.y + 4, 280);
      break;
    }
    case 'gardien': {
      const v = window.DEF_TEST || gesteDe(c) || 'ligne';
      sc.dire(0, 0, phrase(meme ? 'doubleParade' : v === 'sortie' ? 'sortie' : v === 'poings' ? 'poings' : v === 'claquette' ? 'claquette' : 'gardien', nom));
      if (v === 'claquette') {
        // claquette : la frappe file sous la barre, il s'envole et la détourne du bout des doigts par-dessus
        const cy = borne(P.y, 42, 58);
        await avance; await contact(() => Son.frappe());
        const l = lober(B, 6, cy + (cy < 50 ? 3 : -3), 460, 8);
        await attendre(250); await Promise.all([aller(moi, 7, cy + (cy < 50 ? 3 : -3), 200), sauter(moi, 340)]);
        await l; touche(); fxEtincelle(sc, ...ecran(B));
        if (sc.rate) { await lober(B, 22, cy + (cy < 50 ? 10 : -10), 360, 6); await aller(P, 26.5, cy + (cy < 50 ? 10 : -10), 300); await aller(moi, 9, 50, 300); break; } // il détourne… mais le ballon revient
        await lober(B, -6, cy + (cy < 50 ? 8 : -8), 380, 14);
        await aller(moi, 9, 50, 420);
        break;
      }
      if (v === 'poings') {
        // centre aérien : il sort dans la foule et boxe le ballon loin de sa surface
        const cy = borne(P.y + (P.y < 50 ? 14 : -14), 36, 64);
        await Promise.all([avance, lober(B, 22, cy, 600, 11)]);
        await Promise.all([courbe(moi, 18, cy, 300, 0, frappe), sauter(moi, 320)]);
        await contact(touche); fxEtincelle(sc, ...ecran(B));
        if (sc.rate) {
          // il boxe, mais pas assez loin : le ballon retombe dans les pieds d'un attaquant, le danger reste
          sc.dire(0, 0, phrase('poingsRate', nom));
          await lober(B, 34, cy + (cy < 50 ? -6 : 6), 420, 6);
          await Promise.all([aller(P, 38.5, cy + (cy < 50 ? -6 : 6), 300), aller(moi, 9, 50, 420)]);
          await aller(B, 34, cy + (cy < 50 ? -6 : 6), 60);
          break;
        }
        await lober(B, 70, cy + (cy < 50 ? -20 : 20), 520, 12);
        await aller(moi, 9, 50, 420);
        break;
      }
      await avance;
      if (v === 'sortie') { await courbe(moi, 24, borne(P.y, 38, 62), 360, 0, frappe); await contact(touche); await sauter(moi, 260); await aller(moi, 9, borne(P.y, 44, 56), 420); }
      else { await aller(moi, 9, borne(P.y, 44, 56), 320); await contact(touche); await sauter(moi, 300); }
      break;
    }
    default: await contact(touche); await avance;
  }
}

// VAR : l'image se fige, la ligne de hors-jeu se trace, puis le verdict. Renvoie quand c'est fini.
async function varVerif(sc, annule) {
  if (!sc || !sc.ov) return;
  const z = sc.ov.querySelector('.ap-terrain'), w = document.createElement('div'); w.className = 'ap-var';
  w.innerHTML = `<div class="var-cadre"><b class="lil">VAR</b><span>Vérification…</span></div><div class="var-ligne"></div>`;
  z.appendChild(w); Son.nappe && Son.nappe(0.9, 1400, 0.05, 0.5);
  requestAnimationFrame(() => w.classList.add('on'));
  await attendre(1900);
  w.classList.add(annule ? 'non' : 'oui');
  w.querySelector('span').textContent = annule ? 'Hors-jeu : but refusé' : 'But validé';
  if (annule) { Son.sifflet(false); const e = sc.ov.querySelector('#apSc'); if (e) e.textContent = `${S.score.p} - ${S.score.ia}`; } else Son.but();
  await attendre(1300);
  w.remove();
}
// fin de l'action selon le résultat. Renvoie true si le son du résultat a été joué ici.
async function finAction(sc, issue) {
  if (!sc) return false;
  const B = sc.ballon, cols = [S.eq.p.c1 || '#ffd23f', S.eq.p.c2 || '#fff', '#ffd23f'];
  const majScore = (p, ia) => { const e = sc.ov.querySelector('#apSc'); if (e) { e.textContent = `${S.score.p + p} - ${S.score.ia + ia}`; e.classList.add('ap-tape'); } };
  if (sc.att) {
    if (issue === 'occasion') { if (sc.tireur) sc.actif(sc.tireur.o); return cameraTV(sc, 'occasion'); }
    if (issue !== 'but' && issue !== 'rate') return false;
    let t = sc.tireur ? sc.tireur.o : null;
    if (!t) {
      t = sc.joueurs[sc.buteur] || sc.joueurs[sc.porteur] || Object.values(sc.joueurs)[0];
      const tx = borne(Math.max(t.x, 236), 230, 246), ty = borne(t.y, 36, 64);
      sc.dire(0, 0, phrase('frappe', nomCourt(sc.buteur)));
      await aller(t, tx - 4.5, ty, 320); await contact(() => Son.touche()); await aller(B, tx, ty, 280, frappe);
    }
    sc.actif(t);
    // la conclusion se joue en caméra TV, puis on revient au ciel pour la suite
    await cameraTV(sc, issue);
    const gk = sc.eux.gk, vy = t.y < 50 ? 56 : 44;
    if (issue === 'but') {
      poser(B, 305, vy); majScore(1, 0); fxFilet(sc.filetHaut); fxFoule(sc);
      const [gx, gy] = proj(300, vy); fxConfettis(sc, gx, gy + 8, cols);
      // le buteur file vers le poteau de corner, les copains le rejoignent
      const coin = t.y < 50 ? 8 : 92, potes = [...new Set(Object.values(sc.joueurs))].filter(o => o !== t).concat(sc.partenaires).slice(0, 3);
      sc.cam.focus = () => ecran(t); sc.cam.tz = 1.45;
      const course = aller(t, 280, coin, 900, doux);
      potes.forEach((o, i) => aller(o, 266 - i * 6, coin + (coin < 50 ? 8 + i * 6 : -8 - i * 6), 1100 + i * 120, doux));
      await course; sauter(t, 300).then(() => sauter(t, 300));
      await attendre(450);
      return true;
    }
    poser(B, 289, vy); sc.cam.focus = proj(270, 50); sc.cam.tz = 1.5;
    aller(gk, 289, 50, 300); await aller(B, 289, 50, 300);
    return true;
  }
  // défense
  const P = sc.eux.porteur, G = sc.gardien;
  const approche = async () => {
    const py = borne(P.y, 38, 62), px = Math.min(P.x, 74);
    // deux des miens viennent cadrer le tireur : un entre lui et le but, un sur le côté
    const miens = [...new Set(Object.values(sc.joueurs))].filter(o => o !== G).sort((a, b) => Math.hypot(a.x - px, a.y - py) - Math.hypot(b.x - px, b.y - py)).slice(0, 2);
    const cadre = miens.map((o, i) => (i === 0 ? courbe(o, px - 13, py + (50 - py) * 0.3, 460, 4) : courbe(o, px - 3, py + (py < 50 ? 13 : -13), 520, -4)));
    if (P.x > 74) await Promise.all([aller(P, px, py, 440), aller(B, px - 4.5, py, 440), ...cadre]); else await Promise.all(cadre);
  };
  if (issue === 'stoppe' || issue === 'tirAdverse' || issue === 'butAdverse') {
    await approche(); sc.cam.focus = proj(40, 50); sc.cam.tz = 1.6;
    const fait = await cameraTV(sc, issue);
    if (issue === 'tirAdverse') return false;
    const vy = P.y < 50 ? 56 : 44;
    if (issue === 'butAdverse') { poser(B, -4, vy); majScore(0, 1); fxFilet(sc.filetBas); sc.cam.shake = 1.2; return fait; }
    // le ballon est dégagé loin du but
    const d = sc.joueurs[sc.pts[sc.pts.length - 1].c.ji] || G; sc.actif(d);
    poser(B, 30, vy); fxFoule(sc);
    await Promise.all([aller(B, 70, vy < 50 ? 20 : 80, 420, frappe), vaciller(P, 320)]);
    return fait;
  }
  return false;
}

// petit coup sur un chiffre du calcul, au moment exact du son
function frapperChiffre(id) { const e = SCENE && SCENE.ov && SCENE.ov.querySelector(id); if (!e) return; e.classList.remove('ap-tape'); void e.offsetWidth; e.classList.add('ap-tape'); }
// le calcul et la jauge en bas de l'écran d'action
function majActionPlein() {
  if (!SCENE || !SCENE.ov || !S || !S.anim) return;
  const a = S.anim, q = id => SCENE.ov.querySelector(id);
  q('#apPts').textContent = a.pts; q('#apMult').textContent = fmt(a.mult == null ? a.r.combo.mult : a.mult);
  // la jauge monte à chaque carte : points × combo du moment ; le total exact arrive après le multiplicateur
  const prov = Math.round(a.pts * (a.mult == null ? a.r.combo.mult : a.mult)), tot = a.total == null ? prov : a.total;
  const T = q('#apTot'); T.textContent = a.total == null ? (a.pts ? '≈ ' + prov : '?') : a.total; T.classList.toggle('prov', a.total == null);
  { const f = q('#apFill'), k = Math.min(1, tot / (refCible() * 1.3)); if (f.parentElement.classList.contains('thermo')) f.style.clipPath = `inset(0 ${((1 - k) * 100).toFixed(2)}% 0 0)`; else f.style.transform = `scaleX(${k})`; }
}
function fermerActionPlein() {
  finirAnims();
  const ov = SCENE && SCENE.ov; if (!ov) return;
  ov.remove(); SCENE.ov = null; // v85 : coupe franche, pas de fondu qui superpose l'action et l'écran du match
}
