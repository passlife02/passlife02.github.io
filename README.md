<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE//02 LIGHTFIELD ARCHIVE：浅色等高线地形、巨大黑体标题与原创观测站矢量插画" width="100%">

# PASSLIFE//02

**把想法，做成能跑的东西。**

`独立开发者 · 创意工程师` 的个人介绍与作品档案。<br>
**LIGHTFIELD ARCHIVE / 光野档案**：浅色测绘地形 × 原创矢量观测站 × 酸黄信号块，穿过一条由 20 个坐标连成的施工路线。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-e9e8e1?style=flat-square&labelColor=0b0f0c)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-ff3d2e?style=flat-square&labelColor=0b0f0c)
![Checks](https://img.shields.io/badge/verify-30_passed-009fb7?style=flat-square&labelColor=0b0f0c)
![License](https://img.shields.io/badge/license-MIT-f2ee00?style=flat-square&labelColor=0b0f0c)

</div>

## 这是什么

这不是一张模板化的「关于我」，而是一座**可浏览、可操作、可继续扩建的交互式作品档案馆**。

- **一个原创插画首屏**：手写 `assets/img/field-station.svg`（780 × 640）——观测站、信号桅杆、卫星天线、天轨列车、山脊与冰蓝水面；配上程序生成的等高线地形底图 `topo-light.svg`，全部本地、无位图、无外链素材。
- **20 个坐标的 Field Atlas**：把 7 个精选作品与 13 个档案仓库串联成一条上下折返的路线。点节点、按 `← →`、按 `PREV / NEXT`，或拖拽地图，右侧任务简报会同步切换；可直接跳到作品弹层、GitHub 仓库或在线 Demo。
- **7 个精选作品**：automoth、holomend、ares-virus-arena、ad-delivery-admin、kotoba、smart-site-plc-gateway、adv-studio。每张卡片是一幅手工编写的原创 SVG 工程图，点开是一份完整的 Build Dossier。
- **13 个档案条目**：其余公开仓库按编号收纳，覆盖工具、三维、网络、工业与游戏原型。
- **5 个能力模块**：工具与算法、视觉与生成、界面与产品、自动化与系统、游戏与实验——把分散的作品重新读成一套方法。
- **6 格联系频道矩阵**：GitHub 与本站真实可点；微信 / QQ / 抖音 / 哔哩哔哩目前明确标为「待绑定」，不是假链接——公开检索没有确认这些账号，不编造二维码或主页。
- **一个明确的落点**：纸白地形上的红黄反转联系区、GitHub 入口与一键复制代号。没有表单、没有追踪器、没有假邮箱。

数据快照：**GitHub @passlife02，2026-12-26，20 个公开作品仓库**（不含本站自身的仓库）。  
全部项目描述均对照仓库 README 校对；头像取自该账号的公开 GitHub identicon；不编造个人履历、公司、邮箱、社交账号或地理位置。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/atlas.png" alt="Field Atlas：浅色等高线地图上 20 个节点连成黄色路线，右侧是当前工点的黑底任务简报"></td>
    <td width="50%"><img src="docs/screenshots/profile.png" alt="浅色档案：黑色超厚中文标题、红色错版影与带黄色 ID 标签的自述档案卡"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/works.png" alt="深色 OVERDRIVE 作品展馆：7 张原创工程图卡片"></td>
    <td><img src="docs/screenshots/modal.png" alt="点击作品卡片后展开的 Build Dossier 弹层"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="联系区：红黄反转标题、GitHub 入口与 6 格联系频道矩阵"></td>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏" width="390"></td>
  </tr>
</table>

更多截图：[Hero 首屏](docs/screenshots/hero.png) · [档案索引](docs/screenshots/archive.png) · [能力模块](docs/screenshots/modules.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机弹层](docs/screenshots/mobile-modal.png)

## 设计语言：LIGHTFIELD ARCHIVE / 光野档案

前两轮先走过「安静的工业终端」与「重型红黄黑战术告示 OVERDRIVE 02」。第三轮没有继续堆黑底红光，而是把 **浅色测绘档案** 推到第一屏和主要章节，让深色作品展馆成为途中转向的另一个展厅。

三层样式按顺序叠加，互不删除：

| 层 | 文件 | 职责 |
| --- | --- | --- |
| 基础结构 | `assets/css/style.css` | 版式、组件、动效、弹层与响应式的底层实现 |
| OVERDRIVE 02 | `assets/css/overdrive.css` | 深色作品展馆与档案索引的重型战术排版，保留红黄错版影、切角、警示条 |
| LIGHTFIELD ARCHIVE | `assets/css/field.css` | 最终视觉层：浅色地形、测绘排版、原画首屏、Field Atlas、频道矩阵、浅色档案/模块/联系区 |

| 维度 | 做法 |
| --- | --- |
| 浅场底色 | 纸灰 `#e9e8e1` + 墨黑 `#0b0f0c` + 信号黄 `#f2ee00` + 国际橙红 `#ff3d2e`；少量冰蓝 `#73c8e2` 只出现在原画水面与数据点缀 |
| 字体 | 新增自托管超宽可变展示体 **Saira**（wght 400–800，wdth 100–125，子集 32 KB）做巨型 `PASS / LIFE / 02`、章节标题与数字；**Noto Sans SC 900** 做中文超厚标题；Barlow Condensed / JetBrains Mono / Noto Serif SC 负责数据注记与作品图内和字 |
| 轮廓 | 极细的等高线、点阵与坐标刻度来自 `scripts/make-topo.mjs` 生成的可平铺 SVG，不是下载的纹理；黑线框、切角标签、斜贴的黄色／黑色条与红色错位影替换上一版的对称外框 |
| 色彩角色 | 浅色章节负责档案、地图、方法、联系；深色块只用来承载作品图画、档案索引与弹层。红从「整屏主题色」降为警报色，黄从「高亮词」升级为整块信息板 |
| 原创图形 | `field-station.svg` 与 `style.css` 旧版徽章不同，是直接嵌入页面的手绘 SVG；作品卡片仍由 `art.js` 的 7 张数据图形生成；没有任何位图贴图、生成图或外部插画 |
| 节奏 | 浅色测绘首屏 → 浅色自述档案 → 浅色 Field Atlas → 深色作品展馆 + 档案索引 → 浅色方法编号 → 红黄反转联系区与频道矩阵 → 深色页脚 |

**没有**使用《明日方舟》《明日方舟：终末地》或任何游戏的客户端文件、角色立绘、Logo、UI 截图、音频或受版权保护的素材。这里研究的是公开可见的「工业档案 / 测绘界面 / 战术编辑设计」语法，所有文案、图形和交互都由本项目重新实现。

## 交互细节

- **开机检录**：首次加载时约 3.4s 的 BOOT 序列，可跳过；`prefers-reduced-motion` 下跳过动画直接呈现内容。
- **导航与滚动**：顶部实时 UTC+8 时钟、滚动进度条、六章节 active 高亮（含新增 `#atlas`）、移动端全屏菜单、返回顶部。
- **Field Atlas**：
  - 20 个节点由 `atlas.js` 内 20 组坐标驱动，路线按「精选/档案」交替折返，黄色虚线是施工路线，不是装饰。
  - `PREV / NEXT` 与键盘 `← → ↑ ↓ Home End` 切换工点；`Enter/Space` 触发节点的原按钮语义。
  - 桌面与窄屏一致渲染 1040 × 560 的测绘底图；窄屏下地图是独立可横向滑动的区域，`tabindex="0"` 可用键盘滚动；鼠标可按住拖动平移（拖动超过 5px 才捕获，结束后不会误触节点）。
  - 右侧任务简报随工点切换：`W` 编号、分类、中文标题、简介、两条要点、技术栈、`打开任务简报`（打开同一个 FLIP 弹层）、`查看源码仓库` 与可选 `在线体验`。
- **星屑光标**：桌面上移动指针会留下带四角星、光晕与拖尾的粒子；触摸设备与减少动态效果模式自动关闭。浅色顶区会自动切换为深色星屑以保证可见度。
- **作品弹层（FLIP）**：从被点击的卡片放大到居中档案，支持焦点圈定/恢复、`Esc`、遮罩关闭、方向键切换；移动端变为全屏抽屉。弹层标题与正文在 v3 中换回 Saira / Noto Sans SC 的粗体层级。
- **联系频道矩阵**：`content.js` 的 `channels` 是唯一数据源。`state` 为 `'linked'` 且 `url` 非空时渲染为外链 `<a>`（新窗口 + `noopener`）；否则渲染为带斜纹、不可点击的 `待绑定` 卡片，不会伪装链接。当前 2 格已连接：GitHub 与本站；4 格待绑定：微信、QQ、抖音、哔哩哔哩。
- **可复制代号**：点击复制 `passlife02`，Clipboard API 失败时自动回退到 `execCommand('copy')`，并给出可视 Toast。
- **悬停重击**：浅色区按钮黑底黄字切角；作品卡沿用分色实心硬阴影；档案行 hover 整行切为酸黄底黑字反转，带红色竖标。
- **微动效**：卡片内容切换、标题错位、按钮箭头、扫描线、条码与地图上的黄色信号点；全部由 CSS 与原生 JavaScript 驱动。

## 体验

```powershell
# 方式一：任意静态服务器（推荐，保证字体与剪贴板 API 行为一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/
```

```bash
# 方式二：直接双击 index.html
# 页面不含 ES Module / fetch，因此 file:// 下也能完整浏览、打开弹层与地图交互
```

无需 `npm install`、无需构建、无需环境变量。要求现代浏览器（Chrome / Edge / Safari / Firefox 近两年版本）。

## 自动验收

唯一需要的工具是 **Node 22+** 与本机 Chrome/Chromium（无 npm 依赖）。验证脚本会启动临时本地服务器与无头 Chrome，通过 DevTools Protocol 执行 **30 组真实浏览器断言**，并输出清晰的失败报告：

```bash
node scripts/verify.mjs

# 同时把桌面 / 手机截图写到指定目录（README 分镜图由整页截图裁切）
node scripts/verify.mjs --shots docs/screenshots
```

最近一次结果：**30 passed · 0 failed**。

| 组 | 断言内容 |
| --- | --- |
| 静态与内容 | 19 个本地静态资源全部可达；7 个精选 + 13 个档案 = 20 个不重复仓库；5 个模块、4 个统计、3 条原则；8 个字体面全部加载（含 Saira）；无占位文案 |
| LIGHTFIELD 首屏 | 首屏底色为纸灰 `rgb(233,232,225)`、底图引用同源 `topo-light.svg`、原画 `<img>` 780 × 640 加载成功、黄色背板存在、卡片 padding 归零且比例由内容决定；本次桌面实测 620 × 563 |
| Field Atlas | 20 个节点、7 个精选；初始 automoth；`NEXT → ad-delivery-admin`；`PREV` 返回；方向键同步焦点与内容；点最后一个节点到达 `clipchef`（20/20，档案态）；无重复坐标 |
| 频道矩阵 | 恰为 6 格；2 个已连接（GitHub、本站）全部 `target="_blank"` + `rel` 含 `noopener`；4 个待绑定为按钮而非链接、无假 `href`、显示「待绑定」 |
| 隐私与性能 | 0 个第三方运行时请求（字体、图像、脚本全部同源）；全部 20 个仓库链接各出现一次；45 个锚点、2 个在线 Demo；外链 `rel="noopener noreferrer"` |
| 响应式 | 1920 / 1440 / 1280 / 1024 / 820 / 768 / 600 / 480 与移动 390 / 375 / 360 / 320 均无横向溢出；手机地图区域可横向滚动且可聚焦 |
| 可读性与降级 | 标题层级、`prefers-reduced-motion` 跳过开场与星屑、所有内容直接可见；无 JS 时保留静态兜底说明 |
| 交互 | 桌面与手机 reveal 全部 21/21 激活；7 个弹层逐一打开并验证焦点、关闭与恢复；移动菜单开合、焦点圈定与锚点跳转；复制成功 Toast |
| 运行时 | 0 个 page error、0 个 console error、0 个失败本地请求、0 个被拦截的外部请求 |

> 验证脚本在本地启动的是无头 Chrome，不会触碰你日常使用的浏览器配置；在 CI 中默认使用系统 Chrome。

## 项目结构

```text
passlife02.github.io/
├─ index.html                  # 语义化页面骨架 + SEO / OG / 四层脚本与三层样式
├─ assets/
│  ├─ css/style.css            # 基础设计令牌、版式、动效、响应式
│  ├─ css/overdrive.css        # OVERDRIVE 02：深色作品展馆与红黄黑战术排版
│  ├─ css/field.css            # ★ LIGHTFIELD ARCHIVE：浅色地形、测绘首屏、Field Atlas、频道矩阵
│  ├─ js/content.js            # ★ 所有可编辑文案、链接、项目与 channels 数据
│  ├─ js/art.js                # 7 个作品的原生 SVG 工程图
│  ├─ js/atlas.js              # 20 坐标地图、路线、PAN、键盘与任务简报联动
│  ├─ js/app.js                # 渲染、弹层、菜单、光标粒子、频道矩阵、复制、时钟
│  ├─ fonts/                   # 8 个自托管 WOFF2 + fonts.css + OFL.txt + Saira-OFL.txt
│  └─ img/                     # avatar / favicon / OG / topo-light.svg / field-station.svg
├─ docs/screenshots/           # v3 成品截图（桌面与手机整页、首屏、各章节、弹层）
├─ scripts/
│  ├─ verify.mjs               # 零依赖真实浏览器验收（Node 22+，30 项）
│  └─ make-topo.mjs            # 纯 Node 生成 topo-light.svg 等高线地形底图
├─ .github/workflows/ci.yml    # 每次 push / PR 跑同一套验收
├─ CHANGELOG.md
├─ LICENSE                     # MIT（代码与原创视觉）
├─ NOTICE.md                   # 三段设计研究、参考来源、字体与原创边界
└─ README.md
```

## 更新内容

所有文案、链接、作品、频道与模块都在 [`assets/js/content.js`](assets/js/content.js) 的 `WORKS`、`ARCHIVE`、`MODULES`、`CHANNELS` 与 `SITE_DATA` 中，**改数据即可，无需改 HTML**。

```js
// 例：给精选作品换一句标语
{
  id: 'automoth',
  no: 'W.01',
  title: 'automoth',
  cn: '正则夜航工作台',
  tagline: '把一条正则，养成一台会走的机器。',
  // ...
}

// 例：将来确认了某个平台账号后，同时填上 url 并把 state 改为 'linked'，即自动变为真实外链
{ id: 'douyin', label: '抖音', cn: 'DOUYIN', code: 'DY', handle: '你的公开昵称或 ID',
  url: 'https://www.douyin.com/user/...', state: 'linked', tone: 'cyan', note: '已确认的公开主页。' }
```

常用字段：

| 字段 | 作用 |
| --- | --- |
| `id / no / title / cn / tagline / brief` | 作品标识、编号、标题、副标、简介与弹层详述 |
| `category / lang / langKey / stack / role / size / tone` | 卡片分类、语言、技术栈、职责、栅格尺寸与强调色 |
| `art` | 选择 `art.js` 里的 SVG 图形：`automoth / holomend / ares / adpilot / kotoba / gateway / adv` |
| `repo / live` | 仓库地址与可选的线上 Demo（只有实际可访问才填） |
| `bullets` | 弹层「实现要点」列表 |
| `channels[].id / code / label / cn / handle / note` | 联系频道矩阵的代号、显示名、说明与备注 |
| `channels[].url / state / tone` | `state: 'linked'` 且 `url` 非空才显示为真实外链；`state: 'pending'` 或空 `url` 一律显示「待绑定」；`tone` 控制侧边强调色 |

- **改地图坐标**：`assets/js/atlas.js` 顶部的 `POINTS` 数组（id + x + y），节点数量与 `content.js` 的 7 + 13 对应。当前 `verify.mjs` 以 20 个节点、当前节点顺序（第 2 个 `ad-delivery-admin`、最后 `clipchef`）和 2 已连接 / 4 待绑定为断言快照；改动结构化数据后请同步断言。
- **改展示字体子集**：`noto-sans-sc-900.woff2` 覆盖全站用到的 **781 个非 ASCII 展示字符**（含 v3 新增标题与频道矩阵；拉丁字与数字由 Saira / Barlow / 系统字体承担），若新增中文大标题，需要按 `NOTICE.md` 重新生成该子集；`noto-serif-sc-900-0.woff2` 只覆盖作品图里的和字。Saira 已覆盖全部拉丁大字，无需重新子集。
- **重生成地形**：`node scripts/make-topo.mjs`（纯数学、固定种子、零依赖）→ 覆盖 `assets/img/topo-light.svg`。

## 设计参考与原创边界

这个站点已经走过三轮设计研究，每次都是对上一轮的回炉，不是对任何现成页面或游戏的复刻。

- **第一轮 · 工业终端**：[ak-ui 设计语言](https://ak-ui.yyj.moe/guide/design-language)（[设计令牌](https://ak-ui.yyj.moe/guide/tokens)）、[《我做了一个工业终端风个人主页》](https://flowersink.com/blog/blog-detail/82)（FlowerTerminal）、[PRTS Design](https://github.com/mooncellwiki/prts-design) 与公开 HUD 设计套路。
- **第二轮 · OVERDRIVE 02**：把终端语言推向红黄黑三色的重型战术告示——超厚黑体、套印错位、警示条、切角与实心硬阴影。深色作品卡与档案索引保留至今。
- **第三轮 · LIGHTFIELD ARCHIVE**：在本机可读的 8 段公开 B 站演示与对应开源项目中交叉取样——[hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) 的浅底地形、瑞士网格、巨型字与「四组预设」方法；[Yhmx6/YHMX](https://github.com/Yhmx6/YHMX) 的浅色测绘地形、巨型黑字与工业场景原画；[Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels) 的章节叙事与图谱；[reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) / [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI) 的档案权限、整屏章节与沉浸式展品。它们只提供设计原则与“还可以做到什么程度”的标尺；**没有复制任何代码、字体授权文件之外的资源、角色、Logo、截图或文案**。
- **交互实现**：光标星屑拖尾与卡片 FLIP 弹层参数化参考本机 UI 设计知识库的「粒子光标拖尾」「卡片放大弹窗」条目，并按本站浅/深配色、节奏与无障碍要求重新编写。Field Atlas 与频道矩阵为 v3 新增的原生 JS 实现。
- **关于最初提供的抖音链接**：未登录抓取仅得到登录壳或空正文，研究阶段无法直接核验其画面；后续沿同一视觉脉络查阅了公开 B 站演示与开源项目（见 `NOTICE.md` 的来源清单），未把无法访问的内容当作依据，也未使用任何第三方截图作为素材。

详见 [NOTICE.md](NOTICE.md)。

## License

- **代码、页面文案与原创 SVG 视觉（含 `field-station.svg`、`topo-light.svg`、作品工程图与所有 CSS 装饰）**：MIT © 2026 passlife02，见 [LICENSE](LICENSE)。
- **Saira**：SIL Open Font License 1.1，见 [assets/fonts/Saira-OFL.txt](assets/fonts/Saira-OFL.txt)。
- **Barlow Condensed / JetBrains Mono / Noto Sans SC / Noto Serif SC 字体子集**：SIL Open Font License 1.1，见 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。
- **「明日方舟」「明日方舟：终末地」等名称与相关素材**：归上海鹰角网络科技有限公司所有；本站未使用其任何美术、音频或界面资源。

<div align="center">
<sub>Designed &amp; built as an original field archive · 2026</sub><br>
<sub>没有比一个能跑的作品更好的自我介绍。</sub>
</div>
