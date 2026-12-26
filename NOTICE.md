# NOTICE — credits, sources & fan-project boundary

`PASSLIFE // 02 — FEUERWERK · FIELD FRAME / MAD DOG PROTOCOL` is an independent, **non-commercial, unofficial fan-made personal portfolio** for GitHub user **@passlife02**. It is not affiliated with, sponsored, endorsed by, or officially connected to:

- Shanghai Hypergryph Network Technology Co., Ltd. (上海鹰角网络科技有限公司), rights holder of *Arknights / 明日方舟*, *Arknights: Endfield / 明日方舟：终末地* and related properties;
- the rights holders of *Youjo Senki / 幼女戦記 / The Saga of Tanya the Evil* — **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**;
- Kuro Games, HoYoverse, Studio Bhasatan, or any other game / anime company whose public website is cited below as design research;
- any referenced open-source project, website, video creator or font foundry beyond the explicit font licences listed here.

## Artwork actually shipped in this repository

### 1 · Original AI-generated fan visuals (four files)

As of **v9** (2026-12-26), every character and scene illustration in the site is an original image-generation-model work made for this portfolio, then converted to WebP. **No official *Tanya the Evil* character render, screenshot, or footage is included in the v9 tree.** Earlier v5 official files (`tanya-main.webp`, `tanya-full.png`, `tanya-face-*.png`, `tanya-faces.png`, `tanya-main-orig.png`) were removed from the working tree in v6; the v6 operator images (`operator-full.webp`, `expression-sheet.webp`) were removed in v7; they remain only in git history. v9 adds no new art files: the four images below are composed as the three framed acts of the FIELD FRAME hero (`keyvisual` / `mad-dog-boot` / `field-desk`, with optional on-demand full-art viewing) plus the still-used capital, boot and interlude backdrops. No illustration is covered by interface controls in v9.

| Shipped file | Generated source (outside repo) | Use |
| --- | --- | --- |
| `assets/img/gen/keyvisual.webp` (1536×1152) | `dsh-image-gen/image-d63ad6e1.png` (sha256 `d63ad6e1…`) | FIELD FRAME act 1 「决战前夜」 framed original artwork (and full-art viewer / OG): silver-blond officer in dark emerald uniform and peaked cap, burning gothic war cathedral, airships, cyan magic, golden halo |
| `assets/img/gen/mad-dog-boot.webp` (1536×1152) | `dsh-image-gen/image-1e7d799b.png` (sha256 `1e7d799b…`) | **MAD DOG / 狂犬** full-screen boot gate on desktop and mobile: feral grin, crimson burning sky, shattered halo, cyan lightning, torn gothic towers |
| `assets/img/gen/imperial-capital.webp` (1536×1152) | `dsh-image-gen/image-209354ae.png` (sha256 `209354ae…`) | Gothic imperial capital backdrop for hero, records / neural sections and the PRTS link gate |
| `assets/img/gen/field-desk.webp` (1536×1152) | `dsh-image-gen/image-07dd38b8.png` (sha256 `07dd38b8…`) | FIELD FRAME act 3 「兵棋推演」 + `Kriegsspiel` interlude still-life (and full-art viewer) |

The generation briefs were authored for this site, asking for an **original fan reimagining** rather than a copy of any existing official illustration. The images are presented as *原创 AI 生成同人视觉 / ORIGINAL AI ART*, never as official game art, official collaboration, merchandise or licensed material. The name **Tanya Degurechaff / 谭雅·德古雷查夫** and *Youjo Senki* remain the property of their rights holders. The fan visuals are distributed as part of this non-commercial project under the repository's MIT licence **only to the extent of the project author's own contribution**; no rights in the underlying character or franchise are granted or claimed.

### 2 · Original code-drawn visuals

All remaining visual material was hand-authored for this repository under the MIT License:

- `assets/js/art.js` — seven original vector data-art scenes (automaton graph, prism ring, arena, AdPilot curve, Kotoba lexicon, edge gateway, ADV timeline) and the generic archive drawing, re-coloured for the dark tactical palette.
- `assets/img/avatar.png` — the public GitHub identicon of account `passlife02` (fetched from `https://avatars.githubusercontent.com/u/180282619?v=4`) used for the owner's own identity card.
- `assets/img/favicon.svg` — original gold-crest hexagon.
- `assets/img/og-cover.png`, `assets/img/og-boot.png` — crops of this project's own screenshots.
- All CSS / SVG / Canvas artwork: cut corners, hazard stripes, calibration crosshairs, scanlines, star-dust cursor, orbit neural canvas, boot scanlines, vinyl dock, sector plates, dust and gradient lighting. v9 adds `frame.css` / `frame.js` FIELD FRAME: a complete 4:3 framed artwork with a subtle pointer-driven 3D tilt, the three-act artwork selector and operator dossier placed **outside** the frame, a lightweight ember backdrop, and the `#odLightbox` on-demand full-art viewer (focus / scroll lock / Esc handling).

