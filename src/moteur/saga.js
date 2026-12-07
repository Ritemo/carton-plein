// =====================================================================
// SAGA DU CLUB : rivalités nées de ton histoire, confiance du président, légendes, journal
// =====================================================================

// ---------- mise en route (sauvegardes existantes comprises) ----------
function initSaga() {
  if (!C) return;
  if (C.confiance == null) C.confiance = 60;
  if (!C.legendes) C.legendes = [];
  if (!C.rivalites) C.rivalites = {};
  if (!C.h2h) {
    // on reconstruit les confrontations à partir du journal (du plus ancien au plus récent)
    C.h2h = {};
    (C.journal || []).slice().reverse().forEach(e => {
      const m = /(\d+) - (\d+)/.exec(e.score || ''); if (!m || !e.opp) return;
      noterConfrontation(e.opp, +m[1], +m[2], !!e.comp, /t\.a\.b/.test(e.score), e.s, e.comp);
    });
  }
}

// ---------- confrontations et rivalités ----------
const SEUIL_RIVALITE = 4;
function noterConfrontation(opp, gp, gc, coupe, tab, saison, nomComp) {
  if (!opp || opp === C.club) return;
  const h = C.h2h[opp] = C.h2h[opp] || { g: 0, n: 0, p: 0, bp: 0, bc: 0 };
  if (gp > gc) h.g++; else if (gp < gc) h.p++; else h.n++;
  h.bp += gp; h.bc += gc;
  if (opp === C.rival) return; // le rival historique a déjà son derby
  const R = C.rivalites[opp] = C.rivalites[opp] || { a: 0, raison: '' };
  const nom = clubPar(opp) ? clubPar(opp).court : opp;
  if (coupe && gp <= gc) { R.a += tab ? 4 : 3; R.raison = `Ils t’ont sorti de la ${(nomComp || 'Coupe').split(' · ')[0]}${saison ? ` (saison ${saison})` : ''}`; }
  else if (gp < gc && gc - gp === 1) { R.a += 2; R.raison = `Battu de peu (${gp}-${gc}) la dernière fois`; }
  else if (gp < gc) { R.a += 1.2; if (!R.raison) R.raison = `Ils t’ont battu ${gc}-${gp}`; }
  else if (gp === gc && gp >= 2) { R.a += 1; if (!R.raison) R.raison = `Match fou la dernière fois (${gp}-${gc})`; }
  else R.a += 0.5;
  R.a = Math.min(R.a, 12);
}
// les deux rivalités les plus vives (en plus du rival historique)
function rivalites() {
  return Object.entries(C.rivalites || {}).filter(([id, R]) => R.a >= SEUIL_RIVALITE && id !== C.rival && clubPar(id))
    .sort((a, b) => b[1].a - a[1].a).slice(0, 2).map(([id, R]) => ({ id, ...R }));
}
function rivaliteAvec(id) { return rivalites().find(r => r.id === id) || null; }
function bilanFace(id) { const h = (C.h2h || {})[id]; return h ? `${h.g}V ${h.n}N ${h.p}D` : 'jamais affronté'; }

// ---------- confiance du président ----------
const HUMEURS = [
  { min: 80, nom: 'Ravi', txt: 'Le président parle déjà de prolonger ton contrat.' },
  { min: 60, nom: 'Confiant', txt: 'Le président est content du travail accompli.' },
  { min: 45, nom: 'Attentif', txt: 'Le président attend un peu plus de résultats.' },
  { min: 25, nom: 'Inquiet', txt: 'Le président commence à s’agacer. Il faut réagir.' },
  { min: 0, nom: 'Furieux', txt: 'Le président menace de couper le budget.' }
];
const humeur = c => HUMEURS.find(h => (c == null ? C.confiance : c) >= h.min);
function majConfiance(d) { const av = C.confiance; C.confiance = Math.round(Math.max(5, Math.min(100, av + d))); return C.confiance - av; }
// après chaque match : résultat, attentes (objectif de classement), derby, coupes, objectifs remplis
function confianceApresMatch(comp, gp, gc, coupe, objFaits, rivaliteGagnee) {
  let d = 0;
  if (comp === 'ligue') {
    d += gp > gc ? 4 : gp === gc ? 0 : -4;
    const o = (C.objectifs || []).find(x => x.id === 'rang');
    if (o && C.classement[C.club]) { const r = rangDe(C.club); d += r <= o.cible ? 1 : -1; }
    if (S.opp === C.rival) d += gp > gc ? 4 : gp < gc ? -4 : 0;
  } else if (coupe && coupe.groupe) d += coupe.qualifie ? 6 : coupe.elimine ? -6 : gp > gc ? 2 : gp < gc ? -1 : 0;
  else if (coupe) d += coupe.gagne ? 10 : coupe.qualifie ? 3 : -3;
  if (rivaliteGagnee) d += 3;
  d += 5 * (objFaits || []).length;
  return majConfiance(d);
}
// en fin de saison : le verdict
function verdictPresident() {
  const c = C.confiance, h = humeur(c);
  let prime = 0, txt;
  if (c >= 75) { prime = 100; txt = 'Saison réussie : le président t’offre une prime de 100 pièces.'; }
  else if (c >= 45) txt = 'Le président te renouvelle sa confiance pour la saison prochaine.';
  else { prime = -Math.min(60, Math.round((C.pieces || 0) * 0.2)); txt = `Le président est déçu : budget réduit de ${-prime} pièces.`; }
  C.pieces = Math.max(0, (C.pieces || 0) + prime);
  const v = { c, humeur: h.nom, txt, prime };
  C.confiance = Math.round(55 + (c - 55) * 0.5); // nouvelle saison : on repart, avec la mémoire de l'année passée
  return v;
}

