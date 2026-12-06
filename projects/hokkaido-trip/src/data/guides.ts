export interface GuideCardRow {
  label: string
  value: string
}

export interface GuideCard {
  id: string
  emoji: string
  title: string
  subtitle: string
  updatedAt: string
  intro: string
  rows: GuideCardRow[]
  notes: string[]
  image?: string
  link?: { label: string; url: string } // 来源原文跳转
}

export const guideCards: GuideCard[] = [
  {
    id: 'fireworks',
    emoji: '🎆',
    title: '花火大会',
    subtitle: '跨年夜之外，天天有花火看',
    updatedAt: '2026-11-19',
    intro:
      '好消息：不用挤 12/31 跨年夜！北汤泽温泉从跨年夜起连续约 12 晚每晚放花火，就在登别隔壁，和我们 1/1–1/3 的行程完美兼容。1 月下旬起各地冬季花火陆续开跑，虽赶不上本次行程，也一并列出参考。',
    rows: [
      { label: '北汤泽温泉长连放花火', value: '例年 12/31 起连续 12 晚，每晚 20:45 约 10 分钟（约 170 发）；2026-27 年度待官宣' },
      { label: '二世古 HANAZONO 花火', value: '雪季每周六 19:00 放约 5 分钟；1/2 恰好是周六，大概率有场' },
      { label: '阿寒湖 冬华美', value: '2/1–3/15 每晚 20:00 冰上花火 + 阿伊努点火仪式（行程外参考）' },
      { label: '层云峡冰瀑祭', value: '2027/1/23–3/7 每晚花火，冰雕灯光峡谷（行程外参考）' },
      { label: '千岁·支笏湖冰涛祭', value: '2027/1/30–2/23，花火场次待官宣（行程外参考）' },
      { label: '旭川冬祭', value: '2027/2/6–2/11，初日有花火大会（行程外参考）' },
      { label: '跨年夜备选', value: '留寿都 / 二世古比罗夫 / 新富良野均有 12/31 倒数花火，距札幌 1.5–2.5 小时车程' },
    ],
    notes: [
      '北汤泽：从登别温泉出发车程约 20–30 分钟，看完回酒店泡汤刚刚好，兼容性最高',
      '二世古 HANAZONO：周六场按 2025-26 雪季规律推测，2026-27 场次 12 月官宣后我再更新',
      '洞爷湖温泉冬花火在 2 月，与本次行程错过',
      '2026-27 年度各场次多数尚未官宣，建议 12 月中旬再确认一次',
      '信息来源：sorahanabi.com 北海道花火一览（2026-11-14 更新）及各祭典官网，出发前以官网为准',
    ],
    image: './images/guides/fireworks.webp',
    link: { label: '北海道花火大会一览（持续更新）', url: 'https://sorahanabi.com/hokkaido' },
  },
  {
    id: 'food',
    emoji: '🦀',
    title: '美食必吃清单',
    subtitle: '按我们的路线整理，不绕路',
    updatedAt: '2026-11-19',
    intro:
      '只收札幌、小樽、登别三地——就是我们行程经过的地方。汤咖喱、成吉思汗、海鲜丼、寿司、甜点五大件全覆盖，踩雷率低。',
    rows: [
      { label: '汤咖喱', value: 'GARAKU、Suage+（札幌排队名店，嫩鸡腿必点）' },
      { label: '成吉思汗', value: '达摩本店（薄野，炭火现烤羊肉）' },
      { label: '回转寿司', value: '根室花丸（高 CP 值，产地直送）' },
      { label: '海鲜丼', value: '二条市场大磯（海胆鲑鱼籽蟹腿三色丼）' },
      { label: '居酒屋', value: '串鸟（平价霸主，炭烤鸡肉串）' },
      { label: '小樽海鲜丼', value: '滝波食堂（三角市场排队神店，可自选配料）' },
      { label: '小樽寿司', value: '政寿司本店（80 年老铺，《将太的寿司》取景地）' },
      { label: '小樽炸鸡', value: '若鸡时代（炸半鸡定食，皮脆肉多汁）' },
      { label: '甜点', value: 'LeTAO 双层芝士、北菓楼梦不思议泡芙' },
      { label: '机场拉面', value: '一幻（虾汤拉面，新千岁拉面道场）' },
    ],
    notes: [
      '北菓楼小樽本馆元旦公休，1/1 别扑空；政寿司周三定休',
      '政寿司建议官网先预约，现场排队很久',
      '名店饭点排队 30 分钟起，踩开门时间去或错峰',
      '市场小店多收现金，备足日元',
    ],
    image: './images/guides/food.webp',
  },
  {
    id: 'souvenir',
    emoji: '🎁',
    title: '伴手礼清单',
    subtitle: '买什么、去哪买、怎么带',
    updatedAt: '2026-11-19',
    intro:
      '原则一句话：大头留到新千岁机场安检前一站买齐，免税还不占行李额；各地限定款才在当地门店买。',
    rows: [
      { label: '白色恋人', value: '经典第一名，白巧夹心猫舌饼干' },
      { label: '薯条三兄弟', value: '北海道带皮马铃薯，蓝盒帆立贝味更鲜' },
      { label: '六花亭', value: '葡萄奶油夹心、酒糖、草莓巧克力三大天王' },
      { label: 'Royce 生巧', value: '入口即化，记得找店员要冰袋' },
      { label: '北菓楼', value: '妖精之森年轮蛋糕、开拓小米果' },
      { label: '札幌农学校', value: '北海道大学认证的牛奶饼干' },
      { label: '特色杂货', value: '「熊出没注意」系列周边，黄黑配色超有梗' },
    ],
    notes: [
      '机场只卖畅销款，限定款（如六花亭酒糖）要在小樽/札幌门店买',
      'LeTAO 蛋糕需冷藏、保质期短，回国送人就别带了，现场吃掉',
      '狸小路 4 丁目土产店可一次买齐六花亭/ROYCE/白色恋人',
      '送闺蜜可选马油护唇膏、面膜类药妆',
    ],
    image: './images/guides/souvenir.webp',
  },
  {
    id: 'photo',
    emoji: '📸',
    title: '出片机位',
    subtitle: '随手拍都是壁纸的位置',
    updatedAt: '2026-11-19',
    intro:
      '都是行程顺路的机位，不用专门绕路。冬天北海道 16 点前日落，拍蓝调时刻要算好时间。',
    rows: [
      { label: '小樽运河', value: '浅草桥上拍仓库群全景，黄昏点灯后最佳' },
      { label: '天狗山', value: '日落前上山，先拍蓝调港湾再拍夜景' },
      { label: '大通公园', value: '雪夜 + 亮灯电视塔，东西轴线取景' },
      { label: '堺町通', value: '蒸汽钟整点前 1 分钟就位，抓拍喷气瞬间' },
      { label: '地狱谷', value: '栈道拐角拍蒸汽 + 红褐色岩壁 + 白雪' },
      { label: '北海道神宫', value: '雪鸟居正面，元旦早上人少干净' },
    ],
    notes: [
      '蓝调时刻：日落后约 20 分钟，天空深蓝色最出片',
      '手机注意保暖，低温掉电极快，贴身口袋放暖宝宝',
      '雪天拍人像穿亮色外套，白茫茫里最跳',
    ],
    image: './images/guides/photo.webp',
  },
  {
    id: 'xhs-sapporo',
    emoji: '🍠',
    title: '小红书同款 · 札幌逛吃',
    subtitle: '五刷北海道博主的私藏清单',
    updatedAt: '2026-11-19',
    intro:
      '来自小红书一位五刷北海道博主的笔记分享。全是本地人会去的店，和我们札幌三天行程高度重合，适合穿插进自由活动时间和宵夜时段。',
    rows: [
      { label: '北菓楼泡芙', value: '大丸百货 B1 就有，不用专门跑小樽' },
      { label: '弟子屈拉面', value: '鱼贝海鲜酱油汤底，落地第一餐候选' },
      { label: 'Smooch cafe', value: '中岛公园旁雪景咖啡，还能撸狗' },
      { label: 'がんちゃん家', value: '薄野隐蔽居酒屋，全是本地人' },
      { label: 'K.L.I.M', value: '薄野黑芝麻巴菲，体验札幌宵夜圣代文化' },
      { label: 'coron 本店', value: '面包当早餐，道产玉米洛斯提克要赶早' },
      { label: 'Sama 汤咖喱', value: '北大前店，炸猪排款口碑好' },
      { label: '北大マルシェ', value: '北海道大学里，猫头鹰冰激凌 + 道产牛乳' },
      { label: '日晴堂', value: '可丽饼 + 司康的下午茶选项' },
      { label: 'Sumiya', value: '烤肉，性价比不错' },
    ],
    notes: [
      '行李技巧：去登别前把大行李箱寄存在回程要住的札幌酒店（一般免费），轻装往返',
      'JR 票提前在札幌站取，指定席一起划好',
      '1/1 元旦大丸百货等商场休业，百货店里的店别安排在元旦',
      '来源：小红书笔记「第五次去北海道（第一篇）」（2025-10 发布）；店铺营业以现场为准',
    ],
    image: './images/guides/xhs-sapporo.webp',
    link: { label: '查看小红书原文', url: 'https://xhslink.cn/o/4kKKstoH7Cg' },
  },
]
