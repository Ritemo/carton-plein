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
    <div class="arbre-tete"><div><b class="lil">Ton entraîneur</b><small>Un point à chaque nouvelle saison, un de plus par trophée. Tu ne pourras pas tout prendre : choisis ton style.</small></div><span class="arbre-pts lil">${A.pts}<small>point${A.pts > 1 ? 's' : ''}</small></span></div>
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
  const bo = $('#bOubli');
  if (bo) bo.onclick = () => modal(`<h1 class="lil">Changer de philosophie</h1><p>Tu récupères tous tes points pour les replacer autrement. Ça coûte ${COUT_OUBLI} pièces.</p><div class="btns"><button class="btn" id="mOui">Tout récupérer</button><button class="btn sec" id="mNon">Non</button></div>`, () => {
    $('#mNon').onclick = fermerModal;
    $('#mOui').onclick = () => { if (oublierArbre()) { fermerModal(); barreHaut(); formation(); } };
  });
}
// bouton ⚡ du match : choisir une capacité pour l'action en cours
function choisirCapa() {
  const L = capacitesDispo(); if (!L.length) return;
  Son.clic();
  modal(`<h1 class="lil">Capacité d’entraîneur</h1><p>Une seule fois par match chacune, pour l’action en cours.</p><div class="btns col">${L.map(id => `<button class="btn" data-capa="${id}"><b>⚡ ${NOEUD[id].nom}</b><br><small>${NOEUD[id].txt.replace('Une fois par match : ', '')}</small></button>`).join('')}<button class="btn sec" id="mNon">Pas maintenant</button></div>`, () => {
    $('#mNon').onclick = fermerModal;
    document.querySelectorAll('[data-capa]').forEach(b => (b.onclick = () => { if (activerCapa(b.dataset.capa)) { fermerModal(); Son.jingle(); afficherMatch(); } }));
  });
}
