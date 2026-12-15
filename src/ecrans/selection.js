// =====================================================================
// LA SÉLECTION : Coupe du monde et Euro, une saison sur deux
// =====================================================================
// Les saisons paires, ta sélection nationale t'appelle (Coupe du monde, puis Euro la fois suivante).
// Tes meilleurs joueurs sont appelés, deux renforts épiques complètent le paquet.
// Format : groupe de 4 (3 matchs, les 2 premiers passent), puis quart, demie et finale.
// Hors carrière comme la Tournée : ni classement, ni fatigue, ni cartons ; des pièces et un trophée.
// Sélections nationales (couleurs de maillot seulement, aucun logo officiel)
const NATIONS = [
  ['fr', 'France', 'FRA', '#1d3c8f', '#ffffff', 0.95, 'possession', 1], ['en', 'Angleterre', 'ENG', '#ffffff', '#cf142b', 0.93, 'pressing', 1],
  ['es', 'Espagne', 'ESP', '#c60b1e', '#ffc400', 0.95, 'possession', 1], ['it', 'Italie', 'ITA', '#0a4ea2', '#ffffff', 0.88, 'bloc', 1],
  ['de', 'Allemagne', 'GER', '#ffffff', '#111111', 0.9, 'pressing', 1], ['pt', 'Portugal', 'POR', '#c8102e', '#046a38', 0.9, 'contre', 1],
  ['nl', 'Pays-Bas', 'NED', '#f36c21', '#ffffff', 0.87, 'possession', 1], ['be', 'Belgique', 'BEL', '#e30613', '#111111', 0.84, 'contre', 1],
  ['hr', 'Croatie', 'CRO', '#ffffff', '#e30613', 0.82, 'possession', 1], ['ch', 'Suisse', 'SUI', '#e30613', '#ffffff', 0.76, 'bloc', 1],
  ['dk', 'Danemark', 'DEN', '#c8102e', '#ffffff', 0.76, 'pressing', 1], ['at', 'Autriche', 'AUT', '#e30613', '#ffffff', 0.75, 'pressing', 1],
  ['pl', 'Pologne', 'POL', '#ffffff', '#dc143c', 0.72, 'aerien', 1], ['rs', 'Serbie', 'SRB', '#c6363c', '#0c4076', 0.72, 'physique', 1],
  ['sco', 'Écosse', 'SCO', '#1d3c8f', '#ffffff', 0.66, 'aerien', 1], ['tr', 'Turquie', 'TUR', '#e30a17', '#ffffff', 0.74, 'feu', 1],
  ['ua', 'Ukraine', 'UKR', '#ffd500', '#005bbb', 0.7, 'contre', 1],
  ['br', 'Brésil', 'BRA', '#ffdf00', '#009c3b', 0.95, 'feu', 0], ['ar', 'Argentine', 'ARG', '#75aadb', '#ffffff', 0.96, 'possession', 0],
  ['uy', 'Uruguay', 'URU', '#5cbfeb', '#111111', 0.82, 'physique', 0], ['co', 'Colombie', 'COL', '#fcd116', '#003893', 0.8, 'feu', 0],
  ['ma', 'Maroc', 'MAR', '#c1272d', '#006233', 0.84, 'bloc', 0], ['sn', 'Sénégal', 'SEN', '#00853f', '#fdef42', 0.78, 'physique', 0],
  ['jp', 'Japon', 'JPN', '#0a2a8c', '#ffffff', 0.78, 'possession', 0], ['kr', 'Corée du Sud', 'KOR', '#cd2e3a', '#ffffff', 0.72, 'pressing', 0],
  ['us', 'États-Unis', 'USA', '#ffffff', '#1d3c8f', 0.74, 'pressing', 0], ['mx', 'Mexique', 'MEX', '#006847', '#ce1126', 0.74, 'contre', 0],
  ['ca', 'Canada', 'CAN', '#d80621', '#ffffff', 0.68, 'contre', 0], ['au', 'Australie', 'AUS', '#ffcd00', '#00843d', 0.66, 'physique', 0],
  ['ng', 'Nigeria', 'NGA', '#008751', '#ffffff', 0.74, 'feu', 0], ['eg', 'Égypte', 'EGY', '#ce1126', '#111111', 0.7, 'bloc', 0],
  ['ec', 'Équateur', 'ECU', '#ffd100', '#034ea2', 0.72, 'physique', 0]
].map(([p, nom, court, c1, c2, force, style, eu]) => ({ id: 'n-' + p, nom, court, c1, c2, force, style, eu: !!eu, pays: PAYS[p] ? p : 'fr', nation: true, div: 0 }));
const NATIONS_MAP = Object.fromEntries(NATIONS.map(n => [n.id, n]));
const TOURNOIS = {
  cdm: { nom: 'Coupe du monde', court: 'Mondial', prime: 220, gain: 25 },
  euro: { nom: 'Euro', court: 'Euro', prime: 180, gain: 22 }
};
const SEL_TOURS = ['Quart de finale', 'Demi-finale', 'Finale'];
const SEL_DIFF = [0.95, 1, 1.04, 1.1, 1.16, 1.22]; // 3 matchs de groupe, puis quart, demie, finale
const maNation = () => NATIONS_MAP['n-' + C.pays] || NATIONS_MAP['n-fr'];
const surnomSel = () => (C.pays === 'fr' ? 'les Bleus' : C.pays === 'en' ? 'les Three Lions' : C.pays === 'es' ? 'la Roja' : C.pays === 'it' ? 'la Squadra Azzurra' : C.pays === 'de' ? 'la Mannschaft' : 'ta sélection');
// saisons paires : Coupe du monde une fois sur deux, Euro l'autre fois
const tournoiDeSaison = s => (s >= 2 && s % 2 === 0 ? ((s / 2) % 2 === 1 ? 'cdm' : 'euro') : null);

