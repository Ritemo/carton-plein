# Charte des textes et de l'affichage

Règles à respecter pour que tout reste lisible sur un téléphone, même avec une police agrandie.

## Longueurs
- Nom d'une carte (type) : 14 caractères au plus. Nom spécial : 17. Combinaison : 17.
- Titre de bandeau ou de bouton : une ligne, 24 caractères au plus.
- Commentaire du match : une phrase, 45 caractères au plus.
- Sur les cartes, le joueur est nommé par son nom de famille seul.

## Tailles
- Texte courant : 12 px minimum. Petites mentions : 10 px minimum, jamais en dessous.
- Un texte qui ne tient pas réduit sa taille tout seul (ajusterTextes), jusqu'à 70 % : jamais de « … ».

## Mise en page
- Les blocs au-dessus de la main gardent une hauteur fixe : la main ne bouge jamais sous le doigt.
- Rien ne se superpose sur une carte : icône, titre, nom spécial, points de niveau et nom sont en colonne.
- Les messages temporaires ne captent pas le toucher.

## Contrôle
- `node tests/regles.js` vérifie les longueurs.
- `python3 tests/robots/audit_textes.py - 360 1.15` passe sur tous les écrans (écran étroit, police agrandie de 15 %) :
  textes tronqués, coupés, hors écran ou recouverts. Il doit afficher TOTAL 0. Il tourne aussi sur GitHub à chaque envoi.
