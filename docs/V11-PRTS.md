# v11 · PRTS PERSONAL TERMINAL — 改版记录

## 起点

用户对 v10 的反馈（2026-12-27）：开场弱，个人站不应单开「美术档案」页 / 全屏原画查看器；开场应把谭雅角色融进去，整体要有明日方舟式的实验性终端感。v10 的 40 轮记录保留在 [V10-EXPERIMENTS.md](V10-EXPERIMENTS.md)，本文件只记录 v11 的取舍与验收。

## 一轮取舍

1. **删掉美术档案，不换皮保留**：`#art`、`#artDialog`、所有美术入口与对应 CSS/JS 分支移除；测试改为静态断言「旧画廊不再被引用」。
2. **PRTS 不是再叠一层滤镜**：保留 v10 `lab.js/lab.css` 的交互底座与七张手写 SVG 封面，新增后置 `prts.css/prts.js` 做整套视觉语言：碳黑蓝底、信号橙、青色、硬边斜切、警示条、倾斜编号标签、Saira 斜体巨字。
3. **开场从「雷达 + 字标」改为「角色分级检录」**：原画不是背景，是检录对象——`keyvisual.webp` 在底（平静凝视），`mad-dog-boot.webp` 在顶并随进度从上方 reveal（狂笑）。0% 平静 → 约 50% 同一张脸上下性格撕裂 → 100% 完整狂犬主视觉。
4. **开场信息层级**：右侧为大幅原画脸、圆形光学准星与 `OPTICAL LINK // T-95`；左侧为巨型斜体 `TANYA / DEGURECHAFF`、语录、`SKY CASTER / 203RD AERIAL MAGE BATTALION / TYPE 95`；底部为 100% 数字、分段刻度、琥珀 ENTER、状态行。不要压在人物五官上。
5. **开场进度是叙事，不是假加载**：`lab.js` 原有 `pre-enter` 门禁保留（未到 100 禁用、到 100 focus/false）。`prts.js` 仅轮询 `window.__lab.state.progress`，写 `--pre-cut`、pointer 视差；不加第二套进度时钟。
6. **移动端重新排而非裁切**：390×844 下开场主视觉为竖幅裁切、TANYA 字标与 ENTER 完整可见；不保留 v10 的 17vw 字标规则（被 PRTS 规则覆盖）。
7. **首屏保留 v10 的 3D 轨道但去掉轻快粉蓝**：PASS 银白金属渐变 + 橙错位影，LIFE 青色描边，`//02` 琥珀斜块；琥珀斜切按钮；底部 PRTS dock 加 `PRTS //` 标签；首屏末尾加琥珀滚动警示条；轨道与统计之间不压任何浮层。
8. **01 作品 = 纸白图纸**：背景加细格，标题深蓝；筛选由圆胶囊改硬边矩形，active 反白为深色底橙字；卡片硬边切角，保留所有筛选与卷宗逻辑。
9. **02 图谱 = 深蓝战术地图**：保留 Canvas 20 节点与真实关系连线；筛选改硬边圆角/切角，面板顶边琥珀、按钮青色切角；修复伪元素 `PRTS // COORDINATE DATA` 压住 `automoth` 标题：移到顶栏中央 7px。
10. **03 能力 = 五张职业面板**：黑（工具）、深蓝（视觉）、琥珀（界面）、钢蓝（自动化）、绯红（游戏）；保留 19 个可点击条目与 5+4+3+5+2 的真实数量；斜切角 + 各自几何纹样。
11. **04 联系 = 战术接触面板**：以 `field-desk.webp` 作右半暗色原画背景，频道卡改深色硬边 + 各自代码色块（不再是大块粉彩 bento）；GitHub 卡保留大 `@passlife02`、复制按钮与巨型描边 `@`；B 站 UID 411035677 仍在线。
12. **页脚与导航**：保留 v10 的零外链、无追踪边界；页脚变碳黑 + 琥珀/黑斜纹警示带；底 dock 在桌面加 PRTS 标签，移动端隐藏标签以保持一行可点。
13. **真实门禁 bug**：`preload{display:block!important}` 压过原生 `[hidden]` → 添加 `.preload[hidden]{display:none!important}`。随后测试发现曾误加的 `html:not(.skip-pre) .page{opacity:0!important;visibility:hidden!important}` 会让真实进入后页面永远不可见；删除该行，恢复由 `body.is-loading .page` 控制的原有透明度过渡。
14. **验收脚本**：新建 12 项，覆盖静态契约、六频道、脚本预算、角色两层 reveal、100% ENTER、真实点击后页面可见 + audio.currentTime>0、首屏结构、轨道、筛选与卷宗、图谱、五类面板、联系、六宽度、无障碍。`--shots docs/screenshots` 重新生成截图；移除旧 v10 画廊图。
15. **字体与文档**：重建 Noto Sans SC 900 子集（894 字符 / 140,844 B）；重建桌面/移动整页截图；重裁 `og-cover.png` / `og-boot.png`；同步 README / NOTICE / CHANGELOG。

## 验收结果

- `node scripts/verify.mjs`：**ALL PASS 12 checks**。
  - 角色检录：2 层角色原画；`--pre-cut` 从约 84% → 0%；100% READY 后 ENTER 可用；真实点击后 `entered=true`、`#preload` display none、`#page` opacity 1、`bgm.paused=false`、时长 222s。
  - 响应式：1920/1366/1024/768/390/320 全部 `scrollWidth == clientWidth`；390 开场为 `loader390 ok`。
  - 作品筛选计数：7 / 1 / 2 / 2 / 1 / 1；能力 05/04/03/05/02，共 19 个入口；联系 6/6 linked + 微信二维码 + 复制 toast。
- Noto Sans SC 900：894 requested chars，140,844 bytes。
- 生成文件：`docs/screenshots/{preloader,hero,work,folio,atlas,capabilities,contact,mobile-preloader,mobile-hero,mobile-work,mobile-atlas,mobile-capabilities,mobile-contact,tablet-atlas,mobile-320,desktop-full,mobile-full}.png`；已删除 v10 遗留 `art.png`、`art-viewer.png`、`mobile-art.png` 与旧整页截图后重新生成。

## 保留的 v10 基础（未改动契约）

- 唯一数据源 `assets/js/content.js`；v10 的 `lab.js` 仍负责所有交互与音频，`prts.js` 只负责开场揭示层；`art.js` 手写 SVG 封面无外部请求。
- 无框架、无 npm 运行时依赖；全部资源同源。
- 角色画作仍为原创 AI 同人，非官方素材；见 [NOTICE.md](../NOTICE.md)。
