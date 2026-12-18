# Carton Plein

Jeu de cartes de football contre l'ordinateur, inspiré du Buteur. Un match se joue en temps forts : on pose jusqu'à 4 cartes, la jauge monte selon la qualité du combo, puis les occasions se jouent à la jauge (tireur comme gardien). Mode carrière avec les vraies ligues 2026-27 de cinq pays (clubs et joueurs fictifs, blasons originaux).

## Comment ça marche

```
src/  (les sources, découpées par thème)
  │   python3 build.py
  ▼
docs/index.html  (le jeu complet en un seul fichier)
  │   GitHub Pages
  ▼
https://ritemo.github.io/carton-plein/  (s'installe comme une appli)
  │   sauvegarde automatique, facultative
  ▼
Google Apps Script (apps-script/Code.gs) : un fichier par joueur dans ton Drive
```

| Dossier | Contenu |
| --- | --- |
| `src/moteur/` | Les règles, sans affichage : cartes, combos, match, carrière, objectifs, tirs |
| `src/monde/` | Les ligues, clubs, coupes, mercato, centre de formation |
| `src/ecrans/` | Tout ce qui s'affiche : club, match, tutoriel |
| `src/sync.js` | Sauvegarde : copie manuelle et cloud |
| `src/style.css`, `src/page.html`, `src/images.json` | Apparence, squelette de page, images (emoji Fluent, licence MIT) |
| `pwa/` | Fichiers de l'appli installable (`sw.js`, `manifest.json`, icône) |
| `docs/` | Le jeu assemblé, servi par GitHub Pages. Ne pas modifier à la main |
| `tests/` | Vérifications automatiques et robots de test |
| `apps-script/` | Le petit serveur gratuit de sauvegarde cloud |

## Sept Mètres (jeu de hand, appli séparée)

Ce dépôt construit aussi **Sept Mètres**, jeu de handball autour du Pays Riolais HB. C'est une appli à part : son nom, son icône, son adresse, son cache hors ligne et ses sauvegardes (clés `sept-metres-…`) ne se mélangent jamais avec ceux de Carton Plein.

| Où | Quoi |
| --- | --- |
| `sept-metres/src/` | Les sources de Sept Mètres (moteur, écrans, style) |
| `sept-metres/pwa/` | Son appli installable (`sw.js`, `manifest.json`, icône) |
| `sept-metres/construire.py` | Son assemblage, lancé automatiquement par `python3 build.py` |
| `docs/sept-metres/` | Le jeu assemblé, servi sur https://ritemo.github.io/carton-plein/sept-metres/ |
| `tests/sept_metres.js`, `tests/robots/audit_sept_metres.py` | Ses vérifications |

Suivi : étiquette « Sept Mètres » et jalon « Sept Mètres v1 » sur GitHub. Les tickets Carton Plein portent l'étiquette « Carton Plein ».

## Profondeur des cartes (v75)

- **Moments du match** (`src/moteur/match.js`, `MOMENTS`) : une même carte vaut plus ou moins selon la situation. Contre-attaque après une défense réussie, début de match, mené ou devant en 2e mi-temps, gabarit et style de l'adversaire. Les pastilles vertes au-dessus de l'action disent ce qui joue ; la valeur des cartes en main en tient déjà compte.
- **Traits des joueurs** (`src/moteur/vie.js`, `TRAITS`) : environ un joueur sur deux (au moins 5 par effectif) a un trait tiré de son nom : Renard des surfaces, Frappe de mule, Spécialiste des coups de pied arrêtés, Flèche, Moteur, Métronome, Patron de la défense, Chat, Vieux briscard. Visible sur sa fiche, dans l'effectif et au mercato.
- **Combinaisons** : en plus des anciennes, Jeu en profondeur (Passe + Course), Centre en retrait (Centre + Frappe), Jeu long (Passe + Course + Centre), et en défense Défense de zone (Marquage + Interception) et Prise à deux (2 Tacles).
- **Corners** : avant de jouer, tu choisis la zone (premier poteau, point de penalty, en retrait). Les cartes de cette zone valent double ; si leur défense y est, −25 %.
- **Coups francs** : sur une occasion, une fiche du mur (saute-t-il souvent ?) et trois tirs : par-dessus, sous le mur, côté gardien.
- Pour garder le même niveau de difficulté, murs et attaques adverses ont pris +5 % et +6 % (mesuré sur 300 matchs simulés).

## Film de présentation (v76)

`src/ecrans/film.js` : une minute et demie façon « stories », jouée au début de chaque carrière (y compris avec héritage) et revue par le menu ≡, « Revoir la présentation ». Elle utilise les vraies cartes et le vrai club du joueur. Toucher à droite : suivant ; à gauche : précédent ; doigt appuyé : pause ; « Passer » ferme. Les robots de test ne la voient pas (`navigator.webdriver`), sauf avec `window.FILM_TEST = true`.

## Entraînement et interviews (v77)

