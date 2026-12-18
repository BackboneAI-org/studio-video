# Pièges HyperFrames

À relire avant d’écrire ou de corriger une composition (`public/index.html`).

- Un enfant passé en `visibility: "visible"` reste affiché quand sa scène est masquée. Utiliser `"inherit"`.
- `fromTo` a besoin de `immediateRender: false`, et l’élément doit être caché jusqu’à son entrée : la fonction `ft` du modèle (et donc `pop`, `rise`) fait les deux. Toujours animer par elles, jamais par un `tl.fromTo` direct.
- Un sous-titre affiché pendant un changement de mise en page suit la nouvelle hauteur : le modèle le gère, ne pas écrire de `top` à la main.
- Un trait SVG en pointillés à bouts ronds montre un point avant d’être tracé : le masquer jusqu’à son départ (`draw` dans `system/components/motion.js`).
- Chaque `<video>` a besoin d’un `id`.
- Les couleurs et les polices viennent uniquement de `brand.css`. Aucune valeur en dur, sauf les couleurs officielles des logos.
- La timeline doit couvrir toute la durée : le modèle finit par `tl.set({}, {}, END)`.
- Un seul fichier `.html` dans `public/` : une copie de sauvegarde (`index.orig.html`) fait échouer le lint. Range les copies ailleurs.
- Le `pop` du modèle ne remet pas `x` ni `rotation` à zéro, et le `pop` de `motion.js` remet la rotation à 0 sans cacher l’élément avant son entrée. Pour une étiquette penchée : une enveloppe qui porte l’inclinaison (`transform: rotate(-6deg)` en CSS), et `pop` du modèle sur l’élément à l’intérieur.
- `ft` pose la valeur de départ dès 0 s : ne jamais l’appliquer à `#face` ou `#full` pour un fondu en milieu de vidéo (le visage disparaît dès l’accroche). Utiliser `tl.to` à la seconde voulue.
- Le même logo deux fois avec le même début : HyperFrames avertit (`duplicate_media_discovery_risk`). Copier le fichier sous un second nom dans `public/` ; un paramètre ajouté au chemin (`?2`) casse l’image.
- GSAP 3 ne connaît pas `className` : changer une classe avec `attr: { class: "…" }`.
