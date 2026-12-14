// =====================================================================
// FILM DE PRÉSENTATION : une minute et demie, façon « stories » de téléphone.
// Joué au début de chaque carrière (y compris avec héritage) et revu depuis le menu.
// Tout est animé en CSS : un doigt appuyé fige aussi la barre de progression qui fait avancer les chapitres.
// Toucher à droite : chapitre suivant. À gauche : précédent. « Passer » : on ferme.
// =====================================================================
function filmPresentation(fin) {
  // les robots de test ne le voient pas (sauf demande explicite)
  if (navigator.webdriver && !window.FILM_TEST) return fin && fin();
  const chap = chapitresFilm();
  let i = 0, fini = false;
  const el = document.createElement('div');
  el.id = 'film'; el.className = 'film';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Présentation du jeu');
  document.body.appendChild(el);
  const quitter = () => {
    if (fini) return; fini = true;
    el.classList.add('sortie');
    setTimeout(() => { el.remove(); if (fin) fin(); }, 260);
  };
  const montrer = k => {
    i = Math.max(0, Math.min(k, chap.length - 1));
    const c = chap[i], dernier = i === chap.length - 1;
    el.innerHTML = `<div class="pf-barres">${chap.map((x, n) => `<i class="${n < i ? 'vu' : n === i ? 'en-cours' : ''}" style="--dur:${x.d}s"><b></b></i>`).join('')}</div>
      <div class="pf-haut"><span class="pf-chap lil">${c.titre}</span><button class="pf-passer" id="pfPasser">Passer</button></div>
      <div class="pf-scene pf-ch-${c.id}">${c.html}</div>
      <div class="pf-legende" style="--d:.15s">${img('dede', 'pf-dede')}<p>${c.txt}</p></div>
      ${dernier ? `<button class="btn gros pf-go" id="pfGo">${c.bouton || 'C’est parti'}</button>` : '<div class="pf-indice">Touche pour passer au suivant</div>'}`;
    // bruitages synchronisés sur les animations (ils attendent aussi pendant une pause)
    el.querySelectorAll('[data-son]').forEach(x => x.addEventListener('animationstart', () => { try { if (Son[x.dataset.son]) Son[x.dataset.son](); } catch (e) { /* son facultatif */ } }, { once: true }));
    const barre = el.querySelector('.pf-barres .en-cours b');
    barre.addEventListener('animationend', () => { if (!fini && !dernier) montrer(i + 1); }, { once: true });
    $('#pfPasser').onclick = e => { e.stopPropagation(); Son.clic(); quitter(); };
    const go = $('#pfGo'); if (go) go.onclick = e => { e.stopPropagation(); Son.clic(); quitter(); };
  };
  // gestes : appui court à droite ou à gauche, appui long = pause
  let t0 = 0, tm = null;
  el.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    t0 = Date.now(); clearTimeout(tm); tm = setTimeout(() => el.classList.add('pause'), 200);
  });
  el.addEventListener('pointerup', e => {
    clearTimeout(tm);
    const enPause = el.classList.contains('pause'); el.classList.remove('pause');
    if (e.target.closest('button') || enPause || Date.now() - t0 > 400 || fini) return;
    if (e.clientX < innerWidth * 0.3) montrer(i - 1);
    else if (i < chap.length - 1) montrer(i + 1);
  });
  el.addEventListener('pointercancel', () => { clearTimeout(tm); el.classList.remove('pause'); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  Son.init();
  montrer(0);
}

// les chapitres, construits avec les vraies cartes et le vrai club du joueur
function chapitresFilm() {
  const eq = (C && clubPar(C.club)) || { nom: 'ton club', court: 'CP', c1: '#3a2a6b', c2: '#ffd23f' };
  const adv = { nom: 'Adversaire', court: 'ADV', c1: '#e8eef5', c2: '#3fa7f5' };
  const cartes = (C && C.cartes) || [];
  const meilleure = t => cartes.filter(c => c.t === t).sort((a, b) => valeurCarte(b) - valeurCarte(a))[0];
  const carte = (c, cls, d, extra) => (c ? `<div class="pf-cw ${cls || ''}" style="--d:${d}s">${carteHTML(c, { tag: 'div', cls: 'pf-carte', ...(extra || {}) })}</div>` : '');
  const v = c => (c ? valeurCarte(c) : 20);
  const passe = meilleure('passe'), course = meilleure('course'), tacle = meilleure('tacle'), inter = meilleure('interception');
  // 1. le temps fort : Passe + Course = Jeu en profondeur ×1,75, le mur cède
  const P = comboPar('profondeur'), total = Math.round((v(passe) + v(course)) * P.mult), mur = Math.max(10, Math.round(total * 0.86));
  // 2. la défense : leurs points contre les tiens
  const def = Math.round((v(tacle) + v(inter)) * 1.75), leur = Math.max(10, Math.round(def * 0.88));
  // un joueur à trait, pour le montrer
  const jt = C && C.effectif ? C.effectif.find(j => !j.parti && traitDe(j)) : null;
  const ct = jt ? cartes.find(c => C.effectif[c.ji] === jt && !TYPES[c.t].consigne) : null;
  const nbCombos = COMBOS_ATT.length + COMBOS_DEF.length;
  const her = C && C.heritage && C.heritage.adjoint;
  const fan = ['frappe', 'passe', 'dribble', 'centre', 'tete'].map(meilleure).filter(Boolean);
  const L = [
    {
      id: 'intro', titre: 'Carton Plein', d: 6,
      html: `<div class="pf-projo g"></div><div class="pf-projo d"></div>
        <div class="pf-blason pf-pop" style="--d:.5s" data-son="sifflet">${blason(eq, 120)}</div>
        <div class="pf-titre lil pf-in" style="--d:1.2s">${eq.nom}</div>
        <div class="pf-sous pf-in" style="--d:1.6s">Le foot, en cartes</div>`,
      txt: `Bienvenue, coach. Je t’explique tout en une minute et demie. Touche l’écran pour aller plus vite.`
    },
    {
      id: 'cartes', titre: 'Tes joueurs', d: 7,
      html: `<div class="pf-eventail">${fan.map((c, n) => carte(c, 'pf-ev', 0.3 + n * 0.25, {}).replace('class="pf-cw pf-ev', `data-n="${n}" class="pf-cw pf-ev`)).join('')}</div>
        <div class="pf-etiquette pf-pop" style="--d:2s">${img('etoile', 'mini-ic')} Le chiffre, c’est la force de la carte</div>`,
      txt: `Chaque joueur te donne des cartes : Frappe, Passe, Dribble… Plus il progresse, plus ses cartes valent de points.`
    },
    {
      id: 'match', titre: 'Le match', d: 7,
      html: `<div class="pf-score lil pf-pop" style="--d:.2s">${blason(eq, 40)}<span>0 - 0</span>${blason(adv, 40)}</div>
        <div class="pf-temps">${Array.from({ length: NB_TF }, (_, n) => `<span class="pf-tf ${n % 2 ? 'def' : 'att'}" style="--d:${0.6 + n * 0.45}s">${img(n % 2 ? 'bouclier' : 'epees')}</span>`).join('')}</div>
        <div class="pf-legende-tf pf-in" style="--d:4.4s"><span>${img('epees', 'mini-ic')} tu attaques</span><span>${img('bouclier', 'mini-ic')} tu défends</span></div>`,
      txt: `Un match, c’est ${NB_TF} temps forts. Un coup tu attaques, un coup tu défends.`
    },
    {
      id: 'mur', titre: 'Battre le mur', d: 9,
      html: `<div class="pf-mur pf-pop" style="--d:.2s">${img('mur')}<b class="lil">${mur}</b><small>le mur</small></div>
        <div class="pf-duo">${carte(passe, 'pf-glisse g', 0.8)}<span class="pf-plus lil pf-pop" style="--d:1.6s">+</span>${carte(course, 'pf-glisse d', 1.1)}</div>
        <div class="pf-combo lil pf-pop" style="--d:2.6s" data-son="mult">${P.nom} ×${fmt(P.mult)}</div>
        <div class="pf-jauge"><i style="--fin:${Math.min(100, Math.round((total / (mur * 1.25)) * 100))}%"></i><em style="left:${Math.round((mur / (mur * 1.25)) * 100)}%"></em></div>
        <div class="pf-total lil pf-pop" style="--d:4.4s">${total}</div>
        <div class="pf-tampon but lil" style="--d:5.4s" data-son="but">BUT !</div>`,
      txt: `Pose tes cartes, elles s’additionnent. Trouve la combinaison qui multiplie : si tu dépasses le mur, c’est but !`
    },
    {
      id: 'combos', titre: 'Les combinaisons', d: 7,
      html: `<div class="pf-combos">${['ct', 'contre', 'tiki', 'solo', 'debord', 'retrait'].map(comboPar).filter(Boolean).map((k, n) => `<div class="pf-cb pf-pop" style="--d:${0.3 + n * 0.35}s"><span class="ics">${k.ics.map(t => img(t)).join('')}</span><b class="lil">${k.nom}</b><em class="lil">×${fmt(k.mult)}</em></div>`).join('')}</div>`,
      txt: `Centre-Tête, Contre-attaque, Tiki-taka… ${nbCombos} combinaisons en tout. Plus l’action est belle, plus elle pèse.`
    },
    {
      id: 'occasion', titre: 'L’occasion', d: 9,
      html: `<div class="pf-cage"><div class="pf-zones">${['HG', 'HC', 'HD', 'BG', 'BC', 'BD'].map((z, n) => `<span class="${z === 'HD' ? 'cible' : ''}" style="--d:${0.4 + n * 0.12}s"></span>`).join('')}</div>
          <div class="pf-gk">${gardienSVG(adv)}</div><div class="pf-balle">${img('ballon')}</div></div>
        <div class="pf-curseur"><span class="vert"></span><i></i></div>
        <div class="pf-gestes">${['Placé', 'Puissant', 'Piqué'].map((g, n) => `<span class="pf-pop ${n === 0 ? 'on' : ''}" style="--d:${1.2 + n * 0.2}s">${g}</span>`).join('')}</div>
        <div class="pf-tampon but lil" style="--d:5.6s" data-son="but">BUT !</div>`,
      txt: `Pas assez pour passer le mur ? Tu as une occasion : vise une zone et frappe quand le curseur est dans le vert.`
    },
    {
      id: 'defense', titre: 'En défense', d: 8,
      html: `<div class="pf-attaque pf-pop" style="--d:.2s">${blason(adv, 44)}<b class="lil">${leur}</b><small>leur attaque</small></div>
        <div class="pf-duo">${carte(tacle, 'pf-glisse g', 0.9)}${carte(inter, 'pf-glisse d', 1.2)}</div>
        <div class="pf-total lil pf-pop" style="--d:2.6s">${def}</div>
        <div class="pf-tampon stop lil" style="--d:3.6s" data-son="arret">${img('bouclier')}Stoppé !</div>`,
      txt: `En défense, Tacles, Marquages et Interceptions arrêtent leur attaque. Sinon, c’est ton gardien qui plonge.`
    },
    {
      id: 'moments', titre: 'Le bon moment', d: 9,
      html: `<div class="pf-chips">${['Contre : Courses +4', 'Mené : Frappes +4', 'Devant : Marquages +3'].map((t, n) => `<span class="pf-chip pf-pop" style="--d:${0.3 + n * 0.5}s">${img(['eclair', 'feu', 'bouclier'][n], 'mini-ic')}${t}</span>`).join('')}</div>
        ${jt ? `<div class="pf-trait pf-in" style="--d:2.6s"><span class="pf-port">${portraitSVG(jt, 64)}</span><div><b class="lil">${jt.nom}</b><em>${img(TRAITS[jt.tr].ic, 'mini-ic')}${TRAITS[jt.tr].nom}</em><small>${TRAITS[jt.tr].txt}</small></div></div>${ct ? `<div class="pf-trait-carte pf-in" style="--d:3.4s">${carteHTML(ct, { tag: 'div', cls: 'pf-carte' })}</div>` : ''}` : ''}`,
      txt: `Le moment compte : contre-attaque, score, gabarit d’en face. Et certains joueurs ont un trait qui change tout.`
    },
    {
      id: 'cpa', titre: 'Corners et coups francs', d: 10,
      html: `<div class="pf-surface"><div class="pf-poteau"></div>
          ${Object.entries(ZONES_CORNER).map(([z, Z], n) => `<span class="pf-cz ${z}" style="--d:${0.4 + n * 0.3}s"><b class="lil">${Z.nom}</b><small>${Z.txt}</small></span>`).join('')}
          <div class="pf-centre-balle" data-son="frappe">${img('ballon')}</div></div>
        <div class="pf-cf"><div class="pf-mur-j">${Array.from({ length: 4 }, (_, n) => `<span style="--i:${n}">${tireurSVG(adv)}</span>`).join('')}</div><div class="pf-cf-balle">${img('ballon')}</div><small class="pf-in" style="--d:6.6s">Le mur saute… la frappe passe dessous !</small></div>`,
      txt: `Sur corner, choisis ta zone, là où leur défense n’est pas. Sur coup franc, lis le mur : saute-t-il souvent ?`
    },
    {
      id: 'saison', titre: 'La saison', d: 9,
      html: `<div class="pf-escalier">${[3, 2, 1].map((dv, n) => `<div class="pf-marche m${n}" style="--d:${0.3 + n * 0.3}s"><span class="lil">${nomDiv(dv) || 'Division ' + dv}</span></div>`).join('')}<div class="pf-grimpe">${blason(eq, 46)}</div></div>
        <div class="pf-etoiles">${Array.from({ length: 8 }, (_, n) => `<i style="--a:${n * 45}deg">★</i>`).join('')}${img('trophee', 'pf-coupe')}</div>
        <div class="pf-outils">${[['prepa', 'Entraînement'], ['poignee', 'Mercato'], ['pousse', 'Formation']].map(([ic, t], n) => `<span class="pf-pop" style="--d:${5.2 + n * 0.3}s">${img(ic, 'mini-ic')}${t}</span>`).join('')}</div>`,
      txt: `Gagne pour monter de division. Entraîne tes joueurs, recrute au mercato. Tout en haut : la Coupe d’Europe.`
    }
  ];
  if (her) L.push({
    id: 'heritage', titre: 'Ton héritage', d: 8,
    html: `<div class="pf-adjoint pf-pop" style="--d:.3s"><span class="pf-port">${portraitSVG(her, 84)}</span><b class="lil">${her.nom}</b><small>ton adjoint</small></div>
      <div class="pf-chips">${(TYPES_ADJOINT[her.p] || []).map((t, n) => `<span class="pf-chip pf-pop" style="--d:${1.4 + n * 0.4}s">${img(ICT[t], 'mini-ic')}${TYPES[t].nom} +2</span>`).join('')}
      <span class="pf-chip rouge pf-pop" style="--d:2.8s">${img('epees', 'mini-ic')}Adversaires plus forts</span></div>
      <div class="pf-pantheon pf-in" style="--d:3.6s">${img('trophee', 'mini-ic')} Ta carrière passée est au Panthéon</div>`,
    txt: `Tu n’arrives pas seul : ${her.nom} t’aide sur ses postes. Mais on t’attend au tournant, les adversaires sont plus forts.`
  });
  L.push({
    id: 'fin', titre: 'À toi', d: 6, bouton: 'C’est parti',
    html: `<div class="pf-blason pf-pop" style="--d:.2s">${blason(eq, 96)}</div><div class="pf-titre lil pf-in" style="--d:.6s">À toi de jouer, coach !</div>
      <div class="pf-sous pf-in" style="--d:1s">Tout est redit dans le menu ≡, Comment jouer.</div>`,
    txt: `Et si tu as un doute pendant un match, appuie longtemps sur une carte : je te dis ce qu’elle vaut.`
  });
  return L;
}
