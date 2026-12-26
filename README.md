<div align="center">

<img src="docs/screenshots/hero.png" alt="PASSLIFE // 02 — TANYA · 特别干员终端：黑金战术终端、六星干员谭雅与右侧官方角色视觉" width="100%">

# PASSLIFE // 02 — TANYA · 特别干员终端

**RESPECT THE ARKNIGHTS. BORROW THE DEVIL.**
`独立开发者 · 创意工程师` 的非商业同人作战终端。

明日方舟式的干员档案 / 六星稀有度 / 3D 作战记录卡组 / 神经网络 / PRTS 外链部署页，<br>
加上《谭雅战记》官方角色视觉与谭雅·冯·德古雷查夫特别干员档案。

[**在线访问 →**](https://passlife02.github.io/) · [GitHub @passlife02](https://github.com/passlife02)

![HTML](https://img.shields.io/badge/HTML-CSS-JS-080b0f?style=flat-square&labelColor=ffc63d)
![Dependencies](https://img.shields.io/badge/runtime_deps-0-ff5226?style=flat-square&labelColor=080b0f)
![Checks](https://img.shields.io/badge/verify-38_passed-69e6ff?style=flat-square&labelColor=080b0f)
![License](https://img.shields.io/badge/code-MIT-ffc63d?style=flat-square&labelColor=080b0f)

</div>

## v5：从页面框架彻底换成「干员终端」

**不是继续往旧版上叠 CSS。** v4 的 `ashfront.css / ashfront.js / warroom.js / citadel.svg`、旧字体半成品和旧截图已经全部从当前代码树删除，只在 git 历史中保留。现在入口 `index.html` 只加载：

```text
index.html → assets/css/ark.css
           → assets/js/content.js → art.js → ark.js
           → assets/fonts/ + assets/img/tanya-*.png / tanya-main.webp
```

- **加载页就是谭雅，不再是一张自绘剪影。** 首次载入先看到《谭雅战记》官方主视觉近景（军帽、金发、冰蓝瞳孔、红宝石吊坠）：全屏 `TANYA DEGURECHAFF` 六星干员检录页，0 → 100% 的真实扫描、五段状态文案、进度条、扫描线和 “ACCESS GRANTED” 闪光，再切入终端。可以 Enter / 点击 `SKIP` / Esc 跳过，`?skipboot=1` 或减少动态效果会直接进站。
- **点击外链或在线 Demo 都有独立的 Arknights 式加载页。** 点任何项目链接（源码、在线 Demo、官方角色页、GitHub）不会直接跳走，**包括部署后与主页同域的 `/automoth/`、`/kotoba/` 在线体验**：先拉下全屏 **PRTS // EXTERNAL LINK GATE** —— `DEPLOYING LINK` 巨型字、目标代号（如 `AUTOMOTH` / `KOTOBA`）、斜切橙金战术色块、0 → 100% 路线验证进度、`VERIFYING DESTINATION / ENCRYPTING ROUTE TOKEN / ACCESS GRANTED` 状态轮转；完成后才在新标签打开，可 `取消 CANCEL` 或 Esc 中止。页内章节锚点不受影响。验证脚本会真实点击并断言 `window.open` 的 URL、焦点归还，以及同源在线 Demo 也会过闸门。
- **《明日方舟》是主视觉语法；《谭雅战记》是实际角色素材。** 方舟侧的干员六星条、职业标签、数值条、档案页、3D 封面流、神经拓扑、工业切角与巨型编号全部是主结构；谭雅侧的官方角色全身、四个官方表情、主视觉立绘与署名直接进入「特别干员」章节，而不是画一座哥特教堂去猜氛围。

## 六个章节

1. **00 中枢 · `#home`**
   - 巨型 `PASS LIFE // 02` 与灰白红影刷字 + 金色 02；深黑工业网格、青金斜切几何、背景战术圆环与扫描线。
   - 右侧是官方谭雅主视觉卡：金色超大数字 `02`、六颗星、`GUEST OPERATOR 00`、`CLASS // 航空魔导士 SKY CASTER`、`203` 航空魔导士队徽章、音频标签；卡片随指针做 3D 倾斜。
   - 下方 `20 公开作品 / 05 编程语言 / 19 年内提交 / 2024 开始构建`；首屏与全页共用《谭雅战记》官方素材署名。

2. **01 特别干员 · `#operator`**
   - 以「干员档案」方式介绍谭雅而非重复个人简历：左侧 6 星稀有度 + **官方全身立绘**（`tanya-full.png`）+ 巨大竖排 `TANYA` 水印 + 金环轨道；下方 **官方四表情矩阵**（冷静 / 侧脸 / 惊愕 / 狞笑，均为官方角色页表情原图裁切）。
   - 右侧：青色 `CLASS // 航空魔导士 · SKY CASTER`、`TANYA DEGURECHAFF` / `ターニャ・デグレチャフ` / `THE DEVIL OF THE RHINE`、角色介绍、原创引文“我不是在战斗，我是在计算生存的最优解。”、五条能力条（机动性 S、火力 S、战术 S、生存 A、协同 B）、`检阅作战记录` 与 `官方角色页`。
   - 下方是策展人 PASS LIFE 02 与个人说明。谭雅素材旁明确标注官方来源与非商业同人边界，不冒充官方联动。

3. **02 作战记录 · `#records`**
   - 七件主打作品变成一组可转动的 **3D 纵深卡组**：当前卡最大、两侧卡缩小、旋转并后退，前后卡虚化。支持 `PREV / NEXT`、四个方向键、Home / End、指针拖拽与手机横滑；点击当前卡或 `打开完整档案` 进入详情。
   - 左侧是巨大序号 `01 / 07`、中文题名、斜体式金句、任务简报、技术栈和 `在线体验 / 打开完整档案`；每件作品仍使用其专属原创 SVG 数据图（自动机、棱晶环、竞技场、曲线、辞书、网关、时间轴）。
   - 下方黑色档案寄存器列出其余 13 个公开仓库（A.08–A.20），每行可打开通用档案弹层并直达源码。
   - 弹层是 **深色图版 + 米白纸面档案** 的双栏卷宗：深色原画 + 大号水印、A11Y 对话框、焦点圈定、Esc / 遮罩 / 关闭按钮、背景 `inert`、焦点归还。档案仓库（如 `clipchef`、`skbjy`）也共用此弹层。

4. **03 技术智网 · `#neural`**
   - 20 个仓库不是表格，而是一张 Canvas 神经拓扑图：七个主战作品在内环、十三个档案节点在外环，金色连线构成技术网络，每个节点有编号、脉冲与悬停 / 聚焦标签；持续有扫描波与星屑漂移。
   - 右侧深色电报面板实时显示选中节点的编号、类别、中文题名、简介、技术栈、语言、类型和索引；`PREV / NEXT`、方向键及点击节点都可切换，可 `打开完整档案` 或 `源码仓库`。当前节点用金色准星与连线高亮。
   - 20 个节点与 7 个精选、13 个档案一一对应；数据改动后拓扑自动重算。

5. **04 能力模块 · `#modules`**
   - 从深黑「作战区」突然切入米白「纸质档案区」，巨型 `CAPABILITY` 水印、黑金编号与 19 项作品统计。
   - 五个模块：工具与算法 05、视觉与生成 04、界面与产品 03、自动化与系统 05、游戏与实验 02；每项附作品小标签，分类不靠虚构熟练度百分比。
   - 大号数字 `19` 使用黑色粗斜体与金色错位叠影，配条形码、瞄准镜和引文“工具是兵器，审美是阵地。”

6. **05 联络终端 · `#contact`**
   - 纸白底、巨幅斜切朱红块、橙金高亮标题“有想法，就把它投递出去。”与超大 GitHub 入口 `@passlife02`；`复制代号` 真实写入剪贴板并给出 Toast 反馈（无权限时给出明确失败说明）。
   - **6 格频道矩阵**：GitHub 与本站为真实外链；微信 / QQ / 抖音 / 哔哩哔哩在公开检索中未找到可核验的 passlife02 账号，继续如实显示为不可点击的斜纹「待绑定」卡。编辑 `content.js` 的 `channels`、填入真实 `url` 并把 `state` 改为 `'linked'` 即可点亮，不编造二维码或 ID。
   - 页脚含官方谭雅素材版权署名：**© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**，仅作个人非商业同人展示；其余界面、图形与代码为原创。

## 界面

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/boot.png" alt="谭雅全屏加载页：TANYA DEGURECHAFF 六星干员检录，21% 扫描进度"></td>
    <td width="50%"><img src="docs/screenshots/link-veil.png" alt="外链离场加载页：PRTS EXTERNAL LINK GATE，DEPLOYING LINK 巨型字与橙金色块"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/operator.png" alt="特别干员档案：官方谭雅全身立绘、六星、四表情矩阵与五条能力条"></td>
    <td><img src="docs/screenshots/records.png" alt="3D 作战记录卡组：七件主打作品、纵深封面流与当前作品卷宗"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/modal.png" alt="作品弹层：深色原创图版 + 米白档案纸面"></td>
    <td><img src="docs/screenshots/mobile-hero.png" alt="390px 手机端首屏：PASS LIFE // 02 与谭雅主视觉卡" width="390"></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/mobile-menu.png" alt="手机全屏干员菜单"></td>
    <td><img src="docs/screenshots/mobile-modal.png" alt="手机全屏档案弹层" width="390"></td>
  </tr>
</table>

更多截图：[首屏 hero](docs/screenshots/hero.png) · [桌面整页](docs/screenshots/desktop-full.png) · [手机整页](docs/screenshots/mobile-full.png)

## 设计语言：ARKNIGHTS-FIRST / TANYA AS THE GUEST OPERATOR

| 维度 | 做法 |
| --- | --- |
| 底色 | 深空黑 `#050607`、铁板 `#0c1218`、米白 `#eeece4`、象牙 `#d9d5c9`；信号金 `#ffc63d`、琥珀 `#ff9a1f`、朱橙 `#ff5226`、火红 `#e73722`、冷青 `#69e6ff`。深色段落承担干员 / 卡组 / 神经拓扑，浅色段落承担能力 / 联络 / 文本阅读，形成节奏反差 |
| 字体 | **Barlow Condensed** 500/600/700/800 承担巨型英文标题、数字、卡组序号；**Saira** 可变承担品牌与正文粗体；**JetBrains Mono** 400/500/700 承担编号、HUD、档案标签；**Noto Sans SC 900** 站点字符子集承担中文巨型标题（当前重建结果 144,892 字节，可用 `node scripts/subset-fonts.mjs` 重新生成）。共 **9 个活动字体面、约 360 KB**，全部自托管、SIL OFL 1.1 |
| 排版 | 巨型切角数字 / 中文黑体标题压住金色斜块；黑底白字与纸白黑字交替；大量 45° 斜切、斜纹、角标、校准十字、警示带、大号幽灵词（OPERATOR / RECORDS / NEURAL / CAPABILITY / SIGNAL）营造层次；每屏只给一个视觉中心 |
| 图形 | 谭雅官方主视觉 / 全身 / 四表情为真实位图；你的 GitHub identicon 作为策展人头像；其余全部为手写 CSS/SVG/Canvas：七件作品数据图（仍复用 `art.js` 并重新配色）、神经拓扑、扫描线、星屑、噪点、进度条 |
| 3D 与动效 | 封面流卡组 `perspective + rotateY + translateZ + scale`；首屏指针驱动 `rotateX/rotateY` 视差；开机 TANYA 扫描、外链 PRTS 部署页、滚动揭示、鼠标金尘、卡片悬停抬升、导航激活条与滚动进度、Canvas 神经节点持续脉冲；`prefers-reduced-motion` 下全部降级 |
| 响应式 | 1440 / 1920 桌面、1024 / 768 平板、390 / 375 / 360 / 320 手机：卡组在手机变可横滑封面流，神经拓扑与档案面板上下堆叠，干员档案变单列，导航变全屏编号战术菜单，弹层全屏纸面；**所有宽度均无横向溢出** |

## 字体与授权

全部字体由 `assets/fonts/fonts.css` 本地加载，运行时不请求 Google Fonts 或任何外部 CDN。字体文件与许可文本位于 `assets/fonts/`：

| 字体 | 字重 / 文件 | 许可 |
| --- | --- | --- |
| Barlow Condensed | 500 / 600 / 700 / 800，`barlow-condensed-*.woff2` | SIL OFL 1.1 — `OFL-barlow-condensed.txt` |
| Saira | 可变 `wght 400–800, wdth 100–125%`，`saira-var.woff2` | SIL OFL 1.1 — `Saira-OFL.txt`（沿用自 hhikr/endfield-ui-skill 的 OFL 字体文件） |
| JetBrains Mono | 400 / 500 / 700，`jetbrains-mono-*.woff2` | SIL OFL 1.1 — `OFL.txt` |
| Noto Sans SC | 900，站点字符子集 `noto-sans-sc-900.woff2` | SIL OFL 1.1 — `OFL.txt` |

**重建中文子集**（只影响构建，不是运行时依赖）：

```bash
python -m pip install fonttools brotli
node scripts/subset-fonts.mjs
```

`subset-fonts.mjs` 从 `index.html`、`content.js`、`art.js`、`ark.js` 收集所有字符并写入 `scripts/noto-sans-sc-900.chars.txt`；下载官方 `NotoSansSC[wght].ttf` 到系统临时目录，实例化 `wght=900` 后子集化到 `assets/fonts/noto-sans-sc-900.woff2`。如果修改中文大标题文案，请重建并提交新子集。

## 本地体验

```powershell
# 推荐：任意静态服务器（字体、剪贴板与线上行为一致）
python -m http.server 8765
# 打开 http://127.0.0.1:8765/

# 直接打开 index.html 也能浏览；无 ES Module、无 fetch、无 npm install、无构建
```

- 重新看开机：`/?boot=1` 或清缓存刷新；跳过开机：`/?skipboot=1`，或 `prefers-reduced-motion: reduce` 自动跳过。
- 外链部署页：直接点击任何外链；`取消 CANCEL` / Esc 中止，完成后在新标签打开。
- 无追踪、无第三方运行时请求、无 Cookie、无音频外链；环境声场由 WebAudio 程序合成（默认关闭）。

## 自动验收

```bash
node scripts/verify.mjs                          # 38 项核心断言
node scripts/verify.mjs --shots docs/screenshots # 同时刷新全部文档截图
```

最近结果：**38 / 38 checks passed — ALL GREEN**。`verify.mjs` 零依赖，启动临时静态服务器与独立无头 Chrome，通过 Chrome DevTools Protocol 真实操作页面：

| 分组 | 覆盖 |
| --- | --- |
| 静态与内容 | 全部 v5 本地资源 200；v4 及更早文件已清除；7 精选 + 13 档案 = 20 仓库数据；4 统计、4 表情、5 能力条、5 模块、6 频道、9 字体面；JS 语法；官方 Tanya 署名与非商业边界文本 |
| 开机 gate | 全屏谭雅加载页真实展示、图片解码、Tanya 身份文字、进度推进（不只 grep）、`SKIP` 后解除 inert 与 hidden、`?skipboot=1` 直接进入、减少动态效果自动跳过 |
| 首屏与干员 | 桌面 1440×1000 两栏、标题 / 官方图 / 金块 / 统计；`#operator` 两栏、全身立绘、四表情、五条能力条；手机单列、姓名不被 203 徽章遮挡 |
| 滚动揭示 | 真实滚动全页，35/35 `[data-reveal]` 全部激活；无横向溢出 |
| 3D 卡组 | 7 张卡均存在；`next/prev`、←/→、拖拽、手机滑动都切换活动卡；档案标题与序号同步；封面流卡片可打开档案 |
| 外链部署页 | 点击 `在线体验` 出现 `#linkVeil`、进度递增、目标 `AUTOMOTH`、背景 `inert`、焦点进入；完成后 stub 的 `window.open` 收到正确 URL 并解锁页面；Esc 取消不触发 `window.open` 且焦点归还；再注入同源 `/automoth/` 探针，确认同样过闸门、取消不打开 |
| 卷宗弹层 | 打开后 `role=dialog`、`aria-modal`、`aria-labelledby`、背景 `inert`、焦点圈定、Tab 循环、Esc / 遮罩 / 按钮关闭、源码/体验链接正确；档案仓库 `clipchef` 走通用档案图与源码；焦点归还 |
| 神经拓扑 | 20 节点完整、画布存在、点击 / 上一项 / 下一项 / End 切换活动节点并更新面板、打开档案弹层；`#neural` 面板为当前节点 |
| 模块与联络 | 五个模块计数 5+4+3+5+2=19；6 个频道 2 个已连接 + 4 个待绑定不可点；复制按钮有成功或说明 Toast；WebAudio 声场按钮 `aria-pressed` 切换；桌面视差响应并离开复位 |
| 响应式 | 320×700、360×780、390×844、768×1024、1024×768、1440×1000、1920×1080 全宽度无横向溢出，9 个关键区块完整；手机菜单焦点圈定 / Esc / 归还、随滚动高亮、卡组滑动、弹层可滚动且关闭；频道说明在手机是一整段 |
| 运行时卫生 | 0 未捕获异常、0 console error、0 失败请求、0 第三方运行时请求；减少动态效果下全部可读可用；截图模式刷新桌面/手机/弹窗/菜单/外链页 |

> `verify.mjs` 启动独立的临时 Chrome profile，不接触日常浏览器；`--shots` 会覆盖 `docs/screenshots/` 同名文件。`_scratch/` 不属于仓库。

## 项目结构

```text
passlife02.github.io/
├─ index.html                         # v5 唯一入口：boot、六章、弹层、菜单、PRTS 外链部署页
├─ assets/
│  ├─ css/ark.css                     # ★ v5 全新视觉系统（深黑 / 金 / 青 / 米白 + 3D 卡组 + linkveil）
│  ├─ js/content.js                   # ★ 内容唯一来源：SITE_DATA / WORKS(7) / ARCHIVE(13) / MODULES(5) / CHANNELS(6)
│  ├─ js/art.js                       # ★ 7 主题原创 SVG + 通用 archive 图
│  ├─ js/ark.js                       # ★ 唯一主控：boot、菜单、卡组、神经拓扑、卷宗、复制、声场、星屑、外链部署页
│  ├─ fonts/                          # 9 个 WOFF2 + fonts.css + 3 份 OFL 文本
│  └─ img/
│     ├─ tanya-main.webp              # 官方主页主视觉（由 main.png 转 WebP，711×853）
│     ├─ tanya-full.png               # 官方角色页全身立绘（350×650）
│     ├─ tanya-face-calm.png / side / shock / grin  # 官方四表情裁切
│     ├─ avatar.png                   # 账号自己的 GitHub identicon
│     ├─ favicon.svg                  # 金菱六边徽记
│     └─ og-cover.png                 # 1200×630 分享封面（由 hero 截图生成）
├─ docs/screenshots/                  # boot / hero / link-veil / operator / records / modal / 手机等
├─ scripts/
│  ├─ verify.mjs                      # 零依赖 CDP 验收（38 项 + 截图）
│  ├─ subset-fonts.mjs                # Noto Sans SC 900 子集重建
│  └─ noto-sans-sc-900.chars.txt      # 当前子集字符集
├─ .github/workflows/ci.yml           # push / PR 自动运行 node scripts/verify.mjs
├─ CHANGELOG.md · NOTICE.md · LICENSE · README.md
```

## 如何更新内容

- 作品、简介、链接、模块、频道都在 `assets/js/content.js`；改完保持 `WORKS + ARCHIVE` 仍为 20 个不重复 id。神经拓扑与记录卡组会自动根据该数据重新生成。
- 视觉效果与响应式在 `assets/css/ark.css`；3D 卡组、拓扑、外链部署页在 `assets/js/ark.js`；开机 / 弹层 / 菜单的 DOM 在 `index.html`。
- 资产生成：`assets/img/tanya-main.webp` 是官方 `main.png` 的无损内容重编码；四个表情来自 `c1r.png` 中的官方表情分区（透明底），全身来自 `c1l.png`。这些不是原创素材，**不要**改用其他来源或声称拥有版权；如替换需同步 `NOTICE.md` 与版权署名。
- 中文大标题 / 新增文案：重建 Noto 子集，再跑 `node scripts/verify.mjs`。准备改版截图：`node scripts/verify.mjs --shots docs/screenshots`。
- 联系频道：只把经过本人确认的真实链接填入 `channels[].url` 并设 `state: 'linked'`；当前微信、QQ、抖音、哔哩哔哩保持 `pending` 占位。

## 研究来源与原创边界

- **主要灵感（仅设计语言与质量标尺，没有复制代码 / 截图 / 模型 / 贴图）**：[Yhmx6/YHMX](https://github.com/Yhmx6/YHMX)（鹰角风味个人终端的全屏叙事、3D 物件、地图与章节切换）、[Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels)（连贯的章节交互叙事）、[reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art) 与 [LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI)（登录门、档案馆、材质与景深）、[hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill)（Saira 可变字体与工业终端排版语法）、[YunYouJun/ak-ui](https://github.com/YunYouJun/ak-ui)（功能色 / 动效 / 信息层级研究）、[ak-ui 设计语言](https://ak-ui.yyj.moe/guide/design-language)、[PRTS Design](https://github.com/mooncellwiki/prts-design)、[FlowerTerminal](https://flowersink.com/blog/blog-detail/82) 等。
- **视频拆解**：本轮以用户提供的 7 条抖音链接为主线（其中 1 条为 Axure 原型工具，未作为视觉参考；其余 6 条用于研究开场、章节组织、切换方式与 3D 交互机制）；另保留 v3/v4 阶段公开 B 站参考的 8 条视频记录（[BV1svUAzdEYC](https://www.bilibili.com/video/BV1svUAzdEYC)、[BV1jwnM6iEsH](https://www.bilibili.com/video/BV1jwnM6iEsH)、[BV1wZpZ6FEnQ](https://www.bilibili.com/video/BV1wZpZ6FEnQ)、[BV1jHNGzsEA7](https://www.bilibili.com/video/BV1jHNGzsEA7)、[BV1JUJk6uE8G](https://www.bilibili.com/video/BV1JUJk6uE8G)、[BV1WFkwBJEhR](https://www.bilibili.com/video/BV1WFkwBJEhR)、[BV1YF411F71B](https://www.bilibili.com/video/BV1YF411F71B)、[BV1wvPdewEr7](https://www.bilibili.com/video/BV1wvPdewEr7)）。它们的画面、音频、代码都没有进入站点。
- **《谭雅战记》官方素材（本站唯一直接使用的第三方角色美术）**：来自 TV 动画官网 <https://youjo-senki.jp/tv/> 与角色页 <https://youjo-senki.jp/tv/character/>：
  - `main.png`（`/tv/images/top3/main.png`，711×853）→ `assets/img/tanya-main.webp`，用于全屏开机与首屏主视觉卡；
  - `c1l.png`（`/tv/assets/character/c1l.png`，350×650）→ `assets/img/tanya-full.png`，用于特别干员全身；
  - `c1r.png`（`/tv/assets/character/c1r.png`，350×650）中的四枚官方表情 → `tanya-face-calm.png` / `side` / `shock` / `grin`，用于表情矩阵。
  - 官方版权署名：**© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**。仅作个人非商业同人展示，不意味着官方合作或授权；素材权利归原权利方，不适用本站代码的 MIT 许可。
- **《明日方舟》及同类作品**：只借鉴“干员终端 / 六星 / 能力条 / 作战记录 / 神经网络 / 部署页”这类通用界面叙事与视觉语法。**没有使用任何《明日方舟》或《终末地》官方角色立绘、Logo、UI 截图、音频、文本或游戏内资产**；游戏名称与商标属于上海鹰角网络科技有限公司及其权利方。
- **你的内容**：20 个仓库、7 套原创数据图、GitHub identicon、个人角色设定（独立开发者 · 创意工程师）来自你自己的 GitHub 公开信息和本项目；引文如“把想法，锻造成能运行的兵器。”为本站原创戏仿文案。
- 本轮提供的抖音链接在匿名抓取时均返回验证/登录壳、搜不到对应 ID；未能直接核验页面本身。README 不声称复刻了某个具体视频，只吸取其演示的**通用机制**（开场 gate、3D 封面流、轨道网络、章节切换、光标星屑、经营化导航等），并以谭雅官方素材与明日方舟式结构重新实现。

完整素材来源、字体与第三方边界见 [NOTICE.md](NOTICE.md)。

## License

- **本站原创代码、页面文案、原创 SVG / Canvas 图形与排版**：MIT © 2026 passlife02，见 [LICENSE](LICENSE)。
- **《谭雅战记》官方角色图（`assets/img/tanya-*`）**：不属于 MIT 授权范围，版权归 © カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会 所有，仅作个人非商业同人展示。
- **字体**：Barlow Condensed、Saira、JetBrains Mono、Noto Sans SC 均为 SIL Open Font License 1.1；许可文本在 `assets/fonts/`。

<div align="center">
<sub>RESPECT THE ARKNIGHTS. BORROW THE DEVIL. — non-commercial fan interface, 2026</sub>
</div>
