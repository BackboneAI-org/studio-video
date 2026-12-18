---
name: configurer-ma-marque
description: "Configure la marque de la personne dans le studio vidéo à partir de ce qu’elle a déjà (page de marque, site, logo, posts, vidéos) : couleurs, polices, logo, style des sous-titres et des effets, rangés dans ma-marque/. À utiliser quand elle dit « configure ma marque », « mets mes couleurs », « change la police », « ajoute mon logo », ou avant un premier montage si ma-marque/ n’existe pas."
---

# Configurer ma marque

Le résultat : un dossier `ma-marque/` sur le modèle de `marque-demo/` (mêmes fichiers, mêmes noms de variables), que le studio utilise pour chaque nouvelle vidéo. Les vidéos déjà montées ne changent pas.

## 1. Apprendre la marque de ce qui existe déjà

Ne fais pas remplir un questionnaire : la personne a déjà sa marque quelque part. Pose **une seule question** :

> « Montre-moi ce que tu as déjà sur ta marque : ce que tu veux parmi ta page de marque (par exemple dans Notion), ton site, ton logo, ta charte, des posts ou des vidéos que tu as publiés. Glisse les fichiers ou colle les liens, je m’occupe du reste. »

Puis lis tout ce qu’elle donne, sans redemander ce que tu peux trouver :
- **Une page de marque** (Notion, Google Docs…) : lis-la par le connecteur s’il est branché (`+` → `Connecteurs`). Sinon, demande-lui de copier-coller la page ou de l’exporter en PDF.
- **Un site** : relève les couleurs et les polices réellement utilisées (les styles de la page), pas une impression.
- **Des posts, des vidéos, une charte** : regarde-les pour le style (sobre ou très animé, sous-titres, mots mis en couleur, ton).
- **Le logo** : SVG ou PNG. Sans logo, on s’en passe : le studio n’en a pas besoin pour monter.

Ne pose ensuite que les questions auxquelles ces éléments ne répondent pas, regroupées en un seul message, chacune avec ta proposition (« Je propose X, ça te va ? »). Si elle n’a presque rien, propose une marque à partir de son logo ou d’une couleur qu’elle aime.

## 2. Proposer la marque

Montre une proposition courte, à valider :
- **La couleur d’accent** (celle qui attire l’œil : badges, mots-clés) et le texte écrit dessus (`--accent-on`, foncé ou clair selon le contraste).
- **Le fond sombre** des panneaux d’animation (`--ink`) et la couleur des cartes (`--bg`).
- **Les polices** : une pour les titres et les sous-titres, une pour le texte. Si sa police n’est pas libre (Google Fonts ou licence qui permet l’intégration), propose la plus proche parmi les polices libres et dis-le.
- **Le style des sous-titres** : blanc avec ombre (le plus lisible sur un visage), ou une autre proposition.
- **Le style des effets** : sobre ou très dynamique, nombre de bruitages.

Montre-la en image plutôt qu’en mots : une page 1080 × 1920 avec la nouvelle `brand.css` (un titre avec un mot en couleur d’accent, une carte, un badge, un sous-titre posé sur une image de sa vidéo si elle en a une), capturée avec le navigateur de HyperFrames, puis regardée avant de la montrer.

Si ce qu’elle t’a donné contient aussi des règles (ce qu’il ne faut jamais montrer, son appel à l’action, les noms à bien écrire) ou ses réseaux, garde-les : propose à la fin de les reprendre avec `configurer-mes-regles` et `configurer-mes-outils`, sans lui redemander.

## 3. Écrire `ma-marque/`

Après son accord :
- copier `marque-demo/` dans `ma-marque/` s’il n’existe pas encore (sinon, modifier sans rien écraser d’autre) ;
- `brand.css` : les mêmes variables que la démo, avec ses valeurs, et ses polices dans `fonts/` (fichiers `.woff2`, licence libre) ;
- `logo.svg` ou `logo.png` ;
- `brand.md` : ses couleurs, ses polices, ses sous-titres et son style d’effets, en français simple.

## 4. Vérifier

Prépare et rends 5 secondes de la vidéo d’essai ou d’une de ses vidéos avec la nouvelle marque, regarde l’image, puis montre-la. Corrige jusqu’à ce qu’elle dise que c’est elle.
