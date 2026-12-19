import {hatchling} from './little-dragon.mjs';

// Ground points stay in world units. The atlas is drawn at twice game size.
const atlas = 'willowbank';
export const hasArt = (scene, name, sheet = atlas) => scene.textures.exists(sheet) && scene.textures.get(sheet).has(name);

// Same printed pictures in a recipe, on the ground and inside the bag.
export function stamp(scene, key, fallback) {
  const name = key === 'petal' ? 'flower' : key;
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = fallback;
  if (!hasArt(scene, name)) return icon;
  const frame = scene.textures.get(atlas).get(name);
  const {cutX: x, cutY: y, cutWidth: w, cutHeight: h, source} = frame;
  icon.className = 'stamp';
  icon.style.aspectRatio = w + '/' + h;
  icon.style.backgroundSize = (100 * source.width / w) + '% ' + (100 * source.height / h) + '%';
  icon.style.backgroundPosition = (100 * x / (source.width - w)) + '% ' + (100 * y / (source.height - h)) + '%';
  return icon;
}

export function sprite(scene, name, x, y, width, depth = 0, sheet = atlas) {
  const art = scene.add.image(x, y, sheet, name).setOrigin(.5, 1).setDepth(depth);
  art.setScale(width / art.width);
  return art;
}

// Short, interruptible illustrations. Paint the first frame synchronously and
// leave the last one on the surface. No action waits for an animation.
export function showPicture(scene, canvas, paint, data, duration) {
  const c = canvas.getContext('2d');
  if (!c) return;
  const view = {...data, stamp(key, x, y, width) {
    const name = key === 'petal' ? 'flower' : key;
    if (!hasArt(scene, name)) return false;
    const {source, cutX, cutY, cutWidth: w, cutHeight: h} = scene.textures.get(atlas).get(name);
    const height = width * h / w;
    c.drawImage(source.image, cutX, cutY, w, h, x - width / 2, y - height / 2, width, height);
    return true;
  }};
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame;
  const start = performance.now();
  function stop() {
    cancelAnimationFrame(frame);
    motion.removeEventListener('change', finish);
    window.removeEventListener('pagehide', finish);
  }
  function draw(now) {
    const t = duration && !motion.matches ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
    c.save();
    c.scale(2, 2);
    paint(c, view, t);
    c.restore();
    if (t < 1) frame = requestAnimationFrame(draw);
    else stop();
  }
  function finish() { draw(start + duration); }
  motion.addEventListener('change', finish);
  window.addEventListener('pagehide', finish);
  draw(start);
  return stop;
}

function shadow(scene, x, y, width, height, depth) {
  return scene.add.ellipse(x, y, width, height, 0x394932, .25).setDepth(depth);
}

// Each obstacle occupies the same cells as in Tiled. Only its crown reaches beyond them.
export function paintObstacles(scene, data) {
  const objects = data.layers.find(layer => layer.name === 'Obstacles');
  const ground = scene.add.graphics().setDepth(-1.6);
  const {width, tilewidth: size} = data;
  // Keep each lot independent even when both neighbours choose the same trade.
  scene.fronts = {};
  const lots = [['ShopA', 'shopA', 'cafe'], ['Cottage', 'cottage', 'cottage'], ['ShopB', 'shopB', 'shop']];
  objects.data.forEach((tile, index) => {
    const col = index % width, row = Math.floor(index / width);
    const x = (col + .5) * size, y = (row + 1) * size - 5;
    // Leave the stone at the head of the path low, below the last cap.
    const grove = tile === 6 && col >= 33 && (row < 6 || (row === 6 && col === 42)) && hasArt(scene, 'tree');
    if (tile === 10) {
      const cx = x + size * 1.5, bottom = y + 2 * size;
      const [, id, name = 'farmhouse'] = lots.find(([marker]) => {
        const door = scene.farm.markers[marker];
        return door && Math.abs(door.x - cx) < size && door.y > bottom && door.y < bottom + size;
      }) ?? [];
      shadow(scene, cx + 6, bottom - 17, 199, 52, -1.5);
      const wall = sprite(scene, hasArt(scene, name) ? name : 'farmhouse', cx, bottom + 7, 192, -1);
      if (id) scene.fronts[id] = wall;
    } else if (tile === 7 || grove) {
      const river = row >= 14;
      // Alternate evergreens and oaks on existing solid tiles. Keep the
      // riverside willows and some of the original orchard trees.
      const species = (col + row) % 3 === 0 ? 'tree-pine' : 'tree-oak';
      const painted = !river && (grove || index % 4 !== 0) && hasArt(scene, species, 'scenery');
      const frame = painted ? species : river ? 'willow' : 'tree';
      // The trees on the south lip of the clearing stand between, and just
      // below, the mushrooms. Keep those crowns low enough to see the caps.
      const w = grove ? (row === 4 ? 68 : row === 5 && col === 37 ? 83 : 100 + index * 29 % 34)
        : (river ? 98 : 76) + (index * 37 % 23);
      shadow(scene, x + 7, y - 4, w * .8, 22, -1.5);
      const crown = sprite(scene, frame, x, y, frame === 'tree-pine' ? w * .84 : w,
        -1.2, painted ? 'scenery' : atlas);
      crown.setFlipX(index % 3 === 0);
      if (grove && col % 2) crown.setTint(0xcce5da);
      else if (index % 5 === 1) crown.setTint(0xf0fbd5);
    } else if (tile === 6) {
      shadow(scene, x + 3, y - 7, 47, 17, -1.7);
      if (hasArt(scene, 'rock', 'scenery')) {
        sprite(scene, 'rock', x, y, index % 2 ? 41 : 46, -1.6, 'scenery');
        return;
      }
      const stone = (dx, dy, scale) => {
        function facet(c, pairs) {
          ground.fillStyle(c).fillPoints(pairs.map(([a, b]) =>
            ({x: x + dx + a * scale, y: y + dy + b * scale})), true);
        }
        facet(0x665b54, [[-21,-5],[-19,-21],[-9,-30],[10,-29],[21,-17],[20,-4],[7,0],[-10,0]]);
        facet(0xb8ab90, [[-19,-6],[-17,-20],[-9,-28],[10,-27],[19,-16],[6,-7]]);
        facet(0x8a837b, [[-19,-6],[7,-9],[10,-26],[19,-16],[18,-5],[6,-2],[-10,-2]]);
        facet(0xe4d7ad, [[-17,-20],[-8,-28],[8,-27],[1,-22]]);
        facet(0x91a150, [[-16,-17],[-8,-25],[3,-23],[-3,-18]]);
      };
      stone(0, -3, .94);
      stone(index % 2 ? -14 : 15, 0, .42);
    }
  });
}

