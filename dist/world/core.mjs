// Load one portable data source for the installed world and the Node replay.
// Static JSON import attributes would exclude older Safari versions at parse time.
const source = new URL('./content/valley.json', import.meta.url);
export async function readContent(url) {
  if (url.protocol === 'file:' && typeof window === 'undefined') {
    const {readFile} = await import('node:fs/promises');
    return JSON.parse(await readFile(url, 'utf8'));
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error('The valley could not be loaded.');
  return response.json();
}
export const valley = await readContent(source);

export const TILE = 48;
export const W = 36;
export const H = 26;

export const SCHOOLS = [
  {id: 'music', icon: '🎵', name: 'Music', color: '#e8559f', spark: ['🎵', '🎶']},
  {id: 'fire', icon: '🔥', name: 'Fire', color: '#ff7a2f', spark: ['🔥', '✨']},
  {id: 'earth', icon: '🌱', name: 'Earth', color: '#4fa046', spark: ['🌱', '🍃']},
  {id: 'air', icon: '🌬️', name: 'Air', color: '#6cc3e8', spark: ['💨', '🍃']},
  {id: 'water', icon: '💧', name: 'Water', color: '#2f7fe0', spark: ['💧', '🫧']},
  {id: 'visions', icon: '🔮', name: 'Visions', color: '#9461e6', spark: ['🔮', '⭐']},
  {id: 'invisible', icon: '👻', name: 'Invisibility', color: '#a9a9d8', spark: ['👻', '✨']}
];

export const INGREDIENTS = {
  petal: {icon: '🌸', name: 'moonpetal', many: 'moonpetals', where: 'meadow'},
  acorn: {icon: '🌰', name: 'acorn', many: 'acorns', where: 'oaks'},
  mushroom: {icon: '🍄', name: 'mushroom', many: 'mushrooms', where: 'woods'},
  shell: {icon: '🐚', name: 'shell', many: 'shells', where: 'shore'}
};

export const COLOURS = ['#e8746a', '#f2b84b', '#7cc47a', '#6aa8e8', '#b48ae0', '#f5f0e6'];

export const BUSINESSES = [
  {id: 'bakery', icon: '🥖', name: 'Bakery'},
  {id: 'flowers', icon: '💐', name: 'Flower shop'},
  {id: 'books', icon: '📚', name: 'Bookshop'},
  {id: 'toys', icon: '🧸', name: 'Toy shop'},
  {id: 'sweets', icon: '🍭', name: 'Sweet shop'}
];

// Each ruined place asks for one mending potion. water is [parts, whole]:
// the recipe's amount of the jug. jug is how many equal parts the jug's marks
// split it into, so a recipe can ask for a half with a jug marked in quarters.
export const SITES = [
  {id: 'barn', kind: 'barn', x: 9, y: 3, w: 3, h: 3, who: '👩', ask: valley.barn.ask,
    recipe: valley.barn.recipe},
  {id: 'shopA', kind: 'shop', x: 23, y: 3, w: 4, h: 3, who: '👨‍🍳', ask: 'My shop is rubble! Can magic mend it?',
    recipe: {items: {petal: 3, mushroom: 1}, water: [1, 2], jug: 4}},
  {id: 'cottage', kind: 'house', x: 29, y: 3, w: 4, h: 3, who: '👵', ask: 'My little house! Where will I sleep?',
    recipe: {items: {mushroom: 2, acorn: 2}, water: [2, 3], jug: 3}},
  {id: 'shopB', kind: 'shop', x: 23, y: 13, w: 4, h: 3, who: '🧑', ask: 'A dragon sat on my shop. Help!',
    recipe: {items: {shell: 2, petal: 2, mushroom: 1}, water: [3, 4], jug: 4}},
  {id: 'boat', kind: 'boat', x: 21, y: 22, w: 3, h: 1, who: '🧔', ask: 'My boat is in bits! The island is waiting.',
    recipe: {items: {shell: 3, acorn: 2}, water: [1, 3], jug: 6}}
];

export const FARMHOUSE = {x: 2, y: 3, w: 4, h: 3};
export const CAULDRON = {x: 7, y: 7};
export const WELL = {x: 28, y: 10};
export const START = {x: 4, y: 7};
export const DOCK = {x: 22, y: 21};
export const ISLAND_LANDING = {x: 30, y: 22};
export const EGG = {x: 31, y: 23};

// Small seeded random numbers, so the map is the same on every visit.
export function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Ground codes: g grass, d path, p plaza stone, s sand, f garden soil,
// w water, k dock planks.
export function buildMap() {
  const ground = Array.from({length: H}, () => Array(W).fill('g'));
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const set = (x, y, c) => { if (inside(x, y)) ground[y][x] = c; };
  const rect = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c); };
  // Lake along the south, with a wavy sandy shore.
  for (let x = 0; x < W; x++) {
    const shore = 19 + (x % 7 === 3 ? 1 : 0) - (x % 11 === 5 ? 1 : 0);
    set(x, shore, 's');
    for (let y = shore + 1; y < H; y++) set(x, y, 'w');
  }
  rect(29, 22, 4, 3, 's'); // the island
  rect(2, 9, 7, 3, 'f'); // garden
  rect(24, 8, 8, 4, 'p'); // town square
  rect(1, 7, 33, 1, 'd'); // main road
  rect(3, 6, 2, 1, 'd'); // farmhouse door
  rect(24, 6, 2, 1, 'd'); rect(30, 6, 2, 1, 'd');
  rect(27, 12, 2, 7, 'd'); // road to the shore
  rect(24, 12, 2, 1, 'd');
  rect(16, 8, 1, 11, 'd'); // meadow lane
  rect(17, 18, 6, 1, 'd');
  rect(22, 19, 1, 3, 'k'); // dock

  const blocked = Array.from({length: H}, () => Array(W).fill(false));
  const block = (x0, y0, w, h) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) if (inside(x, y)) blocked[y][x] = true; };
  block(FARMHOUSE.x, FARMHOUSE.y, FARMHOUSE.w, FARMHOUSE.h);
  for (const site of SITES) if (site.kind !== 'boat') block(site.x, site.y, site.w, site.h);
  block(CAULDRON.x, CAULDRON.y, 1, 1);
  block(WELL.x, WELL.y, 1, 1);

  // Trees: a border, an oak grove by the farm, the north woods with clearings.
  const trees = [];
  const random = rng(7);
  const free = (x, y) => inside(x, y) && ground[y][x] === 'g' && !blocked[y][x];
  const plant = (x, y, kind) => {
    if (!free(x, y)) return;
    trees.push({x, y, kind});
    blocked[y][x] = true;
  };
  for (let x = 0; x < W; x++) { plant(x, 0, 'pine'); if (random() < .7) plant(x, 1, 'pine'); }
  for (let y = 1; y < 19; y++) { plant(0, y, 'pine'); plant(W - 1, y, 'pine'); }
  for (let y = 1; y < 6; y++) for (let x = 13; x < 22; x++) {
    const clearing = (x - 17) ** 2 + (y - 3.5) ** 2 < 3.2;
    if (!clearing && random() < .42) plant(x, y, 'pine');
  }
  for (const [x, y] of [[10, 9], [12, 10], [11, 12], [13, 8], [7, 14], [10, 15], [4, 14]]) plant(x, y, 'oak');
  for (const [x, y] of [[19, 11], [21, 14], [33, 14], [34, 16], [2, 17], [20, 9]]) plant(x, y, 'round');
  return {ground, blocked, trees};
}

