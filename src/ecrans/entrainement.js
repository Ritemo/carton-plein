// =====================================================================
// ENTRAÎNEMENT : des ateliers au doigt entre deux matchs
// =====================================================================
// Chaque journée, trois ateliers sont proposés parmi sept, chacun avec la consigne du coach du jour
// (un petit défi en plus : vent, chrono serré, ballons doubles...) qui rapporte 20 % de plus.
// Une séance par journée, deux avec le centre d'entraînement niveau 2.
// La réussite donne de l'expérience à tout l'effectif (le double aux joueurs concernés),
// de la forme pour le prochain match et quelques pièces. Chaque atelier garde son record et sa meilleure médaille.
// L'entraînement libre (sans récompense) permet de s'exercer à volonté sur les sept ateliers.
const ATELIERS = {
  cf: { nom: 'Coup franc', ic: 'frappe', txt: 'Vise, puis dose la puissance : au-dessus du mur, sous la barre, loin du gardien. 4 tirs.', cible: ['frappe'], paliers: [2, 3, 4] },
  jongles: { nom: 'Jongles', ic: 'ballon', txt: 'Touche quand le ballon arrive au pied. Dans la zone dorée : parfait, 2 points. 20 secondes.', cible: ['dribble', 'course'], paliers: [10, 18, 28] },
  passe: { nom: 'Passe en profondeur', ic: 'passe', txt: 'Trouve le coéquipier libre : aucun défenseur sur la ligne de passe. 6 situations.', cible: ['passe', 'centre'], paliers: [3, 5, 6] },
  penaltys: { nom: 'Arrêts de penalty', ic: 'gardien', txt: 'Lis la fiche du tireur et sa course d’élan, puis touche un côté du but. 5 tirs.', cible: ['gardien'], paliers: [1, 2, 3] },
  slalom: { nom: 'Slalom', ic: 'dribble', txt: 'Touche à gauche ou à droite pour changer de couloir et éviter les plots. 3 plots touchés : fini.', cible: ['dribble', 'course'], paliers: [12, 22, 32] },
  lecture: { nom: 'Lecture de jeu', ic: 'tactique', txt: 'Une main de cartes : trouve la meilleure attaque possible. 4 mains, 20 secondes chacune.', cible: [], paliers: [2, 3, 4] },
  reflexes: { nom: 'Réflexes', ic: 'mains', txt: 'Touche les ballons dès qu’ils apparaissent dans le but. Une touche dans le vide coûte un point. 20 secondes.', cible: ['tacle', 'interception', 'gardien'], paliers: [14, 22, 30] },
  tete: { nom: 'Jeu de tête', ic: 'tete', txt: 'Touche quand l’anneau se referme sur la tête, du côté où tu veux viser. Lis le gardien. 6 centres.', cible: ['tete', 'centre'], paliers: [2, 4, 5] },
  tacle: { nom: 'Tacle glissé', ic: 'tacle', txt: 'Tacle quand le ballon entre dans la zone verte. Trop tard : faute. Attention aux crochets. 8 attaquants.', cible: ['tacle', 'marquage'], paliers: [3, 5, 7] },
  sprint: { nom: 'Fractionné', ic: 'course', txt: 'Alterne gauche et droite le plus vite possible : 60 mètres contre deux coéquipiers.', cible: ['course', 'dribble'], paliers: [28, 38, 46] },
  rondo: { nom: 'Toro', ic: 'passe', txt: 'Cinq en cercle, deux au milieu : fais tourner le ballon sans te le faire prendre. Passe longue : 2 points. 25 secondes.', cible: ['passe', 'interception'], paliers: [14, 22, 30] }
};
// consignes du coach : une par atelier et par journée
const CONSIGNES_COACH = {
  cf: [{ id: 'vent', nom: 'Vent latéral', txt: 'Le vent dévie le ballon : vise un peu à côté.' }, { id: 'gkVif', nom: 'Gardien vif', txt: 'Le gardien bouge plus vite.' }],
  jongles: [{ id: 'parfait3', nom: 'Que du parfait', txt: 'Une touche parfaite vaut 3 points.' }, { id: 'lourd', nom: 'Ballon lourd', txt: 'Le ballon retombe plus vite.' }],
  passe: [{ id: 'chrono', nom: 'Chrono serré', txt: '25 % de temps en moins pour choisir.' }, { id: 'bouge', nom: 'Ça bouge tout de suite', txt: 'Les défenseurs coulissent dès la 2e situation.' }],
  penaltys: [{ id: 'malins', nom: 'Tireurs malins', txt: 'Leur course d’élan est moins fiable.' }, { id: 'rapides', nom: 'Élan court', txt: 'Les tireurs s’élancent plus vite.' }],
  slalom: [{ id: 'nuit', nom: 'Séance nocturne', txt: 'Seul ton couloir est éclairé.' }, { id: 'sprint', nom: 'Sprint', txt: 'Ça va plus vite, mais chaque plot évité vaut autant.' }],
  lecture: [{ id: 'sept', nom: 'Sept cartes', txt: 'Une carte de plus en main, plus de combinaisons à voir.' }, { id: 'eclair', nom: 'Lecture éclair', txt: '12 secondes par main.' }],
  reflexes: [{ id: 'doubles', nom: 'Ballons doubles', txt: 'Parfois deux ballons à la fois.' }, { id: 'eclairs', nom: 'Éclairs', txt: 'Les ballons restent moins longtemps.' }],
  tete: [{ id: 'vifs', nom: 'Centres tendus', txt: 'Les centres arrivent plus vite.' }, { id: 'malin', nom: 'Gardien malin', txt: 'Il se trahit moins souvent.' }],
  tacle: [{ id: 'feinte', nom: 'Crochets', txt: 'Tous les attaquants font un crochet.' }, { id: 'rapides', nom: 'Ailiers rapides', txt: 'Les attaquants vont plus vite.' }],
  sprint: [{ id: 'cote', nom: 'En côte', txt: 'Les foulées sont plus courtes.' }, { id: 'rythme', nom: 'Rythme imposé', txt: 'Deux fois le même pied : tu trébuches.' }],
  rondo: [{ id: 'trois', nom: 'Trois au milieu', txt: 'Un troisième défenseur entre dans le rond.' }, { id: 'une', nom: 'Une touche', txt: 'Les défenseurs arrivent plus vite.' }]
};
const cleEntrainement = () => `${C.saison}-${C.journee}`;
const seancesMax = () => 1 + (niveauInfra('entrainement') >= 2 ? 1 : 0);
function seancesFaites() {
  const E = C.entrainement;
  if (!E) return 0;
  if (typeof E === 'string') return E === cleEntrainement() ? 1 : 0; // ancien format
  return E.cle === cleEntrainement() ? E.n : 0;
}
const entrainementDispo = () => C && !S && !COOP && seancesFaites() < seancesMax() && !!prochainMatch();
function ateliersDuJour() {
  const ids = Object.keys(ATELIERS), g = hacher(`entr-${C.club}-${cleEntrainement()}`);
  return ids.map((k, i) => [k, ((g >>> (i * 3)) ^ (g * (i + 7))) & 1023]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
}
const consigneDuJour = k => { const L = CONSIGNES_COACH[k]; return L[hacher(`cons-${k}-${C.club}-${cleEntrainement()}`) % L.length]; };
// la vitesse monte avec la division et avec le niveau de l'atelier (un or le fait monter d'un cran, jusqu'au niveau 5)
const vitesseDiv = () => (1 + 0.12 * (3 - Math.min(3, Math.max(1, C.div || 3))) * (reglages().difficulte === 'facile' ? 0.5 : 1)) * (ATELIER ? 1 + 0.07 * (nivAtelier(ATELIER) - 1) : 1);
let ATELIER = null, AT_MOD = null, AT_LIBRE = false;
const mod = id => AT_MOD && AT_MOD.id === id;

// ---------- dessins communs ----------
const SVGNS = 'http://www.w3.org/2000/svg';
const maillotsClub = () => { const c = clubPar(C.club) || {}; return { c1: c.c1 || '#2f7de1', c2: c.c2 || '#ffffff' }; };
const CHASUBLE = '#ff7a1a';
// joueur vu d'en haut, comme dans l'action en images (ang : sens de la course, -90 = vers le haut)
function joueurSVG(x, y, c1, c2, ang = -90, attrs = '') {
  return `<g transform="translate(${x},${y})" ${attrs}><g transform="scale(1.55)"><ellipse cx="2" cy="3.5" rx="10" ry="7.5" fill="#000" opacity=".28"/><g class="jr-c" transform="rotate(${ang})">
    <ellipse rx="3.4" ry="2.3" cx="3" cy="-3.4" fill="#1b1b1b"/><ellipse rx="3.4" ry="2.3" cx="-3" cy="3.4" fill="#1b1b1b"/>
    <circle r="2.6" cy="-9.4" fill="#e9b98f" stroke="#000" stroke-width=".7"/><circle r="2.6" cy="9.4" fill="#e9b98f" stroke="#000" stroke-width=".7"/>
    <ellipse rx="5.6" ry="9.2" fill="${c1}" stroke="${c2}" stroke-width="1.7"/><circle r="4.3" cx=".6" fill="#2b1d12" stroke="#000" stroke-width=".8"/></g></g></g>`;
}
const ballonSVG = (id, x, y, r = 7) => `<g id="${id}" transform="translate(${x},${y})"><ellipse class="bl-o" cx="1.5" cy="2.5" rx="${r}" ry="${r * 0.7}" fill="#000" opacity=".35"/><g class="bl-c"><circle r="${r}" fill="#fff" stroke="#111" stroke-width="1.4"/><circle r="${r * 0.36}" fill="#111"/><circle r="${r * 0.2}" cx="${r * 0.62}" cy="${-r * 0.4}" fill="#111"/><circle r="${r * 0.2}" cx="${-r * 0.6}" cy="${r * 0.42}" fill="#111"/></g></g>`;
const plotSVG = (x, y, r = 9) => `<g transform="translate(${x},${y})"><ellipse cx="1.5" cy="2.5" rx="${r}" ry="${r * 0.8}" fill="#000" opacity=".3"/><circle r="${r}" fill="#ff7a1a" stroke="#000" stroke-width="1.5"/><circle r="${r * 0.55}" fill="#ffb066"/><circle r="${r * 0.22}" fill="#fff"/></g>`;
// pelouse tondue, lignes, but en haut avec filet
function pelouseSVG(w, h, o = {}) {
  const bandes = Array.from({ length: Math.ceil(h / 30) }, (_, i) => `<rect y="${i * 30}" width="${w}" height="30" fill="${i % 2 ? '#2e9a4b' : '#33a552'}"/>`).join('');
  const but = o.but ? `<rect x="${o.but[0]}" y="${o.but[1]}" width="${o.but[2]}" height="${o.but[3]}" fill="url(#atFilet)" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><g id="atFiletG"></g>` : '';
  return `<defs><pattern id="atFilet" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H8M0 0V8" stroke="rgba(255,255,255,.45)" stroke-width="1" fill="none"/></pattern>
    <radialGradient id="atLum" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient></defs>
    ${bandes}<rect width="${w}" height="${h}" fill="url(#atLum)"/>${o.lignes !== false ? `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="2"/>` : ''}${but}`;
}
const posDe = el => { const m = /translate\(([-\d.]+),([-\d.]+)\)/.exec(el.getAttribute('transform') || ''); return m ? [+m[1], +m[2]] : [0, 0]; };
const placer = (el, x, y, extra = '') => el.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})${extra}`);
// petit moteur d'interpolation pour les ateliers
function animer(d, pas) { return new Promise(res => { const t0 = performance.now(); const f = t => { const u = Math.min(1, (t - t0) / d); pas(u); if (u < 1) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); }); }
const sortie = u => 1 - Math.pow(1 - u, 3);

// ---------- habillage : compteur, médailles, retours ----------
function majScoreAt(v) {
  const e = $('#atScore'); if (e) { e.textContent = v; e.classList.remove('ap-tape'); void e.offsetWidth; e.classList.add('ap-tape'); }
  const A = ATELIERS[ATELIER], f = $('#atJauge'); if (!A || !f) return;
  const max = A.paliers[2] * 1.15; f.style.transform = `scaleX(${Math.min(1, v / max)})`;
  const rang = v >= A.paliers[2] ? 3 : v >= A.paliers[1] ? 2 : v >= A.paliers[0] ? 1 : 0;
  const m = $('#atMed'); if (m && m.dataset.r != rang) { m.dataset.r = rang; m.textContent = ['', 'Bronze', 'Argent', 'Or'][rang]; m.className = 'at-med lil r' + rang; if (rang) { m.classList.add('ap-tape'); Son.tick(4 + rang); } }
}
const consigneAt = t => { const e = $('#atConsigne'); if (e) e.textContent = t; };
// texte qui jaillit dans la zone de jeu (x, y en % de la zone)
function retourAt(txt, cls, x = 50, y = 40) {
  const z = $('#atZone'); if (!z) return;
  const d = document.createElement('div'); d.className = 'at-fx lil ' + (cls || ''); d.textContent = txt; d.style.left = x + '%'; d.style.top = y + '%';
  z.appendChild(d); setTimeout(() => d.remove(), 900);
}
function secouerAt() { const z = $('#atZone'); if (!z) return; z.classList.remove('at-secoue'); void z.offsetWidth; z.classList.add('at-secoue'); }
// compte à rebours 3, 2, 1, go
function decompte() {
  return new Promise(res => {
    const z = $('#atZone'), d = document.createElement('div'); d.className = 'at-decompte lil'; z.appendChild(d);
    let n = 3; const pas = () => { d.textContent = n || 'Go !'; d.classList.remove('ap-tape'); void d.offsetWidth; d.classList.add('ap-tape'); Son.tick(n ? 1 : 5); if (n-- <= 0) { setTimeout(() => { d.remove(); res(); }, 380); return; } setTimeout(pas, 560); };
    pas();
  });
}

// ---------- menu ----------
function carteEntrainement() {
  if (!C || S || COOP) return '';
  if (!entrainementDispo()) return `<button class="coupe-ligne entrainement libre" id="bEntr" data-merc="1">${img('sablier')}<b class="lil">Entraînement libre</b><small>Sans récompense, pour s’exercer</small></button>`;
  const reste = seancesMax() - seancesFaites();
  return `<button class="coupe-ligne entrainement" id="bEntr" data-merc="1">${img('sablier')}<b class="lil">Entraînement</b><small>${ateliersDuJour().map(k => ATELIERS[k].nom).join(' · ')}${reste > 1 ? ' · 2 séances' : ''}</small></button>`;
}
const medailleHTML = k => { const r = (C.medaillesEntr || {})[k] || 0; return r ? `<i class="at-medaille r${r}" title="${['', 'Bronze', 'Argent', 'Or'][r]}"></i>` : ''; };
function lancerAtelier(k, libre) {
  ATELIER = k; AT_LIBRE = !!libre; AT_MOD = libre ? null : consigneDuJour(k);
  document.body.className = 'match';
  $('#barre-haut').innerHTML = ''; $('#nav').innerHTML = '';
  const A = ATELIERS[k], rec = (C.recordsEntr || {})[k], P = A.paliers, max = P[2] * 1.15;
  vue(`<div class="page atelier-page"><div class="at-tete">${img(A.ic, 'mini-ic')}<b class="lil">${A.nom}</b><span id="atScore" class="lil">0</span></div>
    <div class="at-barre"><div class="at-jauge"><i id="atJauge"></i>${P.map((p, i) => `<span class="at-pal p${i + 1}" style="left:${p / max * 100}%"></span>`).join('')}</div><span id="atMed" class="at-med lil" data-r="0"></span></div>
    <p class="petit centre" id="atConsigne">${A.txt}</p>
    <p class="at-niv">Niveau ${nivAtelier(k)}${nivAtelier(k) < 5 ? ' · un or le fait monter : plus rapide, mieux payé' : ' · niveau maximum'}</p>
    ${AT_MOD ? `<p class="at-mod">${img('ampoule', 'mini-ic')} <b>${AT_MOD.nom}</b> : ${AT_MOD.txt}</p>` : AT_LIBRE ? '<p class="at-mod libre">Entraînement libre : sans récompense</p>' : ''}
    <div id="atZone" class="at-zone"></div>
    <p class="petit centre at-rec">${rec != null ? `Record : ${rec} · ` : ''}Bronze ${P[0]} · Argent ${P[1]} · Or ${P[2]}</p>
    <button class="btn gros" id="atGo">C'est parti</button><button class="btn sec" id="atQuit">Retour</button></div>`, 'plein');
  // aperçu du terrain avant de commencer
  ({ cf: () => atelierCF(null, true), jongles: () => atelierJongles(null, true), passe: () => atelierPasse(null, true), penaltys: () => atelierPenaltys(null, true), slalom: () => atelierSlalom(null, true), lecture: () => { $('#atZone').innerHTML = `<div class="at-apercu">${img('tactique', 'grande-ic')}</div>`; }, reflexes: () => atelierReflexes(null, true), tete: () => atelierTete(null, true), tacle: () => atelierTacle(null, true), sprint: () => atelierSprint(null, true), rondo: () => atelierRondo(null, true) })[k]();
  $('#atQuit').onclick = () => { Son.clic(); ecranEntrainement(AT_LIBRE); };
  $('#atGo').onclick = async () => {
    $('#atGo').remove(); $('#atQuit').remove(); Son.clic();
    if (k !== 'lecture') await decompte();
    ({ cf: atelierCF, jongles: atelierJongles, passe: atelierPasse, penaltys: atelierPenaltys, slalom: atelierSlalom, lecture: atelierLecture, reflexes: atelierReflexes, tete: atelierTete, tacle: atelierTacle, sprint: atelierSprint, rondo: atelierRondo })[k](score => finAtelier(k, score));
  };
}

