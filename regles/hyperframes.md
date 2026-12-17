# Pièges HyperFrames

À relire avant d’écrire ou de corriger une composition (`public/index.html`).

- Un enfant passé en `visibility: "visible"` reste affiché quand sa scène est masquée. Utiliser `"inherit"`.
- `fromTo` a besoin de `immediateRender: false`, et l’élément doit être caché jusqu’à son entrée : la fonction `ft` du modèle (et donc `pop`, `rise`) fait les deux. Toujours animer par elles, jamais par un `tl.fromTo` direct.
- Un sous-titre affiché pendant un changement de mise en page suit la nouvelle hauteur : le modèle le gère, ne pas écrire de `top` à la main.
- Un trait SVG en pointillés à bouts ronds montre un point avant d’être tracé : le masquer jusqu’à son départ (`draw` dans `system/components/motion.js`).
- Chaque `<video>` a besoin d’un `id`.
- Les couleurs et les polices viennent uniquement de `brand.css`. Aucune valeur en dur, sauf les couleurs officielles des logos.
- La timeline doit couvrir toute la durée : le modèle finit par `tl.set({}, {}, END)`.