export function walkable(map, x, y, flying = false) {
  if (x < 0 || y < 0 || x >= W || y >= H) return false;
  if (map.blocked[y][x]) return false;
  if (map.ground[y][x] === 'w') return flying;
  return true;
}

export const CORNER = 7;
// Tiles that sit under an on-screen control whenever the camera stops at the
// map's edge: the joystick and action buttons in the bottom corners, the
// request card along the top and the menu in the top-right corner.
export const underControls = (x, y) =>
  (y >= H - CORNER && (x < CORNER || x >= W - CORNER)) || y <= 2 || (y <= 4 && x >= W - 8);

// Where each ingredient can grow. Lists of walkable tiles, fixed per map.
export function spawnSpots(map) {
  const spots = {petal: [], acorn: [], mushroom: [], shell: []};
  const near = (x, y, kind) => map.trees.some(t => t.kind === kind && Math.abs(t.x - x) <= 1 && Math.abs(t.y - y) <= 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!walkable(map, x, y)) continue;
    // Keep clear of the on-screen controls (see underControls).
    if (underControls(x, y)) continue;
    const g = map.ground[y][x];
    if (g === 'g' && x >= 9 && x <= 22 && y >= 9 && y <= 17) spots.petal.push({x, y});
    if (g === 'g' && near(x, y, 'oak')) spots.acorn.push({x, y});
    if (g === 'g' && x >= 13 && x <= 21 && y >= 1 && y <= 6) spots.mushroom.push({x, y});
    if (g === 's' && y >= 18 && x !== 22) spots.shell.push({x, y});
  }
  return spots;
}

// The first things to pick, all within a few steps of the farmhouse.
export const FIRST_ITEMS = [
  {type: 'petal', x: 3, y: 9}, {type: 'petal', x: 5, y: 10}, {type: 'petal', x: 8, y: 9},
  {type: 'acorn', x: 9, y: 8}, {type: 'acorn', x: 11, y: 9}
];

