<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE//02 个人作品档案首页：红黄黑重装战术风格、超厚标题与红板档案封面" width="100%">

# PASSLIFE//02

**把想法，做成能跑的东西。**

`独立开发者 · 创意工程师` 的个人介绍与作品档案。<br>
**OVERDRIVE 02**：超厚的战术标题 × 红黄黑工业警报 × 一点恰好的玩心。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-ffe83d?style=flat-square&labelColor=05070b)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-6fe8ff?style=flat-square&labelColor=05070b)
![Checks](https://img.shields.io/badge/verify-27_passed-6fe8ff?style=flat-square&labelColor=05070b)
![License](https://img.shields.io/badge/license-MIT-ff5a4a?style=flat-square&labelColor=05070b)

</div>

## 这是什么

这不是一张模板化的「关于我」，而是一份可浏览、可交互、可继续迭代的**作品档案**。

- **7 个精选作品**：automoth、holomend、ares-virus-arena、ad-delivery-admin、kotoba、smart-site-plc-gateway、adv-studio。每张卡片是一幅手工编写的原创 SVG 工程图，点开是一份完整的 Build Dossier。
- **13 个档案条目**：其余公开仓库按编号收纳，覆盖工具、三维、网络、工业与游戏原型。
- **5 个能力模块**：工具与算法、视觉与生成、界面与产品、自动化与系统、游戏与实验——把分散的作品重新读成一套方法。
- **一个明确的落点**：纸白色的联系区、GitHub 入口与可一键复制的代号，没有表单、没有追踪器、没有假邮箱。

数据快照：**GitHub @passlife02，2026-12-26，20 个公开作品仓库**（不含本站自身的仓库）。  
全部项目描述均对照仓库 README 校对；头像取自公开 GitHub 头像；不编造个人履历、公司、邮箱或地理位置。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/works.png" alt="精选作品卡片：七张原创数据图形"></td>
    <td width="50%"><img src="docs/screenshots/modal.png" alt="打开 automoth 的 Build Dossier 弹层"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="纸白色联系区与页脚"></td>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏" width="390"></td>
  </tr>
</table>

更多截图：[红板档案](docs/screenshots/profile.png) · [档案索引](docs/screenshots/archive.png) · [能力模块](docs/screenshots/modules.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机弹层](docs/screenshots/mobile-modal.png)

## 设计语言：OVERDRIVE 02

初版停在「安静的工业终端」。第二轮直接把音量推高：`assets/css/style.css` 保留结构与动效，**`assets/css/overdrive.css` 作为最后加载的视觉覆盖层**，把页面重装成一张红、黄、黑三色的战术告示。

| 维度 | 做法 |
| --- | --- |
| 底色 | `#05070b` 近黑底 + 78px 细网格、扫描点阵，以及 `PROFILE / WORKS / MODULES / NOTES` 巨型描边水印 |
| 主色 | 警报红 `#ff3d2e` 做斜切红板、硬阴影与强调；酸性黄 `#ffe83d` 做高亮词、编号牌和警示条；冰青 `#6fe8ff` 只做少量信息对比；纸白 `#f4f1e9` 承载长文 |
| 字体 | 自托管 **Noto Sans SC 900** 超厚黑体中文标题 + **Barlow Condensed 700/800** 巨型西文字 + **JetBrains Mono** 数据注记 + **Noto Serif SC 900** 作品图中的和字 |
| 版式 | 标题整行斜切、关键词黄牌黑字加红色错版影、印章式编号、切角卡片与实心硬阴影；`W.01–W.07 / A.08–A.20 / M.01–M.05` 编号系统不变 |
| 图形 | 7 张原创工程图仍由 `assets/js/art.js` 生成；新增红板拼贴、黄黑警示条、竖排边注、点阵与 oversized ghost `02`，全部为 CSS / 内联 SVG |
| 节奏 | 重型大标题首屏 → 红板夹着的白色档案 → 三色强调作品卡 → 整行黄底反色的档案索引 → 巨型水印方法论 → 红黑警示条切进纸白联系区 |

**没有**使用《明日方舟》或任何游戏的客户端文件、角色立绘、Logo、UI 截图、音频或受版权保护的素材。这里借用的是公开可研究的「工业终端 / 战术档案」视觉语法，并全部以自己的文案与图形重新实现。

## 交互细节

- **开机检录**：首次加载时约 1.5s 的 BOOT 序列；`prefers-reduced-motion` 下跳过动画直接呈现内容。
- **导航与滚动**：顶部实时 UTC+8 时钟、滚动进度条、章节 active 高亮、移动端全屏菜单、返回顶部。
- **星屑光标**：桌面上移动指针会留下带四角星、光晕与拖尾的粒子；触摸设备与减少动态效果模式自动关闭。
- **作品弹层（FLIP）**：从被点击的卡片位置放大到居中档案，支持焦点圈定/恢复、`Esc`、遮罩关闭、方向键切换；移动端变为全屏抽屉。
- **可复制代号**：点击复制 `passlife02`，Clipboard API 失败时自动回退到 `execCommand('copy')`，并给出可视 Toast。
- **悬停重击**：作品卡悬停时按分类换成酸黄 / 冰青 / 橙红实心硬阴影并上移；档案行 hover 整行切为酸黄底黑字反转，带红色竖标。
- **微动效**：卡片内容切换、标题错位、按钮箭头、扫描线与档案条码；全部由 CSS 与原生 JavaScript 驱动。

## 体验

```powershell
# 方式一：任意静态服务器（推荐，保证字体与剪贴板 API 行为一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/
```

```bash
# 方式二：直接双击 index.html
# 页面不含 ES Module / fetch，因此 file:// 下也能完整浏览与打开弹层
```

无需 `npm install`、无需构建、无需环境变量。要求现代浏览器（Chrome / Edge / Safari / Firefox 近两年版本）。

## 自动验收

唯一需要的工具是 **Node 22+** 与本机 Chrome/Chromium（无 npm 依赖）。验证脚本会启动临时本地服务器与无头 Chrome，通过 DevTools Protocol 执行 27 组真实浏览器断言，并输出清晰的失败报告：

```bash
node scripts/verify.mjs

# 同时把桌面 / 手机整页截图写到指定目录（README 分镜图由整页截图裁切）
node scripts/verify.mjs --shots docs/screenshots
```

最近一次结果：**27 passed · 0 failed**。

| 组 | 断言内容 |
| --- | --- |
| 静态与内容 | 本地资源全部存在；7 个精选 + 13 个档案 = 20 个不重复仓库；7 个字体文件；39 个链接有效；无占位文案 |
| 隐私与性能 | 0 个第三方运行时请求（字体、图像、脚本全部同源）；所有外链 `rel="noopener noreferrer"` |
| 响应式 | 1920 / 1440 / 1280 / 1024 / 820 / 768 / 600 / 480 与移动 390 / 375 / 360 / 320 均无横向溢出 |
| 可读性 | 正文与标题对比度、标题层级、`prefers-reduced-motion` 降级、无 JS 时的静态兜底说明 |
| 交互 | 滚动 reveal 全部可见；7 个弹层逐一打开并验证焦点、关闭与恢复；复制成功 Toast；移动菜单开合与锚点跳转 |
| 运行时 | 0 个 page error、0 个 console error、0 个失败本地请求、0 个被拦截的外部请求 |

> 验证脚本在本地启动的是无头 Chrome，不会触碰你日常使用的浏览器配置；在 CI 中默认使用系统 Chrome。

## 项目结构

```text
passlife02.github.io/
├─ index.html                  # 语义化页面骨架 + SEO / OG 元信息
├─ assets/
│  ├─ css/style.css            # 基础设计令牌、版式、动效、响应式
│  ├─ css/overdrive.css        # OVERDRIVE 02 最终视觉层：红黄黑重装、巨型水印、硬阴影
│  ├─ js/content.js            # ★ 所有可编辑文案、链接与项目数据
│  ├─ js/art.js                # 7 个作品的原生 SVG 工程图
│  ├─ js/app.js                # 渲染、弹层、菜单、光标粒子、复制、时钟
│  ├─ fonts/                   # 自托管 WOFF2 子集 + fonts.css + OFL.txt
│  └─ img/                     # 头像、favicon、OG 封面
├─ docs/screenshots/           # 可验证的成品截图
├─ scripts/verify.mjs          # 零依赖真实浏览器验收（Node 22+）
├─ .github/workflows/ci.yml    # 每次 push / PR 跑同一套验收
├─ LICENSE                     # MIT（代码与原创视觉）
├─ NOTICE.md                   # 参考来源、字体与原创边界
└─ README.md
```

## 更新内容

所有文案、链接、作品与模块都在 [`assets/js/content.js`](assets/js/content.js) 顶部的 `WORKS`、`ARCHIVE`、`MODULES` 与 `SITE_DATA` 中，**改数据即可，无需改 HTML**。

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
```

常用字段：

| 字段 | 作用 |
| --- | --- |
| `id / no / title / cn / tagline / brief` | 作品标识、编号、标题、副标、简介与弹层详述 |
| `category / lang / langKey / stack / role / size / tone` | 卡片分类、语言、技术栈、职责、栅格尺寸与强调色 |
| `art` | 选择 `art.js` 里的 SVG 图形：`automoth / holomend / ares / adpilot / kotoba / gateway / adv` |
| `repo / live` | 仓库地址与可选的线上 Demo（只有实际可访问才填） |
| `bullets` | 弹层「实现要点」列表 |

新增公开作品仓库后，同步 `ARCHIVE` 与 `SITE_DATA.stats` 中的数字，再运行 `node scripts/verify.mjs` 检查一致性。`noto-sans-sc-900.woff2` 已包含全站用到的中文展示用字（721 个字符）；若新增大标题中文，需要用 Google Fonts `text=` 参数重新生成这个子集；若改动作品 SVG 里的和字，再更新 `noto-serif-sc-900.woff2`。字体子集只服务展示层，正文仍走系统中文字体。

## 设计参考与原创边界

这个站点经历了两轮设计研究——从「工业终端风个人主页」走到「重型战术告示 / OVERDRIVE 02」——而不是对任何现成页面或游戏的复刻：

- 第一轮视觉语法研究：[ak-ui 设计语言](https://ak-ui.yyj.moe/guide/design-language)（[设计令牌](https://ak-ui.yyj.moe/guide/tokens) 同样可公开阅读）、[《我做了一个工业终端风个人主页》](https://flowersink.com/blog/blog-detail/82)（作者花墨，Demo：FlowerTerminal）、[PRTS Design](https://github.com/mooncellwiki/prts-design) 与公开的终端 / 战术 HUD 设计套路。
- 第二轮 **OVERDRIVE 02**：把上述研究推向更粗粝、更直给的重型战术档案语法——超厚黑体中文、红黄黑三色套印、黄黑警示条、切角与实心硬阴影、巨型 ghost 字水印、整行反色索引。只借用可公开研究的视觉原则，全部画面元素由本项目重新绘制。
- 交互参数化实现：光标星屑拖尾与卡片 FLIP 弹层参考了本机 UI 设计知识库中的「粒子光标拖尾」「卡片放大弹窗」条目，按本站的配色、节奏与无障碍要求重新编写。
- 关于抖音参考：提供的两条视频及收藏/搜索页在未登录抓取时仅返回登录壳或空正文，因此没有把无法核验的视频画面当作设计依据；最终设计来自上述可公开查阅的资料与自己的视觉判断。
- 所有作品介绍均据 `passlife02` 各仓库 README；全部 SVG 图形、页面文案与代码为本项目原创。参考项目与游戏公司的商标、角色与素材权利归各自所有者，本项目与鹰角网络无关联。

详见 [NOTICE.md](NOTICE.md)。

## License

- **代码、页面文案与原创 SVG 视觉**：MIT © 2026 passlife02，见 [LICENSE](LICENSE)。
- **Barlow Condensed / JetBrains Mono / Noto Sans SC / Noto Serif SC 字体子集**：SIL Open Font License 1.1，见 [assets/fonts/OFL.txt](assets/fonts/OFL.txt)。
- **「明日方舟」「明日方舟：终末地」等名称与相关素材**：归上海鹰角网络科技有限公司所有；本站未使用其任何美术、音频或界面资源。

<div align="center">
<sub>Designed & built as an original field profile · 2026</sub><br>
<sub>没有比一个能跑的作品更好的自我介绍。</sub>
</div>