// ---------- coup franc : 4 tirs, le mur et le gardien changent ----------
function atelierCF(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('gkVif') ? 1.25 : 1), M = maillotsClub();
  let tir = 0, buts = 0, etape = 'vise', t0 = performance.now(), visee = 150, raf = 0, murX = 150, vent = 0;
  z.innerHTML = `<svg viewBox="0 0 300 230" class="at-svg">${pelouseSVG(300, 230, { but: [50, 18, 200, 70], lignes: false })}
    <line x1="0" y1="88" x2="300" y2="88" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
    <g id="cfGk">${joueurSVG(0, 74, '#c6ff3d', '#111', 90)}</g>
    <g id="cfMur"></g>
    <line id="cfVise" x1="150" y1="22" x2="150" y2="84" stroke="#ff5b5b" stroke-width="3" stroke-dasharray="6 5"/>
    <g id="cfVent" opacity="0"><path d="M120 206 h60 m-10 -7 l10 7 l-10 7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><text x="150" y="198" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">VENT</text></g>
    ${joueurSVG(150, 214, M.c1, M.c2, -90)}
    ${ballonSVG('cfBall', 150, 196, 7)}
    <g id="cfPuiss" opacity="0"><rect x="270" y="96" width="18" height="120" rx="7" fill="#1c1240" stroke="#000" stroke-width="2"/><rect id="cfVert" x="270" y="120" width="18" height="28" fill="#29c46a"/><rect id="cfCurs" x="266" y="96" width="26" height="6" rx="3" fill="#fff" stroke="#000"/></g></svg>`;
  const gk = $('#cfGk'), vise = $('#cfVise'), puiss = $('#cfPuiss'), curs = $('#cfCurs'), ball = $('#cfBall'), mur = $('#cfMur'), ventEl = $('#cfVent');
  const placerMur = () => {
    murX = 100 + Math.random() * 100; mur.innerHTML = [-42, -14, 14, 42].map(d => joueurSVG(murX + d, 140, CHASUBLE, '#111', 90)).join('');
    vent = mod('vent') ? (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 14) : 0;
    ventEl.setAttribute('opacity', vent ? 1 : 0); if (vent) ventEl.setAttribute('transform', vent < 0 ? 'translate(300,0) scale(-1,1)' : '');
  };
  placerMur();
  if (apercu) { placer(gk, 150, 0); return; }
  const boucle = t => {
    if (!z.isConnected) return;
    const s = (t - t0) / 1000, gx = 150 + Math.sin(s * (1.6 + 0.25 * tir) * V) * 70;
    placer(gk, gx, 0);
    if (etape === 'vise') { const x = 150 + Math.sin(s * 2.4 * V) * 92; vise.setAttribute('x1', x); vise.setAttribute('x2', x); visee = x; }
    if (etape === 'puissance') curs.setAttribute('y', 96 + (1 - Math.abs(((s * 1.3 * V) % 2) - 1)) * 114);
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  consigneAt('Tir 1 sur 4 : touche pour viser');
  z.onpointerdown = async () => {
    if (etape === 'vise') { etape = 'puissance'; puiss.setAttribute('opacity', 1); consigneAt('Touche pour la puissance : dans le vert'); return; }
    if (etape !== 'puissance') return;
    etape = 'vol';
    const y = +curs.getAttribute('y'), gx = posDe(gk)[0], arrivee = Math.max(55, Math.min(245, visee + vent));
    // derrière le mur, il faut plus de puissance (haut du vert) ; à côté, une frappe tendue suffit
    const derriere = Math.abs(arrivee - murX) < 42, trop = y < 120, contre = derriere ? y > 134 : y > 148, attrape = Math.abs(gx - arrivee) < 30;
    const but = !trop && !contre && !attrape;
    Son.frappe();
    const yFin = contre ? 146 : trop ? 6 : 50, xFin = contre ? murX + (arrivee - murX) * 0.3 : arrivee;
    await animer(420, u => { const k = sortie(u), hauteur = Math.sin(Math.PI * u) * (contre ? 8 : 26); placer(ball, 150 + (xFin - 150) * k, 196 + (yFin - 196) * k - hauteur); ball.querySelector('.bl-c').setAttribute('transform', `scale(${1 + hauteur / 60})`); });
    if (but) { buts++; Son.but(); retourAt('BUT !', 'or', arrivee / 3, 18); const f = $('#atFiletG'); animer(400, u => z.querySelector('rect[fill="url(#atFilet)"]').setAttribute('transform', `translate(0,${(-6 * Math.sin(Math.PI * u)).toFixed(1)})`)); }
    else { Son.perdu(); secouerAt(); retourAt(contre ? (derriere ? 'Dans le mur' : 'Trop court') : trop ? 'Au-dessus' : 'Capté', 'ko', arrivee / 3, 30); }
    majScoreAt(buts);
    await sleep(750);
    tir++;
    if (tir >= 4) { cancelAnimationFrame(raf); z.onpointerdown = null; return fin(buts); }
    placer(ball, 150, 196); ball.querySelector('.bl-c').removeAttribute('transform'); puiss.setAttribute('opacity', 0); etape = 'vise'; placerMur();
    consigneAt(`Tir ${tir + 1} sur 4 : touche pour viser`);
  };
}

