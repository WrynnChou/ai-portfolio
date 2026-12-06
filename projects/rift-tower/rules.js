export const MAX_WAVE = 6;
export const MAX_FLOORS = 6;
export const MAX_ARMOR = 60;

export function newRun() {
  return {
    wave: 0, armor: MAX_ARMOR, core: 100, parts: 40, phase: 'build',
    floors: [1], enemies: [], shots: [], queue: [], timer: 0,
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
export function build(run, action, floorIndex) {
  if (run.phase !== 'build') return false;
  const cost = costs(run)[action];
  if (!Number.isFinite(cost) || run.parts < cost) return false;
  const empty = floorIndex ?? run.floors.indexOf(0);
  const upgrade = floorIndex ?? run.floors.findIndex(level => level > 0 && level < 3);
  if (action === 'floor' && run.floors.length < MAX_FLOORS) run.floors.push(0);
  else if (action === 'turret' && run.floors[empty] === 0) run.floors[empty] = 1;
  else if (action === 'upgrade' && run.floors[upgrade] > 0 && run.floors[upgrade] < 3) run.floors[upgrade]++;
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
  run.queue = Array.from({ length: 6 + 4 * run.wave }, (_, i) => ({
    time: i * Math.max(.27, .75 - .075 * run.wave),
    side: (i + run.wave) % 2 ? -1 : 1,
    air: run.wave > 1 && (i + run.wave) % (run.wave >= 4 ? 3 : 4) === 0,
  }));
  return true;
}

export function step(run, dt) {
  if (run.phase !== 'fight') return;
  run.timer += dt;
  while (run.queue[0]?.time <= run.timer) {
    const { side, air } = run.queue.shift();
    const hp = (air ? 19 : 24) + 2 * run.wave * run.wave;
    run.enemies.push({ side, air, hp, maxHp: hp, distance: 1.07, attack: 0 });
  }
  run.shots = run.shots.filter(shot => (shot.ttl -= dt) > 0);

  // Pick the closest eligible bug. The base battery can cover either altitude
  // weakly; adding upper batteries makes air-heavy waves much easier.
  run.floors.forEach((level, floor) => {
    run.cooldowns[floor] -= dt;
    if (!level || run.cooldowns[floor] > 0) return;
    const targets = run.enemies.filter(e => e.hp > 0 && e.distance < .72 + level * .07);
    const preferred = targets.filter(e => e.air === (floor > 0));
    const target = (preferred.length ? preferred : targets).reduce(
      (nearest, e) => !nearest || e.distance < nearest.distance ? e : nearest, null,
    );
    if (!target) return;
    target.hp -= (11 + level * 6) * (target.air === (floor > 0) ? 1 : .6);
    run.cooldowns[floor] = .5 - level * .085;
    run.shots.push({ floor, side: target.side, air: target.air, distance: target.distance, ttl: .1 });
  });

  for (const enemy of run.enemies) {
    if (enemy.hp <= 0) {
      run.parts += enemy.air ? 5 : 4;
      continue;
    }
    const stop = enemy.air ? .16 : .21;
    enemy.distance = Math.max(stop, enemy.distance - dt * (enemy.air ? .33 : .23));
    if (enemy.distance > stop) continue;
    enemy.attack -= dt;
    if (enemy.attack > 0) continue;
    enemy.attack = .85;
    const damage = 3 + run.wave;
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
