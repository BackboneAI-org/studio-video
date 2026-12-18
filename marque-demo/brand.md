# Marque démo : Atelier Démo

Une marque fictive, pour monter une première vidéo avant toute configuration. Le skill `configurer-ma-marque` crée ta propre marque dans `ma-marque/`, sur le même modèle ; le studio l’utilise dès qu’elle existe.

## Couleurs

| Nom | Variable | Valeur | Usage |
|---|---|---|---|
| Accent | `--accent` | `#FF6B4A` | Badges, aplats, mots-clés des sous-titres |
| Texte sur l’accent | `--accent-on` | `#1D2330` | Texte écrit sur un aplat d’accent |
| Fond sombre | `--ink` | `#1D2330` | Panneaux d’animation, écran coupé |
| Carte | `--bg` | `#FFFFFF` | Cartes |
| Texte | `--text` | `#1D2330` | Texte sur les cartes |
| Validation | `--ok` | `#1F7A4D` | Seulement pour valider, avec une icône |

- Pas de dégradé voyant, pas d’autre couleur décorative.
- Les logos des outils cités gardent leurs couleurs officielles (`system/logos/`).

## Typographies

| Police | Usage |
|---|---|
| Manrope 700 et 800 | Titres, chiffres, sous-titres de la vidéo |
| Inter 400 et 700 | Texte courant |
| IBM Plex Mono 500 | Petites étiquettes en majuscules |

## Sous-titres

- Manrope 800, 64 px, blanc avec une ombre légère, deux à trois mots à la fois ; un mot seul seulement pour un mot fort.
- Un mot-clé entre étoiles (`*mot*`) passe dans la couleur d’accent.
- Pas de point ni de virgule en fin de sous-titre.

## Style des effets

La façon de monter est décrite style par style dans `styles/` ; le style par défaut est indiqué dans `styles/index.md`. Ce qui suit vaut pour tous les styles, sauf si la fiche du style dit autrement.

- **Zooms doux** : 1,04 au plus.
- **Bruitages** : une dizaine pour 30 s, à faible volume, aux transitions et aux moments clés seulement.
- **Cartes** blanches aux angles arrondis sur le fond sombre ; l’accent pour ce qui compte.
