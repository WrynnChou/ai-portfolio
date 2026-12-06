export const CREATURES = {
  crawler: {
    name: '裂地甲虫', habitat: '地面', tip: '成群沿地表爬行，优先冲击塔基装甲。',
    air: false, speed: .23, health: 1, strike: 1, reach: .21, interval: .85,
  },
  runner: {
    name: '镰足快虫', habitat: '地面', tip: '血量低但速度快，底层速射能拦住它。',
    air: false, speed: .37, health: .62, strike: .75, reach: .21, interval: .72,
  },
  scout: {
    name: '薄翼侦虫', habitat: '空中', tip: '靠宽翼高速飞行，越过装甲直接攻击核心。',
    air: true, speed: .33, health: 1, strike: 1, reach: .16, interval: .85,
  },
  tank: {
    name: '棘甲重虫', habitat: '地面', tip: '速度慢、甲壳厚，贴近塔基后可造成更重的撞击。',
    air: false, speed: .145, health: 1.48, strike: 1.45, reach: .21, interval: 1.06,
  },
  spitter: {
    name: '酸囊喷虫', habitat: '地面', tip: '会停在塔外喷射酸液，尽早用地面火力处理。',
    air: false, speed: .21, health: .87, strike: .8, reach: .34, interval: 1.12,
  },
  bomber: {
    name: '重腹轰虫', habitat: '空中', tip: '飞得慢，腹部蓄力后会重击核心，优先用防空炮拦截。',
    air: true, speed: .23, health: 1.42, strike: 1.65, reach: .16, interval: 1.14,
  },
};

export function waveQueue(wave) {
  let flyers = 0;
  let walkers = 0;
  return Array.from({ length: 6 + 4 * wave }, (_, index) => {
    const air = wave > 1 && (index + wave) % (wave >= 4 ? 3 : 4) === 0;
    let kind;
    if (air) {
      kind = wave >= 5 && flyers % 2 === 1 ? 'bomber' : 'scout';
      flyers++;
    } else {
      const group = walkers++ % 6;
      kind = wave >= 4 && group === 4 ? 'spitter'
        : wave >= 3 && group === 3 ? 'tank'
        : wave >= 2 && group === 1 ? 'runner' : 'crawler';
    }
    return {
      time: index * Math.max(.27, .75 - .075 * wave),
      side: (air ? Math.floor((flyers - 1) / 2) + wave : index + wave) % 2 ? -1 : 1,
      air, kind,
    };
  });
}
