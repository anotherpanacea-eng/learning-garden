import {valley as content} from './core.mjs';
import {advanceDay} from './valley-core.mjs';
import {bellBoat, envelope, hatInMarsh, hasArt, showPicture, sprite, stamp} from './paint.mjs';
import {giveToDot} from './reed-core.mjs';
import {attachQuay} from './quay.mjs';
import {attachReed} from './reed.mjs';
import {paintCraft} from './craft-picture.mjs';
import {attachMill} from './mill.mjs';
import {attachCounter} from './counter.mjs';
import {repeatPart} from './ribbon-core.mjs';
import {playEvening} from './evening.mjs';

const byId = id => document.getElementById(id);
const places = new Map(content.stops.map(stop => [stop.id, stop]));
const tint = colour => Number.parseInt(content.colours[colour].slice(1), 16);

// Positions on the 800 × 360 fold-out map. Travel uses the actual Tiled
// coordinates in the shared content, including when this map is folded.
const pins = {
  farm: ['farmhouse', 121, 94], woods: ['tree', 527, 68], cafe: ['cafe', 697, 148],
  mill: ['mill', 303, 118], ribbon: ['ribbon', 485, 160], ferry: ['ferry', 548, 291],
  marsh: ['marsh', 368, 232], vadoalto: ['market', 213, 292], saules: ['landing', 84, 200],
  paris: ['book', 703, 259],
};

function landmark(scene, frame, x, y, width, fallback) {
  if (!hasArt(scene, frame)) {
    return scene.add.text(x, y - 4, fallback, {fontFamily: 'system-ui', fontSize: '32px'}).setOrigin(.5, 1);
  }
  scene.add.ellipse(x + 3, y - 1, width * .87, width * .23, 0x443e28, .24).setDepth(-.55);
  return sprite(scene, frame, x, y, width, -.5);
}

function lantern(g, colour, x, y, size) {
  const ink = 0x543129;
  g.fillStyle(0xffdb6e, .22).fillCircle(x, y, 29 * size).fillCircle(x, y, 22 * size);
  g.fillStyle(tint(colour)).fillRoundedRect(x - 12 * size, y - 14 * size, 24 * size, 28 * size, 8 * size);
  g.lineStyle(1.5, ink).strokeRoundedRect(x - 12 * size, y - 14 * size, 24 * size, 28 * size, 8 * size);
  g.fillStyle(0xffe8a5, .92).fillEllipse(x, y, 12 * size, 23 * size);
  g.fillStyle(0xfffee0).fillEllipse(x, y + size, 6 * size, 16 * size);
  for (const end of [-1, 1]) {
    g.fillStyle(ink).fillRoundedRect(x - 9 * size, y + (end * 14 - 2) * size, 18 * size, size * 4, 2);
  }
}

function pennant(g, colour, x, y, width) {
  const h = width * .64;
  g.fillStyle(tint(colour)).fillTriangle(x, y, x + width, y + h / 2, x, y + h);
  g.lineStyle(1.8, 0x573623).strokeTriangle(x, y, x + width, y + h / 2, x, y + h);
  g.lineStyle(2, 0xffd869).lineBetween(x + 1, y + h - 1, x + width - 1, y + h / 2);
}

