// =====================================================================
// LA SURVIE : des matchs à la suite, de plus en plus durs, jusqu'à la chute
// =====================================================================
// 3 cœurs, une défaite en coûte un. Tous les 3 succès, un bonus au choix (cœur, renfort, forme).
// Les adversaires montent en gamme : ta division, puis l'élite, puis les grands d'Europe.
// Hors carrière comme la Tournée. Le record (nombre de victoires) est partagé avec tes amis.
const SURVIE_COEURS = 3, SURVIE_COEURS_MAX = 5, SURVIE_PALIER = 3, SURVIE_PIECES_MAX = 90;
const CLE_SURVIE = 'SURVIE'; // classement permanent entre amis (même canal que le défi de la semaine)
function etatSurvie() { if (!C.survie) C.survie = { run: null, record: 0, meilleurPts: 0, parties: 0 }; return C.survie; }
function nouvelleSurvie() {
  const V = etatSurvie();
  V.parties++;
  V.run = { n: 0, v: 0, coeurs: SURVIE_COEURS, pts: 0, buts: 0, renforts: [], forme: 0, bonus: 0, fini: false, hist: [] };
  sauver(); ecranSurvie();
}
// adversaire du n-ième match : tiré au hasard, de plus en plus fort
function adversaireSurvie(n) {
  const deja = new Set((etatSurvie().run.hist || []).slice(-6).map(h => h.opp));
  let L;
  if (n < 4) L = CLUBS.filter(c => c.pays === C.pays && C.divisions[c.id] === C.div && c.id !== C.club);
  else if (n < 8) L = CLUBS.filter(c => c.pays === C.pays && C.divisions[c.id] === Math.max(1, C.div - 1) && c.id !== C.club);
  else if (n < 12) L = CLUBS.filter(c => c.div === 1 && c.force >= 0.75 && c.id !== C.club);
  else L = CLUBS.filter(c => c.div === 1 && c.force >= 0.88 && c.id !== C.club).concat(NATIONS.filter(x => x.force >= 0.9));
  const libres = L.filter(c => !deja.has(c.id));
  return pick(libres.length ? libres : L);
}
// la pente : +5 % par match, puis +8 % au-delà du 12e
const penteSurvie = n => 0.9 + 0.05 * Math.min(n, 12) + 0.08 * Math.max(0, n - 12);
function facteurSurvie(opp, n) {
  return DIFF[C.div] * (0.88 + 0.3 * opp.force) * (1 + DIFF.s * Math.max(0, C.saison - 1)) * bonusReputation(C.ansD1 || 0) * penteSurvie(n);
}

