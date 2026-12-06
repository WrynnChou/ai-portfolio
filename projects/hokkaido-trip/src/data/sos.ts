// 问路卡 · 应急数据
// 酒店确定后把 jp/sub 换成真实日文名与地址

export interface DirectionCard {
  id: string
  emoji: string
  title: string
  jp: string // 大字展示，打车时给司机看
  sub?: string
  pending?: boolean // 未定占位
  mapQuery?: string // 一键导航关键词
  note?: string
}

export const directionCards: DirectionCard[] = [
  {
    id: 'sapporo-hotel',
    emoji: '🏨',
    title: '札幌酒店（12/31–1/3 · 3 晚）',
    jp: 'ホテル未定',
    pending: true,
    note: '酒店订好后告诉我名字，我把日文名称和地址填进来',
  },
  {
    id: 'noboribetsu-ryokan',
    emoji: '♨️',
    title: '登别温泉旅馆（1/3 · 一泊二食）',
    jp: '旅館未定',
    pending: true,
    note: '同上，订好告诉我',
  },
  {
    id: 'airport',
    emoji: '✈️',
    title: '新千岁机场',
    jp: '新千歳空港',
    sub: 'New Chitose Airport',
    mapQuery: '新千歳空港',
  },
  {
    id: 'sapporo-sta',
    emoji: '🚉',
    title: 'JR 札幌站',
    jp: '札幌駅',
    sub: 'Sapporo Station',
    mapQuery: '札幌駅',
  },
  {
    id: 'noboribetsu',
    emoji: '♨️',
    title: '登别温泉街',
    jp: '登別温泉',
    sub: 'Noboribetsu Onsen',
    mapQuery: '登別温泉',
  },
  {
    id: 'otaru',
    emoji: '🏘️',
    title: '小樽（小樽站）',
    jp: '小樽駅',
    sub: 'Otaru Station',
    mapQuery: '小樽駅',
  },
]

export interface EmergencyContact {
  emoji: string
  label: string
  number: string // 展示用
  tel: string // tel: 链接用
  note: string
}

export const emergencyContacts: EmergencyContact[] = [
  { emoji: '🚓', label: '报警（警察）', number: '110', tel: '110', note: '日本国内直拨，免费' },
  { emoji: '🚑', label: '急救 / 消防', number: '119', tel: '119', note: '日本国内直拨，免费' },
  {
    emoji: '🇨🇳',
    label: '驻札幌总领馆 · 领事保护',
    number: '+81-11-513-5335',
    tel: '+81115135335',
    note: '护照丢失、紧急求助打这个',
  },
  {
    emoji: '☎️',
    label: '外交部全球领保热线',
    number: '+86-10-12308',
    tel: '+861012308',
    note: '24 小时，任何国家可用',
  },
]

export const sosTips: string[] = [
  '护照、签证页、保险单：手机拍照 + 纸质复印各备一份，与原件分开放',
  '旅行保险 24 小时救援电话以保单为准，出发前存进手机通讯录',
  '中国驻札幌总领馆地址：札幌市中央区南 13 条西 23 丁目 5-1',
  '迷路或语言不通：便利店店员和车站工作人员是最靠谱的求助对象',
  '紧急电话 110/119 在手机无 SIM 卡、无信号格时也能拨出',
]

// 日语应急卡：照着罗马音念，或直接把日文给对方看
export interface Phrase {
  scene: string // 场景分组
  jp: string // 日文（给对方看）
  romaji: string // 罗马音（照着念）
  cn: string // 中文意思
}

export const phrases: Phrase[] = [
  { scene: '万能', jp: 'すみません', romaji: 'su-mi-ma-sen', cn: '不好意思 / 劳驾（搭话万能开场）' },
  { scene: '万能', jp: 'ありがとうございます', romaji: 'a-ri-ga-to-u go-za-i-ma-su', cn: '非常感谢' },
  { scene: '问路', jp: 'ここへ行きたいです', romaji: 'ko-ko-e i-ki-ta-i de-su', cn: '我想去这里（配合问路卡/地图用）' },
  { scene: '问路', jp: '駅はどこですか', romaji: 'e-ki-wa do-ko de-su-ka', cn: '车站在哪里？' },
  { scene: '点餐', jp: 'これをください', romaji: 'ko-re-o ku-da-sa-i', cn: '请给我这个（指着菜单说）' },
  { scene: '点餐', jp: 'お会計をお願いします', romaji: 'o-ka-i-ke-i o o-ne-ga-i shi-ma-su', cn: '请结账' },
  { scene: '购物', jp: 'いくらですか', romaji: 'i-ku-ra de-su-ka', cn: '多少钱？' },
  { scene: '购物', jp: '免税できますか', romaji: 'me-n-ze-i de-ki-ma-su-ka', cn: '可以免税吗？' },
  { scene: '应急', jp: '助けてください', romaji: 'ta-su-ke-te ku-da-sa-i', cn: '请帮帮我 / 救命' },
  { scene: '应急', jp: '中国語ができる人はいますか', romaji: 'chu-u-go-ku-go-ga de-ki-ru hi-to-wa i-ma-su-ka', cn: '有会说中文的人吗？' },
]
