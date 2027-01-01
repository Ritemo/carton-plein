// =====================================================================
// MATCH
// =====================================================================
function lancerMatch() {
  Musique.stop(true);
  document.body.className = 'match';
  $('#barre-haut').innerHTML = ''; $('#nav').innerHTML = '';
  nouveauMatch(prochainMatch());
  document.body.classList.add(themeCompetition(S.comp));
  const met = METEOS[S.meteo], opp = S.eq.ia, inf = S.info, cr = S.opp === C.rival ? coachRival() : null;
  const finale = inf.tour === 'Finale', rv = !cr && typeof rivaliteAvec === 'function' ? rivaliteAvec(S.opp) : null;
  const euro = S.comp === 'eur' && !finale;
  const etoiles = n => `<svg class="ei-etoiles" viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return `<path transform="translate(${(36 * Math.cos(a)).toFixed(1)} ${(36 * Math.sin(a)).toFixed(1)}) scale(.55)" d="M0-10l2.9 6 6.6 1-4.8 4.6 1.2 6.5L0 5l-5.9 3.1 1.2-6.5L-9.5-3l6.6-1z"/>`; }).join('')}</svg>`;
  modal(`${euro ? `<div class="euro-intro">${etoiles(12)}<div class="ei-t lil">Soirée européenne</div><small>${inf.nom} · ${inf.tour}</small></div>` : ''}${finale ? `<div class="finale-intro">${tropheeSVG(S.comp === 'eur' ? 'eur' : 'nat', 74)}<div class="fi-t lil">Finale</div><small>Un seul match pour entrer dans l’histoire du club</small></div>` : ''}${rv ? `<div class="pique rv-pique">${img('feu', 'mini-ic')}<span><b>Rivalité</b> : ${rv.raison}.</span></div>` : ''}${cr ? `<div class="pique">${img('journal', 'mini-ic')}<span><b>${cr.nom}</b>, coach de ${opp.nom} : « ${pick(PIQUES)} »</span></div>` : ''}<div class="comp-tag lil ${S.comp === 'eur' ? 'europe' : S.comp === 'nat' ? 'coupe' : ''}">${inf.comp === 'ligue' ? inf.nom : inf.nom + ' · ' + inf.tour}</div><div class="coup-envoi">${blason(S.eq.p, 56)}<span class="lil">VS</span>${blason(opp, 56)}</div><h1 class="lil centre">${S.eq.p.nom} - ${opp.nom}</h1>
    <div class="regles"><div>${img('tactique')}<span><b>${STYLES[opp.style].nom}</b> : ${STYLES[opp.style].txt}.</span></div><div>${img(met.ic)}<span><b>${met.nom}</b> : ${met.txt}.</span></div><div class="defi">${img('medaille')}<span><b>Défi du match</b> : ${DEFIS.find(x => x.id === S.defi).txt} (+${PRIME_DEFI} pièces)</span></div></div>
    ${S.etude ? `<div class="etude">${img('ampoule')}<span><b>${opp.nom} t’a étudié</b> : ${[S.etude.att, S.etude.def].filter(Boolean).join(' et ')} ${S.etude.att && S.etude.def ? 'sont attendus' : 'est attendu'}. Varie tes combinaisons !</span></div>` : ''}
    <div class="btns"><button class="btn gros" id="mGo">Coup d'envoi</button></div>`, () => { if (finale) { const m = $('#ecran .boite'); if (m) m.classList.add('modal-finale'); Son.jingle(); } if (euro) { const m = $('#ecran .boite'); if (m) m.classList.add('modal-euro'); Son.init(); Son.hymne(); } $('#mGo').onclick = () => { Son.sifflet(false); fermerModal(); afficherMatch(); if (finale || euro || S.opp === C.rival || rv) setTimeout(() => chantSupporters(0.9), 900); }; });
}
// v80 : au plus deux pastilles au-dessus de l'action ; s'il y en a plus, une troisième « +n » ouvre la liste
function pastillesMatch(att) {
  const L = [];
  if (S.cornerZone) L.push(S.cornerCouvert ? `<span class="chip rouge">${img('mur')}Ils t’attendaient ${ZONES_CORNER[S.cornerZone].ou} : −25 %</span>` : `<span class="chip vert">${img('ampoule')}Leur défense était ${ZONES_CORNER[S.cornerDef].ou}</span>`);
  momentsDuCote(att).forEach(m => L.push(`<button class="chip moment ${Object.values(m.types).some(b => b < 0) ? 'rouge' : ''}" data-moment="${m.id}">${img(m.ic)}${m.chip}</button>`));
  if (!L.length) return '';
  return `<div class="effets-actifs moments">${L.slice(0, 2).join('')}${L.length > 2 ? `<button class="chip moment plus" data-moment="tous">+${L.length - 2}</button>` : ''}</div>`;
}
function afficherMatch() {
  if (!S || S.auto) return;
  if (S.type === 'penalty' && S.phase === 'choix') S.phase = 'penalty';
  if (cornerInteractif() && S.phase === 'choix' && !S.cornerZone) S.phase = 'corner';
  const att = enAttaque(), sp = TF_SPECIAUX[S.type];
  document.body.className = 'match' + (!att ? ' defense' : '') + (S.comp === 'direct' ? ' direct' : '') + ' ' + themeCompetition(S.comp);
  vue(`<div class="match-vue">
    <div id="tableau"><div class="club">${blason(S.eq.p, 36)}<span class="lil">${S.eq.p.court}</span></div><div class="centre-sc"><div class="sc lil">${S.score.p}<span>-</span>${S.score.ia}</div><div class="mn lil ${S.comp !== 'ligue' ? 'cp' : ''}">${S.phase === 'fin' ? 'TERMINÉ' : S.minute + "'"}</div></div><div class="club d">${blason(S.eq.ia, 36)}<span class="lil">${S.eq.ia.court}</span></div></div>
    <div class="ligne-frise"><div class="frise">${Array.from({ length: NB_TF }, (_, i) => { const h = S.histo[i]; return `<span class="${i % 2 === 0 ? 'a' : 'd'} ${i === S.tf ? 'now' : ''} ${i < S.tf ? 'fait' : ''}">${h === 'p' ? img('ballon') : h === 'ia' ? '<b>✕</b>' : h === 'var' ? '<b>VAR</b>' : ''}</span>`; }).join('')}</div>
    <div id="stars"><span class="star meteo">${img(METEOS[S.meteo].ic)}</span></div></div>
    <div id="adv"></div>
    ${S.advAnnulee ? `<div class="effets-actifs"><span class="chip on">${img('ampoule')}Le Stratège a lu : ${CARTES_ADV[S.advAnnulee].nom} annulé</span></div>` : ''}
    ${S.capaActive ? `<div class="effets-actifs"><span class="chip on">⚡ ${NOEUD[S.capaActive].nom}</span></div>` : ''}
    ${!enAttaque() && intentionsEvitees().length ? `<div class="effets-actifs"><span class="chip on">${img('ampoule')}Tu les as trop bien lus : ils changent de plan</span></div>` : ''}
    ${S.adv && S.adv.length ? `<div class="cartes-adv">${S.adv.map(k => { const A = CARTES_ADV[k]; const txt = k === 'lecture' && S.favori ? `${comboPar(S.favori.id).nom} : −1 au combo` : A.txt; return `<div class="carte-adv ${k === 'star' ? 'star' : ''}">${img(A.ic)}<div><b>${k === 'star' ? `Le numéro 10 de ${S.eq.ia.nom}` : A.nom}</b><small>${txt}</small></div></div>`; }).join('')}</div>` : ''}
    ${S.actif && S.actif.src.length ? `<div class="effets-actifs">${S.actif.src.map(t => `<span class="chip on">${img('etincelles')}${t}</span>`).join('')}</div>` : ''}
    ${pastillesMatch(att)}
    <div id="tuto-b"></div>
    <div id="action"></div>
    <div id="actions"></div>
    <div id="possibles"></div>
    <div id="main"></div>
  </div>`, 'match');
  Son.tension(0.02 + 0.08 * (S.tf / NB_TF));
  try { if (!localStorage.getItem('carton-plein-astuce-ic') && !S.tuto && document.querySelector('#stars .star')) { localStorage.setItem('carton-plein-astuce-ic', '1'); document.getElementById('stars').classList.add('astuce'); setTimeout(() => toast('Touche une icône en haut pour voir son effet. Appui long sur une carte : son détail.'), 1200); } } catch (e) { }
  document.querySelectorAll('#stars .star').forEach(el => (el.onclick = () => {
    if (el.classList.contains('meteo')) { const M = METEOS[S.meteo], mods = Object.entries(M.mod || {}).map(([t, v]) => `${TYPES[t].nom} ${v > 0 ? '+' : ''}${v}`).join(', '); return infoBulle(M.ic, M.nom, `${M.txt}.${mods ? ` ${mods}.` : ''}`); }
  }));
  document.querySelectorAll('[data-moment]').forEach(el => (el.onclick = () => {
    const E = effetsSituation();
    if (el.dataset.moment === 'tous') return infoBulle('ampoule', 'Ce qui compte ici', E.map(m => m.txt).join('. ') + '. La valeur de tes cartes en tient déjà compte.');
    const m = E.find(x => x.id === el.dataset.moment); if (m) infoBulle(m.ic, m.txt.split(' : ')[0], `${m.txt.split(' : ')[1]} pendant ce temps fort. La valeur de tes cartes en tient déjà compte.`);
  }));
  const adv = $('#adv');
  const nb = n => S.fourchette ? `<span class="fourch">${S.fourchette[0]}<small>-</small>${S.fourchette[1]}</span>` : `<span class="${n >= 100 ? 'l3' : ''}">${n}</span>`;
  // l'explication de la règle ne sert qu'aux débuts ; ensuite, la jauge la montre (seuils « occasion » et « but »)
  const explique = !!S.tuto || (!profil().experimente && (C.matchsCoach || 0) < 6);
  adv.classList.toggle('special', !!sp); adv.classList.remove('en-action'); adv.classList.toggle('compact', !explique && !sp);
  if (S.comp === 'direct') adv.innerHTML = `${blason(S.eq.ia, 40)}<div class="txt"><div class="titre lil">${echap(S.ami.pseudo)} ${att ? 'défend' : 'attaque'}</div><div class="sous">${att ? 'Il pose ses défenseurs en même temps que toi. Fais le plus gros total.' : 'Il prépare son attaque en même temps. Défends fort.'}</div></div><div class="cible ${att ? 'mur' : 'danger'} lil">${img(att ? 'mur' : 'feu', 'fond')}<span>?</span></div>`;
  else if (att) adv.innerHTML = `${blason(S.eq.ia, 40)}<div class="txt"><div class="titre lil">${sp ? sp.nom + ' !' : S.eq.ia.nom + ' défend'}</div>${sp ? `<div class="sous">${S.type === 'corner' && S.cornerZone ? `${zoneCorner().nom} : ${zoneCorner().txt}.` : sp.txt}</div>` : explique ? `<div class="sous">${S.fourchette ? 'Le mur est quelque part dans la fourchette : la jauge passe en fondu là où ça peut basculer.' : 'Dépasse le mur : <b>but</b>. Dès 70 % : <b>occasion</b>.'}</div>` : ''}</div><div class="cible mur lil">${img('mur', 'fond')}${nb(S.cible)}</div>`;
  else if (S.type === 'penalty') adv.innerHTML = `${blason(S.eq.ia, 40)}<div class="txt"><div class="titre lil">Penalty pour ${S.eq.ia.nom}</div><div class="sous">Faute dans la surface !</div></div><div class="cible danger lil">${img('filet', 'fond')}</div>`;
  else adv.innerHTML = `${blason(S.eq.ia, 40)}<div class="txt"><div class="titre lil">${S.eq.ia.nom} : ${comboPar(S.intention).nom}</div>${explique ? `<div class="sous">Atteins <b>${S.fourchette ? `${S.fourchette[0]} à ${S.fourchette[1]}` : S.cible}</b> avec tes défenseurs.</div>` : ''}</div><div class="cible danger lil">${img('feu', 'fond')}${nb(S.cible)}</div>`;
  zoneAction();
}
function zoneAction() {
  const att = enAttaque(), ac = $('#action'), bt = $('#actions'), mn = $('#main');
  const tb = $('#tuto-b'); if (tb) tb.innerHTML = bulleTuto();
  const pz = $('#possibles');
  if (pz) {
    const t = S.phase === 'choix' && !S.modeChange && !S.tuto ? indice() : '';
    pz.innerHTML = (S.pioche ? pileHTML(S.pioche.length, 'pioche') : '') + (t ? `<button class="pz-i">${img('ampoule', 'ic')}${t}</button>` : '<span class="pz-vide"></span>') + (S.defausse ? pileHTML(S.defausse.length, 'defausse') : '');
    // un tacle sélectionné alors que la défense est loin du compte : on prévient avant de jouer
    const tr = S.phase === 'choix' && !S.modeChange ? tacleEnRetard(S.sel) : null;
    if (tr) pz.insertAdjacentHTML('afterbegin', `<div class="pz-carton"><span class="mc ${tr.peine === 'rouge' ? 'carton-r' : 'carton-j'}"></span>Tacle en retard de ${echap(tr.nom)} (défense sous ${tr.pct} %) : ${tr.peine === 'jaune' ? 'carton jaune' : 'carton rouge'}</div>`);
    // toucher l'indice fait briller les cartes qui entrent dans une combinaison, sans dire laquelle jouer
    const b = pz.querySelector('.pz-i');
    if (b) b.onclick = () => {
      const ids = new Set(possibilites().filter(p => p.type === 'combo').flatMap(p => p.sel.map(c => c.id)));
      if (!ids.size) return;
      Son.clic(); document.querySelectorAll('#main .carte').forEach(el => { if (ids.has(+el.dataset.id)) { el.classList.remove('lueur'); void el.offsetWidth; el.classList.add('lueur'); } });
    };
  }
  bt.innerHTML = '';
  const ph = S.phase;
  if (ph === 'choix' || ph === 'calcul' || ph === 'attente') {
    const enCalc = ph === 'calcul' || ph === 'attente', r = enCalc ? S.anim.r : calcul(S.sel), vide = !S.sel.length && !enCalc;
    const pts = enCalc ? S.anim.pts : r.somme, mult = enCalc ? (S.anim.mult == null ? r.combo.mult : S.anim.mult) : r.mult, tot = enCalc ? (S.anim.total == null ? '?' : S.anim.total) : r.total;
    const sb = seuilBut();
    ac.innerHTML = `<div class="ruban lil ${vide ? 'vide' : ''}">${vide ? (S.modeChange ? 'Échange : touche les cartes à remplacer' : `${att ? 'Ton attaque' : 'Ta défense'} : jusqu'à ${maxJouees()} carte${maxJouees() > 1 ? 's' : ''}${S.main.some(c => estConsigne(c.t)) ? ' + 1 consigne' : ''}`) : r.combo.nom + (r.niv > 1 ? ` <small>niv. ${r.niv}</small>` : '')}</div>
      <div class="calcul"><div class="boite-pts"><span class="n lil">${vide ? 0 : pts}</span><small>points</small></div><div class="fois lil">×</div><div class="boite-mult"><span class="n lil">${vide ? 1 : fmt(mult)}</span><small>combo</small></div><div class="fois lil">=</div><div class="total"><span class="n lil">${vide ? 0 : tot}</span></div></div>
      ${jaugeHTML(att, sb)}
      <div class="jauge-etat"></div>
      <div class="detail">${vide ? '' : detailCalcul(r)}</div>
      ${!vide && r.futur && r.futur.length ? `<div class="futur">${img('sablier', 'mini-ic')} Au prochain temps fort : ${r.futur.map(t => TYPES[t].txt.replace('Ton prochain temps fort ', '').replace(' au prochain temps fort', '').replace('Prochain objectif adverse', 'objectif adverse')).join(' · ')}</div>` : ''}`;
    majJauge(enCalc ? (S.anim.total == null ? 0 : S.anim.total) : (vide ? 0 : r.total));
    if (ph === 'attente') bt.innerHTML = `<div class="attente-dir lil">${img('sablier', 'mini-ic')} ${echap(S.ami.pseudo)} choisit ses cartes…</div>`;
    if (ph === 'choix') {
      if (S.modeChange) bt.innerHTML = `<button class="btn" id="bChg">Valider l'échange</button><button class="btn sec" id="bAnn">Annuler</button>`;
      else if (!S.sel.length && !S.changements && !S.main.some(c => TYPES[c.t].att === att || TYPES[c.t].consigne)) bt.innerHTML = `<button class="btn gros" id="bPasse">${att ? 'Pas de carte d’attaque : passer' : 'Pas de défenseur : subir'}</button>`;
      else bt.innerHTML = `<button class="btn gros" id="bJouer" ${S.sel.length ? '' : 'disabled'}>${att ? 'Attaquer' : 'Défendre'}</button><button class="btn sec" id="bChg" ${S.changements ? '' : 'disabled'} aria-label="Changer des cartes">🔄 ${S.changements}</button>${capacitesDispo().length ? `<button class="btn rond capa ${localStorage.getItem('carton-plein-capa-vue') ? '' : 'nouveau'}" id="bCapa" aria-label="Capacité d’entraîneur">${img('eclair', 'capa-ic')}</button>` : ''}<button class="btn rond" id="bAide2" aria-label="Combinaisons">?</button>`;
    }
  } else if (ph === 'corner') {
    const P = profilCorner(S.opp), main = S.main.filter(c => TYPES[c.t].att);
    ac.innerHTML = `<div class="ruban lil">Corner ! Où le tires-tu ?</div>
      <div class="corner-zones">${Object.entries(ZONES_CORNER).map(([z, Z]) => { const n = main.filter(c => Z.types.includes(c.t)).length; return `<button class="cz" data-cz="${z}"><b class="lil">${Z.nom}</b><span class="cz-ics">${Z.types.map(t => img(ICT[t], 'mini-ic')).join('')}</span><small>${Z.txt}</small><small class="cz-main">${n ? `${n} carte${n > 1 ? 's' : ''} en main` : 'aucune carte en main'}</small><span class="cz-def"><i style="width:${Math.round(P.p[z] * 100)}%"></i></span><small class="cz-p">défendu ${Math.round(P.p[z] * 10) * 10} %</small></button>`; }).join('')}</div>
      <div class="sous-cage">Leur défense se place sur une zone. Si c’est la tienne : −25 % sur ton action.</div>`;
  } else if (ph === 'occasion' || ph === 'tirAdverse' || ph === 'penalty') {
    const moi = ph === 'occasion', pen = ph === 'penalty', gk = S.main.find(c => c.t === 'gardien');
    if (!moi && !S.tendance) S.tendance = { col: (S.ombre && S.ombre.tirs && pickPoids(S.ombre.tirs)) || pick(['G', 'C', 'D']) };
    if (!moi && S.comp !== 'direct' && !S.tirPrevu) S.tirPrevu = preparerTirAdverse(pen);
    const T = S.tirEtat || (S.tirEtat = { zone: null, col: null });
    const jauge = (vert, jaune) => `<div class="jauge-tir" id="jt"><i class="z-rouge"></i><i class="z-jaune" style="left:${50 - jaune / 2}%;width:${jaune}%"></i><i class="z-vert" style="left:${50 - vert / 2}%;width:${vert}%"></i><b id="curseur"></b></div>`;
    ac.innerHTML = `<div class="ruban lil">${moi ? (T.zone ? 'Frappe au bon moment !' : S.type === 'cf' && S.comp !== 'direct' ? 'Coup franc ! Lis le mur' : 'Occasion ! Vise une zone') : T.col ? 'Plonge au bon moment !' : pen ? 'Penalty ! Choisis ton côté' : S.eq.ia.nom + ' frappe ! Choisis ton côté'}</div>
      ${sceneTir({ moi, choix: true, zone: T.zone, col: T.col, gardienEq: moi ? S.eq.ia : S.eq.p, elan: !moi && !T.col && S.tirPrevu ? S.tirPrevu : null })}
      ${moi ? (T.zone ? `${jauge(T.vert, T.jaune)}<div class="sous-cage"><b class="c-vert">Vert</b> : avantage au tireur. <b class="c-orange">Orange</b> : avantage au gardien. <b class="c-rouge">Rouge</b> : à côté.</div>`
        : S.comp === 'direct' ? `<div class="sous-cage">${S.res.total} sur ${S.cible} : le gardien va plonger d'un côté.</div>` : choixTirHTML())
        : T.col ? `${jauge(T.vert, T.jaune)}<div class="sous-cage"><b class="c-vert">Vert</b> : arrêt assuré si tu es du bon côté. <b class="c-orange">Orange</b> : tu peux le toucher. <b class="c-rouge">Rouge</b> : plongeon raté.</div>`
        : S.comp === 'direct' ? `<div class="sous-cage">${echap(S.ami.pseudo)} vise en même temps que toi. À toi de deviner.</div>`
        : `<div class="sous-cage">${S.tirPrevu ? ficheHTML(S.tirPrevu) : ''}${pen && gk ? `<br><label class="sacrif"><input type="checkbox" id="sacr"> Sacrifier ton Gardien (${gk.val}) pour couvrir 2 côtés</label>` : ''}</div>`}`;
    if (moi && T.zone) { bt.innerHTML = `<button class="btn gros" id="bFrappe">Frapper !</button>`; lancerJauge(); }
    if (!moi && T.col) { bt.innerHTML = `<button class="btn gros" id="bPlonge">Plonger !</button>`; lancerJauge(); }
  } else if (ph === 'attenteTir') {
    const T = S.tirEtat || {}, moi = enAttaque();
    ac.innerHTML = `<div class="ruban lil">${moi ? 'Frappe partie…' : 'Plongeon choisi…'}</div>${sceneTir({ moi, choix: false, zone: T.zone, col: T.col, gardienEq: moi ? S.eq.ia : S.eq.p })}`;
    bt.innerHTML = `<div class="attente-dir lil">${img('sablier', 'mini-ic')} ${echap(S.ami.pseudo)} ${moi ? 'plonge' : 'frappe'}…</div>`;
  } else if (ph === 'tirRes') {
    const t = S.tir;
    const titre = t.moiTire ? (t.marque ? 'BUT !' : t.horsCadre ? 'À côté !' : t.contre ? 'Contré !' : t.poteau ? (t.zone[1] === 'C' ? 'Transversale !' : 'Poteau !') : 'Arrêté !') : (t.marque ? 'But adverse' : 'Arrêt !');
    ac.innerHTML = `<div class="ruban lil ${t.marque === t.moiTire ? 'gagne' : 'perd'}">${titre}</div>
      ${sceneTir({ moi: t.moiTire, final: t, gardienEq: t.moiTire ? S.eq.ia : S.eq.p })}
      <div class="sous-cage">${t.texte}</div>`;
    bt.innerHTML = `<button class="btn gros" id="bSuite">${S.tf === NB_TF - 1 ? 'Coup de sifflet final' : 'Temps fort suivant'}</button>`;
  } else {
    const r = S.res || { combo: {}, total: 0 };
    const R = {
      but: ['ballon', 'BUT !', `${r.combo.nom} à ${r.total} : le mur${S.fourchette ? ' était à' : ''} ${S.cible}${S.fourchette ? ', il a cédé' : ' a cédé'}.`, 'gagne'],
      rate: ['mur', 'Le mur tient', `${r.total}, trop peu : le mur était à ${S.cible}.`, 'perd'],
      stoppe: ['bouclier', 'Action stoppée !', `${r.combo.nom} à ${r.total} contre ${S.cible}.`, 'gagne'],
      butAdverse: ['feu', 'But adverse', `Ta défense (${r.total}) n'a rien pu faire contre ${S.cible}.`, 'perd']
    }[ph] || ['ballon', '', '', ''];
    if (S.comp === 'direct' && S.duelAdv) {
      const c = S.duelAdv.combo;
      R[2] = { but: `${r.total} contre sa défense (${S.cible}) : ça passe !`, rate: `Sa défense (${S.cible}) a tout bloqué.`, stoppe: `Ta défense (${r.total}) stoppe son ${c} (${S.cible}).`, butAdverse: `Son ${c} (${S.cible}) passe ta défense (${r.total}).` }[ph] || R[2];
    }
    ac.innerHTML = `<div class="resultat ${R[3]}">${img(R[0], 'icone-res')}<div><div class="titre-res lil">${R[1]}</div><div class="sous">${R[2]}</div></div></div>${S.dernierFilm && !REDUIT && S.comp !== 'direct' ? `<button class="btn sec petit revoir" id="bRevoir">${img('eclair', 'mini-ic')} Revoir l’action</button>` : ''}`;
    bt.innerHTML = `<button class="btn gros" id="bSuite">${S.tf === NB_TF - 1 ? 'Coup de sifflet final' : 'Temps fort suivant'}</button>`;
  }
  // main
  const visible = ph === 'choix' || ph === 'calcul' || ph === 'attente' || ph === 'corner';
  // ce que la carte vaut vraiment ici (météo, stars, cartes adverses, lecture...) avant même de la choisir
  const plusDe = c => {
    if (TYPES[c.t].consigne || TYPES[c.t].att !== att) return '';
    const autres = S.sel.filter(x => x.id !== c.id && TYPES[x.t].att === att), { v, notes } = valeurEnMatch(c, att, compteTypes([...autres, c]), [...autres, c]);
    if (v === c.val) return '';
    if (v === 0) return '0';
    if (v === c.val * 2) return '×2';
    return (v > c.val ? '+' : '') + (v - c.val);
  };
  mn.innerHTML = S.main.map((c, i) => {
    const sel = S.sel.some(x => x.id === c.id), utile = TYPES[c.t].att === att || !!TYPES[c.t].consigne;
    const jouee = sel && S.phase !== 'choix'; // validée : elle a quitté la main (posée sur le tapis), elle ne revient pas pendant l'animation
    const cls = (jouee ? 'jouee ' : '') + (sel ? 'sel ' : '') + (!visible || (!utile && !S.modeChange) ? 'off ' : '') + (S.modeChange && sel ? 'change ' : '') + (ph === 'choix' && !S.dejaVu ? 'distrib' : '');
    // une seule valeur sur la carte : celle qu'elle vaut vraiment ici (verte si elle monte, rouge si elle baisse) ; le détail à l'appui long
    const vm = visible && utile && !TYPES[c.t].consigne && TYPES[c.t].att === att ? (L => valeurEnMatch(c, att, compteTypes(L), L))([...S.sel.filter(x => x.id !== c.id && TYPES[x.t].att === att), c]).v : null;
    return carteHTML(c, { cls, final: vm != null && vm !== c.val ? vm : null, style: `--i:${i}`, disc: true, dos: cls.includes('distrib') });
  }).join('');
  if (!S.dejaVu && Son.carte && S.phase === 'choix') mn.querySelectorAll('.carte.distrib').forEach((e, k) => setTimeout(() => Son.carte(false), 90 + k * 70));
  S.dejaVu = true;
  mn.querySelectorAll('.carte').forEach(el => {
    el.onclick = () => { if (el.dataset.lp) { delete el.dataset.lp; return; } const c = S.main.find(x => x.id === +el.dataset.id); if (c) choisirCarte(c); };
    appuiLong(el, () => { const c = S.main.find(x => x.id === +el.dataset.id); if (c) { el.dataset.lp = '1'; detailCarteMatch(c); } });
  });
  const on = (id, f) => { const b = document.getElementById(id); if (b) b.onclick = f; };
  on('bJouer', jouer); on('bPasse', () => jouer(true)); on('bChg', changer); on('bAnn', () => { S.modeChange = false; S.sel = []; zoneAction(); }); on('bSuite', suiteTF); on('bRevoir', revoirAction); on('bAide2', aideCombos); on('bCapa', choisirCapa);
  ac.querySelectorAll('[data-cz]').forEach(b => (b.onclick = () => {
    Son.init(); Son.clic(); choisirZoneCorner(b.dataset.cz); S.phase = 'choix';
    if (S.cornerCouvert) { Son.perdu(); toast(`Ils t’attendaient ${ZONES_CORNER[S.cornerZone].ou} : −25 %`); } else Son.mult();
    afficherMatch();
  }));
  const zoneOk = z => { const g = gesteCourant(), Z = S.type === 'cf' && GESTES_CF[g] ? GESTES_CF[g].zones : null; return g === 'pique' ? z[1] === 'C' : Z ? z[0] === Z : true; };
  ac.querySelectorAll('[data-z]').forEach(b => (b.onclick = () => { if (!zoneOk(b.dataset.z)) return toast(gesteCourant() === 'pique' ? 'Le piqué se tire au centre' : gesteCourant() === 'enroule' ? 'Par-dessus le mur : vise en haut' : 'Sous le mur : vise à ras de terre'); choisirZone(b.dataset.z); }));
  ac.querySelectorAll('[data-geste]').forEach(b => (b.onclick = () => { Son.clic(); S.geste = b.dataset.geste; zoneAction(); }));
  ac.querySelectorAll('.z6[data-z]').forEach(b => b.classList.toggle('off', !zoneOk(b.dataset.z)));
  ac.querySelectorAll('[data-col]').forEach(b => (b.onclick = () => plonger(b.dataset.col)));
  if ((ph === 'tirAdverse' || ph === 'penalty') && S.tirPrevu && !(S.tirEtat && S.tirEtat.col)) animerElan();
  const bf = $('#bFrappe'); if (bf) bf.onclick = frapper;
  const bpl = $('#bPlonge'); if (bpl) bpl.onclick = plongeon;
  const jt = $('#jt'); if (jt) jt.onclick = () => (S.phase === 'occasion' ? frapper() : plongeon());
  stabiliserMain(); ajusterMain();
}
// la main ne doit jamais bouger sous le doigt : les blocs au-dessus ont des hauteurs fixes (CSS),
// et par sécurité le panneau ne rétrécit pas pendant la sélection d'un même temps fort.
function stabiliserMain() {
  const ac = $('#action'); if (!ac || !S) return;
  const cle = S.tf + ':' + S.phase;
  if (S.phase !== 'choix') { ac.style.minHeight = ''; S.hAction = null; return; }
  if (!S.hAction || S.hAction.cle !== cle) { ac.style.minHeight = ''; S.hAction = { cle, h: 0 }; }
  S.hAction.h = Math.max(S.hAction.h, ac.offsetHeight); ac.style.minHeight = S.hAction.h + 'px';
}
// v80.1 : toutes les cartes de la main ont la même taille, et la main rétrécit (un peu) pour que le match
// tienne dans l'écran sans défiler, même avec une grande police système.
function ajusterMain() {
  const v = $('#vue'), m = $('#main'); if (!v || !m || !document.body.classList.contains('match')) return;
  const cs = [...m.querySelectorAll('.carte')]; if (!cs.length) return;
  document.body.classList.remove('serre', 'sans-main'); m.classList.remove('sans-geste', 'mini'); m.style.removeProperty('--hc');
  const col = cs[0].getBoundingClientRect().width, nat = Math.round(col / 0.92), rangs = Math.ceil(cs.length / 4);
  m.style.setProperty('--hc', nat + 'px');
  // pendant une occasion, un tir ou un arrêt, la main ne sert pas : si elle fait défiler l'écran, on la range
  if (S.phase !== 'choix') { if (v.scrollHeight > v.clientHeight) document.body.classList.add('sans-main'); return; }
  const ajuste = () => { const trop = v.scrollHeight - v.clientHeight; if (trop > 0) m.style.setProperty('--hc', Math.max(Math.round(nat * (document.body.classList.contains("serre") ? 0.68 : 0.75)), nat - Math.ceil(trop / rangs)) + 'px'); return v.scrollHeight - v.clientHeight; };
  // encore trop haut (grande police) : on passe en écran serré (moins de texte au-dessus des cartes)
  if (ajuste() > 0) {
    document.body.classList.add('serre'); m.style.setProperty('--hc', nat + 'px');
    const ac = $('#action'); // le panneau garde sa hauteur pendant le temps fort (mesurée en mode serré)
    if (ac && S.phase === 'choix') { const cle = S.tf + ':serre'; if (!S.hSerre || S.hSerre.cle !== cle) S.hSerre = { cle, h: 0 }; ac.style.minHeight = ''; S.hSerre.h = Math.max(S.hSerre.h, ac.offsetHeight); ac.style.minHeight = S.hSerre.h + 'px'; }
    ajuste();
  }
  // v88 : cartes très tassées : on cache le geste écrit sous le type (il reste dans l'appui long), pour que le nom et la valeur ne se chevauchent pas
  m.classList.toggle('sans-geste', parseFloat(m.style.getPropertyValue('--hc')) < nat * 0.86);
  // et si elles deviennent minuscules (petit écran, grande police, beaucoup d'infos au-dessus) : plus d'image, une pastille plus petite
  m.classList.toggle('mini', parseFloat(m.style.getPropertyValue('--hc')) < 76);
}
addEventListener('resize', () => { if (typeof S !== 'undefined' && S && !S.auto) ajusterMain(); });
// détail du calcul : d'où viennent les points et le multiplicateur
function detailCalcul(r) {
  if (!r.valides.length) return `<span class="dc neutre">Aucune carte qui marque</span>`;
  const coul = b => /^(Trio|Carton plein)/.test(b) && r.couleur ? `style="--k:${COULEURS[r.couleur.k].hex}"` : '';
  const pts = `<span class="dc pts">Points : ${r.pts.map(p => p.v).join(' + ')}${r.plus ? ` + ${r.plus} fiche` : ''} = ${r.somme}</span>`;
  const total = r.bonusMult.filter(b => /Supporters|Contre-pied/.test(b));
  const mult = r.bonusMult.filter(b => !/Supporters|Contre-pied/.test(b));
  const notes = r.pts.filter(p => p.notes.length).map(p => `${TYPES[p.c.t].nom} ${p.notes.join(', ')}`);
  return `<div class="dc-ligne">${pts}</div>${notes.length ? `<div class="dc-ligne">${[...new Set(notes)].map(t => `<span class="dc note">${t}</span>`).join('')}</div>` : ''}<div class="dc-ligne"><span class="dc base">${r.combo.nom} ×${fmt(r.combo.mult)}</span>${mult.map(b => `<span class="dc ${/^(Trio|Carton plein)/.test(b) ? 'coul' : ''}" ${coul(b)}>${b}</span>`).join('')}<span class="dc egal">= ×${fmt(r.mult)}</span></div>`
    + (total.length ? `<div class="dc-ligne">${total.map(b => `<span class="dc tot">${b} sur le total</span>`).join('')}</div>` : '');
}
// =====================================================================
// LA JAUGE THERMOMÈTRE
// =====================================================================
// La piste est colorée selon le résultat : gris (rien) ou rouge sombre (but encaissé), orange (occasion / tir à arrêter),
// vert (but / action stoppée). Là où le mur est caché dans la fourchette, la couleur passe en fondu.
// Le total avance comme un curseur ; la partie déjà atteinte est allumée, le reste reste en veilleuse.
const COUL_JAUGE = { rien: '#4a4366', encaisse: '#8a2b3a', occ: '#ff9f2e', but: '#2fd16a' };
function zonesJauge(att, sb) {
  const R = refCible() * 1.3, F = S.fourchette || [S.cible, S.cible], s = att ? sb : 1, pc = v => Math.min(100, v / R * 100);
  return { o0: pc(0.7 * F[0]), o1: pc(0.7 * F[1]), b0: pc(s * F[0]), b1: pc(s * F[1]) };
}
function degradeJauge(Z, att) {
  const K = COUL_JAUGE, c0 = att ? K.rien : K.encaisse, f = n => n.toFixed(2) + '%';
  return `linear-gradient(90deg,${c0} 0 ${f(Z.o0)},${K.occ} ${f(Z.o1)} ${f(Z.b0)},${K.but} ${f(Z.b1)} 100%)`;
}
function jaugeHTML(att, sb) {
  if (S.comp === 'direct' && !S.duelAdv) return '<div class="jauge libre"><div class="rempli"></div><span class="curseur"></span></div>';
  const Z = zonesJauge(att, sb), g = degradeJauge(Z, att), net = !S.fourchette;
  return `<div class="jauge thermo" style="--piste:${g}"><div class="rempli" style="background:${g}"></div>
    <span class="repere occ ${net ? '' : 'flou'}" data-l="${att ? 'occasion' : 'tir'}" style="left:${(Z.o0 + Z.o1) / 2}%"></span>
    <span class="repere but ${net ? '' : 'flou'}" data-l="${att ? 'but' : 'arrêt'}" style="left:${(Z.b0 + Z.b1) / 2}%"></span>
    <span class="curseur">${img(att ? 'ballon' : 'bouclier')}</span></div>`;
}
// ce que vaut le total du moment, en clair
function etatJauge(total) {
  if (!total || (S.comp === 'direct' && !S.duelAdv)) return '';
  const att = enAttaque(), sb = att ? seuilBut() : 1, F = S.fourchette || [S.cible, S.cible];
  const o0 = Math.ceil(0.7 * F[0]), o1 = Math.ceil(0.7 * F[1]), b0 = Math.ceil(sb * F[0]), b1 = Math.ceil(sb * F[1]);
  if (att) {
    if (total >= b1) return '<b class="ok">But assuré</b>';
    if (total >= b0) return '<b class="peut">But possible</b> selon le mur, sinon occasion';
    if (total >= o1) return `<b class="occ">Occasion assurée</b> · but ${F[0] === F[1] ? '' : 'possible '}dès ${b0}`;
    if (total >= o0) return `<b class="occ">Occasion possible</b> · assurée dès ${o1}`;
    return `Pas d’occasion · il faut ${o0}${o0 === o1 ? '' : ' environ'}`;
  }
  if (total >= b1) return '<b class="ok">Action stoppée</b> à coup sûr';
  if (total >= b0) return '<b class="peut">Arrêt possible</b> selon leur attaque, sinon tir à arrêter';
  if (total >= o1) return `<b class="occ">Tir à arrêter</b> · stoppée ${F[0] === F[1] ? '' : 'peut-être '}dès ${b0}`;
  if (total >= o0) return `<b class="occ">Tir à arrêter</b> ou but encaissé`;
  return `But encaissé · il faut ${o0}${o0 === o1 ? '' : ' environ'} pour un tir à arrêter`;
}
function majJauge(total) {
  const e = document.querySelector('.jauge-etat'); if (e) e.innerHTML = etatJauge(total);
  const g = document.querySelector('.jauge .rempli'); if (!g) return;
  const pct = Math.min(100, total / (refCible() * 1.3) * 100);
  g.style.clipPath = `inset(0 ${(100 - pct).toFixed(2)}% 0 0)`;
  const cu = document.querySelector('.jauge .curseur'); if (cu) { cu.style.left = pct + '%'; cu.classList.toggle('vide', !total); }
  const sb = enAttaque() ? seuilBut() : 1, F = S.fourchette;
  // avec une fourchette : vert seulement si c'est sûr, jaune rayé si ça peut passer
  g.className = 'rempli ' + (S.comp === 'direct' && !S.duelAdv ? '' : F ? (total >= sb * F[1] ? 'ok' : total >= sb * F[0] ? 'peut' : total >= 0.7 * F[0] ? 'presque' : '') : total >= sb * S.cible ? 'ok' : total >= 0.7 * S.cible ? 'presque' : '');
}
function majCalcul() {
  const r = S.anim.r, p = document.querySelector('.boite-pts .n'), m = document.querySelector('.boite-mult .n'), t = document.querySelector('.total .n');
  if (p) p.textContent = S.anim.pts; if (m) m.textContent = fmt(S.anim.mult == null ? r.combo.mult : S.anim.mult);
  if (t) t.textContent = S.anim.total == null ? '?' : S.anim.total;
  // la jauge monte à chaque carte (points × combo du moment), puis se cale sur le total final
  majJauge(S.anim.total == null ? Math.round(S.anim.pts * (S.anim.mult == null ? r.combo.mult : S.anim.mult)) : S.anim.total);
  if (typeof majActionPlein === 'function') majActionPlein();
}
function choisirCarte(c) {
  if (S.phase !== 'choix') return;
  if (TYPES[c.t].att !== enAttaque() && !TYPES[c.t].consigne && !S.modeChange) { toast(enAttaque() ? 'Carte de défense : elle servira en défense' : 'Carte d’attaque : elle servira en attaque'); return; }
  Son.init(); Son.clic();
  const i = S.sel.findIndex(x => x.id === c.id);
  if (i >= 0) S.sel.splice(i, 1);
  else if (S.modeChange || peutAjouter(S.sel, c)) S.sel.push(c);
  else { toast(estConsigne(c.t) ? 'Une seule consigne par temps fort' : `${maxJouees()} carte${maxJouees() > 1 ? 's' : ''} maximum ici, plus 1 consigne`); return; }
  zoneAction();
}
function changer() {
  if (S.changements <= 0) return;
  Son.clic();
  if (!S.modeChange) { S.modeChange = true; S.sel = []; return zoneAction(); }
  if (!S.sel.length) { S.modeChange = false; return zoneAction(); }
  const n = S.sel.length; S.sel.forEach(c => { S.main = S.main.filter(x => x.id !== c.id); S.defausse.push(c); });
  S.changements--; S.sel = []; S.modeChange = false; S.dejaVu = false; piocher(n); zoneAction();
}
// =====================================================================
// JOURNAL DE JEU (télémétrie locale, dans la sauvegarde) : chaque temps fort, en bref.
// Sert à régler le jeu sur des faits : choix vs meilleur choix possible, durée des animations, gestes vus.
// Les 150 derniers temps forts, quelques Ko. Rien n'est envoyé ailleurs que ta propre sauvegarde.
// =====================================================================
function meilleurTotal(main, att) {
  // le plus gros total jouable avec cette main (sans consigne), pour savoir si le choix était évident
  const L = main.filter(c => !estConsigne(c.t) && TYPES[c.t].att === att), max = Math.min(maxJouees(), L.length);
  let best = 0;
  const rec = (i, pris) => {
    if (pris.length) { try { const t = calcul(pris).total; if (t > best) best = t; } catch (e) { } }
    if (pris.length >= max) return;
    for (let k = i; k < L.length; k++) { pris.push(L[k]); rec(k + 1, pris); pris.pop(); }
  };
  rec(0, []); return best;
}
function noterJeu(e) {
  if (!C || C.temp || S.tuto || S.auto) return;
  C.telem = (C.telem || []).concat(e).slice(-150);
}
const telemCarte = c => `${c.t}:${c.r[0]}${c.sp ? '*' : ''}:${c.val}`;
// accélération au toucher pendant l'action : 1er toucher ×3, 2e toucher ×8
let ACCEL = 1;
// le film complet de la dernière action, à vitesse normale (on peut toujours toucher pour accélérer)
async function revoirAction() {
  const F = S && S.dernierFilm; if (!F || SCENE && SCENE.ov) return;
  const ph = S.phase; S.phase = 'revoir'; ACCEL = 1; ANIM.ralenti = 1; Son.clic();
  SCENE = creerScene(F.r); if (!SCENE || !SCENE.ov) { S.phase = ph; return; }
  SCENE.ov.addEventListener('pointerdown', () => accelererAction());
  try {
    for (let i = 0; i < SCENE.pts.length; i++) await gesteSuivant(SCENE, () => {});
    await finAction(SCENE, F.t); await sleep(500);
  } catch (e) { }
  ACCEL = 1; ANIM.ralenti = 1; fermerActionPlein(); S.phase = ph; zoneAction();
}
function accelererAction() {
  ACCEL = ACCEL === 1 ? 3 : 8; ANIM.ralenti = 1 / ACCEL;
  const ov = SCENE && SCENE.ov; if (ov) { ov.classList.add('accel'); ov.dataset.accel = ACCEL === 3 ? '▶▶' : '▶▶▶'; }
  if (S && S.telemCour) S.telemCour.acc = ACCEL;
}
const pause = ms => sleep(ms / ACCEL);
async function jouer(force) {
  if (S.phase !== 'choix' || (!S.sel.length && force !== true)) return;
  Son.init();
  const r = calcul(S.sel);
  const t0 = performance.now(), att0 = enAttaque();
  S.telemCour = { s: C.saison, j: C.journee, c: S.comp, o: S.opp, tf: S.tf, a: att0 ? 1 : 0, ty: S.type || 'normal', m: S.main.map(telemCarte), p: S.sel.map(telemCarte), to: r.total, ci: S.cible, f: S.fourchette ? S.fourchette.slice() : null, co: r.combo ? r.combo.id : '', acc: 1, h: Date.now(), mo: momentsActifs().map(m => m.id), cz: S.cornerZone || undefined, cc: S.cornerCouvert ? 1 : undefined };
  setTimeout(() => { try { if (S && S.telemCour) S.telemCour.be = meilleurTotal(S.telemCour.main || [], att0); } catch (e) { } }, 0);
  S.telemCour.main = S.main.slice();
  ACCEL = 1; ANIM.ralenti = 1;
  noterChoix(r);
  S.phase = 'pose'; // plus de double appui pendant que les cartes se posent
  await poserCartes(S.sel);
  S.phase = 'calcul'; S.anim = { r, pts: 0, mult: null, total: null };
  zoneAction();
  SCENE = REDUIT ? null : creerScene(r);
  if (SCENE) SCENE.prevue = S.comp === 'direct' ? null : issue(r); // l'issue est connue d'avance : les gestes ne la contredisent pas
  if (SCENE && SCENE.ov) {
    SCENE.ov.addEventListener('pointerdown', () => accelererAction());
    try { if (!localStorage.getItem('carton-plein-astuce-accel')) { localStorage.setItem('carton-plein-astuce-accel', '1'); setTimeout(() => toast('Touche l’écran pour accélérer l’action'), 900); } } catch (e) { }
  }
  const compterCarte = (p, i) => {
    S.anim.pts += p.v; Son.tick(i);
    const el = document.querySelector(`#main .carte[data-id="${p.c.id}"]`);
    if (el && !SCENE) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); flotter(el, '+' + p.v); }
    majCalcul();
    if (SCENE) frapperChiffre('#apPts');
  };
  if (SCENE) {
    // l'animation mène : les points et le son tombent au contact du ballon
    // v80 : par défaut, on file jusqu'au geste décisif (la dernière carte) ; le film complet reste à « Revoir l'action »
    const court = reglages().animCourte !== false && SCENE.pts.length > 1;
    for (let i = 0; i < SCENE.pts.length; i++) {
      const avance = court && i < SCENE.pts.length - 1;
      if (avance && SCENE.ov) SCENE.ov.classList.add('avance'); ANIM.ralenti = avance ? 1 / 14 : 1 / ACCEL;
      await gesteSuivant(SCENE, () => compterCarte(SCENE.pts[i], i));
      if (avance && i === SCENE.pts.length - 2 && SCENE.ov) SCENE.ov.classList.remove('avance');
    }
    ANIM.ralenti = 1 / ACCEL;
  } else for (let i = 0; i < r.pts.length; i++) { compterCarte(r.pts[i], i); await sleep(360); }
  if (r.plus) { S.anim.pts += r.plus; flotterCentre('+' + r.plus + ' tactique'); majCalcul(); await pause(300); }
  S.anim.mult = r.mult; Son.mult(); majCalcul();
  const mb = document.querySelector('.boite-mult'); if (mb) { mb.classList.remove('slam'); void mb.offsetWidth; mb.classList.add('slam'); }
  if (SCENE) frapperChiffre('#apMult'); else secouer();
  etoilesActives(r).forEach(allumer);
  await pause(320);
  await compter(r.total);
  let t;
  if (S.comp === 'direct') { if (SCENE) SCENE.dire(0, 0, `${S.ami.pseudo} choisit ses cartes…`); try { t = await attendreDuel(r); } catch (e) { if (S) { toast(e.message === 'quitté' ? 'Match arrêté' : e.message); quitterDirect(); S = null; hub('amis'); } return; } }
  else t = issue(r);
  if (t === 'but' || t === 'stoppe') { const tt = document.querySelector('.total'); if (tt) tt.classList.add('enfeu'); }
  const sonFait = SCENE ? await finAction(SCENE, t) : false;
  // VAR : une fois sur dix environ, le but est vérifié ; parfois il est refusé (hors-jeu). Jamais en Facile contre toi.
  if (SCENE && (t === 'but' || t === 'butAdverse') && !S.tuto && S.comp !== 'direct' && hasard() < 0.1) {
    const annule = hasard() < 0.22 && !(t === 'but' && reglages().difficulte === 'facile');
    await varVerif(SCENE, annule);
    if (annule) { S.varAnnule = (S.varAnnule || 0) + 1; t = t === 'but' ? 'rate' : 'stoppe'; }
  }
  await pause(SCENE ? (sonFait && (t === 'but' || t === 'butAdverse') ? 500 : 450 + 350 * LENT) : 650);
  { const T = S.telemCour; if (T) { T.is = t; T.du = Math.round(performance.now() - t0); T.g = SCENE && SCENE.tireur ? SCENE.tireur.geste : null; T.dr = SCENE ? SCENE.nbDribbles || 0 : 0; delete T.main; noterJeu(T); S.telemCour = null; S.telemDernier = T; } }
  ACCEL = 1; ANIM.ralenti = 1;
  fermerActionPlein();
  document.querySelectorAll('#main .carte.sel').forEach(el => el.classList.add('part'));
  await sleep(250);
  retirerJouees(S.sel);
  activerConsignes(S.sel);
  if (r.consignes.some(c => c.t === 'relance')) toast('Relance rapide : +2 cartes');
  if (r.total > S.stats.meilleur) { S.stats.meilleur = r.total; S.stats.meilleurCombo = r.combo.nom; }
  S.res = r; S.issueType = t; S.dernierFilm = SCENE !== null || !REDUIT ? { r, t } : null;
  if (t === 'occasion' || t === 'tirAdverse') { S.phase = t; return zoneAction(); }
  S.marque = finTempsFort(t, r);
  S.phase = t;
  // l'action en images a déjà fêté le but (ou l'arrêt) : pas de deuxième célébration par-dessus
  if (t === 'but') { if (!sonFait) { Son.but(); celebrer('but', nomButeur()); } confettis(); if (Math.random() < 0.5) setTimeout(() => chantSupporters(0.8), 1500); } // un chant de temps en temps, pas à chaque but
  if (t === 'butAdverse') { if (!sonFait) Son.perdu(); flash('But adverse'); }
  if (t === 'stoppe') { if (!sonFait) { Son.arret(); const g = r.valides.find(c => c.t === 'gardien'); celebrer(g ? 'arret' : 'stop', g ? C.effectif[g.ji].nom : null); } }
  if (t === 'rate' && !sonFait) Son.perdu();
  rafraichirTableau(); zoneAction();
}
// ---------- Tirs : 6 zones, jauge de frappe, gardien qui plonge ----------
const ZONES = ['HG', 'HC', 'HD', 'BG', 'BC', 'BD'];
const nomZone = z => ({ H: 'en haut', B: 'à ras de terre' })[z[0]] + ' ' + cote(z[1]);
function gardienSVG(eq) {
  // gardien de face : maillot de gardien (couleur du club, ou contrastée si blanc), gants, short, chaussettes, ombre
  const m = eq.c1 === '#ffffff' ? eq.c2 : eq.c1, n = '1';
  return `<svg viewBox="0 0 60 70" class="gk-svg" aria-hidden="true">
    <ellipse cx="30" cy="68" rx="15" ry="2.6" fill="rgba(0,0,0,.35)"/>
    <rect x="21" y="52" width="7" height="14" rx="2.5" fill="#f0f0f0" stroke="#000" stroke-width="1.8"/><rect x="32" y="52" width="7" height="14" rx="2.5" fill="#f0f0f0" stroke="#000" stroke-width="1.8"/>
    <path d="M20 66 h9 v3 h-10z M31 66 h9 l1 3 h-10z" fill="#111"/>
    <rect x="19" y="44" width="22" height="11" rx="3" fill="#1c1240" stroke="#000" stroke-width="2"/>
    <path d="M10 27 L18 24 L18 34 L9 36 Z M50 27 L42 24 L42 34 L51 36 Z" fill="${m}" stroke="#000" stroke-width="2" stroke-linejoin="round"/>
    <rect x="17" y="23" width="26" height="24" rx="7" fill="${m}" stroke="#000" stroke-width="2.4"/>
    <path d="M17 31 h26" stroke="rgba(0,0,0,.25)" stroke-width="3"/>
    <text x="30" y="42" font-size="10" font-weight="900" text-anchor="middle" fill="#fff" stroke="#000" stroke-width="2" paint-order="stroke" font-family="system-ui,sans-serif">${n}</text>
    <path d="M25 23 l5 4 5-4" fill="none" stroke="#fff" stroke-width="1.6"/>
    <circle cx="30" cy="14" r="9" fill="#f1c9a5" stroke="#000" stroke-width="2.2"/><path d="M21 13 q1-9 9-9 q8 0 9 9 q-3-4-9-4 q-6 0-9 4z" fill="#2a1a10"/>
    <circle cx="27" cy="15" r="1" fill="#000"/><circle cx="33" cy="15" r="1" fill="#000"/>
    <g class="gant-g"><rect x="1" y="30" width="12" height="13" rx="4" fill="#c6ff3a" stroke="#000" stroke-width="2.2"/><path d="M3 30 v-4 M6 30 v-5 M9 30 v-5 M12 30 v-4" stroke="#000" stroke-width="1.6" stroke-linecap="round"/></g>
    <g class="gant-d"><rect x="47" y="30" width="12" height="13" rx="4" fill="#c6ff3a" stroke="#000" stroke-width="2.2"/><path d="M48 30 v-4 M51 30 v-5 M54 30 v-5 M57 30 v-4" stroke="#000" stroke-width="1.6" stroke-linecap="round"/></g>
  </svg>`;
}
// la cage vue de face : tribune derrière, panneaux, filet en profondeur, poteaux ronds, pelouse
function cageSVG() {
  return `<svg class="but-svg" viewBox="0 0 300 150" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="maille" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 5 L5 0 L10 5 L5 10 Z" fill="none" stroke="rgba(255,255,255,.42)" stroke-width=".9"/></pattern>
      <pattern id="foule" width="9" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r="1.8" fill="rgba(255,255,255,.16)"/><circle cx="6.5" cy="6.5" r="1.8" fill="rgba(255,210,63,.14)"/></pattern>
      <linearGradient id="poteau" x1="0" x2="1"><stop offset="0" stop-color="#c9d1e3"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#aab3c7"/></linearGradient>
      <linearGradient id="barre" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b7bfd2"/></linearGradient>
      <linearGradient id="fondCage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140c36"/><stop offset="1" stop-color="#2a1d62"/></linearGradient>
    </defs>
    <rect x="0" y="0" width="300" height="150" fill="url(#fondCage)"/>
    <rect x="0" y="0" width="300" height="104" fill="url(#foule)"/>
    <g font-family="system-ui,sans-serif" font-weight="900" font-size="9">
      <rect x="0" y="104" width="100" height="14" fill="#ffd23f"/><text x="50" y="114" text-anchor="middle" fill="#1c1240">CARTON PLEIN</text>
      <rect x="100" y="104" width="100" height="14" fill="#1c1240"/><text x="150" y="114" text-anchor="middle" fill="#ffd23f">FOOT DU DIMANCHE</text>
      <rect x="200" y="104" width="100" height="14" fill="#ffd23f"/><text x="250" y="114" text-anchor="middle" fill="#1c1240">CARTON PLEIN</text>
    </g>
    <rect x="0" y="118" width="300" height="32" fill="#2c8a45"/><rect x="0" y="126" width="300" height="9" fill="#33994f"/>
    <path d="M10 8 L28 18 L272 18 L290 8 Z" fill="rgba(255,255,255,.08)"/>
    <path d="M10 8 L28 18 L28 140 L10 150 Z M290 8 L272 18 L272 140 L290 150 Z" fill="rgba(0,0,0,.22)"/>
    <rect x="28" y="18" width="244" height="122" fill="url(#maille)"/>
    <path d="M10 8 L28 18 L28 140 L10 150 M290 8 L272 18 L272 140 L290 150" fill="url(#maille)" stroke="rgba(255,255,255,.3)" stroke-width=".8"/>
    <path d="M28 18 L272 18 L272 140 L28 140 Z" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1"/>
    <path d="M0 149 L300 149" stroke="#fff" stroke-width="2"/>
    <ellipse cx="13" cy="149" rx="8" ry="2" fill="rgba(0,0,0,.35)"/><ellipse cx="287" cy="149" rx="8" ry="2" fill="rgba(0,0,0,.35)"/>
    <rect x="6" y="5" width="8" height="146" rx="3" fill="url(#poteau)" stroke="#000" stroke-width="1.8"/>
    <rect x="286" y="5" width="8" height="146" rx="3" fill="url(#poteau)" stroke="#000" stroke-width="1.8"/>
    <rect x="6" y="4" width="288" height="8" rx="3.5" fill="url(#barre)" stroke="#000" stroke-width="1.8"/>
  </svg>`;
}
// le tireur adverse de face, pendant sa course d'élan (le corps penche via #tireurCorps)
function tireurSVG(eq) {
  const c1 = eq.c1, c2 = eq.c2 === eq.c1 ? '#ffffff' : eq.c2;
  return `<svg viewBox="0 0 40 60"><ellipse cx="20" cy="57" rx="11" ry="2.6" fill="rgba(0,0,0,.35)"/><g id="tireurCorps">
    <rect x="13" y="43" width="5" height="12" rx="2" fill="${c2}" stroke="#000" stroke-width="1.5"/><rect x="22" y="43" width="5" height="12" rx="2" fill="${c2}" stroke="#000" stroke-width="1.5"/>
    <path d="M12 55 h7 v3 h-8z M21 55 h7 l1 3 h-8z" fill="#111"/>
    <rect x="12" y="37" width="16" height="8" rx="2.5" fill="#1c1240" stroke="#000" stroke-width="1.6"/>
    <path d="M7 22 L12 20 L12 30 L6 32Z M33 22 L28 20 L28 30 L34 32Z" fill="${c1}" stroke="#000" stroke-width="1.6"/>
    <rect x="11" y="19" width="18" height="20" rx="6" fill="${c1}" stroke="#000" stroke-width="2"/>
    <rect x="18" y="19" width="4" height="20" fill="${c2}" opacity=".85"/>
    <circle cx="20" cy="11" r="7" fill="#c98a5e" stroke="#000" stroke-width="1.8"/><path d="M13 10 q0-7 7-7 q7 0 7 7 q-3-3-7-3 q-4 0-7 3z" fill="#1a120a"/>
  </g></svg>`;
}
const POS_ZONE = { HG: [19, 22], HC: [50, 22], HD: [81, 22], BG: [19, 60], BC: [50, 60], BD: [81, 60] };
const POS_GK = { G: 'translate(-112%,10%) rotate(-75deg)', C: 'translate(0,-28%)', D: 'translate(112%,10%) rotate(75deg)' };
// Le plongeon suit aussi la HAUTEUR : sur un arrêt, les gants vont au ballon (haut ou ras de terre) ;
// quand il avait deviné le côté mais que ça rentre, il part à la mauvaise hauteur (le ballon passe dessus ou dessous).
const POSES_GK = {
  G: { H: 'translate(-104%,-38%) rotate(-56deg)', B: 'translate(-116%,30%) rotate(-88deg)' },
  C: { H: 'translate(0,-46%) scale(1.04)', B: 'translate(0,18%) scale(1.08,.82)' },
  D: { H: 'translate(104%,-38%) rotate(56deg)', B: 'translate(116%,30%) rotate(88deg)' }
};
function poseGardien(t) {
  if (t.poseGk) return t.poseGk;
  const devine = !!t.zone && t.zone[1] === t.gk && !t.horsCadre;
  const haut = devine ? (t.marque ? t.zone[0] !== 'H' : t.zone[0] === 'H') : hasard() < 0.5;
  return (t.poseGk = POSES_GK[t.gk][haut ? 'H' : 'B']);
}
// ---------- tir adverse : fiche du tireur et course d'élan ----------
// Plus ta défense a approché leur total, mieux tu lis le tireur (niveau 1 à 3).
function preparerTirAdverse(pen) {
  const r = S.res && S.cible && S.res.total != null ? S.res.total / S.cible : 0.85;
  const niveau = pen ? 2 : r >= 0.9 ? 3 : r >= 0.8 ? 2 : 1;
  const lecture = { G: 0, C: 0, D: 0 }, K = (C && C.carnet && C.carnet.plongeonsCol) || {}, M = S.mesPlongeons || {};
  ['G', 'C', 'D'].forEach(c => (lecture[c] = (K[c] || 0) + 2 * (M[c] || 0)));
  const f = ficheTireur({ tendance: S.tendance.col, force: S.eq.ia.force, mene: S.score.ia < S.score.p, penalty: pen, lecture });
  const colTir = tirerCote(f.p);
  return { p: f.p, lit: f.lit, niveau, colTir, penche: penchant(colTir, niveau), t0: performance.now(), duree: jaugeDure() ? 2600 : 3200, raf: 0 };
}
function ficheHTML(P) {
  const pc = c => Math.round(P.p[c] * 100), arr = c => (P.niveau >= 3 ? pc(c) : Math.round(pc(c) / 10) * 10);
  const fav = ['G', 'C', 'D'].reduce((a, b) => (P.p[b] > P.p[a] ? b : a));
  const lecture = ['', 'Lecture floue : ta défense était loin de leur total.', 'Lecture correcte.', 'Lecture fine : ta défense les a presque arrêtés.'][P.niveau];
  return `<div class="fiche-tireur"><div class="ft-t lil">Fiche du tireur</div>
    ${P.niveau === 1 ? `<div class="ft-flou">Il préfère tirer <b>${cote(fav)}</b>.</div>`
      : `<div class="ft-barres">${['G', 'C', 'D'].map(c => `<div class="ft-b"><i style="height:${arr(c)}%"></i><span>${arr(c)} %</span><small>${{ G: 'Gauche', C: 'Centre', D: 'Droite' }[c]}</small></div>`).join('')}</div>`}
    ${P.lit ? `<div class="ft-lit">${img('ampoule', 'mini-ic')} Il a remarqué que tu plonges souvent ${cote(P.lit)}.</div>` : ''}
    <div class="ft-aide">${lecture}${P.niveau >= 2 ? ' Regarde sa course d’élan : elle peut le trahir… ou te tromper.' : ''}<br><b>Plonge tôt</b> : zone verte large. <b>Attends</b> : tu le lis mieux, mais la zone rétrécit.</div>
    <div class="ft-elan"><i id="elanVert"></i></div></div>`;
}
// anime la course d'élan ; sans choix à la fin, le gardien reste au centre
function animerElan() {
  const P = S && S.tirPrevu; if (!P || (S.tirEtat && S.tirEtat.col)) return;
  cancelAnimationFrame(P.raf);
  const pas = () => {
    if (!S || S.tirPrevu !== P || (S.tirEtat && S.tirEtat.col)) return;
    const u = Math.min(1, (performance.now() - P.t0) / P.duree), el = $('#tireurElan'), corps = $('#tireurCorps'), ev = $('#elanVert');
    if (el) el.style.transform = `translate(${(-150 + 110 * u).toFixed(1)}%, ${(-20 * u).toFixed(1)}%) scale(${(1 - 0.15 * u).toFixed(3)})`;
    const k = Math.max(0, Math.min(1, (u - 0.35) / 0.55)), sens = { G: -1, C: 0, D: 1 }[P.penche] || 0, deg = (P.niveau >= 3 ? 13 : 7) * sens * k * k;
    if (corps) corps.setAttribute('transform', `rotate(${deg.toFixed(1)} 20 50)`);
    if (ev) ev.style.transform = `scaleX(${(1.3 - 0.7 * u) / 1.3})`;
    if (u >= 1) return plonger('C');
    P.raf = requestAnimationFrame(pas);
  };
  P.raf = requestAnimationFrame(pas);
}
function sceneTir(o) {
  const f = o.final;
  const zonesHTML = o.choix && o.moi && !o.zone ? `<div class="zones6">${ZONES.map(z => `<button class="z6" data-z="${z}" aria-label="Viser ${nomZone(z)}"><i class="viseur"></i></button>`).join('')}</div>`
    : o.choix && !o.moi && o.col ? `<div class="zones3 fixe">${['G', 'C', 'D'].map(c => `<span class="z3 ${c === o.col ? 'vise' : ''}"></span>`).join('')}</div>`
    : o.choix && !o.moi ? `<div class="zones3">${['G', 'C', 'D'].map(c => `<button class="z3" data-col="${c}" aria-label="Plonger ${cote(c)}"><i class="gant-ic ${c}"></i><small>${{ G: 'Gauche', C: 'Centre', D: 'Droite' }[c]}</small></button>`).join('')}</div>`
    : o.zone ? `<div class="zones6 fixe">${ZONES.map(z => `<span class="z6 ${z === o.zone ? 'vise' : ''}">${z === o.zone ? '<i class="viseur"></i>' : ''}</span>`).join('')}</div>` : '';
  const gkT = f ? poseGardien(f) : 'none';
  const bp = f ? (f.contre ? [50 + (POS_ZONE[f.zone][0] - 50) * 0.15, 70] : f.horsCadre ? [POS_ZONE[f.zone][0], -6] : f.marque ? POS_ZONE[f.zone] : f.rebond) : [50, 92];
  return `<div class="scene-tir ${f && f.marque ? 'filet-bouge' : ''}">
    ${cageSVG()}
    ${zonesHTML}
    <div class="gk" style="transform:${gkT}">${gardienSVG(o.gardienEq)}</div>
    ${S && S.type === 'cf' && o.moi && S.comp !== 'direct' ? `<div class="mur-cf ${f && f.saute ? 'saute' : ''}" aria-hidden="true">${Array.from({ length: 4 }, (_, i) => `<span style="--i:${i}">${tireurSVG(o.gardienEq)}</span>`).join('')}</div>` : ''}
    ${o.elan ? `<div class="tireur-elan" id="tireurElan" aria-hidden="true">${tireurSVG(S.eq.ia)}</div>` : ''}
    <img class="balle-t" src="${IMG.ballon}" alt="" style="left:${bp[0]}%;top:${bp[1]}%">
  </div>`;
}
// avant de viser : la fiche du gardien (plus ton action était proche du mur, mieux tu le connais), ton geste, ton tireur
const gesteCourant = () => (S.type === 'cf' && S.comp !== 'direct' ? (GESTES_CF[S.geste] ? S.geste : 'enroule') : GESTES[S.geste] ? S.geste : 'place');
function choixTirHTML() {
  const r = S.res, ratio = r.total / S.cible, niv = ratio >= 0.95 ? 3 : ratio >= 0.82 ? 2 : 1;
  if (S.type === 'cf') return choixCoupFrancHTML(niv);
  const PG = profilGardien(S.opp), p = choixGardienAdverse(), LG = lectureGardien(), pc = c => Math.round(p[c] * 100), arr = c => (niv >= 3 ? pc(c) : Math.round(pc(c) / 10) * 10);
  const fav = ['G', 'C', 'D'].reduce((a, b) => (p[b] > p[a] ? b : a)), g = gesteCourant(), B = bonusTireur(buteurDe(r)), j = C.effectif[buteurDe(r)];
  return `<div class="fiche-tireur fiche-gk"><div class="ft-t lil">Fiche du gardien</div>
    ${niv === 1 ? `<div class="ft-flou">Il plonge plutôt <b>${cote(fav)}</b>.</div>` : `<div class="ft-barres">${['G', 'C', 'D'].map(c => `<div class="ft-b"><i style="height:${arr(c)}%"></i><span>${arr(c)} %</span><small>${{ G: 'Gauche', C: 'Debout', D: 'Droite' }[c]}</small></div>`).join('')}</div>`}
    ${niv >= 3 ? `<div class="ft-lit">${img('ampoule', 'mini-ic')} Point faible : les tirs ${PG.faible === 'H' ? 'hauts' : 'à ras de terre'}.</div>` : ''}
    ${LG && LG.pen >= 0.06 ? `<div class="ft-lit">${img('ampoule', 'mini-ic')} Il t'a étudié : tu tires souvent ${cote(LG.fav)}.</div>` : ''}
    <div class="ft-aide">${['', 'Lecture floue (action loin du mur).', 'Lecture correcte.', 'Lecture fine.'][niv]}</div></div>
    <div class="gestes">${Object.entries(GESTES).map(([k, G]) => `<button class="geste ${k === g ? 'on' : ''}" data-geste="${k}"><b>${G.nom}</b><small>${G.txt}</small></button>`).join('')}</div>
    ${j ? `<div class="tireur-l">${img('ballon', 'mini-ic')} <b>${j.nom}</b> frappe${B.notes.length ? ` · ${B.notes.join(', ')}` : ''}</div>` : ''}
`;
}
// coup franc : la fiche du mur (saute-t-il ?) et du gardien, puis trois façons de tirer
function choixCoupFrancHTML(niv) {
  const ps = profilMur(S.opp), p = choixGardienAdverse(), fav = ['G', 'C', 'D'].reduce((a, b) => (p[b] > p[a] ? b : a)), g = gesteCourant(), ji = buteurDe(S.res), j = C.effectif[ji], B = bonusTireur(ji);
  const mur = niv >= 2 ? `Leur mur saute <b>${niv >= 3 ? Math.round(ps * 100) : Math.round(ps * 10) * 10} %</b> du temps.` : `Leur mur saute <b>${ps >= 0.5 ? 'souvent' : 'plutôt rarement'}</b>.`;
  return `<div class="fiche-tireur fiche-gk"><div class="ft-t lil">Le mur et le gardien</div>
    <div class="ft-flou">${mur} Le gardien plonge plutôt <b>${cote(fav)}</b>.</div>
    <div class="ft-aide">${['', 'Lecture floue (action loin du mur).', 'Lecture correcte.', 'Lecture fine.'][niv]}</div></div>
    <div class="gestes">${Object.entries(GESTES_CF).map(([k, G]) => `<button class="geste ${k === g ? 'on' : ''}" data-geste="${k}"><b>${G.nom}</b><small>${G.txt}</small></button>`).join('')}</div>
    ${j ? `<div class="tireur-l">${img('ballon', 'mini-ic')} <b>${j.nom}</b> tire${B.notes.length ? ` · ${B.notes.join(', ')}` : ''}</div>` : ''}`;
}
function choisirZone(z) {
  Son.init(); Son.clic();
  const r = S.res, frappe = r.valides.some(c => c.t === 'frappe'), ratio = r.total / S.cible;
  const g = S.comp === 'direct' ? null : gesteCourant(), B = S.comp === 'direct' ? { v: 0 } : bonusTireur(buteurDe(r));
  const base = Math.max(6, 16 + (frappe ? 8 : 0) + (ratio >= 0.9 ? 6 : 0) + (aStar('lucarne') ? 14 : 0) + B.v);
  const G = g ? (S.type === 'cf' ? GESTES_CF[g] : GESTES[g]) : null;
  // v79 : zone verte un peu plus étroite quand c'est toi qui tires (les occasions passaient à 85-90 %)
  S.tirEtat = { zone: z, geste: g, vert: Math.round(base * (G ? G.vert : 1) * (jaugeDure() ? 0.5 : 0.85)), jaune: jaugeDure() ? 46 : 58 };
  zoneAction();
}
let JAUGE = null;
// niveau Normal (et défi, direct) : zone verte plus étroite, curseur plus rapide
// rodage : les 6 premiers matchs d'une première carrière gardent la jauge large, même en Normal
const rodage = () => !COOP && C && C.saison === 1 && (C.matchsCoach || 0) < 6 && !profil().experimente && S && S.comp !== 'defi' && S.comp !== 'direct';
const jaugeDure = () => S && (S.comp === 'defi' || S.comp === 'direct' || reglages().difficulte !== 'facile') && !S.tuto && !rodage();
function lancerJauge() {
  cancelAnimationFrame(JAUGE && JAUGE.raf);
  const cur = $('#curseur'); if (!cur) return;
  // le curseur va un peu plus vite quand c'est toi qui tires
  const t0 = performance.now(), periode = (jaugeDure() ? 820 : 1100) * (S && S.phase === 'occasion' ? 0.9 : 1);
  JAUGE = { pos: 0, raf: 0 };
  const pas = t => { const x = ((t - t0) % (2 * periode)) / periode; JAUGE.pos = x <= 1 ? x : 2 - x; cur.style.transform = `translateX(${JAUGE.pos * 100}cqw)`; cur.style.left = ''; JAUGE.raf = requestAnimationFrame(pas); };
  if (REDUIT) { JAUGE.pos = 0.5; cur.style.transform = 'translateX(50cqw)'; return; }
  JAUGE.raf = requestAnimationFrame(pas);
}
async function frapper() {
  if (S.phase !== 'occasion' || !S.tirEtat || !S.tirEtat.zone || !JAUGE) return;
  cancelAnimationFrame(JAUGE.raf);
  const T = S.tirEtat, z = T.zone, qualite = qualiteJauge(JAUGE.pos, T.vert, T.jaune);
  if (S.comp === 'direct') {
    let d; try { d = await attendreTir(true, { zone: z, q: qualite }); } catch (e) { if (S) { toast('Match arrêté'); quitterDirect(); S = null; hub('amis'); } return; }
    const g = d.gardien, nom = echap(S.ami.pseudo);
    noterTir(true, qualite, { marque: d.R.marque, col: z[1] });
    const t = { moiTire: true, zone: z, gk: g.col, marque: d.R.marque, horsCadre: d.R.horsCadre, qualite, rebond: [POS_ZONE[z][0] + (z[1] === 'D' ? 12 : -12), Math.min(88, POS_ZONE[z][1] + 26)] };
    t.texte = t.horsCadre ? `Frappe ratée : le ballon passe ${z[0] === 'H' ? 'au-dessus' : 'à côté'}.` : !d.R.bonCote ? `Tir ${nomZone(z)}, ${nom} a plongé ${cote(g.col)}.` : d.R.marque ? `${nom} avait deviné, mais ta frappe passe !` : `${nom} a deviné et sorti le ballon.`;
    return resoudreTir(t);
  }
  const PG = profilGardien(S.opp), geste = T.geste;
  if (S.type === 'cf' && GESTES_CF[geste]) {
    const saute = hasard() < profilMur(S.opp), R = issueCoupFranc(z, qualite, pickPoids(choixGardienAdverse()), geste, saute, PG.faible);
    noterTir(true, qualite, { marque: R.marque, col: z[1] });
    const t = { moiTire: true, zone: z, gk: R.gk, marque: R.marque, geste, cf: true, saute, contre: !!R.contre, horsCadre: !!R.horsCadre, qualite, rebond: [POS_ZONE[z][0] + (z[1] === 'D' ? 12 : -12), Math.min(88, POS_ZONE[z][1] + 26)] };
    t.texte = t.horsCadre ? `Coup franc raté : ${z[0] === 'H' ? 'au-dessus' : 'à côté'}.`
      : t.contre ? (saute ? 'Le mur a sauté et contré ton ballon.' : geste === 'rase' ? 'Le mur est resté au sol : contré.' : 'Ta frappe s’écrase sur le mur.')
      : t.marque ? (geste === 'rase' && saute ? 'Le mur saute, ta frappe passe dessous !' : geste === 'enroule' ? 'Par-dessus le mur, en pleine lucarne !' : R.devine ? 'Il était du bon côté, mais quelle frappe !' : `Coup franc ${nomZone(z)}, le gardien part ${cote(R.gk)}.`)
      : R.devine ? `Le gardien avait lu ton coup franc ${nomZone(z)}.` : 'Frappe trop molle : le gardien a le temps de revenir.';
    return resoudreTir(t);
  }
  const { gk, devine, marque, poteau } = issueFrappe(z, qualite, S.ombre && S.ombre.plongeons ? pickPoids(S.ombre.plongeons) : pickPoids(choixGardienAdverse()), { geste, faible: PG.faible });
  noterTir(true, qualite, { marque, col: z[1] });
  if (geste === 'pique') S.piques = (S.piques || 0) + 1;
  const t = { moiTire: true, zone: z, gk, marque, geste, poteau, horsCadre: qualite === 'rouge', qualite, rebond: [POS_ZONE[z][0] + (z[1] === 'D' ? 12 : -12), Math.min(88, POS_ZONE[z][1] + 26)] };
  if (geste === 'pique' && !t.horsCadre) t.texte = marque ? (gk !== 'C' ? `Panenka ! Le gardien était déjà parti ${cote(gk)}.` : 'Panenka ! Il l’effleure, mais ça rentre.') : gk === 'C' ? 'Panenka… il n’a pas bougé et la cueille. Aïe.' : 'Panenka trop molle : il revient la chercher.';
  else t.texte = t.horsCadre ? `Frappe ratée : le ballon passe ${z[0] === 'H' ? 'au-dessus' : 'à côté'}.` : marque ? (devine ? (z[0] === PG.faible ? `Il était du bon côté, mais ${z[0] === 'H' ? 'en haut' : 'au ras du sol'}, c’est sa faiblesse !` : geste === 'puissant' ? 'Il était du bon côté, mais la frappe est trop forte !' : 'Le gardien était du bon côté, mais la frappe parfaite le bat !') : `Tir ${nomZone(z)}, le gardien plonge ${cote(gk)}.`) : poteau ? pick(['Sur le poteau ! Si près…', 'Poteau rentrant… non, sortant !', 'Le gardien était battu, mais le poteau le sauve.']) : devine ? `Le gardien a deviné : tir ${nomZone(z)}.` : 'Frappe trop molle : le gardien a le temps de revenir.';
  resoudreTir(t);
}
function plonger(col) {
  if (S.phase !== 'tirAdverse' && S.phase !== 'penalty') return;
  Son.init(); Son.clic();
  const gant = (S.res && S.res.valides && S.res.valides.some(c => c.t === 'gardien')) || aStar('mur');
  const gt = gardienTitulaire(), chat = gt && traitDe(gt.j) === 'chat' ? 1.25 : 1;
  // plonger tôt : zone verte large ; attendre la course d'élan : zone verte plus étroite
  const P = S.tirPrevu, attente = P ? Math.min(1, (performance.now() - P.t0) / P.duree) : 0; if (P) { cancelAnimationFrame(P.raf); P.attente = attente; }
  S.tirEtat = { zone: null, col, sac: S.phase === 'penalty' && document.getElementById('sacr') && document.getElementById('sacr').checked, vert: Math.max(5, Math.round((20 + (gant ? 8 : 0)) * chat * (jaugeDure() ? 0.6 : 1) * (1.3 - 0.7 * attente))), jaune: jaugeDure() ? 50 : 62 };
  zoneAction();
}
async function plongeon() {
  if ((S.phase !== 'tirAdverse' && S.phase !== 'penalty') || !S.tirEtat || !S.tirEtat.col || !JAUGE) return;
  cancelAnimationFrame(JAUGE.raf);
  const T = S.tirEtat, col = T.col, pen = S.phase === 'penalty', qualite = qualiteJauge(JAUGE.pos, T.vert, T.jaune);
  if (S.comp === 'direct') {
    let d; try { d = await attendreTir(false, { col, q: qualite }); } catch (e) { if (S) { toast('Match arrêté'); quitterDirect(); S = null; hub('amis'); } return; }
    const z = d.tir.zone, nom = echap(S.ami.pseudo);
    noterTir(false, qualite, { bonCote: d.R.bonCote, arret: !d.R.marque, col });
    const t = { moiTire: false, zone: z, gk: col, couverts: [col], marque: d.R.marque, horsCadre: d.R.horsCadre, rebond: [POS_ZONE[z][0] + (z[1] === 'D' ? 12 : -12), Math.min(88, POS_ZONE[z][1] + 26)] };
    t.texte = d.R.horsCadre ? `${nom} rate sa frappe : à côté !` : !d.R.bonCote ? `${nom} tire ${nomZone(z)}, tu as plongé ${cote(col)}.` : d.R.marque ? 'Bon côté, mais la frappe était trop belle.' : `Arrêt ! Tu as lu le tir de ${nom}.`;
    return resoudreTir(t, false);
  }
  const couverts = [col];
  if (T.sac) { const g = S.main.find(x => x.t === 'gardien'); if (g) retirerJouees([g]); couverts.push(col === 'C' ? pick(['G', 'D']) : 'C'); }
  const prevu = S.tirPrevu; S.tirPrevu = null;
  const { zone: z, colTir, bonCote, arret, aCote } = issuePlongeon(qualite, couverts, S.tendance.col, prevu && prevu.colTir);
  S.mesPlongeons = S.mesPlongeons || { G: 0, C: 0, D: 0 }; S.mesPlongeons[col]++;
  noterTir(false, qualite, { bonCote, arret, col, suivi: !!prevu && !!prevu.penche && col === prevu.penche && prevu.attente > 0.5 });
  const t = { moiTire: false, zone: z, gk: arret || qualite !== 'rouge' ? col : 'C', couverts, marque: !arret && !aCote, horsCadre: !!aCote, rebond: [POS_ZONE[z][0] + (colTir === 'D' ? 12 : -12), Math.min(88, POS_ZONE[z][1] + 26)] };
  t.texte = aCote ? 'Ouf ! Le tireur rate le cadre.' : arret ? `${qualite === 'vert' ? 'Plongeon parfait' : 'Du bout des gants'} : tir ${nomZone(z)}${T.sac ? ', ton sacrifice a payé' : ''}.`
    : !bonCote ? `Tir ${nomZone(z)}, tu as plongé ${cote(col)}.` : qualite === 'rouge' ? 'Bon côté, mais plongeon raté : trop tôt ou trop tard.' : 'Bon côté, mais le ballon passe sous les gants.';
  resoudreTir(t, pen);
}
function resoudreTir(t, pen) {
  Son.frappe();
  S.marque = t.moiTire ? finTempsFort('occasion', S.res, t) : finTempsFort('tirAdverse', pen ? null : S.res, t);
  // journal : le tir du mini-jeu (zone, geste, qualité, où le gardien est parti, but ou pas)
  if (S.telemDernier && !pen) { S.telemDernier.tir = { z: t.zone, g: t.geste || null, q: t.qualite, gk: t.gk, m: t.marque ? 1 : 0, mu: t.cf ? (t.saute ? 1 : 0) : undefined, ct: t.contre ? 1 : undefined }; if (C.telem) sauver(); }
  S.tir = t; S.tirEtat = null; S.tendance = null; S.phase = 'tirAnim';
  // animation : le gardien plonge, le ballon file
  const sc = document.querySelector('.scene-tir'), gk = sc && sc.querySelector('.gk'), b = sc && sc.querySelector('.balle-t');
  const fin = () => {
    S.phase = 'tirRes';
    if (t.moiTire && t.marque) { Son.but(); celebrer('but', nomButeur()); confettis(); }
    else if (!t.moiTire && t.marque) { Son.perdu(); flash('But adverse'); }
    else if (!t.moiTire) { Son.arret(); celebrer('arret', nomGardien()); }
    else Son.arret();
    rafraichirTableau(); zoneAction();
  };
  if (!sc || REDUIT) return fin();
  sc.querySelectorAll('.z6,.z3').forEach(e => (e.style.pointerEvents = 'none'));
  const cible = t.poteau ? (t.zone[1] === 'C' ? [POS_ZONE[t.zone][0], 3] : [t.zone[1] === 'G' ? 3 : 97, POS_ZONE[t.zone][1]]) : t.contre ? [50 + (POS_ZONE[t.zone][0] - 50) * 0.15, 70] : t.horsCadre ? [POS_ZONE[t.zone][0], -6] : POS_ZONE[t.zone];
  const mur = sc.querySelector('.mur-cf'); if (mur && t.saute) mur.animate([{ transform: 'translate(-50%,0)' }, { transform: 'translate(-50%,-26%)', offset: 0.45 }, { transform: 'translate(-50%,0)' }], { duration: 620, delay: 60, easing: 'cubic-bezier(.3,.6,.3,1)' });
  const W = sc.clientWidth, H = sc.clientHeight, dx = (cible[0] - 50) / 100 * W, dy = (cible[1] - 92) / 100 * H;
  // le gardien décolle en arc (plus haut au milieu du plongeon), bras tendus
  const fin2 = poseGardien(t), bas = fin2 === POSES_GK[t.gk].B;
  const mi = t.gk === 'C' ? (bas ? 'translate(0,4%) scale(1.04,.94)' : 'translate(0,-42%) scale(1.04)') : t.gk === 'G' ? (bas ? 'translate(-60%,-6%) rotate(-50deg)' : 'translate(-64%,-34%) rotate(-40deg)') : (bas ? 'translate(60%,-6%) rotate(50deg)' : 'translate(64%,-34%) rotate(40deg)');
  gk.animate([{ transform: 'none' }, { transform: mi, offset: 0.45 }, { transform: fin2 }], { duration: 470, delay: 110, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'forwards' });
  // le ballon : arc, rotation, traînée et ombre au sol
  const kf = [{ transform: 'translate(-50%,-50%) scale(1) rotate(0)' }, { transform: `translate(calc(-50% + ${dx * 0.55}px), calc(-50% + ${dy * 0.6 - 30}px)) scale(.82) rotate(300deg)`, offset: 0.55 }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.62) rotate(560deg)` }];
  if (t.geste === 'pique' && !t.horsCadre) kf[1] = { transform: `translate(calc(-50% + ${dx * 0.5}px), calc(-50% + ${dy * 0.5 - 95}px)) scale(.9) rotate(120deg)`, offset: 0.55 };
  const opt = { duration: t.geste === 'pique' ? 900 : t.geste === 'puissant' ? 430 : 560, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' };
  const anim = b.animate(kf, opt);
  [1, 2, 3].forEach(k => { const g = b.cloneNode(); g.classList.add('fantome'); g.style.opacity = (0.4 - k * 0.11).toFixed(2); sc.appendChild(g); g.animate(kf, { ...opt, delay: k * 28 }).onfinish = () => g.remove(); });
  sc.classList.add('en-tir');
  anim.onfinish = () => {
    // impact : anneau au point d'arrivée ; but = la scène tremble ; arrêt = éclat dans les gants
    const imp = document.createElement('i'); imp.className = 'impact-tir ' + (t.marque ? 'but' : t.horsCadre ? 'rate' : 'arret');
    imp.style.left = cible[0] + '%'; imp.style.top = Math.max(2, cible[1]) * 0.79 + '%'; sc.appendChild(imp); setTimeout(() => imp.remove(), 700);
    if (t.marque) sc.animate([{ transform: 'none' }, { transform: 'translate(-3px,2px)' }, { transform: 'translate(3px,-2px)' }, { transform: 'none' }], { duration: 260 });
    setTimeout(fin, t.marque ? 160 : 420);
  };
}
function rafraichirTableau() { const s = document.querySelector('#tableau .sc'); if (s) s.innerHTML = `${S.score.p}<span>-</span>${S.score.ia}`; }
// v80 : la pioche à choix. Une carte de plus que la place : tu laisses celle que tu veux (elle retourne sous la pioche).
// On annonce aussi, à peu près, comment ils attaqueront ensuite : de quoi choisir quoi garder.
function choixPioche(suite) {
  if (S.tf >= NB_TF) return suite(); // le match est fini : pas de pioche pour rien
  if (S.auto || S.tuto || S.comp === 'direct' || !debloque('pioche') || (navigator.webdriver && !window.PIOCHE_TEST)) { piocher(PIOCHE_TF, true); return suite(); }
  const O = offrePioche(); if (!O || O.cartes.length <= O.place) { if (O) O.cartes.forEach(c => S.main.push(c)); return suite(); }
  const att = enAttaque(), prochain = !att && debloque('annonce') && S.intentionSuivante && lectureDe(S.intentionSuivante);
  const n = O.place, txtBtn = k => (k === n ? `Garder ces ${n} carte${n > 1 ? 's' : ''}` : `Choisis encore ${n - k} carte${n - k > 1 ? 's' : ''}`);
  modal(`<div class="pioche-choix"><h1 class="lil">Pioche</h1><p>Touche les ${n} carte${n > 1 ? 's' : ''} que tu gardes.</p>
    <div class="pc-cartes">${O.cartes.map(c => carteHTML({ ...c, val: valeurCarte(c) }, { cls: 'mini', disc: true })).join('')}</div>
    <p class="petit">Prochain temps fort : ${att ? 'tu attaques' : 'tu défends'}.${prochain ? ` Leur prochaine attaque devrait passer ${FAMILLE_ATT[prochain]} : ${prochain === 'interception' ? 'une' : 'un'} ${TYPES[prochain].nom} la lirait.` : ''}</p>
    <div class="btns col"><button class="btn" id="bGarder" disabled>${txtBtn(0)}</button></div></div>`, () => {
    let pris = [];
    const maj = () => { document.querySelectorAll('.pc-cartes .carte').forEach(b => b.classList.toggle('garde', pris.includes(+b.dataset.id))); const bt = $('#bGarder'); bt.disabled = pris.length !== n; bt.textContent = txtBtn(pris.length); };
    document.querySelectorAll('.pc-cartes .carte').forEach(b => (b.onclick = () => {
      Son.clic(); const id = +b.dataset.id;
      if (pris.includes(id)) pris = pris.filter(x => x !== id); else { pris.push(id); if (pris.length > n) pris.shift(); }
      maj();
    }));
    $('#bGarder').onclick = () => { if (pris.length !== n) return; Son.clic(); garderPioche(O, pris); fermerModal(); suite(); };
  });
}
function suiteTF() {
  Son.clic(); S.histo.push(S.marque || ''); S.marque = ''; S.duelAdv = null; S.tf++; S.dejaVu = false; if (S.tf === NB_TF / 2) Son.sifflet(false);
  if (S.coopMoitie === 1 && S.tf === NB_TF / 2) return pauseCoop();
  const go = () => choixPioche(() => preparerTF());
  if (S.disc && S.disc.file.length) return suiteDiscipline(go); // cartons et blessures d'abord
  const e = S.comp === 'defi' || S.comp === 'direct' ? null : tirerEvenement(); if (!e) return go();
  const T = TEXTE_EVT[e.id](e);
  modal(`${img(T.ic, 'grande-ic')}<h1 class="lil">${T.titre}</h1><p>${T.txt}</p><div class="btns col">${T.a ? `<button class="btn" id="eA">${T.a}</button><button class="btn sec" id="eB">${T.b}</button>` : `<button class="btn" id="eA">Continuer</button>`}</div>`, () => {
    $('#eA').onclick = () => { appliquerEvenement(e, 'a'); fermerModal(); go(); };
    const b = $('#eB'); if (b) b.onclick = () => { appliquerEvenement(e, 'b'); fermerModal(); go(); };
  });
}
// plusieurs cartons ou blessures d'affilée : on les montre l'un après l'autre
function suiteDiscipline(go) {
  const ed = evenementDiscipline(); if (!ed) return go();
  const T = TEXTE_DISC[ed.id](ed);
  if (T.carton === 'rouge' || T.carton === 'jaune') Son.sifflet(false);
  modal(`<div class="grand-carton ${T.carton}"></div><h1 class="lil">${T.titre}</h1><p>${T.txt}</p><div class="btns col">${T.a ? `<button class="btn" id="eA">${T.a}</button><button class="btn sec" id="eB">${T.b}</button>` : `<button class="btn" id="eA">Continuer</button>`}</div>`, () => {
    $('#eA').onclick = () => { appliquerDiscipline(ed, 'a'); fermerModal(); suiteDiscipline(go); };
    const b = $('#eB'); if (b) b.onclick = () => { appliquerDiscipline(ed, 'b'); fermerModal(); suiteDiscipline(go); };
  });
}
function aideCombos() {
  const l = (k) => `<div class="lcombo"><div class="ics">${k.ics.map(x => img(x)).join('')}</div><div class="lt"><b>${k.nom}</b><small>${k.txt}</small></div><div class="lm"><span class="lil">×${fmt(k.mult)}</span></div></div>`;
  modal(`<h1 class="lil">Combinaisons</h1><h2 class="lil">Attaque</h2>${COMBOS_ATT.map(l).join('')}<h2 class="lil">Défense</h2>${COMBOS_DEF.map(l).join('')}
    <div class="lcombo"><div class="ics">${img('interception')}${img('marquage')}${img('tacle')}</div><div class="lt"><b>Bonne lecture</b><small>Interception contre les actions à Passes (Tiki-taka, Une-deux, Contre-attaque, Jeu en profondeur, Jeu long), Marquage contre les centres (Centre-Tête, Débordement, Centre en retrait), Tacle contre Solo et Percée</small></div><div class="lm"><span class="lil">×2</span></div></div>
    <h2 class="lil">Moments du match</h2>
    ${MOMENTS.concat(Object.values(METEOS).filter(M => Object.keys(M.mod).length).map(M => ({ ic: M.ic, txt: `${M.nom} : ${M.txt}` }))).map(m => `<div class="lcombo"><div class="ics">${img(m.ic)}</div><div class="lt"><b>${m.txt.split(' : ')[0]}</b><small>${m.txt.split(' : ')[1]}</small></div></div>`).join('')}
    <h2 class="lil">Traits des joueurs</h2>
    ${Object.values(TRAITS).map(T => `<div class="lcombo"><div class="ics">${img(T.ic)}</div><div class="lt"><b>${T.nom}</b><small>${T.txt}</small></div></div>`).join('')}
    <h2 class="lil">Coups de pied arrêtés</h2>
    <div class="lcombo"><div class="ics">${img('centre')}</div><div class="lt"><b>Corner</b><small>Choisis ta zone : ${Object.values(ZONES_CORNER).map(Z => `${Z.nom.toLowerCase()} (${Z.txt})`).join(', ')}. Si leur défense y est : −25 %.</small></div></div>
    <div class="lcombo"><div class="ics">${img('mur')}</div><div class="lt"><b>Coup franc</b><small>Sur une occasion : par-dessus le mur (contré s’il saute), sous le mur (contré s’il reste au sol) ou côté gardien, en force.</small></div></div>
    <h2 class="lil">Cartons et blessures</h2>
    <div class="lcombo"><div class="ics"><span class="mc carton-j"></span></div><div class="lt"><b>Cartons</b><small>Seul un tacle en retard est une faute : tu tacles alors que ta défense est très loin du compte (sous 40 % de leur attaque ; 55 % pour un rugueux, 25 % pour un calme). Un message te prévient avant de jouer. Faute : jaune ; une 2e faute du même joueur : rouge. Un tacle simplement raté n’est pas une faute. 3 jaunes dans la saison : 1 match de suspension.</small></div></div>
    <div class="lcombo"><div class="ics"><span class="mc carton-b"></span></div><div class="lt"><b>Blessures</b><small>Un joueur utilisé à chaque temps fort s’essouffle (pastille orange). Le rejouer alors peut le blesser. Un temps fort sans lui et il récupère. L’infirmerie réduit le risque.</small></div></div>
    <div class="btns"><button class="btn" id="mOk">Retour au match</button></div>`, () => ($('#mOk').onclick = fermerModal));
}
function etoilesActives(r) {
  const txt = (r.bonusMult.join(' ') + ' ' + r.pts.map(p => p.notes.join(' ')).join(' ')).toLowerCase();
  const mots = { capitaine: 'capitaine', renard: 'renard', canonnier: 'canonnier', mur: '×2', meneur: 'meneur', ailier: 'ailier', libero: 'libéro', supporters: 'supporters', magicien: 'magicien', tacticien: 'tacticien', kRouge: 'force de la nature', kBleu: 'professeur', kVert: 'fusée', kJaune: 'roc', arc: 'arc-en-ciel', finisseur: 'finisseur' };
  return S.stars.filter(id => mots[id] && txt.includes(mots[id]));
}
function flotter(el, txt) { if (REDUIT) return; const r = el.getBoundingClientRect(), f = document.createElement('div'); f.className = 'flotte lil'; f.textContent = txt; f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + 10) + 'px'; document.body.appendChild(f); setTimeout(() => f.remove(), 900); }
function flotterCentre(txt) { const el = document.querySelector('.boite-pts'); if (el) flotter(el, txt); }
function secouer() { if (REDUIT) return; const j = document.querySelector('.match-vue'); if (!j) return; j.classList.remove('secoue'); void j.offsetWidth; j.classList.add('secoue'); }
function allumer(id) { const el = document.querySelector(`.star[data-mot="${id}"]`); if (el) { el.classList.remove('actif'); void el.offsetWidth; el.classList.add('actif'); } }
function compter(cible) {
  return new Promise(res => {
    if (REDUIT) { S.anim.total = cible; majCalcul(); return res(); }
    // on repart de l'estimation déjà affichée par la jauge, pour qu'elle ne retombe jamais à zéro
    const t0 = performance.now(), d = 650, dep = Math.min(cible, Math.round(S.anim.pts * (S.anim.mult == null ? 1 : S.anim.mult)));
    const pas = t => { const k = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - k, 3); S.anim.total = Math.round(dep + (cible - dep) * e); majCalcul(); if (k < 1) requestAnimationFrame(pas); else res(); };
    requestAnimationFrame(pas);
  });
}

