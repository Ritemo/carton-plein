// =====================================================================
// ENTRAÎNEMENT (suite, v77) : quatre ateliers de plus, le centre d'entraînement illustré,
// le joueur suivi de près, les niveaux d'atelier et le bilan animé de la séance.
// =====================================================================

// ---------- jeu de tête : un centre arrive, l'anneau se resserre, touche au bon moment et du bon côté ----------
function atelierTete(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('vifs') ? 1.22 : 1), M = maillotsClub();
  let n = 0, buts = 0, raf = 0, actif = null;
  z.innerHTML = `<svg viewBox="0 0 300 230" class="at-svg">${pelouseSVG(300, 230, { but: [85, 6, 130, 34], lignes: false })}
    <path d="M30 40 H270 V170 H30 Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/><path d="M95 40 V78 H205 V40" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"/>
    <g id="ttGk">${joueurSVG(150, 44, '#c6ff3d', '#111', 90)}</g>
    <circle cx="150" cy="122" r="15" fill="rgba(255,210,63,.22)" stroke="#ffd23f" stroke-width="1.5" stroke-dasharray="3 3"/>
    <circle id="ttAnneau" cx="150" cy="122" r="50" fill="none" stroke="#ffd23f" stroke-width="4" opacity="0"/>
    ${joueurSVG(150, 122, M.c1, M.c2, -90)}
    <g id="ttCentreur"></g>
    ${ballonSVG('ttB', -20, -20, 7)}
    <text x="62" y="218" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" opacity=".8">◀ à gauche</text><text x="238" y="218" text-anchor="middle" fill="#fff" font-size="12" font-weight="800" opacity=".8">à droite ▶</text></svg>`;
  const gk = $('#ttGk'), an = $('#ttAnneau'), B = $('#ttB'), cen = $('#ttCentreur');
  if (apercu) { placer(B, 40, 150); cen.innerHTML = joueurSVG(26, 160, M.c1, M.c2, -45); return; }
  consigneAt('Centre 1 sur 6 : touche quand l’anneau se referme, à gauche ou à droite');
  const centre = () => {
    if (n >= 6) { z.onpointerdown = null; return fin(buts); }
    const cote = Math.random() < 0.5 ? -1 : 1, x0 = cote < 0 ? 26 : 274, y0 = 158, T = 1150 / V;
    const fiable = mod('malin') ? 0.5 : 0.72, gkCote = Math.random() < 0.5 ? 'G' : 'D', penche = Math.random() < fiable ? gkCote : gkCote === 'G' ? 'D' : 'G';
    cen.innerHTML = joueurSVG(x0, y0 + 10, M.c1, M.c2, cote < 0 ? -45 : -135);
    placer(gk, 0, 0);
    actif = { t0: performance.now() + 380, T, gkCote, penche, fait: false };
    Son.frappe && setTimeout(() => Son.frappe(), 380);
    const boucle = t => {
      if (!z.isConnected || !actif) return;
      const u = (t - actif.t0) / actif.T;
      if (u < 0) { raf = requestAnimationFrame(boucle); return; }
      const k = Math.min(u, 1.3), h = Math.sin(Math.PI * Math.min(1, k)) * 46;
      placer(B, x0 + (150 - x0) * Math.min(1, k) + (k > 1 ? (k - 1) * 60 * -cote : 0), y0 + (122 - y0) * Math.min(1, k) - h + (k > 1 ? (k - 1) * 80 : 0));
      B.querySelector('.bl-c').setAttribute('transform', `scale(${(1 + h / 70).toFixed(2)})`);
      an.setAttribute('opacity', u < 1.15 ? 1 : 0); an.setAttribute('r', Math.max(6, 15 + (1 - u) * 40).toFixed(1));
      an.setAttribute('stroke', Math.abs(1 - u) < 0.07 ? '#29c46a' : '#ffd23f');
      // le gardien se trahit à mi-course (pas toujours honnêtement)
      if (u > 0.55) placer(gk, actif.penche === 'G' ? -10 : 10, 0);
      if (u > 1.25 && !actif.fait) { actif.fait = true; Son.perdu(); retourAt('Trop tard', 'ko', 50, 52); return suite(); }
      raf = requestAnimationFrame(boucle);
    };
    raf = requestAnimationFrame(boucle);
  };
  const suite = async () => { cancelAnimationFrame(raf); actif = null; an.setAttribute('opacity', 0); await sleep(700); n++; if (n < 6) consigneAt(`Centre ${n + 1} sur 6`); centre(); };
  z.onpointerdown = async e => {
    if (!actif || actif.fait) return;
    const u = (performance.now() - actif.t0) / actif.T; if (u < 0.35) return;
    actif.fait = true; cancelAnimationFrame(raf);
    const r = z.getBoundingClientRect(), dir = e.clientX - r.left < r.width / 2 ? 'G' : 'D', ecart = Math.abs(1 - u);
    const parfait = ecart < 0.07, bon = ecart < 0.16, trompe = actif.gkCote !== dir;
    const but = parfait ? trompe || Math.random() < 0.35 : bon && trompe;
    const tx = dir === 'G' ? 104 : 196, gx = actif.gkCote === 'G' ? -42 : 42;
    Son.frappe(); an.setAttribute('opacity', 0);
    await Promise.all([
      animer(380, v => { const k = sortie(v); placer(B, 150 + (tx - 150) * k, 122 + ((bon ? 22 : -6) - 122) * k); }),
      animer(330, v => placer(gk, gx * sortie(v), 0))
    ]);
    if (but) { buts++; Son.but(); retourAt(parfait ? 'Tête parfaite !' : 'BUT !', 'or', tx / 3, 18); }
    else { Son.perdu(); secouerAt(); retourAt(!bon ? (u < 1 ? 'Trop tôt' : 'Trop tard') : 'Arrêté', 'ko', tx / 3, 26); }
    majScoreAt(buts);
    suite();
  };
  centre();
}

