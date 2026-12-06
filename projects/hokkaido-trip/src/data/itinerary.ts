// 北海道跨年之旅 · 行程数据
// 修改这个文件即可更新网页内容

export interface TimelineItem {
  time: string
  title: string
  desc?: string
  tag?: '美食' | '景点' | '交通' | '温泉' | '购物' | '住宿'
  tip?: string
  detailKey?: string // 对应 details.ts 的 key，有值则卡片可展开
}

export interface DayPlan {
  id: number
  date: string
  weekday: string
  theme: string
  subtitle: string
  items: TimelineItem[]
  note?: string
}

export const tripMeta = {
  title: '北海道跨年之旅',
  dates: '2026.12.31 — 2027.01.04',
  days: 5,
  nights: 4,
  people: '两人同行',
  departureISO: '2026-12-31T08:00:00+08:00', // 出发时刻（用于倒计时）
  updatedAt: '2026-11-25',
}

export const dayPlans: DayPlan[] = [
  {
    id: 1,
    date: '12.31',
    weekday: '周四 · 除夕',
    theme: '抵达 + 雪地跨年',
    subtitle: '新千岁机场 → 札幌',
    items: [
      { time: '上午', title: '国内出发，直飞新千岁机场', tag: '交通', desc: '上海/北京直飞约 3.5 小时' },
      { time: '13:00', title: '入境、取行李、充交通 IC 卡', tag: '交通', tip: '提前填好 Visit Japan Web 可省排队时间' },
      { time: '14:30', title: 'JR 快速 Airport 号 → 札幌站', tag: '交通', desc: '37 分钟，自由席 1,230 日元/人，10–15 分钟一班' },
      { time: '15:30', title: '酒店 check-in、休整', tag: '住宿' },
      { time: '17:00', detailKey: 'first-crab', title: '第一顿：螃蟹或海鲜丼', tag: '美食', desc: '二条市场或札幌站周边' },
      { time: '19:00', detailKey: 'odori', title: '大通公园散步看雪', tag: '景点', desc: '顺路打卡札幌电视塔、时钟台外观' },
      {
        time: '21:00',
        detailKey: 'hatsumode-choice',
        title: '跨年二选一',
        tag: '景点',
        desc: '🅰 体力好：地铁到圆山公园站，步行 15 分钟到北海道神宫，0:00 神门重开，与 80 万人潮一起初詣\n🅱 想轻松：薄野居酒屋小酌倒数，早点回酒店',
        tip: '札幌市区跨年夜没有大型烟火，烟火都在滑雪场，别扑空',
      },
    ],
    note: '跨年地铁有加班车但班次少，错过末班可打车回酒店（约 15 分钟车程）',
  },
  {
    id: 2,
    date: '01.01',
    weekday: '周五 · 元旦',
    theme: '初詣 + 雪景动物园',
    subtitle: '元旦商场全休，行程全是正常开放的地方',
    items: [
      {
        time: '09:00',
        detailKey: 'jingu',
        title: '北海道神宫初詣',
        tag: '景点',
        desc: '元旦 0:00–19:00 开放。建议 9 点前到，避开 10:00–15:00 高峰；参道摊位有甘酒和新年限定干支土铃',
        tip: '若跨年夜已参拜，今天可以睡到自然醒',
      },
      { time: '11:30', detailKey: 'rokkatei', title: '六花亭神宫茶屋甜点', tag: '美食', desc: '神宫内，或回圆山站附近午餐' },
      { time: '13:00', detailKey: 'zoo', title: '圆山动物园', tag: '景点', desc: '1/1–1/3 免门票！看北极熊、雪豹、小熊猫——雪景里的动物是冬季限定画面' },
      { time: '15:30', detailKey: 'maruyama', title: '圆山公园雪林散步 → 回酒店补觉', tag: '景点' },
      {
        time: '18:00',
        detailKey: 'soup-curry',
        title: '晚餐：汤咖喱或成吉思汗烤羊肉',
        tag: '美食',
        desc: '汤咖喱推荐 Suage+、GARAKU；烤羊肉推荐 だるま本店',
      },
      { time: '20:00', detailKey: 'tanukikoji', title: '狸小路商店街散步', tag: '购物', desc: '部分店铺 1/1 休业，药妆和餐饮大多营业' },
    ],
    note: '1/1 百货、地下街、博物馆、藻岩山缆车、札幌电视塔全部休业，不要临时改去这些',
  },
  {
    id: 3,
    date: '01.02',
    weekday: '周六',
    theme: '小樽一日游 · 最浪漫的一天',
    subtitle: '札幌 ⇄ 小樽 当天往返，行李留酒店',
    items: [
      { time: '08:30', title: 'JR 札幌站 → 小樽', tag: '交通', desc: '快速 Airport 号约 32–40 分钟，750 日元/人' },
      { time: '09:15', detailKey: 'sankaku', title: '三角市场海鲜丼早午餐', tag: '美食', desc: '小樽站旁 1 分钟，蟹、海胆、牡丹虾任选' },
      { time: '10:30', detailKey: 'canal', title: '小樽运河散步拍照', tag: '景点', desc: '雪 + 煤气灯 + 石造仓库' },
      {
        time: '12:30',
        detailKey: 'sakaimachi',
        title: '堺町通商店街',
        tag: '购物',
        desc: '北一硝子玻璃馆、小樽音乐盒堂本馆、六花亭、北菓楼（泡芙必吃）',
      },
      { time: '15:00', detailKey: 'letao', title: 'LeTAO 本店下午茶', tag: '美食', desc: '二楼堂食芝士蛋糕 + 红茶套餐' },
      {
        time: '16:00',
        detailKey: 'tenguyama',
        title: '天狗山缆车看夜景',
        tag: '景点',
        desc: '日落时分看小樽港全景，天黑后点灯被称为"北海道三大夜景"之一',
        tip: '山顶风大，贴足暖宝宝再上去',
      },
      { time: '18:30', detailKey: 'sushi', title: '晚餐：小樽寿司或回札幌吃', tag: '美食', desc: '政寿司、旭寿司' },
      { time: '20:00', title: '回札幌，狸小路补货', tag: '购物', desc: '1/2 起商场全部恢复营业，还有新春福袋' },
    ],
    note: '想买福袋可改去三井 OUTLET 札幌北广岛（10:00–20:00），与小樽行程二选一',
  },
  {
    id: 4,
    date: '01.03',
    weekday: '周日',
    theme: '登别地狱谷 + 温泉旅馆之夜',
    subtitle: '札幌 → 登别，一泊二食',
    items: [
      { time: '09:00', title: '退房，行李寄存札幌站投币柜', tag: '住宿' },
      { time: '09:30', detailKey: 'nijo', title: '二条市场海鲜早餐', tag: '美食', desc: '大件伴手礼留到机场买' },
      {
        time: '11:30',
        title: 'JR 特急：札幌 → 登别',
        tag: '交通',
        desc: '约 70–80 分钟，约 4,000 日元/人',
        tip: '北海道特急已全车指定席化，务必提前在车站绿色窗口或 ekinet 订座',
      },
      { time: '13:00', title: '登别站 → 巴士 15 分钟到温泉街', tag: '交通' },
      {
        time: '13:30',
        detailKey: 'jigokudani',
        title: '登别地狱谷散策',
        tag: '景点',
        desc: '蒸汽弥漫的火山口遗迹，冬季白雪配硫磺蒸汽非常震撼；体力好可走到大汤沼（约 1 小时往返）',
      },
      { time: '15:30', detailKey: 'onsen-street', title: '温泉街小逛，买地狱谷布丁', tag: '购物' },
      { time: '16:00', title: '温泉旅馆 check-in', tag: '住宿' },
      { time: '16:30', detailKey: 'bath', title: '第一泡：大浴场', tag: '温泉', desc: '第一滝本馆大浴场有 35 种泉质池' },
      { time: '18:00', detailKey: 'kaiseki', title: '旅馆会席料理晚餐', tag: '美食' },
      { time: '20:00', detailKey: 'night-bath', title: '温泉街夜景 → 第二泡', tag: '温泉', desc: '雪夜里泡露天风吕看星星' },
    ],
  },
  {
    id: 5,
    date: '01.04',
    weekday: '周一',
    theme: '晨泡 + 机场大采购 + 回家',
    subtitle: '登别 → 新千岁机场 → 回国',
    items: [
      { time: '07:00', detailKey: 'morning-bath', title: '第三泡：晨汤', tag: '温泉', desc: '晨汤是温泉旅馆的灵魂，别错过' },
      { time: '08:00', title: '旅馆日式早餐', tag: '美食' },
      {
        time: '09:30',
        title: '道南巴士直达新千岁机场',
        tag: '交通',
        desc: '约 65–70 分钟，约 1,500 日元/人',
        tip: '班次少，务必前一天确认时刻表；备选：巴士回登别站再换 JR',
      },
      {
        time: '10:30',
        detailKey: 'airport',
        title: '新千岁机场大采购',
        tag: '购物',
        desc: '拉面道场（一幻、弟子屈）、Royce 巧克力世界、哆啦A梦乐园、白色恋人、六花亭、薯条三兄弟一站买齐还免税',
      },
      { time: '下午', title: '乘机回国', tag: '交通' },
    ],
    note: '雪天可能延误，登别→机场多留 1 小时余量，不要订太早的航班',
  },
]

