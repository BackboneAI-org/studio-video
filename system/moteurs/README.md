# Les moteurs

Claude décide le montage dans `plan.json` ; les moteurs l’exécutent. Chaque moteur a un contrat : ce qu’il lit, ce qu’il écrit. Pour changer d’outil, on remplace un moteur par un autre qui tient le même contrat, sans toucher au reste du studio.

| Moteur | Lit | Écrit | Outil aujourd’hui |
|---|---|---|---|
| `effets/` | `plan.json` (scènes), `public/` (composition, vidéo coupée, marque) | `output.mp4` : l’image montée, sans le son final | HyperFrames (HTML + GSAP), `system/tools/render.mjs` |
| `sons/` | `plan.json` (`sons`, `silences`, `musique`), `output.mp4`, `audio.mp3` | `final.mp4` : la vidéo finie | ffmpeg + les bruitages de `system/sfx/`, `system/tools/mix-sfx.mjs` |
| `generation/` | une scène de `plan.json` avec `effet: "generation"` | un clip MP4 dans `public/generes/` | Aucun pour l’instant |

Voir le `README.md` de chaque moteur pour le détail du contrat.
