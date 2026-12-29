# CHANGELOG

## v23.0 — CacheLoom 入库：GitHub 研究、逐拍缓存实验台与作品图谱融合（2026-12-29）

- **新增公开仓库**：从 GitHub 公开项目中交叉研究缓存可视化、逐拍回放与策略对照的方向，独立实现并发布 [passlife02/cacheloom](https://github.com/passlife02/cacheloom)：Python trace 引擎、零依赖 HTTP 服务与逐拍工作台；22 项 Python `unittest`、34 项真实浏览器检查及 GitHub Actions / Pages 部署通过。
- **融合进个人站**：`assets/js/content.js` 增加 `A.21 cacheloom / 缓存织室`，档案 13→14、图谱节点 20→21、作品仓库 20→21、2026 年内构建 19→20；M.01「工具与算法」加入 `cacheloom`，由 5 项增至 6 项（全站 20 件公开作品）。
- **数据驱动**：`assets/js/lab.js` 的 boot 提示与图谱筛选计数改为读取 `ALL.length / WORKS.length / ARCHIVE.length`；`.atlas` 标题放开固定最大宽度以容纳「二十一个坐标，一张活地图。」
- **验证**：`scripts/verify.mjs` 新增 CacheLoom 数据 / 链接 / 计数契约，`--shots docs/screenshots` 全量 **13/13 PASS**；六档宽度无横向溢出；截图与 OG 重生成。

## v22.0 — TANYA × MAD DOG：冷启动、人物满幅加载、Tanya 场景背景与鼠标火星（2026-12-27）

本轮将 v15 → v21 的本地实验收束为正式发布版；所有改动随本次同步进入 `main`。

- **开场去终端化**：`keyvisual.webp` 满幅 Tanya 冷启动，巨大倾斜 `02`、竖排「狂犬」、PASS LIFE //02 与底部单条进度；随后进入满幅 `mad-dog-cut.webp` 人物加载页，100% 只留「点击任意处进入」，无按钮、无图片切换。
- **首屏与背景**：首屏恢复全幅 `mad-dog-boot.webp` + 7 张 3D 轨道卡 + 同心环 / 极光 / 网格 / 点阵；作品区旧纸蓝图桌、图谱区燃烧都城、能力区铸造厂、联系区烛火作战桌（深色渐变 + 斜纹 + 网点叠印），页脚三栏重排并去掉独立插图。
- **交互与联系**：`assets/js/v22.js` + `assets/css/v22.css` 增加鼠标火星 Canvas（暖橙金焰为主、少量猩红 / 青蓝，悬停按钮更密、点击爆散，保留原生鼠标；触屏与 reduced-motion 关闭）；联系区改为单条 GitHub 横条 + 双列图标渠道（GitHub / 微信 / QQ / 抖音 / 哔哩哔哩 / 本站），微信与 QQ QR dialog 保留；B 站 UID 411035677 已链。
- **验证**：`scripts/verify.mjs` 更新为 v22，`--shots docs/screenshots` 全量 **12/12 PASS**；六档宽度无横向溢出；`docs/screenshots/hero-embers.png` 留存火星轨迹截图；Noto 900 子集与 OG 封面重建。

## v15.0 — PRTS × MAD DOG · 调研后回归本家语言（2026-12-27，本地迭代，未提交）

针对「开屏别只放抽象线条，要有谭雅特征；别每次小改都提交；先上 GitHub 学别人的设计技能；画面仍不像明日方舟 × 谭雅」的反馈，停止自动发布，先研读公开的 PRTS / 明日方舟设计规范与反 AI 套路仓库，再做一轮设计与实现。

- **设计调研**：`ArknightsDesignSkill` 的 PRTS 规范（黑白灰 + 冰青 `#18D1FF` / 游戏蓝 `#0098DC`，黄只用于计数与危险条，直角、无切角、无霓虹光晕、1px 结构线、巨字出血、硬切 180–340ms、黑顶栏黑页尾）；`visual-style-skills/arknights-design`（单页一主色、封缄红、无圆角、≥35% 留白、三类动效：显影 / 打字 / 绘制，反紫渐变 / 玻璃拟态 / 彩虹）；`endfield-ui-skill` 明确是终末地而非 PRTS，解释了 v12–v14 的酸黄切角为何走偏；`cinematic-ui` 的导演先行规则与 `ghostless` 的反 AI 套路。来源与许可记入 [docs/V15-PRTS.md](docs/V15-PRTS.md) 与 NOTICE。
- **开场重做 `#boot15`**：6 帧硬切海报（黑场蓝图 → Tanya × 狂犬 → 红底狂犬／MAD DOG → 蓝底 `@passlife02` → 满幅狂犬 → 青底封缄「狂犬」），紧接 PRTS 档案加载页：全幅 `mad-dog-boot.webp` 在右、左侧超大「狂犬」+ 冰青 `MAD DOG` 框 + TANYA DEGURECHAFF + 封缄红引语 + SKY CASTER/203RD/TYPE 95 标签、细扫描线、竖向坐标读数、底部百分比与青色进度线。
- **无 ENTER 按钮**：100% 后仅文字 `点击任意处接入 / CLICK ANYWHERE TO ESTABLISH LINK`；任意处点击/触屏/Enter/空格进入，并同一手势播放 Scott Buckley《Ephemera》；`?skipboot=1` 调试直达。
- **首屏不再单图旁挂**：删除 `.h14-sigil/.h14-ghost` 彩虹狼头视觉，`sky-duel.webp` 全幅铺底（去饱和压暗 + 双渐变遮罩），上方叠 7 卡 3D 轨道 + 冰青轨道环 + 红色狂犬封缄 + 巨字 `PASS/LIFE//02` + 指针分层视差；`#heroOrbit` 保留自动旋转、拖拽、方向键、滚轮、点卡与案卷；首屏隐藏底部 dock。
- **统一 PRTS 语言**：新增 `assets/css/v15.css`、`assets/js/v15.js`（共约 22KB 级）；masthead 改黑底方形、左/右轨黑底青线、dock 黑底青激活；作品区保留纸白粗边硬影但用冰青索引和黑蓝标题；图谱用冷黑 + 冰青选中；能力保留「五档 + 铸造厂舞台」交互并修成实际 `.cap-bento/.vcap-nav` 布局、方角列表、青底编号、全高 544px；联系区保留满幅舰群 + 6 条渠道，`.chan` 统一黑底/青边/青色代码块、hover 整块冰青，微信和 QQ 均为站内 QR。
- **修复**：v14 的 `#boot15` ready 过快问题改为等 `window.__lab.state.ready` 后进入；加载中每帧回写真实数据；`v15.js` 16ms 轮询保证 `boot15` 菜单结束后解锁页面；移动端加载器无按钮且无溢出；`.vcap` 旧酸黄残留（--vc、条纹、索引）覆盖为冰青。
- **验证与文档**：`scripts/verify.mjs` 更新为 v15（6 帧、纯文字提示、无按钮、点击任意处进入并起播 Ephemera、7 卡轮盘、能力/联系交互、六宽度无横向溢出、无障碍）；最终 **12 / 12 ALL PASS**。重建 Noto 900 子集（872 字 / 137,632 B）、v15 截图、OG、README / NOTICE / 本文件；按用户要求 **未 commit、未 push**，远程仍为 v14。

## v14.0 — MAD DOG CORE · 闪帧开场、程序狂犬头、整屏点击与分层轮盘（2026-12-27）

针对「加载完要点击屏幕任意处，不是按钮；开场应是黑屏 → 多色闪烁 → 狂犬 logo + GitHub 标签 → 加载；不要右图 + 胶片带；不要右侧单图，要做分层立体；恢复轮盘；换掉配乐」的反馈，v14 重写开场与首屏体验，保留 v12 的编辑式作品 / 图谱 / 能力 / 联络 / 页尾章节。

- **七帧彩色闪帧**：黑底霓虹框、红底「狂犬 / MAD DOG」、荧光黄 GitHub `@passlife02`、青蓝 `MAD DOG / 狂犬`、满幅狂笑原画、桃红 `TANYA DEGURECHAFF`、黄黑套印「狂犬 + GitHub」连续接入加载。
- **程序化 MAD DOG 狂犬头**：`assets/js/v14.js` 以 5 条彩虹渐变 SVG 路径（尖耳、额心星、三角眼、颧线、鼻口）绘制；四条动态读数（CPU / GPU / MEM / RGB）、极光、旋转刻度与扫描点阵配合 0–100 进度。无静态人物图、无胶片带。
- **只显示文字的整屏点击门**：100% 后仅保留 `● 点击任意处激活 · CLICK ANYWHERE TO BOOT`，没有 ENTER 按钮或框；点击任意位置、触摸、Enter、空格皆可进入并触发配乐。隐藏 `#preEnter` 只作桥接，不占布局。修复了 rAF 节流下 `lab.js` 进度不结束的问题，加入帧时间兜底。
- **分层首屏与轮盘**：恢复 `#heroOrbit` 七卡 3D 轨道（自动、拖拽、滚轮、方向键、侧卡切前、前卡 / 调阅打开卷宗）；叠加极光、同心星环、线稿 `MAD DOG` 剪影、RGB 狂犬徽记、巨字与 `@passlife02` 贴纸，按指针产生多深度视差；修复卡片背面空白首次绘制问题。
- **配乐换成《Ephemera》— Scott Buckley**（CC-BY 4.0，约 05:38）；点屏进入同时播放，退场即清理闪帧与加载层；其余交互反馈保留并加强。
- **验证与文档**：`scripts/verify.mjs` 更新为 v14 断言；六个宽度无溢出；全量 **12 / 12 ALL PASS**。截图、1200×630 OG 封面与 Noto 900 子集重建；新增 [docs/V14-CORE.md](docs/V14-CORE.md)（迭代 / 验证记录）；README、NOTICE、LICENSE、本文件同步；删除不再使用的 v12/v13 脚本与旧配乐文件。

## v13.0 — MAD DOG PROTOCOL · 狂犬式开场、分层轮盘首屏与配乐更换（2026-12-27）

针对「加载完要点击屏幕任意处进入、不是按钮；不要单图 + 胶片带；开场应有黑屏 → 彩色闪烁 → 狂犬 / MAD DOG + GitHub 标签 → 加载；进入后恢复可交互轮盘；不要右边只放人物图，要做分层立体；配乐不好听」的反馈，v13 重构开场与首屏，保留 v12 的作品 / 图谱 / 能力 / 联络章节。

- **开场闪帧。** `#preload` 改为 `.sg-gate`：先黑场，再以 7 帧 `sgFlash` 快切红 / 胶片黄 / 青蓝 / 桃红 / 黑底黄字，把狂犬、`@passlife02` GitHub 标签、`MAD DOG / TANYA DEGURECHAFF` 和满幅原画压进同一段 1.5 秒的蒙太奇。
- **狂犬程序装载页。** 满幅 `mad-dog-boot.webp` 狂笑主视觉、左列超级「狂犬」+ `MAD DOG` 贴纸 + TANYA / 原句 / GitHub / 203RD 标签 / 信号章、顶部 `TANYA BROADCAST / CHANNEL 13`、侧边竖排、底部信号条与数字实时推进。装载达到 100% 后**没有 ENTER 按钮**：整屏任意位置点击 / 触摸或 Enter / 空格即进入，屏幕只显示文字「● 任意处点击进入 CLICK ANYWHERE TO ENTER」。隐藏 `#preEnter` 仅作键盘 / 测试桥接。
- **首屏不再是单张图片。** 新 `.hero.v13-hero`：背景两张原画碎片（`mad-dog-boot`、`keyvisual`）以 mask / screen 做成前后景，巨型线稿「狂犬」、贴纸、辉光、网格与霓虹弧作空气层；左侧巨型 `PASS`（白字红青错位）+ 青色描边 `LIFE` + 酸黄 `//02`。右侧重新归来的 7 卡 3D 轮盘，自动旋转、拖拽 / 方向键 / 滚轮 / 点侧卡切换、前卡或「调阅」打开档案；鼠标移动驱动各层错位视差。修复点：v13 初版轮盘在初始角度短暂露出背面空白，已用平面卡片 + `backface-visibility:hidden` / `is-front` 修正。
- **配乐换成《Volatile Reaction》— Kevin MacLeod。** 新 `assets/audio/volatile-reaction.{ogg,mp3}`（约 165 秒，CC-BY 4.0，incompetech.com），点屏进入这一个真实手势同时起播；若浏览器仍拦截，进入后的第一次普通手势会重试。顶部配乐按钮与页尾、NOTICE、LICENSE 署名同步；删除不再使用的 Juggernaut 音频文件。
- **交互反馈强化。** 作品筛选有错峰入场；项目卡跟随指针微光 / 悬停硬阴影抬升；导航、左轨、右轨、章节圆点滚动联动，首屏隐藏底部 dock；能力 / 联络 / 图谱 / 页尾沿用 v12 的铸造厂控制台、QQ / 微信同款 QR、20 点星图、海报页尾。
- **验证与文档。** 重写 12 项 CDP 验收（闪帧颜色数、进度、无按钮、点击正文进入、新 BGM 165s、轮盘自动 / 键盘 / 拖拽 / 视差 / 卷宗、作品、图谱、能力、联络、页尾、六档响应式、无障碍）。最终 **12 / 12 ALL GREEN**；重新生成 v13 截图、OG 封面；新增 [docs/V13-MADDOG.md](docs/V13-MADDOG.md)（40 轮记录）；README / NOTICE / LICENSE / 本 CHANGELOG / Noto 子集同步。

## v12.0 — EDITORIAL / FIELD ARCHIVE · 重做整套视觉与三个核心板块（2026-12-27）

针对「载入页不要单独 ENTER、旋转雷达很傻、动效不够；作品 / 能力 / 联络太丑太素；为什么还是几张图；页顶侧栏页尾空；QQ 也要像微信一样扫码」的反馈，v12 用全新设计层替换 v11 PRTS 主题，保留可用的基础运行时与内容数据。

- **装载页重做：自动播放、无可见按钮。** `#preload` 改成完整编辑海报：`LOADING / PASS LIFE //02` 巨字、宣言、`sky-duel.webp` 主视觉、6 格自动滚动美术胶片带、48 格进度条和超大百分比。约 2.3s 到达 100%，620ms 后 `v12.js` 自动触发屏幕外 `#preEnter` 进入，无点击门禁；修复隐藏 Canvas 半径负数导致的 `IndexSizeError`，并补齐缺失的 `--f-disp/--f-sans` 导致标题回退 15px 的问题。
- **首次普通手势起播配乐。** 进入页面后任何第一次普通点击 / 触摸 / 滚动 / 按键都会启动 Scott Buckley《Juggernaut》（03:42，CC-BY 4.0）；顶部配乐按钮可暂停/恢复，保留 `aria-pressed` 与本地偏好。
- **首屏：纸白编辑海报。** 顶栏滚动信息带 + 纸白 masthead；左列黑墨 `PASS`（亮粉套印错位）/ 描边 `LIFE` / 酸黄 `//02`、主张、双 CTA、四统计；右列无裁切、无遮挡的 `sky-duel.webp` 全身动作原画，荧光角签与 2026 竖排；纸底制图网格、烟粉/浅青套印线、酸黄色块；底部浮动导航在首屏隐藏，不再遮画面。
- **新增双侧固定栏、贴顶导航与海报页尾。** 左 62px 栏用 `banner-tall.webp` 暗纹 + 章节序号 + GitHub / B 站快捷入口，右 32px 细轨用竖排 + 5 颗进度点；页尾重做为 `STAY CURIOUS. / KEEP BUILDING.` 大字 + 画报 + 索引 + 版权 + 滚动信息带。
- **作品：蓝图工坊。** `blueprint-desk.webp` 制图桌渐隐入纸底，巨型酸黄块标题；七张 2/3/2 硬边编辑卡（粗黑框 + 硬投影），hover 抬起、筛选重排动画、六枚矩形筛选、卷宗与 13 个目录保留。
- **能力：铸造厂控制台。** 弃用五张 bento；改为左侧五项可切换索引（数量 05/04/03/05/02）+ 右侧 `foundry.webp` 大舞台、当前分类标题/说明/建造数量与 5/4/3/5/2 行可点击作品按钮；每 4 秒自动轮播，用户一操作即暂停；支持方向键与桌面/移动布局。
- **联络：舰队黎明。** `armada.webp` 全幅晨曦飞艇舰队，左 GitHub 大卡 + 复制代号，右侧五条等宽频道行（微信 / QQ / 抖音 / B 站 / 本站）。QQ 与微信统一为 QR dialog：新增 `qq-qr.png`（裁去名片外框），`content.js` 的 QQ url 指向二维码，提示文案各按平台；微信 `YF13282189190`、QQ `3621375063`、抖音 `37465852161`、B 站 UID `411035677` 全部保持在线，6/6 channels linked。
- **九张原创生成美术。** 新增 `sky-duel / foundry / blueprint-desk / banner-tall / armada` 五张（均为本次原创提示词生成），加上 `keyvisual / mad-dog-boot / imperial-capital / field-desk`，全部实际用作首屏 / 载入 / 章节背景 / 侧栏 / 页尾或胶片带；NOTICE 与 README 已重写来源与边界。
- **验证与文档。** 重写 12 项 CDP 验收覆盖自动装载、隐藏 ENTER、首次手势起播、首屏、作品、图谱、能力轮播、QQ/微信 QR、B 站、页尾/侧栏、六种宽度和可访问性。最终 **12 / 12 ALL GREEN**；`--shots` 刷新 v12 全部截图并清理 v11 旧图；新增 [docs/V12-EDITORIAL.md](docs/V12-EDITORIAL.md)（设计调研与 40 轮检查记录）；README / NOTICE / 本 CHANGELOG / OG 图 / Noto 子集同步。

## v11.0 — PRTS PERSONAL TERMINAL · 谭雅角色分级检录（2026-12-27）

针对「开场不够强、角色要融进开场、个人站不要单独做画廊/美术查看器」的反馈，v11 以 PRTS 终端视觉层整套覆盖 v10 的基础运行时，并重新做开场：

- **角色检录开场**：移除 v10 的雷达字标点阵开场，改用 `keyvisual.webp`（平静）与 `mad-dog-boot.webp`（狂笑）两层原画：`--pre-cut` 随进度 100%→0% 自上而下揭示；旋转光学准星、`OPTICAL LINK // T-95`、底部 `100%` 刻度与琥珀 `ENTER`；左侧巨型斜体 **TANYA / DEGURECHAFF**、语录与 `SKY CASTER / 203RD AERIAL MAGE BATTALION / TYPE 95` 标签。100% 后 ENTER 才可点击；真实手势进入后页面显示、开场隐藏并起播 BGM。移动端 390×844 字标完整、ENTER 在视口内。
- **移除独立美术档案**：删除 `#art`、`#artDialog` 与相关入口及测试；四张原创 AI 图只保留为开场人物层与章节氛围背景。v10 的 `art.png / art-viewer.png / mobile-art.png` 文档截图删除。
- **PRTS 视觉层**：新增 `assets/css/prts.css` + `assets/js/prts.js`；碳黑蓝 / 深海蓝 + 信号橙 `#ffbf3f` / 青 `#63e5ff` / 危险绯红；硬边斜切按钮、倾斜标签、工业警示条、大号 Saira 斜体与网格纸底。首屏加入底部 PRTS dock、琥珀 PRTS 滚动条、`PRTS LINK STABLE` 状态；作品筛选改为硬边矩形，能力区改为五张斜切职业面板，联系区用 field-desk 作深色背景与硬边频道卡，卷宗保持数据图 + 纸白档案。
- **保留 v10 交互能力**：七件作品 3D 轨道（自动旋转、拖拽、方向键、Enter、卷宗）、六枚筛选、原生 dialog 卷宗、20 节点 Canvas 图谱与关联项、19 个能力入口、六个实链频道（含 B 站 UID 411035677）、微信二维码、复制 toast、Scott Buckley《Juggernaut》配乐与开关。
- **验证**：重写 `scripts/verify.mjs` 为 **12 项** PRTS 交互检查（角色两层揭示、ENTER 后页面可见 + 音频起播、PRTS 样式、图谱 / 能力 / 联系、六种宽度、无障碍）。修复了测试抓到的两个真实问题：`.preload{display:block!important}` 盖过 `[hidden]`，以及误加的 `html:not(.skip-pre) .page{display:hidden}` 导致真实进入后页面不可见。最终 **12 / 12 ALL GREEN**；`--shots docs/screenshots` 已刷新。
- **字体 / 文档**：Noto Sans SC 900 子集重建为 894 字符 / 140,844 B；新增 `docs/V11-PRTS.md`，README / NOTICE / CHANGELOG 更新为 v11；重新生成 `og-cover.png`、`og-boot.png` 与整页截图。

## v10.0 — LAB / FIELD INDEX 换掉整套运行时（2026-12-27）

针对「不要再用浮层遮住原画，多放美术素材，做 40 轮实验」的反馈，放弃画框舞台，重起一个真正不同的个人作品索引：

- **全新运行时**：移除 `ark.js/requiem.js/stage.js/frame.js` 的页面引用并删除文件；新增 `lab.js`（Canvas 开场、轨道、筛选、卷宗、星图、联系、美术查看器、BGM）与 `lab.css`（深空黑 + 钴蓝 + 青柠 + 亮粉 + 纸白，Saira × Noto Sans SC 900）。`art-lab.css` 补回七张手写 SVG 封面的文字与图形样式。
- **开场重做：CALIBRATION FIELD**。全屏点阵 Canvas 在重力波里呼吸，PASS LIFE // 02 巨型字 + 雷达环 + 25 格刻度 + 实时百分比；100% READY 后 ENTER 由禁用转为青柠脉冲；点击 ENTER 才解锁并启动 BGM。移动端重排并重新压字确保完整字标；`?skipboot=1` / reduced-motion 直接入站。
- **首屏重做：轨道展台**。左分段大标题（实心渐变 / 纯描边 / 色块徽标）+ 主张 + 双 CTA + 20/05/19/2024；右侧七件作品卡片沿 3D 椭圆轨道排布并缓慢转动，鼠标拖拽、触摸、`←/→`、Enter、点击当前卡均可，当前项目名内联在轨道条。无任何控件覆盖主视觉。
- **01 作品**：编辑网格（automoth 大格 + 6 张两列）；六枚筛选（全部 7 / 工具 1 / 视觉 2 / 产品 2 / 系统 1 / 游戏 1）；点击打开米白 + 深蓝的双栏「卷宗」dialog，含技术亮点、标签、在线体验与源码；13 个补充仓库改为双列紧凑索引。
- **美术档案**：新增 `#art`，完整展示四张原创 AI 画作（决战前夜、狂犬检录、王都上空、兵棋推演），画幅为 4:3 `object-fit:contain`，标题 / 说明 / 序号全部在画下方；全幅 `#artDialog` 查看器支持前后、方向键、Esc、触控滑动、焦点归还、滚动锁。画内无文字与控件；不再把 mad dog 描述为当前开场。
- **02 图谱**：重写 Canvas 二十节点星网（三条轨道 + 真实关系连线 + 脉冲），支持悬停、点击、键盘、全部 / 精选 / 其他筛选、右侧面板同步、关联项目胶囊（最多四条）与直达卷宗 / 源码。
- **03 能力 / 04 联系**：五张高辨识度 bento 卡（黑 / 蓝 / 青柠 / 纸白 / 粉红），5+4+3+5+2=19 个胶囊直达作品；联系区整屏钴蓝，`@passlife02` 大卡 + 五个彩色频道（微信打开二维码 dialog、QQ、抖音、B 站 UID 411035677、本站），**6/6 已绑定**；复制代号有 toast。社交卡可用键盘访问。
- **音乐 / 可访问性**：保留 Scott Buckley《Juggernaut》（CC-BY 4.0），顶部按钮控制，首次 ENTER 用户手势后播放与循环；没有悬浮音乐坞遮挡。所有控件具可读名称，dialog 使用原生 `<dialog>`，`prefers-reduced-motion` 静态降级。
- **响应式**：1920×1080 / 1440×1000 / 1366×768 / 1024 / 768×1024 / 390×844 / 320×700 实测无横向溢出；390 打开完整开场、首屏、美术档案、图谱、联系；320 主张单行；移除旧 `[data-reveal]` 隐藏依赖，移动长页统计 / 联系主卡不再缺失。
- **验收**：重写 `scripts/verify.mjs`（零 npm 依赖，自动临时服务器 + 无头 Chrome CDP）为 **13 项真正交互测试**，覆盖开场 / ENTER / 真实音频播放、首屏轨道、筛选与卷宗、四张画及全幅 viewer、星图、bento 胶囊、六个频道 / 二维码 / 复制、6 个宽度响应式、可访问性；结果 **13 / 13 ALL GREEN**。新建 `docs/V10-EXPERIMENTS.md` 记录 40 轮取舍。
- **字体**：`scripts/subset-fonts.mjs` 更新输入为 index / content.js / art.js / lab.js，Noto Sans SC 900 子集重建为 890 字符 / 139,924 B；Saira、JetBrains Mono 自托管不变。
- **文档**：README、NOTICE、OG 、docs/screenshots 全部更新为 v10；旧 v9 图片删除。历史 v1–v9 条目保留在下方。

## v9.0 — FIELD FRAME 画框原画 · 外置导演台（2026-12-26）

针对「v8 的界面控件压住原画、遮住人物」的反馈，重做首屏为**不遮挡的 4:3 画框舞台**：

- **原画零遮挡**：新增 `assets/css/frame.css` + `assets/js/frame.js`；`决战前夜 / 狂犬检录 / 兵棋推演` 三幕原画完整放在 `#odFrame` 的 4:3 画框里，框内只有画与细边，无标题、slash、rune、HUD、按钮或渐变遮罩。旧的 Stage Director 浮层、HUD、拍立得与斜线覆盖全部撤下。框外保留竖排幽灵汉字与描边底字。
- **外置控制台**：三幕按钮（`.od-dir`）+ 当前幕说明 + 特别干员五维条全部移到画框下方独立 console；点击 / `← → / ↑ ↓ / Home / End` 仍可切幕，`--od-accent` 同步传给标题描边、按钮、HUD 数据条、框线与余烬。
- **平面立体 / 全幅查看**：画框随指针做轻微 `rotateX/rotateY` 3D 倾斜（`prefers-reduced-motion` 关闭）；新增 `#odZoom`“全幅查看”与原生 `<dialog id=odLightbox>`，可无遮挡看完整原画，支持背景点击 / Esc / 关闭按钮、焦点与滚动锁。
- **移动端**：390×844 首屏从文案到完整 4:3 原画、caption 与「全幅查看」全部可见；桌面 1440×1000 首屏包含原画、标题文案、三幕控制台、干员 HUD、统计与 SCROLL 提示。
- **B 站绑定**：`assets/js/content.js` 的 bilibili 频道改为 `linked`，指向号主提供的 UID `411035677`（<https://space.bilibili.com/411035677>），保留昵称 `89577142191_bili`；频道矩阵现为 **06 / 06 LINKED**（GitHub / 微信 / QQ / 抖音 / B 站 / 本站），说明与 README/NOTICE 同步。
- **验收**：`scripts/verify.mjs` 更新为 **34 项**（新增 FIELD FRAME 几何/可读性/点命中检测、全幅查看 dialog、三幕新配色 / caption 联动），全绿；`scripts/subset-fonts.mjs` 把 `stage.js` / `frame.js` 纳入字符来源并重建 Noto Sans SC 900 子集（936 字符 / 146,580 B）。
- **文档**：README、NOTICE 更新为 v9；新增 `docs/screenshots/lightbox.png`，刷新 hero / boot / stage / mobile 截图与 OG 封面。

## v8.0 — CINEMA STAGE 电影主舞台（2026-12-26）

- **首屏重做**：从暗色卡片升级为全幅三幕舞台（`assets/css/stage.css` + `assets/js/stage.js`）——`决战前夜` 冷青、`狂犬检录` 朱红、`兵棋推演` 琥珀；三张原创生成主视觉铺满首屏并叠加扫描线、斜切 wipe、符文、幽灵大字、双色 Canvas 余烬。
- **Stage Director**：右上场景按钮 + 键盘方向 / Home / End 可直接切幕；`--od-accent` 联动描边 `LIFE`、高亮句、玻璃 HUD 数据条和巨型底字。
- **玻璃 HUD**：Tanya 特别干员摘要（六星、五维条、语录、原创生成视觉披露）移入右下半透明面板，不再单独占用一整章；v7 的干员立绘章节、拍立得、旧 `.hero-art` 全部保持移除。
- **响应式**：桌面保留满幅舞台 + 全屏 HUD；手机端隐藏 HUD 与侧栏，在原画下保留三按钮 Stage Director 卡片；320–1920 全部无横向溢出。
- **验收**：`scripts/verify.mjs` 33 项全绿；桌面 1440×7198，手机 390×8462。
- **文档与 OG**：README 增补 v8、舞台截图 `docs/screenshots/stage-maddog.png` / `stage-krieg.png`，并以新 hero / boot 重生成 `assets/img/og-cover.png` 与 `og-boot.png`。

## v7.1 — 联系频道绑定（2026-12-26）

- **微信点亮**：新增 `assets/img/wechat-qr.png`（从号主提供的微信二维码裁切、保留白边），频道显示微信号 `YF13282189190`，点击在新标签打开二维码供扫码添加；昵称「基地哦今晚」写入配置说明。
- **QQ 点亮**：频道显示 `3621375063`，链接至 `https://wpa.qq.com/msgrd?v=3&uin=3621375063&site=qq&menu=yes`。
- **抖音部分绑定**：号主提供的 `/user/self?...` 链接只对登录本人有效（访客访问报 404 / 无公开资料），因此改用抖音号 `37465852161` 的用户搜索入口 `https://www.douyin.com/search/37465852161?type=user`，卡片显示「抖音号 37465852161」；待补充公开主页分享链接（`v.douyin.com/...` 或含 `sec_uid` 的 `/user/...`）。
- **哔哩哔哩保留诚实待绑定**：仅取得昵称 `89577142191_bili`，公开搜索未检索到对应 UID / 空间，频道仍为 `pending`，但卡片会显示昵称而不是笼统的「待号主绑定」；待补 `space.bilibili.com/<UID>` 后点亮。
- 联系说明与自动验收同步更新：频道计数 05 / 06，静态资源检查包含微信二维码，渠道断言覆盖三个新绑定与一个待绑定。

## v7.0 — MAD DOG 狂犬检录 · 美术聚焦 · 战鼓配乐（2026-12-26）

**把 v6 的独立「干员档案」整章撤掉，让明日方舟式界面成为唯一骨架；谭雅只留在生成主视觉和全新的狂犬主题检录里。**

### 检录与主视觉

- **全新 MAD DOG / 狂犬 Boot Gate**：新增第 5 张 AI 原创主视觉 `assets/img/gen/mad-dog-boot.webp`（失控笑容、冰蓝瞳孔、红色燃烧都城、碎裂光环、青色电弧）。全屏 `狂犬` 巨型字、`MAD DOG` 红框标、`WARNING // 狂犬已脱离缰绳`、双斜切警示块、倾斜黄色标语带、`203 AERIAL MAGE BATTALION` 圆章、五段状态文案、条块进度、SKIP 与 100% 黄色 `ACCESS GRANTED` 闪光。
- **移动端专属检录排版**：390×844 下标题单行、副标不互压、进度块与 SKIP 同处底部安全区；自动完成或点 SKIP，无横向溢出、无惰性滚动。
- **删除独立干员章节**：`#operator` 整段 HTML / CSS / JS 引用删除；`operator-full.webp` 与 `expression-sheet.webp` 从仓库删除。首屏导航与页脚从 6 项收敛为 5 项，章节重新编号 01–04；首屏次按钮改为「查看能力模块」。
- **保留全部原创资产**：`keyvisual.webp`、`imperial-capital.webp`、`field-desk.webp` 继续承担首屏、暗色章节背景与 Kriegsspiel 插曲；没有重新引入任何官方 Tanya 图、游戏截图或 UI 素材。

### 配乐

- **背景音乐更换为 Scott Buckley《Juggernaut》**（CC-BY 4.0，03:42，战鼓 / 铜管 / 弦乐）；`assets/audio/juggernaut-scott-buckley.{ogg,mp3}`，保留完整署名、曲目时长与许可链接。
- 删除 v6 的合成曲 `feuerwerk-requiem.{mp3,ogg}` 与 `scripts/make-bgm.py`。音乐在检录结束 / 点击 / Enter 后自动尝试接入；右上「配乐 ON/OFF」与滚出首屏后的悬浮唱片坞均可控制，`localStorage` 记忆开关；`?skipboot=1` 不自动播放。

### 交互、版式与修正

- **3D 卡组真实可点**：新增左右 2D 热区（`.deck-hot`）覆盖侧卡；取消 pointerdown 阶段的指针捕获，拖拽超过阈值才捕获；结果：点侧卡切换、点当前主卡打开、拖拽 / 方向键 / 分页点全部正常。加入键盘直达、触屏滑动兼容与无拖动误触保护。
- **动态全部静止化**：关闭常驻 ember、光带、背景推镜、摇盘、LED 等装饰性循环，仅在检录 / 悬停 / 滚动揭示等有意义的瞬间保留动效；`prefers-reduced-motion` 全部降级。
- **新增生成视觉的纵深背景**：作战记录、神经拓扑叠入帝国都城大幅暗影；神经画布更像悬浮在战场上空；插曲桌景改为 eager 加载并在移动端减淡遮罩，确保图片实际显示。
- **排版与提示文字**：records 副标改为「点按卡片切换；点当前主卡或箭头翻阅；也可拖拽、按方向键」；桌面 / 手机统一为当前可实现的操作；页面标题、描述、OG 与 JSON-LD 更新为「原创干员终端」。
- **修掉 3D 命中与滚动错位**：`elementFromPoint` 在 preserve-3d 卡上的错位用 2D 热区规避；卡片切换动画结束后再点主卡（验证脚本等待约 760ms），移动端卷宗实测 844px 视口 / 907px 内容可滚动。
- **字体**：Noto Sans SC 900 子集按 v7 新文案重建（约 925 字符），继续全部自托管；9 个活动字体面不变。

### 验收

- `scripts/verify.mjs` 升级为 32 项：静态 7、桌面检录与配乐 6、记录卡组与 PRTS 闸门 4、神经 / 插曲 / 模块 / 复制 3、移动端 5、响应式与 reduced-motion 6、运行时卫生 1。
- 结果：**32 / 32 ALL GREEN**；桌面 1440×7208，手机 390×8665，无横向溢出；CI 与 GitHub Pages 自动部署。

## v6.0 — 原创主视觉 · 原创配乐 · 完整纵深（2026-12-26）

**Arknights-first 的骨架保留，原来的官方谭雅立绘全部撤下，换成专门生成的原创 AI 同人视觉和一首真正的背景纯音乐。** After feedback that v5 still reused official Tanya character renders directly and needed deeper art direction / interaction / atmosphere, the visual assets and soundtrack were rebuilt around original material.

### 原创美术与音乐

- **5 张原创 AI 视觉**（`assets/img/gen/*.webp`，均为本站专门生成）：全屏主视觉 `keyvisual`（1536×1152）、全身干员像 `operator-full`（1152×1536）、2×2 四表情 `expression-sheet`（1024×1024）、帝国首都 `imperial-capital`（1536×1152）、战时书桌静物 `field-desk`（1536×1152）。
- **撤销全部官方谭雅立绘**：`tanya-main.webp`、`tanya-full.png`、`tanya-face-*.png` 等不再出现在 v6 树中，只在 git 历史保留。`verify.mjs` 增加硬断言：5 张生成图必须在，官方渲染必须为 0。
- **Boot 检录页重做为原创主视觉**：全屏 `TANYA DEGURECHAFF` 六星干员检录、`ACCESS GRANTED`、0→100% 真实扫描、五段相位、LED 进度、扫描线、粒子与斜切色块；Enter / SKIP / 点击解锁并尝试启动配乐，`?skipboot=1` 或减少动态效果直接进站。
- **原创背景纯音乐 FEUERWERK REQUIEM**：`scripts/make-bgm.py` 纯代码合成 80.0 秒无缝循环（D 小调、72 BPM、24 小节：失谐弦乐、大提琴动机、冷色钟琴、定音鼓、长号和声、卷积混响、母带限幅），输出 `assets/audio/feuerwerk-requiem.mp3` / `.ogg`，中间 WAV 只在系统临时目录中流转；无采样、无版权素材。
- **音乐交互**：首个手势（Boot Enter / SKIP / 点击）解锁；滚出首屏后左下角出现 FEUERWERK 唱片坞，头部「声场」可静音 / 恢复，`localStorage` 跨刷新记忆；首屏内自动隐藏，避免遮挡标题。`scripts/verify.mjs` 实际测量 80.0 秒时长、currentTime 推进、按钮 aria、音量与持久化。

### 纵深美术、版式与交互

- **Hero 3D 视差舞台**：指针驱动 `--px/--py`，生成首都背景、原创主视觉卡（`rotateX/rotateY`）、悬浮静物拍立得、青色斜块、金色切线、升腾星火各自错位移动；指针星屑与光环跟随。
- **新插曲章节 `Kriegsspiel`（`#notes`）**：整幅 AI 原创战时静物（星盘、计算球、烛火、咖啡、军帽、地图、勋章）铺底，金色描边德文标题、引文「地图上的每一个坐标，都要对得起真实的时间。」、金色圆章与返回技术星图链接；全页形成 暗色 → 纸白 → 深色 → 纸白 的节奏。
- **PRTS 外链部署页升级**：背景换成模糊的原创帝国首都；保留 `DEPLOYING LINK`、目的地代号、实时 0→100% 路线验证、阶段日志、橙金斜切块；Esc / 取消释放 inert 并归还焦点，真实新标签打开目标。
- **3D 作战记录卡组**：原创 `art.js` 数据图在深色透视封面流中重新着色；选中卡隆起、侧卡缩小旋转虚化；按钮 / 方向键 / 拖拽切换，卷宗同步，全宽档案弹层。
- **Canvas 20 节点神经拓扑 + 作业记录**：轨道节点、扫描波、悬停标签、next/prev/键控、档案弹层。
- **纸白能力与联络区**：五大战线、六频道矩阵（2 linked / 4 honest pending）、真实剪贴板复制、原创 `PASS LIFE // 02` 大标题、朱红斜块与条码。
- **移动端**：首屏生成主视觉卡缩放并隐藏拍立得与唱片坞冲突；320 / 360 / 390 的小屏名字不再压住 203 徽章；全屏编号菜单、横向卡组、单列干员档案、自适应神经画布、整段频道说明；均无横向溢出。
- **字体**：9 个活动字体面；Noto Sans SC 900 字符子集按全部新中文文案重建（`scripts/subset-fonts.mjs`），继续全部自托管。

### 验收与文档

- **`scripts/verify.mjs` 重写至 33 项真实浏览器断言**：静态 7 项（32 本地资源 200、5 张原创图 / 0 官方渲染、9 字体面、JS 解析、无占位、同人声明） + 桌面（Boot、进度、SKIP、BGM 真实播放/记忆/唱片坞、Hero 视差、干员图与四表情、卡组切换/拖拽、卷宗、PRTS 外链、Kriegsspiel、神经拓扑、模块/频道/复制） + 移动端（390 首屏、干员、菜单焦点圈定、卡组/智网/频道） + 320–1920 响应式 + reduced-motion + 运行时零错误。结果：**33 / 33 — ALL GREEN**。
- **验证工具增强**：零依赖 Node 静态服务器支持 `Range` 请求（206）以保证 `<audio>` 的时长和 seek 正确；每个检查带 60 秒超时；`--shots` 截图与关键取消时序解耦，避免截图耗时导致误报。
- **文档与截图**：README / NOTICE / CHANGELOG 按 v6 重写；`docs/screenshots/` 更新 boot、hero、operator（整幅裁切）、records（整幅裁切）、interlude、modal、archive-modal、link-veil、desktop-full、mobile-*；`og-cover.png` 与 `og-boot.png` 重生成自新首屏 / 检录页。
- **授权边界**：不再分发任何官方角色图。`NOTICE.md` 说明 5 张 AI 原创同人图来源哈希、原型版权署名（© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会）、原创作曲、字体 OFL 与参考网站列表。

## v5.0 — TANYA · 特别干员终端（2026-12-26）

- 回应「还不是明日方舟式实验网站、框架没换、交互与排版不理想」的反馈，彻底重建为 Arknights 主导的干员终端：全屏六星检录、原创 `PASS LIFE // 02` 首屏、3D 作战记录卡组、Canvas 神经拓扑、全宽卷宗弹层、纸白能力 / 联络区、PRTS 外链部署页、移动全屏菜单。
- 此版曾直接使用《谭雅战记》官网主视觉、全身与四表情作为特别干员素材，并附官方署名与同人边界；38 项真实浏览器检查全绿，部署上线。**v6 已将这些官方素材全部撤下，改为原创 AI 同人视觉。**
- 研究并记录了官方游戏站、YHMX、the-masses-travels、RhineLabUI / rhine-lab-art、endfield-ui-skill 等开源项目与 B 站参考视频；未复制其素材或代码。

## v4.0 — FEUERWERK / 灰烬作战档案（2026-12-26）

- 初版「明日方舟 × 谭雅战记」融合尝试：暗黑纸面档案 + 哥特城市线稿 + 黑体 / 黑字花 / 打字机字体、交互式二十坐标战图、3D 军械库卡组、背景合成声场。
- 36 项检查通过；随后因「不是用线稿画谭雅建筑，而是明日方舟为主、加入真实美术素材」的反馈被 v5 取代，v6 继续沿用其 FEUERWERK 命名与纸白对比章节思路。

## v3.0 — LIGHTFIELD ARCHIVE（2026-12-26）

- 浅色地形档案风：浅灰拓扑网格、超大 Saira 字、信号黄块、原创 SVG 观测站、可拖拽的 20 节点 Field Atlas、六频道矩阵；37 项验证全绿并上线。

## v2.0 — OVERDRIVE 02（2026-12-26）

- 第一版的黑暗工业 / 白纸能力区 / 联络矩阵改版；27 项检查全绿。

## v1.0 — AUTOMOTH 正则夜航工作台

- 首个上线的自研项目：正则 → ε-NFA → DFA → Moore 最小化，离线 HTML 工作台与 44 条单元测试；同时也是这个 GitHub Pages 仓库的起点。
