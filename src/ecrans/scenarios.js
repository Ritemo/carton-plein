// =====================================================================
// LES SCÉNARIOS : ton équipe, une autre histoire
// =====================================================================
// On copie ton effectif, tes cartes, tes stars et tes fiches dans un autre club, mis en situation.
// La copie est rangée à part (jamais dans le cloud) ; ta vraie carrière n'est pas touchée.
// Objectif atteint : la prime arrive à ton vrai club et le scénario est coché.
const SCENARIOS = {
  sauvetage: {
    nom: 'Le sauvetage', ic: 'mains', diff: 3, prime: 160,
    txt: 'Mi-saison : ton club est dans la zone rouge de 1re division avec 1 point. Il reste 9 journées pour éviter la descente.',
    club: () => clubsDiv(1).map(clubPar).sort((a, b) => a.force - b.force)[1].id, div: 1, depart: 8,
    resultat: j => (j === 5 ? [1, 1] : j % 3 === 0 ? [1, 3] : [0, 2]),
    but: 'maintien', objectif: () => `Finir hors des ${quotas(1).down} places de relégation`
  },
  invincibles: {
    nom: 'Les invincibles', ic: 'bouclier', diff: 2, prime: 130,
    txt: 'Tu reprends le plus grand club du pays. Le président veut 10 matchs de championnat sans défaite.',
    club: () => clubsDiv(1).map(clubPar).sort((a, b) => b.force - a.force)[0].id, div: 1, depart: 0,
    but: 'invaincu', n: 10, objectif: () => '10 matchs de championnat sans défaite'
  },
  montee: {
    nom: 'La montée express', ic: 'fusee', diff: 2, prime: 150,
    txt: 'Un petit club de 2e division, une seule saison pour monter.',
    club: () => clubsDiv(2).map(clubPar).sort((a, b) => a.force - b.force)[2].id, div: 2, depart: 0,
    but: 'montee', objectif: () => `Finir dans les ${quotas(2).up} premiers de ${nomDiv(2)}`
  },
  europe: {
    nom: 'Mission Europe', ic: 'globe', diff: 3, prime: 180,
    txt: 'Un club du milieu de tableau en 1re division. Les supporters rêvent d’Europe.',
    club: () => clubsDiv(1).map(clubPar).sort((a, b) => b.force - a.force)[9].id, div: 1, depart: 0,
    but: 'europe', objectif: () => 'Finir dans les 4 premiers'
  }
};
const etoilesDiff = n => '★'.repeat(n) + '☆'.repeat(3 - n);
function scenarioSauve() { try { const t = localStorage.getItem(CLE_SCEN); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
function scenariosHTML() {
  const enCours = scenarioSauve(), faits = (C && C.scenariosOk) || [];
  return `<div class="scen-liste">${Object.entries(SCENARIOS).map(([id, D]) => {
    const enc = enCours && enCours.scenario && enCours.scenario.id === id, ok = faits.includes(id);
    return `<button class="scen ${ok ? 'ok' : ''} ${enc ? 'enc' : ''}" data-scen="${id}">${img(D.ic, 'mini-ic')}<span><b class="lil">${D.nom}${ok ? ' ✓' : ''}</b><small>${D.txt}</small><i>${etoilesDiff(D.diff)} · prime ${D.prime} pièces${enc ? ' · en cours' : ''}</i></span></button>`;
  }).join('')}</div>`;
}
function brancherScenarios() {
  document.querySelectorAll('[data-scen]').forEach(b => (b.onclick = () => {
    Son.clic(); const id = b.dataset.scen, D = SCENARIOS[id], enCours = scenarioSauve();
    const autre = enCours && enCours.scenario && enCours.scenario.id !== id ? SCENARIOS[enCours.scenario.id] : null;
    const reprendre = enCours && enCours.scenario && enCours.scenario.id === id;
    modal(`${img(D.ic, 'grande-ic')}<h1 class="lil">${D.nom}</h1><p>${D.txt}</p><p class="petit"><b>Objectif :</b> ${D.objectif()}. Tu joues avec ton équipe actuelle (joueurs, cartes, stars, fiches). Ta carrière reste intacte.</p>
      ${autre ? `<p class="petit">Le scénario « ${autre.nom} » en cours sera abandonné.</p>` : ''}
      <div class="btns"><button class="btn gros" id="scGo">${reprendre ? 'Reprendre' : 'Commencer'}</button>${reprendre ? '<button class="btn sec" id="scNeuf">Recommencer</button>' : ''}<button class="btn sec" id="scAnn">Annuler</button></div>`, () => {
      $('#scGo').onclick = () => { fermerModal(); reprendre ? reprendreScenario() : entrerScenario(id); };
      on('scNeuf', () => { fermerModal(); entrerScenario(id); });
      $('#scAnn').onclick = fermerModal;
    });
  }));
}
function entrerScenario(id) {
  const D = SCENARIOS[id], base = JSON.parse(JSON.stringify(C));
  sauver(); // la vraie carrière d'abord
  SCEN = id; C = base;
  const club = D.club();
  Object.assign(C, { club, div: D.div, journal: [], palmares: [], trophees: [], offres: null, offre: null, selection: null, survie: null, tournee: null, coachRival: null, h2h: {}, rivalites: {}, legendes: [], qualifEurope: null, confiance: 60, scenariosOk: [] });
  C.divisions[club] = D.div;
  C.rival = choisirRival();
  nouvelleSaison();
  C.coupes = {}; C.objectifs = []; C.serie = 0; C.forme = 0;
  C.scenario = { id, debut: Date.now() };
  for (let j = 0; j < D.depart; j++) { const [a, b] = D.resultat(j); enregistrer(C.club, C.calendrier[C.journee], a, b); simulerJournee(); C.journee++; }
  sauver();
  hub('vestiaire');
}
function reprendreScenario() {
  const s = scenarioSauve(); if (!s || !s.scenario) return;
  sauver(); SCEN = s.scenario.id; C = migrer(s); hub('vestiaire');
}
// quitter sans perdre le scénario (retour à l'accueil) : la copie reste rangée
function sortirScenario() { if (!SCEN) return; try { localStorage.setItem(CLE_SCEN, JSON.stringify(C)); } catch (e) { } SCEN = null; C = charger(); }
function bandeauScenario() {
  if (!SCEN) return '';
  const D = SCENARIOS[SCEN];
  return `<div class="bandeau-scen">${img(D.ic, 'mini-ic')}<div><b class="lil">Scénario : ${D.nom}</b><small>${D.objectif()} · ${progresScenario()}</small></div><button class="btn sec petit-btn" id="bScenQuit">Quitter</button></div>`;
}
function progresScenario() {
  const D = SCENARIOS[SCEN], l = C.classement[C.club], r = rangDe(C.club);
  if (D.but === 'invaincu') return `${l.p ? 0 : l.j}/${D.n} sans défaite`;
  return `${ordinal(r)} après ${C.journee} journée${C.journee > 1 ? 's' : ''}`;
}
function brancherBandeauScenario() {
  on('bScenQuit', () => {
    Son.clic(); modal(`<h1 class="lil">Quitter le scénario ?</h1><p>Tu peux le reprendre plus tard depuis « Survie et scénarios », ou l’abandonner.</p><div class="btns"><button class="btn gros" id="sqPause">Mettre en pause</button><button class="btn sec" id="sqAband">Abandonner</button><button class="btn sec" id="sqAnn">Rester</button></div>`, () => {
      $('#sqPause').onclick = () => { fermerModal(); sortirScenario(); hub('vestiaire'); };
      $('#sqAband').onclick = () => { fermerModal(); finScenario(false, true); };
      $('#sqAnn').onclick = fermerModal;
    });
  });
}
// vérifié à chaque passage au vestiaire : null tant que rien n'est joué
function verdictScenario(m) {
  const D = SCENARIOS[SCEN], l = C.classement[C.club]; if (!l) return null;
  if (D.but === 'invaincu') { if (l.p > 0) return { ok: false, txt: `Première défaite après ${l.j - 1} match${l.j > 2 ? 's' : ''} sans perdre.` }; if (l.j >= D.n) return { ok: true, txt: `${D.n} matchs sans défaite : ${l.g} victoires, ${l.n} nuls.` }; return null; }
  if (m) return null;
  const t = classementTrie(), r = t.findIndex(x => x.id === C.club) + 1, nb = t.length;
  const ok = D.but === 'maintien' ? r <= nb - quotas(1).down : D.but === 'montee' ? r <= quotas(2).up : r <= 4;
  return { ok, txt: `${ordinal(r)} sur ${nb} à la fin de la saison.` };
}
function finScenario(ok, abandon, txt) {
  const id = SCEN, D = SCENARIOS[id];
  try { localStorage.removeItem(CLE_SCEN); } catch (e) { }
  SCEN = null; C = charger();
  if (abandon) { toast('Scénario abandonné'); return hub('vestiaire'); }
  if (ok) { C.pieces += D.prime; C.scenariosOk = [...new Set([...(C.scenariosOk || []), id])]; sauver(); publier(`a réussi le scénario « ${D.nom} »`, 'saison'); }
  if (ok) setTimeout(() => { Son.jingle(); confettis(); }, 400);
  vue(`<div class="scene">${img(D.ic, 'scene-ic grosse')}<div class="fm-titre lil ${ok ? 'v' : 'd'}">${ok ? 'Mission réussie !' : 'Mission ratée'}</div>
    ${bulle('president', `${D.nom} : ${txt || ''} ${ok ? 'Chapeau, coach.' : 'On retentera le coup.'}`)}
    ${ok ? `<div class="gain lil">${img('piece')}<span>+${D.prime} pièces pour ton club</span></div>` : ''}
    <button class="btn gros" id="bScFin">Retour à ta carrière</button></div>`, 'plein scene-fond');
  $('#bScFin').onclick = () => { Son.clic(); hub('vestiaire'); };
}
