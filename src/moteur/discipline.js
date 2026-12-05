// =====================================================================
// DISCIPLINE ET BLESSURES : ça dépend de ce que tu joues, avec une alerte avant chaque risque
// - Cartons : chaque tacle met le joueur sous tension, deux fois plus sur une défense ratée (selon son caractère) ;
//   marquage et interception comptent à moitié, seulement sur une défense ratée.
//   Tension 1 : averti (liseré jaune sur ses cartes). Averti puis tension 1,5 : carton jaune.
//   Avec un jaune : un tacle sur une défense ratée (ou tension 3) = rouge.
//   3 jaunes dans la saison = 1 match de suspension. Un rouge = 1 match.
// - Blessures : chaque temps fort joué charge le joueur (+1), chaque temps fort au repos le soulage (−0,5).
//   Charge 3 : essoufflé (alerte orange). Le rejouer alors fait courir un risque affiché, réduit par l'infirmerie.
//   Blessé : il sort (sans suite) ou serre les dents (−3 ce match, touché −2 au match suivant).
//   Se blesser en étant déjà touché : absent 1 match.
// =====================================================================
const CARACTERES = { calme: { nom: 'Calme', t: 0.5, ok: 0.25 }, normal: { nom: 'Normal', t: 1, ok: 0.5 }, rugueux: { nom: 'Rugueux', t: 1.5, ok: 1 } };
const escD = t => String(t || '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const T_AVERTI = 1, T_JAUNE = 1.5, T_ROUGE = 3, CH_ALERTE = 3;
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
  // ---- cartons de ton équipe : les tacles ----
  if (!att) {
    const rate = type === 'butAdverse' || type === 'tirAdverse';
    // le tacle pèse le plus ; un marquage ou une interception ne compte que sur une défense ratée, à moitié
    r.valides.filter(c => c.t === 'tacle' || c.t === 'marquage' || c.t === 'interception').forEach(c => {
      const ji = c.ji; if (D.rouge[ji]) return;
      const K = CARACTERES[caractere(C.effectif[ji], ji)], add = c.t === 'tacle' ? (rate ? K.t : K.ok) : (rate ? K.t * 0.5 : 0); if (!add) return;
      const avant = D.tension[ji] || 0;
      // jamais de jaune sans avertissement : le premier écart s'arrête à « averti »
      const t = avant < T_AVERTI ? Math.min(avant + add, T_JAUNE - 0.1) : avant + add; D.tension[ji] = t;
      if (D.jaune[ji] && (t >= T_ROUGE || (rate && c.t === 'tacle'))) { D.rouge[ji] = true; D.file.push({ id: 'rouge', ji, nom: C.effectif[ji].nom, deuxJaunes: true }); }
      else if (!D.jaune[ji] && t >= T_JAUNE) { D.jaune[ji] = true; D.file.push({ id: 'jaune', ji, nom: C.effectif[ji].nom, saison: (C.effectif[ji].jaunes || 0) + 1 }); }
      else if (t >= T_AVERTI && t - add < T_AVERTI && !D.avertiVu && (D.avertiVu = true)) D.file.push({ id: 'averti', ji, nom: C.effectif[ji].nom, car: K.nom });
    });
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
  averti: e => ({ titre: 'Attention', ic: 'feu', carton: 'averti', txt: `L’arbitre a ${e.nom} à l’œil (${e.car.toLowerCase()}). Un autre tacle sur une défense ratée et c’est le jaune.` }),
  jaune: e => ({ titre: 'Carton jaune', ic: 'feu', carton: 'jaune', txt: `${e.nom} est averti. ${e.saison >= 3 ? 'C’est son 3e de la saison : il sera suspendu au prochain match.' : `${e.saison}/3 cette saison.`} Un tacle sur une défense ratée et il sort.` }),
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
