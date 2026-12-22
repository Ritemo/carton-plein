# Nettoie src/style.css sans changer le rendu : retire les déclarations mortes, c'est-à-dire écrasées plus loin
# par la même propriété sur exactement le même sélecteur, dans le même contexte (@media, @supports).
# Une déclaration plus loin avec le même sélecteur gagne toujours (même spécificité, plus tard dans le fichier) :
# retirer l'ancienne ne change donc rien à l'affichage. Les règles vidées disparaissent.
# Lancer : python3 outils/nettoyer_css.py [--ecrire]   (sans --ecrire : affiche seulement le bilan)
import sys, pathlib, re, tinycss2
F = pathlib.Path(__file__).resolve().parents[1] / 'src' / 'style.css'
src = F.read_text(encoding='utf-8')
regles = []  # (contexte, sélecteur, [(nom, important, texte)], noeud)
SOUS = {}  # id(@media) -> ses règles

def norme(t): return re.sub(r'\s+', ' ', t).strip()

def parcourir(noeuds, ctx):
    for n in noeuds:
        if n.type == 'qualified-rule':
            sel = norme(tinycss2.serialize(n.prelude))
            decls = []
            for d in tinycss2.parse_blocks_contents(n.content):
                if d.type == 'declaration': decls.append({'nom': d.lower_name, 'imp': d.important, 'd': d, 'mort': False})
                else: decls.append({'nom': None, 'imp': False, 'd': d, 'mort': False})
            regles.append({'ctx': ctx, 'sel': sel, 'decls': decls, 'n': n})
        elif n.type == 'at-rule' and n.lower_at_keyword in ('media', 'supports') and n.content is not None:
            sous = tinycss2.parse_rule_list(n.content)
            SOUS[id(n)] = sous
            parcourir(sous, ctx + '@' + n.lower_at_keyword + norme(tinycss2.serialize(n.prelude)) + '|')

feuille = tinycss2.parse_stylesheet(src, skip_comments=False, skip_whitespace=False)
parcourir(feuille, '')
dernier = {}
for i in range(len(regles) - 1, -1, -1):
    r = regles[i]
    for d in reversed(r['decls']):
        if not d['nom']: continue
        k = (r['ctx'], r['sel'], d['nom'])
        if k in dernier:
            plus_loin, j = dernier[k]
            # dans une même règle, un doublon est souvent voulu (repli pour les vieux navigateurs : 100vh puis 100dvh) : on le garde
            if j != i and (plus_loin['imp'] or not d['imp']): d['mort'] = True; continue
        dernier[k] = (d, i)
morts = sum(d['mort'] for r in regles for d in r['decls'])
vides = sum(1 for r in regles if all(d['mort'] or not d['nom'] for d in r['decls']) and any(d['nom'] for d in r['decls']))
print(f'{len(regles)} règles, {morts} déclarations mortes, {vides} règles vides à retirer')
if '--ecrire' not in sys.argv: sys.exit(0)

def ecrire_regle(r):
    vivantes = [tinycss2.serialize([d['d']]).strip().rstrip(';').strip() for d in r['decls'] if d['nom'] and not d['mort']]
    if not vivantes: return ''
    return tinycss2.serialize(r['n'].prelude).strip() + '{' + ';'.join(vivantes) + '}'

par_noeud = {id(r['n']): r for r in regles}
def ecrire(noeuds):
    out = []
    for n in noeuds:
        if n.type == 'qualified-rule': out.append(ecrire_regle(par_noeud[id(n)]))
        elif n.type == 'at-rule' and id(n) in SOUS:
            corps = ecrire(SOUS[id(n)]).strip()
            if corps: out.append('@' + n.at_keyword + tinycss2.serialize(n.prelude).rstrip() + '{' + corps + '}')
        else: out.append(tinycss2.serialize([n]))
    return ''.join(out)
res = re.sub(r'\n{3,}', '\n\n', ecrire(feuille))
F.write_text(res, encoding='utf-8')
print('écrit :', len(src), '→', len(res), 'caractères')
