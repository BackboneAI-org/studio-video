# Contrôles avant de montrer une planche ou un rendu

La seule liste de contrôles du studio. Le contrôleur indépendant la passe point par point (voir `CLAUDE.md`), puis celui qui a monté corrige. Chaque point se vérifie sur les images ou les fichiers, jamais de mémoire.

## Sur la planche des effets

1. **Interface Claude** (s'il y en a une) : comparée côte à côte à une capture officielle, selon `regles/interface-claude.md`.
2. **Chiffres et textes** : aucun chiffre à l'écran ne dépasse ce qui est dit ; rien de ce que le brief ou la charte interdit (voir `regles.md` de la marque, et jamais de promesse de revenus).
3. **Sous-titres** : identiques à ce qui est dit, noms propres corrigés, deux à trois mots (un mot seul seulement pour un mot fort), jamais sur le visage.
4. **Placement** : rien d'important dans les zones cachées des réseaux choisis (`regles/montage.md`, Placement).
5. **Cadrage** : même taille de visage sur tous les plans, jamais de bande ni de remplissage sur les côtés (`regles/sources.md`).
5 bis. **Style** : le style noté dans `plan.json` → `style` ; les mises en page, l'accroche, les sous-titres et les effets signature suivent sa fiche (`styles/` de la marque), dont les proportions passent avant les repères généraux de `regles/montage.md`.
6. **Logos** : officiels, dans leur couleur.

## Sur le rendu

7. **Début et fin** : aucun mot coupé au début ou à la fin d'une phrase par une coupe (sinon, le signaler) ; l'appel à l'action se termine avec au moins 1 s après le dernier mot, et la personne ne se lève jamais dans l'image.
8. **Aucun blanc** entre les clips : `prepare.mjs` a coupé les silences avec les réglages par défaut, en un seul passage.
9. **Zones de sécurité** : `node system/tools/check-safe-zones.mjs videos/<dossier> <réseaux>` lancé avec les réseaux choisis ; l'accroche et l'appel à l'action n'y restent jamais.
10. **Appel à l'action possible** sur chaque réseau choisi (YouTube n'a pas de messages privés).
11. **Images et son** : images du MP4 final regardées, niveaux sonores mesurés. Dire clairement que le son n'a pas été écouté.

## Ce que rend le contrôleur

Un tableau : point, ✅ ou ❌, preuve en quelques mots (image, seconde, fichier). Un seul ❌ et la planche ou le rendu ne part pas chez la personne avant correction.
