# Regroupe les bruitages (mp3, licence CC0, « SFX Kit » de Wyzowl) dans un fichier JS embarqué dans le jeu.
import base64, os, json
ICI = os.path.dirname(os.path.abspath(__file__))
d = {f[:-4]: 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(ICI, f), 'rb').read()).decode() for f in sorted(os.listdir(ICI)) if f.endswith('.mp3')}
open(os.path.join(ICI, '..', 'ecrans', 'bruitages_data.js'), 'w').write('// fichier généré par src/sons/generer.py : ne pas modifier à la main\nconst BRUITAGES_DATA = ' + json.dumps(d) + ';\n')
print(len(d), 'bruitages')
