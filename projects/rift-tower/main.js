import Phaser from 'phaser';
import './style.css';
import { build, costs, launch, MAX_ARMOR, MAX_FLOORS, MAX_WAVE, newRun, step } from './rules.js';

const $ = id => document.getElementById(id);
const actions = ['floor', 'turret', 'upgrade', 'repair'];
const host = $('game');
let run = newRun();
let previous = '';
let paused = document.hidden;
document.addEventListener('visibilitychange', () => { paused = document.hidden; });

function updateHud() {
  const key = [run.wave, run.phase, run.core, run.armor, run.parts, run.floors.join(',')].join('/');
  if (key === previous) return;
  previous = key;
  // The command deck lives in the arena. Collapse its controls during combat
  // while retaining the live armor readout in the same position.
  $('arena').dataset.phase = run.phase;
  $('actions').hidden = run.phase !== 'build';
  $('start').hidden = run.phase === 'fight';
  $('mode').textContent = {build: '施工指令', fight: '防线监控', won: '任务完成', lost: '信号中断'}[run.phase];
  $('wave').textContent = '波次 ' + run.wave + ' / ' + MAX_WAVE;
  $('core').textContent = '核心 ' + run.core + '%';
  $('parts').textContent = '零件 ' + run.parts;
  $('status').textContent = {
    build: '装甲 ' + run.armor + '/' + MAX_ARMOR + ' · 楼层 ' + run.floors.length + '/' + MAX_FLOORS,
    fight: '装甲 ' + run.armor + '/' + MAX_ARMOR,
    won: '防守成功 · 高塔撑过了全部虫潮',
    lost: '核心失守 · 虫群突破了高塔',
  }[run.phase];
  const prices = costs(run);
  const possible = {
    floor: run.floors.length < MAX_FLOORS,
    turret: run.floors.includes(0),
    upgrade: run.floors.some(level => level > 0 && level < 3),
    repair: run.armor < MAX_ARMOR,
  };
  for (const action of actions) {
    $(action).querySelector('small').textContent = possible[action] ? prices[action] + ' 零件' : {
      floor: '已到顶层', turret: '需要空楼层', upgrade: '已满级', repair: '装甲完好',
    }[action];
    $(action).disabled = run.phase !== 'build' || !possible[action] || run.parts < prices[action];
  }
  $('start').disabled = run.phase === 'fight';
  $('start').textContent = {build: run.wave ? '开始下一波' : '开始第一波', fight: '防守进行中', won: '再玩一局', lost: '重新建塔'}[run.phase];
}

for (const action of actions) $(action).onclick = () => { build(run, action); updateHud(); };
$('start').onclick = () => {
  if (run.phase === 'won' || run.phase === 'lost') run = newRun();
  else launch(run);
  updateHud();
};
document.addEventListener('keydown', event => {
  if (event.code === 'Enter' && !event.repeat && !event.target.closest?.('button, input, a')) $('start').click();
});
if (location.pathname.includes('/projects/rift-tower/')) {
  $('home').hidden = false;
  $('home').onclick = () => { location.href = '../../'; };
}

class TowerScene extends Phaser.Scene {
  create() {
    this.ink = this.add.graphics();
    this.simDebt = 0;
    this.resizeArena();
    this.observer = new ResizeObserver(() => this.resizeArena());
    this.observer.observe(host);
    this.events.once('shutdown', () => this.observer.disconnect());
    updateHud();
  }

  resizeArena() {
    // Keep the same world height on portrait screens, narrowing the approaches
    // instead of shrinking towers and tapping targets to a desktop thumbnail.
    const width = Math.round(510 * host.clientWidth / Math.max(1, host.clientHeight));
    this.scale.resize(width, 510);
  }

  update(time, delta) {
    if (!paused) {
      // Fixed updates keep enemy and turret timing independent of frame rate.
      this.simDebt += Math.min(delta, 100) / 1000;
      while (this.simDebt >= 1 / 60) {
        step(run, 1 / 60);
        this.simDebt -= 1 / 60;
      }
    }
    updateHud();
    this.paint(time);
  }

