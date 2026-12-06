import { build, costs, MAX_ARMOR, MAX_FLOORS, WEAPONS } from './rules.js';

const buttons = {floor: '加建一层', turret: '加装炮塔', upgrade: '升级火力', repair: '修复装甲'};
export const towerLayout = count => ({
  ground: 448, story: Math.min(82, Math.floor(310 / Math.max(4, count))),
});

function describeSlots(run) {
  const {ground, story} = towerLayout(run.floors.length);
  const items = [];
  if (run.floors.length < MAX_FLOORS) {
    items.push({id: 'roof', title: '塔顶 · 加层槽', label: '+ 新楼层', y: ground - (run.floors.length + .5) * story, action: 'floor', kind: 'empty'});
  }
  for (let index = run.floors.length - 1; index >= 0; index--) {
    const level = run.floors[index];
    const weapon = run.weapons[index];
    items.push({
      id: 'floor-' + index, index, title: '第 ' + (index+1) + ' 层 · 炮位',
      label: level ? (WEAPONS[weapon]?.short ?? '炮位') + ' · Lv.' + level : '+ 空炮位',
      weapon, chooseBranch: level === 1,
      y: ground - (index + .5) * story,
      action: level === 0 ? 'turret' : level < 3 ? 'upgrade' : null,
      detail: WEAPONS[weapon]?.summary || (level === 1 ? '选定路线后，本局不会换装。' : '这一层还没有炮塔。'),
      unavailable: level >= 3 ? '炮塔已达最高等级。' : '', kind: level ? 'installed' : 'empty',
    });
  }
  items.push({
    id: 'base', title: '塔基 · 装甲', label: '装甲 ' + run.armor + '/' + MAX_ARMOR, y: ground + 28,
    action: 'repair', unavailable: run.armor === MAX_ARMOR ? '装甲完好，无需维修。' : '',
    detail: '维修可恢复最多 32 点装甲。', kind: 'armor',
  });
  return items;
}

