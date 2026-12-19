import Phaser from './vendor/phaser.esm.min.js';
import {paintLandscape} from './landscape.mjs';
import {hasArt, paintObstacles, paintedHero} from './paint.mjs';
import {attachCauldron} from './cauldron.mjs';
import {canStand, farmFromTiled, flightPoint, landingPoint, routeTo, walkBy} from './walk-core.mjs';

const gameHost = document.querySelector('#game');
const loadPanel = document.querySelector('#load-panel');
const thumbstick = document.querySelector('#thumbstick');
const knob = document.querySelector('#knob');
const walkMessage = document.querySelector('#walk-message');
const guideBar = document.querySelector('#guide');
const controls = document.querySelector('#header-buttons');
// The captions let ground taps through, but they cover anything beneath them.
const captions = document.querySelectorAll('#guide, #visit-line, #bag-bits, #field-actions p');
function covered(e) {
  for (const el of captions) {
    const r = el.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom) return true;
  }
  return false;
}
const arrowKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const WALK_SPEED = 245;
const THUMB_REACH = 23;
// The canvas draws at the screen's own pixel density so shapes and labels stay
// sharp on Retina screens; the camera zoom keeps world sizes in CSS pixels.
// A software renderer (no graphics chip) can't fill that many pixels, so it
// stays at one canvas pixel per CSS pixel.
const softwareRenderer = (() => {
  try {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !gl || /swiftshader|llvmpipe|software/i.test(name);
  } catch {
    return true;
  }
})();
const density = () => softwareRenderer ? 1 : Math.min(2, Math.max(1, window.devicePixelRatio || 1));
// Large screens show the world a little closer, so the hero isn't tiny.
const closeness = (width, height) => Math.min(1.4, Math.max(1, Math.min(width, height) / 560));

function failToLoad() {
  document.querySelector('#load-message').textContent = 'The path didn’t open.';
  document.querySelector('#retry').hidden = false;
}

function drawHero(scene, x, y) {
  const drawing = scene.add.graphics();
  drawing.fillStyle(0x5b6855, .45).fillEllipse(0, 0, 34, 13);
  drawing.fillStyle(0x4c3a47).fillRoundedRect(-10, -12, 8, 12, 3).fillRoundedRect(3, -12, 8, 12, 3);
  drawing.fillStyle(0x735393).fillRoundedRect(-14, -35, 28, 29, 9);
  drawing.fillStyle(0xb68ac2).fillRoundedRect(-11, -32, 22, 18, 6);
  drawing.fillStyle(0x6c4942).fillCircle(0, -38, 12).fillCircle(-10, -32, 5);
  drawing.fillStyle(0xffd2a7).fillEllipse(3, -38, 17, 16);
  drawing.fillStyle(0x3f303d).fillCircle(7, -39, 1.5);
  drawing.fillStyle(0xe8b95c).fillRoundedRect(-12, -52, 24, 9, 4).fillRoundedRect(-16, -47, 33, 5, 2);
  drawing.fillStyle(0xf9e3a2).fillCircle(-6, -48, 3);
  drawing.fillStyle(0xf7dd89).fillCircle(2, -25, 3);
  const brim = scene.add.container(0, -47);
  const group = scene.add.container(x, y, [drawing, brim]);
  group.brim = brim;
  return group;
}

class FarmScene extends Phaser.Scene {
  preload() {
    this.load.tilemapTiledJSON('farm', './maps/farm.json');
    this.load.atlas('willowbank', './art/willowbank.png', './art/willowbank.json');
    this.load.atlas('flight', './art/flight.png', './art/flight.json');
    this.load.atlas('repairs', './art/repairs.png', './art/repairs.json');
    this.load.atlas('scenery', './art/scenery.png', './art/scenery.json');
    this.load.spritesheet('hero-walk', './art/hero-walk.png', {frameWidth: 96, frameHeight: 144});
    this.load.spritesheet('townsfolk', './art/townsfolk.png', {frameWidth: 96, frameHeight: 144});
    this.load.image('farm-tiles', './maps/farm-tiles.png');
  }

