import {deliveryRoute} from './walk-core.mjs';
import {drawWick} from './wick.mjs';

const byId = id => document.getElementById(id);
const notes = [
  ['Wick is above your hat.', 880],
  ['Wick is beside your boots.', 523.25],
  ['Wick’s on your hat. Room for two!', 659.25],
];
const names = {farm: 'farm', cafe: 'café', mill: 'mill', ferry: 'ferry'};

// Wick travels in the same scene as the hat, even while the camera turns.
// One small sheet holds a wingbeat, a blink and an upside-down landing.
function makeWick(scene) {
  const texture = scene.textures.createCanvas('wick', 96 * 6, 96);
  const brush = texture.getContext();
  for (let i = 0; i < 6; i++) texture.add(i, 0, i * 96, 0, 96, 96);
  const light = scene.add.graphics().setDepth(1.85).setVisible(false);
  const wings = scene.add.image(0, 0, 'wick', 0).setDepth(1.9).setVisible(false).setScale(.41);
  let tint, ringing, startX, startY;
  function paint(colour) {
    if (colour === tint) return;
    tint = colour;
    brush.clearRect(0, 0, 576, 96);
    for (const [index, flap] of [1, .75, .34, 0, 1, .84].entries()) {
      brush.save();
      brush.translate(index * 96, 0);
      drawWick(brush, colour, flap, index === 4, index === 5);
      brush.restore();
    }
    texture.refresh();
  }
  function ring() {
    ringing = scene.time.now;
    startX = wings.visible ? wings.x - scene.hero.x : 0;
    startY = wings.visible ? wings.y - scene.hero.y : -65;
  }
  function hide() {
    ringing = undefined;
    wings.setVisible(false);
    light.setVisible(false);
  }
  function show(pose) {
    const {hero, still, time} = scene;
    const t = still.matches ? 0 : time.now;
    const flip = pose === 2;
    const hat = 64 + (scene.flying ? 12 : 0);
    const up = pose === 0, low = pose === 1;
    const side = hero.x < 80 ? 1 : hero.x > scene.farm.width * scene.farm.size - 80 ? -1 : hero.scaleX;
    const x = flip ? 1 : (up ? 0 : low ? 42 : 62) * side;
    const y = flip ? -hat - 15 : up ? -hat - 33 : low ? -6 : -hat + 8;
    const p = still.matches || ringing === undefined ? 1 : Math.min(1, (t - ringing) / 550);
    if (p >= 1) ringing = undefined;
    const arc = Math.sin(p * Math.PI);
    const px = p === 1 ? x : startX + (x - startX) * p + 23 * arc;
    const py = (p === 1 ? y : startY + (y - startY) * p - 29 * arc) +
      (flip ? 0 : Math.sin(t / 205) * (low ? 1.6 : 3.5));
    const beat = [0, 1, 2, 3, 2, 1][Math.floor(t / 62) % 6];
    const frame = flip ? 5 : t % 4100 > 3980 ? 4 : beat;
    wings.setVisible(true).setPosition(hero.x + px, hero.y + py).setRotation(flip ? Math.PI * p : arc * .3);
    if (wings.frame.name !== frame) wings.setFrame(frame);
    light.setVisible(true).setPosition(wings.x, wings.y).clear();
    light.fillStyle(0xffe774, .18).fillCircle(0, 0, 26);
    light.fillStyle(0xfffeb5, .36).fillCircle(0, 0, 18);
    if (p < 1) light.lineStyle(3, 0xffffc2, 1 - p).strokeCircle(-px, -35 - py, 18 + 57 * p);
    for (let i = 0; i < 3; i++) {
      const a = 2.1 * i + t / 1260, r = 24 + 6 * Math.sin(3 * a);
      const sx = Math.cos(a) * r, sy = Math.sin(a) * r * .72;
      light.fillStyle(0xfff8b5).fillRect(sx - 1, sy - 3, 2, 6).fillRect(sx - 3, sy - 1, 6, 2);
    }
  }
  return {paint, show, hide, ring};
}

export function attachMoth(scene, audio, here, open, showDestination) {
  const go = byId('wick-go'), toggle = byId('wick-toggle'), bell = byId('wick-bell');
  const answer = byId('wick-answer'), label = go.querySelector('span');
  const wick = makeWick(scene);
  const help = byId('header-buttons').querySelector('details');
  help.addEventListener('toggle', () => { if (help.open && leading) interrupt(); });
  let target, colour, route, leading = false, pose = -1, stopNote;
  const walking = () => route && scene.route === route && route.length;
  function interrupt() {
    if (walking()) scene.route = [];
    route = undefined;
    if (pose !== -1) stopNote?.();
    if (answer.textContent) answer.textContent = '';
    pose = -1;
    wick.hide();
  }
  function portrait(button) {
    const icon = button.querySelector('canvas') ?? document.createElement('canvas');
    icon.width = icon.height = 96;
    icon.setAttribute('aria-hidden', 'true');
    drawWick(icon.getContext('2d'), colour);
    if (!icon.parentElement) button.prepend(icon);
  }
  function select(useMoth) {
    if (scene.route.at(-1)?.guide) scene.stopWalking();
    interrupt();
    leading = Boolean(useMoth && target);
    if (leading) audio.stopHearing();
    showDestination();
    byId('guide').classList.toggle('lit-path', leading);
    scene.fitCamera();
    toggle.hidden = !target;
    toggle.textContent = leading ? 'Repairs' : 'Wick';
    go.hidden = bell.hidden = !leading;
    if (leading) update(here());
  }
  function guide(stop, paper, repairs) {
    target = stop;
    colour = paper ?? '#ffb836';
    if (target) {
      portrait(go);
      wick.paint(colour);
    }
    select(!repairs);
  }
  function update(stop) {
    if (!leading) return;
    const name = names[target.id];
    const text = walking() ? 'Stop' : stop === target ? 'Open ' + name :
      scene.flying ? 'Map to ' + name : 'Walk to ' + name;
    if (label.textContent !== text) label.textContent = text;
    if (scene.cauldron?.modalOpen() || document.hidden || help.open) return;
    wick.show(pose);
  }
  function walk() {
    help.open = false;
    scene.stopWalking();
    select(true);
    route = deliveryRoute(scene.farm, scene.hero, target, here()?.id);
    if (!route) {
      // From the island the ordinary map still offers the exact trip.
      open('map');
      return;
    }
    scene.route = route;
    update(here());
    go.focus({preventScroll: true});
  }
  toggle.addEventListener('click', () => select(!leading));
  // Holding Stop through arrival must not open the destination.
  let pressed;
  go.addEventListener('pointerdown', () => { pressed = label.textContent; });
  go.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.repeat) e.preventDefault();
    else pressed = label.textContent;
  });
  go.addEventListener('click', () => {
    const previous = pressed;
    pressed = null;
    if (!leading || (previous && previous !== label.textContent)) return;
    if (walking() || label.textContent === 'Stop') scene.stopWalking();
    else if (here() === target) open('arrival');
    else if (scene.flying) open('map');
    else walk();
  });
  bell.addEventListener('click', () => {
    if (!leading) return;
    help.open = false;
    pose = (pose + 1) % notes.length;
    const [line, tone] = notes[pose];
    answer.textContent = line;
    stopNote?.();
    stopNote = audio.playSound(tone, tone * 1.01, .53, 'pluck');
    wick.ring();
  });
  return {guide, portrait, update, walk, interrupt, repairs: () => select(false), get leading() { return leading; }};
}
