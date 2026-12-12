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
  return scene.add.container(x, y, [drawing]);
}

class FarmScene extends Phaser.Scene {
  preload() {
    this.load.tilemapTiledJSON('farm', './maps/farm.json');
    this.load.atlas('willowbank', './art/willowbank.png', './art/willowbank.json');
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
      // The guide arrow, drawn once pointing down; drawPointer moves and turns it.
      const tip = [{x: -13, y: -13}, {x: 13, y: -13}, {x: 0, y: 13}];
      this.pointer = this.add.graphics().setDepth(3).setVisible(false)
        .fillStyle(0xffd360).lineStyle(4, 0x504229).strokePoints(tip, true).fillPoints(tip, true);
      const draw = hasArt(this, 'hero') ? paintedHero : drawHero;
      this.hero = draw(this, this.farm.spawn.x, this.farm.spawn.y).setDepth(.5);
      const camera = this.cameras.main;
      camera.setBackgroundColor('#94b873');
      camera.setBounds(0, 0, farmTiles.widthInPixels, farmTiles.heightInPixels);
      camera.startFollow(this.hero, true);
      this.fitCamera();
      this.route = [];
      this.keysHeld = new Set();
      this.stick = {x: 0, y: 0};
      this.gesture = null;
      this.flying = false;
      this.cauldron = attachCauldron(this);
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
      this.keysHeld.add(e.key);
    });
    window.addEventListener('keyup', e => this.keysHeld.delete(e.key));
    const reset = () => this.stopWalking();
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

  fitCamera() {
    const ratio = density();
    const {width, height} = this.scale.gameSize;
    this.cameras.main.setZoom(ratio * closeness(width / ratio, height / ratio));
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
    // Keep the arrow clear of the floating guide line: its rendered bottom edge,
    // turned into world units, is the top of the area the arrow may use.
    const canvasBox = this.game.canvas.getBoundingClientRect();
    const guideBox = guideBar.hidden ? null : guideBar.getBoundingClientRect();
    const perCss = view.height / Math.max(1, canvasBox.height);
    const top = view.y + Math.max(34, ((guideBox?.bottom ?? canvasBox.top) - canvasBox.top) * perCss + 22);
    const left = view.x + 34, right = view.right - 34, bottom = view.bottom - 74;
    if (point.x > left && point.x < right && point.y - 86 > top && point.y < bottom) {
      // A bouncing arrow above the next place to go.
      arrow.setPosition(point.x, point.y - 64 - (this.still.matches ? 0 : Math.abs(Math.sin(time / 260)) * 6)).setRotation(0);
      return;
    }
    // Off screen: an arrow on the edge of that area, pointing the way.
    const cx = (left + right) / 2, cy = (top + bottom) / 2;
    const angle = Math.atan2(point.y - cy, point.x - cx);
    const reach = Math.min(Math.abs((right - left) / 2 / Math.cos(angle)), Math.abs((bottom - top) / 2 / Math.sin(angle)));
    arrow.setPosition(cx + Math.cos(angle) * reach, cy + Math.sin(angle) * reach).setRotation(angle - Math.PI / 2);
  }

  press(e, element) {
    if (e.button !== 0) return;
    if (this.gesture) {
      if (this.gesture.element === thumbstick || element !== thumbstick) return;
      const previous = this.gesture;
      this.gesture = null;
      if (previous.element.hasPointerCapture(previous.id)) previous.element.releasePointerCapture(previous.id);
    }
    this.gesture = {id: e.pointerId, element, x: e.clientX, y: e.clientY, dragged: false};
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
    const {width, height} = this.scale.gameSize;
    const point = this.cameras.main.getWorldPoint((e.clientX - rect.left) * width / rect.width,
      (e.clientY - rect.top) * height / rect.height);
    if (this.keysHeld.size) return;
    const destination = this.cauldron.target(point, this.hero);
    if (!destination) return;
    const route = this.flying ? [flightPoint(this.farm, destination)] : routeTo(this.farm, this.hero, destination);
    this.route = route ?? [];
    this.showTarget(route?.at(-1) ?? destination, route !== null);
  }

  resetStick() {
    this.stick.x = this.stick.y = 0;
    knob.style.transform = '';
  }

  stopWalking() {
    this.cauldron?.cancelDrag();
    this.keysHeld.clear();
    this.route = [];
    const gesture = this.gesture;
    this.gesture = null;
    if (gesture?.element.hasPointerCapture(gesture.id)) gesture.element.releasePointerCapture(gesture.id);
    this.resetStick();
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
    this.target.clear();
    walkMessage.textContent = '';
  }

  showTarget({x, y}, reachable) {
    this.targetTimer?.remove();
    this.target.clear();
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
    this.hero.step?.(time, this.flying, this.still.matches);
    this.cauldron.setNearby(this.hero);
    this.drawPointer(this.cauldron.guideTarget(this.hero), time);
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
    while (budget > 0 && this.route.length) {
      const point = this.route[0];
      const dx = point.x - this.hero.x, dy = point.y - this.hero.y;
      const length = Math.hypot(dx, dy);
      if (length < .01) {
        this.route.shift();
        continue;
      }
      const step = Math.min(budget, length);
      this.advance(dx * step / length, dy * step / length, false);
      budget -= step;
    }
  }

  snapshot() {
    const camera = this.cameras.main;
    const view = camera.worldView;
    return {hero: {x: this.hero.x, y: this.hero.y}, routeSteps: this.route.length,
      camera: {x: view.x, y: view.y, width: view.width, height: view.height, zoom: camera.zoom},
      pointer: this.pointer.visible ? {x: this.pointer.x, y: this.pointer.y} : null,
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
