import Phaser from 'phaser';
import './style.css';
import basinUrl from './art/ash-basin.png';
import { createInspection, towerLayout } from './inspection.js';
import { launch, MAX_ARMOR, MAX_FLOORS, MAX_WAVE, newRun, step } from './rules.js';

const $ = id => document.getElementById(id);

const boot = window.riftBoot;
boot.preparing();
const basin = new Image();
basin.src = basinUrl;
// A missing decorative image can use the arena's solid-color fallback.
const artReady = basin.decode().catch(() => {});
let firstFrame = true;

const host = $('game');
let run = newRun();
const inspection = createInspection(host, () => run, updateHud);
let previous = '';
let paused = document.hidden;
document.addEventListener('visibilitychange', () => { paused = document.hidden; });

function updateHud() {
  const key = [run.wave, run.phase, run.core, run.armor, run.parts, run.floors.join(',')].join('/');
  if (key === previous) return;
  previous = key;
  $('arena').dataset.phase = run.phase;
  inspection.update();
  $('start').hidden = run.phase === 'fight';
  $('mode').textContent = {build: 'X 光检修', fight: '防线监控', won: '任务完成', lost: '信号中断'}[run.phase];
  $('wave').textContent = '波次 ' + run.wave + ' / ' + MAX_WAVE;
  $('core').textContent = '核心 ' + run.core + '%';
  $('parts').textContent = '零件 ' + run.parts;
  $('status').textContent = {
    build: '点击塔身虚线框 · 装甲 ' + run.armor + '/' + MAX_ARMOR + ' · 楼层 ' + run.floors.length + '/' + MAX_FLOORS,
    fight: '装甲 ' + run.armor + '/' + MAX_ARMOR,
    won: '防守成功 · 高塔撑过了全部虫潮',
    lost: '核心失守 · 虫群突破了高塔',
  }[run.phase];
  $('start').disabled = run.phase === 'fight';
  $('start-label').textContent = {
    build: run.wave ? '开始下一波' : '开始第一波',
    fight: '防守进行中', won: '再玩一局', lost: '重新建塔',
  }[run.phase];
}

$('start').onclick = () => {
  if (run.phase === 'won' || run.phase === 'lost') run = newRun();
  else launch(run);
  updateHud();
};
document.addEventListener('keydown', event => {
  if (!document.getElementById('boot').hidden) return;
  if (event.code === 'Enter' && !event.repeat && !event.target.closest?.('button, input, a')) $('start').click();
});
if (location.pathname.includes('/projects/rift-tower/')) {
  $('home').hidden = false;
  $('home').onclick = () => { location.href = '../../'; };
}

