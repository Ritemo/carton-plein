# Audit des textes : tronqués (…), coupés (débordement masqué) ou qui sortent de l'écran, sur tous les écrans
import pathlib, sys, json
from playwright.sync_api import sync_playwright
F = pathlib.Path(__file__).resolve().parents[2].joinpath('docs', 'index.html').as_uri()
data = json.load(open(sys.argv[1]))['data'] if len(sys.argv) > 1 and sys.argv[1] != '-' else None
LARG = int(sys.argv[2]) if len(sys.argv) > 2 else 390
ZOOM = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
JS = ("""()=>{
  const Z=__ZOOM__; window.ZOOM_TEXTE=Z; if(Z!==1) document.querySelectorAll('body *').forEach(e=>{ if(e.dataset.gz) return; if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())) return; e.dataset.gz=1; e.style.fontSize=(parseFloat(getComputedStyle(e).fontSize)*Z).toFixed(1)+'px'; });
  if (typeof ajusterTextes==='function') { ajusterTextes(); ajusterDetail(); }
  const out=[], W=innerWidth;
  const nom=e=>{let s=e.tagName.toLowerCase(); if(e.id) s+='#'+e.id; if(e.classList.length) s+='.'+[...e.classList].slice(0,2).join('.'); const p=e.parentElement; return (p? (p.id?'#'+p.id:(p.classList[0]?'.'+p.classList[0]:p.tagName.toLowerCase()))+' > ':'')+s;};
  document.querySelectorAll('body *').forEach(e=>{
    if(!e.offsetParent && getComputedStyle(e).position!=='fixed') return;
    const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.opacity==='0') return;
    const txt=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
    if(!txt && !(e.children.length===0 && e.textContent.trim())) return;
    const t=(txt||e.textContent.trim()).slice(0,60);
    const r=e.getBoundingClientRect(); if(r.width<2||r.height<2) return;
    const coupeX=e.scrollWidth>e.clientWidth+1 && (cs.overflowX!=='visible' || cs.textOverflow==='ellipsis');
    const coupeY=e.scrollHeight>e.clientHeight+2 && cs.overflowY==='hidden';
    const hors=r.right>W+1||r.left<-1;
    if(coupeX||coupeY||hors) out.push({ou:nom(e), txt:t, pb:(coupeX?'tronqué ':'')+(coupeY?'coupé ':'')+(hors?'hors écran':''), w:Math.round(r.width)});
  });
  // chevauchements dans les cartes : un texte recouvert par un badge, un portrait ou les points de niveau
  const inter=(a,b)=>{const x=Math.min(a.right,b.right)-Math.max(a.left,b.left), y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top); return x>2&&y>2?x*y:0;};
  document.querySelectorAll('.carte').forEach(c=>{ if(!c.offsetParent || c.classList.contains('distrib') || c.getAnimations().length) return;
    const txts=[...c.querySelectorAll('.haut,.sp,.nom')].filter(e=>e.offsetParent&&e.textContent.trim());
    const autres=[...c.querySelectorAll('.pips,.port,.piece,.plus,.etat-j')].filter(e=>e.offsetParent);
    txts.forEach(t=>{ const rt=t.getBoundingClientRange?null:null; const r1=(()=>{const rg=document.createRange(); rg.selectNodeContents(t); return rg.getBoundingClientRect();})();
      autres.forEach(o=>{ if(o.contains(t)||t.contains(o)) return; const a=inter(r1,o.getBoundingClientRect()); if(a>12) out.push({ou:'.carte '+t.className.split(' ')[0]+' sous .'+o.className.split(' ')[0], txt:t.textContent.trim().slice(0,30), pb:'recouvert', w:Math.round(a)}); }); });
  });
  const dd=document.querySelector('#action .detail'); if(dd && dd.offsetParent && dd.scrollHeight>dd.clientHeight+1) out.push({ou:'#action .detail', txt:dd.textContent.slice(0,40), pb:'détail qui déborde', w:dd.scrollHeight});
  const vu=new Set(); return out.filter(o=>{const k=o.ou+o.txt; if(vu.has(k)) return false; vu.add(k); return true;});
}""").replace("__ZOOM__", str(ZOOM))
res = {}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': LARG, 'height': 800})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('**/script.google.com/**', lambda r: r.abort())
    pg.goto(F); pg.evaluate("()=>{localStorage.clear();localStorage.setItem('carton-plein-tuto','1');localStorage.setItem('carton-plein-profil',JSON.stringify({code:'ROBOAUD',pseudo:'',niveauChoisi:true}))}")
    pg.reload(); pg.wait_for_timeout(500); res['accueil'] = pg.evaluate(JS)
    if data: pg.evaluate("d=>{C=migrer(d); C.pieces=400; hub('vestiaire')}", data)
    else: pg.evaluate("()=>{nouvelleCarriere('amiens'); C.pieces=400; C.journal.push({s:1,j:1,div:3,pays:'fr',txt:'Amiens s’impose dans un match fou',score:'AMI 3 - 2 RCL',opp:C.calendrier[0],b:['X'],q:'« Bravo à eux. »'}); sauver(); hub('vestiaire')}")
    pg.wait_for_timeout(500)
    def ecran(nom, js, attente=450):
        try:
            pg.evaluate(js); pg.wait_for_timeout(attente); res[nom] = pg.evaluate(JS); pg.screenshot(path=f'/tmp/audit/{LARG}_{nom}.png', full_page=True)
        except Exception as e: res[nom] = [{'erreur': str(e)[:120]}]
    ecran('vestiaire', "()=>hub('vestiaire')")
    ecran('effectif_cartes', "()=>{SEG_EFF='cartes'; hub('effectif')}")
    ecran('effectif_joueurs', "()=>{const b=[...document.querySelectorAll('.seg')].find(x=>/Joueurs/.test(x.textContent)); b&&b.click()}")
    ecran('effectif_mercato', "()=>{const b=[...document.querySelectorAll('.seg')].find(x=>/Mercato/.test(x.textContent)); b&&b.click()}")
    ecran('club', "()=>{SEG_CLUB='installations'; hub('formation')}")
    ecran('boutique', "()=>{SEG_CLUB='boutique'; hub('formation')}")
    ecran('jeunes', "()=>{SEG_EFF='jeunes'; hub('effectif')}")
    ecran('quoi_de_neuf', "()=>quoiDeNeuf()")
    for k in ['ligue','coupes','palmares','une']: ecran('compet_'+k, f"()=>{{SEG='{k}'; hub('competitions')}}")
    ecran('journal', "()=>pageJournal(0)")
    ecran('modes', "()=>ecranModes()")
    ecran('survie', "()=>nouvelleSurvie()")
    ecran('album', "()=>{fermerModal(); SEG_CLUB='album'; hub('formation')}")
    ecran('selection', "()=>{C.saison=6; C.selection=null; ecranSelection()}")
    ecran('coupes_europe', "()=>{const d=C.div; C.div=1; C.qualifEurope='c1'; initCoupes(); C.div=d; SEG='coupes'; hub('competitions')}")
    ecran('amis', "()=>{fermerModal(); hub('amis')}")
    ecran('menu', "()=>{hub('vestiaire'); document.querySelector('#bMenu').click()}")
    ecran('fiche_carte', "()=>{fermerModal(); hub('effectif'); const c=document.querySelector('.grille-cartes .carte'); c&&c.click()}")
    ecran('match_intro', "()=>{fermerModal(); lancerMatch()}")
    ecran('match_choix', "()=>{document.querySelector('#mGo').click()}", 1500)
    ecran('match_sel', "()=>{const b=meilleurCoup(true); S.sel=b.sel; zoneAction()}")
    ecran('match_tir', "()=>{S.res=calcul(S.sel); S.phase='occasion'; S.tirEtat=null; zoneAction()}")
    ecran('match_plongeon', "()=>{S.tf=1; S.res=calcul(S.main.slice(0,2)); S.phase='tirAdverse'; S.tirEtat=null; S.tirPrevu=null; S.tendance=null; zoneAction()}", 700)
    ecran('fin_match', "()=>{S.phase='fin'; S.score={p:2,ia:1}; S.buteurs=[C.effectif.findIndex(j=>!j.parti)]; S.frise=S.frise||[]; ecranFin()}", 1200)
    b.close()
tot = 0
for k, L in res.items():
    if L:
        print(f'== {k} ({len(L)})'); tot += len(L)
        for o in L[:14]: print('  ', o)
print('TOTAL', tot, 'erreurs JS', errs[:3])
sys.exit(1 if tot or errs else 0)