  create() {
    try {
      const farmData = this.cache.tilemap.get('farm')?.data;
      if (!farmData || !this.textures.exists('farm-tiles')) throw new Error('Missing farm asset.');
      this.farm = farmFromTiled(farmData);
      const farmTiles = this.make.tilemap({key: 'farm'});
      const tileset = farmTiles.addTilesetImage('Farm', 'farm-tiles');
      this.still = window.matchMedia('(prefers-reduced-motion: reduce)');
      farmTiles.createLayer('Ground', tileset).setDepth(-3);
      try {
        this.glints = paintLandscape(this, farmData);
      } catch {
        // The tiled ground remains playable if a canvas allocation fails.
      }
      if (hasArt(this, 'farmhouse')) paintObstacles(this, farmData);
      else farmTiles.createLayer('Obstacles', tileset).setDepth(-1);
      this.target = this.add.graphics();
      this.paws = this.add.graphics().setDepth(.1).setVisible(false);
      // The guide arrow, drawn once pointing down; drawPointer moves and turns it.
      const tip = [[-5,-14],[5,-14],[5,-3],[13,-3],[0,14],[-13,-3],[-5,-3]].map(([x, y]) => ({x, y}));
      this.pointer = this.add.graphics().setDepth(3).setVisible(false)
        .lineStyle(4, 0x573620).strokePoints(tip, true).fillStyle(0xffce4e).fillPoints(tip, true)
        .fillStyle(0xfff2aa).fillTriangle(-10, -2, 0, -2, 0, 11).fillRect(-4, -13, 4, 11);
      const draw = hasArt(this, 'hero') ? paintedHero : drawHero;
      this.hero = draw(this, this.farm.spawn.x, this.farm.spawn.y).setDepth(.5);
      const camera = this.cameras.main;
      camera.setBackgroundColor('#94b873');
      // The northern treeline frames the path. Only the camera can see past it.
      camera.setBounds(0, -220, farmTiles.widthInPixels, farmTiles.heightInPixels + 220);
      camera.startFollow(this.hero, true);
      this.fitCamera();
      this.route = [];
      this.keysHeld = new Set();
      this.stick = {x: 0, y: 0};
      this.gesture = null;
      this.flying = false;
      this.cauldron = attachCauldron(this);
      // Follow updates the view just before rendering. After rotation the
      // previous view can land the arrow on the nearby-place button.
      camera.on(Phaser.Cameras.Scene2D.Events.FOLLOW_UPDATE, () => {
        this.drawPointer(this.route.at(-1)?.guide ?? this.cauldron.guideTarget(this.hero), this.time.now);
      });
      this.bindWalking();
      loadPanel.hidden = true;
      gameHost.dataset.ready = 'true';
    } catch {
      failToLoad();
    }
  }

