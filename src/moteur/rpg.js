// =====================================================================
// v91 : LA DIMENSION RPG. Deux piliers :
// 1. L'ARBRE DE L'ENTRAÎNEUR (toi) : des points gagnés à chaque nouvelle saison et à chaque trophée,
//    à placer dans cinq branches. On ne peut pas tout prendre : deux carrières ne se jouent plus pareil.
//    Au bout de chaque branche, une capacité utilisable une fois par match.
// 2. LES QUÊTES DE JOUEURS : chaque saison, deux joueurs ont un objectif personnel.
//    Réussi : +1 à sa note et une prime. Raté : il est déçu et perd l'expérience accumulée.
// =====================================================================
const ARBRE = [
  { id: 'passes', nom: 'Jeu de passes', ic: 'passe', noeuds: [
    { id: 'p1', nom: 'Jeu court', txt: 'Tes Passes +3 en attaque.' },
    { id: 'p2', nom: 'Circulation', txt: 'L’adversaire ne lit jamais tes Passes.' },
    { id: 'p3', nom: 'Tiki-taka', capa: 'att', txt: 'Une fois par match : combinaison +1,5 si tu joues au moins 2 Passes.' }
  ] },
  { id: 'contre', nom: 'Contre-attaque', ic: 'eclair', noeuds: [
    { id: 'c1', nom: 'Transitions', txt: 'Tes Courses +3 en attaque.' },
    { id: 'c2', nom: 'Projection', txt: 'En contre-attaque, tes Courses prennent +8 au lieu de +4.' },
    { id: 'c3', nom: 'Contre éclair', capa: 'att', txt: 'Une fois par match : ton attaque devient une attaque éclair (combinaison +1,5).' }
  ] },
  { id: 'muraille', nom: 'Muraille', ic: 'bouclier', noeuds: [
    { id: 'm1', nom: 'Bloc compact', txt: 'Tes Tacles et Marquages +3.' },
    { id: 'm2', nom: 'Vigilance', txt: 'L’annonce de leur prochaine attaque est toujours juste.' },
    { id: 'm3', nom: 'Verrou', capa: 'def', txt: 'Une fois par match : leur attaque −30 % sur cette action.' }
  ] },
  { id: 'formation', nom: 'Formation', ic: 'pousse', noeuds: [
    { id: 'f1', nom: 'Éducateurs', txt: 'Tes joueurs de 21 ans et moins gagnent deux fois plus d’expérience.' },
    { id: 'f2', nom: 'Pépites', txt: 'Chaque été, tes deux meilleurs jeunes (21 ans et moins) prennent +1.' },
    { id: 'f3', nom: 'Coup de jeune', capa: 'tous', txt: 'Une fois par match : pioche 3 cartes de plus.' }
  ] },
  { id: 'meneur', nom: 'Meneur d’hommes', ic: 'capitaine', noeuds: [
    { id: 'h1', nom: 'Discours', txt: 'Mené ou à égalité en 2e mi-temps : toutes tes cartes +2.' },
    { id: 'h2', nom: 'Forteresse', txt: 'À domicile : toutes tes cartes +2.' },
    { id: 'h3', nom: 'Coup de gueule', capa: 'tous', txt: 'Une fois par match : toutes tes cartes +6 sur cette action.' }
  ] }
];
const NOEUD = {}; ARBRE.forEach(b => b.noeuds.forEach((n, i) => (NOEUD[n.id] = Object.assign(n, { branche: b.id, rang: i, cout: i === 2 ? 2 : 1 }))));
const COUT_OUBLI = 40;
// points de départ d'une sauvegarde d'avant la v91 : une saison, un point, plus les trophées (plafonné pour garder le choix)
function initArbre(c) {
  if (c.arbre) return;
  c.arbre = { pts: Math.min(6, 1 + Math.max(0, (c.saison || 1) - 1) + ((c.trophees || []).length ? 1 : 0)), pris: {}, gagnes: 0 };
}
const arbrePris = id => !!(C && C.arbre && C.arbre.pris[id]);
// effets en match : jamais au tuto, en match simulé ni en duel entre amis
const arbreActif = id => arbrePris(id) && !!S && !S.tuto && !S.auto && S.comp !== 'direct';
function peutPrendre(id) {
  const n = NOEUD[id]; if (!n || !C.arbre || C.arbre.pris[id]) return false;
  const b = ARBRE.find(x => x.id === n.branche);
  return C.arbre.pts >= n.cout && (n.rang === 0 || !!C.arbre.pris[b.noeuds[n.rang - 1].id]);
}
function prendreNoeud(id) { if (!peutPrendre(id)) return false; C.arbre.pts -= NOEUD[id].cout; C.arbre.pris[id] = true; sauver(); return true; }
function oublierArbre() {
  if (!C.arbre || C.pieces < COUT_OUBLI || !Object.keys(C.arbre.pris).length) return false;
  C.pieces -= COUT_OUBLI;
  Object.keys(C.arbre.pris).forEach(id => (C.arbre.pts += NOEUD[id].cout));
  C.arbre.pris = {}; sauver(); return true;
}
function gagnerPointArbre(n, pourquoi) { initArbre(C); C.arbre.pts += n; C.arbre.gagnes = (C.arbre.gagnes || 0) + n; C.arbre.dernier = pourquoi; }

