import {mountLantern} from './lantern-plan.mjs';
import {attachWorkshop, openWorkshop} from './workshop.mjs';
import {attachShortFilms} from './short-films.mjs';
import {valley as content} from './core.mjs';
import {advanceDay} from './valley-core.mjs';
import {attachRiverbank} from './riverbank.mjs';
import {attachMooring, windowStory} from './mooring.mjs';
import {envelope, hasArt, millCat, sprite, stamp} from './paint.mjs';
import {giveToDot} from './reed-core.mjs';
import {attachSeedOwl} from './seed-owl.mjs';
import {attachHighFord} from './high-ford.mjs';
import {attachRibbonBox} from './ribbon-box.mjs';
import {attachGlobe} from './globe.mjs';
import {readGlobe} from './globe-core.mjs';
import {attachDialogue} from './dialogue-ui.mjs';
import {attachJug} from './jug.mjs';
import {attachGarden} from './garden-book.mjs';
import {attachLoft} from './loft.mjs';
import {attachCelebration} from './celebration.mjs';
import {attachActSix} from './act-six-panel.mjs';
import {isIslandEggHatched} from './act-six-core.mjs';
import {attachActFive} from './act-five-panel.mjs';
import {attachActFour} from './act-four-panel.mjs';
import {attachActThree} from './act-three-panel.mjs';
import {attachBirthday} from './birthday.mjs';
import {attachMarket} from './orchard.mjs';
import {marshText} from './tray-core.mjs';

import {attachFirstPage} from './first-page.mjs';
import {attachBookstall} from './bookstall.mjs';
import {mountStall} from './bookstall-scene.mjs';
import {attachQuay} from './quay.mjs';
import {attachReed} from './reed.mjs';
import {attachHerons} from './herons.mjs';
import {showHandwork} from './handwork.mjs';
import {attachMill} from './mill.mjs';
import {attachCounter} from './counter.mjs';
import {attachSquare} from './square.mjs';
import {showRegatta} from './regatta.mjs';
import {playEvening} from './evening.mjs';
import {attachMoth} from './moth.mjs';

const byId = id => document.getElementById(id);
const places = new Map(content.stops.map(stop => [stop.id, stop]));
const tint = colour => Number.parseInt(content.colours[colour].slice(1), 16);

function dayCue(day, ready, instruction) {
  const {phase, lantern, pennant, colour} = day;
  if (phase === 'paper' && lantern) {
    return ready ? 'Keep your ' + lantern + ' lantern or pick paper to replace it.' :
      'At the Farm, keep or replace your ' + lantern + ' lantern.';
  }
  if (phase === 'cloth' && pennant) {
    return ready ? 'Keep your ' + pennant + ' pennant or pick cloth to replace it.' :
      'At Brook mill, keep or replace your ' + pennant + ' pennant.';
  }
  if (ready && phase === 'hang' && lantern) {
    return colour === lantern ? 'Tap or lift to hang a fresh ' + colour + ' lantern.' :
      'Tap or lift the ' + colour + ' lantern to replace the ' + lantern + ' one.';
  }
  if (ready && phase === 'fly' && pennant) {
    return colour === pennant ? 'Tug the rope to raise a fresh ' + colour + ' pennant.' :
      'Tug to replace the ' + pennant + ' pennant with the ' + colour + ' one.';
  }
  if (phase === 'dusk' && !lantern) return 'The café light guides the boat home.';
  return (ready && content.placing[phase]) || instruction;
}

// Positions on the 800 × 360 fold-out map. Travel uses the actual Tiled
// coordinates in the shared content, including when this map is folded.
const pins = {
  farm: ['farmhouse', 121, 94], woods: ['tree', 527, 68], cafe: ['cafe', 697, 148],
  mill: ['mill', 303, 118], ribbon: ['ribbon', 485, 164], ferry: ['ferry', 548, 291],
  marsh: ['marsh', 368, 260], vadoalto: ['market', 213, 292], saules: ['landing', 84, 200],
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
  g.lineStyle(1, ink, .52);
  for (const dy of [-7, 0, 7]) g.lineBetween(x - 11 * size, y + dy * size, x + 11 * size, y + dy * size);
  for (const end of [-1, 1]) {
    g.fillStyle(ink).fillRoundedRect(x - 9 * size, y + (end * 14 - 2) * size, 18 * size, size * 4, 2);
  }
}

function pennant(g, colour, x, y, width) {
  const h = width * .64;
  g.fillStyle(tint(colour)).fillTriangle(x, y, x + width, y + h / 2, x, y + h);
  g.lineStyle(1.8, 0x573623).strokeTriangle(x, y, x + width, y + h / 2, x, y + h);
  g.lineStyle(2, 0xffd869);
  for (let i = 2; i < width - 3; i += 6) {
    g.lineBetween(x + i, y + h - 2 - i * .32, x + i + 4, y + h - 3.28 - i * .32);
  }
}

