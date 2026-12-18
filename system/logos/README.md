# Logos des marques tierces

Les logos des outils cités dans les vidéos. `prepare.mjs` les copie tous dans `public/logos/` de chaque vidéo : `<img src="logos/notion.svg">`.

Les logos et les marques appartiennent à leurs propriétaires. Ils servent seulement à désigner l’outil cité dans la vidéo, sans suggérer de partenariat. Licences : `LICENSE-lobe-icons.txt` et `../../THIRD_PARTY_NOTICES.md`.

## Règle

- Toujours le logo officiel et sa couleur officielle. Ne jamais redessiner un logo, ne jamais en changer la couleur.
- Un logo manque : le prendre aux mêmes sources et le déposer dans `public/logos/` de la vidéo. Après le montage, proposer à la personne de l'ajouter ici pour les prochaines vidéos (et compléter le tableau). Introuvable ou incertain : une carte de texte, jamais un logo dessiné de mémoire.
- Une icône d'appli se montre comme sur un téléphone : une tuile arrondie à la couleur de la marque, avec le symbole en blanc, ou en noir quand la couleur de la marque est claire.
- Les variantes `-w` (blanc) et `-k` (noir) sont le fichier d'origine avec `fill="#FFFFFF"` ou `fill="#000000"` ajouté à la balise `<svg>` :

  ```bash
  sed 's/<svg /<svg fill="#FFFFFF" /' notion.svg > notion-w.svg
  ```

## Sources

- **Simple Icons 13.21.0**, licence CC0. Le symbole est d'une seule couleur, et la couleur officielle de chaque marque est donnée dans `_data/simple-icons.json`.
  - `https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/icons/<nom>.svg`
  - `https://cdn.jsdelivr.net/npm/simple-icons@13.21.0/_data/simple-icons.json`
- **Lobe Icons**, paquet `@lobehub/icons-static-svg@1.40.0`, licence MIT : les logos des IA, en couleurs (`-color`).
  - `https://unpkg.com/@lobehub/icons-static-svg@1.40.0/icons/<nom>.svg`


## Liste

| Fichier | Marque | Couleur | Source |
|---|---|---|---|
| `calendly.svg`, `calendly-w.svg` | Calendly | `#006BFF` | Simple Icons |
| `canva.svg`, `canva-w.svg` | Canva | `#00C4CC` | Simple Icons |
| `facebook.svg`, `facebook-w.svg` | Facebook | `#0866FF` | Simple Icons |
| `hubspot.svg`, `hubspot-w.svg` | HubSpot | `#FF7A59` | Simple Icons |
| `instagram.svg`, `instagram-w.svg` | Instagram | `#FF0069` (Simple Icons 13.21 ; l’ancien `#E4405F` est périmé) | Simple Icons |
| `mailchimp.svg`, `mailchimp-k.svg` | Mailchimp | `#FFE01B` | Simple Icons |
| `notion.svg`, `notion-k.svg` | Notion | `#000000` (tuile blanche) | Simple Icons |
| `tiktok.svg`, `tiktok-w.svg` | TikTok | `#000000` | Simple Icons |
| `typeform.svg`, `typeform-w.svg` | Typeform | `#262627` | Simple Icons |
| `whatsapp.svg`, `whatsapp-w.svg` | WhatsApp | `#25D366` | Simple Icons |
| `youtube.svg`, `youtube-w.svg`, `youtube-r.svg` | YouTube | `#FF0000` (`-r` : le fichier d’origine avec `fill="#FF0000"`) | Simple Icons |
| `youtubeshorts.svg`, `youtubeshorts-w.svg`, `youtubeshorts-r.svg` | YouTube Shorts | `#FF0000` (`-r` en rouge : le triangle reste découpé, il prend la couleur du fond) | Simple Icons |
| `claude-color.svg` | Claude, Claude Code | `#D97757` | Lobe Icons |
| `chatglm-color.svg`, `zhipu-color.svg` | GLM (Zhipu) | couleurs du fichier | Lobe Icons |
| `deepseek-color.svg` | DeepSeek | couleurs du fichier | Lobe Icons |
| `gemini-color.svg` | Gemini | couleurs du fichier | Lobe Icons |
| `kimi-color.svg`, `kimi.svg`, `moonshot.svg` | Kimi (Moonshot AI) | couleurs du fichier | Lobe Icons |
| `microsoft-color.svg` | Microsoft (les quatre carrés ; le fichier Lobe porte le titre « Azure ») | couleurs du fichier | Lobe Icons |
| `mistral-color.svg` | Mistral | couleurs du fichier | Lobe Icons |
| `qwen-color.svg` | Qwen | couleurs du fichier | Lobe Icons |
| `firecrawl-color.svg` | Firecrawl (la flamme) | `#FA5D19` (couleur de firecrawl.dev, 6 déc. 2026) | Lobe Icons 1.107.0, couleur remplacée par celle du site |
| `playwright-color.svg` | Playwright (les deux masques) | couleurs du fichier | site officiel, `playwright.dev/img/playwright-logo.svg` |
| `composio.svg`, `composio-w.svg` | Composio (symbole) | noir, blanc | site officiel, `composio.dev/logos/` |
| `composio-wordmark-w.svg` | Composio (symbole et nom) | blanc | site officiel, `composio.dev/logos/composio-full-white.svg` |

Les fichiers Lobe Icons sans `-color` utilisent `currentColor` : ils prennent la couleur du texte autour.
| `cloudflare.svg` | Cloudflare | `#F38020` (symbole d’une couleur) ; `cloudflare-color.svg` : nuage officiel en couleurs | Simple Icons / Lobe Icons 1.40.0 |
| `anthropic.svg`, `anthropic-k.svg`, `anthropic-w.svg` | Anthropic | `#191919` | Simple Icons |
| `gmail.svg`, `gmail-w.svg` | Gmail | `#EA4335` (tuile rouge, symbole blanc) | Simple Icons |
| `googlecalendar.svg`, `googlecalendar-w.svg` | Google Agenda | `#4285F4` (tuile bleue, symbole blanc) | Simple Icons |
| `windows.svg` | Windows | `#0078D4` | Wikimedia Commons, « Windows logo - 2021.svg » (logo officiel Microsoft) |
| `codex-color.svg` | Codex (OpenAI) | couleurs du fichier | Lobe Icons 1.107.0 |
| `antigravity-color.svg` | Google Antigravity | couleurs du fichier | Lobe Icons 1.107.0 |
| `cursor.svg`, `cursor-w.svg` | Cursor | `#000000` | Lobe Icons 1.107.0 |