// ---------- Fin de match ----------
function finMatch() {
  $('#flash').style.display = 'none';
  S.phase = 'fin'; Son.sifflet(true); Son.tension(0);
  if (S.tuto) return finTuto();
  if (S.comp === 'tournee') return finMatchTournee();
  if (S.comp === 'survie') return finMatchSurvie();
  if (S.comp === 'selection') return S.selKO && S.score.p === S.score.ia ? seanceTab() : finMatchSelection(null);
  if (estAmical()) return ecranFinAmical();
  if (S.comp !== 'ligue' && !(S.cup && S.cup.groupe) && S.score.p === S.score.ia) return seanceTab();
  ecranFin(null);
}
function seanceTab() {
  const T = nouvelleSeance(); let moi = true;
  const rendre = dernier => {
    const pastilles = who => Array.from({ length: Math.max(5, T.tirs.filter(t => t.moi === who).length) }, (_, i) => { const t = T.tirs.filter(x => x.moi === who)[i]; return `<i class="${t ? (t.marque ? 'ok' : 'ko') : ''}"></i>`; }).join('');
    const msg = dernier ? (dernier.moi ? (dernier.marque ? 'BUT !' : 'Arrêté !') : (dernier.marque ? 'Ils marquent' : 'ARRÊT !')) : 'Tirs au but';
    vue(`<div class="page tab-vue">
      <div class="tab-tete lil">${S.info.nom} · ${S.info.tour}</div>
      <div class="tab-score"><div>${blason(S.eq.p, 40)}<span class="pastilles">${pastilles(true)}</span></div><b class="lil">${T.p} - ${T.ia}</b><div>${blason(S.eq.ia, 40)}<span class="pastilles">${pastilles(false)}</span></div></div>
      <div class="ruban lil ${dernier ? (dernier.marque === dernier.moi ? 'gagne' : 'perd') : ''}">${msg}</div>
      ${dernier ? (() => { const garde = dernier.moi ? dernier.autre : dernier.cote, tir = dernier.moi ? dernier.cote : dernier.autre; return `<div class="cage">${img('filet', 'filet')}<div class="zones fixe">${['G', 'C', 'D'].map(c => `<span class="zone">${c === garde ? img('gardien', 'gant') : ''}${c === tir ? img('ballon', 'balle') : ''}</span>`).join('')}</div></div><p class="sous-cage">Tir ${cote(tir)}, gardien ${cote(garde)}.</p>`; })() : ''}
      ${T.fini ? `<div class="fm-titre lil ${T.gagne ? 'v' : 'd'}">${T.gagne ? 'Qualifiés !' : 'Éliminés'}</div><button class="btn gros" id="bTabFin">Continuer</button>`
        : dernier ? `<button class="btn gros" id="bTabSuite">${moi ? 'À toi de tirer' : `${S.eq.ia.nom} s'élance`}</button>`
        : `<p class="sous-cage">${moi ? 'À toi de tirer : choisis ton côté.' : `${S.eq.ia.nom} s'élance : choisis ton plongeon.`}</p>
        <div class="cage">${img('filet', 'filet')}<div class="zones">${['G', 'C', 'D'].map(c => `<button class="zone lil" data-t="${c}">${{ G: '↖', C: '↑', D: '↗' }[c]}</button>`).join('')}</div></div>`}
    </div>`, 'plein');
    document.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => {
      Son.init(); Son.frappe();
      const d = tirSeance(T, moi, b.dataset.t); moi = !moi;
      if (d.marque === d.moi) { d.moi ? Son.but() : (Son.arret(), celebrer('arret', nomGardien())); } else Son.perdu();
      rendre(d);
      if (T.fini && T.gagne) setTimeout(() => { Son.jingle(); confettis(); }, 300);
    }));
    const f = $('#bTabFin'); if (f) f.onclick = () => { Son.clic(); ecranFin(T); };
    const g = $('#bTabSuite'); if (g) g.onclick = () => { Son.clic(); rendre(null); };
  };
  modal(`${img('filet', 'grande-ic')}<h1 class="lil">Égalité !</h1><p>${S.score.p} - ${S.score.ia} : tout se joue aux tirs au but. 5 tirs chacun, puis mort subite.</p><div class="btns"><button class="btn gros" id="mGo">C'est parti</button></div>`, () => ($('#mGo').onclick = () => { fermerModal(); rendre(null); }));
}
// ---------- résumé visuel : les temps forts du match, puis l'homme du match ----------
const ISSUES = {
  but: ['BUT', 'but'], occasion: ['Occasion', 'occ'], rate: ['Mur', 'rate'], stoppe: ['Stoppé', 'ok'], butAdverse: ['But encaissé', 'ko'], tirAdverse: ['Tir adverse', 'occ'], rien: ['Rien', 'rate']
};
// version compacte de l'écran de fin : une pastille par temps fort, sur une ou deux lignes
const COURT_ISSUE = { but: 'But', rate: 'Raté', ko: 'Encaissé', ok: 'Arrêt' };
function friseMiniHTML() {
  const F = S.frise || []; if (!F.length) return '';
  return `<div class="frise-mini">${F.map(f => {
    let [lib, cls] = ISSUES[f.issue] || [f.issue, 'rate'];
    if (f.issue === 'occasion') [lib, cls] = f.tir ? ['But', 'but'] : ['Occasion ratée', 'rate'];
    if (f.issue === 'tirAdverse') [lib, cls] = f.tir ? ['But encaissé', 'ko'] : ['Arrêt', 'ok'];
    if (f.sp === 'penalty') lib = (f.tir ? 'Penalty encaissé' : 'Penalty arrêté');
    return `<span class="fmi ${f.att ? 'a' : 'd'} ${cls}" title="${lib}">${f.min ? `<i>${f.min}’</i>` : ''}${img(f.att ? 'ballon' : 'bouclier', 'mini-ic')}</span>`;
  }).join('')}</div>`;
}
function friseHTML() {
  const F = S.frise || []; if (!F.length) return '';
  return `<div class="frise-fin">${F.map((f, i) => {
    let [lib, cls] = ISSUES[f.issue] || [f.issue, 'rate'];
    if (f.issue === 'occasion') [lib, cls] = f.tir ? ['But', 'but'] : ['Occasion ratée', 'rate'];
    if (f.issue === 'tirAdverse') [lib, cls] = f.tir ? ['But encaissé', 'ko'] : ['Arrêt', 'ok'];
    if (f.sp === 'penalty') lib = (f.tir ? 'Penalty encaissé' : 'Penalty arrêté');
    return `<div class="ff-tf ${f.att ? 'a' : 'd'} ${cls}" style="--i:${i}"><span class="ff-min lil">${f.min || ''}’</span>${img(f.att ? 'ballon' : 'bouclier', 'mini-ic')}<b>${lib}</b><small>${f.combo || (f.sp && f.sp !== 'normal' ? TF_SPECIAUX[f.sp] ? TF_SPECIAUX[f.sp].nom : '' : '')}</small></div>`;
  }).join('')}</div>`;
}
// homme du match : celui qui a le plus pesé (cartes jouées, buts, arrêts décisifs)
function hommeDuMatch() {
  const sc = {};
  (S.frise || []).forEach(f => f.ji.forEach(ji => (sc[ji] = (sc[ji] || 0) + 1 + (f.issue === 'stoppe' || (f.issue === 'tirAdverse' && !f.tir) ? 0.5 : 0))));
  (S.buteurs || []).forEach(ji => (sc[ji] = (sc[ji] || 0) + 3));
  const L = Object.entries(sc).filter(([ji]) => C.effectif[ji] && !C.effectif[ji].parti).sort((a, b) => b[1] - a[1]);
  if (!L.length) return null;
  const ji = +L[0][0], buts = (S.buteurs || []).filter(x => x === ji).length, cartes = (S.frise || []).reduce((n, f) => n + f.ji.filter(x => x === ji).length, 0);
  return { ji, txt: [buts ? `${buts} but${buts > 1 ? 's' : ''}` : '', `${cartes} carte${cartes > 1 ? 's' : ''} jouée${cartes > 1 ? 's' : ''}`].filter(Boolean).join(', ') };
}
function ecranFin(tab) {
  if (S.comp === 'selection') return finMatchSelection(tab);
  const gp = S.score.p, gc = S.score.ia, opp = S.eq.ia;
  const derby = S.opp === C.rival, cr = derby ? coachRival() : null;
  const hdm = hommeDuMatch();
  if (hdm && !COOP) { S.xpMatch = S.xpMatch || {}; S.xpMatch[hdm.ji] = (S.xpMatch[hdm.ji] || 0) + 2; }
  const bilan = bilanMatch(tab), cp = bilan.coupe;
  if (COOP) finMatchCoop(gp, gc, cp && cp.gagne);
  const chap = chapitreDuMatch({ gp, gc, derby, trophee: cp && cp.gagne });
  const gagne = gp > gc || (cp && cp.qualifie);
  const elimine = cp && (cp.groupe ? cp.elimine : !cp.qualifie);
  const titre = cp && (!cp.groupe || cp.qualifie || cp.elimine) ? (cp.gagne ? `${cp.nom} !` : cp.qualifie ? 'Qualifiés !' : 'Éliminés') : gp > gc ? 'Victoire !' : gp < gc ? 'Défaite' : 'Match nul';
  if (gagne) setTimeout(() => { Son.jingle(); confettis(); }, 500);
  if (cp && cp.gagne) { setTimeout(() => souleverTrophee(cp.nom, clubPar(C.club).nom), 900); publier(`a remporté la ${cp.nom} avec ${clubPar(C.club).nom}`, 'trophee'); }
  const cpTxt = cp && cp.groupe ? `<div class="cp-res ${cp.qualifie ? 'or' : ''}">${img('globe', 'mini-ic')} ${cp.qualifie ? `${cp.nom} : ${ordinal(cp.rang)} du groupe, direction les quarts de finale ! +40 pièces` : cp.elimine ? `${cp.nom} : ${ordinal(cp.rang)} du groupe, il fallait finir dans les 2 premiers` : `${cp.nom} : ${ordinal(cp.rang)} du groupe après ${cp.jour} match${cp.jour > 1 ? 's' : ''} sur 3`}</div>` : cp ? `<div class="cp-res ${cp.gagne ? 'or' : ''}">${img(cp.gagne ? 'trophee' : COUPES[cp.k].ic, 'mini-ic')} ${cp.gagne ? `Vainqueur de la ${cp.nom} ! Prime : ${cp.prime} pièces` : cp.qualifie ? `${cp.nom} : direction la ${cp.suivant.toLowerCase()}` : `${cp.nom} : fin de l'aventure en ${cp.tourJoue.toLowerCase()}`}</div>` : '';
  vue(`<div class="page fin-match">
    <div class="fm-titre lil ${gagne ? 'v' : gp < gc || elimine ? 'd' : 'n'}">${titre}</div>
    <div class="score-fin lil">${blason(S.eq.p, 50)}<span>${gp} - ${gc}</span>${blason(opp, 50)}</div>
    ${tab ? `<div class="buteurs">Tirs au but : ${tab.p} - ${tab.ia}</div>` : ''}
    ${S.buteurs.length ? `<div class="buteurs">${img('ballon', 'mini-ic')} ${S.buteurs.map(ji => C.effectif[ji].nom).join(', ')}</div>` : ''}
    ${cpTxt}
    ${friseMiniHTML()}
    <div class="gain lil">${img('piece')}<span>+${bilan.gain} pièces${bilan.recettes ? ` <small>dont ${bilan.recettes} de recettes</small>` : ''}</span></div>
    ${bilan.recompenses.length ? `<h2 class="lil centre">Choisis ta récompense</h2>
    <div class="recompenses">${bilan.recompenses.map((o, i) => `<button class="recomp" data-i="${i}">${recompHTML(o)}</button>`).join('')}</div>` : `<p class="petit centre">Pas de récompense sans victoire. On se rattrape au prochain match.</p><button class="btn gros" id="bFinOk">Retour au vestiaire</button>`}
    <div class="fm-recap"><h3 class="lil">Le récap du match</h3>
    ${hdm ? `<div class="hdm">${portraitSVG(C.effectif[hdm.ji], 46)}<div><small class="lil">Homme du match</small><b class="lil">${C.effectif[hdm.ji].nom}</b><span>${hdm.txt} · +2 expérience</span></div></div>` : ''}
    <div class="journal-une"><div class="une-logo lil">${img('journal', 'mini-ic')} La Une</div><div class="une-t">${bilan.une}</div><div class="une-s">Meilleure action : ${S.stats.meilleurCombo || 'aucune'} à ${S.stats.meilleur}</div>${C.journal[0] && C.journal[0].rival ? `<div class="une-s">${C.journal[0].rival}</div>` : ''}</div>
    ${bilan.revanche ? `<div class="cp-res or">${img('feu', 'mini-ic')} Revanche prise sur ${bilan.revanche} : +12 pièces</div>` : ''}
    ${bilan.confiance ? confianceHTML(bilan.confiance.c, bilan.confiance.d) : ''}
    ${bilan.defi ? `<div class="cp-res ${bilan.defiOk ? 'or' : ''}">${img('medaille', 'mini-ic')} Défi « ${bilan.defi.txt} » ${bilan.defiOk ? `réussi : +${PRIME_DEFI}` : 'manqué'}</div>` : ''}
    ${(bilan.objFaits || []).map(o => `<div class="cp-res or">${img('trophee', 'mini-ic')} Objectif du président atteint : ${OBJ_SAISON[o.id].txt(o)} (+${OBJ_SAISON[o.id].prime})</div>`).join('')}
    ${cr ? `<div class="cp-res">${img('journal', 'mini-ic')} ${cr.nom} ${pick(REACTIONS[gp > gc ? 'gagne' : gp < gc ? 'perd' : 'nul'])}</div>` : ''}
    ${(bilan.discipline || []).map(x => `<div class="cp-res"><span class="mc ${x.ic}"></span> ${x.txt}</div>`).join('')}
    ${(bilan.progres || []).map(x => `<div class="cp-res">${img('fusee', 'mini-ic')} <b>${x.nom}</b> ${x.txt}</div>`).join('')}
    </div>
  </div>`, 'plein');
  const auVestiaire = () => { hub('vestiaire'); setTimeout(proposerSeance, 350); };
  const sortie = () => { S = null; chap ? scenes([{ qui: chap.qui, ic: 'journal', txt: chap.txt, bouton: 'Au vestiaire' }], auVestiaire) : auVestiaire(); };
  const fo = $('#bFinOk'); if (fo) fo.onclick = () => { Son.clic(); sortie(); };
  document.querySelectorAll('.recomp').forEach(b => (b.onclick = () => {
    Son.piece(); appliquerRecompense(bilan.recompenses[+b.dataset.i]); sauver();
    document.querySelectorAll('.recomp').forEach(x => x.classList.add(x === b ? 'pris' : 'pas-pris'));
    setTimeout(sortie, 650);
  }));
}
function recompHTML(o) {
  if (o.k === 'carte') { const c = { id: -1, t: o.t, ji: o.ji, r: o.r, niv: 1, sp: o.r === 'legendaire' }; return `${carteHTML(c, { cls: 'mini', tag: 'div' })}<b class="lil">${TYPES[o.t].consigne ? 'Nouvelle consigne' : 'Nouvelle carte'}</b><small class="rar r-${o.r}">${TYPES[o.t].consigne ? TYPES[o.t].txt : RARETES[o.r].nom}</small>`; }
  if (o.k === 'xp') { const j = C.effectif[o.ji]; return `${j ? portraitSVG(j, 56) : img('prepa', 'rc-ic')}<b class="lil">Séance particulière</b><small>${j ? j.nom : ''} : +${o.n} expérience</small>`; }
  return `${img('piece', 'rc-ic')}<b class="lil">+${o.n} pièces</b><small>Pour la boutique</small>`;
}

