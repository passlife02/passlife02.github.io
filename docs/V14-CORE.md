# v14 · MAD DOG CORE — 设计依据、验证与迭代记录

## 0. 本版回应

v14（2026-12-27）回应两项连续反馈：

1. 「加载完毕要点击屏幕任意处才能进入，不是按钮；不要右图 + 下方滚轮播图；不是右边单独放人物，要分层立体；开场应是黑屏 → 屏幕闪烁 → 多种丰富色彩 → 谭雅狂犬 logo 与 GitHub 标签 → 进入加载动画；恢复之前可交互的轮盘；换掉配乐。」
2. 更早的 v12 反馈（作品、能力、联系不够好看，背景和侧栏、页顶、页尾空，QQ 与微信要同款）在 v12 已完成，v14 继续沿用其编辑化章节。

v14 不再使用「全屏人物图 + 左下文字 + 右上按钮」的静态 loading 图。开场是一段连续的机器启动：黑场 → 七帧套印闪屏 → 程序化 SVG 彩虹狂犬头 → 文字提示整屏点击 → 分层轮盘首屏。**屏幕上没有任何 ENTER 按钮、按钮框或按钮图标。**

## 1. 最终结构

### 1.1 开场：黑场 → 闪帧 → MAD DOG CORE → 文字提示整屏点击

- `#boot14` 覆盖全屏，`data-phase` 由 v14.js 管理：`flash → draw → ready → leaving → done`。
- **七帧闪帧**（`.b14-flash .bfl.bf1…bf7`）各自整屏纯色或贴图，以 CSS keyframes 每帧约 0.12–0.25s 快速切入；红色「狂犬 / MAD DOG」、荧光黄 GitHub `@passlife02`、青蓝 `MAD DOG / 狂犬`、满幅狂笑原画、桃红 `TANYA DEGURECHAFF`、黄黑套印「狂犬 + GitHub」都在其中。闪帧约 1.3 秒结束并自动隐藏。
- **程序化狂犬头**（`.b14-stage svg`）由 v14.js `buildSigil()` 现场生成：5 条 SVG 路径（左耳、右耳、额心星 / 颧线、左眼、右眼 / 下颚）走同一条 `linearGradient mdRB`，颜色序列 `#ff2e63 → #ffb000 → #f0ff30 → #28f2a2 → #31d8ff → #9b5cff`；`pathLength=1` + `stroke-dasharray:1` 进度的 stroke-dashoffset 做描线；线宽 12，视觉中心无填充，靠极光、刻度圆、4 条读数与「MADDOG」字首尾呼应。
- **动态读数**：`.b14-readout` 四条 CPU / GPU / MEM / RGB 小条与值由 v14.js 定时变化；右上状态 `POWER ON → SYNC → LINK READY`。
- **进度**：`window.__v14.state.pct` 0→100；主循环按帧时间兜底（rAF 被节流时仍推进），并在 `window.__lab.state.ready` 前保持 99 / FINALIZING，绝不提前进入不可点击的假 READY。
- **只保留文字提示**：`<div class="b14-go">` 不是按钮、无可点击外观，`pointer-events:none`；到 100% 时显示 `● 点击任意处激活 · CLICK ANYWHERE TO BOOT`。整个 `#boot14` 监听 `pointerdown` / 触摸 / 键盘 Enter / Space；任意位置点击均可进入。旧 `#preEnter` 仍由 lab.js 维护 ready/用尽但位于屏幕外 opacity 0，不进入可见布局、不参与点击命中。
- **退场**：点击后 `body.entered` 加入，`#boot14` 获得 `done` 并 `hidden`，页面解除 `inert`，轮盘与首屏开始运行；同一手势触发 `<audio id="bgm">` 播放与顶部配乐状态。音乐被策略拦截时，下一次真实手势重试。

### 1.2 首屏：分层而非右侧单图

`<section id="home" class="hero v13-hero h14">` 保留 v13 标记与 7 卡轮盘，`v14.css` 重设背景：

