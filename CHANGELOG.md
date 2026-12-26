# CHANGELOG

## v5.0 — TANYA · 特别干员终端（2026-12-26）

**Arknights-dominant, from the loading gate to the last frame — with actual Tanya the Evil official character art as the guest operator.** After feedback that v4 was still “the same framework”, used line-drawn gothic architecture instead of Arknights character design, and lacked a loading experience on link clicks, the site was rebuilt a third time — not restyled.

- **Removed the whole v4 stack from the current tree** — `ashfront.css`, `ashfront.js`, `warroom.js`, `citadel.svg`, old v4 screenshots and unused fonts are gone. `index.html` now loads only `assets/css/ark.css`, `content.js`, `art.js`, `ark.js` and the local font/image assets.
- **Tanya boot gate** — every fresh load opens on a full-screen six-star “特别干员” registration sequence using the official anime-site key visual (`main.png` → WebP): `TANYA DEGURECHAFF`, scan lines, live 0→100% progress, five status phases, “ACCESS GRANTED” flash and `SKIP` / Enter / Esc; `?skipboot=1` and reduced motion skip immediately. No self-drawn citadel substitutes for the character any more.
- **Operator dossier (`#operator`)** — official full-body Tanya illustration, four official expression crops (calm / side / shock / grin), class tag `航空魔导士 · SKY CASTER`, six stars, five ability bars (S/S/S/A/B), original character quotation, curator block, and explicit source / non-commercial fan credit.
- **Hero, card deck, neural network** — giant `PASS LIFE // 02` with orange-red offset type, gold slabs, cyan cuts, official Tanya hero card with pointer parallax; `#records` is now a 3D cover-flow deck of seven project cards driven by buttons, arrow keys, drag and mobile swipe, with full archive dossiers for all 20 repos; `#neural` renders all 20 repositories on a Canvas orbit topology with live linked dossier panel.
- **PRTS link deployment veil** — clicking any project, live-demo or profile link (GitHub, same-origin `/automoth/` and `/kotoba/` demos, official character page) now pulls down a full-screen `PRTS // EXTERNAL LINK GATE`: huge `DEPLOYING LINK`, destination name and code, orange/gold angled tactical blocks, animated 0→100% route verification with status phases; cancel/Esc aborts and restores focus, completion opens the destination in a new tab and restores `inert`. In-page hash anchors are untouched. Verified both cross-origin GitHub hand-off and a same-origin `/automoth/` probe.
- **Light paper contrast chapters** — `#modules` and `#contact` return to bone paper with massive black CJK titles, gold highlighter, orange/red cut blocks and heavy haloed link gate labels, before dropping back into the black footer with the official Tanya copyright line.
- **New visual system** — Barlow Condensed 500/600/700/800 + Saira variable + JetBrains Mono 400/500/700 + Noto Sans SC 900 subset = **9 self-hosted faces, ~360 KB**. Accent roles: signal gold `#ffc63d`, amber `#ff9a1f`, ember `#ff5226`, red `#e73722`, cyan `#69e6ff` on ink `#050607` and paper `#e9e5d9`.
- **Artwork palette restored** — original project data illustrations from `art.js` keep their own ink/cyan/gold palette inside dark cards, dossiers and the folio split-view modal.
- **Docs and attribution** — README / NOTICE rewritten around the fan-project boundary: only the three official Tanya images are third-party artwork, credited **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**, non-commercial showcase only and excluded from MIT; no Arknights game assets are used. Contact matrix still shows 4 honest `pending` social channels.
- **Verification rewritten to 38 real-browser assertions** — boot timing, hero/dossier layout, 35/35 natural reveals, deck next/prev/keyboard/drag/swipe, archive & featured folios with focus trap, neural canvas controls, link-veil open/progress/window.open URL/Esc-cancel, clipboard & sound feedback, parallax, menu focus/active state, 320–1920 responsive sweep, reduced motion, console/network hygiene and screenshot refresh. Result: **38 / 38 — ALL GREEN**.
- **Docs refreshed** — `docs/screenshots/`: boot, hero, link-veil, modal, operator, records, desktop-full, mobile-hero, mobile-menu, mobile-full, mobile-modal; `assets/img/og-cover.png` regenerated from the v5 hero.

## v4.0 — FEUERWERK / 灰烬作战档案（2026-12-26）

**A ground-up rebuild, not another style layer.** In response to feedback that v3 still felt like the same portfolio framework and lacked the dense, theatrical visual language of *Arknights*-style art direction and *Tanya the Evil*-like gothic military atmosphere, the entire page, stylesheet and interaction layer were rewritten.

