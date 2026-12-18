# Règles de montage

À lire avant de préparer une vidéo. Elles valent pour toutes les marques ; ce qui est propre à la marque est dans `ma-marque/` (ou `marque-demo/`).

## Préparer

- La vidéo d’origine n’est jamais modifiée : tout se fait sur des copies, dans `videos/JJ-MM-AAAA-nom/`.
- `node system/tools/prepare.mjs <vidéo> videos/<dossier> --profil <profil>` fait tout d’un coup : modèle, marque, coupes, transcription, sous-titres, planches, `plan.json`. Les profils sont décrits dans `regles/sources.md`.
- **Silences** : coupés avec les réglages par défaut, en un seul passage (0,06 s gardées de chaque côté, fondu de 0,02 s à chaque jonction, 1 s gardée après le dernier mot). Le montage doit s’enchaîner sans blanc.
- **Sous-titres** : ils suivent ce qui est dit, mot pour mot. La liste `mots.json` de la marque corrige les noms que la transcription écrit mal ; relis quand même chaque sous-titre et corrige `captions.json` à la main, puis `node system/tools/captions.mjs videos/<dossier> --garder`. Si la personne a déjà des sous-titres relus (Tella, CapCut, YouTube…), passer leur fichier avec `--srt` : leurs mots, les temps de la transcription.

## Le plan de montage

Avant d’écrire la composition, remplir `plan.json` : les réseaux visés, puis chaque scène (`debut`, `fin`, `mise_en_page`, `effet`, `texte`, `mot_cle`) et chaque bruitage (`sons`). Le montrer à la personne en quelques lignes et attendre son accord. C’est le plan que les moteurs exécutent (`system/moteurs/`).

## Composer

- Trois mises en page qui alternent : `visage`, `coupe` (écran coupé, animation sur les 860 px du haut), `plein` (animation plein écran). Le visage reste à l’écran la plupart du temps ; un plein écran ne dure que quelques secondes. Si la fiche du style choisi (`styles/` de la marque) donne d’autres proportions, c’est elle qui décide.
- Une scène = une idée dite à ce moment-là : un mot-clé, un chiffre dit, un logo d’outil cité, une liste qui se remplit. Elle apparaît **sur le mot**, au temps de `words.json`.
- Animations réutilisables : `system/components/` (`motion.js`, déjà copié dans `public/`).
- Marques citées (outils, réseaux) : leur logo officiel de `system/logos/`, dans sa couleur. S’il manque, le chercher aux sources de `system/logos/README.md`.
- Aucun chiffre à l’écran qui dépasse ce qui est dit, aucun fait non vérifié.
- Couleurs et polices : uniquement les variables de `brand.css`.
- Ne pas modifier `system/` pour une seule vidéo.

## Bruitages

- Les sons sont dans `system/sfx/` : `whoosh`, `swish`, `tick`, `pop`, `thump`, `slam`, `ding`, `notif`. On les place dans `plan.json` → `sons` (`[seconde, nom, volume]`, volume entre 0,06 et 0,1).
- Le dosage est celui de la marque (`brand.md`, Style des effets) ; à défaut, une dizaine pour 30 s, aux transitions et aux moments clés, jamais de son de clavier ni à chaque apparition.

## Placement dans un Reel 1080 × 1920

- Rien d’important dans les zones cachées des réseaux visés (`system/platforms/safe-zones.json`) : sur Instagram et Facebook, tout ce qui est sous 1248 px passe sous la légende ; en haut, les 270 premiers pixels sont couverts.
- Sous-titres assez étroits pour éviter la colonne de boutons de TikTok (x > 840 à partir de y 840).
- Sous-titres jamais sur les yeux ni sur la bouche : régler `CAP_TOP` dans `public/index.html` après avoir regardé les planches.
