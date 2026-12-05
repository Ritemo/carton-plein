// ---------- Caméra TV : la conclusion de l'action, au ralenti, vue derrière le tireur ----------
// C'est ici qu'on découvre l'issue : but direct, raté, ou mini-jeu (à toi de tirer / d'arrêter).
// Repère de l'image : 200 x 300, but au fond (poteaux x 55 et 145, barre y 108, ligne y 150), tireur au premier plan.
const TV = { G: 55, D: 145, BARRE: 108, LIGNE: 150 };

// un joueur vu de dos (tireur) ou de face (gardien, défenseur). Pieds à (0,0), hauteur environ 40.
function tvJoueur(p, o) {
  const g = el('g', {}, p), peau = o.peau || '#e8b48a', c1 = o.c1, c2 = o.c2, short = o.short || '#15112b', chaus = '#111';
  const jambe = (sx) => { const j = el('g', { transform: `translate(${sx},-15)` }, g); el('rect', { x: -1.7, y: 0, width: 3.4, height: 9, rx: 1.5, fill: peau }, j); el('rect', { x: -2, y: 5, width: 4, height: 6, rx: 1.4, fill: c2 }, j); el('path', { d: 'M-2.2 10.5 h4.6 l1.4 3 h-6 z', fill: chaus }, j); return j; };
  const jg = jambe(-2.6), jd = jambe(2.6);
  el('rect', { x: -6, y: -19, width: 12, height: 6.5, rx: 2, fill: short }, g);
  const bras = (sx) => { const b = el('g', { transform: `translate(${sx},-30)` }, g); el('rect', { x: -1.6, y: 0, width: 3.2, height: 6, rx: 1.4, fill: c1 }, b); el('rect', { x: -1.4, y: 5, width: 2.8, height: 7, rx: 1.3, fill: peau }, b); if (o.gants) el('circle', { cx: 0, cy: 12.5, r: 2.6, fill: o.gants, stroke: '#000', 'stroke-width': 0.6 }, b); return b; };
  const bg = bras(-7.4), bd = bras(7.4);
  el('path', { d: 'M-7 -31 Q0 -33.5 7 -31 L6.2 -17.5 Q0 -16.5 -6.2 -17.5 Z', fill: c1, stroke: 'rgba(0,0,0,.35)', 'stroke-width': 0.6 }, g);
  if (o.dos) {
    if (o.nom) { const t = el('text', { x: 0, y: -27.4, 'text-anchor': 'middle', 'font-size': 2.6, 'font-weight': 800, fill: c2, 'font-family': 'system-ui,sans-serif', 'letter-spacing': '.04em' }, g); t.textContent = o.nom.toUpperCase().slice(0, 9); }
    const n = el('text', { x: 0, y: -19.6, 'text-anchor': 'middle', 'font-size': 7.4, 'font-weight': 900, fill: c2, 'font-family': 'system-ui,sans-serif' }, g); n.textContent = o.num || '';
  } else el('path', { d: 'M-3 -31.5 L0 -28.5 L3 -31.5', fill: 'none', stroke: c2, 'stroke-width': 1.2 }, g);
  el('rect', { x: -1.6, y: -34, width: 3.2, height: 3, fill: peau }, g);
  el('circle', { cx: 0, cy: -37.2, r: 4.4, fill: peau }, g);
  el('path', { d: o.dos ? 'M-4.5 -37.5 Q-4.6 -42.4 0 -42.2 Q4.6 -42.4 4.5 -37.5 Q4 -35 0 -35.4 Q-4 -35 -4.5 -37.5Z' : 'M-4.5 -38 Q-4.4 -42.4 0 -42.2 Q4.4 -42.4 4.5 -38 Q2 -40 -4.5 -38Z', fill: o.cheveux || '#2a1a10' }, g);
  if (!o.dos) { el('circle', { cx: -1.5, cy: -37, r: 0.55, fill: '#1a1a1a' }, g); el('circle', { cx: 1.5, cy: -37, r: 0.55, fill: '#1a1a1a' }, g); }
  const J = { g, jg, jd, bg, bd, x: 0, y: 0, s: 1, rot: 0 };
  J.place = (x, y, s, rot = 0) => { J.x = x; J.y = y; J.s = s; J.rot = rot; g.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${s.toFixed(3)})`); };
  J.jambes = (a, b) => { jg.setAttribute('transform', `translate(-2.6,-15) rotate(${a.toFixed(0)})`); jd.setAttribute('transform', `translate(2.6,-15) rotate(${b.toFixed(0)})`); };
  J.bras = (a, b) => { bg.setAttribute('transform', `translate(-7.4,-30) rotate(${a.toFixed(0)})`); bd.setAttribute('transform', `translate(7.4,-30) rotate(${b.toFixed(0)})`); };
  return J;
}

// pose le décor : tribunes, panneaux, pelouse en perspective, surface, cage avec filet
function tvDecor(svg, couleurFoule) {
  const d = el('defs', {}, svg);
  d.innerHTML = `<linearGradient id="tvCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0820"/><stop offset="1" stop-color="#1d1840"/></linearGradient>
    <linearGradient id="tvHerbe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f8a44"/><stop offset="1" stop-color="#1f6e34"/></linearGradient>
    <radialGradient id="tvVig" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
    <filter id="tvFlou"><feGaussianBlur stdDeviation="0.6"/></filter>`;
  el('rect', { x: -40, y: -40, width: 280, height: 150, fill: 'url(#tvCiel)' }, svg);
  // la foule : des points serrés qui sautent au but
  const foule = el('g', { filter: 'url(#tvFlou)' }, svg), cols = [couleurFoule, '#ffffff', '#ffd23f', '#e8b48a', '#3a3360', couleurFoule];
  for (let r = 0; r < 7; r++) for (let i = 0; i < 34; i++) el('circle', { cx: -30 + i * 7.8 + (r % 2) * 3.9, cy: 18 + r * 9.5, r: 2.4 + r * 0.25, fill: cols[(i * 7 + r * 3) % cols.length], opacity: 0.55 + r * 0.05 }, foule);
  // panneaux publicitaires (inventés)
  const pubs = ['CARTON PLEIN', 'FOOT DU DIMANCHE', 'BOULANGERIE PRIAM', 'CARTON PLEIN', 'JUS DE STADE'];
  pubs.forEach((t, i) => { const x = -30 + i * 58; el('rect', { x, y: 88, width: 56, height: 11, fill: i % 2 ? '#1c1240' : '#ffd23f' }, svg); const tx = el('text', { x: x + 28, y: 96, 'text-anchor': 'middle', 'font-size': 5.2, 'font-weight': 900, fill: i % 2 ? '#ffd23f' : '#1c1240', 'font-family': 'system-ui,sans-serif' }, svg); tx.textContent = t; });
  // pelouse : bandes de tonte qui s'élargissent vers nous
  el('rect', { x: -40, y: 99, width: 280, height: 240, fill: 'url(#tvHerbe)' }, svg);
  const bandes = [99, 106, 115, 127, 142, 161, 185, 214, 250, 300, 340];
  for (let i = 0; i < bandes.length - 1; i += 2) el('rect', { x: -40, y: bandes[i], width: 280, height: bandes[i + 1] - bandes[i], fill: 'rgba(255,255,255,.06)' }, svg);
  const ligne = (pts) => el('path', { d: pts, fill: 'none', stroke: 'rgba(255,255,255,.85)', 'stroke-width': 1.1, 'stroke-linejoin': 'round' }, svg);
  ligne('M-40 150 L240 150');                        // ligne de but
  ligne('M28 150 L16 170 L184 170 L172 150');       // petit rectangle
  ligne('M-30 150 L-70 222 L270 222 L230 150');      // surface
  el('ellipse', { cx: 100, cy: 200, rx: 1.8, ry: 0.9, fill: '#fff' }, svg); // point de penalty
  ligne('M58 222 Q100 238 142 222');                 // arc de surface
  // la cage : filet (fond plus haut et plus étroit), puis montants
  const filet = el('g', {}, svg), fond = { g: 63, d: 137, h: 101, b: 140 };
  el('path', { d: `M${TV.G} ${TV.BARRE} L${fond.g} ${fond.h} L${fond.d} ${fond.h} L${TV.D} ${TV.BARRE} L${TV.D} ${TV.LIGNE} L${fond.d} ${fond.b} L${fond.g} ${fond.b} L${TV.G} ${TV.LIGNE} Z`, fill: 'rgba(255,255,255,.07)' }, filet);
  for (let i = 0; i <= 12; i++) { const x = fond.g + (fond.d - fond.g) * i / 12; el('line', { x1: x, y1: fond.h, x2: x, y2: fond.b, stroke: 'rgba(255,255,255,.32)', 'stroke-width': 0.35 }, filet); }
  for (let i = 0; i <= 6; i++) { const y = fond.h + (fond.b - fond.h) * i / 6; el('line', { x1: fond.g, y1: y, x2: fond.d, y2: y, stroke: 'rgba(255,255,255,.32)', 'stroke-width': 0.35 }, filet); }
  for (let i = 0; i <= 4; i++) { const k = i / 4; el('line', { x1: TV.G + (fond.g - TV.G) * k, y1: TV.BARRE + (fond.h - TV.BARRE) * k, x2: TV.G + (fond.g - TV.G) * k, y2: TV.LIGNE + (fond.b - TV.LIGNE) * k, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 0.35 }, filet); el('line', { x1: TV.D + (fond.d - TV.D) * k, y1: TV.BARRE + (fond.h - TV.BARRE) * k, x2: TV.D + (fond.d - TV.D) * k, y2: TV.LIGNE + (fond.b - TV.LIGNE) * k, stroke: 'rgba(255,255,255,.3)', 'stroke-width': 0.35 }, filet); }
  const poche = el('ellipse', { cx: 100, cy: 125, rx: 0, ry: 0, fill: 'rgba(255,255,255,.22)', stroke: 'rgba(255,255,255,.5)', 'stroke-width': 0.4 }, svg);
  const cadre = el('g', {}, svg);
  el('path', { d: `M${TV.G} ${TV.LIGNE + 0.5} L${TV.G} ${TV.BARRE} L${TV.D} ${TV.BARRE} L${TV.D} ${TV.LIGNE + 0.5}`, fill: 'none', stroke: '#000', 'stroke-width': 3.4, opacity: 0.35, transform: 'translate(0.8,0.8)' }, cadre);
  el('path', { d: `M${TV.G} ${TV.LIGNE + 0.5} L${TV.G} ${TV.BARRE} L${TV.D} ${TV.BARRE} L${TV.D} ${TV.LIGNE + 0.5}`, fill: 'none', stroke: '#fafafa', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, cadre);
  return { foule, filet, poche, cadre };
}

// ombre et ballon (le ballon rapetisse en s'éloignant)
function tvBallon(p) {
  const ombre = el('ellipse', { rx: 4, ry: 1.3, fill: 'rgba(0,0,0,.35)' }, p);
  const trace = el('path', { d: '', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 2, 'stroke-linecap': 'round' }, p);
  const g = el('g', {}, p);
  el('circle', { r: 5, fill: '#fff', stroke: '#111', 'stroke-width': 0.9 }, g);
  el('path', { d: 'M0 -2.2 L2.1 -0.7 L1.3 1.8 L-1.3 1.8 L-2.1 -0.7Z', fill: '#111' }, g);
  el('path', { d: 'M0 -2.2 L0 -5 M2.1 -0.7 L4.7 -1.6 M1.3 1.8 L2.9 4.1 M-1.3 1.8 L-2.9 4.1 M-2.1 -0.7 L-4.7 -1.6', stroke: '#111', 'stroke-width': 0.6 }, g);
  const B = { g, ombre, trace, x: 0, y: 0, s: 1, h: 0, rot: 0, hist: [] };
  B.place = (x, y, s, h = 0) => {
    B.rot += Math.hypot(x - B.x, y - B.y) * 9; B.x = x; B.y = y; B.s = s; B.h = h;
    g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - h).toFixed(1)}) rotate(${B.rot.toFixed(0)}) scale(${s.toFixed(3)})`);
    ombre.setAttribute('cx', x.toFixed(1)); ombre.setAttribute('cy', (y + 4 * s).toFixed(1)); ombre.setAttribute('rx', (4 * s).toFixed(2)); ombre.setAttribute('ry', (1.3 * s).toFixed(2));
    ombre.setAttribute('opacity', Math.max(0.15, 1 - h / 40).toFixed(2));
    B.hist.push([x, y - h]); if (B.hist.length > 7) B.hist.shift();
    trace.setAttribute('d', B.hist.length > 1 ? 'M' + B.hist.map(q => q.map(v => v.toFixed(1)).join(' ')).join(' L') : '');
    trace.setAttribute('stroke-width', (2.6 * s).toFixed(2));
  };
  B.sansTrace = () => { B.hist = []; trace.setAttribute('d', ''); };
  return B;
}