// A pair of brass pins holds each name on its own plank. Like the old
// labels, signs sit behind passers-by and never take a tap.
export function signpost(scene, x, y, label, resolution) {
  const text = scene.add.text(x, y, label, {
    color: '#fff2c9', fontFamily: 'Georgia, serif', fontSize: '14px', resolution,
  }).setOrigin(.5, 1);
  const half = Math.ceil(text.width / 2) + 12;
  const g = scene.add.graphics().setPosition(x, y).setDepth(-.1);
  const ink = 0x452818;
  g.fillStyle(0x382819, .22).fillEllipse(4, 18, 36, 8);
  g.fillStyle(ink).fillRoundedRect(-5, -27, 10, 46, 2);
  g.fillStyle(0xaa6837).fillRect(-3, -25, 6, 42).fillStyle(0xdb9b56).fillRect(-3, 2, 2, 14);
  g.fillStyle(ink).fillRoundedRect(-half, -22, half * 2, 28, 5);
  g.fillStyle(0x925429).fillRoundedRect(2 - half, -20, 2 * half - 4, 24, 4);
  g.fillStyle(0x66381f).fillRoundedRect(2 - half, -18, 2 * half - 4, 20, 3);
  g.lineStyle(1, 0xe8a95b).lineBetween(5 - half, -20, half - 5, -20);
  for (const pin of [7 - half, half - 7]) {
    g.fillStyle(ink).fillCircle(pin, -7, 2.7);
    g.fillStyle(0xe9a64b).fillCircle(pin, -8, 1.8);
    g.fillStyle(0xffed9f).fillCircle(pin - .5, -8.6, 1);
  }
}

function birchBroom(scene) {
  // A bent ash stick, gold bindings and a fan of twigs behind the coat.
  const broom = scene.add.graphics().setVisible(false);
  for (const [width, ink] of [[5.5, 0x462938], [3, 0xcd7c42], [1, 0xffde8e]]) {
    broom.lineStyle(width, ink).lineBetween(-30, -8, 14, -19)
      .lineBetween(14, -19, 33, -26).lineBetween(33, -26, 37, -25);
  }
  broom.fillStyle(0x4d2934).fillTriangle(-55, -14, -50, 4, -18, -10);
  for (let i = 0; i <= 8; i++) {
    const x = -57 + i * .7 + i % 3 * 1.4, y = -14 + i * 2.2;
    broom.lineStyle(2.3, 0x512c31).lineBetween(x, y, -25, -9)
      .lineStyle(1.5, [0xe99d4c, 0xffdc76, 0xac5636][i % 3]).lineBetween(x + 1, y, -26, -9);
  }
  for (const x of [-34, -29]) {
    broom.lineStyle(4, 0x44242b).lineBetween(x, -12, x + 2, -5)
      .lineStyle(2.5, 0x49b5aa).lineBetween(x, -12, x + 2, -5)
      .fillStyle(0xffe392).fillCircle(x + .7, -10, 1.5);
  }
  return broom;
}

export function paintedHero(scene, x, y) {
  const shade = shadow(scene, 1, -1, 35, 11, 0);
  const person = sprite(scene, 'hero', 0, 0, 40);
  // The four 96 × 144 rows have their feet at (48, 140). Keep the standing
  // portrait available for rest, reduced motion and missing artwork.
  const walk = scene.textures.exists('hero-walk')
    ? scene.add.image(0, 0, 'hero-walk', 0).setOrigin(.5, 140 / 144).setScale(.5).setVisible(false)
    : null;
  // Keep the same ground point, shadow and hat mount in either flight pose.
  const rider = hasArt(scene, 'hero-broom', 'flight')
    ? scene.add.image(0, 0, 'flight', 'hero-broom').setOrigin(.5, 1).setScale(.5).setVisible(false)
    : null;
  const broom = rider ?? birchBroom(scene);
  const brim = scene.add.container(-2, -51);
  const group = scene.add.container(x, y, [shade, broom, person, brim]);
  if (walk) group.addAt(walk, 3);
  group.brim = brim;
  group.walk = walk;
  let started = 0, beforeX = x, beforeY = y;

  group.step = (time, flying, still) => {
    const dx = group.x - beforeX, dy = group.y - beforeY;
    const travel = Math.hypot(dx, dy);
    beforeX = group.x;
    beforeY = group.y;
    // Even a capped 90 ms step is only 22 px. Don't stride across map jumps.
    const walking = !!walk && !still && !flying && travel > .01 && travel < 25;
    let lift = 0;
    if (walking) {
      if (!walk.visible) started = time;
      const horizontal = Math.abs(dx) >= Math.abs(dy);
      const row = horizontal ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
      const pose = Math.floor((time - started) / 125) % 4;
      // The container turns the carried props. The sheet already faces left.
      walk.setFlipX(group.scaleX < 0).setFrame(row * 4 + pose);
      lift = pose % 2 ? 3 : 0;
    }
    walk?.setVisible(walking);
    person.setVisible(!walking && !(flying && rider));
    person.y = flying ? -12 - (still ? 0 : Math.sin(time / 330) * 2) : 0;
    broom.setVisible(flying);
    broom.y = person.y;
    // Keep borrowed hats on the gold brim, above the seated traveller's eyes.
    brim.x = flying && rider ? 0 : -2;
    brim.y = person.y - (flying && rider ? 58 : 51) - lift;
    shade.setAlpha(flying ? .5 : 1);
  };
  return group;
}

const actorFrames = {
  barn: ['fox', 39], cauldron: ['pot', 46], 'ferry-mainland': ['ferry', 54],
  'ferry-island': ['ferry', 54], egg: ['egg', 34], library: ['book', 34],
  coven: ['coven', 37], boat: ['otter', 34], shopA: ['baker', 34],
  shopB: ['magpie', 36], cottage: ['mouse', 32],
  petal: ['flower', 28], acorn: ['acorn', 28], mushroom: ['mushroom', 30], shell: ['shell', 30],
};

function animateWhenAllowed(scene, marker, tween) {
  const update = () => scene.still.matches ? tween.pause() : tween.resume();
  scene.still.addEventListener('change', update);
  update();
  marker.once('destroy', () => {
    scene.still.removeEventListener('change', update);
    tween.remove();
  });
}

// Columns in manifest order. The second row celebrates the same five repairs.
const neighbours = ['barn', 'shopA', 'cottage', 'shopB', 'boat'];

function dragonStamp() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 180;
  const c = canvas.getContext('2d');
  c.scale(.44, .44);
  c.translate(10, -52);
  hatchling(c);
  return canvas;
}

export function hatchedMarker(scene, x, y) {
  const key = 'island-hatchling';
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, dragonStamp());
  return scene.add.image(x, y, key).setOrigin(.5, 1).setDisplaySize(49, 49).setDepth(.55);
}

