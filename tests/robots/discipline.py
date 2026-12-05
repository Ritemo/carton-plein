# Cartons et blessures : badges sur les cartes, fenêtre de carton entre deux temps forts, statut dans l'effectif
from playwright.sync_api import sync_playwright
import pathlib; F=pathlib.Path(__file__).resolve().parents[2].joinpath('docs','index.html').as_uri()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844})
    errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
    pg.goto(F); pg.wait_for_timeout(500)
    pg.evaluate("()=>{localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-rapide','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBODISC',pseudo:'',niveauChoisi:true}));localStorage.setItem('carton-plein-cloud','')}")
    pg.click('#bNew'); pg.wait_for_timeout(300); pg.click('.pays-choix[data-p="fr"]'); pg.wait_for_timeout(300); pg.click('.club-choix[data-id="caen"]'); pg.wait_for_timeout(300)
    for i in range(4): pg.click('#bSc'); pg.wait_for_timeout(120)
    # un suspendu et un touché avant le match
    pg.evaluate("()=>{C.effectif[1].susp=1;C.effectif[1].raison='3 jaunes';C.effectif[2].touche=1;C.effectif[3].jaunes=2;maj()}")
    pg.wait_for_timeout(400); pg.screenshot(path='/tmp/disc_club.png')
    pg.click('#bJouer'); pg.wait_for_timeout(300); pg.click('#mGo'); pg.wait_for_timeout(600)
    info=pg.evaluate("()=>({absents:S.absents,touches:S.touches,pioche1:S.pioche.concat(S.main).some(c=>c.ji===1)})")
    # états : un averti, un jaune, un essoufflé sur des joueurs de la main
    pg.evaluate("()=>{const js=[...new Set(S.main.filter(c=>!estConsigne(c.t)).map(c=>c.ji))];S.disc.tension[js[0]]=1;S.disc.jaune[js[1]]=true;S.disc.charge[js[2]]=3;zoneAction();}")
    pg.wait_for_timeout(500); pg.screenshot(path='/tmp/disc_main.png')
    badges=pg.evaluate("()=>[...document.querySelectorAll('#main .etat-j')].map(e=>e.className)")
    # une fenêtre de carton jaune entre deux temps forts
    pg.evaluate("()=>{S.disc.file.push({id:'jaune',ji:4,nom:C.effectif[4].nom,saison:1});S.disc.file.push({id:'blessure',ji:5,nom:C.effectif[5].nom,risque:0.3});suiteDiscipline(()=>{window._fini=true})}")
    pg.wait_for_timeout(500); pg.screenshot(path='/tmp/disc_jaune.png'); pg.click('#eA'); pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/disc_blessure.png'); pg.click('#eB'); pg.wait_for_timeout(300)
    print(info, badges, pg.evaluate("()=>({fini:!!window._fini,dim:S.diminues,bl:S.disc.blesse})"), errs)
    b.close()
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); pg.goto(F); pg.wait_for_timeout(500)
    pg.evaluate("()=>{localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBODISC',pseudo:'',niveauChoisi:true}));localStorage.setItem('carton-plein-cloud','')}")
    pg.click('#bNew'); pg.wait_for_timeout(300); pg.click('.pays-choix[data-p="fr"]'); pg.wait_for_timeout(300); pg.click('.club-choix[data-id="caen"]'); pg.wait_for_timeout(300)
    for i in range(4): pg.click('#bSc'); pg.wait_for_timeout(120)
    pg.evaluate("()=>{C.effectif[1].susp=1;C.effectif[2].touche=1;C.effectif[3].jaunes=2;hub('effectif')}"); pg.wait_for_timeout(500)
    pg.get_by_text('Joueurs', exact=True).first.click(); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/disc_effectif.png'); b.close()
