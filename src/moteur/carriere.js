// =====================================================================
// CARRIÈRE (C) : sauvegarde, saison, récompenses, fin de match, fin de saison
// =====================================================================
// CARRIÈRE (C)
// =====================================================================
let C = null;
const CLE = 'carton-plein-carriere-v1';
let TUTO_EN_COURS = false;
// carrière coop : C est alors le club partagé, rangé à part (jamais à la place de la carrière solo)
let COOP = null, COOP_CREATION = null;
const cleCoop = id => 'carton-plein-coop-' + id;
// scénario en cours : C est alors une copie de ton équipe, rangée à part et jamais envoyée dans le cloud
let SCEN = null; const CLE_SCEN = 'carton-plein-scenario';
function sauver() {
  if (!C || C.temp || TUTO_EN_COURS || COOP_CREATION) return; C.maj = Date.now();
  if (SCEN) { try { localStorage.setItem(CLE_SCEN, JSON.stringify(C)); } catch (e) { } return; }
  if (typeof majAlbum === 'function') majAlbum();
  try { localStorage.setItem(COOP ? cleCoop(COOP) : CLE, JSON.stringify(C)); } catch (e) { }
  if (COOP) { if (typeof coopPlanifier === 'function') coopPlanifier(); } else if (typeof syncPlanifier === 'function') syncPlanifier();
}
function charger() { try { const t = localStorage.getItem(CLE); return t ? migrer(JSON.parse(t)) : null; } catch (e) { return null; } }
const ALIAS = { 'es-ponfe': 'es-ponferradina' };
function migrer(c) { // sauvegardes de la v7 et de la v8
  if (!c) return c;
  c.pays = c.pays || 'fr'; c.trophees = c.trophees || []; c.coupes = c.coupes || {};
  if (ALIAS[c.club]) c.club = ALIAS[c.club];
  const av = C; C = c;
  if (!c.formation) initFormation();
  if ((c.v || 1) < 3) { // vraies ligues 2026-2027 : on repart en début de saison, tout le reste est gardé
    const div = c.div; c.divisions = {}; c.groupes = {};
    CLUBS.forEach(cl => { c.divisions[cl.id] = cl.div; c.groupes[cl.id] = cl.g; });
    if (!clubPar(c.club)) c.club = CLUBS.find(cl => cl.pays === c.pays && cl.div === div).id;
    c.divisions[c.club] = div;
    if (aGroupes(c.pays, div) && !c.groupes[c.club]) c.groupes[c.club] = '1';
    if (!aGroupes(c.pays, div)) c.groupes[c.club] = null;
    c.rival = choisirRival(); c.offres = null; c.offre = null;
    nouvelleSaison();
    c.migre = true;
  }
  if ((c.v || 1) < 4) {
    c.effectif.forEach((j, i) => { if (!j.k) j.k = GABARIT[i] ? GABARIT[i].k : pick(Object.keys(COULEURS)); });
    if (!c.cartes.some(x => estConsigne(x.t))) { c.cartes.push(nouvelleCarte('contrepied', 6, 'rare')); c.cartes.push(nouvelleCarte('pressing', 2, 'rare')); }
    c.nouveautesV10 = true;
  }
  if (!c.objectifs) { const av2 = C; C = c; try { nouveauxObjectifs(); } catch (e) {} C = av2; }
  if ((c.v || 1) < 5) { if (!c.cartes.some(x => x.t === 'feinte')) c.cartes.push(nouvelleCarte('feinte', 7, 'rare')); c.nouveautesV13 = true; }
  if ((c.v || 1) < 6) c.nouveautesV16 = true;
  if ((c.v || 1) < 7 && !c.nouveautesV16) c.nouveautesV17 = true;
  // titres de division (champion de Ligue 3, de Ligue 2...) : désormais dans la vitrine
  if ((c.v || 1) < 8) (c.palmares || []).forEach(p => { if (p.rang === 1 && !c.trophees.some(t => t.k === 'titre' && t.s === p.s)) c.trophees.push({ s: p.s, k: 'titre', nom: `Champion de ${PAYS[p.pays || c.pays].divs[p.div]}` }); });
  // tout joueur sans âge ni expérience (recrue ou jeune formé d'avant la v35) est complété à chaque chargement
  (c.effectif || []).forEach((j, i) => initJoueur(j, i));
  if ((c.v || 1) < 9) {
    // nouvelles défenses : Bloc devient un repli sans fiche. On rembourse ce qui a été payé (anciens prix).
    let rendu = 0; const ancienPrix = l => 60 + 20 * (l - 1);
    Object.entries(c.niveaux || {}).forEach(([id, n]) => {
      const k = comboPar(id), garde = !k || !ficheAmeliorable(k) ? 1 : Math.min(n, NIV_MAX);
      for (let l = garde; l < n; l++) rendu += ancienPrix(l);
      if (garde <= 1) delete c.niveaux[id]; else c.niveaux[id] = garde;
    });
    c.pieces += rendu; c.nouveautesV18 = rendu || true;
  }
  // v60 : vrais derbies, et un mot de Dédé sur les nouveautés (Europe, tournoi international, ambitions)
  if (!c.derbyV60 && c.club && c.divisions) {
    const av3 = C; C = c;
    try { const d = derbyNaturel(); if (d && d !== c.rival) { c.rival = d; c.coachRival = null; } } catch (e) { }
    C = av3; c.derbyV60 = true; c.nouveautesV60 = true;
  }
  if (!c.vuV69) { c.vuV69 = true; c.nouveautesV69 = true; }
  if (!c.vuV75) { c.vuV75 = true; c.nouveautesV75 = true; }
  if (!c.vuV77) { c.vuV77 = true; c.nouveautesV77 = true; }
  if (!c.traitsV75) { c.traitsV75 = true; repartirTraits(c.effectif); }
  initArbre(c); // v91 : l'arbre de l'entraîneur
  if (!c.refonteV80) migrationV80(c);
  (c.cartes || []).forEach(k => { if (!k.g && GESTES_CARTE[k.t]) k.g = tirerGeste(k); }); // v88 : chaque carte reçoit son geste, fixé une fois pour toutes
  C = av;
  c.v = 10; return c;
}
// =====================================================================
// v80 : LA REFONTE. Plus de consignes, de couleurs, de stars, de niveaux de carte ni de fiches tactiques.
// Une carte vaut la note de son joueur (plus sa rareté). Rien ne se perd : les niveaux de carte deviennent
// des points de note, les fiches des pièces, les stars des traits de joueurs (ou des pièces).
// =====================================================================
const STAR_EN_TRAIT = { capitaine: 'briscard', renard: 'renard', canonnier: 'mule', mur: 'chat', meneur: 'metronome', prepa: 'moteur', supersub: 'moteur', chef: 'metronome', ailier: 'fleche', libero: 'patron', tacticien: 'metronome', buteur: 'renard', lucarne: 'cpa', anticipe: 'patron', finisseur: 'briscard' };
function migrationV80(c) {
  const R = { consignes: 0, notes: [], pieces: 0, traits: [], stars: [] };
  // 1. les consignes quittent le paquet
  const avant = c.cartes.length; c.cartes = c.cartes.filter(x => !estConsigne(x.t)); R.consignes = avant - c.cartes.length;
  // 2. niveaux de carte : la moyenne des niveaux d'un joueur devient des points de note
  c.effectif.forEach((j, i) => {
    const L = c.cartes.filter(x => x.ji === i); if (!L.length) return;
    const gain = Math.round(L.reduce((a, x) => a + 2 * ((x.niv || 1) - 1), 0) / L.length);
    if (gain > 0) {
      const n0 = j.note || 0, n1 = Math.min(NOTE_MAX, n0 + gain);
      j.note = n1; if (n1 > n0) R.notes.push({ nom: j.nom, de: n0, a: n1 });
      R.pieces += (gain - (n1 - n0)) * 15;
    }
  });
  c.cartes.forEach(x => (x.niv = 1));
  // 3. fiches tactiques : remboursées
  Object.values(c.niveaux || {}).forEach(n => (R.pieces += Math.max(0, n - 1) * 12));
  c.niveaux = {};
  // 4. stars : chacune devient un trait sur le joueur le plus adapté, sinon elle est rachetée
  (c.stars || []).forEach(id => {
    const st = STARS.find(x => x.id === id), k = STAR_EN_TRAIT[id], T = k && TRAITS[k];
    const cands = T ? c.effectif.filter(j => !j.parti && !j.vendu && !j.tr && (T.postes ? T.postes.includes(j.p) : (j.age || 0) >= 30)).sort((a, b) => (b.note || 0) - (a.note || 0)) : [];
    if (cands.length) { cands[0].tr = k; R.traits.push({ star: st ? st.nom : id, nom: cands[0].nom, trait: T.nom }); }
    else { const p = Math.round((PRIX_STAR[st ? st.r : 'commune'] || 60) / 2); R.pieces += p; R.stars.push({ star: st ? st.nom : id, pieces: p }); }
  });
  c.stars = [];
  c.pieces = (c.pieces || 0) + R.pieces;
  // 5. les anciennes annonces de Dédé partent dans le carnet « Quoi de neuf »
  Object.keys(c).filter(k => /^nouveautesV\d+$/.test(k)).forEach(k => (c[k] = false));
  c.refonteV80 = R; c.nouveautesV80 = true;
}
function effacer() { try { localStorage.removeItem(CLE); } catch (e) { } }

