import { CREATURES } from './creatures.js';
import { paintSpecimen } from './creature-art.js';

const STORE_KEY = 'rift-tower:atlas:v1';
const entries = Object.entries(CREATURES);

function readDiscoveries() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]');
    return Array.isArray(saved) ? saved.filter(id => typeof id === 'string' && Object.hasOwn(CREATURES, id)) : [];
  } catch {
    return [];
  }
}

export function createAtlas() {
  const seen = new Set(readDiscoveries());
  const dialog = document.getElementById('atlas');
  const cards = document.getElementById('atlas-cards');
  const button = document.getElementById('atlas-button');
  const count = document.getElementById('atlas-count');
  const toast = document.getElementById('atlas-toast');
  let toastTimer;

  function updateCount() {
    button.textContent = '图册 ' + seen.size + '/' + entries.length;
    button.setAttribute('aria-label', '怪物图册，已遭遇 ' + seen.size + ' / ' + entries.length);
    count.textContent = '已遭遇 ' + seen.size + ' / ' + entries.length;
  }

  function render() {
    const fragment = document.createDocumentFragment();
    for (const [id, creature] of entries) {
      const known = seen.has(id);
      const card = document.createElement('li');
      card.className = 'atlas-card';
      card.dataset.creature = id;
      card.dataset.discovered = String(known);

      const drawing = document.createElement('div');
      drawing.className = 'atlas-specimen';
      drawing.setAttribute('aria-hidden', 'true');
      if (known) {
        const canvas = document.createElement('canvas');
        canvas.width = 62;
        canvas.height = 44;
        paintSpecimen(canvas, id);
        drawing.append(canvas);
      } else drawing.textContent = '?';

      const words = document.createElement('div');
      const name = document.createElement('h3');
      name.textContent = known ? creature.name : '未遭遇';
      words.append(name);
      if (known) {
        const habitat = document.createElement('span');
        habitat.className = 'atlas-habitat';
        habitat.textContent = creature.habitat;
        name.append(habitat);
      }
      const tip = document.createElement('p');
      tip.textContent = known ? creature.tip : '在战场首次遇到后解锁。';
      words.append(tip);
      card.append(drawing, words);
      fragment.append(card);
    }
    cards.replaceChildren(fragment);
  }

  function discover(encounters) {
    const fresh = [...encounters].filter(id => !seen.has(id));
    if (!fresh.length) return;
    for (const id of [...readDiscoveries(), ...fresh]) seen.add(id);
    // Progress is optional when a browser blocks storage. The in-memory set
    // still works during this visit and is shared across runs on the page.
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...seen])); } catch {}
    updateCount();
    toast.textContent = '图册解锁 · ' + fresh.map(id => CREATURES[id].name).join('、');
    toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toast.hidden = true; }, 2300);
  }

  button.addEventListener('click', () => {
    for (const id of readDiscoveries()) seen.add(id);
    updateCount();
    render();
    dialog.showModal();
  });
  document.getElementById('atlas-close').addEventListener('click', () => dialog.close());
  updateCount();

  return {get open() { return dialog.open; }, discover};
}