- **Removed the old stack from the shipped tree** — `style.css`, `overdrive.css`, `field.css`, `app.js`, `atlas.js`, the former observatory/topographic illustrations, old Barlow/Noto Serif/Saira-fallback remarks and the old build-helper were deleted. The new `index.html` loads only `assets/css/ashfront.css`, `content.js`, `art.js`, `warroom.js` and `ashfront.js`.
- **New visual world** — black ink, warm paper, brass-gold, crimson and cyan; Saira `PASS LIFE 02` poster, UnifrakturMaguntia German blackletter (`Feuerwerk`, `Zum Angriff`, `Dossier`, `Archiv`, `Lagekarte`), Cormorant italic quotations, Special Elite typewriter seals, JetBrains Mono annotations, Noto Sans SC 900 headlines. 10 self-hosted faces, all same-origin.
- **New original artwork** — hand-authored `assets/img/citadel.svg` (gothic cathedral, rose window, light shafts, industrial skyline, UAVs); rewritten `art.js` with 7 theme illustrations plus a new generic archive artwork; canvas embers in the hero and a new cursor ember/star trail.
- **Cinematic boot + departure veil** — a ~3 s FEUERWERK opening with crest, blackletter title, live percentage and progress bar, replayable with `?boot=1` / skippable with `?skipboot=1` or reduced motion. Every external link now passes through a full-screen `ABFLUG` / `EXTERN` transfer veil before `window.open`; internal navigation uses a matching `TRANSFER` veil.
- **Six rebuilt chapters** — hero (`#top`), paper dossier (`#dossier`), dark armory (`#armory`) with roster-driven poster switching, Lagekarte war room (`#warroom`) with 20 coordinates and drag/keyboard pan, Archivregister (`#ledger`) for 13 archive repos, dispatch (`#dispatch`) with six-channel console. Every archive coordinate can now open a full dossier modal with archive artwork.
- **New interactions** — WebAudio ambient sound toggle (off by default), mobile full-screen numbered menu with active state, focus-trapped modal with inert background and restored focus, navigable war-room pins that auto-pan into view, live UTC+8 clock, scroll progress and section tracking, reveal staging, cursor sparks, poster glints and reduced-motion fallbacks.
- **New responsive design** — 1440/1920 desktop, 1024/768 tablet, 390/375/360/320 phone widths; mobile roster horizontal scroll, independent war-map strip with stacked panel, two-column channel matrix with the site tile spanning both columns. Verified no horizontal overflow at every tested width.
- **Verification rewritten** — zero-dependency CDP harness now performs **36 core browser checks** (**37** with `--shots`), including real boot timing, external/internal veil choreography, 7-poster variant switching, modal focus trap/Escape, clipboard feedback, war-room pin navigation and auto-pan, archive modal opening, console/network hygiene, font loading, responsive sweep and reduced motion. Result: **36 passed · 0 failed** (`37/37` with screenshots).
- **Docs & media** — README, NOTICE, CHANGELOG rewritten for the new system; 14 desktop/mobile screenshots refreshed; `assets/img/og-cover.png` regenerated from the new hero; Bilibili reference videos and open-source design studies documented without shipping third-party assets.

The three earlier passes below are retained as history only; their files are not part of the v4 site.

## v3.0 — LIGHTFIELD ARCHIVE（2026-12-26）

**The biggest visual jump yet: from a dark tactical poster to a lightfield archive with an original illustrated hero and a working project map.**

- **New light hero** — paper-grey topographic field (`topo-light.svg`, generated by `scripts/make-topo.mjs`), huge Saira `PASS / LIFE / 02`, signal-yellow slabs, red offset print, and a brand-new original vector illustration: observatory, signal mast, sky-rail, train, water and markings (`assets/img/field-station.svg`, 780 × 640).
- **New `Field Atlas` section (`#atlas`)** — all 20 public repositories become coordinates on a 1040 × 560 topographic working sheet, connected by a yellow route. Click nodes, use `PREV / NEXT`, arrow keys, or drag the map; the black-and-yellow dossier panel follows the active project and can open the existing build-dossier modal or jump to the repo / live demo. On phones the map becomes an accessible horizontal scroll/pan strip with the dossier stacked below.
- **New contact channel console** — six channels: GitHub and this site are real links; WeChat, QQ, Douyin and Bilibili are explicitly labelled "待绑定" non-clickable placeholders because public searches could not confirm accounts for `passlife02`. Edit `channels` in `assets/js/content.js` to light one up.
- **New visual system `assets/css/field.css`** — loaded after `style.css` and `overdrive.css`. The dark OVERDRIVE 02 works gallery and archive index are kept as a contrasting exhibition hall inside the light archive; profile, atlas, modules and contact use ink / paper / signal-yellow / orange-red with Saira, Noto Sans SC 900 and technical mono annotations.
- **New type** — self-hosted Saira variable (OFL, with `Saira-OFL.txt`); Noto Sans SC 900 subset regenerated for all v3 display copy (781 non-ASCII characters).
- **New README / NOTICE** — three-pass design history, honest channel states, font licenses, third-pass public references (endfield-ui-skill, YHMX, the-masses-travels, RhineLabUI, rhine-lab-art and related public Bilibili demos).
- **Verification upgraded to 30 browser checks** — static delivery, 8 font faces, lightfield hero, 20-node atlas controls, channel console, 20 once-only repo links, zero third-party runtime requests, 1920→480 and mobile 390→320 overflow, 21/21 reveals, all 7 modals, copy feedback, mobile menu, mobile modal, reduced-motion, runtime hygiene. Result: **30 passed · 0 failed**.
- **Docs refreshed** — v3 desktop/mobile full pages, cropped section sheets and the social share card (`assets/img/og-cover.png`).

## v2.0 — OVERDRIVE 02（2026-12-26）

- Added the heavy red / acid-yellow / black tactical-poster override (`assets/css/overdrive.css`): ultra-black Chinese display type, slanted red slabs, hazard stripes, cut corners, hard offset shadows, giant outlined ghost type and inverted hover rows.
- Kept the 7 works, 13 archive entries, 5 modules, 7 original project SVG diagrams, build-dossier FLIP modal, cursor star-dust trail, copy-handle toast and boot sequence.
- Verification grew to 27 checks; refreshed screenshots and README.

## v1.0 — Industrial terminal（2026-12-26）

- First public release of the personal portfolio: dark terminal hero, 7 featured projects, 13 archive rows, 5 modules, contact sheet, 44-focus-tested/verified static build.
- Established the zero-dependency, same-origin, no-tracking setup and the CDP-based `scripts/verify.mjs` harness with CI on GitHub Pages.
