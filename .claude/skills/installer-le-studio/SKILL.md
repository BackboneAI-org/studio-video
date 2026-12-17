---
name: installer-le-studio
description: "Installe le studio vidéo sur l’ordinateur de la personne (Mac ou Windows) et vérifie que tout marche : Node.js, ffmpeg, HyperFrames et la transcription. À utiliser quand la personne dit « installe le studio », « ça ne marche pas », « vérifie que tout est prêt », au premier lancement, ou quand check-setup.mjs signale un manque."
---

# Installer le studio vidéo

La personne n’est pas développeuse. Explique chaque étape en une phrase simple, et dis-lui avant ce que tu vas installer.

## 1. Le dossier du studio

- Si tu n’es pas déjà dans le dossier du studio (il contient `CLAUDE.md` et `system/`), télécharge-le dans le dossier choisi par la personne : `git clone https://github.com/BackboneAI-org/studio-video.git`. Si `git` manque, télécharge le zip du dépôt et décompresse-le.
- Travaille ensuite depuis ce dossier.

## 2. Ce qui manque

Lance `node system/tools/check-setup.mjs`. Si Node.js manque, cette commande ne marche pas : installe Node.js d’abord.

Pour chaque ❌, propose l’installation à la personne, en disant ce que c’est, puis lance-la avec son accord :

| Outil | À quoi il sert | Mac | Windows |
|---|---|---|---|
| Node.js 22 ou plus | Fait tourner les scripts du studio | `brew install node` | `winget install --id OpenJS.NodeJS.LTS -e` |
| ffmpeg | Coupe, mixe et encode la vidéo | `brew install ffmpeg` | `winget install --id Gyan.FFmpeg -e` |
| HyperFrames | Fabrique la vidéo avec ses effets | `npm install` dans le dossier du studio | pareil |

- Sur Mac, si `brew` manque, propose d’installer Homebrew (https://brew.sh) : la personne colle la commande elle-même dans le Terminal, car elle demande son mot de passe. Ne tape jamais un mot de passe à sa place.
- Sur Windows, après une installation par `winget`, il faut parfois fermer et rouvrir l’application Claude pour que la commande soit trouvée.

## 3. La vérification complète

1. Relance `node system/tools/check-setup.mjs` : tout doit être ✅.
2. Fais un essai de bout en bout sur la vidéo de test (une mire et deux bips, sans voix : aucun sous-titre attendu) : `node system/tools/make-test-video.mjs videos/essai-source.mp4`, puis `node system/tools/prepare.mjs videos/essai-source.mp4 videos/essai --profil face-camera`. La première transcription télécharge le modèle Whisper (environ 500 Mo) : préviens la personne que ça peut prendre quelques minutes.
3. `node system/tools/render.mjs videos/essai` puis `node system/tools/mix-sfx.mjs videos/essai`. La première fabrication télécharge le navigateur de HyperFrames.
4. Si `videos/essai/final.mp4` existe, le studio marche. Supprime `videos/essai*` avec l’accord de la personne.
5. **Dis-lui comment rouvrir le studio**, c’est indispensable : « Pour monter une vidéo, ouvre une nouvelle conversation dans l’onglet Code et choisis le dossier `studio-video` (pas le dossier au-dessus). C’est là que Claude trouve les règles et les skills du studio. » Donne le chemin complet du dossier.
6. Propose la suite, dans cette nouvelle conversation : configurer sa marque (`configurer-ma-marque`).

## Si ça bloque

- Lis le message d’erreur, explique-le en une phrase, propose une solution. Ne contourne jamais une demande d’autorisation du système.
- `node system/tools/check-setup.mjs` affiche aussi le diagnostic de HyperFrames (`hyperframes doctor`) : il dit ce qui manque pour fabriquer les vidéos.
