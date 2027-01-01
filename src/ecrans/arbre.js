// =====================================================================
// v91 : ÉCRAN DE L'ENTRAÎNEUR (onglet Club) : l'arbre de compétences et les quêtes de la saison
// =====================================================================
function quetesHTML(compact) {
  assurerQuetes();
  const L = quetesEnCours(); if (!L.length) return '';
  const ligne = q => {
    const j = C.effectif[q.ji]; if (!j) return '';
    const pc = Math.min(100, Math.round((q.n / q.cible) * 100));
    return `<div class="quete ${q.ok ? 'ok' : ''}">${img(QUETES[q.k].ic, 'mini-ic')}<div class="q-t"><b>${j.nom}</b> veut ${QUETES[q.k].txt(j.nom, q)}<div class="q-barre"><i style="width:${pc}%"></i></div></div><span class="q-n lil">${q.ok ? '✓' : `${q.n}/${q.cible}`}</span></div>`;
  };
  return `<div class="quetes ${compact ? 'compact' : ''}"><div class="af-t lil">Quêtes de la saison</div>${L.map(ligne).join('')}${compact ? '' : `<p class="astuce">Réussie : +1 à la note du joueur et ${PRIME_QUETE} pièces. Ratée à la fin de la saison : il est déçu et repart de zéro en expérience.</p>`}</div>`;
}
function entraineur(segs) {
  initArbre(C);
  const A = C.arbre;
  const noeud = (b, n) => {
    const pris = !!A.pris[n.id], ok = peutPrendre(n.id);
    const bloque = !pris && n.rang > 0 && !A.pris[b.noeuds[n.rang - 1].id];
    return `<button class="noeud ${pris ? 'pris' : ok ? 'dispo' : ''} ${bloque ? 'bloque' : ''} ${n.capa ? 'capa' : ''}" data-noeud="${n.id}">
      <b class="lil">${n.capa ? '⚡ ' : ''}${n.nom}</b><small>${n.txt}</small><span class="n-cout">${pris ? '✓' : `${n.cout} pt${n.cout > 1 ? 's' : ''}`}</span></button>`;
  };
  const branches = ARBRE.map(b => `<div class="branche"><div class="br-t">${img(b.ic, 'mini-ic')}<b class="lil">${b.nom}</b></div><div class="br-n">${b.noeuds.map(n => noeud(b, n)).join('<i class="br-lien"></i>')}</div></div>`).join('');
  const nbPris = Object.keys(A.pris).length;
  vue(`<div class="page">${segs}
    <div class="arbre-tete"><button class="btn rond petit tc-aide" id="bTutoCoach" aria-label="Comment ça marche">?</button><div><b class="lil">Ton entraîneur</b><small>Un point à chaque nouvelle saison, un de plus par trophée. Tu ne pourras pas tout prendre : choisis ton style.</small></div><span class="arbre-pts lil">${A.pts}<small>point${A.pts > 1 ? 's' : ''}</small></span></div>
    ${branches}
    ${nbPris ? `<button class="btn sec large" id="bOubli" ${C.pieces < COUT_OUBLI ? 'disabled' : ''}>Changer de philosophie (tout récupérer) · ${COUT_OUBLI} ${img('piece', 'mini-piece')}</button>` : ''}
    ${quetesHTML(false)}</div>`);
  document.querySelectorAll('[data-noeud]').forEach(bt => (bt.onclick = () => {
    const n = NOEUD[bt.dataset.noeud];
    if (A.pris[n.id]) return infoBulle(ARBRE.find(b => b.id === n.branche).ic, n.nom, n.txt + (n.capa ? '<br><br>Pendant un match, touche le bouton ⚡ à côté de « Attaquer » pour l’utiliser.' : ''));
    if (!peutPrendre(n.id)) return infoBulle(ARBRE.find(b => b.id === n.branche).ic, n.nom, n.txt + `<br><br>${n.rang > 0 && !A.pris[ARBRE.find(b => b.id === n.branche).noeuds[n.rang - 1].id] ? 'Prends d’abord le palier précédent de cette branche.' : `Il te faut ${n.cout} point${n.cout > 1 ? 's' : ''}.`}`);
    Son.clic();
    modal(`${img(ARBRE.find(b => b.id === n.branche).ic, 'grande-ic')}<h1 class="lil">${n.nom}</h1><p>${n.txt}</p><div class="btns"><button class="btn" id="mPrendre">Prendre (${n.cout} pt${n.cout > 1 ? 's' : ''})</button><button class="btn sec" id="mNon">Plus tard</button></div>`, () => {
      $('#mNon').onclick = fermerModal;
      $('#mPrendre').onclick = () => { if (prendreNoeud(n.id)) { fermerModal(); Son.jingle(); toast(`${n.nom} : acquis`); formation(); } };
    });
  }));
  $('#bTutoCoach').onclick = () => { Son.clic(); tutoCoach(0); };
  if (!tutoCoachVu()) setTimeout(() => tutoCoach(0), 250);
  const bo = $('#bOubli');
  if (bo) bo.onclick = () => modal(`<h1 class="lil">Changer de philosophie</h1><p>Tu récupères tous tes points pour les replacer autrement. Ça coûte ${COUT_OUBLI} pièces.</p><div class="btns"><button class="btn" id="mOui">Tout récupérer</button><button class="btn sec" id="mNon">Non</button></div>`, () => {
    $('#mNon').onclick = fermerModal;
    $('#mOui').onclick = () => { if (oublierArbre()) { fermerModal(); barreHaut(); formation(); } };
  });
}
// bouton ⚡ du match : choisir une capacité pour l'action en cours
function choisirCapa() {
  const L = capacitesDispo(); if (!L.length) return;
  try { localStorage.setItem('carton-plein-capa-vue', '1'); } catch (e) { }
  Son.clic();
  modal(`<h1 class="lil">Capacité d’entraîneur</h1><p>Une seule fois par match chacune, pour l’action en cours.</p><div class="btns col">${L.map(id => `<button class="btn" data-capa="${id}"><b>⚡ ${NOEUD[id].nom}</b><br><small>${NOEUD[id].txt.replace('Une fois par match : ', '')}</small></button>`).join('')}<button class="btn sec" id="mNon">Pas maintenant</button></div>`, () => {
    $('#mNon').onclick = fermerModal;
    document.querySelectorAll('[data-capa]').forEach(b => (b.onclick = () => { if (activerCapa(b.dataset.capa)) { fermerModal(); Son.jingle(); afficherMatch(); } }));
  });
}