  bindWalking() {
    const canvas = this.game.canvas;
    for (const element of [thumbstick, canvas]) {
      element.addEventListener('pointerdown', e => this.press(e, element));
      element.addEventListener('pointermove', e => this.drag(e));
      element.addEventListener('pointerup', e => this.release(e, true));
      element.addEventListener('pointercancel', e => this.release(e, false));
      element.addEventListener('lostpointercapture', e => this.release(e, false));
    }
    window.addEventListener('keydown', e => {
      if (!arrowKeys.has(e.key) || e.altKey || e.ctrlKey || e.metaKey || this.cauldron.modalOpen()) return;
      e.preventDefault();
      if (e.repeat && !this.keysHeld.has(e.key)) return;
      this.route = [];
      this.clearTarget();
      if (this.gesture?.direct || this.gesture?.guide) this.gesture.dragged = true;
      this.keysHeld.add(e.key);
    });
    window.addEventListener('keyup', e => this.keysHeld.delete(e.key));
    const reset = () => this.stopWalking();
    // A new press can interrupt a guided walk or a directed pickup.
    window.addEventListener('pointerdown', () => {
      if (this.route.at(-1)?.pickup || this.route.at(-1)?.guide) reset();
      // A second contact turns a pending map tap into a gesture, even
      // when only the second finger moves.
      if (this.gesture?.element === canvas) this.gesture.dragged = true;
    }, true);
    // Safari can start a native gesture across two different controls.
    // Leave reading panels alone and always allow a way back out of zoom.
    const viewport = window.visualViewport;
    if (viewport) {
      let scale = viewport.scale;
      document.body.classList.toggle('walking-zoomed', scale > 1);
      viewport.addEventListener('resize', () => {
        if (scale === viewport.scale) return;
        scale = viewport.scale;
        document.body.classList.toggle('walking-zoomed', scale > 1);
        this.cancelPress();
      });
    }
    document.addEventListener('gesturestart', e => {
      if (viewport?.scale > 1 || !e.target.closest?.('#game, footer, #header-buttons > button, #guide button, #visit-keep')) return;
      e.preventDefault();
      if (this.gesture?.element === canvas) this.gesture.dragged = true;
    }, {passive: false});
    controls.querySelector('details').addEventListener('toggle', e => {
      if (e.target.open && (this.route.at(-1)?.pickup || this.route.at(-1)?.guide)) reset();
    });
    window.addEventListener('blur', reset);
    document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
    if (screen.orientation) screen.orientation.addEventListener('change', reset);
    else window.addEventListener('orientationchange', reset);
    let {width, height} = this.scale.gameSize;
    this.scale.on(Phaser.Scale.Events.RESIZE, size => {
      this.fitCamera();
      if (width === size.width && height === size.height) return;
      width = size.width;
      height = size.height;
      reset();
    });
  }

  // Reserve room below the landmark for anything left by the player.
  // The caption can change height after a delivery without a screen rotation.
  frameVisit(place, panel, below, above) {
    this.visit = place && {place, panel, below, above};
    this.fitCamera();
  }

  fitCamera() {
    const ratio = density();
    const {width, height} = this.scale.gameSize;
    const camera = this.cameras.main;
    const w = width / ratio, h = height / ratio;
    let zoom = closeness(w, h);
    // A little extra room on the left keeps the pot beside the stick.
    const short = w > h && h <= 480;
    let x = short ? Math.min(36, Math.max(0, (608 - w) / 3)) : 0;
    let y = short ? 10 : 0;
    // Leave space above the hat for Wick on the shortest paths.
    if (short && guideBar.classList.contains('lit-path')) y = Math.max(y, 198 - h / 2);
    if (this.visit?.panel.open) {
      const {place, panel, below, above} = this.visit;
      const bottom = panel.getBoundingClientRect().top - gameHost.getBoundingClientRect().top;
      // Keep the traveller and the hull or craft in view above the caption,
      // including with mail. Restore walking scale on close.
      if (above) zoom = Math.min(zoom, Math.max(.56, bottom / (above + below)));
      x = Math.max(x, 145 - w / (2 * zoom) + this.hero.x - place.x);
      const needed = Math.max(9, place.y + below - this.hero.y);
      y = Math.min(y, (bottom - h / 2) / zoom - needed);
    }
    camera.setZoom(ratio * zoom);
    camera.setFollowOffset(x, y);
  }

