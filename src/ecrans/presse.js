// =====================================================================
// INTERVIEWS (v77) : la salle de presse et le plateau télé en images.
// Mur de sponsors aux couleurs du club, micros des médias, flashs, un journaliste qui pose la question,
// puis la une du journal du lendemain avec ta réponse en titre.
// Médias et sponsors inventés.
// =====================================================================
const MEDIAS = [
  { nom: 'Le Petit Crampon', c: '#d6342c' }, { nom: 'Radio Tribune', c: '#2f7de1' }, { nom: 'Canal Pelouse', c: '#1f9a55' },
  { nom: 'But ! Magazine', c: '#f0a020' }, { nom: 'La Gazette du Vestiaire', c: '#7a4fd0' }, { nom: 'Foot Hebdo', c: '#e0507a' }
];
const JOURNALISTES = ['C. Martel', 'L. Brossard', 'N. Faure', 'J. Pignon', 'S. Ravier', 'A. Lemoine', 'M. Tessier', 'R. Daumas'];
const SPONSORS = ['Crampons & Co', 'Banque du Stade', 'Frites Dorées', 'Auto Plus', 'Eau des Prés'];
// l'entraîneur : costume sombre, écharpe du club
function coachSVG(eq, taille = 120) {
  const c1 = eq.c1 || '#2f7de1', c2 = eq.c2 && eq.c2 !== eq.c1 ? eq.c2 : '#fff';
  return `<svg viewBox="0 0 120 120" width="${taille}" height="${taille}" aria-hidden="true">
    <path d="M14 120 q4-38 46-40 q42 2 46 40z" fill="#1f2433" stroke="#000" stroke-width="2.5"/>
    <path d="M48 82 l12 22 l12 -22" fill="#fff" stroke="#000" stroke-width="2"/><path d="M57 86 h6 l-1 20 h-4z" fill="${c1}" stroke="#000" stroke-width="1.5"/>
    <path d="M38 84 q22 14 44 0 l-4 12 q-18 10 -36 0z" fill="${c1}" stroke="#000" stroke-width="2"/>${[44, 54, 64, 74].map(x => `<rect x="${x}" y="88" width="4" height="6" fill="${c2}"/>`).join('')}
    <rect x="52" y="62" width="16" height="16" rx="5" fill="#e9b98f" stroke="#000" stroke-width="2"/>
    <ellipse cx="60" cy="46" rx="20" ry="22" fill="#e9b98f" stroke="#000" stroke-width="2.5"/>
    <path d="M40 42 q0-22 20-22 q20 0 20 22 q-4-12-20-12 q-16 0-20 12z" fill="#6b6b6b" stroke="#000" stroke-width="1.5"/>
    <circle cx="52" cy="46" r="2.2" fill="#1a1a1a"/><circle cx="68" cy="46" r="2.2" fill="#1a1a1a"/><path d="M48 40 h7 M65 40 h7" stroke="#555" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M53 56 q7 3 14 0" fill="none" stroke="#6a2a1a" stroke-width="2" stroke-linecap="round"/></svg>`;
}
// un micro avec le cube du média
const microSVG = (m, x, r) => `<g transform="translate(${x},0) rotate(${r})"><rect x="-2" y="-4" width="4" height="44" fill="#222"/><rect x="-9" y="6" width="18" height="12" rx="2" fill="${m.c}" stroke="#000" stroke-width="1.5"/><text y="15" text-anchor="middle" font-size="6.5" font-weight="800" fill="#fff">${m.nom.split(' ').map(w => w[0]).join('').slice(0, 3)}</text><ellipse cy="-8" rx="6" ry="8" fill="#333" stroke="#000" stroke-width="1.5"/></g>`;
function sallePresseHTML(eq, tv) {
  const tuiles = Array.from({ length: 15 }, (_, i) => (i % 2 ? `<span class="ps-sp">${SPONSORS[(i >> 1) % SPONSORS.length]}</span>` : `<span class="ps-bl">${blason(eq, 30)}</span>`)).join('');
  return `<div class="ps-salle ${tv ? 'tv' : ''}">
    ${tv ? `<div class="ps-studio"></div><div class="ps-direct lil">● EN DIRECT</div>` : `<div class="ps-mur">${tuiles}</div>`}
    <div class="ps-flashs">${Array.from({ length: 6 }, (_, i) => `<i style="--x:${8 + i * 16}%;--y:${tv ? 20 : 60 + (i % 2) * 18}%;--d:${(i * 0.7) % 2.4}s"></i>`).join('')}</div>
    <div class="ps-coach">${coachSVG(eq, 118)}</div>
    <div class="ps-table"><svg viewBox="0 0 240 46" class="ps-micros" aria-hidden="true"><g transform="translate(0,6)">${MEDIAS.slice(0, 5).map((m, i) => microSVG(m, 40 + i * 40, (i - 2) * 6)).join('')}</g></svg>${tv ? '' : `<span class="ps-nom lil">${eq.nom}</span>`}</div>
    ${tv ? '' : `<div class="ps-public">${Array.from({ length: 7 }, (_, i) => `<i style="--h:${(i * 37) % 5}"></i>`).join('')}</div>`}
  </div>`;
}
function questionHTML(j, m, q) {
  return `<div class="ps-question"><span class="ps-jour">${portraitSVG({ nom: j, age: 40 }, 46, { c1: m.c, c2: '#fff' })}</span><div><small style="color:${m.c}">${j} · ${m.nom}</small><p>${q}</p></div></div>`;
}
function conferencePresse() {
  const eq = clubPar(C.club), qi = questionPresse(), Q = PRESSE[qi], h = hacher(`${C.saison}-${C.journee}-presse`);
  const m = MEDIAS[h % MEDIAS.length], j = JOURNALISTES[(h >>> 4) % JOURNALISTES.length];
  vue(`<div class="page presse-page">${sallePresseHTML(eq)}
    <div class="ps-bas">${questionHTML(j, m, Q.q)}
    <div class="ps-reps">${Q.r.map((r, i) => `<button class="ps-rep" data-rep="${i}" style="--d:${0.5 + i * 0.12}s"><b>« ${r.t} »</b></button>`).join('')}</div></div></div>`, 'plein');
  Son.init(); Son.tick && Son.tick(2);
  document.querySelectorAll('[data-rep]').forEach(b => (b.onclick = () => { const R = repondrePresse(qi, +b.dataset.rep); Son.clic(); uneJournal(eq, R, m); }));
}
// la une du lendemain, avec la réponse en titre
function uneJournal(eq, R, m) {
  const titre = R.t.replace(/[()]/g, '');
  vue(`<div class="page presse-page"><div class="ps-une-fond">
    <div class="ps-une"><div class="pu-tete"><b class="pu-nom">${m.nom}</b><small>Saison ${C.saison} · Journée ${C.journee}</small></div>
      <div class="pu-sur">${eq.nom.toUpperCase()} · CONFÉRENCE DE PRESSE</div>
      <h1 class="pu-titre">« ${titre} »</h1>
      <div class="pu-corps"><span class="pu-photo">${coachSVG(eq, 86)}</span><p>${[`Le coach de ${eq.nom} n’a pas tourné autour du pot devant les micros. Le vestiaire, lui, a bien entendu le message.`, `Petite phrase, gros effet : à ${eq.nom}, on ne parlait que de ça ce matin à la machine à café.`, `Calme, sourire en coin : l’entraîneur de ${eq.nom} a choisi ses mots. Les supporters en débattent déjà.`, `Interrogé en fin de séance, le coach de ${eq.nom} a répondu sans détour. Réponse sur le terrain samedi.`][hacher(R.t + C.journee) % 4]}</p></div></div>
    <div class="ps-effet">${img('ampoule', 'mini-ic')}<span>${R.d}</span></div>
    <button class="btn gros" id="pOk">Retour au vestiaire</button></div></div>`, 'plein');
  Son.piece && Son.piece();
  $('#pOk').onclick = () => { Son.clic(); hub('vestiaire'); };
}