export interface BudgetRow {
  item: string
  save: string
  comfort: string
  note: string
}

export const budgetRows: BudgetRow[] = [
  { item: '国际机票', save: '¥7,000', comfort: '¥14,000', note: '元旦旺季直飞，中转可省 30–50%' },
  { item: '札幌酒店 3 晚', save: '¥2,400', comfort: '¥5,400', note: '跨年夜溢价最高' },
  { item: '登别温泉旅馆 1 晚', save: '¥1,800', comfort: '¥4,500', note: '一泊二食按人头计费' },
  { item: '日本境内交通', save: '¥1,200', comfort: '¥1,800', note: 'JR + 地铁 + 巴士 + 缆车' },
  { item: '餐饮', save: '¥2,500', comfort: '¥4,500', note: '含 1–2 顿螃蟹/寿司大餐' },
  { item: '门票体验', save: '¥500', comfort: '¥1,000', note: '大部分景点免费或很便宜' },
]

export const budgetTotal = { save: '≈ ¥15,500', comfort: '≈ ¥31,000', perPerson: '人均约 ¥7,700 – 15,500' }

export interface ChecklistGroup {
  group: string
  items: string[]
}

export const checklistGroups: ChecklistGroup[] = [
  {
    group: '证件签证',
    items: ['日本旅游签证（出签后再买机票）', '护照有效期 6 个月以上', '境外旅游保险（含意外医疗）', 'Visit Japan Web 入境信息提前填写'],
  },
  {
    group: '机酒预订',
    items: ['往返机票（越早订越好）', '札幌酒店 3 晚（札幌站—大通—薄野一线）', '登别温泉旅馆 1 晚（一泊二食）'],
  },
  {
    group: '冬季装备',
    items: ['防风防水厚羽绒服', '防滑雪地靴（最重要！）', '毛线帽、围巾、防水手套', '发热内衣 + 抓绒中层（洋葱式穿法）', '暖宝宝', '保湿霜、润唇膏、墨镜'],
  },
  {
    group: '钱与通信',
    items: ['日元现金 8–10 万（小店只收现金）', '手机绑定 Suica/Kitaca 交通卡', '手机漫游或 eSIM 流量包'],
  },
]

