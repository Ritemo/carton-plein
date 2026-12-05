from playwright.sync_api import sync_playwright
import pathlib; F=pathlib.Path(__file__).resolve().parents[2].joinpath('docs','index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e.stack)[:400]))
    pg.goto(F); pg.wait_for_timeout(500); pg.evaluate("()=>{localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOTVIS',pseudo:'',niveauChoisi:true}));localStorage.setItem('carton-plein-cloud','')}")
    pg.click('#bNew'); pg.wait_for_timeout(300); pg.click('.pays-choix[data-p="fr"]'); pg.wait_for_timeout(300); pg.click('.club-choix[data-id="caen"]'); pg.wait_for_timeout(300)
    for i in range(4):
        if pg.query_selector('#bSc'): pg.click('#bSc'); pg.wait_for_timeout(150)
    pg.evaluate("()=>{hub('vestiaire'); ecranEntrainement()}"); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/v_menu.png')
    for k in ['cf','jongles','passe','penaltys','slalom','reflexes']:
        pg.evaluate(f"()=>{{fermerModal(); C.entrainement=null; lancerAtelier('{k}')}}"); pg.wait_for_timeout(300)
        if k=='cf': pg.screenshot(path='/tmp/v_apercu.png')
        pg.click('#atGo'); pg.wait_for_timeout(1200 if k!='jongles' else 900)
        if k=='cf': pg.screenshot(path='/tmp/v_decompte.png')
        pg.wait_for_timeout(2000 if k!='jongles' else 1700)
        if k=='jongles':
            for i in range(3):
                pg.mouse.click(200,500); pg.wait_for_timeout(1100)
        pg.screenshot(path=f'/tmp/v_{k}.png')
    print(errs); b.close()