// course d'un joueur : jambes et bras alternés
function tvCourir(J, x0, y0, x1, y1, s0, s1, d, pas = 3) {
  return tween(d, u => { const k = doux(u), ph = Math.sin(u * Math.PI * 2 * pas); J.place(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.abs(ph) * 1.2 * s1, s0 + (s1 - s0) * k); J.jambes(ph * 32, -ph * 32); J.bras(-ph * 28, ph * 28); });
}
// plongeon : le gardien décolle, se couche vers le côté, bras tendus
function tvPlonger(K, tx, ty, d, haut) {
  const x0 = K.x, y0 = K.y, cote = tx < x0 ? -1 : 1, amp = Math.min(1, Math.abs(tx - x0) / 34);
  return tween(d, u => {
    const k = 1 - Math.pow(1 - u, 2.2), lift = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (haut ? 15 : 7) * amp;
    K.place(x0 + (tx - x0) * k * 0.86, y0 + (ty - y0) * k * 0.3 - lift, K.s, cote * (haut ? 72 : 82) * amp * Math.min(1, u * 1.5));
    K.bras(-cote * 150 * Math.min(1, u * 2), -cote * 165 * Math.min(1, u * 2)); K.jambes(-cote * 20 * k, cote * 10 * k);
  });
}
// trajectoire du ballon vers un point du but, avec courbe latérale (effet) et hauteur (lob). onArrive est joué un peu avant l'arrivée (latence du son).
function tvTir(B, tx, ty, d, o = {}) {
  const x0 = B.x, y0 = B.y, s0 = B.s, s1 = o.s1 || 0.38, cb = o.effet || 0, hh = o.lob || 0;
  let fait = false; const uc = o.uSon || 0.94;
  return tween(d, u => {
    const k = o.lin ? u : 1 - Math.pow(1 - u, 1.6), x = x0 + (tx - x0) * k + cb * Math.sin(Math.PI * k), y = y0 + (ty - y0) * k, h = hh * Math.sin(Math.PI * k) * (1 - k * 0.15);
    B.place(x, y, s0 + (s1 - s0) * Math.pow(k, 0.7), h);
    if (o.onArrive && !fait && u >= uc - Son.latence() * 1000 / (d * LENT)) { fait = true; o.onArrive(); }
  }).then(() => { if (o.onArrive && !fait) o.onArrive(); });
}

