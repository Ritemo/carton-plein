// =====================================================================
// PORTRAITS, BOOSTERS, THÈMES : purement visuel, aucune règle ne change
// =====================================================================

// ---------- portraits dessinés : toujours le même visage pour un même joueur ----------
const PJ_PEAUX = ['#f6d3b3', '#eabf98', '#d9a37a', '#c08559', '#9a6440', '#6e4428'];
const PJ_CHEVEUX = ['#1a120a', '#3b2414', '#6b4422', '#b07a3a', '#e0c27a', '#2a2a2a', '#8a2a1a'];
function portraitSVG(j, taille = 44, club) {
  const nom = (j && j.nom) || '?', h = hacher(nom + 'visage');
  const peau = PJ_PEAUX[h % PJ_PEAUX.length], ch = PJ_CHEVEUX[(h >> 3) % PJ_CHEVEUX.length], style = (h >> 6) % 6, barbe = (h >> 9) % 4 === 0 && (j.age || 25) > 22, bandeau = (h >> 11) % 9 === 0;
  const cl = club || clubPar(C.club) || { c1: '#2f7de1', c2: '#fff' };
  const m1 = j.p === 'Gardien' ? '#c6ff3a' : cl.c1, m2 = j.p === 'Gardien' ? '#1c1240' : cl.c2 === cl.c1 ? '#fff' : cl.c2;
  const coiffe = [
    `<path d="M14 22 q0-12 16-12 q16 0 16 12 q-4-6-16-6 q-12 0-16 6z" fill="${ch}"/>`, // courts
    `<path d="M15 21 q1-10 15-10 q14 0 15 10 q-6-3-15-3 q-9 0-15 3z" fill="${ch}" opacity=".55"/>`, // rasé
    `<g fill="${ch}">${[16, 21, 26, 31, 36, 41, 44].map((x, i) => `<circle cx="${x}" cy="${13 + (i % 2) * 2}" r="5"/>`).join('')}<circle cx="14" cy="21" r="4"/><circle cx="46" cy="21" r="4"/></g>`, // bouclés
    `<path d="M13 26 q-1-16 17-16 q18 0 17 16 l-3 8 q0-14-14-14 q-14 0-14 14z" fill="${ch}"/>`, // mi-longs
    `<path d="M25 9 h10 l-1 9 h-8z" fill="${ch}"/><path d="M15 22 q1-8 15-8 q14 0 15 8 q-6-2-15-2 q-9 0-15 2z" fill="${ch}" opacity=".45"/>`, // crête
    `<path d="M14 23 q0-13 16-13 q16 0 16 13 l-1 2 q-3-9-15-9 q-12 0-15 9z" fill="${ch}"/><path d="M40 12 q8 2 8 10" stroke="${ch}" stroke-width="3" fill="none"/>` // mèche
  ][style];
  return `<svg viewBox="0 0 60 60" width="${taille}" height="${taille}" class="portrait-j" aria-hidden="true">
    <defs><clipPath id="pj${h % 997}"><circle cx="30" cy="30" r="29"/></clipPath></defs>
    <g clip-path="url(#pj${h % 997})">
      <rect width="60" height="60" fill="${m2 === '#fff' || m2 === '#ffffff' ? '#e9e3ff' : m2}" opacity=".9"/>
      <circle cx="30" cy="30" r="29" fill="url(#pjFond)" opacity=".0"/>
      <path d="M6 60 q2-16 24-17 q22 1 24 17z" fill="${m1}" stroke="#000" stroke-width="2"/>
      <path d="M24 44 l6 6 6-6" fill="none" stroke="${m2}" stroke-width="2.4"/>
      <rect x="25" y="34" width="10" height="10" rx="3" fill="${peau}" stroke="#000" stroke-width="1.6"/>
      <ellipse cx="30" cy="25" rx="13" ry="14" fill="${peau}" stroke="#000" stroke-width="2"/>
      <ellipse cx="17.5" cy="26" rx="2.5" ry="3.5" fill="${peau}" stroke="#000" stroke-width="1.4"/><ellipse cx="42.5" cy="26" rx="2.5" ry="3.5" fill="${peau}" stroke="#000" stroke-width="1.4"/>
      ${barbe ? `<path d="M18 28 q2 12 12 12 q10 0 12-12 q-3 6-12 6 q-9 0-12-6z" fill="${ch}" opacity=".85"/>` : ''}
      <circle cx="25" cy="25" r="1.6" fill="#1a1a1a"/><circle cx="35" cy="25" r="1.6" fill="#1a1a1a"/>
      <path d="M23 21 h4 M33 21 h4" stroke="${ch}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M26 32 q4 3 8 0" fill="none" stroke="#6a2a1a" stroke-width="1.6" stroke-linecap="round"/>
      ${coiffe}
      ${bandeau ? `<rect x="15" y="16" width="30" height="4" rx="2" fill="${m1}" stroke="#000" stroke-width="1"/>` : ''}
    </g>
    <circle cx="30" cy="30" r="29" fill="none" stroke="#000" stroke-width="2.5"/>
  </svg>`;
}

