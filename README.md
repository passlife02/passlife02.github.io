<div align="center">

<img src="docs/screenshots/preloader.png" alt="PASS LIFE // 02 v13：狂犬 MAD DOG 装载屏，满幅原画、巨型套印字与“任意处点击进入”文本提示" width="100%">

# PASS LIFE // 02 — MAD DOG PROTOCOL

**七个项目、二十个仓库、五套工具，一张可以亲手转动的立体桌面。**

[**在线访问 ↗**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-121819?style=flat-square&labelColor=121819)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-f0ff30?style=flat-square&labelColor=121819)
![Checks](https://img.shields.io/badge/verify-12_passed-f0ff30?style=flat-square&labelColor=121819)
![License](https://img.shields.io/badge/code-MIT-ff2e88?style=flat-square&labelColor=121819)

</div>

## v13：MAD DOG PROTOCOL

v13 针对「装载页按钮碍眼、切换方式像割裂的图片轮播、首屏变成孤立人物图、之前可转动的轮盘不见了、配乐不对味、整体仍不够有层次」而重做。保留 v12 已经建立的蓝图工坊、深空图谱、铸造厂控制台、舰队联络与海报页尾；**只重构开场体验、首屏构图、配乐，并强化各处的交互反馈与贯穿页面的视觉系统**。

- **开场是一次完整的演出，而不是海报 + 按钮。** 先黑场，随后 1.5 秒内快速切换 7 帧彩色闪屏：黑底警备框 → 红底巨型「狂犬 / MAD DOG」→ 荧光黄 GitHub `@passlife02` → 青蓝 `MAD DOG / 狂犬` → 满幅狂犬原画 → 桃红 `TANYA DEGURECHAFF` → 黄黑套印「狂犬 + GitHub」。它不是独立的小动画，结束后直接压进同一张画布的全屏装载页。
- **装载页：满幅狂犬、巨字、海报层级，零独立按钮。** 右侧 55% 是失控狂笑的狂犬主视觉，左上是真正的巨大「狂犬 / MAD DOG」描边字，下接 `TANYA DEGURECHAFF`、原句、GitHub 标签、`203RD` 编号、信号圆章、侧边竖排档案字。进度从 0 到 100，数字、刻度、状态和顶部 `TANYA BROADCAST / CHANNEL 13` 联动。
- **加载完毕后，点击屏幕任意处进入。** 屏幕上没有 ENTER 按钮或按钮状方框；只有一行文字提示「● 任意处点击进入 `CLICK ANYWHERE TO ENTER`」。整张装载屏是可点击区域，手指 / 鼠标点击任意位置或按 Enter / 空格均可进入；隐藏的 `#preEnter` 只用于无障碍桥接与测试，不占可见布局。`?skipboot=1` 给调试与旧链接使用。
- **进入后的首屏是一张有前后景的立体模型。** 不再把一张人物图单独放在右侧：`PASS LIFE // 02` 巨型字压在左列，背后是半透明第一张狂犬原画碎片与印章；右半是**重新归来的七张项目轮盘**，自动缓慢旋转，支持拖拽、滚轮、← / →、点击侧卡切前、点前卡 / 「调阅」打开卷宗。轮盘后是第二张燃烧帝都原画（青色面罩 + 红色面罩）与巨型「狂犬」线稿，底部有青蓝电磁弧与暗网格。人物、字、轮盘和空气层在鼠标移动时以不同幅度错位；手机上自动收窄为三张前卡可见。
- **新的配乐《Volatile Reaction》by Kevin MacLeod。** 音色更狂、有鼓点，替代此前不合适的缓慢乐曲；CC-BY 4.0 署名保留在 `<audio aria-label>`、页尾与 NOTICE。**点击屏幕进入的这个真实手势**同时起播音乐，后续若被浏览器策略拦截，普通手势会重试，顶部「配乐 开 / 关」随时可控。
- **作品 / 能力 / 联络不是只换配色。** 作品章节仍是蓝图桌背景 + 巨型两行标题 + 2/3/2 编辑网格：筛选会触发重新入场动画，每张卡跟随指针有一束微光，悬停有硬投影抬升，点击打开卷宗。能力章节是铸造厂控制台：左侧五条班级按索引排列，点击后舞台切背景、色调、标题、计数和项目清单，操作即停止自动轮播。联络章节以清晨飞艇舰队为整幅背景：左侧 GitHub 名片，右侧 5 条频道；**QQ 与微信同款 QR dialog**，其余直达真实主页。
- **页顶、双侧轨、页尾始终有内容。** 顶部信息带 + 纸白 masthead 滚动贴顶；左轨有 `banner-tall` 海报暗纹、序号与 GitHub / B 站快捷入口；右轨有竖排索引和 5 颗进度点；页尾是 `STAY CURIOUS. / KEEP BUILDING.` 海报、链接、版权、画报与滚动信息带，并在首屏以外显示底部导航。
- **九张原创 AI 同人画作贯穿全站。** `mad-dog-boot` 与 `keyvisual` 在首屏做遮罩碎片；`foundry` 是能力舞台；`blueprint-desk` 是作品背景；`armada` 是联络背景；`banner-tall` 在侧轨和页尾；其余留在素材库 / 历史层。全部非官方、不含官方图片。
- **零外部依赖**：字体、图片、音频、脚本全部同源；无框架、无 Cookie、无追踪。

## 页面与文件

```text
index.html                       单页：开场闪帧 + 装载 gate / 首屏 / 作品 / 图谱 / 能力 / 联络 / footer + 双侧栏
assets/css/lab.css               v10 基础运行时与组件样式（被新主题继承）
assets/css/art-lab.css           七件作品 SVG 封面的文字与图形样式
assets/css/prts.css              v11 过渡层
assets/css/v12.css               v12 章节版式：蓝图工坊 / 深空图谱 / 铸造厂 / 舰队联络 / 海报页尾 / 双侧栏
assets/css/v13.css               v13 狂犬协议：闪帧、装载 gate、分层首屏、轮盘、卡片交互强化、响应式
assets/js/content.js             唯一数据源：profile / stats / works / archive / modules / channels
assets/js/art.js                 七件作品封面与档案小图 SVG 生成器
assets/js/lab.js                 装载进度、轨道轮盘、作品筛选、卷宗、Canvas 星图、能力舞台、频道 / QR、音频
assets/js/prts.js                v11 遗留过渡辅助
assets/js/v13.js                 点击任意处进入、首次手势起播、指针深度视差、卡片入场与激活导轨
assets/fonts/                    Saira 可变、JetBrains Mono 400/500/700、Noto Sans SC 900 子集 + OFL
assets/img/gen/                  9 张原创 AI 同人画作（WebP）
assets/img/wechat-qr.png         微信二维码
assets/img/qq-qr.png             QQ 二维码（裁去界面外框，QQ 3621375063）
assets/img/og-cover.png          1200×630 Open Graph 首屏封面
assets/img/og-boot.png           1200×630 狂犬装载屏社交封面
assets/audio/                    Volatile Reaction — Kevin MacLeod（CC-BY 4.0），ogg + mp3
scripts/verify.mjs               零依赖 Node + 本地 HTTP + 无头 Chrome CDP 真实交互验收（12 项）
scripts/subset-fonts.mjs         收集中文用字并重建 Noto Sans SC 900 子集
docs/screenshots/                当前 v13 截图（verify --shots 重建）
docs/V13-MADDOG.md               v13 设计依据、验证与 40 轮迭代记录
docs/V12-EDITORIAL.md / V11-PRTS.md / V10-EXPERIMENTS.md   历史记录
```

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/preloader-flash.png" alt="v13 开场闪帧：红底白字「狂犬 / MAD DOG」"></td>
    <td width="50%"><img src="docs/screenshots/preloader.png" alt="v13 装载 gate：满幅狂犬、100% 进度、文字提示「任意处点击进入」"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero.png" alt="v13 首屏：PASS LIFE 巨字、狂犬分层原画、七张项目轮盘"></td>
    <td><img src="docs/screenshots/tablet-hero.png" alt="v13 平板首屏：轮盘与狂犬碎片"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/work.png" alt="01 作品：蓝图工坊、编辑网格与酸黄色块标题"></td>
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
    <td><img src="docs/screenshots/atlas.png" alt="02 图谱：深空 20 节点星座与联动面板"></td>
    <td><img src="docs/screenshots/footer.png" alt="页尾：STAY CURIOUS / KEEP BUILDING 海报与 banner-tall 画报"></td>
  </tr>
</table>

更多：[桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机开场](docs/screenshots/mobile-preloader.png) · [手机首屏](docs/screenshots/mobile-hero.png) · [手机作品](docs/screenshots/mobile-work.png) · [手机图谱](docs/screenshots/mobile-atlas.png) · [手机能力](docs/screenshots/mobile-capabilities.png) · [手机联系](docs/screenshots/mobile-contact.png) · [手机页尾](docs/screenshots/mobile-footer.png) · [320px 首屏](docs/screenshots/mobile-320.png)

## 设计与交互语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 首屏 / 装载以墨黑 `#060a0c` 为底，酸黄 `#f0ff30` 作主信号，亮粉 `#ff2e88` 做错印，青 `#37e8ff` 做信息；作品 / 图谱 / 能力 / 联络 / 页尾继续 v12 的「纸白 × 墨黑 × 酸黄 × 品红」工业编辑系统，每章有自己的原画与构图。 |
| 排版 | Saira 可变 900 做巨型英文 / 数字，Noto Sans SC 900 做中文重黑标题，JetBrains Mono 做索引、状态、署名；巨字使用实心、描边、错印三重阴影、贴纸色块四种叠层。 |
| 开场 | 黑场 → 7 帧彩色闪屏（1.5s）→ 满幅狂犬装载区 → 约 2.3–3.3s 到 100% → 文字提示，**点击屏幕任意处**（或 Enter / 空格）进入 → 0.64s 退场。没有独立 ENTER 按钮。 |
| 首屏 | 左侧标题 / 行动；右侧真实 3D 轮盘（7 张项目卡，自动转动、拖拽、方向键、滚轮、点击切换、前卡打开卷宗）；底部信息条、四统计、LED 跑马灯；两张原画只作遮罩层碎片，不出现“右侧大图 + 下方胶片带”。 |
| 其他章节 | 作品：6 筛选 + 7 卡 + 13 条目录 + 卷宗；图谱：20 节点 Canvas + 悬停 / 键盘 / 上下项 / 关联项；能力：5 班次切换舞台，4s 自动轮播，操作即停；联络：舰队背景 + GitHub 大卡 + 5 行频道 + 微信 / QQ 同款 QR；页尾：海报字 + 画报 + 版权 + 跑马灯。 |
| 动效与反馈 | 开场闪帧 / 进度 / 光斑 / 退场；首屏轮盘自动与手动旋转、指针视差、背景遮罩；作品卡错峰入场、悬停抬升硬阴影 + 指针微光；筛选重排；能力切换换图 / 换色 / 换列表；图谱节点呼吸；QR dialog 缩放入场。所有动画在 `prefers-reduced-motion` 下停止。 |
| 可访问性 | 语义化 header / nav / main / footer；dialog 有标签；章节锚点管理焦点；所有控件具名且 `focus-visible`；`#heroOrbit` 为可聚焦 `role=group`；音频仅由真实手势起播并随时可关；`#preEnter` 屏幕外隐藏并保留给键盘。 |

## 资产与许可

| 资产 | 来源与边界 |
| --- | --- |
| 九张原创 AI 同人画作 `assets/img/gen/*.webp` | `keyvisual`, `mad-dog-boot`, `imperial-capital`, `field-desk` 于 2026-12-26 生成；`sky-duel`, `foundry`, `blueprint-desk`, `banner-tall`, `armada` 于 2026-12-27 生成。作者撰写提示词、图像模型直接生成，非官方截图 / 立绘；不上传官方图做输入。 |
| 角色原型参考 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会。本站非官方、无隶属；仓库不含官方图片、语音、动画或官方音乐。 |
| 设计研究 | 公开的《明日方舟》/《明日方舟：终末地》官网界面、开源 UI 研究项目，以及 [Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/) 的公开截图与版式分析。只研究构图、层级、动效节奏；未复用参考站代码、Logo、截图或游戏素材。 |
| Kevin MacLeod —《Volatile Reaction》 | **CC-BY 4.0，非本站原创**。`assets/audio/volatile-reaction.{ogg,mp3}`，incompetech.com；署名与许可见页脚、`aria-label`、[NOTICE.md](NOTICE.md)。 |
| Saira / JetBrains Mono / Noto Sans SC | **SIL OFL 1.1**，许可在 `assets/fonts/`，本地自托管。 |
| 二维码 / 社交账号 | 微信与 QQ 二维码由号主本人提供；QQ 二维码裁去周围白边。资料在 `assets/js/content.js`：微信 `YF13282189190`、QQ `3621375063`、抖音 `37465852161`、B 站 `411035677`、GitHub `passlife02`。 |
| 其余代码、SVG、CSS、文案、站点截图 | 本项目原创，MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利。 |

运行时全部同源：无 Google Fonts、CDN、统计脚本、第三方 API 或追踪。

## 本地与验收

```powershell
# 任意静态服务器（需支持 Range，保证 <audio> 时长与拖动）
python -m http.server 8765
# http://127.0.0.1:8765/                       完整开场 → 装载 → 点击屏幕任意处进入
# http://127.0.0.1:8765/?skipboot=1            调试时直接跳进首屏

node scripts/verify.mjs                          # 12 项真实浏览器检查（零 npm 依赖）
node scripts/verify.mjs --shots docs/screenshots # 同时刷新文档截图
node scripts/verify.mjs --only "gate hero"       # 只跑名称匹配项（调试）
node scripts/subset-fonts.mjs                    # 改中文文案后重建 Noto 子集（需 fonttools + brotli）
```

最近结果：**12 / 12 checks passed — ALL GREEN**（完整验证与 40 轮记录见 [docs/V13-MADDOG.md](docs/V13-MADDOG.md)）。`scripts/verify.mjs` 自带 Range 静态服务器，启动独立临时 profile 的无头 Chrome，通过 CDP 做真实点击 / 键盘 / 拖拽 / 截图：

| 分组 | 覆盖 |
| --- | --- |
| 静态 / 数据 | v13 文件、闪屏、原画、音频；6/6 频道 linked，QQ / 微信均为 QR dialog；B 站 UID 正确；脚本语法与体积；已退役 v12 页首 / 旧音乐不再引用 |
| 开场与配乐 | 7 帧彩色闪屏 ≥6 个不同画面；装载画面 ≥2 张图层与进度、100% 到 READY；无可见按钮（`#preEnter` 屏幕外、opacity 0、不可点）；真实指针点击普通文字即可进入、装载层隐藏、页面恢复；点击同时起播《Volatile Reaction》（165s）并同步顶部「配乐 开」 |
| 首屏 / 作品 | 2 张原画碎片 + 狂犬大字 / 贴纸 + 7 卡轮盘；自动旋转 / 方向键 / 拖拽 / 指针视差；当前卡内容非空并可打开卷宗；作品 7 卡 / 6 筛选 / 13 条目录，筛选重新入场，悬停抬升，卷宗可开可 Esc；滚动后 masthead 贴顶 |
| 图谱 / 能力 / 联络 / 页尾 | 原生 Canvas 绘制约 3k 亮像素；hover 标签可读；next / prev / 关联项 / 筛选；能力 5 类 tab，切 M.02 换图 / 换色 / 换列表 / 换计数，用户操作即暂停自动轮播，19 个条目可开卷宗；联络舰队背景、5 行频道 + GitHub 大卡、WeChat / QQ QR dialog、B 站真实链接；页尾画报、侧轨、5 进度点、Kevin MacLeod 署名 |
| 响应式 / 可访问性 | 1920 / 1366 / 1024 / 768 / 390 / 320 全部无横向溢出；390 装载与首屏不裁字；320 仍保留至少一张可读前卡；所有按钮 / 链接 / dialog 有名称；5 个 tab 具有 `role=tab` / aria-selected；无未捕获运行时错误 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 只覆盖 `docs/screenshots/` 同名截图。每次大改请清理已退役的旧截图。

## 版本

v13 **MAD DOG PROTOCOL** 为当前版本（2026-12-27）。设计依据、失败记录与 40 轮验证见 [docs/V13-MADDOG.md](docs/V13-MADDOG.md)；v12 / v11 / v10 历史见 `docs/V12-EDITORIAL.md`、`docs/V11-PRTS.md`、`docs/V10-EXPERIMENTS.md` 与 [CHANGELOG.md](CHANGELOG.md)；来源、音乐许可与同人边界见 [NOTICE.md](NOTICE.md)。
