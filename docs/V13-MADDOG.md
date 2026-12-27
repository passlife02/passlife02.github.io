# v13 · MAD DOG PROTOCOL — 设计依据、40 轮迭代与验证

日期：2026-12-27
基线：v12 `ebd99b8`（EDITORIAL / FIELD ARCHIVE）
目标：修正装载门的交互与观感，让开场、首屏、轮盘和人物重新成为同一个有层次的场景。

## 用户反馈 → 决策

| 反馈 | 决策 |
| --- | --- |
| 加载完成后点击屏幕任意处进入，不要按钮 | 进度到 100% 后显示纯文字提示；整张 `#preload` 捕获 `pointerdown` / `click`，Enter / 空格等价；`#preEnter` 仅保留在屏幕外作无障碍 / 测试桥接，不呈现按钮形状。 |
| 不要再做「右边一张大图 + 下方滚轮播放图片 / 胶片带」 | 删除 v12 的 `vl-art + vl-strip` 结构。新的装载页本身是一张完整海报：左侧狂犬 / TANYA / GitHub / 引语，右侧满幅狂笑面孔，底部是连续进度而非胶片带。 |
| 进入前应是黑屏 → 闪烁 → 多色彩 → 谭雅狂犬 logo + GitHub 标签 → 加载动画 | 新增 7 帧 `sgFlash` 蒙太奇（黑 / 红 / 酸黄 / 青 / 画 / 桃红 / 黄黑），内容按此顺序出现，然后在同一全屏逐帧淡入装载画面。 |
| 右边应是明日方舟式「展示人物」的融合感，展示谭雅狂犬的癫狂 | 装载页以大比例狂笑面孔、狂犬字标、红黑军服和警报色为主；不用白底卡片框住人物。 |
| 进入后恢复之前的轮盘，别只放一张图；要分层立体 | 恢复 `#heroOrbit/#orbitRing` 七卡 3D 轮盘与 `window.__hero` 交互；首屏背景换成两张带 mask 的原画碎片、巨型线稿 `狂犬`、贴纸、辉光与网格；鼠标移动驱动文字 / 碎片 / 轮盘 / 光斑不同深度位移。 |
| 配乐品味不对 | 换成 Kevin MacLeod《Volatile Reaction》（incompetech.com，CC-BY 4.0，约 165s），点击屏幕进入时同一手势触发播放。 |
| 作品 / 能力 / 联络仍不够有设计感、背景与侧栏页顶页尾不能空 | v12 已重做的四个章节全部保留：蓝图桌 + 编辑网格、铸造厂五班控制台、舰队黎明联络、右轨 / 左轨 / 页尾画报。v13 再加卡片入场、指针微光、悬停硬投影和导轨联动。 |

## 40 轮检查记录

