# NOTICE — third-party assets, inspiration & fan-project boundary

`PASSLIFE // 02 — TANYA · 特别干员终端` is an independent, **non-commercial fan-made personal portfolio** for GitHub user **@passlife02**. It is not affiliated with, sponsored by, endorsed by, or officially connected to:

- Shanghai Hypergryph Network Technology Co., Ltd. (上海鹰角网络科技有限公司), the rights holders of *Arknights / 明日方舟*, *Arknights: Endfield / 明日方舟：终末地* and related properties;
- the rights holders of *Youjo Senki / 谭雅战记 / The Saga of Tanya the Evil* — **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**;
- any referenced open-source project, website or video creator.

## Third-party visual assets actually shipped (only one group)

As of **v5**, the only third-party character artwork shipped in this repository consists of official promotional/character images downloaded on 2026-12-26 from the official TV anime site:

| Local file | Source page & URL | Original / treatment | Use in site |
| --- | --- | --- | --- |
| `assets/img/tanya-main.webp` | Homepage <https://youjo-senki.jp/tv/> → <https://youjo-senki.jp/tv/images/top3/main.png> | 711×853 `main.png` re-encoded to WebP (same image content) | Full-screen boot gate + hero character card |
| `assets/img/tanya-full.png` | Character page <https://youjo-senki.jp/tv/character/> → <https://youjo-senki.jp/tv/assets/character/c1l.png> | 350×650 official transparent full-body illustration, unmodified | “特别干员” full-body portrait |
| `assets/img/tanya-face-calm.png`, `tanya-face-side.png`, `tanya-face-shock.png`, `tanya-face-grin.png` | Same character page → <https://youjo-senki.jp/tv/assets/character/c1r.png> | Cropped from the four expression heads in the official 350×650 transparent sheet; transparent canvas kept | “表情演算 / 04 FACES” matrix |

**Copyright: © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会.** These images remain the property of their respective rights holders. They are included only for this personal, non-commercial fan exhibition, are **not** covered by the MIT License of this repository, and should not be reused commercially or presented as licensed/official merchandise. No official affiliation, sponsorship or endorsement is claimed.

No other third-party anime, game, film or website artwork is deliberately shipped. In particular, **no official *Arknights* / *Endfield* characters, logos, UI screenshots, game icons, music, voice lines, models or textures are used**. The *Arknights*-like effect comes from re-authored layout, typography, color roles, original CSS/SVG/Canvas graphics and original code.

## Original work (MIT)

Unless noted above, the following are original work created for this repository under the MIT License in [LICENSE](LICENSE):

