<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE // 02 — TANYA · 特别干员终端：黑金战术终端、原创 AI 谭雅主视觉与 3D 视差首屏" width="100%">

# PASSLIFE // 02 — TANYA · 特别干员终端

**RESPECT THE ARKNIGHTS. BORROW THE DEVIL.**
`独立开发者 · 创意工程师` 的非商业同人作战终端。

以 **明日方舟式的实验性界面美术** 为主骨架：全屏干员检录、六星档案、3D 作战记录卡组、神经拓扑、PRTS 外链部署页；<br>
以 **《谭雅战记》** 为特别干员主题，全部角色画面由 AI 原创生成，不直接使用官方立绘；<br>
配一首原创合成器 / 管弦背景纯音乐 **FEUERWERK REQUIEM**。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-080b0f?style=flat-square&labelColor=ffc63d)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-ff5226?style=flat-square&labelColor=080b0f)
![Checks](https://img.shields.io/badge/verify-33_passed-69e6ff?style=flat-square&labelColor=080b0f)
![License](https://img.shields.io/badge/code-MIT-ffc63d?style=flat-square&labelColor=080b0f)

</div>

## v6：原创主视觉、纯音乐与纵深美术

v5 已经换掉了旧的浅色档案框架，但直接沿用了《谭雅战记》官网角色图。v6 把这一点推翻重做：**不再使用任何官方角色立绘**，改为五张专门生成的原创 AI 同人视觉，并把整站从「好看的网页」推进到 **可以进入的作战终端**。

```text
index.html → assets/css/ark.css → assets/css/requiem.css
           → assets/js/content.js → art.js → ark.js → requiem.js
           → assets/fonts/ + assets/img/gen/*.webp + assets/audio/feuerwerk-requiem.{mp3,ogg}
```

### 五张原创 AI 视觉

| 文件 | 尺寸 | 在站内的位置 |
| --- | --- | --- |
| `assets/img/gen/keyvisual.webp` | 1536 × 1152 | 全屏 **TANYA DEGURECHAFF** 干员检录页 + 首屏右侧 3D 主视觉卡 |
| `assets/img/gen/operator-full.webp` | 1152 × 1536 | `#operator` 干员档案全身像：墨绿长军装、红边披风、悬浮星轨计算球 |
| `assets/img/gen/expression-sheet.webp` | 1024 × 1024 | 同一张 2×2 表情底图，以 CSS `background-position` 实时切换冷静 / 侧脸 / 惊愕 / 狞笑四格 |
| `assets/img/gen/imperial-capital.webp` | 1536 × 1152 | 首屏纵深背景、作战记录与神经拓扑的帝国首都背景、**PRTS 外链部署页**的全屏虚化背景 |
| `assets/img/gen/field-desk.webp` | 1536 × 1152 | 首屏悬浮拍立得 + `Kriegsspiel` 战时手记的整幅静物插画（星盘、烛火、计算球、军帽、勋章、作战地图） |

所有图片均由图像生成模型为本站专门创作，经过 WebP 压缩与构图裁切；`scripts/verify.mjs` 会断言页面 **没有** 任何 `tanya-*.png` 官方渲染进入构建产物。

### 原创背景音乐 · FEUERWERK REQUIEM

- **80.0 秒无缝循环**，D 小调、72 BPM、4/4：`Dm → B♭ → Gm → A` 的四小节和声循环六轮，共 24 小节。
- 全部由 `scripts/make-bgm.py`（Python + NumPy，ffmpeg 编码）在本地合成，无任何采样或版权素材：失谐弦乐垫、大提琴动机、冷色钟琴、定音鼓 / 鼓点、长号角和声、厅堂卷积混响，再进行母带限幅。
- 输出 `assets/audio/feuerwerk-requiem.mp3` 与 `feuerwerk-requiem.ogg`（双格式 `<audio loop>`），中间 WAV 写到系统临时目录并在编码后删除。`scripts/verify.mjs` 会验证 80 秒时长、真实播放推进、按钮状态与 `localStorage` 记忆。
- 浏览器禁止无交互自动出声：**在检录页按 Enter / 点击 SKIP / 点击页面任何位置** 解锁声音后，从 `#records` 开始出现左下角 **FEUERWERK BGM 唱片坞**；头部「声场」按钮可随时静音 / 恢复，状态跨刷新保留。`?skipboot=1` 或减少动态效果下不自动播放。

### 交互与纵深

- **检录页（Boot Gate）** → 原创 AI 主视觉铺满全屏，`TANYA DEGURECHAFF` 六星检录、0 → 100% 扫描、五段相位、进度 LED、`ACCESS GRANTED` 闪光；Enter / SKIP / Esc 跳过，`?skipboot=1` 与 `prefers-reduced-motion` 直接进站。跳过或完成检录会尝试启动原创配乐（浏览器拦截则静默等待下一次手势）。
- **首屏 3D 视差舞台** → 指针驱动 `--px / --py`，让帝国首都背景、主视觉卡、悬浮拍立得、青色斜块与金色切线以不同速度错位；主视觉卡保留 `rotateX / rotateY`，拍立得反向移动，星火粒子在背景升腾。
- **PRTS 外链部署页** → 点击项目在线体验、源码、原型官网或 GitHub，全屏出现 `DEPLOYING LINK`：目标代号（`AUTOMOTH` / `GITHUB` / `YOUJO-SENKI` 等）、实时 0 → 100% 路线验证、阶段日志、斜切橙金战术块与虚化的帝国首都背景。Esc / 取消可中止并归还焦点；完成后才在新标签打开，同源 `/automoth/` `/kotoba/` 也同样过闸门。
- **3D 作战记录卡组** → 七件主打作品组成可拖拽 / 键盘 / 按钮切换的 3D 封面流，选中卡隆起，侧卡缩小旋转并虚化；下方卷宗同步切换，点击当前卡或按钮进入完整档案弹层。
- **Canvas 神经拓扑** → 20 个仓库分布在双轨道上，金色连线与星屑呼吸、悬停命中、点击节点、上一项/下一项/方向键，右侧实时同步仓库面板并可直接打开档案或源码。
- **卷宗弹层** → 深色原创图版 + 米白档案纸，可关闭、焦点圈定、Esc / 遮罩 / 按钮、背景 `inert` 与焦点归还；档案仓库共用同一套模板。
- **手机端** → 全屏编号干员菜单（焦点圈定 / Esc 归还 / 当前章节高亮）、横向卡组滑动、单列干员档案、神经拓扑自适应缩放、频道矩阵重排；320 / 360 / 390 均无横向溢出。

## 六个章节

| 编号 | 锚点 | 内容 |
| --- | --- | --- |
| 00 | `#home` | 巨型 `PASS LIFE // 02`、原创主视觉 3D 卡、悬浮战时静物拍立得、四枚统计 |
| 01 | `#operator` | **TANYA DEGURECHAFF** 六星特别干员档案：原创全身像、四表情矩阵、职业标签、能力条（S/S/S/A/B）、原创引文、角色原型说明与策展人栏 |
| 02 | `#records` | 七件主打作品的 3D 卡组、当前作品卷宗、PREV / NEXT / 拖拽；下方列入 13 个补充档案（A.08–A.20） |
| 03 | `#neural` | 20 节点 Canvas 神经拓扑与联动电报面板 |
| — | `#notes` | **Kriegsspiel** 插曲：整幅原创战时书桌静物、引文「地图上的每一个坐标，都要对得起真实的时间。」 |
| 04 | `#modules` | 纸白能力矩阵：工具与算法 05 / 视觉与生成 04 / 界面与产品 03 / 自动化与系统 05 / 游戏与实验 02，合计 19 |
| 05 | `#contact` | GitHub 直达入口、真实剪贴板「复制代号」、6 格频道矩阵（GitHub + 本站已连接；微信 / QQ / 抖音 / 哔哩哔哩如实标为「待绑定」） |

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/boot.png" alt="原创 AI 主视觉全屏干员检录页：TANYA DEGURECHAFF、六星、扫描进度"></td>
    <td width="50%"><img src="docs/screenshots/link-veil.png" alt="PRTS 外链部署页：DEPLOYING LINK 巨型字、AUTOMOTH 目标与帝国首都虚化背景"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/operator.png" alt="特别干员档案：原创 AI 全身像、四格表情矩阵与能力条"></td>
    <td><img src="docs/screenshots/records.png" alt="3D 作战记录卡组与 13 条补充档案"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/interlude.png" alt="Kriegsspiel 插曲：原创战时书桌静物与引文"></td>
    <td><img src="docs/screenshots/modal.png" alt="作品卷宗：深色原创图版 + 米白纸面档案"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏：原创主视觉卡与 TANYA 特别干员终端" width="390"></td>
    <td><img src="docs/screenshots/mobile-menu.png" alt="手机全屏编号干员菜单" width="390"></td>
  </tr>
</table>

更多截图：[首屏 hero](docs/screenshots/hero.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png) · [手机卷宗](docs/screenshots/mobile-modal.png)

## 设计语言

| 维度 | 做法 |
| --- | --- |
| 色彩 | 检录 / 首屏 / 记录 / 智网：深空黑 `#050607`、铁板 `#0c1218`、信号金 `#ffc63d`、琥珀 `#ff9a1f`、朱橙 `#ff5226`、冷青 `#69e6ff`；能力 / 联络：米白 `#e9e5d9` 纸张、黑色重字、朱红斜块。浅色转折让长页有呼吸，而不是暗色到底 |
| 字体 | **Barlow Condensed** 500 / 600 / 700 / 800：巨型标题、序号；**Saira** 可变：品牌与正文粗体；**JetBrains Mono** 400 / 500 / 700：HUD、编号、拉丁小字；**Noto Sans SC 900** 站点字符子集：中文大标题。共 **9 个活动字体面**，全部自托管（约 360 KB），SIL OFL 1.1 |
| 版式 | 巨大黑体标题压住金色斜块；青 / 橙 / 金三色切角编码；巨型幽灵词（OPERATOR / RECORDS / NEURAL / CAPABILITY / SIGNAL）；每个章节只设一个视觉中心；中文排印与拉丁等宽小字形成「作战文件」层级 |
| 美术 | 5 张 AI 原创主视觉作为真实主图；`art.js` 的七件项目数据图重新着色；其余全部为手写 CSS / SVG / Canvas：切角、斜纹、校准十字、扫描线、L 形角标、点阵、粒子、进度条、神经连线、唱片坞 |
| 动效 | Boot 扫描、主视觉视差与 3D 倾斜、Ember 粒子、封面流深透视、神经节点呼吸、星屑光标、滚动揭示、BGM 唱片旋转、PRTS 部署进度；`prefers-reduced-motion` 全部降级 |
| 声音 | 原创 80 秒无缝循环 **FEUERWERK REQUIEM**，可静音、可跨刷新记忆；默认不自动播放，解锁后从记录区起悬浮显示 |

## 字体、音乐、素材与边界

全部字体由 `assets/fonts/fonts.css` 本地加载，运行时不请求 Google Fonts 或任何外部 CDN；音频、图片与脚本全部同源。

| 资产 | 来源 | 许可 / 边界 |
| --- | --- | --- |
| Barlow Condensed、Saira、JetBrains Mono、Noto Sans SC | 本地自托管 woff2 + 字符子集 | SIL OFL 1.1；许可文本在 `assets/fonts/`（`OFL-barlow-condensed.txt`、`Saira-OFL.txt`、`OFL.txt`） |
| 5 张角色 / 场景图 `assets/img/gen/*.webp` | 2026-12-26 为本站用图像模型生成的原创 AI 同人视觉 | 非官方同人创作；不冒充官方立绘，不代表版权方；页面与 README 明示「原创 AI 生成同人视觉 / 非官方」 |
| `assets/audio/feuerwerk-requiem.{mp3,ogg}` | 由 `scripts/make-bgm.py` 本地算法合成 | 原创，无外部采样；随仓库按 MIT 发布 |
| 谭雅·德古雷查夫角色原型 | 《幼女战记》— © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会 | 仅作非商业同人致敬；不包含官方立绘、截图、音乐或文本；`官方角色页` 按钮只作原型出处链接 |
| 明日方舟 / 终末地 视觉语言参考 | 官方站与 GitHub 公开个人站 / 开源项目 | 未使用任何官方游戏角色、Logo、UI 截图、图标、模型、语音或音乐；只学习界面密度、排版、转场与服务体验，界面、插图、文案、代码均为原创或 AI 原创生成 |
| 头像 `assets/img/avatar.png` | GitHub `passlife02` 的公开 identicon | 站长本人 |
| 项目数据、7 幅数据图、拓扑、UI、代码、文案 | 本项目原创 | MIT（见 [LICENSE](LICENSE)） |

详细来源表、灵感记与同人边界见 [NOTICE.md](NOTICE.md)，完整变更见 [CHANGELOG.md](CHANGELOG.md)。

### 重建字体子集

```bash
python -m pip install fonttools brotli
node scripts/subset-fonts.mjs
```

`scripts/subset-fonts.mjs` 从 `index.html`、`content.js`、`art.js`、`ark.js`、`requiem.js` 收集全部字符，用官方 Noto Sans SC 可变字体实例化 `wght=900` 后生成 `assets/fonts/noto-sans-sc-900.woff2`。修改中文大标题后请重建并提交。

### 重新生成配乐（可选）

```bash
python scripts/make-bgm.py
```

脚本零 npm 依赖，依赖 Python 3 + NumPy 与 PATH 上的 `ffmpeg`：48 kHz 立体声 WAV 写到系统临时目录，编码 MP3 / OGG 到 `assets/audio/` 后删除 WAV。浏览器端播放器是 `assets/js/requiem.js`。

## 本地体验

```powershell
# 推荐任意静态服务器（Range 请求、音频拖动与剪贴板行为与线上一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/

# 直接双击 index.html 也可浏览；无打包、无 npm install、无外部运行时依赖
```

- 重看检录页：`/?boot=1`；跳过：`/?skipboot=1`；系统开启 `prefers-reduced-motion` 时自动跳过。
- 外链部署页：点击任何项目外链；Esc / `取消 CANCEL` 中止；完成后新标签打开目标。
- 背景音乐：检录页任意点击 / Enter / SKIP 后解锁；滚动过首屏出现左下角唱片坞，头部「声场」可静音。
- 联系频道：微信 / QQ / 抖音 / 哔哩哔哩仍为「待绑定」，因为未检索到可核验的本人公开账号；编辑 `assets/js/content.js` 的 `channels` 填写真实 `url` 并把 `state` 改为 `'linked'` 即可点亮。

## 自动验收

```bash
node scripts/verify.mjs                          # 33 项核心断言
node scripts/verify.mjs --shots docs/screenshots # 同时刷新文档截图
```

最近结果：**33 / 33 checks passed — ALL GREEN**。`verify.mjs` 零依赖，自带范围请求静态服务器与独立无头 Chrome，通过 CDP 真实操作页面：

| 分组 | 覆盖 |
| --- | --- |
| 静态与素材 | 入口与 32 个 v6 本地资源 200；v3–v5 旧框架文件已全部移除；5 张原创 AI 图、0 官方角色渲染；9 活动字体面 + CJK 子集；JS 语法；同人 / AI / 配乐 / 版权署名文本；无占位标记 |
| 检录页 | 首屏确实显示原创主视觉（1536px）、六星、`TANYA DEGURECHAFF`、进度确实推进；SKIP 后解除 inert；BGM 需要手势启动 |
| 背景音乐 | 真实点击解锁；`<audio>` 80.0 秒、currentTime 推进、音量 0.56、UI `aria-pressed` / 唱片同步、localStorage 记忆；滚过首屏后唱片坞显示并可暂停 / 恢复 |
| 首屏与干员 | 5 张生成图解码；主视觉 + 静物拍立得 + 首都背景；指针视差 `--px/--py`；完整干员档案（全身像 1152px、四格表情裁剪、5 能力条、原创 AI 署名、原型官网链接） |
| 卡组与弹层 | 7 张记录卡、按钮 / 键盘 / 拖拽切换；弹层焦点陷阱、Esc / 按钮 / 遮罩关闭、档案仓库复用、焦点归还 |
| 外链部署页 | 真实点击 → 全屏开启、目标 `AUTOMOTH` / host `passlife02.github.io`、进度 > 20 并持续增长、背景虚化图加载、焦点与 inert、Esc 取消不打开、清理并归还焦点 |
| 智网与模块 | 20 节点 Canvas 尺寸与真实节点数、next / archive 切换、档案弹层；5 模块、6 频道（2 linked / 4 honest pending）、说明文本正常块流、复制代号成功反馈 |
| 移动端与响应式 | 390 手机：主视觉满屏、干员图 + 四表情加载、全屏菜单焦点 / Esc、卡组 NEXT、神经画布可用、频道无溢出；320 / 360 / 768 / 1024 / 1920 全宽度无横向溢出、13 个关键区块与所有主图完整、TANYA 标识不与 203 徽章重叠 |
| 无障碍与卫生 | `prefers-reduced-motion` 直接跳过检录、36/36 内容显现、动画时长降至 1e-06s 仍可交互；0 未捕获异常 / console error / 失败请求 |
| 截图模式 | `--shots` 额外保存 boot、hero、modal、interlude、archive-modal、link-veil、desktop-full、mobile-hero/menu/full/modal；`operator.png` / `records.png` 为 `desktop-full.png` 的整幅切图 |

> `verify.mjs` 使用独立临时 profile，不触碰日常浏览器；`--shots` 会覆盖 `docs/screenshots/` 同名截图。`_scratch/`、`_upstream_*` 与生成原图不属于站点仓库。

## 许可

代码与原创内容以 [MIT License](LICENSE) 发布。字体遵循各自 SIL OFL；《幼女战记》角色与名称版权归其权利人；本项目是非商业同人展示，不代表或暗示任何官方关联。第三方与 AI 原创素材的完整边界见 [NOTICE.md](NOTICE.md)。
