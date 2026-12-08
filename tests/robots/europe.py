# Robot v60 : phase de groupes européenne, tournoi international, doublé, derby.
# Usage : python3 tests/robots/europe.py [sauvegarde.json]
import json, pathlib, sys
from playwright.sync_api import sync_playwright
F = (pathlib.Path(__file__).resolve().parents[2] / 'docs/index.html').as_uri()
SAVE = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOEUR',pseudo:'',niveauChoisi:true}))}")
    pg.reload(); pg.wait_for_timeout(400)
    if SAVE: pg.evaluate("d=>{C=migrer(d); hub('vestiaire')}", json.load(open(SAVE))['data'])
    else: pg.evaluate("()=>{nouvelleCarriere('lyon'); C.div=1; C.saison=6; hub('vestiaire')}")
    pg.wait_for_timeout(300)
    print('derby', pg.evaluate("()=>[C.club, C.rival]"))
    print('course', pg.evaluate("()=>(document.querySelector('.course-eu')||{}).textContent"))
    pg.screenshot(path='/tmp/v60/vestiaire.png', full_page=True)
    # saison suivante qualifiée en Coupe des Champions
    r = pg.evaluate("""()=>{C.qualifEurope='c1'; C.div=1; nouvelleSaison(); const cp=C.coupes.eur; return {g:cp.g.adv, ko:cp.adv, obj:C.objectifs.map(o=>o.id+':'+o.cible), slots:[0,1,2].map(j=>slotGroupe('c1',j))}}""")
    print('europe', r)
    # jouer la saison jusqu'à la fin des groupes, en forçant les scores
    log = []
    for k in range(40):
        st = pg.evaluate("""()=>{const m=prochainMatch(); if(!m) return null; if(C.coupes.eur.g.fini && m.comp==='ligue' && C.journee>12) return 'stop';
          nouveauMatch(m); S.phase='fin'; S.score= m.comp==='eur' ? {p:2,ia:2} : {p:1,ia:0}; S.buteurs=[]; S.frise=[];
          if(m.comp==='eur') { finMatch(); return {m:m.tour, comp:m.comp, ecran:document.querySelector('.fm-titre').textContent, cp:(document.querySelector('.cp-res')||{}).textContent}; }
          ecranFin(null); return {m:m.tour||('J'+C.journee), comp:m.comp}}""")
        if st in (None, 'stop'): break
        if st['comp'] == 'eur': log.append(st)
    for l in log: print(' ', l)
    pg.evaluate("()=>{document.querySelectorAll('.cb-fond').forEach(x=>x.parentElement.remove()); SEG='coupes'; hub('competitions')}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/v60/coupes.png', full_page=True)
    pg.evaluate("()=>{SEG='ligue'; hub('competitions')}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/v60/ligue.png', full_page=True)
    # doublé : titre + coupe nationale
    ex = pg.evaluate("()=>{C.coupes.nat.gagne=true; return exploitSaison(1)}")
    print('exploit', ex and ex['nom'])
    # tournoi international (saison paire)
    pg.evaluate("()=>{C.saison=6; C.selection=null; hub('vestiaire')}"); pg.wait_for_timeout(300)
    print('tuile', pg.evaluate("()=>!!document.querySelector('#bSelection')"))
    pg.evaluate("()=>{document.querySelectorAll('.cb-fond').forEach(x=>x.parentElement.remove()); ecranSelection()}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/v60/selection.png', full_page=True)
    res = []
    for k in range(7):
        st = pg.evaluate("""()=>{const T=etatSelection(); const p=prochainSel(T); if(!p) return null; lancerSelection(); fermerModal();
          S.phase='fin'; S.score={p:p.ko?1:2, ia:p.ko?1:1}; S.buteurs=[]; S.frise=[]; finMatch();
          if(document.querySelector('#bTabFin')===null && document.querySelector('.tab')) {}
          return {tour:p.tour, titre:(document.querySelector('.fm-titre')||{}).textContent||'tab', info:(document.querySelector('.cp-res')||{}).textContent}}""")
        if not st: break
        res.append(st)
        if st['titre'] == 'tab' or 'tab' in st['titre']: break
    for l in res: print(' ', l)
    pg.screenshot(path='/tmp/v60/sel_fin.png', full_page=True)
    pg.evaluate("()=>{S=null; fermerModal(); const T=etatSelection(); lancerSelection()}"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/v60/intro.png')
    pg.evaluate("()=>{fermerModal(); S=null}")
    # finir le tournoi en gagnant les matchs à élimination directe
    for k in range(4):
        st = pg.evaluate("""()=>{const T=etatSelection(); const p=prochainSel(T); if(!p) return null; lancerSelection(); fermerModal(); S.phase='fin'; S.score={p:3,ia:0}; S.buteurs=[]; S.frise=[]; finMatch(); return {tour:p.tour, titre:document.querySelector('.fm-titre').textContent}}""")
        if not st: break
        print(' ', st)
    print('vitrine', pg.evaluate("()=>C.trophees.slice(-2)"))
    pg.evaluate("()=>{document.querySelectorAll('.cb-fond').forEach(x=>x.parentElement.remove()); ecranSelection()}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/v60/selection_fin.png', full_page=True)
    print('tirages avec doublon (doit être 0)', pg.evaluate("()=>{let bad=0; for(const pays of ['fr','en','es','it','de']) for(let i=0;i<200;i++){C.pays=pays; C.selection=null; C.saison=[6,8][i%2]; const T=etatSelection(); const all=[...T.g.adv,...T.ko,maNation().id]; if(new Set(all).size!==7||all.some(x=>!x)) bad++;} return bad}"))
    print('erreurs', errs)
    b.close()