### 3 · Open-source fonts (SIL OFL 1.1)

| Font | Files | Licence |
| --- | --- | --- |
| Barlow Condensed | `barlow-condensed-{500,600,700,800}.woff2` | `assets/fonts/OFL-barlow-condensed.txt` |
| Saira | `saira-var.woff2` (variable `wght 400–800`, `wdth 100–125%`) | `assets/fonts/Saira-OFL.txt` |
| JetBrains Mono | `jetbrains-mono-{400,500,700}.woff2` | `assets/fonts/OFL.txt` |
| Noto Sans SC | `noto-sans-sc-900.woff2` (900-weight character subset generated by `scripts/subset-fonts.mjs`) | `assets/fonts/OFL.txt` |

The Saira variable file originally came from the public skill repository `hhikr/endfield-ui-skill`; it is used **only as an SIL OFL font**, with its licence kept alongside, not as copied skill code or templates.

### 4 · Licensed background music (not project-original)

`assets/audio/juggernaut-scott-buckley.ogg` and `assets/audio/juggernaut-scott-buckley.mp3` contain **“Juggernaut” by Scott Buckley** (03:42), used under **Creative Commons Attribution 4.0 International (CC-BY 4.0)**.

- Track page: <https://www.scottbuckley.com.au/library/juggernaut/> — released under CC-BY 4.0: <https://creativecommons.org/licenses/by/4.0/>.
- Required attribution as supplied by the composer: **“Juggernaut” by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au**. The same credit and licence link appear in the site footer, the JSON-LD/audio labels and the player metadata.
- Changes: format conversion, stereo/mono handling and loudness normalisation for web delivery via ffmpeg; the composition is otherwise played as a looping track. These files are **not** project-original and are **not** covered by the repository's MIT licence. The earlier v6 synthetic track `FEUERWERK REQUIEM` and `scripts/make-bgm.py` were removed in v7.

## Official pages studied as design / character reference (no files shipped)

These pages were opened during the v6 research pass on 2026-12-26. Only observations on composition, typography, motion roles and interaction pacing were used; none of their code, images, models, audio, logos or UI screenshots are included in the site.

- *Arknights* official site — <https://ak.hypergryph.com/>: grayscale preloader with sparse logo, thin horizontal calibration line, monochrome loading counter; full-screen key art with cut-in colour slabs; vertical right-edge platform rail; dynamic scroll transitions.
- *Arknights: Endfield* official site — <https://endfield.hypergryph.com/>: dense illustrated key visual, vertical icon dock, deep multi-layer UI chrome and chapter navigation.
- *Genshin Impact* official site — <https://ys.mihoyo.com/>: full-screen narrative scene, cinematic lighting / depth-of-field and a restrained single audio control.
- *Neverness to Everness / 异环* official site — <https://nte.iwgame.com/>: character close-up video key art, strong magenta / cyan neon accents and multiple download-channel layers.
- *Wuthering Waves* official site — <https://mc.kurogames.com/>: restrained full-bleed hero and minimal top-level nav used as a contrast case.
- **ak-ui** design system showcase — <https://ak-ui.yyj.moe/>: Arknights-inspired CSS design tokens, dual-polarity surfaces, industrial corner cuts, loading / 3D depth demos; used as a public quality bar only.

### Character reference pages (external link only)

- *Youjo Senki* TV anime official site — <https://youjo-senki.jp/tv/> and character page <https://youjo-senki.jp/tv/character/>. In earlier v5 research, official images were inspected and briefly shipped; **v6 and v7 no longer ship any of them**, and the standalone operator card was removed in v7. The copyright line **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会** remains visible in the site footer.

## GitHub / portfolio design research

Earlier passes (v2–v6) studied the following public projects and personal sites as references for structure, craft and interaction ideas. No code, illustrations, screenshots, templates or media were copied from them.

