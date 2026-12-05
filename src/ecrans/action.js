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
  const brut = Math.min(50, now - ANIM.last), dt = brut / LENT; ANIM.last = now;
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
function poser(o, x, y) {
  const dx = x - o.x, dy = y - o.y; o.x = x; o.y = y;
  const [sx, sy] = proj(x, y); o.g.setAttribute('transform', `translate(${sx.toFixed(1)},${sy.toFixed(1)})`);
  const d = Math.hypot(dx, dy * 1.9);
  if (o.joueur && d > 0.05) {
    // il se tourne en douceur vers sa course, et ses jambes et ses bras battent la mesure
    const cible = Math.atan2(-dx, dy * 1.9) * 180 / Math.PI; let dA = ((cible - o.ang + 540) % 360) - 180;
    o.ang += dA * Math.min(1, 0.35 + d * 0.08); if (!o.plonge && !o.spin) o.corps.setAttribute('transform', `rotate(${o.ang.toFixed(0)})`);
    o.phase = (o.phase || 0) + d * 0.55; o.tPose = performance.now(); o.repos = false; membres(o, Math.sin(o.phase));
  }
  if (o.motif && d > 0.02) { o.rot = (o.rot || 0) + d * 22; o.motif.setAttribute('transform', `rotate(${(o.rot % 360).toFixed(0)})`); }
}
function membres(o, k) {
  const [jg, jd, bg, bd] = o.membres;
  jg.setAttribute('cx', (2.6 * k).toFixed(2)); jd.setAttribute('cx', (-2.6 * k).toFixed(2));
  bg.setAttribute('cx', (-1.6 * k).toFixed(2)); bd.setAttribute('cx', (1.6 * k).toFixed(2));
}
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
    el('rect', { x: 0, y: 0, width: 190, height: 300, fill: '#050525', opacity: 0.44 }, g);
    [[0, 0], [190, 0], [0, 300], [190, 300]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 120, fill: 'url(#taSpot)' }, g));
    return null;
  }
  if (met === 'soleil') { el('rect', { x: 0, y: 0, width: 190, height: 300, fill: '#fff3b0', opacity: 0.06 }, g); return null; }
  const n = { pluie: 38, neige: 42, vent: 9 }[met] || 0;
  if (met === 'pluie') el('rect', { x: 0, y: 0, width: 190, height: 300, fill: '#0b2a4a', opacity: 0.18 }, g);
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
  doubleParade: ['{n} est sur tous les ballons', '{n} se démultiplie']
};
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
  const peau = o.gk ? o.c2 : '#e9b98f';
  const jg = el('ellipse', { rx: 2.3, ry: 1.5, cy: -2.3, fill: '#1b1b1b' }, corps), jd = el('ellipse', { rx: 2.3, ry: 1.5, cy: 2.3, fill: '#1b1b1b' }, corps);
  const bg = el('circle', { r: 1.7, cy: -6.4, fill: o.gk ? o.c2 : peau, stroke: '#000', 'stroke-width': 0.5 }, corps), bd = el('circle', { r: 1.7, cy: 6.4, fill: o.gk ? o.c2 : peau, stroke: '#000', 'stroke-width': 0.5 }, corps);
  // maillot : couleur principale, liseré de la deuxième (sauf si elle est claire : un liseré blanc mangerait le maillot)
  el('ellipse', { rx: 3.8, ry: 6.2, fill: o.c1, stroke: clair(o.c2) && !clair(o.c1) ? '#111' : o.c2, 'stroke-width': 1 }, corps);
  if (clair(o.c2) && !clair(o.c1)) el('rect', { x: -0.6, y: -5.6, width: 1.2, height: 11.2, rx: 0.6, fill: o.c2, opacity: 0.85 }, corps);
  el('circle', { r: 2.9, cx: 0.4, fill: CHEVEUX[(o.num || x | 0) % CHEVEUX.length], stroke: '#000', 'stroke-width': 0.6 }, corps);
  if (o.num != null && !o.part) { const b = el('g', { transform: 'translate(5.2,4.6)', class: 'tk-badge' }, g); el('circle', { r: 3.1, fill: '#120a33', stroke: o.c1, 'stroke-width': 0.8 }, b); const t = el('text', { y: 1.5, class: 'tk-num', fill: '#fff' }, b); t.textContent = o.num; }
  if (o.nom) {
    const tag = el('g', { class: 'tk-tag', transform: 'translate(0,-16)' }, g), w = o.nom.length * 3.3 + 8;
    el('rect', { x: -w / 2, y: -5, width: w, height: 9, rx: 4.5, fill: '#120a33', stroke: '#ffd23f', 'stroke-width': 0.6 }, tag);
    const t = el('text', { y: 1.8, class: 'tk-nom' }, tag); t.textContent = o.nom;
    var etiquette = (nom) => { const w2 = nom.length * 3.3 + 8; tag.firstChild.setAttribute('x', -w2 / 2); tag.firstChild.setAttribute('width', w2); t.textContent = nom; };
  }
  const j = { g, saut, corps, membres: [jg, jd, bg, bd], x, y, joueur: true, etiquette, ang: o.vers || -90, ancre: { x, y } };
  poser(j, x, y); j.corps.setAttribute('transform', `rotate(${j.ang})`); return j;
}

