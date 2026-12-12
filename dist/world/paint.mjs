// Ground points stay in world units. The atlas is drawn at twice game size.
const atlas = 'willowbank';
export const hasArt = (scene, name) => scene.textures.exists(atlas) && scene.textures.get(atlas).has(name);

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

export function sprite(scene, name, x, y, width, depth = 0) {
  const art = scene.add.image(x, y, atlas, name).setOrigin(.5, 1).setDepth(depth);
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
  let house = 0;
  objects.data.forEach((tile, index) => {
    const col = index % width, row = Math.floor(index / width);
    const x = (col + .5) * size, y = (row + 1) * size - 5;
    if (tile === 10) {
      const name = ['farmhouse', 'cafe', 'cottage', 'shop'][house++];
      const cx = x + size * 1.5, bottom = y + 2 * size;
      shadow(scene, cx + 6, bottom - 17, 199, 52, -1.5);
      sprite(scene, hasArt(scene, name) ? name : 'farmhouse', cx, bottom + 7, 192, -1);
    } else if (tile === 7) {
      const river = row >= 14;
      const frame = river ? 'willow' : 'tree';
      const w = (river ? 98 : 76) + (index * 37 % 23);
      shadow(scene, x + 7, y - 4, w * .8, 22, -1.5);
      const crown = sprite(scene, frame, x, y, w, -1.2);
      crown.setFlipX(index % 3 === 0);
      if (index % 5 === 1) crown.setTint(0xf0fbd5);
    } else if (tile === 6) {
      shadow(scene, x + 3, y - 7, 47, 17, -1.7);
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

export function paintedHero(scene, x, y) {
  const shade = shadow(scene, 1, -1, 35, 11, 0);
  const legs = scene.add.graphics().setVisible(false);
  const person = sprite(scene, 'hero', 0, 0, 40);
  const group = scene.add.container(x, y, [shade, legs, person]);
  let distance = 0, beforeX = x, beforeY = y;

  // During a stride draw articulated knees and boots behind the blue coat.
  // The leading boot plants while the other comes through. A jump to a
  // destination has no intervening footsteps.
  function stride(phase, side, across, forward) {
    const hip = 1 + 3.5 * side, base = -15 - side;
    const swing = Math.max(0, Math.sin(phase));
    const foot = hip + across * 8 * Math.cos(phase);
    const ground = -1 - side - 4 * swing + forward * 5 * Math.cos(phase);
    const knee = (hip + foot) / 2 + 3 * swing, bend = (base + ground) / 2 - swing;
    for (const [width, colour] of [[5, 0x492e28], [3.6, side === 1 ? 0x443437 : 0x5a4943]]) {
      legs.lineStyle(width, colour).lineBetween(hip, base, knee, bend).lineBetween(knee, bend, foot, ground - 3);
    }
    legs.fillStyle(0x452926).fillRoundedRect(foot - 2.6, ground - 6.5, 5.3, 6, 1)
      .fillRoundedRect(foot - 2.6, ground - 3.7, 8.1, 4, 1.7);
    legs.fillStyle(side === 1 ? 0x815039 : 0xa7633f).fillRoundedRect(foot - 1.9, ground - 5.8, 4, 4.7, 1)
      .fillRoundedRect(foot - 1.8, ground - 3, 6.6, 2.2, 1);
    legs.lineStyle(1, 0xeaab68).lineBetween(foot - 1.5, ground - 4.8, foot + 1.2, ground - 4.8);
  }
  group.step = (time, flying, still) => {
    const dx = group.x - beforeX, dy = group.y - beforeY;
    const travel = Math.hypot(dx, dy);
    beforeX = group.x;
    beforeY = group.y;
    const walking = !still && !flying && travel > .01 && travel < 25;
    if (walking !== legs.visible) {
      legs.setVisible(walking);
      if (walking) person.setCrop(0, 0, person.width, 135);
      else person.setCrop();
    }
    if (walking) {
      distance += travel;
      const phase = distance * Math.PI / 25;
      legs.clear();
      for (const side of [1, -1]) {
        stride(phase + (side < 0 ? Math.PI : 0), side, Math.abs(dx) / travel, dy / travel);
      }
      person.y = -1.7 * Math.sin(phase) ** 2;
    } else {
      person.y = flying ? -12 - (still ? 0 : Math.sin(time / 330) * 2) : 0;
    }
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

export function portrait(scene, id) {
  const frame = actorFrames[id]?.[0];
  return frame && hasArt(scene, frame) ? stamp(scene, frame, '') : '';
}

export function paintActor(scene, actor) {
  const [name, width] = actorFrames[actor.item ?? actor.id] ?? [];
  if (!name || !hasArt(scene, name)) return null;
  const item = Boolean(actor.item);
  const shade = shadow(scene, 2, 0, width * .94, width * .32, 0);
  const picture = sprite(scene, name, 0, item ? -3 : 1, width);
  const marker = scene.add.container(actor.x, actor.y, [shade, picture]).setDepth(.25);
  if (actor.crossing) {
    // Moor beside the steps, out of the way of the traveller and postmaster.
    marker.x += actor.id === 'ferry-island' ? 42 : -44;
    marker.y += actor.id === 'ferry-island' ? 65 : -24;
    actor.moored = true;
    shade.setFillStyle(0x2f7778, .38);
  }
  if (actor.site) {
    // A plaque belongs on the façade even when the merchant steps aside.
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

export function paintBarn(scene, actor) {
  if (!hasArt(scene, 'barn') || !hasArt(scene, 'repaired')) return;
  const x = actor.x - 74, y = actor.y + 65;
  shadow(scene, x + 2, y - 10, 111, 29, -.8);
  actor.onBuilding = p => Math.abs(p.x - x) < 44 && p.y < y && p.y > y - 72;
  const building = sprite(scene, 'barn', x, y, 104, -.65);
  const flag = scene.add.graphics().setDepth(-.6).setPosition(x + 31, y - 57);
  actor.changeBarn = (mended, colour) => {
    building.setFrame(mended ? 'repaired' : 'barn');
    flag.clear();
    if (!mended) return;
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
  g.fillStyle(0x9b3930).fillCircle(x, y + 1, 6);
  g.fillStyle(0xe66242).fillCircle(x, y, 5);
  g.fillStyle(0xffefaa);
  if (seal === 'shell') {
    g.fillEllipse(x, y, 7, 5).fillRect(x - 2, y + 2, 4, 1);
    g.lineStyle(1, 0xc25c35).lineBetween(x, y - 2, x, y + 1);
  } else if (seal === 'leaf') {
    g.fillTriangle(x - 3, y + 3, x + 2, y + 2, x + 3, y - 3);
    g.fillTriangle(x - 3, y + 3, x - 2, y - 2, x + 3, y - 3);
  } else {
    g.fillTriangle(x, y - 4, x + 3, y + 3, x - 3, y + 3);
    g.fillTriangle(x - 4, y - 1, x + 4, y - 1, x, y + 2);
  }
}

export function hatInMarsh(g, {morning, later}, x, y) {
  g.fillStyle(0x62452a).fillRoundedRect(x - 26, y - 29, 7, 37, 2);
  g.fillStyle(0xe6c075).fillRect(x - 25, y - 28, 5, 35);
  for (let i = 0; i <= 5; i++) g.fillStyle(0x634220).fillRect(x - 25, y - 3 - i * 4, 3, 1);
  g.fillStyle(0xc84432).fillRoundedRect(x - 31, y - 5 - morning * 4, 10, 4, 1);
  g.fillStyle(0x6b4b2b).fillCircle(x - 18, y - 3 - later * 4, 3.5);
  g.fillStyle(0xffdb56).fillCircle(x - 18, y - 3 - later * 4, 2.5);
  g.fillStyle(0x1a5848).fillEllipse(x, y + 4, 31, 12);
  g.fillStyle(0x83b751).fillEllipse(x - 1, y + 2, 29, 10);
  g.fillStyle(0x33562f).fillEllipse(x, y - 5, 23, 17);
  g.fillStyle(0x96c951).fillEllipse(x, y - 5, 20, 14);
  g.fillStyle(0xffeaac).fillEllipse(x, y - 2, 13, 8);
  for (const side of [-6, 6]) {
    g.fillStyle(0x3e692f).fillCircle(x + side, y - 11, 5.3);
    g.fillStyle(0xfff6d4).fillCircle(x + side, y - 11, 4);
    g.fillStyle(0x2c2322).fillCircle(x + side + 1, y - 11, 2.4);
  }
  g.fillStyle(0x703220).fillRoundedRect(x - 7, y - 23, 14, 9, 3);
  g.fillStyle(0xf9b849).fillRoundedRect(x - 6, y - 22, 12, 8, 2);
  g.fillStyle(0xc75035).fillRect(x - 6, y - 18, 12, 3);
  g.fillStyle(0xf9bd50).fillEllipse(x, y - 15, 22, 3);
}
