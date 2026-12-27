# NOTICE — credits, sources & fan-project boundary

`PASS LIFE // 02 — TANYA × MAD DOG`（v22，2026-12-27）是 GitHub 用户 **@passlife02** 的独立、非商业、非官方个人作品站。它与以下主体没有隶属、赞助、认可、授权或官方合作关系：

- 上海鹰角网络科技有限公司及《明日方舟 / Arknights》《明日方舟：终末地 / Arknights: Endfield》相关权利方；
- 《幼女战记 / Youjo Senki / The Saga of Tanya the Evil》权利方 — **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**；
- 任何在设计调研、公开资料、参考项目或字体许可说明中出现的公司、网站、作者或厂商（明确列出的开源许可除外）。

## 1 · 仓库内的原创 AI 同人画作（9 张）

全部保存于 `assets/img/gen/`（WebP），由本项目作者为本非商业同人项目撰写提示词，调用图像模型直接生成。它们是**原创 AI 生成同人视觉**，不是官方 CG、立绘、动画截图、宣传图，也没有把官方图作为输入或图生图底稿。仓库外生成源位于 `Daily_Git/dsh-image-gen/`。

| 文件 | 生成源（仓库外） | 画面与 v14 用途 |
| --- | --- | --- |
| `keyvisual.webp` | `image-d63ad6e1.png` | 决战前夜：银灰短发、深绿军装、燃烧大教堂与青蓝魔导光。v22 开场冷启动满幅主视觉。 |
| `mad-dog-boot.webp` | `image-1e7d799b.png` | 狂犬：失控狂笑特写与绯红天空。v22 加载页人物抠图来源与首屏全幅底图。`mad-dog-cut.webp` 为从该图抠出的人物透明层。 |
| `imperial-capital.webp` | `image-209354ae.png` | 哥特帝都全景、飞艇、金环、高架铁路。v22 图谱章节压暗背景。 |
| `field-desk.webp` | `image-07dd38b8.png` | 夜书桌星盘、发光水晶、蜡烛、军帽、勋章与火漆文件。v22 联系章节压暗背景。 |
| `sky-duel.webp` | `image-5cc4a076.png` | 天空对决：悬浮施法的全身动作原画，光束、飞艇与燃烧城市。保留用于历史层。 |
| `foundry.webp` | `image-c8576993.png` | 铸造厂：玻璃培养舱、钢架与青橙灯光。v22 能力章节压暗背景。 |
| `blueprint-desk.webp` | `image-ef061a8f.png` | 蓝图桌面：制图、卡尺、图纸、军帽、手套与红灯。v22 作品章节旧纸底透图。 |
| `banner-tall.webp` | `image-0a232f47.png` | 竖幅版画：银发军官侧颜、哥特大教堂、飞艇、红黄黑墨迹。保留用于历史层。 |
| `armada.webp` | `image-6610ffbe.png` | 舰队黎明：阳台军装背影、漫天飞艇与金橙晨曦。保留用于历史层。 |

- 角色与题材是对《幼女战记》的同人致敬；角色、剧情、世界观权利属于原权利方。画作仅在非商业同人语境展示，不授予原作角色权利，不可当作官方素材、合作证明或商品出售。
- v22 的开场、加载页与首屏均为本站自写的 HTML / CSS / JS：冷启动 `#boot15`（v18–v21 样式收敛）→ `mad-dog-cut.webp` 人物透明层加载页 → 点击任意处进入 `mad-dog-boot.webp` 分层首屏；鼠标火星由本站 Canvas 脚本绘制，字体与图标均自托管，无外部运行时请求。设计规范仅参考公开仓库的方法论，未复制其代码或美术资产（来源见 `docs/V15-PRTS.md`）。早期 v5/v6 曾短暂出现官方角色素材及独立干员区，自 v7 起已从工作树移除；v10 画廊、v11 PRTS 静态主题、v12 首屏版式、v13 加载 / 首屏、v14 程序狼头与 v15–v21 过渡方案均被 v22 替代。

## 2 · 原创代码、图形与设计调研