// ---------- Fin de saison ----------
function finDeSaison() {
  const t = classementTrie(), rang = t.findIndex(l => l.id === C.club) + 1;
  const res = finSaison();
  const bm = $('#bMenu') && $('#bMenu').onclick; barreHaut(); if (bm) $('#bMenu').onclick = bm;
  const cl = clubPar(C.club), P = PAYS[C.pays];
  const txt = {
    montee: [`On monte ! ${cl.nom} retrouve la ${nomDiv(res.apres)}. Dédé a pleuré dans la buanderie, ne le dis à personne.`, 'fusee', 'Montée !'],
    champion: [`Champions ${P.de} ! Le président a fait ouvrir le champagne dans le vestiaire. La Coupe des Champions nous attend.`, 'trophee', 'Champion !'],
    europe: [`${rang}e place : qualifiés pour la ${res.qualif === 'c1' ? 'Coupe des Champions' : 'Coupe d’Europe'} ! Qui aurait cru ça quand tu es arrivé ?`, 'globe', 'Europe !'],
    maintien: [`${rang}e place. ${C.div === 1 ? 'Pas d’Europe cette fois' : 'Pas de montée cette fois'}, mais l'équipe progresse. On repart plus forts.`, 'biceps', 'Fin de saison'],
    descente: [`La descente fait mal. Mais un club, ça se relève. Dédé a déjà relavé les maillots.`, 'baisse', 'Relégation']
  }[res.issue];
  const cps = (res.coupes || []).map(c => `<div class="palm">${img(c.gagne ? 'trophee' : 'medaille2', 'mini-ic')} ${c.nom} : ${c.gagne ? 'vainqueur !' : c.tour.toLowerCase()}</div>`).join('');
  const retr = (res.retraites || []).map(r => `<div class="palm">${img('poignee', 'mini-ic')} ${r.ancien} prend sa retraite. ${r.nouveau}, formé au club, reprend ses cartes.</div>`).join('');
  const jeunes = res.nouveaux && res.nouveaux.length ? `<div class="palm">${img('poussin', 'mini-ic')} ${res.nouveaux.length} jeune${res.nouveaux.length > 1 ? 's' : ''} au centre de formation : ${res.nouveaux.map(j => `${j.nom} (${'★'.repeat(j.pot)})`).join(', ')}</div>` : '';
  vue(`<div class="scene">${img(txt[1], 'scene-ic grosse')}<div class="fm-titre lil v">${txt[2]}</div>${bulle(res.issue === 'champion' ? 'president' : 'dede', txt[0])}
    ${res.verdict ? `<div class="verdict ${res.verdict.prime > 0 ? 'bon' : res.verdict.prime < 0 ? 'mauvais' : ''}">${img('president', 'mini-ic')}<div><b class="lil">Le président : ${res.verdict.humeur.toLowerCase()}</b><small>Confiance ${res.verdict.c}/100. ${res.verdict.txt}</small></div></div>` : ''}
    ${res.salaires && res.salaires.total ? `<div class="palm salaires">${img('piece', 'mini-ic')} Salaires de la saison : −${res.salaires.paye} pièces${res.salaires.manque ? `. Il manquait ${res.salaires.manque} pièces : le président fait la grimace (confiance −10)` : ''}</div>` : ''}
    ${(res.evolutions || []).map(e => `<div class="palm evol ${e.d > 0 ? 'up' : 'down'}">${e.d > 0 ? '▲' : '▼'} <b>${e.nom}</b>, ${e.txt}</div>`).join('')}
    ${(res.distinctions || []).map(d => `<div class="palm distinction ${d.k}">${img(d.k === 'podium' ? 'medaille2' : DISTINCTIONS[d.k].ic, 'mini-ic')} <b>${d.nom}</b> : ${d.k === 'podium' ? d.txt : `${DISTINCTIONS[d.k].nom} (${d.txt})`}</div>`).join('')}
    ${res.exploit ? `<div class="palm exploit">${img('trophee', 'mini-ic')} <b>${res.exploit.nom} !</b> ${res.exploit.txt} (+${res.exploit.prime})</div>` : ''}
    ${(res.legendes || []).map(l => `<div class="palm legende-n">${img('etoile', 'mini-ic')} <b>${l.nom}</b> entre dans les légendes du club (${l.buts} buts, ${l.matchs} matchs)</div>`).join('')}
    <div class="bilan-saison">${(res.objectifsSaison || []).map(o => `<div class="palm ${o.fait ? 'ok' : ''}">${o.fait ? '✓' : '✕'} ${o.txt}${o.fait ? ` (+${o.prime})` : ''}</div>`).join('')}${cps}${jeunes}${retr}</div>
    <div class="gain lil">${img('piece')} +${{ montee: 80, champion: 150, europe: 100, maintien: 40, descente: 30 }[res.issue]} pièces de prime</div>
    <button class="btn gros" id="bSaison">${res.offres && res.offres.length ? `Voir les offres (${res.offres.length})` : `Saison ${C.saison} en ${nomDiv(C.div)}`}</button></div>`, 'plein scene-fond');
  if (['montee', 'champion', 'europe'].includes(res.issue)) { Son.jingle(); confettis(); }
  if (rang === 1) setTimeout(() => souleverTrophee(`Champion de ${nomDiv(res.avant || C.div)}`, cl.nom), 500);
  const bo = (res.distinctions || []).find(d => d.k === 'ballonor'); if (bo) { setTimeout(() => souleverTrophee('Ballon d’or', bo.nom), rang === 1 || res.exploit ? 6200 : 600); publier(`voit ${bo.nom} remporter le Ballon d’or !`, 'trophee'); }
  if (res.exploit) { setTimeout(() => souleverTrophee(res.exploit.nom, cl.nom), rang === 1 ? 3400 : 500); publier(`réussit ${res.exploit.k === 'chelem' ? 'le Grand Chelem' : 'le ' + res.exploit.nom.toLowerCase()} avec ${cl.nom} !`, 'trophee'); }
  const fil = { montee: `monte en ${nomDiv(res.apres)} avec ${cl.nom}`, champion: `est champion ${P.de} avec ${cl.nom} !`, europe: `qualifie ${cl.nom} pour l’Europe`, descente: `descend avec ${cl.nom}, la revanche se prépare` }[res.issue];
  if (fil) publier(fil, 'saison');
  $('#bSaison').onclick = () => { Son.clic(); if (res.offres && res.offres.length) choixOffres(); else hub('vestiaire'); };
}
function choixOffres() {
  const moi = clubPar(C.club), offres = C.offres || [];
  vue(`<div class="page">
    ${bulle('president', offres.length > 1 ? `Ton téléphone n'arrête pas de sonner. Moi, je veux que tu restes. Mais c'est ta carrière.` : `Un club te veut. Je ne vais pas te retenir de force... mais ici, on a besoin de toi.`)}
    ${offres.map(o => { const cl = clubPar(o.id), d = C.divisions[o.id]; return `<div class="offre-club"><div class="oc-haut">${blason(cl, 52)}<div class="j-id"><b class="lil">${cl.nom}</b><small>${drapeau(cl.pays, 14)} ${nomDiv(d, cl.pays)} · ${STYLES[cl.style].nom}</small></div></div><p class="oc-txt">${o.raison}</p><button class="btn large" data-off="${o.id}">Signer · prime ${o.prime} ${img('piece', 'mini-piece')}</button></div>`; }).join('')}
    <button class="btn sec large" id="bRester">Rester à ${moi.nom} (${nomDiv(C.div)})</button>
    <p class="astuce">Tu pars avec ton paquet, tes stars et ton centre de formation : c'est ta méthode que le club achète. Changer de pays fait baisser ta réputation d'un cran.</p>
  </div>`, 'plein');
  document.querySelectorAll('[data-off]').forEach(b => (b.onclick = () => {
    const cl = clubPar(b.dataset.off);
    accepterOffre(cl.id); Son.jingle(); confettis();
    scenes([{ qui: 'dede', ic: 'maillot', txt: `Tu croyais te débarrasser de moi ? Le président de ${cl.nom} m'a embauché aussi. Les maillots, c'est une vocation. Allez, au travail, coach.`, bouton: 'Au vestiaire' }], () => hub('vestiaire'));
  }));
  $('#bRester').onclick = () => { Son.clic(); C.offres = null; sauver(); scenes([{ qui: 'president', ic: 'poignee', txt: `Tu restes ! Les supporters ont chanté ton nom toute la nuit. On va écrire l'histoire ici.`, bouton: 'Au vestiaire' }], () => hub('vestiaire')); };
}