// ---------- boosters : l'achat d'une carte s'ouvre comme un paquet ----------
const COUL_BOOSTER = { commune: ['#cfc8e8', '#8a7fb0'], rare: ['#7fd0ff', '#2f72d6'], epique: ['#d6b0ff', '#7b3fe0'], legendaire: ['#ffe27a', '#e09a00'] };
function boosterSVG(r, w = 70) {
  const [a, b] = COUL_BOOSTER[r] || COUL_BOOSTER.rare;
  return `<svg viewBox="0 0 70 96" width="${w}" class="booster-svg" aria-hidden="true">
    <defs><linearGradient id="bo${r}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <path d="M6 8 l4-4 l4 4 l4-4 l4 4 l4-4 l4 4 l4-4 l4 4 l4-4 l4 4 l4-4 l4 4 l4-4 V88 l-4 4 l-4-4 l-4 4 l-4-4 l-4 4 l-4-4 l-4 4 l-4-4 l-4 4 l-4-4 l-4 4 l-4-4 l-4 4z" fill="url(#bo${r})" stroke="#000" stroke-width="2.5"/>
    <path d="M6 20 H64 M6 76 H64" stroke="rgba(0,0,0,.25)" stroke-width="2"/>
    <path d="M12 8 L58 88" stroke="rgba(255,255,255,.25)" stroke-width="8"/>
    <circle cx="35" cy="48" r="15" fill="#fff" stroke="#000" stroke-width="2.5"/><path d="M35 41 l6.6 4.8 -2.5 7.8 h-8.2 l-2.5 -7.8z" fill="#000"/>
    <text x="35" y="16" text-anchor="middle" font-size="7.5" font-weight="900" fill="#1c1240" font-family="system-ui,sans-serif">CARTON PLEIN</text>
    <text x="35" y="73" text-anchor="middle" font-size="7" font-weight="900" fill="#1c1240" font-family="system-ui,sans-serif">BOOSTER</text>
  </svg>`;
}
// ouverture : le paquet tremble, se déchire, la carte sort face cachée et se retourne
function ouvrirBooster(carte, apres) {
  const r = carte.r, d = document.createElement('div');
  d.className = 'booster-ouv r-' + r;
  d.innerHTML = `<div class="bo-halo"></div><div class="bo-paquet">${boosterSVG(r, 150)}<div class="bo-dechire"></div></div>
    <div class="bo-carte">${carteHTML(carte, { cls: 'grande', tag: 'div', dos: true })}</div>
    <div class="bo-txt lil">${RARETES[r].nom} !</div><button class="btn bo-ok">Super !</button>`;
  document.body.appendChild(d);
  const fin = () => { d.classList.add('sort'); setTimeout(() => { d.remove(); if (apres) apres(); }, 250); };
  if (REDUIT) { d.classList.add('ouvert', 'revele'); } else {
    Son.souffle(0.25, 900, 0.15);
    setTimeout(() => { d.classList.add('ouvert'); Son.souffle(0.35, 3200, 0.22, 'highpass'); }, 900);
    setTimeout(() => { d.classList.add('revele'); r === 'legendaire' || r === 'epique' ? Son.jingle() : Son.piece(); if (r === 'legendaire') confettis(); }, 1500);
  }
  d.querySelector('.bo-ok').onclick = () => { Son.clic(); fin(); };
}

