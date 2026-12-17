# Les vidéos que le studio sait monter

Le profil se choisit avec `--profil` dans `prepare.mjs`. Il dit comment couper et habiller.

| Profil | La vidéo | Coupes | Habillage | État |
|---|---|---|---|---|
| `face-camera` | Une personne parle face caméra : téléphone, Tella, Loom, webcam… exportée en MP4 sans sous-titres incrustés | Les silences | Sous-titres, écran coupé, plein écran, bruitages | Prêt |
| `deja-montee` | Une vidéo déjà montée avec un autre outil (CapCut, Premiere…) | Aucune | Sous-titres si elle n’en a pas, cartes, bruitages ; jamais par-dessus des sous-titres incrustés | Prêt, sans test réel |
| `sans-visage` | Pas de visage : une visite de maison, un produit, un écran | Aux changements de plan, pas aux silences | Cartes de texte, mises en avant, bruitages ; voix off possible | Pas encore |

## Face caméra

- Une vidéo verticale (téléphone, export 9:16) passe telle quelle en 1080 × 1920.
- Une vidéo horizontale (16:9) est recadrée en vertical : régler `--focus-y` dans `public/index.html` (`#face video`) pour garder le visage, et vérifier sur les planches qu’on ne voit jamais de bande sur les côtés.
- Le visage garde la même taille d’un plan à l’autre.

## Ce qui n’est pas encore prêt

Un profil marqué « Pas encore » ne se lance pas : `prepare.mjs` le refuse. Ne jamais le promettre à la personne.
