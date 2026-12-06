// =====================================================================
// LE CLUB GRANDIT : installations à acheter
// =====================================================================
// Elles appartiennent au club : en signant ailleurs, on repart des installations du nouveau club.
const INFRAS = {
  tribunes: { nom: 'Tribunes', ic: 'stade', niveaux: [80, 160, 280], effet: n => `+${[0, 8, 16, 25][n]} pièces par match à domicile`, txt: 'Plus de supporters, plus de recettes.' },
  boutique: { nom: 'Boutique du club', ic: 'maillot', niveaux: [60, 130, 240], effet: n => `+${[0, 4, 8, 12][n]} pièces après chaque match`, txt: 'Maillots et écharpes aux couleurs du club.' },
  pelouse: { nom: 'Pelouse et éclairage', ic: 'soleil', niveaux: [150, 300], effet: n => `+${n} point${n > 1 ? 's' : ''} sur chaque carte à domicile`, txt: 'Un billard sous les projecteurs : on joue mieux chez soi.' },
  entrainement: { nom: 'Centre d’entraînement', ic: 'sablier', niveaux: [90, 180, 320], effet: n => `entraînements et expérience +${25 * n} %${n >= 2 ? ', 2 séances par journée' : ''}`, txt: 'Les joueurs progressent plus vite.' },
  infirmerie: { nom: 'Infirmerie', ic: 'bouclier', niveaux: [80, 160], effet: n => n >= 2 ? 'risque de blessure 10 % (au lieu de 30)' : 'risque de blessure 20 % (au lieu de 30)', txt: 'Kiné, cryo, bons soins.' }
};
const infraClub = () => { C.infras = C.infras || {}; return (C.infras[C.club] = C.infras[C.club] || {}); };
const niveauInfra = k => (typeof C !== 'undefined' && C ? infraClub()[k] || 0 : 0);
const prixInfra = k => INFRAS[k].niveaux[niveauInfra(k)];
function acheterInfra(k) {
  const p = prixInfra(k); if (p == null || C.pieces < p) return false;
  C.pieces -= p; infraClub()[k] = niveauInfra(k) + 1; sauver(); return true;
}
// recettes après un match de carrière
const recettesMatch = dom => (dom ? [0, 8, 16, 25][niveauInfra('tribunes')] : 0) + [0, 4, 8, 12][niveauInfra('boutique')];
// Prix revus en décembre 2026 (les installations coûtaient trop cher pour ce qu'elles rapportaient) :
// ce qui a déjà été construit est remboursé de la différence, une seule fois.
const ANCIENS_PRIX_INFRAS = { tribunes: [150, 300, 500], boutique: [100, 200, 350], pelouse: [200, 400], entrainement: [120, 250, 450], infirmerie: [150, 300] };
function reequilibrerInfras() {
  if (!C || C.infraReeq != null) return 0;
  let rendu = 0;
  Object.values(C.infras || {}).forEach(I => Object.entries(I).forEach(([k, n]) => {
    for (let i = 0; i < n; i++) rendu += (ANCIENS_PRIX_INFRAS[k] ? ANCIENS_PRIX_INFRAS[k][i] : 0) - (INFRAS[k] ? INFRAS[k].niveaux[i] : 0);
  }));
  C.infraReeq = Math.max(0, rendu); C.pieces = (C.pieces || 0) + C.infraReeq; if (C.infraReeq) C.infraMsg = true;
  return C.infraReeq;
}
