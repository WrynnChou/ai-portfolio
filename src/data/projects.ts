export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  cover: string
  tags: string[]
  features: string[]
  demoUrl?: string
  installUrl?: string
  githubPath: string
  previews?: { image: string; label: string; href: string }[]
  status: '在线' | '进行中' | '构思中'
  date: string
  highlight?: boolean
}

export const projects: Project[] = [
  {
    id: 'lol-quick-chat',
    title: 'LOL 一键喊话',
    subtitle: 'Windows 桌面工具 · 10 组快捷填词',
    description:
      '为对局内聊天预设十句常用台词，用全局热键打开聊天框并填入内容；连发保护与前台窗口校验降低误操作，发送始终由你手动确认。',
    cover: 'images/lol-quick-chat-cover.svg',
    installUrl: 'projects/lol-quick-chat/LOLQuickChatSetup.exe',
    tags: ['Python', 'Tkinter', 'Win32 API', 'Windows 桌面工具', '52 项测试'],
    features: [
      '10 组可编辑台词与自定义全局热键',
      '只填入不自动发送，连发自动忽略多余触发',
      '前台窗口校验、停用注销与损坏配置保护',
    ],
    githubPath: 'projects/lol-quick-chat',
    status: '进行中',
    date: '2026.12',
  },
  {
    id: 'etf-flow',
    title: '宽基资金观察',
    subtitle: 'A 股 ETF · 日度净申赎与 AI 解读',
    description: '对比四个宽基指数的五日资金动向，用 ETF 份额与净值追踪净申赎和同步性。',
    cover: 'images/etf-flow-cover.svg',
    tags: ['原生 JavaScript', '数据可视化', 'AI 解读'],
    features: ['11 只 ETF 与四组指数汇总', '交易日切换、区间累计与指数筛选', '展示资金判断依据和具名披露口径'],
    demoUrl: 'projects/etf-flow/index.html',
    githubPath: 'public/projects/etf-flow',
    status: '在线',
    date: '2026.12',
  },
  {
    id: 'rift-tower',
    title: '裂隙高塔',
    subtitle: '2D 横版塔防 · 左右陆空虫潮',
    description: '从一层前哨开始向上筑塔，逐层加装炮塔与修复装甲，守住核心直到第六波结束。',
    cover: 'images/rift-tower-cover.png',
    tags: ['Phaser', '2D 横版', '塔防', '手机可玩'],
    features: [
      '六种陆空虫群从左右进攻，首次遭遇解锁怪物图册',
      '波间进入 X 光检修，定向升级双束防空炮或地面溅射重炮',
      '桌面点击与手机触屏，六波可重玩的单局挑战',
    ],
    demoUrl: 'projects/rift-tower/index.html',
    githubPath: 'projects/rift-tower',
    status: '在线',
    date: '2026.12',
  },
  {
    id: 'clocktower',
    title: '涨水的钟楼',
    subtitle: '多人浏览器跑团 · 钟楼救援',
    description: '两到四位朋友扮演冒险者，在楼梯被洪水切断前救出钟楼里的孩子和工人。',
    cover: 'images/clocktower-cover.png',
    tags: ['多人联机', 'Node.js', '回合制', 'AI 主持可选'],
    features: [
      '房间码、四个预设角色和共享冒险记录',
      '15 秒本地 AI 生成救援短片、双语字幕和自然语速的英式男声',
      '公开 d20 检定、暗骰和回合制战斗',
      '区域地图、分阶段洪水和协作撤离',
    ],
    githubPath: 'projects/clocktower',
    status: '进行中',
    date: '2026.12',
  },
  {
    id: 'qingdao-guide',
    title: '青岛慢游',
    subtitle: '家庭旅行手册 · 手机网页 / PWA',
    description:
      '把七天青岛家庭旅行整理成手机上随手可查的攻略。为长辈独立出行的两天提供大字路线、可直接给司机看的地址和地图入口。',
    cover: 'images/qingdao-coast-cover.jpg',
    tags: ['原生 HTML / CSS / JavaScript', 'PWA', '移动端优先'],
    features: [
      '按日查看老城、浮山湾、崂山等七天安排',
      '周二博物馆和周三石老人行程各有大字版',
      '沿途餐馆、推荐菜与地图入口集中查阅',
      '安装后可离线查看行程正文和本地大字图',
    ],
    demoUrl: 'projects/qingdao-guide/index.html',
    githubPath: 'public/projects/qingdao-guide',
    previews: [
      { image: 'images/qingdao-previews/itinerary.jpg', label: '七天行程', href: 'projects/qingdao-guide/index.html#home' },
      { image: 'images/qingdao-previews/parents.jpg', label: '长辈专页', href: 'projects/qingdao-guide/index.html#parents' },
      { image: 'images/qingdao-previews/food.jpg', label: '美食攻略', href: 'projects/qingdao-guide/index.html#food' },
    ],
    status: '在线',
    date: '2026.12',
  },
  {
    id: 'hokkaido-trip',
    title: '北海道跨年之旅',
    subtitle: '旅行随行 Web App · PWA',
    description:
      '为 2026–2027 跨年北海道之行打造的随行助手：从行程规划到旅途中实时查阅，一部手机搞定整个旅程。与 AI 协作完成设计与开发。',
    cover: 'images/hokkaido-cover.webp',
    tags: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'PWA 离线可用'],
    features: [
      '5 天行程时间轴，卡片可展开看细节',
      '酒店预订追踪 + 旅行预算管理',
      '出行清单打卡、汇率换算、天气速览',
      '美食 / 拍照 / 伴手礼攻略与 Vlog 拍摄计划',
      '可添加到手机主屏，离线也能用',
    ],
    // 已发布的 PWA 依赖这个路径及其 Service Worker 作用域。
    demoUrl: 'projects/9fc7508f4e/index.html',
    githubPath: 'projects/hokkaido-trip',
    status: '在线',
    date: '2026.11',
    highlight: true,
  },
  {
    id: 'snake-game',
    title: '霓虹贪吃蛇',
    subtitle: '霓虹风街机 Web 游戏 · 纯前端零依赖',
    description:
      '经典贪吃蛇的霓虹赛博重构：关卡制闯关、鬼脸墙 Boss 战、皮肤商城与三选一升级系统。由 Kimi Work 三 Agent 流程协作开发，98 条测试准则全绿。',
    cover: 'images/snake-cover.webp',
    tags: ['原生 JavaScript', 'Canvas', '零依赖', '关卡 / Boss 战', '98 项测试准则'],
    features: [
      '关卡制闯关，第 3 关迎战鬼脸墙 Boss',
      '金色技能点触发三选一升级，狂暴模式得分 ×2',
      '金币皮肤商城，购买后永久拥有',
      '方向键 / WASD / 触屏滑动全端可玩',
      '游戏逻辑与渲染分离，配套完整测试集',
    ],
    demoUrl: 'projects/3fa7c2e91d/index.html',
    githubPath: 'public/projects/3fa7c2e91d',
    status: '在线',
    date: '2026.10',
    highlight: true,
  },
]
