# NOTICE — credits, sources & fan-project boundary

`PASS LIFE // 02 — EDITORIAL / FIELD ARCHIVE`（v12，2026-12-27）是 GitHub 用户 **@passlife02** 的独立、非商业、非官方个人作品站。它与以下主体没有隶属、赞助、认可、授权或官方合作关系：

- 上海鹰角网络科技有限公司及《明日方舟 / Arknights》《明日方舟：终末地 / Arknights: Endfield》相关权利方；
- 《幼女战记 / Youjo Senki / The Saga of Tanya the Evil》权利方 — **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**；
- 任何在设计调研、公开资料、参考项目或字体许可说明中出现的公司、网站、作者或厂商（明确列出的开源许可除外）。

## 1 · 仓库内的原创 AI 同人画作（9 张）

全部保存于 `assets/img/gen/`（WebP），由本项目作者为本非商业同人项目撰写提示词，调用图像模型直接生成。它们是**原创 AI 生成同人视觉**，不是官方 CG、立绘、动画截图、宣传图，也没有把官方图作为输入或图生图底稿。仓库外生成源位于 `Daily_Git/dsh-image-gen/`。

| 文件 | 生成源（仓库外） | 画面与 v12 用途 |
| --- | --- | --- |
| `keyvisual.webp` | `image-d63ad6e1.png` | 决战前夜：银灰短发、深绿军装、燃烧大教堂与青蓝魔导光。装载页胶片带 / 历史层。 |
| `mad-dog-boot.webp` | `image-1e7d799b.png` | 狂犬：失控狂笑特写与绯红天空。装载页胶片带。 |
| `imperial-capital.webp` | `image-209354ae.png` | 哥特帝都全景、飞艇、金环、高架铁路。图谱章节氛围层与胶片带。 |
| `field-desk.webp` | `image-07dd38b8.png` | 夜书桌星盘、发光水晶、蜡烛、军帽、勋章与火漆文件。胶片带。 |
| `sky-duel.webp` | `image-5cc4a076.png` | 天空对决：悬浮施法的全身动作原画，光束、飞艇与燃烧城市。v12 装载页主视觉、首屏全高原画、OG 图来源。 |
| `foundry.webp` | `image-c8576993.png` | 铸造厂：玻璃培养舱、钢架与青橙灯光。v12 能力控制台全幅舞台。 |
| `blueprint-desk.webp` | `image-ef061a8f.png` | 蓝图桌面：制图、卡尺、图纸、军帽、手套与红灯。v12 作品章节背景。 |
| `banner-tall.webp` | `image-0a232f47.png` | 竖幅版画：银发军官侧颜、哥特大教堂、飞艇、红黄黑墨迹。v12 左栏暗纹、页尾画报、胶片带。 |
| `armada.webp` | `image-6610ffbe.png` | 舰队黎明：阳台军装背影、漫天飞艇与金橙晨曦。v12 联络章节背景。 |

- 角色与题材是对《幼女战记》的同人致敬；角色、剧情、世界观权利属于原权利方。请勿把这些画作当作官方素材、官方合作证明或商品出售，也不要移除本说明冒充官方图。
- 画作作为非商业同人展示，仓库 MIT 的范围**仅限项目作者自身贡献**，不包含也不授予原作角色的任何权利。
- 早期 v5 曾短暂尝试官方角色立绘、v6 曾增加独立干员区；这些图片与独立干员版块自 v7 起已从工作树移除，仅旧 git 历史可查。v10 曾短暂增加的四图画廊已于 v11 移除；v11 的 ENTER 门禁、PRTS 主题皮肤与 v10 画廊入口在 v12 不再作为当前界面使用。

## 2 · 原创代码、图形与设计调研

除画作、字体、音乐与用户提供的二维码外，其余界面素材为本项目原创：