// ouvre la vue TV par-dessus le terrain vu du ciel
async function cameraTV(sc, issue) {
  const zone = sc.ov && sc.ov.querySelector('.ap-terrain'); if (!zone) return false;
  const att = sc.att, K = sc.coul || {};
  const gkDef = sc.pts.length && sc.pts[sc.pts.length - 1].c.t === 'gardien';
  // qui tire, qui garde, qui défend
  let nomTir = '', numTir = 9, nomGk = '';
  if (att) { const ji = sc.buteur != null ? sc.buteur : sc.tireur ? sc.tireur.ji : sc.porteur; if (ji != null && C.effectif[ji]) { nomTir = nomCourt(ji); numTir = ji + 1; } }
  else { const g = Object.entries(sc.joueurs).find(([, o]) => o === sc.gardien); if (g) nomGk = nomCourt(+g[0]); numTir = 7 + Math.floor(Math.random() * 5); }
  const tirC = att ? [K.moiC1, K.moiC2] : [K.euxC1, K.euxC2], gkC = att ? K.gkEux : K.gkMoi, defC = att ? [K.euxC1, K.euxC2] : [K.moiC1, K.moiC2];

  const tv = document.createElement('div'); tv.className = 'ap-tv';
  tv.innerHTML = `<div class="tv-tag lil"><i></i>RALENTI</div><div class="tv-l3"><b class="lil">${att ? echap(nomTir || 'Frappe') : echap(S.eq.ia.court)}</b><span>${att ? 'n°' + numTir + ' · ' + echap(S.eq.p.court) : 'Tir adverse'}</span></div>`;
  zone.appendChild(tv);
  const svg = el('svg', { viewBox: '0 0 200 300', preserveAspectRatio: 'xMidYMid slice' }, tv);
  const monde = el('g', {}, svg);
  const D = tvDecor(monde, att ? (K.moiC1 || '#2f7de1') : (K.euxC1 || '#c33'));
  // un défenseur qui revient, et le gardien sur sa ligne
  const defs = [tvJoueur(monde, { c1: defC[0], c2: defC[1] }), tvJoueur(monde, { c1: defC[0], c2: defC[1], peau: '#8d5a3b' })];
  defs[0].place(62, 196, 1.08); defs[1].place(150, 186, 1.0); defs.forEach(j => { j.jambes(8, -8); j.bras(14, -14); });
  const gk = tvJoueur(monde, { c1: gkC[0] || '#ffd23f', c2: gkC[1] || '#111', gants: '#f2f2f2', short: '#111' });
  gk.place(100, 149, 0.86); gk.bras(28, -28); gk.jambes(10, -10);
  const ball = tvBallon(monde);
  const tir = tvJoueur(monde, { c1: tirC[0] || '#2f7de1', c2: tirC[1] || '#fff', dos: true, nom: att ? nomTir : '', num: numTir });
  tir.place(128, 318, 2.1); ball.place(108, 280, 1.05); ball.sansTrace();
  el('rect', { x: 0, y: 0, width: 200, height: 300, fill: 'url(#tvVig)', 'pointer-events': 'none' }, svg);
  requestAnimationFrame(() => tv.classList.add('on'));
  Son.nappe(1.15, 900, 0.07, 0.8);
  // la caméra pousse doucement vers le but
  tween(2600, u => { const z = 1 + 0.1 * doux(u); monde.setAttribute('transform', `translate(${(100 - 100 * z).toFixed(1)},${(150 - 150 * z).toFixed(1)}) scale(${z.toFixed(3)})`); });
  // les défenseurs se jettent, le gardien se met sur ses appuis
  tweenDefenseurs(defs);
  const appuis = tween(700, u => { const ph = Math.sin(u * Math.PI * 6); gk.place(100 + ph * 1.2, 149, 0.86); gk.jambes(14, -14); gk.bras(36 + ph * 4, -36 - ph * 4); });
  await attendre(260);
  // course d'élan : deux, trois appuis
  await tvCourir(tir, 128, 318, 118, 294, 2.1, 1.95, 620, 2.5);
  await appuis;

  // ---- mini-jeu : l'image se fige juste avant la frappe ----
  if (issue === 'occasion' || issue === 'tirAdverse') {
    await tween(260, u => { tir.jambes(-40 * u, 18 * u); tir.bras(-30 * u, 50 * u); tir.place(118 - 3 * u, 294 - 2 * u, 1.95); });
    tv.classList.add('fige');
    const f = document.createElement('div'); f.className = 'tv-fige lil'; f.innerHTML = att ? 'À toi de tirer !<small>Choisis où frapper</small>' : 'À toi d’arrêter !<small>Lis le tireur</small>';
    tv.appendChild(f); Son.oh && Son.oh();
    sc.dire(0, 0, att ? 'Occasion ! À toi de tirer' : 'Ils vont tirer, à toi de jouer !');
    await attendre(650);
    return false;
  }

  // ---- la frappe ----
  const contre = !att && issue === 'stoppe' && !gkDef;
  await tween(170, u => { tir.jambes(-42 * u, 15 * u); tir.bras(-25 * u, 45 * u); });
  await contact(() => Son.frappe());
  tween(220, u => { tir.jambes(-42 + 120 * doux(u), 15 - 10 * u); tir.place(115, 292 - 3 * u, 1.95); });
  const lent0 = LENT; LENT = LENT * 1.25;
  const haut = Math.random() < 0.5, gauche = Math.random() < 0.5, cx = gauche ? 70 : 130, cy = haut ? 116 : 140;
  const nomBut = att ? nomTir : S.eq.ia.court;
  let sonFait = false;

  if (contre) {
    // un défenseur se jette dans la trajectoire
    const d = defs[0]; tween(240, u => { d.place(62 + 30 * u, 196 + 18 * u, 1.08 + 0.15 * u, -70 * doux(u)); d.jambes(40 * u, 60 * u); });
    await tvTir(ball, 98, 228, 240, { s1: 0.8, lin: true, onArrive: () => Son.arret() });
    fxTvChoc(monde, ball.x, ball.y);
    tvTir(ball, 20, 240, 360, { s1: 0.9, lob: 18 });
    LENT = Math.min(LENT, lent0);
    banniere(sc, 'Contré !', 'arret'); sc.dire(0, 0, 'Le tir est contré !');
    sonFait = true; await attendre(600);
  } else if (issue === 'but' || issue === 'butAdverse') {
    const v = att && Math.random() < 0.25 ? 'pique' : unDe(['placee', 'placee', 'puissante']);
    if (v === 'pique') {
      tween(380, u => { gk.place(100, 149 + 24 * doux(u), 0.86 + 0.2 * doux(u)); gk.bras(60 * u, -60 * u); });
      await tvTir(ball, cx, 132, 700, { lob: 46, s1: 0.4, onArrive: () => Son.but() });
    } else {
      const loin = gauche ? 1 : -1; // le gardien part de l'autre côté
      setTimeout(() => tvPlonger(gk, 100 + loin * 30, haut ? 128 : 146, 420, haut), 90 * LENT);
      if (v === 'placee') await tvTir(ball, cx, cy, 620, { effet: gauche ? -14 : 14, s1: 0.4, onArrive: () => (att ? Son.but() : (Son.perdu(), Son.oh())) });
      else await tvTir(ball, cx, cy, 400, { s1: 0.38, lin: true, onArrive: () => (att ? Son.but() : (Son.perdu(), Son.oh())) });
    }
    sonFait = true;
    fxTvFilet(D, ball.x, ball.y);
    tween(260, u => ball.place(ball.x + (100 - ball.x) * 0.08 * u, ball.y - 4 * u, 0.36, 0));
    LENT = Math.min(LENT, lent0);
    if (att) {
      eclair(sc); banniere(sc, 'BUT !', 'but', nomBut);
      fxTvFoule(D.foule); fxTvFlashs(svg);
      try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { }
      tv.querySelector('.tv-l3').innerHTML = `<b class="lil">BUT !</b><span>${echap(nomTir)} · ${S.score.p + 1} - ${S.score.ia}</span>`;
      tv.querySelector('.tv-l3').classList.add('but');
    } else { banniere(sc, 'But…', 'rate'); sc.dire(0, 0, 'But adverse'); }
    await attendre(900);
  } else {
    // raté (attaque) ou arrêt du gardien (défense)
    const v = att ? unDe(['capte', 'capte', 'repousse', 'repousse', 'poteau', 'cote']) : unDe(['capte', 'repousse', 'repousse']);
    if (v === 'poteau' || v === 'cote') {
      const px = gauche ? (v === 'poteau' ? TV.G + 1 : TV.G - 9) : (v === 'poteau' ? TV.D - 1 : TV.D + 9);
      setTimeout(() => tvPlonger(gk, 100 + (gauche ? -26 : 26), 140, 440, haut), 110 * LENT);
      await tvTir(ball, px, haut ? 122 : 142, 520, { effet: gauche ? -8 : 8, s1: 0.4, onArrive: () => { Son.perdu(); Son.oh(); } });
      if (v === 'poteau') { Son.touche(); fxTvChoc(monde, ball.x, ball.y); fxTvPoteau(D.cadre); await tvTir(ball, gauche ? 30 : 170, 190, 420, { s1: 0.7, lob: 16 }); }
      else await tvTir(ball, gauche ? -20 : 220, haut ? 118 : 138, 220, { s1: 0.34, lin: true });
      LENT = Math.min(LENT, lent0);
      banniere(sc, v === 'poteau' ? 'Poteau !' : 'À côté !', 'rate'); sc.dire(0, 0, v === 'poteau' ? 'Sur le poteau !' : 'Juste à côté !');
    } else {
      // le gardien part du bon côté
      const parade = tvPlonger(gk, cx + (gauche ? 6 : -6), cy, 400, haut);
      await tvTir(ball, cx + (gauche ? 4 : -4), cy - 2, 520, { effet: gauche ? -6 : 6, s1: 0.42, uSon: 0.97, onArrive: () => (att ? (Son.perdu(), Son.oh()) : Son.arret()) });
      await parade; fxTvChoc(monde, ball.x, ball.y);
      if (v === 'capte') await tween(220, u => ball.place(ball.x + (gk.x - ball.x) * u * 0.5, ball.y + 3 * u, 0.42, 0));
      else await tvTir(ball, gauche ? 10 : 190, 112, 420, { s1: 0.5, lob: 22 });
      LENT = Math.min(LENT, lent0);
      const t = att ? (v === 'capte' ? 'Arrêté !' : 'Repoussé !') : 'Arrêt !';
      banniere(sc, t, att ? 'rate' : 'arret', att ? '' : nomGk); sc.dire(0, 0, att ? (v === 'capte' ? 'Le gardien capte le ballon' : 'Parade du gardien !') : 'Quel arrêt !');
      if (!att) fxTvFoule(D.foule);
    }
    sonFait = true; await attendre(700);
  }
  // retour à la vue du ciel
  tv.classList.remove('on'); tv.classList.add('sort'); setTimeout(() => tv.remove(), 320);
  await attendre(160);
  return sonFait;
}
function tweenDefenseurs(defs) {
  const [a, b] = defs;
  tween(900, u => { const ph = Math.sin(u * Math.PI * 4); a.place(62 + 14 * doux(u), 196 + 6 * doux(u), 1.08 + 0.05 * u); a.jambes(ph * 26, -ph * 26); a.bras(-ph * 20, ph * 20); });
  tween(900, u => { const ph = Math.sin(u * Math.PI * 4 + 1); b.place(150 - 18 * doux(u), 186 + 8 * doux(u), 1.0 + 0.05 * u); b.jambes(ph * 26, -ph * 26); b.bras(-ph * 20, ph * 20); });
}
function fxTvFilet(D, x, y) {
  D.poche.setAttribute('cx', x.toFixed(1)); D.poche.setAttribute('cy', y.toFixed(1));
  tween(620, u => { const k = Math.sin(Math.PI * Math.min(1, u * 1.4)) * (1 - u * 0.5); D.poche.setAttribute('rx', (13 * k).toFixed(1)); D.poche.setAttribute('ry', (9 * k).toFixed(1)); D.filet.setAttribute('transform', `translate(${(Math.sin(u * 40) * 1.2 * (1 - u)).toFixed(2)},${(-2.5 * k).toFixed(2)})`); }, true);
}
function fxTvChoc(p, x, y) {
  const c = el('circle', { cx: x, cy: y, r: 2, fill: 'none', stroke: '#fff', 'stroke-width': 1.4 }, p);
  tween(380, u => { c.setAttribute('r', (2 + 12 * u).toFixed(1)); c.setAttribute('opacity', (1 - u).toFixed(2)); }, true).then(() => c.remove());
}
function fxTvPoteau(cadre) { tween(500, u => cadre.setAttribute('transform', `translate(${(Math.sin(u * 60) * 1.4 * (1 - u)).toFixed(2)},0)`), true); }
function fxTvFoule(f) { tween(1600, u => f.setAttribute('transform', `translate(0,${(-3 * Math.abs(Math.sin(u * Math.PI * 7)) * (1 - u * 0.6)).toFixed(2)})`), true); }
function fxTvFlashs(svg) {
  for (let i = 0; i < 14; i++) {
    const c = el('circle', { cx: 5 + Math.random() * 190, cy: 15 + Math.random() * 70, r: 1.6, fill: '#fff', opacity: 0 }, svg), t0 = Math.random() * 0.8;
    tween(1400, u => c.setAttribute('opacity', u > t0 && u < t0 + 0.08 ? 1 : 0), true).then(() => c.remove());
  }
}