// The little ford always spans 44 world units. A span of two gives two
// broad timbers, a span of four gives four narrow ones on the same banks.
function paintBridge(g, bridge) {
  g.clear();
  if (!bridge) return;
  const {span, length} = bridge;
  const unit = 44 / span, width = length * unit;
  const bark = 0x5e3423, brass = 0xffe28a;
  g.fillStyle(0x3d2b1b, .25).fillRoundedRect(1, -6, width + 1, 22, 3);
  g.fillStyle(bark).fillRoundedRect(0, -11, width, 23, 2);
  for (let i = 0; i < length; i++) {
    const x = i * unit, extra = i >= span;
    g.fillStyle(extra ? 0xf6c35c : 0xc0793a).fillRoundedRect(x + .6, -10, unit - 1.2, 19, 1);
    g.fillStyle(extra ? 0xffda7b : 0xe69c50).fillRect(x + 1, -9, unit - 2, 15);
    g.lineStyle(1.3, 0xffecaa).lineBetween(x + 1, -9, x + unit - 1, -9);
    // Repeated chevrons echo the saw marks on the extra wood at the bench.
    const mid = x + unit / 2;
    if (extra) {
      for (const y of [-2, 1]) {
        g.lineStyle(1.3, 0xa45a29).lineBetween(mid - 3, y - 1, mid, y + 1).lineBetween(mid, y + 1, mid + 3, y - 1);
      }
    } else {
      g.lineStyle(.8, 0xab5d32).lineBetween(x + 2, 2, x + unit - 3, 1)
        .strokeEllipse(mid, -1, Math.min(7, unit - 4), 2);
    }
    for (const y of [-6, 6]) {
      g.fillStyle(bark).fillCircle(mid, y, 1.6).fillStyle(brass).fillCircle(mid - .3, y - .35, .8);
    }
  }
  // Paired bank pegs bracket the gap, even on a long runway.
  for (const x of [0, 44]) {
    for (const y of [-9, 10]) {
      g.fillStyle(bark).fillRoundedRect(x - 2.5, y - 3, 5, 5, 1);
      g.fillStyle(brass).fillEllipse(x, y - 2, 4, 2.5);
    }
  }
}