- [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) — <https://yhmx6.github.io/YHMX/>: bright industrial archive, 3D-rendered personal projects, map-like chapter navigation, object-led storytelling.
- [Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels): editorial serif / technical diagram storytelling, interactive route nodes.
- [reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) and [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI): permission-gate starts, archive pacing, 3D glass / array mechanics, original soundtrack sensitivity.
- [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill): industrial terminal typography, high-contrast polarity, chamfered corners, procedural terrain; its bundled Saira font is used under SIL OFL (see above).
- `@YunYouJun/ak-ui` — <https://ak-ui.yyj.moe/> and its open-source Arknights-inspired token / component playground.
- Also reviewed in earlier rounds: `LBEILC/RhineLabUI`, `ak-ui`, generic Endfield-inspired personal portfolios, and several additional GitHub portfolio repositories. Their implementation was not carried into this repository.

### Video references reviewed in this session

The owner supplied Douyin short links during earlier rounds; those specific videos could not be opened directly (login / verification wall). In the v5 research pass, public Bilibili reference videos were reviewed for the Arknights-dominant direction: an interactive fan site case study, Arknights / Rhine Lab / Endfield-inspired personal web experiments, an official event UI motion record, a personal-site update montage, the open-source Rhine Lab archive and personal-page reconstruction. They were used to calibrate ambition and interaction roles (cinematic entry, 3D content deck, archive transitions, per-chapter atmosphere). No frame, audio, character art, code or text from those videos is shipped in this repository, and the project does not claim to reproduce any specific video, scene or game UI.

## v6–v7 research rounds — sources consulted

- Official sites listed above were opened on 2026-12-26 and observed through full-page screenshots; the Arknights official preloader / loader states and the ak-ui loading screen (blue blurred 3D scene, large white wordmark, sliding white progress blob) were especially studied for loading transitions and layered key art. **No actual image from those captures is shipped.**
- The owner's screenshot of a third-party API-key console was used only to confirm that image generation was available; no credential, key, account data or URL from that screenshot is reproduced anywhere in this repository, documentation or site.
- **v7 direction check:** after the owner noted that the standalone operator annex felt like a character sheet bolted onto the page, the operator chapter and its two images were removed. The page returns to an Arknights-led terminal, with Tanya limited to the generated hero key visual and a dedicated **MAD DOG / 狂犬** boot gate. A fifth generated image (`mad-dog-boot.webp`) was produced for that gate. No official Tanya artwork, site code or game asset was imported at any point of v6–v7.

## Boundaries in plain language

- **No official *Arknights* / *Endfield* asset is shipped**: no operators, logos, UI captures, icons, images, music, voice lines, models or textures.
- **No official *Youjo Senki* render is shipped in v6–v9**: no official character art, screenshots, voice lines, anime footage, official music or official logo files. Character name and archetype appear as an explicitly labelled non-commercial fan tribute; all character visuals are original AI-generated fan art.
- **No third-party code / templates / illustrations** are shipped, except the SIL OFL font files listed above. The only third-party media is the CC-BY 4.0 track *Juggernaut* by Scott Buckley, credited above and in the site.
- **Social channels (all owner-supplied, no invented contact data)**: GitHub `@passlife02`; WeChat ID `YF13282189190` (QR image `assets/img/wechat-qr.png` cropped from the owner's own QR code; nickname 基地哦今晚); QQ `3621375063`; Douyin number `37465852161` (search-entry URL until a public profile URL is supplied); Bilibili UID `411035677` → <https://space.bilibili.com/411035677> (display nickname `89577142191_bili`); this website. All six channels are linked in the channel matrix; the owner can change them in `assets/js/content.js`.
- **No tracking, no cookies, no external runtime requests.** Fonts, images, audio and scripts are served same-origin. The only outbound actions are user-clicked links, protected by the PRTS exit gate.

## Licence summary

- Original code, writing, layout, UI and original generated-for-this-project assets (excluding the licensed track): **MIT License**, see [LICENSE](LICENSE).
- Fonts: **SIL Open Font License 1.1**, texts kept in `assets/fonts/`.
- *Juggernaut* by Scott Buckley: **CC-BY 4.0** (see attribution above); not MIT-licensed.
- *Arknights*, *Arknights: Endfield*, *Youjo Senki* and all related marks / characters: property of their respective rights holders. This project claims no ownership and grants no rights to those franchises.
- Please do not reuse the fan-made AI character images commercially or present them as official art or merchandise.