// ---------- en match : bonus passifs ----------
function bonusArbre(c, att) {
  if (!S || S.tuto || S.auto || S.comp === 'direct' || !C || !C.arbre) return { b: 0, notes: [] };
  let b = 0; const notes = [];
  const add = (v, t) => { b += v; notes.push(t); };
  if (att && c.t === 'passe' && arbreActif('p1')) add(3, 'Jeu court +3');
  if (att && c.t === 'course' && arbreActif('c1')) add(3, 'Transitions +3');
  if (!att && (c.t === 'tacle' || c.t === 'marquage') && arbreActif('m1')) add(3, 'Bloc compact +3');
  if (arbreActif('h1') && S.tf >= NB_TF / 2 && S.score.p <= S.score.ia) add(2, 'Discours +2');
  if (arbreActif('h2') && S.dom) add(2, 'Forteresse +2');
  if (S.capaActive === 'h3') add(6, 'Coup de gueule +6');
  return { b, notes };
}
// ---------- en match : capacités (une fois chacune) ----------
function capacitesDispo() {
  if (!S || S.tuto || S.auto || S.comp === 'direct' || S.phase !== 'choix' || S.capaActive || !C || !C.arbre) return [];
  const att = enAttaque();
  return Object.keys(C.arbre.pris).filter(id => NOEUD[id].capa && !(S.capaUtil || {})[id] && (NOEUD[id].capa === 'tous' || (NOEUD[id].capa === 'att') === att) && !(id === 'c3' && ['penalty', 'cf'].includes(S.type)));
}
function activerCapa(id) {
  if (!capacitesDispo().includes(id)) return false;
  S.capaUtil = S.capaUtil || {}; S.capaUtil[id] = true; S.capaActive = id;
  if (id === 'c3') S.type = 'eclair';
  if (id === 'm3') S.cible = Math.round(S.cible * 0.7);
  if (id === 'f3') piocher(3, true);
  return true;
}