  drawPointer(point, time) {
    const arrow = this.pointer;
    // Hide the arrow once its target is in reach, where the action button takes over.
    if (!point || this.cauldron.modalOpen() || this.cauldron.actionable(point)) {
      arrow.setVisible(false);
      return;
    }
    arrow.setVisible(true);
    const view = this.cameras.main.worldView;
    const canvas = this.game.canvas.getBoundingClientRect();
    const unit = view.height / Math.max(1, canvas.height);
    const hint = guideBar.getBoundingClientRect(), buttons = controls.getBoundingClientRect();
    const above = Math.max(hint.bottom, buttons.bottom);
    const below = thumbstick.parentElement.getBoundingClientRect().top;
    const top = view.y + (above - canvas.top) * unit + 21;
    const bottom = view.y + (below - canvas.top) * unit - 21;
    const left = view.x + 24, right = view.right - 24;
    // An edge arrow can land on a shell at the ferry, or on a shop
    // door in town. Leave the picture tappable and aim from beside it.
    const wand = document.getElementById('whale-wand').getBoundingClientRect();
    const room = (x, y) => {
      if (wand.width && x < view.x + (wand.right - canvas.left + 22) * unit &&
          y > view.y + (wand.top - canvas.top - 22) * unit) return false;
      const r = 14 * unit;
      return [[0, 0], [-r, 0], [r, 0], [0, -r], [0, r]].every(([a, b]) => {
        const p = {x: x + a, y: y + b};
        return !this.cauldron.directAt(p) && !this.cauldron.actorAt(p);
      });
    };
    const bounce = this.still.matches ? 0 : Math.abs(Math.sin(time / 260)) * 5;
    if (point.x >= left && point.x <= right && point.y > view.y && point.y < view.bottom + 12) {
      // Prefer the space above the actor. Point up from below a high flower
      // rather than sending the traveller to the middle of the guide bar.
      const between = point.x > view.x + (hint.right - canvas.left) * unit + 21 &&
        point.x < view.x + (buttons.left - canvas.left) * unit - 21;
      const clear = between ? view.y + 22 : top;
      const y = point.y - (point.item ? 51 : 70);
      if (y - 5 >= clear && y <= bottom && room(point.x, y)) {
        arrow.setPosition(point.x, y - bounce).setRotation(0);
        return;
      }
      if (point.y + 27 >= clear && point.y + 32 <= bottom && room(point.x, point.y + 31)) {
        arrow.setPosition(point.x, point.y + 27 + bounce).setRotation(Math.PI);
        return;
      }
      const side = point.x < this.hero.x ? -1 : 1;
      const x = point.x + side * (44 + bounce);
      if (point.y - 18 >= top && point.y - 18 <= bottom && x >= left && x <= right && room(x, point.y - 18)) {
        arrow.setPosition(x, point.y - 18).setRotation(side * Math.PI / 2);
        return;
      }
    }
    // Aim along a ray from the middle of the clear strip to the actual
    // target. Leave room for the action and the longest visible message.
    const cx = (left + right) / 2, cy = (top + bottom) / 2;
    const angle = Math.atan2(point.y - 16 - cy, point.x - cx);
    const reach = Math.min(Math.abs((right - left) / 2 / Math.cos(angle)),
      Math.abs(Math.max(1, bottom - top) / 2 / Math.sin(angle)));
    let x = cx + Math.cos(angle) * reach, y = cy + Math.sin(angle) * reach;
    if (!room(x, y)) {
      const step = 48 * unit;
      const moves = [[0, -1], [0, 1], [-1, 0], [1, 0], [-2, 0], [2, 0], [0, -2], [0, 2]];
      for (const [dx, dy] of moves) {
        const a = x + dx * step, b = y + dy * step;
        if (a >= left && a <= right && b >= top && b <= bottom && room(a, b)) {
          x = a;
          y = b;
          break;
        }
      }
    }
    arrow.setPosition(x, y).setRotation(Math.atan2(point.y - 16 - y, point.x - x) - Math.PI / 2);
  }

  // Plant the paws on the path in world space, so a corner stays put
  // as we round it. Leave gaps at both the traveller and the target.
  drawPaws() {
    const paws = this.paws;
    if (!this.route.at(-1)?.guide) {
      if (paws.visible) paws.clear().setVisible(false);
      return;
    }
    paws.clear().setVisible(true);
    let previous = this.hero;
    for (const p of this.route.slice(0, 7)) {
      const dx = p.x - previous.x, dy = p.y - previous.y;
      const length = Math.hypot(dx, dy);
      previous = p;
      if (length < 1) continue;
      const ux = dx / length, uy = dy / length;
      const first = Math.max(0, Math.floor((length - 300) / 24));
      for (let d = first * 24 + 12; d < length; d += 24) {
        const side = d % 48 === 12 ? 4 : -4;
        const x = p.x - ux * d - uy * side, y = p.y - uy * d + ux * side;
        if (Math.hypot(x - this.hero.x, y - this.hero.y) < 20 || (p.guide && d < 28)) continue;
        paws.fillStyle(0x5d361b, .82).fillCircle(x, y, 5);
        paws.fillStyle(0xffd34e).fillCircle(x, y, 3.5);
        for (const toe of [-1, 0, 1]) {
          const a = x + (7 - Math.abs(toe)) * ux - uy * toe * 4;
          const b = y + (7 - Math.abs(toe)) * uy + ux * toe * 4;
          paws.fillStyle(0x5d361b).fillCircle(a, b, 2.45);
          paws.fillStyle(0xffef99).fillCircle(a, b, 1.55);
        }
      }
    }
  }

