// =====================================================================
// CARTON PLEIN · données : styles, cartes, couleurs, combinaisons, stars
// =====================================================================
// ---------- Clubs (noms réels, écussons originaux, couleurs indicatives) ----------
const STYLES = {
  pressing: { nom: 'Pressing haut', txt: 'Ils jouent souvent Harcèlement et Marquage individuel' },
  possession: { nom: 'Possession', txt: 'Ils attaquent surtout à base de Passes' },
  bloc: { nom: 'Bloc compact', txt: 'Leur mur +10 %, leurs attaques −10 %' },
  feu: { nom: 'Ambiance bouillante', txt: 'Leurs attaques +10 %' },
  aerien: { nom: 'Jeu aérien', txt: 'Ils attaquent surtout en Centre-Tête' },
  contre: { nom: 'Contre-attaque', txt: 'Leurs attaques +15 %, leur mur −10 %' },
  physique: { nom: 'Impact physique', txt: 'Ils jouent souvent Marquage individuel et Bloc bas' }
};
const CLUBS = []; // rempli par monde/clubs.js
const nomDiv = (d, p) => PAYS[p || (C && C.pays) || 'fr'].divs[d];
let CLUB_MAP = null;
const clubPar = id => (CLUB_MAP || (CLUB_MAP = new Map(CLUBS.map(c => [c.id, c])))).get(id) || (typeof NATIONS_MAP !== 'undefined' ? NATIONS_MAP[id] : undefined);

// ---------- Cartes ----------
const TYPES = {
  passe: { nom: 'Passe', base: 7, att: true },
  course: { nom: 'Course', base: 9, att: true },
  dribble: { nom: 'Dribble', base: 9, att: true },
  centre: { nom: 'Centre', base: 8, att: true },
  frappe: { nom: 'Frappe', base: 12, att: true },
  tete: { nom: 'Tête', base: 12, att: true },
  tacle: { nom: 'Tacle', base: 9, att: false },
  marquage: { nom: 'Marquage', base: 8, att: false },
  interception: { nom: 'Interception', base: 8, att: false },
  gardien: { nom: 'Gardien', base: 14, att: false },
  // Consignes : 0 point, jouables en attaque comme en défense, elles prennent une place dans l'action
  contrepied: { nom: 'Contre-pied', base: 0, att: null, consigne: true, txt: 'Ton prochain temps fort ×1,5' },
  pressing: { nom: 'Pressing haut', base: 0, att: null, consigne: true, txt: 'Leur attaque −25 %, sans carte' },
  appel: { nom: 'Appel de balle', base: 0, att: null, consigne: true, txt: '+1 carte au prochain temps fort' },
  relance: { nom: 'Relance rapide', base: 0, att: null, consigne: true, txt: 'Pioche 2 cartes tout de suite' },
  genie: { nom: 'Coup de génie', base: 0, att: null, consigne: true, txt: 'Ta meilleure carte compte double' },
  grinta: { nom: 'Grinta', base: 0, att: null, consigne: true, txt: '+1 combo si tu n’es pas devant' },
  feinte: { nom: 'Feinte', base: 0, att: null, consigne: true, txt: 'Annule leurs cartes de l’action' }
};
const estConsigne = t => !!(TYPES[t] && TYPES[t].consigne);
const CONSIGNES = Object.keys(TYPES).filter(estConsigne);
// Couleurs des joueurs : 3 cartes de la même couleur dans une action = Trio, 4 = Carton plein
const COULEURS = {
  rouge: { nom: 'Puissance', hex: '#e8413c' },
  bleu: { nom: 'Technique', hex: '#2f7de1' },
  vert: { nom: 'Vitesse', hex: '#1fae5b' },
  jaune: { nom: 'Mental', hex: '#f2b400' }
};
const RARETES = {
  commune: { nom: 'Commune', bonus: 0, max: 3, prix: 15 },
  rare: { nom: 'Rare', bonus: 2, max: 4, prix: 25 },
  epique: { nom: 'Épique', bonus: 4, max: 5, prix: 40 },
  legendaire: { nom: 'Légendaire', bonus: 7, max: 5, prix: 60 }
};
const SPECIAUX = {
  passe: { nom: 'Passe laser', txt: 'Compte comme 2 Passes', compte: { passe: 2 } },
  frappe: { nom: 'Frappe enroulée', txt: 'Compte aussi comme un Centre', compte: { frappe: 1, centre: 1 } },
  dribble: { nom: 'Roulette', txt: 'Compte comme 2 Dribbles', compte: { dribble: 2 } },
  tete: { nom: 'Retournée', txt: 'Compte aussi comme une Frappe', compte: { tete: 1, frappe: 1 } },
  gardien: { nom: 'Arrêt miracle', txt: 'Compte toujours double', double: true },
  tacle: { nom: 'Tacle parfait', txt: 'Bonne lecture contre toutes les attaques', lectureTout: true },
  course: { nom: 'Fusée', txt: '+5 points', plus: 5 },
  centre: { nom: 'Centre millimétré', txt: '+5 points', plus: 5 },
  marquage: { nom: 'Ombre', txt: 'Bonne lecture contre toutes les attaques', lectureTout: true },
  interception: { nom: 'Radar', txt: 'Bonne lecture contre toutes les attaques', lectureTout: true }
};
// Effectif de départ : poste, ligne, cartes apportées
const GABARIT = [
  { p: 'Gardien', l: 'DEF', c: ['gardien', 'gardien'], k: 'jaune' },
  { p: 'Défenseur', l: 'DEF', c: ['tacle', 'marquage'], k: 'rouge' }, { p: 'Défenseur', l: 'DEF', c: ['tacle', 'interception'], k: 'rouge' },
  { p: 'Latéral', l: 'DEF', c: ['tacle', 'course'], k: 'vert' }, { p: 'Latéral', l: 'DEF', c: ['marquage', 'centre'], k: 'bleu' },
  { p: 'Milieu', l: 'MIL', c: ['passe', 'interception', 'passe'], k: 'jaune' }, { p: 'Milieu', l: 'MIL', c: ['passe', 'passe'], k: 'bleu' }, { p: 'Meneur', l: 'MIL', c: ['passe', 'frappe'], k: 'bleu' },
  { p: 'Ailier', l: 'ATT', c: ['dribble', 'course', 'centre'], k: 'vert' }, { p: 'Ailier', l: 'ATT', c: ['dribble', 'course'], k: 'vert' }, { p: 'Buteur', l: 'ATT', c: ['frappe', 'tete'], k: 'rouge' }
];
const NOM_LIGNE = { DEF: 'Défense', MIL: 'Milieu', ATT: 'Attaque' };
const couleurCarte = c => (C.effectif[c.ji] && C.effectif[c.ji].k) || 'bleu';

