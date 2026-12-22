// Équilibrage : on simule des centaines de temps forts joués au mieux (la meilleure combinaison de la main)
// dans chaque compétition, et on vérifie que les taux de buts restent dans des fourchettes cibles.
// Une refonte qui casse l'Europe ou la Ligue 1 fait échouer ce test (CI). Lancer : node tests/equilibre.js [--detail]
const fs = require('fs'), path = require('path'); let ko = 0; const detail = process.argv.includes('--detail');
eval(require('./moteur.js') + `
const lireProfil = f => JSON.parse(fs.readFileSync(path.join(__dirname, 'profils', f), 'utf8'));
// un match joué au mieux par le robot : à chaque temps fort, la combinaison la plus forte de la main
function mesurer(charger, adv, n) {
  const R = { att: { but: 0, occasion: 0, rate: 0, n: 0, ratio: 0 }, def: { stoppe: 0, tirAdverse: 0, butAdverse: 0, n: 0, ratio: 0 } };
  for (let k = 0; k < n; k++) {
    charger(); fixerGraine(1000 + k);
    nouveauMatch(adv ? adv() : prochainMatch(), false);
    for (let tf = 0; tf < NB_TF; tf++) {
      if (tf) { S.tf = tf; piocher(PIOCHE_TF, true); preparerTF(); }
      const best = meilleurCoup(), r = calcul(best.sel), is = issue(r), cote = enAttaque() ? R.att : R.def;
      cote[is]++; cote.n++; cote.ratio += r.total / S.cible;
      S.main = S.main.filter(c => !best.sel.includes(c)); S.defausse.push(...best.sel);
    }
  }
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
  console.log(nom + ' (' + n + ' matchs, ratio moyen att ' + R.att.ratio.toFixed(2) + ', déf ' + R.def.ratio.toFixed(2) + ')');
  if (detail || lignes.some(l => l.includes('ÉCHEC'))) lignes.forEach(l => console.log(l));
}
const N = +(process.env.EQ_N || 120);
const fort = lireProfil('l1_fort.json'), moyen = lireProfil('l1_moyen.json');
const charge = p => () => { C = migrer(JSON.parse(JSON.stringify(p))); };
// en Europe : phase de groupes de la Ligue des champions, pour les deux profils
const chargeEur = p => () => { charge(p)(); C.coupes.eur = { k: 'c1', tour: 0, elim: false, gagne: false, adv: ['de-leverkusen', 'it-napoli', 'it-inter'] }; };
// Fourchettes : larges, pour attraper les ruptures (un taux divisé par deux), pas les petites variations
cas('D3, nouvelle carrière', () => { nouvelleCarriere('amiens'); }, null, N, { but: [0.45, 0.9], rate: [0, 0.35], stoppe: [0.2, 0.7], encaisse: [0.05, 0.55] });
cas('Ligue 1, équipe moyenne', charge(moyen), null, N, { but: [0.35, 0.85], rate: [0, 0.4], stoppe: [0.15, 0.65], encaisse: [0.05, 0.6] });
cas('Ligue 1, équipe forte', charge(fort), null, N, { but: [0.4, 0.9], rate: [0, 0.35], stoppe: [0.2, 0.7], encaisse: [0.05, 0.55] });
cas('Europe, équipe forte contre Leverkusen', chargeEur(fort), () => ({ comp: 'eur', opp: 'de-leverkusen', dom: true, groupe: true }), N, { but: [0.2, 0.65], rate: [0, 0.4], stoppe: [0.1, 0.55], encaisse: [0.15, 0.7] });
cas('Europe, équipe forte contre Naples', chargeEur(fort), () => ({ comp: 'eur', opp: 'it-napoli', dom: false, groupe: true }), N, { but: [0.2, 0.65], rate: [0, 0.4], stoppe: [0.1, 0.55], encaisse: [0.15, 0.7] });
cas('Europe, équipe moyenne contre Leverkusen', chargeEur(moyen), () => ({ comp: 'eur', opp: 'de-leverkusen', dom: true, groupe: true }), N, { but: [0.1, 0.75], rate: [0, 0.55], stoppe: [0.05, 0.5], encaisse: [0.2, 0.8] }); // jeune club en Europe : la difficulté monte aussi avec les années en Ligue 1
`);
console.log(ko ? ko + ' fourchette(s) dépassée(s)' : 'Équilibrage dans les fourchettes');
process.exit(ko ? 1 : 0);
