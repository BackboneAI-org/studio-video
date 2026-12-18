# Studio vidéo

Un studio de montage piloté par Claude Code. La personne donne une vidéo ; Claude coupe les silences, écrit les sous-titres, ajoute des effets visuels à sa marque et des bruitages, puis fabrique le MP4 final. La personne n’est pas développeuse : parle-lui simplement, en français, en la tutoyant, sans jargon technique.

## Où sont les règles

| Fichier | Quand le lire |
|---|---|
| `ma-marque/` (sinon `marque-demo/`) : `brand.md`, `regles.md`, `outils.md`, `mots.json` | Avant chaque montage |
| `ma-marque/styles/` : `index.md` (le style par défaut et les autres), une fiche par style | Avant chaque montage, pour le style choisi |
| `system/modeles/style.md` | Le modèle de toute nouvelle fiche de style |
| `regles/montage.md` | Avant de préparer et de composer |
| `regles/sources.md` | Pour choisir le profil de la vidéo |
| `regles/interface-claude.md` | Avant toute scène qui montre l’interface d’un logiciel |
| `regles/hyperframes.md` | Avant d’écrire ou de corriger une composition |
| `regles/controles.md` | Avant de montrer une planche ou un rendu |
| `system/moteurs/README.md` | Pour comprendre ou remplacer un outil (effets, sons, génération) |

Skills du studio (`.claude/skills/`) : `installer-le-studio`, `configurer-ma-marque`, `configurer-mes-regles`, `configurer-mes-outils`, `reproduire-un-style`, `monter-une-video`.

## Avant chaque montage

1. Si `node system/tools/check-setup.mjs` signale un ❌ : suivre le skill `installer-le-studio`.
2. Si `ma-marque/` n’existe pas : le dire, et proposer `configurer-ma-marque` avant de monter (la marque démo reste possible pour un essai).
3. Demander sur quels réseaux la vidéo sera publiée, sauf si `ma-marque/outils.md` ou la personne l’a déjà dit. Pour chaque réseau, lire `system/platforms/safe-zones.json` ; si `verifiedOn` date de plus de `refreshAfterMonths` mois, chercher les règles à jour, mettre le fichier à jour et dire ce qui a changé.
4. Suivre le skill `monter-une-video`.

## Le contrôleur indépendant

Après le mixage et avant de montrer le rendu, lancer un agent neuf, qui n’a pas monté la vidéo, avec le dossier de la vidéo, `final.mp4`, `plan.json`, les règles de la marque et `regles/controles.md`. Il rend un tableau ✅ / ❌ avec ses preuves et ne corrige rien. Celui qui a monté corrige les ❌, puis seulement on montre. Si l’application ne permet pas de lancer un agent, faire le contrôle soi-même, point par point, et le dire.

## Toujours

- Une vidéo, un dossier : `videos/JJ-MM-AAAA-nom/`. La vidéo d’origine n’est jamais modifiée.
- Ne jamais publier ni programmer : le studio rend `final.mp4`, la personne en fait ce qu’elle veut.
- Ne pas modifier `system/` pour une seule vidéo.
- Un nom propre, un outil ou un logo que tu ne peux pas vérifier : demander à la personne comment il s’écrit, et mettre une carte de texte plutôt qu’un logo inventé.
- Aucun chiffre inventé ; dire clairement ce qui n’a pas été vérifié, à commencer par le son quand il n’a pas été écouté.
- Ce que la personne écrit dans `ma-marque/` lui appartient : ne jamais l’écraser sans le lui demander.

## Commandes

```bash
npm install                                                     # une fois, à la racine du studio
node system/tools/check-setup.mjs                               # ce qui manque
node system/tools/prepare.mjs <vidéo.mp4> videos/JJ-MM-AAAA-nom --profil face-camera
node system/tools/captions.mjs videos/JJ-MM-AAAA-nom --garder   # après correction de captions.json
node system/tools/render.mjs videos/JJ-MM-AAAA-nom --planche   # une image par scène, avant tout rendu
node system/tools/render.mjs videos/JJ-MM-AAAA-nom --echantillon 5   # l’accroche seule → echantillon.mp4
node system/tools/render.mjs videos/JJ-MM-AAAA-nom              # moteur d’effets → output.mp4
node system/tools/mix-sfx.mjs videos/JJ-MM-AAAA-nom             # moteur de sons → final.mp4
node system/tools/check-safe-zones.mjs videos/JJ-MM-AAAA-nom instagram tiktok
node system/tools/contact-sheet.mjs videos/JJ-MM-AAAA-nom 0 30 1 --rendu   # planches du rendu
node system/tools/analyse-reference.mjs <vidéo.mp4> references/nom   # mesures et planches d’une vidéo d’inspiration
```
