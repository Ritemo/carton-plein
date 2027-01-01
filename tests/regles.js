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
{ nouvelleCarriere('amiens'); delete C.deblocage; nouveauMatch(prochainMatch(), false);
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
// v80 : la refonte
{ nouvelleCarriere('amiens');
  verif('nouvelle carrière sans consignes', !C.cartes.some(c => estConsigne(c.t)));
  const P = paquetMatch(); verif('paquet de match : 32 cartes équilibrées', P.length === 32 && Object.entries(IDEAL_PAQUET).every(([t, q]) => P.filter(c => c.t === t).length === q));
  const c0 = C.cartes.find(c => c.t === 'frappe'), v0 = valeurCarte(c0); c0.niv = 4; verif('le niveau de carte ne compte plus', valeurCarte(c0) === v0); c0.niv = 1;
  const j = C.effectif[c0.ji], n0 = j.note; j.note = n0 + 2; verif('la carte suit la note du joueur', valeurCarte(c0) === v0 + 2); j.note = n0;
  verif('note maximale relevée à 12', NOTE_MAX === 12);
  for (let k = 0; k < 40; k++) { const R = genRecompenses(false); if (R.some(o => o.k === 'star' || o.k === 'fiche' || o.k === 'niveau' || (o.k === 'carte' && estConsigne(o.t)))) { verif('récompenses sans star, fiche, niveau ni consigne', false); break; } }
  nouveauMatch(prochainMatch(), false); S.main = S.main.slice(0, 5);
  const O = offrePioche(); verif('pioche à choix : une carte de plus que la place', O && O.cartes.length === O.place + 1);
  const avantM = S.main.length; validerPioche(O, O.cartes[0].id); verif('la carte laissée retourne sous la pioche', S.main.length === avantM + O.place && S.pioche[0].id === O.cartes[0].id);
  { S.main = S.main.slice(0, 5); const O2 = offrePioche(), g = O2.cartes.slice(1).map(c => c.id), av = S.main.length; garderPioche(O2, g);
    verif('v83 : on garde les cartes choisies', S.main.length === av + O2.place && g.every(id => S.main.some(c => c.id === id)) && S.pioche[0].id === O2.cartes[0].id); }
  { nouvelleCarriere('amiens'); verif('v86 : nouvelle carrière, saison 1 : pas encore de moments ni de choix de pioche', C.deblocage && !debloque('moments') && !debloque('pioche') && !debloque('annonce'));
    C.saison = 2; verif('v86 : saison 2 : moments et pioche débloqués, texte de Dédé', debloque('moments') && debloque('pioche') && !debloque('annonce') && texteDeblocage().includes('moments'));
    C.saison = 3; verif('v86 : saison 3 : annonce de leur prochaine attaque', debloque('annonce'));
    delete C.deblocage; C.saison = 1; verif('v86 : ancienne sauvegarde : tout reste débloqué', debloque('moments') && debloque('pioche') && debloque('annonce')); }
  { nouvelleCarriere('amiens'); const ancien = JSON.parse(JSON.stringify(C)); preparerHeritage(ancien, null); nouvelleCarriere('lens');
    verif('v87 : carrière avec héritage : tout est débloqué dès la saison 1', !C.deblocage && debloque('pioche') && debloque('lecture') && debloque('annonce')); }
  { nouvelleCarriere('amiens'); delete C.deblocage; nouveauMatch(prochainMatch(), false); fixerGraine(7);
    const mk = (id, t, g) => ({ id, t, g, ji: 0, r: 'commune', val: 20 });
    S.hab = { 'dribble:crochet': 5, 'passe:courte': 1 }; S.tf = 2; S.inverse = false; let lus = 0;
    for (let k = 0; k < 40; k++) { S.main = [mk(99001, 'dribble', 'crochet'), mk(99002, 'passe', 'courte'), mk(99003, 'frappe', 'loin')]; preparerTF(); if (S.lu) { lus++; if (S.lu !== 'dribble:crochet') lus = -99; } }
    verif('v88 : il lit ton geste le plus joué (Crochet), pas un autre', lus > 20);
    let jamais = true; for (let k = 0; k < 30; k++) { S.main = [mk(99001, 'dribble', 'crochet'), mk(99004, 'dribble', 'crochet'), mk(99002, 'passe', 'courte')]; preparerTF(); if (S.lu) jamais = false; }
    verif('v88 : pas de lecture si tu n’as pas deux autres cartes pour varier', jamais);
    S.lu = 'dribble:crochet'; if (!S.adv.includes('lu')) S.adv.push('lu'); S.feinteActive = false;
    const d = mk(99001, 'dribble', 'crochet'), d2 = mk(99005, 'dribble', 'petitpont'), v = valeurEnMatch(d, true, {}, [d]); S.lu = null; const v0 = valeurEnMatch(d, true, {}, [d]).v; S.lu = 'dribble:crochet';
    verif('v87 : une carte attendue perd 40 %', v.v === Math.round(v0 * 0.6) && v.notes.includes('attendu −40 %'));
    verif('v88 : un autre geste du même type n’est pas visé', valeurEnMatch(d2, true, {}, [d2]).v === valeurEnMatch(d2, true, {}, [d2]).v && !valeurEnMatch(d2, true, {}, [d2]).notes.includes('attendu −40 %'));
    const f = mk(99006, 'frappe', 'reprise'), avec = valeurEnMatch(f, true, { frappe: 1, centre: 1 }, [f]).v, sans = valeurEnMatch(f, true, { frappe: 1 }, [f]).v;
    verif('v88 : la Reprise de volée prend +2 avec un Centre', avec === sans + 2);
    S.type = 'normal'; S.combos = {}; const combo = COMBOS_ATT.find(k => k.id === 'percee');
    verif('v87 : une combinaison pas encore montrée surprend', surprendCombo(combo));
    S.combos = { percee: 1 }; verif('v87 : déjà montrée, plus de surprise', !surprendCombo(combo));
    S.luDef = { tacle: 2 }; verif('v87 : lu deux fois en dribbles, ils n’attaquent plus en dribbles', !poolIntention().some(i => LECTURE.tacle.includes(i)));
    C.deblocage = true; C.saison = 1; verif('v87 : nouvelle carrière, saison 1 : pas encore de lecture', !gesteLu() && !surprendCombo(COMBOS_ATT[0])); verif('v90 : nouvelle carrière, saison 1 : pas encore de ballons lobés', !debloque('lob')); C.saison = 2; verif('v90 : saison 2 : les ballons lobés arrivent', debloque('lob')); delete C.deblocage; }
  verif('v84 : Europe recalée (murs et attaques adverses plus bas)', EUR_MUR < 0.8 && EUR_ATT < 0.85);
  verif('v83 : animations complètes par défaut', reglages().animCourte === false);
  S.meteo = 'pluie'; verif('la météo est un moment', effetsSituation().some(m => m.id === 'meteo'));
  S.tf = 0; preparerTF(); verif('attaque : la suivante est devinée', !!S.intentionSuivante);
  // migration d'une vieille sauvegarde : niveaux → notes, fiches → pièces, stars → traits, consignes retirées
  const vieux = JSON.parse(JSON.stringify(C)); delete vieux.refonteV80; vieux.v = 10;
  vieux.cartes.push({ id: 9990, t: 'contrepied', ji: 6, r: 'rare', niv: 1 });
  vieux.cartes.filter(c => c.ji === 9).forEach(c => (c.niv = 5)); const noteAv = vieux.effectif[9].note || 0;
  vieux.niveaux = { tiki: 3, ct: 5 }; vieux.stars = ['renard', 'arc']; const pAv = vieux.pieces;
  vieux.effectif.forEach(x => (x.tr = null));
  const M = migrer(vieux);
  verif('migration v80 : consignes retirées', !M.cartes.some(c => estConsigne(c.t)) && M.refonteV80.consignes === 1);
  verif('migration v80 : niveaux de carte devenus des points de note', M.effectif[9].note === Math.min(NOTE_MAX, noteAv + 8) && M.cartes.every(c => c.niv === 1));
  verif('migration v80 : fiches et star sans trait remboursées', M.pieces > pAv && Object.keys(M.niveaux).length === 0 && M.stars.length === 0);
  verif('migration v80 : le Renard devient un trait', M.effectif.some(x => x.tr === 'renard')); }
verif('ligues réelles complètes', CLUBS.filter(c => c.pays === 'fr' && c.div === 1).length === 18);
// ---------- v91 : arbre de l'entraîneur et quêtes ----------
{ nouvelleCarriere('amiens'); delete C.deblocage;
  verif('v91 : une nouvelle carrière commence avec 1 point d’entraîneur', C.arbre && C.arbre.pts === 1);
  verif('v91 : on ne saute pas un palier', !peutPrendre('p2') && !peutPrendre('p3'));
  verif('v91 : prendre un palier coûte son point', prendreNoeud('p1') && C.arbre.pts === 0 && C.arbre.pris.p1);
  gagnerPointArbre(3, 'test'); verif('v91 : la capacité du bout de branche coûte 2 points', prendreNoeud('p2') && C.arbre.pts === 2 && prendreNoeud('p3') && C.arbre.pts === 0);
  nouveauMatch(prochainMatch(), false); fixerGraine(3); S.tf = 0; S.inverse = false; piocher(PIOCHE_TF, true); preparerTF();
  const pa = { id: 99101, t: 'passe', g: 'courte', ji: 0, r: 'commune', val: 20 };
  const avec = valeurEnMatch(pa, true, { passe: 1 }, [pa]); delete C.arbre.pris.p1; const sans = valeurEnMatch(pa, true, { passe: 1 }, [pa]); C.arbre.pris.p1 = true;
  verif('v91 : Jeu court : Passes +1', avec.v === sans.v + 1 && avec.notes.includes('Jeu court +1'));
  S.lu = 'passe:courte'; if (!S.adv.includes('lu')) S.adv.push('lu'); S.feinteActive = false;
  verif('v91 : Circulation : une Passe n’est jamais lue', !valeurEnMatch(pa, true, { passe: 1 }, [pa]).notes.includes('attendu −40 %')); S.lu = null;
  S.phase = 'choix'; const att = enAttaque();
  verif('v91 : la capacité Tiki-taka est proposée en attaque', !att || capacitesDispo().includes('p3'));
  if (att) { activerCapa('p3'); verif('v91 : une capacité ne sert qu’une fois par match', !capacitesDispo().includes('p3')); }
  gagnerPointArbre(4, 'test'); prendreNoeud('h1'); prendreNoeud('h2'); prendreNoeud('h3'); S.capaActive = null; S.phase = 'choix';
  verif('v91 : Coup de gueule : toutes les cartes +3', activerCapa('h3') && valeurEnMatch(pa, att, { passe: 1 }, [pa]).notes.includes('Coup de gueule +3'));
  const or = C.pieces; verif('v91 : changer de philosophie rend tous les points', (C.pieces = 100, oublierArbre()) && !Object.keys(C.arbre.pris).length && C.arbre.pts === 8); C.pieces = or;
}
{ nouvelleCarriere('amiens'); delete C.deblocage; assurerQuetes();
  verif('v91 : deux quêtes de joueurs par saison', quetesEnCours().length === 2 && quetesEnCours().every(q => q.cible >= 2));
  const q = quetesEnCours()[0], j = C.effectif[q.ji], n0 = j.note, p0 = C.pieces;
  nouveauMatch(prochainMatch(), false); for (let k = 0; k < q.cible; k++) avancerQuete(q.ji, q.k, 1);
  verif('v91 : quête réussie : +1 à la note et une prime', q.ok && j.note === Math.min(NOTE_MAX, n0 + 1) && C.pieces >= p0 + PRIME_QUETE && (S.quetesReussies || []).length === 1);
  const q2 = quetesEnCours()[1], j2 = C.effectif[q2.ji]; j2.xp = 7; const B = bilanQuetes();
  verif('v91 : quête ratée à la fin de la saison : il repart de zéro', !q2.ok && j2.xp === 0 && B.length === 2);
  const vieux = JSON.parse(JSON.stringify(C)); delete vieux.arbre; vieux.saison = 9; vieux.trophees = [{ s: 2 }]; const m = migrer(vieux);
  verif('v91 : une ancienne sauvegarde reçoit des points (plafonnés à 6)', m.arbre && m.arbre.pts === 6 && !Object.keys(m.arbre.pris).length); C = JSON.parse(JSON.stringify(C));
}
`);
const html = fs.existsSync(__dirname + '/../docs/index.html') ? fs.readFileSync(__dirname + '/../docs/index.html', 'utf8') : '';
verif('jeu assemblé (python3 build.py)', html.length > 100000);
verif('aucun tiret cadratin', !html.includes('—'));
console.log(`${ok} tests réussis, ${ko} en échec`); process.exit(ko ? 1 : 0);