// ---------- quêtes de joueurs ----------
const QUETES = {
  buts: { txt: (n, q) => `marquer ${q.cible} buts`, court: 'buts', ic: 'ballon' },
  tete: { txt: (n, q) => `marquer ${q.cible} buts de la tête`, court: 'buts de la tête', ic: 'ballon' },
  cartes: { txt: (n, q) => `jouer ${q.cible} cartes dans la saison`, court: 'cartes jouées', ic: 'maillot' },
  stop: { txt: (n, q) => `stopper ${q.cible} attaques`, court: 'attaques stoppées', ic: 'bouclier' },
  zero: { txt: (n, q) => `finir ${q.cible} matchs sans encaisser`, court: 'matchs sans encaisser', ic: 'gardien' }
};
const PRIME_QUETE = 25;
// les matchs qui restent : une quête donnée en cours de saison (sauvegarde d'avant la v91) vise moins haut
function nbMatchsSaison() { const n = (C.calendrier || []).length || 14; return Math.max(4, n - (C.journee || 0)); }
function genererQuetes() {
  const M = nbMatchsSaison(), libres = C.effectif.map((j, i) => ({ j, i })).filter(o => !o.j.parti && !o.j.vendu);
  const L = [], pris = new Set();
  const ajoute = (o, k, cible) => { if (!o || pris.has(o.i)) return; pris.add(o.i); L.push({ ji: o.i, k, cible: Math.max(2, Math.round(cible)), n: 0 }); };
  // 1. un attaquant : des buts, ou des buts de la tête pour un Buteur qui a des cartes Tête
  const atts = libres.filter(o => o.j.l === 'ATT').sort((a, b) => (b.j.note || 0) - (a.j.note || 0));
  const a = atts[Math.floor(hasard() * Math.min(3, atts.length))];
  if (a) { const tete = a.j.p === 'Buteur' && (C.cartes || []).some(c => c.ji === a.i && c.t === 'tete') && hasard() < 0.5; ajoute(a, tete ? 'tete' : 'buts', tete ? M * 0.2 : M * 0.4); }
  // 2. un autre profil : un jeune qui veut du temps de jeu, un défenseur, ou le gardien
  const jeunes = libres.filter(o => (o.j.age || 30) <= 22 && o.j.p !== 'Gardien');
  const defs = libres.filter(o => o.j.l === 'DEF' && o.j.p !== 'Gardien');
  const gk = gardienTitulaire();
  const choix = [jeunes.length ? 'cartes' : null, defs.length ? 'stop' : null, gk ? 'zero' : null].filter(Boolean);
  const k = choix[Math.floor(hasard() * choix.length)];
  if (k === 'cartes') ajoute(jeunes[Math.floor(hasard() * jeunes.length)], 'cartes', M * 1.1);
  if (k === 'stop') ajoute(defs[Math.floor(hasard() * defs.length)], 'stop', M * 0.6);
  if (k === 'zero') ajoute(gk, 'zero', M * 0.25);
  return L;
}
function assurerQuetes() {
  if (!C || SCEN || COOP) return;
  if (!C.quetes || C.quetes.s !== C.saison) C.quetes = { s: C.saison, L: genererQuetes() };
}
const quetesEnCours = () => (C && C.quetes && C.quetes.s === C.saison ? C.quetes.L : []);
// avance une quête ; renvoie un message de réussite le cas échéant
function avancerQuete(ji, k, n) {
  if (!S || S.tuto || S.auto || S.comp === 'direct' || SCEN || COOP) return;
  quetesEnCours().forEach(q => {
    if (q.fini || q.ji !== ji || (q.k !== k && !(k === 'tete' && q.k === 'buts'))) return;
    q.n += n;
    if (q.n >= q.cible) {
      q.fini = true; q.ok = true;
      const j = C.effectif[ji]; let txt = `quête réussie : ${QUETES[q.k].txt(j.nom, q)}`;
      if (j.note < NOTE_MAX) { j.note++; txt += ` (+1, passe à +${j.note})`; } else { C.pieces += 40; txt += ' (+40 pièces)'; }
      C.pieces += PRIME_QUETE;
      S.quetesReussies = (S.quetesReussies || []).concat({ nom: j.nom, txt: txt + ` · prime ${PRIME_QUETE} pièces` });
    }
  });
}
// fin de saison : les quêtes ratées laissent des traces
function bilanQuetes() {
  const L = quetesEnCours(), out = [];
  L.forEach(q => {
    const j = C.effectif[q.ji]; if (!j) return;
    if (q.ok) out.push(`${j.nom} a réussi sa quête (${QUETES[q.k].txt(j.nom, q)}).`);
    else { q.fini = true; q.ok = false; j.xp = 0; out.push(`${j.nom} est déçu : ${q.n} sur ${q.cible} pour ${QUETES[q.k].txt(j.nom, q)}. Il repart de zéro en expérience.`); }
  });
  return out;
}
// été, branche Formation : le meilleur jeune prend +1
function pepitesEte() {
  if (!arbrePris('f2')) return null;
  const L = C.effectif.filter(j => !j.parti && !j.vendu && (j.age || 30) <= 21 && j.note < NOTE_MAX).sort((a, b) => b.note - a.note || (b.xp || 0) - (a.xp || 0)).slice(0, 2);
  if (!L.length) return null; L.forEach(J => J.note++); return L.map(J => `${J.nom} (pépite) passe à +${J.note}`).join(', ');
}
// Dédé, le jour de la reprise : le bilan des quêtes et les nouvelles
function texteQuetes() {
  if (!C || SCEN || COOP || C.journee !== 0) return '';
  assurerQuetes();
  const B = C.quetesBilan && C.quetesBilan.s === C.saison ? C.quetesBilan : null;
  const L = quetesEnCours().map(q => `<b>${C.effectif[q.ji].nom}</b> veut ${QUETES[q.k].txt('', q)}`);
  if (!L.length && !B) return '';
  return `${B && B.txt.length ? B.txt.join(' ') + ' ' : ''}${B ? `Tu gagnes ${B.pts} point${B.pts > 1 ? 's' : ''} d’entraîneur (onglet Club, Coach). ` : ''}${L.length ? 'Cette saison, ' + L.join(', et ') + '.' : ''}`;
}
