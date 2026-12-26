# NOTICE

`PASSLIFE//02` is an independent, non-commercial personal portfolio for GitHub user **@passlife02**. It is not affiliated with, sponsored by, or endorsed by Hypergryph (上海鹰角网络科技有限公司) or any referenced open-source project.

## Original work

The following are original work created for this repository and are released under the MIT License in [LICENSE](LICENSE):

- all page copy, information architecture, HTML, CSS and JavaScript (including `scripts/verify.mjs`);
- the field emblem and all seven project illustrations in `assets/js/art.js`, plus icons, favicons, barcodes and decorative SVG;
- the layout system, motion parameters, FLIP modal implementation and cursor particle implementation in this codebase.

## Design research

The visual direction has gone through two passes. The first was a dark industrial terminal with editorial Chinese serif headlines and data-like annotations. The second, **OVERDRIVE 02** (implemented as the final stylesheet layer `assets/css/overdrive.css`), pushes toward a heavier tactical-warning / dossier-poster language: ultra-black Chinese display type, a red / acid-yellow / black palette, slanted red slabs, hazard stripes, cut corners, hard offset shadows, oversized outlined ghost lettering and palette-inverted hover rows. Both passes were developed from publicly accessible design material and general graphic-design principles:

- [ak-ui design language](https://ak-ui.yyj.moe/guide/design-language) and [design tokens](https://ak-ui.yyj.moe/guide/tokens) by YunYouJun. Read for principles (functional color, asymmetry, typographic hierarchy); no source code, tokens file or showcase imagery was copied.
- [《我做了一个工业终端风个人主页》](https://flowersink.com/blog/blog-detail/82) by 花墨 / FlowerTerminal. Read for the relationship between terminal framing, restrained motion and personal storytelling; no layout, code, copy or images were copied.
- [PRTS Design](https://github.com/mooncellwiki/prts-design) and general public discussions of tactical-HUD visual patterns. Used as background research only.
- Two Douyin links supplied as informal references were login-gated at research time (empty bodies or anti-bot shells); no content from those videos was used. No third-party screenshots are shipped in this repository.
- The cursor star-dust trail and card FLIP zoom modal were parameterized from two entries in the local UI design knowledge base ("粒子光标拖尾", "卡片放大弹窗") and re-authored for this site's palette, motion timing and accessibility rules. No demo source was copied verbatim.

## Names and third-party properties

- **明日方舟 / Arknights**, **明日方舟：终末地 / Arknights: Endfield** and all related names, characters, logos and visual assets are the property of Shanghai Hypergryph Network Technology Co., Ltd. (鹰角网络). This project contains none of their game assets, audio, logos, UI screenshots or character artwork. The words "明日方舟风格" are used only to describe the broader industrial-terminal genre that inspired this personal page.
- Project names listed in the portfolio (automoth, holomend, ares-virus-arena, ad-delivery-admin, kotoba, smart-site-plc-gateway, adv-studio and the archive entries) and their logos/descriptions belong to their respective authors. Only factual metadata and short original summaries from their public READMEs are presented.
- The profile avatar in `assets/img/avatar.png` is the public GitHub identicon of account `passlife02`, fetched from `https://avatars.githubusercontent.com/u/180282619?v=4`.
- No third-party analytics, trackers, ads, CDN scripts, remote fonts or cookies are used.

## Fonts

Bundled WOFF2 subsets are self-hosted for offline reliability and are distributed under the **SIL Open Font License, Version 1.1**:

| Family | Weights bundled | Source |
| --- | --- | --- |
| Barlow Condensed | 700, 800 (Latin subset) | [Google Fonts / The Barlow Project Authors](https://fonts.google.com/specimen/Barlow+Condensed) |
| JetBrains Mono | 400, 500, 700 (Latin subset) | [Google Fonts / The JetBrains Mono Project Authors](https://fonts.google.com/specimen/JetBrains+Mono) |
| Noto Sans SC | 900 (site-wide Chinese display subset, 721 characters) | [Google Fonts / Noto Sans SC](https://fonts.google.com/noto/specimen/Noto+Sans+SC) |
| Noto Serif SC | 900 (kanji subset for project SVG art) | [Google Fonts / Noto Serif SC](https://fonts.google.com/noto/specimen/Noto+Serif+SC) |

Full copyright notices and license bodies for all four families are collected in [`assets/fonts/OFL.txt`](assets/fonts/OFL.txt). The Noto Sans SC 900 subset contains the Chinese display/UI characters used across the site (generated from all non-ASCII characters in `index.html`, `content.js` and `art.js`); the Noto Serif SC 900 subset covers only kanji drawn inside project SVG art. Body copy falls back to system Chinese sans-serif stacks.

## Content snapshot

Repository names, descriptions, languages, demo links and star counts were checked against the public GitHub account `passlife02` on **2026-12-26** (20 public project repositories at that time, excluding this portfolio's own `passlife02.github.io` repository). If the portfolio is updated later, edit `assets/js/content.js` and its snapshot note accordingly.
