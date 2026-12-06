export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  cover: string
  tags: string[]
  features: string[]
  demoUrl?: string
  githubPath: string
  status: '在线' | '进行中' | '构思中'
  date: string
  highlight?: boolean
}

export const projects: Project[] = [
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
    githubPath: 'public/projects/9fc7508f4e',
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
