"""Assemble le jeu en un seul fichier : docs/index.html (plus sw.js et manifest).
Lancer : python3 build.py"""
import json, re, os, shutil
ICI = os.path.dirname(os.path.abspath(__file__))
src = lambda f: open(os.path.join(ICI, 'src', f), encoding='utf-8').read()
ordre = json.loads(src('ordre.json'))
page = src('page.html')
jeu = '\n'.join(src(f) for f in ordre['moteur'])
import re as _re
VERSION_JEU = _re.search(r"carton-plein-(v\d+)", open('pwa/sw.js').read()).group(1)
ecrans = '\n'.join(src(f) for f in ordre['ecrans']).replace('__IMG__', json.dumps(json.loads(src('images.json')))).replace('__VERSION__', VERSION_JEU)
html = page.replace('__CSS__', src('style.css')).replace('__JEU__', jeu).replace('__ECRANS__', ecrans)
assert '—' not in html, 'tiret cadratin interdit'
assert not re.search(r'__(CSS|JEU|ECRANS|IMG)__', html), 'marqueur non remplacé'
# deux fonctions globales du même nom : la seconde écrase la première sans prévenir (bug déjà vécu avec plongeon)
_noms = re.findall(r'^(?:async )?function ([A-Za-z_$][\w$]*)\s*\(', html, re.M)
# une constante ou variable déclarée deux fois au niveau du script casse TOUT le jeu au chargement
_decl = re.findall(r'^(?:const|let) ([A-Za-z_$][\w$]*)\s*=', html, re.M)
_ddup = sorted({n for n in _decl if _decl.count(n) > 1})
assert not _ddup, f'Déclarations const/let en double : {_ddup}'
_doubles = sorted({n for n in _noms if _noms.count(n) > 1})
assert not _doubles, 'fonctions définies deux fois : ' + ', '.join(_doubles)
docs = os.path.join(ICI, 'docs'); os.makedirs(docs, exist_ok=True)
open(os.path.join(docs, 'index.html'), 'w', encoding='utf-8').write(html)
for f in ('sw.js', 'manifest.json', 'icone.svg'):
    shutil.copy(os.path.join(ICI, 'pwa', f), docs)
print(f'docs/index.html : {len(html.encode()) // 1024} Ko')

# Sept Mètres : appli séparée, sources dans sept-metres/, assemblée dans docs/sept-metres/
import runpy
runpy.run_path(os.path.join(ICI, 'sept-metres', 'construire.py'))
