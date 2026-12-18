// Sept Mètres : appli séparée de Carton Plein (nom, adresse, installation, stockage)
const fs = require('fs'), path = require('path');
const D = path.join(__dirname, '..', 'docs');
let ko = 0; const ok = (c, m) => { if (!c) { ko++; console.log('ÉCHEC', m); } else console.log('ok', m); };
const lire = f => fs.readFileSync(path.join(D, f), 'utf8');
const sm = JSON.parse(lire('sept-metres/manifest.json')), cp = JSON.parse(lire('manifest.json'));
ok(sm.name === 'Sept Mètres' && cp.name === 'Carton Plein', 'chaque appli garde son nom');
ok(sm.scope === './' && sm.start_url === './', 'Sept Mètres reste dans son dossier (installation séparée)');
const html = lire('sept-metres/index.html');
ok(!html.includes('carton-plein-'), 'aucune clé de stockage de Carton Plein dans Sept Mètres');
ok(!lire('index.html').includes('sept-metres'), 'Carton Plein ignore Sept Mètres');
ok(/sept-metres-v\d+/.test(lire('sept-metres/sw.js')) && /carton-plein-v\d+/.test(lire('sw.js')), 'caches hors ligne distincts');
ok(lire('sept-metres/sw.js').includes("startsWith('sept-metres-')"), 'Sept Mètres ne vide jamais les caches de Carton Plein');
ok(!html.includes('—'), 'pas de tiret cadratin');
if (ko) { console.log(ko + ' échec(s)'); process.exit(1); } else console.log('Sept Mètres : tout est bon');