export function portrait(scene, id, mended) {
  if (id === 'hatchling') {
    const icon = dragonStamp();
    icon.className = 'stamp';
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }
  const col = neighbours.indexOf(id);
  if (mended !== undefined && col >= 0 && scene.textures.exists('townsfolk')) {
    // Show the bottom 112 px of each cell, skipping the transparent headroom.
    const icon = document.createElement('span');
    icon.className = 'stamp';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.aspectRatio = '96 / 112';
    icon.style.backgroundImage = 'url(./art/townsfolk.png)';
    const sheetHeight = 2 * 144;
    const cropTop = 144 - 112;
    const x = 100 * col / (neighbours.length - 1);
    const y = mended ? 100 : 100 * cropTop / (sheetHeight - 112);
    icon.style.backgroundSize = (100 * neighbours.length) + '% ' + (100 * sheetHeight / 112) + '%';
    icon.style.backgroundPosition = x + '% ' + y + '%';
    return icon;
  }
  const frame = actorFrames[id]?.[0];
  return frame && hasArt(scene, frame) ? stamp(scene, frame, '') : '';
}

// The cork, round glass, gold collar and red tie echo the cauldron's bottle.
// This high left-pack position leaves the letter at (-20,-14) unobscured.
export function heldFlask(scene) {
  const flask = scene.add.graphics().setName('held-flask').setVisible(false);
  scene.hero.add(flask);
  let painted;
  return (visible, color) => {
    flask.setVisible(Boolean(visible));
    if (!visible) return;
    const tint = color ? Number.parseInt(color.slice(1), 16) : 0xffb628;
    if (painted === tint) return;
    painted = tint;
    flask.clear();
    const x = -27, y = -37;
    // Soft concentric washes are static, so the keepsake stays legible in still mode.
    flask.fillStyle(tint, .075).fillCircle(x, y, 14);
    flask.fillStyle(0xffefb1, .14).fillCircle(x, y, 11);
    // The little pack strap and loop end at the neck, not at the glass belly.
    flask.lineStyle(3.6, 0x533c30).lineBetween(-8, -41, -23, -49)
      .lineBetween(-23, -49, -28, -46);
    flask.lineStyle(1.4, 0xc39557).lineBetween(-8, -41.7, -23, -49.7);
    // Dark contours survive the bright grass and the hero's hat at phone scale.
    flask.fillStyle(0x4b3032).fillRoundedRect(x - 3.7, y - 17, 7.4, 10, 2.3)
      .fillEllipse(x, y, 18, 20);
    flask.fillStyle(0xdbf6e8, .94).fillRoundedRect(x - 2.4, y - 15, 4.8, 9, 1.5)
      .fillEllipse(x, y, 15, 17);
    flask.fillStyle(tint).fillEllipse(x, y + 1.7, 12.5, 12.2);
    flask.fillStyle(0xfff6bf, .43).fillEllipse(x, y - 1.5, 11.5, 3.6);
    flask.fillStyle(0x82265e, .23).fillEllipse(x + 1.7, y + 5.2, 8.5, 4.3);
    // Cork, raised glass lip and collar remain distinct from the coloured liquid.
    flask.fillStyle(0x4b3032).fillRoundedRect(x - 3.8, y - 20, 7.6, 5.7, 1.5);
    flask.fillStyle(0xb9703d).fillRoundedRect(x - 2.8, y - 19.3, 5.6, 4.4, 1);
    flask.fillStyle(0xeaaa58).fillEllipse(x, y - 19.3, 5.6, 1.9);
    flask.lineStyle(1, 0x7e4931).lineBetween(x - .8, y - 17.8, x - .8, y - 16);
    flask.fillStyle(0x4b3032).fillRoundedRect(x - 4.6, y - 14.6, 9.2, 3.1, 1.2);
    flask.fillStyle(0xd7eee0).fillRoundedRect(x - 3.6, y - 14.1, 7.2, 1.8, .8);
    flask.lineStyle(3, 0x4b3032).lineBetween(x - 3.5, y - 9.2, x + 3.5, y - 9.2);
    flask.lineStyle(1.7, 0xffce56).lineBetween(x - 3.5, y - 9.2, x + 3.5, y - 9.2);
    flask.fillStyle(0xdb4d3c).fillTriangle(x + 2, y - 9, x + 7.5, y - 12, x + 6, y - 7)
      .fillTriangle(x + 3, y - 8.5, x + 7, y - 4, x + 3, y - 5);
    flask.fillStyle(0xf48445).fillCircle(x + 2.8, y - 8.8, 1.6);
    // A glass highlight and one crisp sparkle describe a glowing potion without motion.
    flask.fillStyle(0xffffff, .86).fillEllipse(x - 4.4, y - .8, 2.1, 5.6);
    flask.fillStyle(0xfff9d7).fillCircle(x - 3.5, y + 4.2, 1.1);
    flask.lineStyle(1.3, 0xfff7b0).lineBetween(x + 1, y - 1, x + 1, y + 5)
      .lineBetween(x - 2, y + 2, x + 4, y + 2);
  };
}

// A legacy repair can lack a business. Keep its existing shop until one is chosen.
export function repairFrame(id, mended, business) {
  if (!mended) return {shopA: 'shop-ruin-a', shopB: 'shop-ruin-b', cottage: 'cottage-ruin'}[id];
  return id !== 'cottage' && business ? 'shop-' + business.id : null;
}

// Paint just the plaster beside the attic window, leaving timber, sign and glass intact.
// Coordinates are local to the 2x artwork. The cottage has a timber attic instead.
function paintPlaster(g, wall, colour) {
  const x = wall.x - 96 - g.x, y = wall.y - wall.displayHeight - g.y;
  const panel = points => g.fillStyle(colour, .72).fillPoints(
    points.map(([a, b]) => ({x: x + a / 2, y: y + b / 2})), true);
  if (wall.frame.name === 'cottage') {
    panel([[126,199],[170,187],[170,210],[128,222]]);
    panel([[276,161],[355,140],[355,154],[293,170],[286,184]]);
    return;
  }
  const books = wall.frame.name === 'shop-books';
  const left = books ? 207 : 198, right = books ? 245 : 249;
  panel([[185,158],[left,books ? 124 : 137],[left,148],[right,136],[right,108],[275,137]]);
  panel([[left,books ? 121 : 134],[225,81],[right,105],[229,94],[left,108]]);
}

