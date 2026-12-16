// =====================================================================
// TIRS : règles des occasions, penalties et plongeons (sans affichage)
// =====================================================================
// Jauge de frappe : vert = avantage au tireur, orange = avantage au gardien, rouge = raté.
// Le gardien adverse choisit un côté au hasard.
// geste : 'place' (zone verte large, moins sûr si le gardien devine), 'puissant' (zone étroite, passe souvent même deviné),
// 'pique' (Panenka, au centre : rentre si le gardien plonge, ridicule s'il reste debout). Sans geste : règle d'origine.
// faible : hauteur où le gardien est fragile ('H' ou 'B') ; s'il devine le côté mais que tu vises sa faiblesse, ça passe plus.
const GESTES = {
  place: { nom: 'Placé', vert: 1.15, txt: 'Zone verte large' },
  puissant: { nom: 'Puissant', vert: 0.72, txt: 'Passe même s’il devine' },
  pique: { nom: 'Piqué', vert: 0.75, txt: 'Au centre. S’il plonge : but' }
};
function issueFrappe(zone, qualite, gkChoix, o = {}) {
  const gk = gkChoix || pick(['G', 'C', 'D']), devine = zone[1] === gk, lucarne = zone === 'HG' || zone === 'HD', g = o.geste;
  const faible = devine && o.faible && zone[0] === o.faible ? 0.2 : 0;
  let marque, poteau = false;
  // v79 : les occasions passaient à 85-90 % chez les joueurs. Même parfaite et loin du gardien, une frappe peut finir
  // sur le poteau ou sur un réflexe ; une frappe moyenne (jaune) passe moins souvent.
  const reflexe = () => { const ok = hasard() >= 0.15; if (!ok) poteau = true; return ok; };
  if (qualite === 'rouge') marque = false;
  else if (g === 'pique') marque = gk !== 'C' ? (qualite === 'vert' || hasard() < 0.6) : hasard() < (qualite === 'vert' ? 0.05 : 0);
  else if (g === 'puissant') marque = qualite === 'vert' ? (!devine ? reflexe() : hasard() < (lucarne ? 0.62 : 0.48) + faible) : (!devine ? hasard() < 0.58 : hasard() < 0.12 + faible);
  else if (g === 'place') marque = qualite === 'vert' ? (!devine ? reflexe() : hasard() < (lucarne ? 0.42 : 0.22) + faible) : (!devine && hasard() < 0.55) || (devine && hasard() < faible);
  else marque = qualite === 'vert' ? (!devine ? reflexe() : hasard() < (lucarne ? 0.5 : 0.3)) : qualite === 'jaune' ? (!devine && hasard() < 0.6) : false;
  return { gk, devine, marque, poteau: poteau && !marque, horsCadre: qualite === 'rouge' };
}
// ---------- Fiche du gardien adverse ----------
// Chaque club a son gardien, au profil fixe (tiré de son nom) : côté où il plonge le plus, hauteur faible,
// envie de rester debout. Les grands gardiens sont plus équilibrés. Ta lecture de lui dépend de ton action.
function profilGardien(id) {
  let h = 2166136261; for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const r = k => ((h >>> k) & 1023) / 1023, f = ((typeof clubPar === 'function' && clubPar(id)) || { force: 0.7 }).force;
  const fav = r(0) < 0.42 ? 'G' : r(0) < 0.84 ? 'D' : 'C', reste = 0.14 + 0.22 * r(10), marque = (0.56 + 0.12 * r(20)) - 0.14 * f;
  const p = { G: 0, C: reste, D: 0 };
  if (fav === 'C') { p.C = Math.max(reste, 0.42); p.G = p.D = (1 - p.C) / 2; }
  else { const autre = fav === 'G' ? 'D' : 'G'; p[fav] = (1 - reste) * marque; p[autre] = (1 - reste) * (1 - marque); }
  return { fav, faible: r(5) < 0.5 ? 'H' : 'B', p };
}
// le choix final du gardien : son profil, mêlé à sa lecture de TES habitudes
function choixGardienAdverse() {
  const P = profilGardien(S.opp), LG = lectureGardien();
  const m = {}; ['G', 'C', 'D'].forEach(c => (m[c] = LG ? (P.p[c] + LG.p[c]) / 2 : P.p[c]));
  // une Panenka réussie dans le match, et il reste debout plus souvent : on ne la refait pas deux fois
  const k = Math.min(0.3, 0.14 * (S.piques || 0));
  if (k) { const reste = 1 - m.C, nc = m.C + k * reste; ['G', 'D'].forEach(c => (m[c] = m[c] * (1 - nc) / reste)); m.C = nc; }
  return m;
}
// le tireur : sa note, une carte de frappe d'élite, la fatigue, la pression d'une fin de match serrée ou d'une finale
function bonusTireur(ji) {
  const j = C.effectif[ji]; if (!j) return { v: 0, notes: [] };
  const notes = []; let v = 0;
  const n = Math.round((j.note - 5) * 1.2); if (n) { v += n; notes.push(`note ${n > 0 ? '+' : ''}${n}`); }
  if (C.cartes.some(c => c.ji === ji && c.t === 'frappe' && (c.r === 'epique' || c.r === 'legendaire'))) { v += 3; notes.push('tireur d’élite +3'); }
  if (S.type === 'cf' && traitDe(j) === 'cpa') { v += 6; notes.push('spécialiste des coups francs +6'); }
  if (S.disc && (S.disc.charge[ji] || 0) >= CH_ALERTE) { v -= 4; notes.push('fatigué −4'); }
  const serre = S.tf >= NB_TF - 2 && Math.abs(S.score.p - S.score.ia) <= 1, finale = S.info && S.info.tour === 'Finale';
  if ((serre || finale) && !estCadre(j)) { v -= 3; notes.push(finale ? 'pression de la finale −3' : 'pression de la fin de match −3'); }
  else if ((serre || finale) && estCadre(j)) notes.push('cadre : pas de pression');
  return { v, notes };
}
// Le gardien adverse lit TES tirs : sur au moins 6 tirs (carrière + 3× ce match), si un côté dépasse 42 %,
// il penche de ce côté. Plus son équipe est forte, plus il penche. Rien en Facile, ni en direct, ni au tutoriel.
function lectureGardien() {
  if (!S || S.tuto || S.comp === 'direct' || S.ombre) return null;
  const d = reglages().difficulte; if (d === 'facile' && S.comp !== 'defi') return null;
  const K = (typeof C !== 'undefined' && C && C.carnet && C.carnet.tirsCol) || {}, M = { G: 0, C: 0, D: 0 };
  ((S.carnet && S.carnet.tirs) || []).forEach(t => { if (t.col) M[t.col]++; });
  const L = {}; ['G', 'C', 'D'].forEach(c => (L[c] = (K[c] || 0) + 3 * M[c]));
  const n = L.G + L.C + L.D; if (n < 6) return null;
  const fav = ['G', 'C', 'D'].reduce((a, b) => (L[b] > L[a] ? b : a)), part = L[fav] / n;
  if (part <= 0.42) return null;
  const f = S.eq && S.eq.ia && S.eq.ia.force != null ? S.eq.ia.force : 0.7;
  const pen = Math.min(0.25, (part - 0.36) * 0.9) * (0.5 + 0.7 * f) * (d === 'difficile' ? 1.25 : 1);
  const p = { G: 1 / 3, C: 1 / 3, D: 1 / 3 }; p[fav] += pen; ['G', 'C', 'D'].filter(c => c !== fav).forEach(c => (p[c] -= pen / 2));
  return { fav, p, pen, part };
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
  const colTir = colImpose || (hasard() < 0.58 ? tendance : pick(['G', 'C', 'D'].filter(c => c !== tendance)));
  const zone = (hasard() < 0.5 ? 'H' : 'B') + colTir, bonCote = couverts.includes(colTir);
  // v79 : on encaissait 2 tirs sur 3. Plongeon parfait du bon côté : presque toujours arrêté ; et 8 % des tirs adverses
  // passent à côté, quoi que fasse le gardien.
  const aCote = hasard() < 0.08;
  const arret = !aCote && bonCote && (qualite === 'vert' ? hasard() < 0.93 : qualite === 'jaune' && hasard() < 0.55);
  return { zone, colTir, bonCote, arret, aCote };
}
// Qualité selon la position du curseur (0 à 1) et la largeur des zones vertes et orange (en %)
function qualiteJauge(pos, vert, orange) { const p = Math.abs(pos - 0.5) * 100; return p <= vert / 2 ? 'vert' : p <= orange / 2 ? 'jaune' : 'rouge'; }
