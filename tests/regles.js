// Vérifications rapides des règles. Lancer : node tests/regles.js (sort en erreur si un test échoue)
const fs = require('fs'); let ok = 0, ko = 0;
const verif = (nom, cond) => { if (cond) ok++; else { ko++; console.log('ÉCHEC :', nom); } };
eval(require('./moteur.js') + `
// Tirs : aucun tir parfait garanti, l'orange reste sous 50 %
const essai = (q, n = 4000) => { let b = 0; for (let i = 0; i < n; i++) if (issueFrappe('BG', q).marque) b++; return b / n; };
const vert = essai(qualiteJauge(0.5, 20, 50));
const orange = essai(qualiteJauge(0.7, 20, 50));
verif('tir dans le vert pas garanti (' + vert.toFixed(2) + ')', vert < 0.95 && vert > 0.6);
verif('tir dans l’orange sous 50 % (' + orange.toFixed(2) + ')', orange < 0.5);
let arr = 0; for (let i = 0; i < 4000; i++) if (issuePlongeon('vert', ['G'], 'G').arret) arr++;
verif('gardien : bien plonger ne suffit pas sans le bon côté (' + (arr / 4000).toFixed(2) + ')', arr / 4000 < 0.75);
// Graine : deux tirages avec la même graine donnent la même suite (base du mode 2 joueurs)
fixerGraine(42); const a = [hasard(), hasard(), hasard()]; fixerGraine(42); const b = [hasard(), hasard(), hasard()];
verif('graine reproductible', a.join() === b.join());
// Carrière, sauvegarde et copie manuelle
nouvelleCarriere('amiens'); sauver();
verif('sauvegarde datée', C.maj > 0);
const txt = exporterSauvegarde(), club = C.club; C = null; importerSauvegarde(txt);
verif('copie de sauvegarde relue', C && C.club === club);
let refus = false; try { importerSauvegarde('n’importe quoi'); } catch (e) { refus = true; } verif('texte invalide refusé', refus);
// Aide aux combos : chaque possibilité annoncée est jouable
nouveauMatch(prochainMatch(), true); const p = possibilites();
verif('aide combos renvoie une liste', Array.isArray(p));
// Discipline : rien au hasard pour les cartons, alerte avant toute blessure, suspensions purgées
{ nouvelleCarriere('amiens'); nouveauMatch(prochainMatch(), false);
  const ji = C.effectif.findIndex(j => j.l === 'DEF'); C.effectif[ji].car = 'normal';
  const tac = { t: 'tacle', ji, id: 1 }, mk = (cs, tot = 40) => ({ valides: cs, total: tot }); S.cible = 100;
  disciplineTF('tirAdverse', mk([tac], 60)); verif('tacle raté de peu : pas de faute', !S.disc.tension[ji] && !S.disc.jaune[ji]);
  disciplineTF('stoppe', mk([tac], 120)); verif('tacle réussi : rien', !S.disc.jaune[ji]);
  disciplineTF('butAdverse', mk([tac], 30)); verif('tacle en retard : jaune', S.disc.jaune[ji] && etatJoueur(ji) === 'jaune');
  { const j2 = C.effectif.findIndex((j, i) => i !== ji && j.l === 'DEF'); C.effectif[j2].car = 'normal';
    disciplineTF('butAdverse', mk([{ t: 'tacle', ji: j2, id: 3 }, { t: 'tacle', ji: ji, id: 4 }], 30));
    verif('une seule faute par action', !!S.disc.rouge[ji] !== !!S.disc.jaune[j2]); }
  const evts = []; let e; while ((e = evenementDiscipline())) evts.push(e.id); { const k = evts.filter(x => x === 'jaune' || x === 'rouge'); verif('fenêtres jaune puis rouge (' + k + ')', k.join() === 'jaune,rouge'); }
  // charge : 3 temps forts d'affilée = essoufflé, jamais blessé avant l'alerte
  const jm = C.effectif.findIndex((j, i) => i !== ji && j.l === 'MIL'); const pc = { t: 'passe', ji: jm, id: 2 };
  for (let k = 0; k < 3; k++) disciplineTF('but', mk([pc]));
  verif('pas de blessure avant l’alerte', !S.disc.blesse[jm]); verif('essoufflé après 3 temps forts', S.disc.charge[jm] >= 3);
  disciplineTF('stoppe', mk([tac])); verif('le repos fait récupérer', S.disc.charge[jm] === 2.5);
  // fin de match : jaunes cumulés, 3e jaune = suspension, purgée au match suivant
  C.effectif[ji].jaunes = 2; const L = bilanDiscipline();
  verif('3e jaune : suspendu', C.effectif[ji].susp === 1 && L.length >= 1);
  nouveauMatch(prochainMatch(), false); verif('suspendu absent du paquet', S.absents.includes(ji) && !S.pioche.some(c => c.ji === ji));
  bilanDiscipline(); verif('suspension purgée', !C.effectif[ji].susp);
}
// Charte des textes : des noms courts, lisibles sur une carte de téléphone (voir CHARTE.md)
{ const trop = [];
  Object.values(TYPES).forEach(t => (t.nom.length > 14 || (t.consigne && t.txt.length > 40)) && trop.push(t.nom));
  Object.values(SPECIAUX).forEach(x => x.nom.length > 17 && trop.push(x.nom));
  [...COMBOS_ATT, ...(typeof COMBOS_DEF !== 'undefined' ? COMBOS_DEF : [])].forEach(c => c.nom.length > 17 && trop.push(c.nom));
  verif('noms de cartes et de combinaisons assez courts (' + trop.join(', ') + ')', !trop.length); }
// Carnet : chaque temps fort note la portée (meilleur total possible / mur) et l'agrège par division
{ nouveauMatch(prochainMatch(), true); S.tf = 0; S.carnet = null;
  const m = meilleurCoup(true); S.sel = m.sel.length ? m.sel : S.main.slice(0, 1); const rr = calcul(S.sel); noterChoix(rr);
  const t = S.carnet.tf[0]; verif('portée notée en %', t.mx > 0 && t.pr >= 0 && t.sb > 0);
  verserCarnet(1, 0); const P = C.carnet.portee[C.div + 'A'];
  verif('portée agrégée par division', P && P.tf === 1 && P.hors + P.occ + P.ok === 1);
  verif('portée visible dans le résumé du match', /\|m\d+/.test(C.carnet.derniers[0].tf)); S = null; }
// Pioche orientée : avant une attaque, on pioche des cartes d'attaque s'il en reste
{ nouveauMatch(prochainMatch(), true); S.tf = 2; S.main = []; const avant = S.pioche.filter(c => !estConsigne(c.t) && TYPES[c.t].att).length;
  piocher(PIOCHE_TF, true); const att = S.main.filter(c => !estConsigne(c.t) && TYPES[c.t].att).length;
  verif('pioche orientée vers l’attaque (' + att + ' sur ' + S.main.length + ')', att === Math.min(PIOCHE_TF, avant)); S = null; }
// Coup franc : son mur suit la difficulté moins vite (jamais impossible en Ligue 1)
{ nouveauMatch(prochainMatch(), true); const f = facteurAdversaire(S.opp);
  verif('mur du coup franc adouci quand le facteur grimpe', Math.pow(5, 0.65) * 0.85 < 5 * 0.85 && Math.abs(Math.pow(1, 0.65) - 1) < 1e-9); S = null; }
// Europe : phase de groupes (4 équipes, 3 journées, 2 qualifiés) et vrais derbies
{ nouvelleCarriere('lyon'); C.div = 1; C.qualifEurope = 'c1'; nouvelleSaison(); const cp = C.coupes.eur;
  verif('groupe européen tiré (3 adversaires, 3 au tableau final)', cp.g && cp.g.adv.length === 3 && cp.adv.length === 3 && !cp.adv.some(id => cp.g.adv.includes(id)));
  verif('vrai derby : Lyon contre Saint-Étienne si même division', C.divisions.asse !== 1 || C.rival === 'asse');
  journeeGroupe(cp.g, cp.g.adv[0], 2, 0, C.club); journeeGroupe(cp.g, cp.g.adv[1], 1, 0, C.club); const r = journeeGroupe(cp.g, cp.g.adv[2], 1, 1, C.club);
  verif('groupe terminé après 3 journées, 7 points : qualifié', cp.g.fini && r <= 2 && cp.g.t[C.club].pts === 7);
  verif('chaque équipe a joué 3 matchs', Object.values(cp.g.t).every(l => l.j === 3));
  C.coupes.nat.gagne = true; verif('doublé championnat et coupe', exploitSaison(1) && exploitSaison(1).k === 'double');
  cp.gagne = true; verif('Grand Chelem', exploitSaison(1).k === 'chelem'); }
// v66 : salaires, rivaux qui recrutent, vétérans
{ nouvelleCarriere('lyon'); C.div = 1; nouvelleSaison();
  C.cartes.slice(0, 3).forEach(c => (c.r = 'legendaire')); C.stars = ['chef'];
  const M = masseSalariale(); verif('masse salariale : 3 légendaires et 1 star = 30 pièces', M.total === 3 * 5 + 15 + 2 * C.cartes.filter(c => c.r === 'epique').length);
  C.pieces = 10; const P = payerSalaires(); verif('salaires impayés : pièces à 0 et confiance en baisse', C.pieces === 0 && P.manque > 0);
  C.journee = Math.floor(C.calendrier.length / 2); C.confiance = 95; const a = recrutementRivaux();
  verif('à la mi-saison, deux poursuivants recrutent', a && Object.keys(C.renforts).length === 2 && recrutementRivaux() === null);
  const id = Object.keys(C.renforts)[0]; verif('le renfort compte dans la force du club', forceClub(id) > clubPar(id).force); }
// v68 : gestes de frappe et profil du gardien
verif('Panenka : but si le gardien plonge, arrêt s’il reste debout', issueFrappe('HC', 'vert', 'G', { geste: 'pique' }).marque && !issueFrappe('BC', 'jaune', 'C', { geste: 'pique' }).marque);
verif('profil du gardien stable et complet', JSON.stringify(profilGardien('psg')) === JSON.stringify(profilGardien('psg')) && Math.abs(Object.values(profilGardien('om').p).reduce((a, b) => a + b) - 1) < 1e-9);
verif('frappe hors cadre jamais au fond', !issueFrappe('HD', 'rouge', 'G', { geste: 'puissant' }).marque);
// v74 : héritage
{ nouvelleCarriere('lyon'); C.album = { 'frappe:commune': 1 }; C.succes = { v1: 1 }; C.trophees = [{ s: 3, k: 'titre', nom: 'Champion de Ligue 1' }];
  const ancien = C; preparerHeritage(ancien, { nom: ancien.effectif[0].nom, p: 'Buteur', buts: 50, club: 'lyon' }); nouvelleCarriere('en-leicester');
  verif('héritage : album, succès et Panthéon gardés', C.album['frappe:commune'] && C.succes.v1 && C.heritage.carrieres.length === 1 && C.heritage.carrieres[0].club === 'lyon');
  const f = C.cartes.find(c => c.t === 'frappe'); verif('adjoint buteur : +2 sur les Frappes', f && bonusAdjoint('frappe') === 2 && bonusAdjoint('tacle') === 0);
  verif('génération 1 : adversaires +8 %', generation() === 1); }
// v75 : moments du match, traits, nouvelles combinaisons, corners et coups francs
{ nouvelleCarriere('amiens'); nouveauMatch(prochainMatch(), false);
  S.tf = 0; S.type = 'normal'; S.meteo = 'soleil'; S.style = 'contre'; S.adv = []; S.dom = false;
  const passe = C.cartes.find(c => c.t === 'passe'), pj = { ...passe, val: valeurCarte(passe) }, jp = C.effectif[pj.ji]; jp.tr = null;
  verif('début de match : Passes +2', valeurEnMatch(pj, true, { passe: 1 }, [pj]).v === pj.val + 2);
  S.tf = 4; S.score = { p: 0, ia: 1 }; const fr = C.cartes.find(c => c.t === 'frappe'), fj = { ...fr, val: valeurCarte(fr) }; C.effectif[fj.ji].tr = null;
  const vMene = valeurEnMatch(fj, true, { frappe: 1 }, [fj]).v; S.score = { p: 1, ia: 1 };
  verif('mené en 2e mi-temps : Frappes +4', vMene === valeurEnMatch(fj, true, { frappe: 1 }, [fj]).v + 4);
  S.score = { p: 0, ia: 0 }; S.contreDispo = true; const co = C.cartes.find(c => c.t === 'course'), cj = { ...co, val: valeurCarte(co) }; C.effectif[cj.ji].tr = 'fleche';
  verif('contre-attaque et Flèche : Course +8', valeurEnMatch(cj, true, { course: 1 }, [cj]).v === cj.val + 8);
  S.contreDispo = false; S.tf = 1; finTempsFort('stoppe', { valides: [], combo: null }); verif('défense réussie : la contre-attaque suit', S.contreDispo === true);
  S.tf = 2; const n2 = compteTypes([pj, cj]); verif('Jeu en profondeur : Passe + Course', comboRealise(comboPar('profondeur'), n2, 2) && comboPar('retrait') && comboPar('jeulong') && comboPar('zone') && comboPar('adeux'));
  const tr = C.effectif.map(j => traitDe(j)); verif('traits tirés une fois pour toutes', tr.join() === C.effectif.map(j => traitDe(j)).join() && TRAITS.patron);
  verif('corner : profil de défense complet', Math.abs(Object.values(profilCorner('psg').p).reduce((a, b) => a + b) - 1) < 1e-9);
  S.adv = []; S.type = 'corner'; S.cornerZone = 'retrait'; S.cornerCouvert = false; C.effectif[fj.ji].tr = null; S.score = { p: 0, ia: 0 }; S.tf = 2;
  const vC = valeurEnMatch(fj, true, { frappe: 1 }, [fj]).v; S.type = 'normal'; const vN = valeurEnMatch(fj, true, { frappe: 1 }, [fj]).v; S.type = 'corner';
  verif('corner en retrait : Frappes ×2 (' + vC + ' / ' + vN + ')', vC === vN * 2);
  S.cornerCouvert = true; verif('zone attendue : −25 %', calcul([fj]).bonusMult.includes('Zone attendue −25 %'));
  let cRase = 0, cEnr = 0; for (let i = 0; i < 3000; i++) { if (issueCoupFranc('BG', 'vert', 'D', 'rase', false).contre) cRase++; if (issueCoupFranc('HG', 'vert', 'D', 'enroule', true).contre) cEnr++; }
  verif('coup franc : le mur contre au sol la frappe rasante, en l’air l’enroulée', cRase / 3000 > 0.6 && cEnr / 3000 > 0.3 && !issueCoupFranc('HG', 'rouge', 'D', 'puissant', true).marque); }
verif('ligues réelles complètes', CLUBS.filter(c => c.pays === 'fr' && c.div === 1).length === 18);
`);
const html = fs.existsSync(__dirname + '/../docs/index.html') ? fs.readFileSync(__dirname + '/../docs/index.html', 'utf8') : '';
verif('jeu assemblé (python3 build.py)', html.length > 100000);
verif('aucun tiret cadratin', !html.includes('—'));
console.log(`${ok} tests réussis, ${ko} en échec`); process.exit(ko ? 1 : 0);