// ---------- état (dans la sauvegarde) ----------
function etatSelection() {
  if (!C || COOP || SCEN) return null;
  const k = tournoiDeSaison(C.saison); if (!k) return null;
  if (C.selection && C.selection.ed === C.saison) return reparerTableau(C.selection);
  const moi = maNation();
  const pool = NATIONS.filter(n => n.id !== moi.id && (k === 'cdm' || n.eu)).sort((a, b) => b.force - a.force);
  // groupe : une tête de série, un outsider, un petit ; tableau final : des grosses nations
  const tete = melanger(pool.slice(0, 6))[0], milieu = melanger(pool.slice(6, 16).filter(n => n !== tete))[0], petit = melanger(pool.slice(Math.min(16, pool.length - 4)).filter(n => n !== tete && n !== milieu))[0];
  const groupe = [petit, milieu, tete].map(n => n.id);
  const reste = pool.filter(n => !groupe.includes(n.id));
  // quart : une nation solide ; demie et finale : deux grosses nations, toutes différentes
  const gros = melanger(reste.slice(0, 6)).slice(0, 2), quart = melanger(reste.slice(6, 16).filter(n => !gros.includes(n)))[0];
  const ko = [quart, ...gros].filter(Boolean).sort((a, b) => a.force - b.force).map(n => n.id);
  const appeles = appelerJoueurs();
  appeles.forEach(ji => (C.effectif[ji].sel = (C.effectif[ji].sel || 0) + 1));
  const renforts = ['frappe', 'tacle'].map(t => nouvelleCarte(t, jiPourType(t), 'epique'));
  C.selection = { ed: C.saison, k, g: nouveauGroupe(groupe, moi.id), ko, tour: 0, elim: false, gagne: false, appeles, renforts, pts: 0 };
  sauver();
  return C.selection;
}
// v62 : un ancien tirage pouvait mettre deux fois la même nation au tableau final ;
// on remplace les doublons encore à jouer par une nation de force voisine, jamais croisée
function reparerTableau(T) {
  const moi = maNation().id, vus = new Set([moi, ...T.g.adv]); let change = false;
  T.ko.forEach((id, i) => {
    if (!vus.has(id) || i < T.tour) { vus.add(id); return; }
    const f = clubPar(id).force, libre = NATIONS.filter(n => !vus.has(n.id) && !T.ko.includes(n.id) && (T.k === 'cdm' || n.eu)).sort((a, b) => Math.abs(a.force - f) - Math.abs(b.force - f))[0];
    if (libre) { T.ko[i] = libre.id; vus.add(libre.id); change = true; }
  });
  if (change) sauver();
  return T;
}
// les 6 joueurs dont les cartes valent le plus
function appelerJoueurs() {
  const tot = {};
  C.cartes.forEach(c => { if (!estConsigne(c.t) && C.effectif[c.ji] && !C.effectif[c.ji].parti) tot[c.ji] = (tot[c.ji] || 0) + valeurCarte(c); });
  return Object.entries(tot).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([ji]) => +ji);
}
const selFinie = T => T.gagne || T.elim;
function prochainSel(T) {
  if (selFinie(T)) return null;
  if (!T.g.fini) return { opp: T.g.adv[T.g.j], tour: `Groupe, match ${T.g.j + 1}/3`, idx: T.g.j, ko: false };
  return { opp: T.ko[T.tour], tour: SEL_TOURS[T.tour], idx: 3 + T.tour, ko: true };
}
function facteurSelection(opp, idx) {
  return DIFF[C.div] * (0.88 + 0.3 * opp.force) * (1 + DIFF.s * Math.max(0, C.saison - 1)) * bonusReputation(C.ansD1 || 0) * SEL_DIFF[idx];
}

