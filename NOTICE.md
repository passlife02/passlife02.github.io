# NOTICE — credits, sources & fan-project boundary

`PASS LIFE // 02 — LAB / FIELD INDEX`（v10）是 GitHub 用户 **@passlife02** 的独立、非商业、非官方同人个人作品站。与以下主体无隶属、赞助、认可或官方合作关系：

- 上海鹰角网络科技有限公司及《明日方舟 / Arknights》《明日方舟：终末地 / Arknights: Endfield》相关权利方；
- 《幼女战记 / Youjo Senki / The Saga of Tanya the Evil》权利方 — **© カルロ・ゼン・KADOKAWA刊／幼女戦記製作委員会**；
- 任何在设计研究、公开资料或开源项目中出现的公司、网站、视频作者、字体厂商（明确列出的字体许可除外）。

## 1 · 本仓库实际发布的原创 AI 画作

站内「美术档案」展示四张为本项目专门用图像生成模型制作的原创同人画作，均落在 `assets/img/gen/`（WebP，1536×1152）。生成源文件保存在仓库之外的 `Daily_Git/dsh-image-gen/`。它们是**原创 AI 生成同人视觉**，不是官方游戏 CG、官方立绘、动画截图或宣传图。

| 文件 | 生成源（仓库外） | 展示名与画面 |
| --- | --- | --- |
| `keyvisual.webp` | `image-d63ad6e1.png` | 决战前夜：银灰短发、深绿军装与军帽的年轻女性军官，燃烧的哥特式大教堂、飞艇、青蓝魔导光与金色光环。用于首屏第一张轨道卡与美术档案。 |
| `mad-dog-boot.webp` | `image-1e7d799b.png` | 狂犬检录：失控狂笑、咧齿的军官特写，猩红天空、破碎光环、电弧与燃烧的哥特尖塔。仅作原画展示，不覆盖标题或控件。 |
| `imperial-capital.webp` | `image-209354ae.png` | 王都上空：无人的哥特帝都、穹顶与尖塔、飞艇、列车高架、金环与青蓝符文。用于美术档案。 |
| `field-desk.webp` | `image-07dd38b8.png` | 兵棋推演：夜书桌与作战地图、星盘、发光水晶球、蜡烛、冷咖啡、军帽、手套、银翼勋章与火漆文件。用于美术档案。 |

- 生成提示词由本项目作者为原创设计而写：调用图像模型生成独立构图，不使用官方美术图作为输入或图生图底图。人物名字与题材是对《幼女战记》的同人致敬；角色、剧情与世界观权利属于原权利方。
- 角色与题材不授予任何官方许可或商品化授权。请勿将上述画作作为官方素材、官方合作证明或商品销售，也不要移除本说明后冒充原创官方图。
- 早期 v5 曾短暂尝试官方角色立绘、v6 曾增加独立干员区；**这些图片与独立干员版块自 v7 起已从工作树移除**，仅可在旧 git 历史中查到。v10 的 `assets/img/gen/` 仅保留上表四张原创图；v6 的 `operator-full.webp`、`expression-sheet.webp` 也已删除。
- 画作本身作为本非商业项目的同人展示，适用仓库 MIT 的范围**仅限项目作者自身贡献**；不包含也不授予原作角色的任何权利。

## 2 · 原创代码与图形

除上表画作、字体与音乐外，其余界面素材均为本项目原创：

- `assets/js/art.js` — 七件作品的手写 SVG 封面（状态图、棱镜、竞技场、曲线、词典、网络网关、ADV 时间线）及补充档案的小图；配色与排版由 v10 重新设计。
- `assets/js/lab.js` 与 `assets/css/lab.css` — 开场 Canvas 校准场、首屏 3D 作品轨道、Canvas 图谱、筛选、卷宗 / 美术 / 二维码弹层、复制、响应式布局与动效。
- `assets/img/favicon.svg` — v10 PASS LIFE 信号标。
- `assets/img/og-cover.png` — 1200×630，由当前网站首屏截图合成；旧 `og-boot.png` 已不在当前树中。
- `assets/img/avatar.png` — `@passlife02` 的公开 GitHub identicon（`https://avatars.githubusercontent.com/u/180282619?v=4`），仅用于号主本人身份；当前 v10 首屏不使用头像。
- 所有渐变、斜纹、网格、同心圆、点阵、星图连线均由 CSS / Canvas 实时绘制。

## 3 · 字体（SIL OFL 1.1）

| 字体 | 当前页面加载的文件 | 许可 |
| --- | --- | --- |
| Saira（可变） | `assets/fonts/saira-var.woff2` | `assets/fonts/Saira-OFL.txt` |
| JetBrains Mono | `assets/fonts/jetbrains-mono-{400,500,700}.woff2` | `assets/fonts/OFL.txt` |
| Noto Sans SC 900 | `assets/fonts/noto-sans-sc-900.woff2`（`scripts/subset-fonts.mjs` 重建子集） | `assets/fonts/OFL.txt` |