export function paintActor(scene, actor) {
  // Keep the Library on its original action point, below the supper
  // table. The door stays put when the traveller approaches.
  if (actor.id === 'library' && hasArt(scene, 'library', 'scenery')) {
    actor.moored = true;
    const base = actor.y + 30;
    shadow(scene, actor.x, base - 5, 108, 20, -1.5);
    // Anchor the fallback tap box at the door. The bottom ten pixels of
    // the illustration sit behind the witches when they step aside.
    actor.onBuilding = p => Math.abs(p.x - actor.x) < 48 && p.y > base - 56 && p.y <= base - 10;
    const library = sprite(scene, 'library', 0, base - actor.y, 104, 0, 'scenery');
    return scene.add.container(actor.x, actor.y, [library]).setDepth(-.3);
  }
  const [name, width] = actorFrames[actor.item ?? actor.id] ?? [];
  if (!name || !hasArt(scene, name)) return null;
  const item = Boolean(actor.item);
  const shade = shadow(scene, 2, 0, width * .94, width * .32, 0);
  const col = neighbours.indexOf(actor.id);
  const reacts = col >= 0 && scene.textures.exists('townsfolk');
  const plum = actor.id === 'coven' && hasArt(scene, 'folk-witch-plum-ask', 'flight')
    && hasArt(scene, 'folk-witch-plum-cheer', 'flight');
  const picture = plum
    ? sprite(scene, 'folk-witch-plum-ask', 0, 1, width, 0, 'flight')
    : reacts
      ? scene.add.image(0, 1, 'townsfolk', col).setOrigin(.5, 140 / 144).setScale(.5)
      : sprite(scene, name, 0, item ? -3 : 1, width);
  const marker = scene.add.container(actor.x, actor.y, [shade, picture]).setDepth(.25);
  if (plum) {
    const witches = [['plum', picture]];
    // Keep the original solo lesson if either companion is missing.
    const pair = ['teal', 'rose'].every(colour => ['ask', 'cheer'].every(pose =>
      hasArt(scene, 'folk-witch-' + colour + '-' + pose, 'flight')));
    if (pair) {
      picture.x = -8;
      shade.x -= 8;
      for (const [colour, x] of [['teal', -40], ['rose', 21]]) {
        const companion = sprite(scene, 'folk-witch-' + colour + '-ask', x, 18, 30, 0, 'flight');
        marker.add([shadow(scene, x, 17, 28, 9, 0), companion]);
        witches.push([colour, companion]);
      }
      // The whole group leads to one existing conversation.
      actor.onBuilding = p => witches.some(([, art]) => art.getBounds().contains(p.x, p.y));
    }
    // The coven leaves when the lesson starts, so wave on approach.
    actor.greet = near => {
      // Step onto the plaza, below the Library door’s hit area and left of Granny.
      const distance = Math.hypot(scene.hero.x - actor.x, scene.hero.y - actor.y);
      const step = Math.max(0, Math.min(1, (80 - distance) / 40));
      marker.setPosition(actor.x - (pair ? 58 : 37) * step, actor.y + (pair ? 0 : 17 * step));
      if (pair) {
        shade.y = 17 * step;
        picture.y = 1 + shade.y;
      }
      marker.setDepth(near ? .55 : .25);
      for (const [colour, art] of witches) {
        const frame = 'folk-witch-' + colour + (near ? '-cheer' : '-ask');
        if (art.frame.name !== frame) art.setFrame(frame);
      }
    };
    actor.settle = () => actor.greet(false);
  }
  if (reacts) {
    let timer;
    actor.settle = () => {
      timer?.remove();
      picture.setFrame(col);
    };
    actor.cheer = () => {
      timer?.remove();
      picture.setFrame(col + neighbours.length);
      timer = scene.time.delayedCall(2000, actor.settle);
    };
  }
  if (actor.id === 'egg' && hasArt(scene, 'willow')) {
    shadow(scene, actor.x - 19, actor.y - 12, 86, 23, -.48);
    sprite(scene, 'willow', actor.x - 19, actor.y - 12, 104, -.45);
  }
  if (actor.crossing) {
    // Moor beside the steps, out of the way of the traveller and postmaster.
    marker.x += actor.id === 'ferry-island' ? 42 : -44;
    marker.y += actor.id === 'ferry-island' ? 65 : -24;
    actor.moored = true;
    shade.setFillStyle(0x2f7778, .38);
  }
  if (actor.site) {
    const wall = scene.fronts?.[actor.id];
    if (wall) {
      const original = wall.frame.name;
      actor.changeFront = (mended, business, colour) => {
        const key = repairFrame(actor.id, mended, business);
        const painted = key && hasArt(scene, key, 'repairs');
        // Older farms may have mended a shop before choosing its business.
        const sheet = painted ? 'repairs' : atlas;
        const frame = painted ? key : original;
        if (wall.texture.key !== sheet || wall.frame.name !== frame) {
          wall.setTexture(sheet, frame).setOrigin(.5, 1).setScale(192 / wall.width);
        }
        if (mended && (painted || original === 'cottage')) paintPlaster(actor.building, wall, colour);
        return painted;
      };
    }
    // Use a separate plaque only when the fallback building has no sign.
    let sign;
    actor.showShop = business => {
      if (!business) return sign?.setVisible(false);
      if (!hasArt(scene, business.id)) return;
      sign ??= sprite(scene, business.id, actor.x + 83, actor.y - 59, 28);
      sign.setVisible(true).setFrame(business.id);
    };
    if (actor.id === 'boat' && hasArt(scene, 'wreck') && hasArt(scene, 'skiff')) {
      const x = actor.x - 35, y = actor.y + 56;
      shadow(scene, x + 3, y - 7, 85, 17, -.8);
      const hull = sprite(scene, 'wreck', x, y, 84, -.6);
      actor.changeHull = mended => hull.setFrame(mended ? 'skiff' : 'wreck');
      actor.onBuilding = p => Math.abs(p.x - x) < 40 && p.y < y && p.y > y - 30;
    }
  }
  if (item) {
    const spark = scene.add.graphics().fillStyle(0xfffbe3);
    spark.fillPoints([{x: 0,y: -6}, {x: 1.5,y: -1.5}, {x: 5,y: 0}, {x: 1.5,y: 1.5},
      {x: 0,y: 6}, {x: -1.5,y: 1.5}, {x: -5,y: 0}, {x: -1.5,y: -1.5}], true);
    spark.setPosition(-12, -26);
    marker.add(spark);
    const glimmer = scene.tweens.add({targets: spark, alpha: .1, ease: 'Sine.InOut', yoyo: true,
      duration: 850 + actor.x % 500, repeat: -1});
    animateWhenAllowed(scene, marker, glimmer);
  }
  if (actor.id === 'barn') {
    // Pip's ears prick up as the traveller draws near. The marks follow
    // the same approach as the little step aside, with no running tween.
    const flick = scene.add.graphics().setPosition(13, -49);
    for (const [weight, ink] of [[4, 0x793922], [2, 0xffeb89]]) {
      flick.lineStyle(weight, ink).lineBetween(4, -4, 6, -11)
        .lineBetween(9, -1, 15, -6).lineBetween(11, 4, 17, 4);
    }
    marker.add(flick);
    actor.greet = (near, gap) => {
      flick.setVisible(near);
      if (!near) return;
      flick.setScale(scene.still.matches ? 1 : .68 + gap * .32);
    };
  }
  if (actor.id === 'cauldron') {
    for (let i = 0; i < 3; i++) {
      const bubble = scene.add.circle(i * 6 - 7, -32, i === 1 ? 3 : 2, 0xbdfbf4, .9).setStrokeStyle(1, 0x418490);
      marker.add(bubble);
      const rising = scene.tweens.add({targets: bubble, y: -54 - i * 3, alpha: 0, delay: i * 460, duration: 1620, repeat: -1});
      animateWhenAllowed(scene, marker, rising);
    }
  }
  return marker;
}