- `index.html` — the v5 six-chapter structure (中枢 / 特别干员 / 作战记录 / 技术智网 / 能力模块 / 联络终端), boot gate markup, folio modal markup, mobile menu, and `#linkVeil` PRTS external-link deployment overlay.
- `assets/css/ark.css` — complete v5 visual system: ink / gold / cyan / bone palette; Barlow Condensed + Saira + JetBrains Mono + Noto Sans SC typography; slanted colour fields, operator dossier, 3D cover-flow deck, canvas neural frame, light paper capability & contact sections, mobile drawer, full-screen folio, link veil, reduced-motion rules.
- `assets/js/ark.js` — all v5 behaviour: Tanya boot progress, scroll tracker & active nav, mobile menu focus management, 3D records deck (buttons / keyboard / drag / swipe), neural topology canvas & node panel, folio modal, clipboard copy, WebAudio soundscape, spark cursor, external link gate with progress/states/cancel/cleanup.
- `assets/js/content.js` — the owner's own portfolio dataset (7 featured projects, 13 archive repositories, five capability modules, channel states, profile/statistics), written for this site.
- `assets/js/art.js` — original vector artworks for the seven featured projects plus the generic `archive` drawing (created for this project; carried forward as original project artwork and re-coloured for v5).
- `assets/img/avatar.png` — the public GitHub identicon of account `passlife02` (fetched from `https://avatars.githubusercontent.com/u/180282619?v=4`); used for the owner's own identity card only.
- `assets/img/favicon.svg`, `assets/img/og-cover.png` (crop of this project's `docs/screenshots/hero.png`), `scripts/verify.mjs`, `scripts/subset-fonts.mjs`, `scripts/noto-sans-sc-900.chars.txt`, all documentation and `docs/screenshots/*`.
- Copy, chapter names, Chinese slogans such as “把想法，锻造成能运行的兵器。” / “我不是在战斗，我是在计算生存的最优解。”, fan dossier framing, “PRTS // EXTERNAL LINK GATE / DEPLOYING LINK” transition and all interface microcopy are original pastiche written for this personal fan project; they are not official game/anime lines.

Earlier v1–v4 implementations and assets (original observatory, topographic texture, citadel, `style.css`, `overdrive.css`, `field.css`, `ashfront.css`, `app.js`, `atlas.js`, `ashfront.js`, `warroom.js`, etc.) were made for this repository and have been removed from the current tree; they remain only in git history.

## Research & inspiration (no files shipped)

### v5 — Arknights-dominant operator terminal × Tanya the Evil as the guest operator

The owner explicitly rejected the previous “dark line-art gothic citadel” direction: the goal is not to draw Tanya's architecture with lines, but to use **Arknights-like experimental interface art as the dominant structure**, with **actual Tanya: The Saga of Tanya the Evil imagery as part of the assets**, an immersive loading screen, stronger layout and more tangible 3D/visual impact. v5 follows that direction.

Seven Douyin links supplied by the owner during the redesign were investigated. Anonymous fetching hit login / verification shells or returned content unrelated to the saved IDs, so none of those videos could be viewed directly here; the site does not claim to reproduce any specific video or scene. The redesign distilled general mechanisms described for those references and checked them against the live site quality bar:

- cinematic full-screen gate before entering the actual content;
- chapter-to-chapter atmosphere shifts instead of one endless card grid;
- cover-flow / rotating 3D decks for project archives;
- constellation / orbit / node-link views for a body of work;
- character-file (operator) presentation with rarity, role, stats and expressive portraits;
- cursor star-dust, tilt-on-pointer, progress/scanning motifs, tailored mobile chapter menu.

### Open-source / live references studied across passes

Only design principles and a quality bar were taken; no code, models, textures, screenshots or media from these projects were copied:

- [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) — light industrial landscape, bespoke project objects, choreographed chapters (live: <https://yhmx6.github.io/YHMX/>).
- [Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels) — serif/technical editorial system, interactive narrative and node exploration.
- [reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) and [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI) — permission gate, archive pacing, 3D/glass material and sound design studies.
- [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) — industrial terminal typography/tokens research. Its single bundled `Saira-var.woff2` is distributed under SIL OFL 1.1 and is retained here only as a font under `Saira-OFL.txt`; no skill code, templates or non-font assets are included.
- [YunYouJun/ak-ui](https://github.com/YunYouJun/ak-ui) / [ak-ui design language](https://ak-ui.yyj.moe/guide/design-language) — functional color roles, information hierarchy and restrained motion research.
- [mooncellwiki/prts-design](https://github.com/mooncellwiki/prts-design) and [FlowerTerminal](https://flowersink.com/blog/blog-detail/82) — earlier background on industrial terminal / personal homepage structures.
- Public Bilibili demo videos studied in earlier passes (no frames, UI screenshots, audio or code included): [BV1svUAzdEYC](https://www.bilibili.com/video/BV1svUAzdEYC), [BV1jwnM6iEsH](https://www.bilibili.com/video/BV1jwnM6iEsH), [BV1wZpZ6FEnQ](https://www.bilibili.com/video/BV1wZpZ6FEnQ), [BV1jHNGzsEA7](https://www.bilibili.com/video/BV1jHNGzsEA7), [BV1JUJk6uE8G](https://www.bilibili.com/video/BV1JUJk6uE8G), [BV1WFkwBJEhR](https://www.bilibili.com/video/BV1WFkwBJEhR), [BV1YF411F71B](https://www.bilibili.com/video/BV1YF411F71B), [BV1wvPdewEr7](https://www.bilibili.com/video/BV1wvPdewEr7).

The boot scan, PRTS-style deployment gate, records deck, neural canvas, operator file layout, paper dossier content and all slogans are original implementations of general ideas; they are not traced from any referenced site.

## Names, properties and runtime hygiene

- *Arknights*, *明日方舟*, *Arknights: Endfield*, *明日方舟：终末地* and associated logos/characters are trademarks / copyrighted works of their respective rights holders. This site uses none of their official visual assets.
- *Youjo Senki / 谭雅战记* names, characters and official images belong to their respective rights holders; see the asset table above for the exact three official source images and the required copyright notice **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**.
- Project names, descriptions and source links in `content.js` describe the owner's own public repositories at `github.com/passlife02`; snapshot date **2026-12-26** (20 project repositories, excluding the portfolio repo itself).
- No analytics, trackers, ads, CDN scripts, remote fonts or remote images are loaded at runtime. All requests are same-origin static files. Ambient sound is synthesised locally by WebAudio; no audio file is shipped. Cursor sparks and scan noise are procedural.

## Contact channels

Public searches did not confirm accounts named `passlife02` on WeChat, QQ, Douyin or Bilibili. Those four cards are truthfully rendered as non-clickable diagonally-hatched “待绑定” placeholders — no invented handles, IDs, QR codes or URLs. Only GitHub and this website are `linked`.

To add a verified account, edit `channels` in `assets/js/content.js`: fill the real `url` and set `state: 'linked'`. The card becomes an external link and automatically passes through the PRTS link gate. No HTML/CSS change is required.

## Fonts

All fonts are self-hosted under `assets/fonts/` and loaded only via `fonts.css` (**9 active faces**):

| Family | Bundled files / form | Source / copyright | License file |
| --- | --- | --- | --- |
| Barlow Condensed | 500 / 600 / 700 / 800 Latin WOFF2 | [Google Fonts / Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) — The Barlow Project Authors | [`assets/fonts/OFL-barlow-condensed.txt`](assets/fonts/OFL-barlow-condensed.txt) |
| Saira | variable `wght 400–800`, `wdth 100–125%`, `saira-var.woff2` (32.6 KB) | `Saira-var.woff2` bundled in [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) — Copyright 2020 The Saira Project Authors | [`assets/fonts/Saira-OFL.txt`](assets/fonts/Saira-OFL.txt) |
| JetBrains Mono | 400 / 500 / 700 Latin WOFF2 | [Google Fonts / JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — The JetBrains Mono Project Authors | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |
| Noto Sans SC | 900, site-specific character subset `noto-sans-sc-900.woff2` | [Google Fonts / Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC) — official variable font from [google/fonts](https://github.com/google/fonts/tree/main/ofl/notosanssc), instanced at `wght=900` and subset with fontTools | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |

**Subsetting note.** `scripts/subset-fonts.mjs` collects characters from `index.html`, `assets/js/content.js`, `assets/js/art.js` and `assets/js/ark.js`, writes `scripts/noto-sans-sc-900.chars.txt`, downloads the official variable TTF to a temp directory when needed, pins `wght=900` and rebuilds `assets/fonts/noto-sans-sc-900.woff2` with `--flavor=woff2`. Python `fonttools` + `brotli` are build-time tools only, not runtime dependencies. Chinese body text falls back to the system CJK sans stack; display headings use the embedded 900 subset.

## Content snapshot & contact

Portfolio facts were checked against the public GitHub account **passlife02** on **2026-12-26** (20 project repositories excluding this site). To update: edit `assets/js/content.js`; if display copy changes, rebuild the Noto subset; then run `node scripts/verify.mjs` (and `--shots docs/screenshots` before release). The site itself is static and has no backend, cookies, analytics or tracking.
