---
name: configurer-ma-marque
description: "Configure la marque de la personne dans le studio vidéo : couleurs, polices, logo, style des sous-titres et des effets, rangés dans ma-marque/. À utiliser quand elle dit « configure ma marque », « mets mes couleurs », « change la police », « ajoute mon logo », ou avant un premier montage si ma-marque/ n’existe pas."
---

# Configurer ma marque

Le résultat : un dossier `ma-marque/` sur le modèle de `marque-demo/` (mêmes fichiers, mêmes noms de variables), que le studio utilise pour chaque nouvelle vidéo. Les vidéos déjà montées ne changent pas.

## 1. Partir de ce qui existe

Demande, une question à la fois :
1. **Ton site, ta charte ou un post dont tu aimes le style ?** Un lien ou un fichier. Sur un site, relève les couleurs et les polices réellement utilisées (les styles de la page), pas une impression.
2. **Ton logo** : un fichier SVG ou PNG. S’il manque, on s’en passe : le studio n’en a pas besoin pour monter.

## 2. Proposer la marque

Montre une proposition courte, à valider :
- **La couleur d’accent** (celle qui attire l’œil : badges, mots-clés) et le texte écrit dessus (`--accent-on`, foncé ou clair selon le contraste).
- **Le fond sombre** des panneaux d’animation (`--ink`) et la couleur des cartes (`--bg`).
- **Les polices** : une pour les titres et les sous-titres, une pour le texte. Si sa police n’est pas libre (Google Fonts ou licence qui permet l’intégration), propose la plus proche parmi les polices libres et dis-le.
- **Le style des sous-titres** : blanc avec ombre (le plus lisible sur un visage), ou une autre proposition.
- **Le style des effets** : sobre ou très dynamique, nombre de bruitages.

Rends une image de contrôle pour que la personne voie le résultat : la planche de `marque-demo` adaptée (un titre avec un mot en couleur d’accent, une carte, un badge, un sous-titre sur une image de sa vidéo si elle en a une).

## 3. Écrire `ma-marque/`

Après son accord :
- copier `marque-demo/` dans `ma-marque/` s’il n’existe pas encore (sinon, modifier sans rien écraser d’autre) ;
- `brand.css` : les mêmes variables que la démo, avec ses valeurs, et ses polices dans `fonts/` (fichiers `.woff2`, licence libre) ;
- `logo.svg` ou `logo.png` ;
- `brand.md` : ses couleurs, ses polices, ses sous-titres et son style d’effets, en français simple.

## 4. Vérifier

Prépare et rends 5 secondes de la vidéo d’essai ou d’une de ses vidéos avec la nouvelle marque, regarde l’image, puis montre-la. Corrige jusqu’à ce qu’elle dise que c’est elle.