function drawSpecialWeapon(rect, polygon, x, y, side, branch, level) {
  const shape = (color, points) => polygon(color, points.map(([dx, dy]) => [x + dx * side, y + dy]));
  const elite = level === 3;
  if (branch === 'air') {
    shape(0x1b273a, [[-14,10],[-11,2],[-7,1],[-4,-16],[4,-19],[11,-8],[12,3],[15,10]]);
    shape(0x527c94, [[-7,3],[-4,-13],[3,-17],[6,-12],[8,3]]);
    for (const offset of [0, 6]) {
      shape(elite ? 0xe5fcff : 0xa0e7f0, [[1,-9+offset],[12,-21+offset],[16,-19+offset],[7,-6+offset]]);
    }
    rect(0x65f3e4, x-4, y, 8, 3);
    if (elite) rect(0xd4ffff, x-10, y+5, 20, 2);
  } else {
    shape(0x211c29, [[-20,10],[-16,1],[-13,-10],[-7,-13],[12,-12],[19,1],[21,10]]);
    shape(elite ? 0xe2b27c : 0x9e7567, [[-12,-6],[-7,-10],[10,-9],[16,-2],[12,5],[-12,5]]);
    shape(0x392a32, [[3,-11],[24,-13],[27,-11],[27,-3],[3,-2]]);
    shape(elite ? 0xf7c88a : 0xd8a27b, [[4,-10],[26,-12],[26,-7],[4,-6]]);
    rect(0xffc388, x-7, y+1, 8, 3);
    if (elite) rect(0xf8dd9e, x-13, y+6, 26, 2);
  }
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
    inspection.positionMenu();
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
    if (firstFrame) {
      firstFrame = false;
      // Phaser renders after update. The next animation frame confirms the
      // canvas can be shown beneath the overlay.
      requestAnimationFrame(() => { void artReady.then(() => boot.ready()); });
    }
  }

  drawInspection(g, cx, ground, story, rect, line, polygon) {
    const selected = inspection.selectedSlot();
    const height = run.floors.length * story;
    const top = ground - height;

    // Only the cutaway room faces are translucent. The footing, floor slabs
    // and mounted hardware keep solid edges so the tower still has weight.
    rect(0x211b29, 0, ground, this.scale.width, 62, .88);
    line(0x8f6977, 0, ground, this.scale.width, ground);
    polygon(0x10121c, [[cx-93,ground+15],[cx-72,ground-3],[cx+72,ground-3],[cx+93,ground+15],[cx+85,ground+32],[cx-85,ground+32]]);
    rect(0x746377, cx-84, ground+13, 168, 12);
    rect(0x2c2638, cx-85, ground+22, 170, 10);
    rect(0xc2a483, cx-78, ground+14, 15, 2);
    rect(0xc2a483, cx+63, ground+14, 15, 2);
    rect(0x4b8e89, cx-5, ground+31, 10, 27);
    rect(0x8de6cd, cx-1, ground+33, 2, 24, .8);

    for (const [index, level] of run.floors.entries()) {
      const y = ground - (index + 1) * story;
      const active = selected === 'floor-' + index;
      const accent = active ? 0x95e8d4 : 0x609894;
      rect(0x1d2735, cx-73, y+3, 146, story-4, active ? .74 : .53);
      for (let tick = 13; tick < story - 4; tick += 11) {
        rect(accent, cx-58, y+tick, 116, 1, active ? .17 : .08);
      }
      for (const side of [-1, 1]) {
        const x = cx + side * 60;
        polygon(0x394351, [[x-8,y+5],[x+8,y+5],[x+8,y+story-5],[x-8,y+story-5]], .78);
        rect(0x958895, x-6, y+6, 3, story-12, .91);
        rect(0x1e1e2a, x+4, y+9, 5, story-14);
        rect(accent, x-7, y+13, 6, 2, .82);
        line(accent, x-side*6, y+10, x-side*21, y+story-8, 1);
        if (level) {
          const tx = cx + side * 78;
          const ty = y + story * .61;
          if (run.weapons[index]) {
            drawSpecialWeapon(rect, polygon, tx, ty, side, run.weapons[index], level);
            continue;
          }
          rect(0x151522, tx-12, ty-4, 24, 10);
          polygon(0x80788c, [[tx-8,ty+2],[tx-8,ty-6],[tx-4,ty-10],[tx+6,ty-10],[tx+8,ty-4],[tx+7,ty+2]]);
          rect(level === 3 ? 0xd8af81 : 0xad9caa, side < 0 ? tx-20 : tx+7, ty-6, 13, 4);
          rect(0x8be8ca, tx-4, ty-5, 7, 2);
        }
      }
      rect(0x1d1c29, cx-74, y+story-8, 148, 9);
      rect(0x857587, cx-73, y+story-7, 146, 3);
      rect(accent, cx-25, y+story-4, 50, 2, active ? 1 : .55);
      if (index === 0) {
        const core = cx - 46;
        const cy = y + story * .55;
        g.fillStyle(0x6bf2c7, .12).fillCircle(core, cy, 18);
        polygon(0x273b42, [[core-12,cy-8],[core-7,cy-14],[core+7,cy-14],[core+12,cy-8],[core+12,cy+12],[core-12,cy+12]]);
        rect(0x53bcab, core-7, cy-8, 14, 17);
        rect(0xb9ffda, core-3, cy-7, 5, 15);
      } else if (!level) {
        rect(accent, cx-19, y+story-14, 38, 2, .43);
      }
    }

    rect(0x887989, cx-76, top, 152, 5);
    rect(0x443848, cx-78, top+5, 156, 4);
    if (run.floors.length < MAX_FLOORS) {
      const nextY = top - story + 5;
      rect(0x78e1cb, cx-72, nextY, 144, story-11, selected === 'roof' ? .13 : .06);
      g.lineStyle(1, 0x8fccc1, .48);
      for (let x = cx-72; x < cx+72; x += 10) g.lineBetween(x, nextY, x+5, nextY);
      for (let y = nextY; y < top-7; y += 10) {
        g.lineBetween(cx-72, y, cx-72, y+5);
        g.lineBetween(cx+72, y, cx+72, y+5);
      }
    }
  }

  paint(time) {
    const g = this.ink;
    const width = this.scale.width;
    const cx = width / 2;
    const { ground, story } = towerLayout(run.floors.length);
    const reach = Math.max(140, cx - 8);
    const rect = (color, x, y, w, h, alpha = 1) => g.fillStyle(color, alpha).fillRect(Math.round(x), Math.round(y), w, h);
    const line = (color, x, y, x2, y2, size = 2) => g.lineStyle(size, color).lineBetween(x, y, x2, y2);
    g.clear();
    // Keep the painted environment as a CSS layer behind this transparent
    // canvas. Simulation and foreground silhouettes stay legible at any crop.
    const polygon = (color, points, alpha = 1) => {
      g.fillStyle(color, alpha);
      g.fillPoints(points.map(([x, y]) => ({x: Math.round(x), y: Math.round(y)})), true);
    };
    if (run.phase === 'build') {
      this.drawInspection(g, cx, ground, story, rect, line, polygon);
      return;
    }
    const haze = Math.sin(time / 3200) * 5;
    for (let i = 0; i < 27; i++) {
      const x = (i * 137 + 17 + time * (i % 3 + 1) * .004) % width;
      const y = 62 + (i * 71) % 350 + haze;
      rect(i % 4 ? 0xa97b8c : 0xfbb69a, x, y, i % 4 ? 1 : 2, 1, .3);
    }
    rect(0x1b1829, 0, ground, width, 62);
    rect(0x8e6673, 0, ground, width, 2);
    rect(0x453547, 0, ground + 2, width, 8);
    for (let x = -12; x < width; x += 48) {
      const depth = x * x % 23;
      polygon(0x30263a, [[x, ground+9+depth],[x+14, ground+5+depth],[x+37, ground+12+depth],[x+22, ground+17+depth]]);
      rect(0x694250, x+9, ground + 3 + depth, 11, 1);
      if (x % 5 === 1) polygon(0xa04d68, [[x,ground],[x+5,ground-12],[x+8,ground-14],[x+12,ground]]);
    }

    // The core conduit extends beneath the ground into the command deck.
    rect(0x171b2b, cx - 9, ground + 3, 18, 59);
    rect(0x237f81, cx - 4, ground + 5, 8, 56);
    rect(0x65ebd2, cx - 1, ground + 5, 2, 56, .45);

    const airY = ground - Math.max(96, (run.floors.length - .52) * story);
    for (const side of [-1, 1]) {
      const x = cx + side * Math.min(reach - 18, cx - 14);
      for (const y of [ground - 20, airY]) {
        const inside = x - side * 7;
        line(0x5cd9cb, x, y - 5, inside, y);
        line(0x5cd9cb, inside, y, x, y + 5);
      }
    }

    const turret = (x, y, side, level, branch) => {
      if (branch) { drawSpecialWeapon(rect, polygon, x, y, side, branch, level); return; }
      const metal = level === 3 ? 0xf0b871 : level === 2 ? 0xada0b5 : 0x9a97ad;
      polygon(0x151522, [[x-15,y+11],[x-12,y+3],[x+12,y+3],[x+15,y+11]]);
      rect(0x585064, x-12,y+7,24,3);
      rect(0x8f8299,x-8,y+4,16,3);
      polygon(0x161624, [[x-11,y+3],[x-11,y-7],[x-5,y-13],[x+7,y-13],[x+11,y-7],[x+10,y+1],[x+4,y+3]]);
      polygon(metal, [[x-8,y-6],[x-4,y-10],[x+6,y-10],[x+9,y-5],[x+6,y-2],[x-8,y-2]]);
      rect(0x65f0d3,x-4,y-4,6,2);
      rect(0x201e31,side<0?x-24:x+6,y-7,18,7);
      rect(metal,side<0?x-23:x+7,y-6,16,3);
      rect(level>1?0x81ffd9:0xf1b77d,x+side*21-1,y-6,3,4);
    };

    run.floors.forEach((level, i) => {
      const y = ground - (i + 1) * story;
            polygon(0x141421, [[cx-62,y+9],[cx-54,y],[cx+54,y],[cx+62,y+9],[cx+59,y+story],[cx-59,y+story]]);
      rect(0x24222f, cx - 53, y, 106, story);
      rect(0x332b3c, cx - 42, y + 9, 84, story - 14);
      rect(0x625465, cx - 55, y, 11, story);
      rect(0x625465, cx + 44, y, 11, story);
      rect(0xb5a2ad, cx - 59, y, 118, 5);
      rect(0x665768, cx - 59, y + 5, 118, 5);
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
      for (const side of [-1, 1]) {
        const x = cx + side * 48;
        rect(0x231f2c, x-2, y+14, 4, story-19);
        rect(0xa38993, x-1, y+17, 2, 4);
        rect(0xd39d67, x-2, y+story-11, 4, 2);
      }
      if (!i) {
        g.fillStyle(0x35efb5, .07).fillCircle(cx, ground-22, 39);
        g.fillStyle(0x35efb5, .11).fillCircle(cx, ground-22, 26);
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
      if (level) for (const side of [-1, 1]) turret(cx + side * 62, (i ? y + 38 : ground - 14), side, level, run.weapons[i]);
    });

    const enemyX = (side, distance) => cx + side * Math.max(66, distance * reach);
    for (const e of run.enemies) {
      const x = enemyX(e.side, e.distance);
      const y = e.air ? airY + Math.round(4 * Math.sin(time / 110 + x)) : ground - 14;
      const toward = -e.side;
      const shell = (color, points, alpha = 1) => polygon(color, points.map(([dx,dy]) => [x+dx*toward, y+dy]), alpha);
      if (e.air) {
        const wing = Math.round(6 * Math.sin(time / 40 + x));
        shell(0x9582bf, [[-7,0],[-16,-17+wing],[-8,-15+wing],[1,-4]], .8);
        shell(0xc9b7ea, [[-5,-1],[-4,-21-wing],[7,-17-wing],[4,-6],[0,0]], .85);
        shell(0xf6d9ff, [[-3,-5],[-2,-19-wing],[1,-15-wing]], .85);
        line(0x894d9a, x-5*toward,y+2,x-14*toward,y+8,2);
        shell(0x634165, [[-13,1],[-7,-5],[3,-5],[12,-2],[15,2],[6,5],[-8,5]]);
        shell(0xd989ad, [[-9,-2],[-3,-6],[6,-5],[10,-1],[2,1]]);
      } else {
        const stride = Math.round(3 * Math.sin(time / 64 + x));
        for (const offset of [-9,-2,7]) {
          line(0x966080,x+offset,y+4,x+offset+stride+2,y+11,2);
          line(0x603a58,x+offset+stride+2,y+11,x+offset+stride-2,y+12,2);
        }
        shell(0x4f304e, [[-18,5],[-13,-6],[-6,-11],[4,-10],[11,-5],[15,-4],[18,1],[14,6],[-7,7]]);
        shell(0x9f557e, [[-15,-1],[-10,-8],[-4,-10],[3,-9],[10,-5],[5,-2],[-3,0]]);
        shell(0xd58b98, [[-11,-7],[-4,-12],[-2,-10],[-5,-8]]);
        shell(0x201825, [[14,2],[21,0],[18,4],[14,5]]);
      }
      rect(0xffbd96, x+toward*11-1, y-1, 3, 2);
      if (e.hp < e.maxHp) {
        rect(0x3a2549, x - 10, y - 19, 20, 2);
        rect(0xf7a3d1, x - 10, y - 19, Math.max(1, Math.round(20 * e.hp / e.maxHp)), 2);
      }
    }
    // A final shot can outlive the simulation phase, but never the combat view.
    for (const shot of run.phase === 'fight' ? run.shots : []) {
      const x = enemyX(shot.side, shot.distance);
      const y = shot.air ? airY : ground - 14;
      const sx = cx + 79 * shot.side;
      const sy = shot.floor ? ground - (shot.floor + 1) * story + 33 : ground - 19;
      if (shot.branch === 'ground') {
        const progress = 1 - shot.ttl / shot.duration;
        const flight = Math.min(1, progress / .67);
        const arc = t => [sx + (x - sx) * t, sy + (y - sy) * t - 48 * 4 * t * (1 - t)];
        const [px, py] = arc(flight);
        if (flight < 1) {
          const [tx, ty] = arc(Math.max(0, flight - .13));
          line(0xb76c50, tx, ty, px, py, 3);
          rect(0xffce8a, px-3, py-2, 6, 4);
        } else {
          const radius = 5 + ((progress - .67) / .33) * (shot.air ? 7 : shot.splash * reach);
          g.lineStyle(2, 0xffa56b, Math.max(0, 1 - progress)).strokeEllipse(x, y, radius*2, radius*.8);
          rect(0xffdf9c, x-3, y-3, 6, 6, Math.max(0, 1 - progress));
        }
      } else if (shot.branch === 'air') {
        line(0x79e8fa, sx, sy-4, x, y-2, 2);
        line(0xd4ffff, sx+2*shot.side, sy+2, x, y+1, 1);
        line(0xb0f3ff, x-5, y-4, x+4, y+5);
        line(0xb0f3ff, x-4, y+4, x+5, y-4);
      } else {
        line(0x2f776d, sx, sy, x, y, 6);
        line(0x9bffe5, sx, sy, x, y, 2);
        rect(0xffce8f, x-2, y-2, 4, 4);
      }
    }
  }
}

new Phaser.Game({
  type: Phaser.CANVAS, parent: host, width: 960, height: 510,
  scene: TowerScene, pixelArt: true, banner: false, transparent: true,
});
