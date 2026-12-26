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
  const foule = el('g', { opacity: 0.85 }, svg), cols = [couleurFoule, '#ffffff', '#ffd23f', '#e8b48a', '#3a3360', couleurFoule];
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
  const B = { g, ombre, trace, x: 0, y: 0, s: 1, h: 0, rot: 0, hist: [], prof: 0 };
  // prof : où le ballon est au sol (profondeur) ; y : où on le voit. L'ombre reste au sol.
  B.place = (x, y, s, h = 0, prof) => {
    B.rot += Math.hypot(x - B.x, y - B.y) * 9; B.x = x; B.y = y; B.s = s; B.h = h; B.prof = prof == null ? y : prof;
    g.setAttribute('transform', `translate(${x.toFixed(1)},${(y - h).toFixed(1)}) rotate(${B.rot.toFixed(0)}) scale(${s.toFixed(3)})`);
    ombre.setAttribute('cx', x.toFixed(1)); ombre.setAttribute('cy', (Math.max(B.prof, y) + 4 * s).toFixed(1)); ombre.setAttribute('rx', (4 * s).toFixed(2)); ombre.setAttribute('ry', (1.3 * s).toFixed(2));
    ombre.setAttribute('opacity', Math.max(0.15, 1 - h / 40).toFixed(2));
    B.hist.push([x, y - h]); if (B.hist.length > 7) B.hist.shift();
    if (B.onPlace) B.onPlace();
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
  // un tir vers la cage : au sol, le ballon finit sur la ligne de but (la hauteur à l'écran, c'est sa hauteur réelle)
  const p0 = B.prof || y0, p1 = o.prof != null ? o.prof : ty < TV.LIGNE ? TV.LIGNE : ty;
  let fait = false; const uc = o.uSon || 0.94;
  return tween(d, u => {
    const k = o.lin ? u : 1 - Math.pow(1 - u, 1.6), x = x0 + (tx - x0) * k + cb * Math.sin(Math.PI * k), y = y0 + (ty - y0) * k, h = hh * Math.sin(Math.PI * k) * (1 - k * 0.15);
    B.place(x, y, s0 + (s1 - s0) * Math.pow(k, 0.7), h, p0 + (p1 - p0) * k);
    if (o.onArrive && !fait && u >= uc - Son.latence() * 1000 / (d * LENT)) { fait = true; o.onArrive(); }
  }).then(() => { if (o.onArrive && !fait) o.onArrive(); });
}

