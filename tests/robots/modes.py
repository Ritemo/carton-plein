# Robot v61 : survie, scénarios (copie isolée de la carrière), album et succès, trophées individuels.
# Usage : python3 tests/robots/modes.py [sauvegarde.json]
import json, pathlib, sys
from playwright.sync_api import sync_playwright
F = (pathlib.Path(__file__).resolve().parents[2] / 'docs/index.html').as_uri()
SAVE = sys.argv[1] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOMOD',pseudo:'',niveauChoisi:true}))}")
    pg.reload(); pg.wait_for_timeout(400)
    if SAVE: pg.evaluate("d=>{C=migrer(d); sauver(); hub('vestiaire')}", json.load(open(SAVE))['data'])
    else: pg.evaluate("()=>{nouvelleCarriere('lyon'); C.saison=3; C.journee=5; sauver(); hub('vestiaire')}")
    pg.wait_for_timeout(500)
    print('succès au 1er passage', pg.evaluate("()=>[Object.keys(C.succes||{}).length, Object.keys(C.album||{}).length, totalAlbum()]"))
    pieces0 = pg.evaluate("()=>C.pieces")
    # --- survie : 5 matchs forcés (3 victoires, 2 défaites)
    pg.evaluate("()=>{ecranModes()}"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/v61/modes.png', full_page=True)
    pg.evaluate("()=>nouvelleSurvie()")
    out = []
    for sc in [(2, 0), (1, 0), (3, 1), (0, 2), (0, 1), (0, 1)]:
        r = pg.evaluate("""s=>{const R=etatSurvie().run; if(R.fini) return 'fini'; if(R.bonus>0){ ecranSurvie(); document.querySelector('[data-svb=coeur]').click(); }
          lancerSurvie(); fermerModal(); S.phase='fin'; S.score={p:s[0],ia:s[1]}; S.buteurs=[]; S.frise=[]; finMatch(); const R2=etatSurvie().run; return [R2.n,R2.v,R2.coeurs,R2.bonus,R2.fini,document.querySelector('.fm-titre').textContent]}""", list(sc))
        out.append(r)
    print('survie', out)
    pg.evaluate("()=>{ if(!etatSurvie().run.fini) ecranSurvie(); }"); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/v61/survie.png', full_page=True)
    print('record', pg.evaluate("()=>[etatSurvie().record, C.pieces]"), 'pièces avant', pieces0)
    # --- scénario : la carrière ne bouge pas
    avant = pg.evaluate("()=>JSON.stringify({club:C.club, j:C.journee, cl:C.classement[C.club], p:C.pieces})")
    pg.evaluate("()=>entrerScenario('sauvetage')"); pg.wait_for_timeout(400)
    print('scénario', pg.evaluate("()=>[SCEN, C.club, C.div, C.journee, rangDe(C.club), C.classement[C.club].pts, !!document.querySelector('.bandeau-scen'), !!document.querySelector('#bTournee'), !!document.querySelector('#bModes')]"))
    pg.screenshot(path='/tmp/v61/scenario.png', full_page=True)
    print('carrière intacte dans le stockage', pg.evaluate("()=>{const c=JSON.parse(localStorage.getItem('carton-plein-carriere-v1')); return c.club+' j'+c.journee}"))
    # jouer 2 matchs puis mettre en pause, revenir à la carrière
    for k in range(2):
        pg.evaluate("()=>{nouveauMatch(prochainMatch()); S.phase='fin'; S.score={p:2,ia:0}; S.buteurs=[]; S.frise=[]; ecranFin(null)}")
    pg.evaluate("()=>{sortirScenario(); hub('vestiaire')}"); pg.wait_for_timeout(300)
    apres = pg.evaluate("()=>JSON.stringify({club:C.club, j:C.journee, cl:C.classement[C.club], p:C.pieces})")
    print('carrière identique après pause', avant == apres, pg.evaluate("()=>!!localStorage.getItem('carton-plein-scenario')"))
    # reprendre et finir la saison du scénario en gagnant tout
    pg.evaluate("()=>reprendreScenario()"); pg.wait_for_timeout(300)
    for k in range(12):
        st = pg.evaluate("()=>{if(!SCEN) return 'fin'; const m=prochainMatch(); if(!m){hub('vestiaire'); return 'verdict';} nouveauMatch(m); S.phase='fin'; S.score={p:2,ia:0}; S.buteurs=[]; S.frise=[]; ecranFin(null); return C.journee}")
        if st in ('fin', 'verdict'): break
    pg.wait_for_timeout(300)
    print('fin scénario', pg.evaluate("()=>[SCEN, (document.querySelector('.fm-titre')||{}).textContent, C.club, C.pieces, C.scenariosOk]"))
    pg.screenshot(path='/tmp/v61/scen_fin.png', full_page=True)
    # --- album et succès
    pg.evaluate("()=>{SEG_EFF='album'; hub('effectif')}"); pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/v61/album.png', full_page=True)
    # --- distinctions de fin de saison
    d = pg.evaluate("""()=>{const n=C.effectif[8].nom; for(let i=0;i<14;i++) C.journal.unshift({s:C.saison,pays:C.pays,b:[n,n],hdm:n}); C.journal.length=Math.min(C.journal.length,60); return distinctionsSaison(1)}""")
    print('distinctions', [(x['k'], x['nom'], x['txt']) for x in d])
    print('erreurs', errs)
    b.close()