// ---------- Combinaisons ----------
const COMBOS_ATT = [
  { id: 'tiki', nom: 'Tiki-taka', mult: 4, req: { passe: 4 }, txt: '4 Passes · +1 face au pressing', ics: ['passe', 'passe', 'passe', 'passe'] },
  { id: 'ct', nom: 'Centre-Tête', mult: 3, req: { centre: 1, tete: 1 }, txt: 'Centre + Tête', ics: ['centre', 'tete'] },
  { id: 'solo', nom: 'Solo', mult: 2.5, req: { dribble: 2, frappe: 1 }, txt: '2 Dribbles + Frappe', ics: ['dribble', 'dribble', 'frappe'] },
  { id: 'contre', nom: 'Contre-attaque', mult: 2, req: { passe: 1, course: 1, frappe: 1 }, txt: 'Passe + Course + Frappe', ics: ['passe', 'course', 'frappe'] },
  { id: 'jeulong', nom: 'Jeu long', mult: 2.25, req: { passe: 1, course: 1, centre: 1 }, txt: 'Passe + Course + Centre', ics: ['passe', 'course', 'centre'] },
  { id: 'debord', nom: 'Débordement', mult: 2, req: { course: 1, centre: 1 }, txt: 'Course + Centre', ics: ['course', 'centre'] },
  { id: 'retrait', nom: 'Centre en retrait', mult: 2, req: { centre: 1, frappe: 1 }, txt: 'Centre + Frappe', ics: ['centre', 'frappe'] },
  { id: 'profondeur', nom: 'Jeu en profondeur', mult: 1.75, req: { passe: 1, course: 1 }, txt: 'Passe + Course', ics: ['passe', 'course'] },
  { id: 'percee', nom: 'Percée', mult: 1.75, req: { dribble: 1, frappe: 1 }, txt: 'Dribble + Frappe', ics: ['dribble', 'frappe'] },
  { id: 'unedeux', nom: 'Une-deux', mult: 1.5, req: { passe: 2 }, txt: '2 Passes', ics: ['passe', 'passe'] },
  { id: 'simple', nom: 'Action simple', mult: 1, req: {}, txt: 'N’importe quelles cartes', ics: ['ballon'] }
];
// Défense : comme en attaque, chaque combinaison demande des cartes précises.
// Bloc et Intervention sont les solutions de repli : elles ne s'améliorent pas.
const COMBOS_DEF = [
  { id: 'muraille', nom: 'Muraille', mult: 2.25, req: { gardien: 1 }, autres: 3, txt: 'Gardien + 3 défenseurs', ics: ['gardien', 'tacle', 'marquage', 'interception'] },
  { id: 'verrou', nom: 'Verrou', mult: 2.25, req: { marquage: 1, tacle: 1, interception: 1 }, txt: 'Marquage + Tacle + Interception · +1 face aux contres', ics: ['marquage', 'tacle', 'interception'] },
  { id: 'recup', nom: 'Récupération', mult: 1.75, req: { interception: 1, tacle: 1 }, txt: 'Interception + Tacle', ics: ['interception', 'tacle'] },
  { id: 'sortie', nom: 'Sortie du gardien', mult: 1.5, req: { gardien: 1, interception: 1 }, txt: 'Gardien + Interception', ics: ['gardien', 'interception'] },
  { id: 'serre', nom: 'Marquage serré', mult: 1.5, req: { marquage: 1, tacle: 1 }, txt: 'Marquage + Tacle', ics: ['marquage', 'tacle'] },
  { id: 'zone', nom: 'Défense de zone', mult: 1.5, req: { marquage: 1, interception: 1 }, txt: 'Marquage + Interception', ics: ['marquage', 'interception'] },
  { id: 'adeux', nom: 'Prise à deux', mult: 1.5, req: { tacle: 2 }, txt: '2 Tacles', ics: ['tacle', 'tacle'] },
  { id: 'bloc', nom: 'Bloc', mult: 1.25, req: {}, min: 2, repli: true, txt: '2 cartes de défense quelconques', ics: ['tacle', 'interception'] },
  { id: 'intervention', nom: 'Intervention', mult: 1, req: {}, min: 1, repli: true, txt: '1 carte de défense', ics: ['tacle'] }
];
COMBOS_ATT.find(k => k.id === 'simple').repli = true;
// une combinaison est-elle réalisée par ces cartes ?
function comboRealise(k, n, nb) {
  if (nb < (k.min || 1)) return false;
  if (!Object.entries(k.req).every(([t, q]) => (n[t] || 0) >= q)) return false;
  if (k.autres) { const hors = nb - Object.values(k.req).reduce((a, b) => a + b, 0); if (hors < k.autres) return false; }
  return true;
}
// fiches tactiques : niveau 5 au plus, prix qui monte de moitié à chaque niveau, pas de fiche pour les replis
const NIV_MAX = 5;
const prixNiveau = niv => Math.round(60 * Math.pow(1.5, niv - 1) / 5) * 5;
const ficheAmeliorable = k => !k.repli && k.id !== 'cf';
// combinaisons dont la fiche peut encore monter
const fichesOuvertes = () => tousCombos().filter(k => ficheAmeliorable(k) && ((C.niveaux[k.id] || 1) < NIV_MAX));
function monterFiche(id) { const k = comboPar(id); if (!k || !ficheAmeliorable(k)) return false; const n = C.niveaux[id] || 1; if (n >= NIV_MAX) return false; C.niveaux[id] = n + 1; return true; }
const multEffectif = k => k.mult; // v80 : plus de fiches tactiques
const LECTURE = { interception: ['tiki', 'unedeux', 'contre', 'profondeur', 'jeulong'], marquage: ['ct', 'debord', 'retrait'], tacle: ['solo', 'percee'] };
const tousCombos = () => COMBOS_ATT.concat(COMBOS_DEF);
const comboPar = id => tousCombos().find(k => k.id === id);

