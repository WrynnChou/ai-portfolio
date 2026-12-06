// 北海道跨年之旅 · 时间轴卡片详情数据
// key 对应 itinerary.ts 中 TimelineItem 的 detailKey
// 文案为攻略口吻的常识性介绍；价格、营业时间等易变信息一律写「以现场/官网为准」
// 图片为 AI 生成的风格示意图（非实景照片，因 Wikimedia 源不可达改用生成图），800×450 WebP

export interface DetailFact {
  label: string // ≤4 字
  value: string // ≤15 字
}

export interface DetailImage {
  src: string // /images/details/xxx.webp
  alt: string
  credit: string // 作者名
  license: string // 如 CC BY-SA 3.0
  sourceUrl: string // Wikimedia Commons 描述页
}

export interface TimelineDetail {
  intro: string // 80–150 字
  highlights: string[] // 2–4 条，每条 ≤20 字
  facts?: DetailFact[]
  image?: DetailImage
}

// 北海道神宫雪鸟居图，Day1 跨年卡与 Day2 神宫卡共用
const jinguImage: DetailImage = {
  src: './images/details/jingu.webp',
  alt: '雪中的北海道神宫鸟居',
  credit: 'AI 生成示意图',
  license: '',
  sourceUrl: '',
}

export const details: Record<string, TimelineDetail> = {
  // ── Day 1 ──────────────────────────────────────────────
  odori: {
    intro:
      '大通公园是札幌的中央绿地，东西向横穿市中心约1.5公里，东端的札幌电视塔是地标。跨年夜这里没有倒计时活动，反而人少安静，积雪的长椅配上亮灯的电视塔，雪夜氛围拉满。饭后过来散步消食、拍拍照正好，顺路还能打卡时计台外观。',
    highlights: ['电视塔亮灯打卡', '雪夜散步人很少', '顺路看时计台外观'],
    facts: [
      { label: '位置', value: '市中心东西轴线' },
      { label: '长度', value: '约1.5公里' },
      { label: '费用', value: '免费' },
    ],
    image: {
      src: './images/details/odori.webp',
      alt: '冬季从札幌电视塔俯瞰大通公园雪景',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  'hatsumode-choice': {
    intro:
      '初詣是日本人新年的第一次参拜，为全家祈求一年的平安好运。北海道神宫跨年夜0点神门重开，数十万人冒雪倒数参拜，是札幌最有仪式感的新年瞬间。投币、摇铃、二礼二拍手一礼，再买枚御守求支签，就算完整体验过了。体力不够就选居酒屋方案，别硬撑。',
    highlights: ['0点神门重开倒数', '御守御神签必买', '人多拥挤注意保暖'],
    facts: [
      { label: '时刻', value: '0:00神门重开' },
      { label: '参拜', value: '免费' },
      { label: '贴士', value: '以官网公告为准' },
    ],
    image: jinguImage,
  },
  'first-crab': {
    intro:
      '落地第一顿当然要吃海。二条市场和札幌站周边都有开到傍晚的海鲜店，螃蟹三大天王——毛蟹、帝王蟹、松叶蟹里，毛蟹是北海道本地渔获，鲜甜性价比高。不想破费就点海鲜丼，海胆鲑鱼籽铺得满满一碗，同样满足。',
    highlights: ['毛蟹是北海道本地产', '海鲜丼看哪家排队', '市场小店多收现金'],
    facts: [
      { label: '预算', value: '以现场为准' },
      { label: '地点', value: '二条市场周边' },
    ],
  },

  // ── Day 2 ──────────────────────────────────────────────
  jingu: {
    intro:
      '北海道神宫是北海道最大的神社，1869年为镇守北海道开拓而建，供奉开拓三神。元旦是一年中最热闹的日子，参道两侧摆满甘酒、烤玉米和新年小吃摊，还能买到当年干支的限定土铃。想避开人潮就赶早，10点后人流量会明显上来。',
    highlights: ['元旦限定干支土铃', '参道摊位喝甘酒', '赶早避开人流高峰'],
    facts: [
      { label: '建成', value: '1869年' },
      { label: '参拜', value: '免费' },
      { label: '开放', value: '以官网公告为准' },
    ],
    image: jinguImage,
  },
  rokkatei: {
    intro:
      '六花亭是北海道最有代表性的老牌菓子铺，神宫茶屋是它开在北海道神宫境内的分店。这里有限定的判官饼——现烤的麻薯红豆饼，外脆内糯，趁热最好吃，配一杯热茶就是完美的初詣中场休息。盒装伴手礼建议回市区本店再买，种类更全。',
    highlights: ['神宫限定判官饼', '现烤出炉趁热吃', '伴手礼回本店买'],
    facts: [
      { label: '招牌', value: '判官饼' },
      { label: '位置', value: '神宫境内' },
      { label: '营业', value: '以店铺公告为准' },
    ],
  },
  zoo: {
    intro:
      '圆山动物园1951年开园，是北海道历史最久的动物园，藏在圆山公园的树林里。北极熊馆有水下观景隧道，运气好抬头就能看到北极熊从头顶游过；雪豹和小熊猫在雪天格外活跃——雪景配动物是冬季才有的限定画面，慢慢逛两三个小时刚好。',
    highlights: ['北极熊水下隧道', '雪天小熊猫更活跃', '元旦前后常有免票'],
    facts: [
      { label: '开园', value: '1951年' },
      { label: '门票', value: '以官网公告为准' },
      { label: '位置', value: '圆山公园内' },
    ],
    image: {
      src: './images/details/zoo.webp',
      alt: '圆山动物园雪树上的小熊猫',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  maruyama: {
    intro:
      '圆山公园是札幌市民的后山，保存着约70公顷的天然林，几百年的大树披上雪之后像走进雪国森林。从动物园出来顺路走一走，雪林里安静得只听得到踩雪声，和市区的热闹完全是两个世界。路面结冰多，穿防滑鞋慢慢走。',
    highlights: ['百年古树雪林道', '安静到只听踩雪声', '路面结冰慢点走'],
    facts: [
      { label: '面积', value: '约70公顷' },
      { label: '费用', value: '免费' },
      { label: '交通', value: '地铁圆山公园站' },
    ],
  },
  'soup-curry': {
    intro:
      '汤咖喱和成吉思汗烤羊肉是札幌的两大灵魂美食。汤咖喱是札幌原创，香料汤底配大块蔬菜和鸡腿，辣度、饭量都能自选；成吉思汗则是铁盘烤羊肉配豆芽，本地人标配冰啤酒。名店饭点都要排队，早点去或干脆避开正点。',
    highlights: ['辣度饭量都可自选', '成吉思汗配冰啤酒', '名店饭点要排队'],
    facts: [
      { label: '人均', value: '以店铺为准' },
      { label: '等位', value: '高峰30分钟起' },
    ],
  },

  // ── Day 3 ──────────────────────────────────────────────
  sankaku: {
    intro:
      '三角市场就在小樽站旁边走路1分钟，因地形得名，一条窄窄的坡道两侧挤满海鲜店。早上是渔港直送最新鲜的时候，蟹、海胆、牡丹虾堆成小山。点一碗自选海鲜丼当早午餐，站着看老板熟练开蟹也是体验的一部分。',
    highlights: ['小樽站步行1分钟', '海胆牡丹虾自选丼', '赶早市最新鲜'],
    facts: [
      { label: '位置', value: '小樽站旁' },
      { label: '时段', value: '早市最新鲜' },
      { label: '支付', value: '多收现金' },
    ],
  },
  canal: {
    intro:
      '小樽运河是大正时代填海修建的港湾运河，沿岸的红砖石造仓库群如今改成了咖啡馆和商店。冬天积雪覆在煤气灯和仓库屋顶上，是北海道最上镜的角落之一。白天从浅草桥拍全景，黄昏灯亮之后又是另一种氛围，值得两个时段各来一次。',
    highlights: ['浅草桥上拍全景', '黄昏点灯氛围最佳', '石造仓库群慢逛'],
    facts: [
      { label: '建成', value: '1923年' },
      { label: '全长', value: '约1140米' },
      { label: '费用', value: '免费' },
    ],
    image: {
      src: './images/details/canal.webp',
      alt: '雪夜的小樽运河雪灯之路',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  sakaimachi: {
    intro:
      '堺町通是小樽最热闹的商店街，大正到昭和初期的老建筑连成一排。音乐盒堂本馆门口的蒸汽钟是地标，每隔一刻钟喷着蒸汽报时。沿街逛北一硝子的玻璃器、六花亭和北菓楼的甜点，北菓楼的现做泡芙记得趁热吃。',
    highlights: ['蒸汽钟一刻钟一响', '北一硝子玻璃馆', '北菓楼泡芙必吃'],
    facts: [
      { label: '长度', value: '约900米' },
      { label: '蒸汽钟', value: '15分钟报时' },
      { label: '费用', value: '逛街免费' },
    ],
    image: {
      src: './images/details/sakaimachi.webp',
      alt: '小樽堺町通童话路口的蒸汽钟',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  letao: {
    intro:
      'LeTAO是从小樽起家的芝士蛋糕名店，双层芝士蛋糕风靡全日本，本店就在堺町通上。二楼堂食区可以点蛋糕配红茶的套餐，坐在窗边看楼下游客来来往往。本店限定款别处买不到，普通伴手礼可以留到机场再补，省得一路拎着。',
    highlights: ['招牌双层芝士蛋糕', '二楼堂食配红茶', '本店限定款别错过'],
    facts: [
      { label: '创立', value: '1998年' },
      { label: '位置', value: '堺町通' },
      { label: '套餐', value: '以店铺为准' },
    ],
  },
  tenguyama: {
    intro:
      '天狗山是小樽人的展望台，缆车约4分钟登顶，从山顶俯瞰小樽港和石狩湾的弧线。日落时分上山最好，先看蓝调时刻的港湾全景，天黑后城市灯光亮起，这片夜景被誉为北海道三大夜景之一。山顶风比山下大得多，暖宝宝贴好再出门。',
    highlights: ['缆车约4分钟登顶', '日落蓝调时刻最美', '山顶风大注意保暖'],
    facts: [
      { label: '海拔', value: '约532米' },
      { label: '夜景', value: '北海道三大之一' },
      { label: '缆车', value: '以官网公告为准' },
    ],
    image: {
      src: './images/details/tenguyama.webp',
      alt: '从天狗山俯瞰小樽港夜景',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  sushi: {
    intro:
      '小樽是渔港城市，寿司的鲜度天生占优，港边的老铺各有拥趸。政寿司、旭寿司都是本地人认可的名店，海胆、牡丹虾、鲱鱼是小樽的招牌。晚市热门时段要排队，想吃好就踩着开门时间去，或者干脆中午那顿就吃寿司。',
    highlights: ['海胆牡丹虾必点', '政寿司旭寿司', '踩开门时间免排队'],
    facts: [
      { label: '特色', value: '渔港直送' },
      { label: '预算', value: '以店铺为准' },
    ],
  },

  // ── Day 4 ──────────────────────────────────────────────
  nijo: {
    intro:
      '二条市场有上百年历史，被叫作札幌市民的厨房，清早开始就有渔贩叫卖。海鲜盖饭当早餐是定番，鲑鱼籽、海胆、蟹腿随便组合。市场小店以现金为主，部分摊位买了还能请店家现场加工。大件伴手礼别在这买，留到机场更轻松。',
    highlights: ['百年市民厨房', '海鲜盖饭当早餐', '备好现金'],
    facts: [
      { label: '历史', value: '超过100年' },
      { label: '时段', value: '清晨最新鲜' },
      { label: '支付', value: '现金为主' },
    ],
  },
  jigokudani: {
    intro:
      '地狱谷是约一万年前火山喷发留下的爆裂火口遗迹，至今处处喷着硫磺蒸汽，空气里都是温泉的味道。冬天白雪衬着红褐色岩壁和滚滚白汽，视觉冲击很强。沿木栈道走一圈约十分钟，体力够的话可以挑战大汤沼方向的步道，往返约一小时。',
    highlights: ['硫磺蒸汽很震撼', '木栈道一圈十分钟', '大汤沼往返一小时'],
    facts: [
      { label: '费用', value: '免费' },
      { label: '步道', value: '部分冬季封闭' },
      { label: '气味', value: '硫磺味浓' },
    ],
    image: {
      src: './images/details/jigokudani.webp',
      alt: '蒸汽弥漫的登别地狱谷',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
  'onsen-street': {
    intro:
      '登别温泉街不大，一条街走完也就十来分钟，但密度很高：温泉馒头、地狱谷布丁、药妆和伴手礼店一家挨一家。街中的阎魔堂定时有阎魔大王变脸机关秀，路过可以凑热闹。傍晚灯笼亮起后氛围最好，适合穿浴衣出来溜达。',
    highlights: ['地狱谷布丁必吃', '阎魔堂变脸秀', '傍晚灯笼最有氛围'],
    facts: [
      { label: '规模', value: '一条街十分钟' },
      { label: '时段', value: '傍晚最佳' },
    ],
  },
  bath: {
    intro:
      '到温泉旅馆的第一泡献给大浴场。日本温泉礼仪三条铁律：先在冲洗区把身体洗干净再入池；毛巾不能碰池水，顶在头上或放池边；泡完别再用淋浴把温泉成分冲掉。有纹身的话提前确认旅馆政策，部分浴场会要求贴遮盖贴。',
    highlights: ['先冲净再入池', '毛巾不碰池水', '泡前记得补水'],
    facts: [
      { label: '礼仪', value: '先洗后泡' },
      { label: '单次', value: '10–15分钟' },
      { label: '纹身', value: '先确认政策' },
    ],
  },
  kaiseki: {
    intro:
      '一泊二食的会席料理是温泉旅馆的重头戏，从前菜、刺身、烧物到锅物按顺序一道道上，用的都是当季北海道食材。节奏大概一个半小时，不用急，配一壶清酒慢慢吃。有忌口或过敏的话订房时备注好，旅馆都会提前调整。',
    highlights: ['当季北海道食材', '一道道慢慢上', '忌口提前备注'],
    facts: [
      { label: '形式', value: '一泊二食' },
      { label: '时长', value: '约1.5小时' },
    ],
  },
  'night-bath': {
    intro:
      '晚饭后披上浴衣去温泉街看夜景，回来刚好第二泡。雪夜的露天风吕是全程最治愈的时刻：身子泡在热汤里，雪花落在脸上，抬头就是星星。深夜人少更像包场，但雪天地面结冰，从更衣室到露天池那段路要格外小心。',
    highlights: ['露天池看雪看星', '深夜人少像包场', '地面结冰小心滑'],
    facts: [
      { label: '时段', value: '入夜后最佳' },
      { label: '注意', value: '慢走防滑' },
    ],
  },

  // ── Day 5 ──────────────────────────────────────────────
  'morning-bath': {
    intro:
      '晨汤是温泉旅馆的灵魂，很多人专程早起就为这一泡。清晨的大浴场常常只有两三个人，安静又暖和，泡完出来吃日式早餐刚刚好。不少旅馆早晚会男女汤轮换，早去的池子和昨晚不一样的话，就当多体验一种泉质。',
    highlights: ['清晨人少像包场', '泡完正好吃早餐', '男女汤早晚轮换'],
    facts: [
      { label: '时段', value: '6–9点最佳' },
      { label: '贴士', value: '早起10分钟' },
    ],
  },
  airport: {
    intro:
      '新千岁机场是北海道最强伴手礼基地，安检前就把白色恋人、六花亭、薯条三兄弟一站买齐还能免税。国内线三楼的拉面道场聚集了全道名店，一幻的虾汤拉面值得排；Royce巧克力世界和哆啦A梦乐园适合消磨候机时间。建议提前三小时到，慢慢逛。',
    highlights: ['拉面道场先吃饱', 'Royce巧克力世界', '伴手礼一站买齐'],
    facts: [
      { label: '楼层', value: '国内线3楼' },
      { label: '免税', value: '安检前买完' },
      { label: '建议', value: '提前3小时' },
    ],
    image: {
      src: './images/details/airport.webp',
      alt: '新千岁机场航站楼内景',
      credit: 'AI 生成示意图',
      license: '',
      sourceUrl: '',
    },
  },
}

// 一键导航：Google Maps 搜索关键词（日文地名，命中率高）
// key 对应 TimelineItem.detailKey；旅馆内活动（会席/夜泡/晨汤）不需要导航
export const mapQueries: Record<string, string> = {
  odori: '大通公園',
  'hatsumode-choice': '北海道神宮',
  'first-crab': '二条市場 札幌',
  jingu: '北海道神宮',
  rokkatei: '六花亭 神宮茶屋店',
  zoo: '札幌市円山動物園',
  maruyama: '円山公園 札幌',
  'soup-curry': 'スープカレーGARAKU',
  sankaku: '三角市場 小樽',
  canal: '小樽運河',
  sakaimachi: '堺町通り 小樽',
  letao: 'ルタオ本店 小樽',
  tenguyama: '小樽天狗山ロープウェイ',
  sushi: '政寿司 本店 小樽',
  nijo: '二条市場 札幌',
  jigokudani: '登別地獄谷',
  'onsen-street': '登別温泉 極楽通り商店街',
  bath: '第一滝本館 登別',
  airport: '新千歳空港',
  tanukikoji: '狸小路商店街',
}