export interface TipGroup {
  emoji: string
  title: string
  tips: string[]
}

export const tipGroups: TipGroup[] = [
  {
    emoji: '🔌',
    title: '电器电压（好消息：变压器不用带）',
    tips: [
      '日本电压 100V，手机/相机/充电宝的充电器全是 100–240V 宽电压，直接插就能用，变压器别带',
      '插头是两扁脚，和国内两孔通用；只有三孔设备（部分电脑电源）才需要转换头',
      '220V 专用的吹风机、卷发棒带了也带不动，用旅馆的就好',
    ],
  },
  {
    emoji: '📱',
    title: '通讯上网（随身 WiFi 也不是必需）',
    tips: [
      '最省事方案：买日本 eSIM（出发前手机扫码装好，落地自动激活，5 天约 ¥30–60）',
      '备选：直接开运营商日本漫游流量包，贵一点但零操作',
      '两台手机 + 想随时共享热点，才值得租随身 WiFi（机场取还，约 ¥30–50/天）',
      '无论如何，出发前确认手机号开通国际漫游——收验证码、紧急联系要靠它',
    ],
  },
  {
    emoji: '💴',
    title: '支付现金',
    tips: [
      '海鲜市场、拉面横丁、神社小店多收现金，两人备 8–10 万日元',
      'iPhone 在「钱包」里直接开通 Suica，便利店、地铁、JR 都能刷',
      '现金不够：7-11、罗森的 ATM 支持银联取现',
      '大商场、药妆店支付宝/微信/银联都能用，不用囤太多现金',
    ],
  },
  {
    emoji: '🚄',
    title: '交通出行',
    tips: [
      'JR 北海道特急已全车指定席化，札幌→登别务必提前划位',
      '暴风雪可能延误 JR 和航班，返程日多留缓冲',
      '北海道冬天 16 点左右日落，户外行程尽量排在 15:30 前',
    ],
  },
  {
    emoji: '🧥',
    title: '装备衣物',
    tips: [
      '防滑靴是头号装备，雪地走路小步慢走、重心前倾',
      '暖宝宝备足：贴脚底、贴手机背面防低温掉电',
      '室内暖气极足，洋葱式穿衣（内薄外厚），进商场方便脱',
      '晴天雪地反光刺眼，带副墨镜',
    ],
  },
  {
    emoji: '🗓️',
    title: '元旦期间',
    tips: [
      '休业日历：1/1 百货、博物馆、缆车全休；1/2 商场恢复+福袋开卖（初売り大促）；1/3 起全部正常',
      '神社元旦人山人海，北海道神宫初詣做好排队 1 小时+的心理准备',
      '1/1 吃饭兜底：便利店全年无休，连锁餐饮（すき家、丸亀製麺、根室花丸等）大多照常营业',
      '福袋抢手货 1/2 早上开门就被秒，想要热门款（如六花亭）赶早不赶晚',
    ],
  },
  {
    emoji: '♨️',
    title: '温泉礼仪',
    tips: [
      '入浴先在淋浴区冲洗干净，毛巾不入池，长发盘起',
      '有纹身先确认旅馆政策（登别大型旅馆多数可遮贴入浴）',
      '泡完及时补水，饭后隔 30 分钟再泡',
    ],
  },
]