// ---------- Démarrage ----------
accueil();
// appui long (450 ms) : ouvre une explication sans déclencher le clic qui suit
function appuiLong(el, f) {
  let t = null; const stop = () => { clearTimeout(t); t = null; };
  el.addEventListener('pointerdown', () => { stop(); t = setTimeout(() => { t = null; f(); }, 450); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => el.addEventListener(ev, stop));
  el.addEventListener('contextmenu', e => e.preventDefault());
}
function detailCarteMatch(c) {
  const T = TYPES[c.t], j = C.effectif[c.ji];
  if (T.consigne) return infoBulle(ICT[c.t], T.nom, T.txt + '.');
  const att = enAttaque(), utile = T.att === att;
  const L = [...S.sel.filter(x => x.id !== c.id && TYPES[x.t].att === att), c], { v, notes } = utile ? valeurEnMatch(c, att, compteTypes(L), L) : { v: c.val, notes: [] };
  const R = RARETES[c.r], base = `Base ${T.base}, ${j ? `${j.nom} +${j.note}${estCadre(j) ? ' (+1 cadre)' : ''}, ` : ''}${R.nom.toLowerCase()} +${R.bonus}${c.sp && SPECIAUX[c.t].plus ? `, ${SPECIAUX[c.t].nom} +${SPECIAUX[c.t].plus}` : ''} = ${c.val}.`;
  const ici = !utile ? `Ne sert pas ${att ? 'en attaque' : 'en défense'} : elle reste en main.` : v === c.val ? 'Ici, elle vaut sa valeur normale.' : `Ici, elle vaut <b>${v}</b>${notes && notes.length ? ` : ${notes.join(', ')}` : ''}.`;
  const G = infoGeste(c), Q = quetesEnCours().find(q => q.ji === c.ji && !q.fini), ge = (G ? `<br>Geste : <b>${G.nom}</b>, +${BONUS_GESTE} ${G.qd}.` : '') + (Q ? `<br>Quête : ${QUETES[Q.k].txt('', Q)} (${Q.n}/${Q.cible}).` : '');
  infoBulle(ICT[c.t], `${T.nom}${c.sp ? ` · ${SPECIAUX[c.t].nom}` : ''}`, `${base}${ge}<br>${ici}`);
}
function infoBulle(ic, titre, txt) { Son.clic(); modal(`${img(ic, 'grande-ic')}<h1 class="lil">${titre}</h1><p>${txt}</p><div class="btns"><button class="btn" id="ibOk">OK</button></div>`, () => ($('#ibOk').onclick = fermerModal)); }
