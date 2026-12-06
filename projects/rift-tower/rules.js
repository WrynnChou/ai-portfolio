import { CREATURES, waveQueue } from './creatures.js';

export const MAX_WAVE = 6;
export const MAX_FLOORS = 6;
export const MAX_ARMOR = 60;

export const WEAPONS = {
  air: {name: '脉冲防空炮', short: '防空炮', summary: '双束速射 · 优先对空'},
  ground: {name: '震荡重炮', short: '重炮', summary: '慢速重弹 · 地面溅射'},
};

function batteryProfile(branch, level, floor) {
  if (branch === 'air') return {air: true, damage: level === 3 ? 22 : 17, interval: level === 3 ? .21 : .26, splash: 0};
  if (branch === 'ground') return {air: false, damage: level === 3 ? 60 : 45, interval: level === 3 ? .69 : .79, splash: level === 3 ? .17 : .13};
  return {air: floor > 0, damage: 11 + level * 6, interval: .5 - level * .085, splash: 0};
}

export function newRun() {
  return {
    wave: 0, armor: MAX_ARMOR, core: 100, parts: 40, phase: 'build',
    floors: [1], weapons: [null], enemies: [], shots: [], queue: [], encountered: new Set(), timer: 0,
  };
}

export const costs = run => ({
  floor: 32 + run.floors.length * 7,
  turret: 23,
  upgrade: 25 + run.floors.filter(level => level > 1).length * 5,
  repair: 15,
});

// Ground armor is shared across the two approaches. Air collisions bypass it;
// adding a level opens another weapon slot and extends the air approach upward.
export function build(run, action, floorIndex, branch) {
  if (run.phase !== 'build') return false;
  const cost = costs(run)[action];
  if (!Number.isFinite(cost) || run.parts < cost) return false;
  const empty = floorIndex ?? run.floors.indexOf(0);
  const upgrade = floorIndex ?? run.floors.findIndex(level => level > 0 && level < 3);
  if (action === 'floor' && run.floors.length < MAX_FLOORS) {
    run.floors.push(0);
    run.weapons.push(null);
  }
  else if (action === 'turret' && run.floors[empty] === 0) run.floors[empty] = 1;
  else if (action === 'upgrade' && run.floors[upgrade] === 1 && Object.hasOwn(WEAPONS, branch)) {
    // A specialization is permanent for this run. Tier three only reinforces it.
    run.weapons[upgrade] = branch;
    run.floors[upgrade]++;
  } else if (action === 'upgrade' && run.floors[upgrade] === 2 && branch === undefined) {
    run.floors[upgrade]++;
  }
  else if (action === 'repair' && run.armor < MAX_ARMOR) run.armor = Math.min(MAX_ARMOR, run.armor + 32);
  else return false;
  run.parts -= cost;
  return true;
}

export function launch(run) {
  if (run.phase !== 'build') return false;
  run.phase = 'fight';
  run.wave++;
  run.timer = 0;
  run.cooldowns = run.floors.map(() => 0);
  run.queue = waveQueue(run.wave);
  return true;
}

export function step(run, dt) {
  if (run.phase !== 'fight') return;
  run.timer += dt;
  while (run.queue[0]?.time <= run.timer) {
    const { side, air, kind } = run.queue.shift();
    const hp = Math.round(((air ? 19 : 24) + 2 * run.wave * run.wave) * CREATURES[kind].health);
    run.enemies.push({ side, air, kind, hp, maxHp: hp, distance: 1.07, attack: 0 });
  }
  run.shots = run.shots.filter(shot => (shot.ttl -= dt) > 0);

  // Pick the closest eligible bug. The base battery can cover either altitude
  // weakly; adding upper batteries makes air-heavy waves much easier.
  run.floors.forEach((level, floor) => {
    run.cooldowns[floor] -= dt;
    if (!level || run.cooldowns[floor] > 0) return;
    const targets = run.enemies.filter(e => e.hp > 0 && e.distance < .72 + level * .07);
    const branch = run.weapons[floor];
    const profile = batteryProfile(branch, level, floor);
    const preferred = targets.filter(e => e.air === profile.air);
    const target = (preferred.length ? preferred : targets).reduce(
      (nearest, e) => !nearest || e.distance < nearest.distance ? e : nearest, null,
    );
    if (!target) return;
    target.hp -= profile.damage * (target.air === profile.air ? 1 : branch ? .43 : .6);
    // Clustering matters only on the same side of the tower and at ground level.
    if (profile.splash && !target.air) for (const enemy of run.enemies) {
      if (enemy !== target && enemy.hp > 0 && !enemy.air && enemy.side === target.side
          && Math.abs(enemy.distance - target.distance) <= profile.splash) {
        enemy.hp -= profile.damage * .44;
      }
    }
    run.cooldowns[floor] = profile.interval;
    const duration = branch === 'ground' ? .44 : .13;
    run.shots.push({
      floor, side: target.side, air: target.air, distance: target.distance,
      branch, level, splash: profile.splash, duration, ttl: duration,
    });
  });

  for (const enemy of run.enemies) {
    if (enemy.hp <= 0) {
      run.parts += enemy.air ? 5 : 4;
      continue;
    }
    const species = CREATURES[enemy.kind] ?? CREATURES[enemy.air ? 'scout' : 'crawler'];
    enemy.distance = Math.max(species.reach, enemy.distance - dt * species.speed);
    // Spawn starts beyond the field. Discover at the edge before the enemy can
    // die to long-range fire, so encountering it does not depend on a kill.
    if (enemy.kind && enemy.distance <= .97) run.encountered.add(enemy.kind);
    if (enemy.distance > species.reach) continue;
    enemy.attack -= dt;
    if (enemy.attack > 0) continue;
    enemy.attack = species.interval;
    const damage = Math.max(1, Math.round((3 + run.wave) * species.strike));
    if (enemy.kind === 'spitter') {
      run.shots.push({hostile: true, side: enemy.side, distance: enemy.distance, ttl: .24});
    }
    if (!enemy.air && run.armor > 0) run.armor = Math.max(0, run.armor - damage);
    else run.core = Math.max(0, run.core - damage);
  }
  run.enemies = run.enemies.filter(enemy => enemy.hp > 0);
  if (run.core === 0) run.phase = 'lost';
  else if (!run.enemies.length && !run.queue.length) {
    run.parts += 12 + 3 * run.wave;
    run.phase = run.wave === MAX_WAVE ? 'won' : 'build';
  }
}