// A meal beside Pip and the actual phrase at the gate stay on the ground
// when the player walks away. Neither one changes the navigation mesh.
function setTable(g, {guests, bites}, x, y) {
  const w = guests * 24 + 10;
  g.fillStyle(0x453123, .23).fillEllipse(x, y + 19, w + 6, 15);
  for (const side of [-1, 1]) {
    const left = x + side * (w / 2 - 8) - 3;
    g.fillStyle(0x653821).fillRoundedRect(left, y, 6, 19, 2);
    g.fillStyle(0xc38542).fillRect(left + 1, y + 2, 3, 14);
  }
  g.fillStyle(0x623825).fillRoundedRect(x - w / 2, y - 9, w, 20, 5);
  g.fillStyle(0xbd4936).fillRoundedRect(x - w / 2 + 1, y - 8, w - 2, 17, 5);
  g.fillStyle(0xffeed0).fillRoundedRect(x - w / 2 + 1, y - 8, w - 2, 13, 5);
  for (let k = 3; k < w - 2; k += 6) {
    g.fillStyle(0xffe5aa).fillCircle(x - w / 2 + k, y + 7, 1);
  }
  for (let i = 0; i < guests; i++) {
    const cx = x + (i - (guests - 1) / 2) * 24;
    g.fillStyle(0x245156).fillEllipse(cx, y - 1, 22, 12);
    g.fillStyle(0x99e0d6).fillEllipse(cx, y - 1, 20, 9);
    for (let n = 0; n < bites; n++) {
      const width = n >= 3 ? bites - 3 : Math.min(3, bites);
      const bx = cx + (n % 3 - (width - 1) / 2) * 6, by = y - (n < 3 ? 3 : 8);
      g.fillStyle(0x7c3d22).fillCircle(bx, by, 3.6);
      g.fillStyle(0xf7ad43).fillCircle(bx, by, 2.7);
      g.fillStyle(0xfff9df).fillEllipse(bx, by - 1, 5, 3.5);
    }
  }
}

function tieGate(g, line, x, y) {
  const width = (line.length - 1) * 12 + 22;
  for (const side of [-1, 1]) {
    const post = x + width / 2 * side;
    g.fillStyle(0x673b26).fillRoundedRect(post - 3, y - 5, 6, 24, 2);
    g.fillStyle(0xf8bd4e).fillCircle(post, y - 5, 3);
  }
  g.fillStyle(0x633825).fillRect(x - width / 2, y - 2, width, 4);
  g.fillStyle(0xe4ac57).fillRect(x - width / 2, y - 1, width, 1);
  line.forEach((colour, i) => {
    const cx = x + (i - (line.length - 1) / 2) * 12;
    g.fillStyle(0x64372a).fillRoundedRect(cx - 5, y - 4, 10, 18, 2);
    g.fillStyle({red: 0xd44143, blue: 0x286bbb, gold: 0xffbc35}[colour]).fillRoundedRect(cx - 4, y - 3, 8, 16, 2);
    g.fillStyle(0xfff5da);
    if (colour === 'red') g.fillCircle(cx, y + 3, 1.5).fillCircle(cx, y + 9, 1.5);
    if (colour === 'blue') g.fillRect(cx - 4, y + 3, 8, 2).fillRect(cx - 4, y + 8, 8, 2);
    if (colour === 'gold') g.fillRect(cx - 1, y + 2, 2, 8).fillRect(cx - 3, y + 5, 6, 2);
  });
}

