# Moteur d’effets visuels

**Contrat.** Entrée : le dossier d’une vidéo préparé par `prepare.mjs` (`public/input-video.mp4`, `public/brand.css`, `captions.json`, `plan.json`). Sortie : `output.mp4`, 1080 × 1920, 30 images par seconde, de la durée de `plan.json` → `duree`.

**Aujourd’hui : HyperFrames.** Claude écrit les scènes de `plan.json` dans `public/index.html` (le modèle est `system/template/public/index.html`), puis `node system/tools/render.mjs videos/<dossier>` vérifie et fabrique la vidéo.

**Pour le remplacer** : un autre outil qui lit les mêmes entrées et écrit le même `output.mp4`. Les mises en page (`visage`, `coupe`, `plein`) et les noms de variables de `brand.css` restent les mêmes.
