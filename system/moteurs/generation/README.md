# Moteur de génération vidéo (point d’extension)

**Pas encore branché.** Ce dossier fixe seulement le contrat, pour brancher plus tard un service distant de génération vidéo (par exemple par un connecteur de l’application Claude).

**Contrat.** Une scène de `plan.json` peut demander un plan généré :

```json
{ "debut": 12.4, "fin": 16.4, "mise_en_page": "plein", "effet": "generation",
  "prompt": "Une maison moderne au coucher du soleil, plan large, lent travelling avant",
  "fichier": "generes/scene-04.mp4" }
```

Le moteur reçoit `prompt` et la durée (`fin − debut`), et dépose le clip dans `public/<fichier>`, en 1080 × 1920. La composition le joue comme une vidéo ordinaire (`<video id="…" src="generes/scene-04.mp4">`).

**Règles, quand il existera** : jamais de visage ni de personne réelle générés, jamais un lieu ou un produit présenté comme réel s’il est généré, et la personne valide chaque clip avant le rendu.