// ---------- jongles : vue de côté, zone dorée au pied ----------
function atelierJongles(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('lourd') ? 1.18 : 1), M = maillotsClub();
  let n = 0, P = 1.3 / V, t0 = performance.now(), debut = t0, fini = false, raf = 0, serie = 0;
  z.innerHTML = `<svg viewBox="0 0 300 240" class="at-svg"><defs><linearGradient id="jgCiel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b4a8a"/><stop offset="1" stop-color="#5b7fc7"/></linearGradient></defs>
    <rect width="300" height="240" fill="url(#jgCiel)"/>${Array.from({ length: 30 }, (_, i) => `<circle cx="${(i * 37) % 300}" cy="${118 + (i % 3) * 6}" r="3" fill="${['#7f6aa8', '#a3a3c7', '#5e4a8a'][i % 3]}"/>`).join('')}
    <rect y="140" width="300" height="100" fill="#33a552"/><rect y="140" width="300" height="6" fill="#2e9a4b"/>
    <rect x="112" y="178" width="76" height="34" rx="12" fill="#ffd23f" opacity=".22"/><rect x="124" y="190" width="52" height="14" rx="7" fill="#ffd23f" opacity=".55"/>
    <g transform="translate(150,214)"><rect x="-26" y="-70" width="14" height="48" rx="6" fill="${M.c2}" stroke="#000" stroke-width="2"/><rect x="-26" y="-82" width="14" height="16" rx="4" fill="${M.c1}" stroke="#000" stroke-width="2"/><rect x="-28" y="-24" width="20" height="10" rx="4" fill="#111"/>
      <g id="jgJambe"><rect x="4" y="-70" width="14" height="48" rx="6" fill="${M.c2}" stroke="#000" stroke-width="2"/><rect x="4" y="-82" width="14" height="16" rx="4" fill="${M.c1}" stroke="#000" stroke-width="2"/><rect x="2" y="-24" width="24" height="10" rx="4" fill="#111"/></g></g>
    ${ballonSVG('jgB', 160, 186, 13)}
    <text id="jgT" x="284" y="30" text-anchor="end" font-size="24" font-weight="800" fill="#fff">20</text><text id="jgS" x="16" y="30" font-size="15" font-weight="800" fill="#ffd84d"></text></svg>`;
  if (apercu) return;
  const B = $('#jgB'), T = $('#jgT'), Se = $('#jgS'), jambe = $('#jgJambe');
  const u = t => (t - t0) / 1000 / P;
  const terminer = txt => { if (fini) return; fini = true; cancelAnimationFrame(raf); z.onpointerdown = null; consigneAt(txt); secouerAt(); setTimeout(() => fin(n), 900); };
  const boucle = t => {
    if (!z.isConnected) return;
    const k = u(t), h = 150 * 4 * Math.min(1, k) * (1 - Math.min(1, k)), y = k > 1 ? 186 + (k - 1) * 220 : 186 - h;
    placer(B, 160, y); B.querySelector('.bl-c').setAttribute('transform', `rotate(${(k * 300) % 360})`); B.querySelector('.bl-o').setAttribute('transform', `translate(0,${(214 - y - 14).toFixed(1)}) scale(${(1 - Math.min(0.6, h / 300)).toFixed(2)})`);
    const reste = Math.max(0, 20 - (t - debut) / 1000); T.textContent = Math.ceil(reste);
    if (k > 1.12) return terminer('Il est tombé !');
    if (reste <= 0) return terminer('Temps écoulé !');
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  consigneAt('Touche quand le ballon descend sur le pied');
  z.onpointerdown = () => {
    const k = u(performance.now());
    if (k >= 0.82) {
      const parfait = k >= 0.95 && k <= 1.06; n += parfait ? (mod('parfait3') ? 3 : 2) : 1; serie = parfait ? serie + 1 : 0;
      majScoreAt(n); t0 = performance.now(); P = Math.max(0.55, P * 0.96); Son.tick(parfait ? 5 : n % 4);
      jambe.setAttribute('transform', 'rotate(-14 11 -70)'); setTimeout(() => jambe.removeAttribute('transform'), 120);
      if (parfait) retourAt(serie > 1 ? `Parfait ×${serie}` : 'Parfait !', 'or', 54, 56);
      Se.textContent = serie > 1 ? `Série parfaite : ${serie}` : '';
    } else if (k > 0.15) terminer('Trop tôt !');
  };
}

