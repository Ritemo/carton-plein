// =====================================================================
// DISCIPLINE ET BLESSURES : ça dépend de ce que tu joues, avec une alerte avant chaque risque
// - Cartons : seul un tacle « en retard » est une faute : la défense était très loin du compte
//   (sous 40 % de leur attaque ; 55 % pour un rugueux, 25 % pour un calme). Un message prévient avant de jouer.
//   Faute : jaune (liseré jaune sur ses cartes). Une 2e faute du même joueur : rouge. Une seule faute par action.
//   3 jaunes dans la saison = 1 match de suspension. Un rouge = 1 match.
// - Blessures : chaque temps fort joué charge le joueur (+1), chaque temps fort au repos le soulage (−0,5).
//   Charge 3 : essoufflé (alerte orange). Le rejouer alors fait courir un risque affiché, réduit par l'infirmerie.
//   Blessé : il sort (sans suite) ou serre les dents (−3 ce match, touché −2 au match suivant).
//   Se blesser en étant déjà touché : absent 1 match.
// =====================================================================
const CARACTERES = { calme: { nom: 'Calme', retard: 0.25 }, normal: { nom: 'Normal', retard: 0.4 }, rugueux: { nom: 'Rugueux', retard: 0.55 } };
const escD = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const T_AVERTI = 1, CH_ALERTE = 3;
function caractere(j, i) {
  if (!j) return 'normal';
  if (!j.car) { const h = hacher((j.nom || '') + 'car' + (i || 0)) % 100, def = j.l === 'DEF'; j.car = h < (def ? 35 : 15) ? 'rugueux' : h >= 75 ? 'calme' : 'normal'; }
  return j.car;
}
const disciplineActive = () => !!(S && !S.tuto && !S.auto && !estAmical() && S.comp !== 'defi' && S.comp !== 'direct');
function risqueBlessure() { const inf = niveauInfra('infirmerie'); return inf >= 2 ? 0.1 : inf === 1 ? 0.2 : 0.3; }
function initDiscipline() {
  S.disc = { tension: {}, jaune: {}, rouge: {}, charge: {}, blesse: {}, file: [], adv: 0, advJaune: false };
  // suspendus et absents ne jouent pas ce match ; les « touchés » jouent diminués
  S.absents = []; S.touches = [];
  if (estAmical() || S.tuto) return;
  C.effectif.forEach((j, ji) => { if (j.vendu || j.parti) return; if ((j.susp || 0) > 0) S.absents.push(ji); else if (j.touche) S.touches.push(ji); });
  if (S.absents.length) S.pioche = S.pioche.filter(c => estConsigne(c.t) || !S.absents.includes(c.ji));
}
// état d'un joueur pendant le match, pour les badges des cartes
function etatJoueur(ji) {
  const D = S && S.disc; if (!D) return '';
  if (D.jaune[ji]) return 'jaune';
  if ((D.tension[ji] || 0) >= T_AVERTI) return 'averti';
  if ((D.charge[ji] || 0) >= CH_ALERTE) return 'souffle';
  return '';
}
function disciplineTF(type, r) {
  if (!disciplineActive() || !S.disc || !r || !r.valides) return;
  const D = S.disc, joues = [...new Set(r.valides.filter(c => !estConsigne(c.t)).map(c => c.ji))];
  const att = !!(r.valides[0] && TYPES[r.valides[0].t] && TYPES[r.valides[0].t].att);
  // ---- blessures : la charge de chacun ----
  const risque = risqueBlessure();
  joues.forEach(ji => {
    if (D.blesse[ji]) return;
    const avant = D.charge[ji] || 0;
    if (avant >= CH_ALERTE && hasard() < risque * (S.touches.includes(ji) ? 1.5 : 1)) { D.blesse[ji] = true; D.file.push({ id: 'blessure', ji, nom: C.effectif[ji].nom, risque }); }
    D.charge[ji] = avant + 1;
    if (avant < CH_ALERTE && D.charge[ji] >= CH_ALERTE && !D.souffleVu && !D.blesse[ji]) { D.souffleVu = true; D.file.push({ id: 'souffle', ji, nom: C.effectif[ji].nom, risque }); }
  });
  Object.keys(C.effectif).forEach(k => { const ji = +k; if (!joues.includes(ji) && D.charge[ji]) D.charge[ji] = Math.max(0, D.charge[ji] - 0.5); });
  // ---- cartons de ton équipe : seulement les tacles « en retard » ----
  // Un tacle est en retard quand la défense est loin du compte (moins de 55 % de leur attaque ; 70 % pour un rugueux, 40 % pour un calme).
  // Une seule faute par action au maximum : celle du joueur le plus exposé.
  if (!att) {
    const ref = refCible(), ratio = ref ? (r.total || 0) / ref : 1;
    const fautifs = r.valides.filter(c => c.t === 'tacle' && !D.rouge[c.ji]).map(c => ({ c, K: CARACTERES[caractere(C.effectif[c.ji], c.ji)] }))
      .filter(o => ratio < o.K.retard).sort((a, b) => (D.tension[b.c.ji] || 0) - (D.tension[a.c.ji] || 0) || b.K.retard - a.K.retard);
    const f = fautifs[0];
    if (f) {
      const ji = f.c.ji, t = (D.tension[ji] || 0) + 1; D.tension[ji] = t;
      const pct = Math.round(f.K.retard * 100);
      if (D.jaune[ji]) { D.rouge[ji] = true; D.file.push({ id: 'rouge', ji, nom: C.effectif[ji].nom, deuxJaunes: true }); }
      else { D.jaune[ji] = true; D.file.push({ id: 'jaune', ji, nom: C.effectif[ji].nom, saison: (C.effectif[ji].jaunes || 0) + 1, pct }); }
    }
  } else {
    // ---- cartons adverses : tes dribbles et tes courses qui passent les font fauter ----
    const reussi = type === 'but' || type === 'occasion';
    if (reussi && r.valides.some(c => c.t === 'dribble' || c.t === 'course')) {
      D.adv++;
      if (D.adv === 2) D.file.push({ id: 'jauneAdv' });
      if (D.adv >= 3 && !S.rougeAdv) D.file.push({ id: 'rougeAdv' });
    }
  }
}
// avant de jouer : la sélection contient-elle un tacle en retard ? (même règle que disciplineTF)
function tacleEnRetard(sel) {
  if (!disciplineActive() || !S.disc || enAttaque() || !sel.some(c => c.t === 'tacle')) return null;
  const ref = refCible(), ratio = ref ? calcul(sel).total / ref : 1, D = S.disc;
  const f = sel.filter(c => c.t === 'tacle' && !D.rouge[c.ji]).map(c => ({ c, K: CARACTERES[caractere(C.effectif[c.ji], c.ji)] })).filter(o => ratio < o.K.retard)
    .sort((a, b) => (D.tension[b.c.ji] || 0) - (D.tension[a.c.ji] || 0) || b.K.retard - a.K.retard)[0];
  if (!f) return null;
  const ji = f.c.ji, peine = D.jaune[ji] ? 'rouge' : 'jaune';
  return { nom: C.effectif[ji].nom, peine, pct: Math.round(f.K.retard * 100) };
}
// prochain événement de discipline à afficher entre deux temps forts (prioritaire sur les autres)
function evenementDiscipline() {
  const D = S && S.disc; if (!D || !D.file.length) return null;
  return D.file.shift();
}
// fin de match côté carrière : jaunes cumulés, suspensions, joueurs touchés
function bilanDiscipline() {
  const lignes = [];
  if (!S || estAmical() || S.tuto) return lignes;
  // ceux qui manquaient ce match ont purgé leur peine ; les touchés sont soignés
  (S.absents || []).forEach(ji => { const j = C.effectif[ji]; if (j && j.susp > 0) { j.susp--; if (!j.susp) delete j.raison; } });
  (S.touches || []).forEach(ji => { const j = C.effectif[ji]; if (j) delete j.touche; });
  const D = S.disc; if (!D || S.auto) return lignes;
  Object.keys(D.jaune).forEach(k => {
    const j = C.effectif[k]; if (!j || D.rouge[k]) return;
    j.jaunes = (j.jaunes || 0) + 1;
    if (j.jaunes >= 3) { j.jaunes = 0; j.susp = (j.susp || 0) + 1; j.raison = '3 jaunes'; lignes.push({ ic: 'carton-j', txt: `<b>${escD(j.nom)}</b> prend son 3e jaune : suspendu au prochain match` }); }
    else lignes.push({ ic: 'carton-j', txt: `<b>${escD(j.nom)}</b> : ${j.jaunes} jaune${j.jaunes > 1 ? 's' : ''} cette saison (suspendu à 3)` });
  });
  Object.keys(D.rouge).forEach(k => { const j = C.effectif[k]; if (!j) return; j.susp = (j.susp || 0) + 1; j.raison = 'rouge'; lignes.push({ ic: 'carton-r', txt: `<b>${escD(j.nom)}</b>, expulsé, est suspendu au prochain match` }); });
  Object.keys(D.blesse).forEach(k => {
    const j = C.effectif[k]; if (!j) return;
    if (D.blesse[k] === 'grave') { j.susp = (j.susp || 0) + 1; j.raison = 'blessé'; lignes.push({ ic: 'carton-b', txt: `<b>${escD(j.nom)}</b> s’est blessé une deuxième fois : absent au prochain match` }); }
    else if (D.blesse[k] === 'dents') { j.touche = 1; lignes.push({ ic: 'carton-b', txt: `<b>${escD(j.nom)}</b> a joué blessé : touché au prochain match (−2)` }); }
  });
  return lignes;
}
// textes des fenêtres entre deux temps forts
const TEXTE_DISC = {
  averti: e => ({ titre: 'Tacle en retard', ic: 'feu', carton: 'averti', txt: `${e.nom} a taclé alors que la défense était loin du compte (moins de ${e.pct} % de leur attaque). L’arbitre l’a à l’œil : un autre tacle en retard et c’est le jaune.` }),
  jaune: e => ({ titre: 'Carton jaune', ic: 'feu', carton: 'jaune', txt: `Tacle en retard de ${e.nom} : ta défense était sous ${e.pct} % de leur attaque. ${e.saison >= 3 ? 'C’est son 3e de la saison : il sera suspendu au prochain match.' : `${e.saison}/3 cette saison.`} Un tacle en retard de plus et il sort.` }),
  rouge: e => ({ titre: 'Carton rouge !', ic: 'feu', carton: 'rouge', txt: `Deuxième jaune pour ${e.nom} : expulsé. Ses cartes quittent le match, et il sera suspendu au prochain.` }),
  jauneAdv: () => ({ titre: 'Jaune pour eux', ic: 'feu', carton: 'jaune', txt: `${S.eq.ia.nom} ne suit plus tes dribbles : un défenseur est averti. Encore une action réussie en dribble ou en course et il sort.` }),
  rougeAdv: () => ({ titre: 'Rouge pour eux !', ic: 'feu', carton: 'rouge', txt: `Tes dribbleurs les ont usés : ${S.eq.ia.nom} finit à 10. Leurs objectifs baissent de 15 % jusqu’à la fin.` }),
  souffle: e => ({ titre: 'Essoufflé', ic: 'baisse', carton: 'souffle', txt: `${e.nom} a joué beaucoup de temps forts : ses cartes ont une pastille orange. Si tu le rejoues maintenant, il risque la blessure (${Math.round(e.risque * 100)} %). Un temps fort sans lui et il récupère.` }),
  blessure: e => ({ titre: 'Blessure', ic: 'baisse', carton: 'blesse', txt: `${e.nom} était essoufflé et se tient la cuisse (risque ${Math.round(e.risque * 100)} %).`, a: 'Le faire sortir (ses cartes quittent le match, pas de suite)', b: 'Il serre les dents (−3 ce match, touché au prochain)' })
};
function appliquerDiscipline(e, choix) {
  const D = S.disc;
  if (e.id === 'rouge') sortirJoueur(e.ji);
  if (e.id === 'rougeAdv') S.rougeAdv = true;
  if (e.id === 'blessure') {
    if (choix === 'a') { sortirJoueur(e.ji); D.blesse[e.ji] = S.touches.includes(e.ji) ? 'grave' : 'sorti'; }
    else { S.diminues = (S.diminues || []).concat(e.ji); D.blesse[e.ji] = S.touches.includes(e.ji) ? 'grave' : 'dents'; }
  }
}
