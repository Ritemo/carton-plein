// =====================================================================
// ALBUM DE CARTES ET SUCCÈS
// =====================================================================
// Album : chaque carte d'action dans chaque rareté (10 × 4) et chaque consigne (7).
// Une carte compte dès qu'elle est passée dans ton paquet, même revendue ensuite.
// Ligne complète (les 4 raretés d'une carte) : +30 pièces. Album complet : +200.
const RAR_ORDRE = ['commune', 'rare', 'epique', 'legendaire'];
const typesAction = () => Object.keys(TYPES).filter(t => !estConsigne(t));
const typesConsigne = () => Object.keys(TYPES).filter(t => estConsigne(t));
const cleAlbum = (t, r) => (estConsigne(t) ? t : `${t}:${r}`);
const totalAlbum = () => typesAction().length * RAR_ORDRE.length + typesConsigne().length;
function majAlbum() {
  if (!C || !C.cartes || SCEN || COOP) return;
  const A = C.album = C.album || {};
  C.cartes.forEach(c => { const k = cleAlbum(c.t, c.r); if (!A[k]) A[k] = C.saison || 1; });
}
function primesAlbum() {
  const A = C.album || {}, P = C.albumPrimes = C.albumPrimes || {}, gains = [];
  typesAction().forEach(t => { if (!P[t] && RAR_ORDRE.every(r => A[cleAlbum(t, r)])) { P[t] = 1; C.pieces += 30; gains.push(`Ligne ${TYPES[t].nom} complète : +30 pièces`); } });
  if (!P.tout && Object.keys(A).length >= totalAlbum()) { P.tout = 1; C.pieces += 200; gains.push('Album complet : +200 pièces !'); }
  return gains;
}
function albumHTML() {
  majAlbum();
  const A = C.album || {}, n = Object.keys(A).length, tot = totalAlbum();
  const ligne = t => `<div class="al-l ${RAR_ORDRE.every(r => A[cleAlbum(t, r)]) ? 'pleine' : ''}"><span class="al-t">${img(IMG[t] ? t : 'ballon', 'mini-ic')}${TYPES[t].nom}</span>${RAR_ORDRE.map(r => `<i class="al-c r-${r} ${A[cleAlbum(t, r)] ? 'on' : ''}" title="${TYPES[t].nom} ${RARETES[r].nom}">${A[cleAlbum(t, r)] ? '✓' : ''}</i>`).join('')}</div>`;
  return `<div class="album"><div class="al-tete"><b class="lil">Album</b><span>${n} / ${tot}</span></div><div class="xp large"><i style="transform:scaleX(${n / tot})"></i></div>
    <div class="al-leg">${RAR_ORDRE.map(r => `<span><i class="al-c r-${r} on"></i>${RARETES[r].nom}</span>`).join('')}</div>
    ${typesAction().map(ligne).join('')}
    <div class="al-l cons"><span class="al-t">${img('tactique', 'mini-ic')}Consignes</span>${typesConsigne().map(t => `<i class="al-c r-rare ${A[t] ? 'on' : ''}" title="${TYPES[t].nom}">${A[t] ? '✓' : ''}</i>`).join('')}</div>
    <small class="petit">Ligne complète : +30 pièces. Album complet : +200.</small></div>`;
}

