/* 渲染 / 输入 / 音频 / DOM 交互层。核心逻辑全部在 game-logic.js（window.SnakeLogic）。 */
(function () {
  'use strict';

  var Logic = window.SnakeLogic;

  // ---------- DOM ----------
  var canvas = document.getElementById('game-canvas');
  var ctx = canvas.getContext('2d');
  var scoreEl = document.getElementById('score');
  var bestEl = document.getElementById('best');
  var levelEl = document.getElementById('level');
  var coinsEl = document.getElementById('coins');
  var effectsEl = document.getElementById('effects');
  var overlay = document.getElementById('overlay');
  var overlayTitle = document.getElementById('overlay-title');
  var overlayDetail = document.getElementById('overlay-detail');
  var startBtn = document.getElementById('start-btn');
  var shopBtn = document.getElementById('shop-btn');
  var shopPanel = document.getElementById('shop-panel');
  var shopCoins = document.getElementById('shop-coins');
  var shopList = document.getElementById('shop-list');
  var shopBackBtn = document.getElementById('shop-back-btn');
  var muteBtn = document.getElementById('mute-btn');
  var upgradePanel = document.getElementById('upgrade-panel');
  var upgradeOptions = document.getElementById('upgrade-options');
  var levelBanner = document.getElementById('level-banner');
  var levelclearPanel = document.getElementById('levelclear-panel');
  var levelclearDetail = document.getElementById('levelclear-detail');
  var levelclearBtn = document.getElementById('levelclear-btn');
  var levelintroPanel = document.getElementById('levelintro-panel');
  var levelintroTitle = document.getElementById('levelintro-title');
  var levelintroDetail = document.getElementById('levelintro-detail');
  var levelintroBtn = document.getElementById('levelintro-btn');
  var shieldToast = document.getElementById('shield-toast');
  var stageEl = document.querySelector('.stage');
  // V6 Boss 血条 HUD（L3 鬼脸墙战斗时显示；元素缺失时静默降级）
  var bossHud = document.getElementById('boss-hud');
  var bossHpFill = document.getElementById('boss-hp-fill');
  var bossHpText = document.getElementById('boss-hp-text');

  // ---------- 状态 ----------
  var state = Logic.createGame({ width: 24, height: 18 });
  var CELL_PX = canvas.width / state.width; // 自适应格子像素

  var BEST_KEY = 'snake-cyber-best';
  function loadBest() {
    try { return parseInt(localStorage.getItem(BEST_KEY), 10) || 0; }
    catch (e) { return 0; }
  }
  function saveBest(v) {
    try { localStorage.setItem(BEST_KEY, String(v)); } catch (e) { /* 隐私模式等 */ }
  }
  var best = loadBest();
  bestEl.textContent = best;

  // ---------- 皮肤与金币持久化（V5；localStorage 只出现在本 UI 层，逻辑层保持纯净） ----------
  // 累计金币：游戏结束（over / won）时把本局 state.coins 累加进来；本局金币在新一局 resetGame 时归零
  var COINS_KEY = 'snake-cyber-coins';
  var OWNED_KEY = 'snake-cyber-skins-owned';
  var SKIN_KEY = 'snake-cyber-skin';
  var SKINS = Logic.SKINS;
  var SKIN_MAP = {};
  SKINS.forEach(function (k) { SKIN_MAP[k.id] = k; });

  function loadTotalCoins() {
    try { return parseInt(localStorage.getItem(COINS_KEY), 10) || 0; }
    catch (e) { return 0; }
  }
  function saveTotalCoins(v) {
    try { localStorage.setItem(COINS_KEY, String(v)); } catch (e) { /* 隐私模式等 */ }
  }
  function loadOwnedSkins() {
    try {
      var arr = JSON.parse(localStorage.getItem(OWNED_KEY) || '[]');
      return Array.isArray(arr) ? arr.filter(function (id) { return SKIN_MAP[id]; }) : [];
    } catch (e) { return []; }
  }
  function saveOwnedSkins(arr) {
    try { localStorage.setItem(OWNED_KEY, JSON.stringify(arr)); } catch (e) { /* 隐私模式等 */ }
  }
  var totalCoins = loadTotalCoins();
  var ownedSkins = loadOwnedSkins();
  if (ownedSkins.indexOf(SKINS[0].id) < 0) ownedSkins.unshift(SKINS[0].id); // 默认皮肤始终拥有
  var currentSkinId = (function () {
    try { return localStorage.getItem(SKIN_KEY) || SKINS[0].id; }
    catch (e) { return SKINS[0].id; }
  })();
  if (!SKIN_MAP[currentSkinId] || ownedSkins.indexOf(currentSkinId) < 0) currentSkinId = SKINS[0].id;
  function saveCurrentSkin() {
    try { localStorage.setItem(SKIN_KEY, currentSkinId); } catch (e) { /* 隐私模式等 */ }
  }
  function currentSkin() { return SKIN_MAP[currentSkinId] || SKINS[0]; }
  // 游戏结束时把本局金币累加进累计金币（over / won 各调用一次，本局只结算一次）
  function bankRunCoins() {
    if (state.coins > 0) {
      totalCoins += state.coins;
      saveTotalCoins(totalCoins);
    }
  }

  // ---------- V7 关卡解锁与选择（持久化全在本 UI 层；逻辑层只接受 createGame({ level }) 起始关） ----------
  // 解锁规则：到达第 N 关即解锁"从第 N 关开始"（进入第 N 关时 max 更新；默认解锁第 1 关；
  // 通关 won 不额外解锁——第 3 关已是最终关）。死亡后重开回封面，解锁进度保留。
  var UNLOCKED_KEY = 'snake-cyber-unlocked'; // 最大可进入关卡号（1 ~ Logic.LEVELS.length）
  function loadUnlocked() {
    try {
      var v = parseInt(localStorage.getItem(UNLOCKED_KEY), 10) || 1;
      return Math.max(1, Math.min(Logic.LEVELS.length, v)); // 越界/损坏值回退到合法范围
    } catch (e) { return 1; }
  }
  function saveUnlocked(v) {
    try { localStorage.setItem(UNLOCKED_KEY, String(v)); } catch (e) { /* 隐私模式等 */ }
  }
  var unlockedLevel = loadUnlocked();
  function unlockLevel(lv) {
    if (lv > unlockedLevel) { unlockedLevel = lv; saveUnlocked(unlockedLevel); }
  }
  var levelSelectEl = document.getElementById('level-select');
  var levelSelectStatusEl = document.getElementById('level-select-status');
  // 封面关卡选择区：渲染第 1~LEVELS.length 关按钮（总数取自逻辑层）；未解锁关置灰带 🔒 不可点，
  // 已解锁关点击即以该关开始（进该关入场界面）；已解锁进度（"已解锁至第 X 关"）在封面可见
  function renderLevelSelect() {
    if (!levelSelectEl) return; // DOM 缺失（如测试桩）时静默降级
    levelSelectEl.innerHTML = '';
    if (levelSelectStatusEl) {
      levelSelectStatusEl.textContent = '已解锁至第 ' + unlockedLevel + ' 关';
    }
    for (var i = 1; i <= Logic.LEVELS.length; i++) {
      (function (lv) {
        var open = lv <= unlockedLevel;
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'level-btn' + (open ? '' : ' locked');
        btn.textContent = open ? ('第 ' + lv + ' 关') : ('🔒 第 ' + lv + ' 关');
        if (open) btn.addEventListener('click', function () { startGameFromLevel(lv); });
        else btn.disabled = true;
        levelSelectEl.appendChild(btn);
      })(i);
    }
  }

  // ---------- 关卡主题（霓虹主色调，随关卡切换） ----------
  var THEMES = [
    { color: '#00ffcc' }, // L1 青色
    { color: '#ff2d95' }, // L2 品红
    { color: '#8c3cff' }  // L3 紫色
  ];
  var theme = THEMES[0];

  function hexToRgba(hex, a) {
    var r = parseInt(hex.slice(1, 3), 16);
    var g = parseInt(hex.slice(3, 5), 16);
    var b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  function setTheme(level) {
    theme = THEMES[Math.min(level, THEMES.length) - 1] || THEMES[0];
    document.documentElement.style.setProperty('--accent', theme.color);
    levelEl.textContent = level;
  }

  // ---------- 护盾 / 无敌反馈 ----------
  // 护盾抵挡撞击瞬间的金色冲击波时长（ms）；draw() 每帧衰减扩散，scheduleNext 循环持续重绘
  var SHIELD_FLASH_MS = 700;
  var shieldFlashUntil = 0;
  var shieldToastTimer = null;
  function showShieldToast(text) {
    shieldToast.textContent = text || '🛡 护盾抵挡了撞击！';
    shieldToast.classList.add('show');
    if (shieldToastTimer) clearTimeout(shieldToastTimer);
    shieldToastTimer = setTimeout(function () { shieldToast.classList.remove('show'); }, 1400);
  }

  // ---------- V6 Boss 反馈：崩坏 / 击破特效 ----------
  // 碎裂粒子（UI 层，逻辑层只返回垮掉的格子）；px 坐标 + px/ms 速度，draw() 按生命周期衰减
  var debris = [];
  function spawnDebris(cells, big) {
    for (var i = 0; i < cells.length; i++) {
      var n = big ? 5 : 3;
      for (var k = 0; k < n; k++) {
        debris.push({
          x: cells[i].x * CELL_PX + CELL_PX / 2,
          y: cells[i].y * CELL_PX + CELL_PX / 2,
          vx: (Math.random() * 2 - 1) * 0.06,
          vy: (Math.random() * 2 - 1.6) * 0.06 - 0.02,
          size: 2 + Math.random() * (big ? 5 : 3),
          color: Math.random() < 0.5 ? '#8c3cff' : '#ff2d95',
          born: Date.now()
        });
      }
    }
    if (debris.length > 400) debris.splice(0, debris.length - 400);
  }
  // 震屏：CSS 动画加在 .stage 上（画布坐标保持格对齐，避免干扰绘制流分析）
  function shakeStage(big) {
    stageEl.classList.remove('shake', 'shake-big');
    void stageEl.offsetWidth; // 强制回流，重启动画
    stageEl.classList.add(big ? 'shake-big' : 'shake');
  }

  // ---------- 音频（Web Audio 程序化合成，无外部文件） ----------
  var AudioSys = (function () {
    var actx = null;
    var master = null;
    var musicGain = null;
    var muted = false;
    var loopTimer = null;
    var step = 0;

    function ensure() {
      if (actx) return true;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      actx = new AC();
      master = actx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      master.connect(actx.destination);
      musicGain = actx.createGain();
      musicGain.gain.value = 0.35;
      musicGain.connect(master);
      return true;
    }

    // 按关卡切换的程序化电子乐参数：BPM / 低音线 / 音阶 / 音色组合
    var MUSIC = [
      { bpm: 128, bassType: 'square',   bass: [55, 55, 65.4, 55, 49, 49, 58.3, 55], arpType: 'sawtooth', arp: [220, 261.6, 329.6, 440] },
      { bpm: 140, bassType: 'triangle', bass: [65.4, 65.4, 73.4, 65.4, 58.3, 58.3, 65.4, 61.7], arpType: 'square', arp: [261.6, 311.1, 392, 523.3] },
      { bpm: 152, bassType: 'square',   bass: [49, 49, 55, 49, 58.3, 58.3, 65.4, 61.7], arpType: 'sawtooth', arp: [196, 246.9, 311.1, 392] }
    ];
    // 狂暴模式音乐：更高 BPM + 更尖锐的锯齿波音色 + 急促音阶，营造紧张感
    var FRENZY_MUSIC = { bpm: 176, bassType: 'sawtooth', bass: [58.3, 58.3, 73.4, 58.3, 65.4, 65.4, 77.8, 73.4], arpType: 'square', arp: [311.1, 370, 466.2, 622.3] };
    var music = MUSIC[0];
    var currentLevel = 1;

    function scheduleStep(t) {
      var spb = 60 / music.bpm / 4; // 十六分音符
      var bar = Math.floor(step / 16) % music.bass.length;
      // 低音：短音
      if (step % 4 === 0) {
        var osc = actx.createOscillator();
        osc.type = music.bassType;
        osc.frequency.value = music.bass[bar];
        var g = actx.createGain();
        g.gain.setValueAtTime(0.5, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g); g.connect(musicGain);
        osc.start(t); osc.stop(t + 0.24);
      }
      // hi-hat：高通噪声
      if (step % 2 === 1) {
        var len = actx.sampleRate * 0.05;
        var buf = actx.createBuffer(1, len, actx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        var src = actx.createBufferSource();
        src.buffer = buf;
        var hp = actx.createBiquadFilter();
        hp.type = 'highpass'; hp.frequency.value = 7000;
        var hg = actx.createGain();
        hg.gain.setValueAtTime(0.25, t);
        hg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
        src.connect(hp); hp.connect(hg); hg.connect(musicGain);
        src.start(t);
      }
      // 琶音点缀
      if (step % 8 === 4) {
        var a = actx.createOscillator();
        a.type = music.arpType;
        a.frequency.value = music.arp[(step / 4) % music.arp.length | 0];
        var ag = actx.createGain();
        ag.gain.setValueAtTime(0.12, t);
        ag.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        a.connect(ag); ag.connect(musicGain);
        a.start(t); a.stop(t + 0.32);
      }
    }

    function startMusic() {
      if (!ensure() || loopTimer) return;
      var nextTime = actx.currentTime + 0.06;
      loopTimer = setInterval(function () {
        if (actx.state === 'suspended') return;
        while (nextTime < actx.currentTime + 0.15) {
          scheduleStep(nextTime);
          step = (step + 1) % 64;
          nextTime += 60 / music.bpm / 4;
        }
      }, 40);
    }

    function stopMusic() {
      if (loopTimer) { clearInterval(loopTimer); loopTimer = null; }
      step = 0;
    }

    function blip(freqA, freqB, dur, type, vol) {
      if (!ensure()) return;
      var t = actx.currentTime;
      var o = actx.createOscillator();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freqA, t);
      o.frequency.exponentialRampToValueAtTime(freqB, t + dur);
      var g = actx.createGain();
      g.gain.setValueAtTime(vol || 0.3, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g); g.connect(master);
      o.start(t); o.stop(t + dur + 0.02);
    }

    return {
      unlock: function () { if (ensure() && actx.state === 'suspended') actx.resume(); },
      startMusic: startMusic,
      stopMusic: stopMusic,
      setLevel: function (level) {
        currentLevel = level;
        music = MUSIC[Math.min(level, MUSIC.length) - 1] || MUSIC[0];
        step = 0;
      },
      // 狂暴开始/结束切换紧张版音乐；结束按当前关卡恢复原参数（不动静音标志与 master 增益）
      setFrenzy: function (on) {
        music = on ? FRENZY_MUSIC : (MUSIC[Math.min(currentLevel, MUSIC.length) - 1] || MUSIC[0]);
        step = 0;
      },
      eat: function () { blip(660, 1320, 0.12, 'square', 0.25); },
      over: function () { blip(320, 40, 0.8, 'sawtooth', 0.35); },
      turn: function () { blip(440, 520, 0.05, 'triangle', 0.08); },
      upgrade: function () { blip(523, 1046, 0.25, 'triangle', 0.25); },
      levelUp: function () { blip(392, 784, 0.35, 'square', 0.22); },
      shield: function () { blip(220, 180, 0.2, 'sine', 0.3); },
      frenzyStart: function () { blip(160, 960, 0.45, 'sawtooth', 0.32); },
      frenzyEnd: function () { blip(720, 240, 0.3, 'triangle', 0.25); },
      win: function () { blip(523, 1568, 0.6, 'square', 0.3); },
      // V6 Boss：命中低鸣 / 崩坏闷爆 / 击破上行 sweep
      bossHit: function () { blip(200, 80, 0.18, 'sawtooth', 0.3); },
      bossCollapse: function () { blip(120, 40, 0.4, 'sawtooth', 0.35); },
      bossDefeat: function () { blip(300, 1600, 0.7, 'square', 0.32); },
      toggleMute: function () {
        muted = !muted;
        if (master) master.gain.value = muted ? 0 : 0.6;
        return muted;
      },
      isMuted: function () { return muted; }
    };
  })();

  // ---------- 渲染 ----------
  function draw() {
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // 深色底 + 关卡主色调环境辉光
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);
    var glow = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7);
    glow.addColorStop(0, hexToRgba(theme.color, 0.07));
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    // 狂暴模式：红色辉光叠加 / 红色暗角（与 CSS 红边框、滤镜配套）
    if (state.frenzy && state.frenzy.active) {
      var fr = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.75);
      fr.addColorStop(0, 'rgba(255, 45, 45, 0)');
      fr.addColorStop(1, 'rgba(255, 30, 30, 0.3)');
      ctx.fillStyle = fr;
      ctx.fillRect(0, 0, w, h);
    }

    // 霓虹网格（随关卡换色）
    ctx.strokeStyle = hexToRgba(theme.color, 0.08);
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0; x <= state.width; x++) {
      ctx.moveTo(x * CELL_PX + 0.5, 0);
      ctx.lineTo(x * CELL_PX + 0.5, h);
    }
    for (var y = 0; y <= state.height; y++) {
      ctx.moveTo(0, y * CELL_PX + 0.5);
      ctx.lineTo(w, y * CELL_PX + 0.5);
    }
    ctx.stroke();

    // 砖块：暗紫填充 + 主题色描边辉光
    for (var bi = 0; bi < state.bricks.length; bi++) {
      var br = state.bricks[bi];
      ctx.save();
      ctx.shadowColor = theme.color;
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#2a2145';
      roundRect(ctx, br.x * CELL_PX + 1.5, br.y * CELL_PX + 1.5, CELL_PX - 3, CELL_PX - 3, 3);
      ctx.fill();
      ctx.strokeStyle = hexToRgba(theme.color, 0.45);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    // Boss（V6 鬼脸墙）：暗紫红墙格（填充色区别于静态砖 #2a2145，避免渲染混淆）+ 中段鬼脸（眼睛 + 嘴）。
    // 受击时整墙泛红、眼睛变红（hitFlash 由逻辑层递减）。
    if (state.boss && state.boss.cells.length) {
      var boss = state.boss;
      var bossHitNow = boss.hitFlash > 0;
      var bossGlow = bossHitNow ? '#ff3838' : '#b26bff';
      var bossFill = bossHitNow ? '#571527' : '#3a1040';
      var bossStroke = bossHitNow ? '#ff3838' : '#8c3cff';
      for (var bci = 0; bci < boss.cells.length; bci++) {
        var bc = boss.cells[bci];
        ctx.save();
        ctx.shadowColor = bossGlow;
        ctx.shadowBlur = 10;
        ctx.fillStyle = bossFill;
        roundRect(ctx, bc.x * CELL_PX + 1.5, bc.y * CELL_PX + 1.5, CELL_PX - 3, CELL_PX - 3, 3);
        ctx.fill();
        ctx.strokeStyle = bossStroke;
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
      // 鬼脸：两眼（受击变红）+ 下弯的嘴
      var mid = Math.floor(boss.cells.length / 2);
      var fc = boss.cells[mid];
      var fcx = fc.x * CELL_PX + CELL_PX / 2;
      var fcy = fc.y * CELL_PX + CELL_PX / 2;
      var eyeColor = bossHitNow ? '#ff3838' : '#ffe14d';
      ctx.save();
      ctx.shadowColor = eyeColor;
      ctx.shadowBlur = 8;
      ctx.fillStyle = eyeColor;
      ctx.beginPath(); ctx.arc(fcx - CELL_PX * 0.18, fcy - CELL_PX * 0.14, CELL_PX * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(fcx + CELL_PX * 0.18, fcy - CELL_PX * 0.14, CELL_PX * 0.09, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#ff2d95';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(fcx, fcy + CELL_PX * 0.34, CELL_PX * 0.22, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.restore();
    }

    // 崩坏 / 击破的碎裂粒子（V6 UI 层特效，~700ms 生命周期）
    var nowMs = Date.now();
    for (var di = debris.length - 1; di >= 0; di--) {
      var dp = debris[di];
      var dage = nowMs - dp.born;
      if (dage > 700) { debris.splice(di, 1); continue; }
      ctx.save();
      ctx.globalAlpha = 1 - dage / 700;
      ctx.fillStyle = dp.color;
      ctx.fillRect(dp.x + dp.vx * dage, dp.y + dp.vy * dage, dp.size, dp.size);
      ctx.restore();
    }

    // 技能点：金色旋转菱形脉冲
    if (state.skillPoint) {
      var sp = state.skillPoint;
      var spPulse = 0.7 + 0.3 * Math.sin(Date.now() / 150);
      ctx.save();
      ctx.translate(sp.x * CELL_PX + CELL_PX / 2, sp.y * CELL_PX + CELL_PX / 2);
      ctx.rotate(Math.PI / 4);
      ctx.shadowColor = '#ffd54a';
      ctx.shadowBlur = 16 * spPulse;
      ctx.fillStyle = '#ffd54a';
      var sz = CELL_PX * 0.26 * spPulse + 2;
      ctx.fillRect(-sz, -sz, sz * 2, sz * 2);
      ctx.restore();
    }

    // 食物：品红辉光脉冲
    if (state.food) {
      var pulse = 0.75 + 0.25 * Math.sin(Date.now() / 200);
      ctx.save();
      ctx.shadowColor = '#ff2d95';
      ctx.shadowBlur = 18 * pulse;
      ctx.fillStyle = '#ff2d95';
      var fx = state.food.x * CELL_PX + CELL_PX / 2;
      var fy = state.food.y * CELL_PX + CELL_PX / 2;
      ctx.beginPath();
      ctx.arc(fx, fy, CELL_PX * 0.32 * pulse + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 红色能量点（V6）：猩红辉光脉冲（区别于粉色食物 / 金色技能点）
    if (state.redPoint) {
      var rpPulse = 0.75 + 0.25 * Math.sin(Date.now() / 160);
      ctx.save();
      ctx.shadowColor = '#ff3b30';
      ctx.shadowBlur = 20 * rpPulse;
      ctx.fillStyle = '#ff3b30';
      var rpx = state.redPoint.x * CELL_PX + CELL_PX / 2;
      var rpy = state.redPoint.y * CELL_PX + CELL_PX / 2;
      ctx.beginPath();
      ctx.arc(rpx, rpy, CELL_PX * 0.3 * rpPulse + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 蛇（V5：按当前装备皮肤着色——蛇头/蛇身/辉光取 skin；护盾金色与无敌闪烁优先级高于皮肤色）
    var skin = currentSkin();
    var invincible = state.invincibleTicks > 0;
    // 无敌期间半透明 + 一闪一闪（alpha 随时间快速振荡）
    var invAlpha = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(Date.now() / 60));
    for (var i = state.snake.length - 1; i >= 0; i--) {
      var seg = state.snake[i];
      var headShield = i === 0 && state.shield;
      ctx.save();
      if (invincible) ctx.globalAlpha = invAlpha;
      ctx.shadowColor = headShield ? '#ffd54a' : skin.glow;
      ctx.shadowBlur = i === 0 ? 16 : 8;
      ctx.fillStyle = headShield ? '#ffd54a' : (i === 0 ? skin.head : skin.body);
      var pad = i === 0 ? 2 : 3;
      roundRect(ctx, seg.x * CELL_PX + pad, seg.y * CELL_PX + pad, CELL_PX - pad * 2, CELL_PX - pad * 2, 5);
      ctx.fill();
      ctx.restore();
    }

    // 无敌期间蛇头外圈白色光环（与护盾金环区分：无敌 = 闪白圈）
    if (invincible) {
      var ih = state.snake[0];
      ctx.save();
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(Date.now() / 60);
      ctx.strokeStyle = '#ffffff';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ih.x * CELL_PX + CELL_PX / 2, ih.y * CELL_PX + CELL_PX / 2, CELL_PX * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 护盾被撞击消耗的瞬间：金色冲击波从蛇头扩散（与 shieldToast 同期，明确告知"护盾生效了"）
    if (shieldFlashUntil > Date.now()) {
      var fprog = 1 - (shieldFlashUntil - Date.now()) / SHIELD_FLASH_MS; // 0 -> 1
      var fhead = state.snake[0];
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 213, 74, ' + (0.9 * (1 - fprog)).toFixed(3) + ')';
      ctx.shadowColor = '#ffd54a';
      ctx.shadowBlur = 18;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fhead.x * CELL_PX + CELL_PX / 2, fhead.y * CELL_PX + CELL_PX / 2,
        CELL_PX * (0.5 + 2.2 * fprog), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 护盾：蛇头外圈光环
    if (state.shield) {
      var hd = state.snake[0];
      ctx.save();
      ctx.strokeStyle = '#ffd54a';
      ctx.shadowColor = '#ffd54a';
      ctx.shadowBlur = 12;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(hd.x * CELL_PX + CELL_PX / 2, hd.y * CELL_PX + CELL_PX / 2, CELL_PX * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 扫描线点缀
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (var sy = 0; sy < h; sy += 4) ctx.fillRect(0, sy, w, 1);
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  // ---------- HUD：激活的升级效果 ----------
  function updateEffectsHud() {
    var parts = [];
    if (state.shield) parts.push('🛡 护盾');
    if (state.invincibleTicks > 0) {
      // 无敌剩余秒数换算：invincibleTicks(tick) × 当前生效 interval(ms/tick) / 1000
      parts.push('✨ 无敌 ' + (state.invincibleTicks * Logic.getInterval(state) / 1000).toFixed(1) + 's');
    }
    if (state.effects.slow > 0) parts.push('⏳ 减速 ' + state.effects.slow);
    if (state.effects.haste > 0) parts.push('💨 疾风 ' + state.effects.haste);
    if (state.effects.double > 0) parts.push('✦ 双倍 ' + state.effects.double);
    // 狂暴剩余秒数换算：remaining(tick) × 当前生效 interval(ms/tick) / 1000
    if (state.frenzy && state.frenzy.active) {
      parts.push('🔥 狂暴模式 ' + (state.frenzy.remaining * Logic.getInterval(state) / 1000).toFixed(1) + 's');
    }
    effectsEl.textContent = parts.join(' · ');
    coinsEl.textContent = state.coins;
    // V6 Boss 血条：L3 Boss 存活时显示，血量百分比与文本同帧刷新
    if (bossHud && bossHpFill && bossHpText) {
      if (state.boss && !state.boss.defeated && state.boss.cells.length > 0) {
        bossHud.classList.remove('hidden');
        bossHpFill.style.width = Math.max(0, state.boss.hp / state.boss.maxHp * 100) + '%';
        bossHpText.textContent = state.boss.hp + ' / ' + state.boss.maxHp;
      } else {
        bossHud.classList.add('hidden');
      }
    }
  }

  // ---------- 狂暴模式 UI（红边框/滤镜 + 紧张音乐 + HUD） ----------
  function setFrenzyUI(on) {
    stageEl.classList.toggle('frenzy', on);
    AudioSys.setFrenzy(on);
  }

  // ---------- 升级选择面板 ----------
  var upgradeChoices = [];
  var UPGRADE_NAME = {};
  Logic.UPGRADES.forEach(function (u) { UPGRADE_NAME[u.id] = u.name; });

  function upgradeDesc(id) {
    var c = state.config;
    switch (id) {
      case 'slow': return '接下来 ' + c.slowDuration + ' 步移速减缓';
      case 'double': return c.doubleDuration + ' 步内得分 ×' + c.doubleMultiplier;
      case 'shorten': return '蛇身缩短 ' + c.shortenAmount + ' 节（不低于初始长度）';
      case 'shield': return '抵消下一次撞击（墙 / 砖块 / 自己），抵挡后无敌 ' + (c.shieldInvincibleMs / 1000) + ' 秒';
      case 'invincible': return '立即无敌 ' + (c.invincibleDurationMs / 1000) + ' 秒：撞墙 / 砖块 / 自己一律挡下';
      case 'lucky': return '立即获得 ' + c.luckyCoins + ' 金币（可在商城购买皮肤）';
      case 'haste': return '接下来 ' + c.hasteDuration + ' 步移速加快';
      default: return '';
    }
  }

  function openUpgradePanel() {
    if (timer) { clearTimeout(timer); timer = null; }
    upgradeChoices = Logic.getUpgradeChoices(state, 3);
    upgradeOptions.innerHTML = '';
    upgradeChoices.forEach(function (id, idx) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      card.innerHTML = '<span class="upgrade-key">' + (idx + 1) + '</span>' +
        '<span class="upgrade-name">' + UPGRADE_NAME[id] + '</span>' +
        '<span class="upgrade-desc">' + upgradeDesc(id) + '</span>';
      card.addEventListener('click', function () { pickUpgrade(idx); });
      upgradeOptions.appendChild(card);
    });
    upgradePanel.classList.remove('hidden');
  }

  function pickUpgrade(idx) {
    var id = upgradeChoices[idx];
    if (!id || !Logic.applyUpgrade(state, id)) return;
    upgradePanel.classList.add('hidden');
    upgradeChoices = [];
    AudioSys.upgrade();
    updateEffectsHud();
    draw();
    scheduleNext();
  }

  // ---------- 关卡横幅 ----------
  var bannerTimer = null;
  function showLevelBanner(level) {
    var name = (Logic.LEVELS[level - 1] && Logic.LEVELS[level - 1].name) || ('LEVEL ' + level);
    levelBanner.textContent = 'LEVEL ' + level + ' · ' + name;
    levelBanner.classList.add('show');
    if (bannerTimer) clearTimeout(bannerTimer);
    bannerTimer = setTimeout(function () { levelBanner.classList.remove('show'); }, 1500);
  }

  function onLevelUp(level) {
    setTheme(level);
    AudioSys.setLevel(level);
    showLevelBanner(level);
  }

  // ---------- 关卡结算面板（过关确认后进下一关） ----------
  function openLevelClearPanel() {
    if (timer) { clearTimeout(timer); timer = null; }
    // 本关用时：levelStats.timeMs 为逐 tick 累加的 interval 和（ms），秒 = timeMs / 1000
    var secs = (state.levelStats.timeMs / 1000).toFixed(1);
    levelclearDetail.innerHTML =
      '本关用时：<span class="hl">' + secs + ' 秒</span>　' +
      '本关操作数：<span class="hl">' + state.levelStats.moves + '</span><br>' +
      '累计分数：<span class="hl">' + state.score + '</span>';
    levelclearPanel.classList.remove('hidden');
  }

  function confirmLevelClear() {
    if (state.status !== 'levelclear') return;
    levelclearPanel.classList.add('hidden');
    var res = Logic.advanceLevel(state);
    if (res && res.levelUp) {
      AudioSys.levelUp();
      onLevelUp(res.levelUp);
      unlockLevel(state.level); // V7：进入第 N 关即解锁"从第 N 关开始"（max 更新，持久化）
    }
    // 进关时狂暴已结束并重新随机计时，同步恢复 UI 与音乐；随后进入本关入场界面等待确认
    setFrenzyUI(state.frenzy.active);
    updateEffectsHud();
    draw();
    openLevelIntroPanel();
  }
  levelclearBtn.addEventListener('click', confirmLevelClear);

  // ---------- 每关入场界面（levelintro：确认后才 startLevel 开跑） ----------
  // 各关一句玩法提示（索引 = level-1）；末关提示由 isFinal 分支额外标注
  var LEVEL_TIPS = [
    '本关没有砖块，热热身——吃能量球攒分，留意金色技能点',
    '本关四角与中场边缘出现砖块阵列，小心避让，中央通道是安全走廊',
    '鬼脸墙 Boss 登场：吃红色能量点（得分 ×2）削减 Boss 血量，血量归零直接通关！'
  ];

  function openLevelIntroPanel() {
    if (timer) { clearTimeout(timer); timer = null; }
    var lv = state.level;
    var total = Logic.LEVELS.length; // 总关数从逻辑层取，不写死
    var name = (Logic.LEVELS[lv - 1] && Logic.LEVELS[lv - 1].name) || ('LEVEL ' + lv);
    var isFinal = lv >= total;
    var target = (state.config.levelThresholds || [])[lv - 1];
    var tip = LEVEL_TIPS[Math.min(lv, LEVEL_TIPS.length) - 1] || '';
    levelintroTitle.textContent = name;
    levelintroDetail.innerHTML =
      '第 <span class="hl">' + lv + '</span> 关 / 共 <span class="hl">' + total + '</span> 关<br>' +
      '通关所需分数：<span class="hl">' + target + '</span>' +
      (isFinal ? '　<span class="final-tag">最终关 · 达标即全部通关</span>' : '') + '<br>' +
      '<span class="intro-tip">' + tip + '</span>';
    levelintroBtn.textContent = isFinal ? '开始最终关' : '开始本关';
    levelintroPanel.classList.remove('hidden');
    draw();
  }

  function confirmLevelIntro() {
    if (state.status !== 'levelintro') return;
    levelintroPanel.classList.add('hidden');
    if (!Logic.startLevel(state)) return; // levelintro -> running，本关统计清零、蛇重置回出生位
    updateEffectsHud();
    draw();
    scheduleNext();
  }
  levelintroBtn.addEventListener('click', confirmLevelIntro);

  // ---------- 皮肤商城（V5：金币购买、装备即时生效；数据来自逻辑层 SKINS，持久化在本层） ----------
  var shopOpen = false;

  function renderShop() {
    shopCoins.innerHTML = '金币余额：<span class="hl">' + totalCoins + '</span>';
    shopList.innerHTML = '';
    SKINS.forEach(function (skin) {
      var owned = ownedSkins.indexOf(skin.id) >= 0;
      var equipped = currentSkinId === skin.id;
      var affordable = !owned && totalCoins >= skin.price;
      var card = document.createElement('div');
      card.className = 'skin-card' + (equipped ? ' equipped' : (affordable ? ' affordable' : ''));
      var swatch = '<span class="skin-swatch" style="box-shadow:0 0 12px ' + skin.glow + '">' +
        '<i class="sw-head" style="background:' + skin.head + '"></i>' +
        '<i class="sw-body" style="background:' + skin.body + '"></i></span>';
      var status = equipped ? '装备中' : (owned ? '已拥有' : (affordable ? skin.price + ' 金币' : '差 ' + (skin.price - totalCoins) + ' 金币'));
      var actionLabel = equipped ? '使用中' : (owned ? '装 备' : '购 买');
      card.innerHTML = swatch +
        '<span class="skin-name">' + skin.name + '</span>' +
        '<span class="skin-status">' + status + '</span>';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skin-action';
      btn.textContent = actionLabel;
      if (equipped || (!owned && !affordable)) btn.disabled = true;
      btn.addEventListener('click', function () { onSkinAction(skin); });
      card.appendChild(btn);
      shopList.appendChild(card);
    });
  }

  function onSkinAction(skin) {
    var owned = ownedSkins.indexOf(skin.id) >= 0;
    if (!owned) {
      if (totalCoins < skin.price) return; // 余额不足（按钮已禁用，双保险）
      totalCoins -= skin.price;
      saveTotalCoins(totalCoins);
      ownedSkins.push(skin.id);
      saveOwnedSkins(ownedSkins);
    }
    currentSkinId = skin.id; // 装备即写 localStorage 并即时生效（当前蛇渲染换色）
    saveCurrentSkin();
    renderShop();
    draw();
  }

  function openShop() {
    shopOpen = true;
    overlay.classList.add('hidden');
    renderShop();
    shopPanel.classList.remove('hidden');
  }

  function closeShop() {
    shopOpen = false;
    shopPanel.classList.add('hidden');
    if (state.status === 'ready' || state.status === 'over' || state.status === 'won') {
      renderLevelSelect(); // V7：回封面时刷新关卡解锁进度
      overlay.classList.remove('hidden');
    }
    draw();
  }
  shopBtn.addEventListener('click', openShop);
  shopBackBtn.addEventListener('click', closeShop);

  // ---------- 全部通关画面 ----------
  function winGame() {
    if (timer) { clearTimeout(timer); timer = null; }
    setFrenzyUI(false);
    AudioSys.stopMusic();
    AudioSys.win();
    if (state.score > best) {
      best = state.score;
      saveBest(best);
      bestEl.textContent = best;
    }
    bankRunCoins(); // V5：通关也把本局金币累加进累计金币
    updateEffectsHud(); // V6：终态收起 Boss 血条
    renderLevelSelect(); // V7：通关回封面时刷新关卡解锁进度（won 不额外解锁，最终关已解锁）
    overlayTitle.textContent = '恭 喜 通 关 ！';
    overlayDetail.innerHTML =
      '你通关了全部 ' + Logic.LEVELS.length + ' 个关卡！<br>' +
      '本局得分：<span class="hl">' + state.score + '</span>' +
      (state.score >= best && state.score > 0 ? '　新纪录！' : '') +
      '　本局金币：<span class="hl">🪙 ' + state.coins + '</span>（累计 ' + totalCoins + '）<br>' +
      '历史最高：<span class="hl">' + best + '</span>';
    startBtn.textContent = '再来一局';
    overlay.classList.remove('hidden');
    draw();
  }

  // ---------- 游戏循环 ----------
  var timer = null;
  function scheduleNext() {
    timer = setTimeout(loop, Logic.getInterval(state));
  }
  function loop() {
    var res = Logic.tick(state);
    if (res.ate) {
      AudioSys.eat();
      scoreEl.textContent = state.score;
    }
    if (res.frenzyStart) {
      AudioSys.frenzyStart();
      setFrenzyUI(true);
    }
    if (res.frenzyEnd) {
      AudioSys.frenzyEnd();
      setFrenzyUI(false);
    }
    // V6 Boss 事件：命中提示 → 崩坏（震屏 + 碎裂）→ 击破（大震屏 + 大爆碎），均先于 won / gameOver 结算
    if (res.bossHit) {
      AudioSys.bossHit();
      showShieldToast('💥 命中鬼脸墙！Boss -1');
    }
    if (res.bossCollapsed) {
      AudioSys.bossCollapse();
      shakeStage(false);
      spawnDebris(res.bossCollapsed.cells, false);
    }
    if (res.bossDefeated) {
      AudioSys.bossDefeat();
      shakeStage(true);
      spawnDebris(res.bossDefeated.cells, true);
    }
    if (res.levelClear) {
      // 进入关卡结算：暂停循环，弹过关面板，确认后 advanceLevel 恢复
      updateEffectsHud();
      draw();
      openLevelClearPanel();
      return;
    }
    if (res.won) {
      winGame();
      return;
    }
    if (res.levelUp) {
      AudioSys.levelUp();
      onLevelUp(res.levelUp);
    }
    if (res.shieldUsed) {
      AudioSys.shield();
      shieldFlashUntil = Date.now() + SHIELD_FLASH_MS; // 金色冲击波 + 提示条：明确感知护盾生效
      showShieldToast('🛡 护盾抵挡了撞击！');
    }
    if (res.invincibleBlocked) {
      // V5 无敌期间挡下撞击：不消耗护盾，原地不动；轻量提示即可（持续特效见蛇身闪烁/白圈）
      showShieldToast('✨ 无敌挡下了撞击！');
    }
    if (res.skillUp) {
      // 进入升级选择：暂停循环，弹面板
      updateEffectsHud();
      draw();
      openUpgradePanel();
      return;
    }
    if (res.gameOver) {
      endGame(res.reason);
      return;
    }
    updateEffectsHud();
    draw();
    scheduleNext();
  }

  // V7：封面「开始游戏」语义保持"从第 1 关开始"（避免与关卡选择按钮产生歧义）；
  // 关卡选择按钮先经 startGameFromLevel 预置 pendingStartLevel，再复用本函数。
  var pendingStartLevel = 1;
  function startGameFromLevel(lv) {
    pendingStartLevel = Math.max(1, Math.min(Logic.LEVELS.length, lv || 1)); // 仅已解锁关可点（按钮置灰兜底）
    startGame();
  }
  function startGame() {
    AudioSys.unlock();
    // 新一局：本局金币等状态归零；V7 支持从指定已解锁关开始（resetGame 透传 options.level，默认第 1 关）
    Logic.resetGame(state, Object.assign({}, state.config, { level: pendingStartLevel }));
    pendingStartLevel = 1; // 用完即复位：空格/回车与「开始游戏」按钮始终回第 1 关
    Logic.startGame(state); // ready -> 本关入场界面（levelintro），确认后才开跑
    scoreEl.textContent = '0';
    setTheme(state.level);
    AudioSys.setLevel(state.level);
    setFrenzyUI(false);
    updateEffectsHud();
    upgradePanel.classList.add('hidden');
    upgradeChoices = [];
    levelclearPanel.classList.add('hidden');
    levelBanner.classList.remove('show');
    overlay.classList.add('hidden');
    shopPanel.classList.add('hidden'); // 若从商城直接开始（键盘触达兜底）
    shopOpen = false;
    AudioSys.startMusic();
    if (timer) clearTimeout(timer);
    openLevelIntroPanel();
  }

  function endGame(reason) {
    if (timer) { clearTimeout(timer); timer = null; }
    setFrenzyUI(false);
    AudioSys.stopMusic();
    AudioSys.over();
    if (state.score > best) {
      best = state.score;
      saveBest(best);
      bestEl.textContent = best;
    }
    bankRunCoins(); // V5：死亡结算本局金币进累计金币（resetGame 后本局金币归零，不重复入账）
    updateEffectsHud(); // V6：终态收起 Boss 血条
    renderLevelSelect(); // V7：死亡回封面时刷新关卡解锁进度（解锁保留）
    var hit = reason === 'wall' ? '边界' : (reason === 'brick' ? '砖块' : (reason === 'boss' ? '鬼脸墙' : '自己'));
    overlayTitle.textContent = '游戏结束';
    overlayDetail.innerHTML =
      '撞上了' + hit + '。<br>' +
      '到达关卡：<span class="hl">LEVEL ' + state.level + '</span>　' +
      '本局得分：<span class="hl">' + state.score + '</span>' +
      (state.score >= best && state.score > 0 ? '　新纪录！' : '') +
      '　本局金币：<span class="hl">🪙 ' + state.coins + '</span>（累计 ' + totalCoins + '）<br>' +
      '历史最高：<span class="hl">' + best + '</span>';
    startBtn.textContent = '重新开始';
    overlay.classList.remove('hidden');
    draw();
  }

  // ---------- 输入 ----------
  var KEYMAP = {
    ArrowUp: 'up', KeyW: 'up',
    ArrowDown: 'down', KeyS: 'down',
    ArrowLeft: 'left', KeyA: 'left',
    ArrowRight: 'right', KeyD: 'right'
  };
  var CHOICE_KEYS = {
    Digit1: 0, Digit2: 1, Digit3: 2,
    Numpad1: 0, Numpad2: 1, Numpad3: 2
  };
  document.addEventListener('keydown', function (e) {
    // 商城打开中：Esc / 空格 / 回车 返回封面（不触发开始游戏）
    if (shopOpen) {
      if (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        closeShop();
      }
      return;
    }
    // 升级选择中：数字键 1/2/3 选升级
    if (state.status === 'upgrade' && upgradeChoices.length) {
      var ci = CHOICE_KEYS[e.code];
      if (ci !== undefined) {
        e.preventDefault();
        pickUpgrade(ci);
      }
      return;
    }
    // 关卡结算中：空格 / 回车确认进入下一关
    if (state.status === 'levelclear') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        confirmLevelClear();
      }
      return;
    }
    // 入场界面中：空格 / 回车确认开跑（与点击按钮等价；方向输入由逻辑层拒绝）
    if (state.status === 'levelintro') {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        confirmLevelIntro();
      }
      return;
    }
    var dir = KEYMAP[e.code];
    if (dir) {
      e.preventDefault();
      if (Logic.changeDirection(state, dir)) AudioSys.turn();
      return;
    }
    if ((e.code === 'Space' || e.code === 'Enter') &&
      (state.status === 'ready' || state.status === 'over' || state.status === 'won')) {
      e.preventDefault();
      startGame();
    }
  });
  // 触屏滑动支持
  var touchStart = null;
  canvas.addEventListener('touchstart', function (e) {
    touchStart = e.touches[0];
  }, { passive: true });
  canvas.addEventListener('touchend', function (e) {
    if (!touchStart) return;
    var dx = e.changedTouches[0].clientX - touchStart.clientX;
    var dy = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(dx) < 20 && Math.abs(dy) < 20) return;
    var dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    Logic.changeDirection(state, dir);
    touchStart = null;
  }, { passive: true });

  startBtn.addEventListener('click', startGame);
  muteBtn.addEventListener('click', function () {
    var m = AudioSys.toggleMute();
    muteBtn.textContent = m ? '🔇 已静音' : '🔊 音乐开';
    muteBtn.classList.toggle('muted', m);
  });

  // ---------- 启动 ----------
  overlayTitle.textContent = '霓 虹 贪 吃 蛇';
  overlayDetail.innerHTML =
    '方向键 / WASD 控制移动<br>吃掉粉色能量球，别撞上墙、砖块和自己<br>' +
    '金色技能点 = 三选一升级（含护盾 / 无敌）· 分数达标进入关卡结算（空格确认进关）<br>' +
    '小心随机出现的狂暴模式：速度 +30%，得分 ×2<br>' +
    '每 <span class="hl">' + Logic.DEFAULTS.coinsEvery + '</span> 分攒金币，可在商城购买蛇身皮肤<br>' +
    '第 3 关鬼脸墙 Boss：吃红色能量点（得分 ×2）削减 Boss 血量，归零即通关<br>' +
    '共 <span class="hl">' + Logic.LEVELS.length + '</span> 关 · 每关达标进入下一关，末关通关即胜利';
  startBtn.textContent = '开始游戏';
  renderLevelSelect(); // V7：封面初始渲染关卡选择区（含"已解锁至第 X 关"）
  setTheme(state.level);
  updateEffectsHud();
  draw();

  // ---------- 演示模式（仅用于录制宣传素材：URL 带 ?demo=模式名 时自动进入指定场景；不影响正常游玩） ----------
  // 可用值：intro（入场界面）/ play（第一关实机）/ levelclear（结算面板）/ upgrade（升级三选一）
  //        / frenzy（狂暴红屏）/ boss（第三关 Boss 战）/ level2（第二关）/ shop（皮肤商城）
  // 安全约定：访问 location 前做存在性判断（Node 的 DOM 桩环境没有 location），不触碰逻辑层。
  (function () {
    var search = (typeof location !== 'undefined' && location.search) || '';
    var m = /[?&]demo=(\w+)/.exec(search);
    if (!m) return;
    var mode = m[1];
    try { saveUnlocked(Logic.LEVELS.length); } catch (e) { /* 取景用：解锁全部关卡 */ }
    if (mode === 'shop') {
      totalCoins = 12; // 让多数皮肤处于"可购买/已拥有"状态，画面信息更丰富
      renderShop();
      openShop();
      return;
    }
    pendingStartLevel = mode === 'boss' ? 3 : (mode === 'level2' ? 2 : 1);
    startGame(); // ready -> 本关入场界面
    if (mode === 'intro') return; // 停在本关入场界面取景
    confirmLevelIntro(); // levelintro -> running
    if (mode === 'upgrade') {
      if (timer) { clearTimeout(timer); timer = null; }
      state.status = 'upgrade';
      openUpgradePanel();
      return;
    }
    if (mode === 'levelclear') {
      if (timer) { clearTimeout(timer); timer = null; }
      state.score = state.config.levelThresholds[0];
      state.levelStats.timeMs = 42300;
      state.levelStats.moves = 87;
      state.status = 'levelclear';
      openLevelClearPanel();
      return;
    }
    // 以下模式让游戏继续跑：自动领航员每 25ms 检查前方，撞墙/Boss/自身前自动转向，无需无敌
    if (mode === 'frenzy') { state.nextFrenzyIn = 1; }
    if (mode === 'boss') { state.redClock = 1; }
    var PILOT_DIRS = ['up', 'down', 'left', 'right'];
    function pilotBlocked(x, y) {
      return x < 0 || y < 0 || x >= state.width || y >= state.height ||
        Logic.isBrickAt(state, x, y) ||
        (Logic.isBossCellAt && Logic.isBossCellAt(state, x, y)) ||
        Logic.isSnakeAt(state, x, y);
    }
    setInterval(function () {
      if (state.status !== 'running') return;
      var head = state.snake[0];
      var d = Logic.DIRECTIONS[state.direction]; // changeDirection 接收方向键名（字符串）
      if (!pilotBlocked(head[0] + d.x, head[1] + d.y)) return;
      var options = PILOT_DIRS.filter(function (o) {
        if (o === state.direction) return false;
        var ov = Logic.DIRECTIONS[o];
        if (ov.x === -d.x && ov.y === -d.y) return false; // 禁止掉头
        return !pilotBlocked(head[0] + ov.x, head[1] + ov.y);
      });
      if (options.length) Logic.changeDirection(state, options[0]);
    }, 25);
  })();
})();