export interface BackupPlan {
  scene: string
  plan: string
}

export const backupPlans: BackupPlan[] = [
  { scene: 'Day 3 暴风雪', plan: '小樽改札幌室内日：北海道大学 → JR 塔展望室 → 狸小路购物' },
  { scene: '不想换酒店', plan: '放弃登别住宿，改定山溪温泉当日往返（巴士 1 小时），4 晚都住札幌' },
  { scene: '想看企鹅散步', plan: 'Day 4 改旭山动物园一日游（冬季企鹅散步视积雪情况，查官网公告）' },
  { scene: '想滑雪', plan: 'Day 4 改札幌国际滑雪场一日游（巴士直达，含雪具套餐约 ¥8,000–12,000/人）' },
]

export interface BookingItem {
  id: string
  name: string
  subtitle: string
  deadline: string
}

export const bookingItems: BookingItem[] = [
  { id: 'visa', name: '日本签证', subtitle: '两人旅游签证', deadline: '建议 12 月上旬前' },
  { id: 'flight', name: '往返机票', subtitle: '12/31 去 · 1/4 回', deadline: '越早订越便宜' },
  { id: 'sapporo-hotel', name: '札幌酒店', subtitle: '12/31–1/3 · 3 晚', deadline: '跨年夜紧张，尽快' },
  { id: 'noboribetsu-ryokan', name: '登别温泉旅馆', subtitle: '1/3 · 一泊二食', deadline: '按人头计费，尽早' },
  { id: 'insurance', name: '旅行保险', subtitle: '双人境外险', deadline: '出发前任意时间' },
  { id: 'jr-seat', name: 'JR 特急划位', subtitle: '札幌 ⇄ 登别', deadline: '乘车日前 1 个月起售' },
]

// ── 气候参考值（天气卡 too-early / 离线降级时展示） ──────────────────
// 数据来源：Open-Meteo 历史档案 API（archive-api.open-meteo.com/v1/archive）
// 取数区间 2016-12-25 ~ 2026-01-10，筛选每年 12/31–1/4（与行程日期对应），
// 共 50 天样本计算多年均值；2026-11 实取，计算结果：
//   札幌  高温均值 -2.8°C / 低温均值 -10.7°C / 降水日占比 46%
//   小樽  高温均值 -1.4°C / 低温均值  -5.5°C / 降水日占比 76%
//   登别  高温均值 -0.9°C / 低温均值  -5.5°C / 降水日占比 30%
// （与日本气象厅 1 月上旬常年值量级一致；下方数值为取整后的展示值，
//   precipChance 为降水日占比，近似降水概率）
export interface ClimateReference {
  high: number // 常年最高温均值 °C
  low: number // 常年最低温均值 °C
  precipChance: number // 降水概率约值 %
}

export const climateReference: Record<'sapporo' | 'otaru' | 'noboribetsu', ClimateReference> = {
  sapporo: { high: -3, low: -11, precipChance: 45 },
  otaru: { high: -1, low: -6, precipChance: 75 },
  noboribetsu: { high: -1, low: -6, precipChance: 30 },
}