- `assets/js/art.js` — 七件作品的手写 SVG 封面（状态图、棱镜、竞技场、曲线、词典、网络网关、ADV 时间线）及补充档案的小图。
- `assets/js/lab.js` 与 `assets/css/lab.css` — 装载场、轨道 / 筛选、原生 dialog 卷宗、Canvas 图谱、能力控制台、频道与 QR、BGM 控制等基础运行时；v12 重写了能力控制台与 QQ QR 分支并调整公共事件。
- `assets/css/prts.css` / `assets/js/prts.js` — v11 过渡层；v12 保留部分结构并覆写视觉。当前自动装载与音乐由 v12 接管。
- `assets/css/v12.css` / `assets/js/v12.js` — v12 的全部新视觉与交互：纸白 / 墨黑 / 酸黄 / 套印粉，编辑网格、蓝图工坊、铸造厂控制台、舰队联络、海报页尾、双侧栏、自动装载、首次手势起播、滚动章节高亮。均为原创实现，没有复制参考站代码或 UI 资源。
- 设计调研对象：公开的《明日方舟》《明日方舟：终末地》官方网站与界面、开源项目 `hhikr/endfield-ui-skill`（字体来源之一，保留 OFL）、[Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/) 的截图与版式分析、若干公开案例视频。仅学习构图、层级、动效节奏与信息密度；未将参考站的 Logo、截图、视频帧、源码或私有素材放进仓库。
- 所有渐变、网点、斜纹、制图网格、裁切角、硬边投影、扫描线与星图连线均由 CSS / Canvas 实时绘制。
- `assets/img/favicon.svg`、`assets/img/og-cover.png`、`assets/img/og-boot.png` — 当前站点原创标识与由当前网页截图生成的 1200×630 社交预览图。
- `assets/img/avatar.png` — `@passlife02` 的公开 GitHub identicon，仅号主本人身份使用，当前版式不显示。

## 3 · 字体（SIL OFL 1.1）

| 字体 | 当前页面加载的文件 | 许可 |
| --- | --- | --- |
| Saira（可变） | `assets/fonts/saira-var.woff2` | `assets/fonts/Saira-OFL.txt` |
| JetBrains Mono | `assets/fonts/jetbrains-mono-{400,500,700}.woff2` | `assets/fonts/OFL.txt` |
| Noto Sans SC 900 | `assets/fonts/noto-sans-sc-900.woff2`（`scripts/subset-fonts.mjs` 重建子集） | `assets/fonts/NotoSansSC-OFL.txt` |

Saira 与 Noto 的许可与来源文本随字体保留；全部字体本地自托管，不发起第三方字体请求。

## 4 · 音乐（CC-BY 4.0，非本站原创）

**“Juggernaut” by Scott Buckley — https://www.scottbuckley.com.au/ — licensed under CC BY 4.0.**

- 文件：`assets/audio/juggernaut-scott-buckley.ogg` 与 `.mp3`；用于 Web Audio/HTMLAudio 循环播放，时长约 03:42。
- 页面顶部「配乐」按钮、`aria-label` 与页尾 `COLOPHON` 均保留署名；音乐不适用仓库 MIT。
- v12 不自动违背浏览器策略播放音频：载入页自动离开后，第一次普通点击 / 触摸 / 滚动 / 按键才会起播，用户可随时暂停；视频 / 图像生成模型未用于音乐。

## 5 · 二维码与社交账号（号主提供）

- 微信二维码 `assets/img/wechat-qr.png`：用户提供的微信名片扫码原图，裁去昵称与提示区域，只保留码体；微信 ID `YF13282189190`。
- QQ 二维码 `assets/img/qq-qr.png`：用户提供的 QQ 名片原图，裁去头像、昵称、底部说明区域，只保留码体；QQ `3621375063`。点击 QQ 行与微信一样打开站内 QR dialog。
- 抖音 `37465852161`、哔哩哔哩 UID `411035677`、GitHub `@passlife02`、站点 `https://passlife02.github.io/` 均在 `assets/js/content.js` 的 `channels` 中维护，站内均为真实可达链接；不收集访客号码，不调用第三方追踪 SDK。

## 6 · 隐私与运行时

- 纯静态 HTML / CSS / JS；零 npm 运行时依赖，零外部 API、Cookie 或分析脚本。
- 仅 `localStorage` 保存用户自己的配乐开关偏好；不跨站追踪、不读写剪贴板之外的数据（「复制代号」按钮仅在主动点击时写剪贴板）。
- 仓库内的页面截图来自本项目站点本身；`docs/screenshots/` 不含用户数据或第三方素材。

## 7 · 许可范围

- 本项目作者贡献的代码、SVG、CSS、中文案与站点截图为 MIT（见 `LICENSE`）。
- 第三方音乐、字体、AI 画作中的角色母题不适用 MIT；请遵循各自许可 / 权利边界。
- 任何疑问、纠错或权利方联系，请通过 GitHub Issues / `@passlife02` 提出。
