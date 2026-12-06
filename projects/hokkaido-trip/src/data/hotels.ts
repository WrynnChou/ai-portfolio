// 札幌酒店候选 · 数据
// 住宿日期：2026-12-31 入住 / 2027-01-03 退房（3 晚），2 人 1 间，主看双人床（ダブル）
// priceJpy 为查询时点参考价（标注来源），实时价以跳转页面为准

export const hotelStay = {
  checkin: '2026-12-31',
  checkout: '2027-01-03',
  nights: 3,
  adults: 2,
  // 汇率速算（与预算页一致）
  jpyToCny: 0.0421,
}

export interface Hotel {
  id: string
  name: string
  nameJp: string
  exit: string // 距 JR 札幌站
  walkMin: number
  tags: string[]
  highlight: string // 一句话卖点
  doubleNote: string // 双人床说明
  priceJpy?: number // 2人1晚参考起价（含税）
  priceSource?: string // 参考价来源说明
  features: string[]
  watch?: string // 注意点
  searchName: string // 跳转搜索用英文名
}

export const hotels: Hotel[] = [
  {
    id: 'keihan',
    name: '京阪札幌酒店',
    nameJp: 'ホテル京阪札幌',
    exit: '西口',
    walkMin: 4,
    tags: ['大浴场', '早餐好评', '性价比'],
    highlight: '雪天不用打伞：从站高架下穿行可达，早餐有自制海鲜丼',
    doubleNote: '有独立双人床房（ダブル），面积 17.5㎡ 起',
    priceJpy: 27886,
    priceSource: 'じゃらん 12/31 同房型 2 人起价',
    features: ['男女分浴大浴场，泡完有免费棒冰', '早餐是北海道食材自助，口碑极高', '全室 ReFa 花洒和吹风机'],
    searchName: 'Hotel Keihan Sapporo',
  },
  {
    id: 'jr-inn',
    name: 'JR Inn 札幌',
    nameJp: 'JRイン札幌',
    exit: '西口',
    walkMin: 2,
    tags: ['离站最近', '免费轻早餐', '性价比'],
    highlight: '西口出来 2 分钟，拖箱子最省力；全员免费轻早餐',
    doubleNote: '有小双人床房（セミダブル），预算够建议订标准双人',
    features: ['可选枕头专柜，睡眠体验好', '大堂休息区可办公可发呆', '中国人住客评价很高，前台热情'],
    watch: '跨年档这家最抢手，看到合适价格尽快锁',
    searchName: 'JR Inn Sapporo',
  },
  {
    id: 'prelia',
    name: '京王 Prelia 酒店',
    nameJp: '京王プレリアホテル札幌',
    exit: '北口',
    walkMin: 3,
    tags: ['大浴场', '免费休息室', '服务奖'],
    highlight: '拿过 jalan「住过真好」服务大奖，大浴场+免费休息室',
    doubleNote: '双人床房选择多，另有转角大床房',
    priceJpy: 42000,
    priceSource: 'じゃらん 12/31 同房型 2 人起价',
    features: ['休息室免费饮品', '早餐用北海道当季食材', '北口安静，楼下有便利店'],
    searchName: 'Keio Prelia Hotel Sapporo',
  },
  {
    id: 'emion',
    name: 'Emion 札幌酒店',
    nameJp: 'ホテルエミオン札幌',
    exit: '北口 · 地下直结',
    walkMin: 4,
    tags: ['地下通道直结', '大浴场桑拿', '床型多'],
    highlight: '地下街 15 号出口直结，暴雪天从车站全程不淋雪',
    doubleNote: '双人、双床、三人间都有，双人床偏宽',
    priceJpy: 38300,
    priceSource: 'じゃらん 12/31 同房型 2 人起价',
    features: ['住客免费大浴场+桑拿', '高层有俱乐部楼层', '馆内就有便利店'],
    searchName: 'Hotel Emion Sapporo',
  },
  {
    id: 'keikyu-ex',
    name: '京急 EX 酒店札幌',
    nameJp: '京急EXホテル札幌',
    exit: '北口',
    walkMin: 1,
    tags: ['离站最近', '2022 开业', '设施新'],
    highlight: '北口步行 1 分钟，2022 年开业，设备是这批里最新的',
    doubleNote: '以双床房为主，双人床房数量少，要抢',
    features: ['房间新、隔音好', '北口正对北海道大学，环境安静'],
    watch: '双人床房型少，订的时候注意筛选「ダブル」',
    searchName: 'Keikyu EX Hotel Sapporo',
  },
  {
    id: 'gracery',
    name: '格拉斯丽札幌酒店',
    nameJp: 'ホテルグレースリー札幌',
    exit: '南口',
    walkMin: 1,
    tags: ['离站最近', '购物方便'],
    highlight: '南口正对面 1 分钟，出站就是百货区，买伴手礼最顺',
    doubleNote: '有双人床房，部分房型偏小',
    features: ['大丸、Stellar Place 就在旁边', '去大通公园步行 10 分钟'],
    searchName: 'Hotel Gracery Sapporo',
  },
  {
    id: 'mystays',
    name: 'MYSTAYS 札幌站北口',
    nameJp: 'ホテルマイステイズ札幌駅北口',
    exit: '北口',
    walkMin: 2,
    tags: ['预算型', '离站近'],
    highlight: '北口 2 分钟的省钱之选，门口就是便利店',
    doubleNote: '有双人床房，床偏窄（140cm 级）',
    features: ['连锁稳定、价格低', 'Wi-Fi、加湿器、净化器齐全'],
    watch: '房间小，大箱子要立着开；预算优先再选它',
    searchName: 'Hotel Mystays Sapporo Station',
  },
  {
    id: 'ana-crowne',
    name: 'ANA 皇冠假日札幌',
    nameJp: 'ANAクラウンプラザホテル札幌',
    exit: '南口偏东',
    walkMin: 7,
    tags: ['国际品牌', '早餐丰富'],
    highlight: 'IHG 系老牌，2026 年早餐自助翻新，有汤咖喱现场厨房',
    doubleNote: '双人床房充足，高楼层景观好',
    priceJpy: 44060,
    priceSource: 'じゃらん 12/31 同房型 2 人起价',
    features: ['地铁东丰线 23 号口 2 分钟', '馆内有土特产店和便利店'],
    watch: '离 JR 站略远，雪天建议走地下通道',
    searchName: 'ANA Crowne Plaza Sapporo',
  },
  {
    id: 'jr-tower',
    name: 'JR 塔日航酒店',
    nameJp: 'JRタワーホテル日航札幌',
    exit: '站内直连',
    walkMin: 0,
    tags: ['站内直连', '高空温泉', '景观'],
    highlight: '札幌站正上方，下火车直接上电梯；22 楼天然温泉看夜景',
    doubleNote: '23–34 楼高层双人房，景观是全市最好的一档',
    features: ['天然温泉+桑拿（维修已结束，2026/11/22 起重开）', '四家餐厅+酒吧', '机场巴士直达楼下'],
    watch: '跨年档价格最高的一档，预算充足再考虑',
    searchName: 'JR Tower Hotel Nikko Sapporo',
  },

  // ===== 步行 5–15 分钟圈（大通方向） =====
  {
    id: 'mitsui',
    name: '三井花园酒店札幌',
    nameJp: '三井ガーデンホテル札幌',
    exit: '西口',
    walkMin: 4,
    tags: ['大浴场', '住客休息室'],
    highlight: '西口 4 分钟，住客专用「花园浴场」+ 免费休息室，连锁品质稳定',
    doubleNote: '有标准双人床房和加大皇后床房可选',
    features: ['大浴场 15:00 开到次日 9:00，早班机也能泡', '便利店步行 5 分钟内'],
    searchName: 'Mitsui Garden Hotel Sapporo',
  },
  {
    id: 'mitsui-west',
    name: '三井花园酒店札幌西',
    nameJp: '三井ガーデンホテル札幌ウエスト',
    exit: '西口',
    walkMin: 4,
    tags: ['大浴场', '设计感', '早餐可丽饼'],
    highlight: '和三井花园本馆挨着，设计更新潮；早餐现烤可丽饼是招牌',
    doubleNote: '双人床房充足，房间比本馆略新',
    priceJpy: 37600,
    priceSource: 'トラベルコ 12/31 同房型 2 人起价',
    features: ['艺术感大堂，适合拍照', '大浴场对住客免费'],
    searchName: 'Mitsui Garden Hotel Sapporo West',
  },
  {
    id: 'solaria',
    name: 'Solaria 西铁酒店札幌',
    nameJp: 'ソラリア西鉄ホテル札幌',
    exit: '南口',
    walkMin: 5,
    tags: ['2021 开业', '大浴场', '早餐海鲜丼'],
    highlight: '2021 年新楼，房间配 Netflix 大电视；早餐有自助海鲜丼+汤咖喱',
    doubleNote: '双人床房为主力房型，浴室干湿分离',
    features: ['B1 大浴场有半露天风吕', '大丸百货步行 2 分钟'],
    searchName: 'Solaria Nishitetsu Hotel Sapporo',
  },
  {
    id: 'cross',
    name: 'Cross 酒店札幌',
    nameJp: 'クロスホテル札幌',
    exit: '南口',
    walkMin: 6,
    tags: ['设计感', '大浴场', '顶楼酒廊'],
    highlight: '设计酒店，顶楼观景浴池和酒廊看夜景，纪念日氛围拉满',
    doubleNote: '有 23㎡ 大床房（クイーン），也有 44㎡ 套房可纪念升舱',
    features: ['离时钟台 160 米、大通公园步行 5 分钟', 'Trip.com 评分 9.1'],
    watch: '体量小只有 181 间，跨年档容易满房',
    searchName: 'Cross Hotel Sapporo',
  },
  {
    id: 'richmond',
    name: '里士满札幌站前酒店',
    nameJp: 'リッチモンドホテル札幌駅前',
    exit: '南口',
    walkMin: 7,
    tags: ['免费备品', '服务好评'],
    highlight: '免费备品吧超丰富（面膜浴盐随便拿），接客口碑好',
    doubleNote: '有双人床房，可加钱升级大双人床',
    features: ['地铁东豊线さっぽろ站 22 号口 2 分钟', '附近居酒屋密集'],
    searchName: 'Richmond Hotel Sapporo Ekimae',
  },
  {
    id: 'jr-inn-minami',
    name: 'JR Inn 札幌站南口',
    nameJp: 'JRイン札幌駅南口',
    exit: '南口',
    walkMin: 7,
    tags: ['大浴场', '漫画休息室'],
    highlight: 'JR Inn 南口馆：大浴场 + 备满漫画的宽敞休息室',
    doubleNote: '以单人/双床为主，双人床房少，订时认准ダブル',
    features: ['地铁さっぽろ站 21 号口 2 分钟', '楼下就是やよい軒'],
    searchName: 'JR Inn Sapporo-eki Minamiguchi',
  },
  {
    id: 'monterey',
    name: '蒙特利埃德霍夫札幌',
    nameJp: 'ホテルモントレエーデルホフ札幌',
    exit: '南口',
    walkMin: 7,
    tags: ['欧式复古', '大浴场'],
    highlight: '欧式复古装修，像住进小城堡，女生普遍喜欢这家',
    doubleNote: '双人床房选择多，还有三人/四人家庭房',
    features: ['顶楼大浴场', '创成川公园旁，去电视塔近'],
    searchName: 'Hotel Monterey Edelhof Sapporo',
  },
  {
    id: 'sapporo-grand',
    name: '札幌格兰酒店',
    nameJp: '札幌グランドホテル',
    exit: '南口 · 地下直结',
    walkMin: 10,
    tags: ['1934 年老牌', '地下通道直结'],
    highlight: '北海道第一家西式酒店（1934 年），地下通道直结车站不淋雪',
    doubleNote: '本馆/东馆多档双人房，高层套房适合纪念日',
    features: ['大堂商店街直通地铁站', '三家餐厅+烘焙坊'],
    searchName: 'Sapporo Grand Hotel',
  },
  {
    id: 'yuen',
    name: '温泉旅馆 由缘 札幌',
    nameJp: 'ONSEN RYOKAN 由縁 札幌',
    exit: '大通',
    walkMin: 12,
    tags: ['温泉旅馆风', '榻榻米', '夜宵荞麦面'],
    highlight: '市区里的和式温泉旅馆：榻榻米房+大浴场+免费夜宵荞麦面',
    doubleNote: '和式双人房（矮床/榻榻米），体验感强',
    features: ['男女分浴大浴场', '大通公园旁，位置逛街方便'],
    watch: '热门和式旅馆，跨年档要尽早订',
    searchName: 'Onsen Ryokan Yuen Sapporo',
  },
]

// 跳转链接（带入住日期和 2 人 1 间参数，打开即看实时价）
export function tripLink(h: Hotel): string {
  return `https://www.trip.com/hotels/list?city=641&checkin=2026/12/31&checkout=2027/01/03&adults=2&rooms=1&searchword=${encodeURIComponent(h.searchName)}`
}
export function bookingLink(h: Hotel): string {
  return `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(h.searchName)}&checkin=2026-12-31&checkout=2027-01-03&group_adults=2&no_rooms=1`
}
export function mapLink(h: Hotel): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.nameJp)}`
}