- **Centre d'entraînement** (`src/ecrans/ateliers2.js`) : page illustrée, onze ateliers dont quatre nouveaux (Jeu de tête, Tacle glissé, Fractionné, Toro). Chaque atelier a un niveau (1 à 5) qui monte à chaque médaille d'or : plus rapide, mieux payé. Le **joueur suivi de près** gagne le triple d'expérience. Le bilan montre les barres d'expérience qui se remplissent.
- **Interviews** (`src/ecrans/presse.js`) : salle de presse (mur de sponsors aux couleurs du club, micros, flashs, journaliste), puis la une du journal avec ta réponse en titre. Le dilemme « Plateau télé » a son studio. Questions selon la situation (en tête, en bas du classement, Europe, héritage). Médias et sponsors inventés.

## La grande refonte (v80)

- Une carte vaut la note de son joueur plus sa rareté. Plus de niveaux de carte, de fiches tactiques, de consignes, de couleurs, de Trio, de bonus collectif ni de stars (les stars sont devenues des traits de joueurs).
- Le paquet de match (32 cartes, toujours équilibré) est refait automatiquement avant chaque match. Pour faire progresser un joueur : séance particulière (fiche de la carte) ou stage collectif (boutique).
- Météo et pelouse sont des moments du match. L'écran de match montre un seul chiffre par carte et au plus 2 pastilles.
- Action courte par défaut (bouton « Revoir l'action » ; réglage « Actions animées »).
- Pioche à choix : une carte de plus que la place, on laisse celle qu'on veut ; l'adversaire annonce à peu près sa prochaine attaque.
- 4 onglets : Jouer, Équipe, Club, Compétitions. Amis et « Quoi de neuf » sont dans le menu. Survie et scénarios sont dans la tuile « Défis ».
- Les anciennes sauvegardes sont converties à l'ouverture, sans perte : niveaux de cartes en points de note, fiches et stars non transformables remboursées en pièces.

## Mettre le jeu en ligne (une seule fois)

1. Sur github.com (compte Ritemo) : **New repository**, nom `carton-plein`, **Public**.
2. **Add file > Upload files** : glisser tout le contenu du dossier, puis **Commit changes**.
3. **Settings > Pages** : *Source* = *Deploy from a branch*, branche `main`, dossier `/docs`. Enregistrer.
4. Après une minute, le jeu est sur `https://ritemo.github.io/carton-plein/`. Sur le téléphone : ouvrir l'adresse puis *Ajouter à l'écran d'accueil*.
5. Facultatif : **Settings > Secrets and variables > Actions > New secret** `NTFY_SUJET` (un sujet ntfy avec un suffixe aléatoire) pour recevoir une alerte si les tests échouent.

## Activer la sauvegarde cloud (facultatif)

Sans cloud, la carrière reste sur le téléphone. Le menu **Sauvegarde** permet toujours de la copier (un texte qui commence par `CP1:`) et de la coller sur un autre appareil.

1. Aller sur script.google.com, **Nouveau projet**, coller le contenu de `apps-script/Code.gs`, enregistrer.
2. **Déployer > Nouveau déploiement > Application Web** : *Exécuter en tant que* = moi, *Accès* = tout le monde. Autoriser.
3. Copier l'adresse qui finit par `/exec`.
4. Coller cette adresse dans `src/config.js` (`const CLOUD_URL = '…';`), puis `python3 build.py` et renvoyer `src/` et `docs/`. Tous les téléphones sauvegardent alors automatiquement, sans réglage. (Pour un essai sans reconstruire : menu **Sauvegarde > Réglage avancé**.)

**Nouveau téléphone** : installer le jeu depuis l'adresse GitHub Pages. Pour une nouvelle carrière, rien à faire. Pour reprendre une carrière existante : sur l'accueil, *J'ai déjà une carrière sur un autre téléphone*, puis saisir le code joueur (affiché dans menu > Sauvegarde de l'ancien téléphone).

Chaque téléphone reçoit un code joueur (8 caractères). La sauvegarde part quelques secondes après chaque action. Au lancement, si le cloud a une carrière plus récente, le jeu propose de la reprendre. Le script refuse d'écraser une sauvegarde plus récente. Les fichiers sont dans le dossier Drive *Carton Plein - sauvegardes*.

Note : dans l'aperçu claude.ai, le cloud peut être bloqué. Il fonctionne depuis GitHub Pages.

## Jouer entre amis (onglet Amis)

Il faut la sauvegarde automatique. Chaque joueur a un **code ami** (le même que son code joueur).

- **Amis** : taper le code d'un ami pour l'ajouter.
- **Ombre** : jouer contre l'équipe d'un ami, jouée par l'ordinateur avec ses habitudes (combos préférés, côtés de tir et de plongeon, lus dans son carnet de jeu). Pas besoin qu'il soit connecté.
- **Défi de la semaine** : même adversaire et même tirage pour tout le monde, 3 essais, classement entre amis.
- **Messages** : messages rapides ou texte court.
- **Match en direct** : un joueur crée le match (ou invite un ami), l'autre le rejoint. Les deux posent leurs cartes en même temps ; sur une occasion, le tireur vise et le gardien plonge, chacun à la jauge.
- **Fil d'actualité** : trophées, montées, résultats entre amis.

