/**
 * SnakeGame 纯逻辑核心模块（无 DOM / window / localStorage 依赖，可在 Node 中直接 require）。
 * UMD 导出：浏览器挂 window.SnakeLogic，Node 用 module.exports。
 *
 * 坐标系：左上角为 (0,0)，x 向右，y 向下。
 * 所有游戏状态保存在一个纯 JS 对象中，构造、tick、重置都只改这个对象。
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SnakeLogic = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DIRECTIONS = {
    up:    { x: 0, y: -1 },
    down:  { x: 0, y: 1 },
    left:  { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  // 不允许直接掉头（180°），否则等于自杀
  var OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

  var DEFAULTS = {
    width: 24,          // 网格宽（格数）
    height: 18,         // 网格高（格数）
    initialLength: 3,   // 起始蛇长（休闲向，短）
    baseInterval: 180,  // 初始移动间隔（毫秒），越大越慢
    minInterval: 90,    // 最快速度下限
    speedUpStep: 6,     // 每吃一个食物 interval 减少的量（小幅提速，难度不大）
    foodScore: 10,      // 每个食物的基础分
    // ---- 功能 A：技能点与升级 ----
    skillPointInterval: 150, // 每 N tick 尝试刷一个技能点（180ms/tick 时 ≈ 30 秒）
    slowDuration: 40,        // 「时间减缓」持续 tick 数
    slowBonus: 70,           // 减速期间 interval 增加量（ms），移动明显变慢但可控
    doubleDuration: 60,      // 「双倍得分」持续 tick 数
    doubleMultiplier: 2,     // 双倍得分倍率
    shortenAmount: 4,        // 「轻盈瘦身」缩减的节数（不会低于初始长度）
    // ---- 功能 B：关卡 ----
    levelThresholds: [100, 300, 500], // 分数达到 levelThresholds[level-1] 依次结算各关（最后一关达标即通关）
    // ---- 功能 C：狂暴模式 ----
    frenzyMinInterval: 111, // 距上次狂暴结束（或开局）的随机触发间隔下限（tick 数；≈20s @ baseInterval 180ms/tick）
    frenzyMaxInterval: 167, // 随机触发间隔上限（≈30s @ 180ms/tick）；frenzyMinInterval 传 Infinity 可关闭狂暴
    frenzyDuration: 44,     // 狂暴持续 tick 数（≈8s @ 180ms/tick）
    frenzySpeedMult: 1.3,   // 狂暴加速倍率：有效 interval = 基础 interval ÷ frenzySpeedMult
    frenzyScoreMult: 2,     // 狂暴吃食物得分倍率（与 double 升级乘区叠乘）
    // ---- 功能 E：护盾加强 / 无敌（V5） ----
    shieldInvincibleMs: 500,    // 护盾抵挡一次撞击后附赠的无敌时长（ms；按 baseInterval 折算 tick，见 msToTicks）
    invincibleDurationMs: 5000, // 「无敌时刻」升级立即获得的无敌时长（ms；默认 ≈5s @ 180ms/tick = 28 tick）
    // ---- 功能 F：更多升级（V5） ----
    luckyCoins: 2,   // 「幸运星」立即获得的金币数（配合金币系统）
    hasteDuration: 20, // 「疾风步」持续 tick 数
    hasteBonus: 40,    // 疾风步期间 interval 减少量（ms，与 slow 加性叠加后再统一钳制下限）
    // ---- 功能 G：金币（V5） ----
    coinsEvery: 100,   // 本局每累计得 N 分获得 1 金币（按吃食实际得分累进，余数保留到下次）
    // ---- 功能 H：Boss 关（V6，L3 鬼脸墙 Boss + 红色能量点） ----
    bossMaxHp: 10,              // Boss 血量上限（Infinity 关闭 Boss 与红点）
    bossLength: 8,              // 鬼脸墙初始高度（格），崩坏时逐段垮掉
    bossMinX: 12,               // Boss 水平移动带左边界（格，含）
    bossMaxX: 21,               // Boss 水平移动带右边界（格，含）
    bossTurnChance: 0.35,       // 每个运动阶段结束时换向概率（state.rng 驱动，可注入 seed）
    bossMoveChoices: [1, 1, 2, 3, 4, 6], // 「走 k 格」候选（非等距分布：短促快移为主、偶发长突进）
    bossPauseChoices: [0, 1, 2, 4, 7],   // 「停 d tick」候选（非等距分布：有的不停、有的长停顿）
    bossCollapseAmount: 2,      // 每次崩坏垮掉的墙段数（顶部/底部各一半，从碰撞集合移除）
    redPointInterval: 45,       // 红点刷出周期（tick；180ms/tick 时 ≈8 秒；Infinity 关闭）
    redPointScoreMult: 2        // 吃红点得分倍率（与双倍升级 / 狂暴两个乘区叠乘）
  };

  /** 升级候选池（UI 只负责展示，数值取自 config）；V5 起含无敌/幸运星/疾风步 */
  var UPGRADE_POOL = [
    { id: 'slow',       name: '时间减缓' },
    { id: 'double',     name: '双倍得分' },
    { id: 'shorten',    name: '轻盈瘦身' },
    { id: 'shield',     name: '能量护盾' },
    { id: 'invincible', name: '无敌时刻' },
    { id: 'lucky',      name: '幸运星' },
    { id: 'haste',      name: '疾风步' }
  ];

  /**
   * 皮肤表（V5）：纯数据，不含任何持久化逻辑（累计金币/已拥有/装备态都在 UI 层）。
   * 第一款免费，价格递增；UI 按当前装备皮肤的 head/body/glow 渲染蛇，
   * 护盾金色与无敌闪烁等状态特效优先级高于皮肤色。
   */
  var SKINS = [
    { id: 'neon',   name: '霓虹原色', head: '#00ffcc', body: '#7d6bff', glow: '#00ffcc', price: 0 },
    { id: 'ember',  name: '熔核橙焰', head: '#ff9f1a', body: '#d1495b', glow: '#ff9f1a', price: 3 },
    { id: 'toxic',  name: '剧毒绿脉', head: '#a8ff3e', body: '#4caf50', glow: '#a8ff3e', price: 5 },
    { id: 'frost',  name: '霜蓝极寒', head: '#4facfe', body: '#8e9eab', glow: '#4facfe', price: 8 },
    { id: 'golden', name: '鎏金王蛇', head: '#ffd54a', body: '#a67c00', glow: '#ffd54a', price: 12 }
  ];

  /** 把矩形区域展开成格子数组（关卡砖块布局用） */
  function rectCells(x0, y0, w, h) {
    var cells = [];
    for (var y = y0; y < y0 + h; y++) {
      for (var x = x0; x < x0 + w; x++) cells.push({ x: x, y: y });
    }
    return cells;
  }

  /**
   * 关卡表：name 供 UI 展示，bricks 为本关砖块坐标（V6 重新分配）。
   * 所有布局都避开出生点区域（蛇出生在 x≈width/4、y=height/2 附近），
   * 并保留中央横向通道，保证通行空间充足（休闲难度）。
   * V6：L1 移除历史遗留的 8 块角落砖（空场教学关，与旧版体验一致）；
   *     L2 承接原 L1 的 8 块角落砖并适度增加（四角 + 中场边缘阵列）；
   *     L3 仅保留少量装饰砖——Boss 才是主角，静态砖不抢戏（且全部远离 Boss 移动带）。
   */
  var LEVELS = [
    // L1 霓虹入口：教学关，空场
    { name: '霓虹入口', bricks: [] },
    {
      // L2 脉冲回廊：原 L1 的 8 块角落砖（18-19, 3-4 / 18-19, 13-14）+ 左侧对称角落 + 中场边缘小块
      name: '脉冲回廊',
      bricks: rectCells(18, 3, 2, 2).concat(rectCells(18, 13, 2, 2),
        rectCells(3, 3, 2, 2), rectCells(3, 13, 2, 2),
        rectCells(10, 2, 3, 2), rectCells(10, 14, 3, 2))
    },
    {
      // L3 虚空核心：少量装饰砖（远左侧上下角），中央与右侧留给 Boss 战
      name: '虚空核心',
      bricks: rectCells(2, 3, 2, 2).concat(rectCells(2, 13, 2, 2))
    }
  ];

  /**
   * 随机抽取下一次狂暴的触发间隔（tick 数），取自 [frenzyMinInterval, frenzyMaxInterval]。
   * 随机源走 state.rng（默认 Math.random，可在 createGame 注入，保证可测试 / 可 seed）。
   * frenzyMinInterval 传 Infinity 表示关闭狂暴（返回 Infinity，倒计时永不归零）。
   */
  function rollFrenzyDelay(state) {
    var cfg = state.config;
    var min = cfg.frenzyMinInterval, max = cfg.frenzyMaxInterval;
    if (!isFinite(min)) return Infinity;
    var lo = Math.max(1, Math.min(min, max));
    var hi = Math.max(min, max);
    return lo + Math.floor(state.rng() * (hi - lo + 1));
  }

  /** 重置本关统计（开局 / 确认进入下一关时调用）：用时与操作数清零 */
  function resetLevelStats(state) {
    state.levelStats.timeMs = 0;
    state.levelStats.moves = 0;
  }

  /**
   * 毫秒换算为无敌 tick 数（V5）：以基础 tick（config.baseInterval ≈ 180ms/tick）为时钟基准向上取整，
   * 与狂暴时长的口径一致（tick 实际耗时随提速/狂暴变化，此处取基础值保证确定性、可测试）。
   * 例：shieldInvincibleMs 500 ÷ 180 ≈ 2.78 → 3 tick；invincibleDurationMs 5000 ÷ 180 ≈ 27.8 → 28 tick。
   */
  function msToTicks(state, ms) {
    return Math.max(0, Math.ceil(ms / state.config.baseInterval));
  }

  /**
   * 把蛇重置回初始出生状态（V5）：位置回到正中出生点、长度回归 config.initialLength、
   * 方向重置为初始方向（朝右）。进入新关卡时调用，先于铺砖（砖块避开出生区）。
   */
  function resetSnake(state) {
    var cfg = state.config;
    var startY = Math.floor(cfg.height / 2);
    var startX = Math.floor(cfg.width / 4);
    var snake = [];
    for (var i = 0; i < cfg.initialLength; i++) {
      snake.push({ x: startX - i, y: startY });
    }
    state.snake = snake;
    state.direction = 'right';
    state.pendingDirection = 'right';
  }

  /** 结束狂暴并清除剩余时长（游戏结束 / 通关时调用）：终态不残留加速与倍率 */
  function endFrenzy(state) {
    state.frenzy.active = false;
    state.frenzy.remaining = 0;
  }

  /**
   * 创建一局新游戏的状态对象。
   * @param {object} [options] 可覆盖 DEFAULTS 中的任意字段；options.rng 可注入随机源（默认 Math.random）
   * @param {number} [options.level] V7：起始关卡（1 ~ LEVELS.length，默认 1）。越界处理选"回退"：
   *   小于 1 回到 1、大于 LEVELS.length 回到最后一关（不抛错——UI 层已做解锁限制，逻辑层保持宽松；
   *   非法值同样回退到 1）。level 与 rng 同为状态级注入，不进 config：resetGame 不传 level 时
   *   自然回到第 1 关（封面"再来一局"语义）。从中间关开始：分数从 0、蛇为初始长度、该关砖块 /
   *   Boss 规则照常（L3 确认开跑时照常生成 Boss）、本关统计照常清零（startLevel）。
   * @returns {object} 纯 JS 状态对象
   */
  function createGame(options) {
    options = options || {};
    var cfg = {};
    for (var k in DEFAULTS) cfg[k] = DEFAULTS[k];
    for (var k2 in options) cfg[k2] = options[k2];
    if ('rng' in cfg) delete cfg.rng;   // rng 是状态级注入，不进 config
    if ('level' in cfg) delete cfg.level; // V7：level 是状态级注入，不进 config（resetGame 默认回第 1 关）
    var startLevel = 1;
    if ('level' in options) {
      var lvOpt = Math.floor(Number(options.level));
      if (isFinite(lvOpt)) startLevel = Math.max(1, Math.min(LEVELS.length, lvOpt)); // 越界回退（见上注释）
    }

    // 蛇从左侧中部出发，朝右
    var startY = Math.floor(cfg.height / 2);
    var startX = Math.floor(cfg.width / 4);
    var snake = [];
    for (var i = 0; i < cfg.initialLength; i++) {
      snake.push({ x: startX - i, y: startY });
    }

    var state = {
      config: cfg,
      snake: snake,                 // 数组，snake[0] 为蛇头
      direction: 'right',
      pendingDirection: 'right',    // 本 tick 内缓存的转向，避免一帧内 180° 掉头
      food: null,
      score: 0,
      ticks: 0,
      interval: cfg.baseInterval,   // 当前移动间隔（毫秒）
      status: 'ready',              // 'ready' | 'levelintro' | 'running' | 'upgrade' | 'levelclear' | 'won' | 'over'
      width: cfg.width,
      height: cfg.height,
      // ---- 功能 A：技能点 / 升级 ----
      skillPoint: null,             // 场上技能点 { x, y } | null
      skillClock: 0,                // 距离"场上无技能点"（开局/刷出/被吃掉）已过的 tick 数
      shield: false,                // 一次性护盾：抵消下一次致命撞击
      effects: { slow: 0, double: 0, haste: 0 }, // 激活升级效果的剩余 tick 数（V5 起含疾风步 haste）
      // ---- 功能 B：关卡 ----
      level: startLevel,            // 当前关卡（1 起；V7：可由 createGame({ level }) 指定起始关）
      bricks: [],                   // 当前关卡砖块 [{ x, y }, ...]，撞砖 gameOver（reason='brick'）
      // ---- 功能 C：关卡结算 ----
      levelStats: {                 // 本关统计（每关开始时清零）
        timeMs: 0,                  // 本关用时：Σ(每个已过 running tick 当时的 getInterval)（ms）；秒 = timeMs / 1000
        moves: 0                    // 本关操作数：changeDirection 被成功接受的次数
      },
      // ---- 功能 D：狂暴模式 ----
      frenzy: { active: false, remaining: 0 }, // 狂暴进行中（remaining 为剩余 tick 数，仅 running 时递减）
      nextFrenzyIn: 0,              // 距下次狂暴触发剩余 tick 数（到 0 触发；Infinity 表示关闭）
      // ---- 功能 E：无敌（V5） ----
      invincibleTicks: 0,           // 无敌剩余 tick 数（>0 时撞墙/砖/身一律原地挡下、不判死、不消耗护盾）
      // ---- 功能 G：金币（V5） ----
      coins: 0,                     // 本局金币：resetGame（新一局）时归零；游戏结束瞬间由 UI 累加进累计金币
      coinProgress: 0,              // 计币进度：本局得分对 coinsEvery 的余数累积，凑满即 +1 金币
      // ---- 功能 H：Boss 关（V6，仅 L3） ----
      boss: null,                   // 鬼脸墙 Boss { hp, maxHp, cells, dir, moveLeft, pauseLeft, hitFlash, defeated } | null
      redPoint: null,               // 场上红色能量点 { x, y } | null（仅 L3，吃它 ×2 得分并令 Boss -1 HP）
      redClock: 0,                  // 距"场上无红点"（进关/刷出/被吃掉）已过的 tick 数
      rng: options.rng || Math.random // 可注入随机源（测试可替换为 seed 生成器），默认 Math.random
    };
    state.nextFrenzyIn = rollFrenzyDelay(state);
    applyLevel(state);
    placeFood(state);
    return state;
  }

  /** 判断某格是否被蛇身占用 */
  function isSnakeAt(state, x, y) {
    for (var i = 0; i < state.snake.length; i++) {
      if (state.snake[i].x === x && state.snake[i].y === y) return true;
    }
    return false;
  }

  /** 判断某格是否是砖块 */
  function isBrickAt(state, x, y) {
    for (var i = 0; i < state.bricks.length; i++) {
      if (state.bricks[i].x === x && state.bricks[i].y === y) return true;
    }
    return false;
  }

  /**
   * 按 state.level 应用关卡布局：砖块剔除越界格与蛇身占用格
   * （过关瞬间蛇可能已在布局格上，不允许凭空砌砖杀蛇），
   * 被砖块覆盖的食物重新放置、技能点直接清除。
   */
  function applyLevel(state, result) {
    var layout = (LEVELS[state.level - 1] && LEVELS[state.level - 1].bricks) || [];
    var bricks = [];
    for (var i = 0; i < layout.length; i++) {
      var c = layout[i];
      if (c.x < 0 || c.y < 0 || c.x >= state.width || c.y >= state.height) continue;
      if (isSnakeAt(state, c.x, c.y)) continue;
      bricks.push({ x: c.x, y: c.y });
    }
    state.bricks = bricks;
    if (state.food && isBrickAt(state, state.food.x, state.food.y)) placeFood(state);
    if (state.skillPoint && isBrickAt(state, state.skillPoint.x, state.skillPoint.y)) state.skillPoint = null;
    if (result) {
      result.levelUp = state.level;
      result.bricks = state.bricks;
    }
  }

  /**
   * 吃食物后检查是否达到本关结算阈值（config.levelThresholds[level-1]，传 Infinity 可关闭）：
   * 达到则暂停游戏等待玩家确认。最后一关达标 -> status='won'（全部通关，可重开）；
   * 否则 -> status='levelclear'，由 UI 弹过关面板，确认后调用 advanceLevel 进关。
   */
  function checkLevelClear(state, result) {
    var th = state.config.levelThresholds || [];
    var target = th[state.level - 1];
    if (target === undefined || state.score < target) return;
    if (state.level >= LEVELS.length) {
      state.status = 'won';
      endFrenzy(state); // 终态清除狂暴，避免残留倍率/加速
      result.won = true;
    } else {
      state.status = 'levelclear';
      result.levelClear = true;
    }
  }

  /**
   * 随机放一个不在蛇身上、不在砖块上的食物（确定性备用：线性扫描第一个空格）。
   */
  function placeFood(state) {
    var free = [];
    for (var y = 0; y < state.height; y++) {
      for (var x = 0; x < state.width; x++) {
        if (!isSnakeAt(state, x, y) && !isBrickAt(state, x, y) && !isBossCellAt(state, x, y)) free.push({ x: x, y: y });
      }
    }
    if (free.length === 0) {
      state.food = null; // 棋盘占满，理论上的通关情况
      return;
    }
    state.food = free[Math.floor(Math.random() * free.length)];
  }

  /**
   * 刷出技能点：随机选一个不在蛇身、食物、砖块、Boss 墙上的空格。
   * 场上已有技能点时返回现有的（不叠加刷屏）。
   * @returns {{x:number,y:number}|null}
   */
  function spawnSkillPoint(state) {
    if (state.skillPoint) return state.skillPoint;
    var free = [];
    for (var y = 0; y < state.height; y++) {
      for (var x = 0; x < state.width; x++) {
        if (isSnakeAt(state, x, y) || isBrickAt(state, x, y) || isBossCellAt(state, x, y)) continue;
        if (state.food && state.food.x === x && state.food.y === y) continue;
        free.push({ x: x, y: y });
      }
    }
    if (free.length === 0) {
      state.skillPoint = null;
      return null;
    }
    state.skillPoint = free[Math.floor(Math.random() * free.length)];
    return state.skillPoint;
  }

  /**
   * 判断某格是否是 Boss 墙格（V6）
   */
  function isBossCellAt(state, x, y) {
    var boss = state.boss;
    if (!boss || boss.defeated) return false;
    for (var i = 0; i < boss.cells.length; i++) {
      if (boss.cells[i].x === x && boss.cells[i].y === y) return true;
    }
    return false;
  }

  /**
   * 生成鬼脸墙 Boss（V6）：一堵竖直墙（bossLength 格，纵向居中），水平移动带 [bossMinX, bossMaxX]。
   * 仅在 L3 确认开跑（startLevel）时调用；bossMaxHp 传 Infinity 表示关闭 Boss（boss 置 null）。
   * 出生位置取移动带中点，与蛇出生区（x≈width/4）天然分离；L3 静态砖全部远离移动带。
   */
  function spawnBoss(state) {
    var cfg = state.config;
    if (!isFinite(cfg.bossMaxHp)) { state.boss = null; return null; }
    var len = Math.max(2, Math.min(cfg.bossLength, state.height - 2));
    var y0 = Math.floor((state.height - len) / 2);
    var lo = Math.max(0, Math.min(cfg.bossMinX, cfg.bossMaxX));
    var hi = Math.min(state.width - 1, Math.max(cfg.bossMinX, cfg.bossMaxX));
    var x = Math.floor((lo + hi) / 2);
    var cells = [];
    for (var y = y0; y < y0 + len; y++) cells.push({ x: x, y: y });
    state.boss = {
      hp: cfg.bossMaxHp,          // 当前血量
      maxHp: cfg.bossMaxHp,       // 血量上限（崩坏节奏按 maxHp - hp 计）
      cells: cells,               // 当前碰撞集合（竖条，y 升序；崩坏时从两端移除）
      dir: -1,                    // 水平移动方向：-1 向左 / +1 向右
      moveLeft: 0,                // 当前「走」阶段剩余格数（首 tick 进入阶段抽取）
      pauseLeft: 0,               // 当前「停」阶段剩余 tick 数
      hitFlash: 0,                // 受击红眼剩余 tick 数（UI 层读取做红眼反馈）
      defeated: false             // 击破标记：墙段全垮、不再碰撞
    };
    return state.boss;
  }

  /**
   * Boss 运动阶段抽取（V6「快慢刀」不规则运动）：
   * 每个阶段 = 「走 k 格 → 停 d tick」，k / d 分别从非等距候选分布中抽取
   * （k 短促为主、偶发长突进；d 有的不停、有的长停顿），并以 bossTurnChance 概率换向——
   * 整体有节奏感但无法一眼看穿。随机源全部走 state.rng（可注入 seed 保证测试确定性）。
   */
  function rollBossPhase(state, boss) {
    var cfg = state.config;
    var mc = cfg.bossMoveChoices, pc = cfg.bossPauseChoices;
    boss.moveLeft = mc[Math.floor(state.rng() * mc.length)];
    boss.pauseLeft = pc[Math.floor(state.rng() * pc.length)];
    if (state.rng() < cfg.bossTurnChance) boss.dir = -boss.dir;
  }

  /**
   * Boss 随 tick 水平移动一步（V6）。仅在 status==='running' 的 tick 内被调用，
   * upgrade / levelintro / levelclear / over / won 冻结状态 tick 为 no-op，Boss 天然静止。
   * 移动约束（策略注释）：
   *  - 不出移动带：目标列越界则换向并本 tick 原地不动（边界即"墙"）；
   *  - 不穿静态砖：目标列任一格是砖则本 tick 不动（防御性检查，L3 布局保证砖不在带内）；
   *  - 不压蛇：移动前若目标列任一格与蛇头/蛇身重叠，则该 tick 不动（阶段照常推进，
   *    下一 tick 重试）——Boss 永远压不死蛇，只等蛇让开或自己换向。
   */
  function bossStep(state) {
    var boss = state.boss;
    if (!boss || boss.defeated || boss.cells.length === 0) return;
    var cfg = state.config;
    if (boss.hitFlash > 0) boss.hitFlash--;
    if (boss.pauseLeft > 0) { boss.pauseLeft--; return; } // 停顿阶段（"慢刀"）
    if (boss.moveLeft <= 0) {
      rollBossPhase(state, boss); // 「走 k → 停 d → 可能换向」新阶段
      if (boss.pauseLeft > 0) { boss.pauseLeft--; return; }
    }
    var nx = boss.cells[0].x + boss.dir;
    if (nx < cfg.bossMinX || nx > cfg.bossMaxX) {
      boss.dir = -boss.dir; // 出界：换向，本 tick 不动
      if (boss.moveLeft > 0) boss.moveLeft--;
      return;
    }
    for (var i = 0; i < boss.cells.length; i++) {
      var c = boss.cells[i];
      if (isBrickAt(state, nx, c.y)) { if (boss.moveLeft > 0) boss.moveLeft--; return; } // 不穿砖
      if (isSnakeAt(state, nx, c.y)) { if (boss.moveLeft > 0) boss.moveLeft--; return; } // 压蛇保护：本 tick 不动
    }
    for (var j = 0; j < boss.cells.length; j++) boss.cells[j].x = nx;
    if (boss.moveLeft > 0) boss.moveLeft--;
  }

  /**
   * Boss 扣血与崩坏 / 击破（V6）：吃红点命中时调用。
   *  - 每掉 3 点血（maxHp - hp 为 3 的倍数，如 10→7、7→4）发生崩坏：顶部/底部各垮掉
   *    bossCollapseAmount 的一半墙段，从碰撞集合移除并随 tick 事件返回（UI 播震屏/碎裂）；
   *  - 血量到 0：击破——全部墙段垮掉、红点清除，第 3 关直接达成通关条件。
   *    自洽性说明：L3 即最终关，"Boss 击破 ≡ 通关条件达成"，与吃食物达阈值同一语义
   *    直达 status='won'（endFrenzy + result.won），不走 levelclear——结算面板属于分数达标路径。
   */
  function damageBoss(state, result) {
    var boss = state.boss;
    if (!boss || boss.defeated) return;
    var cfg = state.config;
    boss.hp--;
    boss.hitFlash = 3; // 受击红眼 3 tick（UI 层读取）
    if (boss.hp <= 0) {
      result.bossDefeated = { cells: boss.cells.slice() };
      boss.cells = [];
      boss.defeated = true;
      state.redPoint = null;
      endFrenzy(state); // 终态清除狂暴（与 checkLevelClear 的 won 分支一致）
      state.status = 'won';
      result.won = true;
      result.score = state.score;
      return;
    }
    // 血量 1 时不再崩坏：最后一滴血直接留给击破（0 血全部墙段一起垮），
    // 保证满血到 1 血全程恰好两次崩坏（10→7、7→4），不出现第三次震屏。
    if (boss.hp > 1 && (boss.maxHp - boss.hp) % 3 === 0) {
      var amount = Math.min(cfg.bossCollapseAmount, boss.cells.length);
      if (amount > 0) {
        var topN = Math.ceil(amount / 2);       // 顶部垮掉 ⌈a/2⌉ 段
        var botN = amount - topN;               // 底部垮掉 ⌊a/2⌋ 段
        var removed = boss.cells.splice(0, topN);
        if (botN > 0) removed = removed.concat(boss.cells.splice(boss.cells.length - botN, botN));
        result.bossCollapsed = { cells: removed, hp: boss.hp };
      }
    }
  }

  /**
   * 刷出红色能量点（V6）：随机选一个不在蛇身/砖块/Boss 墙/食物/技能点上的空格。
   * 仅 L3 且 Boss 存活时由 tick 周期调用；与食物、技能点互不冲突。
   */
  function spawnRedPoint(state) {
    var free = [];
    for (var y = 0; y < state.height; y++) {
      for (var x = 0; x < state.width; x++) {
        if (isSnakeAt(state, x, y) || isBrickAt(state, x, y) || isBossCellAt(state, x, y)) continue;
        if (state.food && state.food.x === x && state.food.y === y) continue;
        if (state.skillPoint && state.skillPoint.x === x && state.skillPoint.y === y) continue;
        free.push({ x: x, y: y });
      }
    }
    if (free.length === 0) {
      state.redPoint = null;
      return null;
    }
    state.redPoint = free[Math.floor(Math.random() * free.length)];
    return state.redPoint;
  }

  /**
   * 请求转向。只在游戏运行中生效；同 tick 内不允许反向掉头。
   * 校验同时针对"本 tick 实际走向"（state.direction）与"已缓存的转向"
   * （state.pendingDirection）：相对实际走向的 180° 输入必须丢弃，
   * 否则一 tick 内"上+左"连按会原地逆向撞进自己第一节身体。
   * @returns {boolean} 是否接受该转向
   */
  function changeDirection(state, dir) {
    if (state.status !== 'running') return false;
    if (!DIRECTIONS[dir]) return false;
    var effective = state.pendingDirection;
    if (dir === effective || dir === OPPOSITE[effective]) return false;
    if (dir === OPPOSITE[state.direction]) return false;
    state.pendingDirection = dir;
    state.levelStats.moves++; // 被成功接受的转向计入本关操作数
    return true;
  }

  /**
   * 护盾抵消一次致命撞击：消耗护盾、本 tick 停在原地不判死；
   * V5：抵挡后附赠 shieldInvincibleMs 的无敌时间（取 max，不缩短已有的更长无敌）。
   */
  function consumeShield(state, result) {
    if (!state.shield) return false;
    state.shield = false;
    state.invincibleTicks = Math.max(state.invincibleTicks, msToTicks(state, state.config.shieldInvincibleMs));
    result.shieldUsed = true;
    result.score = state.score;
    return true;
  }

  /**
   * 无敌挡下一次致命撞击（V5）：与护盾抵挡一致——本 tick 原地不动（moved:false）、不判死、
   * 不消耗护盾（护盾留给无敌结束后的下一次撞击）；无敌剩余 tick 数在挡下时消耗 1。
   */
  function blockByInvincibility(state, result) {
    if (state.invincibleTicks <= 0) return false;
    state.invincibleTicks--;
    result.invincibleBlocked = true;
    result.score = state.score;
    return true;
  }

  /**
   * 推进一步（一个 tick）。游戏未运行（ready / levelintro / upgrade / levelclear / won / over）
   * 时调用是安全的 no-op：levelintro 与 upgrade / levelclear 一致，世界与全部计时（狂暴、
   * 技能点周期、效果持续）一并冻结。
   * @returns {object} 本 tick 结果事件：
   *   原有字段 { moved, ate, food, gameOver, score, reason }
   *   新增字段 { skillUp, shieldUsed, invincibleBlocked, skillPointSpawned, levelClear, won, frenzyStart, frenzyEnd,
   *              bossHit, bossCollapsed, bossDefeated, redPointSpawned }（V6 Boss 关增量字段，缺省即 undefined）
   *   reason: null | 'wall' | 'self' | 'brick' | 'boss'（V6 新增：撞鬼脸墙）
   *   （levelUp / bricks 改由 advanceLevel 的返回值提供：确认进关时才换关铺砖）
   */
  function tick(state) {
    var result = { moved: false, ate: false, food: null, gameOver: false, score: state.score, reason: null };
    if (state.status !== 'running') return result;

    // 狂暴触发倒计时：仅 running 推进（upgrade / levelclear / over 中随 tick no-op 一并冻结）。
    // 距上次狂暴结束（或开局）随机间隔 tick 数到 0 时本 tick 触发；狂暴期间不重复触发；
    // nextFrenzyIn 为 Infinity（关闭狂暴）时永不归零。
    if (!state.frenzy.active) {
      if (state.nextFrenzyIn > 0) state.nextFrenzyIn--;
      if (state.nextFrenzyIn <= 0) {
        state.frenzy.active = true;
        state.frenzy.remaining = state.config.frenzyDuration;
        result.frenzyStart = true;
      }
    }

    // V6：Boss 随 tick 移动（仅 running 可达此处；冻结状态 tick 已 no-op 返回，Boss 天然静止）。
    // Boss 先动、蛇后动：蛇撞向 Boss 新位置按碰撞判死，蛇躲开 Boss 刚离开的空格算作走位成功。
    bossStep(state);

    state.direction = state.pendingDirection;
    var d = DIRECTIONS[state.direction];
    var head = state.snake[0];
    var nx = head.x + d.x;
    var ny = head.y + d.y;

    // 撞墙（V5 判定顺序：无敌 > 护盾 > 死亡；无敌挡下不消耗护盾）
    if (nx < 0 || ny < 0 || nx >= state.width || ny >= state.height) {
      if (blockByInvincibility(state, result)) return result;
      if (consumeShield(state, result)) return result;
      state.status = 'over';
      endFrenzy(state); // 终态清除狂暴（UI 同步恢复视觉/音乐）
      result.gameOver = true;
      result.reason = 'wall';
      return result;
    }

    // 撞砖块（V5：同上，无敌 > 护盾 > 死亡）
    if (isBrickAt(state, nx, ny)) {
      if (blockByInvincibility(state, result)) return result;
      if (consumeShield(state, result)) return result;
      state.status = 'over';
      endFrenzy(state);
      result.gameOver = true;
      result.reason = 'brick';
      return result;
    }

    // 撞 Boss 墙（V6：判定链同墙/砖——无敌 > 护盾 > 死亡；reason='boss'）
    if (isBossCellAt(state, nx, ny)) {
      if (blockByInvincibility(state, result)) return result;
      if (consumeShield(state, result)) return result;
      state.status = 'over';
      endFrenzy(state);
      result.gameOver = true;
      result.reason = 'boss';
      return result;
    }

    var willEat = state.food && nx === state.food.x && ny === state.food.y;
    var willSkill = state.skillPoint && nx === state.skillPoint.x && ny === state.skillPoint.y;
    var willRed = state.redPoint && nx === state.redPoint.x && ny === state.redPoint.y;
    // 撞到自己：不吃东西时尾巴本 tick 会移走，所以撞在尾巴最后一格不算死
    var body = (willEat || willSkill) ? state.snake : state.snake.slice(0, -1);
    for (var i = 0; i < body.length; i++) {
      if (body[i].x === nx && body[i].y === ny) {
        if (blockByInvincibility(state, result)) return result;
        if (consumeShield(state, result)) return result;
        state.status = 'over';
        endFrenzy(state);
        result.gameOver = true;
        result.reason = 'self';
        return result;
      }
    }

    state.snake.unshift({ x: nx, y: ny });
    var grew = false;
    if (willEat) {
      result.ate = true;
      grew = true;
      // 得分倍率：double 升级与狂暴为两个独立乘区，叠乘
      var mult = 1;
      if (state.effects.double > 0) mult *= state.config.doubleMultiplier;
      if (state.frenzy.active) mult *= state.config.frenzyScoreMult;
      var gained = state.config.foodScore * mult;
      state.score += gained;
      // V5 金币：按吃食实际得分累进，每满 coinsEvery 分 +1 金币，余数留到下次
      state.coinProgress += gained;
      while (state.coinProgress >= state.config.coinsEvery) {
        state.coinProgress -= state.config.coinsEvery;
        state.coins++;
      }
      result.score = state.score;
      // 小幅提速，但有下限，保持休闲难度
      state.interval = Math.max(state.config.minInterval, state.interval - state.config.speedUpStep);
      placeFood(state);
      checkLevelClear(state, result);
    }
    if (willSkill) {
      // 吃到技能点：进入暂停的升级选择状态，由 UI 弹面板、玩家选完后 applyUpgrade 恢复
      state.skillPoint = null;
      state.status = 'upgrade';
      // 刷出周期从"被吃掉"这一刻重新起算（-1：本 tick 末尾会 ++ 回 0）
      state.skillClock = -1;
      result.skillUp = true;
      result.score = state.score;
    }
    if (willRed) {
      // V6 吃到红色能量点：得分 × redPointScoreMult（与 double / 狂暴两个乘区叠乘），
      // Boss 血量 -1 并按节奏崩坏 / 击破；红点不长蛇身，周期从"被吃掉"重新起算
      state.redPoint = null;
      state.redClock = -1;
      var rmult = state.config.redPointScoreMult;
      if (state.effects.double > 0) rmult *= state.config.doubleMultiplier;
      if (state.frenzy.active) rmult *= state.config.frenzyScoreMult;
      var rgained = state.config.foodScore * rmult;
      state.score += rgained;
      // 金币按吃食实际得分累进（红点得分同样计币）
      state.coinProgress += rgained;
      while (state.coinProgress >= state.config.coinsEvery) {
        state.coinProgress -= state.config.coinsEvery;
        state.coins++;
      }
      result.bossHit = true;
      result.score = state.score;
      damageBoss(state, result);
    }
    if (!grew) state.snake.pop();
    result.moved = true;
    result.food = state.food;

    // 本关用时累计：游戏按 getInterval(ms)/tick 调度，故 1 tick 实时耗时 ≈ 当时的 getInterval；
    // 按本 tick 结束时生效的 interval 逐 tick 累加（levelStats.timeMs，秒 = timeMs / 1000）。
    state.levelStats.timeMs += getInterval(state);

    // 狂暴到期自动结束：恢复普通速度与计分，并重新随机下一次触发间隔
    if (state.frenzy.active) {
      state.frenzy.remaining--;
      if (state.frenzy.remaining <= 0) {
        state.frenzy.active = false;
        state.frenzy.remaining = 0;
        state.nextFrenzyIn = rollFrenzyDelay(state);
        result.frenzyEnd = true;
      }
    }

    // 激活的升级效果随 tick 递减
    if (state.effects.slow > 0) state.effects.slow--;
    if (state.effects.double > 0) state.effects.double--;
    if (state.effects.haste > 0) state.effects.haste--;
    // 无敌剩余 tick 随完整推进的 running tick 递减（被无敌挡下的 tick 在 blockByInvincibility 内已递减）
    if (state.invincibleTicks > 0) state.invincibleTicks--;

    state.ticks++;
    // 周期性刷技能点：按"自开局/上次刷出/被吃掉起"的周期计（场上已有则不重复刷）
    state.skillClock++;
    var spi = state.config.skillPointInterval;
    if (spi > 0 && state.skillClock >= spi && !state.skillPoint) {
      var sp = spawnSkillPoint(state);
      if (sp) {
        result.skillPointSpawned = { x: sp.x, y: sp.y };
        state.skillClock = 0;
      }
    }
    // V6 周期性刷红色能量点：仅 L3 且 Boss 存活时按同口径周期刷出（场上最多 1 个）
    state.redClock++;
    var rpi = state.config.redPointInterval;
    if (state.level === 3 && state.boss && !state.boss.defeated &&
        isFinite(rpi) && state.redClock >= rpi && !state.redPoint) {
      var rp = spawnRedPoint(state);
      if (rp) {
        result.redPointSpawned = { x: rp.x, y: rp.y };
        state.redClock = 0;
      }
    }
    return result;
  }

  /**
   * 开始游戏（ready -> levelintro）：进入本局起始关卡（V7：createGame({ level }) 指定，默认第 1 关）
   * 的入场界面，等待玩家确认（startLevel）后开跑。砖块在 createGame 时已按起始关铺好；
   * levelStats 本就为 0。已在运行中则 no-op。
   */
  function startGame(state) {
    if (state.status === 'ready') {
      state.status = 'levelintro';
      return true;
    }
    return false;
  }

  /**
   * 确认进入本关（levelintro -> running）：重置本关统计（用时 / 操作数清零），
   * 是每关统计的归零点（过关结算看到的统计属于刚完成的关，确认入场才清零）。
   * V5：进入新关卡时蛇一并重置回出生位 / 初始长度 / 初始方向（与 advanceLevel 同规则，
   * 正常流程中 advanceLevel 已重置，此处为幂等兜底，保证 running 开局时蛇一定在出生态）。
   * V6：L3 确认开跑时生成鬼脸墙 Boss，红点清除且刷点周期重新起算（其余关无 Boss）。
   * 分工：铺砖 / 关卡号 +1 在 advanceLevel，统计清零与 Boss 布置在 startLevel。
   * @returns {boolean} 是否成功迁移
   */
  function startLevel(state) {
    if (state.status !== 'levelintro') return false;
    resetLevelStats(state);
    resetSnake(state);
    // V6：确认开跑时布置 Boss 关——L3 生成鬼脸墙 Boss（其余关确保无 Boss）；
    // 红点清除且刷点周期重新起算（bossMaxHp / redPointInterval 传 Infinity 可分别关闭）
    state.redPoint = null;
    state.redClock = 0;
    if (state.level === 3) spawnBoss(state);
    else state.boss = null;
    state.status = 'running';
    return true;
  }

  /** 重置为一局新游戏（可传入 options 覆盖配置）。 */
  function resetGame(state, options) {
    var fresh = createGame(options || state.config);
    for (var k in fresh) state[k] = fresh[k];
    return state;
  }

  /**
   * 当前移动间隔（毫秒），game.js 据此调度 setTimeout。有效 interval 统一公式：
   *   1) 基础 interval：state.interval（每食物提速后的当前值）先钳制到 minInterval；
   *   2) 狂暴加速：÷ frenzySpeedMult（默认 1.3 倍速，interval 变小）；
   *   3) 「时间减缓」+ slowBonus / 「疾风步」- hasteBonus（加性叠加，不参与倍率，V5）；
   *   4) 最终再 Math.max(minInterval) 钳制：任何情况下不低于速度下限。
   */
  function getInterval(state) {
    var cfg = state.config;
    var iv = Math.max(cfg.minInterval, state.interval);
    if (state.frenzy && state.frenzy.active) iv = iv / cfg.frenzySpeedMult;
    if (state.effects && state.effects.slow > 0) iv += cfg.slowBonus;
    if (state.effects && state.effects.haste > 0) iv -= cfg.hasteBonus;
    return Math.max(cfg.minInterval, iv);
  }

  /**
   * 确认进入下一关（status: 'levelclear' -> 'levelintro'）：关卡号 +1、铺设下一关砖块；
   * 本关统计（levelStats）不在此处清零——它属于"刚完成的关"，保留到玩家在本关入场界面
   * 确认（startLevel）时才归零。分数保留。
   * V5：进关先重置蛇（回出生位 / 初始长度 / 初始方向、清除无敌剩余）→ 再铺砖（砖块避开出生区）
   * → 食物重摆、技能点清除且刷点周期重新起算。旧语义"进关蛇身保留"被本规格替换（README 有说明）。
   * 狂暴取舍：过关结算期间狂暴冻结（tick no-op）；若确认时狂暴仍在进行，直接结束狂暴并
   * 重新开始随机计时——避免"跨关暂停恢复"的复杂叠加状态机（结算优先，进关后重新随机）。
   * @returns {object|false} 成功时返回 { levelUp, bricks } 供 UI 换主题 / 填入场界面，否则 false
   */
  function advanceLevel(state) {
    if (state.status !== 'levelclear') return false;
    state.level++;
    resetSnake(state);          // V5：先重置蛇，铺砖时出生区保证无蛇（applyLevel 同时剔除蛇身占用格）
    state.invincibleTicks = 0;  // 新关新开局：不残留上一关的无敌时间
    var result = { levelUp: null, bricks: null };
    applyLevel(state, result);
    // V5：食物 / 技能点重摆（食物重新放置避开新蛇身与砖块；技能点清除、刷点周期从头起算）
    placeFood(state);
    state.skillPoint = null;
    state.skillClock = 0;
    if (state.frenzy.active) {
      state.frenzy.active = false;
      state.frenzy.remaining = 0;
    }
    state.nextFrenzyIn = rollFrenzyDelay(state);
    // V6：换关即清除 Boss / 红点（L3 的 Boss 在玩家确认入场 startLevel 时才生成）
    state.boss = null;
    state.redPoint = null;
    state.redClock = 0;
    state.status = 'levelintro';
    return result;
  }

  /**
   * 从升级池中随机取 n 个不重复的升级 id（UI 展示用）。
   * 随机源走 state.rng（默认 Math.random，可在 createGame 注入，保证可测试 / 可 seed）。
   * @returns {string[]} 如 ['double', 'shield', 'slow']
   */
  function getUpgradeChoices(state, n) {
    var pool = UPGRADE_POOL.slice();
    var rng = (state && state.rng) || Math.random;
    // Fisher-Yates 洗牌
    for (var i = pool.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    var count = Math.min(n || 3, pool.length);
    var ids = [];
    for (var k = 0; k < count; k++) ids.push(pool[k].id);
    return ids;
  }

  /**
   * 应用升级并恢复游戏（status: 'upgrade' -> 'running'）。
   * 数值全部取自 config，效果保持休闲难度。
   * @returns {boolean} 是否成功应用
   */
  function applyUpgrade(state, id) {
    if (state.status !== 'upgrade') return false;
    var cfg = state.config;
    if (id === 'slow') {
      state.effects.slow = cfg.slowDuration;
    } else if (id === 'double') {
      state.effects.double = cfg.doubleDuration;
    } else if (id === 'shorten') {
      var target = Math.max(cfg.initialLength, state.snake.length - cfg.shortenAmount);
      while (state.snake.length > target) state.snake.pop();
    } else if (id === 'shield') {
      state.shield = true;
    } else if (id === 'invincible') {
      // 无敌时刻：立即获得 invincibleDurationMs 的无敌（与护盾抵挡共用同一套无敌机制，仅时长/来源不同）
      state.invincibleTicks = Math.max(state.invincibleTicks, msToTicks(state, cfg.invincibleDurationMs));
    } else if (id === 'lucky') {
      // 幸运星：立即获得 luckyCoins 金币（直接入账，不影响计币进度）
      state.coins += cfg.luckyCoins;
    } else if (id === 'haste') {
      state.effects.haste = cfg.hasteDuration;
    } else {
      return false;
    }
    state.status = 'running';
    return true;
  }

  return {
    DIRECTIONS: DIRECTIONS,
    DEFAULTS: DEFAULTS,
    UPGRADES: UPGRADE_POOL,
    LEVELS: LEVELS,
    SKINS: SKINS,
    createGame: createGame,
    startGame: startGame,
    startLevel: startLevel,
    resetGame: resetGame,
    changeDirection: changeDirection,
    tick: tick,
    placeFood: placeFood,
    isSnakeAt: isSnakeAt,
    isBrickAt: isBrickAt,
    isBossCellAt: isBossCellAt,
    getInterval: getInterval,
    spawnSkillPoint: spawnSkillPoint,
    getUpgradeChoices: getUpgradeChoices,
    applyUpgrade: applyUpgrade,
    advanceLevel: advanceLevel
  };
});
