// Walkable world prototype: drawing, input, sound and the town's story.
// A throwaway play-first prototype. Rules live in core.mjs.
import {
  TILE as T, W, H, SCHOOLS, INGREDIENTS, COLOURS, BUSINESSES, SITES, FARMHOUSE, CAULDRON, WELL,
  START, DOCK, ISLAND_LANDING, EGG, FIRST_ITEMS, buildMap, walkable, spawnSpots, findPath,
  besideTiles, brew, oops, fractionText, SAVE_KEY, readSave, nextJob, rng
} from './core.mjs';

const WORLD_W = W * T, WORLD_H = H * T;
const $ = id => document.getElementById(id);
const canvas = $('world'), ctx = canvas.getContext('2d');
const things = $('things');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const map = buildMap();
const spots = spawnSpots(map);
const siteById = Object.fromEntries(SITES.map(s => [s.id, s]));

// ---------- saved town ----------
let town = readSave(safeRead());
let pot = {items: {}, water: 0}; // the cauldron's unbrewed contents
function safeRead() { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } }
function save() {
  // Ingredients sitting in an unbrewed pot are saved as still in the bag.
  const bag = {...town.bag};
  for (const [type, n] of Object.entries(pot.items)) bag[type] = (bag[type] || 0) + n;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({...town, bag})); } catch { /* saving off: the town lasts for this visit */ }
}
const school = () => SCHOOLS.find(s => s.id === town.school);

// ---------- sound ----------
let audio;
function ac() {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audio.state === 'suspended') audio.resume();
  return audio;
}
function tone(hz, end = hz, dur = .18, type = 'sine', vol = .12, delay = 0) {
  const a = ac(), now = a.currentTime + delay;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz, now);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, end), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(.001, now + dur + .02);
  o.connect(g).connect(a.destination);
  o.start(now);
  o.stop(now + dur + .05);
}
function notes(list, step = .09, type = 'triangle', vol = .1) { list.forEach((hz, i) => tone(hz, hz, .2, type, vol, i * step)); }
function splash() {
  const a = ac(), len = a.sampleRate * .35, buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = .25;
  s.buffer = buf; s.connect(f).connect(g).connect(a.destination); s.start();
}
const sfx = {
  tap: () => tone(520, 640, .08, 'sine', .07),
  step: () => tone(300, 390, .12, 'sine', .09),
  pick: () => notes([880, 1175], .07, 'sine', .09),
  drop: () => tone(330, 220, .14, 'triangle', .12),
  glug: () => { tone(260, 180, .16, 'sine', .14); tone(200, 140, .16, 'sine', .1, .12); },
  oops: () => { tone(380, 120, .35, 'sawtooth', .07); },
  yay: () => notes([523, 659, 784, 1046], .1, 'triangle', .1),
  spell: () => {
    const id = town.school;
    if (id === 'fire') { tone(120, 900, .6, 'sawtooth', .06); notes([392, 523, 659], .12); }
    else if (id === 'water') { splash(); notes([659, 587, 523, 784], .1, 'sine'); }
    else if (id === 'music') notes([523, 659, 784, 1046, 1318], .08, 'triangle');
    else if (id === 'air') { tone(200, 1200, .7, 'sine', .08); notes([784, 988], .15, 'sine'); }
    else if (id === 'earth') notes([196, 247, 294, 392], .12, 'square', .05);
    else if (id === 'visions') notes([660, 990, 740, 1110, 880], .1, 'sine', .08);
    else { tone(900, 300, .8, 'sine', .07); notes([1318, 1568], .2, 'sine', .05); }
  },
  roar: () => { tone(110, 70, .7, 'sawtooth', .08); tone(160, 90, .6, 'square', .04, .05); }
};

// ---------- view ----------
let zoom = 1, dpr = 1, vw = 0, vh = 0;
const cam = {x: 0, y: 0};
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  vw = innerWidth; vh = innerHeight;
  zoom = Math.max(.62, Math.min(1.35, Math.min(vw / 1024, vh / 768) * 1.02));
  canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
}
addEventListener('resize', resize);
resize();
const toScreen = (wx, wy) => [(wx - cam.x) * zoom, (wy - cam.y) * zoom];
const toWorld = (sx, sy) => [sx / zoom + cam.x, sy / zoom + cam.y];
const centre = t => [(t.x + .5) * T, (t.y + .5) * T];

// ---------- hero ----------
const hero = {x: (START.x + .5) * T, y: (START.y + .5) * T, facing: 1, path: [], steer: null, moving: false, walkT: 0, island: false};
const flying = () => town.broom;
const heroTile = () => ({x: Math.floor(hero.x / T), y: Math.floor(hero.y / T)});
function canStand(px, py) {
  const r = 11;
  for (const [dx, dy] of [[-r, -4], [r, -4], [-r, 6], [r, 6]]) {
    if (!walkable(map, Math.floor((px + dx) / T), Math.floor((py + dy) / T), flying())) return false;
  }
  return true;
}
function snapCamera() {
  const tw = vw / zoom, th = vh / zoom;
  cam.x = tw >= WORLD_W ? (WORLD_W - tw) / 2 : Math.max(0, Math.min(WORLD_W - tw, hero.x - tw / 2));
  cam.y = th >= WORLD_H ? (WORLD_H - th) / 2 : Math.max(0, Math.min(WORLD_H - th, hero.y - th / 2));
}

// ---------- items ----------
const items = [];
const counters = {petal: 0, acorn: 0, mushroom: 0, shell: 0};
const WANT = {petal: 7, acorn: 5, mushroom: 6, shell: 6};
const random = rng(Date.now() & 0xffff);
function addItem(type, x, y) {
  const id = `item-${type}-${counters[type]++}`;
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'spot item'; el.id = id;
  el.setAttribute('aria-label', INGREDIENTS[type].name);
  el.innerHTML = `<span>${INGREDIENTS[type].icon}</span>`;
  const item = {id, type, x, y, el, flying: null};
  el.addEventListener('click', () => { sfx.tap(); queue(itemTask(item)); });
  things.append(el);
  items.push(item);
  return item;
}
function freeSpot(type) {
  const taken = new Set(items.map(i => `${i.x},${i.y}`));
  const list = spots[type].filter(s => !taken.has(`${s.x},${s.y}`) && Math.hypot(s.x + .5 - hero.x / T, s.y + .5 - hero.y / T) > 4);
  return list.length ? list[Math.floor(random() * list.length)] : null;
}
for (const f of FIRST_ITEMS) addItem(f.type, f.x, f.y);
for (const type of Object.keys(WANT)) {
  while (items.filter(i => i.type === type).length < WANT[type]) {
    const s = freeSpot(type);
    if (!s) break;
    addItem(type, s.x, s.y);
  }
}
function pull(item) {
  if (item.flying) return;
  const [x, y] = centre(item);
  item.flying = {x, y, t: 0};
  sfx.pick();
  burst(x, y, '✨', 3);
}

// ---------- particles ----------
const parts = [];
function burst(x, y, glyph, n = 6, spread = 60) {
  for (let i = 0; i < n; i++) parts.push({x, y, vx: (Math.random() - .5) * spread * 2, vy: -40 - Math.random() * spread, life: 0, max: .9 + Math.random() * .5, glyph, size: 18 + Math.random() * 12});
}
function smoke(x, y) { parts.push({x: x + (Math.random() - .5) * 40, y, vx: 6 + Math.random() * 8, vy: -22 - Math.random() * 10, life: 0, max: 3, smoke: true, size: 10 + Math.random() * 8}); }

// ---------- tasks: walk somewhere, then do something ----------
let tasks = [];
function queue(task) { tasks.push(task); if (tasks.length === 1) startTask(); }
function clearTasks() { tasks = []; hero.path = []; }
function startTask() {
  const task = tasks[0];
  if (!task) return;
  if (task.near()) { finishTask(); return; }
  const from = heroTile();
  let path = null;
  for (const goal of task.goals()) { path = findPath(map, from, goal, flying()); if (path) break; }
  if (!path) { tasks.shift(); task.unreachable?.(); startTask(); return; }
  hero.path = path;
}
function finishTask() {
  const task = tasks.shift();
  task?.arrive();
  if (!panelOpen()) startTask(); else tasks = [];
}
function itemTask(item) {
  return {
    near: () => Math.hypot(hero.x - centre(item)[0], hero.y - centre(item)[1]) <= 3.6 * T,
    goals: () => [{x: item.x, y: item.y}, ...besideTiles(map, {x: item.x, y: item.y, w: 1, h: 1}, heroTile(), flying())],
    arrive: () => { if (items.includes(item)) pull(item); },
    unreachable: () => say('🤔', 'I can’t reach that yet.')
  };
}
function boxDistance(box) {
  const x0 = box.x * T, y0 = box.y * T, x1 = x0 + (box.w || 1) * T, y1 = y0 + (box.h || 1) * T;
  const dx = Math.max(x0 - hero.x, 0, hero.x - x1), dy = Math.max(y0 - hero.y, 0, hero.y - y1);
  return Math.hypot(dx, dy);
}
function placeTask(box, arrive, unreachable) {
  return {
    near: () => boxDistance(box) <= .75 * T,
    goals: () => besideTiles(map, box, heroTile(), flying()),
    arrive, unreachable
  };
}