// ---------- thème visuel par compétition (couleurs d'accent du match) ----------
function themeCompetition(comp) {
  return comp === 'eur' ? 'theme-europe' : comp === 'nat' ? 'theme-coupe' : comp === 'ligue' || !comp ? 'theme-ligue' : 'theme-ligue';
}

// ---------- textes qui tiennent toujours : réduction automatique au lieu de « … » ----------
// Le téléphone peut agrandir la police (réglage d'accessibilité) : on mesure et on réduit pas à pas, jusqu'à 70 %.
const SEL_AJUSTE = '.carte .haut,.carte .nom,.carte .sp,.j-id b,.rv b,.pm-club b,.ruban,.dc,.tv-l3 b,.tv-l3 span,.apc-face small,.af-tuiles small,.af-tuiles b,.chip,.pz-i,.pz-carton,.une-t,.of-txt b,.obj span,.cf-t b,.palm,.stats-car small,.seg,.onglet span,.tk-nom';
function ajusterTextes(racine) {
  (racine || document).querySelectorAll(SEL_AJUSTE).forEach(e => {
    if (!e.offsetParent) return;
    const base = e.dataset.fsBase ? parseFloat(e.dataset.fsBase) : parseFloat(getComputedStyle(e).fontSize);
    if (!e.dataset.fsBase) e.dataset.fsBase = base;
    e.style.fontSize = ''; // on repart de la taille prévue (le texte a pu changer)
    let f = parseFloat(getComputedStyle(e).fontSize) * (window.ZOOM_TEXTE || 1), n = 0; // ZOOM_TEXTE : seulement pour l'audit automatique
    if (window.ZOOM_TEXTE) e.style.fontSize = f.toFixed(2) + 'px';
    const deborde = () => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 2 && getComputedStyle(e).overflowY !== 'visible';
    while (deborde() && n < 7) { f *= 0.94; e.style.fontSize = f.toFixed(2) + 'px'; n++; }
  });
}
// le détail du calcul : on réduit toutes les pastilles ensemble jusqu'à ce que le bloc tienne (sans défilement)
function ajusterDetail() {
  const d = document.querySelector('#action .detail'); if (!d || !d.offsetParent) return;
  const dcs = d.querySelectorAll('.dc'); if (!dcs.length) return;
  dcs.forEach(e => (e.style.fontSize = ''));
  let f = parseFloat(getComputedStyle(dcs[0]).fontSize) * (window.ZOOM_TEXTE || 1), n = 0;
  if (window.ZOOM_TEXTE) dcs.forEach(e => (e.style.fontSize = f + 'px'));
  while (d.scrollHeight > d.clientHeight + 1 && n < 8) { f *= 0.92; dcs.forEach(e => (e.style.fontSize = f.toFixed(2) + 'px')); n++; }
}
let AJ_RAF = 0;
function surveillerTextes() {
  if (typeof MutationObserver === 'undefined') return;
  // on ignore ce qui bouge dans les dessins (terrain, vue TV, effets) : ça change à chaque image et n'a pas de texte à ajuster
  const utile = L => L.some(m => { const t = m.target; return t && t.nodeType === 1 && !(t.closest && t.closest('svg,.ap-terrain,.ap-tv,.booster-ouv')) && !(t.namespaceURI || '').includes('svg'); });
  new MutationObserver(L => { if (AJ_RAF || !utile(L)) return; AJ_RAF = requestAnimationFrame(() => { AJ_RAF = 0; try { ajusterTextes(); ajusterDetail(); } catch (e) { } }); })
    .observe(document.body, { childList: true, subtree: true });
}
if (document.readyState !== 'loading') surveillerTextes(); else document.addEventListener('DOMContentLoaded', surveillerTextes);