export function attachValley(scene, round, farms, library, audio) {
  const {playSound} = audio;
  const mill = attachMill(round, farms, refresh, audio);
  const counter = attachCounter(round, farms, refresh, audio);
  const toCounter = byId('counter-open');
  const decorations = scene.add.graphics().setDepth(-.22);
  const toMill = byId('mill-open'), near = byId('nearby-place');
  const crossing = scene.add.graphics().setDepth(-.65).setPosition(973, 628).setRotation(.35);
  const map = byId('valley-map'), panel = byId('valley');
  const actions = byId('day-actions'), craft = byId('craft'), visit = byId('visit-room');
  const unfold = byId('unfold'), evening = byId('evening');
  const buttons = new Map();
  const painting = scene.add.graphics().setDepth(.1);
  const carried = scene.add.graphics();
  scene.hero.add(carried);
  const cafe = places.get('cafe'), ferry = places.get('ferry');
  const marsh = places.get('marsh');
  const reed = attachReed(round, farms, () => { refresh(); mailStrip(); }, audio, () => travel(ferry));
  const landing = places.get('saules');
  const boat = bellBoat(scene, landing.x - 49, landing.y + 104);
  const quay = attachQuay(round, farms, refresh, audio);
  const toQuay = byId('quay-open');
  const toReed = byId('reed-open'), give = byId('give-mail');
  byId('mail-strip').prepend(stamp(scene, 'dot', '🐞'));
  const pip = landmark(scene, 'fox', cafe.x - 49, cafe.y + 6, 41, '🦊');
  pip.setFlipX(true);
  landmark(scene, 'dot', ferry.x + 55, ferry.y - 31, 37, '🐞');

  const gate = places.get('ribbon');
  landmark(scene, 'bramble', gate.x - 51, gate.y + 10, 40, '🧙').setDepth(-.3);
  landmark(scene, 'magpie', gate.x - 85, gate.y + 9, 25, '🐦').setDepth(-.3);

  const destination = document.createElement('span');
  destination.id = 'delivery-destination';
  map.append(destination);
  map.setAttribute('aria-describedby', destination.id);
  const workbench = document.createElement('canvas');
  workbench.width = 1040;
  workbench.height = 480;
  let stopCraft, stopEvening;
  function stopScene() {
    stopCraft?.();
    stopCraft = undefined;
    workbench.remove();
    stopEvening?.();
    stopEvening = undefined;
  }

  function refresh() {
    const {lantern: light, pennant: flag, phase, colour} = round.day ?? {};
    const stop = panel.open && here();
    if (stop && invitations[stop.id]) {
      const line = localStory(stop, round.day ?? {phase: 'paper'});
      byId('stop-story').textContent = line;
      if (craft.classList.contains('invitation')) byId('day-text').textContent = line;
    }
    painting.clear();
    decorations.clear();
    boat(round.quay?.gift);
    if (round.marsh) hatInMarsh(decorations, round.marsh, marsh.x - 27, marsh.y + 21);
    if (round.mail?.delivered) envelope(decorations, ferry.x + 48, ferry.y - 11, round.mail.delivered);
    if (round.supper) setTable(decorations, round.supper, cafe.x - 22, cafe.y + 33);
    if (round.ribbons) tieGate(decorations, repeatPart(round.ribbons), gate.x - 58, gate.y + 23);
    crossing.clear();
    if (round.bridge) {
      // The map's ford is fixed in world units. Divide that same bank-to-bank
      // distance by the saved span. Any extra board rests on the far bank.
      const unit = 44 / round.bridge.span;
      for (let i = 0; i < round.bridge.length; i++) {
        const x = unit * i;
        crossing.fillStyle(0x573822).fillRoundedRect(x, -10, unit, 24, 2);
        crossing.fillStyle(i >= round.bridge.span ? 0xf2bd62 : 0xc68649).fillRoundedRect(x + .6, -10, unit - 1.2, 21, 2);
        crossing.lineStyle(1, 0xffdb90).lineBetween(x + 2, -7, x + 2, 8);
        for (const y of [-6, 7]) crossing.fillStyle(0x70432c).fillCircle(x + unit / 2, y, 1.5);
      }
    }
    carried.clear();
    byId('mail-bag').hidden = !round.mail?.carried;
    if (round.mail?.carried) envelope(carried, -20, -14, round.mail.carried);
    document.body.classList.toggle('dusk', phase === 'dusk');
    destination.textContent = phase === 'hang' ? 'Café' : phase === 'fly' ? 'Ferry' : '';
    if (phase === 'hang') {
      carried.lineStyle(1.5, 0x55372a).lineBetween(17, -32, 20, -24);
      lantern(carried, colour, 20, -16, .55);
    } else if (phase === 'fly') {
      carried.lineStyle(2, 0x55372a).lineBetween(16, -20, 16, -58);
      pennant(carried, colour, 16, -58, 25);
    }
    if (light) {
      const x = cafe.x - 87, y = cafe.y;
      painting.lineStyle(6, 0x51382e).lineBetween(x, y, x, y - 77).lineBetween(x, y - 73, x + 25, y - 73);
      painting.lineStyle(2, 0xad7b42).lineBetween(x - 1, y - 4, x - 1, y - 72);
      painting.lineStyle(2, 0x51382e).lineBetween(x + 21, y - 73, x + 21, y - 65);
      painting.fillStyle(0xf8c55b).fillCircle(x, y - 78, 4);
      lantern(painting, light, x + 21, y - 51, 1);
    }
    if (flag) {
      const x = ferry.x - 31, y = ferry.y - 80;
      painting.lineStyle(5, 0x473334).lineBetween(x, y + 81, x, y - 5);
      painting.fillStyle(0xf8c55b).fillCircle(x, y - 5, 4);
      pennant(painting, flag, x, y, 43);
    }
  }

  function here() {
    return content.stops.find(stop => Math.hypot(scene.hero.x - stop.x, scene.hero.y - stop.y) < 40);
  }

  function travel(stop) {
    if (!scene.travelTo(stop)) return;
    playSound(390);
    draw('arrival');
  }

  // Dot can take a letter on any visit, even while the pennant or a
  // lantern is in hand. Leave both the day prompt and its action alone.
  function mailStrip() {
    const {carried, delivered} = round.mail ?? {};
    const atDock = here() === ferry;
    const mark = byId('mail-seal');
    const seal = carried || (atDock && delivered);
    byId('mail-strip').hidden = !seal;
    if (seal && (seal !== mark.dataset.seal || mark.classList.contains('tucked') !== !carried)) {
      const wax = document.querySelector('#wax [data-seal="' + seal + '"] svg');
      mark.dataset.seal = seal;
      mark.classList.toggle('tucked', !carried);
      mark.replaceChildren(wax.cloneNode(true));
    }
    give.hidden = !carried;
    give.textContent = atDock ? 'Hand to Dot' : 'Take to Dot';
    byId('mail-info').textContent = carried ? 'Nuria’s ' + carried + ' letter · Lake ferry' :
      atDock && delivered ? 'Dot tucks it away. “A ' + delivered + ' seal from Nuria!”' : '';
  }

  give.addEventListener('click', () => {
    if (!round.mail?.carried) return;
    if (here() !== ferry) return travel(ferry);
    const mail = giveToDot(round.mail, here().id);
    if (!mail) return;
    round.mail = mail;
    farms.changed();
    refresh();
    mailStrip();
    playSound(410, 730, .32);
    actions.firstElementChild.focus({preventScroll: true});
  });

  function localStory(stop, day) {
    if (!stop) return 'Choose a place to travel there.';
    if (stop.id === 'farm' && day.phase !== 'paper') {
      if (day.phase === 'dusk') return 'The last boat is coming home.';
      if (day.phase === 'candle') return 'Your paper is ready for the candle.';
      return day.phase === 'hang' ? 'Pip is waiting at the café.' : 'Look for the new light at the café.';
    }
    if (stop.id === 'mill' && !['cloth', 'trim'].includes(day.phase)) {
      return round.bridge ? 'The cat is back with another load!' : 'Can you get the miller’s cart across?';
    }
    if (stop.id === 'cafe') {
      return round.supper ? 'Ember kept your table. Who’s hungry now?' : 'Help Ember share the cloud puffs.';
    }
    if (stop.id === 'ribbon') {
      return round.ribbons ? 'The magpie remembers your tune!' : 'Can you fix the magpie’s tune?';
    }
    if (stop.id === 'marsh') {
      return round.marsh ? 'The frog kept your last pair of marks!' : stop.story;
    }
    if (stop.id === 'vadoalto') {
      return round.mail?.carried ? 'Nuria can print another letter.' : 'Help Nuria mail her storm sketch.';
    }
    if (stop.id === 'saules' && round.quay) {
      return 'Léon kept your picture ' + round.quay.level + ' the ' + round.quay.sign + '.';
    }
    return stop.story;
  }

  const invitations = {
    mill: [toMill, 'mill-wait'],
    cafe: [toCounter, 'ember-visit'],
    ribbon: [toCounter, 'bramble-visit'],
    marsh: [toReed, 'frog-visit'],
    vadoalto: [toReed, 'nuria-visit'],
    saules: [toQuay, 'leon-visit'],
  };
  function draw(view, reaction = '') {
    byId('header-buttons').querySelector('details').open = false;
    stopScene();
    const day = round.day ?? {phase: 'paper'};
    const [destination, instruction, action] = content.steps[day.phase];
    const current = here(), next = places.get(destination);
    const ready = current === next;
    const watching = day.phase === 'dusk' && ready && view !== 'map';
    const folded = view !== 'map' && !watching;
    const carrying = day.phase === 'hang' || day.phase === 'fly';
    const visiting = folded && !ready && !reaction && view !== 'made';
    const invitation = visiting && invitations[current.id];
    panel.classList.toggle('detour', visiting && carrying);
    panel.dataset.view = watching ? 'evening' : folded ? 'caption' : 'map';
    byId('valley-title').textContent = watching ? 'The last boat' : folded ? current.name : 'Willowbank Valley';
    unfold.hidden = !folded && !watching;
    evening.hidden = !watching;
    if (watching) stopEvening = playEvening(evening, day);
    byId('where').textContent = folded ? '' : day.phase === 'dusk' ? 'Evening in Willowbank' : next.name;
    byId('day-text').textContent = reaction || (visiting ? localStory(current, day) : instruction);
    craft.className = day.phase;
    craft.style.setProperty('--paper', content.colours[day.colour] ?? '#ffe1aa');
    craft.replaceChildren();
    // A freshly lit lantern and a greeting still belong to the place
    // where they happened, even when the next task has moved elsewhere.
    const illustrated = reaction ? {cafe: 'lit', ferry: 'raised'}[current.id] :
      folded && !visiting ? day.phase : null;
    if (illustrated && illustrated !== 'dusk') {
      const colour = illustrated === 'lit' ? day.lantern : illustrated === 'raised' ? day.pennant : day.colour;
      craft.className = 'workbench';
      craft.append(workbench);
      stopCraft = showPicture(scene, workbench, paintCraft, {phase: illustrated, color: content.colours[colour] ?? null}, 850);
    } else if (invitation) {
      craft.className = 'invitation';
      craft.append(byId(invitation[1]).firstElementChild.cloneNode(true));
    } else if (reaction || visiting) {
      const key = reaction ? {cafe: 'fox', ferry: 'dot', farm: 'farmhouse'}[current.id] : pins[current.id][0];
      craft.append(stamp(scene, key, current.icon));
      craft.className = 'portrait';
    }
    for (const play of actions.querySelectorAll('.local-toy')) visit.before(play);
    actions.replaceChildren();

    function button(label, run, colour) {
      const control = document.createElement('button');
      control.textContent = label;
      if (colour) control.style.setProperty('--swatch', content.colours[colour]);
      control.addEventListener('click', run);
      actions.append(control);
    }

    function make(colour) {
      const changed = advanceDay(round.day, day.phase, colour);
      if (!changed) return;
      round.day = changed;
      farms.changed();
      refresh();
      playSound(620);
      const replies = {
        hang: 'Pip grins. “I can see the ' + day.colour + ' light from the bridge!”',
        fly: 'Dot points. “The ' + day.colour + ' flag is flying! Look, a boat!”',
        dusk: 'Good morning! The light and the flag are still up.',
      };
      draw('made', replies[day.phase]);
    }
    if (invitation) actions.append(invitation[0]);
    if ((visiting && !carrying) || (reaction && day.phase === 'paper')) {
      if (!invitation) button('Keep walking', () => panel.close());
    } else if (!ready) button('Go to ' + next.name, () => travel(next));
    else if (day.phase === 'dusk' && !watching) button('Watch the boat', () => draw('arrival'));
    else if (action) button(action, () => make());
    else for (const colour of Object.keys(content.colours)) {
      button(colour[0].toUpperCase() + colour.slice(1), () => make(colour), colour);
    }
    for (const [stop, control] of buttons) {
      control.setAttribute('aria-current', String(current === stop));
      const placed = stop === cafe ? day.lantern : stop === ferry ? day.pennant : null;
      control.style.setProperty('--placed', placed ? content.colours[placed] : 'transparent');
      control.classList.toggle('has-lantern', Boolean(placed) && stop === cafe);
      control.classList.toggle('has-pennant', Boolean(placed) && stop === ferry);
      control.title = placed ? placed + (stop === cafe ? ' lantern' : ' pennant') : stop.name;
      if (placed) control.setAttribute('aria-description', control.title);
      else control.removeAttribute('aria-description');
    }
    byId('day-placements').textContent = [
      day.lantern && 'Café · ' + day.lantern + ' lantern',
      day.pennant && 'Ferry · ' + day.pennant + ' pennant',
    ].filter(Boolean).join('   /   ');
    mailStrip();
    toQuay.hidden = current !== landing;
    toReed.hidden = !['marsh', 'vadoalto'].includes(current?.id);
    toReed.textContent = current === marsh ? 'Find the hat' : 'Pack a parcel';
    byId('stop-story').textContent = localStory(current, day);
    toMill.hidden = current?.id !== 'mill';
    toCounter.hidden = !['cafe', 'ribbon'].includes(current?.id);
    toCounter.textContent = current?.id === 'cafe' ? 'Serve Ember' : 'Tie ribbons';
    visit.hidden = !current;
    if (current) visit.textContent = 'Visit ' + current.room + ' online';
    panel.scrollTop = 0;
    if (panel.open) actions.firstElementChild.focus({preventScroll: true});
  }

  for (const stop of content.stops) {
    const [frame, x, y] = pins[stop.id];
    const control = document.createElement('button');
    const label = document.createElement('span');
    label.textContent = stop.name;
    control.append(stamp(scene, frame, stop.icon), label);
    control.style.left = x / 8 + '%';
    control.style.top = y / 3.6 + '%';
    control.setAttribute('aria-label', 'Travel to ' + stop.name);
    control.addEventListener('click', () => travel(stop));
    buttons.set(stop, control);
    byId('valley-stops').append(control);
    const offset = {mill: [-82, -34, 133], ribbon: [-48, -20, 78], marsh: [46, 3, 58],
      vadoalto: [-66, -15, 104], saules: [-57, -17, 93]}[stop.id];
    if (offset) landmark(scene, frame, stop.x + offset[0], stop.y + offset[1], offset[2], stop.icon);
  }
  visit.addEventListener('click', () => {
    const stop = here();
    if (!stop) return;
    panel.close();
    library.show(stop);
  });
  unfold.addEventListener('click', () => draw('map'));
  panel.addEventListener('close', () => {
    if (panel.open) return;
    stopScene();
    if (!document.querySelector('dialog[open]')) map.focus({preventScroll: true});
  });
  function reset() {
    mill.close();
    counter.close();
    reed.close();
    quay.close();
    stopScene();
    if (panel.open) panel.close();
  }
  window.addEventListener('pagehide', reset);
  let lastStop;
  function nearby() {
    const stop = here();
    if (stop === lastStop) return;
    lastStop = stop;
    near.hidden = !stop;
    if (!stop) return;
    const label = document.createElement('span');
    label.textContent = stop.name;
    near.setAttribute('aria-label', 'Explore ' + stop.name);
    near.replaceChildren(stamp(scene, pins[stop.id][0], stop.icon), label);
  }
  function open(view) {
    scene.stopWalking();
    draw(view);
    panel.showModal();
    actions.firstElementChild.focus({preventScroll: true});
    panel.scrollTop = 0;
  }
  toMill.addEventListener('click', () => { if (here()?.id === 'mill') void mill.open(); });
  toQuay.addEventListener('click', () => { if (here() === landing) void quay.open(); });
  toReed.addEventListener('click', () => {
    const id = here()?.id;
    if (id === 'marsh' || id === 'vadoalto') void reed.open(id);
  });
  toCounter.addEventListener('click', () => {
    const id = here()?.id;
    if (id === 'cafe' || id === 'ribbon') void counter.open(id);
  });
  near.addEventListener('click', () => { if (here()) open('arrival'); });
  map.hidden = false;
  map.addEventListener('click', () => {
    open(round.day?.phase === 'dusk' && here()?.id === 'farm' ? 'arrival' : 'map');
  });
  refresh();
  return {nearby, refresh() { reset(); refresh(); }, get open() { return panel.open; }};
}