// ---------- écran des modes : Survie et Scénarios ----------
// Une seule tuile au vestiaire pour tout ce qui se joue hors carrière : Tournée, Coupe du monde ou Euro, Survie, scénarios
function carteModesHTML() {
  if (!C || COOP || SCEN || (C.saison === 1 && C.journee < 3)) return '';
  const R = C.survie && C.survie.run, sv = R && !R.fini, T = etatSelection(), K = T ? TOURNOIS[T.k] : null;
  const tr = (typeof etatTournee === 'function') ? etatTournee() : null, trEnCours = tr && tr.run && !tr.run.fini, trReste = tr ? TOURNEE_ESSAIS - tr.essais : 0;
  const actus = [T && !selFinie(T) ? `${K.nom} en cours` : null, trEnCours ? 'Tournée en cours' : trReste > 0 ? 'Tournée de la semaine' : null, sv ? `Survie : ${R.v} victoire${R.v > 1 ? 's' : ''}` : null].filter(Boolean);
  return `<button class="coupe-ligne modes ${actus.length ? 'actu' : ''}" id="bModes" data-merc="1">${img('epees')}<b class="lil">Jouer autrement</b><small>${actus.length ? actus.slice(0, 2).join(' · ') : 'Survie, scénarios, Tournée'}</small></button>`;
}
function ecranModes() {
  document.body.className = 'hub'; barreHaut(); $('#nav').innerHTML = '';
  const V = etatSurvie(), R = V.run, enCours = R && !R.fini;
  vue(`<div class="page modes-page">
    <h1 class="lil centre">Jouer autrement</h1>
    <p class="petit centre">Hors carrière : ni classement ni fatigue, des pièces pour ton club.</p>
    ${(() => { const L = [carteSelectionHTML(), carteTourneeHTML()].filter(Boolean); return L.length ? `<div class="af-tuiles n${L.length}">${L.join('')}</div>` : ''; })()}
    <div class="mode-bloc survie">
      <div class="mb-t">${img('feu', 'mini-ic')}<b class="lil">La Survie</b><span class="mb-rec lil">Record : ${V.record}</span></div>
      <p class="petit">Des matchs à la suite, de plus en plus durs. ${SURVIE_COEURS} cœurs : une défaite en coûte un. Un bonus tous les ${SURVIE_PALIER} succès. Jusqu’où iras-tu ?</p>
      <button class="btn gros large" id="mdSurvie">${enCours ? `Reprendre (${R.v} victoire${R.v > 1 ? 's' : ''}, ${'♥'.repeat(R.coeurs)})` : 'Lancer une survie'}</button>
      <div id="svClass"></div>
    </div>
    <div class="mode-bloc"><div class="mb-t">${img('journal', 'mini-ic')}<b class="lil">Les scénarios</b></div>
      <p class="petit">Ton équipe, une autre histoire : un objectif précis, quelques matchs. Ta carrière n’est pas touchée, la prime arrive à ton club.</p>
      ${scenariosHTML()}
    </div>
    <button class="btn sec large" id="mdRet">Retour au club</button>
  </div>`);
  $('#mdSurvie').onclick = () => { Son.init(); Son.clic(); enCours ? ecranSurvie() : nouvelleSurvie(); };
  $('#mdRet').onclick = () => { Son.clic(); hub('vestiaire'); };
  on('bTournee', () => { Son.clic(); ecranTournee(); });
  on('bSelection', () => { Son.clic(); ecranSelection(); });
  brancherScenarios();
  classementSurvie('#svClass');
}
async function classementSurvie(sel) {
  const p = profil(); if (!urlCloud() || !p.pseudo) return;
  try {
    const j = await apiLire('social', { code: p.code, amis: amisListe().map(a => a.code).join(','), semaine: CLE_SURVIE });
    const codes = new Set([p.code, ...amisListe().map(a => a.code)]);
    const L = Object.entries(j.defi || {}).filter(([c]) => codes.has(c)).sort((a, b) => b[1].score - a[1].score);
    const z = $(sel); if (L.length && z) z.innerHTML = `<div class="soc-t lil">${img('classement', 'mini-ic')} Records entre amis</div><ol class="defi-cl">${L.map(([c, l]) => `<li class="${c === p.code ? 'moi' : ''}"><span>${echap(c === p.code ? 'Toi' : l.pseudo)}</span><b class="lil">${l.score}</b></li>`).join('')}</ol>`;
  } catch (e) { }
}

