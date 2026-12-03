from playwright.sync_api import sync_playwright
import pathlib; F=pathlib.Path(__file__).resolve().parents[2].joinpath('docs','index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(F); pg.wait_for_timeout(500); pg.evaluate("()=>{localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOTIND',pseudo:''}));localStorage.setItem('carton-plein-cloud','')}"); pg.click('#bNew'); pg.wait_for_timeout(300); pg.click('.pays-choix[data-p="fr"]'); pg.wait_for_timeout(300); pg.click('.club-choix[data-id="caen"]'); pg.wait_for_timeout(300)
    pg.click('[data-niv="normal"]'); pg.wait_for_timeout(300)
    for i in range(4):
        if pg.query_selector('#bSc'): pg.click('#bSc'); pg.wait_for_timeout(150)
    pg.click('#bJouer'); pg.wait_for_timeout(300); pg.click('#mGo'); pg.wait_for_timeout(500)
    pg.evaluate("()=>{S.phase='tirAdverse'; S.res={valides:[],total:Math.round(S.cible*0.93)}; S.tirEtat=null; S.tirPrevu=null; zoneAction();}")
    for k in range(14):
        pg.wait_for_timeout(200); 
        if k in (1,8): pg.screenshot(path=f'/tmp/ind{k}.png')
    print(pg.evaluate("JSON.stringify(S.tirPrevu)"), errs)
    b.close()
