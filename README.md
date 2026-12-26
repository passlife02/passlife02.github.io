<div align="center">

<img src="docs/screenshots/hero.png" alt="PASS LIFE // 02 — v10 LAB / FIELD INDEX：深空黑底、超大字重排版、七件作品立体旋转展台" width="100%">

# PASS LIFE // 02 — LAB / FIELD INDEX

**独立开发者 · 创意工程师的个人作品与实验索引。**

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-080b0f?style=flat-square&labelColor=d9ff3f)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-49e6ff?style=flat-square&labelColor=080b0f)
![Checks](https://img.shields.io/badge/verify-13_passed-d9ff3f?style=flat-square&labelColor=080b0f)
![License](https://img.shields.io/badge/code-MIT-080b0f?style=flat-square&labelColor=d9ff3f)

</div>

## v10：从一张画开始，把体验重做一遍

v9 的画框式首屏仍然被浮层拆成太多小块。v10 直接换掉整套运行时与视觉语言：**深空黑、钴蓝、酸性青柠、亮粉、纸白**；大字号 Saira × Noto Sans SC 900，手写 SVG 作品封面，几何信息图与流动星场。没有角色档案、没有遮住原画的 HUD、没有弹窗介绍页。

- **开场：CALIBRATION FIELD 校准场**。全屏 Canvas 点阵在重力波里呼吸：中央是 `PASS LIFE // 02` 巨字、旋转雷达环、倒计时状态与读数；加载完成前 ENTER 禁用，完成后变青柠色脉冲。点击 ENTER 才解锁页面并把 Scott Buckley《Juggernaut》接入播放（真实用户手势，不强行自动出声）。`?skipboot=1` 与 `prefers-reduced-motion` 自动跳过。
- **首屏：轨道展台，不是卡片堆**。左侧是巨型分段标题与一句主张；右侧七件作品卡片沿 3D 椭圆轨道排布，自动缓慢旋转，支持鼠标拖拽、`← / →` 方向键、触控滑动；正面卡片内联显示项目名，点击或按 Enter 打开卷宗。标题、文案和轨道大留白，没有东西压在作品上。
- **01 作品：编辑式作品集**。`automoth` 占据大格，其余六件按两列排列；可按工具 / 视觉 / 产品 / 系统 / 游戏即时筛选，计数与作品同步。七件封面全部是手写 SVG，无位图依赖。13 个补充仓库改为紧凑双列索引，按编号直达源码。
- **INTERLUDE 美术档案：先看画，再看别的**。四张为本项目专门生成的原创 AI 同人画作首次集中展示：`决战前夜`、`狂犬检录`、`王都上空`、`兵棋推演`。原画 4:3 完整展示，标题、说明、序号全部放在画幅**下方**；点击可进入全幅查看器，支持上一张 / 下一张、`← / →`、`Esc`、返回焦点与触屏滑动。画内没有任何文字和 UI。
- **02 图谱：二十个坐标**。Canvas 双轨星图：20 个节点按真实项目关系连线；悬停、点击、键盘与 `全部 20 / 精选 07 / 其他 13` 筛选都可用；右侧面板同步项目、简介与最多四条关联项目，可直达卷宗或源码。
- **03 能力：五块积木**。五张不同配色的 bento 大卡：工具与算法 05、视觉与生成 04、界面与产品 03、自动化与系统 05、游戏与实验 02，共 19 个可点击胶囊，全部指向真实公开作品。
- **04 联系：六个频道全部在线**。左边 GitHub 主卡可复制代号；右边五张彩色频道卡：微信（打开站长二维码）、QQ、抖音、哔哩哔哩 UID `411035677` → <https://space.bilibili.com/411035677>、本站。无后台、无追踪、无外部运行时请求。
- **音乐与可访问性**：配乐为 Scott Buckley 的《Juggernaut》（CC-BY 4.0），顶部「配乐」按钮控制开关与暂停；首次 ENTER 手势后播放并循环。全部控件可键盘操作、带可读名称；卷宗、二维码与美术查看器使用原生 `<dialog>`；`prefers-reduced-motion` 关闭旋转动画并显示静态内容。

四张原创画：[美术档案](docs/screenshots/art.png) · [全幅查看器](docs/screenshots/art-viewer.png)

## 页面与文件

```text
index.html                       单页结构：preloader / hero / work / art / atlas / cap / contact / footer
assets/css/lab.css               设计令牌、排版、响应式、全部组件与弹层
assets/css/art-lab.css           七件作品 SVG 封面的文字与图形样式
assets/js/content.js             唯一数据源：profile / stats / works / archive / modules / channels
assets/js/art.js                 七件作品封面与档案 SVG 生成器（window.PORTFOLIO_ART）
assets/js/lab.js                 Canvas 校准场 / 轨道 / 筛选 / 卷宗 / 星图 / 联系 / 美术查看器 / 音乐
assets/fonts/                    Saira 可变、JetBrains Mono 400/500/700、Noto Sans SC 900 子集 + OFL
assets/img/gen/                  四张原创 AI 画作（WebP，1536×1152）
assets/img/wechat-qr.png         站长微信二维码（来自站内「微信」频道，仅用于扫码添加）
assets/audio/                    Juggernaut（Scott Buckley，CC-BY 4.0），ogg + mp3 双格式
assets/img/og-cover.png          1200×630 Open Graph 封面（由本页截图生成）
scripts/verify.mjs               零依赖 Node + 本地 HTTP + 独立无头 Chrome（CDP）真实交互验收
scripts/subset-fonts.mjs         从 index.html / content.js / art.js / lab.js 收集字符，重建 Noto Sans SC 900 子集
docs/screenshots/                当前 v10 文档截图
docs/V10-EXPERIMENTS.md          40 轮设计 / 实现 / 验证实验记录
```

旧 v5–v9 的 `ark.js`、`requiem.js`、`stage.js`、`frame.js` 与对应样式不再被 `index.html` 引用，已从当前树移除；历史版本只在 git 历史与 [CHANGELOG.md](CHANGELOG.md) 中保留。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/preloader.png" alt="开场校准场：点阵雷达、超大 PASS LIFE // 02 字形与 100% READY 的 ENTER 按钮"></td>
    <td width="50%"><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏：分段大标题、双 CTA 与旋转作品展台"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/work.png" alt="01 作品：automoth 大格与 holomend 封面、六枚筛选按钮"></td>
    <td><img src="docs/screenshots/folio.png" alt="作品卷宗：深色数据画板与米白档案纸"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/art.png" alt="美术档案：两张无覆盖的原创画作与下方标题说明"></td>
    <td><img src="docs/screenshots/art-viewer.png" alt="全幅美术查看器：整张画作在纯黑舞台上，控件都在画外"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/atlas.png" alt="02 项目图谱：二十节点星图与右侧 automoth 面板"></td>
    <td><img src="docs/screenshots/capabilities.png" alt="03 能力五块积木：五张不同配色的 bento 卡片"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/contact.png" alt="04 联系：钴蓝底、GitHub 主卡与五张彩色频道卡"></td>
    <td><img src="docs/screenshots/mobile-art.png" alt="390px 手机端美术档案：完整 4:3 原画与下方标题说明"></td>
  </tr>
</table>

更多：[桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机作品](docs/screenshots/mobile-work.png) · [手机图谱](docs/screenshots/mobile-atlas.png) · [手机联系](docs/screenshots/mobile-contact.png) · [320px 首屏](docs/screenshots/mobile-320.png)

## 设计语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 深空黑 `#07090d` / 暗蓝 `#0b1018` 承载主要章节；纸白 `#f2efe6` 承接作品与能力；钴蓝 `#2045ff` 是联系区整屏底色；酸性青柠 `#d9ff3f`、电光青 `#49e6ff`、亮粉 `#ff4b86`、信号橙 `#ff7a43` 仅作小面积信号。 |
| 排版 | Saira 可变 800/900 做大标题与数字；Noto Sans SC 900 做中文重黑标题；JetBrains Mono 做编号、按钮、状态行。标题用描边、错位投影、高亮色块与实心渐变交替，避免整页同一种重字。 |
| 图形 | 七幅手写 SVG 项目封面（状态图、棱镜、竞技场、曲线、词典、网关、时间线）+ 开场 Canvas 校准场 + 首屏 3D 轨道 + 图谱 Canvas 星网 + CSS 同心圆 / 斜纹 / 网格 / 渐变圆盘。无模板套图。 |
| 节奏 | 黑（开场 / 首页）→ 纸白（作品）→ 黑（美术档案）→ 深蓝紫（图谱）→ 纸白彩色 bento（能力）→ 钴蓝（联系）→ 黑（页脚）。每个章节只保留一个视觉中心。 |
| 字体体积 | Saira 可变 1 个文件；JetBrains Mono 3 个字重；Noto Sans SC 900 子集 890 字符 / 139,924 B。全部自托管。 |

## 资产与许可

| 资产 | 来源与边界 |
| --- | --- |
| 四张原创 AI 同人画作 `assets/img/gen/{keyvisual,mad-dog-boot,imperial-capital,field-desk}.webp` | 2026-12-26 为本项目专门用图像模型生成（非官方、非游戏截图、非官方立绘）；v10 在「美术档案」完整展示，不带覆盖文字。画作以非商业同人致敬方式随项目展示，不授予任何原作角色 / 世界观权利，不得作官方素材或商品使用。 |
| 角色原型参考 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会。站点与角色原型无关联、非官方合作；无官方图片、语音、动画或音乐进入仓库。 |
| 界面 / 视觉语言 | 明日方舟式档案界面、实验排版与个人站研究只用于设计学习；不包含鹰角网络任何 Logo、游戏截图、UI 素材或角色素材。 |
| Scott Buckley —《Juggernaut》 | **CC-BY 4.0，非本站原创**。音频在 `assets/audio/`，署名与许可链接在页脚、按钮 aria-label 与 [NOTICE.md](NOTICE.md)；不适用仓库 MIT。 |
| Saira / JetBrains Mono / Noto Sans SC | **SIL OFL 1.1**，许可文本在 `assets/fonts/`；Saira 变量字体来自 `hhikr/endfield-ui-skill` 仓库并保留许可，仅作为字体使用。 |
| 微信二维码 / QQ / 抖音 / B 站 / GitHub | 号主本人提供。渠道配置集中在 `assets/js/content.js` 的 `channels`，B 站 UID `411035677`，微信 ID `YF13282189190`（昵称 基地哦今晚）。 |
| 其余代码、SVG、CSS、文案、站点截图 | 本项目原创，MIT（见 [LICENSE](LICENSE)）；不含第三方音乐与角色母题权利。 |

运行时全部同源：无 Google Fonts、CDN、统计脚本、第三方 API 或追踪。

## 本地与验收

```powershell
# 任意静态服务器（可正确返回 Range，保证 <audio> 时长与拖动）
python -m http.server 8765
# http://127.0.0.1:8765/                       完整开场 → ENTER
# http://127.0.0.1:8765/?skipboot=1            跳过开场
# 直接双击 index.html 也可浏览，运行时零依赖

node scripts/verify.mjs                          # 13 项真实浏览器检查（零 npm 依赖）
node scripts/verify.mjs --shots docs/screenshots # 同时刷新本页截图
node scripts/verify.mjs --only "art archive"     # 只跑名称匹配项（调试）
node scripts/subset-fonts.mjs                    # 改中文文案后重建 Noto 子集（需 python fonttools+brotli）
```

最近结果：**13 / 13 checks passed — ALL GREEN**（日志见 [docs/V10-EXPERIMENTS.md](docs/V10-EXPERIMENTS.md) 第 40 轮）。`scripts/verify.mjs` 自带支持 Range 的静态服务器，启动一个独立临时 profile 的无头 Chrome，通过 CDP 真实点击 / 键盘 / 拖拽 / 截图：

| 分组 | 覆盖 |
| --- | --- |
| 静态 / 数据 | v10 文件存在；旧运行时与旧文案不再出现；无外链子资源；六个频道全 linked 且 B 站链接 / UID 正确；脚本语法与体积预算 |
| 开场与音乐 | 点阵校准场运行至 100%；ENTER 先禁用后可用；真实点击 ENTER 后页面 inert 解除、开场隐藏；《Juggernaut》开始播放；顶部「配乐」按钮可暂停 / 恢复并同步 aria |
| 首屏 | 1440×1000 首屏包含标题、CTA、轨道与四枚统计；严格数字与字体断言；七张作品卡与七张 SVG 封面；轨道自动旋转、ArrowRight、拖拽、当前卡卷宗、`openLatest` 入口、Esc 关闭 |
| 作品 | 六枚筛选按钮逐一核对 7 / 1 / 2 / 2 / 1 / 1 的显示数量与计数文字；点击 automoth 打开卷宗，验证标题 / 中文名 / 说明 / 按钮；Esc 关闭 |
| 美术档案 | 四张 1536×1152 原画全部加载；4:3 `object-fit:contain` 显示完整；点击打开全幅查看器，画内顶层层必须是图片本身；下一张 / ArrowRight / Esc 与焦点归还；滚动锁 |
| 图谱 | Canvas 有实际绘制像素；初始 automoth、序号 01 / 20；next / prev；关联项目胶囊可切换；其他 13 筛选；ArrowRight；Enter 开卷宗 |
| 能力 / 联系 | 5 个模块计数 05,04,03,05,02、19 个胶囊与五种配色；胶囊打开档案；5 个频道卡 + GitHub 主卡，B 站 / QQ / 抖音链接正确；微信二维码 dialog；复制代号 toast |
| 响应式 | 1920 / 1366 / 1024 / 768 / 390 / 320 无横向溢出；各宽度固定导航未超出视口；无隐藏的 hero 统计或联系介绍；320 标题不异常换行；390 手机截图与 768 图谱截图 |
| 可访问性 / 卫生 | 所有按钮、链接具有可读文本或 aria-label；dialog 有 labelling；`html lang=zh-CN`；无 `target=_blank` 相对链接；运行时无未捕获异常 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 会覆盖 `docs/screenshots/` 同名截图。`_scratch/`、`_upstream_*` 与生成原图均不在站点仓库中。

## 版本

v10 为当前版本。之前 9 个视觉版本的取舍、失败原因与回退情况保留在 [CHANGELOG.md](CHANGELOG.md)；v10 每一轮改了什么、看到了什么、为什么保留或丢弃见 [docs/V10-EXPERIMENTS.md](docs/V10-EXPERIMENTS.md)。完整来源与同人边界见 [NOTICE.md](NOTICE.md)。