// ---------- écran d'une survie en cours ----------
function ecranSurvie() {
  const V = etatSurvie(), R = V.run;
  if (!R || R.fini) return ecranModes();
  document.body.className = 'hub'; barreHaut(); $('#nav').innerHTML = '';
  preparerSurvie(R);
  const opp = clubPar(R.prochain), palier = R.bonus > 0;
  const derniers = (R.hist || []).slice(-5).map(h => `<span class="sv-h ${h.r}">${h.sc}</span>`).join('');
  vue(`<div class="page survie-page">
    <h1 class="lil centre">${img('feu', 'mini-ic')} La Survie</h1>
    <div class="tr-tete"><span class="tr-coeurs">${'♥'.repeat(R.coeurs)}<s>${'♥'.repeat(Math.max(0, SURVIE_COEURS_MAX - R.coeurs))}</s></span><b class="lil">${R.v} victoire${R.v > 1 ? 's' : ''}</b></div>
    <p class="petit centre">Record : ${V.record} · ${R.pts} points${R.renforts.length ? ` · ${R.renforts.length} renfort${R.renforts.length > 1 ? 's' : ''}` : ''}${R.forme ? ` · forme +${R.forme}` : ''}</p>
    ${derniers ? `<div class="sv-hist">${derniers}</div>` : ''}
    ${palier ? `<div class="cp-res or">${img('etoile', 'mini-ic')} Palier atteint : choisis ton bonus avant le prochain match.</div><div class="rgl">${Object.entries(BONUS_VESTIAIRE).map(([id, B]) => { const off = id === 'coeur' && R.coeurs >= SURVIE_COEURS_MAX; return `<button class="choix-rgl" data-svb="${id}" ${off ? 'disabled' : ''}>${img(B.ic, 'mini-ic')}<b>${B.nom}</b><small>${off ? 'Cœurs au maximum' : B.txt.replace('pour toute la Tournée', 'pour toute la survie')}</small></button>`; }).join('')}</div>`
      : `<div class="prochain sv-match"><div class="pm-haut lil">Match ${R.n + 1}${R.meteo ? ` · ${METEOS[R.meteo].nom}` : ''}</div>
      <div class="pm-affiche"><div class="pm-club">${blason(clubPar(C.club), 56)}<b class="lil">${clubPar(C.club).nom}</b></div><div class="pm-vs lil">VS</div><div class="pm-club">${blason(opp, 56)}<b class="lil">${opp.nom}</b><small>${STYLES[opp.style].nom}</small></div></div>
      <div class="sv-pente"><span>Difficulté</span><i style="--p:${Math.min(100, Math.round((penteSurvie(R.n) - 0.9) / 1.1 * 100))}%"></i></div>
      <button class="btn gros large" id="svGo">Jouer le match ${R.n + 1}</button></div>`}
    <button class="btn sec large" id="svStop">Abandonner la survie</button>
    <button class="btn sec large" id="svRet">Retour</button>
  </div>`);
  on('svGo', () => { Son.init(); Son.clic(); lancerSurvie(); });
  $('#svRet').onclick = () => { Son.clic(); ecranModes(); };
  $('#svStop').onclick = () => { Son.clic(); modal(`<h1 class="lil">Abandonner ?</h1><p>Ta série s’arrête à ${R.v} victoire${R.v > 1 ? 's' : ''}. Les pièces gagnées arrivent au club.</p><div class="btns"><button class="btn gros" id="svOui">Abandonner</button><button class="btn sec" id="svNon">Continuer</button></div>`, () => { $('#svOui').onclick = () => { fermerModal(); R.fini = true; terminerSurvie(); sauver(); toast('Survie terminée'); ecranModes(); }; $('#svNon').onclick = fermerModal; }); };
  document.querySelectorAll('[data-svb]').forEach(b => (b.onclick = () => {
    const id = b.dataset.svb; let txt = BONUS_VESTIAIRE[id].txt;
    if (id === 'coeur') R.coeurs = Math.min(SURVIE_COEURS_MAX, R.coeurs + 1);
    if (id === 'forme') R.forme += 4;
    if (id === 'renfort') { const types = Object.keys(TYPES).filter(t => !estConsigne(t)), t = pick(types); R.renforts.push(nouvelleCarte(t, jiPourType(t), 'epique')); txt = `${TYPES[t].nom} épique pour ${C.effectif[R.renforts[R.renforts.length - 1].ji].nom}`; }
    R.bonus--; sauver(); Son.piece(); toast(txt); ecranSurvie();
  }));
}
// adversaire et météo du prochain match, tirés une seule fois (pas de nouveau tirage en revenant à l'écran)
function preparerSurvie(R) { if (R.prochain) return; R.prochain = adversaireSurvie(R.n).id; R.meteo = (R.n + 1) % 5 === 0 ? pick(['pluie', 'vent', 'neige']) : null; sauver(); }
function lancerSurvie() {
  const R = etatSurvie().run; preparerSurvie(R); const opp = clubPar(R.prochain);
  const m = { comp: 'survie', opp: opp.id, dom: R.n % 2 === 0, nom: 'La Survie', tour: `match ${R.n + 1}` };
  const opts = { facteurFixe: facteurSurvie(opp, R.n), renforts: R.renforts, survieN: R.n };
  if (R.meteo) opts.meteo = R.meteo;
  if (R.forme) opts.forme = R.forme;
  if (R.n >= 8) opts.boss = true; // au-delà du 8e match, l'adversaire joue deux cartes
  document.body.className = 'match'; $('#barre-haut').innerHTML = ''; $('#nav').innerHTML = '';
  Musique.stop(true);
  nouveauMatch(m, false, opts);
  const met = METEOS[S.meteo];
  modal(`<div class="comp-tag lil europe">La Survie · match ${R.n + 1}</div><div class="coup-envoi">${blason(S.eq.p, 56)}<span class="lil">VS</span>${blason(opp, 56)}</div><h1 class="lil centre">${S.eq.p.nom} - ${opp.nom}</h1>
    <div class="regles"><div>${img('feu')}<span>${'♥'.repeat(R.coeurs)} : une défaite coûte un cœur. Victoire : +100 points, +20 par but.</span></div>
    <div>${img(met.ic)}<span><b>${met.nom}</b> : ${met.txt}.</span></div>
    ${R.n >= 8 ? `<div>${img('biceps')}<span>À ce niveau, l’adversaire joue deux cartes à chaque temps fort.</span></div>` : ''}</div>
    <div class="btns"><button class="btn gros" id="mGo">Coup d'envoi</button><button class="btn sec" id="mAnn">Plus tard</button></div>`, () => {
    $('#mGo').onclick = () => { Son.sifflet(false); fermerModal(); R.forme = 0; sauver(); afficherMatch(); };
    $('#mAnn').onclick = () => { fermerModal(); S = null; ecranSurvie(); };
  });
}
function finMatchSurvie() {
  const V = etatSurvie(), R = V.run, opp = S.eq.ia;
  const gp = S.score.p, gc = S.score.ia, res = gp > gc ? 0 : gp === gc ? 1 : 2;
  const pts = (res === 0 ? 100 + 10 * R.n : res === 1 ? 30 : 0) + 20 * gp;
  R.pts += pts; R.buts += gp; R.n++; R.prochain = null;
  R.hist = (R.hist || []).concat({ opp: opp.id, sc: `${gp}-${gc}`, r: ['v', 'n', 'd'][res] }).slice(-12);
  if (res === 0) { R.v++; if (R.v % SURVIE_PALIER === 0) R.bonus++; }
  if (res === 2) R.coeurs--;
  let fin = '';
  if (R.coeurs <= 0) { R.fini = true; fin = terminerSurvie(); }
  sauver();
  const titre = ['Victoire !', 'Match nul', 'Défaite'][res];
  if (res === 0) setTimeout(() => { Son.jingle(); confettis(); }, 400);
  vue(`<div class="page fin-match">
    <div class="comp-tag lil europe">La Survie · match ${R.n}</div>
    <div class="fm-titre lil ${['v', 'n', 'd'][res]}">${titre}</div>
    <div class="score-fin lil">${blason(S.eq.p, 50)}<span>${gp} - ${gc}</span>${blason(opp, 50)}</div>
    ${S.buteurs.length ? `<div class="buteurs">${img('ballon', 'mini-ic')} ${S.buteurs.map(ji => C.effectif[ji].nom).join(', ')}</div>` : ''}
    <div class="gain lil">+${pts} points</div>
    ${res === 2 ? `<div class="cp-res">Un cœur perdu : ${R.coeurs > 0 ? '♥'.repeat(R.coeurs) + ' restant' + (R.coeurs > 1 ? 's' : '') : 'plus aucun'}</div>` : ''}
    ${res === 0 && R.v % SURVIE_PALIER === 0 ? `<div class="cp-res or">${img('etoile', 'mini-ic')} ${R.v} victoires : un bonus t’attend.</div>` : ''}
    ${fin}
    <button class="btn gros" id="bFinOk">${R.fini ? 'Voir les records' : 'Continuer'}</button>
  </div>`, 'plein');
  $('#bFinOk').onclick = () => { Son.clic(); S = null; R.fini ? ecranModes() : ecranSurvie(); };
}
function terminerSurvie() {
  const V = etatSurvie(), R = V.run;
  const pieces = Math.min(SURVIE_PIECES_MAX, 6 * R.v + 2 * R.n), record = R.v > V.record;
  C.pieces += pieces; V.meilleurPts = Math.max(V.meilleurPts || 0, R.pts);
  if (record) V.record = R.v;
  const p = profil();
  if (urlCloud() && p.pseudo && R.v > 0) {
    apiEcrire('defi', { semaine: CLE_SURVIE, code: p.code, pseudo: p.pseudo, club: clubPar(C.club).nom, score: R.v }).catch(() => { });
    if (record) publier(`a tenu ${R.v} victoire${R.v > 1 ? 's' : ''} d’affilée en Survie, nouveau record !`, 'defi');
  }
  return `<div class="cp-res or">${img('feu', 'mini-ic')} Fin de la survie : ${R.v} victoire${R.v > 1 ? 's' : ''}${record ? ', nouveau record !' : ''}</div><div class="gain lil">${img('piece')}<span>+${pieces} pièces</span></div>`;
}
