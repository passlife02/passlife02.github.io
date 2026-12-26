# CHANGELOG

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