// The town walls already occupy their Tiled footprints. Draw damage and
// decoration on those walls, above the door of the matching neighbour.
export function townFront(drawing, repaired, colour) {
  const ink = 0x543420;
  if (repaired) {
    for (let i = 0; i < 7; i++) {
      const x = i * 16 - 32;
      const y = -39 + 10 * Math.sin(i * Math.PI / 7);
      const end = -39 + 10 * Math.sin((i + 1) * Math.PI / 7);
      drawing.lineStyle(2, ink).lineBetween(x, y, x + 16, end);
      drawing.fillStyle(i % 2 ? 0xffe2a8 : colour).fillTriangle(x, y, x + 16, end, x + 8, y + 17);
      drawing.lineStyle(1, ink).strokeTriangle(x, y, x + 16, end, x + 8, y + 17);
    }
  } else {
    for (const dy of [-1, 1]) {
      const board = [{x: 19, y: -4 + 18 * dy}, {x: 63, y: -4 - 18 * dy},
        {x: 63, y: 6 - 18 * dy}, {x: 19, y: 6 + 18 * dy}];
      drawing.fillStyle(dy > 0 ? 0xb27742 : 0xce9654).fillPoints(board, true);
      drawing.lineStyle(1.5, ink).strokePoints(board, true);
      drawing.lineStyle(1, 0xf2be6a).lineBetween(20, -2 + 17 * dy, 62, -2 - 17 * dy);
      drawing.fillStyle(ink).fillCircle(24, 1 + dy * 14, 1.5).fillCircle(58, 1 - dy * 14, 1.5);
    }
  }
}

// In the repaired 210 × 187 atlas frame, leave the hay and the open
// threshold untouched. The yard and Pip's close-up use the same brushwork.
export function barnTrim(colour, draw) {
  const ink = 0x623423, cream = 0xffedbb;
  const siding = [[16,91],[60,114],[60,171],[16,143]];
  draw(siding, colour, 0, .93);
  draw(siding, ink, 0, .32);
  for (let i = 1; i < 6; i++) {
    const x = 16 + 7.4 * i;
    draw([[x,92 + 3.8 * i],[x,142 + 4.7 * i]], ink, 1.4, .48);
    draw([[x + 1,93 + 3.8 * i],[x + 1,141 + 4.7 * i]], cream, 1, .42);
    const knot = 104 + i * 7;
    draw([[x - 4,knot - 6],[x - 3,knot],[x - 4,knot + 9]], ink, 1.4, .24);
  }
  draw([[16,91],[60,114],[60,120],[16,97]], ink, 0, .28);
  draw([[70,121],[110,111],[110,123],[91,130],[90,169],[70,175]], colour);
  draw([[164,96],[195,88],[195,138],[184,141],[184,110],[164,108]], colour);
  draw([[70,121],[110,111],[110,117],[70,129]], ink, 0, .22);
  draw([[164,96],[195,88],[195,95],[164,102]], ink, 0, .22);
  for (const [x, top, end] of [[77,120,172],[84,118,170],[93,116,128],[102,115,123],[174,94,108],[188,91,138]]) {
    draw([[x,top],[x,end]], ink, 1.6, .34);
    draw([[x + 1,top],[x + 1,end]], cream, 1, .8);
  }
  // The two open doors have different angles and raised cream cross-braces.
  for (const [leaf, rails] of [
    [[[94,131],[115,122],[115,170],[94,181]], [[96,139],[113,131],[113,162],[96,171]]],
    [[[157,109],[182,111],[182,161],[157,158]], [[159,119],[180,121],[180,152],[159,150]]],
  ]) {
    draw(leaf, colour);
    for (const offset of [7, 14]) {
      const x = leaf[0][0] + offset;
      draw([[x,leaf[0][1] + 2],[x,leaf[2][1] - 2]], ink, 1.3, .37);
    }
    draw([...leaf, leaf[0]], ink, 1.8);
    const [a,b,c,d] = rails;
    for (const [tone, width] of [[ink,5.2],[cream,3.3]]) draw([a,b,d,c,a], tone, width);
    draw([[a[0],a[1] + 5],[a[0] + 4,a[1] + 4]], ink, 2);
  }
  draw([[110,119],[159,105]], ink, 6);
  draw([[110,118],[159,104]], colour, 4);
}

export function paintBarn(scene, actor) {
  if (!hasArt(scene, 'barn') || !hasArt(scene, 'repaired')) return;
  const x = actor.x - 74, y = actor.y + 65;
  shadow(scene, x + 2, y - 10, 111, 29, -.8);
  actor.onBuilding = p => Math.abs(p.x - x) < 44 && p.y < y && p.y > y - 72;
  const building = sprite(scene, 'barn', x, y, 104, -.65);
  const scale = 104 / 210;
  const trim = scene.add.graphics().setDepth(-.62).setPosition(x - 52, y - 187 * scale).setScale(scale);
  const flag = scene.add.graphics().setDepth(-.6).setPosition(x + 31, y - 57);
  // The painted barn sits beside Pip on open ground. A walker can pass
  // behind its roof, so let the ground show through without moving the door.
  actor.showRoof = hero => {
    const behind = Math.abs(hero.x - x) < 60 && hero.y > y - 91 && hero.y < y + 21;
    building.setAlpha(behind ? .38 : 1);
    trim.setAlpha(behind ? .19 : 1);
    flag.setAlpha(behind ? .38 : 1);
  };
  actor.changeBarn = (mended, colour) => {
    building.setFrame(mended ? 'repaired' : 'barn');
    trim.clear();
    flag.clear();
    if (!mended) return;
    barnTrim(colour, (points, tone, width, alpha = 1) => {
      const path = points.map(([x,y]) => ({x,y}));
      if (width) trim.lineStyle(width, tone, alpha).strokePoints(path, false);
      else trim.fillStyle(tone, alpha).fillPoints(path, true);
    });
    flag.lineStyle(2, 0x543622).lineBetween(0, 1, 0, -29);
    flag.fillStyle(colour).fillTriangle(1, -29, 29, -21, 1, -13);
    flag.lineStyle(1.5, 0x613e28).strokeTriangle(1, -29, 29, -21, 1, -13);
  };
}