  followArrow(actor) {
    if (this.cauldron.modalOpen() || actor !== this.cauldron.guideTarget(this.hero)) return;
    this.stopWalking();
    if (this.cauldron.actionable(actor)) {
      document.getElementById('farm-action').focus({preventScroll: true});
      return;
    }
    const route = this.flying ? [flightPoint(this.farm, actor)] : routeTo(this.farm, this.hero, actor);
    if (route === null) {
      walkMessage.textContent = 'Across the water! Take the ferry.';
      return;
    }
    // A shared open tile can still have another action closer to our feet.
    if (!route.length) route.push({x: actor.x, y: actor.y});
    // Follow to the ordinary action button. Never set the pickup flag.
    this.route = route;
    route.at(-1).guide = actor;
  }

  arrowAt(point, direct) {
    if (!this.pointer.visible || direct) return;
    const unit = this.cameras.main.worldView.height / this.game.canvas.getBoundingClientRect().height;
    if (Math.abs(point.x - this.pointer.x) > 22 * unit || Math.abs(point.y - this.pointer.y) > 22 * unit) return;
    if (this.cauldron.actorAt(point)) return;
    return this.cauldron.guideTarget(this.hero);
  }

  point(e) {
    const rect = this.game.canvas.getBoundingClientRect();
    const {width,height} = this.scale.gameSize;
    return this.cameras.main.getWorldPoint((e.clientX - rect.left) * width / rect.width,
      (e.clientY - rect.top) * height / rect.height);
  }

  press(e, element) {
    if (e.button !== 0 || (!e.isPrimary && element !== thumbstick)) return;
    const previous = this.gesture;
    if (previous) {
      const stillHeld = previous.id !== e.pointerId && previous.element.hasPointerCapture(previous.id);
      if (stillHeld && (previous.element === thumbstick || element !== thumbstick)) return;
      this.cancelPress();
    }
    this.gesture = {id: e.pointerId, element, x: e.clientX, y: e.clientY, dragged: false};
    if (element !== thumbstick && e.isPrimary && !covered(e)) {
      const point = this.point(e);
      this.gesture.direct = this.cauldron.directAt(point);
      this.gesture.guide = this.arrowAt(point, this.gesture.direct);
    }
    element.setPointerCapture(e.pointerId);
    if (element === thumbstick) {
      this.route = [];
      this.clearTarget();
      this.drag(e);
    }
  }

