# V15 — PRTS × MAD DOG：先做功课，再把谭雅做回主角

日期：2026-12-27。状态：**本地工作树，按作者要求不提交、不推送**；公开站点仍是 v14。

## 为什么推倒重来

v14 的开场是几何彩虹狼头和程序仪表，用户指出「只有线条 logo，没有谭雅特征」。回看 v12–v14，问题不是做得不够多，而是**风格源混了**：

- v12 的酸黄 + 切角按钮 + 胶囊 + 彩色 bento，是《终末地》的语言；
- v13 的巨型多色叠印字 + 彩虹封套，是泛用潮流海报；
- v14 的彩虹狼头，与谭雅、与 PRTS 都没有关系。

## 调研：GitHub 上公开的设计技能

| 仓库 | 许可 / 性质 | 我们实际采用的规则 |
| --- | --- | --- |
| [YoruSakura/ArknightsDesignSkill](https://github.com/YoruSakura/ArknightsDesignSkill) | MIT；PRTS 与终末地两套独立系统 | PRTS 本家 = 黑 / 白 / 灰 + 冰青 `#18D1FF`（暗）、游戏蓝 `#0098DC`（亮）；黄 `#FFD800` 只做计数 / 星标；黄黑安全条只做危险状态；**直角**、1px 建筑结构线、4px 实心块、巨字出血、黑顶栏与黑页尾、开放留白、180–340ms 硬切。无 45° 切角、无柔光、无 bounce。 |
| [yiyixiaoovo/visual-style-skills](https://github.com/yiyixiaoovo/visual-style-skills) | `arknights-design` 规则集 | 一页一套主色、封缄红只做印章、display 紧字距 / meta 宽字距、留白至少三成、图片必须做过处理不能直接贴原图、三种动效（显影 / 打字 / 绘制）。明确拉黑：紫蓝渐变、玻璃拟态、圆卡、柔影、霓虹光晕、彩虹多色。 |
| [hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) | 329★，**终末地**非 PRTS | 证实 v12 的酸黄切角是终末地标签，不能混进「明日方舟 × 谭雅」。本轮停止继续加它。 |
| [akseolabs-seo/cinematic-ui](https://github.com/akseolabs-seo/cinematic-ui) | MIT；电影感 UI 流程 | 一条核心规则、一个强对比；先故事板再实现；成图后做反 AI 扫描：不要处处包胶囊、标签、发光、均匀卡片墙。 |
| [oktayyavuz/ghostless](https://github.com/oktayyavuz/ghostless) | MIT；反 AI 套路 | 拒绝默认紫蓝极光、渐变标题、每个 section 都先来一行宽字距眉题、巨字当唯一创意、全员同款淡入 / 悬浮上抬、装饰性 CPU/GPU 假 HUD。先做主体档案，再定版面。 |

> 只采用公开方法论和规则，不复制它们的代码、图像或字体资产。

## 本轮真正的设计决定

1. **主语是谭雅，不是符号。** 开场六个硬切帧为：黑场蓝图 → 狂犬原画 + TANYA → 红底「狂犬 / MAD DOG」→ 蓝底 `@passlife02` → 满幅狂犬 → 青底封缄「狂犬」。紧接 PRTS 档案加载页：真实 `mad-dog-boot.webp` 占右六成，左边超大「狂犬」、青底 `MAD DOG`、TANYA DEGURECHAFF、封缄红引语、SKY CASTER / 203RD AERIAL MAGE BATTALION / TYPE 95。没有狼头、雷达、圆环、ENTER 按钮。
2. **配色收束。** 删除彩虹渐变与酸黄装饰。主色：炭黑 `#070b0f`、白 `#f3f5f4`、冰青 `#18D1FF`；封缄红 `#d7263d` 只做「狂犬」和印章；旧暖色仅存在于图像与极少量警示条。
3. **点屏进入不是按钮。** 到达 100% 且文字可读后，出现 `点击任意处接入 / CLICK ANYWHERE TO ESTABLISH LINK`；整屏任意点击、触屏、Enter、空格进入。不显示按钮、不显示边框。进入的同一真实手势起播 Ephemera（Scott Buckley, CC-BY 4.0）。
4. **首屏融入而非拼贴。** `sky-duel.webp` 全幅铺底（去饱和、压暗、左 / 下 / 上三层遮罩），上层是冰青轨道环、封缄红「狂犬」、巨型 `PASS / LIFE //02`、`@passlife02` 标签与真正的 7 卡 3D 轮盘；可拖拽、方向键、滚轮、点侧卡 / 前卡；背景与环随指针错位。右侧不再是独立照片框 + 数据条。
5. **其余章节回到同一套 PRTS 语法。** 首屏以上 black masthead + 直角青块、左轨黑底暗插画 + 直角序号、右轨进度点、黑底方形 dock。作品保留白纸与蓝图底、黑 / 蓝两行巨字、粗边硬影卡片；图谱是冷黑 + 冰青选中 / 关联；能力保留可切换的「五档 + 铸造厂大屏」，修成 330px 导航 + 544px 舞台、方角黑青列表；联系保留舰群，每条渠道统一为黑底青线方块，hover 整块冰青，微信 / QQ 都开站内二维码；页尾黑底巨字 + 竖版版画 + 黑青 marquee。

## 改动文件

- 新增：`assets/css/v15.css`（PRTS token、boot15、首屏、各章节覆盖）、`assets/js/v15.js`（六帧控制 / 六边形进度 / 任意处点击 / 首屏图与视差 / 菜单锁）、`docs/V15-PRTS.md`。
- 修改：`index.html`（引用 v15、`#boot15` 语义结构）、`scripts/verify.mjs`（v15 断言）、`README.md`、`NOTICE.md`、`CHANGELOG.md`、截图与 OG。
- 旧主题文件 `v12.css/v13.css/v14.css` 继续作为基础与兼容层加载（v15.css 最后加载）；旧脚本只保留 `v15.js`，v14.js 已从页面移除。
- 配乐继续使用 Ephemera（ogg + mp3），无新增音频依赖；Noto Sans SC 900 子集重建为 872 字符 / 137,632 B。
- **未 commit / 未 push**；上一提交 `b9e8959`（v14）及线上页面未改。

## 40 轮检查 / 修正记录（合并同类）

| 轮次 | 发现 → 动作 |
| --- | --- |
| 01–04 | 读取 PRTS / 反 AI 技能；对比 v12–v14 颜色、圆角、切角、多色叠印；确定「停用终末地酸黄 + 彩虹狼头」。 |
| 05–08 | 起草 v15：boot15 闪切、加载页、首屏全幅背景 + 轮盘；写 v15.css / v15.js。 |
| 09–12 | 首屏截图：图像被遮罩压黑 → 降低左侧不透明度、增强背景；保留巨字可读；发现旧统计选择器是 `.hstat`，不是 `.stat`。 |
| 13–16 | 补齐 `.vcap-box/.vcap-tabs/.channel` 的真实类名，改为 `.cap-bento/.vcap-nav/.chan`；频道 hover 与 QR 页面验证。 |
| 17–20 | 移动端：隐藏双轨与 dock 于首屏；收紧标题；加载页 `.b15-art` 高度 45%；确保无横向溢出（390 / 320）。 |
| 21–24 | 加载状态：等 `window.__lab.state.ready` 后再把 `boot15` 置 ready；进度 0–100 与真实就绪同步；`v15_wait` 实测 ready≈2.4s，无按钮。 |
| 25–28 | 首屏暗角不足 → 重写 before 三层渐变；`.h13-stats` 标签提亮；header 为左侧轨道留 60px 右内边距。 |
| 29–32 | 能力导航沿用旧色 → `--vc` 统一冰青、列表序号块改青底、去掉酸黄条纹；舞台 544px，五项不再被 foot 遮挡。 |
| 33–35 | 联系 `.chan` 旧切角 / 三色左条 → 方形黑底青边，hover 冰青实底；复制按钮、GitHub 大卡、二维码弹窗复查。 |
| 36–38 | 检查动态贴地：sticky masthead 不遮 section 页眉；footer 巨字不溢出；`prefers-reduced-motion` 直接跳过 boot；skipboot 调试路径仍可用。 |
| 39–40 | 修测试选择器（6 帧、`.b15-art i`、`img.v15-hero-art`）；`node scripts/verify.mjs` 全部 **12/12 PASS**；更新截图、OG、字体子集与文档。 |

## 验收

- 本地：`node scripts/verify.mjs --shots docs/screenshots` → **ALL PASS 12 checks**。
- 桌面 1440×1000 / 1920×1080 / 1366×768 / 1024；平板 768×1024；手机 390×844 / 320×700：无横向溢出，加载页可点屏进入，首屏轮盘可操作。
- 实际手感：整屏点击后同一手势播放 Ephemera（`soundBtn.is-on`）；轮盘自动旋转、方向键和拖拽可切换前卡，点前卡 / 调阅打开案卷；能力 5 个方向可切换并暂停自动轮播；微信 / QQ QR 均可打开。
- 没有提交，没有推送；本地预览地址：`http://127.0.0.1:8765/`。