// The boat is a small painting on the lake. Reuse the actual paper
// artwork at each scale, with at most four textures for the whole game.
export function bellBoat(scene, x, y) {
  const mooring = scene.add.container(x, y).setDepth(-.36);
  let gift, art, ship;
  function update() {
    const key = 'quay-' + (gift ?? 'empty');
    if (!art || !mooring.scene || ship?.texture.key === key) return;
    if (!scene.textures.exists(key)) {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 260;
      const c = canvas.getContext('2d');
      art.paintBoat(c, 180, 135);
      if (gift) art.paintCard(c, gift, 260, 129, 159);
      scene.textures.addCanvas(key, canvas);
    }
    if (ship) ship.setTexture(key);
    else {
      ship = scene.add.image(0, 0, key).setScale(.21);
      mooring.add(ship);
      const bob = scene.tweens.add({targets: mooring, y: y - 2, duration: 1200, ease: 'Sine.InOut',
        repeat: -1, yoyo: true});
      animateWhenAllowed(scene, mooring, bob);
    }
  }
  import('./bell-boat.mjs').then(module => {
    art = module;
    update();
  }).catch(() => { /* Keep walking if the illustration is away. */ });
  return next => { gift = next; update(); };
}

export function envelope(g, x, y, seal) {
  g.fillStyle(0x523128).fillRoundedRect(x - 15, y - 10, 30, 21, 3);
  g.fillStyle(0xffedb3).fillRoundedRect(x - 13.5, y - 8.5, 27, 18, 2);
  g.lineStyle(1, 0xa67a42).lineBetween(x - 13, y - 8, x, y + 1).lineBetween(x + 13, y - 8, x, y + 1);
  g.fillStyle(0x782724).fillCircle(x, y, 8);
  g.fillStyle(0xe74d38).fillCircle(x, y - 1, 7);
  g.fillStyle(0xb42926).fillCircle(x, y, 6.3);
  g.fillStyle(0xfff0b6);
  if (seal === 'shell') {
    g.fillEllipse(x, y - 1, 10, 7.5).fillTriangle(x - 4, y, x + 4, y, x, y + 4)
      .fillRect(x - 2, y + 3, 4, 1.5);
    g.lineStyle(.9, 0x9e3524);
    for (const side of [-1, 1]) g.lineBetween(x + side, y + 1.5, x + 2.5 * side, y - 2.5);
  } else if (seal === 'leaf') {
    g.fillEllipse(x, y, 7.7, 7.7).fillTriangle(x - 3, y - 2, x + 4.5, y - 5, x + 3.2, y + 2);
    g.lineStyle(1, 0x94241c).lineBetween(x - 4, y + 4.5, x + 2.5, y - 2.5);
  } else {
    g.fillTriangle(x, y - 5.7, x - 3.7, y + 4.4, x + 1, y + 1);
    g.fillTriangle(x, y - 5.7, x + 3.7, y + 4.4, x - 1, y + 1);
    g.fillTriangle(x - 5.7, y - 1.8, x + 5.7, y - 1.8, x, y + 2.4);
  }
}

export function hatInMarsh(g, {morning, later}, x, y) {
  const px = x - 35, base = y + 2;
  g.fillStyle(0x174e45, .28).fillEllipse(px, base + 4, 25, 8);
  g.lineStyle(1.5, 0xfff5cd, .85).strokeEllipse(px, base + 4, 21, 5);
  g.fillStyle(0x59391f).fillRoundedRect(px - 5, base - 37, 10, 43, 2);
  g.fillStyle(0xf1c773).fillRoundedRect(px - 3.5, base - 35, 7, 39, 1);
  g.fillStyle(0xffeb9d).fillRect(px + 2, base - 34, 1, 35);
  for (let i = 0; i <= 5; i++) g.fillStyle(0x634220).fillRect(px - 4, base - i * 6 - .7, 6, 1.4);
  // Different sides and shapes let both pins show when the levels agree.
  const left = {level: morning, x: px - 7, y: base - morning * 6};
  const right = {level: later, x: px + 7, y: base - later * 6};
  g.fillStyle(0x632727).fillTriangle(px - 12, left.y - 5, px, left.y, px - 12, left.y + 5);
  g.fillStyle(0xf3462d).fillTriangle(px - 11, left.y - 3.5, px - 3, left.y, px - 11, left.y + 3.5);
  g.fillStyle(0xffefb2).fillCircle(px - 9, left.y, 1.2);
  g.fillStyle(0x66372a).fillCircle(right.x, right.y, 4.5);
  g.fillStyle(0xffca31).fillCircle(right.x, right.y, 3.2);
  g.fillStyle(0xfff5aa).fillCircle(right.x - 1, right.y - 1, 1.3);
  g.lineStyle(1.4, 0xfff4ba, .84).strokeEllipse(x, y + 6, 40, 15);
  g.fillStyle(0x1a5848).fillEllipse(x, y + 4, 31, 12);
  g.fillStyle(0x83b751).fillEllipse(x - 1, y + 2, 29, 10);
  g.fillStyle(0x33562f).fillEllipse(x, y - 4, 26, 18);
  g.fillStyle(0x98ce54).fillEllipse(x, y - 5, 24, 16);
  g.fillStyle(0xffeaac).fillEllipse(x, y - 2, 16, 9);
  for (const side of [-1, 1]) {
    const a = x + side * 6;
    g.fillStyle(0x3e5328).fillCircle(a, y - 10, 5.7);
    g.fillStyle(0xfff6d4).fillCircle(a, y - 10, 4.4);
    g.fillStyle(0x2c2322).fillCircle(a + .6, y - 10, 3);
    g.fillStyle(0xffffff).fillCircle(a - .4, y - 11.3, 1);
    g.fillStyle(0xfa9982).fillEllipse(x + side * 9, y - 4, 4, 2.2);
    g.fillStyle(0x31562d).fillEllipse(a + side * 2, y + 3, 8, 4.5);
    g.fillStyle(0xbbe76f).fillEllipse(a + side * 2, y + 2.5, 6, 3);
  }
  g.lineStyle(1.6, 0x613921).lineBetween(x - 4, y - 4, x, y - 2)
    .lineBetween(x, y - 2, x + 4, y - 4);
  // The same red hat, blue hatband and plume as in the book.
  g.fillStyle(0x51252a).fillRoundedRect(x - 8, y - 25, 16, 11, 5).fillEllipse(x, y - 15, 26, 5);
  g.fillStyle(0xe04c37).fillRoundedRect(x - 7, y - 24, 14, 10, 4).fillEllipse(x, y - 15, 23, 3);
  g.fillStyle(0xff9a46).fillEllipse(x - 1, y - 22, 9, 2.5);
  g.fillStyle(0x244d79).fillRect(x - 7, y - 19, 15, 3);
  g.lineStyle(3, 0x22475d).lineBetween(x + 6, y - 17, x + 14, y - 25);
  g.lineStyle(1.5, 0x8dcaec).lineBetween(x + 7, y - 18, x + 13, y - 25);
  g.fillStyle(0xffda66).fillCircle(x + 6, y - 17, 2);
  return [left, right];
}