// ---------- Stars et staff ----------
const STARS = [
  { id: 'capitaine', nom: 'Le Capitaine', r: 'commune', txt: '×2 sur tes actions quand tu es mené' },
  { id: 'renard', nom: 'Le Renard', r: 'commune', txt: '+8 à chaque Tête' },
  { id: 'canonnier', nom: 'Le Canonnier', r: 'commune', txt: '+5 à chaque Frappe' },
  { id: 'mur', nom: 'Le Mur', r: 'commune', txt: 'Ton Gardien compte double' },
  { id: 'meneur', nom: 'Le Meneur', r: 'commune', txt: '+0,5 au multiplicateur par Passe jouée' },
  { id: 'prepa', nom: 'Le Préparateur', r: 'commune', txt: '+1 changement de cartes par match' },
  { id: 'supersub', nom: 'Le Supersub', r: 'commune', txt: '2e mi-temps : 1 carte de plus en main' },
  { id: 'chef', nom: 'Le Chef d’orchestre', r: 'rare', txt: 'Tu peux jouer 5 cartes au lieu de 4' },
  { id: 'ailier', nom: 'L’Ailier de feu', r: 'rare', txt: '+10 à chaque Course si l’action contient un Centre' },
  { id: 'libero', nom: 'Le Libéro', r: 'rare', txt: '+4 aux cartes de défense des défenseurs' },
  { id: 'supporters', nom: 'Les Supporters', r: 'rare', txt: '+10 % sur toutes tes actions à domicile' },
  { id: 'magicien', nom: 'Le Magicien', r: 'epique', txt: 'Tes Dribbles valent ×1,5' },
  { id: 'tacticien', nom: 'Le Tacticien', r: 'epique', txt: '+1 au multiplicateur de toutes tes combinaisons' },
  { id: 'buteur', nom: 'Le Buteur né', r: 'epique', txt: 'But direct dès 85 % du mur' },
  { id: 'kRouge', nom: 'La Force de la nature', r: 'commune', txt: '+2 à chaque carte Puissance (rouge)' },
  { id: 'kBleu', nom: 'Le Professeur', r: 'commune', txt: '+2 à chaque carte Technique (bleue)' },
  { id: 'kVert', nom: 'La Fusée', r: 'commune', txt: '+2 à chaque carte Vitesse (verte)' },
  { id: 'kJaune', nom: 'Le Roc', r: 'commune', txt: '+2 à chaque carte Mental (jaune)' },
  { id: 'arc', nom: 'L’Arc-en-ciel', r: 'rare', txt: '+2 au combo si l’action réunit les 4 couleurs' },
  { id: 'lucarne', nom: 'Le Spécialiste', r: 'rare', txt: 'Zone de frappe parfaite bien plus large aux tirs' },
  { id: 'anticipe', nom: 'Le Stratège', r: 'rare', txt: 'Annule la 1re carte adverse de chaque mi-temps' },
  { id: 'finisseur', nom: 'Le Finisseur', r: 'epique', txt: '+2 au combo sur le dernier temps fort du match' }
];
const IC_STAR = { capitaine: 'capitaine', renard: 'renard', canonnier: 'canonnier', mur: 'mur', meneur: 'meneur', prepa: 'prepa', supersub: 'supersub', chef: 'chef', ailier: 'feu', libero: 'bouclier', supporters: 'supporters', magicien: 'magicien', tacticien: 'tactique', buteur: 'eclair', kRouge: 'biceps', kBleu: 'diplome', kVert: 'fusee', kJaune: 'medaille', arc: 'gemme', lucarne: 'ballon', anticipe: 'ampoule', finisseur: 'trophee' };
const PRIX_STAR = { commune: 60, rare: 100, epique: 160 };
const MAX_STARS = 5;

