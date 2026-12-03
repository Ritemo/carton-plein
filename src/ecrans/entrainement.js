// =====================================================================
// ENTRAÎNEMENT : des ateliers au doigt entre deux matchs
// =====================================================================
// Chaque journée, trois ateliers sont proposés parmi sept (la sélection change chaque journée).
// Une séance par journée, deux avec le centre d'entraînement niveau 2.
// La réussite donne de l'expérience à tout l'effectif (le double aux joueurs concernés par l'atelier),
// de la forme pour le prochain match et quelques pièces. Chaque atelier garde son record.
// La difficulté monte avec la division.
const ATELIERS = {
  cf: { nom: 'Coup franc', ic: 'frappe', txt: 'Vise, puis dose la puissance : au-dessus du mur, sous la barre, loin du gardien. 4 tirs, le mur bouge.', cible: ['frappe'], paliers: [2, 3, 4] },
  jongles: { nom: 'Jongles', ic: 'ballon', txt: 'Touche quand le ballon arrive au pied. Tout en bas : touche parfaite, 2 points. Ça accélère ! 20 secondes.', cible: ['dribble', 'course'], paliers: [10, 18, 28] },
  passe: { nom: 'Passe en profondeur', ic: 'passe', txt: 'Trouve le coéquipier libre : aucun défenseur sur la ligne de passe. 6 situations, de plus en plus vite.', cible: ['passe', 'centre'], paliers: [3, 5, 6] },
  penaltys: { nom: 'Arrêts de penalty', ic: 'gardien', txt: 'Lis la fiche du tireur et sa course d’élan. Plonger tôt : plus de chances de toucher. Attendre : tu le lis mieux. 5 tirs.', cible: ['gardien'], paliers: [1, 2, 3] },
  slalom: { nom: 'Slalom', ic: 'dribble', txt: 'Touche à gauche ou à droite de l’écran pour changer de couloir et éviter les plots. 3 plots touchés : fini.', cible: ['dribble', 'course'], paliers: [12, 22, 32] },
  lecture: { nom: 'Lecture de jeu', ic: 'tactique', txt: 'Une main de 6 cartes : trouve la meilleure attaque possible. 4 mains, 20 secondes chacune.', cible: [], paliers: [2, 3, 4] },
  reflexes: { nom: 'Réflexes', ic: 'mains', txt: 'Touche les ballons dès qu’ils apparaissent. Une touche dans le vide coûte un point. 20 secondes.', cible: ['tacle', 'interception', 'gardien'], paliers: [14, 22, 30] }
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
// trois ateliers du jour, toujours les mêmes pour une journée donnée
function ateliersDuJour() {
  const ids = Object.keys(ATELIERS), g = hacher(`entr-${C.club}-${cleEntrainement()}`);
  return ids.map((k, i) => [k, ((g >>> (i * 3)) ^ (g * (i + 7))) & 1023]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
}
const vitesseDiv = () => 1 + 0.12 * (3 - Math.min(3, Math.max(1, C.div || 3))) * (reglages().difficulte === 'facile' ? 0.5 : 1);
let ATELIER = null;

function carteEntrainement() {
  if (!entrainementDispo()) return '';
  const reste = seancesMax() - seancesFaites();
  return `<button class="coupe-ligne entrainement" id="bEntr" data-merc="1">${img('sablier')}<b class="lil">Entraînement du jour</b><small>${ateliersDuJour().map(k => ATELIERS[k].nom).join(' · ')}${reste > 1 ? ' · 2 séances' : ''}</small></button>`;
}
function ecranEntrainement() {
  const R = C.recordsEntr || {};
  modal(`<h1 class="lil">Entraînement</h1><p class="petit">Trois ateliers aujourd’hui. ${seancesMax() > 1 ? `Encore ${seancesMax() - seancesFaites()} séance${seancesMax() - seancesFaites() > 1 ? 's' : ''} cette journée.` : 'Une séance par journée (deux avec le centre d’entraînement niveau 2).'}</p><div class="rgl">${ateliersDuJour().map(k => {
    const A = ATELIERS[k], qui = A.cible.length ? `Bonus : ${A.cible.map(t => TYPES[t].nom).join(', ')}` : 'Bonus : forme du match';
    return `<button class="choix-rgl atelier" data-at="${k}">${img(A.ic, 'mini-ic')}<b>${A.nom}</b><small>${A.txt}</small><small class="at-info">${qui}${R[k] != null ? ` · record ${R[k]}` : ''}</small></button>`;
  }).join('')}</div><button class="btn sec" id="eAnn">Plus tard</button>`, () => {
    document.querySelectorAll('[data-at]').forEach(b => (b.onclick = () => { fermerModal(); lancerAtelier(b.dataset.at); }));
    $('#eAnn').onclick = fermerModal;
  });
}
function lancerAtelier(k) {
  ATELIER = k;
  document.body.className = 'match';
  $('#barre-haut').innerHTML = ''; $('#nav').innerHTML = '';
  const rec = (C.recordsEntr || {})[k];
  vue(`<div class="page atelier-page"><div class="at-tete"><b class="lil">${ATELIERS[k].nom}</b><span id="atScore" class="lil">0</span></div>
    <p class="petit centre" id="atConsigne">${ATELIERS[k].txt}</p>${rec != null ? `<p class="petit centre at-rec">Record : ${rec} · Or dès ${ATELIERS[k].paliers[2]}</p>` : `<p class="petit centre at-rec">Or dès ${ATELIERS[k].paliers[2]}</p>`}
    <div id="atZone" class="at-zone"></div><button class="btn gros" id="atGo">C'est parti</button></div>`, 'plein');
  $('#atGo').onclick = () => {
    $('#atGo').remove(); Son.clic();
    ({ cf: atelierCF, jongles: atelierJongles, passe: atelierPasse, penaltys: atelierPenaltys, slalom: atelierSlalom, lecture: atelierLecture, reflexes: atelierReflexes })[k](score => finAtelier(k, score));
  };
}
const majScoreAt = v => { const e = $('#atScore'); if (e) { e.textContent = v; e.classList.remove('ap-tape'); void e.offsetWidth; e.classList.add('ap-tape'); } };
const consigneAt = t => { const e = $('#atConsigne'); if (e) e.textContent = t; };

// ---------- coup franc : 4 tirs, le mur et le gardien changent ----------
function atelierCF(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let tir = 0, buts = 0, etape = 'vise', t0 = performance.now(), visee = 0, raf = 0, murX = 140;
  z.innerHTML = `<svg viewBox="0 0 300 200" class="at-svg"><rect width="300" height="200" fill="#2e8b47"/><rect x="40" y="20" width="220" height="90" fill="rgba(255,255,255,.12)" stroke="#fff" stroke-width="4"/>
    <g id="cfGk"><circle cx="0" cy="62" r="13" fill="#ffd23f" stroke="#000" stroke-width="2"/><rect x="-16" y="74" width="32" height="30" rx="8" fill="#ffd23f" stroke="#000" stroke-width="2"/></g>
    <g id="cfMur"></g>
    <line id="cfVise" x1="150" y1="20" x2="150" y2="110" stroke="#ff5b5b" stroke-width="3" stroke-dasharray="5 4"/>
    <circle id="cfBall" cx="150" cy="185" r="7" fill="#fff" stroke="#000" stroke-width="2"/>
    <g id="cfPuiss" opacity="0"><rect x="272" y="40" width="16" height="140" rx="6" fill="#1c1240" stroke="#000" stroke-width="2"/><rect x="272" y="72" width="16" height="34" fill="#29c46a"/><rect id="cfCurs" x="268" y="0" width="24" height="6" rx="3" fill="#fff" stroke="#000"/></g></svg>`;
  const gk = $('#cfGk'), vise = $('#cfVise'), puiss = $('#cfPuiss'), curs = $('#cfCurs'), ball = $('#cfBall'), mur = $('#cfMur');
  const placerMur = () => { murX = 95 + Math.random() * 110; mur.innerHTML = [-30, -10, 10, 30].map(d => `<rect x="${murX + d - 9}" y="118" width="18" height="40" rx="6" fill="#1b1f2a" stroke="#fff" stroke-width="1.5"/>`).join(''); };
  placerMur();
  const boucle = t => {
    const s = (t - t0) / 1000, gx = 150 + Math.sin(s * (1.6 + 0.25 * tir) * V) * 75;
    gk.setAttribute('transform', `translate(${gx},0)`);
    if (etape === 'vise') { const x = 150 + Math.sin(s * 2.4 * V) * 100; vise.setAttribute('x1', x); vise.setAttribute('x2', x); visee = x; }
    if (etape === 'puissance') curs.setAttribute('y', 40 + (1 - Math.abs(((s * 1.3 * V) % 2) - 1)) * 135);
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  z.onpointerdown = () => {
    if (etape === 'vise') { etape = 'puissance'; puiss.setAttribute('opacity', 1); return; }
    if (etape !== 'puissance') return;
    etape = 'vol';
    const y = +curs.getAttribute('y'), gx = +(/translate\(([-\d.]+)/.exec(gk.getAttribute('transform')) || [0, 150])[1];
    // derrière le mur, il faut plus de puissance (zone verte haute) ; à côté, une frappe tendue suffit
    const derriere = Math.abs(visee - murX) < 42, trop = y < 72, contre = derriere ? y > 92 : y > 106, attrape = Math.abs(gx - visee) < 32;
    const but = !trop && !contre && !attrape;
    Son.frappe();
    ball.style.transition = 'transform 380ms cubic-bezier(.2,.7,.2,1)';
    ball.style.transform = `translate(${visee - 150}px, ${contre ? -50 : trop ? -185 : -120}px)`;
    setTimeout(() => { if (but) { buts++; Son.but(); } else Son.perdu(); majScoreAt(buts); consigneAt(but ? 'BUT !' : contre ? (derriere ? 'Dans le mur : il fallait plus de puissance.' : 'Trop court...') : trop ? 'Au-dessus !' : 'Le gardien la capte.'); }, 300);
    setTimeout(() => {
      tir++;
      if (tir >= 4) { cancelAnimationFrame(raf); z.onpointerdown = null; return fin(buts); }
      ball.style.transition = 'none'; ball.style.transform = ''; puiss.setAttribute('opacity', 0); etape = 'vise'; placerMur();
      consigneAt(`Tir ${tir + 1} sur 4`);
    }, 1100);
  };
}

// ---------- jongles : touche parfaite tout en bas ----------
function atelierJongles(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let n = 0, P = 1.3 / V, t0 = performance.now(), debut = t0, fini = false, raf = 0;
  z.innerHTML = `<svg viewBox="0 0 300 220" class="at-svg"><rect width="300" height="220" fill="#2e8b47"/><rect x="110" y="160" width="80" height="34" rx="10" fill="#ffd23f" opacity=".3"/><rect x="118" y="174" width="64" height="14" rx="7" fill="#ffd23f" opacity=".55"/><circle id="jgB" cx="150" cy="180" r="14" fill="#fff" stroke="#000" stroke-width="2"/><text id="jgT" x="280" y="30" text-anchor="end" font-size="22" font-weight="800" fill="#fff">20</text><text id="jgP" x="150" y="140" text-anchor="middle" font-size="18" font-weight="900" fill="#ffd84d" opacity="0">Parfait !</text></svg>`;
  const B = $('#jgB'), T = $('#jgT'), Pf = $('#jgP');
  const u = t => (t - t0) / 1000 / P;
  const terminer = txt => { if (fini) return; fini = true; cancelAnimationFrame(raf); z.onpointerdown = null; consigneAt(txt); setTimeout(() => fin(n), 800); };
  const boucle = t => {
    const k = u(t), y = 180 - 150 * 4 * Math.min(1, k) * (1 - Math.min(1, k));
    B.setAttribute('cy', k > 1 ? 180 + (k - 1) * 200 : y);
    const reste = Math.max(0, 20 - (t - debut) / 1000); T.textContent = Math.ceil(reste);
    if (k > 1.12) return terminer('Il est tombé !');
    if (reste <= 0) return terminer('Temps écoulé !');
    raf = requestAnimationFrame(boucle);
  };
  raf = requestAnimationFrame(boucle);
  z.onpointerdown = () => {
    const k = u(performance.now());
    if (k >= 0.82) {
      const parfait = k >= 0.95 && k <= 1.06; n += parfait ? 2 : 1; majScoreAt(n); t0 = performance.now(); P = Math.max(0.55, P * 0.96); Son.tick(n % 6);
      if (parfait) { Pf.style.transition = 'none'; Pf.setAttribute('opacity', 1); requestAnimationFrame(() => { Pf.style.transition = 'opacity 500ms ease-out'; Pf.setAttribute('opacity', 0); }); }
    } else if (k > 0.15) terminer('Trop tôt !');
  };
}

// ---------- passe en profondeur : 6 situations, défenseurs qui coulissent ----------
function atelierPasse(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let manche = 0, bons = 0, timer = null, raf = 0;
  const seg = (a, b, p) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l)); return Math.hypot(a.x + t * dx - p.x, a.y + t * dy - p.y); };
  const R = n => Math.floor(Math.random() * n);
  const situation = () => {
    cancelAnimationFrame(raf);
    if (manche >= 6) return fin(bons);
    manche++;
    const duree = Math.max(2200, (4200 - manche * 300) / V), bouge = manche >= 4;
    const porteur = { x: 60, y: 110 }, coeq = [{ x: 170 + R(30), y: 40 + R(20) }, { x: 190 + R(30), y: 105 + R(15) }, { x: 170 + R(30), y: 170 + R(20) }];
    let libre = R(3); const defs = [];
    coeq.forEach((c, i) => { if (i !== libre) defs.push({ x: (porteur.x + c.x) / 2 + R(12) - 6, y: (porteur.y + c.y) / 2 + R(10) - 5, cible: i }); });
    defs.push({ x: 250, y: 30 + R(160) });
    if (defs.some(d => seg(porteur, coeq[libre], d) < 14)) defs[defs.length - 1].y = 5;
    // à partir de la 4e situation, un défenseur coulisse : la ligne libre change en cours de route
    let bascule = null;
    if (bouge) { const d = defs[0], autre = [0, 1, 2].find(i => i !== libre && i !== d.cible); bascule = { d, de: { x: d.x, y: d.y }, vers: { x: (porteur.x + coeq[libre].x) / 2, y: (porteur.y + coeq[libre].y) / 2 }, nouveau: d.cible, t: duree * 0.45 }; if (autre == null) bascule = null; }
    z.innerHTML = `<svg viewBox="0 0 300 220" class="at-svg"><rect width="300" height="220" fill="#2e8b47"/><line x1="150" y1="0" x2="150" y2="220" stroke="#fff" opacity=".4"/>
      ${defs.map((d, i) => `<circle id="psD${i}" cx="${d.x}" cy="${d.y}" r="10" fill="#1b1f2a" stroke="#fff" stroke-width="2"/>`).join('')}
      <circle cx="${porteur.x}" cy="${porteur.y}" r="11" fill="#e8413c" stroke="#fff" stroke-width="2.5"/><circle cx="${porteur.x + 9}" cy="${porteur.y + 8}" r="5" fill="#fff" stroke="#000"/>
      ${coeq.map((c, i) => `<g class="at-cible" data-c="${i}"><circle cx="${c.x}" cy="${c.y}" r="22" fill="transparent"/><circle cx="${c.x}" cy="${c.y}" r="11" fill="#e8413c" stroke="#fff" stroke-width="2.5"/></g>`).join('')}
      <rect id="psT" x="0" y="214" width="300" height="6" fill="#ffd23f"/></svg>`;
    const barre = $('#psT'); barre.style.transition = `transform ${duree}ms linear`; barre.style.transformOrigin = 'left'; requestAnimationFrame(() => (barre.style.transform = 'scaleX(0)'));
    consigneAt(`Situation ${manche} sur 6${bouge ? ' : attention, ça bouge !' : ' : à qui passer ?'}`);
    const t0 = performance.now();
    if (bascule) {
      const el = $('#psD0');
      const pas = t => {
        const k = Math.max(0, Math.min(1, (t - t0 - bascule.t) / 500));
        el.setAttribute('cx', bascule.de.x + (bascule.vers.x - bascule.de.x) * k); el.setAttribute('cy', bascule.de.y + (bascule.vers.y - bascule.de.y) * k);
        if (k >= 1 && libre !== bascule.nouveau) libre = bascule.nouveau;
        if (k < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }
    const repondre = i => {
      clearTimeout(timer); cancelAnimationFrame(raf); document.querySelectorAll('.at-cible').forEach(g => (g.onpointerdown = null));
      const ok = i === libre; if (ok) { bons++; Son.touche(); } else Son.perdu();
      majScoreAt(bons); consigneAt(ok ? 'Bien vu !' : i == null ? 'Trop tard !' : 'Interceptée...');
      const c = coeq[libre]; z.querySelector('svg').insertAdjacentHTML('beforeend', `<line x1="${porteur.x}" y1="${porteur.y}" x2="${c.x}" y2="${c.y}" stroke="#ffd23f" stroke-width="3" stroke-dasharray="6 4"/>`);
      setTimeout(situation, 900);
    };
    document.querySelectorAll('.at-cible').forEach(g => (g.onpointerdown = () => repondre(+g.dataset.c)));
    timer = setTimeout(() => repondre(null), duree);
  };
  situation();
}

// ---------- arrêts de penalty : la fiche du tireur, comme en match ----------
function atelierPenaltys(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let n = 0, arrets = 0, raf = 0;
  const lecture = { G: 0, C: 0, D: 0 };
  const tir = () => {
    cancelAnimationFrame(raf);
    if (n >= 5) return fin(arrets);
    n++;
    const tendance = pick(['G', 'C', 'D']), f = ficheTireur({ tendance, force: Math.random(), mene: false, penalty: true, lecture });
    const colTir = tirerCote(f.p), niveau = n <= 2 ? 3 : 2, penche = penchant(colTir, niveau), duree = 2600 / V;
    const pc = c => Math.round(f.p[c] * 100);
    z.innerHTML = `<div class="pen-at"><svg viewBox="0 0 300 190" class="at-svg"><rect width="300" height="190" fill="#2e8b47"/><rect x="40" y="18" width="220" height="100" fill="rgba(255,255,255,.12)" stroke="#fff" stroke-width="4"/>
      ${['G', 'C', 'D'].map((c, i) => `<g class="pen-z" data-c="${c}"><rect x="${44 + i * 72}" y="22" width="68" height="92" rx="6" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.45)" stroke-dasharray="5 4"/></g>`).join('')}
      <g id="penGk" transform="translate(150,0)"><circle cx="0" cy="66" r="12" fill="#7ee081" stroke="#000" stroke-width="2"/><rect x="-15" y="76" width="30" height="30" rx="8" fill="#7ee081" stroke="#000" stroke-width="2"/></g>
      <circle id="penB" cx="150" cy="160" r="7" fill="#fff" stroke="#000" stroke-width="2"/>
      <g id="penT"><g id="penC"><rect x="-8" y="-16" width="16" height="20" rx="6" fill="#c62828" stroke="#000" stroke-width="2"/><circle cx="0" cy="-22" r="6" fill="#3b2a1a" stroke="#000" stroke-width="2"/></g></g></svg>
      <div class="fiche-tireur"><div class="ft-t lil">Tireur ${n} sur 5</div><div class="ft-barres">${['G', 'C', 'D'].map(c => `<div class="ft-b"><i style="height:${pc(c)}%"></i><span>${pc(c)} %</span><small>${{ G: 'Gauche', C: 'Centre', D: 'Droite' }[c]}</small></div>`).join('')}</div>
      <div class="ft-aide">Touche un côté du but. Tôt : plus de chances de toucher le ballon. Tard : tu vois s’il penche${niveau >= 3 ? '' : ' (indice moins fiable)'}.</div><div class="ft-elan"><i id="penV"></i></div></div></div>`;
    const t0 = performance.now(), T = $('#penT'), Cc = $('#penC'), Vv = $('#penV');
    let fait = false;
    const choisir = col => {
      if (fait) return; fait = true; cancelAnimationFrame(raf);
      const attente = Math.min(1, (performance.now() - t0) / duree);
      lecture[col]++;
      const bon = col === colTir, arret = bon && Math.random() < 0.9 - 0.4 * attente;
      const gx = { G: 80, C: 150, D: 220 }[col], bx = { G: 82, C: 150, D: 218 }[colTir];
      $('#penGk').style.transition = 'transform 260ms cubic-bezier(.23,1,.32,1)'; $('#penGk').setAttribute('transform', `translate(${gx},0)`);
      Son.frappe();
      const b = $('#penB'); b.style.transition = 'transform 320ms cubic-bezier(.2,.7,.2,1)'; b.style.transform = `translate(${bx - 150}px, ${arret ? -80 : -110}px)`;
      setTimeout(() => { if (arret) { arrets++; Son.arret(); } else Son.perdu(); majScoreAt(arrets); consigneAt(arret ? 'Arrêt !' : bon ? 'Bon côté, mais trop tard...' : `Il a tiré ${cote(colTir)}.`); }, 300);
      setTimeout(tir, 1200);
    };
    z.querySelectorAll('.pen-z').forEach(g => (g.onpointerdown = () => choisir(g.dataset.c)));
    const pas = t => {
      if (fait) return;
      const u = Math.min(1, (t - t0) / duree), sens = { G: -1, C: 0, D: 1 }[penche] || 0, k = Math.max(0, Math.min(1, (u - 0.35) / 0.55));
      T.setAttribute('transform', `translate(${100 + 45 * u},${200 - 30 * u})`);
      Cc.setAttribute('transform', `rotate(${((niveau >= 3 ? 14 : 8) * sens * k * k).toFixed(1)} 0 4)`);
      Vv.style.transform = `scaleX(${1 - 0.45 * u})`;
      if (u >= 1) return choisir('C');
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    consigneAt(n <= 2 ? 'Les premiers tireurs penchent franchement. Lis-les !' : 'Ceux-là sont plus malins.');
  };
  tir();
}

// ---------- slalom : trois couloirs, des plots qui arrivent ----------
function atelierSlalom(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let couloir = 1, passes = 0, touches = 0, fini = false, raf = 0, debut = performance.now(), dernier = debut, prochain = 0;
  const plots = [], X = [75, 150, 225];
  z.innerHTML = `<svg viewBox="0 0 300 260" class="at-svg"><rect width="300" height="260" fill="#2e8b47"/>${[112, 188].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="260" stroke="#fff" opacity=".25" stroke-dasharray="8 8"/>`).join('')}
    <g id="slP"></g><g id="slJ" transform="translate(150,228)"><circle r="12" fill="#e8413c" stroke="#fff" stroke-width="2.5"/><circle cx="0" cy="-15" r="5" fill="#fff" stroke="#000"/></g>
    <text id="slT" x="285" y="24" text-anchor="end" font-size="20" font-weight="800" fill="#fff">25</text><text id="slV" x="15" y="24" font-size="16" fill="#ff8a8a">♥♥♥</text></svg>`;
  const J = $('#slJ'), G = $('#slP'), T = $('#slT'), Vie = $('#slV');
  const terminer = txt => { if (fini) return; fini = true; cancelAnimationFrame(raf); z.onpointerdown = null; consigneAt(txt); setTimeout(() => fin(passes), 800); };
  z.onpointerdown = e => {
    const r = z.getBoundingClientRect(); couloir = Math.max(0, Math.min(2, couloir + (e.clientX < r.left + r.width / 2 ? -1 : 1)));
    J.style.transition = 'transform 120ms cubic-bezier(.23,1,.32,1)'; J.setAttribute('transform', `translate(${X[couloir]},228)`); Son.touche();
  };
  const boucle = t => {
    const dt = t - dernier; dernier = t;
    const ecoule = (t - debut) / 1000, vit = (0.12 + 0.006 * ecoule) * V;
    if (t >= prochain) {
      // une ou deux lignes bloquées, jamais les trois
      const bloque = Math.random() < 0.35 + 0.02 * ecoule ? [0, 1, 2].sort(() => Math.random() - 0.5).slice(0, 2) : [Math.floor(Math.random() * 3)];
      bloque.forEach(c => { const el = document.createElementNS('http://www.w3.org/2000/svg', 'path'); el.setAttribute('d', 'M-9 8 L0 -10 L9 8 Z'); el.setAttribute('fill', '#ff9a3c'); el.setAttribute('stroke', '#000'); el.setAttribute('stroke-width', '1.5'); G.appendChild(el); plots.push({ c, y: -15, el }); });
      prochain = t + Math.max(520, 1100 - ecoule * 22) / V;
    }
    for (let i = plots.length - 1; i >= 0; i--) {
      const p = plots[i]; p.y += vit * dt; p.el.setAttribute('transform', `translate(${X[p.c]},${p.y.toFixed(1)})`);
      if (!p.fait && p.y > 214) { p.fait = true; if (p.c === couloir) { touches++; Son.perdu(); Vie.textContent = '♥'.repeat(Math.max(0, 3 - touches)); } else { passes++; majScoreAt(passes); } }
      if (p.y > 270) { p.el.remove(); plots.splice(i, 1); }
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
  const attaque = C.cartes.filter(c => TYPES[c.t].att || estConsigne(c.t));
  const tour = () => {
    clearTimeout(timer); cancelAnimationFrame(raf);
    if (main >= 4) { S = null; return fin(Math.floor(points)); }
    main++;
    S.main = melanger([...attaque]).slice(0, 6).map(c => ({ ...c, val: valeurCarte(c) })); S.sel = [];
    const best = meilleurCoup(true), duree = 20000 / vitesseDiv();
    const rendre = () => {
      const r = calcul(S.sel);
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
      const tt = $('#lecT'); if (tt) { const reste = Math.max(0, 1 - (performance.now() - t0) / duree); tt.style.transform = `scaleX(${reste})`; }
    };
    const t0 = performance.now();
    const valider = () => {
      clearTimeout(timer); cancelAnimationFrame(raf);
      const r = S.sel.length ? calcul(S.sel) : { total: 0 }, part = best.total ? r.total / best.total : 0;
      const gain = part >= 0.999 ? 1 : part >= 0.85 ? 0.5 : 0; points += gain;
      majScoreAt(Math.floor(points * 2) / 2);
      if (gain === 1) Son.but(); else if (gain) Son.touche(); else Son.perdu();
      const rb = calcul(best.sel);
      z.innerHTML = `<div class="lec-main">${S.main.map(c => carteHTML(c, { cls: best.sel.some(x => x.id === c.id) ? 'sel' : 'off' })).join('')}</div>
        <div class="lec-calc lil">${gain === 1 ? 'Parfait, c’était la meilleure !' : `Toi : ${r.total}. La meilleure : ${rb.combo.nom}, ${rb.total}.`}</div>`;
      consigneAt(`Main ${main} sur 4 : ${gain === 1 ? '1 point' : gain ? '½ point (85 % du maximum)' : '0 point'}`);
      setTimeout(tour, 2200);
    };
    rendre();
    consigneAt(`Main ${main} sur 4 : quelle est la meilleure attaque ?`);
    const anim = () => { const tt = $('#lecT'); if (tt) tt.style.transform = `scaleX(${Math.max(0, 1 - (performance.now() - t0) / duree)})`; raf = requestAnimationFrame(anim); };
    raf = requestAnimationFrame(anim);
    timer = setTimeout(valider, duree);
  };
  tour();
}

// ---------- réflexes : des ballons qui apparaissent ----------
function atelierReflexes(fin) {
  const z = $('#atZone'), V = vitesseDiv(); let pts = 0, fini = false, raf = 0, debut = performance.now(), cible = null, prochain = debut + 500;
  z.innerHTML = `<div class="rf-grille">${Array.from({ length: 9 }, (_, i) => `<button class="rf-c" data-i="${i}" aria-label="case ${i + 1}"></button>`).join('')}</div><div class="rf-t lil" id="rfT">20</div>`;
  const cases = [...z.querySelectorAll('.rf-c')];
  const terminer = () => { if (fini) return; fini = true; cancelAnimationFrame(raf); cases.forEach(c => (c.onpointerdown = null)); consigneAt('Temps écoulé !'); setTimeout(() => fin(Math.max(0, pts)), 800); };
  cases.forEach((c, i) => (c.onpointerdown = () => {
    if (fini) return;
    if (cible && cible.i === i) { pts++; Son.tick(pts % 6); c.classList.remove('on'); c.classList.add('ok'); setTimeout(() => c.classList.remove('ok'), 180); cible = null; prochain = performance.now() + 120; }
    else { pts--; Son.perdu(); c.classList.add('ko'); setTimeout(() => c.classList.remove('ko'), 200); }
    majScoreAt(Math.max(0, pts));
  }));
  const boucle = t => {
    const ecoule = (t - debut) / 1000, vie = Math.max(450, 1000 - ecoule * 25) / V;
    if (cible && t - cible.t > vie) { cases[cible.i].classList.remove('on'); cible = null; prochain = t + 150; }
    if (!cible && t >= prochain) { let i; do i = Math.floor(Math.random() * 9); while (cases[i].classList.contains('ok')); cible = { i, t }; cases[i].classList.add('on'); }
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
  const mult = 1 + 0.25 * niveauInfra('entrainement');
  const xp = Math.round([1, 2, 4, 6][rang] * mult), forme = [0, 3, 6, 10][rang] + (k === 'lecture' ? 2 * rang : 0), pieces = Math.round([0, 5, 10, 20][rang] * mult);
  // bonus ciblé : les joueurs qui portent ce genre de cartes prennent le double
  const cibles = new Set(C.cartes.filter(c => A.cible.includes(c.t)).map(c => c.ji));
  const progres = [];
  C.effectif.forEach((j, i) => {
    if (j.vendu || j.parti) return; initJoueur(j, i);
    j.xp += cibles.has(i) ? xp * 2 : xp;
    while (j.note < NOTE_MAX && j.xp >= seuilXP(j.note)) { j.xp -= seuilXP(j.note); j.note++; progres.push(`${j.nom} passe à +${j.note}`); }
  });
  C.recordsEntr = C.recordsEntr || {};
  const ancien = C.recordsEntr[k], record = ancien == null || score > ancien;
  if (record) C.recordsEntr[k] = score;
  const bonusRecord = record && ancien != null ? 10 : 0;
  C.forme = Math.max(C.forme || 0, forme); C.pieces += pieces + bonusRecord;
  C.entrainement = { cle: cleEntrainement(), n: seancesFaites() + 1 };
  C.entrainements = (C.entrainements || 0) + 1;
  sauver();
  const med = ['Séance ratée', 'Bronze', 'Argent', 'Or'][rang];
  if (rang === 3 || bonusRecord) { Son.jingle(); confettis(); }
  const encore = entrainementDispo();
  const ciblesNoms = [...cibles].filter(i => C.effectif[i] && !C.effectif[i].parti).map(i => C.effectif[i].nom.split(' ').slice(-1)[0]);
  vue(`<div class="scene">${img(rang ? 'medaille' : 'sablier', 'scene-ic grosse')}<div class="fm-titre lil ${rang ? 'v' : 'd'}">${med}</div>
    <div class="petit centre">${A.nom} : ${score}${record ? (ancien == null ? ' · premier record' : ` · nouveau record (avant : ${ancien})`) : ` · record ${ancien}`}</div>
    ${bulle('dede', rang === 3 ? 'Impeccable. Les gars en redemandent.' : rang ? 'Bonne séance. On progresse.' : 'On fera mieux demain. Ça arrive.')}
    <div class="bilan-saison"><div class="palm ok">${img('fusee', 'mini-ic')} +${xp} expérience pour chaque joueur${ciblesNoms.length ? `, +${xp * 2} pour ${ciblesNoms.slice(0, 4).join(', ')}${ciblesNoms.length > 4 ? '…' : ''}` : ''}</div>
    ${forme ? `<div class="palm ok">${img('feu', 'mini-ic')} Forme : +${forme} points au début du prochain match</div>` : ''}
    ${progres.map(p => `<div class="palm ok">${img('etoile', 'mini-ic')} ${p}</div>`).join('')}</div>
    ${pieces + bonusRecord ? `<div class="gain lil">${img('piece')} +${pieces + bonusRecord} pièces${bonusRecord ? ' (dont 10 pour le record)' : ''}</div>` : ''}
    ${encore ? `<button class="btn" id="atEncore">Deuxième séance</button>` : ''}
    <button class="btn gros" id="atFin">Retour au vestiaire</button></div>`, 'plein scene-fond');
  $('#atFin').onclick = () => { Son.clic(); hub('vestiaire'); };
  const e2 = $('#atEncore'); if (e2) e2.onclick = () => { Son.clic(); hub('vestiaire'); ecranEntrainement(); };
}