// ---------- tacle glissé : l'attaquant fonce sur toi, tacle quand le ballon entre dans la zone verte ----------
function atelierTacle(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('rapides') ? 1.2 : 1), M = maillotsClub();
  let n = 0, pts = 0, raf = 0, att = null, dx = 150;
  z.innerHTML = `<svg viewBox="0 0 300 230" class="at-svg">${pelouseSVG(300, 230)}
    <rect id="tcZone" x="0" y="150" width="300" height="24" fill="rgba(41,196,106,.28)"/><line x1="0" y1="150" x2="300" y2="150" stroke="#29c46a" stroke-width="2" stroke-dasharray="6 5"/><line x1="0" y1="174" x2="300" y2="174" stroke="#29c46a" stroke-width="2" stroke-dasharray="6 5"/>
    <g id="tcAtt">${joueurSVG(0, 0, CHASUBLE, '#111', 90)}</g>${ballonSVG('tcB', -30, -30, 6)}
    <g id="tcDef">${joueurSVG(0, 0, M.c1, M.c2, -90)}</g></svg>`;
  const A = $('#tcAtt'), B = $('#tcB'), D = $('#tcDef');
  placer(D, 150, 196);
  if (apercu) { placer(A, 130, 80); placer(B, 132, 98); return; }
  consigneAt('Attaquant 1 sur 8 : tacle quand le ballon est dans la zone verte');
  const lancer = () => {
    if (n >= 8) { z.onpointerdown = null; return fin(pts); }
    const x0 = 80 + Math.random() * 140, vit = (95 + 11 * n) * V, feinte = mod('feinte') || n >= 4 ? 70 + Math.random() * 50 : null;
    att = { x: x0, y: -16, vit, cote: Math.random() < 0.5 ? -1 : 1, feinte, feinteFaite: false, fait: false, t: performance.now() };
    const boucle = t => {
      if (!z.isConnected || !att) return;
      const dt = Math.min(0.05, (t - att.t) / 1000); att.t = t;
      att.y += att.vit * dt;
      att.x += Math.sin(att.y / 26) * 30 * dt * att.cote;
      // crochet : un écart brusque, le défenseur suit avec un temps de retard
      if (att.feinte && !att.feinteFaite && att.y > att.feinte) { att.feinteFaite = true; att.x += 34 * (att.x > 150 ? -1 : 1); }
      att.x = Math.max(40, Math.min(260, att.x));
      dx += (att.x - dx) * Math.min(1, dt * 3.2);
      placer(A, att.x, att.y); placer(B, att.x + 2, att.y + 17); placer(D, dx, 196);
      if (att.y > 214 && !att.fait) { att.fait = true; Son.perdu(); retourAt('Il est passé', 'ko', att.x / 3, 70); return suite(); }
      raf = requestAnimationFrame(boucle);
    };
    raf = requestAnimationFrame(boucle);
  };
  const suite = async () => { cancelAnimationFrame(raf); att = null; majScoreAt(Math.max(0, pts)); await sleep(650); n++; if (n < 8) consigneAt(`Attaquant ${n + 1} sur 8`); lancer(); };
  z.onpointerdown = async () => {
    if (!att || att.fait) return;
    att.fait = true; cancelAnimationFrame(raf);
    const by = att.y + 17, loin = Math.abs(att.x - dx) > 30, ok = by >= 150 && by <= 174 && !loin;
    // la glissade
    const x0 = dx, cible = att.x;
    await animer(220, u => placer(D, x0 + (cible - x0) * sortie(u), 196 - 22 * sortie(u), ` rotate(${(cible > x0 ? 1 : -1) * 40 * u})`));
    if (ok) { pts++; Son.tick(5); retourAt('Récupéré !', 'or', att.x / 3, 60); animer(380, u => placer(B, att.x + 2 + (att.x > 150 ? -1 : 1) * 120 * sortie(u), by + 20 * u)); }
    else if (by > 174) { pts = Math.max(0, pts - 1); Son.perdu(); secouerAt(); retourAt('Faute !', 'ko', att.x / 3, 60); }
    else { Son.perdu(); retourAt(loin ? 'Trop loin' : 'Dans le vent', 'ko', att.x / 3, 50); await animer(380, u => { placer(A, att.x, att.y + 70 * u); placer(B, att.x + 2, by + 70 * u); }); }
    suite();
  };
  lancer();
}

