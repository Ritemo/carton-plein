# Non-régression visuelle : sur des écrans clés, avec un profil type (Ligue 1), on vérifie les défauts déjà vus
# sur le téléphone de Mathieu, en police normale et en grande police :
#  - le match tient dans l'écran sans défiler (phase de choix) ;
#  - les cartes de la main ont toutes la même hauteur ; le bandeau du nom reste en bas de chaque carte ;
#  - pendant une action : rien ne passe par-dessus (pas de message, pas de voile), le fond est opaque ;
#  - la vue TV arrive en coupe franche (opaque dès qu'elle est là) ;
#  - la fenêtre de pioche : cartes entières, bouton visible.
# Les captures vont dans tests/robots/captures/ (envoyées comme artefact par la CI, pour un coup d'œil).
# Lancer : python3 tests/robots/visuel.py [largeur hauteur zoom]
import pathlib, sys, json
from playwright.sync_api import sync_playwright
RACINE = pathlib.Path(__file__).resolve().parents[2]
F = RACINE.joinpath('docs', 'index.html').as_uri()
PROFIL = json.load(open(RACINE / 'tests' / 'profils' / 'l1_fort.json'))
L, H, Z = (int(sys.argv[1]), int(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (390, 844, 1.0)
CAP = RACINE / 'tests' / 'robots' / 'captures'; CAP.mkdir(exist_ok=True)
ZOOM = """(Z)=>{ if(Z===1) return; document.querySelectorAll('body *').forEach(e=>{ if(e.dataset.gz) return; if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) return; e.dataset.gz=1; e.style.fontSize=(parseFloat(getComputedStyle(e).fontSize)*Z).toFixed(1)+'px'; }); }"""
pbs = []
def pb(ecran, txt): pbs.append(f'{ecran} : {txt}')

with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': L, 'height': H}, device_scale_factor=1)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-astuce-ic','1');localStorage.setItem('carton-plein-astuce-accel','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOTVIS',pseudo:'',niveauChoisi:true}))}")
    pg.evaluate("d=>{C=migrer(d); fixerGraine(7); hub('vestiaire');}", PROFIL); pg.wait_for_timeout(500)
    tag = f'{L}x{H}_z{Z}'
    def shot(nom): pg.screenshot(path=str(CAP / f'{tag}_{nom}.png'))

    for ong in ['vestiaire', 'effectif', 'formation', 'competitions']:
        pg.evaluate(f"()=>hub('{ong}')"); pg.wait_for_timeout(300); pg.evaluate(ZOOM, Z); shot(ong)

    # match : phase de choix
    pg.evaluate("()=>{hub('vestiaire'); lancerMatch()}"); pg.wait_for_timeout(400); pg.click('#mGo'); pg.wait_for_timeout(1300)
    pg.evaluate(ZOOM, Z); pg.evaluate("()=>{ try{ S.hAction=null; S.hSerre=null; const a=document.querySelector('#action'); if(a) a.style.minHeight=''; stabiliserMain(); ajusterMain(); }catch(e){} }"); pg.wait_for_timeout(200)
    m = pg.evaluate("""()=>{ const v=document.querySelector('#vue'), cs=[...document.querySelectorAll('#main .carte')];
      const h=cs.map(c=>c.offsetHeight), noms=cs.map(c=>{const n=c.querySelector('.nom'); if(!n) return 0; const r=c.getBoundingClientRect(), q=n.getBoundingClientRect(); return Math.round(r.bottom-q.bottom);});
      return {sh:v.scrollHeight, ch:v.clientHeight, h, noms}; }""")
    shot('match_choix')
    if m['sh'] > m['ch'] + 2: pb('match', f"défile de {m['sh'] - m['ch']} px")
    if m['h'] and max(m['h']) - min(m['h']) > 1: pb('match', f"cartes de hauteurs différentes {sorted(set(m['h']))}")
    if any(abs(x) > 6 for x in m['noms']): pb('match', f"bandeau du nom décollé du bas de la carte {m['noms']}")

    # action : on joue la meilleure combinaison et on regarde l'écran pendant l'animation
    # match de nuit : c'est là que le voile sombre apparaissait (v89)
    pg.evaluate("()=>{ S.meteo='nocturne'; toast('message de test'); const bc=meilleurCoup(); S.sel=bc.sel; afficherMatch(); jouer(); }")
    vu_action = vu_tv = False
    for k in range(60):
        pg.wait_for_timeout(150)
        r = pg.evaluate("""()=>{ const ov=document.querySelector('#actionPlein'); if(!ov) return null;
          const cs=getComputedStyle(ov), bg=cs.backgroundImage!=='none' || !cs.backgroundColor.includes('0)');
          const pts=[[0.5,0.3],[0.5,0.5],[0.3,0.6],[0.7,0.4]].map(([x,y])=>document.elementFromPoint(innerWidth*x, innerHeight*y));
          const dessus=pts.filter(e=>e && !ov.contains(e)).map(e=>e.className||e.tagName);
          const toastVu=[...document.querySelectorAll('.toast')].some(t=>getComputedStyle(t).display!=='none');
          const tv=ov.querySelector('.ap-tv');
          const voiles=[...ov.querySelectorAll('.ta-meteo rect')].length + [...ov.querySelectorAll('.ap-tv svg')].filter(s=>/brightness\(0/.test(getComputedStyle(s).filter)).length;
          return {op:+cs.opacity, bg, dessus, toastVu, voiles, tv: tv? +getComputedStyle(tv).opacity : null}; }""")
        if r is None:
            if vu_action: break
            continue
        if not vu_action: shot('action')
        vu_action = True
        if r['op'] < 1: pb('action', f"écran d'action transparent ({r['op']})")
        if not r['bg']: pb('action', "fond de l'écran d'action transparent")
        if r['dessus']: pb('action', f"élément par-dessus l'action : {r['dessus'][:2]}")
        if r['toastVu']: pb('action', 'un message passe par-dessus l’action')
        if r['voiles']: pb('action', 'voile sombre sur le terrain (météo ou image figée assombrie)')
        if r['tv'] is not None:
            if not vu_tv: shot('vue_tv')
            vu_tv = True
            if r['tv'] < 1: pb('vue TV', f"fondu (opacité {r['tv']:.2f}) : voile sur le terrain")
    if not vu_action: pb('action', "l'écran d'action ne s'est pas ouvert")

    if errs: pb('JS', errs[0])
    errs.clear()  # la suite ferme l'action de force : les erreurs de l'animation interrompue ne comptent pas
    # pioche : la fenêtre de choix
    pg.evaluate("()=>{ try{ fermerModal() }catch(e){}; try{ fermerActionPlein() }catch(e){}; window.PIOCHE_TEST=true; S.tf=1; S.phase='choix'; S.main=S.main.slice(0,5); choixPioche(()=>{}); }")
    pg.wait_for_timeout(500); pg.evaluate(ZOOM, Z)
    q = pg.evaluate("""()=>{ const cs=[...document.querySelectorAll('.pc-cartes .carte')], b=document.querySelector('#bGarder');
      const r=b? b.getBoundingClientRect():null; return { n:cs.length, noms:cs.map(c=>{const n=c.querySelector('.nom'); return n? Math.round(c.getBoundingClientRect().bottom-n.getBoundingClientRect().bottom):0;}), bouton: r? r.bottom<=innerHeight+1 && r.top>=0 : false }; }""")
    shot('pioche')
    if q['n'] < 2: pb('pioche', 'la fenêtre ne montre pas les cartes')
    if any(abs(x) > 6 for x in q['noms']): pb('pioche', f"bandeau du nom au milieu de la carte {q['noms']}")
    if not q['bouton']: pb('pioche', 'bouton de validation hors de l’écran')
    errs_fin = [e for e in errs if 'querySelector' not in e]
    if errs_fin: pb('JS', errs_fin[0])
    b.close()

print(f'Visuel {L}x{H} police x{Z} : ' + ('OK' if not pbs else f'{len(pbs)} problème(s)'))
for x in dict.fromkeys(pbs): print('  ' + x)
sys.exit(1 if pbs else 0)
