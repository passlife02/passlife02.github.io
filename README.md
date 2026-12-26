<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE//02 FEUERWERK：黑金军旅档案、哥特式城邦剪影、德文黑体字与原创 SVG 插画" width="100%">

# PASSLIFE // 02 — FEUERWERK

**灰烬作战档案 / ASCHENFRONT**

`独立开发者 · 创意工程师` 的个人作战档案馆。<br>
黑金纸面 × 德文哥特字报 × 原创城邦剪影 × 余烬粒子 × 二十坐标战线。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-0b0b0d?style=flat-square&labelColor=d6ad5c)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-b42f2b?style=flat-square&labelColor=0b0b0d)
![Checks](https://img.shields.io/badge/verify-36_passed-5f9e98?style=flat-square&labelColor=0b0b0d)
![License](https://img.shields.io/badge/license-MIT-d6ad5c?style=flat-square&labelColor=0b0b0d)

</div>

## 这不是上一版的换皮

**v4 是一次整站重写，而不是在旧框架上叠 CSS。**

- v1–v3 的 `style.css`、`overdrive.css`、`field.css`、`app.js`、`atlas.js`、旧观测站插画、等高线底图与旧字体子集已**从仓库中删除**，只留在 git 历史里。
- 新的 `index.html` 只加载 `assets/css/ashfront.css` 与四个脚本：`content.js` → `art.js` → `warroom.js` → `ashfront.js`。
- 从开机检录、外链离场动画、章节结构、弹层到移动端菜单全部重写；没有框架、没有构建步骤、没有生成式位图、没有第三方运行时请求。
- 所有视觉素材都是手写 SVG / CSS / Canvas 粒子 / WebAudio 程序原声，共 7 件主题作品图 + 1 件通用档案图 + 1 座哥特城邦剪影。

## 六个章节

1. **序章 · 空袭警报式开机 (`#top`)**
   - 首次访问播放约 3 秒 `FEUERWERK` 检录：原创盾徽、哥特体标题、百分数、横向信号条与“启封完成”。
   - 之后进入黑金首屏：左上是一张夹着胶带、盖着 `GEHEIM // VERTRAULICH` 与红色火漆的旧纸海报，写着 `PASS LIFE 02`、`Feuerwerk`、“把每一个想法，锻造成能运行的兵器”；右侧是 `Zum Angriff` 黑体字与“机密电报”引文卡。
   - 背景为原创 `assets/img/citadel.svg`：双塔哥特教堂、玫瑰窗、尖顶、灯火、探照光柱、工业天际线与无人机，叠加 Canvas 浮尘火星、扫光、指针视差与噪点。

2. **卷宗 · 个人密卷 (`#dossier`)**
   - 从黑金战场转为暖色旧纸档案。巨大黑红标题“在时代的战壕里，用作品发言”，红色油墨套印。
   - 左侧自白、三条原则、火漆引文；右侧是带自己 GitHub identicon 的档案证、`GEPRÜFT` 印章、火漆、条码与红色垫纸；底部是五大战线（能力模块）索引条。
   - 这里不使用任何外部头像、假履历或假社交账号。

3. **兵装库 · 七件主战作品 (`#armory`)**
   - 左侧名册（桌面竖排、手机横滑）、中间一张可切换的“战术招贴”巨幅画框、右侧战报。
   - 七件作品各自对应一张原创 SVG 数据图：`automoth` 自动机、`holomend` 棱晶环绕、`ares-virus-arena` 竞技场雷达、`ad-delivery-admin` 投放折线、`kotoba` 辞书、`smart-site-plc-gateway` 边缘网关、`adv-studio` 时间轴；切换时带扫描、错位与重绘入场。
   - 支持点击名册、`PREV / NEXT`、`← → ↑ ↓ Home End`；当前项带 `LIVE` 状态（只有确有线上 Demo 时才显示）。

4. **作战图 · Lagekarte (`#warroom`)**
   - 一张 1040 × 560 的原创深青地形/弹道网格图，20 个仓库坐标按五排折返路线排布，金色菱形图钉 + 四位数编号，方向箭头随路段翻转。
   - 指针/触摸按住拖动平移，横向滚动；键盘方向键按坐标顺序推进，选中节点自动滚入视野并同步右侧黑金电报板。
   - 右侧面板显示编号、仓库名、中文题名、简介、技术栈、`进入实机 DEMO`（仅真实线上地址）、`查看源码仓库`、`调阅完整任务简报` 与上一站/下一站。
   - 精选 7 作与其余 13 个档案仓库共用 20 个坐标；档案节点也可以打开完整卷宗（`art.js` 的通用 `archive` 图形）。

5. **卷宗 · Archivregister (`#ledger`)**
   - 暖纸上的 13 个档案仓库索引，`A.08–A.20` 编号、中文一句话、语言圆点与 `OPEN ↗` 外链。
   - 每行悬停反色，外链仍走整屏离场动画。

6. **联络 · Fernschreiben (`#dispatch`)**
   - 旧纸、红黑斜切色块、火漆红标题“有想法，就把它做出来。”、巨型 GitHub 入口与一键复制代号。
   - **6 格联系频道矩阵**：GitHub 与本站为真实外链；微信 / QQ / 抖音 / 哔哩哔哩在公开检索中未找到可核验账号，如实渲染成不可点击的“待绑定”斜纹卡，不编造二维码、ID 或主页。填入真实 `url` 并设 `state: 'linked'` 即可点亮。

## 交互与动效

- **离场幕（Departure Veil）**：点击任何外链（GitHub、仓库、在线 Demo）先拉下黑金整屏幕布——大号 `ABFLUG`、目标 `GITHUB / EXTERN`、目的地条、扫描线与进度——约 650 ms 后再交还浏览器打开，随后幕布退出。内部导航也走同一套 `TRANSFER` 幕布后更新 hash 与滚动位置；`#hash` 深链与刷新均可用。
- **开机检录**：`?boot=1` 强制再看一次；`?skipboot=1` 跳过；本次会话用 `sessionStorage.af_booted` 记住已启封；`prefers-reduced-motion` 下自动跳过。右上角随时有“跳过启封”。
- **开场声场**：顶部“声场”按钮使用 WebAudio 程序合成低频轰鸣、风噪与脉冲（无音频文件），默认静音，只在用户手势后启动。
- **动效层**：开场遮罩、章节幕布、鼠标余烬/火星拖尾（Canvas）、首屏火星与扫描线、滚动进度、导航章节点亮、标题错位影、数字滚动、地图移动、SVG 画像绘制、按钮切角与反色 hover；`prefers-reduced-motion` 下全部收敛为静态。
- **卷宗弹层**：点击“调阅作战简报”把作战图扩成居中档案：左侧黑底原画 + 右侧暖纸卷宗（任务简报、实战记录、技术栈、源码/体验入口）。带 `role="dialog"`、`aria-modal`、背景 `inert`、焦点圈定/Esc/遮罩关闭/焦点归还；移动端为全屏纸页。
- **移动端**：全屏黑底编号菜单（00–05，大号模板字 + 哥特水印，打开时圈定焦点、Esc 关闭、点击后走转场），兵装库名册横滑，作战图独立横滑，频道矩阵卡片堆叠，320–1920 宽度全覆盖。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/boot.png" alt="FEUERWERK 开机检录：盾徽、德文哥特标题、进度条"></td>
    <td width="50%"><img src="docs/screenshots/dossier.png" alt="个人密卷：暖纸、红黑大字、原创 identicon 档案证与火漆"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/armory.png" alt="兵装库：黑金作战厅、七件主战作品名册与原创自动机图形"></td>
    <td><img src="docs/screenshots/warroom.png" alt="作战图：20 个金色菱形坐标、金色进攻路线与黑金电报板"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/ledger.png" alt="Archivregister：暖纸档案表，13 个实验仓库"></td>
    <td><img src="docs/screenshots/dispatch.png" alt="联络：红黑纸面、GitHub 入口与六格频道矩阵"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/modal.png" alt="卷宗弹层：左侧黑底原创图像、右侧暖纸任务简报"></td>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏" width="390"></td>
  </tr>
</table>

更多截图：[开机 boot](docs/screenshots/boot.png) · [首屏 hero](docs/screenshots/hero.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机菜单](docs/screenshots/mobile-menu.png) · [手机作战图](docs/screenshots/mobile-warroom.png) · [手机弹层](docs/screenshots/mobile-modal.png)

## 设计语言：FEUERWERK / ASCHENFRONT

把《明日方舟》的战术档案、工业装置与信息层级，同《谭雅战记》式的德式军旅文书、哥特黑体、宗教建筑剪影、戏仿口号放在同一个剧场里：**旧纸密卷是人的一面，黑金火场是作战的一面。** 两种纸面在六个章节中交替出现，而不是全程一色到底。

| 维度 | 做法 |
| --- | --- |
| 底色 | 深夜黑 `#060608 / #0b0b0d`、压暗铁灰 `#111013`、暖旧纸 `#e8e0cf`、骨白 `#efe8d8`、暗金 `#d6ad5c`、亮金 `#ffdc96`、火漆红 `#c0281f / #b42f2b`、少量冷青 `#7bd7d1` 只做数据对照 |
| 字体 | **Saira**（wght 400–800，可变）承担 `PASS LIFE 02` 与所有粗体数字；**Saira Stencil One** 承担编号与 `ASCHENFRONT` 模板字；**UnifrakturMaguntia** 承担德文哥特 `Feuerwerk / Zum Angriff / Dossier / Archiv`；**Cormorant Garamond Italic** 承担引文与副题；**Special Elite** 承担打字机密电与章戳；**JetBrains Mono** 承担技术注释；**Noto Sans SC 900** 子集承担超厚中文大标题。共 10 个自托管字体面、约 447 KB |
| 图形 | `citadel.svg` 为纯手写原创：哥特教堂尖塔、玫瑰窗、探照光束、城市剪影、无人机与字符；`art.js` 的 7 张主题图与 1 张 `archive` 通用图全部为原创 SVG；`ashfront.js` 用 Canvas 绘制首屏余烬与鼠标星屑；没有位图插画、没有生成图、没有第三方角色/Logo/截图 |
| 版式 | 报头式密卷、双栏作战简报、手写编号与章戳、黑红套印影、切角（`clip-path`）、细金线、条码、斜切警戒条、超大淡色水印字；不规则叠放与旋转让页面像一份被摊在桌上的作战档案 |
| 色彩角色 | 金 = 军令与强调、红 = 危险/火漆/重点、青 = 数据与在线状态、旧纸 = 记录与自白、墨黑 = 战场与画框。没有无意义渐变发光，也没有纯装饰的角色图 |
| 响应式 | ≤900px：单列重排、字号 clamp、隐藏部分装饰性城市但保留海报层级、名册与地图改横向滚动、弹层全屏；≤480px：手机页头只留品牌/声场/菜单、首屏 2×2 统计与紧凑海报 |

**原创边界：** 本站是非官方原创视觉实验，与上海鹰角网络科技有限公司、《明日方舟》系列、《谭雅战记》及其权利方均无关；未使用任何游戏或动画的角色立绘、标识、文本、音频、截图。站内引文（如“不要等待号角。把第一行代码，当作开火。”）均为本项目原创戏仿。语言使用有限的德语军事/档案词（`Feuerwerk` 烟花、`Zum Angriff` 进攻、`Lagekarte` 形势图、`Archivregister` 档案索引、`Fernschreiben` 电报）服务于氛围，不冒充真实历史文献。

## 字体与自托管

除沿用此前按 OFL 许可保留的 Saira 可变字体外，其余字体均取自 Google Fonts / 官方字体源的 WOFF2 并放在 `assets/fonts/`；运行时**零外链请求**，许可文件一并保留：

| 字体 | 字重 / 形式 | 许可文件 |
| --- | --- | --- |
| UnifrakturMaguntia | 400（哥特黑体，拉丁） | `assets/fonts/OFL-unifraktur.txt` |
| Saira | 可变 `wght 400–800`、`wdth 100–125`（拉丁，32.6 KB，OFL 1.1） | `assets/fonts/Saira-OFL.txt` |
| Saira Stencil One | 400（模板字，拉丁） | `assets/fonts/OFL-stencil.txt` |
| Cormorant Garamond | Italic 600 / 700（拉丁） | `assets/fonts/OFL-cormorant.txt` |
| Special Elite | 400（打字机，拉丁） | `assets/fonts/LICENSE-specialelite.txt` |
| JetBrains Mono | 400 / 500 / 700（拉丁） | `assets/fonts/OFL.txt` |
| Noto Sans SC | 900 子集，按全站页面与脚本字符集重新生成（140,452 字节） | `assets/fonts/OFL.txt` |

**中文大标题变化后重建子集**（需要一个一次性构建环境，不影响站点运行）：

```bash
python -m pip install fonttools brotli
node scripts/subset-fonts.mjs
```

脚本会从 `index.html`、`content.js`、`art.js`、`ashfront.js`、`warroom.js` 收集全部字符并写入 `scripts/noto-sans-sc-900.chars.txt`，必要时下载官方 `NotoSansSC[wght].ttf` 到系统临时目录，实例化 `wght=900` 后子集化为 `assets/fonts/noto-sans-sc-900.woff2`。其余拉丁字体覆盖完整拉丁字符集，无需重建。

## 体验

```powershell
# 推荐：任意静态服务器（保证字体预载、剪贴板 API 行为与线上一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/

# 直接打开 index.html 也可以：没有 ES Module、没有 fetch，file:// 下可完整浏览
```

需要现代浏览器（Chrome / Edge / Firefox / Safari 近两年版本）。无 `npm install`，无构建，无环境变量；构建与验证脚本只需要 Node 22+ 和本机 Chrome/Chromium。

## 自动验收

```bash
node scripts/verify.mjs                       # 36 项核心断言
node scripts/verify.mjs --shots docs/screenshots  # 额外捕获桌面/手机截图 = 37 项
```

最近一次本地结果：**36 passed · 0 failed**；带 `--shots` 模式 **37 passed · 0 failed**。验证脚本会启动临时本地静态服务器与无头 Chrome，通过 DevTools Protocol 做真浏览器断言，而不是 grep：

| 分组 | 覆盖 |
| --- | --- |
| 静态与源数据 | 全部本地资源 200；旧 v1–v3 样式/脚本/图片已删除；7 精选 + 13 档案 = 20 个不重复仓库；4 统计、3 原则、5 战线、6 频道；10 个活动字体面；Node 语法检查；原创声明 |
| 开机与首屏 | 真实执行约 3 秒 boot，观察 0–99% 阶段与 `is-ready`；默认会话只启封一次；`?boot=1` 重播；`?skipboot=1` 跳过；首屏海报、城市剪影、7 个章节与 SVG 节点数量；无横向溢出 |
| 字体 | 7 个活动家族全部 `document.fonts.check` 且状态 loaded：Noto Sans SC 900、UnifrakturMaguntia、Saira Stencil One、Special Elite、JetBrains Mono、Cormorant Garamond、Saira |
| 离场幕与路由 | 点击 GitHub 外链被拦截，先显示 `ABFLUG` 整屏幕布，等待后 `window.open` 收到正确 URL，再退出并清理；内部导航跑 `TRANSFER` 幕布并更新 hash/scroll/active；新开页面直达 `#armory` 生效 |
| 兵装库 | 7 个名册项逐一切换，7 张不同主题图（SVG 节点 >30，标题各不相同）；自动机图有背景层与连接线；末项切到 `adv-studio` |
| 卷宗弹层 | 打开后 `role="dialog"`、`aria-modal`、同一时间只有一个 dialog、背景 `inert`、焦点在弹层内；Tab 圈定；Esc 关闭、焦点归还触发按钮、背景解除 inert；点击“查看源码仓库”外链存在；剪贴板成功或给出说明 Toast |
| 作战图 | 20 个坐标全部可点选且面板同步；`NEXT/PREV` 与方向键推进；`Next ×8` 后自动横移地图；点击档案坐标（如 `clipchef`）打开档案卷宗、有 `.art-archive`、标题和源码链接正确；Esc 关闭恢复 |
| 频道矩阵 | 6 格；2 个已连接（GitHub、本站）带 `target=_blank` + `rel noopener`；4 个待绑定为不可点按钮、无 href、显示“待绑定”；手机端本站卡片跨两列不溢出 |
| 响应式与降级 | 1440×1000、1920×1080、1024×768、768×1024、390×844、375×812、360×800、320×740 全部无横向溢出；手机菜单打开/聚焦/方向键/Esc/点击行动；`prefers-reduced-motion` 跳过 boot 且内容完整 |
| 运行时卫生 | 0 个未捕获 JS 错误、0 个 console error、0 个失败请求、0 个第三方运行时请求；滚动揭示 13/13 全部激活；声音按钮 `aria-pressed` 可切换；桌面与手机整页截图可复现 |

> 验证使用独立的临时 Chrome profile，不接触日常浏览器；`--shots` 会覆盖 `docs/screenshots/` 中的同名文件。`_scratch` 与 `node_modules` 不属于仓库。

## 项目结构

```text
passlife02.github.io/
├─ index.html                       # 唯一入口（496 行）：boot、六章、弹层、菜单、幕布、声场
├─ assets/
│  ├─ css/ashfront.css              # ★ v4 完整视觉系统（约 1,145 行，全部新写）
│  ├─ js/content.js                 # ★ 唯一内容源：SITE_DATA / WORKS(7) / ARCHIVE(13) / MODULES(5) / CHANNELS(6)
│  ├─ js/art.js                     # ★ 7 张原创主题 SVG + 1 张通用档案图（合 43 KB）
│  ├─ js/warroom.js                 # ★ 20 坐标 Lagekarte：地图、拖拽/键盘、面板联动
│  ├─ js/ashfront.js                # ★ 主控：boot、离场幕、路由、兵装库、卷宗弹层、粒子、声场、频道
│  ├─ fonts/                        # 10 个 WOFF2 + fonts.css + 5 份许可文本
│  └─ img/
│     ├─ citadel.svg                # ★ 原创哥特城邦/探照光/无人机矢量场景（1440 × 900）
│     ├─ avatar.png                 # 账号自己的 GitHub identicon
│     ├─ favicon.svg
│     └─ og-cover.png               # 1200 × 630 分享封面（由 hero 截图生成）
├─ docs/screenshots/                # 首屏、boot、六章、弹层、桌面/手机整页、手机菜单（14 张）
├─ scripts/
│  ├─ verify.mjs                    # 零依赖 CDP 验收（668 行，36 核心断言 + 截图）
│  ├─ subset-fonts.mjs              # Noto Sans SC 900 子集重建（一次性）
│  └─ noto-sans-sc-900.chars.txt    # 当前子集字符集
├─ .github/workflows/ci.yml         # push / PR 跑 node scripts/verify.mjs
├─ CHANGELOG.md
├─ NOTICE.md                        # 原创声明、设计参考、字体与第三方边界
├─ LICENSE                          # MIT（代码、文案与原创视觉）
└─ README.md
```

## 如何更新

所有作品、文案、频道都在 `assets/js/content.js`；布局与视觉在 `index.html` / `ashfront.css`；主题作品图在 `art.js`；地图坐标在 `warroom.js` 的 `POINTS`。

```js
// content.js 例：新增或修改一个精选作品
{
  id: 'automoth', no: 'W.01', title: 'automoth', cn: '正则夜航工作台',
  tagline: '把一条正则，养成一台会走的机器。',
  category: 'ALGORITHM / DEVTOOL', lang: 'Python', langKey: 'python',
  stack: ['Python 标准库', 'ε-NFA', '子集构造', 'Moore 划分'],
  repo: 'https://github.com/passlife02/automoth',
  live: 'https://passlife02.github.io/automoth/',
  art: 'automoth', // art.js 中注册的主题图键名
  bullets: ['→ 自动机算法要点', '→ 页面或工具能力'],
  brief: '弹层里的任务简报……'
}

// 将来确认了真实社交账号后，同时填 url 并切到 linked 即自动变为可点外链（仍经过离场幕）
{ id: 'douyin', code: 'DY', label: '抖音', cn: 'DOUYIN', handle: '@你的账号',
  url: 'https://www.douyin.com/user/...', state: 'linked', tone: 'cyan',
  note: '本人公开主页。' }
```

- 改精选/档案数据后，保持 `WORKS + ARCHIVE` 共 20 个 id 与 `warroom.js` 的 `POINTS` 一一对应；`scripts/verify.mjs` 会检查数量、顺序、坐标与源码链接，如果改动快照，请同步更新断言。
- 新主题图：在 `art.js` 里写一个返回 SVG 字符串的函数并注册到 `ART`（键名即 `art` 字段）；新档案统一用 `archive`。
- 中文大标题/新增文案：按上文重建 Noto Sans SC 900 子集并提交新 woff2 与 charset 文本。
- 修改完成后务必跑 `node scripts/verify.mjs`；准备截图时加 `--shots docs/screenshots`。CI 会在 Ubuntu + Chrome 上跑同一脚本。

## 设计研究与灵感来源

v4 的方向来自对 8 条公开 B 站演示的完整拆解 + 公开设计/开源项目的交叉取样；**这些只提供设计语法与质量标尺，没有任何文件进入本站素材**：

- **《谭雅战记》方向（军旅文书 / 哥特黑体 / 宗教建筑剪影）**：德式旧纸公文双栏、火漆与检验章、打字机密电、`Feuerwerk` 哥特花体、`Zum Angriff` 口号、尖塔教堂、探照光、无人机与“战争是青春的暴力”式戏仿引文——均为原创构图与原创文案。
- **《明日方舟》方向（战术海报 / 工业指挥 UI / 档案密度）**：大面积纯黑与金属金、警示条/切角/大号数字、作战地图与电报板、章节名与巨大幽灵字、每次换装一套氛围，而不是普通博客卡片。
- 前几轮参考过的 [ak-ui 设计语言](https://ak-ui.yyj.moe/guide/design-language)、[FlowerTerminal](https://flowersink.com/blog/blog-detail/82)、[PRTS Design](https://github.com/mooncellwiki/prts-design) 只作为“工业终端/战术编辑设计”的长期背景；[hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill)、[Yhmx6/YHMX](https://github.com/Yhmx6/YHMX)、[Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels)、[reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art)、[LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI) 是 v3 阶段研究过的公开项目；v4 未复制其代码、模型、贴图或截图。唯一保留的第三方文件是 `hhikr/endfield-ui-skill` 内以 SIL OFL 1.1 授权的 Saira 可变字体（及其许可文本），用于 `PASS LIFE 02` 等拉丁展示字。
- 8 条公开视频（仅研究与帧分析，未使用画面或音频）：[BV1svUAzdEYC](https://www.bilibili.com/video/BV1svUAzdEYC)（YHMX 鹰角风味个人站）、[BV1jwnM6iEsH](https://www.bilibili.com/video/BV1jwnM6iEsH)（终末地 UI skill 展示）、[BV1wZpZ6FEnQ](https://www.bilibili.com/video/BV1wZpZ6FEnQ)（众生行记互动网页）、[BV1jHNGzsEA7](https://www.bilibili.com/video/BV1jHNGzsEA7)（多主题个人站）、[BV1JUJk6uE8G](https://www.bilibili.com/video/BV1JUJk6uE8G)（莱茵生命档案馆）、[BV1WFkwBJEhR](https://www.bilibili.com/video/BV1WFkwBJEhR)（众生行记 UI 记录）、[BV1YF411F71B](https://www.bilibili.com/video/BV1YF411F71B)（毕设开场）、[BV1wvPdewEr7](https://www.bilibili.com/video/BV1wvPdewEr7)（莱茵 PV 网页复刻）。
- 最初用户贴出的两个抖音链接在未登录抓取时返回登录壳/空正文，无法直接核验；后续沿公开设计脉络研究，不声称看过无法访问的内容。

完整来源、字体许可与边界声明见 [NOTICE.md](NOTICE.md)。

## License

- **代码、页面文案、原创 SVG 与全部视觉/动效实现**：MIT © 2026 passlife02，见 [LICENSE](LICENSE)。
- **字体**：UnifrakturMaguntia、Saira、Saira Stencil One、Cormorant Garamond、JetBrains Mono、Noto Sans SC 均为 SIL Open Font License 1.1；Special Elite 为 Apache License 2.0（见 `assets/fonts/LICENSE-specialelite.txt`）。
- **GitHub identicon 头像**：属于账号 `passlife02` 的公开头像（GitHub 用户内容）；仅作个人身份展示。
- **《明日方舟》《明日方舟：终末地》《谭雅战记》等名称与相关素材**：归各自权利方所有；本站未使用其任何美术、角色、标志、文本、音乐或界面截图。

<div align="center">
<sub>FEUERWERK // ASCHENFRONT — designed &amp; built as an original tactical archive, 2026</sub><br>
<sub>“把每一个想法，锻造成能运行的兵器。”</sub>
</div>