// ---------- fractionné : gauche, droite, gauche... 60 mètres contre deux coéquipiers ----------
function atelierSprint(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv(), M = maillotsClub(), pas = mod('cote') ? 0.78 : 0.9;
  const noms = (C.effectif || []).filter(j => !j.parti && j.p !== 'Gardien').slice(0, 2).map(j => j.nom.split(' ').slice(-1)[0]);
  z.innerHTML = `<svg viewBox="0 0 300 160" class="at-svg sp-svg"><rect width="300" height="160" fill="#c5553d"/>${[0, 1, 2].map(i => `<rect y="${10 + i * 48}" width="300" height="44" fill="${i % 2 ? '#cf5e45' : '#c5553d'}"/><line x1="0" y1="${10 + i * 48}" x2="300" y2="${10 + i * 48}" stroke="#fff" stroke-width="2"/>`).join('')}<line x1="0" y1="154" x2="300" y2="154" stroke="#fff" stroke-width="2"/>
    <line x1="22" y1="10" x2="22" y2="154" stroke="#fff" stroke-width="3"/><g>${Array.from({ length: 12 }, (_, i) => `<rect x="${i % 2 ? 278 : 284}" y="${10 + i * 12}" width="6" height="12" fill="${i % 2 ? '#fff' : '#111'}"/>`).join('')}</g>
    <g id="spG1" transform="translate(22,32)">${joueurSVG(0, 0, '#9aa3b5', '#fff', 0)}</g><g id="spMoi" transform="translate(22,80)">${joueurSVG(0, 0, M.c1, M.c2, 0)}</g><g id="spG2" transform="translate(22,128)">${joueurSVG(0, 0, '#9aa3b5', '#fff', 0)}</g>
    <text x="150" y="26" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" opacity=".85">${noms[0] || 'Coéquipier'}</text><text x="150" y="122" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" opacity=".85">${noms[1] || 'Coéquipier'}</text>
    <text id="spM" x="150" y="74" text-anchor="middle" font-size="12" font-weight="800" fill="#ffd84d">0 m</text></svg>
    <div class="sp-pieds"><button class="sp-pied" data-p="G">Gauche</button><button class="sp-pied" data-p="D">Droite</button></div><div class="sp-t lil" id="spT">12</div>`;
  if (apercu) return;
  const moi = $('#spMoi'), g1 = $('#spG1'), g2 = $('#spG2'), mE = $('#spM'), tE = $('#spT');
  const t0 = performance.now(), v1 = 60 / (8.4 / V), v2 = 60 / (9.4 / V);
  let d = 0, dernier = null, bloque = 0, fini = false, raf = 0;
  const px = m => 22 + (m / 60) * 258;
  const terminer = t => {
    if (fini) return; fini = true; cancelAnimationFrame(raf);
    z.querySelectorAll('.sp-pied').forEach(b => (b.onpointerdown = null));
    const temps = (t - t0) / 1000, score = d >= 60 ? Math.max(0, Math.round((12 - temps) * 10)) : 0;
    consigneAt(d >= 60 ? `Arrivé en ${temps.toFixed(1).replace('.', ',')} s` : `${Math.round(d)} m seulement : il faut aller au bout`);
    if (d >= 60) Son.but(); else Son.perdu();
    setTimeout(() => fin(score), 900);
  };
  const boucle = t => {
    if (!z.isConnected) return;
    const s = (t - t0) / 1000;
    placer(g1, px(Math.min(60, v1 * s)), 32); placer(g2, px(Math.min(60, v2 * s)), 128);
    tE.textContent = Math.max(0, Math.ceil(12 - s));
    if (s >= 12) return terminer(t);
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  consigneAt('Alterne gauche, droite, le plus vite possible');
  z.querySelectorAll('.sp-pied').forEach(b => (b.onpointerdown = e => {
    e.preventDefault(); if (fini) return;
    const t = performance.now(); if (t < bloque) return;
    const p = b.dataset.p; b.classList.remove('ap-tape'); void b.offsetWidth; b.classList.add('ap-tape');
    if (p === dernier) { if (mod('rythme')) { bloque = t + 350; secouerAt(); } return; }
    dernier = p; d = Math.min(60, d + pas);
    placer(moi, px(d), 80); mE.setAttribute('x', Math.min(260, px(d))); mE.textContent = `${Math.round(d)} m`;
    if (Math.round(d * 10) % 90 === 0) Son.tick(2);
    // score projeté à l'allure actuelle
    const ec = (t - t0) / 1000; if (d > 6) majScoreAt(Math.max(0, Math.round((12 - (ec * 60) / d) * 10)));
    if (d >= 60) terminer(t);
  }));
}

// ---------- toro (rondo) : cinq en cercle, deux au milieu, fais tourner le ballon ----------
function atelierRondo(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('une') ? 1.25 : 1), M = maillotsClub(), cx = 150, cy = 116, R = 84;
  const pos = Array.from({ length: 5 }, (_, i) => { const a = -Math.PI / 2 + i * (2 * Math.PI / 5); return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const nbDef = mod('trois') ? 3 : 2;
  z.innerHTML = `<svg viewBox="0 0 300 230" class="at-svg">${pelouseSVG(300, 230)}<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2" stroke-dasharray="7 6"/>
    ${pos.map((p, i) => `<g class="ro-j" data-r="${i}"><circle cx="${p[0]}" cy="${p[1]}" r="24" fill="transparent"/><circle class="ro-h" cx="${p[0]}" cy="${p[1]}" r="17" fill="none" stroke="#ffd23f" stroke-width="3" opacity="0"/>${joueurSVG(p[0], p[1], M.c1, M.c2, Math.atan2(cy - p[1], cx - p[0]) * 180 / Math.PI)}</g>`).join('')}
    ${Array.from({ length: nbDef }, (_, i) => `<g id="roD${i}">${joueurSVG(0, 0, CHASUBLE, '#111', 90)}</g>`).join('')}
    ${ballonSVG('roB', pos[0][0], pos[0][1] + 10, 6)}<text id="roT" x="284" y="22" text-anchor="end" font-size="20" font-weight="800" fill="#fff">25</text><text id="roS" x="16" y="22" font-size="13" font-weight="800" fill="#ffd84d"></text></svg>`;
  const defs = Array.from({ length: nbDef }, (_, i) => ({ el: $('#roD' + i), x: cx + (i - 0.5) * 16, y: cy + (i % 2) * 10 }));
  defs.forEach(d => placer(d.el, d.x, d.y));
  if (apercu) return;
  const B = $('#roB'), T = $('#roT'), Se = $('#roS');
  let h = 0, pts = 0, serie = 0, fini = false, vol = false, raf = 0, tPrec = performance.now(), tBallon = tPrec, ligne = 2, tLigne = 0;
  const debut = tPrec;
  const surligner = () => z.querySelectorAll('.ro-h').forEach((c, i) => c.setAttribute('opacity', i === h ? 1 : 0));
  surligner();
  const seg = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
  const remettre = () => { defs.forEach((d, i) => { d.x = cx + (i - 0.5) * 16; d.y = cy + (i % 2) * 10; }); tBallon = performance.now(); };
  const perdu = txt => { serie = 0; Se.textContent = ''; Son.perdu(); secouerAt(); retourAt(txt, 'ko', 50, 50); remettre(); };
  const terminer = () => { if (fini) return; fini = true; cancelAnimationFrame(raf); z.querySelectorAll('.ro-j').forEach(g => (g.onpointerdown = null)); consigneAt('Temps écoulé !'); setTimeout(() => fin(pts), 900); };
  const boucle = t => {
    if (!z.isConnected) return;
    const dt = Math.min(0.05, (t - tPrec) / 1000); tPrec = t;
    const porteur = pos[h], cibles = [pos[(h + 1) % 5], pos[(h + 4) % 5]];
    // le deuxième ferme une ligne de passe, et change de ligne régulièrement : il faut le regarder
    if (t > tLigne) { ligne = [1, 2, 3, 4].map(k => (h + k) % 5)[Math.floor(Math.random() * 4)]; tLigne = t + 700 / V; }
    defs.forEach((d, i) => {
      // le premier presse le porteur, le deuxième coupe une ligne, le troisième garde le centre
      const L = pos[ligne], but = i === 0 ? porteur : i === 1 ? [porteur[0] + (L[0] - porteur[0]) * 0.45, porteur[1] + (L[1] - porteur[1]) * 0.45] : [cx, cy];
      const vx = but[0] - d.x, vy = but[1] - d.y, l = Math.hypot(vx, vy) || 1, v = (i === 0 ? 34 : 70) * V;
      d.x += (vx / l) * Math.min(l, v * dt); d.y += (vy / l) * Math.min(l, v * dt); placer(d.el, d.x, d.y);
    });
    if (!vol && Math.hypot(defs[0].x - porteur[0], defs[0].y - porteur[1]) < 15) perdu('Volé !');
    const reste = Math.max(0, 25 - (t - debut) / 1000); T.textContent = Math.ceil(reste);
    if (reste <= 0) return terminer();
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  consigneAt('Touche un partenaire dont la ligne de passe est libre');
  z.querySelectorAll('.ro-j').forEach(g => (g.onpointerdown = async () => {
    const j = +g.dataset.r; if (fini || vol || j === h) return;
    const a = pos[h], b = pos[j], coupe = defs.some(d => seg(a, b, [d.x, d.y]) < 17), long = j !== (h + 1) % 5 && j !== (h + 4) % 5;
    vol = true; Son.frappe();
    const fin2 = coupe ? (() => { const d = defs.reduce((m, d) => (seg(a, b, [d.x, d.y]) < seg(a, b, [m.x, m.y]) ? d : m)); return [d.x, d.y]; })() : b;
    await animer(coupe ? 200 : 260, u => placer(B, a[0] + (fin2[0] - a[0]) * u, a[1] + 10 + (fin2[1] - a[1]) * u));
    if (coupe) { perdu('Coupée !'); placer(B, a[0], a[1] + 10); }
    else { h = j; pts += long ? 2 : 1; serie++; Son.tick(Math.min(5, serie % 6)); if (long) retourAt('Passe longue +2', 'or', b[0] / 3, b[1] / 2.3); Se.textContent = serie > 2 ? `Série : ${serie}` : ''; majScoreAt(pts); tBallon = performance.now(); }
    surligner(); vol = false;
  }));
}

// =====================================================================
// LE CENTRE D'ENTRAÎNEMENT : bannière, séance du jour illustrée, joueur suivi
// =====================================================================
let AT_SUIVI = null;
const nivAtelier = k => Math.min(5, ((C && C.nivEntr) || {})[k] || 1);
// petite vignette illustrée de chaque atelier
function vignetteAtelier(k) {
  const M = maillotsClub(), j = (x, y, c, a) => joueurSVG(x, y, c || M.c1, c ? '#111' : M.c2, a == null ? -90 : a);
  const fond = `<rect width="160" height="90" fill="#33a552"/>${[0, 1, 2].map(i => `<rect y="${i * 30 + 15}" width="160" height="15" fill="#2e9a4b"/>`).join('')}`;
  const but = (x, w) => `<rect x="${x}" y="2" width="${w}" height="16" fill="url(#atFilet)" stroke="#fff" stroke-width="2.5"/>`;
  const b = (x, y) => `<g transform="translate(${x},${y})"><circle r="4.5" fill="#fff" stroke="#111" stroke-width="1"/><circle r="1.7" fill="#111"/></g>`;
  const plot = (x, y) => `<g transform="translate(${x},${y})"><circle r="5" fill="#ff7a1a" stroke="#000" stroke-width="1"/><circle r="2" fill="#fff"/></g>`;
  const S = {
    cf: `${but(45, 70)}<g transform="scale(.55) translate(0,0)">${[-1, 0, 1, 2].map(d => j(122 + d * 22, 80, CHASUBLE, 90)).join('')}</g>${b(80, 74)}<path d="M80 70 Q60 30 98 14" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/>`,
    jongles: `<g transform="translate(80,0)"><rect x="-12" y="40" width="9" height="30" rx="4" fill="${M.c2}" stroke="#000" stroke-width="1.5"/><rect x="-12" y="32" width="9" height="10" rx="3" fill="${M.c1}" stroke="#000" stroke-width="1.5"/><g transform="rotate(-24 7 42)"><rect x="3" y="40" width="9" height="30" rx="4" fill="${M.c2}" stroke="#000" stroke-width="1.5"/><rect x="3" y="32" width="9" height="10" rx="3" fill="${M.c1}" stroke="#000" stroke-width="1.5"/><rect x="2" y="68" width="14" height="6" rx="3" fill="#111"/></g><rect x="-14" y="68" width="12" height="6" rx="3" fill="#111"/></g>${b(98, 22)}<path d="M98 30 v26" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/>`,
    passe: `<g transform="scale(.6)">${j(40, 130)}${j(220, 30)}${j(140, 80, CHASUBLE, 90)}</g><path d="M28 76 L128 20" stroke="#ffd23f" stroke-width="2" stroke-dasharray="4 3"/>${b(28, 70)}`,
    penaltys: `${but(35, 90)}<g transform="scale(.6)">${j(133, 26, '#c6ff3d', 90)}</g>${b(80, 72)}<path d="M40 22 q-10 14 4 30" stroke="#fff" stroke-width="1.5" fill="none"/>`,
    slalom: `${[30, 58, 86, 114, 142].map((x, i) => plot(x, i % 2 ? 30 : 62)).join('')}<path d="M14 46 Q30 80 44 46 T72 46 T100 46 T128 46 T156 46" stroke="#ffd23f" stroke-width="2" fill="none" stroke-dasharray="4 3"/>`,
    lecture: `${[0, 1, 2].map(i => `<rect x="${42 + i * 26}" y="${22 + Math.abs(i - 1) * 6}" width="24" height="34" rx="4" fill="${['#ff8b5b', '#3fa7f5', '#29c46a'][i]}" stroke="#000" stroke-width="1.5" transform="rotate(${(i - 1) * 12} ${54 + i * 26} 40)"/>`).join('')}<text x="80" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#ffd23f">×3</text>`,
    reflexes: `${but(25, 110).replace('height="16"', 'height="62"')}${[[50, 20], [110, 46], [80, 34]].map(([x, y]) => b(x, y)).join('')}<g transform="scale(.6)">${j(133, 120, '#c6ff3d', -90)}</g>`,
    tete: `${but(45, 70)}<path d="M8 80 Q50 10 80 46" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" fill="none"/><circle cx="80" cy="52" r="12" fill="none" stroke="#ffd23f" stroke-width="2.5"/><g transform="scale(.6)">${j(133, 87)}</g>${b(80, 44)}`,
    tacle: `<rect y="52" width="160" height="14" fill="rgba(41,196,106,.4)"/><g transform="scale(.6)">${j(133, 50, CHASUBLE, 90)}${j(120, 128)}</g>${b(80, 42)}<path d="M64 80 l14 -10" stroke="#fff" stroke-width="2"/>`,
    sprint: `<rect width="160" height="90" fill="#c5553d"/>${[0, 1, 2].map(i => `<line x1="0" y1="${i * 30}" x2="160" y2="${i * 30}" stroke="#fff" stroke-width="1.5"/>`).join('')}<g transform="scale(.6)">${j(160, 25, '#9aa3b5', 0)}${j(200, 75, null, 0)}${j(140, 125, '#9aa3b5', 0)}</g><rect x="148" y="0" width="5" height="90" fill="#fff"/>`,
    rondo: `<circle cx="80" cy="45" r="32" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 4"/><g transform="scale(.55)">${[0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 1.2566; return j(145 + 58 * Math.cos(a), 82 + 58 * Math.sin(a)); }).join('')}${j(138, 82, CHASUBLE, 90)}${j(156, 88, CHASUBLE, 90)}</g>`
  };
  return `<svg viewBox="0 0 160 90" class="at-vign" aria-hidden="true">${fond}${S[k] || ''}</svg>`;
}
// bannière du centre d'entraînement : plots, échelle de rythme, mannequins, but
function banniereEntr() {
  return `<svg viewBox="0 0 360 120" class="entr-ban" aria-hidden="true"><defs><linearGradient id="enCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a63b8"/><stop offset="1" stop-color="#8fb4ec"/></linearGradient></defs>
    <rect width="360" height="54" fill="url(#enCiel)"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 42 - 6}" y="${30 + (i % 3) * 4}" width="36" height="24" rx="12" fill="#3d8a4c" opacity=".8"/>`).join('')}
    <rect y="52" width="360" height="68" fill="#33a552"/>${[0, 1, 2, 3].map(i => `<rect y="${56 + i * 17}" width="360" height="8" fill="#2e9a4b"/>`).join('')}
    <g transform="translate(18,40)"><rect width="74" height="34" fill="url(#atFilet)" stroke="#fff" stroke-width="3"/></g>
    <g transform="translate(118,88)">${Array.from({ length: 7 }, (_, i) => `<rect x="${i * 14}" y="0" width="3" height="22" fill="#ffd23f"/>`).join('')}<rect x="0" y="0" width="87" height="3" fill="#ffd23f"/><rect x="0" y="19" width="87" height="3" fill="#ffd23f"/></g>
    ${[232, 260, 288].map(x => `<g transform="translate(${x},62)"><rect x="-6" y="0" width="12" height="30" rx="5" fill="${CHASUBLE}" stroke="#000" stroke-width="1.5"/><circle cy="-5" r="6" fill="#ff9a4d" stroke="#000" stroke-width="1.5"/><rect x="-2" y="30" width="4" height="10" fill="#333"/></g>`).join('')}
    ${[110, 140, 170, 200].map((x, i) => `<g transform="translate(${x},${i % 2 ? 70 : 64})"><path d="M-6 6 L0 -6 L6 6 Z" fill="#ff7a1a" stroke="#000" stroke-width="1.2"/></g>`).join('')}
    <g transform="translate(330,100)"><ellipse rx="16" ry="6" fill="#000" opacity=".25"/>${[[-7, -4], [3, -6], [8, 1], [-2, 2]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff" stroke="#111" stroke-width="1"/>`).join('')}</g></svg>`;
}
function ecranEntrainement(libre) {
  const R = C.recordsEntr || {}, dispo = entrainementDispo();
  if (!dispo) libre = true;
  const liste = libre ? Object.keys(ATELIERS) : ateliersDuJour(), reste = seancesMax() - seancesFaites();
  const joueurs = C.effectif.map((j, i) => ({ j, i })).filter(o => !o.j.parti && !o.j.vendu);
  if (AT_SUIVI == null || !C.effectif[AT_SUIVI] || C.effectif[AT_SUIVI].parti) AT_SUIVI = C.suiviEntr != null && C.effectif[C.suiviEntr] && !C.effectif[C.suiviEntr].parti ? C.suiviEntr : null;
  const niv = niveauInfra('entrainement');
  vue(`<div class="page entr-page">
    <div class="entr-tete">${banniereEntr()}<div class="entr-titre"><b class="lil">${libre ? 'Entraînement libre' : 'Séance du jour'}</b><small>${libre ? 'Pour t’exercer : sans expérience ni pièces' : `Centre d’entraînement niveau ${niv} · ${reste > 1 ? `${reste} séances possibles` : 'une séance'}`}</small></div>${img('dede', 'entr-dede')}</div>
    ${libre ? '' : bulle('dede', 'Choisis un atelier. La consigne du coach rapporte 20 % de plus. Et dis-moi qui je surveille de près aujourd’hui.')}
    <div class="entr-ateliers">${liste.map(k => {
      const A = ATELIERS[k], M = libre ? null : consigneDuJour(k), nv = nivAtelier(k), med = (C.medaillesEntr || {})[k] || 0;
      return `<button class="entr-at" data-at="${k}">${vignetteAtelier(k)}<span class="entr-at-c"><b class="lil">${A.nom}</b><span class="entr-tags"><i class="entr-niv">Niv. ${nv}</i>${med ? `<i class="at-medaille r${med}"></i>` : ''}${R[k] != null ? `<i class="entr-rec">record ${R[k]}</i>` : ''}</span>
        <small>${A.txt}</small>${M ? `<small class="at-cons">${img('ampoule', 'mini-ic')} ${M.nom} : ${M.txt}</small>` : ''}
        ${A.cible.length ? `<span class="entr-bonus">${A.cible.map(t => img(ICT[t], 'mini-ic')).join('')}<small>progressent deux fois plus</small></span>` : '<span class="entr-bonus"><small>Bonus : forme du prochain match</small></span>'}</span></button>`;
    }).join('')}</div>
    ${libre ? '' : `<h2 class="lil entr-h">Suivi de près</h2><p class="petit">Le joueur que tu suis gagne le triple d’expérience pendant la séance.</p>
    <div class="entr-suivi">${joueurs.map(o => `<button class="entr-j ${o.i === AT_SUIVI ? 'on' : ''}" data-suivi="${o.i}">${portraitSVG(o.j, 52)}<b>${o.j.nom.split(' ').slice(-1)[0]}</b><small>${o.j.p} · +${o.j.note || 0}</small></button>`).join('')}</div>`}
    <div class="btns">${!libre ? '<button class="btn sec" id="eLibre">Entraînement libre</button>' : ''}<button class="btn sec" id="eAnn">Retour au vestiaire</button></div></div>`, 'plein scene-fond');
  document.querySelectorAll('[data-at]').forEach(b => (b.onclick = () => { Son.clic(); lancerAtelier(b.dataset.at, libre); }));
  document.querySelectorAll('[data-suivi]').forEach(b => (b.onclick = () => {
    const i = +b.dataset.suivi; AT_SUIVI = AT_SUIVI === i ? null : i; C.suiviEntr = AT_SUIVI; Son.clic();
    document.querySelectorAll('[data-suivi]').forEach(x => x.classList.toggle('on', +x.dataset.suivi === AT_SUIVI));
  }));
  on('eLibre', () => { Son.clic(); ecranEntrainement(true); });
  $('#eAnn').onclick = () => { Son.clic(); hub('vestiaire'); };
}
// bilan animé : les barres d'expérience des joueurs concernés se remplissent
function bilanJoueursHTML(lignes) {
  return `<div class="entr-bilan">${lignes.map((l, n) => `<div class="eb-l ${l.suivi ? 'suivi' : ''}" style="--d:${0.2 + n * 0.12}s">${portraitSVG(l.j, 40)}<div class="eb-c"><b>${l.j.nom}${l.suivi ? ' <i>suivi</i>' : ''}</b>
    <span class="eb-barre"><i style="--a:${l.a}%;--b:${l.b}%"></i></span></div><span class="eb-g lil">+${l.gain}</span>${l.monte ? `<span class="eb-up lil" style="--d:${0.9 + n * 0.12}s">+${l.monte}</span>` : ''}</div>`).join('')}</div>`;
}
// =====================================================================
// v79 : après un match, Dédé propose la séance du jour (une fois par journée), avec un bouton direct.
// Les tuiles du vestiaire ne suffisaient pas : certains joueurs ne s'entraînaient plus du tout.
// =====================================================================
function proposerSeance() {
  if (!C || S || COOP || SCEN || !entrainementDispo() || !document.getElementById('bJouer') || $('#ecran').style.display === 'flex') return;
  if (navigator.webdriver && !window.PROP_TEST) return;
  const cle = cleEntrainement(); if (C.propEntr === cle) return;
  C.propEntr = cle; sauver();
  const L = ateliersDuJour();
  modal(`<div class="prop-seance">${img('dede', 'ps-dede')}<h1 class="lil">Une petite séance ?</h1>
    <p>Trois ateliers t’attendent aujourd’hui. Chaque séance fait progresser tout l’effectif, et rapporte des pièces.</p>
    <div class="ps-ats">${L.map(k => `<div class="ps-at">${vignetteAtelier(k)}<b>${ATELIERS[k].nom}</b></div>`).join('')}</div>
    <div class="btns col"><button class="btn gros" id="psGo">On y va !</button><button class="btn sec" id="psNon">Plus tard</button></div></div>`, () => {
    $('#psGo').onclick = () => { Son.clic(); fermerModal(); ecranEntrainement(); };
    $('#psNon').onclick = () => { Son.clic(); fermerModal(); };
  });
}
