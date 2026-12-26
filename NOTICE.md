# NOTICE

`PASSLIFE//02` is an independent, non-commercial personal portfolio for GitHub user **@passlife02**. It is not affiliated with, sponsored by, or endorsed by Hypergryph (上海鹰角网络科技有限公司) or any referenced open-source project. The references below describe research and inspiration only; no third-party screenshots, artwork, logos, characters, music, or source code are shipped here unless explicitly listed under a compatible license.

## Original work

The following are original work created for this repository and released under the MIT License in [LICENSE](LICENSE):

- All page copy, information architecture, HTML, CSS and JavaScript (including `scripts/verify.mjs`, `scripts/make-topo.mjs`, and `assets/js/atlas.js`).
- The field emblem, the observatory / signal-mast / sky-rail vector illustration (`assets/img/field-station.svg`), the procedural topographic texture (`assets/img/topo-light.svg`), all seven project illustrations in `assets/js/art.js`, plus icons, barcodes and decorative SVG/CSS shapes.
- The layout system, motion parameters, FLIP modal implementation, cursor star-dust implementation, Field Atlas interaction and contact channel console in this codebase.

The public GitHub identicon in `assets/img/avatar.png` belongs to the account `passlife02` and was fetched from `https://avatars.githubusercontent.com/u/180282619?v=4`. Project names and short original summaries in `assets/js/content.js` describe the account's own public repositories; their respective READMEs were checked on 2026-12-26.

## Design research

The page went through three visual passes. Each was developed from publicly visible design material and general graphic-design principles.

### Pass 1 — industrial terminal