- `.h14-bg`：绝对定位 — 多层径向 / 线性渐变形成的品红—紫—青极光（`.h14-aurora` ×3），同心星环 `.h14-rings`，透视网格 `.h14-grid`，星点 canvas `#heroCanvas`。
- `.h14-ghost`：超大 `MAD DOG` 线性剪影，位于轮盘后方，不做成整张照片。
- `.h14-sigil`：独立 SVG RGB 狂犬徽记（与加载页同一造型语言，静态填色 + 霓虹描边），右上漂浮。
- `.h14-tag`：`@passlife02` 小贴纸；`.h14-topline` 的 `● MAD DOG CORE // ONLINE`。
- `#heroOrbit` 轮盘：7 张项目卡（automoth、holomend、ares-virus-arena、ad-delivery-admin、kotoba、smart-site-plc-gateway、adv-studio），`.orbit-card` 围绕 z 轴旋转，active 卡用粉红硬投影；`#orbitRing` 外层星环；`#orbitNo/#orbitName/#orbitOpen` 同步当前索引。支持自动旋转（`setInterval` 兜底，即使 rAF 被节流）、拖拽 pointer 事件、滚轮、←/→/Home/End、点击侧卡切换、点击前卡或「调阅」打开项目卷宗。
- 指针移动 `.h14-bg`、`.h14-ghost`、`.h14-sigil`、轮盘以不同 `--depth` 做 translate3d / rotate 微移，形成前后层。
- 左列：`00 INDEX / 作品与实验档案`、`GH @passlife02 // OPEN SOURCE`、PASS（白字 + 红 + 青色错印）与 LIFE（描边蓝）巨字、`//02` 酸黄块、标题与两行简介、两个 CTA、状态短行；右侧轮盘条与底部四统计（20 / 05 / 19 / 2024）；黄色跑马灯在底边。底部 dock 在首屏隐藏，进入后续章节 / 滚动后通过 `vhero-in-view` 状态出现。
- 顶部 `.masthead` 纸白条 + 细信息带 sticky：`body` 使用 `overflow-x:clip`（不是 hidden，避免破坏 sticky）；双轨为 fixed：左轨 banner-tall 版画暗纹 + 01–04 导航 + GitHub / B站；右轨竖排 04 CHAPTERS / SCROLL / 5 个章节点。

### 1.3 沿用并保留的章节

| 章节 | 设计 | 主要可交互点 |
| --- | --- | --- |
| 01 作品 `#work` | 蓝图桌背景（blueprint-desk.webp）、两行超大标题、2/3/2 编辑网格 | 六筛选 + 错峰入场；每张 card 跟随指针 `--wx/--wy` 微光 + 硬投影抬升；点卡片 / 阅读按钮打开原生 `<dialog>` 卷宗，Esc / 关闭按钮退出；13 条 archive 目录链接 |
| 02 图谱 `#atlas` | 深色空间，20 节点 Canvas，右联动数据面板 | 悬停节点显示 `#atlasHover` 名称；点击 / 键盘 ←→ 切换；全部 / 精选 / 其他 3 筛选；W.01→W.02 前后项；SHARES A THREAD 关联项可点并打开卷宗 |
| 03 能力 `#capabilities` | 左侧五条班级（05/04/03/05/02），右侧 foundry.webp 大屏；酸黄 active 行，背景 / 标题 / 列表换色 | 5 tab、方向键、4s 自动轮播；任何点击 / hover 输入停止自动；点击项目 chips 打开卷宗；19 个 builds |
| 04 联络 `#contact` | armada.webp 全幅晨光舰队；左 GitHub 名片 + 复制代号；右 5 行频道 | WeChat、QQ 都打开站内 QR dialog（微信 `wechat-qr.png` / QQ `qq-qr.png`）；抖音 / B站 / 本站真实链接；Bilibili UID 411035677；复制 toast |
| Footer | 墨黑长尾海报，`STAY CURIOUS. / KEEP BUILDING.`、banner-tall 画报、链接、colophon、统计、超大字 `MAD DOG CORE`、marquee | 回顶 #home、链接索引 / 作品 / 能力 / 联络、GitHub；页尾音乐署名；不遮住底部 dock |

### 1.4 配乐与版权

- Scott Buckley《Ephemera》，CC-BY 4.0，约 05:38（338 秒），文件 `assets/audio/ephemera-scott-buckley.ogg` / `.mp3`，署名页脚、NOTICE、`<audio aria-label>`。
- 加载到 100% 后的**任意位置点击 / 触摸 / Enter / 空格**为用户真实手势，同时触发进入与起播；页面顶部 `#soundBtn` 可随时停止 / 恢复；偏好保存 localStorage。
- 图像由作者写提示词调用生成模型直接产出（见 NOTICE 表）；未把官方立绘作为参考输入；非商业同人展示。九张 WebP 全部保留并在页面中分层使用，之外没有外部运行时资源。