// ---------- hotspots over the drawing ----------
function spot(id, label, onTap) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'spot'; el.id = id;
  el.setAttribute('aria-label', label);
  el.addEventListener('click', () => { sfx.tap(); onTap(); });
  things.append(el);
  return el;
}
const heroEl = document.createElement('div');
heroEl.id = 'hero'; heroEl.className = 'spot'; heroEl.setAttribute('aria-hidden', 'true');
things.append(heroEl);
const hintEl = document.createElement('div');
hintEl.id = 'hint'; hintEl.innerHTML = '<div class="pulse">👆</div>';
things.append(hintEl);

const spotEls = {};
spotEls.cauldron = spot('spot-cauldron', 'Cauldron', () => queue(placeTask({...CAULDRON, w: 1, h: 1}, openBrew)));
spotEls.farmhouse = spot('spot-farmhouse', 'Farmhouse', () => say('🏡', town.school ? 'Home. Your spell book is safe inside.' : 'Home. Something feels magic here…'));
for (const site of SITES) spotEls[site.id] = spot(`spot-${site.id}`, site.kind === 'boat' ? 'Boat' : site.id === 'barn' ? 'Barn' : site.kind === 'house' ? 'Cottage' : 'Shop', () => tapSite(site));
spotEls.egg = spot('spot-egg', 'Something shiny on the island', () => queue(placeTask({...EGG, w: 1, h: 1}, findEgg, () => say('🏝️', town.repaired.boat ? 'Take the boat across!' : 'The island is too far. The boat is broken.'))));
spotEls.coven = spot('spot-coven', 'Witches', () => queue(placeTask({x: 26, y: 9, w: 3, h: 2}, meetCoven)));

// ---------- townsfolk ----------
const LOOKS = {
  barn: {skin: '#e9b48f', hair: '#8a5a2b', top: '#4f9a6a'},
  shopA: {skin: '#c98c64', hair: '#2b2220', top: '#f3f0ea', apron: true},
  cottage: {skin: '#f1c8aa', hair: '#e8e4e0', top: '#b06aa8'},
  shopB: {skin: '#8a5a3c', hair: '#1f1a18', top: '#e8a33a'},
  boat: {skin: '#e7b996', hair: '#b4562a', top: '#3c6fb0', beard: true}
};
const folk = SITES.map(site => {
  const home = site.kind === 'boat' ? {x: 21, y: 18} : {x: site.x + Math.floor(site.w / 2), y: site.y + site.h + 1};
  const [x, y] = centre(home);
  return {site, home, x, y, tx: x, ty: y, wait: 1 + Math.random() * 3, facing: 1, heart: 0, walkT: 0};
});
const folkEls = folk.map(f => spot(`folk-${f.site.id}`, 'Neighbour', () => {
  if (town.repaired[f.site.id]) { f.heart = 1.6; say(f.site.who, cheer(f.site)); sfx.yay(); }
  else tapSite(f.site);
}));
function cheer(site) {
  const r = town.repaired[site.id];
  const biz = BUSINESSES.find(b => b.id === r?.business);
  if (biz) return `Welcome to my ${biz.name.toLowerCase()}! ${biz.icon}`;
  if (site.kind === 'boat') return 'Want a ride to the island? Tap the boat!';
  if (site.kind === 'barn') return 'The cows are so happy! 🐄';
  return 'Cosy again! Thank you! 💛';
}
const coven = [{x: 25.5, y: 9.5, c: '#5b3f8c'}, {x: 27.2, y: 9.2, c: '#2f6b5a'}, {x: 29, y: 9.6, c: '#8c3f4f'}];
let covenArrive = 0;

// ---------- words on screen ----------
let toastTimer;
function say(who, text, cls = '') {
  const t = $('toast');
  t.className = cls;
  t.innerHTML = `<span class="who">${who}</span><span>${text}</span>`;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; t.className = ''; }, 4500);
}
function recipeHTML(recipe, words = false) {
  const bits = Object.entries(recipe.items).map(([type, n]) => {
    const ing = INGREDIENTS[type];
    return `<span><b>${n}</b> <span class="ic">${ing.icon}</span>${words ? ' ' + (n === 1 ? ing.name : ing.many) : ''}</span>`;
  });
  bits.push(`<span><b>${fractionText(recipe.water)}</b> <span class="ic">💧</span>${words ? ' jug of water' : ''}</span>`);
  return bits.join(words ? '' : '<span class="gap"></span>');
}
function drawHud() {
  const bag = $('bag');
  const chips = Object.keys(INGREDIENTS).filter(t => town.bag[t]).map(t => `<span class="chip">${INGREDIENTS[t].icon}<b>${town.bag[t]}</b></span>`);
  if (town.potion) chips.push(`<span class="chip" id="potion" style="background:${school()?.color || '#fff'}">🧪</span>`);
  bag.innerHTML = chips.join('');
  const job = siteById[town.job];
  const jobBtn = $('job');
  if (job && !town.repaired[job.id]) {
    jobBtn.hidden = false;
    jobBtn.innerHTML = `${job.kind === 'boat' ? '⛵' : job.kind === 'barn' ? '🛖' : '🏚️'} ${recipeHTML(job.recipe)}`;
  } else jobBtn.hidden = true;
}
$('job').addEventListener('click', () => {
  sfx.tap();
  const job = siteById[town.job];
  if (job) say(job.who, `${job.ask} A mending potion needs: ${Object.entries(job.recipe.items).map(([t, n]) => `${n} ${INGREDIENTS[t].icon}`).join(', ')} and ${fractionText(job.recipe.water)} jug of 💧.`);
});

// ---------- panels ----------
const panel = $('panel');
const panelOpen = () => !panel.hidden;
function openPanel(html, onClose) {
  clearTasks();
  panel.innerHTML = `<div class="card" role="dialog" aria-modal="true">${onClose !== false ? '<button class="close" id="panel-close" type="button" aria-label="Close">✕</button>' : ''}${html}</div>`;
  panel.hidden = false;
  const close = $('panel-close');
  if (close) close.onclick = () => { sfx.tap(); closePanel(); onClose?.(); };
}
function closePanel() { panel.hidden = true; panel.innerHTML = ''; }

// Drag a token to a drop zone. Tapping it drops it in the default zone.
function draggable(el, zone, drop, onTap) {
  let grip = null;
  el.addEventListener('pointerdown', e => {
    if (grip || !e.isPrimary) return;
    grip = {id: e.pointerId, x: e.clientX, y: e.clientY, from: e.target};
    el.setPointerCapture(e.pointerId);
    el.classList.add('held');
    if (!e.target.closest('.mark')) sfx.step();
  });
  el.addEventListener('pointermove', e => {
    if (grip?.id !== e.pointerId) return;
    el.style.transform = `translate(${e.clientX - grip.x}px,${e.clientY - grip.y}px)`;
  });
  const release = () => { el.style.transform = ''; el.classList.remove('held'); grip = null; };
  el.addEventListener('lostpointercapture', release);
  el.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    const tap = Math.hypot(e.clientX - grip.x, e.clientY - grip.y) < 8, from = grip.from;
    release();
    if (tap && onTap?.(from)) return;
    el.style.visibility = 'hidden';
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    el.style.visibility = '';
    if (tap || zone.contains(hit)) drop();
    else sfx.drop();
  });
  el.addEventListener('click', e => { if (e.detail === 0) drop(); });
}