function valeurCarte(c) {
  if (estConsigne(c.t)) return 0;
  const j = C.effectif[c.ji], R = RARETES[c.r];
  // v80 : la carte vaut la note de son joueur et sa rareté (plus de niveaux de carte)
  return TYPES[c.t].base + (j ? j.note + (estCadre(j) ? 1 : 0) : 0) + R.bonus + (c.sp && SPECIAUX[c.t].plus ? SPECIAUX[c.t].plus : 0) + bonusAdjoint(c.t);
}
// =====================================================================
// HÉRITAGE : une nouvelle carrière garde l'album, les succès, un Panthéon des carrières passées,
// et une ancienne légende devient ton adjoint (+2 sur les cartes de son poste).
// Chaque carrière de plus rend les adversaires un peu plus forts (+8 %, jusqu'à +24 %).
// =====================================================================
const TYPES_ADJOINT = { Buteur: ['frappe', 'tete'], Ailier: ['centre', 'dribble'], Dribbleur: ['dribble', 'course'], Meneur: ['passe', 'centre'], Milieu: ['passe', 'course'], 'Latéral': ['course', 'interception'], 'Défenseur': ['tacle', 'marquage'], Gardien: ['gardien'] };
const bonusAdjoint = t => { const a = C && C.heritage && C.heritage.adjoint; return a && (TYPES_ADJOINT[a.p] || []).includes(t) ? 2 : 0; };
const generation = () => Math.min(3, ((C && C.heritage && C.heritage.carrieres) || []).length);
let HERITAGE_EN_ATTENTE = null;
function resumeCarriere(c) {
  return { club: c.club, pays: c.pays, saisons: c.saison, div: c.div, trophees: (c.trophees || []).map(t => ({ s: t.s, k: t.k, nom: t.nom })), legendes: (c.legendes || []).map(l => l.nom || l), fin: Date.now() };
}
// candidats adjoint : les légendes d'abord, puis les meilleurs buteurs et les plus capés
function candidatsAdjoint(c) {
  const L = (c.effectif || []).map(j => ({ nom: j.nom, p: j.p, buts: j.buts || 0, matchs: j.matchs || 0, leg: (c.legendes || []).some(l => (l.nom || l) === j.nom), ballon: (j.distinctions || []).some(d => d.k === 'ballonor') }));
  return L.sort((a, b) => (b.ballon - a.ballon) || (b.leg - a.leg) || (b.buts + b.matchs / 3) - (a.buts + a.matchs / 3)).slice(0, 4);
}
function preparerHeritage(c, adjoint) {
  const H = c.heritage || {};
  try { localStorage.setItem('carton-plein-carriere-archive', JSON.stringify(c)); } catch (e) { }
  HERITAGE_EN_ATTENTE = { carrieres: (H.carrieres || []).concat(resumeCarriere(c)), album: c.album || {}, albumPrimes: c.albumPrimes || {}, succes: c.succes || {}, scenariosOk: c.scenariosOk || [], adjoint, survieRecord: (c.survie && c.survie.record) || 0 };
}
function nouvelleCarte(t, ji, r) {
  const c = { id: C.nid++, t, ji, r: r || 'commune', niv: 1 };
  if (c.r === 'legendaire') c.sp = true;
  if (GESTES_CARTE[t]) c.g = tirerGeste(c);
  return c;
}
// v86 : une nouvelle carrière découvre les mécaniques petit à petit (les anciennes sauvegardes gardent tout)
const DEBLOCAGE = { pioche: 2, moments: 2, lecture: 2, lob: 2, annonce: 3 };
const debloque = k => !C || !C.deblocage || C.saison >= (DEBLOCAGE[k] || 1);
function texteDeblocage() {
  if (!C || !C.deblocage || C.journee !== 0) return '';
  if (C.saison === 2) return 'Deux nouveautés cette saison ! Les <b>moments du match</b> (la météo, la pelouse, le public, la fatigue…) changent la valeur de certaines cartes : touche les pastilles en haut pour les lire. Et à la <b>pioche</b>, c’est toi qui choisis les cartes que tu gardes. Attention aussi : l’adversaire va <b>lire ton jeu</b>. Si tu attaques toujours de la même façon, il t’attendra : varie et surprends-le ! Et tes attaquants osent maintenant les ballons lobés : piqués et têtes lobées.';
  if (C.saison === 3) return 'Tu commences à bien les connaître : à la pioche, je t’annoncerai maintenant <b>par où l’adversaire attaquera ensuite</b>. Garde la bonne carte pour le lire !';
  return '';
}
function nouvelleCarriere(clubId) {
  const pays = clubPar(clubId).pays;
  C = { v: 2, vuV69: true, vuV75: true, vuV77: true, refonteV80: true, deblocage: true, arbre: { pts: 1, pris: {}, gagnes: 0 }, pays, club: clubId, saison: 1, div: 3, journee: 0, nid: 0, pieces: 40, stars: ['capitaine'], niveaux: {}, effectif: [], cartes: [], journal: [], palmares: [], trophees: [], vus: {}, rival: null, boutique: null, divisions: {}, coupes: {}, qualifEurope: null };
  GABARIT.forEach(g => C.effectif.push({ nom: nomJoueur(), p: g.p, l: g.l, k: g.k, note: rnd(3), buts: 0, matchs: 0 }));
  C.effectif.forEach((j, i) => initJoueur(j, i));
  repartirTraits(C.effectif); C.traitsV75 = true;
  GABARIT.forEach((g, ji) => g.c.forEach(t => C.cartes.push(nouvelleCarte(t, ji, estConsigne(t) ? 'rare' : 'commune'))));
  // deux cartes rares pour démarrer
  melanger(C.cartes.filter(c => TYPES[c.t].att)).slice(0, 2).forEach(c => (c.r = 'rare'));
  C.groupes = {};
  CLUBS.forEach(cl => { C.divisions[cl.id] = cl.div; C.groupes[cl.id] = cl.g; });
  C.rival = choisirRival();
  initFormation();
  if (HERITAGE_EN_ATTENTE) {
    const H = HERITAGE_EN_ATTENTE; HERITAGE_EN_ATTENTE = null;
    C.heritage = { carrieres: H.carrieres, adjoint: H.adjoint };
    C.deblocage = false; // v87 : un entraîneur qui a déjà une carrière derrière lui connaît toutes les mécaniques
    C.arbre = { pts: 3, pris: {}, gagnes: 0 }; // v91 : l'expérience, en points d'entraîneur pour une nouvelle construction
    C.album = H.album; C.albumPrimes = H.albumPrimes; C.succes = H.succes; C.scenariosOk = H.scenariosOk;
    C.survie = { run: null, record: H.survieRecord, meilleurPts: 0, parties: 0 };
    C.cartes.forEach(c => (c.val = valeurCarte(c)));
  }
  nouvelleSaison();
  sauver();
}
const NB_GROUPES = { es: 2, it: 3 };
const aGroupes = (p, d) => d === 3 && !!NB_GROUPES[p];
function clubsDiv(div, tous) {
  const g = C.groupes[C.club];
  return CLUBS.filter(cl => cl.pays === C.pays && C.divisions[cl.id] === div && (tous || div !== C.div || !aGroupes(C.pays, div) || C.groupes[cl.id] === g)).map(cl => cl.id);
}
// Les vrais derbies d'abord (même ville ou même région), sinon un rival au hasard dans ta division
const DERBIES = {
  lyon: ['asse'], asse: ['lyon'], psg: ['om'], om: ['psg', 'nice'], lens: ['lille'], lille: ['lens'], nice: ['monaco', 'om'], monaco: ['nice'],
  rennes: ['nantes', 'brest', 'lorient'], nantes: ['rennes', 'angers'], brest: ['lorient', 'rennes', 'guingamp'], lorient: ['brest', 'rennes', 'guingamp'], guingamp: ['brest', 'lorient'],
  strasbourg: ['metz'], metz: ['nancy', 'strasbourg'], nancy: ['metz'], parisfc: ['redstar', 'psg'], redstar: ['parisfc'], toulouse: ['montpellier'], montpellier: ['toulouse'],
  lehavre: ['caen', 'rouen'], caen: ['lehavre'], rouen: ['quevilly', 'lehavre'], quevilly: ['rouen'], reims: ['troyes'], troyes: ['reims'], auxerre: ['dijon'], dijon: ['auxerre'], sochaux: ['besancon'],
  bastia: ['aubagne'], annecy: ['grenoble'], grenoble: ['annecy'], angers: ['nantes', 'lemans'], lemans: ['angers'], cannes: ['nice'], amiens: ['valenciennes'], valenciennes: ['amiens', 'lens'],
  'en-arsenal': ['en-tottenham'], 'en-tottenham': ['en-arsenal'], 'en-liverpool': ['en-everton', 'en-manutd'], 'en-everton': ['en-liverpool'], 'en-mancity': ['en-manutd'], 'en-manutd': ['en-mancity', 'en-liverpool'],
  'en-chelsea': ['en-arsenal', 'en-tottenham'], 'en-newcastle': ['en-sunderland'], 'en-sunderland': ['en-newcastle'], 'en-villa': ['en-birmingham'], 'en-birmingham': ['en-villa'], 'en-westham': ['en-millwall', 'en-tottenham'], 'en-millwall': ['en-westham'],
  'en-forest': ['en-derby'], 'en-derby': ['en-forest'], 'en-sheffield': ['en-sheffwed'], 'en-sheffwed': ['en-sheffield'], 'en-brighton': ['en-palace'], 'en-palace': ['en-brighton'],
  'es-real': ['es-barca', 'es-atletico'], 'es-barca': ['es-real', 'es-espanyol'], 'es-atletico': ['es-real'], 'es-espanyol': ['es-barca'], 'es-sevilla': ['es-betis'], 'es-betis': ['es-sevilla'],
  'es-athletic': ['es-sociedad'], 'es-sociedad': ['es-athletic'], 'es-valencia': ['es-villarreal', 'es-levante'], 'es-villarreal': ['es-valencia'], 'es-levante': ['es-valencia'], 'es-celta': ['es-depor'], 'es-depor': ['es-celta'], 'es-getafe': ['es-rayo', 'es-leganes'], 'es-rayo': ['es-getafe'],
  'it-inter': ['it-milan', 'it-juve'], 'it-milan': ['it-inter'], 'it-juve': ['it-torino', 'it-inter'], 'it-torino': ['it-juve'], 'it-roma': ['it-lazio'], 'it-lazio': ['it-roma'], 'it-genoa': ['it-samp'], 'it-samp': ['it-genoa'], 'it-napoli': ['it-roma', 'it-juve'], 'it-fiorentina': ['it-bologna'], 'it-bologna': ['it-fiorentina'], 'it-atalanta': ['it-brescia'], 'it-brescia': ['it-atalanta'], 'it-verona': ['it-vicenza'],
  'de-dortmund': ['de-schalke', 'de-bayern'], 'de-schalke': ['de-dortmund'], 'de-bayern': ['de-dortmund', 'de-m1860'], 'de-koln': ['de-gladbach'], 'de-gladbach': ['de-koln'], 'de-hamburg': ['de-pauli', 'de-bremen'], 'de-pauli': ['de-hamburg'], 'de-bremen': ['de-hamburg'],
  'de-union': ['de-hertha'], 'de-hertha': ['de-union'], 'de-stuttgart': ['de-karlsruhe'], 'de-karlsruhe': ['de-stuttgart'], 'de-frankfurt': ['de-mainz', 'de-darmstadt'], 'de-mainz': ['de-frankfurt'], 'de-leverkusen': ['de-koln'], 'de-nurnberg': ['de-furth'], 'de-furth': ['de-nurnberg']
};
function derbyNaturel() { const l = clubsDiv(C.div); return (DERBIES[C.club] || []).find(id => l.includes(id) && (!aGroupes(C.pays, C.div) || C.groupes[id] === C.groupes[C.club])) || null; }
function choisirRival() { const d = derbyNaturel(); if (d) return d; const l = clubsDiv(C.div).filter(id => id !== C.club); return l.length ? pick(l) : null; }
// combien montent depuis le tableau du joueur, combien descendent
function quotas(div) {
  const P = PAYS[C.pays];
  const up = div > 1 ? (aGroupes(C.pays, div) ? Math.ceil(P.ech[div - 2] / NB_GROUPES[C.pays]) : P.ech[div - 2]) : 0;
  const down = div < 3 ? P.ech[div - 1] : 0;
  return { up, down, europe: div === 1 ? 4 : 0 };
}
function nouvelleSaison() {
  C.journee = 0;
  const ids = clubsDiv(C.div);
  C.classement = {}; ids.forEach(id => (C.classement[id] = { pts: 0, j: 0, g: 0, n: 0, p: 0, bp: 0, bc: 0 })); C.courbe = [];
  C.calendrier = melanger(ids.filter(id => id !== C.club));
  // le rival tombe en milieu de saison si on est dans la même division
  const ir = C.calendrier.indexOf(C.rival);
  if (ir >= 0) { C.calendrier.splice(ir, 1); C.calendrier.splice(Math.floor(C.calendrier.length / 2), 0, C.rival); }
  C.domicile = C.calendrier.map((_, i) => i % 2 === 0);
  C.meteoProchaine = pick(Object.keys(METEOS));
  initCoupes();
  nouveauxObjectifs();
  nouvelleBoutique();
  C.mercato = null; majMercato();
}
const forceClub = id => { const b = clubPar(id).force + renfortRival(id); return id === C.club ? 0.5 : b; };
function adversaire() { return C.calendrier[C.journee]; }
function rangDe(id) { return classementTrie().findIndex(l => l.id === id) + 1; }
function classementTrie() {
  return Object.entries(C.classement).map(([id, l]) => ({ id, ...l })).sort((a, b) => b.pts - a.pts || (b.bp - b.bc) - (a.bp - a.bc) || b.bp - a.bp || a.id.localeCompare(b.id));
}
function enregistrer(a, b, ga, gb) {
  const A = C.classement[a], B = C.classement[b];
  A.j++; B.j++; A.bp += ga; A.bc += gb; B.bp += gb; B.bc += ga;
  if (ga > gb) { A.g++; A.pts += 3; B.p++; } else if (ga < gb) { B.g++; B.pts += 3; A.p++; } else { A.n++; B.n++; A.pts++; B.pts++; }
  // forme : les 5 derniers résultats (V, N, D)
  const r = ga > gb ? ['V', 'D'] : ga < gb ? ['D', 'V'] : ['N', 'N'];
  A.f = (A.f || []).concat(r[0]).slice(-5); B.f = (B.f || []).concat(r[1]).slice(-5);
}
function poisson(l) { let k = 0, p = 1; const L = Math.exp(-l); do { k++; p *= hasard(); } while (p > L); return k - 1; }
function simulerJournee() { // les autres matchs de la journée
  const restants = clubsDiv(C.div).filter(id => id !== C.club && id !== adversaire());
  melanger(restants);
  for (let i = 0; i + 1 < restants.length; i += 2) {
    const a = restants[i], b = restants[i + 1], fa = forceClub(a), fb = forceClub(b);
    enregistrer(a, b, poisson(1.25 + (fa - fb) * 1.6), poisson(1.1 + (fb - fa) * 1.6));
  }
}
// =====================================================================
// ÉQUILIBRE DU PAQUET (v79) : combien de cartes de chaque sorte, ce qui manque pour faire les combinaisons.
// Les boosters de la boutique et les cartes gagnées après match vont plutôt vers ce qui manque.
// =====================================================================
// une séance particulière : de l'expérience pour un joueur, il monte de note s'il franchit le seuil
function donnerXP(ji, n) {
  const j = C.effectif[ji]; if (!j) return 0; initJoueur(j, ji);
  const n0 = j.note; j.xp = (j.xp || 0) + n;
  while (j.note < NOTE_MAX && j.xp >= seuilXP(j.note)) { j.xp -= seuilXP(j.note); j.note++; }
  return j.note - n0;
}
// =====================================================================
// v80 : LE PAQUET DE MATCH. 32 cartes choisies automatiquement dans ta collection, selon les proportions
// idéales (4 Frappes, 4 Passes, 3 de chaque autre). S'il manque des cartes d'une sorte, le club en crée des communes
// pour les joueurs du bon poste : le paquet est toujours équilibré.
// =====================================================================
function paquetMatch() {
  const actif = c => { const j = C.effectif[c.ji]; return j && !j.parti && !j.vendu; };
  const out = [];
  Object.entries(IDEAL_PAQUET).forEach(([t, q]) => {
    const L = C.cartes.filter(c => c.t === t && actif(c));
    for (let k = 0; L.length < q && k < q; k++) { const nc = nouvelleCarte(t, jiPourType(t), 'commune'); nc.auto = true; C.cartes.push(nc); L.push(nc); }
    out.push(...L.sort((a, b) => valeurCarte(b) - valeurCarte(a)).slice(0, q));
  });
  return out;
}
const dansPaquet = () => new Set(paquetMatch().map(c => c.id));
const IDEAL_PAQUET = { frappe: 4, passe: 4, course: 3, centre: 3, dribble: 3, tete: 3, tacle: 3, marquage: 3, interception: 3, gardien: 3 };
function equilibrePaquet() {
  const n = {}; Object.keys(IDEAL_PAQUET).forEach(t => (n[t] = 0));
  (C.cartes || []).forEach(c => { if (n[c.t] != null) n[c.t]++; });
  const total = Object.values(n).reduce((a, b) => a + b, 0), som = Object.values(IDEAL_PAQUET).reduce((a, b) => a + b, 0);
  const ideal = {}; Object.keys(IDEAL_PAQUET).forEach(t => (ideal[t] = (IDEAL_PAQUET[t] / som) * total));
  const manque = Object.keys(n).filter(t => n[t] < Math.max(2, ideal[t] * 0.55)).sort((a, b) => n[a] / ideal[a] - n[b] / ideal[b]);
  const trop = Object.keys(n).filter(t => n[t] > ideal[t] * 1.7 && n[t] >= 5).sort((a, b) => n[b] / ideal[b] - n[a] / ideal[a]);
  return { n, ideal, manque, trop, total };
}
// une sorte de carte pour un booster ou une récompense : deux fois sur trois, une de celles qui manquent
function typePourPaquet() {
  const E = equilibrePaquet(), normaux = Object.keys(IDEAL_PAQUET);
  return E.manque.length && hasard() < 0.67 ? pick(E.manque.slice(0, 3)) : pick(normaux);
}
function nouvelleBoutique() {
  const libres = STARS.filter(s => !C.stars.includes(s.id));
  const st = libres.length ? pick(libres.filter(s => s.r !== 'epique' || C.div <= 2).length ? libres.filter(s => s.r !== 'epique' || C.div <= 2) : libres) : null;
  const combo = pick(fichesOuvertes().length ? fichesOuvertes() : COMBOS_ATT.filter(k => !k.repli));
  const r = hasard() < 0.5 ? 'rare' : C.div <= 2 ? 'epique' : 'rare';
  const t = typePourPaquet();
  C.boutique = { star: null, fiche: combo.id, carte: { t, r, prix: r === 'rare' ? 70 : 120 }, achete: {} };
}

