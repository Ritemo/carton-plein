// =====================================================================
// CARNET DE JEU : comment le joueur joue (pour analyser l'équilibre)
// =====================================================================
// Léger : des compteurs cumulés et un résumé des 40 derniers matchs, rangés dans la sauvegarde.
const carnetVide = () => ({ matchs: 0, tf: 0, efficacite: 0, combos: {}, trios: 0, cartons: 0, consignes: {}, cartesJouees: 0,
  tirsCol: { G: 0, C: 0, D: 0 }, plongeonsCol: { G: 0, C: 0, D: 0 }, tirs: { vert: 0, jaune: 0, rouge: 0, buts: 0 }, plongeons: { vert: 0, jaune: 0, rouge: 0, bonCote: 0, arrets: 0 }, issues: {}, derniers: [] });
// au moment où le joueur valide ses cartes, avant qu'elles quittent la main
function noterChoix(r) {
  if (S && S.comp === 'defi') S.defiPts += ptsTempsFort(r);
  noterJoueurs(r);
  if (!S || S.tuto) return;
  let eff = 1, best = 0; try { best = meilleurCoup(true).total; if (best > 0) eff = Math.min(1, r.total / best); } catch (e) { }
  // portée : le meilleur total possible avec cette main, comparé au mur (en %). Sert à distinguer
  // « rien ne passait » de « il y avait mieux à jouer ».
  const mesure = S.comp !== 'direct' && S.cible > 0, mx = mesure ? Math.round(best / S.cible * 100) : null, pr = mesure ? Math.round(r.total / S.cible * 100) : null, sb = Math.round((enAttaque() ? seuilBut() : 1) * 100);
  S.carnet = S.carnet || { tf: [], tirs: [], plongeons: [] };
  S.carnet.tf.push({ att: enAttaque(), type: S.type || '', combo: r.combo ? r.combo.id : '', coul: r.couleur ? r.couleur.n : 0, cons: (r.consignes || []).map(c => c.t), n: S.sel.length, total: r.total, eff: Math.round(eff * 100) / 100, mx, pr, sb });
}
function noterTir(moi, qualite, o) {
  if (!S || S.tuto) return; S.carnet = S.carnet || { tf: [], tirs: [], plongeons: [] };
  (moi ? S.carnet.tirs : S.carnet.plongeons).push(Object.assign({ q: qualite }, o));
}
// en fin de match : on verse le résumé dans la carrière
function verserCarnet(gp, gc) {
  if (!C || !S || S.tuto) return; const K = C.carnet = C.carnet || carnetVide(), m = S.carnet || { tf: [], tirs: [], plongeons: [] };
  K.matchs++;
  m.tf.forEach(t => {
    K.efficacite = (K.efficacite * K.tf + t.eff) / (K.tf + 1); K.tf++; K.cartesJouees += t.n;
    if (t.combo) K.combos[t.combo] = (K.combos[t.combo] || 0) + 1;
    if (t.coul === 3) K.trios++; if (t.coul === 4) K.cartons++;
    t.cons.forEach(c => (K.consignes[c] = (K.consignes[c] || 0) + 1));
    if (t.mx != null) {
      K.portee = K.portee || {}; const P = K.portee[`${C.div}${t.att ? 'A' : 'D'}`] = K.portee[`${C.div}${t.att ? 'A' : 'D'}`] || { tf: 0, hors: 0, occ: 0, ok: 0, rate: 0 };
      P.tf++; if (t.mx < 70) P.hors++; else if (t.mx < t.sb) P.occ++; else { P.ok++; if (t.pr < t.sb) P.rate++; }
    }
  });
  K.tirsCol = K.tirsCol || { G: 0, C: 0, D: 0 }; K.plongeonsCol = K.plongeonsCol || { G: 0, C: 0, D: 0 };
  m.tirs.forEach(t => { K.tirs[t.q] = (K.tirs[t.q] || 0) + 1; if (t.marque) K.tirs.buts++; if (t.col) K.tirsCol[t.col]++; });
  m.plongeons.forEach(t => { K.plongeons[t.q] = (K.plongeons[t.q] || 0) + 1; if (t.bonCote) K.plongeons.bonCote++; if (t.suivi) K.plongeons.indice = (K.plongeons.indice || 0) + 1; if (t.arret) K.plongeons.arrets++; if (t.col) K.plongeonsCol[t.col]++; });
  const eff = m.tf.length ? m.tf.reduce((a, t) => a + t.eff, 0) / m.tf.length : 1;
  K.derniers.unshift({ s: C.saison, j: C.journee, div: C.div, comp: S.comp || 'ligue', opp: S.opp, score: `${gp}-${gc}`, mur: Math.round(facteurAdversaire(S.opp) * 100) / 100,
    eff: Math.round(eff * 100) / 100, tf: m.tf.map(t => `${t.att ? 'A' : 'D'}:${t.combo || '-'}${t.coul ? '+c' + t.coul : ''}${t.cons.length ? '+' + t.cons.join('/') : ''}=${t.total}(${Math.round(t.eff * 100)}%${t.mx != null ? `|m${t.mx}` : ''})`).join(' '),
    tirs: m.tirs.map(t => t.q[0] + (t.marque ? '!' : '')).join(''), gb: m.plongeons.map(t => t.q[0] + (t.bonCote ? '' : 'x') + (t.arret ? '!' : '')).join('') });
  if (K.derniers.length > 40) K.derniers.length = 40;
}