// The brewing bench.
let jugLevel = 0;
function openBrew() {
  const job = siteById[town.job] || siteById[nextJob(town)];
  if (!job) { say('🧙', 'Every building is mended! The pot is resting.'); return; }
  if (town.potion) { say('🧪', `You have a potion! Take it to the ${job.kind === 'boat' ? 'boat' : job.kind === 'barn' ? 'barn' : 'broken building'}.`); return; }
  refundPot();
  jugLevel = 0;
  const r = job.recipe;
  openPanel(`
    <h2>Mending potion</h2>
    <div class="recipe">${recipeHTML(r, true)}</div>
    <div class="brew">
      <div class="bagcol" id="bag-col"></div>
      <div class="potzone">
        <div id="pot" aria-label="Cauldron"><div class="water"></div><div class="stuff"></div></div>
        <span id="brew-oops" hidden></span>
      </div>
      <div class="jugcol">
        <div id="jug" role="group" aria-label="Water jug">
          <div class="fill"></div><div class="handle"></div>
          ${Array.from({length: r.jug}, (_, i) => `<button type="button" class="mark" id="jug-mark-${i + 1}" style="bottom:${(i + 1) / r.jug * 100}%" aria-label="Fill to line ${i + 1} of ${r.jug}"></button>`).join('')}
        </div>
      </div>
    </div>
    <div id="brew-msg" aria-live="polite">Drop things in the pot.</div>
    <div class="row">
      <button class="btn" id="hint-btn" type="button" aria-label="Show me the water">💡</button>
      <button class="btn" id="pour" type="button">Pour 💧</button>
      <button class="btn go" id="stir" type="button">Stir 🥄</button>
    </div>`, () => { refundPot(); save(); drawHud(); });
  const potEl = $('pot');
  const col = $('bag-col');
  for (const type of Object.keys(INGREDIENTS)) {
    const tok = document.createElement('div');
    tok.className = 'token'; tok.id = `bag-${type}`; tok.tabIndex = 0;
    tok.setAttribute('role', 'button'); tok.setAttribute('aria-label', INGREDIENTS[type].name);
    col.append(tok);
    draggable(tok, potEl, () => addToPot(type));
    tok.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addToPot(type); } });
  }
  for (let i = 1; i <= r.jug; i++) $(`jug-mark-${i}`).addEventListener('click', e => { e.stopPropagation(); if (e.detail === 0) fillJug(i); });
  // Tap a line to fill the jug to it; drag the jug to the pot to pour.
  draggable($('jug'), potEl, pour, from => { const m = from.closest?.('.mark'); if (!m) return false; fillJug(Number(m.id.split('-').pop())); return true; });
  $('pour').onclick = pour;
  $('stir').onclick = stir;
  $('hint-btn').onclick = () => {
    sfx.tap();
    const [n, d] = r.water;
    const marks = Array.from({length: r.jug - 1}, (_, i) => `<s style="bottom:${(i + 1) / r.jug * 100}%"></s>`).join('');
    brewMsg(`<span>${fractionText(r.water)} of the jug: <span class="minijug"><i style="height:${n / d * 100}%"></i>${marks}</span></span>`);
  };
  renderBrew();
}
// Leaving the bench puts unbrewed ingredients back in the bag; the water is lost.
function refundPot() {
  for (const [type, n] of Object.entries(pot.items)) if (n > 0) town.bag[type] = (town.bag[type] || 0) + n;
  pot = {items: {}, water: 0};
}
function brewMsg(html) { const m = $('brew-msg'); if (m) m.innerHTML = html; }
function addToPot(type) {
  if (!town.bag[type]) { sfx.oops(); brewMsg(`No ${INGREDIENTS[type].icon} in your bag. Find some ${INGREDIENTS[type].where === 'shore' ? 'on the shore' : 'in the ' + INGREDIENTS[type].where}!`); return; }
  town.bag[type]--;
  pot.items[type] = (pot.items[type] || 0) + 1;
  sfx.drop();
  renderBrew();
}
function takeFromPot(type) {
  if (!pot.items[type]) return;
  pot.items[type]--;
  town.bag[type] = (town.bag[type] || 0) + 1;
  sfx.pick();
  renderBrew();
}
function fillJug(level) {
  jugLevel = level;
  sfx.glug();
  renderBrew();
}
function pour() {
  if (!jugLevel) { sfx.drop(); brewMsg('The jug is empty. Tap a line on the jug to fill it.'); return; }
  pot.water += jugLevel;
  jugLevel = 0;
  splash();
  renderBrew();
}
function renderBrew() {
  const job = siteById[town.job], r = job.recipe;
  for (const type of Object.keys(INGREDIENTS)) {
    const tok = $(`bag-${type}`);
    const n = town.bag[type] || 0;
    tok.innerHTML = `${INGREDIENTS[type].icon}<i>${n}</i>`;
    tok.classList.toggle('empty', !n);
  }
  const stuff = $('pot').querySelector('.stuff');
  stuff.innerHTML = Object.entries(pot.items).flatMap(([type, n]) => Array.from({length: n}, () => `<button type="button" data-take="${type}" aria-label="Take out ${INGREDIENTS[type].name}">${INGREDIENTS[type].icon}</button>`)).join('');
  stuff.querySelectorAll('[data-take]').forEach(b => b.onclick = () => takeFromPot(b.dataset.take));
  $('pot').querySelector('.water').style.height = `${Math.min(1, pot.water / r.jug) * 85}%`;
  $('jug').querySelector('.fill').style.height = `${jugLevel / r.jug * 100}%`;
  save();
}
function stir() {
  const job = siteById[town.job];
  const result = brew(job.recipe, pot);
  const oopsEl = $('brew-oops');
  if (!result.ok) {
    const [pic, words] = oops(result);
    sfx.oops();
    if (result.problem === 'water-more') splash();
    oopsEl.textContent = pic;
    oopsEl.hidden = false;
    brewMsg(words + (result.problem === 'empty' ? '' : ' Try again!'));
    for (const [type, n] of Object.entries(pot.items)) town.bag[type] = (town.bag[type] || 0) + n;
    pot = {items: {}, water: 0};
    setTimeout(() => { if (oopsEl.isConnected) oopsEl.hidden = true; }, 1400);
    renderBrew();
    return;
  }
  // The pot keeps its ingredients (refundable) until the potion is saved.
  $('pot').classList.add('glow');
  sfx.yay();
  if (!town.school) chooseSchool();
  else potionMade();
}
function chooseSchool() {
  openPanel(`
    <h2>Your magic wakes up! ✨</h2>
    <p>The pot is glowing. Which magic is yours?</p>
    <div class="row">${SCHOOLS.map(s => `<button type="button" class="btn school" id="school-${s.id}" style="background:${s.color}33"><span class="big">${s.icon}</span>${s.name}</button>`).join('')}</div>`, false);
  for (const s of SCHOOLS) $(`school-${s.id}`).onclick = () => {
    town.school = s.id;
    sfx.spell();
    potionMade();
  };
}
function potionMade() {
  pot = {items: {}, water: 0};
  town.potion = true;
  save();
  closePanel();
  drawHud();
  const job = siteById[town.job];
  burst(hero.x, hero.y - 30, school().spark[0], 10);
  say('🧪', `A mending potion! Take it to the ${job.kind === 'boat' ? 'boat' : job.kind === 'barn' ? 'barn' : 'broken building'}.`);
}

