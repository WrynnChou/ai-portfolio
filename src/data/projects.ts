export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  cover: string
  tags: string[]
  features: string[]
  demoUrl?: string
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
    demoUrl: 'projects/9fc7508f4e/index.html', // 随机路径：只凭门禁页进入，无法猜测
    status: '在线',
    date: '2026.11',
    highlight: true,
  },
]