// ---------- Récompenses après match ----------
function jiPourType(t) {
  const lignes = TYPES[t].att ? (t === 'tete' || t === 'frappe' ? ['ATT', 'MIL'] : ['ATT', 'MIL', 'DEF']) : t === 'gardien' ? ['G'] : ['DEF', 'MIL'];
  const cand = C.effectif.map((j, i) => ({ j, i })).filter(o => !o.j.parti).filter(o => (t === 'gardien' ? o.j.p === 'Gardien' : lignes.includes(o.j.l) && o.j.p !== 'Gardien'));
  return pick(cand).i;
}
function genRecompenses(europe) {
  const out = [];
  const t = typePourPaquet();
  let r = tirageRarete(C.div); if (europe && (r === 'commune' || r === 'rare')) r = hasard() < 0.3 ? 'legendaire' : 'epique';
  out.push({ k: 'carte', t, r, ji: jiPourType(t) });
  // v80 : la progression passe par les joueurs : une séance particulière pour un joueur qui peut encore monter
  const prog = C.effectif.map((j, i) => ({ j, i })).filter(o => !o.j.parti && !o.j.vendu && (o.j.note || 0) < NOTE_MAX);
  if (prog.length) { const o = pick(prog); out.push({ k: 'xp', ji: o.i, n: 10 + 4 * (3 - Math.min(3, C.div || 3)) + (europe ? 10 : 0) }); }
  out.push({ k: 'pieces', n: 40 });
  return out;
}
function appliquerRecompense(o) {
  if (o.k === 'carte') C.cartes.push(nouvelleCarte(o.t, o.ji, o.r));
  if (o.k === 'xp') donnerXP(o.ji, o.n);
  if (o.k === 'pieces') C.pieces += o.n;
}