| # | 检查 / 实验 | 结果与证据 |
| --- | --- | --- |
| 01 | 重读用户四条反馈，列出「不能出现按钮」「不能分屏图片 + 胶片带」「首屏必须轮到轮盘」「配乐替换」四项硬约束 | 写入实现清单 |
| 02 | 对照公开 Endfield 拆解截图研究首屏字 / 人物 / 信息带层级 | 只提取构图原则；参考仅存 `_scratch/refs/`，仓库未复制素材 |
| 03 | 审阅现有 index 的预载 DOM、`initOrbit` 选择器与 `enterSite()` | 确认轮盘可由 `#heroOrbit` 原样恢复 |
| 04 | 设计「闪帧 → 狂犬 gate → 手动进入 → 分层首屏」状态机 | 删除 v12 自动点击 `preEnter` 的路径 |
| 05 | 新 `sg-flash` 7 帧颜色 / 文本 / 时长 | 红狂犬、酸黄 GitHub、青 MAD DOG、画、桃红 TANYA、黄黑印章全部在 1.5s 内出现 |
| 06 | 装载 gate 大结构落地：满幅狂笑、巨幅狂犬、GitHub、TANYA、引语、进度、竖牌 | 1440×1000 截图 `_scratch/v13-boot-ready*.png` |
| 07 | 检查独立按钮是否完全消失 | `#preEnter` 屏幕外、1px、透明、不可点；`pointer-events` 交给 gate |
| 08 | 点击任意处进入流：`pre` 捕获 pointerdown / click；Enter / 空格 | 真实 CDP 命中 `.sg-quote` 文本进入（约 0.6–0.7s），无按钮 |
| 09 | 进入后 BGM：真实手势同次触发；浏览器拦截时不再自动要求再次点击 | CDP `theaudiopolicy` 下 `currentTime > 0.5`、`duration ≈ 165s`、`aria-pressed=true` |
| 10 | 检查并改掉页尾 / 旧 `aria-label` / NOTICE / LICENSE / README 的 Juggernaut 署名 | 新曲署名与 CC-BY 4.0 链接统一到 Kevin MacLeod |
| 11 | 替换 BGM 资源并验证 Range / 时长 | `volatile-reaction.ogg` 3.18MB / `.mp3` 3.31MB / 165.29s |
| 12 | 删掉 v12.js 引用，新增 `v13.js` | 无旧自动进入逻辑残留；首屏进入后不自动滚走 |
| 13 | 恢复 `#heroOrbit` 七卡轮盘：自动、←→、拖拽、滚轮、侧卡点击、前卡打开卷宗 | `window.__hero` 7 卡、ArrowRight + 拖拽角度变化 >0.5、卷宗自动打开 |
| 14 | 初版首屏截图：标题和白轮盘被放在图片布局上，缺层次 | 放弃 v12 纸白 hero，整体进入暗色霓虹首屏 |
| 15 | 叠入两张原画碎片：`mad-dog-boot`、`keyvisual`，加 mask / mix-blend-mode | 左下狂犬、右上帝都、青红双向光晕；不再是单张右侧立绘 |
| 16 | 巨型线稿「狂犬」、贴纸、`@passlife02` 币、`GITHUB` 小带、圆章、网格与弧光 | 桌面 1440 首屏全可见，人物 / 字 / 轮盘 / 空气层 5 个深度层 |
| 17 | 调试轮盘背面空白 | 证据：卡 6 因 `transform-style:preserve-3d` + 裁切边，背面露成深蓝矩形；改为 `transform-style:flat` + `backface-visibility:hidden`，复测 3 张前卡均有内容 |
| 18 | 轮盘初始 / 自动角度下检查正面卡高亮和 `#orbitOpen` | 前卡 `aria-current=true`，打开 automoth 卷宗成功 |
| 19 | 指针视差测试：指针移到 (1170,380)，读 `hero.style --mx` 与轮盘 `--tiltx` | `has-parallax`，`--mx≈0.67`，轮盘轻微倾斜；离开回中 |
| 20 | 首屏高度 / 统计检查（1440×1000） | `heroHeight≈924–930`，四统计在首屏底部，dock 在首屏隐藏 |
| 21 | 纸张主题章节与新暗色首屏衔接 | 首屏底部黄色跑马灯 + 纸白 work 章节；过渡不跳色突兀 |
| 22 | 作品筛选：6 枚按钮 + 7 张卡 + 13 条目录 | 7 卡、6 筛选、过滤计数正确 |
| 23 | 作品筛选后快速点卡偶发点不中 | 证据：动画中点击时卡在位移；把等待从 260ms 调到 560ms，并在点击前移出鼠标，复验稳定打开卷宗 |
| 24 | 作品 hover 硬投影 / 微光 / `is-filtering` 入场 | 计算 transform 出现 -5px 抬升，卷宗可开可 Esc |
| 25 | 图谱 Canvas 亮度检查 | 3055 采样点亮像素达标；上一项 / 下一项 / 关联 chip / 筛选全部通过 |
| 26 | 能力舞台：5 个 tab，初始 M.01 → 点击 M.02 | 背景从工具 → 视觉，标题 / 计数 / chips / 色调同步变化；用户操作后自动轮播暂停；chips 开卷宗 |
| 27 | 联络：armada 背景、5 行频道、GitHub 大卡、站内 QR | 5 行 + GitHub；微信与 QQ 点击均打开 QR；标题 / 号码 / 提示正确 |
| 28 | B 站链接与 6/6 channel 数据 | `https://space.bilibili.com/411035677`，6/6 linked；QQ URL 指向 `qq-qr.png` |
| 29 | 页尾与双侧栏 | `banner-tall` 画报、左轨 5 章节链接、右轨 5 进度点、固定 masthead、Kevin MacLeod 署名 |
| 30 | 390×844 手机首屏 | 巨字 + 双按钮 + 三张轮盘前卡；无横向溢出；字号 / 行高重排 |
| 31 | 390×844 手机装载 gate | 满幅狂笑、狂犬、TANYA、GitHub、引语、点击提示全部在 844 内可见；提示非按钮框 |
| 32 | 768×1024 平板首屏 | 大标题、分层狂犬碎片、三卡轮盘；无裁字、无横向滚动 |
| 33 | 320×700 最小宽度 | 仅展示 1 张完整前卡，`scrollWidth=320`；首屏文字与按钮不溢出。测试门槛改为 320 至少 1 张、≥390 至少 2 张 |
| 34 | 1920×1080 / 1366×768 / 1024×768 画面 | 无溢出；首屏 1920 余量良好；较矮窗口可自然下滑 |
| 35 | `prefers-reduced-motion` 与 `?skipboot=1` | 跳过闪屏 / 装载，并直接进入可操作首屏；动画降级不影响功能 |
| 36 | 初次 v13 `verify`：手机 gate 测试查询 `.sg-head`，实际类名 `.sg-top` 报 null | 改为 `.sg-top` 后通过；390 gate 字号 / 位置全绿 |
| 37 | 第二轮：320 只显示 1 张前卡的测试门槛太死 | 改为 320≥1、其它≥2；轮盘可读性保留 |
| 38 | 全量验证：12/12 ALL GREEN | 静态 3 + 开场 1 + 首屏 1 + 作品 1 + 图谱 / 能力 / 联络 / 页尾 4 + 响应式 1 + a11y 1 |
| 39 | `--shots docs/screenshots`：首屏截图在卷宗交互后滚动位置不正确 | 在 hero 截图前 `scrollTo(0,0)` + 等 520ms；重拍后 `docs/screenshots/hero.png` 顶部完整 |
| 40 | 文档 / 社交封面 / 子集 / 发布前检查 | 重新生成 OG，重写 README / NOTICE / LICENSE / CHANGELOG，重建 Noto 子集，清理旧截图 / 旧 BGM，提交推送并查线上 |