  paint(time) {
    const g = this.ink;
    const width = this.scale.width;
    const cx = width / 2;
    const ground = 448;
    const story = Math.min(82, Math.floor(310 / Math.max(4, run.floors.length)));
    const reach = Math.max(140, cx - 8);
    const rect = (color, x, y, w, h, alpha = 1) => g.fillStyle(color, alpha).fillRect(Math.round(x), Math.round(y), w, h);
    const line = (color, x, y, x2, y2, size = 2) => g.lineStyle(size, color).lineBetween(x, y, x2, y2);
    g.clear();
    rect(0x15132a, 0, 0, width, 510);
    for (let band = 0; band < 8; band++) {
      rect(0x483258, 0, 230 + band * 28, width, 28, .08 + band * .025);
    }
    for (let i = 0; i < 56; i++) {
      const x = (i * 137 + 17) % width;
      const y = 43 + (i * 71) % 279;
      rect(i % 8 ? 0x514873 : 0xbf9cf0, x, y, i % 8 ? 1 : 2, 2);
    }
    // Distant ridge silhouettes use stepped blocks to match the pixel sprites.
    for (let x = 0; x < width; x += 11) {
      const h = 18 + Math.floor(21 * (1 + Math.sin(x / 42))) + (x % 17);
      rect(0x27213f, x, ground - h - 16, 11, h + 16);
      rect(0x33284d, x, ground - 13 - x % 19, 11, 32);
    }
    rect(0x282738, 0, ground, width, 62);
    rect(0x79728e, 0, ground, width, 3);
    for (let x = 0; x < width; x += 33) {
      rect(0x40394e, x, ground + 4 + x % 29, 10, 5);
      rect(0x493269, x + 9, ground + 18 + x % 13, 5, 13);
    }

    // The core conduit extends beneath the ground into the command deck.
    rect(0x171b2b, cx - 9, ground + 3, 18, 59);
    rect(0x237f81, cx - 4, ground + 5, 8, 56);
    rect(0x65ebd2, cx - 1, ground + 5, 2, 56, .45);

    const airY = ground - Math.max(96, (run.floors.length - .52) * story);
    for (const side of [-1, 1]) {
      const x = cx + side * (reach - 18);
      for (const y of [ground - 20, airY]) {
        const inside = x - side * 7;
        line(0x5cd9cb, x, y - 5, inside, y);
        line(0x5cd9cb, inside, y, x, y + 5);
      }
    }

    const turret = (x, y, side, level) => {
      rect(0x27253e, x - 13, y + 7, 26, 5);
      rect(0x536180, x - 10, y + 4, 20, 5);
      rect(0x25223a, x - 9, y - 10, 18, 14);
      rect(level === 3 ? 0xf3c477 : 0xa4a6c6, x - 7, y - 10, 14, 10);
      rect(0x626681, x - 7, y - 3, 14, 5);
      rect(0x60f3d9, x - 3, y - 6, 6, 3);
      rect(0xa4a6c6, side < 0 ? x - 19 : x + 7, y - 5, 12, 4);
    };

    run.floors.forEach((level, i) => {
      const y = ground - (i + 1) * story;
      rect(0x1b2035, cx - 53, y, 106, story);
      rect(0x333650, cx - 42, y + 9, 84, story - 14);
      rect(0x56516e, cx - 55, y, 11, story);
      rect(0x56516e, cx + 44, y, 11, story);
      rect(0xadabc6, cx - 59, y, 118, 5);
      rect(0x6c6986, cx - 59, y + 5, 118, 5);
      rect(0x23243c, cx - 59, y + 10, 118, 3);
      rect(0x43cbbd, cx - 18, y + 11, 36, 2);
      rect(0x77748e, cx - 55, y + 25, 4, 13);
      rect(0x77748e, cx + 51, y + 25, 4, 13);
      for (const side of [-1, 1]) {
        const post = cx + side * 48;
        rect(0xaaa4be, post - 1, y + 18, 3, 2);
        rect(0xaaa4be, post - 1, y + story - 7, 3, 2);
        rect(0x232535, cx + side * 35 - 5, y + 18, 10, story - 23);
        rect(0x496072, cx + side * 35 - 3, y + 20, 6, 2);
      }
      rect(0x271f36, cx - 43, y + story - 5, 86, 3);
      if (!i) {
        rect(0x1b3744, cx - 20, ground - 35, 40, 33);
        rect(0x2eb4aa, cx - 12, ground - 33, 24, 28);
        rect(0x5afce4, cx - 8, ground - 30, 16, 22, .76 + .24 * Math.sin(time / 220) ** 2);
        rect(0xc1fff1, cx - 4, ground - 28, 4, 16);
        if (run.armor < MAX_ARMOR) {
          line(0xf3b177, cx - 53, y + 22, cx - 46, y + 32);
          line(0xf3b177, cx + 53, y + 29, cx + 46, y + 39);
        }
      } else {
        rect(0x50496b, cx - 19, y + 37, 38, 4);
        rect(level ? 0x55dccc : 0x77638d, cx - 5, y + 26, 10, 10);
      }
      if (level) for (const side of [-1, 1]) turret(cx + side * 62, (i ? y + 38 : ground - 14), side, level);
    });

    const top = ground - run.floors.length * story;
    if (run.phase === 'build' && run.floors.length < MAX_FLOORS) {
      const y = top - story;
      rect(0x31978f, cx - 54, y, 108, story, .16);
      for (let x = cx - 54; x < cx + 54; x += 10) rect(0x65edcd, x, y, 6, 2);
      for (const x of [cx - 54, cx + 52]) for (let j = 0; j < story; j += 9) rect(0x65edcd, x, y + j, 2, 5);
      line(0x65edcd, cx, y + 36, cx, y + 14, 4);
      line(0x65edcd, cx, y + 14, cx - 7, y + 21, 4);
      line(0x65edcd, cx, y + 14, cx + 7, y + 21, 4);
    }

    const enemyX = (side, distance) => cx + side * Math.max(66, distance * reach);
    for (const e of run.enemies) {
      const x = enemyX(e.side, e.distance);
      const y = e.air ? airY + Math.round(4 * Math.sin(time / 110 + x)) : ground - 14;
      const toward = -e.side;
      if (e.air) {
        const wing = 4 * Math.sin(time / 38 + x);
        line(0xe3b4ff, x, y - 4, x - 10, y - 14 + wing, 3);
        line(0xf4ceff, x + 1, y - 4, x + 10, y - 17 - wing, 3);
      } else {
        const stride = Math.round(2 * Math.sin(time / 75 + x));
        for (const offset of [-8, 0, 8]) line(0x9962c1, x + offset, y + 4, x + offset + stride, y + 11, 2);
      }
      rect(0x382547, x - 12, y - 5, 24, 12);
      rect(e.air ? 0xc383dc : 0xa468c3, x - 9, y - 7, 18, 10);
      rect(0xdca1e8, x - 6, y - 8, 9, 3);
      rect(0x6b3d8a, x - toward * 7 - 2, y - 6, 4, 6);
      rect(0x774693, x + toward * 3 - 2, y - 6, 3, 6);
      line(0xd198db, x + toward * 8, y - 5, x + toward * 14, y - 9, 1);
      rect(0xffc4ef, x + toward * 10 - 1, y - 1, 3, 3);
      if (e.hp < e.maxHp) {
        rect(0x3a2549, x - 10, y - 19, 20, 2);
        rect(0xf7a3d1, x - 10, y - 19, Math.max(1, Math.round(20 * e.hp / e.maxHp)), 2);
      }
    }
    for (const shot of run.shots) {
      const x = enemyX(shot.side, shot.distance);
      const y = shot.air ? airY : ground - 14;
      line(0x49dbc4, cx + 79 * shot.side, (shot.floor ? ground - (shot.floor + 1) * story + 33 : ground - 19), x, y, 2);
      rect(0xffce8f, x - 2, y - 2, 4, 4);
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: host, width: 960, height: 510,
  scene: TowerScene, pixelArt: true, banner: false, backgroundColor: '#18162e',
});