// ---------- Utilitaires ----------
// Hasard à graine : un match peut être rejoué à l'identique (utile pour le futur mode 2 joueurs)
let GRAINE = (Date.now() ^ 0x5bd1e995) >>> 0;
function hasard() { GRAINE = (GRAINE + 0x6D2B79F5) >>> 0; let t = GRAINE; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const fixerGraine = g => { GRAINE = g >>> 0; };
const rnd = n => Math.floor(hasard() * n);
const pick = a => a[rnd(a.length)];
function melanger(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function tirageRarete(div) {
  const t = { 3: [70, 25, 5, 0], 2: [50, 34, 13, 3], 1: [36, 36, 22, 6] }[div] || [70, 25, 5, 0], x = rnd(100);
  return x < t[0] ? 'commune' : x < t[0] + t[1] ? 'rare' : x < t[0] + t[1] + t[2] ? 'epique' : 'legendaire';
}
const fmt = n => String(Math.round(n * 100) / 100).replace('.', ',');


// ---------- v88 : les gestes ----------
// Chaque carte a un geste précis, fixé une fois pour toutes : même valeur, mêmes combinaisons, mais
// un petit bonus (+2) quand la situation lui va, sa propre animation, et c'est le geste que l'adversaire lit.
// r : rareté minimale de la carte pour ce geste. si(n, att) : la situation où il rapporte +2 (n : cartes jouées par type).
const RANG_RARETE = { commune: 0, rare: 1, epique: 2, legendaire: 3 };
const intentionEn = L => () => !!S && !!S.intention && L.includes(S.intention);
const GESTES_CARTE = {
  passe: [
    { id: 'courte', nom: 'Passe courte', qd: 'avec 2 Passes', si: n => (n.passe || 0) >= 2 },
    { id: 'profondeur', nom: 'Passe en profondeur', qd: 'avec une Course', si: n => !!n.course },
    { id: 'transversale', nom: 'Transversale', qd: 'avec un Centre', si: n => !!n.centre },
    { id: 'talonnade', nom: 'Talonnade', r: 'rare', qd: 'avec une Frappe', si: n => !!n.frappe }
  ],
  course: [
    { id: 'appel', nom: 'Appel', qd: 'avec une Passe', si: n => !!n.passe },
    { id: 'diagonale', nom: 'Diagonale', qd: 'avec une Frappe', si: n => !!n.frappe },
    { id: 'debordement', nom: 'Débordement', qd: 'avec un Centre', si: n => !!n.centre }
  ],
  dribble: [
    { id: 'crochet', nom: 'Crochet', qd: 'avec une Frappe', si: n => !!n.frappe },
    { id: 'petitpont', nom: 'Petit pont', qd: 'contre une équipe qui presse', si: () => !!S && ['pressing', 'feu'].includes(S.style) },
    { id: 'roulette', nom: 'Roulette', r: 'rare', qd: 'avec 2 Dribbles', si: n => (n.dribble || 0) >= 2 },
    { id: 'sombrero', nom: 'Sombrero', r: 'rare', qd: 'contre un bloc bas', si: () => !!S && (S.style === 'bloc' || (S.adv || []).includes('blocbas')) }
  ],
  centre: [
    { id: 'aerien', nom: 'Centre aérien', qd: 'avec une Tête', si: n => !!n.tete },
    { id: 'tendu', nom: 'Centre tendu', qd: 'avec une Course', si: n => !!n.course },
    { id: 'retrait', nom: 'Centre en retrait', qd: 'avec une Frappe', si: n => !!n.frappe }
  ],
  frappe: [
    { id: 'puissante', nom: 'Frappe puissante', qd: 'en 2e mi-temps', si: () => !!S && S.tf >= 3 },
    { id: 'reprise', nom: 'Reprise de volée', qd: 'avec un Centre', si: n => !!n.centre },
    { id: 'loin', nom: 'Tir de loin', qd: 'contre un bloc bas', si: () => !!S && (S.style === 'bloc' || (S.adv || []).includes('blocbas')) },
    { id: 'enroule', nom: 'Enroulé', qd: 'sur coup franc ou corner', si: () => !!S && ['cf', 'corner'].includes(S.type) },
    { id: 'pique', nom: 'Piqué', r: 'rare', qd: 'avec une Course', si: n => !!n.course },
    { id: 'ciseau', nom: 'Ciseau retourné', r: 'epique', qd: 'avec un Centre', si: n => !!n.centre }
  ],
  tete: [
    { id: 'tete', nom: 'Tête', qd: 'sur corner', si: () => !!S && S.type === 'corner' },
    { id: 'plongeante', nom: 'Tête plongeante', qd: 'avec une Course', si: n => !!n.course },
    { id: 'decroise', nom: 'Tête décroisée', r: 'rare', qd: 'avec 2 Centres ou plus', si: n => (n.centre || 0) >= 2 }
  ],
  tacle: [
    { id: 'glisse', nom: 'Tacle glissé', qd: 'contre les dribbles', si: intentionEn(['solo', 'percee']) },
    { id: 'debout', nom: 'Tacle debout', qd: 'avec un Gardien', si: n => !!n.gardien },
    { id: 'epaule', nom: 'Duel d’épaule', qd: 'contre une attaque en profondeur', si: intentionEn(['profondeur', 'contre', 'jeulong']) },
    { id: 'retour', nom: 'Tacle de retour', r: 'rare', qd: 'quand tu es mené', si: () => !!S && S.score.p < S.score.ia }
  ],
  marquage: [
    { id: 'zone', nom: 'Marquage de zone', qd: 'contre les centres', si: intentionEn(['ct', 'debord', 'retrait']) },
    { id: 'culotte', nom: 'À la culotte', qd: 'avec un Tacle', si: n => !!n.tacle },
    { id: 'maillot', nom: 'Tirage de maillot', qd: 'en fin de match', si: () => !!S && S.tf >= 4 }
  ],
  interception: [
    { id: 'pied', nom: 'Interception', qd: 'contre les passes courtes', si: intentionEn(['tiki', 'unedeux']) },
    { id: 'tete', nom: 'Jaillissement de la tête', qd: 'contre le jeu long', si: intentionEn(['jeulong', 'ct', 'debord']) },
    { id: 'anticipation', nom: 'Anticipation', r: 'rare', qd: 'avec un Marquage', si: n => !!n.marquage }
  ],
  gardien: [
    { id: 'ligne', nom: 'Parade', qd: 'avec 2 défenseurs', si: n => (n.tacle || 0) + (n.marquage || 0) + (n.interception || 0) >= 2 },
    { id: 'sortie', nom: 'Sortie', qd: 'contre une attaque en profondeur', si: intentionEn(['profondeur', 'contre', 'percee']) },
    { id: 'poings', nom: 'Sortie aux poings', qd: 'contre les centres', si: intentionEn(['ct', 'debord', 'jeulong']) },
    { id: 'claquette', nom: 'Claquette', r: 'rare', qd: 'en fin de match', si: () => !!S && S.tf >= 4 }
  ]
};
// libellé court sous le nom de la carte (le type est déjà écrit au-dessus)
const COURT_GESTE = { 'passe:courte': 'Courte', 'passe:profondeur': 'Profondeur', 'passe:transversale': 'Longue', 'tacle:epaule': 'Épaule', 'marquage:culotte': 'Serré', 'interception:anticipation': 'Anticipée', 'course:debordement': 'Débord', 'centre:aerien': 'Aérien', 'centre:tendu': 'Tendu', 'centre:retrait': 'En retrait',
  'frappe:puissante': 'Puissante', 'frappe:reprise': 'Reprise', 'frappe:loin': 'De loin', 'frappe:ciseau': 'Ciseau', 'tete:tete': 'Classique', 'tete:plongeante': 'Plongeante', 'tete:decroise': 'Décroisée',
  'tacle:glisse': 'Glissé', 'tacle:debout': 'Debout', 'tacle:retour': 'De retour', 'marquage:zone': 'En zone', 'marquage:maillot': 'Au maillot',
  'interception:pied': 'Au pied', 'interception:tete': 'De la tête', 'gardien:poings': 'Aux poings' };
const libelleGeste = c => { const G = infoGeste(c); return G ? COURT_GESTE[c.t + ':' + G.id] || G.nom : ''; };
const BONUS_GESTE = 2;
// le geste d'une carte : celui qu'elle a reçu, ou un tirage fixe d'après son numéro (toujours le même pour la même carte)
function gestesPossibles(t, r) { return (GESTES_CARTE[t] || []).filter(g => RANG_RARETE[r || 'commune'] >= RANG_RARETE[g.r || 'commune']); }
function tirerGeste(c) {
  const L = gestesPossibles(c.t, c.r); if (!L.length) return null;
  const h = (Math.imul((c.id || 0) + 1, 2654435761) + (c.ji || 0) * 97 + (c.t || '').length * 13) >>> 0;
  return L[h % L.length].id;
}
const gesteDe = c => (c && GESTES_CARTE[c.t] ? (c.g && GESTES_CARTE[c.t].some(g => g.id === c.g) ? c.g : tirerGeste(c)) : null);
const infoGeste = c => { const g = gesteDe(c); return g ? GESTES_CARTE[c.t].find(x => x.id === g) : null; };
