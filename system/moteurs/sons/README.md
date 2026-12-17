# Moteur de sons

**Contrat.** Entrée : `output.mp4` (l’image), `audio.mp3` (la voix coupée), `plan.json` → `sons` (`[seconde, nom, volume]`), et en option `silences` et `musique`. Sortie : `final.mp4`, voix à −14 LUFS.

**Aujourd’hui** : ffmpeg, avec les 8 bruitages de `system/sfx/` (fabriqués avec earshot, licence MIT, usage commercial permis). `node system/tools/mix-sfx.mjs videos/<dossier>`.

**Ajouter un son** : déposer un `.wav` libre de droits pour un usage commercial dans `system/sfx/`, avec sa source et sa licence dans `system/sfx/LICENCES.md`. **Remplacer le moteur** : un autre outil qui lit `plan.json` → `sons` et écrit `final.mp4`.
