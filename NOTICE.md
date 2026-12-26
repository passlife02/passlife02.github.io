# NOTICE

`PASSLIFE // 02 — FEUERWERK / 灰烬作战档案` is an independent, non-commercial personal portfolio for GitHub user **@passlife02**. It is **not affiliated with, sponsored by, or endorsed by** Hypergryph (上海鹰角网络科技有限公司), the rights holders of *Arknights / 明日方舟*, *Arknights: Endfield / 明日方舟：终末地*, *Youjo Senki / 谭雅战记 / The Saga of Tanya the Evil*, or any referenced open-source project.

The references below describe **research and inspiration only**. No third-party screenshots, artwork, characters, logos, music, code, models, textures or fonts beyond the separately licensed font files listed under **Fonts** are shipped in this repository.

## Original work

The following are original work created for this repository and released under the MIT License in [LICENSE](LICENSE):

- The v4 page architecture and all copy in `index.html` and `assets/js/content.js` — including the FEUERWERK title, “灰烬作战档案 / ASCHENFRONT” framing, section names, dossier text, slogans, quotations and the fictional field-note voice. Quotations such as “不要等待号角。把第一行代码，当作开火。” are original pastiche written for this site, not quotations from any game, novel, anime or historical document.
- The complete v4 visual system `assets/css/ashfront.css` (≈117 KB, 1,145 lines): black ink / warm paper / brass-gold / crimson / cyan palette, typography pairing, dossier layouts, embossed paper texture, cut corners, seals, hatching, hazard ribbons, armory and war-room styling, responsive rules, focus and reduced-motion handling.
- The hand-authored gothic citadel illustration `assets/img/citadel.svg` (1440 × 900): cathedral spires, rose window, light shafts, city silhouettes, searchlights, drones and glyph marks; all paths and gradients were written for this project.
- The complete runtime `assets/js/ashfront.js`, `assets/js/warroom.js` and `assets/js/art.js`: boot sequence, departure veil, internal transfer transitions, route/hash handling, armory state machine, war-room map and drag/keyboard navigation, dossier modal, focus trap, clipboard copy, mobile menu, canvas embers and cursor sparks, WebAudio ambient generator, channel matrix, and the eight original SVG artworks inside `art.js` (seven themed works plus the generic `archive` art).
- Tooling: `scripts/verify.mjs` (zero-dependency Chrome DevTools Protocol test runner), `scripts/subset-fonts.mjs` (fonttools pipeline), `scripts/noto-sans-sc-900.chars.txt`, `assets/img/favicon.svg`, `assets/img/og-cover.png` (cropped from this project's own `docs/screenshots/hero.png`), and all documentation screenshots under `docs/screenshots/`.
- v1–v3 implementations (`style.css`, `overdrive.css`, `field.css`, `app.js`, `atlas.js`, the former observatory illustration, topographic texture and older screenshots) were created for this repository but are **no longer shipped** as of v4; they remain only in git history.

The public GitHub identicon in `assets/img/avatar.png` belongs to the account `passlife02` and was fetched from `https://avatars.githubusercontent.com/u/180282619?v=4`. Project names, numbers, language tags and short original summaries in `assets/js/content.js` describe the account's own public repositories; facts were checked on 2026-12-26. The 20 “作品仓库” counts exclude this portfolio repository itself.

## Design research and inspiration

The site is an original visual experiment. It does not reproduce a particular official interface, character illustration, in-game asset, animation frame or existing web page.

### v4 — FEUERWERK / 灰烬作战档案

Two broad visual currents were deliberately fused with the owner's own material (20 repositories, identicon, public project facts):

- **Tactical-archive / industrial-command design** associated with *Arknights* and its surrounding design culture: dense information hierarchy, black-and-brass poster fields, stencil numbering, oversized outlined ghost type, seals and stamps, split dark artwork / paper dossier modals, a coordinates-driven war map and a dispatch board. These are general graphic and interaction principles, re-authored from scratch.
- **German military-document and gothic atmosphere** associated with *Youjo Senki / 谭雅战记*: typewritten dispatches, confidential dossier marks, wax seals, blackletter display words (`Feuerwerk`, `Zum Angriff`, `Lagekarte`, `Archivregister`, `Fernschreiben`), gothic church silhouettes, searchlights, drones, ember-filled night skies, and original mock-heroic operational slogans. Only the period/typographic/architectural mood was studied; no characters, plot text, logos, music, voice lines, stills or other protected material are used.

Eight public Bilibili demonstrations were downloaded for frame sampling and examined as design research on 2026-12-26. They were used only for analysis; **no video frames, UI screenshots, artwork, logos, audio or code from them are included** in this repository:

| BV | Title / topic | Public link | What was studied |
| --- | --- | --- | --- |
| BV1svUAzdEYC | *Astra6.3生成的鹰角风味个人网站完整版* — Yhmxcheng | <https://www.bilibili.com/video/BV1svUAzdEYC> | light surveying terrain, heavy typography, rich interactive sections, custom project objects |
| BV1jwnM6iEsH | *把终末地的 ui 风格蒸馏成设计 skill…* — hhikr | <https://www.bilibili.com/video/BV1jwnM6iEsH> | design tokens / visual systems; contrast of hard black fields and subdued paper |
| BV1wZpZ6FEnQ | *Opus 5.5「众生行记」可互动网页* — Funkierry | <https://www.bilibili.com/video/BV1wZpZ6FEnQ> | chaptered interactive narrative and custom-data richness |
| BV1jHNGzsEA7 | *个人网站更新* — LensTM | <https://www.bilibili.com/video/BV1jHNGzsEA7> | abrupt atmosphere changes between chapters, bold editorial playfulness |
| BV1JUJk6uE8G | *莱茵生命…交互式档案馆* — 兰-reverie | <https://www.bilibili.com/video/BV1JUJk6uE8G> | cinematic gate, exhibit-style archive, sound and pace |
| BV1WFkwBJEhR | *「众生行记」活动 UI / 交互 / 动效记录* — 胖鱼鱼呀 | <https://www.bilibili.com/video/BV1WFkwBJEhR> | angular layered graphic design, radial seals, map-node panels |
| BV1YF411F71B | *毕设开场，但是明日方舟* — Tangentjz炭君子 | <https://www.bilibili.com/video/BV1YF411F71B> | abstract clearance/permission pre-roll, restrained signal-wave motifs |
| BV1wvPdewEr7 | *模仿莱茵生命 PV 网页* — 水瑶墨露 | <https://www.bilibili.com/video/BV1wvPdewEr7> | login/analysis framing and staged reveal, later materialized as our own boot and veil |

Additional open-source projects consulted during earlier passes (for principles and as a quality bar; none of their code, models, textures, screenshots or other assets were copied in v4):

- [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) — light Swiss-grid structuring, display-type scale, preset-based visual systems (PolyForm Noncommercial 1.0.0; no code or non-font assets included). Its single bundled Saira variable font file is distributed under SIL OFL 1.1 and is retained here under that font license with `Saira-OFL.txt`; see **Fonts**.
- [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) — rich interactive landscape, custom project objects and motion (visual research only).
- [Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels) — sectional storytelling and node-based exploration.
- [reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) and [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI) — archive/gate framing and exhibit pacing.
- Earlier background: [ak-ui design language](https://ak-ui.yyj.moe/guide/design-language), [design tokens](https://ak-ui.yyj.moe/guide/tokens), [《我做了一个工业终端风个人主页》 / FlowerTerminal](https://flowersink.com/blog/blog-detail/82), [PRTS Design](https://github.com/mooncellwiki/prts-design).

Two Douyin links supplied as informal references initially were login-gated or returned empty login shells during research; no content from those pages was captured or used.

The cursor ember/star-dust trail and the FLIP-style dossier modal were originally parameterized from two entries in a local UI design knowledge base (“粒子光标拖尾”, “卡片放大弹窗”), then substantially re-authored for FEUERWERK's own palette, timing, transitions and accessibility rules.

## Names and third-party properties

- **明日方舟 / Arknights**, **明日方舟：终末地 / Arknights: Endfield**, all related characters, logos, UI and visual assets are the property of Shanghai Hypergryph Network Technology Co., Ltd. (鹰角网络) and/or their respective rights holders.
- **谭雅战记 / Youjo Senki / The Saga of Tanya the Evil** and related names, characters, logos and visual assets belong to their respective rights holders. This site contains no characters, scenes, quotations, audio, logos or stills from that work; “Feuerwerk”, “Zum Angriff” and similar German words are used as generic vocabulary in an original fictional framing.
- Project names and descriptions in the portfolio belong to their respective authors; only factual metadata and short original summaries are presented for the owner's own repositories.
- No third-party analytics, trackers, ads, CDN scripts, remote fonts, remote images, cookies or audio files are used at runtime. Every network request at runtime is same-origin and static. The ambient sound is synthesized locally with WebAudio; all particle and grain effects are generated in CSS/Canvas.

## Contact channels

Public searches during research did not confirm accounts for `passlife02` on WeChat, QQ, Douyin or Bilibili. Those four entries in the `#dispatch` channel matrix are therefore deliberately rendered as non-clickable, hatched “待绑定” placeholders — not links, QR codes or invented handles. Only GitHub and this website are marked as linked.

If the owner later supplies a verified URL, edit that entry in `assets/js/content.js`: put the real URL in `url` and change `state` to `'linked'`. The entry then becomes an external link which still passes through the site's full-screen departure veil; no HTML or CSS change is required.

## Fonts

All bundled WOFF2 files are self-hosted for offline reliability and are loaded only from `assets/fonts/fonts.css` (10 `@font-face` rules). Copyrights and full license texts are kept beside the fonts.

| Family | Bundled weights / form | Source | License file |
| --- | --- | --- | --- |
| UnifrakturMaguntia | 400, Latin blackletter | [Google Fonts / UnifrakturMaguntia](https://fonts.google.com/specimen/UnifrakturMaguntia) — Copyright (c) 2010, j. 'mach' wust; (c) 2009, Peter Wiegel | [`assets/fonts/OFL-unifraktur.txt`](assets/fonts/OFL-unifraktur.txt) |
| Saira | variable `wght 400–800`, `wdth 100–125`, Latin (32.6 KB) | `Saira-var.woff2` as bundled in [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) — Copyright 2020 The Saira Project Authors (https://github.com/Omnibus-Type/Saira) | [`assets/fonts/Saira-OFL.txt`](assets/fonts/Saira-OFL.txt) |
| Saira Stencil One | 400, Latin stencil (20.8 KB) | [Google Fonts / Saira Stencil One](https://fonts.google.com/specimen/Saira+Stencil+One) — Copyright 2019 The Saira Stencil Project Authors | [`assets/fonts/OFL-stencil.txt`](assets/fonts/OFL-stencil.txt) |
| Cormorant Garamond | Italic 600 and 700, Latin | [Google Fonts / Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) — Copyright 2015 the Cormorant Project Authors | [`assets/fonts/OFL-cormorant.txt`](assets/fonts/OFL-cormorant.txt) |
| Special Elite | 400, Latin typewriter (53.3 KB) | [Google Fonts / Special Elite](https://fonts.google.com/specimen/Special+Elite) — Apache License 2.0 | [`assets/fonts/LICENSE-specialelite.txt`](assets/fonts/LICENSE-specialelite.txt) |
| JetBrains Mono | 400, 500, 700, Latin | [Google Fonts / JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) — The JetBrains Mono Project Authors | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |
| Noto Sans SC | 900, site character subset (140,452 bytes; 10th face) | [Google Fonts / Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC) — official variable `NotoSansSC[wght].ttf` from [google/fonts](https://github.com/google/fonts/tree/main/ofl/notosanssc), instanced at `wght=900` with fontTools and subset to the site's character set | [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt) |

**Subsetting note.** `scripts/subset-fonts.mjs` collects every character from `index.html`, `assets/js/content.js`, `assets/js/art.js`, `assets/js/ashfront.js` and `assets/js/warroom.js`, adds punctuation/symbols used by UI glyphs, writes `scripts/noto-sans-sc-900.chars.txt`, downloads the official variable font into a system temp directory if needed, pins `wght=900` and emits `assets/fonts/noto-sans-sc-900.woff2` with `--flavor=woff2`. The build-time tools (Python `fonttools` and `brotli`) are not runtime dependencies and no Python code is needed to view or deploy the site. Latin glyphs are supplied by Saira / Special Elite / JetBrains Mono / Cormorant / Unifraktur; Chinese body copy falls back to the system Chinese sans stack (Microsoft YaHei / PingFang / Noto) while display headings use the embedded 900 subset.

## Content snapshot

Repository names, descriptions, languages, live-demo links and facts were checked against the public GitHub account `passlife02` on **2026-12-26** (20 project repositories at that time, excluding this `passlife02.github.io` repository). The site was later rebuilt visually as FEUERWERK without changing that project snapshot. If content is updated, edit `assets/js/content.js` and `assets/js/warroom.js`, refresh the snapshot note, rebuild the CJK subset when display copy changes, and run `node scripts/verify.mjs`.