- `assets/js/art.js` — 七件作品的手写 SVG 封面及补充档案小图。
- `assets/js/lab.js` / `assets/css/lab.css` — 装载进度、轨道轮盘、原生 dialog 卷宗、Canvas 星图、能力控制台、频道 / QR、音频控制等基础运行时。
- `assets/css/v12.css` — v12 重建的作品蓝图工坊、能力铸造厂、联络舰队与海报页尾等版式（v14 保留这些章节，替换开场与首屏）。
- `assets/css/v13.css` / `assets/css/v14.css` / `assets/js/v14.js` — v14 新视觉与交互：黑场七帧闪屏、程序化 SVG 彩虹狂犬头、整屏点击进入、极光 / 线稿 / RGB 徽记 / 7 卡轮盘的分层首屏、指针深度视差、卡片光斑 / 入场与章节导轨联动。全部原创实现；已退役的 v12.js / v13.js 不再被页面加载。
- 设计研究：公开的《明日方舟》/《明日方舟：终末地》官网界面、公开开源项目，以及 [Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/) 的公开截图与版式分析（本地研究副本在仓库外 `_scratch/refs/`）。仅研究层级、构图、剪辑节奏与游戏式引导；仓库没有复制参考站 Logo、截图、视频帧、源码或私有素材。
- 所有渐变、网点、斜纹、制图网格、裁切角、硬边投影、扫描线、光斑、星图连线均由 CSS / Canvas / SVG 实时绘制。
- `assets/img/favicon.svg`、`assets/img/og-cover.png`、`assets/img/og-boot.png` — 站点标识与由当前网页截图生成的 1200×630 社交预览图。

## 3 · 字体（SIL OFL 1.1）

| 字体 | 当前页面加载的文件 | 许可 |
| --- | --- | --- |
| Saira（可变） | `assets/fonts/saira-var.woff2` | `assets/fonts/Saira-OFL.txt` |
| JetBrains Mono | `assets/fonts/jetbrains-mono-{400,500,700}.woff2` | `assets/fonts/OFL.txt` |
| Noto Sans SC 900 | `assets/fonts/noto-sans-sc-900.woff2`（`scripts/subset-fonts.mjs` 重建子集） | `assets/fonts/NotoSansSC-OFL.txt` |

Saira、JetBrains Mono 与 Noto Sans SC 仅在本地自托管，不发起第三方字体请求。

## 4 · 音乐（CC-BY 4.0，非本站原创）

**“Ephemera” by Scott Buckley — released under Creative Commons Attribution 4.0 International — https://www.scottbuckley.com.au/library/ephemera/**

- 文件：`assets/audio/ephemera-scott-buckley.ogg` 与 `.mp3`（约 05:38，HTMLAudio 循环）；源曲来自 Scott Buckley。许可全文：https://creativecommons.org/licenses/by/4.0/ 。
- 页面顶部「配乐」按钮、`aria-label` 与页尾 `COLOPHON` 均保留署名；音乐不适用仓库 MIT。
- v14 在程序化狂犬头加载达到 100% 后，只显示文字「点击任意处激活 / CLICK ANYWHERE TO BOOT」；**用户在屏幕任意处点击 / 触摸或按 Enter / 空格**才进入。这个真实手势同时触发首次起播。浏览器若仍拦截自动播放，进入后的第一次普通手势会重试；用户可随时通过顶部配乐开关暂停。图像 / 视频生成模型未用于音乐。

## 5 · 二维码与社交账号（号主提供）

- 微信二维码 `assets/img/wechat-qr.png`：用户提供的微信名片扫码原图，裁去昵称与提示区域，只保留码体；微信 ID `YF13282189190`。
- QQ 二维码 `assets/img/qq-qr.png`：用户提供的 QQ 名片原图，裁去头像、昵称、底部说明区域，只保留码体；QQ `3621375063`。点击 QQ 行与微信一样打开站内 QR dialog。
- 抖音 `37465852161`、哔哩哔哩 UID `411035677`、GitHub `@passlife02`、站点 `https://passlife02.github.io/` 均在 `assets/js/content.js` 的 `channels` 中维护，站内均为真实可达链接；不收集访客信息，不调用第三方追踪 SDK。

## 6 · 隐私与运行时

- 纯静态 HTML / CSS / JS；零 npm 运行时依赖，零外部 API、Cookie 或分析脚本。
- 仅 `localStorage` 保存用户自己的配乐开关偏好；「复制代号」只在主动点击时写剪贴板，不读取其它数据。
- 页面截图来自本项目站点本身；`docs/screenshots/` 不含访客数据或第三方素材。

## 7 · 许可范围

- 项目作者贡献的代码、SVG、CSS、文案与站点截图为 MIT（见 `LICENSE`）。
- 第三方音乐、字体、AI 画作中的角色母题不适用 MIT；请遵循各自许可 / 权利边界。
- 任何疑问、纠错或权利方联系，请通过 GitHub Issues / `@passlife02` 提出。