## 2. 迭代与验收记录（40 轮）

> 记录按实际工作顺序；同轮可包含多个文件修改。前 12 轮为方案 / 视觉，13–32 为结构与交互，33–40 为验证与发布。

| # | 问题 / 目标 | 尝试与修正 | 结果 |
| --- | --- | --- | --- |
| 01 | 用户否决 v11 加载「像轮播图」、作品 / 能力 / 联系丑 | 拆解公开的 Endfield teardown、YHMX 等参考：大画越界、纯色块、贴纸式排版、硬投影、墨迹 / 套印 | 定下「编辑化工业档案」而非暗色玻璃卡片的 v12 方向 |
| 02 | 需要新美术，不再重复四张 | 生成 `sky-duel`、`foundry`、`blueprint-desk`、`banner-tall`、`armada` 5 张纵向 / 横向构图 | 新图进入 hero、能力、作品、侧轨、联络 / 页尾 |
| 03 | v12 首屏曾用「右侧大图」 | 试图用 sky-duel 单图 + 标题，后判定割裂 | 记入失败库：v12 单图 hero 直接导致 v13 反馈，v14 回到层叠轮盘 |
| 04 | v12 加载有隐藏 ENTER / 自动进入冲突 | 删除自动点击；改为任意处点击屏幕 | 逻辑可行，但静态图 + 大字仍被用户认为不好看 |
| 05 | v12 首屏字距 / 字体变量缺失 | `.hero-claim` 回退 15px，源自 `var(--f-disp)` 未定义 | 在 body.v12 补 `--f-sans/--f-disp/--f-mono` 并指定变量 |
| 06 | 超大荧光块覆盖正文 | 改成窄 acid slab（左 36%），移动端隐藏 | 文字可读且仍有大色块不平衡构图 |
| 07 | 能力五张等分卡太像 bento | 重写为左侧 5 tab + 右侧 foundry 大屏舞台，自动轮播 | 桌面 / 手机截图显示层级明确，不再五块同形卡片 |
| 08 | 联系章旧暗色网格 | 改成 armada 整幅晨光 + 黑色 GitHub 卡 + 5 条频道 + QQ/微信 QR | `contact.png`、`contact-qq.png` 通过 |
| 09 | 页顶/侧栏/页尾空 | sticky 纸白信息带 + 顶部 marquee；固定双轨（banner-tall + 进度点）；大幅 footer 海报 | 截图中始终有导航 / 状态 / 画面 |
| 10 | body overflow hidden 破坏 sticky | 改为 `overflow-x:clip` | `position:sticky` 生效 |
| 11 | 作品 H2 换行成 「…做 / 法。」 孤行 | 显示 `.m-br` 强制两行「七个项目，/ 七种做法。」 | 4 个宽度下无孤字 |
| 12 | v12 字体子集缺失新文案 | 运行 `subset-fonts.mjs`，重建 Noto 900 | 140,844 → 后续 v14 缩到 137,312B |
| 13 | v12 自动 loader 遮蔽不透明、读数依赖 rAF | 写 v12.js 计时器 → 发现预加载进度停在 99 | 加 rAF 时间兜底 + lab.ready 门槛 |
| 14 | 外链 QR 测试 QQ 标题不符 | 核对 actual QQ dialog 文本：`QQ 扫码添加` / `QQ 号 3621375063` | 测试按 per-channel title 判断，两通道均 QR |
| 15 | v12 回访用户说「越做越烂」：按钮、分离图带、无轮盘、静态 | 重建为 v13：闪帧 + 满幅狂犬 loading + 任意点击 + 轮盘 | 实际视觉强，但加载仍依赖满幅原画、首屏碎片仍被嫌割裂 |
| 16 | 开场应黑屏→多色闪帧→狂犬 logo + GitHub→加载 | v14.js 写 7 帧纯色 / 套印网格（red, acid, cyan, pink, 满幅, 黄黑） | `preloader-flash.png` 捕获红底白字，七个 `.bfl` 均存在 |
| 17 | 加载应程序动态，不依赖大图 | 写 SVG 狂犬头 5 path，线性渐变；CSS 让 `stroke-dasharray` 随进度绘出 | 100% 时五条纹全部亮；`preloader.png` 无人物静态图 |
| 18 | 到 100 后不应有 ENTER 按钮 | `.b14-go` 改成纯文字 `pointer-events:none`；无边框；整屏点击 | 测试 `button count 0`，点击正文 / 空白均可进入 |
| 19 | 点击时机与 lab.js ready 冲突 | 初版 2.6s 强行 v14 ready 时，lab.ready 仍 false → 点击后 `enterSite` 被 return | v14.js 轮询 `lab.state.ready`，只在其为真时 `becomeReady` |
| 20 | 无头浏览器 rAF 被节流，进度总在 88–99% | `lab.js preLoop`：`if (target === 1) enterGame.progress = 100` 仍不足；改为直接设 100、上限与 rAF 时间兜底 | 16 个路径绘制通过，进入时间 1.4–2.8s 稳定 |
| 21 | 旧 v13 loader 抢样式（rail / hero 背景） | 保留 v13.css 但 v14.css 最后加载，重写 `.b13/.h13` 相关 display / background | 截图确认没有 v13 的满幅人物 / 胶片带 |
| 22 | 轮盘想恢复但不遮原画 | 恢复 `#heroOrbit` 原 DOM；给每张卡加 backface + is-front；轮盘下加数据条 | 7 张卡在 1440 / 768 / 390 均可见前卡 |
| 23 | 文档提到「旋转很傻」的旧轮盘观感 | 降低自转速度、加阻尼拖拽、只让 is-front 硬阴影与高亮，非 active 低对比；旋转改 interval 避免无头冻结 | 自动、ArrowRight、拖拽三种路径都能换前卡 |
| 24 | 需要分层不是单图 | 加极光 3 层、星环、网格、MAD DOG 线稿 ghost、RGB sigil SVG、贴纸 | `hero.png` 可数出背景 / 线稿 / 徽记 / 轮盘；pointer 移动 depth 值变化 |
| 25 | 配乐不合味 | 采用 Scott Buckley《Ephemera》（338s，CC-BY 4.0）重编码为 ogg/mp3；更新 audio / 页尾 / NOTICE / LICENSE | 实测 duration 338.08s，点击空白起播；旧曲目文件名不被引用 |
| 26 | “不要按钮”被误解成有文字按钮框 | 移除 `.b14-go` 背景、边框、块级宽高与 hover；不再与 footer 进度轴重叠 | 截图中只有一行文字 + 圆点 |
| 27 | 手机 390 的大标题溢出 | 给 v14 h2 / footer / loader 加 clamp 与 760 规则 | 390 截图全身完整，无 x 溢出 |
| 28 | 320 首屏仍高 | 在 360 以下缩小 SVG / 字体 / hero 上下空白 | 宽度 320 通过；底部 dock 仍可导航 |
| 29 | 作品筛选后点击 dossier 偶发等待超时 | `go('work')` 改 instant scroll；`--shots` 模式加 skip-pre CSS 关闭 reveal | 6 筛选动画与卷宗可开可 Esc |
| 30 | 1024 宽复制按钮被 reveal 下移 2px | `html.skip-pre body.v14 [data-reveal]{animation:none!important}` | 1024 无 overflow；copy toast 通过 |
| 31 | 无头 rAF 冻结导致 scrollspy 不更新 | v14.js `setupNav` 从 IntersectionObserver 改纯 scroll 几何采样（scroll / resize 同步） | 首屏动效测试后 `#work` 的 active nav/rail 立即一致 |
| 32 | 旧 verify 断言依赖 `window.__lab`、旧文案 | 重写 scripts/verify.mjs 静态 / gate / hero / work / atlas / capabilities / contact / footer / responsive / a11y 12 组 | 每次运行输出分项 PASS 与关键数值 |
| 33 | 闪帧 selector 数出 4 而不是 7 | 确认 `.b14-flash .bfl` 7 个；测试改只数 `.bfl` 并取 unique 背景 | 断言 7 flashes ✓ |
| 34 | Gate prompt 读取 flaky | 等 `.b14-go` computed visible 后读 textContent | 无按钮通过、click 空白进入 1.5s |
| 35 | Hero 断言还是 v12 的 `#heroOrbit` 数量字符串 | 改检查 `#heroOrbit .orbit-card` 长度 7、`.h14-bg/.h14-sigil/.h14-ghost` 内容与位置 | 分层与轮盘测试稳定 |
| 36 | 轮盘测试自动 / key / drag 一次通过但 hover 取错中心 | 先鼠标移到 x=16,300 重置 hover，再读旋转前后差；设置 `__v14.testRotate` 为慢速 | auto + ArrowRight + drag + dossier ✓ |
| 37 | Response 1024 / 320 在 4 组视口跑太慢 / 旧残留 | 统一 navigate fresh + goInstant，清理 `#qrDialog`、dossier 后测 scrollWidth；新断言 v14 无 overflow | 1920/1366/1024/768/390/320 全部相等 |
| 38 | 文档与 OG 过期（v13 图、v13 文案） | 重跑 `--shots` → 重新用 Pillow 裁 1200×630（top 0）→ 重写 README / NOTICE / LICENSE / CHANGELOG / 本文件 | 文档全部 v14；旧 v13 截图 / 旧音频 / v13.js 删除或不再引用 |
| 39 | 全页截图从半截开始；lazy 图黑屏 | 写 `_scratch/prime_full.js`：instant 逐屏滚动→强制 decode→scrollTo(0)（scrollBehavior='auto'） | desktop-full 1440×7587、mobile-full 390×10492 顶部完整 |
| 40 | 发布与线上验证 | `git add -A && git commit && git push`，核对 Actions “Verify site” & “pages build and deployment”，CDP 打开线上 1440 / 390 截图、点击空白进入、Ephemera 338s、7 张 orbit | 部署成功，线上与本地一致；最终 12/12 全绿 |

