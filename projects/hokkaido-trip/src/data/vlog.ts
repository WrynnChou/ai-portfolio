// 拍摄灵感：Vlog 模板 + 合照方式 + 每日必拍清单 + 设备贴士

export interface VlogMethod {
  emoji: string
  title: string
  level: string // 难度
  desc: string
  tips: string[]
  links?: { label: string; url: string }[] // 视频教学直达
}

export const vlogMethods: VlogMethod[] = [
  {
    emoji: '📱',
    title: '碎片拼接版',
    level: '零门槛',
    desc: '随手拍 3–5 秒的竖屏小段，回家用剪映模板一键成片。不用想结构，看到有意思的就录。',
    tips: ['每天目标 15 段素材', '每段别超过 5 秒', '人物、美食、风景各占 1/3'],
    links: [
      { label: 'B站：剪映旅行模板教程', url: 'https://search.bilibili.com/all?keyword=%E6%97%85%E8%A1%8Cvlog%20%E5%89%AA%E6%98%A0%E6%A8%A1%E6%9D%BF' },
      { label: '小红书：情侣旅拍vlog参考', url: 'https://www.xiaohongshu.com/search_result?keyword=%E6%83%85%E4%BE%A3%E6%97%85%E6%8B%8Dvlog' },
    ],
  },
  {
    emoji: '🎬',
    title: '五幕叙事版',
    level: '推荐',
    desc: '按「出发 → 初见 → 高光 → 日常 → 返程」五幕拍，每幕 20–30 秒，剪出来就是一支有故事的 3 分钟短片。',
    tips: ['出发：机场/机票特写', '初见：第一脚踩雪、第一口海鲜', '高光：雪景、夜景、花火', '日常：浴衣、便利店宵夜', '返程：伴手礼合照、舷窗告别'],
    links: [
      { label: 'B站：旅行vlog脚本怎么写', url: 'https://search.bilibili.com/all?keyword=%E6%97%85%E8%A1%8Cvlog%E8%84%9A%E6%9C%AC%E6%80%8E%E4%B9%88%E5%86%99' },
      { label: '小红书：北海道vlog参考', url: 'https://www.xiaohongshu.com/search_result?keyword=%E5%8C%97%E6%B5%B7%E9%81%93vlog' },
    ],
  },
  {
    emoji: '✨',
    title: '转场玩法',
    level: '进阶',
    desc: '精选 12 个适合本次行程的转场，下方每招都配了示意图。拍摄时多录一遍，剪辑时对齐动作点就能无缝衔接。',
    tips: ['先看下方 12 式图解，挑 3–4 个练熟就够', '转场素材宁多勿少，同一个录 2–3 遍'],
    links: [
      { label: 'B站：无缝转场教程合集', url: 'https://search.bilibili.com/all?keyword=vlog%E6%97%A0%E7%BC%9D%E8%BD%AC%E5%9C%BA%E6%95%99%E7%A8%8B' },
      { label: '小红书：情侣旅行转场', url: 'https://www.xiaohongshu.com/search_result?keyword=%E6%83%85%E4%BE%A3%E6%97%85%E8%A1%8C%E8%BD%AC%E5%9C%BA' },
    ],
  },
]

export interface PhotoMethod {
  emoji: string
  title: string
  desc: string
  best: string // 最佳场景
  image?: string // 示意图
}

export const photoMethods: PhotoMethod[] = [
  { emoji: '🦵', title: '迷你三脚架 + 蓝牙遥控', desc: '最稳的合照方案，构图不求人，雪景里随便摆', best: '天狗山展望台、小樽运河', image: './images/vlog/tripod.webp' },
  { emoji: '⏱️', title: '倒计时 10 秒自拍', desc: '手机往栏杆/石墙上靠，设置 10 秒倒计时跑位', best: '大通公园、地狱谷栈道', image: './images/vlog/timer.webp' },
  { emoji: '🙋', title: '请路人帮拍', desc: '递手机前先自己取景框好，让对方"按这里就行"', best: '神宫鸟居前、蒸汽钟前', image: './images/vlog/stranger.webp' },
  { emoji: '🪞', title: '对镜自拍', desc: '旅馆浴衣、试戴帽子时的自然感合照', best: '温泉旅馆、堺町通玻璃店', image: './images/vlog/mirror.webp' },
  { emoji: '👫', title: '背影杀 / 牵手回头', desc: '不看镜头更出片，雪地里脚印作前景', best: '神宫参道、圆山雪林', image: './images/vlog/backshot.webp' },
  { emoji: '🎞️', title: '4K 视频截帧', desc: '录一段自然走动说笑的视频，回家截帧，全是抓拍感', best: '任何场景，最自然', image: './images/vlog/frames.webp' },
]

