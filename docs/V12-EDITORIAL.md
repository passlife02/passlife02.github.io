# v12 · EDITORIAL / FIELD ARCHIVE

2026-12-27 · 设计调研、40 轮检查与修复记录

## 1. 这次为什么整套推翻

v11 的 PRTS 皮肤被用户指出五个具体问题：装载页有显眼的独立 ENTER 按钮；雷达圆盘式的“旋转”很笨；装载只是在切换静态画面而不是有节奏地动；作品 / 能力 / 联络三块仍是圆角卡片阵列、太素、交互反馈弱；页顶、侧栏、页尾几乎空；QQ 不能像微信那样扫码。v12 因此不再给旧框架换颜色，而是重做叙事结构。

## 2. 调研到的做法（可复用）

- [Endfield design teardown](https://yunyueli.github.io/design-teardowns/teardowns/endfield/)：读取了导航、布局、色彩、交互、响应式、动效等章节，并查看公开截图。可复用原则：**先让一张大画占据记忆点，再用纸白 / 墨黑 / 单一信号色拉出编辑层级；辅助控件不要压住主视觉；切章用明确的大节奏而不是让每个组件都软软地动。**
- [明日方舟：终末地官网](https://endfield.hypergryph.com/)：首屏将全身角色原画、环境与巨型标题分列；顶栏极薄，底部是信息 / 下载坞；对比来自字重、描边、错位和留白，不来自大量阴影圆角。
- [明日方舟官网](https://ak.hypergryph.com/) 与 [星穹铁道官网](https://sr.mihoyo.com/)：章节可在一屏内完成一个动作；全幅背景图、大标题、少量信息块；交互按钮要有明显形态变化与焦点态。
- [YHMX](https://github.com/hhikr/YHMX) / endfield-ui-skill 等公开前端实验：保留“巨型英文字 + 极小 mono 标签”的尺度反差；字体 Saira 与 OFL 许可保留。学习结构与字体，不复制代码或素材。
- 公开参考截图与视频帧只放入仓库外 `_scratch/refs/`；成站只使用原创 AI 图、手写 SVG 和代码。

## 3. 最终设计（一句话）

**纸白 / 墨黑 / 酸黄 + 亮粉套印的工业编辑海报，五个章节五种构图、五张新原画，外加双侧栏、贴顶信息带和海报页尾。** 不是把旧卡片刷亮，而是让首屏成为一张海报、作品成为一张蓝图工坊、能力成为一台铸造厂控制台、联络成为一张舰队黎明长图、页尾成为第二张海报。

## 4. 40 轮检查与修复（真实顺序）

> 以下为 v12 从调研到上线的逐轮检查；每轮都先看真实 1440×1000 / 390×844 截图或真实交互结果，再决定下一步。所有轮次通过后才把结果交给用户复检。

| # | 检查 / 改动 | 结果 |
| --- | --- | --- |
| 01 | 读完 Endfield teardown 的导航、布局、色彩、动效等页面并看 01-home-hero 等截图 | 确定放弃 PRTS 卡片皮，转为纸白编辑海报；记录“大画 + 巨型字 + 侧栏 + 底栏”的层级 |
| 02 | 决定 5 张新原创图的需求清单 | sky-duel（首屏/载入）、foundry（能力）、blueprint-desk（作品）、banner-tall（侧栏/页尾）、armada（联络） |
| 03 | 生成 `sky-duel.webp` 全身悬浮施法图 | 全身完整、法阵与飞艇都在；用作首屏与装载页主角 |
| 04 | 生成 `foundry.webp` 铸造厂背景 | 左暗右亮、玻璃培养舱有纵深；可用于能力舞台左文右图 |
| 05 | 生成 `blueprint-desk.webp` 蓝图桌面 | 右半实物渐隐入纸底，左侧留白够放巨型标题 |
| 06 | 生成 `banner-tall.webp` 竖幅版画 | 红黄黑墨迹对比强，竖栏与页尾卡均能裁切 |
| 07 | 生成 `armada.webp` 晨曦飞艇舰队 | 右侧晨光、左侧红幡与阳台，与联络大卡互补 |
| 08 | 裁出 `qq-qr.png`（934×934），与 `wechat-qr.png` 同宽 | 两张名片只保留码体；QQ 对话框后续验证显示正确标题与号码 |
| 09 | 检查缺失 `--f-disp/--f-sans` 导致 `.hero-claim` 只有 15px | 在 `body.v12` 补变量；重测 claim 40px、PASS 175.68px |
| 10 | 顶栏 padding 56/78 让品牌与声音按钮被切 | 改为 82 / 52，≤1259 为 28，≤760 为 16；截图确认不被切 |
| 11 | 1140px 蛋白石形色块过浅发灰 | 改为 150px 宽竖向酸黄色块，left 36%，高 450；小屏隐藏 |
| 12 | 首屏统计超出 1000 高 | 收紧 hero 上下 padding、统计内边距；1440×1000 完整显示四统计 |
| 13 | 首屏底部 dock 挡住统计及画面 | `vhero-in-view` 时隐藏 dock；离开首屏滚动后恢复 |
| 14 | 隐藏 Canvas 造成装载页在 57% 停住 | 控制台抓到 `IndexSizeError: radius provided (-0.0191836) is negative`；给 `drawPre` 加可见宽度判断 |
| 15 | 验证装载自动进入 | `v12_curve.js`: 27→45→63→80→97→100；ready~2.27s，entered~2.9s，pre hidden~3.5s；无可见按钮 |
| 16 | 检查隐藏 `#preEnter` 是否仍可 tab | CSS 移到屏幕外 left:-9999px、1×1、opacity 0、pointer-events none；测试确认不进入可见按钮集合 |
| 17 | 首次手势起播 | 无手势时 BGM 暂停；点击首屏 eyebrow 后 `currentTime>0`、时长约 222s、`aria-pressed=true` |
| 18 | 发现 `overflow-x:hidden` 破坏 sticky masthead | 改 `overflow-x:clip`；截图确认滚动到 work/atlas/contact 时纸白顶栏仍贴顶 |
| 19 | 联系背景仍是旧 field-desk | v11 !important 规则冲突；v12 同级规则加 `!important` 指向 armada.webp，截图确认舰队与晨曦 |
| 20 | 作品 H2 出现“法。”孤字一行 | 显示 `.m-br` 让桌面 / 小屏都是“七个项目，/ 七种做法。”两行；重拍确认 |
| 21 | 图谱提示标签是黑底黑字 | `.atlas-tag` 字色调成 `#f2f6f1`；重测 tagColor rgb(242,246,241) 且 3052 采样点 |
| 22 | 作品区实际 hover 验证 | 真 CDP pointer 移动第一卡：transform 出现 -5px / -5px 且阴影变化；筛选计数 7/1/2/2/1/1 |
| 23 | 卷宗 dialog 在 v12 纸张主题下 | 打开 automoth、文字/标签/按钮可读，Esc 关闭并恢复焦点；截图留档 |
| 24 | 能力区初始状态 | 5 tabs、M.01 工具与算法、5 chips、foundry 背景、tone=0，截图完整 |
| 25 | 能力切到 M.02 视觉与生成 | 标题、4 chips、tone=1、背景色相变化、位置 02/05；截图 capabilities-alt.png 确认舞台换色 |
| 26 | 能力自动轮播与手动接管 | 初始 4s 自动；点击 tab 后计时器停止，方向键可切换，`.vcap-chip` 打开卷宗并 Esc 关闭 |
| 27 | 微信 QR | 点击微信行：dialog open，src=wechat-qr.png、标题包含微信、含号码 YF13282189190；Esc 关闭 |
| 28 | QQ QR | 点击 QQ 行：src=qq-qr.png、标题“QQ 扫码添加”、含 QQ 号 3621375063 与“打开 QQ 扫一扫”；截图 contact-qq.png |
| 29 | 联络行统一性 | 5 条等宽频道行（微信/QQ/抖音/B站/本站）+ GitHub 大卡 = 6 频道；微信与 QQ 操作完全同类；B 站 href 指向 space.bilibili.com/411035677 |
| 30 | 复制代号反馈 | 点击复制按钮出现 toast；headless 下剪贴板权限不影响按钮状态测试 |
| 31 | 页尾与双边栏 | footer 画报 banner-tall 已解码；左侧栏 ::before 背景图包含 banner-tall；5 颗右侧节点；贴底有返回顶部链接 |
| 32 | 底部导航显隐 | 首屏隐藏；work/atlas/contact 可见；滚到 footer 仍可操作；滚动章节时左右轨当前项同步 |
| 33 | 1920×1080 | 无横向溢出；首屏内容居中、标题与画作两侧不挤压；左右栏不覆盖容器文字 |
| 34 | 1366×768 | 无横向溢出；首屏 CTA、画作可见；统计自然滚动查看；顶栏、底栏不互压 |
| 35 | 1024×768 / 768×1024 | 无溢出；768 顶栏隐藏章节目录、保留品牌与声音按钮；hero 两列仍成立；按钮与画作无重叠 |
| 36 | 390×844 手机 | 无溢出；装载页标题/画/进度完整；首屏标题、宣言、双按钮、原画依次排布；dock 底栏 5 项等宽 |
| 37 | 320×568 / 700 | 无溢出；首屏 46→48px 两级标题不截断；所有文字保留；dock 5 项仍可点 |
| 38 | 手机各章节 | work 单列、cap 单列控制台、contact 双列小卡、footer 竖排；均无横向滚动；截图保留 mobile-*.png |
| 39 | 真实浏览器键盘 / 可访问性 | 装载页无可见 ENTER；所有可见 button/link 有 innerText 或 aria-label；5 个 tab 有 aria-selected；dialog 有 aria-label；未捕获异常=0 |
| 40 | 最终回归与上线前锁版 | Noto 900 按新文案重建；`node scripts/verify.mjs --shots docs/screenshots` → **12/12 ALL GREEN**；清理 v11 旧截图；README/NOTICE/CHANGELOG/OG 同步；准备提交并验证线上 |

## 5. 当前验收摘要

- 最后本地运行：`node scripts/verify.mjs --shots docs/screenshots`，输出 **ALL PASS 12 checks**。
- 截图：`docs/screenshots/preloader.png`、`hero.png`、`work.png`、`folio.png`、`atlas.png`、`capabilities.png`、`capabilities-alt.png`、`contact.png`、`contact-qq.png`、`footer.png`、`mobile-preloader.png`、`mobile-hero.png`、`mobile-work.png`、`mobile-atlas.png`、`mobile-capabilities.png`、`mobile-contact.png`、`mobile-footer.png`、`mobile-320.png`、`tablet-hero.png`、`tablet-atlas.png`、`desktop-full.png`、`mobile-full.png`。
- 关键预算：`assets/css/v12.css` ≈ 65.8 KB，`assets/js/v12.js` ≈ 5.2 KB，`assets/js/lab.js` ≈ 50.0 KB；全部无压缩依赖、无外部请求。
- 局限：真实设备（iOS Safari 的 100svh、低端 Android 帧率）仍需人工确认；当前自动化以桌面 Chromium CDP 的 390/320 移动视口模拟为准，不把它冒充实机验收。音频内容为第三方 CC-BY 授权曲目，非本站原创；AI 画作为原创同人生成，不代表官方。

## 6. 上线后核对

上线后请以真实地址打开 <https://passlife02.github.io/>：应看到 v12 自动装载页，3 秒内自动进入无 ENTER；首屏、作品蓝图、能力铸造厂、联络舰队与页尾海报均与上述截图一致。若部署刚推送，等待 GitHub Pages 完成后再刷新（可加 `?v=12` 绕缓存）。