export function createInspection(host, getRun, refresh) {
  const overlay = document.getElementById('inspection');
  const slots = document.getElementById('slots');
  const menu = document.getElementById('slot-menu');
  const title = document.getElementById('slot-title');
  const action = document.getElementById('slot-action');
  const detail = document.getElementById('slot-detail');
  const choices = document.getElementById('weapon-choices');
  const close = document.getElementById('slot-close');
  const controls = new Map();
  let selected = null;

  function dismiss(returnFocus = false) {
    if (returnFocus) controls.get(selected)?.focus();
    controls.get(selected)?.setAttribute('aria-expanded', 'false');
    selected = null;
    menu.hidden = true;
    action.removeAttribute('data-action');
  }

  function positionMenu() {
    const target = controls.get(selected);
    if (menu.hidden || !target) return;
    // Keep the card beside the clicked frame when possible. For very narrow
    // viewports use the closest vertical side and keep the target uncovered.
    const field = host.getBoundingClientRect();
    const anchor = target.getBoundingClientRect();
    const w = menu.offsetWidth;
    const h = menu.offsetHeight;
    const margin = 8;
    const gap = 9;
    const start = anchor.left - field.left;
    const end = anchor.right - field.left;
    const up = anchor.top - field.top;
    const down = anchor.bottom - field.top;
    const minY = 54;
    const maxY = Math.max(minY, field.height - h - margin);
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    let x;
    let y;
    if (end + gap + w <= field.width - margin || start - gap - w >= margin) {
      x = end + gap + w <= field.width - margin ? end + gap : start - gap - w;
      y = (up + down - h) / 2;
    } else {
      x = (start + end - w) / 2;
      const above = up - gap - h;
      const below = down + gap;
      // On tiny screens the roof card should open toward free sky, leaving
      // the existing tower visible underneath the selected roof marker.
      const preferAbove = selected === 'roof' && above >= minY;
      y = !preferAbove && below <= maxY ? below : above;
    }
    menu.style.left = clamp(x, margin, field.width - w - margin) + 'px';
    menu.style.top = clamp(y, minY, maxY) + 'px';
  }

  function show(item) {
    selected = item.id;
    controls.get(selected).setAttribute('aria-expanded', 'true');
    const run = getRun();
    const price = costs(run)[item.action];
    choices.hidden = !item.chooseBranch;
    choices.replaceChildren();
    action.hidden = !item.action || item.chooseBranch;
    action.disabled = Boolean(item.unavailable) || run.parts < price;
    action.dataset.action = item.action ?? '';
    action.replaceChildren();
    if (item.chooseBranch) for (const [branch, weapon] of Object.entries(WEAPONS)) {
      const option = document.createElement('button');
      option.type = 'button';
      option.dataset.branch = branch;
      option.disabled = run.parts < price;
      const name = document.createElement('span');
      name.textContent = weapon.name;
      const description = document.createElement('small');
      description.textContent = weapon.summary;
      const amount = document.createElement('small');
      amount.className = 'slot-price';
      amount.textContent = price + ' 零件';
      option.append(name, description, amount);
      choices.append(option);
    }
    if (item.action && !item.chooseBranch) {
      const label = document.createElement('span');
      label.textContent = buttons[item.action];
      const amount = document.createElement('small');
      amount.className = 'slot-price';
      amount.textContent = price + ' 零件';
      action.append(label, amount);
    }
    title.textContent = item.title;
    detail.textContent = item.unavailable || (item.action && run.parts < price
      ? '还差 ' + (price - run.parts) + ' 零件。' : item.detail || '在塔顶增加一层空舱。');
    menu.hidden = false;
    positionMenu();
  }

  function update() {
    const run = getRun();
    overlay.hidden = run.phase !== 'build';
    if (overlay.hidden) {
      dismiss();
      return;
    }
    const items = describeSlots(run);
    // Reuse buttons across transactions so keyboard focus stays on the floor
    // the player just equipped, even if its label and available action change.
    for (const [id, button] of controls) {
      if (items.some(item => item.id === id)) continue;
      button.remove();
      controls.delete(id);
    }
    for (const item of items) {
      let button = controls.get(item.id);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'tower-slot';
        button.dataset.slot = item.id;
        button.setAttribute('aria-controls', 'slot-menu');
        controls.set(item.id, button);
      }
      button.dataset.kind = item.kind;
      button.dataset.weapon = item.weapon ?? '';
      button.style.top = item.y / 510 * 100 + '%';
      button.textContent = item.label;
      button.setAttribute('aria-label', item.title + '，' + item.label);
      button.setAttribute('aria-expanded', String(item.id === selected));
      if (slots.children[items.indexOf(item)] !== button) slots.insertBefore(button, slots.children[items.indexOf(item)] ?? null);
    }
    const item = items.find(slot => slot.id === selected);
    if (item) show(item);
    else dismiss();
  }

  slots.addEventListener('click', event => {
    const button = event.target.closest('[data-slot]');
    if (!button || getRun().phase !== 'build') return;
    const same = selected === button.dataset.slot;
    dismiss();
    if (same) return;
    const item = describeSlots(getRun()).find(slot => slot.id === button.dataset.slot);
    if (!item) return;
    show(item);
    // The menu is next in the interaction order even when the slot is high
    // up the stack. Escape returns focus to its anchor.
    const firstOption = choices.querySelector('button:not(:disabled)');
    (firstOption || (action.hidden || action.disabled ? close : action)).focus({preventScroll: true});
  });
  function apply(branch) {
    const run = getRun();
    const item = describeSlots(run).find(slot => slot.id === selected);
    if (!item?.action || item.unavailable || !build(run, item.action, item.index, branch)) return;
    dismiss(true);
    refresh();
    if (!document.activeElement?.matches('.tower-slot')) {
      const focusId = item.id === 'roof' ? 'floor-' + (run.floors.length - 1) : item.id;
      controls.get(focusId)?.focus({preventScroll: true});
    }
  }

  action.addEventListener('click', () => apply());
  choices.addEventListener('click', event => {
    const option = event.target.closest('[data-branch]');
    if (!option || option.disabled) return;
    apply(option.dataset.branch);
  });
  close.addEventListener('click', () => dismiss(true));
  document.addEventListener('pointerdown', event => {
    if (!menu.hidden && !event.target.closest('.tower-slot, #slot-menu')) dismiss();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !menu.hidden) dismiss(true);
  });
  return {update, positionMenu, selectedSlot: () => selected};
}
