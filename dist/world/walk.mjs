import Phaser from './vendor/phaser.esm.min.js';
import {attachCauldron} from './cauldron.mjs';
import {canStand, farmFromTiled, flightPoint, landingPoint, routeTo, walkBy} from './walk-core.mjs';

const gameHost = document.querySelector('#game');
const loadPanel = document.querySelector('#load-panel');
const thumbstick = document.querySelector('#thumbstick');
const knob = document.querySelector('#knob');
const walkMessage = document.querySelector('#walk-message');
const arrowKeys = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const WALK_SPEED = 245;
const THUMB_REACH = 23;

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
    this.load.image('farm-tiles', './maps/farm-tiles.png');
  }

  create() {
    try {
      const farmData = this.cache.tilemap.get('farm')?.data;
      if (!farmData || !this.textures.exists('farm-tiles')) throw new Error('Missing farm asset.');
      this.farm = farmFromTiled(farmData);
      const farmTiles = this.make.tilemap({key: 'farm'});
      const tileset = farmTiles.addTilesetImage('Farm', 'farm-tiles');
      farmTiles.createLayer('Ground', tileset);
      farmTiles.createLayer('Obstacles', tileset);
      this.target = this.add.graphics();
      this.hero = drawHero(this, this.farm.spawn.x, this.farm.spawn.y);
      const camera = this.cameras.main;
      camera.setBackgroundColor('#94b873');
      camera.setBounds(0, 0, farmTiles.widthInPixels, farmTiles.heightInPixels);
      camera.startFollow(this.hero, true);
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
      if (width === size.width && height === size.height) return;
      width = size.width;
      height = size.height;
      reset();
    });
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

  update(_time, elapsed) {
    if (!this.cauldron) return;
    this.cauldron.setNearby(this.hero);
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
    return {hero: {x: this.hero.x, y: this.hero.y}, routeSteps: this.route.length,
      camera: {x: camera.scrollX, y: camera.scrollY, width: camera.width, height: camera.height},
      renderer: this.game.renderer.type};
  }
}

const scene = new FarmScene();
new Phaser.Game({type: Phaser.AUTO, parent: gameHost, scene,
  input: {mouse: false, touch: false, keyboard: false, gamepad: false}, audio: {noAudio: true},
  scale: {mode: Phaser.Scale.RESIZE, width: gameHost.clientWidth, height: gameHost.clientHeight}});
// Browser checks read the position and route without driving the game through internals.
window.__worldWalk = () => gameHost.dataset.ready ? scene.snapshot() : null;