export interface DayShot {
  day: string
  shots: string[]
}

export const dayShots: DayShot[] = [
  { day: 'Day1 · 抵达跨年', shots: ['舷窗云海 + 降落雪原', '出机场第一口寒气（哈气特写）', '第一顿海鲜丼/螃蟹', '雪夜亮灯的电视塔', '0:00 倒数那一刻'] },
  { day: 'Day2 · 初詣', shots: ['神宫雪鸟居正面', '求签/买御守特写', '参道甘酒摊位热气', '北极熊水下隧道', '雪林踩雪的脚步声'] },
  { day: 'Day3 · 小樽', shots: ['JR 窗外雪原飞驰', '海鲜丼开盖瞬间', '运河黄昏点灯前后对比', '蒸汽钟喷汽一刻', '天狗山缆车上升 + 夜景'] },
  { day: 'Day4 · 登别', shots: ['地狱谷蒸汽扑面', '浴衣对镜拍', '会席料理摆盘俯拍', '雪夜温泉街灯笼', '（泡汤别带手机进浴室！）'] },
  { day: 'Day5 · 返程', shots: ['旅馆晨光窗景', '机场拉面收尾', '伴手礼战利品大合照', '起飞舷窗告别雪国'] },
]

export const gearTips: string[] = [
  '低温掉电极快：充电宝随身，手机不拍时贴暖宝宝放内兜',
  '室内外温差大，进屋前把手机装进密封袋防镜头起雾',
  '拍雪景适当 +0.7EV 曝光补偿，不然白雪拍出来发灰',
  '4K 很吃存储：出发前清空手机相册，或带个 OTG U 盘',
  '下雪拍视频给手机撑把小伞，雪花落镜头上及时擦',
  '温泉浴室禁止拍摄，露天池美景用眼睛记住就好',
]

// 分日拍摄脚本：五幕叙事版 + 转场玩法按天落地
export interface DayScript {
  day: string
  act: string // 属于五幕中的哪一幕
  plan: string[] // 当天拍摄动作
  transitions: string[] // 当天用的转场
}

export const dayScripts: DayScript[] = [
  {
    day: 'Day1 · 抵达跨年',
    act: '第一幕「出发」+ 第二幕「初见」',
    plan: [
      '开场：家门口/机场把机票怼镜头拍特写（全片第一个镜头）',
      '舷窗云海 + 降落时雪原逼近，各录 5 秒',
      '出机场深吸一口气哈出白雾——「初见」幕的情绪点',
      '第一顿海鲜开盖瞬间 + 两人碰杯',
      '跨年夜倒数 10 秒开始录，0:00 欢呼收在第一幕尾',
    ],
    transitions: ['🎫 机票打卡开场', '🖐 手掌遮镜头（机场 → 札幌市区）', '☁️ 仰拍天空（降落 → 落地）'],
  },
  {
    day: 'Day2 · 初詣神宫',
    act: '第三幕「高光」上',
    plan: [
      '神宫雪鸟居前：两人各录一次「回头比心」（跨场景素材 1/3）',
      '求签展开的特写 + 御守挑选的手部特写',
      '圆山动物园北极熊游过头顶，竖屏仰拍',
      '雪林里原地跳一次（跳跃转场素材）',
    ],
    transitions: ['💗 同一动作跨场景（素材 1/3）', '🦘 跳跃落地（神宫 → 动物园）'],
  },
  {
    day: 'Day3 · 小樽',
    act: '第三幕「高光」下（全片最美的一天，素材多拍一倍）',
    plan: [
      'JR 小樽方向靠窗，录车门关闭 + 窗外雪原（车门转场素材）',
      '海鲜丼筷子夹起特写（筷子转场 A 段）',
      '运河边牵手转圈录两段：白天一段、点灯后一段（旋转转场）',
      '蒸汽钟等整点喷汽，提前 10 秒开录',
      '天狗山：日落时打响指 → 天黑灯亮（打响指转场）',
    ],
    transitions: ['🚃 车门转场（札幌 → 小樽）', '🥢 筷子转场（海鲜丼 → LeTAO）', '👏 打响指（日落 → 夜景）', '💃 旋转转场（运河日景 → 夜景）'],
  },
  {
    day: 'Day4 · 登别温泉',
    act: '第四幕「日常」（节奏放慢，拍生活感）',
    plan: [
      '地狱谷蒸汽扑面，人往蒸汽里走（背影素材）',
      '浴衣变身：便装跳一下 → 落地浴衣（变身转场，在房间镜子前录）',
      '旅馆暖帘（のれん）掀开穿过（掀门帘转场）',
      '会席料理一道道上桌的摆盘俯拍（筷子转场 B 段收尾）',
      '雪夜温泉街灯笼下散步闲聊，录环境音',
    ],
    transitions: ['👘 浴衣变身', '🏮 掀门帘转场', '🥢 筷子转场收尾'],
  },
  {
    day: 'Day5 · 返程',
    act: '第五幕「返程」（收尾，情绪回落）',
    plan: [
      '旅馆晨光窗景 + 伸懒腰（安静的早晨镜头）',
      '伴手礼战利品摊一地俯拍合照',
      '机场拉面收尾，和 Day1 第一顿呼应',
      '起飞舷窗告别雪原，配一句旁白',
      '最后一个镜头：手掌遮住镜头 → 全黑 → 出字幕「北海道 · 完」',
    ],
    transitions: ['🖐 手掌遮镜头收尾（全黑出片尾字幕）', '🎫 票根回收（和开场呼应）'],
  },
]

