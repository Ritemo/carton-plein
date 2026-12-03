// =====================================================================
// TIRS : règles des occasions, penalties et plongeons (sans affichage)
// =====================================================================
// Jauge de frappe : vert = avantage au tireur, orange = avantage au gardien, rouge = raté.
// Le gardien adverse choisit un côté au hasard.
function issueFrappe(zone, qualite, gkChoix) {
  const gk = gkChoix || pick(['G', 'C', 'D']), devine = zone[1] === gk, lucarne = zone === 'HG' || zone === 'HD';
  const marque = qualite === 'vert' ? (!devine || hasard() < (lucarne ? 0.5 : 0.3)) : qualite === 'jaune' ? (!devine && hasard() < 0.7) : false;
  return { gk, devine, marque, horsCadre: qualite === 'rouge' };
}
// ---------- Fiche du tireur ----------
// Le côté du tir suit une vraie répartition, que le gardien peut lire :
// - l'habitude du tireur (plus marquée dans les petits clubs, les grands sont plus équilibrés) ;
// - la situation (mené au score, il revient à son côté fort ; sur penalty, il évite le centre) ;
// - ta propre habitude : s'il te voit plonger souvent du même côté, il tire ailleurs.
// On ne devine jamais à coup sûr : au mieux, un gardien attentif est du bon côté une fois sur deux.
function ficheTireur(o) {
  const t = o.tendance, autres = ['G', 'C', 'D'].filter(c => c !== t), p = { G: 0, C: 0, D: 0 };
  p[t] = 0.4 + 0.12 * (1 - (o.force == null ? 0.5 : o.force)) + (o.mene ? 0.08 : 0);
  const reste = 1 - p[t];
  if (t === 'C') { p.G = reste / 2; p.D = reste / 2; } else { const opp = t === 'G' ? 'D' : 'G'; p[opp] = reste * 0.65; p.C = reste * 0.35; }
  if (o.penalty) { const c = p.C * 0.5; p.C -= c; p.G += c / 2; p.D += c / 2; }
  // il te lit : ton côté favori (sur au moins 5 plongeons) perd jusqu'à 15 points
  let lit = null; const L = o.lecture || {}, n = (L.G || 0) + (L.C || 0) + (L.D || 0);
  if (n >= 5) {
    const fav = ['G', 'C', 'D'].reduce((a, b) => ((L[b] || 0) > (L[a] || 0) ? b : a)), part = (L[fav] || 0) / n;
    if (part > 0.42) {
      const dep = Math.min(0.15, (part - 0.38) * 0.6, p[fav] - 0.08), aut = ['G', 'C', 'D'].filter(c => c !== fav), tot = p[aut[0]] + p[aut[1]];
      p[fav] -= dep; aut.forEach(c => (p[c] += dep * p[c] / tot)); lit = fav;
    }
  }
  return { p, lit };
}
function tirerCote(p) { const x = hasard(); return x < p.G ? 'G' : x < p.G + p.C ? 'C' : 'D'; }
// Course d'élan : le tireur penche vers son côté, mais pas toujours (plus l'information est bonne, plus c'est fiable)
function penchant(colTir, niveauInfo) {
  if (niveauInfo < 2) return null;
  const fiable = niveauInfo >= 3 ? 0.65 : 0.55;
  return hasard() < fiable ? colTir : pick(['G', 'C', 'D'].filter(c => c !== colTir));
}
// Plongeon : même du bon côté, rien n'est garanti. Vert : arrêt 85 %, orange : 45 %, rouge : raté.
function issuePlongeon(qualite, couverts, tendance, colImpose) {
  const colTir = colImpose || (hasard() < 0.5 ? tendance : pick(['G', 'C', 'D'].filter(c => c !== tendance)));
  const zone = (hasard() < 0.5 ? 'H' : 'B') + colTir, bonCote = couverts.includes(colTir);
  const arret = bonCote && (qualite === 'vert' ? hasard() < 0.85 : qualite === 'jaune' && hasard() < 0.45);
  return { zone, colTir, bonCote, arret };
}
// Qualité selon la position du curseur (0 à 1) et la largeur des zones vertes et orange (en %)
function qualiteJauge(pos, vert, orange) { const p = Math.abs(pos - 0.5) * 100; return p <= vert / 2 ? 'vert' : p <= orange / 2 ? 'jaune' : 'rouge'; }