// ---------- v92 : le tuto du coach (à la première visite, et avec le bouton ?) ----------
const CLE_TUTO_COACH = 'carton-plein-tuto-coach';
const PAGES_TUTO_COACH = [
  { ic: 'capitaine', t: 'Ton entraîneur, c’est toi', txt: 'Chaque nouvelle saison te donne <b>1 point</b>, et chaque trophée <b>1 de plus</b>. Tu les places ici pour donner un style à ton équipe.',
    demo: () => `<div class="tc-pts lil">+1 <small>par saison</small></div><div class="tc-pts lil">+1 <small>par trophée</small></div>` },
  { ic: 'tactique', t: 'Choisis ta voie', txt: 'Chaque branche se prend palier par palier. Le palier doré est disponible, le vert est acquis. Tout l’arbre coûte 20 points : <b>il faut choisir</b>. Tu pourras changer d’avis plus tard contre des pièces.',
    demo: () => `<div class="br-n tc-br"><span class="noeud pris"><b>Jeu court</b><small>Passes +3</small><span class="n-cout">✓</span></span><i class="br-lien"></i><span class="noeud dispo"><b>Circulation</b><small>jamais lu</small><span class="n-cout">1 pt</span></span><i class="br-lien"></i><span class="noeud bloque capa"><b>⚡ Tiki-taka</b><small>combo +1,5</small><span class="n-cout">2 pts</span></span></div>` },
  { ic: 'eclair', t: 'Les capacités ⚡', txt: 'Au bout de chaque branche, une capacité. En match, quand elle est prête, un bouton <b>⚡</b> apparaît à côté de « Attaquer ». Elle agit sur l’action en cours, <b>une fois par match</b>.',
    demo: () => `<div class="tc-barre"><span class="btn gros">Attaquer</span><span class="btn rond capa nouveau">${img('eclair', 'capa-ic')}</span><span class="btn rond">?</span></div>` },
  { ic: 'etoile', t: 'Les quêtes de joueurs', txt: 'Chaque saison, deux joueurs ont un objectif. Fais-les jouer ! Réussi : <b>+1 à leur note</b> et 25 pièces. Raté à la fin de la saison : ils sont déçus et perdent leur expérience.',
    demo: () => `<div class="quetes compact"><div class="quete">${img('ballon', 'mini-ic')}<div class="q-t"><b>Koné</b> veut marquer 6 buts<div class="q-barre"><i style="width:50%"></i></div></div><span class="q-n lil">3/6</span></div></div>` }
];
function tutoCoach(i, fin) {
  const P = PAGES_TUTO_COACH[i], der = i === PAGES_TUTO_COACH.length - 1;
  modal(`<div class="tuto-coach">${img(P.ic, 'grande-ic')}<h1 class="lil">${P.t}</h1><div class="tc-demo">${P.demo()}</div><p>${P.txt}</p>
    <div class="tc-points">${PAGES_TUTO_COACH.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('')}</div>
    <div class="btns">${i ? '<button class="btn sec" id="tcPrec">Retour</button>' : '<button class="btn sec" id="tcPasser">Passer</button>'}<button class="btn" id="tcSuiv">${der ? 'C’est parti' : 'Suivant'}</button></div></div>`, () => {
    const fermer = () => { try { localStorage.setItem(CLE_TUTO_COACH, '1'); } catch (e) { } fermerModal(); if (fin) fin(); };
    $('#tcSuiv').onclick = () => { Son.clic(); der ? fermer() : tutoCoach(i + 1, fin); };
    if ($('#tcPrec')) $('#tcPrec').onclick = () => { Son.clic(); tutoCoach(i - 1, fin); };
    if ($('#tcPasser')) $('#tcPasser').onclick = fermer;
  });
}
const tutoCoachVu = () => { try { return !!localStorage.getItem(CLE_TUTO_COACH); } catch (e) { return true; } };