// ---------- the town: asking, mending, painting ----------
const mending = {};
let repairing = null; // the site being mended; its potion is spent when the repair is saved
const pending = {}; // a shop's colour while its business is still being chosen
function tapSite(site) {
  const box = site.kind === 'boat' ? boatBox() : site;
  if (town.repaired[site.id]) {
    if (site.kind === 'boat') { queue(placeTask(box, sail)); return; }
    queue(placeTask(box, () => paint(site, true)));
    return;
  }
  if (town.potion && site.id !== town.job) {
    say('🧪', 'This potion is for the building marked with an exclamation point.');
    return;
  }
  if (town.potion) { queue(placeTask(box, () => mend(site), () => say('🤔', 'I can’t reach that yet.'))); return; }
  openPanel(`
    <div class="big">${site.who}</div>
    <h2>${site.ask}</h2>
    <p>A mending potion would fix it. It needs:</p>
    <div class="recipe">${recipeHTML(site.recipe, true)}</div>
    <div class="row"><button type="button" class="btn go" id="ok">I’ll make it! ✨</button></div>`);
  $('ok').onclick = () => { town.job = site.id; save(); sfx.yay(); closePanel(); drawHud(); };
}
function mend(site) {
  if (repairing) return;
  repairing = site.id;
  sfx.spell();
  const s = school() || SCHOOLS[0];
  const [cx, cy] = site.kind === 'boat' ? centre({x: site.x + 1, y: site.y}) : [(site.x + site.w / 2) * T, (site.y + site.h / 2) * T];
  for (let i = 0; i < 14; i++) setTimeout(() => burst(cx + (Math.random() - .5) * site.w * T, cy, s.spark[i % 2], 2, 50), i * 90);
  mending[site.id] = {t: 0};
  setTimeout(() => paint(site, false), 1700);
}
function paint(site, again) {
  const shop = site.kind === 'shop';
  openPanel(`
    <div class="big">${site.who}</div>
    <h2>${again ? 'Paint it a new colour?' : 'It’s mended! What colour should it be?'}</h2>
    <div class="row">${COLOURS.map((c, i) => `<button type="button" class="btn swatch" id="colour-${i}" style="background:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div>`, again ? undefined : false);
  COLOURS.forEach((c, i) => $(`colour-${i}`).onclick = () => {
    sfx.drop();
    // A new shop is saved as mended only once its business is chosen too, so
    // a reload in between leaves it broken, with the potion still in hand.
    if (shop && !again) { pending[site.id] = {colour: i, business: null}; chooseBusiness(site); return; }
    town.repaired[site.id] = {...(town.repaired[site.id] || {}), colour: i, business: town.repaired[site.id]?.business || null};
    if (again) save();
    finishMend(site, again);
  });
}
function chooseBusiness(site) {
  openPanel(`
    <div class="big">${site.who}</div>
    <h2>What kind of shop should it be?</h2>
    <div class="row">${BUSINESSES.map(b => `<button type="button" class="btn biz" id="biz-${b.id}"><span class="big">${b.icon}</span>${b.name}</button>`).join('')}</div>`, false);
  for (const b of BUSINESSES) $(`biz-${b.id}`).onclick = () => {
    town.repaired[site.id] = {...pending[site.id], business: b.id};
    delete pending[site.id];
    finishMend(site, false);
  };
}
function finishMend(site, again) {
  closePanel();
  const f = folk.find(x => x.site === site);
  f.heart = 2.5;
  sfx.yay();
  if (!again) {
    // Spend the potion, move to the next request (none once all are mended)
    // and save the finished repair in one go.
    town.potion = false;
    town.job = nextJob(town);
    repairing = null;
    save();
    say(site.who, `Thank you! ${cheer(site)}`, 'thanks');
    if (!nextJob(town)) setTimeout(() => { covenArrive = .001; say('🧹', 'Look up! Witches are flying to the town square!'); }, 3500);
  }
  drawHud();
}
function boatBox() { return town.boatAt === 'island' ? {x: 26, y: 23, w: 3, h: 1} : {x: 21, y: 22, w: 3, h: 1}; }
let sailing = false;
function sail() {
  if (sailing) return;
  sailing = true;
  const to = town.boatAt === 'island' ? DOCK : ISLAND_LANDING;
  const side = town.boatAt === 'island' ? 'dock' : 'island';
  const fade = $('fade');
  fade.classList.add('on');
  splash();
  setTimeout(() => {
    town.boatAt = side;
    [hero.x, hero.y] = centre(to);
    hero.path = []; hero.steer = null;
    snapCamera();
    fade.classList.remove('on');
    sailing = false;
  }, 500);
}
function findEgg() {
  town.egg = true;
  save();
  sfx.yay();
  burst((EGG.x + .5) * T, (EGG.y + .2) * T, '✨', 10);
  say('🥚', 'A dragon egg! It feels warm… What will hatch? (To be continued!)');
}
function meetCoven() {
  if (!covenHere()) return;
  openPanel(`
    <div class="big">🧙‍♀️🧙🧙‍♂️</div>
    <h2>We are a coven of witches. We saw your magic mend the whole town!</h2>
    <p>Would you like to learn to fly?</p>
    <div class="row"><button type="button" class="btn go" id="fly">Yes! 🧹</button></div>`);
  $('fly').onclick = () => {
    town.broom = true;
    save();
    closePanel();
    sfx.spell();
    burst(hero.x, hero.y - 20, '✨', 12);
    say('🧹', town.repaired.boat ? 'You can fly! Try flying over the water to the island.' : 'You can fly! Try flying over the water.');
  };
}
const covenHere = () => !nextJob(town);

// ---------- input on the world ----------
let press = null;
function pointerDown(e, onHero) {
  if (panelOpen() || !e.isPrimary) return;
  press = {id: e.pointerId, x: e.clientX, y: e.clientY, steering: onHero, onHero};
  if (onHero) { clearTasks(); sfx.step(); }
  (onHero ? heroEl : canvas).setPointerCapture(e.pointerId);
  firstTouch();
}
function pointerMove(e) {
  if (press?.id !== e.pointerId) return;
  if (!press.steering && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) { press.steering = true; clearTasks(); sfx.step(); }
  if (press.steering) hero.steer = toWorld(e.clientX, e.clientY);
}
function pointerUp(e) {
  if (press?.id !== e.pointerId) return;
  const p = press;
  press = null;
  hero.steer = null;
  if (p.steering) return;
  // A tap on the ground: walk there.
  const [wx, wy] = toWorld(e.clientX, e.clientY);
  const goal = {x: Math.floor(wx / T), y: Math.floor(wy / T)};
  const goals = walkable(map, goal.x, goal.y, flying()) ? [goal] : besideTiles(map, {...goal, w: 1, h: 1}, heroTile(), flying());
  clearTasks();
  sfx.tap();
  for (const g of goals.slice(0, 4)) { const path = findPath(map, heroTile(), g, flying()); if (path) { hero.path = path; burst((g.x + .5) * T, (g.y + .6) * T, '·', 3, 20); return; } }
  say('🤔', flying() ? 'Too far to fly there.' : 'I can’t walk there.');
}
canvas.addEventListener('pointerdown', e => pointerDown(e, false));
heroEl.addEventListener('pointerdown', e => { e.stopPropagation(); pointerDown(e, true); });
for (const el of [canvas, heroEl]) {
  el.addEventListener('pointermove', pointerMove);
  el.addEventListener('pointerup', pointerUp);
  el.addEventListener('pointercancel', () => { press = null; hero.steer = null; });
}
const keys = new Set();
addEventListener('keydown', e => {
  if (panelOpen()) { if (e.key === 'Escape') $('panel-close')?.click(); return; }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) { keys.add(e.key); clearTasks(); firstTouch(); e.preventDefault(); }
});
addEventListener('keyup', e => keys.delete(e.key));
let touched = false;
function firstTouch() { if (touched) return; touched = true; hintEl.remove(); ac(); }
addEventListener('pointerdown', () => firstTouch(), true);

// Joystick: bottom left. Drag inside the circle to walk.
const joy = {x: 0, y: 0};
{
  const stick = $('stick'), knob = $('knob');
  let held = null;
  const aim = e => {
    const r = stick.getBoundingClientRect(), max = r.width / 2 - 20;
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > max) { dx *= max / d; dy *= max / d; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    const k = Math.min(1, d / max);
    // A small dead zone, then at least a brisk walk, so a small push still moves her.
    const m = k < .12 ? 0 : Math.min(1, .6 + (k - .12) / .5 * .4);
    joy.x = d ? dx / Math.hypot(dx, dy) * m : 0;
    joy.y = d ? dy / Math.hypot(dx, dy) * m : 0;
  };
  stick.addEventListener('pointerdown', e => {
    if (panelOpen() || held !== null || !e.isPrimary) return;
    held = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    clearTasks(); hero.steer = null;
    sfx.step();
    aim(e);
  });
  stick.addEventListener('pointermove', e => { if (e.pointerId === held) aim(e); });
  const resetStick = () => {
    held = null;
    joy.x = joy.y = 0;
    knob.style.transform = '';
  };
  const releaseStick = e => { if (e.pointerId === held) resetStick(); };
  stick.addEventListener('pointerup', releaseStick);
  stick.addEventListener('pointercancel', releaseStick);

  // A switch to another app or tab can take the release event with it.
  const resetManualMovement = () => {
    keys.clear();
    press = null;
    hero.steer = null;
    resetStick();
  };
  addEventListener('blur', resetManualMovement);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) resetManualMovement();
  });
}

// Action button: bottom right. Does whatever is closest at hand.
function nearestThing() {
  if (panelOpen()) return null;
  const places = [];
  const add = (el, icon, d) => { if (el && d !== null) places.push({el, icon, d}); };
  add(spotEls.cauldron, '🧪', boxDistance({...CAULDRON, w: 1, h: 1}));
  for (const site of SITES) {
    const box = site.kind === 'boat' ? boatBox() : site;
    const icon = site.kind === 'boat' && town.repaired.boat ? '⛵' : town.repaired[site.id] ? '🎨' : town.potion ? '✨' : '💬';
    add(spotEls[site.id], icon, boxDistance(box));
  }
  add(spotEls.egg, '🥚', boxDistance({...EGG, w: 1, h: 1}));
  if (covenHere() && covenArrive >= 1 && !town.broom) add(spotEls.coven, '🧹', boxDistance({x: 26, y: 9, w: 3, h: 2}));
  folk.forEach((f, i) => { if (town.repaired[f.site.id]) add(folkEls[i], '💬', Math.max(0, Math.hypot(hero.x - f.x, hero.y - f.y) - T * .5)); });
  const close = places.filter(p => p.d <= .9 * T).sort((a, b) => a.d - b.d)[0];
  if (close) return close;
  let best = null;
  for (const item of items) {
    if (item.flying) continue;
    const [x, y] = centre(item), d = Math.hypot(hero.x - x, hero.y - y);
    if (d <= 3.6 * T && (!best || d < best.d)) best = {el: item.el, icon: INGREDIENTS[item.type].icon, d};
  }
  return best;
}
let actTarget = null;
function updateAction() {
  const next = nearestThing();
  const el = $('act');
  if (next?.el === actTarget?.el && next?.icon === actTarget?.icon) return;
  actTarget = next;
  el.textContent = next ? next.icon : '✋';
  el.classList.toggle('idle', !next);
}
$('act').addEventListener('click', () => {
  firstTouch();
  if (!actTarget) { sfx.drop(); say('✋', 'Walk up to something, then press here.'); return; }
  actTarget.el.click();
});
$('book').addEventListener('click', () => { firstTouch(); $('job').click(); });

