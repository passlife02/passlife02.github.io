<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE // 02 — FEUERWERK · FIELD FRAME：完整 4:3 画框原画、外置三幕控制台与特别干员档案" width="100%">

# PASSLIFE // 02 — FEUERWERK · MAD DOG PROTOCOL

**RESPECT THE ARKNIGHTS. BORROW THE DEVIL.**
`独立开发者 · 创意工程师` 的非商业同人个人终端。

以 **明日方舟式的实验性界面美术** 为主骨架：**FIELD FRAME** 画框式三幕主视觉（原画零遮挡、3D 倾斜、全幅查看）、全屏「狂犬」检录、3D 作战记录卡组、20 节点神经拓扑、PRTS 外链部署页；<br>
以 **《谭雅战记》** 的战场气质作为特别主题，**全部角色与场景图由图像模型原创生成**；<br>
配乐使用 Scott Buckley 的 **JUGGERNAUT**（CC-BY 4.0），暗黑战鼓与弦乐随检录完成自动接入；六个联络频道（GitHub / 微信 / QQ / 抖音 / B 站 / 本站）全部点亮。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-080b0f?style=flat-square&labelColor=ffc63d)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-ff5226?style=flat-square&labelColor=080b0f)
![Checks](https://img.shields.io/badge/verify-34_passed-69e6ff?style=flat-square&labelColor=080b0f)
![License](https://img.shields.io/badge/code-MIT-ffc63d?style=flat-square&labelColor=080b0f)

</div>

## v9：FIELD FRAME 画框原画 · 外置导演台 · 全幅查看

针对 v8「浮层压住人物、遮住原画」的反馈，v9 把首屏拆成两个互不侵犯的区域：

- **完整 4:3 画框原画**：`决战前夜 / 狂犬检录 / 兵棋推演` 三幕原创原画（`keyvisual.webp` / `mad-dog-boot.webp` / `field-desk.webp`）完整装在 `#odFrame` 的 4:3 画框里；框内只有原画与极细金属边，**没有标题、按钮、HUD、slash、rune、扫描线或渐变蒙层**覆盖人物。原画左外侧仍保留竖排描边汉字（不压画面），背景是描边幽灵字、飘浮微尘与独立 Canvas 余烬。
- **外置 Stage Console**：三幕切换按钮、当前幕说明、特别干员 TANYA DEGURECHAFF 档案摘要（六星、五维条、原创 AI 声明）都移到画框下方的独立控制台；点击或 `← → / ↑ ↓ / Home / End` 切换三幕，`--od-accent` 同步改变标题描边、强调底色、按钮、框线、HUD 条与余烬双色。
- **平面立体感与全幅查看**：画框轻随指针 `rotateX/rotateY` 3D 倾斜，边框双层错位阴影与角标营造纸板/金属牌层叠感；点击「全幅查看」或 `#odZoom` 用原生 `<dialog id=odLightbox>` 在纯净黑幕里查看完整原画（图片跟随当前幕），支持关闭按钮 / 背景点击 / Esc，带焦点与滚动锁。
- **首屏与响应式**：1440×1000 桌面首屏包含完整画框原画、标题文案、CTA、三幕控制台、干员 HUD、四枚统计与 SCROLL 提示；390×844 手机首屏同样从标题到完整 4:3 原画、caption 与「全幅查看」全部可见，无横向溢出。`prefers-reduced-motion` 下关闭倾斜、转场与循环动画。
- **B 站绑定**：频道矩阵改为真实 UID `411035677` → <https://space.bilibili.com/411035677>（保留昵称 `89577142191_bili`）；微信二维码、QQ、抖音、GitHub、本站与 B 站合计 **06 / 06 LINKED**。
- **保留 v7 / v8 的全部体验**：MAD DOG 全屏检录、《Juggernaut》配乐、Kriegsspiel 插曲、3D 记录卡组、PRTS 外链部署页、神经拓扑、卷宗弹层、六频道矩阵；v9 不再使用旧 Stage Director 浮层或拍立得，也没有任何官方 Tanya 素材。

```text
assets/css/frame.css  →  FIELD FRAME 4:3 画框 / 3D 倾斜 / 外置 console / 全幅查看 dialog / 响应式
assets/js/frame.js    →  三幕 caption 与全幅查看联动 / dialog 焦点与滚动锁 / 暴露 __odFrame
```

初始幕截图：[决战前夜](docs/screenshots/hero.png) · [狂犬检录](docs/screenshots/stage-maddog.png) · [兵棋推演](docs/screenshots/stage-krieg.png) · [全幅查看](docs/screenshots/lightbox.png)

## v8（历史）：CINEMA STAGE 电影主舞台 · 三幕可切换全幅原画

> v8 以「全幅原画 + 覆盖控件」换来冲击力，但控件遮住了人物面部与 HUD 区域，已由 v9 FIELD FRAME 取代；本节保留迭代记录。

针对「视觉冲击力还不够、缺少新鲜感」的反馈，v8 把首屏从单张卡片升级为一座可操作的**全幅电影舞台**：

- **三幕主视觉**：`决战前夜 / KEY VISUAL`（青蓝主调，燃烧的都城与回眸的军官）、`狂犬检录 / MAD DOG`（朱红主调，失控笑容与青色电弧）、`兵棋推演 / KRIEGSSPIEL`（琥珀主调，星盘、烛火与作战地图）。三张原创 AI 图都铺满首屏并随滚动缓慢推拉，斜切转场自带 0.9s wipe。
- **Stage Director 场景导演**：右上三枚场景按钮可切换全片；`← → / ↑ ↓ / Home / End` 键盘同样可用。`--od-accent` 会随幕切换，描边 `LIFE`、高亮句底色、玻璃 HUD 数据条、巨型底字与符文光同步变色。
- **全幅电影镜头**：巨型实心 `PASS` + 描边 `LIFE` + 金块 `02` 压在画面上；玻璃 HUD 汇总「特别干员档案摘要」（Tanya、六星、五维条、语录）；真实鼠标驱动背景 / 标题 / HUD / 按钮的多层视差，Canvas 余烬随幕变换双色；保留白色主舞台底纹（细网格、扫描线、大号幽灵字）。
- **移动端**：隐藏 HUD 与侧栏，保留整幅原画铺满顶部 + 巨型标题 + 底部「场景导演」卡片；三按钮在一行内可点，触屏完整可玩。
- **保留 v7 全部优点**：MAD DOG 满屏启动检录、Scott Buckley《Juggernaut》战鼓配乐、3D 作战记录卡组、神经拓扑、Kriegsspiel 插曲、频道矩阵与原始生成图披露。v7 的独立干员章节、拍立得与官方立绘继续为 0。

```text
assets/css/stage.css  →  CINEMA STAGE 全幅舞台排版 / 转场 / 响应式
assets/js/stage.js    →  setPlate / 键盘 / 视差 --mx --my / Canvas 余烬 / 斜切 wipe
```

初始幕截图：[决战前夜](docs/screenshots/hero.png) · [狂犬检录](docs/screenshots/stage-maddog.png) · [兵棋推演](docs/screenshots/stage-krieg.png)

## v7：MAD DOG 狂犬检录 · 纯化美术骨架 · 战鼓配乐

v6 用原创 AI 视觉取代了官方立绘，但仍把谭雅做成一整章独立的「干员档案」，页面里还留着未被使用的角色章节，整体重心偏散。v7 做的是**减法与再聚焦**：

- **撤掉独立干员章节**：`#operator`、全身立绘、四格表情矩阵与两张对应图片 `operator-full.webp` / `expression-sheet.webp` 全部删除。谭雅不再单独占一章，只作为首屏主视觉与全屏检录的氛围来源。
- **MAD DOG 狂犬检录**：为启动瞬间单独生成一张全新的狂犬主题 AI 主视觉 —— 失控笑容、冰蓝瞳孔、红色燃烧的哥特都城与金色光环碎片；巨型 **狂犬 / MAD DOG** 汉字、警告条、倾斜警示带、五段状态文案、条块进度、SKIP 与 100% 黄色 `ACCESS GRANTED` 闪光。移动端也有独立排版的 390×844 满屏检录。
- **四张原创 AI 视觉成为全部美术底片**：首屏 / 检录、帝国首都、战时静物、狂犬检录；其余 UI、图标、数据图都由手写 SVG、Canvas、CSS 构成。
- **配乐换成真实曲目**：Scott Buckley —《Juggernaut》（CC-BY 4.0，03:42，战鼓 / 铜管 / 弦乐）。检录完成或点击后自动尝试接入，浏览器拦截则等待下一次手势；左上「配乐 ON/OFF」与首屏之外的悬浮唱片坞均可控制，`localStorage` 记忆开关。
- **3D 与 2D 纵深**：指针驱动主视觉 / 拍立得 / 城市背景 / 金色切线的多层视差；3D 封面流带真实侧卡热区、拖拽、方向键、分页点；外链部署页以虚化生成首都为背景；滚动时城市、静物、星图形成暗 → 暖 → 暗 → 纸白的节奏。

```text
index.html → assets/css/ark.css → requiem.css → stage.css
           → assets/js/content.js → art.js → ark.js → requiem.js → stage.js
           → assets/fonts/ + assets/img/gen/*.webp + assets/audio/juggernaut-scott-buckley.{mp3,ogg}
```

### 四张原创 AI 视觉

| 文件 | 尺寸 | 在站内的位置 |
| --- | --- | --- |
| `assets/img/gen/keyvisual.webp` | 1536 × 1152 | v9 第一幕「决战前夜」框内原画 + 全幅查看：银发军官、墨绿军装、燃烧的哥特教堂、飞艇与青色魔法阵 |
| `assets/img/gen/mad-dog-boot.webp` | 1536 × 1152 | **MAD DOG 狂犬检录**（桌面 / 手机）的全屏主视觉：失控笑容、红色天空、破碎光环与青色电弧 |
| `assets/img/gen/imperial-capital.webp` | 1536 × 1152 | 首屏背景、作战记录与神经拓扑的帝国都城、PRTS 外链部署页的全屏虚化背景 |
| `assets/img/gen/field-desk.webp` | 1536 × 1152 | v9 第三幕「兵棋推演」框内原画 + `Kriegsspiel` 战时手记整幅静物：星盘、烛火、计算球、军帽、勋章、作战地图 |

所有图片均为本站用图像生成模型专门创作的同人视觉，经 WebP 压缩；**没有官方角色立绘、游戏截图或游戏 UI 图标进入构建产物**。`scripts/verify.mjs` 会断言旧官方文件和已删除的两张 v6 图片不存在、页面与 CSS 不再引用，并且 `#operator` 章节为 0。

### 配乐 · JUGGERNAUT

- **Track**: *Juggernaut* — Scott Buckley · <https://www.scottbuckley.com.au/library/juggernaut/> · CC-BY 4.0（<https://creativecommons.org/licenses/by/4.0/>）。
- 文件：`assets/audio/juggernaut-scott-buckley.ogg` / `.mp3`，03:42，战鼓、铜管与弦乐推进。**不是本站原创曲**，完整署名同时出现在站点页脚与 [NOTICE.md](NOTICE.md)。
- `<audio loop preload="auto">` 双格式同源加载；真实点击 Boot 的 SKIP / ENTER 或页面任意位置后接入并淡入至 0.56 音量，按钮 `aria-pressed` 与视觉同步；滚过首屏后左下角出现唱片坞，滚回首屏隐藏；开关状态存 `localStorage`。
- 浏览器禁止无交互自动出声：未解锁时只显示「配乐 ON」，不强行播放；`?skipboot=1` 不自动播放。`prefers-reduced-motion` 下唱片与粒子动画停止。

### 交互与纵深

- **MAD DOG 检录**：全屏生成图随滚动 / 时间缓慢推近；`狂犬` 巨型字与 `MAD DOG` 红框标签层叠、双斜切警示条、倾斜黄色标语带、红色印章 `203 AERIAL MAGE BATTALION`、左上警告与进度块；0 → 100% 六段阶段（LEASH / BLOOD / TEAR / UNLEASH / RIP / 100%），底部百分比、当前阶段、`SKIP // 直到狂犬`。`Enter` / `Space` / 点击 / Esc 可跳过，`?skipboot=1` 与 reduced-motion 直接跳过。
- **首屏 3D 视差舞台**：指针驱动 `--px / --py`，帝国都城背景、原创主视觉卡（`rotateX / rotateY`）、悬浮静物拍立得、青色斜块与金色切线分层错位；主视觉卡有全息光带、角标、六星、`TANYA DEGURECHAFF` 与 `203` 徽章；页脚实时显示 `BGM // JUGGERNAUT — SCOTT BUCKLEY`。
- **PRTS 外链部署页**：点击任意项目外链时全屏出现 `DEPLOYING LINK`：目标代号（`AUTOMOTH` / `HOLOMEND` / `GITHUB` / `KOTOBA` 等）、`0 → 100%` 路线验证、阶段状态（HANDSHAKE VERIFIED / ACCESS GRANTED）、斜切橙金块与虚化的哥特都城背景。Esc / 取消中止并归还焦点；完成后才在新标签打开。同源 `/automoth/`、`/kotoba/` 也经过此闸门。
- **3D 作战记录卡组**：七件主打作品组成可拖拽 / 键盘 ←→ / 按钮 / 分页点切换的 3D 封面流。侧卡上覆盖真实可点的左右热区（避开 Chrome `preserve-3d` 命中错位），点侧卡切换、点当前主卡打开档案；左右键、Home / End 与触屏拖动均可用。
- **Canvas 神经拓扑**：20 个仓库分布在双轨道上，青色 / 金色节点、扫描波、悬停标签、点击选中；`上一项 / 下一项` / 方向键与右侧仓库报告面板同步，面板内可打开档案或源码。
- **卷宗弹层**：深色原创数据图版 + 米白档案纸；焦点圈定、Esc / 遮罩 / 按钮关闭、背景 `inert`、焦点归还；主打作品与 13 个档案仓库共用同一套弹层模板。手机端单列滚动。
- **能力与联络**：纸白能力矩阵（五大战线，19 个作品）；朱红斜块联络区、GitHub 大入口、真实剪贴板「复制代号」、六格频道矩阵（GitHub / 微信 / QQ / 抖音 / B 站 / 本站全部点亮；B 站 UID `411035677`）。
- **移动端**：全屏编号导航与焦点管理、MAD DOG 专版检录、390 宽度满幅主视觉、横向记录卡组、Canvas 星图缩放、频道整行、无横向溢出；已验证 320 / 360 / 390 / 768 / 1024 / 1920。

## 五个章节与一个插曲

| 编号 | 锚点 | 内容 |
| --- | --- | --- |
| 00 | `#home` | **v9 FIELD FRAME**：三幕可切换 4:3 画框原画（零遮挡、3D 倾斜、全幅查看）、巨型 `PASS LIFE // 02`、外置 Stage Console 与干员 HUD、余烬 Canvas、四枚统计（20 / 05 / 19 / 2024） |
| 01 | `#records` | 七件主打作品 3D 卡组、当前卷宗、PREV/NEXT/拖拽/方向键；13 条补充档案（A.08–A.20） |
| 02 | `#neural` | 20 节点 Canvas 神经拓扑与联动仓库报告 |
| — | `#notes` | **Kriegsspiel** 战时手记：整幅原创书桌静物、德文描边标题、引文「地图上的每一个坐标，都要对得起真实的时间。」 |
| 03 | `#modules` | 纸白能力矩阵：工具与算法 05 / 视觉与生成 04 / 界面与产品 03 / 自动化与系统 05 / 游戏与实验 02，合计 19 |
| 04 | `#contact` | GitHub 直达、剪贴板「复制代号」、6 格频道矩阵（06 linked / 00 待绑定，B 站 → `space.bilibili.com/411035677`） |

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/boot.png" alt="MAD DOG 狂犬检录：狂犬大字、MAD DOG 标签、红色燃烧的原创主视觉与进度"></td>
    <td width="50%"><img src="docs/screenshots/link-veil.png" alt="PRTS 外链部署页：DEPLOYING LINK、AUTOMOTH 目标与虚化都城"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/hero.png" alt="v9 FIELD FRAME 首屏：完整 4:3 画框原画、左侧标题文案、下方外置三幕控制台与干员 HUD"></td>
    <td><img src="docs/screenshots/records.png" alt="3D 作战记录卡组与 13 条补充档案"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/stage-maddog.png" alt="FIELD FRAME 第二幕：狂犬检录，朱红主调，画框内原画零遮挡"></td>
    <td><img src="docs/screenshots/stage-krieg.png" alt="FIELD FRAME 第三幕：兵棋推演，琥珀书桌原画与金色强调"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/interlude.png" alt="Kriegsspiel 战时手记：原创书桌静物、德文描边标题与引文"></td>
    <td><img src="docs/screenshots/modal.png" alt="作品卷宗：深色数据图版 + 米白纸面档案"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/mobile-boot.png" alt="390px 手机端 MAD DOG 狂犬检录" width="390"></td>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏：标题、CTA、完整 4:3 画框原画与全幅查看入口" width="390"></td>
  </tr>
</table>

更多截图：[全幅原画查看](docs/screenshots/lightbox.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机菜单](docs/screenshots/mobile-menu.png) · [手机卷宗](docs/screenshots/mobile-modal.png)

## 设计语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 检录 / 记录 / 智网：深空黑 `#050607`、铁板 `#0c1218`、信号金 `#ffc63d`、琥珀 `#ff9a1f`、朱橙 `#ff5226`；首屏随幕切换强调色：决战前夜冷青 `#63e5ff` / 狂犬检录朱红 `#ff4d3a` / 兵棋推演琥珀 `#f3b935`；能力 / 联络：米白 `#e9e5d9` 纸面、重黑字、朱红斜块。暗色四章 + 纸白两章形成节奏。 |
| 字体 | **Barlow Condensed** 500–800（巨型标题 / 序号）；**Saira** 可变（品牌与粗体正文）；**JetBrains Mono** 400–700（HUD / 编号 / 拉丁小字）；**Noto Sans SC 900** 按全站字符生成的子集（中文大标题）。合计 **9 个活动字体面**，全部自托管、约 360 KB、SIL OFL 1.1。 |
| 版式 | FIELD FRAME 首屏把完整 4:3 原画当作海报陈列，所有控制件退到画框下方；超大字只用描边 `LIFE` 与标题重黑，外置 console 形成清晰分区；`狂犬 / MAD DOG` 满幅检录；青 / 橙 / 金三色切角编码；巨型幽灵词与描边汉字；每个章节只保留一个视觉中心。 |
| 美术 | 4 张原创 AI 同人视觉作真实主图 + 7 幅手写 `art.js` 数据图 + CSS / SVG / Canvas 生成的切角、斜纹、校准十、扫描线、L 角标、点阵、火花、进度条、神经连线、唱片坞、城市剪影；画框 3D 倾斜、错位阴影与全幅原画 dialog 为 v9 增补。 |
| 动效 | 首屏三幕 0.9s 斜切 wipe、画框指针 3D 倾斜、Canvas 双色余烬、MAD DOG 检录推镜与进度分段、封面流深透视、神经节点呼吸、外链部署 0→100% 验证、滚动揭示；关闭动态效果偏好时全部瞬时呈现。 |
| 声音 | Scott Buckley《Juggernaut》循环播放；首手势解锁、可暂停 / 恢复、跨刷新记忆、滚出首屏显示唱片坞。 |

## 资产、许可与同人边界

全部字体、图片、音频与脚本同源加载，运行时不请求 Google Fonts、CDN、统计或第三方 API。

| 资产 | 来源 | 许可 / 边界 |
| --- | --- | --- |
| Barlow Condensed、Saira、JetBrains Mono、Noto Sans SC | 自托管 woff2 + 字符子集 | SIL OFL 1.1；许可文本在 `assets/fonts/`（`OFL-barlow-condensed.txt`、`Saira-OFL.txt`、`OFL.txt`） |
| 4 张角色 / 场景图 `assets/img/gen/*.webp` | 2026-12-26 为本项目用图像模型生成的原创 AI 同人视觉 | 非官方同人创作；不冒充官方美术，不代表版权方；页面与 README 明示「原创 AI 生成视觉 / 非官方」；v9 未新增或替换图片 |
| `assets/audio/juggernaut-scott-buckley.{mp3,ogg}` | **Scott Buckley — Juggernaut** | **CC-BY 4.0**，非本项目原创；署名与许可链接见站点页脚、播放器元信息与 [NOTICE.md](NOTICE.md)；不适用仓库 MIT |
| 谭雅·德古雷查夫角色原型 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会 | 只作非商业同人致敬；**不包含官方立绘、截图、语音、动画或官方音乐**；`原型作品官网` 仅作为出处外链 |
| 明日方舟 / 终末地 视觉语言 | 官方站与公开个人站 / 开源项目，仅作设计研究 | 未使用官方游戏角色、Logo、UI 截图、图标、模型、语音或音乐；界面、图形、代码为原创或 AI 原创生成 |
| 头像 `assets/img/avatar.png` | GitHub `passlife02` 公开 identicon | 站长本人 |
| 联络频道二维码 / 账号 | 号主本人提供（微信二维码原图裁切、QQ、抖音号、B 站 UID） | 仅用于本人联络；`assets/js/content.js` 的 `channels` 是唯一数据源 |
| 项目数据、7 幅数据图、拓扑、UI、代码、原创文案 | 本项目原创 | MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利 |

完整来源表、AI 生成 brief 与同人边界见 [NOTICE.md](NOTICE.md)，版本变更见 [CHANGELOG.md](CHANGELOG.md)。

### 重建字体子集

```bash
python -m pip install fonttools brotli
node scripts/subset-fonts.mjs
```

脚本从 `index.html`、`content.js`、`art.js`、`ark.js`、`requiem.js`、`stage.js`、`frame.js` 收集全部字符，把官方 Noto Sans SC 可变字体实例化为 `wght=900` 后生成 `assets/fonts/noto-sans-sc-900.woff2`；修改中文标题后请重建并提交。

## 本地体验

```powershell
# 推荐任意静态服务器（Range 请求、音频与剪贴板行为与线上一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/

# 直接双击 index.html 也可浏览；无打包、无 npm install、无外部运行时依赖
```

- 重看检录：`/?boot=1`；跳过：`/?skipboot=1`；系统开启 `prefers-reduced-motion` 自动跳过。
- 外链部署页：点击任何项目外链；Esc / `取消 CANCEL` 中止；完成后新标签打开目标。
- 背景音乐：检录完成后在无手势限制下自动尝试；若浏览器拦截，点击页面任意位置解锁。右上「配乐 ON / OFF」或滚出首屏后的唱片坞可暂停 / 恢复。
- 联系频道（**06 / 06 LINKED**）：**微信** `YF13282189190`（点击打开 `assets/img/wechat-qr.png` 扫码添加，昵称：基地哦今晚）、**QQ** `3621375063`（`wpa.qq.com` 临时会话入口）、**抖音** `37465852161`（当前经抖音用户搜索入口进入）、**哔哩哔哩** UID `411035677` → <https://space.bilibili.com/411035677>（显示昵称 `89577142191_bili`）、GitHub 与本站。编辑 `assets/js/content.js` 的 `channels` 可统一维护。

## 自动验收

```bash
node scripts/verify.mjs                          # 34 项核心断言
node scripts/verify.mjs --shots docs/screenshots # 同时刷新文档截图
node scripts/verify.mjs --only "mobile records"  # 只跑名称匹配的检查（调试）
```

最近结果：**34 / 34 checks passed — ALL GREEN**。`verify.mjs` 零依赖，自带支持 Range 的静态服务器与独立无头 Chrome，通过 CDP 真实点击 / 拖拽 / 键盘 / 触摸尺寸模拟页面：

| 分组 | 覆盖 |
| --- | --- |
| 静态与素材 | 入口与本地资源 200；5 个章节，`#operator` = 0、无旧 v4/v5 框架残留；**仅 4 张原创 AI 图**、两张旧干员图与全部官方 Tanya 文件不存在；9 个活动字体面；JS 语法；同人 / AI / CC-BY / Scott Buckley 署名；无占位标记 |
| MAD DOG 检录与配乐 | 狂犬主视觉加载 1536px、标题 / 警告 / 进度块可见、百分比递增、SKIP 后解除 inert；真实点击后《Juggernaut》时长约 222s、currentTime 前进、音量 0.56、按钮与 `localStorage` 同步；首屏隐藏唱片坞、滚出后出现并可暂停 / 恢复 |
| FIELD FRAME 首屏 | `#odFrame` 4:3 原画完整落在首屏、三个 `.od-plate` 都在画框内（非全幅）；对原画四点 `elementsFromPoint` 顶层必须在 frame 内且无 overlay；HUD / 三幕按钮 / console 均在 `frame.bottom` 之下；新 HUD 文案、accent 与活动按钮黄底黑字可读；旧 `.hero-art` / 拍立得 / 官方立绘 / 独立干员章节不存在；`#odEmbers` Canvas 实际有像素 |
| 3D 记录卡组 | 真实鼠标点击侧卡热区切到下一件并更新卷宗；再点主卡；PREV/NEXT/拖拽/键盘；点当前主卡打开全屏档案，焦点圈定、Esc 关闭、背景 inert 释放与焦点归还 |
| PRTS 外链部署页 | 真实点击 → 全屏 `DEPLOYING LINK`、目的地 `AUTOMOTH`、进度递增、虚化都城图已加载、焦点在取消按钮、背景 inert；Esc 取消不打开；第二次点击自动完成并打开 `https://passlife02.github.io/automoth/` |
| 神经拓扑与插曲 | Canvas 非空像素、20 节点、W.01 → W.02 同步、live 与 archive 仓库均可开卷宗；Kriegsspiel 静物图加载与回链 `#neural` |
| 模块、频道、复制 | 5 个模块与计数、13 条 archive 链接、6 个频道（**06 linked / 00 pending**）、说明文本为正常 `block` 流；校验微信二维码 / QQ 会话 / 抖音搜索入口 / B 站真实 UID `411035677` 空间链接与昵称；真实点击「复制代号」出现 ✓ 与 toast 反馈 |
| FIELD FRAME 三幕与全幅查看 | 默认 `keyvisual` + 冷青 `#63e5ff`；点击 `狂犬检录` 切到朱红 `#ff4d3a` 原画并同步 caption / 竖排汉字 / 按钮 accent；焦点在活动按钮时 `ArrowRight` 切到 `KRIEGSSPIEL` 琥珀 `#f3b935`；点回 `决战前夜` 恢复；`#odZoom` 打开原生全幅 dialog（图片随幕、`:modal`、滚动锁、不出视口），Esc 关闭；每幕都加载对应原画且自然宽 >1000px |
| 移动端与响应式 | 390×844 MAD DOG 检录自动完成且无溢出；全屏菜单焦点 / Esc；真实热区切到 next、分页点回 0、**等卡片滑入停下后点主卡打开可滚动卷宗**、Esc 关闭；神经画布与 6 个频道卡（本站整行）；320 / 360 / 768 / 1024 / 1920 全宽度 9 个块 + 主视觉完整、无横向溢出 |
| 无障碍与卫生 | `prefers-reduced-motion` 跳过检录、30/30 内容呈现、动画 1e-06s 仍可点卡；0 未捕获异常 / console error / 失败请求 |
| 截图模式 | `--shots` 生成 boot / hero / link-veil / modal / desktop-full / stage-maddog / stage-krieg / lightbox / mobile-boot / mobile-hero / mobile-menu / mobile-full / mobile-modal；`records.png`、`interlude.png` 为 `desktop-full.png` 的整幅切图；`lightbox.png` 为全幅查看 dialog 实拍 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 会覆盖 `docs/screenshots/` 同名截图。`_scratch/`、`_upstream_*` 与图像生成原图不属于站点仓库。

## 许可

本站原创代码、结构、文案与手工图形以 [MIT License](LICENSE) 发布。字体遵循各自 SIL OFL 1.1；配乐《Juggernaut》由 Scott Buckley 以 CC-BY 4.0 授权（**不属于 MIT**）；《幼女战记》角色、名称与母题版权归其权利人，本项目为非商业同人展示，与任何版权方无关联。完整边界见 [NOTICE.md](NOTICE.md)。