// ---------- Facteur de difficulté ----------
// niveau Facile : murs et attaques adverses plus bas (sauf défi de la semaine et direct, pour rester comparables)
const NIVEAUX = { facile: 0.85, normal: 1.19 };
function facteurAdversaire(id) {
  const f = facteurBrut(id), fixe = S && (S.comp === 'defi' || S.comp === 'direct');
  return fixe ? f : f * (NIVEAUX[reglages().difficulte] || 1);
}
function facteurBrut(id) {
  if (S && S.facteurFixe) return S.facteurFixe;
  let base = DIFF[C.div];
  // coupe nationale : un club d'élite reste plus fort, mais pas hors d'atteinte (au plus +30 % sur ta division)
  if (S && S.cup) { const K = COUPES[S.cup.k]; base = S.cup.k === 'nat' ? Math.min(DIFF[C.divisions[id]], DIFF[C.div] * 1.3) * K.diff[S.cup.tour] : K.diff[S.cup.tour] * (S.cup.groupe ? GROUPE_DIFF : 1); }
  return base * (0.88 + 0.3 * (clubPar(id).force + renfortRival(id))) * (1 + DIFF.j * C.journee * 9 / Math.max(9, C.calendrier.length)) * (1 + DIFF.s * Math.max(0, C.saison - 1)) * bonusReputation(C.ansD1 || 0) * (1 + 0.08 * generation());
}