// Grown-up menu.
$('menu-btn').onclick = () => {
  sfx.tap();
  openPanel(`
    <h2>For grown-ups</h2>
    <p>A play-first prototype. The town is kept on this device only.</p>
    <div class="row">
      <a class="btn" href="../" style="display:inline-grid;place-items:center;text-decoration:none">↩ Learning Garden</a>
      <button type="button" class="btn" id="reset">Start over</button>
    </div>`);
  $('reset').onclick = () => {
    const b = $('reset');
    if (b.dataset.sure) {
      try { localStorage.removeItem(SAVE_KEY); } catch { /* nothing saved */ }
      location.reload();
    } else { b.dataset.sure = '1'; b.textContent = 'Yes, start the town over'; sfx.oops(); }
  };
};

// ---------- drawing ----------
const ground = document.createElement('canvas');
const GS = 2;
function hash(x, y) { let h = x * 374761393 + y * 668265263; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function paintGround() {
  ground.width = WORLD_W * GS; ground.height = WORLD_H * GS;
  const g = ground.getContext('2d');
  g.scale(GS, GS);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 'w' : map.ground[y][x];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = map.ground[y][x], px = x * T, py = y * T, r = hash(x, y);
    if (c === 'w') { g.fillStyle = y > 21 ? '#4a96cf' : '#58a7da'; g.fillRect(px, py, T, T); continue; }
    g.fillStyle = r < .33 ? '#93c96b' : r < .66 ? '#8ec466' : '#98cd70';
    g.fillRect(px, py, T, T);
    if (c === 'g') {
      g.strokeStyle = '#76ad52'; g.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const tx = px + hash(x * 3 + i, y) * T, ty = py + hash(x, y * 3 + i) * T;
        g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - 2, ty - 6); g.moveTo(tx + 3, ty); g.lineTo(tx + 4, ty - 5); g.stroke();
      }
      if (x >= 9 && x <= 22 && y >= 9 && y <= 17 && r > .55) {
        for (let i = 0; i < 3; i++) {
          g.fillStyle = ['#fff', '#ffe066', '#ffb3d1'][i];
          g.beginPath(); g.arc(px + hash(i, x * y) * T, py + hash(y, i + x) * T, 2.5, 0, 7); g.fill();
        }
      }
    }
  }
  // Soft-edged ground pieces over the grass.
  const COL = {d: '#dcbf8f', p: '#d6cdbd', s: '#f1dca0', f: '#94664a', k: '#b38152'};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const c = map.ground[y][x];
    if (!COL[c]) continue;
    const px = x * T, py = y * T;
    g.fillStyle = COL[c];
    const same = (dx, dy) => at(x + dx, y + dy) === c || (c === 's' && at(x + dx, y + dy) === 'w') || (c === 'd' && 'pk'.includes(at(x + dx, y + dy)));
    const rr = [!same(-1, 0) && !same(0, -1) ? 14 : 0, !same(1, 0) && !same(0, -1) ? 14 : 0, !same(1, 0) && !same(0, 1) ? 14 : 0, !same(-1, 0) && !same(0, 1) ? 14 : 0];
    g.beginPath(); g.roundRect(px, py, T, T, rr); g.fill();
    if (c === 'p') { g.save(); g.beginPath(); g.roundRect(px, py, T, T, rr); g.clip(); g.strokeStyle = '#bdb1a0'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.strokeRect(px + i * 24 - 12, py + 1, 24, 23); g.strokeRect(px + i * 24, py + 24, 24, 23); } g.restore(); }
    if (c === 'f') { g.strokeStyle = '#7a503a'; g.lineWidth = 3; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(px + 3, py + i * 12); g.lineTo(px + T - 3, py + i * 12); g.stroke(); }
      g.fillStyle = '#6fb04f'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(px + 8 + i * 16, py + 10 + (i % 2) * 22, 4, 2.5, -.5, 0, 7); g.fill(); } }
    if (c === 's') { g.fillStyle = '#e0c584'; for (let i = 0; i < 5; i++) g.fillRect(px + hash(i, x) * T, py + hash(y, i) * T, 2, 2); }
    if (c === 'd') { g.fillStyle = '#c8a874'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(px + hash(i + 7, x) * T, py + hash(y, i + 7) * T, 2.2, 0, 7); g.fill(); } }
    if (c === 'k') { g.strokeStyle = '#8a5f39'; g.lineWidth = 2; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(px, py + i * 12); g.lineTo(px + T, py + i * 12); g.stroke(); }
      g.fillStyle = '#6d4a2c'; g.fillRect(px - 3, py + T - 10, 7, 12); g.fillRect(px + T - 4, py + T - 10, 7, 12); }
  }
}
paintGround();