export function attachValley(scene, round, farms, library, audio) {
  const {playSound} = audio;
  const films = attachShortFilms(audio);
  attachWorkshop(farms, audio, round);
  const owl = attachSeedOwl(round, farms, audio);
  const ford = attachHighFord(scene);
  const ribbonBox = attachRibbonBox(round, farms);
  byId('seed-owl-open').onclick = event => owl.open(event.currentTarget);
  byId('ribbon-box-open').onclick = event => ribbonBox.open(event.currentTarget);
  // Spec 677: Dot's globe at the ferry. Only a pinned postcard is saved.
  const globe = attachGlobe(round, farms, audio, () => refresh());
  byId('globe-open').onclick = event => globe.open(event.currentTarget);

  // Share the barn presenter, but keep a stop's focus and asynchronous load independent.
  const talk = byId('stop-talk'), chat = byId('stop-chat');
  const neighbours = {marsh: 'Dot', ribbon: 'Bramble', paris: 'Lucie'};
  const strip = byId('dialogue-strip').cloneNode(true);
  for (const el of [strip, ...strip.querySelectorAll('[id]')]) el.id = 'stop-' + el.id;
  chat.append(strip);
  const dialogue = attachDialogue({
    read: audio.read, stopHearing: audio.stopHearing, prefix: 'stop-',
    speakersUrl: './content/dialogue/acts12-speakers.json',
    reading: () => farms.preferences.reading,
    onDismiss: () => chat.close(),
  });
  chat.oncancel = event => {
    event.preventDefault();
    dialogue.close();
  };
  talk.onclick = () => {
    const stop = here()?.id;
    if (!neighbours[stop] || chat.open) return;
    void dialogue.open(`./content/dialogue/stops/${stop}.ink.json`, round, {opener: talk});
    chat.showModal();
  };
  const mill = attachMill(round, farms, refresh, audio);
  const birthday = attachBirthday(scene, round, farms, refresh, audio);
  const counter = attachCounter(round, farms, refresh, audio, birthday.open);
  const toCounter = byId('counter-open');
  const toMill = byId('mill-open'), near = byId('nearby-place');
  const crossing = scene.add.graphics().setDepth(-.65).setPosition(973, 668);
  const cat = millCat(scene, 922, 616);
  const map = byId('valley-map'), panel = byId('valley');
  const actions = byId('day-actions'), craft = byId('craft'), visit = byId('visit-room');
  const unfold = byId('unfold'), evening = byId('evening');
  const buttons = new Map();
  const painting = scene.add.graphics().setDepth(.1);
  const carried = scene.add.graphics();
  scene.hero.add(carried);
  const cafe = places.get('cafe'), ferry = places.get('ferry');
  const marsh = places.get('marsh');
  const moth = attachMoth(scene, audio, here, open, showDestination);

  function lead(repairs = false) {
    const {phase = 'paper', colour, lantern} = round.day ?? {};
    const target = phase === 'paper' ? null : places.get(content.steps[phase][0]);
    const paper = ['hang', 'candle'].includes(phase) ? colour : lantern;
    moth.guide(target, content.colours[paper], repairs);
  }
  const river = attachRiverbank(scene, places.get('vadoalto'), marsh, ferry, audio);
  const reed = attachReed(round, farms, () => { refresh(); mailStrip(); }, audio, () => travel(ferry));
  const garden = attachGarden(scene, round, farms, refresh, audio);
  const market = attachMarket(scene, round, farms, refresh, audio);
  const boatsOpen = byId('boats-open');
  function handback() {
    byId('boats-return').hidden = here() !== ferry || round.spareVisit !== 'landing';
  }
  byId('boats-take').onclick = () => {
    if (here() !== ferry || round.spareVisit !== 'landing') return;
    round.spareVisit = undefined;
    handback();
    boatsOpen.focus();
  };
  const loft = attachLoft(scene, round, farms, refresh, audio);
  let actThree, actFour, actFive, actSix;
  const ending = attachCelebration(scene, round, farms, refresh, audio, trigger => actThree?.open(trigger));
  byId('loft-open').onclick = loft.open;
  const story = attachFirstPage(scene, round, farms, refresh, audio, () => {
    if (!scene.travelTo(cafe)) return;
    byId('barn-request').close();
    if (panel.open) draw('arrival');
    else open('arrival');
    void counter.open('cafe', () => story.open());
  }, {market, garden, birthday, loft, ending, actSix: {open: t => actSix.open(t)}, actFive: {open: t => actFive.open(t)}, actFour: {open: t => actFour.open(t)}, actThree: {open: (t, tab) => actThree?.open(t, tab), cancelPending: () => actThree?.cancelPending?.()}});
  actThree = attachActThree(scene, round, farms, refresh, audio, () => story.open(), handback, ford, t => actFour.open(t));
  actFour = attachActFour(scene, round, farms, refresh, audio, () => story.open(), t => actFive.open(t));
  actFive = attachActFive(scene, round, farms, refresh, audio, () => story.open(), t => actSix.open(t));
  actSix = attachActSix(scene, round, farms, refresh, audio, () => story.open());
  byId('a5-open').onclick = e => {
    actThree.cancelPending();
    void actFive.open(e.currentTarget, true);
  };
  const townDoors = {account: 'cafe', meeting: 'cafe', orchard: 'marsh', gazette: 'paris'};
  for (const code of Object.keys(townDoors)) {
    byId('a4-open-' + code).onclick = e => {
      actThree.cancelPending();
      void actFour.open(e.currentTarget, code);
    };
  }
  boatsOpen.onclick = event => {
    actThree.cancelPending();
    actThree.market.open(event.currentTarget);
  };
  byId('act3-seeds-open').onclick = e => actThree.seeds.open(e.currentTarget);
  byId('act3-route-open').onclick = e => actThree.route.open(e.currentTarget);
  byId('act3-letters-open').onclick = e => actThree.letters.open(e.currentTarget);
  const jug = attachJug(scene, round, farms, audio, {
    story: () => story.open(),
    map() {
      byId('barn-request').close();
      if (panel.open) draw('map');
      else open('map');
    },
  });
  byId('jug-open').onclick = () => jug.open('farm');
  const herons = attachHerons(round, audio, () => story.open());
  const toHeron = byId('heron-open');
  const heron = landmark(scene, 'marsh', marsh.x + 46, marsh.y + 3, 58, '🐦');
  const landing = places.get('saules');
  const mooring = attachMooring(scene, landing, panel, audio);
  const quay = attachQuay(round, farms, refresh, audio);
  const book = attachBookstall(round, farms, refresh, audio);
  const toBook = byId('book-open');
  const toQuay = byId('quay-open');
  const toLantern = byId('lantern-plan-open');
  const toReed = byId('reed-open'), give = byId('give-mail');
  byId('mail-strip').prepend(stamp(scene, 'dot', '🐞'));
  const pip = landmark(scene, 'fox', cafe.x - 49, cafe.y + 6, 41, '🦊');
  pip.setFlipX(true);
  landmark(scene, 'dot', ferry.x + 55, ferry.y - 31, 37, '🐞');

  const gate = places.get('ribbon');
  landmark(scene, 'bramble', gate.x - 51, gate.y + 10, 40, '🧙').setDepth(-.3);
  const bird = landmark(scene, 'magpie', gate.x - 85, gate.y + 9, 25, '🐦').setDepth(-.3);
  const square = attachSquare(scene, cafe, gate, bird, audio);
  new ResizeObserver(() => {
    if (scene.visit) scene.fitCamera();
    mooring.fit();
  }).observe(panel);

  const destination = document.createElement('span');
  destination.id = 'delivery-destination';
  map.append(destination);
  map.setAttribute('aria-describedby', destination.id);
  function showDestination() {
    const phase = round.day?.phase ?? 'paper';
    const cues = {paper: round.isMended('barn') ? 'Farm' : '', candle: 'Farm', hang: 'Café',
      cloth: 'Mill', trim: 'Mill', fly: 'Ferry'};
    destination.textContent = phase === 'paper' || moth.leading ? cues[phase] ?? '' : '';
  }
  const workbench = document.createElement('canvas');
  workbench.width = 1040;
  workbench.height = 480;
  // A release can replace the canvas with another step under the finger.
  // Only a new press on an actual button may generate a pointer click there.
  let pressed;
  panel.addEventListener('pointerdown', e => {
    pressed = e.isPrimary && !e.defaultPrevented ? e.target.closest('button, summary') : null;
  });
  workbench.addEventListener('touchend', e => e.preventDefault(), {passive: false});
  panel.addEventListener('click', e => {
    if (e.detail && (!pressed || pressed !== e.target.closest('button, summary'))) {
      e.preventDefault();
      e.stopPropagation();
    }
    pressed = null;
  }, true);
  panel.addEventListener('keydown', e => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
  });
  let stopCraft, stopEvening;
  function stopScene() {
    square.stop();
    river.stop();
    mooring.stop();
    if (scene.visit) scene.frameVisit(null);
    stopCraft?.();
    stopCraft = undefined;
    workbench.remove();
    stopEvening?.();
    stopEvening = undefined;
  }

  function refresh(handingOver = false) {
    const {lantern: light, pennant: flag, phase, colour} = round.day ?? {};
    story.refresh();
    actThree.refresh();
    mooring.place(round.quay);
    const stop = panel.open && here();
    if (stop && invitations[stop.id]) {
      const line = localStory(stop, round.day ?? {phase: 'paper'});
      byId('stop-story').textContent = line;
      if (craft.classList.contains('invitation')) {
        byId('day-text').textContent = line;
        invite(stop);
      }
    }
    painting.clear();
    river.place(round, handingOver);
    square.place(round);
    paintBridge(crossing, round.bridge);
    cat.setVisible(Boolean(round.bridge));
    carried.clear();
    byId('mail-bag').hidden = !round.mail?.carried;
    if (round.mail?.carried) envelope(carried, -20, -14, round.mail.carried);
    document.body.classList.toggle('dusk', phase === 'dusk');
    showDestination();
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
    if (readGlobe(round.story?.globe)) {
      // Spec 677: the player's postcard on Dot's post table, behind her.
      const x = ferry.x + 38, y = ferry.y - 58;
      painting.fillStyle(0x51382e).fillRect(x - 1, y - 1, 20, 15);
      painting.fillStyle(0xfff6db).fillRect(x, y, 18, 13);
      painting.fillStyle({ocean: 0x3d8fbf, arctic: 0xd8eef8, antarctic: 0xf4f7fb, canopy: 0x5c9a4c}[round.story.globe]).fillRect(x + 2, y + 2, 14, 7);
    }
  }

  function here() {
    const {x, y} = scene.hero;
    if (round.marsh && Math.hypot(x - (marsh.x - 31), y - (marsh.y + 17)) < 50) return marsh;
    if (Math.hypot(x - heron.x, y - (heron.y - heron.displayHeight / 2)) < 48) return marsh;
    return content.stops.find(stop => Math.hypot(x - stop.x, y - stop.y) < 40);
  }

  function watchHeron() {
    if (here() !== marsh) return;
    if (scene.flying) {
      if (!scene.travelTo(marsh)) return;
    } else scene.stopWalking();
    river.stop();
    byId('header-buttons').querySelector('details').open = false;
    if (!panel.open) byId('farm').focus({preventScroll: true});
    herons.open();
  }

  // Press and release must agree on the action. Even if the camera carries
  // the player into reach while a finger is down, arrival never opens the pool.
  const approachHeron = () => marsh;
  const approachFrog = () => marsh;
  function hearFrog() {
    open('arrival');
    craft.querySelector('.play-portrait')?.click();
  }
  function marshAt(point) {
    if (scene.flying) return;
    const nearby = !scene.route.length && !scene.keysHeld.size && here() === marsh;
    // The rescued frog and the two marks drawn by hatInMarsh.
    if (round.marsh && Math.abs(point.x - (marsh.x - 31)) <= 40 && Math.abs(point.y - (marsh.y + 17)) <= 22) {
      return nearby ? hearFrog : approachFrog;
    }
    const dx = point.x - heron.x, up = heron.y - point.y;
    if (Math.abs(dx) > Math.max(22, heron.displayWidth / 2) ||
        up < 0 || up > Math.max(44, heron.displayHeight)) return;
    // Leave the space behind the narrow head clear for Wick and the path.
    if (up > 42 && dx > 6) return;
    return nearby ? watchHeron : approachHeron;
  }

  function travel(stop) {
    actThree?.cancelPending?.();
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
    refresh(true);
    mailStrip();
    if (scene.visit) scene.fitCamera();
    playSound(410, 730, .32);
    actions.firstElementChild.focus({preventScroll: true});
  });

  function localStory(stop, day) {
    if (!stop) return 'Choose a place to travel there.';
    if (stop.id === 'farm' && day.phase !== 'paper') {
      if (day.phase === 'dusk') return 'The last boat is coming home.';
      if (day.phase === 'candle') return 'Your paper is ready for the candle.';
      return day.phase === 'hang' ? 'Pip is waiting at the café.' : 'Look for the light at the café.';
    }
    if (stop.id === 'mill' && day.phase === 'hang') return 'Wick waves at the sails. “Mum?”';
    if (stop.id === 'mill' && !['cloth', 'trim'].includes(day.phase)) {
      return round.bridge ? 'Another load! Does that cat ever nap?' : 'Can you get the miller’s cart across?';
    }
    if (stop.id === 'cafe') {
      if (!round.supper) return 'Help Ember share the cloud puffs.';
      const {guests, bites} = round.supper;
      const sum = guests > 1 ? Array(guests).fill(bites).join('\u202f+\u202f') + '\u202f=\u202f' : '';
      return 'Count with Ember! ' + sum + (guests * bites);
    }
    if (stop.id === 'ferry' && isIslandEggHatched(round.story)) return 'Sail to the island. Meet the little dragon in the nest.';
    if (stop.id === 'ferry' && round.egg) return 'Sail to the island. Hum to the egg in its nest.';
    if (stop.id === 'ribbon') {
      return round.ribbons ? 'Play your tune!' : 'Can you fix the magpie’s tune?';
    }
    if (stop.id === 'marsh') {
      // Spec 676: a sign offered at Bramble's tray adds a line after the water text.
      return marshText(round.marsh ? 'Morning ' + round.marsh.morning + ' · Later ' + round.marsh.later : stop.story, round);
    }
    if (stop.id === 'vadoalto') {
      return round.mail?.carried ? 'Another letter? Nuria’s ready to print.' : 'Help Nuria mail her storm sketch.';
    }
    if (stop.id === 'paris' && round.bookmark) {
      return 'Your bookmark is at the ' + {boat: 'boat', windows: 'windows', rail: 'railing'}[round.bookmark] + '.';
    }
    if (stop.id === 'saules' && round.quay) {
      return windowStory(round.quay) + ' ' + stop.story;
    }
    return stop.story;
  }

  const invitations = {
    ferry: [boatsOpen, 'boats-visit'],
    mill: [toMill, 'mill-wait'],
    cafe: [toCounter, 'ember-visit'],
    ribbon: [toCounter, 'bramble-visit'],
    marsh: [toReed, 'frog-visit'],
    vadoalto: [toReed, 'nuria-visit'],
    saules: [toQuay, 'leon-visit'],
    paris: [toBook],
  };
  function invite(stop) {
    if (stop.id === 'paris') {
      const cat = document.createElement('button');
      cat.type = 'button';
      cat.id = 'arrival-cat';
      cat.setAttribute('aria-label', 'Visit the cat');
      mountStall(cat, true);
      const label = document.createElement('span');
      label.textContent = 'Visit the cat';
      cat.append(label);
      cat.addEventListener('click', book.visitCat);
      craft.removeAttribute('aria-hidden');
      craft.replaceChildren(cat);
      return;
    }
    const guest = byId(invitations[stop.id][1]).firstElementChild.cloneNode(true);
    if (stop === ferry) guest.append(stamp(scene, 'fox', '🦊'));
    const picture = stop === landing && round.quay;
    const pair = stop === marsh && round.marsh;
    const meal = stop === cafe && round.supper, row = stop === gate && round.ribbons;
    if (!meal && !row && !pair && !picture) {
      craft.replaceChildren(guest);
      return;
    }
    if (meal) {
      // The invitation shows a single helping, as it does at the counter.
      const helping = guest.querySelector('.helping');
      const puff = helping.firstElementChild;
      const scale = Math.min(1, 2 / meal.bites);
      helping.replaceChildren();
      for (let i = 0; i < meal.bites; i++) {
        const piece = puff.cloneNode(true);
        const x = 130 + (i - (meal.bites - 1) / 2) * 66 * scale;
        piece.setAttribute('transform', 'translate(' + x + ' 143) scale(' + scale + ')');
        helping.append(piece);
      }
    }
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'play-portrait';
    const label = picture ? 'Ring the bell. ' + windowStory(picture) : pair ? 'Play frog calls, morning ' + pair.morning + ', later ' + pair.later : meal
      ? 'Count ' + meal.guests + (meal.guests === 1 ? ' plate' : ' plates') + ' of ' + meal.bites +
        (meal.bites === 1 ? ' puff, ' : ' puffs, ') + (meal.guests * meal.bites) + ' in all'
      : 'Play ' + row.part.join(', ') + (row.repeats === 1 ? ' once' : ' ' + row.repeats + ' times');
    play.setAttribute('aria-label', label);
    play.append(guest);
    play.addEventListener('click', () => {
      if (picture) void mooring.play(play, picture);
      else if (pair) river.listen(play);
      else square.play(stop.id, play);
    });
    craft.removeAttribute('aria-hidden');
    craft.replaceChildren(play);
  }
  function wake(day) {
    const note = day.lantern && day.pennant
      ? '“Good morning! Your ' + day.lantern + ' light and ' + day.pennant + ' flag got me home. I folded you a boat!” — Rabbit'
      : 'Good morning! The last boat made it home.';
    draw('morning', note);
  }

  function draw(view, reaction = '') {
    byId('header-buttons').querySelector('details').open = false;
    stopScene();
    const day = round.day ?? {phase: 'paper'};
    const [destination, instruction, action] = content.steps[day.phase];
    const current = here(), next = places.get(destination);
    const ready = current === next;
    const watching = day.phase === 'dusk' && ready && view !== 'map';
    const dawn = view === 'morning';
    byId('morning-save').hidden = !dawn || !round.trip || farms.temporary;
    const souvenir = ready && day.phase === 'paper' && day.lantern && day.pennant;
    const folded = view !== 'map' && !watching;
    const carrying = day.phase === 'hang' || day.phase === 'fly';
    const visiting = folded && !ready && !reaction && view !== 'made';
    const invitation = visiting && invitations[current.id];
    panel.classList.toggle('detour', visiting && carrying);
    panel.dataset.view = dawn ? 'morning' : watching ? 'evening' : folded ? 'caption' : 'map';
    byId('valley-title').textContent = dawn ? (souvenir ? 'Rabbit’s note' : 'Good morning') :
      watching ? 'The last boat' : folded ? current.name : 'Willowbank Valley';
    repair.hidden = true;
    if (view === 'map') {
      scene.cauldron.repairButton(repair);
      const cue = document.createElement('span');
      cue.id = 'map-next';
      cue.textContent = repair.hidden ? 'Boat · ' + next.name : 'Repairs ↓';
      byId('valley-title').append(cue);
    }
    if (dawn && souvenir) {
      stopCraft = showRegatta(scene, {
        lantern: content.colours[day.lantern], pennant: content.colours[day.pennant],
      }, audio);
    }
    unfold.hidden = !folded && !watching;
    evening.hidden = !watching;
    if (watching) stopEvening = playEvening(evening, day, audio);
    byId('where').textContent = folded ? '' : day.phase === 'dusk' ? 'Evening in Willowbank' : 'Last boat · ' + next.name;
    const kept = view === 'kept';
    byId('day-text').textContent = reaction ||
      (visiting ? localStory(current, day) : dayCue(day, ready, instruction));
    craft.setAttribute('aria-hidden', 'true');
    craft.className = day.phase;
    craft.style.setProperty('--paper', content.colours[day.colour] ?? '#ffe1aa');
    craft.replaceChildren();
    // A freshly lit lantern and a greeting still belong to the place
    // where they happened, even when the next task has moved elsewhere.
    let illustrated = (folded || ready) && !visiting ? day.phase : null;
    if (reaction) illustrated = {cafe: 'lit', ferry: 'raised'}[current.id];
    if (kept) illustrated = day.phase === 'cloth' ? 'lit' : 'raised';
    if (illustrated && illustrated !== 'dusk') {
      const colour = illustrated === 'lit' ? day.lantern : illustrated === 'raised' ? day.pennant : day.colour;
      craft.className = 'workbench';
      craft.append(workbench);
      stopCraft = showHandwork(scene, panel, workbench, {
        phase: illustrated, color: content.colours[colour] ?? null, ready: ready && !reaction,
      }, index => make(action ? undefined : Object.keys(content.colours)[index]));
    } else if (invitation) {
      craft.className = 'invitation';
      invite(current);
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
      return control;
    }

    function make(colour, keep) {
      if (!panel.open || (round.day && round.day !== day)) return;
      const changed = advanceDay(round.day, keep ?? day.phase, colour);
      if (!changed) return;
      round.day = changed;
      if (day.phase === 'dusk' && round.trip) round.trip = {...round.trip, morning: true};
      farms.changed();
      lead();
      refresh();
      playSound(620);
      if (keep) {
        draw('kept', keep === 'keep-lantern' ?
          'Pip smiles. “Your ' + day.lantern + ' light is still shining!”' :
          'Dot waves. “Your ' + day.pennant + ' pennant is still flying!”');
        return;
      }
      const replies = {
        hang: 'Pip grins. “I can see the ' + day.colour + ' light from the bridge!”',
        fly: 'Dot points. “The ' + day.colour + ' flag is flying! Look, a boat!”',
      };
      if (day.phase === 'dusk') wake(changed);
      else draw('made', replies[day.phase]);
    }
    if (invitation) actions.append(invitation[0]);
    if (invitation && current === marsh) actions.append(toHeron);
    if ((visiting && !carrying) || (reaction && day.phase === 'paper')) {
      if (!invitation) button('Keep walking', () => panel.close());
    } else if (!ready) button(day.phase === 'dusk' ? 'Watch the boat' : 'Go to ' + next.name, () => travel(next));
    else if (day.phase === 'dusk' && !watching) button('Watch the boat', () => draw('arrival'));
    else if (action) button(action, () => make());
    else {
      const lamp = day.phase === 'paper';
      const item = lamp ? 'lantern' : 'pennant';
      const placed = day[item];
      if (placed) {
        const keep = button('Keep the ' + placed + ' ' + item, () => make(undefined, 'keep-' + item));
        keep.className = 'use-again';
        const icon = byId(lamp ? 'river-shine' : 'river-wave').querySelector('svg').cloneNode(true);
        icon.style.setProperty(lamp ? '--lamp' : '--flag', content.colours[placed]);
        keep.prepend(icon);
      }
      for (const colour of Object.keys(content.colours)) {
        button(colour[0].toUpperCase() + colour.slice(1), () => make(colour), colour);
      }
    }
    const leaving = {hang: 'farm', cloth: 'cafe', fly: 'mill', dusk: 'ferry'};
    const settingOut = kept || (current && current.id === leaving[day.phase] && (view === 'made' || carrying));
    if (!scene.flying && folded && settingOut) {
      const walk = button(day.phase === 'dusk' ? 'Walk home' : 'Walk with Wick', () => {
        panel.close();
        moth.walk();
      });
      walk.className = 'walk-with-wick';
      moth.portrait(walk);
      if (day.phase === 'hang') actions.prepend(walk);
    }
    if (souvenir && !dawn) button('Read Rabbit’s note', () => wake(day));
    if (farms.temporary && (watching || dawn)) {
      const offer = button('Keep this farm', () => {
        offer.focus({preventScroll: true});
        farms.keepHere(() => {
          offer.remove();
          actions.firstElementChild.focus();
        });
      });
      offer.className = 'keep-day';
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
    story.entrance(folded ? current.id : null,
      !watching && !dawn && (!folded || current.id === 'farm' || current === cafe));
    toBook.hidden = current?.id !== 'paris';
    byId('a5-open').hidden = !folded || current?.id !== 'paris';
    toQuay.hidden = current !== landing;
    toLantern.hidden = current !== landing;
    toHeron.hidden = current !== marsh;
    toReed.hidden = !['marsh', 'vadoalto'].includes(current?.id);
    toReed.textContent = current === marsh ? 'Find the hat' : 'Pack a parcel';
    byId('stop-story').textContent = localStory(current, day);
    toMill.hidden = current?.id !== 'mill';
    byId('seed-owl-open').hidden = current?.id !== 'farm';
    byId('knocks-open').hidden = current?.id !== 'farm';
    byId('debug-open').hidden = current?.id !== 'farm';
    ford.enter.hidden = current !== gate;
    byId('ribbon-box-open').hidden = current?.id !== 'ribbon';
    byId('globe-open').hidden = current?.id !== 'ferry';
    byId('wind-open').hidden = current?.id !== 'ferry';
    const neighbour = neighbours[current?.id];
    talk.hidden = !neighbour;
    talk.textContent = neighbour ? 'Talk to ' + neighbour : '';
    byId('jug-open').hidden = current?.id !== 'farm';
    byId('garden-open').hidden = current?.id !== 'farm';
    byId('loft-open').hidden = current !== cafe;
    byId('market-open').hidden = current !== cafe;
    boatsOpen.hidden = current !== ferry;
    handback();
    for (const [code, place] of Object.entries(townDoors)) {
      byId('a4-open-' + code).hidden = !folded || current?.id !== place;
    }
    byId('act3-seeds-open').hidden = !folded || current !== marsh;
    byId('act3-route-open').hidden = !folded || current !== gate;
    byId('act3-letters-open').hidden = !folded || !['saules', 'vadoalto'].includes(current?.id);
    toCounter.hidden = !['cafe', 'ribbon'].includes(current?.id);
    toCounter.textContent = current?.id === 'cafe' ? 'Serve Ember' : 'Tie ribbons';
    films.offer(current?.id);
    visit.hidden = !current;
    if (current) visit.textContent = 'Visit ' + current.room + ' online';
    if (folded) {
      // The mail strip takes up an extra row, even on a detour.
      const making = craft.classList.contains('workbench');
      const extra = making || round.mail?.carried;
      const foot = {cafe: 65, ribbon: 54, ferry: 19, marsh: 49, vadoalto: 32,
        mill: extra ? 42 : 0}[current.id] ?? (extra ? 12 : 0);
      const above = current === ferry ? 92 : 72;
      if (current === landing) scene.frameVisit(current, panel, 134, 74);
      else if (foot) scene.frameVisit(current, panel, foot, making ? above : 0);
    }
    panel.scrollTop = 0;
    if (panel.open) focusPlay();
  }

  const repair = byId('repair-walk');
  repair.addEventListener('click', () => {
    const target = scene.cauldron.guideTarget(scene.hero);
    if (!target || repair.hidden || panel.dataset.view !== 'map') return;
    panel.close();
    scene.followArrow(target);
  });

  function focusPlay() {
    if (panel.dataset.view === 'map') {
      const [next] = content.steps[round.day?.phase ?? 'paper'];
      const focus = repair.hidden ? places.get(next) : here() ?? places.get('farm');
      buttons.get(focus).focus({preventScroll: true});
      return;
    }
    const first = byId('river-controls').hidden ? actions.firstElementChild : byId('river-shine');
    first.focus({preventScroll: true});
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
    const offset = {mill: [-82, -34, 133], ribbon: [-48, -20, 78],
      vadoalto: [-66, -15, 104], saules: [-57, -17, 93]}[stop.id];
    if (offset) landmark(scene, frame, stop.x + offset[0], stop.y + offset[1], offset[2], stop.icon);
  }
  visit.addEventListener('click', () => {
    const stop = here();
    if (!stop) return;
    panel.close();
    library.show(stop);
  });
  unfold.addEventListener('click', () => {
    actThree.cancelPending?.();
    draw('map');
  });
  panel.addEventListener('close', () => {
    actThree.cancelPending?.();
    if (panel.open) return;
    films.close();
    stopScene();
    if (!document.querySelector('dialog[open]') && document.activeElement !== byId('wick-go') &&
        document.activeElement !== byId('farm-action')) map.focus({preventScroll: true});
  });
  function reset() {
    films.close();
    mill.close();
    birthday.close();
    counter.close();
    reed.close();
    if (dialogue.openState) dialogue.close({returnFocus: false});
    owl.close();
    ford.close();
    ribbonBox.close();
    globe.close();
    jug.close();
    garden.close();
    ending.close();
    loft.close();
    market.close();
    actSix.reset();
    actFive.reset();
    actFour.reset();
    actThree.reset();
    story.close();
    herons.close();
    book.close();
    byId('workshop')?.close();
    quay.close();
    stopScene();
    if (panel.open) panel.close();
  }
  window.addEventListener('pagehide', () => {
    round.spareVisit = undefined;
    handback();
    reset();
  });
  let lastStop;
  function nearby() {
    const stop = here();
    moth.update(stop);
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
    if (scene.visit) scene.fitCamera();
    focusPlay();
    panel.scrollTop = 0;
  }
  // A touch in WebKit can leave focus on the outer dialog. Give the
  // nested activity a stable button to return to, including after replay.
  panel.addEventListener('click', event => {
    if (event.target.closest('#jug-open, #garden-open, #loft-open, #market-open, #debug-open, #wind-open, #knocks-open')) actThree.cancelPending?.();
    event.target.closest('.local-toy')?.focus({preventScroll: true});
  }, true);
  byId('short-watch').addEventListener('click', () => {
    actThree.cancelPending?.();
    square.stop();
    films.watch(here()?.id);
  });
  toMill.addEventListener('click', () => { actThree.cancelPending?.(); if (here()?.id === 'mill') void mill.open(); });
  toBook.addEventListener('click', () => { actThree.cancelPending?.(); if (here()?.id === 'paris') void book.open(); });
  toLantern.addEventListener('click', () => {
    if (here() !== landing || toLantern.hidden || !panel.open) return;
    actThree.cancelPending?.();
    mooring.stop();
    openWorkshop(toLantern, 'Wick’s lantern', mountLantern, farms, audio);
  });
  toQuay.addEventListener('click', () => {
    actThree.cancelPending?.();
    mooring.stop();
    if (here() === landing) void quay.open();
  });
  toHeron.addEventListener('click', () => { actThree.cancelPending?.(); watchHeron(); });
  toReed.addEventListener('click', () => {
    actThree.cancelPending?.();
    river.stop();
    const id = here()?.id;
    if (id === 'marsh' || id === 'vadoalto') void reed.open(id);
  });
  toCounter.addEventListener('click', () => {
    actThree.cancelPending?.();
    square.stop();
    const id = here()?.id;
    if (id === 'cafe' || id === 'ribbon') void counter.open(id);
  });
  near.addEventListener('click', () => { if (here()) open('arrival'); });
  map.hidden = false;
  map.addEventListener('click', () => {
    actThree.cancelPending?.();
    open(round.day?.phase === 'dusk' && here()?.id === 'farm' ? 'arrival' : 'map');
  });
  function startPaper() {
    if (scene.travelTo(places.get('farm'))) open('arrival');
  }
  lead(round.potion);
  refresh();
  return {
    jug, nearby, startPaper, moth, herons, marshAt, stopCalls: river.stopCalls,
    refresh() { reset(); lead(round.potion); refresh(); },
    get open() { return panel.open || owl.active() || ribbonBox.active() || globe.active() || chat.open || jug.active || story.active() || herons.active || actThree.active() || actFour.active() || actFive.active() || actSix.active(); },
  };
}