// ---------- légendes du club ----------
function estLegende(r) { return (r.buts || 0) >= 25 || (r.matchs || 0) >= 70; }
function ajouterLegendes(retraites) {
  const L = [];
  (retraites || []).forEach(r => { if (estLegende(r)) { const l = { nom: r.ancien, p: r.p, buts: r.buts || 0, matchs: r.matchs || 0, s: C.saison, club: C.club }; C.legendes.push(l); L.push(l); } });
  return L;
}

// ---------- journal : la page du jour ----------
const REACTIONS_COACH = {
  v: ['« Ils ont été meilleurs que nous, il faut le reconnaître. »', '« On a manqué de tout ce soir. »', '« Leur numéro {b} nous a fait très mal. »', '« Bravo à eux, on reviendra plus forts. »'],
  n: ['« Un point, ce n’est pas rien sur ce terrain. »', '« Match très disputé, le nul est logique. »', '« On aurait pu gagner, eux aussi. »'],
  d: ['« On savait qu’on pouvait les battre. »', '« Mes joueurs ont été énormes. »', '« Une victoire méritée, on a été solides. »', '« Ils sont tombés dans notre piège. »']
};
function reactionCoach(gp, gc, buteur) {
  const k = gp > gc ? 'v' : gp === gc ? 'n' : 'd';
  return pick(REACTIONS_COACH[k]).replace('{b}', buteur || '9');
}
function enrichirJournal(e, gp, gc, hdm) {
  const noms = (S.buteurs || []).map(ji => C.effectif[ji] && C.effectif[ji].nom).filter(Boolean);
  e.b = noms; e.hdm = hdm || null; e.q = reactionCoach(gp, gc, noms[0]);
  const rv = rivaliteAvec(S.opp); if (rv && gp > gc) e.revanche = true;
}

// =====================================================================
// TROPHÉES INDIVIDUELS : meilleur buteur, homme de la saison, révélation, Ballon d'or
// =====================================================================
// Tout se lit dans le journal de la saison (buteurs et homme du match de chaque rencontre).
const DISTINCTIONS = {
  ballonor: { nom: 'Ballon d’or', ic: 'trophee' },
  buteur: { nom: 'Meilleur buteur du club', ic: 'ballon' },
  homme: { nom: 'Homme de la saison', ic: 'etoile' },
  revelation: { nom: 'Révélation de l’année', ic: 'fusee' }
};
function distinctionsSaison(rang) {
  const s = C.saison, E = (C.journal || []).filter(e => e.s === s && e.pays === C.pays);
  const buts = {}, hdm = {};
  E.forEach(e => { (e.b || []).forEach(n => (buts[n] = (buts[n] || 0) + 1)); if (e.hdm) hdm[e.hdm] = (hdm[e.hdm] || 0) + 1; });
  const parNom = n => C.effectif.findIndex(j => j.nom === n && !j.parti);
  const top = o => Object.entries(o).filter(([n]) => parNom(n) >= 0).sort((a, b) => b[1] - a[1])[0];
  const out = [], donner = (k, n, txt) => { const ji = parNom(n); if (ji < 0) return; const j = C.effectif[ji]; j.distinctions = (j.distinctions || []).concat({ s, k }); out.push({ k, nom: j.nom, ji, txt }); };
  const b = top(buts), h = top(hdm);
  if (b && b[1] >= 3) donner('buteur', b[0], `${b[1]} buts`);
  if (h && h[1] >= 2) donner('homme', h[0], `${h[1]} fois homme du match`);
  const jeunes = Object.keys({ ...buts, ...hdm }).filter(n => parNom(n) >= 0 && (C.effectif[parNom(n)].age || 30) <= 21)
    .map(n => [n, (buts[n] || 0) + 2 * (hdm[n] || 0)]).sort((a, b) => b[1] - a[1]);
  if (jeunes.length && jeunes[0][1] >= 3) donner('revelation', jeunes[0][0], `${buts[jeunes[0][0]] || 0} buts à ${C.effectif[parNom(jeunes[0][0])].age} ans`);
  // Ballon d'or : seulement en 1re division, pour ta star de la saison si l'équipe a brillé
  if (C.div === 1 && b) {
    const n = b[0], cp = C.coupes || {}, note = b[1] + 3 * (hdm[n] || 0) + (rang === 1 ? 10 : rang <= 4 ? 5 : 0) + (cp.eur && cp.eur.gagne ? 10 : 0) + (cp.nat && cp.nat.gagne ? 4 : 0);
    if (note >= 30) { donner('ballonor', n, `${b[1]} buts, ${hdm[n] || 0} fois homme du match`); C.trophees.push({ s, k: 'ballonor', nom: `Ballon d’or (${n})` }); }
    else if (note >= 20) out.push({ k: 'podium', nom: n, txt: `${note >= 25 ? '2e' : '3e'} du Ballon d’or` });
  }
  return out;
}
