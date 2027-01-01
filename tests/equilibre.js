// Équilibrage : on simule des centaines de temps forts joués au mieux (la meilleure combinaison de la main)
// dans chaque compétition, et on vérifie que les taux de buts restent dans des fourchettes cibles.
// Une refonte qui casse l'Europe ou la Ligue 1 fait échouer ce test (CI). Lancer : node tests/equilibre.js [--detail]
const fs = require('fs'), path = require('path'); let ko = 0; const detail = process.argv.includes('--detail');
eval(require('./moteur.js') + `
const lireProfil = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'profils', f), 'utf8'));
// un match joué au mieux par le robot : à chaque temps fort, la combinaison la plus forte de la main
// un joueur « figé » : il a son geste préféré (le plus joué à sa 1re attaque) et y revient dès qu'il peut
function coupFige() {
  const att = enAttaque(), m = S.main.filter(c => TYPES[c.t].att === att), max = maxJouees();
  if (!att) return meilleurCoup();
  let best = [], bt = -1; S.aveugle = true;
  for (let mask = 1; mask < (1 << m.length); mask++) {
    const sel = m.filter((_, i) => mask & (1 << i)); if (sel.length > max) continue;
    const v = valeurCoup(calcul(sel)) + 400 * sel.filter(c => S.prefere && cleGeste(c) === S.prefere).length;
    if (v > bt) { bt = v; best = sel; }
  }
  S.aveugle = false;
  if (!S.prefere) { const n = {}; best.forEach(c => { const f = cleGeste(c); if (f) n[f] = (n[f] || 0) + 1; }); S.prefere = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; }
  return { sel: best };
}
function mesurer(charger, adv, n, fige) {
  const R = { lu: 0, surprise: 0, att: { but: 0, occasion: 0, rate: 0, n: 0, ratio: 0 }, def: { stoppe: 0, tirAdverse: 0, butAdverse: 0, n: 0, ratio: 0 } };
  for (let k = 0; k < n; k++) {
    charger(); fixerGraine(1000 + k);
    nouveauMatch(adv ? adv() : prochainMatch(), false);
    for (let tf = 0; tf < NB_TF; tf++) {
      if (tf) { S.tf = tf; piocher(PIOCHE_TF, true); preparerTF(); }
      const best = fige ? coupFige() : meilleurCoup();
      const r = calcul(best.sel), is = issue(r), cote = enAttaque() ? R.att : R.def;
      cote[is]++; cote.n++; cote.ratio += r.total / S.cible;
      if (enAttaque()) { if (S.lu) R.lu++; if (r.bonusMult.some(b => b.startsWith('Surprise'))) R.surprise++; }
      finTempsFort(is, r, is === 'occasion' || is === 'tirAdverse' ? { marque: hasard() < 0.5 } : null);
      S.main = S.main.filter(c => !best.sel.includes(c)); S.defausse.push(...best.sel);
    }
  }
  R.lu /= R.att.n; R.surprise /= R.att.n;
  for (const c of [R.att, R.def]) { for (const k in c) if (k !== 'n') c[k] = c[k] / c.n; }
  return R;
}
const pct = x => Math.round(x * 100) + ' %';
function cas(nom, charger, adv, n, cibles) {
  const R = mesurer(charger, adv, n), lignes = [];
  const verifie = (lib, v, [a, b]) => { const bon = v >= a && v <= b; if (!bon) ko++; lignes.push((bon ? '  ok ' : '  ÉCHEC ') + lib + ' ' + pct(v) + ' (cible ' + pct(a) + ' à ' + pct(b) + ')'); };
  verifie('buts sur nos attaques', R.att.but, cibles.but);
  verifie('attaques ratées', R.att.rate, cibles.rate);
  verifie('attaques adverses stoppées', R.def.stoppe, cibles.stoppe);
  verifie('buts encaissés sur leurs attaques', R.def.butAdverse, cibles.encaisse);
  console.log(nom + ' (' + n + ' matchs, ratio moyen att ' + R.att.ratio.toFixed(2) + ', déf ' + R.def.ratio.toFixed(2) + ', lu ' + pct(R.lu) + ', surprise ' + pct(R.surprise) + ')');
  if (detail || lignes.some(l => l.includes('ÉCHEC'))) lignes.forEach(l => console.log(l));
}
const N = +(process.env.EQ_N || 120);
const fort = lireProfil('l1_fort.json'), moyen = lireProfil('l1_moyen.json');
const charge = p => () => { C = migrer(JSON.parse(JSON.stringify(p))); };
// en Europe : phase de groupes de la Ligue des champions, pour les deux profils
const chargeEur = p => () => { charge(p)(); C.coupes.eur = { k: 'c1', tour: 0, elim: false, gagne: false, adv: ['de-leverkusen', 'it-napoli', 'it-inter'] }; };
// Fourchettes : larges, pour attraper les ruptures (un taux divisé par deux), pas les petites variations
// v87 : l'adversaire lit ton jeu. Varier doit rapporter nettement plus que rejouer toujours la même chose
{
  const v = mesurer(charge(moyen), null, N), f = mesurer(charge(moyen), null, N, true), ecart = v.att.but - f.att.but;
  const bon = ecart >= 0.03; if (!bon) ko++;
  console.log('Lecture du jeu, Ligue 1 moyenne : varier ' + pct(v.att.but) + ' de buts, jeu figé ' + pct(f.att.but) + ' (lu ' + pct(f.lu) + ' du temps)' + (bon ? '' : '  ÉCHEC : il faut au moins 3 points d’écart'));
}
cas('D3, nouvelle carrière', () => { nouvelleCarriere('amiens'); }, null, N, { but: [0.45, 0.9], rate: [0, 0.35], stoppe: [0.2, 0.7], encaisse: [0.05, 0.55] });
cas('Ligue 1, équipe moyenne', charge(moyen), null, N, { but: [0.35, 0.85], rate: [0, 0.4], stoppe: [0.15, 0.65], encaisse: [0.05, 0.6] });
cas('Ligue 1, équipe forte', charge(fort), null, N, { but: [0.4, 0.9], rate: [0, 0.35], stoppe: [0.2, 0.7], encaisse: [0.05, 0.55] });
cas('Europe, équipe forte contre Leverkusen', chargeEur(fort), () => ({ comp: 'eur', opp: 'de-leverkusen', dom: true, groupe: true }), N, { but: [0.2, 0.65], rate: [0, 0.4], stoppe: [0.1, 0.55], encaisse: [0.15, 0.7] });
cas('Europe, équipe forte contre Naples', chargeEur(fort), () => ({ comp: 'eur', opp: 'it-napoli', dom: false, groupe: true }), N, { but: [0.2, 0.65], rate: [0, 0.4], stoppe: [0.1, 0.55], encaisse: [0.15, 0.7] });
// v91 : un arbre d'entraîneur bien rempli (6 points, tout en passifs) renforce sans casser le jeu
{
  const arbre = P => () => { charge(P)(); C.arbre = { pts: 0, pris: { h1: true, h2: true, p1: true, p2: true, m1: true, m2: true } }; };
  const base = mesurer(charge(moyen), null, N), A = mesurer(arbre(moyen), null, N);
  const dA = A.att.but - base.att.but, dD = A.def.stoppe - base.def.stoppe, bon = dA <= 0.12 && dD <= 0.12 && dA >= 0;
  if (!bon) ko++;
  console.log('Arbre d’entraîneur (6 points), Ligue 1 moyenne : buts ' + pct(base.att.but) + ' → ' + pct(A.att.but) + ', attaques stoppées ' + pct(base.def.stoppe) + ' → ' + pct(A.def.stoppe) + (bon ? '' : '  ÉCHEC : l’arbre doit aider sans dépasser +12 points'));
}
cas('Europe, équipe moyenne contre Leverkusen', chargeEur(moyen), () => ({ comp: 'eur', opp: 'de-leverkusen', dom: true, groupe: true }), N, { but: [0.1, 0.75], rate: [0, 0.55], stoppe: [0.05, 0.5], encaisse: [0.2, 0.8] }); // jeune club en Europe : la difficulté monte aussi avec les années en Ligue 1
`);
console.log(ko ? ko + ' fourchette(s) dépassée(s)' : 'Équilibrage dans les fourchettes');
process.exit(ko ? 1 : 0);
