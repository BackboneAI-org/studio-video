# Animations réutilisables

`motion.js` regroupe des animations prêtes à l’emploi. `prepare.mjs` le copie dans `public/` de chaque montage, et le modèle le charge après `vendor/gsap.min.js`. Ensuite :

```js
const tl = gsap.timeline({ paused: true });
const m = Motion(tl);
m.pop("#card", 4.3, { y: 60 });
```

| Fonction | Ce qu'elle fait | Exemple |
|---|---|---|
| `pop(sel, t, from, durée)` | Apparition avec un léger rebond | cascade des icônes d'applis, carte « Outil gratuit » |
| `draw(path, t, durée)` | Trace un trait SVG, invisible avant son départ | flèches de parcours, liens entre tables |
| `strike(étiquettes, t)` | Barre des étiquettes d'un trait tracé à la main, couleur d'accent | « /mois » barrés |
| `flip(carte, recto, verso, t)` | Retourne une carte (recto caché, verso affiché) | avis à une étoile qui deviennent des corrections |
| `type(sel, texte, t)` | Tape un texte caractère par caractère | commande dans le terminal Claude Code |
| `letters(sel, t)` | Mot-clé lettre par lettre, puis un petit tassement | un mot-clé à retenir |
| `hub(logo, liens, cartes, t, ordre)` | Logo central, liens pointillés qui se tracent, cartes qui s'allument dans la couleur d'accent | les 11 skills autour de Claude |
| `phone(type, style)`, `fill(tel, t)`, `filled(tel)` | Écrans filaires d'une appli générique, remplis tuile par tuile | ingénierie inverse, reconstruction |
| `check(sel, t)`, `bug(sel, t)`, `gauge(barre, pourcentage, t, durée)` | Coche (couleur de validation), bug (couleur d'accent) qui clignote, jauge qui monte à 100 % | tests |

Les couleurs restent celles de la marque : la couleur d’accent pour souligner, la couleur de validation seulement pour une validation.