// ---------- tuile du vestiaire ----------
function carteSelectionHTML() {
  const T = etatSelection(); if (!T) return '';
  const K = TOURNOIS[T.k], p = prochainSel(T);
  const etat = T.gagne ? `Vainqueur !` : T.elim ? 'Aventure terminée' : p ? p.tour : '';
  return `<button class="coupe-ligne selection" id="bSelection" data-merc="1">${img('globe')}<b class="lil">${K.nom}</b><small>${surnomSel().charAt(0).toUpperCase() + surnomSel().slice(1)} t’appellent · ${etat}</small></button>`;
}

// au vestiaire : tant que le tournoi n'est pas fini, une grande tuile à part (avant, il fallait passer par « Jouer autrement »)
const selNeuve = () => { const T = etatSelection(); return !!(T && !selFinie(T) && T.tour === 0 && !(T.g && T.g.j)); };
function carteSelectionVestiaire() {
  const T = etatSelection(); if (!T || selFinie(T)) return '';
  const K = TOURNOIS[T.k], moi = maNation(), p = prochainSel(T);
  return `<button class="coupe-ligne selection grande ${selNeuve() ? 'neuve' : ''}" id="bSelection" data-merc="1" style="--n1:${moi.c1};--n2:${moi.c2}">${img('globe')}<b class="lil">${K.nom}</b><small>${surnomSel().charAt(0).toUpperCase() + surnomSel().slice(1)} t’appellent${p ? ` · ${p.tour}` : ''}</small></button>`;
}
// ---------- écran du tournoi ----------
function ecranSelection() {
  const T = etatSelection(); if (!T) return hub('vestiaire');
  const K = TOURNOIS[T.k], moi = maNation(), p = prochainSel(T);
  document.body.className = 'hub theme-europe'; barreHaut(); $('#nav').innerHTML = '';
  const nomN = id => (id === moi.id ? moi.nom : clubPar(id).nom);
  const arbre = SEL_TOURS.map((t, i) => {
    const etat = !T.g.fini ? 'futur' : i < T.tour ? 'passe' : i === T.tour && T.elim ? 'perdu' : i === T.tour && !T.gagne ? 'next' : 'futur';
    const cache = !T.g.fini || (etat === 'futur' && i > T.tour), opp = clubPar(T.ko[i]);
    return `<div class="tour ${etat}"><span class="t-nom lil">${t}</span>${cache ? `<span class="t-opp">${img('sablier', 'mini-ic')} Adversaire inconnu</span>` : `<span class="t-opp">${blason(opp, 22)}${opp.nom}</span>`}<span class="t-etat">${etat === 'passe' ? '✓' : etat === 'perdu' ? '✕' : ''}</span></div>`;
  }).join('');
  const appeles = T.appeles.filter(ji => C.effectif[ji]).map(ji => { const j = C.effectif[ji]; return `<div class="sel-j">${portraitSVG(j, 40)}<b>${j.nom}</b><small>${j.sel || 1} sél.</small></div>`; }).join('');
  vue(`<div class="page selection-page">
    <div class="sel-tete">${tropheeSVG('monde', 70)}<div><h1 class="lil">${K.nom}</h1><small>${moi.nom} · saison ${T.ed}</small></div>${blason(moi, 52)}</div>
    ${T.gagne ? `<div class="cp-res or">${img('trophee', 'mini-ic')} ${moi.nom} remporte ${T.k === 'cdm' ? 'la Coupe du monde' : 'l’Euro'} ! Tu entres dans l’histoire.</div>` : T.elim ? `<div class="cp-res">${T.g.fini && T.tour > 0 ? `Éliminés en ${SEL_TOURS[T.tour].toLowerCase()}` : T.g.fini ? 'Éliminés en quart de finale' : 'Éliminés en phase de groupes'}. Rendez-vous dans deux ans.</div>` : ''}
    <div class="sel-bloc"><div class="af-t lil">Les appelés</div><div class="sel-appeles">${appeles}</div>
      <small class="petit">Ton paquet de club, plus deux renforts de la sélection : ${T.renforts.map(c => `${TYPES[c.t].nom} épique`).join(' et ')}.</small></div>
    <div class="arbre europe">${groupeHTML(T.g, null, nomN)}${arbre}<div class="ar-pied">Victoire finale : +${K.prime} pièces et le trophée dans ta vitrine</div></div>
    ${p ? `<button class="btn gros large" id="selGo">Jouer : ${p.tour.toLowerCase()} contre ${clubPar(p.opp).nom}</button>` : ''}
    <p class="astuce">${img('globe', 'mini-ic')} Hors carrière : ni classement ni fatigue. Tu peux jouer ces matchs quand tu veux pendant la saison.</p>
    <button class="btn sec large" id="selRet">Retour au club</button>
  </div>`);
  on('selGo', () => { Son.init(); Son.clic(); lancerSelection(); });
  $('#selRet').onclick = () => { Son.clic(); hub('vestiaire'); };
}
function lancerSelection() {
  const T = etatSelection(), p = prochainSel(T); if (!p) return;
  const K = TOURNOIS[T.k], moi = maNation(), opp = clubPar(p.opp);
  const m = { comp: 'selection', opp: p.opp, dom: false, nom: K.nom, tour: p.tour };
  const opts = { eq: { p: moi, ia: opp }, facteurFixe: facteurSelection(opp, p.idx), renforts: T.renforts, selKO: p.ko, selIdx: p.idx };
  document.body.className = 'match'; $('#barre-haut').innerHTML = ''; $('#nav').innerHTML = '';
  Musique.stop(true);
  nouveauMatch(m, false, opts);
  document.body.classList.add('theme-europe');
  const met = METEOS[S.meteo], finale = p.ko && T.tour === 2;
  modal(`<div class="euro-intro">${tropheeSVG('monde', 64)}<div class="ei-t2 lil">${finale ? 'Finale' : K.nom}</div><small>${p.tour}</small></div><div class="coup-envoi">${blason(moi, 56)}<span class="lil">VS</span>${blason(opp, 56)}</div><h1 class="lil centre">${moi.nom} - ${opp.nom}</h1>
    <div class="regles"><div>${img('tactique')}<span><b>${STYLES[opp.style].nom}</b> : ${STYLES[opp.style].txt}.</span></div><div>${img(met.ic)}<span><b>${met.nom}</b> : ${met.txt}.</span></div>
    <div>${img('globe')}<span>${p.ko ? 'Match à élimination directe : en cas d’égalité, tirs au but.' : 'Phase de groupes : le nul compte, les 2 premiers passent.'} Victoire : +${K.gain} pièces.</span></div></div>
    <div class="btns"><button class="btn gros" id="mGo">Coup d'envoi</button><button class="btn sec" id="mAnn">Plus tard</button></div>`, () => {
    const b = $('#ecran .boite'); if (b) b.classList.add('modal-euro'); Son.hymne();
    $('#mGo').onclick = () => { Son.sifflet(false); fermerModal(); afficherMatch(); setTimeout(() => chantSupporters(0.9), 900); };
    $('#mAnn').onclick = () => { fermerModal(); S = null; ecranSelection(); };
  });
}

