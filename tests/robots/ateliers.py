# Robot : joue chaque atelier d'entraînement jusqu'au bout (tapes au hasard), vérifie la fin et l'absence d'erreur
from playwright.sync_api import sync_playwright
import pathlib, random; F=pathlib.Path(__file__).resolve().parents[2].joinpath('docs','index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(F); pg.wait_for_timeout(500); pg.evaluate("()=>{localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOTATL',pseudo:'',niveauChoisi:true}));localStorage.setItem('carton-plein-cloud','')}")
    pg.click('#bNew'); pg.wait_for_timeout(300); pg.click('.pays-choix[data-p="fr"]'); pg.wait_for_timeout(300); pg.click('.club-choix[data-id="caen"]'); pg.wait_for_timeout(300)
    for i in range(4):
        if pg.query_selector('#bSc'): pg.click('#bSc'); pg.wait_for_timeout(150)
    pg.evaluate("()=>{hub('vestiaire')}"); pg.wait_for_timeout(300)
    assert pg.query_selector('#bEntr'), 'carte entraînement absente'
    pg.click('#bEntr'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/at_menu.png')
    pg.evaluate("()=>fermerModal()")
    for k in ['cf','jongles','passe','penaltys','slalom','lecture','reflexes','tete','tacle','sprint','rondo']:
        pg.evaluate(f"()=>{{C.entrainement=null; lancerAtelier('{k}')}}"); pg.wait_for_timeout(300); pg.click('#atGo')
        for t in range(160):
            if pg.query_selector('#atFin'): break
            if k=='lecture':
                if pg.query_selector('#lecOk'):
                    for i in range(2):
                        cs=pg.query_selector_all('.lec-main .carte')
                        if len(cs)>i: cs[i].click(); pg.wait_for_timeout(80)
                    if pg.query_selector('#lecOk:not([disabled])'): pg.click('#lecOk')
            elif k=='penaltys':
                z=pg.query_selector_all('.pen-z')
                if z: z[random.randrange(3)].dispatch_event('pointerdown')
            elif k=='sprint':
                for i in range(6):
                    for pd in ['G','D']: pg.dispatch_event(f'.sp-pied[data-p="{pd}"]','pointerdown')
            elif k=='rondo':
                js=pg.query_selector_all('.ro-j')
                if js: js[random.randrange(5)].dispatch_event('pointerdown')
            elif k=='reflexes':
                on=pg.query_selector('.rf-c.on')
                if on: on.dispatch_event('pointerdown')
            else:
                box=pg.query_selector('#atZone').bounding_box(); pg.mouse.click(box['x']+box['width']*random.random(), box['y']+box['height']/2)
            if t==14: pg.screenshot(path=f'/tmp/at_{k}.png')
            pg.wait_for_timeout(250)
        ok=bool(pg.query_selector('#atFin'))
        print(k, 'fin' if ok else 'PAS FINI', pg.evaluate("()=>JSON.stringify([C.recordsEntr, C.entrainement, !!S])"))
    print('erreurs', errs)
    b.close()
