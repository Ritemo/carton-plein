// =====================================================================
// JOUEURS VIVANTS : expérience, progression, cadres, âge et retraites
// =====================================================================
// Un joueur gagne de l'expérience en jouant ses cartes (+1 par carte, +3 par but).
// Assez d'expérience : sa note monte (donc toutes ses cartes). 20 matchs joués : cadre du club (+1).
// Chaque été il prend un an ; vers 33 ans il raccroche et un jeune formé au club reprend ses cartes.
// v80 : la note est la seule progression des cartes, elle monte plus haut (12) qu'avant (7)
const NOTE_MAX = 12, CADRE_MATCHS = 20;
// au-delà de la note 5, chaque palier coûte nettement plus
const seuilXP = note => 12 + 6 * Math.max(0, note) + 12 * Math.max(0, note - 4);
const estCadre = j => (j.jm || 0) >= CADRE_MATCHS;
function initJoueur(j, i) {
  if (j.age == null) j.age = 19 + (hacher((j.nom || '') + i) % 13);
  if (j.xp == null) j.xp = 0;
  if (j.jm == null) j.jm = 0;
  return j;
}
// cartes jouées pendant ce match, par joueur (rempli à chaque temps fort)
function noterJoueurs(r) { if (!S || S.tuto) return; S.xpMatch = S.xpMatch || {}; r.valides.forEach(c => { S.xpMatch[c.ji] = (S.xpMatch[c.ji] || 0) + 1; avancerQuete(c.ji, 'cartes', 1); }); }
// fin de match (carrière) : expérience, montées de note, nouveaux cadres
function progresserJoueurs() {
  const gains = Object.assign({}, S.xpMatch || {}), progres = [];
  (S.buteurs || []).forEach(ji => (gains[ji] = (gains[ji] || 0) + 3));
  const bonus = 1 + 0.25 * niveauInfra('entrainement');
  Object.entries(gains).forEach(([ji, n]) => {
    const j = C.effectif[ji]; if (!j || j.vendu || j.parti) return;
    initJoueur(j, ji);
    const cadreAvant = estCadre(j);
    j.jm++; j.jmS = (j.jmS || 0) + 1; j.xp += Math.round(n * bonus * (arbrePris('f1') && (j.age || 30) <= 21 ? 1.5 : 1));
    while (j.note < NOTE_MAX && j.xp >= seuilXP(j.note)) { j.xp -= seuilXP(j.note); j.note++; progres.push({ nom: j.nom, txt: `passe à +${j.note}` }); }
    if (!cadreAvant && estCadre(j)) progres.push({ nom: j.nom, txt: 'devient un cadre du club (+1)' });
  });
  return progres;
}
// été : un an de plus, et les anciens raccrochent
function vieillir() {
  const retraites = [], evol = []; retraites.evol = evol;
  C.effectif.forEach((j, i) => {
    if (j.vendu || j.parti) return; // un joueur vendu ne vieillit plus et ne part pas « à la retraite »
    initJoueur(j, i); j.age++;
    const part = j.age >= 35 || (j.age >= 33 && hasard() < 0.5);
    const jouesSaison = j.jmS || 0; j.jmS = 0;
    if (!part) {
      // les vétérans perdent un peu (donc toutes leurs cartes), les jeunes qui ont joué éclosent
      if (j.age >= 31 && j.note > 1 && hasard() < (j.age >= 33 ? 1 : j.age === 32 ? 0.6 : 0.35)) { j.note--; evol.push({ nom: j.nom, ji: i, txt: `${j.age} ans : perd un peu de vitesse (note +${j.note})`, d: -1 }); }
      else if (j.age <= 21 && jouesSaison >= 8 && j.note < NOTE_MAX) { j.note++; evol.push({ nom: j.nom, ji: i, txt: `${j.age} ans : éclosion après ${jouesSaison} matchs (note +${j.note})`, d: 1 }); }
      return;
    }
    const nv = nomJoueur(), ancien = j.nom; j.buts0 = j.buts; j.matchs0 = j.matchs;
    Object.assign(j, { nom: nv, note: Math.max(1, j.note - 2), age: 18 + rnd(3), xp: 0, jm: 0, buts: 0, matchs: 0, formé: true, recrue: false });
    retraites.push({ ancien, nouveau: nv, p: j.p, buts: j.buts0 || 0, matchs: j.matchs0 || 0 });
  });
  return retraites;
}
// =====================================================================
// TRAITS : à peu près un joueur sur deux a un trait qui change la valeur de ses cartes selon la situation.
// Tiré une fois pour toutes de son nom (les anciennes sauvegardes en reçoivent aussi), affiché sur sa fiche.
// =====================================================================
const TRAITS = {
  renard: { nom: 'Renard des surfaces', ic: 'renard', txt: 'Ses Têtes et Frappes +3 si l’action a un Centre', postes: ['Buteur', 'Dribbleur'] },
  mule: { nom: 'Frappe de mule', ic: 'canonnier', txt: 'Ses Frappes +4 quand tu es mené', postes: ['Buteur', 'Meneur', 'Dribbleur'] },
  cpa: { nom: 'Spécialiste des coups de pied arrêtés', court: 'Spécialiste CPA', ic: 'ballon', txt: 'Ses cartes +4 sur coup franc et corner. C’est lui qui tire les coups francs', postes: ['Meneur', 'Ailier', 'Latéral', 'Milieu'] },
  fleche: { nom: 'Flèche', ic: 'fusee', txt: 'Ses Courses +4 en contre-attaque', postes: ['Ailier', 'Latéral', 'Dribbleur'] },
  moteur: { nom: 'Moteur', ic: 'prepa', txt: 'Ses cartes +2 en 2e mi-temps', postes: ['Milieu', 'Latéral', 'Ailier'] },
  metronome: { nom: 'Métronome', ic: 'meneur', txt: 'Ses Passes +3 si l’action compte au moins 2 Passes', postes: ['Milieu', 'Meneur'] },
  patron: { nom: 'Patron de la défense', ic: 'capitaine', txt: '+2 aux autres cartes de défense jouées avec lui', postes: ['Défenseur'] },
  chat: { nom: 'Chat', ic: 'gardien', txt: 'Zone verte plus large quand il plonge sur un tir adverse', postes: ['Gardien'] },
  briscard: { nom: 'Vieux briscard', ic: 'medaille', txt: 'Ses cartes +3 dans les 2 derniers temps forts si l’écart est d’un but ou moins', postes: null }
};
function traitDe(j) {
  if (!j) return null;
  if (j.tr === undefined) {
    const h = hacher((j.nom || '') + '·trait'), pool = Object.keys(TRAITS).filter(k => (TRAITS[k].postes ? TRAITS[k].postes.includes(j.p) : (j.age || 0) >= 30));
    j.tr = h % 100 < 45 && pool.length ? pool[(h >>> 8) % pool.length] : null;
  }
  return j.tr;
}
const nomTrait = k => (TRAITS[k] ? TRAITS[k].court || TRAITS[k].nom : '');
// bonus du trait d'un joueur sur une carte, dans le temps fort en cours
function bonusTrait(c, att, n, cartes) {
  const non = { b: 0 };
  if (!S || S.tuto || S.comp === 'direct' || S.auto) return non;
  const j = C.effectif[c.ji], k = traitDe(j);
  const L = cartes || [];
  // le patron : ses partenaires de défense en profitent (il faut qu'il soit dans l'action, pas sa propre carte)
  if (!att && L.some(x => x !== c && x.ji !== c.ji && TYPES[x.t] && !TYPES[x.t].att && traitDe(C.effectif[x.ji]) === 'patron')) return { b: 2, note: 'patron +2' };
  if (!k) return non;
  const T = TRAITS[k], ecart = Math.abs(S.score.p - S.score.ia), N = n || {};
  const b = k === 'renard' ? (att && (c.t === 'tete' || c.t === 'frappe') && (N.centre || 0) > 0 ? 3 : 0)
    : k === 'mule' ? (c.t === 'frappe' && S.score.p < S.score.ia ? 4 : 0)
    : k === 'cpa' ? (att && (S.type === 'cf' || S.type === 'corner') ? 4 : 0)
    : k === 'fleche' ? (c.t === 'course' && att && S.contreDispo ? 4 : 0)
    : k === 'moteur' ? (S.tf >= NB_TF / 2 ? 2 : 0)
    : k === 'metronome' ? (c.t === 'passe' && (N.passe || 0) >= 2 ? 3 : 0)
    : k === 'briscard' ? (S.tf >= NB_TF - 2 && ecart <= 1 ? 3 : 0) : 0;
  return b ? { b, note: `${(T.court || T.nom).toLowerCase()} +${b}` } : non;
}
// le gardien titulaire (le mieux noté des gardiens disponibles)
function gardienTitulaire() {
  const L = (C.effectif || []).map((j, i) => ({ j, i })).filter(o => o.j.p === 'Gardien' && !o.j.parti && !o.j.vendu && !o.j.susp);
  return L.sort((a, b) => (b.j.note || 0) - (a.j.note || 0))[0] || null;
}
// au moins 5 joueurs à trait dans l'effectif (nouvelle carrière, ancienne sauvegarde) : sinon la nouveauté passerait inaperçue
function repartirTraits(effectif) {
  const L = (effectif || []).filter(j => !j.parti && !j.vendu);
  L.forEach(j => traitDe(j));
  let n = L.filter(j => j.tr).length;
  const sans = L.filter(j => !j.tr).map(j => ({ j, h: hacher((j.nom || '') + '·trait') })).sort((a, b) => a.h % 100 - b.h % 100);
  for (const { j, h } of sans) {
    if (n >= 5) break;
    const pool = Object.keys(TRAITS).filter(k => (TRAITS[k].postes ? TRAITS[k].postes.includes(j.p) : (j.age || 0) >= 30));
    if (pool.length) { j.tr = pool[(h >>> 8) % pool.length]; n++; }
  }
}
