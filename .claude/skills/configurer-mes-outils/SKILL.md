---
name: configurer-mes-outils
description: "Configure les outils de la personne dans le studio vidéo : les réseaux où elle publie, d’où viennent ses vidéos (téléphone, Tella, autre outil), et ce qu’elle fait du fichier fini. Écrit ma-marque/outils.md. À utiliser quand elle dit « configure mes outils », « je publie sur… », « je filme avec… »."
---

# Configurer mes outils

Le résultat : `ma-marque/outils.md`, sur le modèle de `marque-demo/outils.md`. Si `ma-marque/` n’existe pas, copie d’abord `marque-demo/`.

Une question à la fois :

1. **Où publies-tu ?** Instagram, TikTok, Facebook, YouTube Shorts, LinkedIn… Ce sont les réseaux visés par défaut : leurs zones cachées (`system/platforms/safe-zones.json`) sont vérifiées à chaque montage. Un réseau absent du fichier : cherche ses règles à jour, ajoute-le avec ses sources et sa date.
2. **Avec quoi filmes-tu ?** Téléphone, Tella, Loom, une caméra, ou des vidéos déjà montées ailleurs. Note comment exporter (en MP4, sans sous-titres incrustés si possible ; un fichier de sous-titres déjà relu peut être utilisé avec `--srt`).
3. **Tes vidéos ont-elles un visage ?** Si non (visite, produit, écran), dis-lui que ce type de vidéo n’est pas encore prêt dans le studio (`regles/sources.md`) ; ne le promets pas.
4. **Que fais-tu du fichier fini ?** Le studio s’arrête à `final.mp4` et ne publie jamais. Note où elle le range ou avec quoi elle publie, pour le lui rappeler à la fin d’un montage.

Montre `outils.md` avant de l’enregistrer.
