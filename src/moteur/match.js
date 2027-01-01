
// =====================================================================
// MATCH (S)
// =====================================================================
// v80 : sans niveaux de carte, fiches ni stars, ta force monte moins vite d'une saison à l'autre :
// la difficulté aussi (+2,5 % par saison au lieu de +10 %), et chaque division a son réglage (simulations v79 / v80)
const DIFF = { 3: 0.85, 2: 1.5, 1: 2.15, j: 0.02, s: 0.025, r: 0.25 };
const EUR_MUR = 0.74, EUR_ATT = 0.78;
const GESTE_MUR = 1.05, GESTE_ATT = 1.04;
const MUR_DIV = { 3: 0.83, 2: 0.79, 1: 0.74 }, ATT_DIV = { 3: 1, 2: 0.8, 1: 0.62 };
// réputation (années en élite) : +15 % la 1re année, puis +5 % par an, plafonné à +30 %
const bonusReputation = n => (n > 0 ? 1 + Math.min(0.1, 0.05 + 0.02 * (n - 1)) : 1);
let S = null;
const NB_TF = 6, CHANGEMENTS = 3, PIOCHE_TF = 3; // après chaque temps fort, on ne pioche que 3 cartes (main pleine à la mi-temps)
// v80 : les stars passives sont devenues des traits de joueurs ; plus aucun effet de star
const aStar = () => false;
function nouveauMatch(m, auto, opts) {
  m = m || prochainMatch(); const oppId = m.opp;
  if (opts && opts.graine != null) fixerGraine(opts.graine);
  const cp = m.comp !== 'ligue' ? C.coupes[m.comp] : null;
  S = { auto: !!auto, opp: oppId, comp: m.comp, info: m, cup: cp ? { k: cp.k, tour: cp.tour, groupe: !!m.groupe } : null, eq: { p: clubPar(C.club), ia: clubPar(oppId) }, dom: m.dom, stars: [],
    pioche: melanger(paquetMatch().concat((opts && opts.renforts) || []).map(c => ({ ...c, val: valeurCarte(c) }))), defausse: [], main: [], sel: [], score: { p: 0, ia: 0 }, tf: 0,
    changements: CHANGEMENTS, phase: 'choix', attente: effetsVides(), actif: effetsVides(), histo: [], buteurs: [], defi: pick(DEFIS).id, evts: [], stats: { butsCombos: [], trios: 0, cartons: 0, but1mt: false, consigneUtile: false, meilleur: 0, meilleurCombo: '', arrets: 0 } };
  S.style = S.eq.ia.style;
  S.meteo = C.meteoProchaine || pick(Object.keys(METEOS));
  if (opts) { Object.assign(S, opts); if (opts.style) S.style = opts.style; if (opts.meteo) S.meteo = opts.meteo; }
  if (!auto && !estAmical() && C.forme) { S.forme = C.forme; C.forme = 0; }
  etudierAdversaire();
  initDiscipline();
  piocher();
  preparerTF();
}
const tailleMain = () => 8 + (aStar('supersub') && S.tf >= NB_TF / 2 ? 1 : 0);
const effetsVides = () => ({ mult: 1, cible: 1, cartes: 0, src: [] });
// une consigne par temps fort, en plus des cartes d'action (elle ne prend pas de place)
const nbActions = sel => sel.filter(c => !estConsigne(c.t)).length;
const peutAjouter = (sel, c) => estConsigne(c.t) ? !sel.some(x => estConsigne(x.t)) : nbActions(sel) < maxJouees();
const maxJouees = () => (S && S.type && TF_SPECIAUX[S.type] && TF_SPECIAUX[S.type].max ? TF_SPECIAUX[S.type].max : (aStar('chef') ? 5 : 4) + ((S && S.actif && S.actif.cartes) || 0) - (S && S.adv && S.adv.some(k => CARTES_ADV[k].cartes) ? 1 : 0));
// une consigne jouée agit sur le temps fort suivant (contre-pied, pressing, appel) ou tout de suite (relance)
function activerConsignes(sel) {
  sel.filter(c => estConsigne(c.t)).forEach(c => {
    const A = S.attente;
    if (c.t === 'contrepied') { A.mult *= 1.5; A.src.push('Contre-pied ×1,5'); }
    if (c.t === 'pressing') { A.cible *= 0.75; A.src.push('Pressing haut −25 %'); S.pressingAnnule = true; }
    if (c.t === 'appel') { A.cartes += 1; A.src.push('Appel de balle +1 carte'); }
    if (c.t === 'relance') { for (let i = 0; i < 2; i++) { if (!S.pioche.length) { S.pioche = melanger(S.defausse); S.defausse = []; } if (S.pioche.length) S.main.push(S.pioche.pop()); } }
  });
}
// Pioche orientée : avant une attaque, les cartes piochées sont des cartes d'attaque tant qu'il en reste.
// Sans cela, la 2e attaque d'un match arrivait souvent sans rien en main (mesuré en Ligue 1 : 4 fois sur 5 sans espoir).
// Avec 3 cartes orientées, les 2e et 3e attaques redeviennent aussi jouables que la 1re (simulation sur 800 matchs) ;
// la défense, qui avait de la marge, n'est pas orientée.
const PIOCHE_ORIENTEE = 3;
function piocher(n, oriente) {
  const att = oriente ? enAttaque() : null;
  // avant une attaque ; et avant le tout dernier temps fort s'il est défensif (plus rien à boucher derrière)
  let reste = n == null ? Infinity : n, guide = oriente && (att || S.tf === NB_TF - 1) ? PIOCHE_ORIENTEE : 0;
  while (S.main.length < tailleMain() && reste-- > 0) {
    if (!S.pioche.length) { S.pioche = melanger(S.defausse); S.defausse = []; if (!S.pioche.length) return; }
    let i = -1;
    if (guide > 0) { guide--; for (let k = S.pioche.length - 1; k >= 0; k--) if (!estConsigne(S.pioche[k].t) && !!TYPES[S.pioche[k].t].att === att) { i = k; break; } }
    S.main.push(i >= 0 ? S.pioche.splice(i, 1)[0] : S.pioche.pop());
  }
}
const enAttaque = () => (S.tf % 2 === 0) !== !!S.inverse;
// Les grosses équipes (force ≥ 0,85) arrivent en ayant étudié tes matchs : elles connaissent ta combinaison
// d'attaque et ta défense favorites, et sortent la Lecture du jeu / le Jeu direct dès le début. Pas en Facile.
function etudierAdversaire() {
  S.etude = null;
  if (S.tuto || S.auto || S.comp === 'direct' || S.ombre || !C.carnet || !C.carnet.combos) return;
  if (reglages().difficulte === 'facile' && S.comp !== 'defi') return;
  if ((S.eq.ia.force || 0) < 0.85) return;
  const K = C.carnet.combos, top = L => L.filter(k => !k.repli && k.id !== 'cf' && (K[k.id] || 0) >= 10).sort((a, b) => (K[b.id] || 0) - (K[a.id] || 0))[0];
  const a = top(COMBOS_ATT), d = top(COMBOS_DEF);
  if (a) { S.favori = { id: a.id, n: 2 }; S.combos = { [a.id]: 2 }; }
  if (d) { S.favoriDef = { id: d.id, n: 2 }; S.combosDef = { [d.id]: 2 }; }
  if (a || d) S.etude = { att: a ? a.nom : null, def: d ? d.nom : null };
}
// =====================================================================
// CARTES ADVERSES : l'ordinateur annonce ce qu'il joue avant ton choix
// =====================================================================
const CARTES_ADV = {
  // quand tu attaques
  marquage: { nom: 'Marquage individuel', ic: 'marquage', txt: 'Ta meilleure carte compte moitié', cote: 'att' },
  horsjeu: { nom: 'Piège du hors-jeu', ic: 'interception', txt: 'Tes Courses valent 0', cote: 'att' },
  blocbas: { nom: 'Bloc bas', ic: 'mur', txt: 'Dribbles −4, mais Frappes +3', cote: 'att' },
  harcelement: { nom: 'Harcèlement', ic: 'feu', txt: '1 carte de moins cette action', cote: 'att', cartes: -1 },
  lecture: { nom: 'Lecture du jeu', ic: 'ampoule', txt: 'Ton combo favori : −1 au combo', cote: 'att' },
  jeudirect: { nom: 'Jeu direct', ic: 'avion', txt: 'Ils contournent ta défense favorite : −1 à ce combo', cote: 'def' },
  gardienfeu: { nom: 'Gardien en feu', ic: 'gardien', txt: 'Le mur est 15 % plus haut', cote: 'att', cible: 1.15 },
  // quand ils attaquent
  appels: { nom: 'Appels en profondeur', ic: 'course', txt: 'Tes Marquages valent 0', cote: 'def' },
  surnombre: { nom: 'Surnombre', ic: 'supporters', txt: 'Ton combo défensif −0,5', cote: 'def' },
  rapide: { nom: 'Transition rapide', ic: 'eclair', txt: '1 défenseur de moins cette action', cote: 'def', cartes: -1 },
  lointaine: { nom: 'Frappe de loin', ic: 'frappe', txt: 'Tes Gardiens comptent double', cote: 'def' },
  star: { nom: 'Le numéro 10', ic: 'etoile', txt: 'Leur attaque est 20 % plus forte', cote: 'def', cible: 1.2 },
  // v87 : ils ont lu ton jeu (texte calculé selon le geste lu)
  lu: { nom: 'Ils t’ont lu', ic: 'ampoule', txt: '', cote: 'att' }
};
// =====================================================================
// v87-v88 : L'ADVERSAIRE LIT TON JEU. Chaque geste joué en attaque pendant le match est noté (Tir de loin,
// Crochet, Passe en profondeur…) ; dès ta 2e attaque, il attend le plus joué (ces cartes −40 %), mais seulement
// s'il te reste au moins deux autres cartes d'attaque pour varier. Une combinaison que tu n'as pas encore montrée
// le surprend (+0,25 au multiplicateur). En défense, si tu le lis deux fois de la même façon, il change de plan.
// =====================================================================
const cleGeste = c => (c && GESTES_CARTE[c.t] ? c.t + ':' + gesteDe(c) : null);
const nomCle = k => { const [t, g] = (k || ':').split(':'); const G = (GESTES_CARTE[t] || []).find(x => x.id === g); return G ? G.nom : ''; };
const LU_MALUS = 0.6, SURPRISE = 0.25, LU_SEUIL = 1;
const lectureActive = () => !!S && !S.tuto && !S.auto && S.comp !== 'direct' && debloque('lecture');
function gesteLu() {
  if (!lectureActive() || S.tf < 2 || !S.hab || ['penalty', 'cf'].includes(S.type)) return null;
  // le geste le plus montré ; à égalité, le plus récent (celui qu'ils ont encore en tête)
  const T = S.habT || {}, [f, n] = Object.entries(S.hab).filter(([k]) => !(arbreActif('p2') && k.startsWith('passe:'))).sort((a, b) => b[1] - a[1] || (T[b[0]] || 0) - (T[a[0]] || 0))[0] || [];
  if (!f || n < LU_SEUIL) return null;
  // il faut que ce soit utile (tu as ce geste en main) et juste (au moins deux autres cartes d'attaque pour varier)
  const jouables = S.main.filter(c => TYPES[c.t].att === true);
  if (!jouables.some(c => cleGeste(c) === f) || jouables.filter(c => cleGeste(c) !== f).length < 2) return null;
  const d = reglages().difficulte, p = d === 'facile' ? 0.4 : d === 'difficile' ? 1 : 0.85;
  return hasard() < p ? f : null;
}
// S.aveugle : pour les tests, un joueur qui ne tient pas compte de la lecture adverse
const surprendCombo = combo => lectureActive() && !S.aveugle && S.tf >= 2 && combo && combo.mult > 1 && combo.id !== 'cf' && S.type !== 'cf' && !(S.combos || {})[combo.id];
// en défense : les types d'attaque que tu as déjà lus deux fois, ils n'y reviennent plus
const intentionsEvitees = () => { const L = S && S.luDef; if (!L || !lectureActive()) return []; return Object.keys(L).filter(k => L[k] >= 2).flatMap(k => LECTURE[k] || []); };
const PREF_STYLE = {
  pressing: ['harcelement', 'marquage', 'rapide'], possession: ['lecture', 'surnombre', 'marquage'], bloc: ['blocbas', 'gardienfeu', 'surnombre'],
  feu: ['harcelement', 'rapide', 'appels'], aerien: ['gardienfeu', 'lointaine', 'surnombre'], contre: ['horsjeu', 'rapide', 'appels'], physique: ['marquage', 'blocbas', 'surnombre']
};
function choisirCartesAdv() {
  const att = enAttaque(), cote = att ? 'att' : 'def';
  // combien de cartes : selon la division et la compétition
  const eur = S.comp === 'eur' || S.comp === 'defi' || !!S.boss || (S.comp === 'selection' && S.selKO), d = S.comp === 'ombre' ? 2 : C.div;
  let n = eur ? 2 : d === 1 ? (hasard() < 0.35 ? 2 : 1) : d === 2 ? 1 : (hasard() < 0.6 ? 1 : 0);
  if (S.type && S.type !== 'normal') n = Math.min(n, 1);
  if (S.tuto === 2) n = 1;
  // Pressing haut : ils n'ont pas le temps de poser leur prochaine carte d'attaque
  if (S.pressingAnnule && !att) { n = Math.max(0, n - 1); S.pressingAnnule = false; }
  const pool = Object.keys(CARTES_ADV).filter(k => CARTES_ADV[k].cote === cote && !['star', 'lecture', 'jeudirect'].includes(k));
  const prefs = (PREF_STYLE[S.style] || []).filter(k => CARTES_ADV[k].cote === cote);
  const out = [];
  // s'adapte : tu rejoues le même combo, il sort la Lecture du jeu
  if (att && S.favori && S.favori.n >= 2 && n > 0 && hasard() < 0.7) out.push('lecture');
  if (!att && S.favoriDef && S.favoriDef.n >= 2 && n > 0 && hasard() < 0.6) out.push('jeudirect');
  // mené au score : il prend des risques (son numéro 10) ; devant : il ferme le jeu
  if (!att && n > 0 && !out.length && (S.score.ia < S.score.p || clubPar(S.opp).force >= 0.8) && !S.starAdvJouee && hasard() < 0.45) { out.push('star'); S.starAdvJouee = true; }
  while (out.length < n) { const src = hasard() < 0.65 && prefs.length ? prefs : pool; const k = pick(src); if (!out.includes(k)) out.push(k); }
  return out;
}
const advActif = k => S && S.adv && S.adv.includes(k) && !S.feinteActive;
const poolIntention = () => { const P = poolIntentionBrut(), ev = intentionsEvitees(), Q = P.filter(i => !ev.includes(i)); return Q.length ? Q : P; };
const poolIntentionBrut = () => { const st = S.style; return S.ombre && S.ombre.intentions ? [pickPoids(S.ombre.intentions)] : st === 'possession' ? ['tiki', 'unedeux', 'contre', 'unedeux', 'ct', 'profondeur'] : st === 'aerien' ? ['ct', 'ct', 'debord', 'ct', 'contre', 'jeulong'] : ['unedeux', 'contre', 'solo', 'ct', 'tiki', 'debord', 'percee', 'profondeur', 'retrait']; };
// la famille d'une attaque adverse, et la carte qui la lit
const FAMILLE_ATT = { interception: 'en passes courtes', marquage: 'par les ailes, avec des centres', tacle: 'en dribbles' };
const lectureDe = id => Object.keys(LECTURE).find(k => LECTURE[k].includes(id));
// v80 : la pioche devient un choix. On te montre une carte de plus que la place dans ta main ; tu laisses celle que tu veux
function offrePioche() {
  const place = Math.min(PIOCHE_TF, tailleMain() - S.main.length); if (place <= 0) return null;
  const att = enAttaque(), out = []; let guide = att || S.tf === NB_TF - 1 ? PIOCHE_ORIENTEE : 0;
  for (let k = 0; k < place + 1; k++) {
    if (!S.pioche.length) { S.pioche = melanger(S.defausse); S.defausse = []; if (!S.pioche.length) break; }
    let i = -1;
    if (guide > 0) { guide--; for (let q = S.pioche.length - 1; q >= 0; q--) if (!estConsigne(S.pioche[q].t) && !!TYPES[S.pioche[q].t].att === att) { i = q; break; } }
    out.push(i >= 0 ? S.pioche.splice(i, 1)[0] : S.pioche.pop());
  }
  return { cartes: out, place };
}
function validerPioche(offre, laisseeId) {
  offre.cartes.forEach(c => (c.id === laisseeId ? S.pioche.unshift(c) : S.main.push(c)));
}
// v83 : on choisit les cartes qu'on garde (les autres retournent sous la pioche)
function garderPioche(offre, ids) {
  offre.cartes.forEach(c => (ids.includes(c.id) ? S.main.push(c) : S.pioche.unshift(c)));
}
function preparerTF() {
  if (S.tf >= NB_TF) return finMatch();
  S.actif = S.attente || effetsVides(); S.attente = effetsVides();
  const i = Math.floor(S.tf / 2), f = facteurAdversaire(S.opp), st = S.style;
  S.minute = Math.round(8 + S.tf * 14 + rnd(6));
  S.type = tirerTypeTF(S.tf);
  S.cornerZone = null; S.cornerDef = null; S.cornerCouvert = false; S.geste = null; S.capaActive = null;
  if (enAttaque()) {
    // coup franc : 2 cartes et un combo fixe, il ne profite pas des fiches ni des grosses combinaisons ;
    // son mur suit donc la difficulté moins vite (f^0,65 au lieu de f : en Ligue 1, une vraie occasion, un but avec une bonne Frappe), sinon il devient impossible en Ligue 1
    let m = (85 + i * 15 + rnd(17) - 8) * (S.type === 'cf' ? Math.pow(f, 0.65) * 0.85 : f);
    if (st === 'bloc') m *= 1.1; if (st === 'contre') m *= 0.9;
    S.cible = Math.round(m); S.intention = null;
    // v80 : on devine déjà comment ils attaqueront ensuite (annoncé à la pioche, juste 7 fois sur 10)
    S.intentionSuivante = pick(poolIntention());
  } else {
    S.intention = S.intentionSuivante && (arbreActif('m2') || hasard() < 0.7) ? S.intentionSuivante : pick(poolIntention()); S.intentionSuivante = null;
    let m = (100 - i * 10 + rnd(17) - 8) * f;
    if (st === 'feu') m *= 1.1; if (st === 'bloc') m *= 0.9; if (st === 'contre') m *= 1.15;
    S.cible = Math.round(m);
  }
  // v75 : les moments du match, les traits et les nouvelles combinaisons rendent les cartes plus fortes quand on les joue bien ;
  // en échange, murs et attaques adverses montent un peu (mesuré sur 300 matchs : on retrouve les taux de la v74)
  if (!S.auto && !S.tuto && S.comp !== 'direct') S.cible = Math.round(S.cible * (enAttaque() ? 1.05 : 1.06));
  // v88 : les gestes (+2 quand la situation leur va) rendent les cartes un peu plus fortes : murs et attaques recalés d'autant
  if (!S.auto && !S.tuto && S.comp !== 'direct') S.cible = Math.round(S.cible * (enAttaque() ? GESTE_MUR : GESTE_ATT));
  if (!S.tuto && S.comp !== 'direct' && S.comp !== 'defi') { const d = Math.min(3, Math.max(1, C.div || 3)); S.cible = Math.round(S.cible * (enAttaque() ? MUR_DIV[d] : ATT_DIV[d])); }
  // v84 : l'Europe (et les matchs à élimination de la sélection) avait perdu ses multiplicateurs à la refonte v80 : murs et attaques recalés
  if (!S.tuto && (S.comp === 'eur' || (S.comp === 'selection' && S.selKO))) S.cible = Math.round(S.cible * (enAttaque() ? EUR_MUR : EUR_ATT));
  if (S.actif.cible !== 1) S.cible = Math.round(S.cible * S.actif.cible);
  if (S.rougeAdv) S.cible = Math.round(S.cible * 0.85);
  S.adv = S.type === 'penalty' || S.tuto === 1 || S.comp === 'direct' ? [] : choisirCartesAdv();
  S.advAnnulee = null;
  if (aStar('anticipe') && S.adv.length) { const mi = S.tf < NB_TF / 2 ? 1 : 2; S.strat = S.strat || {}; if (!S.strat[mi]) { S.strat[mi] = true; S.advAnnulee = S.adv.shift(); } }
  S.lu = enAttaque() && S.adv ? gesteLu() : null;
  if (S.lu) { S.adv.push('lu'); CARTES_ADV.lu.txt = `Ils attendent ton geste « ${nomCle(S.lu)} » : −40 %`; }
  S.adv.forEach(k => { if (CARTES_ADV[k].cible) S.cible = Math.round(S.cible * CARTES_ADV[k].cible); });
  fixerFourchette();
  S.sel = []; S.phase = 'choix'; S.res = null; S.modeChange = false;
  if (S.tf === NB_TF / 2) piocher();
  if (typeof afficherMatch === 'function' && !S.auto) afficherMatch();
}
// =====================================================================
// MOMENTS DU MATCH : la même carte ne vaut pas pareil à la 8e et à la 85e minute.
// Contre-attaque après une défense réussie, score en 2e mi-temps, gabarit et style adverses.
// =====================================================================
const MOMENTS = [
  { id: 'debut', court: 'début', ic: 'sablier', txt: 'Début de match : Passes +2', chip: 'Début : Passes +2', types: { passe: 2 }, actif: () => S.tf === 0 },
  { id: 'contre', court: 'contre', ic: 'eclair', get txt() { return `Contre-attaque : Courses +${arbreActif('c2') ? 8 : 4}`; }, get chip() { return `Contre : Courses +${arbreActif('c2') ? 8 : 4}`; }, get types() { return { course: arbreActif('c2') ? 8 : 4 }; }, actif: () => enAttaque() && !!S.contreDispo },
  { id: 'mene', court: 'mené', ic: 'feu', txt: 'Mené en 2e mi-temps : Frappes +4', chip: 'Mené : Frappes +4', types: { frappe: 4 }, actif: () => S.tf >= NB_TF / 2 && S.score.p < S.score.ia },
  { id: 'devant', court: 'on tient', ic: 'bouclier', txt: 'Devant en 2e mi-temps : Marquages +3', chip: 'Devant : Marquages +3', types: { marquage: 3 }, actif: () => S.tf >= NB_TF / 2 && S.score.p > S.score.ia },
  { id: 'lourds', court: 'défense lourde', ic: 'dribble', txt: 'Défense lourde en face : Dribbles +3', chip: 'Lourds : Dribbles +3', types: { dribble: 3 }, actif: () => S.style === 'physique' },
  { id: 'gabarit', court: 'petits gabarits', ic: 'tete', txt: 'Petits gabarits en face : Têtes +3', chip: 'Petits : Têtes +3', types: { tete: 3 }, actif: () => S.style === 'possession' },
  { id: 'airs', court: 'jeu aérien', ic: 'tete', txt: 'Ils dominent dans les airs : Têtes −3', chip: 'Grands : Têtes −3', types: { tete: -3 }, actif: () => S.style === 'aerien' }
];
// v80 : la météo et la pelouse sont des moments comme les autres (même pastille, même détail)
function momentsMeteo() {
  const out = [], M = S && METEOS[S.meteo];
  if (M && Object.keys(M.mod).length) out.push({ id: 'meteo', court: M.nom.toLowerCase(), ic: M.ic, txt: `${M.nom} : ${M.txt}`, chip: `${M.nom.split(' ')[0]} : ${Object.entries(M.mod).map(([t, b]) => `${TYPES[t].nom}s ${b > 0 ? '+' : ''}${b}`).join(', ')}`, types: M.mod });
  const pel = S && S.dom && !S.tuto && !estAmical() ? niveauInfra('pelouse') : 0;
  if (pel) { const T = {}; Object.keys(TYPES).filter(t => !estConsigne(t)).forEach(t => (T[t] = pel)); out.push({ id: 'pelouse', court: 'pelouse', ic: 'pousse', txt: `Ta pelouse : toutes tes cartes +${pel} à domicile`, chip: `Pelouse : cartes +${pel}`, types: T }); }
  return out;
}
const momentsActifs = () => (S && !S.tuto && S.comp !== 'direct' && !S.auto && debloque('moments') ? MOMENTS.filter(m => m.actif()) : []);
// tous les effets de situation qui changent la valeur des cartes : moments, météo, pelouse (la météo vaut aussi en match simulé)
const effetsSituation = () => (S ? (S.tuto || !debloque('moments') ? [] : momentsMeteo()).concat(momentsActifs()) : []);
// ceux qui concernent le côté qui joue (attaque ou défense), pour les afficher
const momentsDuCote = att => effetsSituation().filter(m => Object.keys(m.types).some(t => !!TYPES[t].att === att && m.types[t]));
function compteTypes(cartes) {
  const n = {};
  cartes.forEach(c => { const sp = c.sp && SPECIAUX[c.t].compte; if (sp) Object.entries(sp).forEach(([t, q]) => (n[t] = (n[t] || 0) + q)); else n[c.t] = (n[c.t] || 0) + 1; });
  return n;
}
// valeur d'une carte dans ce temps fort : météo, stars, cartes adverses, lecture...
function valeurEnMatch(c, att, n, cartes) {
    let v = c.val; const notes = [];
    // le moment du match (contre-attaque, score, minute, gabarit adverse)
    effetsSituation().forEach(m => { const b = m.types[c.t]; if (b) { v = Math.max(0, v + b); notes.push(`${m.court} ${b > 0 ? '+' : ''}${b}`); } });
    // le trait du joueur (renard, flèche, métronome...)
    const tr = bonusTrait(c, att, n, cartes); if (tr.b) { v = Math.max(0, v + tr.b); notes.push(tr.note); }
    // v88 : le geste de la carte, quand la situation lui va
    const G = !S.tuto && infoGeste(c); if (G && G.si(n, att)) { v += BONUS_GESTE; notes.push(`${G.nom} +${BONUS_GESTE}`); }
    // v91 : l'arbre de l'entraîneur
    const ar = bonusArbre(c, att); if (ar.b) { v += ar.b; notes.push(...ar.notes); }
    if (att && S.type === 'corner' && (S.cornerZone || !cornerInteractif()) && zoneCorner().types.includes(c.t)) { v *= 2; notes.push('corner ×2'); }
    if (c.t === 'gardien' && c.sp && SPECIAUX.gardien.double) { v *= 2; notes.push('×2'); }
    if (!att && ((LECTURE[c.t] && LECTURE[c.t].includes(S.intention)) || (c.sp && SPECIAUX[c.t].lectureTout))) { v *= 2; notes.push('lecture ×2'); }
    if ((S.diminues || []).includes(c.ji)) { v = Math.max(0, v - 3); notes.push('blessé −3'); }
    else if ((S.touches || []).includes(c.ji)) { v = Math.max(0, v - 2); notes.push('touché −2'); }
    if (advActif('horsjeu') && c.t === 'course') { v = 0; notes.push('hors-jeu'); }
    if (advActif('blocbas') && c.t === 'dribble') { v = Math.max(0, v - 4); notes.push('bloc bas −4'); }
    if (advActif('blocbas') && c.t === 'frappe') { v += 3; notes.push('bloc bas +3'); }
    if (advActif('appels') && c.t === 'marquage') { v = 0; notes.push('appels'); }
    if (advActif('lointaine') && c.t === 'gardien') { v *= 2; notes.push('frappe de loin ×2'); }
    if (att && S.lu && !S.aveugle && advActif('lu') && cleGeste(c) === S.lu && !(c.t === 'passe' && arbreActif('p2'))) { v = Math.round(v * LU_MALUS); notes.push('attendu −40 %'); }
    return { c, v, notes };
}
function calcul(cartes) {
  const att = enAttaque();
  const valides = cartes.filter(c => TYPES[c.t].att === att);
  S.feinteActive = cartes.some(c => c.t === 'feinte');
  const n = compteTypes(valides);
  let combo;
  // la meilleure combinaison réalisée, fiche comprise
  combo = (att ? COMBOS_ATT : COMBOS_DEF).filter(k => comboRealise(k, n, valides.length)).sort((a, b) => multEffectif(b) - multEffectif(a))[0] || (att ? COMBOS_ATT[COMBOS_ATT.length - 1] : COMBOS_DEF[COMBOS_DEF.length - 1]);
  const pts = valides.map(c => valeurEnMatch(c, att, n, valides));
  if (att && S.type === 'cf') combo = { id: 'cf', nom: 'Coup franc', mult: 3 };
  // v80 : plus de fiches tactiques, une combinaison vaut son multiplicateur
  const niv = 1;
  let mult = combo.mult; const bonusMult = [];
  if (advActif('marquage') && pts.length) { const best = pts.reduce((a, b) => (b.v > a.v ? b : a)); best.v = Math.floor(best.v / 2); best.notes.push('marquée ÷2'); }
  if (att && advActif('lecture') && S.favori && combo.id === S.favori.id && combo.mult > 1) { mult -= 1; bonusMult.push('Lecture du jeu −1'); }
  if (!att && advActif('jeudirect') && S.favoriDef && combo.id === S.favoriDef.id && combo.mult > 1) { mult = Math.max(1, mult - 1); bonusMult.push('Jeu direct −1'); }
  if (!att && advActif('surnombre') && valides.length) { mult = Math.max(1, mult - 0.5); bonusMult.push('Surnombre −0,5'); }
  if (S.feinteActive && S.adv && S.adv.length) bonusMult.push('Feinte : cartes adverses annulées');
  if (att && S.type === 'eclair') { const ce = S.capaActive === 'c3'; mult += ce ? 1.5 : 1; bonusMult.push(ce ? 'Contre éclair +1,5' : 'Éclair +1'); }
  if (att && S.capaActive === 'p3' && (n.passe || 0) >= 2) { mult += 1.5; bonusMult.push('Tiki-taka +1,5'); }
  if (att && valides.length && surprendCombo(combo)) { mult += SURPRISE; bonusMult.push('Surprise +0,25'); }
  // contre-pieds de style : le Tiki-taka use les équipes qui pressent, le Verrou étouffe les contres
  if (att && combo.id === 'tiki' && ['pressing', 'possession', 'feu'].includes(S.style)) { mult += 1; bonusMult.push('Tiki-taka face au pressing +1'); }
  if (!att && combo.id === 'verrou' && ['contre', 'feu', 'physique'].includes(S.style)) { mult += 1; bonusMult.push('Verrou face aux contres +1'); }
  if (att && S.type === 'cf' && valides.some(c => c.t === 'frappe')) { mult += 1; bonusMult.push('Tireur +1'); }
  let plus = 0;
  if (S.forme && S.tf <= 1 && valides.length) { plus += S.forme; bonusMult.push(`Forme +${S.forme}`); }
  // v80 : plus de jeu collectif (lignes D-M-A) ni de couleurs (Trio, Carton plein)
  const couleur = null;
  const consignes = cartes.filter(c => estConsigne(c.t));
  if (consignes.some(c => c.t === 'grinta') && valides.length && S.score.p <= S.score.ia) { mult += 1; bonusMult.push('Grinta +1'); }
  if (consignes.some(c => c.t === 'genie') && pts.length) { const best = pts.reduce((a, b) => (b.v > a.v ? b : a)); best.v *= 2; best.notes.push('génie ×2'); }
  let somme = pts.reduce((s, p) => s + p.v, 0) + (valides.length ? plus : 0);
  let total = valides.length ? Math.round(somme * mult) : 0;
  if (S.actif && S.actif.mult !== 1 && valides.length) { total = Math.round(total * S.actif.mult); bonusMult.push(`Contre-pied ×${fmt(S.actif.mult)}`); }
  if (att && S.type === 'corner' && S.cornerCouvert && valides.length) { total = Math.round(total * 0.75); bonusMult.push('Zone attendue −25 %'); }
  const futur = consignes.map(c => c.t).filter(t => ['contrepied', 'pressing', 'appel', 'relance'].includes(t));
  return { pts, combo, niv, plus, mult, bonusMult, somme, total, valides, couleur, consignes, futur };
}
// Ce que la main permet : combinaisons et couleurs atteignables, avec les cartes à jouer
function possibilites() {
  const att = enAttaque(), max = maxJouees();
  const utiles = S.main.filter(c => TYPES[c.t].att === att).sort((a, b) => b.val - a.val);
  const out = [];
  const completer = sel => { for (const c of utiles) { if (sel.length >= max) break; if (!sel.includes(c)) sel.push(c); } return sel; };
  if (att && S.type !== 'cf') {
    COMBOS_ATT.filter(k => k.id !== 'simple').forEach(k => {
      const sel = [];
      const ok = Object.entries(k.req).every(([t, q]) => { const l = utiles.filter(c => c.t === t).slice(0, q); sel.push(...l); return l.length >= q; });
      if (ok && sel.length <= max) out.push({ type: 'combo', id: k.id, lib: `${k.nom} ×${fmt(multEffectif(k))}`, sel });
    });
  }
  if (!att) {
    COMBOS_DEF.filter(k => !k.repli).forEach(k => {
      const sel = [];
      const ok = Object.entries(k.req).every(([t, q]) => { const l = utiles.filter(c => c.t === t).slice(0, q); sel.push(...l); return l.length >= q; });
      if (ok && k.autres) sel.push(...utiles.filter(c => !sel.includes(c)).slice(0, k.autres));
      if (ok && comboRealise(k, compteTypes(sel), sel.length) && sel.length <= max) out.push({ type: 'combo', id: k.id, lib: `${k.nom} ×${fmt(multEffectif(k))}`, sel });
    });
  }
  out.forEach(o => (o.total = calcul(o.sel).total));
  S.feinteActive = false;
  return out.sort((a, b) => b.total - a.total).slice(0, 4);
}
// Indice : une piste, jamais la solution. Sans sélection, on dit seulement combien de combinaisons
// la main cache. Avec une sélection, on signale la combinaison à une carte près, si cette carte est en main.
function indice() {
  if (!reglages().indices) return '';
  const att = enAttaque(), max = maxJouees(), sel = S.sel;
  const main = S.main.filter(c => TYPES[c.t].att === att && !sel.includes(c));
  if (!nbActions(sel)) {
    const n = possibilites().length;
    return n ? `Ta main cache ${n} combinaison${n > 1 ? 's' : ''}` : 'Pas de combinaison : tes meilleures cartes';
  }
  if (nbActions(sel) >= max) return '';
  const r = calcul(sel), compte = {};
  sel.forEach(c => { const sp = c.sp && SPECIAUX[c.t].compte; Object.entries(sp || { [c.t]: 1 }).forEach(([t, q]) => (compte[t] = (compte[t] || 0) + q)); });
  if (att) {
    const proches = COMBOS_ATT.filter(k => k.mult > (r.combo ? r.combo.mult : 1) && k.id !== 'simple').map(k => {
      const manque = Object.entries(k.req).flatMap(([t, q]) => Array(Math.max(0, q - (compte[t] || 0))).fill(t));
      const deja = Object.keys(k.req).some(t => compte[t]);
      return { k, manque, deja };
    }).filter(o => o.deja && o.manque.length === 1 && nbActions(sel) + 1 <= max && main.some(c => c.t === o.manque[0]));
    if (proches.length) { const o = proches.sort((a, b) => b.k.mult - a.k.mult)[0], t = o.manque[0], fc = ['passe', 'frappe', 'course', 'tete'].includes(t), fk = ['contre', 'percee', 'unedeux'].includes(o.k.id); return `Encore ${fc ? 'une' : 'un'} ${TYPES[t].nom} et ça devient ${fk ? 'une' : 'un'} ${o.k.nom}`; }
  } else if (r.combo) {
    // défense : la combinaison à une carte près (deux pour la Muraille), si ces cartes sont en main
    const art = t => (t === 'interception' ? 'une' : 'un'), nomT = t => TYPES[t].nom;
    const proches = COMBOS_DEF.filter(k => !k.repli && multEffectif(k) > multEffectif(r.combo)).map(k => {
      const manque = Object.entries(k.req).flatMap(([t, q]) => Array(Math.max(0, q - (compte[t] || 0))).fill(t));
      const enTrop = k.autres ? Math.max(0, k.autres - (r.valides.length - Object.entries(k.req).reduce((a, [t, q]) => a + Math.min(q, compte[t] || 0), 0))) : 0;
      return { k, manque, enTrop };
    }).filter(o => { const tot = o.manque.length + o.enTrop; return tot >= 1 && tot <= (o.k.autres ? 2 : 1) && nbActions(sel) + tot <= max && o.manque.every(t => main.some(c => c.t === t)) && main.filter(c => !o.manque.includes(c.t)).length >= o.enTrop; });
    if (proches.length) {
      const nb = o => o.manque.length + o.enTrop;
      const o = proches.sort((a, b) => nb(a) - nb(b) || multEffectif(b.k) - multEffectif(a.k))[0], m = o.manque.map(t => `${art(t)} ${nomT(t)}`);
      if (o.enTrop) m.push(o.enTrop === 1 ? 'un défenseur' : `${o.enTrop} défenseurs`);
      return `Encore ${m.join(' et ')} : ${o.k.nom} ×${fmt(multEffectif(o.k))}`;
    }
  }
  return '';
}
function valeurCoup(r) {
  const ratio = r.total / S.cible, seuil = enAttaque() ? seuilBut() : 1;
  let v = (ratio >= seuil ? 2000 : ratio >= 0.7 ? 900 + ratio * 400 : ratio * 800);
  const futur = { contrepied: 0.5, pressing: 0.25, appel: 0.2, relance: 0.15 };
  r.futur.forEach(t => (v += futur[t] * 900));
  return v;
}
function meilleurCoup(brut) {
  const att = enAttaque(), m = S.main.filter(c => TYPES[c.t].att === att || estConsigne(c.t)), n = m.length, max = maxJouees();
  let best = [], bt = -1, btot = 0;
  for (let mask = 1; mask < (1 << n); mask++) {
    const sel = m.filter((_, i) => mask & (1 << i));
    if (nbActions(sel) > max || sel.length - nbActions(sel) > 1) continue;
    const r = calcul(sel), v = brut ? r.total : valeurCoup(r);
    if (v > bt) { bt = v; best = sel; btot = r.total; }
  }
  return { sel: best, total: btot };
}
// mur approximatif (niveau Normal) : on annonce une fourchette, la vraie valeur est quelque part dedans
function fixerFourchette() {
  S.fourchette = null;
  if (S.tuto || S.comp === 'direct' || (reglages().difficulte === 'facile' && S.comp !== 'defi')) return;
  const w = Math.max(6, Math.round(S.cible * 0.2)), off = rnd(w + 1);
  S.fourchette = [S.cible - off, S.cible - off + w];
}
const refCible = () => (S.fourchette ? (S.fourchette[0] + S.fourchette[1]) / 2 : S.cible);
function seuilBut() { return aStar('buteur') ? 0.85 : 1; }
function issue(r) {
  const ratio = r.total / S.cible;
  if (enAttaque()) return ratio >= seuilBut() ? 'but' : ratio >= 0.7 ? 'occasion' : 'rate';
  return ratio >= 1 ? 'stoppe' : ratio >= 0.7 ? 'tirAdverse' : 'butAdverse';
}
function buteurDe(r) {
  const att = r.valides.filter(c => TYPES[c.t].att);
  // Centre-Tête : c'est la tête qui marque, même si le centre vient d'une Frappe enroulée
  // coup franc : le spécialiste des coups de pied arrêtés le tire, s'il est dans l'action
  const cpa = S && S.type === 'cf' && att.find(c => traitDe(C.effectif[c.ji]) === 'cpa');
  const pref = cpa || (r.combo && r.combo.id === 'ct' && att.find(c => c.t === 'tete')) || att.find(c => c.t === 'frappe' || c.t === 'tete') || att.sort((a, b) => b.val - a.val)[0];
  return pref ? pref.ji : 10;
}
function finTempsFort(type, r, tir) {
  disciplineTF(type, r);
  // mémorise le combo favori du joueur (l'adversaire s'adapte)
  if (r && r.combo && r.valides && r.valides.length && TYPES[r.valides[0].t].att && r.combo.mult > 1 && r.combo.id !== 'cf') {
    S.combos = S.combos || {}; S.combos[r.combo.id] = (S.combos[r.combo.id] || 0) + 1;
    const [id, n] = Object.entries(S.combos).sort((a, b) => b[1] - a[1])[0]; S.favori = { id, n };
  }
  if (r && r.combo && r.valides && r.valides.length && !TYPES[r.valides[0].t].att && r.combo.mult > 1) {
    S.combosDef = S.combosDef || {}; S.combosDef[r.combo.id] = (S.combosDef[r.combo.id] || 0) + 1;
    const [id, n] = Object.entries(S.combosDef).sort((a, b) => b[1] - a[1])[0]; S.favoriDef = { id, n };
  }
  // v91 : les défenseurs en quête comptent leurs attaques stoppées
  if (type === 'stoppe' && r && r.valides) [...new Set(r.valides.filter(c => !TYPES[c.t].att).map(c => c.ji))].forEach(ji => avancerQuete(ji, 'stop', 1));
  // v87 : ce que l'adversaire retient de ton jeu
  if (r && r.valides && r.valides.length && TYPES[r.valides[0].t].att) { S.hab = S.hab || {}; S.habT = S.habT || {}; r.valides.forEach(c => { const f = cleGeste(c); if (f) { S.hab[f] = (S.hab[f] || 0) + 1; S.habT[f] = S.tf; } }); }
  if (r && r.valides && r.valides.length && !TYPES[r.valides[0].t].att && S.intention) { const k = lectureDe(S.intention); if (k && r.valides.some(c => c.t === k)) { S.luDef = S.luDef || {}; S.luDef[k] = (S.luDef[k] || 0) + 1; } }
  // une défense réussie lance la contre-attaque : au temps fort suivant, les Courses valent plus
  S.contreDispo = !enAttaque() && (type === 'stoppe' || (type === 'tirAdverse' && !!tir && !tir.marque));
  // statistiques pour le défi et les objectifs
  if (r && r.couleur) { S.stats.trios++; if (r.couleur.n === 4) S.stats.cartons++; }
  const reussi = type === 'but' || type === 'stoppe' || (type === 'occasion' && tir && tir.marque) || (type === 'tirAdverse' && tir && !tir.marque);
  if (reussi && r && r.consignes && r.consignes.length) S.stats.consigneUtile = true;
  // met à jour le score selon l'issue
  let marque = '';
  if (type === 'but' || (type === 'occasion' && tir && tir.marque)) { S.score.p++; marque = 'p'; const bj = buteurDe(r); S.buteurs.push(bj); avancerQuete(bj, r && r.valides.some(c => c.ji === bj && c.t === 'tete') ? 'tete' : 'buts', 1); if (r && r.combo) S.stats.butsCombos.push(r.combo.id); if (S.tf < NB_TF / 2) S.stats.but1mt = true; }
  if (type === 'butAdverse' || (type === 'tirAdverse' && tir && tir.marque)) { S.score.ia++; marque = 'ia'; }
  if (type === 'stoppe' || (type === 'tirAdverse' && tir && !tir.marque)) S.stats.arrets++;
  // frise du match (résumé de fin de match)
  S.frise = S.frise || [];
  S.frise.push({ att: enAttaque(), sp: S.type || 'normal', issue: type, marque, tir: tir ? !!tir.marque : null, combo: r && r.combo && r.valides && r.valides.length ? r.combo.nom : '', min: S.minute, ji: r && r.valides && r.valides.length ? r.valides.map(c => c.ji) : [] });
  return marque;
}
function retirerJouees(sel) { sel.forEach(c => { S.main = S.main.filter(x => x.id !== c.id); S.defausse.push(c); }); }