function creerScene(r) {
  if (!r.valides.length) return null;
  LENT = (() => { try { return localStorage.getItem('carton-plein-rapide') ? 0.2 : LENT_NORMAL; } catch (e) { return LENT_NORMAL; } })();
  finirAnims();
  const att = enAttaque();
  const pts = [...r.pts].sort((a, b) => (ORDRE_GESTE[a.c.t] ?? 2) - (ORDRE_GESTE[b.c.t] ?? 2));
  const buteur = att ? buteurDe(r) : null;
  if (att) { const k = pts.findIndex(p => (p.c.t === 'frappe' || p.c.t === 'tete') && p.c.ji === buteur); if (k >= 0) pts.push(pts.splice(k, 1)[0]); }
  const ancien = $('#actionPlein'); if (ancien) ancien.remove();
  const ov = document.createElement('div'); ov.id = 'actionPlein';
  const R = refCible(), sb = att ? seuilBut() : 1, F = S.fourchette;
  const reperes = S.comp === 'direct' ? '' : F ? `<span class="ap-bande" style="left:${F[0] * sb / R / 1.3 * 100}%;width:${(F[1] - F[0]) * sb / R / 1.3 * 100}%"></span>` : `<span class="ap-rep" style="left:${sb * 100 / 1.3}%"></span><span class="ap-rep occ" style="left:${70 / 1.3}%"></span>`;
  const eqP = S.eq.p, eqA = S.eq.ia;
  ov.innerHTML = `<div class="ap-haut lil">${att ? 'Ton attaque' : 'Ta défense'} · ${r.combo.nom}</div>
    <div class="ap-terrain">
      <div class="ap-score"><b class="lil">${eqP.court}</b><span class="lil" id="apSc">${S.score.p} - ${S.score.ia}</span><b class="lil">${eqA.court}</b><i>${S.minute || 0}’</i></div>
      <div class="ap-comm" id="apLeg">&nbsp;</div>
    </div>
    <div class="ap-cartes">${pts.map((p, i) => `<span class="ap-ch k-${couleurCarte(p.c)}" data-i="${i}">${img(ICT[p.c.t] || 'ballon', 'mini-ic')}<b>+${p.v}</b></span>`).join('')}</div>
    <div class="ap-calc lil"><span id="apPts">0</span><small>points</small><b>×</b><span id="apMult">${fmt(r.combo.mult)}</span><small>combo</small><b>=</b><span id="apTot" class="tot">?</span></div>
    <div class="ap-jauge"><i id="apFill"></i>${reperes}</div>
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

  const racine = el('svg', { viewBox: '0 0 190 300', class: 'terrain-action', 'aria-label': 'L’action sur le terrain' }, ov.querySelector('.ap-terrain'));
  const cam = el('g', {}, racine);
  const decor = dessinerTerrain(cam, domicile.c1 || '#888', domicile.c2 || '#ddd');
  const sc = { ov, att, pts, buteur, i: 0, dernier: null, porteur: null, tireur: null, joueurs: {}, partenaires: [], eux: {} };
  sc.foule = decor.foule; sc.filetHaut = decor.filetHaut; sc.filetBas = decor.filetBas;
  sc.fxSous = el('g', {}, cam); sc.trace = el('polyline', { fill: 'none', stroke: '#fff', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.45 }, cam);
  sc.calque = el('g', {}, cam);
  const calqueBallon = el('g', {}, cam); sc.fx = el('g', {}, cam);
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
    sc.eux = { gk: jeton(sc, 291, 50, { gk: true, c1: gkEux[0], c2: gkEux[1], vers: 90 }), def: [ad(252, 36), ad(254, 64), ad(234, 50)], mil: [ad(206, 22), ad(198, 78)] };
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
  if (att) { sc.porteur = pts[0].c.ji; const p = sc.joueurs[sc.porteur]; poser(B, p.x + 4.5, p.y); }
  else poser(B, sc.eux.porteur.x - 4.5, sc.eux.porteur.y);

  // caméra : suit le ballon avec un peu d'avance vers le but, se rapproche au moment du tir
  const [bx, by] = ecran(B);
  sc.cam = { x: bx, y: by + (att ? -30 : 30), z: 1.22, tz: 1.22, shake: 0, focus: null };
  const hist = [];
  ANIM.continu.add((dt, brut) => {
    const K = sc.cam, [sx, sy] = ecran(B);
    const [tx, ty] = typeof K.focus === 'function' ? K.focus() : K.focus || [sx * 0.85 + 95 * 0.15, sy + (att ? -32 : 32)];
    const k = 1 - Math.exp(-dt / 230);
    K.x += (tx - K.x) * k; K.y += (ty - K.y) * k; K.z += (K.tz - K.z) * (1 - Math.exp(-dt / 320));
    const hw = 95 / K.z, hh = 150 / K.z;
    const cx = hw - 14 > 190 - hw + 14 ? 95 : borne(K.x, hw - 14, 190 - hw + 14), cy = borne(K.y, hh - 24, 300 - hh + 24);
    const ox = K.shake ? hasardFx(-K.shake, K.shake) : 0, oy = K.shake ? hasardFx(-K.shake, K.shake) : 0;
    K.shake = K.shake > 0.05 ? K.shake * Math.exp(-brut / 140) : 0;
    cam.setAttribute('transform', `translate(95,150) scale(${K.z.toFixed(3)}) translate(${(-cx + ox).toFixed(2)},${(-cy + oy).toFixed(2)})`);
    // traînée du ballon quand il va vite
    hist.push([sx, sy - (B.h || 0)]); if (hist.length > 7) hist.shift();
    const v = Math.hypot(hist[hist.length - 1][0] - hist[0][0], hist[hist.length - 1][1] - hist[0][1]);
    sc.trace.setAttribute('points', v > 14 ? hist.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') : '');
  });
  if (meteo) ANIM.continu.add(meteo);
  // ambiance : chacun suit l'action à sa façon (les adversaires coulissent vers le ballon, les gardiens se placent)
  const amb = att ? [...sc.eux.def, ...sc.eux.mil, ...sc.partenaires, ...Object.values(sc.joueurs)] : [...sc.eux.appui, ...sc.eux.fond, ...Object.values(sc.joueurs).filter(o => o !== sc.gardien)];
  const gks = att ? [sc.eux.gk] : [sc.gardien];
  const mesJ = new Set(Object.values(sc.joueurs)), tous = [...new Set([...amb, ...gks, ...(att ? [] : [sc.eux.porteur])])].filter(Boolean);
  ANIM.continu.add(dt => {
    const vmax = 0.011 * dt, now = performance.now();
    const viser = (o, tx, ty) => { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); if (d < 0.3) return; const k = Math.min(1, vmax / d); poser(o, o.x + dx * k, o.y + dy * k); };
    // bloc zonal : chacun garde son couloir et ne fait que coulisser vers le ballon
    new Set(amb).forEach(o => { if (o.occ > 0 || o.plonge) return; const eux = !mesJ.has(o); viser(o, o.ancre.x + (B.x - o.ancre.x) * (eux ? 0.1 : 0.05), o.ancre.y + (B.y - o.ancre.y) * (eux ? 0.18 : 0.08)); });
    gks.forEach(o => { if (o && !(o.occ > 0) && !o.plonge) viser(o, o.ancre.x, 50 + (B.y - 50) * 0.35); });
    // personne ne se marche dessus : deux joueurs trop proches s'écartent doucement
    for (let i = 0; i < tous.length; i++) for (let j = i + 1; j < tous.length; j++) {
      const a = tous[i], b = tous[j], dx = b.x - a.x, dy = (b.y - a.y) * 1.9, d = Math.hypot(dx, dy), R = 16;
      if (d >= R || d < 0.01) continue;
      const f = (R - d) * 0.09 * Math.min(1, dt / 16), ux = dx / d, uy = dy / d / 1.9, la = !(a.occ > 0) && !a.plonge, lb = !(b.occ > 0) && !b.plonge;
      if (la) { poser(a, a.x - ux * f, a.y - uy * f); a.ancre.x = a.x; a.ancre.y = a.y; }
      if (lb) { poser(b, b.x + ux * f, b.y + uy * f); b.ancre.x = b.x; b.ancre.y = b.y; }
    }
    // à l'arrêt, les jambes reviennent au repos
    tous.forEach(o => { if (!o.repos && o.membres && now - (o.tPose || 0) > 140) { o.repos = true; membres(o, 0); } });
  });
  demarrerAnim();
  const legende = ov.querySelector('#apLeg');
  sc.dire = (x, y, txt) => { legende.textContent = txt; legende.classList.remove('ta-pop'); void legende.offsetWidth; legende.classList.add('ta-pop'); };
  sc.actif = o => { sc.calque.querySelectorAll('.tk.actif').forEach(e => e.classList.remove('actif')); if (o) o.g.classList.add('actif'); };
  return sc;
}

const pied = (sc, o) => ({ x: o.x + (sc.att ? 4.5 : -4.5), y: o.y });
async function passerA(sc, vers, d, lob) {
  const cible = pied(sc, vers);
  fxTrace(sc, ecran(sc.ballon), proj(cible.x, cible.y));
  const loin = Math.hypot(cible.x - sc.ballon.x, (cible.y - sc.ballon.y) * 1.9) > 55;
  if (lob) await lober(sc.ballon, cible.x, cible.y, d, 9); else if (loin) await lober(sc.ballon, cible.x, cible.y, d, 3); else await aller(sc.ballon, cible.x, cible.y, d, frappe);
}
const plusProche = (L, o) => L.reduce((a, b) => (Math.hypot(b.x - o.x, b.y - o.y) < Math.hypot(a.x - o.x, a.y - o.y) ? b : a));

// un geste par carte ; impact() tombe au contact du ballon (points + son + effet)
async function gesteSuivant(sc, impact) {
  if (!sc || sc.i >= sc.pts.length) { if (impact) impact(); return; }
  const k = sc.i++, P = sc.pts[k], c = P.c, moi = sc.joueurs[c.ji], nom = nomCourt(c.ji), meme = sc.dernier === c.ji;
  const suivant = sc.pts[k + 1] ? sc.pts[k + 1].c : null, lui = suivant ? sc.joueurs[suivant.ji] : null;
  const puce = sc.ov.querySelector(`.ap-ch[data-i="${k}"]`); if (puce) puce.classList.add('en-cours');
  let fait = false;
  const touche = () => {
    if (fait) return; fait = true; if (impact) impact();
    const [sx, sy] = ecran(moi); fxAnneau(sc, sx, sy); fxPoints(sc, sx, sy, '+' + P.v);
    if (puce) { puce.classList.remove('en-cours'); puce.classList.add('fait'); }
  };
  sc.dernier = c.ji; sc.actif(moi); if (moi.etiquette) moi.etiquette(nom);
  try {
    if (sc.att) await gesteAttaque(sc, c, moi, nom, meme, suivant, lui, touche);
    else await gesteDefense(sc, c, moi, nom, meme, touche);
  } finally { touche(); }
  await attendre(140);
}

async function gesteAttaque(sc, c, moi, nom, meme, suivant, lui, touche) {
  const B = sc.ballon;
  // le ballon n'est pas à lui : un coéquipier lui donne d'abord
  if (sc.porteur !== c.ji) { await contact(() => Son.touche()); await passerA(sc, moi, tempsCourse(sc.ballon, moi.x, moi.y, 0.16, 260, 520)); sc.porteur = c.ji; }
  // le milieu adverse se replace un peu à chaque geste
  sc.eux.mil.forEach(m => { if (!(m.occ > 0)) aller(m, Math.max(m.x - 6, 170), m.y + (moi.y - m.y) * 0.06, 600); });
  switch (c.t) {
    case 'passe': {
      if (lui && lui !== moi) {
        const loin = Math.hypot(lui.x - moi.x, (lui.y - moi.y) * 1.9) > 75, v = loin && Math.random() < 0.6 ? 'longue' : unDe(['sol', 'profondeur']);
        sc.dire(0, 0, phrase(v === 'longue' ? 'passeLongue' : v === 'profondeur' ? 'passeProf' : 'passe', nom, nomCourt(suivant.ji)));
        if (v === 'profondeur') {
          // le ballon part dans l'espace, le receveur s'élance dessus en courbe
          const rx = borne(lui.x + 26, 70, 250), ry = borne(lui.y + (lui.y < 50 ? -6 : 6), 10, 90), dCourse = tempsCourse(lui, rx - 4.5, ry, 0.1, 420, 760);
          courbe(lui, rx - 4.5, ry, dCourse, unDe([-8, 8]));
          await attendre(80); await contact(touche); fxTrace(sc, ecran(B), proj(rx, ry));
          await aller(B, rx, ry, dCourse * 0.92, frappe);
        } else {
          const rx = borne(lui.x + (v === 'sol' ? 6 : 10), 60, 250), ry = lui.y;
          aller(lui, rx, ry, tempsCourse(lui, rx, ry, 0.08, 300, 520));
          await attendre(90); await contact(touche);
          if (v === 'longue') { fxTrace(sc, ecran(B), proj(rx + 4.5, ry)); await lober(B, rx + 4.5, ry, 620, 10); } else await passerA(sc, { x: rx, y: ry }, 360);
        }
        sc.porteur = suivant.ji;
      } else {
        sc.dire(0, 0, phrase(meme ? 'uneDeux' : 'passeVa', nom));
        const p = sc.partenaires.reduce((a, b) => (Math.abs(b.y - moi.y) > Math.abs(a.y - moi.y) ? b : a));
        const px = borne(moi.x + 28, 60, 245), py = p.y < 50 ? 26 : 74;
        aller(p, px, py, 320);
        await contact(touche); await passerA(sc, { x: px, y: py }, 320);
        const nx = borne(moi.x + 40, 60, 250), course = courbe(moi, nx, moi.y, 540, py < 50 ? 6 : -6);
        await attendre(150); await contact(() => Son.touche()); await passerA(sc, { x: nx, y: moi.y }, 360); await course;
      }
      break;
    }
    case 'course': {
      const v = meme ? 'longue' : unDe(['droite', 'diagonale', 'diagonale']);
      sc.dire(0, 0, phrase(v === 'diagonale' ? 'diagonale' : meme ? 'longue' : 'course', nom));
      const nx = borne(moi.x + (meme ? 44 : 34), 60, 250), ny = v === 'diagonale' ? borne(moi.y + (50 - moi.y) * 0.45, 14, 86) : moi.y;
      await contact(touche);
      const d = plusProche(sc.eux.def, { x: nx, y: ny }); aller(d, d.x - 6, d.y + (ny - d.y) * 0.35, 640);
      const dur = tempsCourse(moi, nx, ny, 0.075, 520, 760), bend = v === 'diagonale' ? (moi.y < 50 ? 7 : -7) : 0;
      // le ballon est poussé devant, par petites touches
      await Promise.all([courbe(moi, nx, ny, dur, bend), courbe(B, nx + 7, ny, dur * 0.97, bend, doux), attendre(dur * 0.45).then(() => Son.touche())]);
      await aller(B, nx + 4.5, ny, 120);
      break;
    }
    case 'dribble': {
      const v = meme ? 'crochet' : unDe(['crochet', 'petitPont', 'roulette']);
      sc.dire(0, 0, phrase(meme ? 'double' : v === 'crochet' ? 'dribble' : v, nom));
      const d = plusProche(sc.eux.def, moi);
      const fx = borne(d.x - 14, 60, 240), fy = d.y, my = moi.y + (fy - moi.y) * 0.6;
      await Promise.all([aller(d, fx + 8, fy, 380), aller(moi, fx - 8, my, 380), aller(B, fx - 3.5, my, 380)]);
      const cote = fy > 50 ? -1 : 1, px = borne(fx + 20, 60, 250), py = borne(fy + cote * 16, 12, 88);
      await contact(touche);
      if (v === 'petitPont') {
        // le ballon passe entre ses jambes, le dribbleur fait le tour
        await Promise.all([aller(B, fx + 22, fy, 320, frappe), courbe(moi, fx + 18, fy, 460, cote * 14), vaciller(d, 420)]);
        await aller(B, fx + 22.5, fy, 80);
      } else if (v === 'roulette') {
        // il tourne sur lui-même en passant
        const a0 = moi.ang; moi.spin = true; await Promise.all([courbe(moi, px, py, 480, cote * 6), aller(B, px + 4.5, py, 480), tween(480, u => { moi.corps.setAttribute('transform', `rotate(${(a0 + 360 * doux(u)).toFixed(0)})`); }), vaciller(d, 440)]); moi.spin = false;
      } else {
        await Promise.all([courbe(moi, px, py, 440, cote * 4), aller(B, px + 4.5, py, 440), vaciller(d, 440)]);
      }
      aller(d, d.x - 6, d.y, 320);
      break;
    }
    case 'centre': {
      const v = unDe(['haut', 'haut', 'tendu', 'retrait']), aile = moi.y < 50 ? 12 : 88, wx = v === 'retrait' ? 282 : borne(moi.x + 24, 200, 254);
      sc.dire(0, 0, phrase(v === 'haut' ? 'centre' : v === 'tendu' ? 'centreTendu' : 'retrait', nom));
      await Promise.all([courbe(moi, wx, aile, tempsCourse(moi, wx, aile, 0.09, 420, 700), aile < 50 ? 6 : -6), aller(B, wx + (v === 'retrait' ? 3 : 4.5), aile, tempsCourse(moi, wx, aile, 0.09, 420, 700))]);
      const recv = lui && lui !== moi ? lui : sc.partenaires[aile < 50 ? 1 : 0];
      const cx = v === 'retrait' ? 248 : 263, cy = v === 'retrait' ? (aile < 50 ? 40 : 60) : aile < 50 ? 56 : 44;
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
        const tx = c.t === 'tete' ? 263 : borne(Math.max(moi.x, 238), 230, 248), ty = c.t === 'tete' ? borne(moi.y, 44, 56) : borne(moi.y, 34, 66);
        sc.dire(0, 0, phrase(c.t === 'tete' ? 'tete' : 'frappe', nom));
        sc.cam.tz = 1.55;
        const d = plusProche(sc.eux.def, { x: tx, y: ty }); aller(d, tx + 9, ty + (ty > 50 ? -6 : 6), 420);
        await Promise.all([courbe(moi, tx - 4.5, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 320, 560), unDe([-4, 4])), aller(B, tx, ty, tempsCourse(moi, tx - 4.5, ty, 0.09, 320, 560))]);
        if (c.t === 'tete') sauter(moi, 280);
        await contact(touche);
        sc.tireur = { o: moi, t: c.t, ji: c.ji }; sc.porteur = c.ji;
      } else {
        sc.dire(0, 0, phrase('contre', nom));
        const d = plusProche(sc.eux.def, moi); await aller(d, moi.x + 14, moi.y, 300);
        await contact(() => { touche(); Son.frappe(); });
        await aller(B, moi.x + 13, moi.y, 160, frappe); vaciller(d, 280);
        const [sx, sy] = ecran(B); fxPoussiere(sc, sx, sy);
        await passerA(sc, lui || moi, 320);
        sc.porteur = (suivant || c).ji;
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
      sc.dire(0, 0, phrase('marquage', nom));
      const cible = sc.eux.appui.reduce((a, b) => (Math.abs(b.x - nx) < Math.abs(a.x - nx) ? b : a));
      await attendre(170); await contact(touche);
      await courbe(moi, Math.max(62, cible.x - 10), cible.y + (cible.y < 50 ? 6 : -6), tempsCourse(moi, cible.x - 10, cible.y, 0.09, 380, 620), 4);
      await avance;
      break;
    }
    case 'interception': {
      const v = unDe(['pied', 'tete']);
      sc.dire(0, 0, phrase(v === 'tete' ? 'intercTete' : 'interception', nom));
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
      const v = unDe(['glisse', 'debout']);
      sc.dire(0, 0, phrase(v === 'glisse' ? 'tacle' : 'tacleDebout', nom));
      await avance;
      if (v === 'glisse') {
        // tacle glissé : il part de loin, file au ras du sol
        await aller(moi, P.x - 16, P.y + 8, 220);
        await allerSon(moi, P.x - 3, P.y + 2, 260, frappe, touche);
        const [sx, sy] = ecran(P); fxPoussiere(sc, sx, sy); fxPoussiere(sc, sx - 6, sy + 3);
      } else {
        await allerSon(moi, P.x - 6, P.y + 4, 300, doux, touche);
      }
      await Promise.all([vaciller(P, 380), aller(B, P.x - 2, P.y + (v === 'glisse' ? 10 : -8), 220, frappe)]);
      await aller(B, pied(sc, P).x, P.y, 280);
      aller(moi, moi.x - 6, moi.y + 4, 280);
      break;
    }
    case 'gardien': {
      const v = P.x < 95 && Math.random() < 0.5 ? 'sortie' : 'ligne';
      sc.dire(0, 0, phrase(meme ? 'doubleParade' : v === 'sortie' ? 'sortie' : 'gardien', nom));
      await avance;
      if (v === 'sortie') { await courbe(moi, 24, borne(P.y, 38, 62), 360, 0, frappe); await contact(touche); await sauter(moi, 260); await aller(moi, 9, borne(P.y, 44, 56), 420); }
      else { await aller(moi, 9, borne(P.y, 44, 56), 320); await contact(touche); await sauter(moi, 300); }
      break;
    }
    default: await contact(touche); await avance;
  }
}

// fin de l'action selon le résultat. Renvoie true si le son du résultat a été joué ici.
async function finAction(sc, issue) {
  if (!sc) return false;
  const B = sc.ballon, cols = [S.eq.p.c1 || '#ffd23f', S.eq.p.c2 || '#fff', '#ffd23f'];
  const majScore = (p, ia) => { const e = sc.ov.querySelector('#apSc'); if (e) { e.textContent = `${S.score.p + p} - ${S.score.ia + ia}`; e.classList.add('ap-tape'); } };
  if (sc.att) {
    if (issue === 'occasion') { if (sc.tireur) sc.actif(sc.tireur.o); sc.dire(0, 0, 'Occasion ! À toi de tirer'); sc.cam.tz = 1.6; await attendre(320); return false; }
    if (issue !== 'but' && issue !== 'rate') return false;
    let t = sc.tireur ? sc.tireur.o : null;
    if (!t) {
      t = sc.joueurs[sc.buteur] || sc.joueurs[sc.porteur] || Object.values(sc.joueurs)[0];
      const tx = borne(Math.max(t.x, 236), 230, 246), ty = borne(t.y, 36, 64);
      sc.dire(0, 0, phrase('frappe', nomCourt(sc.buteur)));
      await aller(t, tx - 4.5, ty, 320); await contact(() => Son.touche()); await aller(B, tx, ty, 280, frappe);
    }
    sc.actif(t);
    const gk = sc.eux.gk, haut = t.y < 50, vy = issue === 'but' ? (haut ? 56 : 44) : borne(t.y, 44, 56);
    // ralenti et gros plan sur le but
    sc.cam.focus = proj(270, (t.y + vy) / 2); sc.cam.tz = 1.75;
    Son.nappe(1.1, 750, 0.08, 0.8);
    await attendre(380);
    const lent0 = LENT; LENT = LENT * 1.6;
    await contact(() => Son.frappe());
    const [sx, sy] = ecran(B); fxAnneau(sc, sx, sy, '#fff');
    if (issue === 'but') {
      // trois façons de marquer : frappe placée (enroulée), frappe puissante, ou ballon piqué si le gardien sort
      const v = t.x > 252 && Math.random() < 0.35 ? 'pique' : unDe(['placee', 'placee', 'puissante']);
      if (v === 'pique') {
        aller(gk, 278, t.y, 260); // le gardien sort, le tireur le lobe
        const l = lober(B, 304, vy, 520, 12), son = attendre(Math.max(0, 520 * 0.9 - Son.latence() * 1000 / LENT)).then(() => Son.but()); await l; await son;
      } else {
        plongerGardien(gk, 289, haut ? 40 : 60, 340); // il plonge du mauvais côté
        if (v === 'placee') { const son = attendre(Math.max(0, 400 * 0.8 - Son.latence() * 1000 / LENT)).then(() => Son.but()); await courbe(B, 304, vy, 400, haut ? -9 : 9, frappe); await son; }
        else await allerSon(B, 304, vy, 280, frappe, () => Son.but());
      }
      LENT = Math.min(LENT, lent0);
      const nom = nomCourt(sc.buteur || (sc.tireur && sc.tireur.ji));
      sc.dire(0, 0, `But de ${nom} !`); banniere(sc, 'BUT !', 'but', nom); eclair(sc); majScore(1, 0);
      sc.cam.shake = 2.2; fxFilet(sc.filetHaut); fxFoule(sc);
      const [gx, gy] = proj(300, vy); fxConfettis(sc, gx, gy + 8, cols);
      try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { }
      aller(B, 305, vy + (vy > 50 ? 1 : -1), 160);
      // le buteur file vers le poteau de corner, les copains le rejoignent
      const coin = t.y < 50 ? 8 : 92, potes = [...new Set(Object.values(sc.joueurs))].filter(o => o !== t).concat(sc.partenaires).slice(0, 3);
      sc.cam.focus = () => ecran(t); sc.cam.tz = 1.45;
      const course = aller(t, 280, coin, 900, doux);
      potes.forEach((o, i) => aller(o, 266 - i * 6, coin + (coin < 50 ? 8 + i * 6 : -8 - i * 6), 1100 + i * 120, doux));
      await course; sauter(t, 300).then(() => sauter(t, 300));
      await attendre(450);
      return true;
    }
    // tir non cadré, sur le poteau, capté ou repoussé
    const v = unDe(['capte', 'capte', 'repousse', 'repousse', 'poteau', 'cote']);
    if (v === 'poteau' || v === 'cote') {
      const py = v === 'poteau' ? (haut ? 41 : 59) : (haut ? 35 : 65);
      plongerGardien(gk, 288, py, 320);
      await allerSon(B, v === 'poteau' ? 299 : 306, py, 320, frappe, () => { Son.perdu(); Son.oh(); });
      LENT = Math.min(LENT, lent0);
      if (v === 'poteau') { Son.touche(); sc.cam.shake = 1.2; const [px, py2] = ecran(B); fxEtincelle(sc, px, py2); await lober(B, 268, py + (py < 50 ? -16 : 16), 460, 6); }
      sc.dire(0, 0, v === 'poteau' ? 'Sur le poteau !' : 'Juste à côté !'); banniere(sc, v === 'poteau' ? 'Poteau !' : 'À côté !', 'rate');
      return true;
    }
    const capte = v === 'capte', parade = plongerGardien(gk, 287, vy, 300);
    await allerSon(B, 285, vy, 320, frappe, () => { Son.perdu(); Son.oh(); });
    LENT = Math.min(LENT, lent0); await parade;
    const [px, py] = ecran(gk); fxEtincelle(sc, px, py);
    sc.dire(0, 0, capte ? 'Le gardien capte le ballon' : 'Parade du gardien !'); banniere(sc, capte ? 'Arrêté !' : 'Repoussé !', 'rate');
    if (capte) await aller(B, 289, vy, 140); else await lober(B, 272, vy < 50 ? vy - 30 : vy + 30, 420, 5);
    return true;
  }
  // défense
  const P = sc.eux.porteur, G = sc.gardien;
  const approche = async () => { if (P.x > 74) await Promise.all([aller(P, 74, borne(P.y, 38, 62), 440), aller(B, 69.5, borne(P.y, 38, 62), 440)]); };
  if (issue === 'stoppe') {
    const gk = sc.pts.length && sc.pts[sc.pts.length - 1].c.t === 'gardien';
    if (gk) {
      await approche(); sc.actif(G); sc.dire(0, 0, 'Ils frappent…'); sc.cam.focus = proj(35, 50); sc.cam.tz = 1.7;
      await contact(() => Son.frappe());
      const vy = P.y < 50 ? 44 : 56; plongerGardien(G, 10, vy, 260);
      await allerSon(B, 14, vy, 320, frappe, () => Son.arret());
      const [gx, gy] = ecran(G); fxEtincelle(sc, gx, gy);
      const nomG = Object.entries(sc.joueurs).find(([, o]) => o === G); sc.dire(0, 0, 'Quel arrêt !'); banniere(sc, 'Arrêt !', 'arret', nomG ? nomCourt(+nomG[0]) : ''); fxFoule(sc);
      await lober(B, 30, vy < 50 ? vy - 25 : vy + 25, 420, 5); // repoussé loin du but
      return true;
    }
    const d = sc.joueurs[sc.pts[sc.pts.length - 1].c.ji]; sc.actif(d);
    await allerSon(d, P.x - 5, P.y + 3, 280, doux, () => Son.arret());
    const [sx, sy] = ecran(P); fxPoussiere(sc, sx, sy);
    sc.dire(0, 0, 'Ballon récupéré !'); banniere(sc, 'Récupéré !', 'arret');
    await Promise.all([vaciller(P, 320), aller(B, d.x + 4.5, d.y, 220, frappe)]);
    await Promise.all([aller(d, d.x + 32, d.y, 460), aller(B, d.x + 36.5, d.y, 460)]);
    return true;
  }
  if (issue === 'tirAdverse') {
    await approche(); sc.dire(0, 0, 'Ils vont tirer, à toi de jouer !'); sc.cam.focus = proj(40, 50); sc.cam.tz = 1.6;
    await Promise.all([aller(P, Math.max(42, P.x - 12), P.y, 320), aller(B, Math.max(37.5, P.x - 16.5), P.y, 320)]);
    return false;
  }
  if (issue === 'butAdverse') {
    await approche(); sc.dire(0, 0, 'Ils frappent…'); sc.cam.focus = proj(35, 50); sc.cam.tz = 1.7;
    await contact(() => Son.frappe());
    const vy = P.y < 50 ? 56 : 44; plongerGardien(G, 10, P.y < 50 ? 40 : 60, 300);
    await allerSon(B, -4, vy, 360, frappe, () => { Son.perdu(); Son.oh(); });
    sc.dire(0, 0, 'But adverse'); majScore(0, 1); fxFilet(sc.filetBas); sc.cam.shake = 1.2;
    return true;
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
  q('#apFill').style.transform = `scaleX(${Math.min(1, tot / (refCible() * 1.3))})`;
}
function fermerActionPlein() {
  finirAnims();
  const ov = SCENE && SCENE.ov; if (!ov) return;
  ov.classList.remove('on'); setTimeout(() => ov.remove(), 260); SCENE.ov = null;
}