  drag(e) {
    const gesture = this.gesture;
    if (gesture?.id !== e.pointerId) return;
    if (gesture.element !== thumbstick) {
      if (Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) > 10) gesture.dragged = true;
      return;
    }
    const rect = thumbstick.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2), dy = e.clientY - (rect.top + rect.height / 2);
    const distance = Math.hypot(dx, dy);
    const clamp = distance > THUMB_REACH ? THUMB_REACH / distance : 1;
    knob.style.transform = `translate(${dx * clamp}px, ${dy * clamp}px)`;
    const strength = distance < 5 ? 0 : Math.min(1, distance / THUMB_REACH);
    this.stick.x = distance ? dx / distance * strength : 0;
    this.stick.y = distance ? dy / distance * strength : 0;
  }

  release(e, completed) {
    const gesture = this.gesture;
    if (gesture?.id !== e.pointerId) return;
    this.gesture = null;
    if (gesture.element === thumbstick) {
      this.resetStick();
      return;
    }
    if (!completed || gesture.dragged || Math.hypot(e.clientX - gesture.x, e.clientY - gesture.y) > 10) return;
    const rect = gesture.element.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX >= rect.right || e.clientY < rect.top || e.clientY >= rect.bottom) return;
    if (this.keysHeld.size || this.cauldron.modalOpen()) return;
    const point = this.point(e);
    const direct = covered(e) ? undefined : this.cauldron.directAt(point);
    if (gesture.direct !== direct || (direct && document.elementFromPoint(e.clientX, e.clientY) !== gesture.element)) return;
    const guide = !covered(e) && this.arrowAt(point, direct);
    if (guide || gesture.guide) {
      if (gesture.guide === guide && document.elementFromPoint(e.clientX, e.clientY) === gesture.element) {
        this.followArrow(guide);
      }
      return;
    }
    const destination = this.cauldron.target(point, this.hero, direct);
    if (!destination) return;
    const route = this.flying ? [flightPoint(this.farm, destination)] : routeTo(this.farm, this.hero, destination);
    this.route = route ?? [];
    // Only this route owns this pick. Ground walks and Wick can pass
    // through the very same coordinates with no effect.
    if (route?.length && destination.item) route.at(-1).pickup = destination;
    this.showTarget(route?.at(-1) ?? destination, route !== null);
  }

  resetStick() {
    this.stick.x = this.stick.y = 0;
    knob.style.transform = '';
  }

  cancelPress() {
    const gesture = this.gesture;
    this.gesture = null;
    if (gesture?.element.hasPointerCapture(gesture.id)) gesture.element.releasePointerCapture(gesture.id);
    this.resetStick();
  }

  stopWalking() {
    this.cauldron?.interrupt();
    this.cauldron?.cancelDrag();
    this.keysHeld.clear();
    this.route = [];
    this.cancelPress();
    this.clearTarget();
  }

  setFlying(active) {
    this.stopWalking();
    this.flying = active;
    document.getElementById('broom-mode').setAttribute('aria-pressed', String(active));
    this.hero.setAlpha(active ? .8 : 1);
    if (!active) {
      const land = landingPoint(this.farm, this.hero);
      this.hero.setPosition(land.x, land.y);
    }
  }

  travelTo(point) {
    if (!canStand(this.farm, point.x, point.y)) return false;
    this.setFlying(false);
    this.hero.setPosition(point.x, point.y);
    return true;
  }

  clearTarget() {
    this.targetTimer?.remove();
    this.target.clear();
    walkMessage.textContent = '';
  }

  showTarget({x, y, pickup}, reachable) {
    this.targetTimer?.remove();
    this.target.clear();
    if (pickup && reachable) {
      this.target.fillStyle(0xffee85, .64).fillCircle(x, y-15, 22)
        .lineStyle(5, 0x965629).strokeCircle(x, y-15, 23)
        .lineStyle(3, 0xfffbc7).strokeCircle(x, y-15, 23);
      walkMessage.textContent = '';
      return;
    }
    this.target.lineStyle(6, reachable ? 0x504229 : 0x743943).strokeCircle(x, y, 12);
    this.target.lineStyle(3, reachable ? 0xffe4a0 : 0xffd3d2).strokeCircle(x, y, 12);
    if (!reachable) this.target.lineBetween(x - 5, y - 5, x + 5, y + 5).lineBetween(x + 5, y - 5, x - 5, y + 5);
    walkMessage.textContent = reachable ? '' : 'Can’t walk there.';
    this.targetTimer = this.time.delayedCall(reachable ? 1300 : 900, () => this.clearTarget());
  }

  advance(dx, dy, slide) {
    const next = this.flying ? flightPoint(this.farm, {x: this.hero.x + dx, y: this.hero.y + dy})
      : walkBy(this.farm, this.hero, dx, dy, slide);
    if (Math.abs(next.x - this.hero.x) > .01) this.hero.scaleX = next.x < this.hero.x ? -1 : 1;
    this.hero.setPosition(next.x, next.y);
  }

  update(time, elapsed) {
    if (!this.cauldron) return;
    this.glints?.(time);
    if (this.route.at(-1)?.guide && this.cauldron.modalOpen()) this.stopWalking();
    this.drawPaws();
    this.cauldron.setNearby(this.hero, !!this.route.at(-1)?.pickup);
    this.moveHero(elapsed);
    this.hero.step?.(time, this.flying, this.still.matches);
  }

  moveHero(elapsed) {
    // A system interruption can drop capture without delivering an end
    // event. Stop on the next frame, even before another finger lands.
    const held = this.gesture;
    if (held && !held.element.hasPointerCapture(held.id)) this.cancelPress();
    let budget = WALK_SPEED * Math.min(elapsed, 90) / 1000;
    const x = Number(this.keysHeld.has('ArrowRight')) - Number(this.keysHeld.has('ArrowLeft'));
    const y = Number(this.keysHeld.has('ArrowDown')) - Number(this.keysHeld.has('ArrowUp'));
    if (this.stick.x || this.stick.y) {
      this.advance(this.stick.x * budget, this.stick.y * budget, true);
      return;
    }
    if (x || y) {
      const distance = Math.hypot(x, y);
      this.advance(x * budget / distance, y * budget / distance, true);
      return;
    }
    if (this.route.at(-1)?.pickup && this.cauldron.modalOpen()) this.stopWalking();
    while (budget > 0 && this.route.length) {
      const point = this.route[0];
      const dx = point.x - this.hero.x, dy = point.y - this.hero.y;
      const length = Math.hypot(dx, dy);
      if (length < .01) {
        this.route.shift();
        if (point.pickup && !this.route.length) {
          this.clearTarget();
          if (!this.cauldron.modalOpen()) this.cauldron.arrive(point.pickup, this.hero);
        }
        continue;
      }
      // After a turn, rounding can leave less than a trillionth of a
      // pixel. That can't move the hero and would look like a collision.
      if (budget < .01) break;
      const step = Math.min(budget, length);
      const {x, y} = this.hero;
      this.advance(dx * step / length, dy * step / length, false);
      if (this.hero.x === x && this.hero.y === y) {
        this.route = [];
        this.showTarget(point, false);
        break;
      }
      budget -= step;
    }
  }

  snapshot() {
    const camera = this.cameras.main;
    const view = camera.worldView;
    return {hero: {x: this.hero.x, y: this.hero.y}, routeSteps: this.route.length,
      camera: {x: view.x, y: view.y, width: view.width, height: view.height, zoom: camera.zoom},
      pointer: this.pointer.visible ? {x: this.pointer.x, y: this.pointer.y} : null,
      walkFrame: this.hero.walk?.visible ? this.hero.walk.frame.name : null,
      renderer: this.game.renderer.type};
  }
}

const scene = new FarmScene();
const startRatio = density();
const game = new Phaser.Game({type: Phaser.AUTO, parent: gameHost, scene,
  input: {mouse: false, touch: false, keyboard: false, gamepad: false}, audio: {noAudio: true},
  scale: {mode: Phaser.Scale.NONE, width: Math.max(1, gameHost.clientWidth) * startRatio,
    height: Math.max(1, gameHost.clientHeight) * startRatio, zoom: 1 / startRatio}});
// Follow the host's CSS size at device pixel density.
new ResizeObserver(() => {
  const ratio = density();
  const width = Math.max(1, Math.round(gameHost.clientWidth * ratio));
  const height = Math.max(1, Math.round(gameHost.clientHeight * ratio));
  if (game.scale.zoom !== 1 / ratio) game.scale.setZoom(1 / ratio);
  if (width !== game.scale.width || height !== game.scale.height) game.scale.resize(width, height);
}).observe(gameHost);
// Browser checks read the position and route without driving the game through internals.
window.__worldWalk = () => gameHost.dataset.ready ? scene.snapshot() : null;
