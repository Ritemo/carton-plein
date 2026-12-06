# Saga : confiance du président, rivalités, finale, fin de saison sur une vraie sauvegarde (copie locale, sans cloud)
import pathlib, sys, json
from playwright.sync_api import sync_playwright
F = pathlib.Path(__file__).resolve().parents[2].joinpath('docs', 'index.html').as_uri()
data = json.load(open(sys.argv[1]))['data'] if len(sys.argv) > 1 else None
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOSAGA',pseudo:'',niveauChoisi:true}))}")
    if data: pg.evaluate("d=>{C=migrer(d); hub('vestiaire')}", data)
    else: pg.evaluate("()=>{nouvelleCarriere('amiens'); hub('vestiaire')}")
    pg.wait_for_timeout(600); pg.screenshot(path='/tmp/saga_vest.png'); pg.evaluate('()=>{const e=document.querySelector(".confiance"); if(e) e.scrollIntoView()}'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/saga_vest3.png')
    info = pg.evaluate("()=>({conf:C.confiance, riv:rivalites(), h2h:Object.keys(C.h2h).length})")
    # une finale contre un rival
    pg.evaluate("()=>{const r=rivalites()[0]; if(r){C.rivalites[r.id].a=9;} hub('vestiaire')}"); pg.wait_for_timeout(300)
    pg.screenshot(path='/tmp/saga_vest2.png')
    # fin de saison
    pg.evaluate("()=>{C.confiance=82; C.effectif[0].age=40; C.effectif[0].buts=40; finDeSaison()}"); pg.wait_for_timeout(1500)
    pg.screenshot(path='/tmp/saga_fin.png'); pg.evaluate('()=>{const e=document.querySelector(".verdict"); if(e) e.scrollIntoView()}'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/saga_fin2.png')
    print(info, errs)
    b.close()
# vitrine, journal, finale
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOSAGA',pseudo:'',niveauChoisi:true}))}")
    pg.evaluate("d=>{C=migrer(d); initSaga(); C.legendes.push({nom:'S. Traoré',p:'Attaquant',buts:40,matchs:91,s:5}); C.journal[0].b=['K. Sylla','S. Blanc','K. Sylla']; C.journal[0].hdm='K. Sylla'; C.journal[0].q='« Mes joueurs ont été énormes. »'; SEG='palmares'; hub('competitions')}", data)
    pg.wait_for_timeout(600); pg.screenshot(path='/tmp/saga_vitrine.png')
    pg.evaluate("()=>{SEG='une'; competitions(); pageJournal(0)}"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/saga_journal.png')
    pg.evaluate("()=>{fermerModal(); const k=Object.keys(C.coupes)[0]; const cp=C.coupes[k]; cp.tour=2; cp.elim=false; cp.gagne=false; C.journee=Math.max(C.journee, 20); }")
    try:
        pg.evaluate("()=>{lancerMatch()}"); pg.wait_for_timeout(700); pg.screenshot(path='/tmp/saga_finale.png')
    except Exception as e: print('finale', e)
    print('vitrine/journal', errs); b.close()