export const shootingNotes: string[] = [
  '分工建议：他负责风景和转场镜头（跑动多），她负责美食和特写（构图细）',
  '每天晚上在酒店花 5 分钟，把两人手机的素材 AirDrop/快传到一台手机汇总',
  '转场素材宁多勿少：同一个转场录 2–3 遍，剪辑时挑最顺的一版',
  '所有转场都拍竖屏 4K：剪映里对齐动作点就能无缝衔接',
]

// 转场 12 式图解（示意图为 AI 生成，教学用途）
export interface TransitionCard {
  emoji: string
  title: string
  desc: string
  image: string
}

export const transitionCards: TransitionCard[] = [
  { emoji: '🖐', title: '手掌遮镜头', desc: '手贴镜头遮到全黑 → 下一段从全黑移开。任何场景通用，最百搭的一招', image: './images/vlog/tr-hand.webp' },
  { emoji: '💗', title: '同一动作跨场景', desc: '同一动作在不同地点各录一次，剪辑对齐动作点：人不动，背景换', image: './images/vlog/tr-samepose.webp' },
  { emoji: '🎫', title: '票根打卡', desc: '机票 → JR 票 → 缆车票依次怼镜头特写，天然的时间轴转场', image: './images/vlog/tr-tickets.webp' },
  { emoji: '🏮', title: '掀门帘', desc: '掀开暖帘（のれん）穿过去，穿过瞬间切到下一场景', image: './images/vlog/tr-noren.webp' },
  { emoji: '🦘', title: '跳跃落地', desc: 'A 地起跳、B 地落地，注意跳在画面同一位置才连得上', image: './images/vlog/tr-jump.webp' },
  { emoji: '☁️', title: '仰拍天空', desc: '镜头甩向天空/雪地，下一段从天空/雪地摇下来', image: './images/vlog/tr-sky.webp' },
  { emoji: '❄️', title: '扔雪球', desc: '雪球砸向镜头 → 下一段雪球从另一个场景落下，冬季限定', image: './images/vlog/tr-snowball.webp' },
  { emoji: '🚃', title: '车门转场', desc: 'JR/缆车关门瞬间做切换点，配合「下一站」字幕', image: './images/vlog/tr-door.webp' },
  { emoji: '🥢', title: '筷子转场', desc: 'A 店筷子夹起 → B 店食物入口，美食连成一串', image: './images/vlog/tr-chopsticks.webp' },
  { emoji: '👏', title: '打响指', desc: '响指一打灯光亮起，天狗山日落 → 夜景的绝配', image: './images/vlog/tr-snap.webp' },
  { emoji: '👘', title: '浴衣变身', desc: '便装跳一下，落地已是浴衣。Day4 旅馆必拍', image: './images/vlog/tr-yukata.webp' },
  { emoji: '💃', title: '旋转转场', desc: '牵手原地转圈，转到背面时换场景，运河边效果最好', image: './images/vlog/tr-spin.webp' },
]
