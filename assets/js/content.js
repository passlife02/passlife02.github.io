/*
 * PASSLIFE//02 — 可编辑内容层
 * 修改这里即可更新首屏文案、作品、档案与能力模块；页面渲染和交互在 app.js。
 * 数据快照：GitHub @passlife02，2026-12-29（21 个作品仓库，不含本站仓库）。
 */
(function () {
  'use strict';

  var WORKS = [
    {
      id: 'automoth',
      no: 'W.01',
      title: 'automoth',
      cn: '正则夜航工作台',
      tagline: '把一条正则，养成一台会走的机器。',
      brief: '输入一条正则，看它如何先分叉成 ε-NFA，再被确定化、压成最小 DFA。三台机器保存在同一张离线工作台里，输入测试串就能逐字走带。',
      category: 'ALGORITHM / DEVTOOL',
      lang: 'Python',
      langKey: 'python',
      art: 'automoth',
      tone: 'acid',
      size: 'xl',
      live: 'https://passlife02.github.io/automoth/',
      repo: 'https://github.com/passlife02/automoth',
      role: 'DESIGN + ENGINEERING',
      bullets: [
        '自研正则解析器 → Thompson 构造 → 子集构造 → Moore 最小化，核心引擎只依赖 Python 标准库。',
        '单文件 HTML 工作台：NFA / DFA / 最小 DFA 三视图、逐字播放、转移账本与输入串步进。',
        '把四个开源项目的长处重新融合：不把 Graphviz 当运行前提，浏览器离线就能完成可视化与交互。',
        '44 条单元测试 + 78 项无头浏览器断言；GitHub Actions 持续验证引擎、CLI 与页面。'
      ],
      stack: ['Python 标准库', 'ε-NFA', '子集构造', 'Moore 划分', '单文件 HTML', '零依赖']
    },
    {
      id: 'holomend',
      no: 'W.02',
      title: 'holomend',
      cn: '掌心三维小精灵',
      tagline: '把一小段环绕影像，缝成掌心的小精灵。',
      brief: '一段转圈拍摄的普通视频，经过剪影雕刻、曲面成网与原片颜色回投，变成一个可以带走的彩色三维小精灵。',
      category: '3D / CREATIVE CODING',
      lang: 'Python',
      langKey: 'python',
      art: 'holomend',
      tone: 'cyan',
      size: 'lg',
      repo: 'https://github.com/passlife02/holomend',
      role: 'DESIGN + ENGINEERING',
      bullets: [
        '纯 NumPy + Pillow 的 CPU 流水线，不调用云端，也不需要 GPU 或 API key。',
        '导出顶点着色的 GLB / OBJ / PLY，并附可离线把玩的单文件三维展台。',
        '示例「灯守」由 24 帧环绕画面重建；在展台里拖一拖，它真的会转圈。',
        '把重建、材质回投与浏览器展示连成一条可重复的小型制作管线。'
      ],
      stack: ['Python', 'NumPy', 'Pillow', '视觉外壳', 'WebGL', 'GLB / OBJ / PLY']
    },
    {
      id: 'ares-virus-arena',
      no: 'W.03',
      title: 'ares-virus-arena',
      cn: '病毒竞技场',
      tagline: '在俯视角的竞技场里，活到最后一波。',
      brief: '一个可以完整通关的 2D 俯视角波次生存 Demo：物资、走位、近战蓄力与远程投掷，在越来越密的进攻里找到自己的节奏。',
      category: 'GAME / UNITY',
      lang: 'C#',
      langKey: 'csharp',
      art: 'ares',
      tone: 'orange',
      size: 'sm',
      repo: 'https://github.com/passlife02/ares-virus-arena',
      role: 'GAME DESIGN + ENGINEERING',
      bullets: [
        'Unity 2022.3 LTS（Built-in RP）实现；游戏逻辑与界面全部由 C# 代码构建。',
        '两种 BOSS、装备成长与商人交易，形成从清场到构筑的完整循环。',
        '中心湖地图、降雨粒子与水面波纹，让俯视角生存多一点现场感。',
        '素材使用已授权资源包；仓库聚焦源码与工程，不塞入超限的构建产物。'
      ],
      stack: ['Unity 2022.3', 'C#', '2D', 'Roguelite', '波次生存']
    },
    {
      id: 'ad-delivery-admin',
      no: 'W.04',
      title: 'ad-delivery-admin',
      cn: 'AdPilot 投放台',
      tagline: '把复杂投放，收进一块清晰的控制台。',
      brief: '面向国际化广告投放与跨境电商增长团队的示例后台：从总览、计划管理到数据洞察，完整走通一条投放工作流。',
      category: 'FRONTEND / PRODUCT',
      lang: 'Vue',
      langKey: 'vue',
      art: 'adpilot',
      tone: 'cyan',
      size: 'sm',
      repo: 'https://github.com/passlife02/ad-delivery-admin',
      role: 'PRODUCT DESIGN + FRONTEND',
      bullets: [
        'Vue 3 + TypeScript + Element Plus + Pinia + Webpack 5；从开源管理脚手架出发重新设计业务。',
        '18 个预置计划，支持筛选、排序、卡片/表格切换、发布、复制与 CSV 导出。',
        '总览、计划、新建/编辑、洞察四个模块；图表、漏斗与实时广告预览全部由本地演示数据驱动。',
        '状态存入浏览器 localStorage，无需后端与数据库；390px 窄屏重排，让数据表在移动端仍然可用。'
      ],
      stack: ['Vue 3', 'TypeScript', 'Pinia', 'Element Plus', 'Webpack 5', 'localStorage']
    },
    {
      id: 'kotoba',
      no: 'W.05',
      title: 'kotoba',
      cn: '言葉 · 离线日语学习台',
      tagline: '把一万个词，收进一座离线图书馆。',
      brief: '离线优先的 JLPT 日语学习台：查词、例句、间隔复习与小测都在本地完成，Windows、Android 与 PWA 都能带走。',
      category: 'APP / LANGUAGE',
      lang: 'TypeScript',
      langKey: 'typescript',
      art: 'kotoba',
      tone: 'acid',
      size: 'sm',
      live: 'https://passlife02.github.io/kotoba/',
      repo: 'https://github.com/passlife02/kotoba',
      role: 'PRODUCT DESIGN + ENGINEERING',
      bullets: [
        '收词 10,654 个、例句 18,215 条，覆盖 JLPT 学习路径。',
        '采用 FSRS 间隔复习与五类小测，让「今天学什么」有迹可循。',
        'React + TypeScript + Electron + Capacitor：同一套代码交付桌面、移动端与 PWA。',
        '离线优先，不依赖网络也能把今天的学习进行下去。'
      ],
      stack: ['React', 'TypeScript', 'Electron', 'Capacitor', 'FSRS', 'PWA']
    },
    {
      id: 'smart-site-plc-gateway',
      no: 'W.06',
      title: 'smart-site-plc-gateway',
      cn: '智慧工地网关',
      tagline: '让现场的每一次读数，都走到该去的地方。',
      brief: '把塔机、扬尘、噪声与配电箱的现场数据采上来，在端侧做安全联锁，再可靠地打到云端。没有硬件，也能把整条链路跑通。',
      category: 'IOT / INDUSTRIAL',
      lang: 'Python',
      langKey: 'python',
      art: 'gateway',
      tone: 'cyan',
      size: 'xl',
      repo: 'https://github.com/passlife02/smart-site-plc-gateway',
      role: 'SYSTEMS ENGINEERING',
      bullets: [
        'Modbus TCP 主站支持 7 个功能码；自带 6 台从站仿真器，共 46 个点位（DI 22 / DO 12 / AI 12）。',
        '风速超限禁起升、力矩超限禁变幅、超载禁起升；端侧安全逻辑对应 PLC 侧的 FB_Interlock。',
        '最小 MQTT 3.1.1 实现，内置 Broker 与可断线重连的 Client；SQLite 管理快照、历史、报警与离线 spool。',
        '纯标准库实现，90 条测试覆盖采集、联锁、消息与断网补传。'
      ],
      stack: ['Python 标准库', 'Modbus TCP', 'MQTT 3.1.1', 'SQLite', '从站仿真器', '零依赖']
    },
    {
      id: 'adv-studio',
      no: 'W.07',
      title: 'adv-studio',
      cn: 'ADV Studio',
      tagline: '从一句对白，到一部能跑起来的视觉小说。',
      brief: '完全原生的视觉小说开发应用：把剧情规划、演出时间线、调试预览、素材管理与 AI 辅助写作，收进同一个桌面工作台。',
      category: 'DESKTOP / CREATIVE',
      lang: 'C#',
      langKey: 'csharp',
      art: 'adv',
      tone: 'orange',
      size: 'lg',
      repo: 'https://github.com/passlife02/adv-studio',
      role: 'DESIGN + ENGINEERING',
      bullets: [
        'WPF + .NET 8 构建，不启动浏览器内核，也不依赖 WebView。',
        '剧情规划板、故事地图、演出时间线、实时调试预览与素材管理器。',
        '支持多模态截图导入与 AI 辅助写作；项目编译为 JSON 游戏格式，由自带 ADVPlayer.exe 原生运行。',
        '从「写下第一句」到「实时看到演出」，尽量缩短中间的往返。'
      ],
      stack: ['WPF', 'C#', '.NET 8', 'JSON 剧本', 'ADVPlayer']
    }
  ];

  var ARCHIVE = [
    { id: 'mythlings', no: 'A.08', name: 'mythlings', cn: '小神话夜行图鉴', lang: 'Python', langKey: 'python',
      line: '七只原创像素小精灵与 45 帧循环动画，装进一张可收藏的单文件离线图鉴。' },
    { id: 'weft', no: 'A.09', name: 'weft', cn: '纬线 · 数字织机', lang: 'Python', langKey: 'python',
      line: '纯 Python 数字织机：五种循环几何布样，导出 PNG、无缝 GIF 与离线画廊。' },
    { id: 'facetfolk', no: 'A.10', name: 'facetfolk', cn: '低多边形小精灵', lang: 'Python', langKey: 'python',
      line: '把照片揉成低多边形小精灵，生成可拖拽旋转的离线 three.js 展台。' },
    { id: 'fmtport', no: 'A.11', name: 'fmtport', cn: '配置格式转换器', lang: 'Python', langKey: 'python',
      line: '以 NestedText 为枢纽的 CLI 配置转换器，支持七种格式与 YAML Path 显式类型转换。' },
    { id: 'miniport', no: 'A.12', name: 'miniport', cn: '迷你组合实验室', lang: 'Python', langKey: 'python',
      line: '离线股票组合体检 CLI：风险贡献、回撤画像、集中度与再平衡清单写成中文报告。' },
    { id: 'clipchef', no: 'A.13', name: 'clipchef', cn: '剪个小厨', lang: 'Python', langKey: 'python',
      line: '13 个中文子命令加交互菜单，一台零依赖的中文短视频剪辑工具箱。' },
    { id: 'yuketang-reader', no: 'A.14', name: 'yuketang-reader', cn: '雨课堂导出器', lang: 'JavaScript', langKey: 'javascript',
      line: '把雨课堂里自己的课程课件、测试与作业导出为本地 PDF / HTML。' },
    { id: 'netops-lab', no: 'A.15', name: 'netops-lab', cn: '网络运维实验台', lang: 'Python', langKey: 'python',
      line: '网络配置备份、变更审计与合规巡检：只报真变化的 diff，10 条规则、70 条测试。' },
    { id: 'oee-lab', no: 'A.16', name: 'oee-lab', cn: '产线 OEE 分析', lang: 'Python', langKey: 'python',
      line: '从 Modbus 信号到班次报表：OEE 三率与损失帕累托，零依赖、31 条测试。' },
    { id: 'io-table-toolkit', no: 'A.17', name: 'io-table-toolkit', cn: 'PLC 点表工具', lang: 'Python', langKey: 'python',
      line: 'Excel / CSV 点表生成 SCL 源文件、接线清单与校验报告，99 条测试。' },
    { id: 'arena-netcode', no: 'A.18', name: 'arena-netcode', cn: '联机竞技场网络同步', lang: 'C#', langKey: 'csharp',
      line: 'Unity 两人联机竞技场：服务器权威模拟、客户端预测 / 回滚与远端插值。' },
    { id: 'campus-network-ensp', no: 'A.19', name: 'campus-network-ensp', cn: '园区网络即代码', lang: 'Python', langKey: 'python',
      line: '从一份 topology.json 推导 21 份华为 VRP 配置，并在配置前执行 12 组一致性检查。' },
    { id: 'skbjy', no: 'A.20', name: 'skbjy', cn: '最早的那次提交', lang: '—', langKey: 'none',
      line: '2024 年留下的第一个公开仓库，一个简单的开始。' },
    { id: 'cacheloom', no: 'A.21', name: 'cacheloom', cn: '缓存织室', lang: 'Python · JavaScript', langKey: 'python',
      repo: 'https://github.com/passlife02/cacheloom',
      line: '把访存轨迹织进缓存：逐拍回看的 set/way/tag 实验台，五种淘汰策略同场对照。',
      brief: 'CacheLoom 把 trace 驱动的缓存模拟与可逆逐拍工作台合成一件工具：观察每一条缓存行的住留、替换与写回，再让 LRU、FIFO、CLOCK、LFU、OPT 在同一轨迹上对账。',
      stack: ['Python', 'Vanilla JS', 'Cache', 'Visual Lab', '零依赖'] }
  ].map(function (item) {
    item.repo = 'https://github.com/passlife02/' + item.id;
    return item;
  });

  var MODULES = [
    {
      no: 'M.01',
      name: '工具与算法',
      en: 'TOOLS & ALGORITHMS',
      line: '把抽象逻辑拆成可操作、可验证、能交付的小工具。',
      items: ['automoth', 'fmtport', 'clipchef', 'yuketang-reader', 'miniport', 'cacheloom'],
      count: 6
    },
    {
      no: 'M.02',
      name: '视觉与生成',
      en: 'VISUALS & GENERATION',
      line: '从视频、照片或数字织机出发，让图像长成能转动的实物。',
      items: ['holomend', 'mythlings', 'weft', 'facetfolk'],
      count: 4
    },
    {
      no: 'M.03',
      name: '界面与产品',
      en: 'INTERFACES & PRODUCTS',
      line: '不只画页面，也把真实流程、状态与细节一并做完整。',
      items: ['ad-delivery-admin', 'adv-studio', 'kotoba'],
      count: 3
    },
    {
      no: 'M.04',
      name: '自动化与系统',
      en: 'AUTOMATION & SYSTEMS',
      line: '在配置、工业数据与网络之间，用代码守住一致性与可靠。',
      items: ['smart-site-plc-gateway', 'netops-lab', 'oee-lab', 'io-table-toolkit', 'campus-network-ensp'],
      count: 5
    },
    {
      no: 'M.05',
      name: '游戏与实验',
      en: 'GAMES & EXPERIMENTS',
      line: '把玩法、网络同步和一点不确定的乐趣，装进可以运行的原型。',
      items: ['ares-virus-arena', 'arena-netcode'],
      count: 2
    }
  ];

  window.SITE_DATA = {
    handle: 'passlife02',
    github: 'https://github.com/passlife02',
    snapshot: '2026.12.29',
    stats: [
      { value: '21', label: 'PROJECT REPOS', cn: '作品仓库' },
      { value: '05', label: 'LANGUAGES', cn: '编程语言' },
      { value: '20', label: 'BUILDS IN 2026', cn: '年内提交' },
      { value: '2024', label: 'ON GITHUB', cn: '开始构建' }
    ],
    profile: {
      alias: 'PASSLIFE02',
      role: '独立开发者 · 创意工程师',
      focus: 'TOOLS · UI · 3D · PLAY',
      status: 'BUILDING',
      since: '2024.09',
      principles: [
        { no: '01', title: '拆开来看', line: '不被名词吓住。把问题拆成能理解、能验证的零件，再决定用什么把它组装起来。' },
        { no: '02', title: '做成能用', line: '能运行比像样更重要，好用又比能运行再多一步。界面、边界与失败状态都算作品的一部分。' },
        { no: '03', title: '保持好玩', line: '愿意为一束点云、一条正则或一只像素小精灵多走两步。好奇心是这套作品集里最稳定的引擎。' }
      ]
    },
    works: WORKS,
    archive: ARCHIVE,
    modules: MODULES,
    channels: [
      {
        id: 'github',
        label: 'GitHub',
        cn: '代码与提交记录',
        code: 'GH',
        handle: '@passlife02',
        url: 'https://github.com/passlife02',
        state: 'linked',
        tone: 'yellow',
        note: '公开仓库、Issue 与每一次仍在长出来的提交。'
      },
      {
        id: 'wechat',
        label: '微信',
        cn: 'WECHAT',
        code: 'WX',
        handle: 'YF13282189190',
        url: 'assets/img/wechat-qr.png',
        state: 'linked',
        tone: 'green',
        note: '微信扫码添加；微信昵称：基地哦今晚。'
      },
      {
        id: 'qq',
        label: 'QQ',
        cn: 'TENCENT QQ',
        code: 'QQ',
        handle: '3621375063',
        url: 'assets/img/qq-qr.png',
        state: 'linked',
        tone: 'blue',
        note: 'QQ 扫码添加；账号 3621375063。'
      },
      {
        id: 'douyin',
        label: '抖音',
        cn: 'DOUYIN',
        code: 'DY',
        handle: '抖音号 37465852161',
        url: 'https://www.douyin.com/search/37465852161?type=user',
        state: 'linked',
        tone: 'cyan',
        note: '抖音号 37465852161；当前链接为抖音用户搜索入口，公开主页分享链接待补。'
      },
      {
        id: 'bilibili',
        label: '哔哩哔哩',
        cn: 'BILIBILI',
        code: 'BL',
        handle: '89577142191_bili · UID 411035677',
        url: 'https://space.bilibili.com/411035677',
        state: 'linked',
        tone: 'pink',
        note: '哔哩哔哩 UID 411035677（昵称 89577142191_bili）；点击前往个人空间。'
      },
      {
        id: 'site',
        label: '本站',
        cn: 'GITHUB PAGES',
        code: 'WWW',
        handle: 'passlife02.github.io',
        url: 'https://passlife02.github.io/',
        state: 'linked',
        tone: 'paper',
        note: '无框架、无追踪、无外部请求的离线友好档案。'
      }
    ]
  };
})();