function shadow(x, y, rx, ry = rx * .38) { ctx.fillStyle = '#0000002a'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }
function drawTree(t, time) {
  const [x, y] = centre(t);
  const sway = reduced ? 0 : Math.sin(time * 1.3 + t.x * .7 + t.y) * 1.5;
  const by = y + 16;
  shadow(x, by, 22);
  ctx.fillStyle = '#7a5332'; ctx.fillRect(x - 5, by - 22, 10, 22);
  if (t.kind === 'pine') {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ['#2f7044', '#368050', '#3f8f5b'][i];
      const top = by - 34 - i * 18, half = 28 - i * 6;
      ctx.beginPath(); ctx.moveTo(x + sway * (i + 1) * .5, top - 26); ctx.lineTo(x + half, top + 10); ctx.lineTo(x - half, top + 10); ctx.closePath(); ctx.fill();
    }
  } else {
    const c = t.kind === 'oak' ? ['#3d7d3a', '#4b9445', '#5aa852'] : ['#4f9a4a', '#5eae55', '#73c26a'];
    ctx.fillStyle = c[0]; ctx.beginPath(); ctx.arc(x + sway, by - 46, 30, 0, 7); ctx.fill();
    ctx.fillStyle = c[1]; ctx.beginPath(); ctx.arc(x - 10 + sway, by - 52, 20, 0, 7); ctx.arc(x + 12 + sway, by - 50, 18, 0, 7); ctx.fill();
    ctx.fillStyle = c[2]; ctx.beginPath(); ctx.arc(x - 6 + sway, by - 60, 11, 0, 7); ctx.fill();
    if (t.kind === 'oak') { ctx.fillStyle = '#9a6a3a'; for (const [ax, ay] of [[-14, -34], [10, -38], [18, -52]]) { ctx.beginPath(); ctx.arc(x + ax + sway, by + ay, 3.5, 0, 7); ctx.fill(); } }
  }
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return `rgb(${c.join(',')})`;
}
// A building seen from the front and a little above. (x, base) is the
// bottom-left of its front wall; w is its width in pixels.
function drawHouse(x, base, w, opts) {
  const wallH = opts.wallH || 62, roofH = opts.roofH || 56;
  shadow(x + w / 2, base + 4, w * .58, 14);
  ctx.fillStyle = opts.wall; ctx.fillRect(x, base - wallH, w, wallH);
  ctx.fillStyle = shade(opts.wall, .85); ctx.fillRect(x, base - 8, w, 8);
  // roof
  ctx.fillStyle = opts.roof;
  ctx.beginPath();
  if (opts.gambrel) { ctx.moveTo(x - 8, base - wallH + 4); ctx.lineTo(x + 6, base - wallH - roofH * .6); ctx.lineTo(x + w / 2, base - wallH - roofH); ctx.lineTo(x + w - 6, base - wallH - roofH * .6); ctx.lineTo(x + w + 8, base - wallH + 4); }
  else { ctx.moveTo(x - 10, base - wallH + 6); ctx.lineTo(x + w * .22, base - wallH - roofH); ctx.lineTo(x + w * .78, base - wallH - roofH); ctx.lineTo(x + w + 10, base - wallH + 6); }
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = shade(opts.roof, .8); ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) { const yy = base - wallH + 6 - roofH * i / 4; ctx.beginPath(); ctx.moveTo(x - 8 + i * 4, yy); ctx.lineTo(x + w + 8 - i * 4, yy); ctx.stroke(); }
  if (opts.chimney) { ctx.fillStyle = '#a0583f'; ctx.fillRect(x + w * .72, base - wallH - roofH - 6, 14, 30); }
  // door and windows
  const dw = opts.bigDoor ? w * .42 : 24, dh = opts.bigDoor ? wallH * .75 : 38;
  ctx.fillStyle = opts.door || '#7b4c2e';
  ctx.beginPath(); ctx.roundRect(x + w / 2 - dw / 2, base - dh, dw, dh, [10, 10, 0, 0]); ctx.fill();
  if (opts.bigDoor) { ctx.strokeStyle = '#f4e9d8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x + w / 2 - dw / 2 + 4, base - dh + 6); ctx.lineTo(x + w / 2 + dw / 2 - 4, base - 2); ctx.moveTo(x + w / 2 + dw / 2 - 4, base - dh + 6); ctx.lineTo(x + w / 2 - dw / 2 + 4, base - 2); ctx.stroke(); }
  else { ctx.fillStyle = '#f3c74e'; ctx.beginPath(); ctx.arc(x + w / 2 + 7, base - 18, 2.5, 0, 7); ctx.fill(); }
  for (const wx of opts.bigDoor ? [] : [x + w * .2, x + w * .8]) {
    ctx.fillStyle = '#5b4434'; ctx.fillRect(wx - 13, base - wallH + 14, 26, 24);
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(wx - 10, base - wallH + 17, 20, 18);
    ctx.fillStyle = '#5b4434'; ctx.fillRect(wx - 1, base - wallH + 17, 2, 18); ctx.fillRect(wx - 10, base - wallH + 25, 20, 2);
    if (opts.flowers) { ctx.fillStyle = '#8b5a3a'; ctx.fillRect(wx - 14, base - wallH + 38, 28, 6); ctx.fillStyle = '#ff7aa8'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(wx - 8 + i * 8, base - wallH + 37, 3.5, 0, 7); ctx.fill(); } }
  }
  if (opts.awning) {
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff' : opts.awning; ctx.beginPath(); ctx.moveTo(x + i * w / 8, base - wallH + 2); ctx.lineTo(x + (i + 1) * w / 8, base - wallH + 2); ctx.lineTo(x + (i + 1) * w / 8 + 3, base - wallH + 16); ctx.lineTo(x + i * w / 8 + 3, base - wallH + 16); ctx.fill(); }
  }
  if (opts.sign) {
    ctx.fillStyle = '#fff6dc'; ctx.strokeStyle = '#5a4636'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x + w / 2 - 22, base - wallH - roofH * .55 - 18, 44, 36, 8); ctx.fill(); ctx.stroke();
    ctx.font = '24px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.sign, x + w / 2, base - wallH - roofH * .55 + 1);
  }
}
function drawRuin(site, x, base, w, time) {
  const r = rng(site.x * 31 + site.y);
  ctx.fillStyle = '#00000030'; ctx.beginPath(); ctx.ellipse(x + w / 2, base - 6, w * .6, 22, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#a99d8d';
  ctx.beginPath(); ctx.moveTo(x, base);
  const n = 9;
  for (let i = 0; i <= n; i++) ctx.lineTo(x + w * i / n, base - 14 - r() * 44);
  ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8f8375';
  for (let i = 0; i < 4; i++) ctx.fillRect(x + 10 + r() * (w - 30), base - 10 - r() * 30, 14, 9);
  ctx.strokeStyle = '#7a5434'; ctx.lineWidth = 6;
  for (let i = 0; i < 3; i++) { const sx = x + r() * w; ctx.beginPath(); ctx.moveTo(sx, base - r() * 10); ctx.lineTo(sx + 30 - r() * 60, base - 20 - r() * 20); ctx.stroke(); }
  ctx.fillStyle = '#9b9083';
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x - 6 + r() * (w + 12), base + 2 + r() * 8, 4 + r() * 6, 0, 7); ctx.fill(); }
  if (!reduced && Math.random() < .08) smoke(x + w / 2, base - 40);
  // a bouncing "!" when this is the job
  if (town.job === site.id) bang(x + w / 2, base - 90, time);
}
function bang(x, y, time) {
  const b = reduced ? 0 : Math.abs(Math.sin(time * 4)) * 8;
  ctx.fillStyle = '#ffe066'; ctx.strokeStyle = '#5a4636'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - b, 15, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a4636'; ctx.font = 'bold 22px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', x, y - b + 1);
}
function drawSite(site, time) {
  const rep = town.repaired[site.id] || pending[site.id];
  const x = site.x * T + 4, base = (site.y + site.h) * T, w = site.w * T - 8;
  const m = mending[site.id];
  const built = () => {
    const c = COLOURS[rep?.colour ?? 5];
    const biz = BUSINESSES.find(b => b.id === rep?.business);
    if (site.kind === 'barn') drawHouse(x, base, w, {wall: rep ? c : '#c8553d', roof: '#6b3b2e', gambrel: true, bigDoor: true, door: '#8a3a2a', wallH: 70, roofH: 60});
    else if (site.kind === 'house') drawHouse(x, base, w, {wall: c, roof: '#d9b45a', chimney: true, flowers: true});
    else drawHouse(x, base, w, {wall: c, roof: '#5d7fa8', awning: shade(c, .75), sign: biz?.icon || '✨', flowers: false});
  };
  if (m && m.t < 1) {
    drawRuin(site, x, base, w, time);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 20, base + 10 - m.t * 160, w + 40, 200); ctx.clip();
    built(); ctx.restore();
    return;
  }
  if (rep) built(); else drawRuin(site, x, base, w, time);
}
function drawBoat(time) {
  const site = siteById.boat;
  const box = boatBox();
  const x = box.x * T + 6, y = (box.y + .5) * T, bob = reduced ? 0 : Math.sin(time * 2) * 2;
  if (!town.repaired.boat) {
    ctx.fillStyle = '#7a5434';
    ctx.save(); ctx.translate(x + 30, y + 6); ctx.rotate(-.3); ctx.fillRect(-30, -8, 60, 14); ctx.restore();
    ctx.save(); ctx.translate(x + 100, y + 10); ctx.rotate(.5); ctx.fillRect(-26, -7, 52, 12); ctx.restore();
    ctx.fillStyle = '#9a6a42'; ctx.fillRect(x + 54, y + 14 + bob, 22, 6);
    if (town.job === site.id) bang(x + 66, y - 40, time);
    return;
  }
  const c = COLOURS[town.repaired.boat.colour];
  ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.ellipse(x + 66, y + 16, 66, 10, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath(); ctx.moveTo(x, y + bob); ctx.lineTo(x + 132, y + bob); ctx.lineTo(x + 112, y + 20 + bob); ctx.lineTo(x + 18, y + 20 + bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6d4426'; ctx.fillRect(x + 64, y - 70 + bob, 5, 72);
  ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + 70, y - 66 + bob); ctx.lineTo(x + 116, y - 6 + bob); ctx.lineTo(x + 70, y - 6 + bob); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a4636'; ctx.lineWidth = 2; ctx.stroke();
}
function drawFarmhouse() {
  const x = FARMHOUSE.x * T + 4, base = (FARMHOUSE.y + FARMHOUSE.h) * T, w = FARMHOUSE.w * T - 8;
  drawHouse(x, base, w, {wall: '#f5efe2', roof: '#4f78b0', chimney: true, flowers: true, door: '#3f6b8f'});
}
function drawCauldron(time) {
  const [x, y] = centre(CAULDRON);
  shadow(x, y + 16, 24);
  for (let i = 0; i < 3; i++) { ctx.fillStyle = i % 2 ? '#ffb43a' : '#ff6a2a'; const f = reduced ? 0 : Math.sin(time * 9 + i * 2) * 3; ctx.beginPath(); ctx.moveTo(x - 14 + i * 10, y + 16); ctx.lineTo(x - 9 + i * 10, y - 2 + f); ctx.lineTo(x - 4 + i * 10, y + 16); ctx.fill(); }
  ctx.fillStyle = '#2b2830'; ctx.beginPath(); ctx.ellipse(x, y - 2, 24, 20, 0, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 2, 24, 8, 0, 0, 7); ctx.fill();
  ctx.fillStyle = school()?.color || '#7ed957'; ctx.beginPath(); ctx.ellipse(x, y - 3, 19, 5.5, 0, 0, 7); ctx.fill();
  if (!reduced) for (let i = 0; i < 3; i++) { const k = (time * .9 + i / 3) % 1; ctx.fillStyle = `rgba(255,255,255,${.7 - k * .7})`; ctx.beginPath(); ctx.arc(x - 10 + i * 10, y - 6 - k * 26, 3 + k * 3, 0, 7); ctx.fill(); }
  const job = siteById[town.job];
  if (job && !town.potion && !town.repaired[job.id] && Object.entries(job.recipe.items).every(([t, n]) => (town.bag[t] || 0) >= n)) bang(x, y - 58, time);
}
function drawWell() {
  const [x, y] = centre(WELL);
  shadow(x, y + 16, 24);
  ctx.fillStyle = '#9a9a9a'; ctx.beginPath(); ctx.ellipse(x, y + 4, 22, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#3b6e9c'; ctx.beginPath(); ctx.ellipse(x, y + 2, 15, 7, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#7a5434'; ctx.fillRect(x - 20, y - 36, 5, 38); ctx.fillRect(x + 15, y - 36, 5, 38);
  ctx.fillStyle = '#b0483a'; ctx.beginPath(); ctx.moveTo(x - 28, y - 30); ctx.lineTo(x, y - 50); ctx.lineTo(x + 28, y - 30); ctx.fill();
}
function drawEgg(time) {
  const [x, y] = centre(EGG);
  const glow = .5 + .5 * Math.sin(time * 3);
  ctx.fillStyle = `rgba(255,230,120,${.25 + glow * .25})`; ctx.beginPath(); ctx.arc(x, y - 8, 26, 0, 7); ctx.fill();
  shadow(x, y + 8, 12);
  ctx.fillStyle = '#9fd8c4'; ctx.beginPath(); ctx.ellipse(x, y - 8, 12, 16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5aa88c'; for (const [a, b] of [[-4, -14], [5, -6], [-3, 0], [4, -18]]) { ctx.beginPath(); ctx.arc(x + a, y + b, 2.5, 0, 7); ctx.fill(); }
}
// A person, feet at (x, y).
function drawPerson(x, y, look, opts = {}) {
  const t = opts.walkT || 0, lift = opts.lift || 0;
  shadow(x, y + 2, 13);
  y -= lift;
  if (opts.broom) {
    ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 24, y - 6); ctx.lineTo(x + 22, y - 10); ctx.stroke();
    ctx.fillStyle = '#d9b45a'; ctx.beginPath(); ctx.moveTo(x - 22, y - 6); ctx.lineTo(x - 38, y - 14); ctx.lineTo(x - 38, y + 4); ctx.closePath(); ctx.fill();
  }
  const step = Math.sin(t * 12) * (opts.moving ? 3 : 0);
  ctx.fillStyle = '#4a3a33';
  ctx.fillRect(x - 6, y - 10 + Math.max(0, step), 5, 10 - Math.max(0, step));
  ctx.fillRect(x + 1, y - 10 + Math.max(0, -step), 5, 10 - Math.max(0, -step));
  const bob = opts.moving ? Math.abs(Math.sin(t * 12)) * 1.5 : 0;
  ctx.fillStyle = look.top;
  ctx.beginPath(); ctx.moveTo(x - 7, y - 30 - bob); ctx.lineTo(x + 7, y - 30 - bob); ctx.lineTo(x + 12, y - 9); ctx.lineTo(x - 12, y - 9); ctx.closePath(); ctx.fill();
  if (look.apron) { ctx.fillStyle = '#fff'; ctx.fillRect(x - 6, y - 24 - bob, 12, 14); }
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.arc(x, y - 40 - bob, 11, 0, 7); ctx.fill();
  ctx.fillStyle = look.hair;
  ctx.beginPath(); ctx.arc(x, y - 43 - bob, 11.5, Math.PI * 1.02, Math.PI * 1.98); ctx.fill();
  if (look.ponytail) { ctx.beginPath(); ctx.ellipse(x - 11 * opts.facing, y - 38 - bob, 5, 9, .4 * opts.facing, 0, 7); ctx.fill(); }
  if (look.beard) { ctx.beginPath(); ctx.arc(x, y - 35 - bob, 8, 0, Math.PI); ctx.fill(); }
  ctx.fillStyle = '#2a2220';
  ctx.beginPath(); ctx.arc(x - 4 + opts.facing * 2, y - 40 - bob, 1.6, 0, 7); ctx.arc(x + 4 + opts.facing * 2, y - 40 - bob, 1.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff9aa244'; ctx.beginPath(); ctx.arc(x - 7 + opts.facing * 2, y - 36 - bob, 3, 0, 7); ctx.arc(x + 7 + opts.facing * 2, y - 36 - bob, 3, 0, 7); ctx.fill();
  if (opts.hat) {
    ctx.fillStyle = opts.hat;
    ctx.beginPath(); ctx.ellipse(x, y - 50 - bob, 17, 4.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - 10, y - 51 - bob); ctx.lineTo(x + 4 - opts.facing * 4, y - 78 - bob); ctx.lineTo(x + 10, y - 51 - bob); ctx.closePath(); ctx.fill();
  }
}
const HERO_LOOK = {skin: '#f2c6a2', hair: '#6b4226', ponytail: true, top: '#5e8ee8'};
function drawDragon(sx, sy, time) {
  const flap = Math.sin(time * 10) * 18;
  ctx.save(); ctx.translate(sx, sy);
  ctx.fillStyle = '#e0573a';
  ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-40, -30 - flap); ctx.lineTo(10, -8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, 4); ctx.lineTo(-36, 26 + flap * .4); ctx.lineTo(8, 6); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 14, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(36, -8, 13, 0, 7); ctx.fill();
  ctx.strokeStyle = '#e0573a'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(-30, 2); ctx.quadraticCurveTo(-56, 8, -64, -6); ctx.stroke();
  ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(40, -11, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffb38a'; ctx.beginPath(); ctx.ellipse(46, -4, 5, 3, 0, 0, 7); ctx.fill();
  ctx.restore();
}

// ---------- the loop ----------
let last = performance.now(), dragonT = reduced ? -1 : 0, nextDragon = 70;
function update(dt, time) {
  // Hero.
  const speed = flying() ? 330 : 200;
  let mx = 0, my = 0;
  if (keys.has('ArrowLeft')) mx--; if (keys.has('ArrowRight')) mx++; if (keys.has('ArrowUp')) my--; if (keys.has('ArrowDown')) my++;
  let moved = false;
  const tryMove = (dx, dy) => {
    if (canStand(hero.x + dx, hero.y)) hero.x += dx;
    if (canStand(hero.x, hero.y + dy)) hero.y += dy;
    if (Math.abs(dx) > .1) hero.facing = Math.sign(dx);
    moved = Math.hypot(dx, dy) > .05;
  };
  if (joy.x || joy.y) {
    tryMove(joy.x * speed * dt, joy.y * speed * dt);
  } else if (hero.steer) {
    const dx = hero.steer[0] - hero.x, dy = hero.steer[1] - hero.y, d = Math.hypot(dx, dy);
    if (d > 2) { const k = Math.min(1, dt * 16), step = Math.min(d * k, 1100 * dt); tryMove(dx / d * step, dy / d * step); }
  } else if (mx || my) {
    const d = Math.hypot(mx, my); tryMove(mx / d * speed * dt, my / d * speed * dt);
  } else if (hero.path.length) {
    const [tx, ty] = centre(hero.path[0]);
    const dx = tx - hero.x, dy = ty - hero.y, d = Math.hypot(dx, dy), step = speed * dt;
    if (d <= step) { hero.x = tx; hero.y = ty; hero.path.shift(); moved = true; if (Math.abs(dx) > .1) hero.facing = Math.sign(dx); }
    else { hero.x += dx / d * step; hero.y += dy / d * step; moved = true; if (Math.abs(dx) > .1) hero.facing = Math.sign(dx); }
    if (!hero.path.length && tasks.length) { const task = tasks[0]; if (task.near()) finishTask(); else { tasks.shift(); startTask(); } }
  } else if (tasks.length && !panelOpen() && tasks[0].near()) finishTask();
  hero.moving = moved;
  if (moved) hero.walkT += dt;
  // Camera follows.
  const tw = vw / zoom, th = vh / zoom;
  const cx = tw >= WORLD_W ? (WORLD_W - tw) / 2 : Math.max(0, Math.min(WORLD_W - tw, hero.x - tw / 2));
  const cy = th >= WORLD_H ? (WORLD_H - th) / 2 : Math.max(0, Math.min(WORLD_H - th, hero.y - th / 2));
  cam.x += (cx - cam.x) * Math.min(1, dt * 6); cam.y += (cy - cam.y) * Math.min(1, dt * 6);
  // Items flying to the bag.
  for (const item of [...items]) {
    if (!item.flying) continue;
    item.flying.t += dt / .35;
    if (item.flying.t >= 1) {
      items.splice(items.indexOf(item), 1);
      item.el.remove();
      town.bag[item.type] = (town.bag[item.type] || 0) + 1;
      save(); drawHud();
      if ($('bag-col')) renderBrew();
      const type = item.type;
      setTimeout(() => { const s = freeSpot(type); if (s) addItem(type, s.x, s.y); }, 12000);
    }
  }
  // Mending animations.
  for (const id of Object.keys(mending)) { mending[id].t += dt / 1.5; if (mending[id].t > 1.2) delete mending[id]; }
  // Neighbours wander near home once their place is mended.
  for (const f of folk) {
    f.heart = Math.max(0, f.heart - dt);
    if (!town.repaired[f.site.id]) continue;
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
    if (d > 2) { const s = Math.min(d, 60 * dt); f.x += dx / d * s; f.y += dy / d * s; f.walkT += dt; if (Math.abs(dx) > .5) f.facing = Math.sign(dx); }
    else if ((f.wait -= dt) < 0) {
      f.wait = 2 + Math.random() * 4;
      const nx = f.home.x + Math.round((Math.random() - .5) * 6), ny = f.home.y + Math.round((Math.random() - .5) * 2);
      if (walkable(map, nx, ny)) { [f.tx, f.ty] = centre({x: nx, y: ny}); }
    }
  }
  if (covenArrive > 0 && covenArrive < 1) covenArrive = Math.min(1, covenArrive + dt / 3);
  if (covenHere() && covenArrive === 0) covenArrive = 1;
  // Particles.
  for (const p of parts) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (!p.smoke) p.vy += 60 * dt; }
  for (let i = parts.length - 1; i >= 0; i--) if (parts[i].life > parts[i].max) parts.splice(i, 1);
  // A dragon flies over now and then while the town is still broken.
  if (dragonT >= 0) { dragonT += dt; if (dragonT > 5) dragonT = -1; }
  else if (!reduced && nextJob(town) && time > nextDragon) { nextDragon = time + 80 + Math.random() * 60; dragonT = 0; if (touched) sfx.roar(); }
}
function draw(time) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#4a96cf'; ctx.fillRect(0, 0, vw, vh);
  ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, -cam.x * dpr * zoom, -cam.y * dpr * zoom);
  ctx.drawImage(ground, 0, 0, WORLD_W, WORLD_H);
  // Ripples on the water.
  const x0 = Math.max(0, Math.floor(cam.x / T)), x1 = Math.min(W, Math.ceil((cam.x + vw / zoom) / T) + 1);
  const y0 = Math.max(0, Math.floor(cam.y / T)), y1 = Math.min(H, Math.ceil((cam.y + vh / zoom) / T) + 1);
  ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 2;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (map.ground[y][x] !== 'w') continue;
    const k = hash(x, y), ph = time * 1.2 + k * 6;
    if (k > .45) { ctx.beginPath(); const wx = x * T + 10 + Math.sin(ph) * 6, wy = y * T + 24; ctx.moveTo(wx, wy); ctx.quadraticCurveTo(wx + 8, wy - 4, wx + 16, wy); ctx.stroke(); }
    if (y > 0 && map.ground[y - 1][x] !== 'w') { ctx.strokeStyle = '#ffffffaa'; ctx.beginPath(); ctx.moveTo(x * T, y * T + 3 + Math.sin(ph) * 1.5); ctx.lineTo(x * T + T, y * T + 3 + Math.sin(ph + 1) * 1.5); ctx.stroke(); ctx.strokeStyle = '#ffffff55'; }
  }
  // Everything that stands up, back to front.
  const sprites = [];
  const inView = (wx, wy, pad = 160) => wx > cam.x - pad && wx < cam.x + vw / zoom + pad && wy > cam.y - pad && wy < cam.y + vh / zoom + pad * 1.5;
  for (const t of map.trees) { const [x, y] = centre(t); if (inView(x, y)) sprites.push([y + 16, () => drawTree(t, time)]); }
  sprites.push([(FARMHOUSE.y + FARMHOUSE.h) * T, drawFarmhouse]);
  for (const site of SITES) if (site.kind !== 'boat') sprites.push([(site.y + site.h) * T, () => drawSite(site, time)]);
  sprites.push([(boatBox().y + .5) * T, () => drawBoat(time)]);
  sprites.push([(CAULDRON.y + .5) * T + 16, () => drawCauldron(time)]);
  sprites.push([(WELL.y + .5) * T + 16, drawWell]);
  sprites.push([(EGG.y + .5) * T + 8, () => drawEgg(time)]);
  for (const f of folk) {
    const look = LOOKS[f.site.id];
    {
      sprites.push([f.y, () => {
        drawPerson(f.x, f.y, look, {facing: f.facing, walkT: f.walkT, moving: Math.hypot(f.tx - f.x, f.ty - f.y) > 2});
        if (f.heart > 0) { ctx.font = '22px system-ui'; ctx.textAlign = 'center'; ctx.fillText('💛', f.x, f.y - 62 - (2.5 - f.heart) * 10); }
        if (!town.repaired[f.site.id]) { ctx.font = '18px system-ui'; ctx.textAlign = 'center'; ctx.fillText('😢', f.x + 14, f.y - 52); }
      }]);
    }
  }
  if (covenHere()) {
    coven.forEach((w, i) => {
      const [hx, hy] = centre(w);
      const k = 1 - covenArrive;
      const x = hx - k * 900 + i * 40 * k, y = hy - k * 500;
      sprites.push([hy, () => { drawPerson(x, y, {skin: '#f0c6a4', hair: '#2b2220', top: w.c}, {facing: 1, hat: w.c, broom: k > .05, lift: k > .05 ? 18 : 0}); if (covenArrive >= 1 && !town.broom) bang(x, y - 92, time); }]);
    });
  }
  const lift = flying() ? 14 + (reduced ? 0 : Math.sin(time * 3) * 3) : 0;
  sprites.push([hero.y, () => drawPerson(hero.x, hero.y, {...HERO_LOOK, top: school()?.color || HERO_LOOK.top}, {facing: hero.facing, walkT: hero.walkT, moving: hero.moving && !flying(), broom: flying(), lift, hat: flying() ? '#3a2f5a' : null})]);
  sprites.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of sprites) fn();
  // Items in flight.
  for (const item of items) if (item.flying) {
    const k = item.flying.t, x = item.flying.x + (hero.x - item.flying.x) * k, y = item.flying.y + (hero.y - 40 - item.flying.y) * k - Math.sin(k * Math.PI) * 50;
    ctx.font = '30px system-ui'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(INGREDIENTS[item.type].icon, x, y);
  }
  // Particles.
  for (const p of parts) {
    const a = 1 - p.life / p.max;
    if (p.smoke) { ctx.fillStyle = `rgba(110,105,100,${a * .35})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.size + p.life * 10, 0, 7); ctx.fill(); }
    else { ctx.globalAlpha = Math.max(0, a); ctx.font = `${p.size}px system-ui`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.glyph, p.x, p.y); ctx.globalAlpha = 1; }
  }
  // The sky.
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (dragonT >= 0) {
    const k = dragonT / 5, sx = -120 + k * (vw + 240), sy = vh * .18 + Math.sin(k * 6) * 20;
    ctx.fillStyle = '#00000022'; ctx.beginPath(); ctx.ellipse(sx - 40, sy + vh * .35, 50, 14, 0, 0, 7); ctx.fill();
    drawDragon(sx, sy, time);
  }
}
function placeDom() {
  // Every touch target is at least 48 px on screen, grown around its centre.
  const put = (el, wx, wy, w, h) => {
    const min = 48 / zoom;
    if (w < min) { wx -= (min - w) / 2; w = min; }
    if (h < min) { wy -= (min - h) / 2; h = min; }
    const [sx, sy] = toScreen(wx, wy);
    const show = sx + w * zoom > -40 && sy + h * zoom > -40 && sx < vw + 40 && sy < vh + 40;
    el.style.display = show ? '' : 'none';
    if (show) { el.style.transform = `translate(${sx}px,${sy}px)`; el.style.width = `${w * zoom}px`; el.style.height = `${h * zoom}px`; }
  };
  put(heroEl, hero.x - 22, hero.y - 64 - (flying() ? 14 : 0), 44, 68);
  for (const item of items) { put(item.el, item.x * T, item.y * T, T, T); item.el.style.fontSize = `${Math.max(26, 30 * zoom)}px`; item.el.style.visibility = item.flying ? 'hidden' : ''; }
  put(spotEls.cauldron, CAULDRON.x * T - 6, CAULDRON.y * T - 20, T + 12, T + 20);
  put(spotEls.farmhouse, FARMHOUSE.x * T, FARMHOUSE.y * T - 20, FARMHOUSE.w * T, FARMHOUSE.h * T + 20);
  for (const site of SITES) {
    const box = site.kind === 'boat' ? boatBox() : site;
    put(spotEls[site.id], box.x * T, box.y * T - (site.kind === 'boat' ? 40 : 30), box.w * T, box.h * T + (site.kind === 'boat' ? 50 : 30));
  }
  put(spotEls.egg, EGG.x * T - 4, EGG.y * T - 20, T + 8, T + 16);
  if (covenHere() && covenArrive >= 1) put(spotEls.coven, 25 * T, 8 * T - 40, 5 * T, 2 * T + 30); else spotEls.coven.style.display = 'none';
  folk.forEach((f, i) => put(folkEls[i], f.x - 18, f.y - 56, 36, 58));
  if (hintEl.isConnected) {
    const first = items.find(i => i.id === 'item-petal-0');
    if (first) { const [sx, sy] = toScreen((first.x + .7) * T, (first.y + .6) * T); hintEl.style.transform = `translate(${sx}px,${sy}px)`; }
  }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000);
  last = now;
  const time = now / 1000;
  update(dt, time);
  draw(time);
  placeDom();
  updateAction();
  requestAnimationFrame(frame);
}
if (!town.boatAt) town.boatAt = 'dock';
snapCamera();
drawHud();
requestAnimationFrame(frame);
window.__world = {town, hero, items, map};
