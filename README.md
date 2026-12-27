<div align="center">

<img src="docs/screenshots/preloader.png" alt="PASS LIFE // 02 v12：自动播放的电影感载入画面，巨幅排版、原画和六格美术胶片带" width="100%">

# PASS LIFE // 02 — EDITORIAL / FIELD ARCHIVE

**独立开发者 · 创意工程师的个人作品档案、实验场与联络终端。**

[**在线访问 ↗**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-f3f0e6?style=flat-square&labelColor=111417)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-e7ff00?style=flat-square&labelColor=111417)
![Checks](https://img.shields.io/badge/verify-12_passed-e7ff00?style=flat-square&labelColor=111417)
![License](https://img.shields.io/badge/code-MIT-ff2d8d?style=flat-square&labelColor=111417)

</div>

## v12：EDITORIAL / FIELD ARCHIVE

依据「加载页不要单独的 ENTER 按钮、动效要真的在动、作品 / 能力 / 联络三块重做、画面要有层次，多放生成美术，页顶侧栏页尾也要有内容，QQ 和微信一样」的反馈，v12 推翻了 v11 的暗色 PRTS 卡片皮肤，按 **Endfield 式工业编辑设计** 重做「页顶—首屏—作品—图谱—能力—联系—页尾」整条阅读路径：纸白 `#f3f0e6` × 墨黑 `#111417` 为底，酸黄 `#e7ff00` 为主信号色，亮粉 `#ff2d8d` 做套印错位，青 `#63e5ff` 只做信息强调；硬边、切角、粗描边、重字重、印刷网点和贯穿全站的顶栏 / 侧栏 / 页尾。

- **自动装载动画 · 无可见按钮，约 3 秒后自动进入。** 新的 `#preload` 是完整编辑海报：左侧 `LOADING / PASS LIFE //02` 巨字、一句主张、状态机；右侧 `sky-duel.webp` 全高展示；底部一条自动滚动的六格美术胶片带（mad dog / foundry / blueprint / armada / field desk / key visual），下方 48 格信号进度条与大号百分比实时推进。进度条约 2.3 秒走完 100%，620ms 后由 `watchGate()` 自动触发隐藏的 `#preEnter`，原页面恢复可操作。`#preEnter` 仅保留给无障碍 / 键盘焦点，定位在屏幕外，屏幕上没有「ENTER」按钮。`?skipboot=1` / `prefers-reduced-motion` 可直接跳过。
- **配乐改由第一次真实手势起播。** 等待装载页关闭后，第一次点击 / 触摸 / 滚动 / 按键（不是专门的按钮）就起播 Scott Buckley《Juggernaut》（CC-BY 4.0，03:42，循环）；顶部「配乐 开/关」随时同步状态，`aria-pressed` / localStorage 偏好保留。
- **新首屏 · 干净的编辑海报。** 顶栏上缘是持续滚动的黑字荧光黄信息带，下面是纸白 masthead（PL 方块标、`PASS LIFE //02`、4 个章节导航、时钟、配乐开关）。首屏左列：黑墨巨型 `PASS`（粉色套印错位）+ 描边 `LIFE` + 酸黄 `//02` 标、宣言、双按钮与四统计；右侧是完整、不裁切、不遮挡的 `sky-duel.webp` 全高人物画，配荧光角签、竖排 `2026` 与画框下说明。纸白底有 68px 制图网格、随机噪点、浅粉/浅青套印线和一块竖向酸黄色块；原首屏 HUD 与底部导航都移出首屏，画面干净但细节密集。
- **01 作品 · 蓝图工坊。** 浅色纸张上铺 `blueprint-desk.webp` 实景制图桌（右侧占 42% 渐隐入纸底）；巨型两行标题「七个项目，七种做法。」以酸黄块叠印，右侧黑底黄字现场便笺。六枚矩形筛选（全部 07 / 工具 01 / 视觉 02 / 产品 02 / 系统 01 / 游戏 01）带即时计数；七张项目卡是 2/3/2 的编辑网格，黑色粗框 + 硬投影，封面 SVG 保持原样并放大显示。悬停时卡片硬边平移、阴影变化、封面外层亮起洋红强调线；筛选切换有重新排版的入场动效。13 个仓库是双列目录，不再像表格。点击卡片 / 链接打开纸白卷宗 dialog。
- **02 图谱 · 深空坐标网。** 深墨蓝 `#05111b` 章节，顶部黑黄警示条、左右双色强调字。Canvas 20 节点星座图带金青节点、连线、悬停高亮标签与键盘导航；右侧联动面板保留完整信息 + 真实关联项（可点击切换），三枚筛选与上一项 / 下一项保留。底部有 `PRTS // COORDINATE DATA` 编号。
- **03 能力 · 铸造厂控制台（重做）。** 不再用五张并排 bento 卡片。整节改为交互式说明台：左侧五行巨型可切换索引（`M.01–M.05`、中文标题、英文副题、数量 05/04/03/05/02，酸黄高亮条）；右侧 `foundry.webp` 玻璃培养舱铸造厂全幅舞台（随分类换色调与缩放），大字标题、说明、`BUILDS` 计数与 5/4/3/5/2 行项目长条按钮（可打开卷宗）。点击 / 键盘切换分类；默认每 4 秒自动切换，一旦用户操作即暂停自动轮播，保证舒适与可控。
- **04 联络 · 舰队黎明（重做）。** `armada.webp` 晨曦飞艇舰队全幅背景，深墨渐变保证对比；巨型标题「有想法？来聊聊。」配酸黄大色块，左侧黑底 GitHub 名片（`@passlife02`、复制代号、叠印的巨型 @ 线条），右侧五条等宽等高频道行：微信、QQ、抖音、B 站、本站（GitHub 已占左侧大卡，合计 6 个频道全部在线）。**QQ 与微信一样，点击即打开二维码 dialog**（`qq-qr.png` / `wechat-qr.png`），提示分别写「打开 QQ 扫一扫」与「在微信中扫一扫」；其他频道直达真实主页，B 站 UID 411035677。
- **页顶 / 侧栏 / 页尾都有内容。** 固定纸白 masthead 在滚动后贴顶；左侧 62px 固定竖栏带 `banner-tall.webp` 海报暗纹、五枚章节序号（滚动自动高亮）、GitHub / B 站快捷入口；右侧 32px 细轨带竖排文字与 5 颗章节进度点；底部浮动导航胶囊在离开首屏后出现。页尾是独立海报：超大 `STAY CURIOUS. / KEEP BUILDING.`、链接、版权与合作声明（注明原创 AI 同人视觉、非官方，音乐 CC-BY 4.0），右侧 `banner-tall.webp` 画报，底部荧光黄信息带由 `KEEP BUILDING` 等词循环滚动。
- **美术素材扩至 9 张原创生成原画。** 在 v11 四张基础上新增 `sky-duel.webp`（完整动态施法全身像：首屏与装载页主视觉）、`foundry.webp`（能力铸造厂）、`blueprint-desk.webp`（作品蓝图桌面）、`banner-tall.webp`（版画风竖幅：侧栏暗纹、页尾画报、loader 胶片带）、`armada.webp`（联络页晨曦飞艇舰队）；加上 `keyvisual / mad-dog-boot / imperial-capital / field-desk`，每张都实际出现在页面背景或叙事中。
- **零外部运行时依赖**：字体、图片、音频、脚本全部同源；无框架、无 Cookie、无追踪。

## 页面与文件

```text
index.html                       单页：preload / 首屏 / 作品 / 图谱 / 能力 / 联络 / footer + 双侧栏
assets/css/lab.css               v10 基础运行时与组件样式（保留并被 v12 重绘）
assets/css/art-lab.css           七件作品 SVG 封面中的文字与图形样式
assets/css/prts.css              v11 过渡层（部分组件结构沿用，v12 覆盖其颜色/版式）
assets/css/v12.css               v12 EDITORIAL 主视觉：纸白墨黑 + 酸黄 + 亮粉、全站版式重写、响应式
assets/js/content.js             唯一数据源：profile / stats / works / archive / modules / channels
assets/js/art.js                 七件作品封面与档案小图 SVG 生成器
assets/js/lab.js                 装载场 / 作品筛选 / 卷宗 / Canvas 星图 / 能力控制台 / 频道 / QR / BGM
assets/js/prts.js                v11 遗留开场辅助（在 v12 下不负责门禁；门禁由 v12.js 自动接管）
assets/js/v12.js                 自动通关、隐藏按钮、首次手势起播、滚动显现、章节高亮、故障转场
assets/fonts/                    Saira 可变、JetBrains Mono 400/500/700、Noto Sans SC 900 子集 + OFL
assets/img/gen/                  9 张原创 AI 同人画作（WebP）
assets/img/wechat-qr.png         微信二维码（扫码添加）
assets/img/qq-qr.png             用户提供的 QQ 二维码，裁去界面外框（扫码添加，QQ 3621375063）
assets/img/og-cover.png          1200×630 Open Graph 首屏封面（由当前截图生成）
assets/img/og-boot.png           1200×630 载入海报社交封面
assets/audio/                    Juggernaut（Scott Buckley，CC-BY 4.0），ogg + mp3 双格式
scripts/verify.mjs               零依赖 Node + 本地 HTTP + 无头 Chrome CDP 真实交互验收（12 项）
scripts/subset-fonts.mjs         收集中文用字并重建 Noto Sans SC 900 子集
docs/screenshots/                当前 v12 文档截图（由 verify --shots 重建）
docs/V12-EDITORIAL.md            v12 设计调研、40 轮检查记录、失败与修复
docs/V10-EXPERIMENTS.md           v10 的 40 轮实验记录（历史）
docs/V11-PRTS.md                 v11 的改版取舍（历史）
```

旧 v5–v11 的专用运行时 / 皮肤已经清理或仅作为过渡样式保留；历史在 git 与 [CHANGELOG.md](CHANGELOG.md) 中。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/preloader.png" alt="v12 自动装载：LOADING PASS LIFE //02、天空对决主视觉、胶片带与 100% 进度"></td>
    <td width="50%"><img src="docs/screenshots/hero.png" alt="v12 首屏：纸白底黑墨巨字、酸黄几何与 sky-duel 全身原画"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/work.png" alt="01 作品：蓝图工坊、编辑网格与酸黄色块标题"></td>
    <td><img src="docs/screenshots/folio.png" alt="作品卷宗：数据图 + 纸白档案原生 dialog"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/capabilities.png" alt="03 能力：铸造厂控制台 M.01 工具与算法"></td>
    <td><img src="docs/screenshots/capabilities-alt.png" alt="03 能力：切换 M.02 视觉与生成，背景与高亮同步变化"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="04 联络：舰队黎明背景、GitHub 大卡与微信/QQ/抖音/B站/本站"></td>
    <td><img src="docs/screenshots/contact-qq.png" alt="QQ 扫码 dialog：QQ 号 3621375063，样式与微信二维码一致"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/atlas.png" alt="02 图谱：深空 20 节点星座与联动面板"></td>
    <td><img src="docs/screenshots/footer.png" alt="页尾：STAY CURIOUS / KEEP BUILDING 海报与 banner-tall 画报"></td>
  </tr>
</table>

更多：[桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机载入](docs/screenshots/mobile-preloader.png) · [手机首屏](docs/screenshots/mobile-hero.png) · [手机作品](docs/screenshots/mobile-work.png) · [手机图谱](docs/screenshots/mobile-atlas.png) · [手机能力](docs/screenshots/mobile-capabilities.png) · [手机联系](docs/screenshots/mobile-contact.png) · [手机页尾](docs/screenshots/mobile-footer.png) · [320px 首屏](docs/screenshots/mobile-320.png) · [平板首屏](docs/screenshots/tablet-hero.png) · [平板图谱](docs/screenshots/tablet-atlas.png)

## 设计语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 纸白 `#f3f0e6` / 墨黑 `#111417` / 深墨蓝 `#05111b`；酸黄 `#e7ff00` 作唯一主信号色，亮粉 `#ff2d8d` 做套印错位，青 `#63e5ff` 与橙 `#ff7a2f` 做信息层级；章节背景分别取自五张新原画。 |
| 排版 | Saira 可变 900 做巨型英文字与超大数字；Noto Sans SC 900 做重黑中文标题；JetBrains Mono 做编号、状态行、说明。标题组合实心 / 描边 / 套印偏移 / 酸黄色块四种手法，全部无圆角或极小圆角。 |
| 编辑结构 | 不是「一堆卡片」：首屏是海报；作品是制图桌 + 编辑网格；图谱是深空仪表；能力是左侧章节索引 + 右侧舞台；联络是整幅舰队背景上的黑底名单；页尾是第二张海报。每个章节有独立构图与背景，而不只是换颜色。 |
| 动效 | 载入页 2.3s 推进 + 620ms 自动进入 + 6 格胶片带滚动；首屏缓慢视差与描边闪动；作品卡 hover 抬起 / 筛选重新排序动画；能力自动轮换 4s + 操作即暂停；图谱节点呼吸与轨迹流动；二维码 dialog 缩放入场。所有动画在 `prefers-reduced-motion` 下停止。 |
| 可访问性 | 语义化 header/nav/main/footer，dialog 有标签，隐藏的 `#preEnter` 仅在屏幕外不进入 tab 顺序；章节锚点会移动键盘焦点；对比度以纸白黑字 / 黑底白字为主，所有交互控件有名称、focus-visible 描边；音频默认暂停，首次普通手势起播，用户可随时静音。 |
| 自托管字体 | Saira 可变 1 文件；JetBrains Mono 3 字重；Noto Sans SC 900 子集动态重建（见验收输出）。 |

## 资产与许可

| 资产 | 来源与边界 |
| --- | --- |
| 九张原创 AI 同人画作 `assets/img/gen/*.webp` | `keyvisual`, `mad-dog-boot`, `imperial-capital`, `field-desk` 于 2026-12-26 生成；`sky-duel`, `foundry`, `blueprint-desk`, `banner-tall`, `armada` 于 2026-12-27 为 v12 新生成。均由本项目作者写提示词、图像模型直接生成，不是官方截图/立绘，也不使用官方图作输入。允许在本非商业同人项目中展示；不授予原作角色/世界观权利。 |
| 角色原型参考 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会。本站与权利方无关联、非官方合作；仓库不含官方图片、语音、动画或官方音乐。 |
| 设计研究 | 公开的明日方舟 / 明日方舟：终末地官网、官方界面、Endfield UI Skill 与 [Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/) 仅用于构图、层级、动效节奏研究；没有复用其代码、Logo、截图或游戏素材。 |
| Scott Buckley —《Juggernaut》 | **CC-BY 4.0，非本站原创**。音频在 `assets/audio/`，署名与许可链接在页脚、按钮 `aria-label` 与 [NOTICE.md](NOTICE.md)；不适用仓库 MIT。 |
| Saira / JetBrains Mono / Noto Sans SC | **SIL OFL 1.1**，许可在 `assets/fonts/`；全部本地自托管。 |
| 二维码 / 社交账号 | 微信二维码与 QQ 二维码均由号主本人提供；QQ 二维码裁去周围白边保留码体。配置集中在 `assets/js/content.js`：微信 `YF13282189190`、QQ `3621375063`、抖音 `37465852161`、B 站 `411035677`、GitHub `passlife02`。 |
| 其余代码、SVG、CSS、文案、站点截图 | 本项目原创，MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利。 |

运行时全部同源：无 Google Fonts、CDN、统计脚本、第三方 API 或追踪。

## 本地与验收

```powershell
# 任意静态服务器（需支持 Range，保证 <audio> 时长与拖动）
python -m http.server 8765
# http://127.0.0.1:8765/                       完整自动装载 → 页面；首次普通手势起播配乐
# http://127.0.0.1:8765/?skipboot=1            跳过装载（调试 / 直接深链）

node scripts/verify.mjs                          # 12 项真实浏览器检查（零 npm 依赖）
node scripts/verify.mjs --shots docs/screenshots # 同时刷新文档截图
node scripts/verify.mjs --only "loader atlas"   # 只跑名称匹配项（调试）
node scripts/subset-fonts.mjs                    # 改中文文案后重建 Noto 子集（需 fonttools + brotli）
```

最近结果：**12 / 12 checks passed — ALL GREEN**（日志与 40 轮记录见 [docs/V12-EDITORIAL.md](docs/V12-EDITORIAL.md)）。`scripts/verify.mjs` 自带 Range 静态服务器，启动独立临时 profile 的无头 Chrome，通过 CDP 做真实点击 / 键盘 / 拖拽 / 截图：

| 分组 | 覆盖 |
| --- | --- |
| 静态 / 数据 | 9 张原创图 + QQ 二维码存在；6/6 频道 linked，QQ / 微信均指向 QR dialog；B 站 UID 正确；脚本语法与体积；已退役 v11 画廊 / 旧运行时不再被引用 |
| 载入与配乐 | 无可见 ENTER（屏幕外 / opacity 0 / 不可点）；进度到 100%、约 2–3s 自动 `entered`、装载层 `hidden`、页面恢复；首次普通手势后音频 `currentTime>0`、时长 ~222s、按钮 `aria-pressed`；`prefers-reduced-motion` / `?skipboot=1` 跳过 |
| 首屏 / 作品 | 1440×1000 `sky-duel` 完整可读、无覆盖 HUD、标题 / 宣言 / CTA / 统计齐全、首屏不显示底部 dock；视差响应；最新项目 open dossier；六枚筛选计数 7 / 1 / 2 / 2 / 1 / 1；筛选重排动画；七张卡 hover 抬升；原生卷宗打开 / Esc |
| 图谱 / 能力 / 联络 / 页尾 | Canvas 实际绘制 3k+ 亮像素；hover 标签颜色可读；next / prev / 关联项 / 筛选 / 键盘；5 类能力 tab 初始 M.01 + 切到 M.02 换色 / 换列表 / 换计数、自动轮播在操作后暂停、5 类共 19 个条目均可开卷宗；armada 背景、频道行 5 张 + GitHub 大卡、微信 QR、QQ QR（标题 / 号码 / 提示）、B 站真实 href；footer 画报、侧栏海报暗纹、5 颗进度点、底部导航 |
| 响应式 / 可访问性 | 1920 / 1366 / 1024 / 768 / 390 / 320 全部 `scrollWidth === clientWidth`；390 载入与首屏无截断；所有按钮 / 链接 / dialog 有可读名称；控制台 5 个 tab 有 `role=tab` / aria-selected；无未捕获运行时错误 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 只覆盖 `docs/screenshots/` 同名截图。每次大改请清理 `docs/screenshots/` 中已退役的旧图。

## 版本

v12 为当前版本（2026-12-27）。设计依据与 40 轮检查见 [docs/V12-EDITORIAL.md](docs/V12-EDITORIAL.md)；历史版本见 [docs/V11-PRTS.md](docs/V11-PRTS.md)、[docs/V10-EXPERIMENTS.md](docs/V10-EXPERIMENTS.md) 与 [CHANGELOG.md](CHANGELOG.md)；来源与同人边界见 [NOTICE.md](NOTICE.md)。