// ---------- Gros plan sur un dribble : on VOIT le geste (crochet, petit pont, roulette), sans texte ----------
// Vue derrière le dribbleur, le défenseur face à nous. Le ballon passe derrière lui quand il est plus loin (tri par profondeur).
async function cameraDribble(sc, v, ji) {
  const zone = sc.ov && sc.ov.querySelector('.ap-terrain'); if (!zone) return;
  const K = sc.coul || {};
  const tv = document.createElement('div'); tv.className = 'ap-tv dribble';
  tv.innerHTML = '<div class="tv-tag lil"><i></i>RALENTI</div>';
  zone.appendChild(tv);
  const svg = el('svg', { viewBox: '0 0 200 300', preserveAspectRatio: 'xMidYMid slice' }, tv), monde = el('g', {}, svg);
  tvDecor(monde, K.euxC1 || '#c33');
  const def = tvJoueur(monde, { c1: K.euxC1 || '#c33', c2: K.euxC2 || '#fff', peau: unDe(['#e8b48a', '#8d5a3b', '#c68e62']) });
  const couche = el('g', {}, monde), ball = tvBallon(couche);
  const moi = tvJoueur(monde, { c1: K.moiC1 || '#2f7de1', c2: K.moiC2 || '#fff', dos: true, num: ji + 1, nom: C.effectif[ji] ? nomCourt(ji) : '' });
  el('rect', { x: 0, y: 0, width: 200, height: 300, fill: 'url(#tvVig)', 'pointer-events': 'none' }, svg);
  const acteurs = [{ n: def.g, y: () => def.y }, { n: couche, y: () => ball.prof + 0.5 }, { n: moi.g, y: () => moi.y }];
  let ordre = ''; const trier = () => { const t = acteurs.slice().sort((a, b) => a.y() - b.y()), k = t.map(a => acteurs.indexOf(a)).join(); if (k !== ordre) { ordre = k; t.forEach(a => monde.appendChild(a.n)); } };
  ball.onPlace = trier; ANIM.continu.add(trier);
  def.place(100, 228, 1.25); def.jambes(14, -14); def.bras(30, -30);
  moi.place(104, 308, 2.0); ball.place(99, 290, 1.1); ball.sansTrace(); trier();
  requestAnimationFrame(() => tv.classList.add('on'));
  const sens = Math.random() < 0.5 ? 1 : -1;
  // il arrive balle au pied, le défenseur se met sur ses appuis
  await Promise.all([tvCourir(moi, 104, 308, 102, 278, 2.0, 1.8, 560, 2), tween(560, u => ball.place(99, 290 - 30 * doux(u), 1.1 - 0.12 * doux(u))), tween(560, u => { def.place(100, 228 + 6 * doux(u), 1.25 + 0.07 * doux(u)); def.jambes(16 + 6 * u, -16 - 6 * u); def.bras(34, -34); })]);
  const dx = def.x, dy = def.y, ds = def.s;
  if (v === 'petitPont') {
    // il écarte les jambes pour fermer : le ballon file entre elles, le dribbleur fait le tour
    await tween(200, u => { def.jambes(22 + 18 * u, -22 - 18 * u); def.place(dx, dy + 2 * u, ds); });
    Son.touche();
    await Promise.all([
      tween(520, u => { const k = doux(u); ball.place(100, 260 - 56 * k, 0.98 - 0.3 * k, 0, 260 - 56 * k); }),
      (async () => { await tvCourir(moi, 102, 278, 102 + sens * 30, 246, 1.8, 1.5, 300, 1.5); await tvCourir(moi, 102 + sens * 30, 246, 101, 214, 1.5, 1.28, 300, 1.5); })(),
      tween(520, u => { def.place(dx + sens * 2 * u, dy, ds, -sens * 14 * Math.sin(u * Math.PI)); def.bras(34 + 30 * u, -34 - 30 * u); })]);
  } else if (v === 'roulette') {
    // il pose la semelle et tourne autour de lui, le ballon collé au pied
    Son.touche();
    const pts = [[102, 278], [102 + sens * 16, 258], [102 + sens * 24, 238], [102 + sens * 12, 218], [100, 206]];
    await Promise.all([
      tween(760, u => { const t = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(t)), f = t - i, x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f, s = 1.8 - 0.55 * u;
        moi.place(x, y, s, sens * 22 * Math.sin(u * Math.PI * 2)); moi.bras(-60 * Math.sin(u * Math.PI * 2), 60 * Math.sin(u * Math.PI * 2)); moi.jambes(30 * Math.sin(u * 9), -30 * Math.sin(u * 9));
        ball.place(x - sens * 6 * Math.cos(u * Math.PI * 2), y - 10 * s, s * 0.5, 0, y - 10 * s); }),
      tween(760, u => { def.place(dx + sens * 6 * u, dy, ds, sens * 30 * doux(u)); def.jambes(20, -20); })]);
  } else {
    // crochet : feinte d'un côté, le défenseur s'y jette, il repique de l'autre
    await Promise.all([tween(220, u => { moi.place(102 - sens * 8 * doux(u), 278, 1.8, -sens * 10 * doux(u)); moi.jambes(-20 * u, 20 * u); }), tween(240, u => { def.place(dx - sens * 16 * doux(u), dy, ds, -sens * 24 * doux(u)); def.jambes(30 * u, -10 * u); })]);
    Son.touche();
    await Promise.all([
      tween(420, u => { const k = doux(u); ball.place(99 + sens * 40 * k, 260 - 22 * k, 0.98 - 0.16 * k, 0, 260 - 22 * k); }),
      tvCourir(moi, 102 - sens * 8, 278, 100 + sens * 36, 242, 1.8, 1.5, 460, 2),
      tween(460, u => { def.place(dx - sens * 16 - sens * 4 * u, dy + 2 * u, ds, -sens * (24 + 30 * doux(u))); def.bras(-sens * 60 * u, -sens * 40 * u); })]);
  }
  Son.oh && Son.oh();
  await attendre(380);
  ANIM.continu.delete(trier); tv.remove();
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
  // ---- on décide tout de suite la fin de l'action et où ira le ballon (pour dégager le couloir de tir) ----
  const types = new Set(sc.pts.map(p => p.c.t)), nomCarte = t => { const p = sc.pts.find(q => q.c.t === t); return p ? nomCourt(p.c.ji) : ''; };
  let v;
  if (issue === 'occasion' || issue === 'tirAdverse') v = 'fige';
  else if (issue === 'but' || issue === 'butAdverse') {
    // après un dribble, il arrive qu'il efface carrément le gardien ; sinon piqué, placé ou puissant
    const pEff = att ? (sc.pts.some(p => p.c.t === 'dribble') ? 0.4 : 0.1) : 0.08;
    v = Math.random() < pEff ? 'efface' : att && Math.random() < 0.25 ? 'pique' : unDe(['placee', 'placee', 'puissante']);
  }
  else if (att) v = unDe(['capte', 'capte', 'repousse', 'repousse', 'poteau', 'cote', 'barre', 'contre', 'claquette', 'arretPied']);
  else {
    // en défense, la fin dépend des cartes jouées : pas toujours le gardien
    const L = ['cote', 'barre'];
    if (types.has('gardien')) L.push('capte', 'parade', 'parade', 'claquette', 'arretPied');
    if (types.has('tacle')) L.push('tacle', 'tacle', 'contre');
    if (types.has('marquage')) L.push('contre', 'contre', 'poteau');
    if (types.has('interception')) L.push('intercepte', 'intercepte');
    if (L.length === 2) L.push('capte', 'contre');
    v = unDe(L);
  }
  // le geste de finition suit l'action : une tête après un centre, une volée, une frappe de loin…
  const dernier = sc.pts.length ? sc.pts[sc.pts.length - 1].c.t : null, precedent = sc.pts.length > 1 ? sc.pts[sc.pts.length - 2].c.t : null;
  let geste = 'frappe';
  if (v !== 'tacle' && v !== 'intercepte') {
    if (att) {
      const tt = sc.tireur ? sc.tireur.t : dernier, g0 = sc.tireur && sc.tireur.geste;
      if (g0) geste = ['plongeante', 'volee', 'tete', 'loin', 'retournee'].includes(g0) ? g0 : sc.tireur.o && sc.tireur.o.x < 242 ? 'loin' : 'frappe'; else
      if (tt === 'tete' || dernier === 'tete') geste = Math.random() < 0.3 ? 'plongeante' : 'tete';
      else if (precedent === 'centre' || dernier === 'centre') geste = Math.random() < 0.7 ? 'volee' : 'frappe';
      else if (sc.tireur && sc.tireur.o && sc.tireur.o.x < 242) geste = 'loin';
    } else geste = unDe(['frappe', 'frappe', 'tete', 'loin', 'volee']);
  }
  // reprise acrobatique : après un centre, parfois (ou toujours avec une Tête Retournée), il tente la retournée
  const carte = sc.tireur && sc.tireur.carte; // v88 : le geste de la carte (le ralenti montre le même)
  if (geste === 'volee' && !carte && (sc.pts.some(p => p.c.t === 'tete' && p.c.sp) || Math.random() < 0.25)) geste = 'retournee';
  if (att && carte === 'pique' && (v === 'placee' || v === 'puissante' || v === 'efface')) v = 'pique';
  if (att && carte === 'enroule' && (v === 'puissante' || v === 'pique' || v === 'efface')) v = 'placee';
  if (att && carte && carte !== 'pique' && v === 'pique') v = 'placee';
  if (window.GESTE_TEST) geste = window.GESTE_TEST; // réservé aux robots de capture
  if (window.V_TEST) v = window.V_TEST;
  if (v === 'efface' && geste !== 'frappe' && geste !== 'loin') v = 'placee'; // on n'efface le gardien que balle au pied
  if (geste === 'retournee') sc.dire(0, 0, `Retournée de ${nomTir || 'l’attaquant'} !`);
  if (v === 'efface') sc.dire(0, 0, `${nomTir || 'Il'} efface le gardien…`);
  if (v === 'pique' && geste !== 'frappe') v = 'placee'; // le piqué se joue au sol, du pied
  // v90 : des finitions variées. Les ballons lobés (piqué, tête lobée) arrivent après la première saison d'une nouvelle carrière.
  const lob = debloque('lob');
  if (v === 'pique' && !lob && carte !== 'pique') v = 'placee';
  if ((v === 'placee' || v === 'puissante') && !window.V_TEST) {
    const tete = geste === 'tete' || geste === 'plongeante';
    const pool = tete && sc.tireur && sc.tireur.smash ? ['teteRebond'] : tete ? ['placee', 'placee', 'puissante', 'teteRebond'].concat(lob ? ['teteLobee'] : [])
      : carte === 'enroule' ? ['placee', 'lucarne', 'lucarne', 'poteauRentrant']
      : geste === 'loin' ? ['puissante', 'lucarne', 'lucarne', 'rasTerre', 'barreRentrante']
      : ['placee', 'placee', 'puissante', 'rasTerre', 'rasTerre', 'lucarne', 'lucarne', 'contrePied', 'entreJambes', 'poteauRentrant', 'barreRentrante'];
    v = unDe(pool);
  }
  // ton gardien a une carte Claquette : quand il arrête, c'est du bout des doigts
  if (!att && (v === 'capte' || v === 'parade') && sc.pts.some(p => p.c.t === 'gardien' && gesteDe(p.c) === 'claquette')) v = 'claquette';
  const NOM_GESTE = { frappe: 'Frappe', loin: 'Frappe de loin', tete: 'Tête', plongeante: 'Tête plongeante', volee: 'Reprise de volée', retournee: 'Retournée' };
  const VHAUT = ['barre', 'lucarne', 'barreRentrante', 'claquette', 'teteLobee'], VBAS = ['rasTerre', 'contrePied', 'entreJambes', 'teteRebond', 'arretPied'];
  const haut = VHAUT.includes(v) ? true : VBAS.includes(v) ? false : Math.random() < 0.5, gauche = Math.random() < 0.5;
  let cx = gauche ? 72 : 128, cy = haut ? 117 : 140;
  if (v === 'lucarne') { cx = gauche ? 61 : 139; cy = 112; }
  if (v === 'rasTerre' || v === 'arretPied') { cx = gauche ? 64 : 136; cy = 146; }
  if (v === 'contrePied') { cx = gauche ? 92 : 108; cy = 146; }
  if (v === 'entreJambes') { cx = 100; cy = 147; }
  if (v === 'poteauRentrant') { cx = gauche ? TV.G + 2 : TV.D - 2; cy = 130; }
  if (v === 'barreRentrante') { cy = TV.BARRE + 2; }
  if (v === 'claquette') { cy = TV.BARRE + 4; cx = gauche ? 80 : 120; }
  const eff = v === 'placee' || v === 'lucarne' ? (gauche ? -10 : 10) : v === 'capte' || v === 'parade' || v === 'repousse' ? (gauche ? -5 : 5) : 0;
  // abscisse du couloir de tir à une profondeur donnée
  const couloir = y => { const k = borne((280 - y) / (280 - TV.LIGNE), 0, 1); return 108 + (cx - 108) * k + eff * Math.sin(Math.PI * k); };
  const defs = [tvJoueur(monde, { c1: defC[0], c2: defC[1] }), tvJoueur(monde, { c1: defC[0], c2: defC[1], peau: '#8d5a3b' })];
  const posA = { x: borne(couloir(202) - 27, 14, 186), y: 202 }, posB = { x: borne(couloir(190) + 27, 14, 186), y: 190 };
  if (v === 'contre') posA.x = borne(couloir(212) - 20, 14, 186);
  defs[0].place(posA.x - 14, posA.y - 6, 1.08); defs[1].place(posB.x + 16, posB.y - 8, 1.0); defs.forEach(j => { j.jambes(8, -8); j.bras(14, -14); });
  const gk = tvJoueur(monde, { c1: gkC[0] || '#ffd23f', c2: gkC[1] || '#111', gants: '#f2f2f2', short: '#111' });
  gk.place(100, 149, 0.86); gk.bras(28, -28); gk.jambes(10, -10);
  const couche = el('g', {}, monde), ball = tvBallon(couche);
  const tir = tvJoueur(monde, { c1: tirC[0] || '#2f7de1', c2: tirC[1] || '#fff', dos: true, nom: att ? nomTir : '', num: numTir });
  tir.place(128, 318, 2.1); ball.place(108, 280, 1.05); ball.sansTrace();
  el('rect', { x: 0, y: 0, width: 200, height: 300, fill: 'url(#tvVig)', 'pointer-events': 'none' }, svg);
  // ordre d'affichage par profondeur : le ballon passe derrière un joueur plus proche de la caméra, jamais à travers
  const acteurs = [{ n: defs[0].g, y: () => defs[0].y }, { n: defs[1].g, y: () => defs[1].y }, { n: gk.g, y: () => gk.y }, { n: couche, y: () => ball.prof + 0.5 }, { n: tir.g, y: () => tir.y }];
  let ordre = '';
  const trier = () => { const t = acteurs.slice().sort((a, b) => a.y() - b.y()), k = t.map(a => acteurs.indexOf(a)).join(); if (k !== ordre) { ordre = k; t.forEach(a => monde.appendChild(a.n)); } };
  ball.onPlace = trier; ANIM.continu.add(trier); trier();
  requestAnimationFrame(() => tv.classList.add('on'));
  Son.nappe(1.15, 900, 0.07, 0.8); if (Son.vent) Son.vent();
  // la caméra pousse doucement vers le but
  svg.style.transformOrigin = '50% 50%'; svg.style.willChange = 'transform';
  tween(2600, u => { svg.style.transform = `scale(${(1 + 0.1 * doux(u)).toFixed(4)})`; }); // poussée de caméra par la carte graphique
  // les défenseurs reviennent sur les côtés du couloir, le gardien se met sur ses appuis
  tvCourir(defs[0], posA.x - 14, posA.y - 6, posA.x, posA.y, 1.08, 1.12, 900, 2);
  tvCourir(defs[1], posB.x + 16, posB.y - 8, posB.x, posB.y, 1.0, 1.04, 900, 2);
  const appuis = tween(700, u => { const ph = Math.sin(u * Math.PI * 6); gk.place(100 + ph * 1.2, 149, 0.86); gk.jambes(14, -14); gk.bras(36 + ph * 4, -36 - ph * 4); });
  await attendre(260);
  const cote = Math.random() < 0.5 ? -1 : 1; // côté d'où vient le centre
  if (geste === 'frappe') await tvCourir(tir, 128, 318, 118, 294, 2.1, 1.95, 620, 2.5);
  else if (geste === 'loin') {
    // il est plus loin, plus gros à l'image : on sent la distance
    tir.place(134, 336, 2.45); ball.place(110, 300, 1.2); ball.sansTrace();
    await tvCourir(tir, 134, 336, 122, 312, 2.45, 2.3, 700, 3);
  } else {
    // le ballon arrive du côté (centre) et rencontre exactement la partie du corps qui le frappe :
    // la tête au sommet du saut, la tête du plongeur couché, ou le pied pour la volée.
    const acro = geste === 'retournee', sy = geste === 'volee' ? 2.0 : acro ? 1.7 : 1.85, px = 112, py = geste === 'volee' ? 292 : acro ? 262 : 276;
    const DUREE_CENTRE = 720, DUREE_GESTE = geste === 'tete' ? 240 : geste === 'plongeante' ? 220 : acro ? 300 : 160;
    tir.sol = py; const HAUT_RET = 30 * sy;
    tir.place(124, 302, sy); ball.place(cote < 0 ? -24 : 224, 200, 0.8, 0, 236); ball.sansTrace();
    // point de contact, calculé sur la pose finale du joueur (pieds en (x, y), échelle s, rotation r)
    const teteDe = (x, y, s, r) => { const a = r * Math.PI / 180; return [x + 37 * s * Math.sin(a), y - 37 * s * Math.cos(a)]; };
    // tête plongeante : il s'envole vers le ballon, corps à l'horizontale À HAUTEUR DE TÊTE (pieds décollés), puis retombe
    const sTete = sy * 1.08, ySaut = py - 26, xPlonge = px + cote * 10, rPlonge = cote * 82, LEVE = 20 * sy, sPl = sy * 0.95;
    const [cx0, cy0] = geste === 'tete' ? teteDe(px, ySaut, sTete, 0) : geste === 'plongeante' ? teteDe(xPlonge, py - LEVE, sPl, rPlonge) : acro ? [px, py - HAUT_RET - 2] : [px + 7, py - 4];
    Son.vent && Son.vent();
    const centre = tvTir(ball, cx0, cy0, DUREE_CENTRE, { lob: geste === 'volee' || acro ? 30 : 26, s1: geste === 'volee' || acro ? 1.05 : 0.95, prof: py });
    // le joueur arrive au point d'appui, puis déclenche son geste pour qu'il culmine à l'arrivée du ballon
    const corps = (async () => {
      await tvCourir(tir, 124, 302, px, py, sy, sy, DUREE_CENTRE - DUREE_GESTE - 60, 2);
      await attendre(60);
      if (geste === 'tete') await tween(DUREE_GESTE, u => { const k = Math.sin(u * Math.PI / 2); tir.place(px, py - 26 * k, sy * (1 + 0.08 * k)); tir.bras(-75 * k, 75 * k); tir.jambes(30 * k, -12 * k); });
      else if (geste === 'plongeante') {
        // appel sur une jambe (léger fléchi), puis envol : la tête part la première vers le ballon
        await tween(90, u => { tir.place(px, py + 2 * u, sy * (1 - 0.02 * u)); tir.jambes(-20 * u, 25 * u); tir.bras(-30 * u, 30 * u); });
        await tween(DUREE_GESTE, u => { const k = Math.sin(u * Math.PI / 2); tir.place(px + (xPlonge - px) * k, py + 2 - (LEVE + 2) * k, sy + (sPl - sy) * k, rPlonge * k); tir.bras(-150 * k, 150 * k); tir.jambes(25 * (1 - k) - 10 * k, -25 * (1 - k) + 10 * k); });
      }
      else if (acro) {
        // retournée : il s'élance, bascule en arrière, les pieds passent au-dessus de la tête
        await tween(90, u => { tir.place(px, py + 2 * u, sy); tir.jambes(-20 * u, 20 * u); });
        await tween(DUREE_GESTE, u => { const k = doux(u); tir.place(px, py + 2 - (HAUT_RET + 2) * Math.sin(k * Math.PI / 2), sy, cote * 165 * k); tir.bras(-90 * k, 90 * k); tir.jambes(-60 * k, 40 * k); });
      }
      else await tween(DUREE_GESTE, u => { tir.jambes(-50 * u, 20 * u); tir.place(px, py, sy, -18 * u); });
    })();
    await Promise.all([centre, corps]);
  }
  await appuis;
  const fin = async () => { ANIM.continu.delete(trier); };

  // ---- mini-jeu : l'image se fige juste avant la frappe ----
  if (v === 'fige') {
    if (geste === 'frappe' || geste === 'loin') await tween(260, u => { tir.jambes(-40 * u, 18 * u); tir.bras(-30 * u, 50 * u); tir.place(tir.x - 3 * u / 4, tir.y - 2 * u / 4, tir.s); });
    tv.classList.add('fige');
    const f = document.createElement('div'); f.className = 'tv-fige lil'; f.innerHTML = att ? 'À toi de tirer !<small>Choisis où frapper</small>' : 'À toi d’arrêter !<small>Lis le tireur</small>';
    tv.appendChild(f); Son.oh && Son.oh();
    sc.dire(0, 0, att ? 'Occasion ! À toi de tirer' : 'Ils vont tirer, à toi de jouer !');
    await attendre(650); fin();
    return false;
  }
  const lent0 = LENT, normal = () => { LENT = Math.min(LENT, lent0); };
  const nomBut = att ? nomTir : S.eq.ia.court;
  const armer = () => tween(170, u => { tir.jambes(-42 * u, 15 * u); tir.bras(-25 * u, 45 * u); });
  const frapper = async () => {
    if (geste === 'tete') { await contact(() => Son.touche()); const x0 = tir.x, y0 = tir.y, s0 = tir.s; tween(340, u => { const k = doux(u); tir.place(x0, y0 + 26 * k, s0 / (1 + 0.08 * k)); tir.bras(-75 * (1 - u), 75 * (1 - u)); tir.jambes(30 * (1 - k), -12 * (1 - k)); }); }
    else if (geste === 'plongeante') { await contact(() => Son.touche()); const x0 = tir.x, y0 = tir.y, r0 = tir.rot, yS = y0 + 20 * tir.s / 0.95 + 2; tween(380, u => { const k = u * u; tir.place(x0 + cote * 8 * u, y0 + (yS - y0) * k, tir.s, r0 + cote * 6 * u); tir.bras(-150 + 60 * u, 150 - 60 * u); }); }
    else if (geste === 'retournee') { await contact(() => Son.frappe()); const x0 = tir.x, y0 = tir.y, r0 = tir.rot, sol = tir.sol || y0 + 60; tween(420, u => { const k = u * u; tir.jambes(60 - 120 * u, -40 + 60 * u); tir.place(x0, y0 + (sol + 6 - y0) * k, tir.s, r0 + Math.sign(r0 || 1) * 15 * u); }); }
    else if (geste === 'volee') { await contact(() => Son.frappe()); const x0 = tir.x, y0 = tir.y; tween(220, u => { tir.jambes(-50 + 140 * doux(u), 20); tir.place(x0, y0, tir.s, -18 + 10 * u); }); }
    else { await armer(); await contact(() => Son.frappe()); tween(220, u => { tir.jambes(-42 + 120 * doux(u), 15 - 10 * u); tir.place(tir.x - 3 * u, tir.y - 3 * u, tir.s); }); }
    LENT = LENT * (geste === 'loin' ? 1.5 : 1.25);
  };
  const tomber = (J, cote) => tween(420, u => { J.place(J.x + cote * 0.4, J.y + 0.3, J.s, cote * 55 * doux(u)); J.bras(-60 * u, 60 * u); });

  // ---- le ballon ne part même pas : tacle ou interception devant le tireur ----
  if (v === 'tacle' || v === 'intercepte') {
    const d = v === 'tacle' ? defs[0] : defs[1], dx0 = d.x, dy0 = d.y, cote = v === 'tacle' ? 1 : -1;
    armer();
    if (v === 'tacle') {
      // il arrive de côté et glisse dans les pieds
      await tween(260, u => { const k = doux(u); d.place(dx0 + (88 - dx0) * k, dy0 + (268 - dy0) * k, d.s + (1.7 - d.s) * k); d.jambes(Math.sin(u * 12) * 26, -Math.sin(u * 12) * 26); });
      await contact(() => { Son.touche(); Son.frappe(); });
      tween(240, u => { d.place(88 + 14 * u, 268 + 6 * u, 1.7, -72 * doux(u)); d.jambes(70 * u, 40 * u); });
    } else {
      // il coupe la trajectoire et pique le ballon du bout du pied
      await tween(280, u => { const k = doux(u); d.place(dx0 + (126 - dx0) * k, dy0 + (262 - dy0) * k, d.s + (1.6 - d.s) * k); d.jambes(Math.sin(u * 12) * 26, -Math.sin(u * 12) * 26); });
      await contact(() => Son.touche());
      tween(200, u => { d.jambes(-50 * u, 10 * u); });
    }
    tomber(tir, cote * -1);
    await tvTir(ball, v === 'tacle' ? 186 : 18, 300, 420, { s1: 1.25, lob: 8, prof: 300 });
    const n = nomCarte(v === 'tacle' ? 'tacle' : 'interception');
    banniere(sc, v === 'tacle' ? 'Tacle !' : 'Intercepté !', 'arret', n); sc.dire(0, 0, v === 'tacle' ? `Tacle parfait${n ? ' de ' + n : ''} !` : `${n || 'La défense'} lui chipe le ballon`);
    fxTvFoule(D.foule); await attendre(650);
  } else if (v === 'contre') {
    // le défenseur se jette dans le couloir, le ballon lui arrive dessus
    await frapper();
    const d = defs[0], yc = 212, xc = couloir(yc);
    tween(220, u => { d.place(d.x + (xc - 4 - d.x) * u, d.y + (yc - d.y) * u, d.s, -60 * doux(u)); d.jambes(40 * u, 60 * u); d.bras(-70 * u, 50 * u); });
    await tvTir(ball, xc, yc - 14, 240, { s1: 0.85, lin: true, prof: yc + 1, uSon: 0.9, onArrive: () => (att ? (Son.perdu(), Son.oh()) : Son.arret()) });
    fxTvChoc(monde, ball.x, ball.y);
    await tvTir(ball, gauche ? 196 : 4, 236, 380, { s1: 1, lob: 20, prof: 236 });
    normal();
    const n = att ? '' : nomCarte('marquage') || nomCarte('tacle');
    banniere(sc, 'Contré !', att ? 'rate' : 'arret', n); sc.dire(0, 0, att ? 'Le tir est contré' : `${n || 'La défense'} contre le tir !`);
    await attendre(600);
  } else if (issue === 'but' || issue === 'butAdverse') {
    if (v === 'efface') {
      // le gardien sort dans ses pieds : un crochet, il l'efface, et pousse le ballon dans le but vide
      const s0 = tir.s, x0 = tir.x, y0 = tir.y, sens = gauche ? -1 : 1;
      tween(420, u => { const k = doux(u); gk.place(100 + 6 * k, 149 + 92 * k, 0.86 + 0.62 * k); gk.bras(30 + 30 * k, -30 - 30 * k); gk.jambes(Math.sin(u * 10) * 18, -Math.sin(u * 10) * 18); });
      await Promise.all([tvCourir(tir, x0, y0, 110, 268, s0, 1.75, 420, 2), tween(420, u => ball.place(x0 - 18 + (112 - x0 + 18) * doux(u), 282 - 18 * doux(u), 1.05 - 0.2 * doux(u), 0, 266))]);
      Son.touche();
      tvPlonger(gk, 106 - sens * 22, 248, 300, false);
      await Promise.all([tvCourir(tir, 110, 268, 110 + sens * 34, 262, 1.75, 1.7, 320, 1.5), tween(320, u => ball.place(112 + sens * 38 * doux(u), 264 - 6 * u, 0.85, 0, 258))]);
      await armer(); await contact(() => Son.touche());
      await tvTir(ball, cx, 140, 760, { s1: 0.4, onArrive: () => (att ? Son.but() : (Son.perdu(), Son.oh())) });
    } else
    await frapper();
    const sonBut = () => (att ? Son.but() : (Son.perdu(), Son.oh()));
    if (v === 'efface') { /* déjà au fond */ } else if (v === 'lucarne') {
      // en pleine lucarne : le gardien s'envole, la main ne touche que l'air
      sc.dire(0, 0, att ? `En pleine lucarne !` : 'Lucarne…');
      setTimeout(() => tvPlonger(gk, cx + (gauche ? 16 : -16), 124, 460, true), 120 * LENT);
      await tvTir(ball, cx, cy, 600, { effet: eff, s1: 0.38, onArrive: sonBut });
    } else if (v === 'rasTerre') {
      // à ras de terre, tendu, au ras du poteau : il plonge trop tard
      sc.dire(0, 0, att ? 'À ras de terre, au ras du poteau !' : 'À ras de terre…');
      setTimeout(() => tvPlonger(gk, cx + (gauche ? 14 : -14), 146, 380, false), 170 * LENT);
      await tvTir(ball, cx, cy, 420, { s1: 0.4, lin: true, prof: TV.LIGNE, onArrive: sonBut });
    } else if (v === 'contrePied') {
      // contre-pied : le gardien part d'un côté, le ballon roule tranquillement de l'autre
      sc.dire(0, 0, att ? 'Contre-pied parfait !' : 'Notre gardien est pris à contre-pied');
      tvPlonger(gk, 100 + (gauche ? 32 : -32), 142, 380, false);
      await tvTir(ball, cx, cy, 760, { s1: 0.4, lin: true, prof: TV.LIGNE, onArrive: sonBut });
    } else if (v === 'entreJambes') {
      // entre les jambes du gardien : il écarte, le ballon passe dessous
      sc.dire(0, 0, att ? 'Entre les jambes du gardien !' : 'Entre les jambes de notre gardien…');
      tween(300, u => { gk.place(100, 149 + 2 * u, 0.86); gk.jambes(10 + 22 * u, -10 - 22 * u); gk.bras(28 + 40 * u, -28 - 40 * u); });
      await tvTir(ball, cx, cy, 480, { s1: 0.4, lin: true, prof: TV.LIGNE, onArrive: sonBut });
      tween(260, u => gk.place(100, 149 + 2, 0.86, (gauche ? -1 : 1) * 25 * u));
    } else if (v === 'poteauRentrant') {
      // poteau rentrant : ça claque sur le montant… et ça rentre
      setTimeout(() => tvPlonger(gk, 100 + (gauche ? -24 : 24), 132, 440, true), 110 * LENT);
      await tvTir(ball, cx, cy, 520, { effet: gauche ? -5 : 5, s1: 0.4 });
      Son.touche(); fxTvChoc(monde, ball.x, ball.y); fxTvPoteau(D.cadre);
      sc.dire(0, 0, 'Poteau… rentrant !');
      await tvTir(ball, cx + (gauche ? 16 : -16), 138, 260, { s1: 0.36, lin: true, prof: TV.LIGNE - 6, onArrive: sonBut });
    } else if (v === 'barreRentrante') {
      // sous la barre : le ballon frappe la transversale et rebondit derrière la ligne
      setTimeout(() => tvPlonger(gk, cx + (gauche ? 10 : -10), 122, 440, true), 120 * LENT);
      await tvTir(ball, cx, cy, 540, { s1: 0.38 });
      Son.touche(); fxTvChoc(monde, ball.x, ball.y); fxTvPoteau(D.cadre);
      sc.dire(0, 0, 'Sous la barre… et dedans !');
      await tvTir(ball, cx + (gauche ? 4 : -4), 147, 240, { s1: 0.35, lin: true, prof: TV.LIGNE - 6, onArrive: sonBut });
    } else if (v === 'teteRebond') {
      // tête smashée vers le sol : le rebond trompe le gardien
      sc.dire(0, 0, att ? 'Tête smashée, le rebond le trompe !' : 'Le rebond trompe notre gardien…');
      const xr = 100 + (cx - 100) * 0.6;
      setTimeout(() => tvPlonger(gk, cx + (gauche ? 10 : -10), 147, 360, false), 60 * LENT);
      await tvTir(ball, xr, 172, 260, { s1: 0.55, lin: true, prof: 172 });
      Son.touche(); fxTvChoc(monde, ball.x, ball.y);
      await tvTir(ball, cx, 126, 380, { s1: 0.38, lob: 6, onArrive: sonBut });
    } else if (v === 'teteLobee') {
      // tête lobée : le gardien est sorti, la tête passe par-dessus lui
      sc.dire(0, 0, att ? 'Une tête lobée, par-dessus le gardien !' : 'Lobé…');
      tween(380, u => { gk.place(100, 149 + 20 * doux(u), 0.86 + 0.16 * doux(u)); gk.bras(60 * u, -60 * u); });
      await tvTir(ball, cx, 124, 720, { lob: 40, s1: 0.4, onArrive: sonBut });
    } else if (v === 'pique') {
      tween(380, u => { gk.place(100, 149 + 24 * doux(u), 0.86 + 0.2 * doux(u)); gk.bras(60 * u, -60 * u); });
      await tvTir(ball, cx, 132, 700, { lob: 46, s1: 0.4, onArrive: () => Son.but() });
    } else {
      const loin = gauche ? 1 : -1; // le gardien part de l'autre côté
      setTimeout(() => tvPlonger(gk, 100 + loin * 30, haut ? 128 : 146, 420, haut), 90 * LENT);
      const son = () => (att ? Son.but() : (Son.perdu(), Son.oh()));
      if (v === 'placee') await tvTir(ball, cx, cy, 620, { effet: eff, s1: 0.4, onArrive: son });
      else await tvTir(ball, cx, cy, 400, { s1: 0.38, lin: true, onArrive: son });
    }
    fxTvFilet(D, ball.x, ball.y);
    // le ballon meurt au fond du filet (un peu plus haut et plus petit : il s'éloigne)
    { const bx = ball.x, by = ball.y; tween(260, u => ball.place(bx + (100 - bx) * 0.08 * u, by - 4 * u, 0.36, 0, TV.LIGNE - 8)); }
    normal();
    if (att) {
      eclair(sc); banniere(sc, 'BUT !', 'but', nomBut);
      fxTvFoule(D.foule); fxTvFlashs(svg);
      try { if (navigator.vibrate) navigator.vibrate(25); } catch (e) { }
      tv.querySelector('.tv-l3').innerHTML = `<b class="lil">BUT !</b><span>${echap(nomTir)} · ${S.score.p + 1} - ${S.score.ia}</span>`;
      tv.querySelector('.tv-l3').classList.add('but');
    } else { banniere(sc, 'But…', 'rate'); sc.dire(0, 0, 'But adverse'); }
    await attendre(900);
  } else if (v === 'poteau' || v === 'cote' || v === 'barre') {
    await frapper();
    const px = v === 'barre' ? cx : gauche ? (v === 'poteau' ? TV.G + 1 : TV.G - 10) : (v === 'poteau' ? TV.D - 1 : TV.D + 10);
    const py = v === 'barre' ? TV.BARRE - 9 : haut ? 122 : 142;
    setTimeout(() => tvPlonger(gk, 100 + (gauche ? -26 : 26), haut ? 128 : 142, 440, haut), 110 * LENT);
    const son = () => (att ? (Son.perdu(), Son.oh()) : Son.arret());
    await tvTir(ball, px, py, 520, { effet: gauche ? -6 : 6, s1: 0.4, onArrive: son });
    if (v === 'poteau') { Son.touche(); fxTvChoc(monde, ball.x, ball.y); fxTvPoteau(D.cadre); await tvTir(ball, gauche ? 34 : 166, 196, 440, { s1: 0.75, lob: 16, prof: 196 }); }
    else { const bx = ball.x; await tvTir(ball, v === 'barre' ? bx : bx + (gauche ? -14 : 14), v === 'barre' ? 92 : py - 6, 260, { s1: 0.3, lin: true, prof: TV.LIGNE - 14 }); }
    normal();
    const t = v === 'poteau' ? 'Poteau !' : v === 'barre' ? 'Au-dessus !' : 'À côté !';
    banniere(sc, t, att ? 'rate' : 'arret'); sc.dire(0, 0, v === 'poteau' ? 'Sur le poteau !' : v === 'barre' ? 'Par-dessus la barre !' : 'Juste à côté !');
    if (!att) fxTvFoule(D.foule);
    await attendre(650);
  } else {
    // le gardien part du bon côté : il capte, il repousse, ou il repousse et un défenseur dégage derrière
    await frapper();
    if (v === 'claquette' || v === 'arretPied') {
      // v90 : claquette du bout des doigts par-dessus la barre, ou arrêt réflexe du pied sur une frappe rasante
      const son = () => (att ? (Son.perdu(), Son.oh()) : Son.arret());
      if (v === 'claquette') {
        const p = tvPlonger(gk, cx + (gauche ? 4 : -4), 116, 420, true);
        await tvTir(ball, cx, cy, 520, { effet: eff, s1: 0.4, uSon: 0.97, onArrive: son });
        await p; fxTvChoc(monde, ball.x, ball.y);
        await tvTir(ball, ball.x + (gauche ? -6 : 6), 88, 300, { s1: 0.3, lin: true, prof: TV.LIGNE - 16 });
      } else {
        tween(260, u => { gk.place(100 + (cx - 100) * 0.45 * doux(u), 150, 0.86, (gauche ? -1 : 1) * 30 * u); gk.jambes((gauche ? -1 : 1) * 70 * u, 10); gk.bras(40, -40); });
        await tvTir(ball, 100 + (cx - 100) * 0.62, 147, 380, { s1: 0.42, lin: true, prof: TV.LIGNE + 1, uSon: 0.97, onArrive: son });
        fxTvChoc(monde, ball.x, ball.y);
        await tvTir(ball, gauche ? 12 : 188, 190, 420, { s1: 0.75, lob: 10, prof: 190 });
      }
      normal();
      banniere(sc, v === 'claquette' ? 'Claquette !' : 'Arrêt du pied !', att ? 'rate' : 'arret', att ? '' : nomGk);
      sc.dire(0, 0, v === 'claquette' ? (att ? 'Le gardien la sort du bout des doigts !' : 'Claquette par-dessus la barre !') : (att ? 'Le gardien sort la jambe !' : 'Réflexe du pied, quel arrêt !'));
      if (!att) fxTvFoule(D.foule);
      await attendre(700);
      const sf = true; fin(); tv.remove(); await attendre(60); return sf;
    }
    const parade = tvPlonger(gk, cx + (gauche ? 6 : -6), cy, 400, haut);
    await tvTir(ball, cx + (gauche ? 4 : -4), cy - 2, 520, { effet: eff, s1: 0.42, uSon: 0.97, onArrive: () => (att ? (Son.perdu(), Son.oh()) : Son.arret()) });
    await parade; fxTvChoc(monde, ball.x, ball.y);
    if (v === 'capte') { const bx = ball.x, by = ball.y; await tween(220, u => ball.place(bx + (gk.x - bx) * u * 0.5, by + 3 * u, 0.42, 0, TV.LIGNE + 1)); }
    else {
      // repoussé vers l'avant, sur le côté (jamais derrière la ligne)
      const rx = gauche ? 40 : 160, ry = 186;
      await tvTir(ball, rx, ry, 440, { s1: 0.72, lob: 16, prof: ry });
      if (v === 'parade') {
        // un défenseur surgit et dégage en touche
        const d = gauche ? defs[0] : defs[1], dx0 = d.x, dy0 = d.y;
        await tween(260, u => { const k = doux(u); d.place(dx0 + (rx - (gauche ? 6 : -6) - dx0) * k, dy0 + (ry + 2 - dy0) * k, d.s); d.jambes(Math.sin(u * 12) * 28, -Math.sin(u * 12) * 28); });
        await contact(() => Son.frappe());
        tween(200, u => d.jambes(-50 + 110 * u, 10));
        await tvTir(ball, gauche ? -30 : 230, 150, 420, { s1: 0.6, lob: 34, prof: 175 });
      }
    }
    normal();
    let t, cl = att ? 'rate' : 'arret', sous = '';
    if (att) t = v === 'capte' ? 'Arrêté !' : 'Repoussé !';
    else if (v === 'parade') { t = 'Parade !'; sous = 'et dégagé derrière'; }
    else { t = 'Arrêt !'; sous = nomGk; }
    banniere(sc, t, cl, sous);
    sc.dire(0, 0, att ? (v === 'capte' ? 'Le gardien capte le ballon' : 'Parade du gardien !') : v === 'parade' ? 'Parade, et la défense dégage derrière !' : 'Quel arrêt !');
    if (!att) fxTvFoule(D.foule);
    await attendre(700);
  }
  const sonFait = true; fin();
  // retour à la vue du ciel
  // v85 : coupe franche vers la vue du ciel (un fondu laissait un voile sombre et des joueurs fantômes sur le terrain)
  tv.remove();
  await attendre(60);
  return sonFait;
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