// A* over tiles, 4-way. Returns the list of tiles after `from`, or null.
export function findPath(map, from, goal, flying = false) {
  const key = (x, y) => y * W + x;
  if (from.x === goal.x && from.y === goal.y) return [];
  if (!walkable(map, goal.x, goal.y, flying)) return null;
  const open = [{x: from.x, y: from.y, g: 0, f: 0}];
  const came = new Map();
  const cost = new Map([[key(from.x, from.y), 0]]);
  while (open.length) {
    let best = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[best].f) best = i;
    const cur = open.splice(best, 1)[0];
    if (cur.x === goal.x && cur.y === goal.y) {
      const path = [];
      for (let k = key(cur.x, cur.y); k !== key(from.x, from.y); k = came.get(k)) path.push({x: k % W, y: Math.floor(k / W)});
      return path.reverse();
    }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cur.x + dx, ny = cur.y + dy;
      if (!walkable(map, nx, ny, flying)) continue;
      const g = cur.g + 1, k = key(nx, ny);
      if (g < (cost.get(k) ?? Infinity)) {
        cost.set(k, g);
        came.set(k, key(cur.x, cur.y));
        open.push({x: nx, y: ny, g, f: g + Math.abs(goal.x - nx) + Math.abs(goal.y - ny)});
      }
    }
  }
  return null;
}

// The walkable tiles touching a footprint, nearest to `from` first.
export function besideTiles(map, box, from, flying = false) {
  const out = [];
  for (let y = box.y - 1; y <= box.y + (box.h || 1); y++) for (let x = box.x - 1; x <= box.x + (box.w || 1); x++) {
    const inBox = x >= box.x && x < box.x + (box.w || 1) && y >= box.y && y < box.y + (box.h || 1);
    if (!inBox && walkable(map, x, y, flying)) out.push({x, y});
  }
  return out.sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y));
}

// Compare what is in the pot with the recipe.
// pot: {items: {type: count}, water: parts of the recipe's jug}.
// Returns {ok: true} or {ok: false, problem, item}. Too much is named before
// too little, and water before ingredients, so the funniest mistake shows.
export function brew(recipe, pot) {
  const items = pot.items || {};
  const total = Object.values(items).reduce((a, b) => a + b, 0);
  const water = pot.water || 0;
  if (!total && !water) return {ok: false, problem: 'empty'};
  const [num, den] = recipe.water;
  // water / jug compared with num / den, by cross-multiplying.
  const have = water * den, want = num * recipe.jug;
  if (have > want) return {ok: false, problem: 'water-more'};
  for (const type of Object.keys(INGREDIENTS)) {
    if ((items[type] || 0) > (recipe.items[type] || 0)) return {ok: false, problem: 'more', item: type};
  }
  for (const type of Object.keys(recipe.items)) {
    if ((items[type] || 0) < recipe.items[type]) return {ok: false, problem: 'less', item: type};
  }
  if (have < want) return {ok: false, problem: 'water-less'};
  return {ok: true};
}

export const FRACTION_GLYPHS = {'1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/6': '⅙', '5/6': '⅚'};
export function fractionText([n, d]) { return FRACTION_GLYPHS[`${n}/${d}`] || `${n}/${d}`; }

const OOPS = {
  petal: ['🫧', 'Too many 🌸! Pink bubbles everywhere!'],
  acorn: ['🐿️', 'Too many 🌰! A squirrel jumps out!'],
  mushroom: ['🐸', 'Too many 🍄! A frog hops out!'],
  shell: ['🦀', 'Too many 🐚! A crab climbs out!']
};

// What the pot does for each mistake: [picture, words].
export function oops(result) {
  switch (result.problem) {
    case 'empty': return ['💨', 'Pfft! The pot is empty.'];
    case 'water-more': return ['🌊', 'Splosh! Too much water.'];
    case 'water-less': return ['🫠', 'Gloop! Too thick. It needs more water.'];
    case 'more': return OOPS[result.item];
    case 'less': return ['😮‍💨', `Pfft. It needs more ${INGREDIENTS[result.item].icon}.`];
    default: return ['❓', 'Hmm.'];
  }
}

// Saved town. Read what is there; anything missing or odd is left out.
export const SAVE_KEY = 'lg-world-prototype-v1';
export function readSave(text) {
  const town = {school: null, repaired: {}, bag: {}, potion: false, broom: false, job: 'barn', egg: false};
  let data;
  try { data = JSON.parse(text || 'null'); } catch { return town; }
  if (!data || typeof data !== 'object') return town;
  if (SCHOOLS.some(s => s.id === data.school)) town.school = data.school;
  if (data.repaired && typeof data.repaired === 'object') {
    for (const site of SITES) {
      const r = data.repaired[site.id];
      if (r && typeof r === 'object') town.repaired[site.id] = {
        colour: Number.isInteger(r.colour) && r.colour >= 0 && r.colour < COLOURS.length ? r.colour : 0,
        business: BUSINESSES.some(b => b.id === r.business) ? r.business : null
      };
    }
  }
  if (data.bag && typeof data.bag === 'object') {
    for (const type of Object.keys(INGREDIENTS)) {
      const n = data.bag[type];
      if (Number.isSafeInteger(n) && n > 0) town.bag[type] = n;
    }
  }
  town.potion = data.potion === true;
  town.broom = data.broom === true;
  town.egg = data.egg === true;
  // A saved request counts only while its site is still broken.
  town.job = SITES.some(s => s.id === data.job) && !town.repaired[data.job] ? data.job : nextJob(town);
  return town;
}

export function nextJob(town) {
  return SITES.find(s => !town.repaired[s.id])?.id || null;
}
