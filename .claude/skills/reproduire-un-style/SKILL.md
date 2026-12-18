---
name: reproduire-un-style
description: "Étudie une à trois vidéos d’inspiration (Reels, TikTok, vidéos qu’elle aime) et en tire une fiche de style (ma-marque/styles/<nom>.md), à garder à côté des autres ou à choisir comme style par défaut, que monter-une-video suit ensuite : rythme, accroche, sous-titres, titres animés, zooms, mises en page, effets. Reprend la façon de monter, jamais le contenu de l’autre créateur. À utiliser quand elle dit « monte comme cette vidéo », « je veux ce style », « inspire-toi de ce Reel », « reproduis ce montage », « ajoute un style », ou glisse une vidéo d’exemple."
---

# Reproduire un style de montage

Lis d’abord `CLAUDE.md`. Une seule question à la fois, en français simple.

On reprend **la façon de monter** (rythme, mises en page, animations, sous-titres), jamais **ce qui appartient à l’autre** : ni ses images, ni sa musique, ni ses textes, ni son logo, ni son visage. Les couleurs et les polices restent celles de la marque de la personne (`ma-marque/brand.md`) : la fiche dit *où* et *comment* les utiliser.

## 1. Recevoir les vidéos

> « Glisse-moi une à trois vidéos dont tu aimes le montage (le fichier, pas un lien). Dis-moi ce qui te plaît le plus dedans, si tu le sais. »

Un fichier seulement : télécharger la vidéo d’un autre créateur pose une question de droits, c’est à la personne de l’avoir. Plusieurs vidéos du même créateur donnent un style plus sûr qu’une seule.

## 2. Mesurer

Pour chaque vidéo : `node system/tools/analyse-reference.mjs "<vidéo>" references/<nom-court>`

Ce que l’outil mesure (`mesures.json`) : le format, les changements d’image francs (coupe, jump cut, carte qui apparaît d’un coup) et animés (transition, grosse animation) avec leurs secondes, le temps moyen entre deux changements francs, le débit de parole, les pauses gardées entre les mots. Ce sont des **estimations** : l’outil ne sait pas si un changement franc est une coupe sur le visage ou une carte qui apparaît, et il rate parfois un logo qui s’affiche. Le rythme de la fiche se compte sur `planches-changements/`, pas sur les chiffres seuls.

## 3. Regarder

Regarde toutes les planches, dans cet ordre (chaque dossier a `images.md` avec la seconde de chaque image) :

1. `planches-accroche/` (4 images par seconde sur les 3 premières secondes) : ce qu’on voit avant le premier mot, le texte d’accroche, sa taille et sa place, le premier zoom ou la première coupe.
2. `planches-changements/` (une image juste après chaque changement) : ce que chaque changement apporte. C’est la planche la plus utile : chaque mise en page, chaque effet y apparaît.
3. `planches-video/` (une image par seconde) : ce qui reste à l’écran entre les changements.

Note ce que tu **vois**, avec la seconde. Si un détail ne se voit pas sur une image fixe (vitesse d’une animation, rebond d’un mot), regarde des images rapprochées avec `ffmpeg -ss <s> -i <vidéo> -vf fps=12,scale=360:-2,tile=6x1 -frames:v 1 <fichier>.jpg` (six images en une demi-seconde).

## 4. Écrire la fiche

Remplis le modèle `system/modeles/style.md` dans la conversation (pas encore dans un fichier), section par section, sans en ajouter ni en retirer : toutes les fiches ont la même forme, c’est ce qui permet de passer de l’une à l’autre. Chaque ligne s’appuie sur une mesure ou une seconde vue ; ce qui ne se voit pas s’écrit « non vu ».

Montre la fiche et demande : « C’est bien ce style-là que tu veux ? Qu’est-ce que j’enlève ou que je change ? ». Puis, une question à la fois :
1. Son nom : propose-en un court, en minuscules avec des tirets, qui dit ce qu’on voit (« cartes-animees », « face-cam-punchy »), pas le nom du créateur.
2. Si elle veut en faire son style par défaut, celui de tous ses montages, ou le garder pour quand elle le demande.

Écris `ma-marque/styles/<nom>.md` et ajoute sa ligne au tableau de `ma-marque/styles/index.md` ; s’il devient le style par défaut, change la ligne « Par défaut : ». Si `ma-marque/` n’existe pas, propose d’abord `configurer-ma-marque`. Un style du même nom existe déjà : montre ce qui change et demande avant de remplacer.

## 5. L’essai

Propose un essai sur une de ses vidéos avec `monter-une-video` et ce style : la planche du plan, puis l’échantillon des 5 premières secondes, à comparer côte à côte avec la vidéo d’inspiration :

`ffmpeg -t 5 -i "<vidéo d’inspiration>" -t 5 -i videos/<dossier>/echantillon.mp4 -filter_complex "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[a][b]hstack[v]" -map "[v]" -map "1:a?" videos/<dossier>/comparaison-accroche.mp4`

Montre la comparaison et dis, point par point de la fiche, ce qui est repris et ce qui ne l’est pas (par exemple un recadrage entre deux plans : le studio garde la même taille de visage).

Dis clairement ce qui a été vérifié (les images) et ce qui ne l’a pas été (le son n’est ni analysé ni écouté).