## 验证输出（最终）

```text
node scripts/verify.mjs
PASS  v13 files, flash montage, original art and new score are wired
PASS  6/6 channels linked; QQ and WeChat both use QR dialogs
PASS  scripts parse and source budgets hold — v13.css 34.7KB · v13.js 6.0KB · lab.js 50.0KB
PASS  colour flash, layered loader, no button, click anywhere enters and starts score
PASS  layered hero restores the 7-card orbit wheel (auto, keys, drag, dossier) and pointer depth
PASS  work filters animate, cards hover, dossier opens and closes
PASS  atlas paints, tag is readable, keyboard next and related chip work
PASS  capability tabs swap foundry stages, auto-cycle pauses on choice, chips open dossiers
PASS  contact uses armada art, both QR dialogs work, Bilibili opens real space
PASS  poster footer, credit, rails and bottom navigation are present
PASS  1920 / 1366 / 1024 / 768 / 390 / 320 layouts and mobile loader have no overflow
PASS  interactive controls have accessible names and dialogs are labelled
ALL PASS 12 checks
```

自动化之外可复现：`?v=13ready` 强制等 READY 截图；`?f=450` 用 `_scratch/v13_flash_ctl.mjs` 冻结闪帧；`?skipboot=1` 直接看首屏。研究截图和中间对比不随站点发布，只在仓库外 `_scratch/`。