// The cart's tabby on the mill step, paws at ground level.
export function millCat(scene, x, y) {
  const g = scene.add.graphics().setPosition(x, y).setDepth(-.2);
  const ink = 0x522c28, ginger = 0xff973b, stripe = 0xb64b23, cream = 0xfff3cf;
  g.fillStyle(0x402519, .26).fillEllipse(0, -1, 32, 6);

  // Ringed tail curls up behind the left ear.
  for (const [width, colour] of [[7, ink], [4.5, ginger]]) {
    g.lineStyle(width, colour).lineBetween(-9, -5, -16, -7)
      .lineBetween(-16, -7, -19, -12).lineBetween(-19, -12, -19, -17);
    g.fillStyle(colour).fillCircle(-16, -7, width / 2).fillCircle(-19, -12, width / 2);
  }
  g.lineStyle(1.8, stripe).lineBetween(-15, -5, -13, -9).lineBetween(-20, -9, -16, -11);
  g.fillStyle(ink).fillCircle(-18, -17, 4).fillStyle(cream).fillCircle(-18, -17, 2.8);

  g.fillStyle(ink).fillEllipse(-2, -9, 26, 18);
  g.fillStyle(0xe97127).fillEllipse(-2, -9, 23.5, 15.5);
  g.fillStyle(stripe).fillTriangle(-13, -10, -7, -7, -13, -7);
  g.fillStyle(cream).fillEllipse(2, -8, 12, 13);
  for (const foot of [-8, 0, 7]) {
    g.fillStyle(ink).fillEllipse(foot, -2.8, 8, 6);
    g.fillStyle(cream).fillEllipse(foot, -2.8, 6, 4);
  }

  g.fillStyle(ink).fillEllipse(2, -19, 26, 20);
  g.fillStyle(ginger).fillEllipse(2, -19, 23.5, 17);
  g.fillStyle(cream).fillEllipse(2, -15.8, 19, 8.8).fillTriangle(-4, -18, 2, -21, 8, -18);
  for (const side of [-1, 1]) {
    const ear = 2 + 12 * side, eye = 2 + 5 * side;
    g.fillStyle(ink).fillTriangle(ear, -34, ear, -20, 2 + side, -26);
    g.fillStyle(ginger).fillTriangle(ear - 1.2 * side, -31.5, ear - side, -19, 2 + side, -24);
    g.fillStyle(0xffb29b).fillTriangle(ear - 2 * side, -29, ear - 2 * side, -23, ear - 6 * side, -25);
    g.fillStyle(stripe).fillTriangle(eye - 2, -27, eye + 2, -27, eye, -23);
    g.lineStyle(1.8, ink).lineBetween(eye - 2.2, -19, eye, -21).lineBetween(eye, -21, eye + 2.2, -19);
    g.lineStyle(1, ink).lineBetween(2, -15.5, 2 + 2 * side, -14).lineBetween(2 + 2 * side, -14, eye, -15);
    g.fillStyle(0xfb9275).fillEllipse(eye + 2 * side, -17, 3.5, 1.8);
  }
  g.fillStyle(stripe).fillTriangle(0, -27.5, 4, -27.5, 2, -22);
  g.fillStyle(ink).fillTriangle(0, -17, 4, -17, 2, -15);
  g.lineStyle(6, ink).lineBetween(8, -5, 16, -13).lineStyle(4, ginger).lineBetween(8, -5, 16, -13);
  g.fillStyle(ink).fillCircle(17, -14, 5).fillStyle(cream).fillCircle(17, -14, 3.8);
  g.fillStyle(0xe77d69).fillCircle(17, -13.5, 1.7);
  return g;
}

// Ember's paws rest on the far edge of the table.
export function paintEmber(g, x, y) {
  const ink = 0x512e33, mint = 0x8bd6ae, teal = 0x499d80, gold = 0xffd35b;
  g.fillStyle(ink).fillTriangle(x - 5, y - 23, x, y - 31, x + 5, y - 23);
  g.fillStyle(teal).fillTriangle(x - 4, y - 23, x, y - 29, x + 4, y - 23);
  for (const side of [-1, 1]) {
    const part = (colour, points) => {
      const shape = points.map(([dx, dy]) => ({x: x + side * dx, y: y + dy}));
      g.fillStyle(colour).fillPoints(shape, true).lineStyle(1.2, ink).strokePoints(shape, true);
    };
    // Scalloped wings, the little ear below each horn, and its gold ridge.
    part(0xffb339, [[10,-8],[16,-14],[18,-20],[22,-16],[23,-11],[23,-6],[19,-7],[17,-4],[13,-5],[9,-2]]);
    g.lineStyle(1, 0xbc632d).lineBetween(x + 18 * side, y - 18, x + 19 * side, y - 7);
    g.lineStyle(1.3, 0xffefa3).lineBetween(x + 19 * side, y - 17, x + 21 * side, y - 13);
    part(gold, [[5,-23],[9,-26],[12,-30],[13,-25],[11,-20]]);
    g.lineStyle(1, 0xbe6a31).lineBetween(x + 9 * side, y - 25, x + 12 * side, y - 24);
    part(teal, [[10,-20],[16,-22],[15,-17],[11,-14]]);
  }
  g.fillStyle(ink).fillEllipse(x, y - 15, 27, 23).fillEllipse(x, y - 4, 21, 11);
  g.fillStyle(teal).fillEllipse(x, y - 4, 18, 9);
  g.fillStyle(0xffe7a6).fillEllipse(x, y - 3, 11, 7);
  g.fillStyle(mint).fillEllipse(x, y - 15, 24.5, 20.5);
  g.fillStyle(0xb5e9b3).fillEllipse(x, y - 21, 17, 6);
  g.fillStyle(ink).fillEllipse(x, y - 10, 18, 11);
  g.fillStyle(0xfff4c9).fillEllipse(x, y - 10, 16, 9);
  g.fillStyle(ink).fillEllipse(x, y - 9, 7, 4);
  g.fillStyle(0xff9678).fillEllipse(x, y - 8, 4, 1.8);
  for (const side of [-1, 1]) {
    const eye = x + side * 6, paw = x + side * 10;
    g.fillStyle(teal).fillEllipse(x + 2 * side, y - 22, 1.8, 3).fillCircle(x + 2.3 * side, y - 12.4, .85);
    g.lineStyle(1.8, ink).strokePoints([
      {x: eye - 2.5, y: y - 16.5}, {x: eye, y: y - 18.6}, {x: eye + 2.5, y: y - 16.5}
    ], false);
    g.fillStyle(0xff9680).fillEllipse(x + side * 9.4, y - 14, 4, 2.3);
    g.fillStyle(ink).fillEllipse(paw, y - 2, 10, 8);
    g.fillStyle(mint).fillEllipse(paw, y - 2, 7.7, 5.8);
    g.fillStyle(0xffad7e).fillEllipse(paw, y - 1.1, 3.6, 2.1);
    for (const toe of [-1, 0, 1]) g.fillStyle(0xffe595).fillCircle(paw + toe * 2, y - 3.4 + .5 * Math.abs(toe), .8);
  }
}