- [ak-ui design language](https://ak-ui.yyj.moe/guide/design-language) and [design tokens](https://ak-ui.yyj.moe/guide/tokens) by YunYouJun. Read for principles (functional color, asymmetry, typographic hierarchy); no source code, token file or showcase imagery was copied.
- [《我做了一个工业终端风个人主页》](https://flowersink.com/blog/blog-detail/82) by 花墨 / FlowerTerminal. Read for the relationship between terminal framing, restrained motion and personal storytelling; no layout, code, copy or images were copied.
- [PRTS Design](https://github.com/mooncellwiki/prts-design) and general public discussions of tactical-HUD visual patterns. Background research only.
- Two Douyin links supplied as informal references were login-gated at research time (empty bodies or anti-bot shells); no content from those pages was saved or used. No third-party screenshots are shipped in this repository.
- The cursor star-dust trail and card FLIP zoom modal were parameterized from two entries in the local UI design knowledge base ("粒子光标拖尾", "卡片放大弹窗") and re-authored for this site's palette, timing and accessibility rules. No demo source was copied verbatim.

### Pass 2 — OVERDRIVE 02

- A self-directed pass inside this repository: red / acid-yellow / black tactical-poster typography, slanted red slabs, hazard stripes, cut corners, hard offset shadows, oversized outlined ghost lettering and palette-inverted hover rows. It remains the visual language of the dark works gallery and archive index.

### Pass 3 — LIGHTFIELD ARCHIVE

For the light topographic archive, original vector hero, Field Atlas map and contact channel console, eight public Bilibili demonstrations and their associated open-source projects were examined for design principles and as a quality bar:

- [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) — light contour terrain, Swiss-grid restraint, heavy display type, morphing rectangle controls, mixed polarity, four preset skins. The repository is published under PolyForm Noncommercial 1.0.0; only publicly documented design principles were studied, no code, stylesheets, demo markup, images or copy were copied. Its single bundled Saira variable font file is distributed under SIL OFL 1.1 and is included here under that font license with `Saira-OFL.txt`; see Fonts below.
- [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) — light surveying-map hero, huge black type, custom industrial scene and yellow signal colour. Visual research only; no artwork, 3D models, textures, code or assets were copied.
- [Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels) — chapter-based interactive archive narrative, pastel technical diagram language and route nodes. Visual research only; no code, SVG paths or assets were copied.
- [reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) and [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI) — analysis-OS permission framing, full-viewport chapters and exhibit-style archive presentation. The live site of the former did not resolve during research and the latter was still on its loading screen when captured; no code, models, textures, fonts, characters or media were copied.
- Related public video demonstrations on Bilibili (used as visual research only): [BV1svUAzdEYC](https://www.bilibili.com/video/BV1svUAzdEYC), [BV1jwnM6iEsH](https://www.bilibili.com/video/BV1jwnM6iEsH), [BV1wZpZ6FEnQ](https://www.bilibili.com/video/BV1wZpZ6FEnQ), [BV1jHNGzsEA7](https://www.bilibili.com/video/BV1jHNGzsEA7), [BV1JUJk6uE8G](https://www.bilibili.com/video/BV1JUJk6uE8G), [BV1WFkwBJEhR](https://www.bilibili.com/video/BV1WFkwBJEhR), [BV1YF411F71B](https://www.bilibili.com/video/BV1YF411F71B), [BV1wvPdewEr7](https://www.bilibili.com/video/BV1wvPdewEr7). Titles/authors and frames were consulted for analysis only; no frames, artwork, UI screenshots, logos or audio are included.

The final page's copy, topography calculations, observatory illustration, map coordinates, project diagrams and interactions were newly written for this repository. "Arknights-like" or "Hypergryph flavour" in the project history names a broad industrial-archive genre; it does not imply any affiliation or endorsement.

## Names and third-party properties

- **明日方舟 / Arknights**, **明日方舟：终末地 / Arknights: Endfield** and all related names, characters, logos and visual assets are the property of Shanghai Hypergryph Network Technology Co., Ltd. (鹰角网络). This project contains none of their game assets, audio, logos, UI screenshots or character artwork.
- The project names and descriptions in the portfolio belong to their respective authors; only factual metadata and short original summaries are presented.
- No third-party analytics, trackers, ads, CDN scripts, remote fonts, remote images or cookies are used at runtime. Fonts, images and scripts are same-origin static files.

## Contact channels

Public searches during research did not confirm accounts for `passlife02` on WeChat, QQ, Douyin or Bilibili. Those four entries in the channel console are therefore deliberately rendered as non-clickable "待绑定" placeholders, not links. Only GitHub and this website are marked as linked. If the owner later supplies a verified URL, setting that entry's `url` and changing its `state` to `'linked'` in `assets/js/content.js` switches it to a normal external link with `target="_blank"` and `rel="noopener noreferrer"`.

## Fonts

All bundled WOFF2 files are self-hosted for offline reliability. Each family is distributed under the **SIL Open Font License, Version 1.1**; full copyright notices and license bodies are in the repository.

| Family | Bundled weights / subset | Source | License file |
| --- | --- | --- | --- |
| Saira | variable, `wght` 400–800, `wdth` 100–125, Latin, 32.6 KB | `Saira-var.woff2` as bundled in [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill); Copyright 2020 The Saira Project Authors (https://github.com/Omnibus-Type/Saira) | [`assets/fonts/Saira-OFL.txt`](assets/fonts/Saira-OFL.txt) |
| Barlow Condensed | 700, 800 (Latin subset) | [Google Fonts / The Barlow Project Authors](https://fonts.google.com/specimen/Barlow+Condensed) | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |
| JetBrains Mono | 400, 500, 700 (Latin subset) | [Google Fonts / The JetBrains Mono Project Authors](https://fonts.google.com/specimen/JetBrains+Mono) | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |
| Noto Sans SC | 900, non-ASCII site subset (781 requested characters, 115 KB) | [Google Fonts / Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC), generated with the CSS `text=` parameter over every non-ASCII character in `index.html` and the JS sources | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |
| Noto Serif SC | 900, kanji subset used inside project SVG art | [Google Fonts / Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |

The Noto Sans SC subset contains Chinese display glyphs only; Latin letters, digits and symbols are intentionally left to Saira, Barlow Condensed, JetBrains Mono and the system sans-serif stack. If Chinese display copy changes, regenerate the subset from all non-ASCII characters in `index.html`, `assets/js/content.js`, `assets/js/art.js`, `assets/js/atlas.js` and `assets/js/app.js` via the Google Fonts CSS API `text=` parameter (URL length must stay below roughly 7.2 KB, so exclude ASCII). The Noto Serif SC subset covers only the kanji drawn inside `art.js`. Body copy falls back to system Chinese sans-serif stacks.

## Content snapshot

Repository names, descriptions, languages, demo links and star counts were checked against the public GitHub account `passlife02` on **2026-12-26** (20 public project repositories at that time, excluding this portfolio's own `passlife02.github.io` repository). If the portfolio is updated later, edit `assets/js/content.js` and its snapshot note accordingly.