Saira 可变字体来自公开技能仓库 `hhikr/endfield-ui-skill`，仅在 **SIL OFL** 下作为字体使用并保留许可；未复用其代码或模板。`assets/fonts/` 中可能仍有 v5–v9 留下而未再加载的 Barlow Condensed 等旧字体与许可文本（见 `assets/fonts/fonts.css` 与仓库历史）；当前 `index.html` 只引用上表三类字体。

## 4 · 背景音乐（非本项目原创）

`assets/audio/juggernaut-scott-buckley.ogg` 与 `.mp3` 为 **Scott Buckley《Juggernaut》**（约 03:42），按 **Creative Commons Attribution 4.0 International（CC-BY 4.0）** 使用。

- 曲目页：<https://www.scottbuckley.com.au/library/juggernaut/>
- 许可：<https://creativecommons.org/licenses/by/4.0/>
- 作者要求的署名：**“Juggernaut” by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au**。站点页脚、顶部配乐按钮 aria-label 与源码常量为同一署名。
- 变更：为网页交付做了编码转换、响度与声道处理（ogg + mp3）；循环播放时未作其他混音。音乐不适用仓库 MIT。
- 不自动播放：仅在访问者点击开场 ENTER（或另有明确用户手势）后开始；顶部按钮随时暂停 / 恢复。v6 的合成曲已删除；v7–v10 均使用此授权曲。

## 5 · 联络频道（所有者提供）

- GitHub：[@passlife02](https://github.com/passlife02)
- 微信：`YF13282189190`（昵称 基地哦今晚）；二维码 `assets/img/wechat-qr.png` 来自号主本人微信二维码截图，仅用于访客扫码添加，不再使用时请直接从仓库删除。
- QQ：`3621375063` → <https://wpa.qq.com/msgrd?v=3&uin=3621375063&site=qq&menu=yes>
- 抖音：抖音号 `37465852161` → 搜索入口 <https://www.douyin.com/search/37465852161?type=user>
- 哔哩哔哩：UID `411035677` → <https://space.bilibili.com/411035677>（页面显示昵称 `89577142191_bili`）
- 本站：<https://passlife02.github.io/>

v10 中六个频道全部 linked。配置唯一来源为 `assets/js/content.js` 的 `channels`。

## 6 · 调研来源（未发布任何第三方页面素材）

v10 重新设计前查看过《明日方舟》《明日方舟：终末地》《异环》《鸣潮》等官网和若干 GitHub 个人站的公开呈现，以及号主提供的参考截图；结论是采用大字排版、独立作品卡、实验性几何与个人档案感，同时避免角色页 / 遮挡浮层。没有复制任何官网代码、截图、模型、Logo、图标、音乐或 UI 模板到仓库。

更早版本调研过的公开项目包括 [Yhmx6/YHMX](https://github.com/Yhmx6/YHMX)、[Funkierry/the-masses-travels](https://github.com/Funkierry/the-masses-travels)、[reverieach/rhine-lab-art](https://github.com/reverieach/rhine-lab-art)、[LBEILC/RhineLabUI](https://github.com/LBEILC/RhineLabUI)、[hhikr/endfield-ui-skill](https://github.com/hhikr/endfield-ui-skill) 与 <https://ak-ui.yyj.moe/>；仅观察结构与交互节奏，除 OFL Saira 字体外无代码 / 素材沿用。参考视频仅用于把握“平面与立体结合、章节换场、作品档案”的方向，未使用视频帧、音频或文案。

## 7 · 边界摘要

- **无官方《明日方舟》/《终末地》素材入仓**：无游戏角色、Logo、截图、UI 图标、音乐、语音、模型或贴图。
- **无官方《幼女战记》素材入仓**：无官方立绘、动画截图、配音、音乐或官方 Logo；角色名只出现在美术档案文字说明与生成提示背景中，全部人物图为原创 AI 同人。
- **无追踪、无 Cookie、无外部运行时请求**：字体、图片、脚本、音频全部同源；无 Google Fonts、CDN、统计或第三方 API。外链只在访客点击时打开新标签页。
- **第三方内容仅两类**：SIL OFL 字体与 CC-BY 4.0 的《Juggernaut》。两者均不适用仓库 MIT；其余原创代码与图形为 MIT（见 [LICENSE](LICENSE)）。
- 同人 / 致敬关系不是官方合作；如权利方对某张生成图有异议，可在 `assets/js/content.js` 的 `art` 数组与 `index.html` 的 `#artGrid` 中移除对应项后重新生成截图。
