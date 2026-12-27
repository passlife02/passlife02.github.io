<div align="center">

<img src="docs/screenshots/preloader.png" alt="PASS LIFE // 02 v11 PRTS 个人终端：谭雅角色分级检录开场，100% READY 等待 ENTER" width="100%">

# PASS LIFE // 02 — PRTS PERSONAL TERMINAL

**独立开发者 · 创意工程师的个人作品档案与实验终端。**

[**在线访问 ↗**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-050b12?style=flat-square&labelColor=ffbf3f)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-63e5ff?style=flat-square&labelColor=050b12)
![Checks](https://img.shields.io/badge/verify-12_passed-ffbf3f?style=flat-square&labelColor=050b12)
![License](https://img.shields.io/badge/code-MIT-63e5ff?style=flat-square&labelColor=050b12)

</div>

## v11：PRTS 个人终端 · 谭雅角色检录开场

针对「开场不够有冲击力、应该把角色和开场融合、不要单独做美术画廊」的反馈，v11 整套切到 **明日方舟式 PRTS 战术个人终端** 的视觉语法：碳黑蓝底、信号橙与青色、斜切按钮、倾斜编号标签、警示条、巨型 Saira 斜体字和硬边框档案卡片。**v10 的独立美术画廊与查看器已全部移除**，保留四张原创 AI 画作只作为开场角色与章节氛围图。

- **开场：TANYA 角色分级检录，不是进度条 + 风景。** `mad-dog-boot.webp` 与 `keyvisual.webp` 在开场画面里按进度由上而下揭示：0% 是平静凝视，50% 是冷脸与狂笑的撕裂，100% 是完整狂犬主视觉。右边是旋转光学准星与 PRTS 身份链路 HUD，左边是巨型斜体 **TANYA / DEGURECHAFF**、语录与 `SKY CASTER / 203RD AERIAL MAGE BATTALION / TYPE 95` 档案标签；底部是实时百分比、条块进度、ENTER 门禁与状态行。100% 后点 ENTER（或按 Enter）才进入并起播配乐；`?skipboot=1` 跳过。
- **首屏：干净的个人索引 + 七件作品 3D 轨道。** 分区大标题 PASS（银白金属渐变 + 橙边）/ LIFE（青色描边）+ 斜切 `//02` 琥珀徽标；一句主张、双 CTA、四枚统计；右侧七件作品沿 3D 椭圆轨道排布，自转、拖拽、方向键、触屏与 Enter 打开卷宗均可。**没有任何 HUD/标签压在原画或作品卡片上**；首屏下方接琥珀色 PRTS 滚动警示条。
- **01 作品：图纸网格 + 战术卷宗。** 浅色方格纸与深蓝标题，automoth 大格 + 六张两列；六枚硬边框筛选（全部 07 / 工具 01 / 视觉 02 / 产品 02 / 系统 01 / 游戏 01）真实筛选并同步计数。13 个补充仓库为双列紧凑索引。点击作品打开 PRTS 风格原生 dialog 卷宗：左侧数据图、右侧纸白档案，支持 Esc、焦点归还与滚动锁。
- **02 图谱：二十个坐标，一张活地图。** Canvas 二十节点星图（精选 7 + 其他 13）绘有轨道、关联线、悬停光晕和当前节点标签；全部 / 精选 / 其他筛选、节点点击与方向键、上一项 / 下一项均可用。右侧面板同步编号、标题、简介、标签与最多四条真实关联项，可直接开卷宗、去源码或跳转关联节点。
- **03 能力：五块积木，五张职业面板。** 45% 斜切战术卡片：工具与算法 05、视觉与生成 04、界面与产品 03、自动化与系统 05、游戏与实验 02；黑 / 深蓝 / 琥珀 / 钢蓝 / 绯红面板内 19 个可点击条目直接打开对应作品档案。
- **04 联系：六条链路全部在线。** field-desk 原画作为深色右半背景，硬边接触面板列 GitHub、微信（打开 `wechat-qr.png` 二维码 dialog）、QQ、抖音、哔哩哔哩（UID `411035677` → <https://space.bilibili.com/411035677>）、本站。**6/6 linked**；`@passlife02` 代号可复制并出现 toast。
- **导航与音乐：** 底部浮动硬边 PRTS dock（首页 / 作品 / 图谱 / 能力 / 联系）在首屏后滑入，键盘焦点可见；顶部简洁品牌条 + 配乐开关。配乐仍是 Scott Buckley《Juggernaut》（CC-BY 4.0，03:42），首次 ENTER 用户手势后播放并循环；顶部按钮可暂停/恢复并同步 `aria-pressed`。
- **无外部运行时请求**：字体、图片、脚本、音频全部同源；无框架、无 Cookie、无追踪。

首次打开建议看 [开场角色检录](docs/screenshots/preloader.png) 与 [进入后的 PRTS 首屏](docs/screenshots/hero.png)。

## 页面与文件

```text
index.html                       单页：preloader / hero / work / atlas / capabilities / contact / footer
assets/css/lab.css               v10 基础：排版、轨道、筛选、卷宗、星图、响应式与交互
assets/css/art-lab.css           七件作品 SVG 封面的文字与图形样式
assets/css/prts.css              v11 PRTS 主题层：硬边斜切、信号橙/青、角色检录开场、联系背景、警示条
assets/js/content.js             唯一数据源：profile / stats / works / archive / modules / channels
assets/js/art.js                 七件作品封面与档案小图 SVG 生成器（window.PORTFOLIO_ART）
assets/js/lab.js                 Canvas 校准场/轨道/筛选/卷宗/星图/联系/二维码/配乐/无障碍
assets/js/prts.js                v11 开场分层揭示（--pre-cut）、光学定位与微视差，不改原有门禁逻辑
assets/fonts/                    Saira 可变、JetBrains Mono 400/500/700、Noto Sans SC 900 子集 + OFL
assets/img/gen/                  四张原创 AI 同人画作（WebP，1536×1152）
assets/img/wechat-qr.png         站长微信二维码（仅用于扫码添加）
assets/img/og-cover.png          1200×630 Open Graph 首屏封面（由本页截图生成）
assets/img/og-boot.png           1200×630 开场角色检录社交封面
assets/audio/                    Juggernaut（Scott Buckley，CC-BY 4.0），ogg + mp3 双格式
scripts/verify.mjs               零依赖 Node + 本地 HTTP + 无头 Chrome CDP 真实交互验收（12 项）
scripts/subset-fonts.mjs         从 index / content.js / art.js / lab.js / prts.js 收集字符并重建 Noto 900 子集
docs/screenshots/                当前 v11 文档截图
docs/V10-EXPERIMENTS.md          v10 的 40 轮设计/实现/验证记录（历史依据）
docs/V11-PRTS.md                 v11 的改版取舍、问题与验收记录
```

旧 v5–v9 的 `ark.js`、`requiem.js`、`stage.js`、`frame.js` 及对应样式，以及 v10 的独立美术画廊 `#art` / `#artDialog` 均已从当前树移除；历史版本在 git 历史与 [CHANGELOG.md](CHANGELOG.md) 中保留。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/preloader.png" alt="开场角色检录：狂犬主视觉、巨型 TANYA 字标、准星、100% READY 的 ENTER 按钮"></td>
    <td width="50%"><img src="docs/screenshots/hero.png" alt="PRTS 首屏：银白+青色大标题、七件作品 3D 轨道与琥珀 PRTS dock"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/work.png" alt="01 作品：PRTS 图纸网格、七件作品卡片与六枚筛选"></td>
    <td><img src="docs/screenshots/folio.png" alt="作品卷宗：数据图 + 纸白档案原生 dialog"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/atlas.png" alt="02 图谱：二十节点星图与 automoth 联动面板"></td>
    <td><img src="docs/screenshots/capabilities.png" alt="03 能力：五张斜切职业面板与 19 个作品入口"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="04 联系：field-desk 背景、硬边频道卡片与 B 站 UID 411035677"></td>
    <td><img src="docs/screenshots/mobile-preloader.png" alt="390px 手机开场：谭雅狂笑主视觉、TANYA 字标与 ENTER"></td>
  </tr>
</table>

更多：[桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机首屏](docs/screenshots/mobile-hero.png) · [手机作品](docs/screenshots/mobile-work.png) · [手机图谱](docs/screenshots/mobile-atlas.png) · [手机能力](docs/screenshots/mobile-capabilities.png) · [手机联系](docs/screenshots/mobile-contact.png) · [320px 首屏](docs/screenshots/mobile-320.png) · [平板图谱](docs/screenshots/tablet-atlas.png)

## 设计语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 碳黑蓝 `#050b12` / 深海军蓝 `#0a1927` 承载全部主要章节；信号橙 `#ffbf3f` 为主强调，青色 `#63e5ff` 为信息强调，绯红 `#ff4e5f` 只在狂犬/危险状态；纸白 `#eef3f6` 留给卷宗正文。 |
| 排版 | Saira 可变 800/900 做巨型标题、斜体姓名与数字；Noto Sans SC 900 做中文重黑标题；JetBrains Mono 做编号、按钮、状态行。标题用银白金属渐变、青色描边、硬偏移阴影与琥珀色块轮换。 |
| 图形 | 七幅手写 SVG 作品封面（状态图、棱镜、竞技场、曲线、词典、网络网关、ADV 时间线）+ Canvas 开场点阵/准星 + 首屏 3D 作品轨道 + 图谱节点星网 + CSS 斜切角、工艺网格、警示条、准星与细扫描线。无模板套图。 |
| 节奏 | 角色检录开场（红/暗/橙）→ PRTS 首屏（碳蓝 + 橙青 + 胶片条）→ 纸白图纸作品（大格与索引）→ 深蓝星图 → 五色职业面板 → field-desk 联系 → 黑底警示条页脚。每个章节只保留一个视觉中心。 |
| 字体体积 | Saira 可变 1 文件；JetBrains Mono 3 字重；Noto Sans SC 900 子集 894 字符 / 140,844 B。全部自托管。 |

## 资产与许可

| 资产 | 来源与边界 |
| --- | --- |
| 四张原创 AI 同人画作 `assets/img/gen/{keyvisual,mad-dog-boot,imperial-capital,field-desk}.webp` | 2026-12-26 为本项目用图像模型生成（非官方、非游戏截图、非官方立绘）。v11 中 `keyvisual` 与 `mad-dog-boot` 组成开场角色分级揭示，`imperial-capital` / `field-desk` 分别作图谱/联系等章节氛围背景，不再做独立画廊。以非商业同人致敬展示，不授予任何原作角色/世界观权利。 |
| 角色原型参考 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会。站点与角色原型无关联、非官方合作；无官方图片、语音、动画或音乐进入仓库。 |
| 界面 / 视觉语言 | 明日方舟系列式的档案界面、实验排版、PRTS 终端与源石工业感仅作设计学习；不包含鹰角网络任何 Logo、游戏截图、UI 素材或角色素材，也没有复用参考站代码。 |
| Scott Buckley —《Juggernaut》 | **CC-BY 4.0，非本站原创**。音频在 `assets/audio/`，署名与许可链接在页脚、按钮 `aria-label` 与 [NOTICE.md](NOTICE.md)；不适用仓库 MIT。 |
| Saira / JetBrains Mono / Noto Sans SC | **SIL OFL 1.1**，许可在 `assets/fonts/`；Saira 可变字体来自 `hhikr/endfield-ui-skill` 并保留许可，仅作为字体使用。 |
| 微信二维码 / QQ / 抖音 / B 站 / GitHub | 全部由号主提供。配置集中在 `assets/js/content.js` 的 `channels`；B 站 UID `411035677`，微信 ID `YF13282189190`（昵称 基地哦今晚）。 |
| 其余代码、SVG、CSS、文案、站点截图 | 本项目原创，MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利。 |

运行时全部同源：无 Google Fonts、CDN、统计脚本、第三方 API 或追踪。

## 本地与验收

```powershell
# 任意静态服务器（需支持 Range，保证 <audio> 时长与拖动）
python -m http.server 8765
# http://127.0.0.1:8765/                       完整开场 → ENTER
# http://127.0.0.1:8765/?skipboot=1            跳过开场
# 直接双击 index.html 也可浏览，运行时零依赖

node scripts/verify.mjs                          # 12 项真实浏览器检查（零 npm 依赖）
node scripts/verify.mjs --shots docs/screenshots # 同时刷新本页截图
node scripts/verify.mjs --only "loader atlas"   # 只跑名称匹配项（调试）
node scripts/subset-fonts.mjs                    # 改中文文案后重建 Noto 子集（需 fonttools + brotli）
```

最近结果：**12 / 12 checks passed — ALL GREEN**（日志 [docs/V11-PRTS.md](docs/V11-PRTS.md)）。`scripts/verify.mjs` 自带 Range 静态服务器，启动独立临时 profile 的无头 Chrome，通过 CDP 做真实点击 / 键盘 / 拖拽 / 截图：

| 分组 | 覆盖 |
| --- | --- |
| 静态 / 数据 | v11 文件齐全、旧画廊与已退役运行时不再引用；六个频道全 linked 且 B 站 UID 正确；脚本语法与体积预算 |
| 开场与配乐 | 2 层角色原画加载；`--pre-cut` 随进度从 100→0 揭示；100% READY 后 ENTER 才可用；真实用户点击后 `entered`、开场隐藏、页面恢复可见、`Juggernaut` 播放且 `currentTime>0`；按钮 / 键盘均可操作 |
| 首屏 | 1440×1000：标题、主张、双 CTA、轨道与四统计在首屏；无覆盖 HUD；作品卡为 PRTS 硬边风格；轨道自动旋转、ArrowRight、拖拽、打开卷宗、Esc |
| 作品 | 六枚筛选计数为 7 / 1 / 2 / 2 / 1 / 1；打开 automoth 卷宗验证标题 / 中文名 / 标签 / 按钮 / Esc；归档列表 13 条 |
| 图谱 / 能力 / 联系 | Canvas 实际绘制；next / prev / 关联项 / 其他 13 筛选 / ArrowRight / Enter 卷宗；5 张不同背景的职业面板、5+4+3+5+2=19 条链接；5 张频道卡 + 本站 + B 站 / QQ / 抖音链接 + 微信二维码 + 复制 toast + field-desk 背景 |
| 响应式 / 可访问性 | 1920 / 1366 / 1024 / 768 / 390 / 320 全部 `scrollWidth == clientWidth`；390 开场标题与 ENTER 在视口内；所有按钮、链接、dialog 有可读名称与标签；无未捕获运行时错误 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 只覆盖 `docs/screenshots/` 同名截图。每次大改请清理 `docs/screenshots/` 中已退役的旧图，避免文档引用过期画面。

## 版本

v11 为当前版本。v10 的 LAB/FIELD INDEX 设计与 40 轮实验记录保留于 [docs/V10-EXPERIMENTS.md](docs/V10-EXPERIMENTS.md)，v11 改动记录于 [docs/V11-PRTS.md](docs/V11-PRTS.md)；各版取舍、失败原因与回退见 [CHANGELOG.md](CHANGELOG.md)，来源与同人边界见 [NOTICE.md](NOTICE.md)。