> 补充复查（同一迭代记录之外）：对 40 轮后的最终截图再次人工检查：`preloader.png`（NO ENTER / 5 条彩虹路径 / 100%）、`preloader-flash.png`（红）、`hero.png`（层叠 / 轮盘）、`work.png` / `work-filtered.png`、`capabilities-alt.png`、`contact-qq.png`、`footer.png`、`mobile-preloader.png`、`mobile-hero.png`、`mobile-work.png`、`mobile-capabilities.png`、`mobile-contact.png`、`mobile-footer.png`、`tablet-hero.png`。补充只改截图与文档，不改交互。

## 3. 验证摘要（最终）

```text
Static contract / source
  PASS  v14 files, original artwork, QQ QR and retired-skin cleanup
  PASS  6/6 channels linked; QQ and WeChat both use QR dialogs
  PASS  scripts parse and source budgets hold — v14.css 31.1KB · v14.js 8.5KB · lab.js 50.9KB
Opening gate — black screen → rainbow flashes → MAD DOG core → click anywhere
  PASS  MAD DOG core loader: rainbow draw, no button, click anywhere enters and starts Ephemera
MAD DOG layered hero & work index
  PASS  spectral MAD DOG hero restores the 7-card orbit wheel (auto, keys, drag, dossier) and pointer depth
  PASS  work filters animate, cards hover, dossier opens and closes
Atlas, capabilities and contact
  PASS  atlas paints, tag is readable, keyboard next and related chip work
  PASS  capability tabs swap foundry stages, auto-cycle pauses on choice, chips open dossiers
  PASS  contact uses armada art, both QR dialogs work, Bilibili opens real space
  PASS  poster footer, credit, rails and bottom navigation are present
Responsive layouts & accessibility
  PASS  1920 / 1366 / 1024 / 768 / 390 / 320 layouts and mobile loader have no overflow
  PASS  interactive controls have accessible names and dialogs are labelled

ALL PASS 12 checks
```

## 4. 已知边界

- 所有生成图均为原创 AI 同人视觉，不是官方立绘 / CG；角色母题权利属于原作方，仅在非商业个人站展示。
- 微信 / QQ 二维码为号主提供并裁去界面；扫码加好友的可用性取决于账号设置与平台，不由本站控制。
- 背景音乐《Ephemera》由第三方托管转为自托管文件，CC-BY 4.0 要求署名保留在站点与 NOTICE；若后续更换音乐，请更新音频、duration 断言、页脚、NOTICE、LICENSE。
- 地图 / 星图是 Canvas 2D 实时绘制（非真地图）；能力自动轮播在用户点击后停止，符合「操作即停」。
- `?skipboot=1` 会跳过开场与轮盘静止；普通访问（无参数）才验证完整演出。
