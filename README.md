<div align="center">

<img src="docs/screenshots/preloader.png" alt="PASS LIFE // 02 v22：满幅 Tanya 狂犬人物加载屏，100% 后屏幕任意处点击接入" width="100%">

# PASS LIFE // 02 — PRTS × MAD DOG

**黑、白、冰青 PRTS 终端；封缄红只留给谭雅与「狂犬」。七个精选项目、二十一个仓库、五套工具，都长在一张可以转动的立体重心上。**

[**在线访问 ↗**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02) · **v22 已同步到 main**

![HTML](https://img.shields.io/badge/HTML-CSS-JS-121819?style=flat-square&labelColor=121819)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-f0ff30?style=flat-square&labelColor=121819)
![Checks](https://img.shields.io/badge/verify-13_passed-f0ff30?style=flat-square&labelColor=121819)
![License](https://img.shields.io/badge/code-MIT-ff2e88?style=flat-square&labelColor=121819)

</div>

## v23：CacheLoom 入库 —— 从 GitHub 研究到作品图谱融合

新增公开仓库 [`passlife02/cacheloom`](https://github.com/passlife02/cacheloom)：Python `unittest` 的 22 项模型测试和真实浏览器 34 项检查通过，工作台把同一条访存 trace 逐拍回放，并在同一轨迹上对照 LRU、FIFO、CLOCK、LFU、OPT 五种淘汰策略，带有写入脏位、写回流量、标记位和压缩 trace 导入导出。

- **作品图谱 × 能力矩阵。** `assets/js/content.js` 新增 `A.21 cacheloom / 缓存织室`，档案从 13 增至 14、图谱节点从 20 增至 21；M.01「工具与算法」由 5 项增至 6 项，全站公开作品计数更新为 20。
- **数据驱动计数。** 首屏统计动态读取内容数据（21 个作品仓库、20 次年内构建），图谱筛选与启动提示改为读取 `ALL.length / WORKS.length / ARCHIVE.length`；页脚版本与快照同步为 `2026.12.29`。
- **验证。** `node scripts/verify.mjs` 增至 **13/13 PASS**，新增 CacheLoom 在档案、M.01 与 GitHub 链接的静态契约检查。

## v22：TANYA × MAD DOG —— 冷启动、满幅人物、Tanya 场景背景与鼠标火星

在保留 `mad-dog-boot.webp` 原画与 `mad-dog-cut.webp` 原画抠图的前提下，v22 把开场、进入后的首屏和各章背景统一到《幼女战记》的暗红、炭黑、旧纸与军营暖金，不再依赖“换个渐变”来制造氛围。

- **开场 `keyvisual.webp`、加载页 `mad-dog-cut.webp`、首屏 `mad-dog-boot.webp` 三图分工。** 开场是冷启动档案：充满画面的斜向大号 `02`、竖排「狂犬」、底部 PASS LIFE //02 与单条进度；随后切到满屏 Tanya 狂犬透明人物与巨大标题，100% 后只留「点击任意处进入」并整屏任意点/触摸/Enter 接入。
- **鼠标特效改为 Canvas 火星。** `assets/css/v22.css` + `assets/js/v22.js`：暖橙、金焰与少量猩红/青蓝粒子跟随指针，划过按钮与卡片更密，点击爆散；使用原生鼠标，保留首屏与轮盘的指针视差，触屏与 reduced-motion 不启用。
- **首屏仍是可交互的 7 卡 3D 轨道轮盘。** 鼠标拖动、方向键、滚轮、点侧卡切前、点前卡/「调阅」打开案卷；底层为全幅狂犬原画、同心环、极光、网格与点阵。
- **章节背景按场景重做。** 作品：旧纸色 + `blueprint-desk.webp` 双色透底；图谱：`imperial-capital.webp` 燃烧都城；能力：`foundry.webp` 铸造厂；联系：`field-desk.webp` 烛火作战桌；页脚：三列排版 + 巨型 `MAD DOG CORE` 暗字。所有位图都做了压暗、网点、斜纹与双色叠印，不直接裸露原图。
- **联系与页脚重排。** 单一 GitHub 横条 + 双列五渠道图标目录（GitHub / 微信 / QQ / 抖音 / 哔哩哔哩 / 本站均有内联 SVG 图标），微信与 QQ 同为 QR dialog；页脚去掉独立插图与重复链接网格，保留导航、版权、音乐 CC-BY 署名。
- **验证。** `node scripts/verify.mjs --shots docs/screenshots` → **12/12 ALL PASS**；另测 1920 / 1366 / 1024 / 768 / 390 / 320 六档无横向溢出。文件仍为原生 HTML/CSS/JS、零外部运行时依赖。

## v15：PRTS × MAD DOG —— 先查设计规范，再让谭雅成为开场主角（历史记录，已被 v22 取代）

针对「不要几何线条 logo，要谭雅特征；先去 GitHub 学别人怎么做；不要每次小改都提交」的反馈，暂停自动发布，先读了公开的 PRTS / 明日方舟设计技能与反 AI 套路仓库，再把全站从 v12–v14 的「终末地式酸黄 + 切角 + 彩虹」收束回 **PRTS 本家：炭黑底、灰白字、冰青信号色 `#18D1FF`、封缄红只给谭雅**。直角、1px 结构线、硬切扫描、巨字出血替代斜切按钮、荧光描边与多层阴影。

- **Tanya 成为开场主体，而不是抽象符。** `#boot15` 先用 6 帧硬切（黑场蓝图 → 狂犬原画＋TANYA → 红底「狂犬／MAD DOG」→ 蓝底 GitHub `@passlife02` → 狂犬主视觉 → 冰青封缄「狂犬」），再进入 PRTS 档案加载界面：超大字「狂犬 / MAD DOG」、Tanya Degurechaff 姓名条、人物档案标签、红色封缄引语、全幅狂犬原画与扫描线。没有旋转雷达、没有彩虹狼头、没有独立 ENTER 按钮。
- **纯文字整屏点击。** 进度到 100% 后只有一行 `点击任意处接入 / CLICK ANYWHERE TO ESTABLISH LINK`；点击、触摸、Enter、空格都能进入。进入的真实手势同时启动 Scott Buckley《Ephemera》并淡出加载层。`?skipboot=1` 只用于测试。
- **首屏是融合的层次，不是单图旁挂。** `sky-duel.webp` 全幅铺在首屏底层并做去饱和、压暗、双渐变遮罩；上叠冰青轨道线、红色「狂犬」封缄、巨型 `PASS / LIFE //02`、`@passlife02` 标签和七张 3D 轮盘卡。轮盘仍会缓转，可拖拽、方向键、滚轮与点卡；前卡带冰青边与红色硬投影，案卷可从侧卡 / 调阅打开。指针移动时背景、轨道环与卡片产生错位。
- **章节统一到同一套 PRTS 语法。** 头部改纯黑方形 masthead（`PL` 青块 + 白色标 + 青 `02`），桌面双侧轨道、底部 dock 同步为直角黑 / 青。作品区回到白纸与黑蓝排版，卡片仍是粗边硬影；图谱是冷黑底 + 冰青选中与关联项；能力区保留 v12 的交互式「五档 + 铸造厂舞台」，但全改直角、青色选中、冷色列表和更完整舞台高度；联络区保留满幅舰群，六条渠道统一成黑底青线方卡，微信 / QQ 同为 QR dialog；页尾是黑底巨字 + 竖幅版画 + 黑青 marquee。
- **零新增运行时依赖。** 本轮只新增 `assets/css/v15.css` 与 `assets/js/v15.js`；九张原创生成图继续实际用于载入、首屏、作品、能力、联络、左轨与页尾。
- **验证。** `scripts/verify.mjs` 已改为 v15：6 帧闪切、加载进度与纯文字提示、零可见按钮、整屏点击进入＋配乐播放、7 卡轮盘、章节交互、QQ / 微信二维码、六档宽度无横向溢出、无障碍标签，全部 **12 / 12 PASS**。
- **发布状态。** 按作者 2026-12-27 的明确要求，v15 不自动 commit / push；远程线上仍可能是 v14（commit `b9e8959`）。本地预览：`http://127.0.0.1:8765/`。设计与研究记录见 [docs/V15-PRTS.md](docs/V15-PRTS.md)。

## v14：MAD DOG CORE —— 彩色闪帧、程序狂犬头与分层轮盘

针对「加载完成必须点击屏幕任意处、不是按钮；开场要先黑屏闪出多种颜色、狂犬 logo 和 GitHub 标签，再进入加载；不要右图 + 胶片带；页面要做成分层立体；恢复可交互轮盘；换掉不合适的配乐」的反馈，v14 把整段开场重做成一条连续演出，并保留 v12 已经完成的蓝图工坊、深空图谱、铸造厂控制台、舰队联络、海报页尾与双侧栏。

- **开场七帧彩色闪帧。** 页面先黑场，随后快速切出 7 帧纯色海报：黑底霓虹线框 → 红底白字「狂犬 / MAD DOG」→ 荧光黄 GitHub `@passlife02` → 青蓝 `MAD DOG / 狂犬` → 满幅癫狂原画 → 桃红 `TANYA DEGURECHAFF` → 黄黑套印「狂犬 + GitHub」。帧与帧直接接成同一张画布，结束时压进加载页，不再有「黑屏—加载页」两套无关舞台。
- **MAD DOG CORE 程序化加载。** 加载页不摆静态大图：SVG 现场画出一只由 5 条渐变色路径构成的狂犬头——尖耳、额心星、三角眼、颧线、鼻口——同时有 4 条 CPU / GPU / MEM / RGB 动态读数、旋转刻度、点阵扫描、三道极光与颗粒。下方进度从 0 到 100；HUD 状态依次经过 `POWER ON → SYNC → LINK READY`。整段开场含闪帧约 2.3–3.2 秒，`prefers-reduced-motion` 下跳过。
- **任意处点击整屏进入，不出现按钮。** 到 100% 后只在底边留一行文字 `● 点击任意处激活 · CLICK ANYWHERE TO BOOT`；没有 ENTER 按钮、没有框、没有图标。鼠标、触摸、Enter 或空格在整屏任意位置都生效；点击屏幕的同一个手势启动配乐并退场。`?skipboot=1` 供调试与旧链接直达首屏。
- **首屏是分层立体，不是「右图 + 数据」。** `#heroOrbit` 重新带回七张 3D 项目卡：自动缓慢旋转，拖拽 / 滚轮 / 方向键切换，点侧卡切前，点前卡或「调阅」打开项目卷宗。轮盘外是 `.h14-bg` 的极光、轨道环、网格与第二只线稿狂犬水墨剪影，再叠 RGB 狂犬徽记、巨幅 `MAD DOG` 字形和 `@passlife02` 贴纸。指针移动时，背景、星环、线稿、徽记与轮盘按不同幅度错位，前后景有真实层次。
- **配乐换成 Scott Buckley《Ephemera》。** 更厚重的电影氛围，替代 v13 不合口味的快速进行曲；CC-BY 4.0 署名写入 `<audio aria-label>`、页尾、NOTICE 与 LICENSE。点屏进入的真实手势同时开始播放；若被浏览器拦截，进入后的首次普通手势会重试，页面顶部「配乐 开 / 关」随时可控。
- **全站版式仍是编辑 / 工业混合系统。** 作品：蓝图桌背景、巨型两行标题、2/3/2 卡片网格、六个筛选、重排动画、悬停硬投影与指针微光、卷宗 dialog。图谱：20 节点 Canvas、真实悬停 / 键盘 / 前后项与关联项。能力：左侧五档班级，右侧铸造厂大屏，一键切换背景 / 标题 / 计数 / 项目清单，操作即停止自动轮播。联络：清晨飞艇舰队整幅背景，GitHub 大卡与 5 条频道，微信与 QQ 同为站点内 QR dialog。双轨、页顶 marquee、页尾海报与底部 dock 始终给出导航与状态。
- **九张原创 AI 同人画作**（`sky-duel`, `mad-dog-boot`, `keyvisual`, `foundry`, `blueprint-desk`, `armada`, `banner-tall`, `field-desk`, `imperial-capital`）分别出现在背景、层叠遮罩、侧轨与页尾。全部由本项目提示词调用生成模型产生，不是官方素材；角色母题属于原权利方，本页非商业同人展示。
- **零外部运行时依赖**：字体、图片、音频、脚本全部同源；无框架、无 Cookie、无追踪。

## 页面与文件

```text
index.html                       开场闪帧 / 彩虹狂犬头 gate / 分层轮盘首屏 / 作品 / 图谱 / 能力 / 联络 / footer / 双轨
assets/css/lab.css               v10 基础运行时与组件样式（被后续主题继承）
assets/css/art-lab.css           七件作品 SVG 封面的文字与图形样式
assets/css/prts.css              v11 过渡层
assets/css/v12.css               v12 章节版式：蓝图工坊 / 深空图谱 / 铸造厂 / 舰队联络 / 海报页尾 / 双侧栏
assets/css/v13.css               v13 狂犬协议：巨型描边字、轮盘与收尾层
assets/css/v14.css               v14 开场、彩虹狂犬头、分层首屏、响应式覆盖
assets/js/content.js             唯一数据源：profile / stats / works / archive / modules / channels
assets/js/art.js                 七件作品封面与档案小图 SVG 生成器
assets/js/lab.js                 进度、轨道轮盘、作品筛选、卷宗、Canvas 星图、能力舞台、频道 / QR、音频
assets/js/prts.js                v11 遗留辅助
assets/js/v14.js                 闪帧 / SVG 狂犬头绘制 / 点击整屏进入 / 指针分层 / 卡片重入场
assets/fonts/                    Saira 可变、JetBrains Mono 400/500/700、Noto Sans SC 900 子集 + OFL
assets/img/gen/                  9 张原创 AI 同人画作（WebP）
assets/img/wechat-qr.png         微信二维码（码体）
assets/img/qq-qr.png             QQ 二维码（裁去界面外框，QQ 3621375063）
assets/img/og-cover.png          1200×630 Open Graph 首屏封面
assets/img/og-boot.png           1200×630 MAD DOG CORE 加载屏社交封面
assets/audio/                    Ephemera — Scott Buckley（CC-BY 4.0），ogg + mp3
scripts/verify.mjs               零依赖 Node + 本地 HTTP + 无头 Chrome CDP 真实交互验收（12 项）
scripts/subset-fonts.mjs         收集中文用字并重建 Noto Sans SC 900 子集
docs/screenshots/                当前 v14 截图（verify --shots 重建）
docs/V14-CORE.md                 v14 设计依据、验证与迭代记录
docs/V13-MADDOG.md / V12-EDITORIAL.md / V11-PRTS.md / V10-EXPERIMENTS.md   历史记录
```

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/preloader-flash.png" alt="v14 开场闪帧：红底白字「狂犬 / MAD DOG」"></td>
    <td width="50%"><img src="docs/screenshots/preloader.png" alt="v14 MAD DOG CORE：彩虹狂犬头、100% 进度与「点击任意处激活」文字提示"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero.png" alt="v14 首屏：PASS LIFE 巨字、RGB 狂犬徽记与分层 7 卡项目轮盘"></td>
    <td><img src="docs/screenshots/tablet-hero.png" alt="v14 平板首屏：分层轮盘与狂犬线稿"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/work.png" alt="01 作品：蓝图工坊、2/3/2 编辑网格与酸黄色块标题"></td>
    <td><img src="docs/screenshots/folio.png" alt="作品卷宗：数据图 + 纸白档案原生 dialog"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/capabilities.png" alt="能力：铸造厂控制台 M.01 工具与算法"></td>
    <td><img src="docs/screenshots/capabilities-alt.png" alt="能力：切换 M.02 视觉与生成"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="联络：舰队黎明背景、GitHub 大卡与微信/QQ/抖音/B站/本站"></td>
    <td><img src="docs/screenshots/contact-qq.png" alt="QQ 扫码 dialog：QQ 号 3621375063，样式与微信二维码一致"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/footer.png" alt="页尾：STAY CURIOUS / KEEP BUILDING 海报、banner-tall 画报与 MAD DOG CORE"></td>
    <td><img src="docs/screenshots/mobile-preloader.png" alt="390px 手机加载屏：彩虹狂犬头、点击任意处激活"></td>
  </tr>
</table>

更多：[桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机首屏](docs/screenshots/mobile-hero.png) · [手机作品](docs/screenshots/mobile-work.png) · [手机图谱](docs/screenshots/mobile-atlas.png) · [手机能力](docs/screenshots/mobile-capabilities.png) · [手机联系](docs/screenshots/mobile-contact.png) · [手机页尾](docs/screenshots/mobile-footer.png) · [320px 首屏](docs/screenshots/mobile-320.png) · [开场闪帧](docs/screenshots/preloader-flash.png)

## 设计与交互语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 开场黑底 `#040507` 上以红、荧光黄、青、桃红、橙 7 帧闪屏和彩虹渐变狂犬线；进入首屏后转为墨黑 / 品红 / 青蓝 / 酸黄的分层夜景；作品章节回到纸白蓝图桌；能力是深色铸造厂；联络是暖金舰队晨光；页尾是墨黑海报。 |
| 排版 | Saira 可变 900 做巨型英文与数字，Noto Sans SC 900 做中文重黑标题，JetBrains Mono 做索引、状态、署名；巨字使用实心、描边、错印三重阴影、贴纸色块四种叠层。 |
| 开场 | 黑场 → 7 帧彩色闪屏 → 彩虹狂犬头 SVG / 读数 / 进度（约 2.3–3.3s）→ 到 100% 只显示文字提示 → 任意处点击 / 触摸 / Enter / 空格进入 → 约 0.6s 退场并起播 Ephemera。无 ENTER 按钮、无独立人物右图与胶片带。 |
| 首屏 | 左列巨型 `PASS LIFE //02`、狂犬贴纸与 CTA；右侧分层：极光与同心星环 → 远处狂犬线稿 → RGB 徽记与星点 → 真实 3D 轮盘（7 张项目卡，自动转、拖拽、方向键、滚轮、点侧卡 / 前卡 / 调阅），所有层按指针产生不同幅度视差；底部四统计与跑马灯。 |
| 其他章节 | 作品：6 筛选 + 7 卡 + 13 条目录 + 卷宗 + 重排动画与微光；图谱：20 节点 Canvas + 悬停 / 键盘 / 上下项 / 关联项；能力：5 班次切换舞台，4s 自动轮播，操作即停；联络：舰队背景 + GitHub 大卡 + 5 行频道 + 微信 / QQ 同款 QR；页尾：海报字 + 画报 + 版权 + 跑马灯。 |
| 动效与反馈 | 闪帧 / 线描 / 扫描 / 极光 / 进度 / 点击退场；轮盘自动与手动旋转、指针视差；作品卡错峰入场、悬停抬升硬影 + 微光；筛选重排；能力切换换图 / 换色 / 换列表；图谱节点呼吸；QR dialog 缩放入场。全部在 `prefers-reduced-motion` 或 `?skipboot=1` 下关闭待机动画。 |
| 可访问性 | 语义化 header / nav / main / footer；dialog 有标签；章节锚点管理焦点；所有控件具名且 `focus-visible`；`#heroOrbit` 可聚焦并响应方向键 / Home / End；隐藏 `#preEnter` 仅作为键盘 / 读屏桥接；真实点击才开始音频，顶部可随时静音。 |

## 资产与许可

| 资产 | 来源与边界 |
| --- | --- |
| 九张原创 AI 同人画作 `assets/img/gen/*.webp` | `keyvisual`, `mad-dog-boot`, `imperial-capital`, `field-desk` 于 2026-12-26 生成；`sky-duel`, `foundry`, `blueprint-desk`, `banner-tall`, `armada` 于 2026-12-27 生成。作者撰写提示词、图像模型直接生成，非官方截图 / 立绘；不上传官方图做输入。 |
| 角色原型参考 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会。本站非官方、无隶属；仓库不含官方图片、语音、动画或官方音乐。 |
| 设计研究 | 公开的《明日方舟》/《明日方舟：终末地》官网界面、开源 UI 研究项目，以及 [Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/) 的公开截图与版式分析。只研究构图、层级、动效节奏；未复用参考站代码、Logo、截图或游戏素材。 |
| Scott Buckley —《Ephemera》 | **CC-BY 4.0，非本站原创**。`assets/audio/ephemera-scott-buckley.{ogg,mp3}`，scottbuckley.com.au；署名与许可见页脚、`aria-label`、[NOTICE.md](NOTICE.md)。 |
| Saira / JetBrains Mono / Noto Sans SC | **SIL OFL 1.1**，许可在 `assets/fonts/`，本地自托管。 |
| 二维码 / 社交账号 | 微信与 QQ 二维码由号主本人提供；均裁去界面外框只留码体。资料在 `assets/js/content.js`：微信 `YF13282189190`、QQ `3621375063`、抖音 `37465852161`、B 站 `411035677`、GitHub `passlife02`。 |
| 其余代码、SVG、CSS、文案、站点截图 | 本项目原创，MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利。 |

运行时全部同源：无 Google Fonts、CDN、统计脚本、第三方 API 或追踪。

## 本地与验收

```powershell
# 任意静态服务器（需支持 Range，保证 <audio> 时长与拖动）
python -m http.server 8765
# http://127.0.0.1:8765/                       完整开场 → 彩虹狂犬头加载 → 点击屏幕任意处进入
# http://127.0.0.1:8765/?skipboot=1            调试时直接跳进首屏

node scripts/verify.mjs                          # 12 项真实浏览器检查（零 npm 依赖）
node scripts/verify.mjs --shots docs/screenshots # 同时刷新文档截图
node scripts/verify.mjs --only "gate hero"       # 只跑名称匹配项（调试）
node scripts/subset-fonts.mjs                    # 改中文文案后重建 Noto 子集（需 fonttools + brotli）
```

最近结果：**12 / 12 checks passed — ALL GREEN**（完整记录见 [docs/V14-CORE.md](docs/V14-CORE.md)）。`scripts/verify.mjs` 自带 Range 静态服务器，启动独立临时 profile 的无头 Chrome，通过 CDP 做真实点击 / 键盘 / 拖拽 / 截图：

| 分组 | 覆盖 |
| --- | --- |
| 静态 / 数据 | v14 文件、闪屏、原创画、音频；6/6 频道 linked，QQ / 微信均为 QR dialog；B 站 UID 正确；脚本语法与体积；已退役的 v12/v13 脚本与旧音乐不再引用 |
| 开场与配乐 | 7 帧彩色闪屏；SVG 狂犬头 5 条路径与 4 条读数已绘制；100% 后只出现文字提示（不是按钮，`#preEnter` 屏幕外不占布局）；真实指针点击空白处进入；页面恢复、轮盘 7 卡、`Ephemera` 约 338s 起播并同步顶部「配乐 开」 |
| 首屏 / 作品 | 极光 / RGB 狂犬徽记 / MAD DOG 线稿与 7 卡轮盘；自动 + 方向键 + 拖拽 + 指针分层 + 卷宗；作品 7 卡 / 6 筛选 / 13 条目录，筛选重排、悬停抬升 + 微光、卷宗可开可 Esc；滚动时 masthead 贴顶 |
| 图谱 / 能力 / 联络 / 页尾 | Canvas 约 3k 亮像素；hover 标签可读；next / prev / 关联项 / 筛选；能力 5 tab，M.02 换背景 / 标题 / 列表 / 计数，操作即停轮播，19 个条目可开卷宗；联络舰队背景、5 行频道 + GitHub 大卡、WeChat / QQ QR dialog、B 站真实链接；页尾画报、侧轨、5 进度点、Scott Buckley 署名 |
| 响应式 / 可访问性 | 1920 / 1366 / 1024 / 768 / 390 / 320 全部无横向溢出；390 载入 / 首屏不裁字；320 仍有可读前卡；所有按钮 / 链接 / dialog 有名称；5 个 tab 具 `role=tab` / aria-selected；无未捕获运行时错误 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 只覆盖 `docs/screenshots/` 同名截图。每次大改请清理已退役的旧截图。

## 版本

v14 **MAD DOG CORE** 为当前版本（2026-12-27）。设计依据、失败记录与迭代验证见 [docs/V14-CORE.md](docs/V14-CORE.md)；v13 / v12 / v11 / v10 历史见 `docs/V13-MADDOG.md`、`docs/V12-EDITORIAL.md`、`docs/V11-PRTS.md`、`docs/V10-EXPERIMENTS.md` 与 [CHANGELOG.md](CHANGELOG.md)；来源、音乐许可与同人边界见 [NOTICE.md](NOTICE.md)。