Ces matchs ne touchent pas la carrière (seulement quelques pièces).

## Hors carrière (tuiles du vestiaire)

- **La Tournée** : 7 étapes de la semaine, 3 cœurs, un boss.
- **Coupe du monde et Euro** : les saisons paires, ta sélection nationale (tes 6 meilleurs joueurs et 2 renforts). Un groupe de 4, puis quart, demie et finale.
- **Survie et scénarios** :
  - *Survie* : des matchs à la suite, de plus en plus durs, 3 cœurs, un bonus tous les 3 succès. Le record (victoires d'affilée) est partagé entre amis.
  - *Scénarios* : ton équipe copiée dans une autre situation (sauvetage, invincibles, montée express, Mission Europe). La copie est rangée à part sur le téléphone et n'est jamais envoyée dans le cloud ; la prime arrive à ta vraie carrière.
- **Nouvelle carrière avec héritage** (menu ≡, à partir de la saison 3) : on repart en 3e division avec un nouveau club, en gardant l'album, les succès, le record de Survie et un Panthéon de l'ancienne carrière. Un ancien joueur devient adjoint (+2 sur les cartes de son poste). Chaque nouvelle carrière rend les adversaires 8 % plus forts (jusqu'à +24 %). L'ancienne carrière est archivée sur le téléphone.
- **Album et succès** (Effectif, Album) : chaque carte dans chaque rareté, et 33 succès qui rapportent des pièces.

Depuis la v61, le script Google garde le classement de la Survie sans limite de durée : pense à le mettre à jour (voir « Gestes courants »).

## Carrière coop

Un club pour deux entraîneurs, à côté de la carrière solo (qui n'est jamais touchée). Accueil ou menu : **Carrière coop**.

- Un joueur crée le club (niveau Facile ou Normal, choisi pour le club), l'autre le rejoint avec le code à 6 caractères.
- Chaque match se joue en relais : le premier qui joue fait la 1re mi-temps, l'autre est prévenu (message + pastille sur l'onglet Amis) et joue la 2e quand il veut. On peut aussi finir le match soi-même.
- Chaque match de coop rapporte une prime aux deux carrières solo : 15 pièces par victoire, 8 par nul, 4 par défaite, une carte rare par trophée. Elle est versée au retour dans la carrière solo.
- Si les deux téléphones jouent en même temps, le deuxième à enregistrer est refusé et recharge le club : aucun des deux n'écrase l'autre.

**Mettre à jour le script Google** (à faire à chaque changement de `apps-script/Code.gs`) : script.google.com, ouvrir le projet, remplacer tout le code par le nouveau, enregistrer, puis **Déployer > Gérer les déploiements > crayon > Version : Nouvelle version > Déployer**. L'adresse ne change pas.

## Gestes courants

- **Modifier le jeu** : changer les fichiers dans `src/`, puis `python3 build.py`, puis envoyer `src/` et `docs/`.
- **À chaque mise en ligne** : augmenter la version dans `pwa/sw.js` (`carton-plein-v14` devient `v15`), sinon les téléphones gardent l'ancien jeu.
- **Vérifier** : `node tests/regles.js` (règles), `node tests/equilibre.js` (difficulté sur 6 saisons, environ une minute), `node tests/profondeur.js` (le meilleur coup n'est pas juste les 4 plus fortes cartes). Robots d'écran (Playwright) : `python3 tests/robots/audit.py 390 844`, `tour14.py`, `tuto.py`, `tir.py`, `sauvegarde.py`, `cloud.py` (deux téléphones, faux script Google), `social.py` (deux téléphones : amis, messages, ombre, défi, direct). `node tests/social.js` vérifie les règles des matchs entre amis et le vrai script Google (exécuté dans Node par `tests/serveur.js`).
- **Nouvelle saison réelle** : mettre à jour les listes de clubs dans `src/monde/clubs.js` (`DONNEES_LIGUES`) et augmenter la version de migration dans `src/moteur/carriere.js` si les anciennes carrières doivent repartir sur les nouvelles ligues.

## En cas d'alerte

Ouvrir l'onglet **Actions** du dépôt, cliquer sur l'exécution en rouge : le message dit quel test a échoué. Le plus fréquent : `docs/` pas à jour, il suffit de relancer `python3 build.py` et de renvoyer `docs/`.

## Préparé pour plus tard

Le hasard du jeu passe par une graine (`fixerGraine`) : deux téléphones qui partagent la même graine tirent les mêmes cartes et obtiennent les mêmes résultats. C'est la base du futur mode deux joueurs en direct (voir le document de conception).
