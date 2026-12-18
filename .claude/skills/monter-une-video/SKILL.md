---
name: monter-une-video
description: "Monte une vidéo dans le studio : coupe les silences, écrit les sous-titres, ajoute des effets visuels à la marque (HyperFrames) et des bruitages, puis fabrique final.mp4, avec validation de la personne à chaque étape. À utiliser dès qu’elle donne une vidéo à monter : « monte cette vidéo », « fais-en un Reel », « ajoute les effets », « refais le montage », même sans le mot montage."
---

# Monter une vidéo

Lis d’abord `CLAUDE.md` (Avant chaque montage), les fichiers de la marque et `regles/montage.md`. Une seule question à la fois à la personne.

## 1. Préparer

1. Le profil de la vidéo (`regles/sources.md`) : demande-le s’il n’est pas évident ; un profil « Pas encore » ne se monte pas.
2. Les réseaux visés : ceux de `ma-marque/outils.md` s’il existe, sinon demande (la marque démo ne compte pas).
3. `node system/tools/prepare.mjs "<vidéo>" videos/JJ-MM-AAAA-nom --profil <profil>` (ajoute `--srt <fichier>` si la personne a des sous-titres déjà relus).
4. Le style : celui qu’elle a nommé (« avec le style cartes-animees »), sinon le style « Par défaut » de `styles/index.md` de la marque. Lis sa fiche dans `styles/` et note son nom dans `plan.json` → `style`. Un nom inconnu : donne-lui la liste du tableau et demande. Pas de dossier `styles/` : suis les repères ci-dessous.
5. Regarde les planches (`planches/`) : où est le visage, s’il y a des sous-titres incrustés, si l’image est verticale.
6. Relis `captions.json` contre `words.json` : noms propres, mots mal compris. Corrige, mets un mot-clé par phrase importante entre étoiles (`*mot*`), puis `node system/tools/captions.mjs videos/<dossier> --garder`.

## 2. Le plan de montage

Remplis `plan.json` → `reseaux`, `scenes`, `sons`, à partir de ce qui est dit (`words.json`). La fiche du style choisi passe avant les repères ci-dessous : son rythme, son accroche, ses sous-titres, ses mises en page, ses bruitages et ses effets signature. Sans fiche :
- l’accroche (les 3 premières secondes) en écran coupé, avec un titre court et un mot en couleur d’accent ;
- une scène par idée forte : un mot-clé, un chiffre dit, un logo d’outil cité, une liste qui se remplit ; jamais plus de quelques secondes en plein écran ;
- l’appel à l’action en fin de vidéo, tel qu’il est dit ;
- les bruitages aux transitions et aux moments clés, au dosage de la marque.

Montre le plan à la personne en quelques lignes, en commençant par le style utilisé (« Je monte avec ton style par défaut, sobre »), puis temps, mise en page, ce qu’on voit, son ; attends son accord.

## 3. Composer

1. Écris les scènes dans `public/index.html`, dans la zone « the edit » du modèle : `layout(...)` pour chaque changement de mise en page (jamais deux à la même seconde), des blocs `.scene` dans `#top` ou `#full`, animés avec `pop`, `rise`, `ft` ou `motion.js`. Respecte `regles/hyperframes.md`, et `regles/interface-claude.md` pour une interface de logiciel.
2. **La planche, avant tout rendu** : `node system/tools/render.mjs videos/<dossier> --planche` dessine une image de chaque scène en quelques secondes (`planche-plan/`). Regarde-la toi-même (`regles/controles.md`, Sur la planche des effets), corrige, puis montre-la à la personne. Une erreur vue ici ne coûte pas de rendu.
3. **L’échantillon** : après son accord, `node system/tools/render.mjs videos/<dossier> --echantillon 5` rend l’accroche seule (`echantillon.mp4`). Montre-le : c’est là qu’elle juge le style. Si le style vient d’une vidéo d’inspiration qu’elle a encore, propose la comparaison côte à côte (skill `reproduire-un-style`, étape 5).
4. Après son accord : `node system/tools/render.mjs videos/<dossier>` (environ une seconde de calcul par seconde de vidéo).
5. `node system/tools/contact-sheet.mjs videos/<dossier> 0 <durée> 1 --rendu`, puis regarde les planches de `planches-rendu/` : chaque élément apparaît à son moment, aucun sous-titre sur les yeux ni la bouche, rien de coupé.
6. `node system/tools/check-safe-zones.mjs videos/<dossier> <réseaux>` : « Rien dans les zones cachées » pour chaque réseau.

## 4. Le son, le contrôle, le rendu final

1. `node system/tools/mix-sfx.mjs videos/<dossier>` → `final.mp4`. Mesure le son (`ffmpeg -i final.mp4 -af ebur128 -f null -` : environ −14 LUFS).
2. Lance le contrôleur indépendant (`CLAUDE.md`) sur `final.mp4` avec `regles/controles.md`. Corrige chaque ❌, refais le rendu et le mixage, et repasse-le seulement sur ce qui a changé. Le contrôle prend quelques minutes : dis-le à la personne avant de le lancer.
3. Montre la planche du rendu et donne le chemin de `final.mp4`. Dis clairement ce qui n’a pas été vérifié, à commencer par le son, que tu n’as pas écouté. Attends ses retours.

## 5. Les retours

La personne parle comme à un monteur : « moins de bruitages », « coupe à 11 s », « le titre plus gros », « enlève le plein écran ». Modifie `plan.json` puis la composition, refais le rendu, et repasse le contrôleur sur ce qui a changé. Ne publie jamais rien.

Si un retour vaut pour toutes ses vidéos (« toujours moins de bruitages », « jamais de plein écran »), propose de l’écrire dans la fiche du style utilisé (`ma-marque/styles/<nom>.md`, façon de monter), `ma-marque/brand.md` (couleurs, polices) ou `ma-marque/regles.md`, montre la ligne exacte, et écris-la après son accord.