// ---------- Fin de match côté carrière ----------
function bilanMatch(tab) {
  const opp = S.opp, gp = S.score.p, gc = S.score.ia, comp = S.comp || 'ligue';
  verserCarnet(gp, gc); initSaga();
  const rivalite = rivaliteAvec(opp), revanche = !!(rivalite && gp > gc);
  let gain, coupe = null, objQualif = false;
  let rivalTxt = null;
  if (comp === 'ligue') {
    enregistrer(C.club, opp, gp, gc);
    const avR = C.rival && C.classement[C.rival] ? C.classement[C.rival].pts : null, avJ = avR != null ? C.classement[C.rival].j : 0;
    simulerJournee();
    if (avR != null && opp !== C.rival && C.classement[C.rival].j > avJ) { const d = C.classement[C.rival].pts - avR, nr = clubPar(C.rival).nom; rivalTxt = d === 3 ? `${nr}, le rival, a gagné de son côté.` : d === 1 ? `${nr}, le rival, a fait match nul.` : `${nr}, le rival, a perdu !`; }
    gain = (gp > gc ? 22 : gp === gc ? 12 : 8) + 3 * gp;
  } else if (S.cup && S.cup.groupe) {
    // phase de groupes européenne : le nul compte, pas de tirs au but
    const cp = C.coupes[comp], K = COUPES[cp.k], G = cp.g, jour = G.j + 1;
    const rang = journeeGroupe(G, opp, gp, gc, C.club);
    const qualifie = G.fini && rang <= 2, elimine = G.fini && rang > 2;
    if (elimine) { cp.elim = true; cp.elimGroupe = true; }
    if (qualifie) objQualif = true;
    gain = (gp > gc ? K.gain : gp === gc ? Math.round(K.gain * 0.6) : Math.round(K.gain / 2)) + 3 * gp + (qualifie ? 40 : 0);
    coupe = { nom: nomCoupe(cp.k), k: cp.k, groupe: true, rang, jour, tourJoue: `phase de groupes`, qualifie, elimine, gagne: false, suivant: qualifie ? TOURS[0] : null, prime: 0 };
  } else {
    const cp = C.coupes[comp], K = COUPES[cp.k], tourJoue = TOURS[cp.tour];
    const qualifie = gp > gc || (gp === gc && !!(tab && tab.gagne));
    gain = (qualifie ? K.gain : Math.round(K.gain / 2)) + 3 * gp;
    if (qualifie) { cp.tour++; if (cp.tour >= 3) { cp.gagne = true; gain += K.prime; C.trophees.push({ s: C.saison, k: cp.k, nom: nomCoupe(cp.k) }); } }
    else cp.elim = true;
    coupe = { nom: nomCoupe(cp.k), k: cp.k, tourJoue, qualifie, gagne: cp.gagne, suivant: !cp.gagne && qualifie ? TOURS[cp.tour] : null, prime: cp.gagne ? K.prime : 0 };
  }
  gain = Math.round(gain * 0.6);
  // défi du match
  const D = DEFIS.find(x => x.id === S.defi), defiOk = !!(D && D.ok(S.stats, S));
  if (defiOk) gain += PRIME_DEFI;
  // objectifs du président
  const objFaits = [];
  const ajoute = o => o && objFaits.push(o);
  if (comp === 'ligue') ajoute(avancerObjectif('buts', gp));
  if (objQualif) ajoute(avancerObjectif('europe', 1));
  if (comp === 'ligue' && opp === C.rival && gp > gc) ajoute(avancerObjectif('derby', 1));
  if (S.stats.cartons) ajoute(avancerObjectif('cartons', S.stats.cartons));
  C.serie = gp >= gc ? (C.serie || 0) + 1 : 0; C.serieMax = Math.max(C.serieMax || 0, C.serie); ajoute(avancerObjectif('serie', C.serie, true));
  if (comp === 'nat' && C.coupes.nat && (C.coupes.nat.tour >= 2 || C.coupes.nat.gagne)) ajoute(avancerObjectif('coupe', 1));
  const recettes = recettesMatch(S.dom); gain += recettes;
  if (revanche) gain += 12; // battre un rival de ton histoire rapporte un peu plus
  noterConfrontation(opp, gp, gc, comp !== 'ligue' && !(coupe && coupe.groupe && !coupe.elimine), !!tab, C.saison, coupe && coupe.nom);
  const confiance = { d: confianceApresMatch(comp, gp, gc, coupe, objFaits, revanche), c: C.confiance };
  if (C.pari) { if (gp < gc) gain -= 15; C.pari = false; }
  if (opp === C.rival && coachRival()) { const cr = C.coachRival; if (gp > gc) cr.defaites++; else if (gp < gc) cr.victoires++; }
  C.pieces += gain;
  S.buteurs.forEach(ji => C.effectif[ji] && C.effectif[ji].buts++);
  C.effectif.forEach(j => j.matchs++);
  if (gc === 0) { const gk = gardienTitulaire(); if (gk) avancerQuete(gk.i, 'zero', 1); }
  const progres = progresserJoueurs().concat(S.quetesReussies || []), discipline = bilanDiscipline();
  const une = titreJournal(gp, gc, coupe, tab);
  const sc = `${clubPar(C.club).court} ${gp} - ${gc} ${clubPar(opp).court}` + (tab ? ` (t.a.b. ${tab.p}-${tab.ia})` : '');
  const hd = typeof hommeDuMatch === 'function' ? hommeDuMatch() : null;
  const entree = { rival: rivalTxt, s: C.saison, j: C.journee + 1, div: C.div, pays: C.pays, comp: coupe ? `${coupe.nom} · ${coupe.groupe ? `groupe, J${coupe.jour}` : coupe.tourJoue}` : null, txt: une, score: sc, opp };
  enrichirJournal(entree, gp, gc, hd && C.effectif[hd.ji] ? C.effectif[hd.ji].nom : null); if (revanche) entree.revanche = true;
  C.journal.unshift(entree);
  if (C.journal.length > 60) C.journal.length = 60;
  if (comp === 'ligue') { C.journee++; recrutementRivaux(); majMercato(); C.offres = null; C.courbe = (C.courbe || []).concat(classementTrie().findIndex(l => l.id === C.club) + 1); } // courbe : ta place après chaque journée // les offres de l'été expirent au 1er match
  progresserJeunes(comp === 'ligue' ? 1 : 0.6);
  // récompense au choix seulement après une victoire (ou une qualification)
  const recompenses = (gp > gc || (coupe && coupe.qualifie)) ? genRecompenses(comp === 'eur') : [];
  C.meteoProchaine = pick(Object.keys(METEOS));
  nouvelleBoutique();
  sauver();
  return { gain, une, recompenses, coupe, defi: D, defiOk, objFaits, progres, recettes, discipline, confiance, revanche: revanche ? clubPar(opp).nom : null };
}
function titreJournal(gp, gc, coupe, tab) {
  const moi = clubPar(C.club).nom, eux = clubPar(S.opp).nom;
  const b = S.buteurs.length ? C.effectif[S.buteurs[S.buteurs.length - 1]].nom : null;
  if (coupe && coupe.groupe) {
    if (coupe.qualifie) return pick([`${moi} sort des groupes : direction les quarts !`, `${coupe.nom} : ${moi} file en quart de finale`]);
    if (coupe.elimine) return pick([`${moi} ne passe pas les groupes`, `${coupe.nom} : l'aventure s'arrête en poules pour ${moi}`]);
    if (gp > gc) return pick([`Soirée européenne : ${moi} fait tomber ${eux}`, `${coupe.nom} : ${moi} s'offre ${eux}`]);
    if (gp === gc) return `${coupe.nom} : ${moi} et ${eux} se neutralisent`;
    return pick([`${eux} refroidit ${moi} en ${coupe.nom}`, `Nuit difficile en Europe pour ${moi}`]);
  }
  if (coupe) {
    if (coupe.gagne) return pick([`${moi} soulève la ${coupe.nom} !`, `${coupe.nom} : ${moi} entre dans l'histoire`, `Nuit de folie : ${moi} remporte la ${coupe.nom}`]);
    if (coupe.qualifie) return (tab ? `${moi} passe aux tirs au but face à ${eux}` : pick([`${moi} sort ${eux} et file en ${coupe.suivant.toLowerCase()}`, `${coupe.nom} : ${moi} élimine ${eux}`])) ;
    return tab ? `Cruel : ${moi} tombe aux tirs au but` : pick([`${moi} éliminé de la ${coupe.nom}`, `Fin de l'aventure en ${coupe.nom} pour ${moi}`]);
  }
  const derby = S.opp === C.rival;
  if (gp > gc && gp - gc >= 2) return pick([`${moi} écrase ${eux}`, `Démonstration de ${moi} face à ${eux}`, `${eux} balayé par ${moi}`]) + (derby ? ' : le derby est à nous !' : '');
  if (gp > gc) return pick([`${b} offre la victoire à ${moi}`, `${moi} s'impose face à ${eux}`, `${b}, l'homme du match`]) + (derby ? ' dans le derby' : '');
  if (gp === gc) return pick([`${moi} et ${eux} dos à dos`, `Partage des points entre ${moi} et ${eux}`, `${moi} accroché par ${eux}`]);
  return pick([`${moi} chute face à ${eux}`, `Soirée difficile pour ${moi}`, `${eux} fait tomber ${moi}`]) + (derby ? ' : le derby perdu' : '');
}
// Doublé et Grand Chelem : le titre en 1re division, la coupe nationale, la Coupe des Champions la même saison
function exploitSaison(rang) {
  const titre = rang === 1 && C.div === 1, nat = !!(C.coupes.nat && C.coupes.nat.gagne), eur = C.coupes.eur && C.coupes.eur.gagne, c1 = eur && C.coupes.eur.k === 'c1';
  if (titre && nat && c1) return { k: 'chelem', nom: 'Grand Chelem', prime: 300, txt: `Championnat, ${nomCoupe('nat')} et Coupe des Champions la même saison. Personne n'avait jamais fait ça ici.` };
  if (titre && nat) return { k: 'double', nom: 'Doublé', prime: 100, txt: `Le championnat et la ${nomCoupe('nat')} la même saison.` };
  if ((titre || nat) && eur) return { k: 'double', nom: 'Doublé européen', prime: 120, txt: `${titre ? 'Le championnat' : `La ${nomCoupe('nat')}`} et la ${nomCoupe(C.coupes.eur.k)} la même saison.` };
  return null;
}
// =====================================================================
// SALAIRES : un effectif de luxe se paie. Prélevés chaque été, après les primes de fin de saison.
// Légendaire 5 pièces, épique 2, star 15. Moitié en Facile. S'il manque de l'argent, le président grince.
// =====================================================================
const SALAIRES = { legendaire: 5, epique: 2, star: 15 };
function masseSalariale() {
  if (!C || C.temp) return { total: 0, leg: 0, epi: 0, stars: 0 };
  const leg = C.cartes.filter(c => c.r === 'legendaire').length, epi = C.cartes.filter(c => c.r === 'epique').length, stars = (C.stars || []).length;
  const k = reglages().difficulte === 'facile' ? 0.5 : 1;
  return { leg, epi, stars, total: Math.round(k * (leg * SALAIRES.legendaire + epi * SALAIRES.epique + stars * SALAIRES.star)) };
}
function payerSalaires() {
  const M = masseSalariale(), paye = Math.min(C.pieces, M.total), manque = M.total - paye;
  C.pieces -= paye;
  if (manque > 0) C.confiance = Math.max(0, (C.confiance || 60) - 10);
  return { ...M, paye, manque };
}
// =====================================================================
// RIVAUX QUI RECRUTENT : quand tu domines la 1re division, les deux premiers poursuivants se renforcent
// à la mi-saison (+0,06 de force, jusqu'à +0,12). L'été, ces renforts s'usent de moitié. Pas en Facile.
// =====================================================================
const renfortRival = id => ((C && C.renforts) || {})[id] || 0;
function recrutementRivaux() {
  if (C.div !== 1 || COOP || SCEN || reglages().difficulte === 'facile' || C.recrutS === C.saison) return null;
  if (C.journee !== Math.floor(C.calendrier.length / 2)) return null;
  const t = classementTrie(), r = t.findIndex(l => l.id === C.club) + 1;
  if (r > 2 && (C.confiance || 0) < 90) return null;
  C.recrutS = C.saison; C.renforts = C.renforts || {};
  const qui = t.filter(l => l.id !== C.club).slice(0, 2).map(l => l.id);
  qui.forEach(id => (C.renforts[id] = Math.min(0.12, (C.renforts[id] || 0) + 0.06)));
  const noms = qui.map(id => clubPar(id).nom);
  C.annonce = { s: C.saison, txt: `Mercato d’hiver : ${noms.join(' et ')} recrutent pour te rattraper. Leurs prochains matchs seront plus durs.` };
  return C.annonce;
}
function finSaison() {
  const tri = classementTrie().map(l => l.id), nb = tri.length, rang = tri.indexOf(C.club) + 1, P = PAYS[C.pays];
  const Q = quotas(C.div);
  let issueS = 'maintien';
  if (C.div > 1 && rang <= Q.up) issueS = 'montee';
  else if (C.div === 1 && rang === 1) issueS = 'champion';
  else if (C.div < 3 && rang > nb - Q.down) issueS = 'descente';
  else if (C.div === 1 && rang <= 4) issueS = 'europe';
  C.qualifEurope = C.div === 1 ? (rang <= 2 ? 'c1' : rang <= 4 ? 'c3' : null) : null;
  const coupesSaison = Object.values(C.coupes || {}).map(cp => ({ nom: nomCoupe(cp.k), gagne: cp.gagne, tour: cp.gagne ? 'Vainqueur' : cp.elim ? TOURS[cp.tour] : TOURS[Math.min(cp.tour, 2)] }));
  const objRang = avancerObjectif('rang', rang <= ((C.objectifs || []).find(o => o.id === 'rang') || { cible: 0 }).cible ? 99 : 0, true);
  const objectifsSaison = (C.objectifs || []).map(o => ({ txt: OBJ_SAISON[o.id].txt(o), fait: o.fait, prime: OBJ_SAISON[o.id].prime }));
  C.palmares.push({ s: C.saison, div: C.div, pays: C.pays, club: C.club, rang, nb, issue: issueS, coupes: coupesSaison });
  const distinctions = distinctionsSaison(rang);
  const bilanQ = bilanQuetes(), pepite = pepitesEte();
  const retraites = vieillir(); initSaga();
  const legendes = ajouterLegendes(retraites), verdict = verdictPresident();
  Object.values(C.rivalites || {}).forEach(R => (R.a = Math.round(R.a * 0.7 * 10) / 10)); // les rancœurs s'apaisent un peu chaque été
  if (rang === 1) C.trophees.push({ s: C.saison, k: 'titre', nom: `Champion de ${nomDiv(C.div)}` });
  const exploit = exploitSaison(rang);
  if (exploit) { C.trophees.push({ s: C.saison, k: exploit.k, nom: exploit.nom }); C.pieces += exploit.prime; }
  // montées et descentes dans tout le pays
  const bruit = {}; CLUBS.forEach(cl => { if (cl.pays === C.pays) bruit[cl.id] = cl.force + hasard() * 0.25; });
  const mouv = [];
  for (const d of [1, 2]) {
    const n = P.ech[d - 1];
    const haut = clubsDiv(d, true), bas = clubsDiv(d + 1, true);
    const desc = d === C.div ? tri.slice(nb - n) : haut.sort((x, y) => bruit[x] - bruit[y]).slice(0, n);
    let mont;
    if (d + 1 === C.div) {
      mont = tri.slice(0, Q.up);
      const autres = bas.filter(id => !mont.includes(id) && !tri.includes(id)).sort((x, y) => bruit[y] - bruit[x]);
      mont = mont.concat(autres.slice(0, n - mont.length));
    } else mont = bas.sort((x, y) => bruit[y] - bruit[x]).slice(0, n);
    mouv.push({ d, desc, mont });
  }
  mouv.forEach(({ d, desc, mont }) => {
    desc.forEach((id, i) => { C.divisions[id] = d + 1; C.groupes[id] = aGroupes(C.pays, d + 1) ? (mont[i] ? C.groupes[mont[i]] : '1') : null; });
    mont.forEach(id => { C.divisions[id] = d; C.groupes[id] = null; });
  });
  const avant = C.div;
  if (avant === 1) C.ansD1 = (C.ansD1 || 0) + 1;
  C.div = C.divisions[C.club];
  if (C.divisions[C.rival] !== C.div || (aGroupes(C.pays, C.div) && C.groupes[C.rival] !== C.groupes[C.club]) || (derbyNaturel() && derbyNaturel() !== C.rival)) C.rival = choisirRival();
  // v91 : un point d'entraîneur par saison, un de plus par trophée de la saison
  const nbTroph = (C.trophees || []).filter(t => t.s === C.saison).length;
  C.saison++;
  gagnerPointArbre(1 + nbTroph, nbTroph ? `une nouvelle saison et ${nbTroph} trophée${nbTroph > 1 ? 's' : ''}` : 'une nouvelle saison');
  C.quetesBilan = { s: C.saison, txt: bilanQ.concat(pepite ? [pepite] : []), pts: 1 + nbTroph };
  C.pieces += { montee: 80, champion: 150, europe: 100, maintien: 40, descente: 30 }[issueS];
  const salaires = payerSalaires();
  if (C.renforts) Object.keys(C.renforts).forEach(id => { C.renforts[id] = Math.round(C.renforts[id] * 50) / 100; if (C.renforts[id] < 0.02) delete C.renforts[id]; });
  C.offres = genOffres(issueS, rang, nb, avant);
  nouvelleSaison();
  const nouveaux = arriveeJeunes();
  sauver();
  return { salaires, evolutions: retraites.evol || [], distinctions, exploit, retraites, legendes, verdict, objectifsSaison, rang, nb, issue: issueS, avant, apres: C.div, qualif: C.qualifEurope || (C.coupes.eur && C.coupes.eur.k), nouveaux, offres: C.offres, coupes: coupesSaison };
}
function accepterOffre(id) {
  const o = (C.offres || []).find(x => x.id === id); if (!o) return;
  const cl = clubPar(id), etranger = cl.pays !== C.pays;
  C.pays = cl.pays; C.club = id; C.div = C.divisions[id]; C.offres = null;
  C.pieces += o.prime;
  C.rival = choisirRival();
  C.qualifEurope = null;
  if (etranger) C.ansD1 = Math.max(0, (C.ansD1 || 0) - 1); // nouveau championnat : on te connaît moins
  nouvelleSaison();
  sauver();
}
// =====================================================================