// ---------- passe en profondeur : 6 situations, défenseurs qui coulissent ----------
function atelierPasse(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv(), M = maillotsClub(); let manche = 0, bons = 0, timer = null, raf = 0;
  const seg = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y); };
  const R = n => Math.floor(Math.random() * n);
  const dessiner = (porteur, coeq, defs) => `<svg viewBox="0 0 300 230" class="at-svg">${pelouseSVG(300, 230)}<line x1="150" y1="6" x2="150" y2="224" stroke="rgba(255,255,255,.5)" stroke-width="2"/><g id="psTrace"></g>
      ${defs.map((d, i) => `<g id="psD${i}" transform="translate(${d.x},${d.y})">${joueurSVG(0, 0, CHASUBLE, '#111', 180)}</g>`).join('')}
      ${joueurSVG(porteur.x, porteur.y, M.c1, M.c2, 0)}${ballonSVG('psB', porteur.x + 13, porteur.y + 6, 6)}
      ${coeq.map((c, i) => `<g class="at-cible" data-c="${i}"><circle cx="${c.x}" cy="${c.y}" r="26" fill="transparent"/><circle class="at-halo" cx="${c.x}" cy="${c.y}" r="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".6"/>${joueurSVG(c.x, c.y, M.c1, M.c2, 0)}</g>`).join('')}
      <rect id="psT" x="0" y="224" width="300" height="6" fill="#ffd23f"/></svg>`;
  if (apercu) { z.innerHTML = dessiner({ x: 60, y: 115 }, [{ x: 190, y: 50 }, { x: 210, y: 115 }, { x: 190, y: 180 }], [{ x: 130, y: 80 }, { x: 140, y: 150 }]); return; }
  const situation = () => {
    cancelAnimationFrame(raf); if (!z.isConnected) return;
    if (manche >= 6) return fin(bons);
    manche++;
    const duree = Math.max(2000, (4200 - manche * 300) / V) * (mod('chrono') ? 0.75 : 1), bouge = manche >= (mod('bouge') ? 2 : 4);
    const porteur = { x: 60, y: 115 }, coeq = [{ x: 180 + R(30), y: 42 + R(20) }, { x: 200 + R(30), y: 108 + R(15) }, { x: 180 + R(30), y: 172 + R(20) }];
    let libre = R(3); const defs = [];
    coeq.forEach((c, i) => { if (i !== libre) defs.push({ x: (porteur.x + c.x) / 2 + R(12) - 6, y: (porteur.y + c.y) / 2 + R(10) - 5, cible: i }); });
    defs.push({ x: 262, y: 30 + R(170) });
    if (defs.some(d => seg(porteur, coeq[libre], d) < 16)) defs[defs.length - 1].y = 12;
    let bascule = null;
    if (bouge) { const d = defs[0]; bascule = { de: { x: d.x, y: d.y }, vers: { x: (porteur.x + coeq[libre].x) / 2, y: (porteur.y + coeq[libre].y) / 2 }, nouveau: d.cible, t: duree * 0.45 }; }
    z.innerHTML = dessiner(porteur, coeq, defs);
    const barre = $('#psT'); barre.style.transition = `transform ${duree}ms linear`; barre.style.transformOrigin = 'left'; requestAnimationFrame(() => (barre.style.transform = 'scaleX(0)'));
    consigneAt(`Situation ${manche} sur 6${bouge ? ' : attention, ça bouge !' : ' : à qui passer ?'}`);
    const t0 = performance.now();
    if (bascule) {
      const el = $('#psD0');
      const pas = t => {
        if (!z.isConnected) return;
        const k = Math.max(0, Math.min(1, (t - t0 - bascule.t) / 500));
        placer(el, bascule.de.x + (bascule.vers.x - bascule.de.x) * k, bascule.de.y + (bascule.vers.y - bascule.de.y) * k);
        if (k >= 1 && libre !== bascule.nouveau) libre = bascule.nouveau;
        if (k < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }
    let repondu = false;
    const repondre = async i => {
      if (repondu || !z.isConnected) return; repondu = true;
      clearTimeout(timer); cancelAnimationFrame(raf); document.querySelectorAll('.at-cible').forEach(g => (g.onpointerdown = null));
      const ok = i === libre, B = $('#psB');
      $('#psTrace').innerHTML = `<line x1="${porteur.x}" y1="${porteur.y}" x2="${coeq[libre].x}" y2="${coeq[libre].y}" stroke="#ffd23f" stroke-width="3" stroke-dasharray="7 5" opacity=".8"/>`;
      if (i != null) {
        // le ballon part vers le joueur choisi ; s'il y a un défenseur sur la ligne, il s'arrête sur lui
        const c = coeq[i], bloque = !ok ? [...z.querySelectorAll('[id^="psD"]')].map(posDe).find(p => seg(porteur, c, { x: p[0], y: p[1] }) < 18) : null, cible = bloque ? { x: bloque[0], y: bloque[1] } : c;
        Son.touche(); await animer(380, u => placer(B, porteur.x + 13 + (cible.x - porteur.x - 13) * sortie(u), porteur.y + 6 + (cible.y - porteur.y - 6) * sortie(u)));
      }
      if (ok) { bons++; Son.touche(); retourAt('Bien vu !', 'ok', coeq[libre].x / 3, coeq[libre].y / 2.3 - 8); } else { Son.perdu(); secouerAt(); retourAt(i == null ? 'Trop tard' : 'Interceptée', 'ko', 50, 45); }
      majScoreAt(bons); consigneAt(ok ? 'Bien vu !' : i == null ? 'Trop tard !' : 'Interceptée...');
      setTimeout(situation, 800);
    };
    document.querySelectorAll('.at-cible').forEach(g => (g.onpointerdown = () => repondre(+g.dataset.c)));
    timer = setTimeout(() => repondre(null), duree);
  };
  situation();
}

// ---------- arrêts de penalty : la fiche du tireur, comme en match ----------
function atelierPenaltys(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('rapides') ? 1.3 : 1), M = maillotsClub(); let n = 0, arrets = 0, raf = 0;
  const lecture = { G: 0, C: 0, D: 0 };
  const scene = (f, niveau) => `<div class="pen-at"><svg viewBox="0 0 300 200" class="at-svg">${pelouseSVG(300, 200, { but: [40, 16, 220, 96], lignes: false })}
      <line x1="0" y1="112" x2="300" y2="112" stroke="rgba(255,255,255,.6)" stroke-width="2"/>
      ${['G', 'C', 'D'].map((c, i) => `<g class="pen-z" data-c="${c}"><rect x="${44 + i * 72}" y="20" width="68" height="88" rx="6" fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.5)" stroke-dasharray="5 4"/></g>`).join('')}
      <g id="penGk" transform="translate(150,0)">${joueurSVG(0, 96, '#7ee081', '#111', -90)}</g>
      ${ballonSVG('penB', 150, 168, 7)}
      <g id="penT" transform="translate(96,206)"><g id="penC">${joueurSVG(0, 0, CHASUBLE, '#111', -60)}</g></g></svg>
      ${f ? `<div class="fiche-tireur"><div class="ft-t lil">Tireur ${n} sur 5</div><div class="ft-barres">${['G', 'C', 'D'].map(c => `<div class="ft-b"><i style="height:${Math.round(f.p[c] * 100)}%"></i><span>${Math.round(f.p[c] * 100)} %</span><small>${{ G: 'Gauche', C: 'Centre', D: 'Droite' }[c]}</small></div>`).join('')}</div>
      <div class="ft-aide">${niveau >= 3 ? 'Sa course penche franchement.' : 'Sa course est plus trompeuse.'} Tôt : plus de chances de toucher. Tard : tu le lis mieux.</div><div class="ft-elan"><i id="penV"></i></div></div>` : ''}</div>`;
  if (apercu) { z.innerHTML = scene(null, 3); return; }
  const tir = () => {
    cancelAnimationFrame(raf); if (!z.isConnected) return;
    if (n >= 5) return fin(arrets);
    n++;
    const tendance = pick(['G', 'C', 'D']), f = ficheTireur({ tendance, force: Math.random(), mene: false, penalty: true, lecture });
    const colTir = tirerCote(f.p), niveau = n <= 2 && !mod('malins') ? 3 : 2, penche = penchant(colTir, niveau), duree = 2600 / V;
    z.innerHTML = scene(f, niveau);
    const t0 = performance.now(), T = $('#penT'), Cc = $('#penC'), Vv = $('#penV');
    let fait = false;
    const choisir = async col => {
      if (fait) return; fait = true; cancelAnimationFrame(raf);
      const attente = Math.min(1, (performance.now() - t0) / duree);
      lecture[col]++;
      const bon = col === colTir, arret = bon && Math.random() < 0.9 - 0.4 * attente;
      const gx = { G: 78, C: 150, D: 222 }[col], bx = { G: 80, C: 150, D: 220 }[colTir], gk = $('#penGk'), B = $('#penB');
      Son.frappe();
      const plonge = animer(300, u => placer(gk, 150 + (gx - 150) * sortie(u), 0, col === 'C' ? '' : ` rotate(${(col === 'G' ? -1 : 1) * 70 * sortie(u)} 0 96)`));
      await animer(320, u => placer(B, 150 + (bx - 150) * sortie(u), 168 + ((arret ? 100 : 58) - 168) * sortie(u)));
      await plonge;
      if (arret) { arrets++; Son.arret(); retourAt('Arrêt !', 'or', gx / 3, 30); await animer(380, u => placer(B, bx + (bx < 150 ? -40 : 40) * u, 100 + 40 * u)); }
      else { Son.perdu(); secouerAt(); retourAt(bon ? 'Trop tard' : `${cote(colTir)} !`, 'ko', bx / 3, 22); }
      majScoreAt(arrets); consigneAt(arret ? 'Arrêt !' : bon ? 'Bon côté, mais trop tard...' : `Il a tiré ${cote(colTir)}.`);
      setTimeout(tir, 900);
    };
    z.querySelectorAll('.pen-z').forEach(g => (g.onpointerdown = () => choisir(g.dataset.c)));
    const pas = t => {
      if (fait || !z.isConnected) return;
      const u = Math.min(1, (t - t0) / duree), sens = { G: -1, C: 0, D: 1 }[penche] || 0, k = Math.max(0, Math.min(1, (u - 0.35) / 0.55));
      placer(T, 96 + 44 * u, 206 - 26 * u);
      Cc.setAttribute('transform', `rotate(${((niveau >= 3 ? 16 : 9) * sens * k * k).toFixed(1)})`);
      if (Vv) Vv.style.transform = `scaleX(${1 - 0.45 * u})`;
      if (u >= 1) return choisir('C');
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    consigneAt(n <= 2 && !mod('malins') ? 'Les premiers tireurs penchent franchement. Lis-les !' : 'Ceux-là sont plus malins.');
  };
  tir();
}

// ---------- slalom : trois couloirs, des plots qui arrivent ----------
function atelierSlalom(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('sprint') ? 1.25 : 1), M = maillotsClub();
  let couloir = 1, passes = 0, touches = 0, fini = false, raf = 0, debut = performance.now(), dernier = debut, prochain = 0, defil = 0;
  const plots = [], X = [75, 150, 225];
  z.innerHTML = `<svg viewBox="0 0 300 270" class="at-svg"><g id="slFond">${pelouseSVG(300, 300, { lignes: false })}</g>${[112, 188].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="270" stroke="#fff" opacity=".35" stroke-width="2" stroke-dasharray="10 10" class="sl-l"/>`).join('')}
    <g id="slVit"></g><g id="slP"></g>
    <g id="slJ" transform="translate(150,232)">${joueurSVG(0, 0, M.c1, M.c2, -90)}${ballonSVG('slB', 0, -16, 5.5)}</g>
    ${mod('nuit') ? `<defs><radialGradient id="slNuit" cx="50%" cy="80%" r="40%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#050520" stop-opacity=".82"/></radialGradient></defs><rect id="slNoir" x="-150" width="600" height="270" fill="url(#slNuit)"/>` : ''}
    <text id="slT" x="285" y="26" text-anchor="end" font-size="22" font-weight="800" fill="#fff">25</text><text id="slV" x="15" y="26" font-size="18" fill="#ff8a8a">♥♥♥</text></svg>`;
  if (apercu) { $('#slP').innerHTML = plotSVG(75, 80) + plotSVG(225, 140); return; }
  const J = $('#slJ'), G = $('#slP'), T = $('#slT'), Vie = $('#slV'), lignes = z.querySelectorAll('.sl-l'), noir = $('#slNoir');
  let jx = 150;
  const terminer = txt => { if (fini) return; fini = true; cancelAnimationFrame(raf); z.onpointerdown = null; consigneAt(txt); setTimeout(() => fin(passes), 900); };
  consigneAt('Touche à gauche ou à droite de l’écran');
  z.onpointerdown = e => {
    const r = z.getBoundingClientRect(); couloir = Math.max(0, Math.min(2, couloir + (e.clientX < r.left + r.width / 2 ? -1 : 1))); Son.touche();
  };
  const boucle = t => {
    if (!z.isConnected) return;
    const dt = t - dernier; dernier = t;
    const ecoule = (t - debut) / 1000, vit = (0.12 + 0.006 * ecoule) * V;
    // le joueur glisse vers son couloir, le terrain défile
    jx += (X[couloir] - jx) * Math.min(1, dt / 70); placer(J, jx, 232); if (noir) noir.setAttribute('x', jx - 300);
    defil = (defil + vit * dt) % 20; lignes.forEach(l => l.setAttribute('stroke-dashoffset', -defil));
    if (t >= prochain) {
      const bloque = Math.random() < 0.35 + 0.02 * ecoule ? [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, 2) : [Math.floor(Math.random() * 3)];
      bloque.forEach(c => { const el = document.createElementNS(SVGNS, 'g'); el.innerHTML = plotSVG(0, 0); G.appendChild(el); plots.push({ c, y: -15, el }); });
      prochain = t + Math.max(520, 1100 - ecoule * 22) / V;
    }
    for (let i = plots.length - 1; i >= 0; i--) {
      const p = plots[i]; p.y += vit * dt; placer(p.el, X[p.c], p.y);
      if (!p.fait && p.y > 222) {
        p.fait = true;
        if (p.c === couloir) { touches++; Son.perdu(); secouerAt(); Vie.textContent = '♥'.repeat(Math.max(0, 3 - touches)); retourAt('Aïe', 'ko', X[p.c] / 3, 70); }
        else { passes++; majScoreAt(passes); if (passes % 10 === 0) retourAt(`${passes} !`, 'or', 50, 40); }
      }
      if (p.y > 290) { p.el.remove(); plots.splice(i, 1); }
    }
    const reste = Math.max(0, 25 - ecoule); T.textContent = Math.ceil(reste);
    if (touches >= 3) return terminer('Trois plots touchés !');
    if (reste <= 0) return terminer('Temps écoulé !');
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
}

// ---------- lecture de jeu : trouve la meilleure attaque avec tes vraies cartes ----------
// On ouvre un petit match d'essai (aucun effet sur la carrière) pour réutiliser le vrai calcul.
function atelierLecture(fin) {
  const z = $('#atZone'), adv = CLUBS.find(c => c.div === C.div && c.id !== C.club) || CLUBS.find(c => c.id !== C.club);
  nouveauMatch({ comp: 'tournee', opp: adv.id, dom: true, nom: 'Entraînement' }, true, { facteurFixe: 1 });
  S.tf = 0; S.consignes = []; S.forme = 0;
  let main = 0, points = 0, timer = null, raf = 0;
  const taille = mod('sept') ? 7 : 6, duree = (mod('eclair') ? 12000 : 20000) / vitesseDiv();
  const attaque = C.cartes.filter(c => TYPES[c.t].att || estConsigne(c.t));
  const tour = () => {
    clearTimeout(timer); cancelAnimationFrame(raf); if (!z.isConnected) { S = null; return; }
    if (main >= 4) { S = null; return fin(Math.floor(points)); }
    main++;
    S.main = melanger([...attaque]).slice(0, taille).map(c => ({ ...c, val: valeurCarte(c) })); S.sel = [];
    const best = meilleurCoup(true), t0 = performance.now();
    const rendre = () => {
      const r = calcul(S.sel), part = best.total ? Math.min(1, r.total / best.total) : 0;
      z.innerHTML = `<div class="lec-main">${S.main.map(c => carteHTML(c, { cls: S.sel.some(x => x.id === c.id) ? 'sel' : '' })).join('')}</div>
        <div class="lec-calc lil">${S.sel.length ? `${r.combo.nom} · ${r.somme} × ${fmt(r.mult)} = <b>${r.total}</b>` : 'Choisis jusqu’à ' + maxJouees() + ' cartes'}</div>
        <div class="ft-elan"><i id="lecT"></i></div><button class="btn gros" id="lecOk" ${S.sel.length ? '' : 'disabled'}>Valider</button>`;
      z.querySelectorAll('.carte').forEach(el => (el.onclick = () => {
        const c = S.main.find(x => x.id === +el.dataset.id); if (!c) return;
        if (S.sel.some(x => x.id === c.id)) S.sel = S.sel.filter(x => x.id !== c.id);
        else { const essai = [...S.sel, c]; if (nbActions(essai) > maxJouees() || essai.length - nbActions(essai) > 1) return toast('Trop de cartes'); S.sel = essai; }
        Son.clic(); rendre();
      }));
      const ok = $('#lecOk'); if (ok) ok.onclick = () => valider();
    };
    const valider = () => {
      clearTimeout(timer); cancelAnimationFrame(raf);
      const r = S.sel.length ? calcul(S.sel) : { total: 0 }, part = best.total ? r.total / best.total : 0;
      const gain = part >= 0.999 ? 1 : part >= 0.85 ? 0.5 : 0; points += gain;
      majScoreAt(Math.floor(points * 2) / 2);
      if (gain === 1) { Son.but(); retourAt('La meilleure !', 'or', 50, 20); } else if (gain) { Son.touche(); retourAt('Presque', 'ok', 50, 20); } else { Son.perdu(); secouerAt(); }
      const rb = calcul(best.sel);
      z.innerHTML = `<div class="lec-main">${S.main.map(c => carteHTML(c, { cls: best.sel.some(x => x.id === c.id) ? 'sel' : 'off' })).join('')}</div>
        <div class="lec-calc lil">${gain === 1 ? 'Parfait, c’était la meilleure !' : `Toi : ${r.total} (${Math.round(part * 100)} %). La meilleure : ${rb.combo.nom}, ${rb.total}.`}</div>`;
      consigneAt(`Main ${main} sur 4 : ${gain === 1 ? '1 point' : gain ? '½ point (85 % du maximum)' : '0 point'}`);
      setTimeout(tour, 2300);
    };
    rendre();
    consigneAt(`Main ${main} sur 4 : quelle est la meilleure attaque ?`);
    const anim = () => { const tt = $('#lecT'); if (tt) tt.style.transform = `scaleX(${Math.max(0, 1 - (performance.now() - t0) / duree)})`; raf = requestAnimationFrame(anim); };
    raf = requestAnimationFrame(anim);
    timer = setTimeout(valider, duree);
  };
  tour();
}

// ---------- réflexes : des ballons qui surgissent dans le but ----------
function atelierReflexes(fin, apercu) {
  const z = $('#atZone'), V = vitesseDiv() * (mod('eclairs') ? 1.3 : 1);
  let pts = 0, fini = false, raf = 0, debut = performance.now(), cibles = [], prochain = debut + 400, serie = 0;
  z.innerHTML = `<div class="rf-but"><div class="rf-grille">${Array.from({ length: 9 }, (_, i) => `<button class="rf-c" data-i="${i}" aria-label="case ${i + 1}"></button>`).join('')}</div></div><div class="rf-t lil" id="rfT">20</div>`;
  if (apercu) return;
  const cases = [...z.querySelectorAll('.rf-c')];
  const terminer = () => { if (fini) return; fini = true; cancelAnimationFrame(raf); cases.forEach(c => (c.onpointerdown = null)); consigneAt('Temps écoulé !'); setTimeout(() => fin(Math.max(0, pts)), 900); };
  consigneAt('Touche les ballons !');
  cases.forEach((c, i) => (c.onpointerdown = () => {
    if (fini) return;
    const k = cibles.findIndex(x => x.i === i);
    if (k >= 0) { pts++; serie++; Son.tick(Math.min(5, serie % 6)); c.classList.remove('on'); c.classList.add('ok'); setTimeout(() => c.classList.remove('ok'), 200); cibles.splice(k, 1); if (!cibles.length) prochain = performance.now() + 110; if (serie % 8 === 0) retourAt(`Série ${serie} !`, 'or', 50, 50); }
    else { pts--; serie = 0; Son.perdu(); c.classList.add('ko'); setTimeout(() => c.classList.remove('ko'), 220); secouerAt(); }
    majScoreAt(Math.max(0, pts));
  }));
  const boucle = t => {
    if (!z.isConnected) return;
    const ecoule = (t - debut) / 1000, vie = Math.max(450, 1000 - ecoule * 25) / V;
    cibles = cibles.filter(c => { if (t - c.t > vie) { cases[c.i].classList.remove('on'); serie = 0; return false; } return true; });
    if (!cibles.length && t >= prochain) {
      const nb = mod('doubles') && Math.random() < 0.35 ? 2 : 1, libres = cases.map((_, i) => i).filter(i => !cases[i].classList.contains('ok')).sort(() => Math.random() - 0.5);
      libres.slice(0, nb).forEach(i => { cibles.push({ i, t }); cases[i].classList.add('on'); });
    }
    const reste = Math.max(0, 20 - ecoule); $('#rfT').textContent = Math.ceil(reste);
    if (reste <= 0) return terminer();
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
}

// ---------- récompense ----------
function finAtelier(k, score) {
  if (S && S.comp === 'tournee' && S.info && S.info.nom === 'Entraînement') S = null; // match d'essai de la lecture de jeu
  const A = ATELIERS[k], paliers = A.paliers;
  const rang = score >= paliers[2] ? 3 : score >= paliers[1] ? 2 : score >= paliers[0] ? 1 : 0;
  const med = ['Séance ratée', 'Bronze', 'Argent', 'Or'][rang];
  if (AT_LIBRE) {
    if (rang === 3) { Son.jingle(); confettis(); }
    vue(`<div class="scene">${img(rang ? 'medaille' : 'sablier', 'scene-ic grosse')}<div class="fm-titre lil ${rang ? 'v' : 'd'}">${med}</div>
      <div class="petit centre">${A.nom} : ${score} · entraînement libre, sans récompense</div>
      <button class="btn" id="atRejouer">Rejouer</button><button class="btn sec" id="atAutre">Autre atelier</button><button class="btn gros" id="atFin">Retour au vestiaire</button></div>`, 'plein scene-fond');
    $('#atRejouer').onclick = () => { Son.clic(); lancerAtelier(k, true); };
    $('#atAutre').onclick = () => { Son.clic(); hub('vestiaire'); ecranEntrainement(true); };
    $('#atFin').onclick = () => { Son.clic(); hub('vestiaire'); };
    return;
  }
  const nv = nivAtelier(k), bonusMod = AT_MOD ? 1.2 : 1, mult = (1 + 0.25 * niveauInfra('entrainement')) * bonusMod * (1 + 0.1 * (nv - 1));
  const xp = Math.round([1, 2, 4, 6][rang] * mult), forme = [0, 3, 6, 10][rang] + (k === 'lecture' ? 2 * rang : 0), pieces = Math.round([0, 5, 10, 20][rang] * mult);
  const cibles = new Set(C.cartes.filter(c => A.cible.includes(c.t)).map(c => c.ji));
  const progres = [], lignes = [], suivi = AT_SUIVI != null && C.effectif[AT_SUIVI] && !C.effectif[AT_SUIVI].parti ? AT_SUIVI : null;
  const pct = j => (j.note >= NOTE_MAX ? 100 : Math.min(100, Math.round(((j.xp || 0) / seuilXP(j.note)) * 100)));
  C.effectif.forEach((j, i) => {
    if (j.vendu || j.parti) return; initJoueur(j, i);
    const gain = i === suivi ? xp * 3 : cibles.has(i) ? xp * 2 : xp, a = pct(j), n0 = j.note;
    j.xp += gain;
    while (j.note < NOTE_MAX && j.xp >= seuilXP(j.note)) { j.xp -= seuilXP(j.note); j.note++; progres.push(`${j.nom} passe à +${j.note}`); }
    if (i === suivi || cibles.has(i)) lignes.push({ j, gain, a: j.note > n0 ? 0 : a, b: pct(j), monte: j.note > n0 ? `${j.note - n0} note` : '', suivi: i === suivi, ordre: i === suivi ? 0 : 1 });
  });
  lignes.sort((x, y) => x.ordre - y.ordre || y.gain - x.gain);
  C.nivEntr = C.nivEntr || {};
  const monteNiv = rang === 3 && nv < 5; if (monteNiv) C.nivEntr[k] = nv + 1;
  C.recordsEntr = C.recordsEntr || {}; C.medaillesEntr = C.medaillesEntr || {};
  const ancien = C.recordsEntr[k], record = ancien == null || score > ancien;
  if (record) C.recordsEntr[k] = score;
  const nouvelleMed = rang > (C.medaillesEntr[k] || 0); if (nouvelleMed) C.medaillesEntr[k] = rang;
  const bonusRecord = record && ancien != null ? 10 : 0;
  C.forme = Math.max(C.forme || 0, forme); C.pieces += pieces + bonusRecord;
  C.entrainement = { cle: cleEntrainement(), n: seancesFaites() + 1 };
  C.entrainements = (C.entrainements || 0) + 1;
  sauver();
  if (rang === 3 || bonusRecord) { Son.jingle(); confettis(); }
  const encore = entrainementDispo();
  vue(`<div class="scene">${img(rang ? 'medaille' : 'sablier', 'scene-ic grosse')}<div class="fm-titre lil ${rang ? 'v' : 'd'}">${med}</div>
    <div class="petit centre">${A.nom} : ${score}${record ? (ancien == null ? ' · premier record' : ` · nouveau record (avant : ${ancien})`) : ` · record ${ancien}`}${nouvelleMed && rang ? ` · première médaille ${med.toLowerCase()} ici` : ''}</div>
    ${bulle('dede', rang === 3 ? 'Impeccable. Les gars en redemandent.' : rang ? 'Bonne séance. On progresse.' : 'On fera mieux demain. Ça arrive.')}
    ${bilanJoueursHTML(lignes.slice(0, 6))}
    <div class="bilan-saison"><div class="palm ok">${img('fusee', 'mini-ic')} +${xp} expérience pour tout l’effectif${lignes.length ? ', plus pour ceux ci-dessus' : ''}</div>
    ${monteNiv ? `<div class="palm ok">${img('etoile', 'mini-ic')} ${A.nom} passe au niveau ${nv + 1} : plus rapide, mieux payé</div>` : ''}
    ${forme ? `<div class="palm ok">${img('feu', 'mini-ic')} Forme : +${forme} points au début du prochain match</div>` : ''}
    ${AT_MOD ? `<div class="palm ok">${img('ampoule', 'mini-ic')} Consigne du coach « ${AT_MOD.nom} » : récompense +20 %</div>` : ''}
    </div>
    ${pieces + bonusRecord ? `<div class="gain lil">${img('piece')} +${pieces + bonusRecord} pièces${bonusRecord ? ' (dont 10 pour le record)' : ''}</div>` : ''}
    ${encore ? `<button class="btn" id="atEncore">Deuxième séance</button>` : ''}
    <button class="btn gros" id="atFin">Retour au vestiaire</button></div>`, 'plein scene-fond');
  $('#atFin').onclick = () => { Son.clic(); hub('vestiaire'); };
  const e2 = $('#atEncore'); if (e2) e2.onclick = () => { Son.clic(); hub('vestiaire'); ecranEntrainement(); };
}