// ---------- fin d'un match de sélection ----------
function finMatchSelection(tab) {
  const T = etatSelection(), K = TOURNOIS[T.k], moi = maNation();
  const gp = S.score.p, gc = S.score.ia, res = gp > gc ? 0 : gp === gc ? 1 : 2;
  let gain = res === 0 ? K.gain : res === 1 ? Math.round(K.gain * 0.5) : 6, info = '';
  if (!S.selKO) {
    const rang = journeeGroupe(T.g, S.opp, gp, gc, moi.id);
    if (T.g.fini && rang > 2) { T.elim = true; info = `${ordinal(rang)} du groupe : éliminés.`; }
    else if (T.g.fini) { gain += 30; info = `${ordinal(rang)} du groupe : qualifiés pour les quarts ! +30 pièces`; }
    else info = `${ordinal(rang)} du groupe après ${T.g.j} match${T.g.j > 1 ? 's' : ''} sur 3.`;
  } else {
    const passe = res === 0 || (res === 1 && tab && tab.gagne);
    if (passe) { T.tour++; if (T.tour >= 3) { T.gagne = true; gain += K.prime; C.trophees.push({ s: C.saison, k: T.k, nom: `${K.nom} (${moi.nom})` }); } }
    else T.elim = true;
    info = T.gagne ? `${moi.nom} remporte ${T.k === 'cdm' ? 'la Coupe du monde' : 'l’Euro'} ! +${K.prime} pièces` : passe ? `Direction la ${SEL_TOURS[T.tour].toLowerCase()} !` : `Éliminés en ${SEL_TOURS[T.tour].toLowerCase()}.`;
  }
  // les buteurs gagnent un peu d'expérience, comme en club
  S.buteurs.forEach(ji => { const j = C.effectif[ji]; if (j) j.butsSel = (j.butsSel || 0) + 1; });
  C.pieces += gain; T.pts += gain; sauver();
  const qualifie = !S.selKO ? T.g.fini && !T.elim : !T.elim;
  const titre = T.gagne ? `${K.nom} !` : T.elim ? 'Éliminés' : S.selKO ? 'Qualifiés !' : ['Victoire !', 'Match nul', 'Défaite'][res];
  if (res === 0 || (tab && tab.gagne)) setTimeout(() => { Son.jingle(); confettis(); }, 400);
  if (T.gagne) {
    setTimeout(() => souleverTrophee(K.nom, moi.nom), 900);
    publier(`a remporté ${T.k === 'cdm' ? 'la Coupe du monde' : 'l’Euro'} avec ${moi.nom} !`, 'trophee');
  }
  vue(`<div class="page fin-match">
    <div class="comp-tag lil europe">${K.nom} · ${S.info.tour}</div>
    <div class="fm-titre lil ${T.gagne || qualifie && S.selKO || res === 0 ? 'v' : T.elim || res === 2 ? 'd' : 'n'}">${titre}</div>
    <div class="score-fin lil">${blason(moi, 50)}<span>${gp} - ${gc}</span>${blason(S.eq.ia, 50)}</div>
    ${tab ? `<div class="buteurs">Tirs au but : ${tab.p} - ${tab.ia}</div>` : ''}
    ${S.buteurs.length ? `<div class="buteurs">${img('ballon', 'mini-ic')} ${S.buteurs.map(ji => C.effectif[ji].nom).join(', ')}</div>` : ''}
    <div class="cp-res ${T.gagne || (qualifie && !T.elim && (S.selKO || T.g.fini)) ? 'or' : ''}">${img('globe', 'mini-ic')} ${info}</div>
    <div class="gain lil">${img('piece')}<span>+${gain} pièces</span></div>
    <button class="btn gros" id="bFinOk">Voir le tournoi</button>
  </div>`, 'plein');
  $('#bFinOk').onclick = () => { Son.clic(); S = null; ecranSelection(); };
}
