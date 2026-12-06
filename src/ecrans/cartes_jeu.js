// =====================================================================
// IDENTITÉ « JEU DE CARTES » : dos de carte, pioche et défausse, cartes posées sur le tapis
// =====================================================================

// le dos d'une carte Carton Plein : motif losangé, médaillon au ballon
const DOS_CARTE = `<span class="dos" aria-hidden="true"><span class="dos-m"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="#fff" stroke="#000" stroke-width="2.5"/><path d="M20 14 l5.4 3.9 -2 6.4 h-6.8 l-2-6.4z" fill="#000"/><path d="M20 14 V7 M25.4 17.9 L32 15.5 M23.4 24.3 L27.6 30 M16.6 24.3 L12.4 30 M14.6 17.9 L8 15.5" stroke="#000" stroke-width="1.6"/></svg></span><span class="dos-t lil">CARTON PLEIN</span></span>`;

// pioche (à gauche) et défausse (à droite) : de petites piles qui montrent qu'on joue avec un paquet
function pileHTML(n, type) {
  const k = Math.min(3, Math.max(0, Math.ceil(n / 6)));
  return `<span class="pile ${type}" title="${type === 'pioche' ? 'Pioche' : 'Défausse'} : ${n} carte${n > 1 ? 's' : ''}">${Array.from({ length: Math.max(1, k) }, (_, i) => `<i class="${n ? '' : 'vide'}" style="--k:${i}"></i>`).join('')}<b>${n}</b></span>`;
}

// les cartes jouées quittent la main et se posent en éventail sur le tapis, avec un petit claquement
async function poserCartes(sel) {
  if (REDUIT || !sel || !sel.length) return;
  const tapis = $('#action'); if (!tapis) return;
  const rt = tapis.getBoundingClientRect(), n = sel.length, clones = [];
  sel.forEach((c, i) => {
    const el = document.querySelector(`#main .carte[data-id="${c.id}"]`); if (!el) return;
    const r = el.getBoundingClientRect(), cl = el.cloneNode(true);
    cl.classList.remove('sel', 'distrib', 'pop'); cl.classList.add('vol');
    Object.assign(cl.style, { position: 'fixed', left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', margin: 0, zIndex: 60 });
    document.body.appendChild(cl); el.style.visibility = 'hidden'; clones.push(cl);
    const ang = (i - (n - 1) / 2) * 9, dx = rt.left + rt.width / 2 - r.left - r.width / 2 + (i - (n - 1) / 2) * r.width * 0.42, dy = rt.top + rt.height * 0.52 - r.top - r.height / 2 + Math.abs(i - (n - 1) / 2) * 6;
    cl.animate([{ transform: 'none' }, { transform: `translate(${dx * 0.6}px, ${dy * 0.6 - 30}px) rotate(${ang * 0.5}deg) scale(1.05)`, offset: 0.6 }, { transform: `translate(${dx}px, ${dy}px) rotate(${ang}deg) scale(.92)` }],
      { duration: 360, delay: i * 70, easing: 'cubic-bezier(.23,1,.32,1)', fill: 'forwards' });
    setTimeout(() => Son.souffle(0.06, 2600, 0.16, 'highpass'), 300 + i * 70);
  });
  await sleep(360 + n * 70 + 120);
  // les cartes restent un instant sur le tapis, puis s'effacent quand l'action démarre
  clones.forEach(cl => cl.animate([{ opacity: 1 }, { opacity: 0, transform: getComputedStyle(cl).transform + ' scale(.9)' }], { duration: 260, delay: 220, fill: 'forwards' }).onfinish = () => cl.remove());
}