// ---------- succès ----------
const aTrophee = k => (C.trophees || []).some(t => t.k === k);
const SUCCES = [
  ['v1', 'Premier succès', 'Gagner un match', () => (C.victoires || 0) >= 1, 10],
  ['v25', 'Habitué de la gagne', '25 victoires', () => (C.victoires || 0) >= 25, 20],
  ['v100', 'Centurion', '100 victoires', () => (C.victoires || 0) >= 100, 50],
  ['montee', 'Ça monte !', 'Obtenir une montée', () => (C.palmares || []).some(p => p.issue === 'montee'), 20],
  ['grenier', 'De la cave au grenier', 'Passer de la 3e à la 1re division', () => (C.palmares || []).some(p => p.div === 3) && (C.div === 1 || (C.palmares || []).some(p => p.div === 1)), 40],
  ['titre', 'Champion', 'Gagner un championnat', () => aTrophee('titre'), 30],
  ['roi', 'Roi du pays', 'Être champion de 1re division', () => (C.palmares || []).some(p => p.div === 1 && p.rang === 1), 60],
  ['coupe', 'Coupe en main', 'Gagner la coupe nationale', () => aTrophee('nat'), 30],
  ['voyage', 'Voyage européen', 'Jouer une coupe d’Europe', () => !!(C.coupes && C.coupes.eur) || (C.palmares || []).some(p => (p.coupes || []).some(c => /Europe|Champions/.test(c.nom))), 20],
  ['c3', 'Conquérant', 'Gagner la Coupe d’Europe', () => aTrophee('c3'), 50],
  ['c1', 'Roi d’Europe', 'Gagner la Coupe des Champions', () => aTrophee('c1'), 80],
  ['double', 'Doublé', 'Deux trophées majeurs la même saison', () => aTrophee('double'), 50],
  ['chelem', 'Grand Chelem', 'Championnat, coupe et Coupe des Champions', () => aTrophee('chelem'), 150],
  ['monde', 'Champion du monde', 'Gagner la Coupe du monde', () => aTrophee('cdm'), 80],
  ['euro', 'Champion d’Europe des nations', 'Gagner l’Euro', () => aTrophee('euro'), 60],
  ['ballonor', 'Ballon d’or', 'Un de tes joueurs reçoit le Ballon d’or', () => aTrophee('ballonor'), 60],
  ['serie', 'Invincibles', '10 matchs sans défaite', () => Math.max(C.serieMax || 0, C.serie || 0) >= 10, 30],
  ['elite', 'Pilier de l’élite', '5 saisons en 1re division', () => (C.ansD1 || 0) >= 5, 40],
  ['legende', 'Légende', 'Un joueur entre dans les légendes', () => (C.legendes || []).length > 0, 30],
  ['buteur', 'Machine à buts', 'Un joueur à 50 buts', () => C.effectif.some(j => (j.buts || 0) >= 50), 30],
  ['legendaire', 'Pièce rare', 'Avoir une carte légendaire', () => C.cartes.some(c => c.r === 'legendaire'), 20],
  ['epiques', 'Collectionneur', '10 cartes épiques ou mieux', () => C.cartes.filter(c => c.r === 'epique' || c.r === 'legendaire').length >= 10, 30],
  ['album50', 'Album à moitié', 'Remplir la moitié de l’album', () => Object.keys(C.album || {}).length * 2 >= totalAlbum(), 30],
  ['album', 'Album complet', 'Remplir tout l’album', () => Object.keys(C.album || {}).length >= totalAlbum(), 150],
  ['fiche', 'Maître tactique', 'Une fiche tactique au niveau 5', () => Object.values(C.niveaux || {}).some(n => n >= 5), 30],
  ['stade', 'Chaudron', 'Tribunes au niveau 3', () => ((C.infras || {})[C.club] || {}).tribunes >= 3, 30],
  ['stars', 'Galactiques', '5 stars au club', () => (C.stars || []).length >= 5, 30],
  ['tournee', 'Globe-trotter', 'Gagner La Tournée', () => (C.tourneesGagnees || 0) >= 1, 30],
  ['survie', 'Survivant', '10 victoires d’affilée en Survie', () => ((C.survie || {}).record || 0) >= 10, 40],
  ['scenario', 'Scénariste', 'Réussir un scénario', () => (C.scenariosOk || []).length >= 1, 20],
  ['scenarios', 'Toutes les histoires', 'Réussir tous les scénarios', () => (C.scenariosOk || []).length >= Object.keys(SCENARIOS).length, 80],
  ['cartons', 'Carton plein !', 'Réussir 25 Cartons pleins', () => ((C.carnet || {}).cartons || 0) >= 25, 30],
  ['heritage', 'Nouvelle aventure', 'Commencer une 2e carrière', () => ((C.heritage || {}).carrieres || []).length >= 1, 30],
  ['deuxpays', 'Globe-coach', 'Champion de 1re division dans deux pays', () => { const P = new Set(((C.heritage || {}).carrieres || []).filter(k => k.trophees.some(t => t.k === 'titre' && Object.values(PAYS).some(P => t.nom.endsWith(P.divs[1])))).map(k => k.pays)); if ((C.palmares || []).some(p => p.div === 1 && p.rang === 1)) P.add(C.pays); return P.size >= 2; }, 80],
  ['c1deux', 'Roi d’Europe, bis', 'Gagner la Coupe des Champions avec deux clubs', () => { const N = ((C.heritage || {}).carrieres || []).filter(k => k.trophees.some(t => t.k === 'c1')).length + (aTrophee('c1') ? 1 : 0); return N >= 2; }, 100],
  ['ct', 'Tête chercheuse', 'Jouer 50 Centres-têtes', () => (((C.carnet || {}).combos || {}).ct || 0) >= 50, 20]
].map(([id, nom, txt, ok, prime]) => ({ id, nom, txt, ok, prime }));
// Au premier passage, ce qui est déjà acquis est coché sans prime ; ensuite chaque nouveau succès paie
function verifierSucces() {
  if (!C || SCEN || COOP || C.temp) return;
  majAlbum();
  const premier = !C.succes; C.succes = C.succes || {};
  const nouveaux = [];
  SUCCES.forEach(s => { if (C.succes[s.id]) return; let ok = false; try { ok = s.ok(); } catch (e) { } if (ok) { C.succes[s.id] = C.saison || 1; if (!premier) { C.pieces += s.prime; nouveaux.push(s); } } });
  const albumGains = premier ? (primesAlbumSilencieux(), []) : primesAlbum();
  if (premier) { sauver(); const n = Object.keys(C.succes).length; if (n) setTimeout(() => toast(`${n} succès déjà débloqués !`), 800); return; }
  if (nouveaux.length || albumGains.length) {
    sauver();
    nouveaux.forEach((s, i) => setTimeout(() => { Son.piece(); toast(`Succès : ${s.nom} (+${s.prime} pièces)`); publier(`débloque le succès « ${s.nom} »`, 'saison'); }, 700 + i * 2200));
    albumGains.forEach((g, i) => setTimeout(() => toast(g), 700 + (nouveaux.length + i) * 2200));
  }
}
// à la première ouverture, les lignes déjà complètes sont notées sans payer
function primesAlbumSilencieux() { const av = C.pieces; primesAlbum(); C.pieces = av; }
function succesHTML() {
  const S0 = C.succes || {}, n = SUCCES.filter(s => S0[s.id]).length;
  return `<div class="succes"><div class="al-tete"><b class="lil">Succès</b><span>${n} / ${SUCCES.length}</span></div>
    ${SUCCES.map(s => `<div class="su ${S0[s.id] ? 'on' : ''}">${img(S0[s.id] ? 'medaille' : 'sablier', 'mini-ic')}<span><b>${s.nom}</b><small>${s.txt}</small></span><i class="lil">${S0[s.id] ? '✓' : `+${s.prime}`}</i></div>`).join('')}</div>`;
}