// Nuria at the stall, the quill tucked behind her ear and her bag buckled.
export function paintNuria(g, x, y) {
  const ink = 0x512e33, fur = 0xbb6835, honey = 0xffe2a6, gold = 0xffcb55;
  function oval(dx, dy, w, h, fill, rim = 0) {
    if (rim) g.fillStyle(ink).fillEllipse(x + dx, y + dy, w, h);
    g.fillStyle(fill).fillEllipse(x + dx, y + dy, w - 2 * rim, h - 2 * rim);
  }
  function patch(fill, points, width = 1.1) {
    const p = points.map(([dx, dy]) => ({x: x + dx, y: y + dy}));
    g.fillStyle(fill).fillPoints(p, true);
    if (width) g.lineStyle(width, ink).strokePoints(p, true);
  }

  // Tail, feet and the two crossed straps over her cream bib.
  patch(0x9e502e, [[-4,-4],[-15,-4],[-20,-7],[-21.3,-11.5],[-16,-9],[-7,-12]]);
  for (const s of [-1, 1]) oval(6 * s, -2.5, 12, 7, 0x884027, 1.2);
  oval(0, -14, 26, 27, fur, 1.3);
  oval(0, -13, 17, 20, honey);
  patch(0x269d96, [[-11,-10],[7,-24],[11,-19],[-7,-5]]);
  g.lineStyle(1, gold).lineBetween(x - 9, y - 10, x + 7, y - 22)
    .lineBetween(x - 7, y - 7, x + 9, y - 19);
  patch(0xb5652d, [[-10,-20],[-6,-23],[14,-11],[12,-8]]);
  oval(0, -16, 6.5, 6.5, gold, 1);
  oval(0, -16, 3, 3, 0x287d79);

  // Feather and round ears.
  patch(0x2ab5ad, [[9,-41],[10,-48],[14,-52],[14,-50],[17,-53],[21.8,-54.7],[21,-50],[19,-47],[21,-47],[17,-43],[12,-41]]);
  patch(0x237c8d, [[11,-42],[21,-54],[17,-46],[19,-46],[16,-43]], 0);
  g.lineStyle(1, 0xffef9d).lineBetween(x + 10, y - 41, x + 20, y - 53)
    .lineBetween(x + 15, y - 47, x + 18, y - 48);
  for (const s of [-1, 1]) {
    oval(13 * s, -40, 10, 10, 0xd48742, 1.2);
    oval(13 * s, -40, 6, 6, 0x963828);
  }
  patch(ink, [[-9,-44],[-10,-49],[-4,-48],[0,-51],[0,-48],[6,-50],[4,-43]], 0);
  oval(0, -34, 32, 27, fur, 1.4);
  patch(fur, [[-7,-43],[-8,-47.5],[-3,-46.3],[-1,-48.5],[-1,-46],[4,-48],[2,-43]], 0);
  oval(-1, -41, 18, 8, 0xd98745);
  oval(-2, -44, 7, 1.4, 0xffbe68);
  oval(0, -30, 28, 16, honey);
  for (const s of [-1, 1]) {
    oval(s * 5, -34, 12, 14, honey);
    const eye = s * 6;
    g.lineStyle(1, 0x773628).lineBetween(x + eye - 2, y - 39.6, x + eye, y - 40.4)
      .lineBetween(x + eye, y - 40.4, x + eye + 2, y - 39.6);
    oval(eye, -34.5, 6.4, 7.6, 0xfff7d6, .8);
    oval(eye + .4, -34.4, 4.6, 6, 0x381d23);
    oval(eye - .5, -35.7, 1.9, 1.9, 0xfffeea);
    oval(eye + 1, -33, 1, 1, gold);
    g.lineStyle(.9, ink).lineBetween(x + 8 * s, y - 29, x + 19 * s, y - 30)
      .lineBetween(x + 8 * s, y - 27.5, x + 17 * s, y - 25);
  }
  oval(-10, -31, 4.5, 2.3, 0xf3926a);
  oval(10.6, -31, 3.1, 2, 0x43506b);
  for (const dx of [9, 10.6, 12.2]) oval(dx, dx === 10.6 ? -33 : -32.4, 1.2, 1.3, 0x43506b);
  oval(0, -29.5, 15, 8.5, 0xfff3cf);
  oval(0, -31.5, 7, 4, 0x43212b);
  oval(-1.3, -32.3, 2.4, 1.1, honey);
  oval(0, -26.5, 5.6, 4, 0x813135, .8);
  oval(0, -25.7, 3, 1.5, 0xff9074);
  g.lineStyle(1, ink).lineBetween(x, y - 30, x, y - 28).lineBetween(x - 4, y - 29, x, y - 27)
    .lineBetween(x, y - 27, x + 4, y - 29);

  g.fillStyle(ink).fillRoundedRect(x + 4, y - 15, 16, 13, 2.5);
  g.fillStyle(0xb4542c).fillRoundedRect(x + 5, y - 14, 14, 11, 2);
  patch(0xee9337, [[5,-14],[19,-14],[19,-9],[12,-8],[5,-9]]);
  g.fillStyle(ink).fillRoundedRect(x + 9.5, y - 11, 5, 7, 1);
  g.fillStyle(gold).fillRect(x + 10.5, y - 10, 3, 3).fillCircle(x + 12, y - 5.5, .7);
  g.fillStyle(ink).fillRect(x + 11.2, y - 9.2, 1.6, 1.4);
  g.lineStyle(.8, honey).lineBetween(x + 6, y - 10.5, x + 9, y - 10)
    .lineBetween(x + 15, y - 10, x + 18, y - 10.5);
  for (const [px, py] of [[-10,-17],[14,-16]]) {
    oval(px, py, 9, 8, 0xd88746, 1.2);
    for (const tip of [-1, 1]) {
      const finger = x + px + tip;
      g.lineStyle(.9, 0x813b27).lineBetween(finger, y + py - 3, finger + .3, y + py - 1);
    }
  }
}
