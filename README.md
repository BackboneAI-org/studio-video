# Studio vidéo

Donne une vidéo à Claude, il te rend un Reel monté : les silences coupés, les sous-titres, des effets visuels à tes couleurs et des bruitages. Tu regardes, tu corriges comme avec un monteur, et rien n’est publié sans toi.

Il tourne dans **Claude Code**, l’onglet **Code** de l’application Claude sur ton ordinateur (Mac ou Windows).

## Installer (une seule fois)

1. Ouvre l’application Claude, onglet **Code**.
2. Choisis un dossier où ranger le studio (par exemple `Documents`), puis écris :
   > Installe le studio vidéo depuis https://github.com/BackboneAI-org/studio-video, puis suis les instructions de son skill « installer-le-studio » pour vérifier que tout marche.
3. Claude télécharge le studio, installe ce qui manque et te dit quand c’est prêt. Il peut te demander d’accepter une installation : lis ce qu’il propose avant de dire oui. La première fois, compte quelques minutes : il télécharge aussi la transcription (environ 500 Mo).
4. **Ensuite, ouvre toujours le studio lui-même** : nouvelle conversation dans l’onglet Code, dossier `studio-video`. C’est là que Claude trouve les règles et les skills du studio.

## Configurer ta marque (une seule fois)

Dans le dossier du studio, demande :
- « Configure ma marque » : tes couleurs, tes polices et ton logo, repris de ton site ou de ta charte ;
- « Configure mes règles » : ce qui ne doit jamais apparaître, les noms à bien écrire, ton appel à l’action ;
- « Configure mes outils » : tes réseaux, et d’où viennent tes vidéos.

Sans configuration, le studio utilise une marque démo, pour essayer.

## Monter une vidéo

> Monte cette vidéo en Reel : [glisse ta vidéo ici]

Claude prépare la vidéo et te propose son plan de montage. Avant de fabriquer quoi que ce soit, il te montre une planche (une image de chaque effet) puis un échantillon des 5 premières secondes : tu valides le style sur quelques secondes, pas sur une vidéo entière. Ensuite viennent le rendu complet et tes retours, comme à un monteur : « moins de bruitages », « coupe à 11 s », « le titre plus gros ». La vidéo finie est `final.mp4`, dans `videos/`.

## Tes styles de montage

Une vidéo dont tu aimes le montage ? Donne-la à Claude :
> Inspire-toi du montage de cette vidéo : [glisse la vidéo ici]

Il la découpe en images, mesure son rythme, regarde ses sous-titres, ses titres animés et ses mises en page, puis t’écrit une fiche de style. Il reprend la façon de monter, jamais les images, les textes, la musique ou le logo de l’autre créateur ; tes couleurs restent les tiennes.

Tu peux garder plusieurs styles et en choisir un par défaut. « Monte cette vidéo » prend ton style par défaut ; « monte-la avec le style cartes-animees » prend celui-là. La marque démo en a deux pour essayer : `sobre` et `cartes-animees`.

## Les vidéos possibles

| Ta vidéo | Prêt ? |
|---|---|
| Face caméra, au téléphone ou avec un outil d’enregistrement (Tella, Loom…) | Oui |
| Déjà montée avec un autre outil | Oui, sans test réel pour l’instant |
| Sans visage (une visite, un produit, un écran) | Pas encore |

## Ce qui reste sur ton ordinateur

Tes vidéos, ta marque (`ma-marque/`) et tes montages (`videos/`) restent en fichiers sur ton ordinateur et ne sont envoyés nulle part par le studio. Pour monter, Claude regarde des images de ta vidéo et lit son texte, comme dans n’importe quelle conversation avec Claude : ne lui donne pas une vidéo que tu ne lui confierais pas. Une mise à jour du studio ne touche pas à ces dossiers.

## Comment c’est fait

- [HyperFrames](https://github.com/heygen-com/hyperframes) (Apache-2.0) fabrique la vidéo image par image à partir de HTML, et transcrit la voix avec Whisper.
- ffmpeg coupe, mixe et encode.
- Les bruitages viennent d’[earshot](https://github.com/Leonxlnx/earshot) (MIT).
- Le studio sépare la décision (le plan de montage) des outils qui l’exécutent : voir `system/moteurs/`.

## Licence

Le studio est sous licence [PolyForm Noncommercial 1.0.0](LICENSE.md) : tu peux l’utiliser, le modifier et le partager gratuitement pour un usage **non commercial** (usage personnel, études, associations).

**Tout usage commercial demande une autorisation écrite de BackboneAI.**
