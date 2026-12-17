// Willowbank, over the original 48 px Tiled grid. Only the walk model decides
// where feet can go. The paint is baked once, including the varied brushwork.
import {rng} from './core.mjs';
import {seasonForMonth} from './garden-core.mjs';

const tau = Math.PI * 2, north = -224;
const flowers = 3, sand = 4, waterTile = 5, tree = 7, soil = 8, lightGrass = 9;
const petalColours = ['#ef8586', '#f5b5a4', '#f1c84a', '#fff8d9', '#fffdf1', '#c192b2'];

// Sweep the main lane north round the twin rocks, through the meadow and
// under the town eaves. Narrower footpaths lead down to the kitchen garden,
// the marsh, and the landing. Coordinates here are brush strokes in farm space.
const lanes = [
  [44, 'M216 299 C216 350 258 361 317 361 S436 398 474 344 S568 310 626 308 C692 306 675 355 758 360 S856 339 940 363 S1062 364 1103 340'],
  [34, 'M879 359 C919 460 859 481 891 565 S903 694 881 773 Q870 822 907 896'],
  [26, 'M216 348 C172 373 136 323 111 368 S84 438 114 454 Q126 461 127 492'],
  [30, 'M233 350 Q246 388 223 416'],
  [28, 'M332 360 Q361 364 366 403'],
  [22, 'M1085 350 C1230 285 1345 417 1454 358 S1547 334 1588 356 Q1689 388 1700 312 T1752 216'],
  [22, 'M1500 341 C1490 425 1510 528 1631 559 S1810 565 1881 539'],
  [24, 'M890 597 C950 597 928 668 973 668 H1193 C1247 668 1217 842 1277 916'],
  [20, 'M97 410 C37 460 89 508 63 550 S106 621 114 670 Q76 818 168 840 T408 888'],
  [19, 'M886 730 Q864 786 792 792'],
  [21, 'M1772 644 C1708 668 1718 774 1753 823 S1874 868 1877 927'],
];

function stroke(c, path, colour, width) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke(path);
}

function dab(c, colour, x, y, w, h, angle = 0) {
  c.fillStyle = colour;
  c.beginPath();
  c.ellipse(x, y, w, h, angle, 0, tau);
  c.fill();
}

function wash(c, x, y, radius, colour) {
  const fade = c.createRadialGradient(x, y, 0, x, y, radius);
  fade.addColorStop(0, colour);
  fade.addColorStop(1, colour.slice(0, 7) + '00');
  c.fillStyle = fade;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function swatch(c, x, y, width, height, colour, grain) {
  c.fillStyle = colour;
  c.beginPath();
  for (let i = 0; i < 13; i++) {
    const a = i * tau / 13, r = .85 + grain() * .26;
    c.lineTo(x + width * Math.cos(a) * r, y + (height * Math.sin(a) - width * .18 * Math.cos(a)) * r);
  }
  c.fill();
}

// Walk the exposed edges of the water tiles. The mainland runs east to
// west, and an island returns to its first vertex. Round only the last few
// pixels at each corner, so the visible bank follows the collision edge.
function coastline(map, ground) {
  const {width, height, tilewidth: t} = map;
  const edges = new Map();
  const vertex = (x, y) => y * (width + 1) + x;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (ground[i] === waterTile) continue;
      const nw = vertex(x, y), sw = vertex(x, y + 1);
      if (ground[i - width] === waterTile) edges.set(nw, nw + 1);
      if (x + 1 < width && ground[i + 1] === waterTile) edges.set(nw + 1, sw + 1);
      if (ground[i + width] === waterTile) edges.set(sw + 1, sw);
      if (x && ground[i - 1] === waterTile) edges.set(sw, nw);
    }
  }
  const land = new Path2D(), shore = new Path2D();
  const grain = rng(338);
  while (edges.size) {
    const start = [...edges.keys()].find(k => k % (width + 1) === width) ?? edges.keys().next().value;
    const points = [];
    let k = start;
    while (edges.has(k)) {
      const next = edges.get(k);
      edges.delete(k);
      const x = (k % (width + 1)) * t, y = Math.floor(k / (width + 1)) * t;
      const dx = (next % (width + 1)) * t - x, dy = Math.floor(next / (width + 1)) * t - y;
      for (const s of [.23, .42, .61, .77]) {
        const jiggle = (grain() - .5) * .095;
        points.push([x + s * dx + jiggle * dy, y + s * dy - jiggle * dx]);
      }
      k = next;
    }
    const island = k === start;
    if (!island) {
      points.unshift([width * t + 48, points[0][1]]);
      points.push([-48, points.at(-1)[1]]);
    }
    const line = new Path2D();
    line.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i], [u, v] = points[i + 1] ?? (island ? points[0] : points[i]);
      line.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2);
    }
    if (island) line.closePath();
    shore.addPath(line);
    if (!island) { line.lineTo(-48, -48); line.lineTo(width * t + 48, -48); }
    line.closePath();
    land.addPath(line);
  }
  return {land, shore};
}

function blades(c, x, y, h, colour, rand) {
  c.fillStyle = colour;
  c.beginPath();
  for (let i = -2; i <= 2; i++) {
    const dx = i * h * .24, tip = y - h * (.36 + .7 * rand());
    c.moveTo(x + dx * .62, y);
    c.quadraticCurveTo(x + dx, y - h * .6, x + dx * 1.6 + 1, tip);
    c.lineTo(x + dx * .62 + h * .19, y - 1);
  }
  c.fill();
}

function blossoms(c, x, y, rand) {
  const colour = petalColours[Math.floor(rand() * petalColours.length)];
  swatch(c, x, y, 21, 7, '#66824a49', rand);
  for (let i = 0; i < 6; i++) {
    const a = x - 15 + rand() * 30, b = y + rand() * 12 - 6, r = .8 + rand() * 1.4;
    blades(c, a - r, b + 4, 7, '#5d7945b3', rand);
    dab(c, '#79634b88', a, b + .9, r * 1.8, r * 1.4);
    dab(c, colour, a - r, b, r, r * .8);
    dab(c, colour, a, b - r, r, r);
    dab(c, colour, a + r, b, r, r);
    dab(c, '#ebb342', a, b, r * .62, r * .62);
  }
}

function meadow(c, x, y, gid, rand) {
  swatch(c, x, y, 53, 28, gid === lightGrass ? '#ffee9929' : '#699a6411', rand);
  for (let i = 0; i < 5; i++) {
    const a = x + rand() * 59 - 30, b = y + rand() * 55 - 28;
    dab(c, i % 2 ? '#567b4823' : '#fff9a62a', a, b, 3 + rand() * 13, 1 + rand() * 3, -.18);
    if (i < 2) blades(c, a, b, 3 + rand() * 6, rand() < .85 ? '#576f42ab' : '#fff1a780', rand);
  }
  if (gid === flowers || rand() < .095) blossoms(c, x + rand() * 23 - 11, y + rand() * 22 - 11, rand);
}

// A frond curls out of the leaf mould. A pale ridge runs along each pair
// of leaflets, leaving the shadow between neighbouring fans unbroken.
function fern(c, x, y, size, r) {
  dab(c, '#234c3d68', x + size * .22, y, size, size * .26);
  c.save();
  c.translate(x, y);
  c.scale(size / 20, size / 20);
  for (const side of [-1, 1, -.5, .5, 0]) {
    const spread = side * (14 + 6 * r()), h = 21 + 7 * r() - Math.abs(side) * 13;
    const frond = new Path2D();
    frond.moveTo(0, 0);
    frond.quadraticCurveTo(spread * .44, -h - 4, spread, -h);
    stroke(c, frond, '#345837', 1.8);
    for (let i = 1; i <= 5; i++) {
      const t = i / 6, a = spread * t, b = -h * t * (2 - t) - 8 * t * (1 - t);
      const tilt = Math.atan2(spread, 2 * h * (1 - t) + 8 * (1 - 2 * t));
      for (const d of [-1, 1]) {
        const angle = tilt + d * .88;
        const u = a + 2 * Math.sin(angle), v = b - 2 * Math.cos(angle);
        dab(c, '#34613c', u, v, 1.9, 5 - .5 * i, angle);
        dab(c, d < 0 ? '#94bc50' : '#689c48', u - .4, v - .9, 1.35, 4.4 - .5 * i, angle);
      }
    }
    dab(c, '#c5d968', spread, -h - .7, 1.5, 3.5, side * 1.56);
  }
  c.restore();
}

// At the camera's northern limit the woods disappear into blue-green
// mist. The far bank is just paint, with no extra tiles or live sprites.
function treeline(c, width, frame, visible) {
  const r = rng(416);
  const shade = c.createLinearGradient(0, north, 0, 65);
  for (const [s, colour] of [[0, '#78a18d'], [.4, '#375f54'], [.72, '#1e453e'], [1, '#335b4200']]) {
    shade.addColorStop(s, colour);
  }
  c.fillStyle = shade;
  c.fillRect(0, north, width + 2, 65 - north);
  if (frame) {
    const {source, cutX, cutY, cutWidth: w, cutHeight: h} = frame;
    for (const [y, span, haze] of [[-161, 90, '#638f81b0'], [-117, 112, '#315f52ad'], [-58, 130, '#234b45a1'], [-4, 122, '#1a42383a']]) {
      for (let x = -45; x < width + 85; x += span * (.38 + r() * .28)) {
        const wide = span * (.83 + r() * .44), tall = wide * (.75 + r() * .28);
        const root = y - r() * 31, flip = r() < .5;
        if (!visible(x - wide * .5, 0) && !visible(x + wide * .5, 0)) continue;
        dab(c, '#102e3082', x + 6, root - 3, wide * .33, 10);
        c.save();
        c.translate(x, root);
        if (flip) c.scale(-1, 1);
        c.drawImage(source.image, cutX, cutY, w, h, -wide * .5, -tall, wide, tall);
        c.restore();
      }
      c.fillStyle = haze;
      c.fillRect(0, north, width + 2, -north);
    }
  }
  for (let x = -14; x < width + 32; x += 18 + r() * 20) {
    const y = 1 - 11 * r(), seed = rng(x * 137);
    if (!visible(x, 0)) continue;
    const rise = 6 + 14 * seed() + 9 * Math.sin(x * .025);
    swatch(c, x, y - 6, 30, 10, '#29523eae', seed);
    for (let i = 0; i < 8 + rise * .53; i++) {
      const a = x + 45 * seed() - 22, angle = seed() * 2 - 1;
      const b = y - seed() * rise * (1 - Math.abs(a - x) / 30);
      dab(c, '#25553b', a, b + 1, 4, 7, angle);
      dab(c, i % 4 ? '#598b47' : '#96af48', a - 1, b - 1, 3, 6, angle);
      dab(c, '#c2d56185', a - 2, b - 4, 1.2, 2.5, angle);
    }
    if (seed() < .46) fern(c, x, y + 7, 13 + 14 * seed(), seed);
  }
}

function glade(c) {
  const r = rng(973);
  // The eastern spur catches a shaft of morning light. Keep the clearing
  // open even after the mushrooms have been carried home.
  wash(c, 1840, 111, 358, '#154f48b5');
  wash(c, 1568, 149, 217, '#205945ab');
  for (const [x, y, radius] of [[1607, 210, 79], [1718, 227, 133], [1823, 211, 122], [1697, 313, 95]]) {
    wash(c, x, y, radius, '#fff190a5');
  }
  for (const [x, y] of [[1509, 98], [1587, 133], [1622, 71], [1703, 118], [1778, 71],
    [1869, 102], [1953, 174], [2026, 134], [2080, 241], [1942, 293], [1883, 265],
    [1785, 298], [1656, 231], [1585, 281], [1519, 230], [2027, 335], [1870, 31], [1972, 62], [2092, 46]]) {
    swatch(c, x, y, 66, 32, '#184e4440', r);
    for (let i = 0; i < 34; i++) {
      const a = x + r() * 136 - 66, b = y + r() * 62 - 32 - (a - x) * .22;
      const tint = i % 4 ? '#15493b3b' : '#f8eb8a65';
      dab(c, tint, a, b, 4 + r() * 12, 2 + r() * 4, -.37);
      dab(c, tint, a + 9, b + 4, 2 + r() * 4, 1.5, -.4);
      if (i % 4 === 0) blades(c, a, b, 4 + r() * 7, '#41643bc4', r);
      if (i % 9 === 0) {
        const angle = r() * 2 - 1;
        dab(c, '#844d3299', a, b + 1.3, 5, 2.1, angle);
        dab(c, i % 2 ? '#da9640' : '#e1be56', a, b, 4.5, 1.8, angle);
      }
    }
  }
  for (const [x, y, size] of [[1547, 101, 21], [1600, 114, 14], [1637, 119, 23],
    [1717, 151, 16], [1789, 115, 18], [1824, 127, 11], [1860, 160, 20], [1932, 202, 24],
    [1992, 140, 21], [2088, 90, 17], [2016, 277, 15], [1901, 252, 23], [1881, 262, 11],
    [1833, 299, 19], [1624, 291, 16], [1640, 285, 11], [1501, 232, 14], [1551, 220, 20],
    [1821, 61, 12], [1969, 79, 17], [1990, 82, 11], [2085, 39, 16]]) {
    fern(c, x, y, size, r);
  }
}

function kitchenGarden(c, x, y, rand, season) {
  if (season !== 'summer') {
    seasonalPlants(c, x, y, rand, season);
    return;
  }
  const row = Math.floor(y / 48);
  const shade = ['#457340', '#668541', '#527a44'][row % 3];
  for (let i = -1; i <= 1; i++) {
    const top = y + i * 14;
    dab(c, '#69442944', x, top, 28, 4);
    dab(c, '#ffcd7c55', x, top - 5, 26, 2);
  }
  for (const dx of [-11, 11]) {
    for (const dy of [-8, 13]) {
      const a = x + dx + rand() * 6 - 2, b = y + dy + rand() * 5 - 2;
      dab(c, '#613c31a1', a + 3, b + 2, 9, 4);
      for (let n = -1; n <= 1; n++) {
        const lx = a + n * (3.4 + 3 * rand()), ly = b - 4 + Math.abs(n) * 2 + rand() * 2;
        dab(c, shade, lx, ly, 4.7, 7, n * .98);
        dab(c, n === 0 ? '#b9d25d' : rand() < .45 ? '#aec759' : '#86ac47', lx - .8, ly - 1, 3.6, 5.5, n * .98);
        dab(c, '#e1e28f', lx - 1.2, ly - 2, .55, 3.7, n * .98);
      }
      if (row % 3 !== 0 && rand() > .32) {
        dab(c, '#8f4e36', a, b, 5.7, 4.6);
        dab(c, row % 3 === 1 ? '#df5741' : '#efa836', a - .6, b - 1, 5, 4);
        dab(c, '#ffe7a1', a - 2, b - 2, 1.5, 1);
      }
    }
  }
}

// Small painted changes stay inside the original beds. The surrounding
// evergreen valley and every walkable/pickable object retain their own season.
function seasonalPlants(c, x, y, rand, season) {
  for (const dy of [-11, 6, 22]) {
    dab(c, season === 'winter' ? '#736b5a55' : '#66422d50', x, y + dy, 27, 2.4);
    dab(c, season === 'winter' ? '#dce7d5bb' : '#efc17b55', x, y + dy - 2, 25, 1.3);
  }
  for (const dx of [-12, 11]) for (const dy of [-7, 13]) {
    const a = x + dx + rand() * 4 - 2, b = y + dy + rand() * 3 - 1;
    dab(c, '#62442d68', a + 1, b + 2, 7.5, 3);
    if (season === 'spring') {
      // Pea shoots uncurl around short twig supports; pale blossom catches light.
      const stem = new Path2D(`M${a} ${b}q-3 -8 1 -16q6 -7 8 -1q-1 5 -5 2`);
      stroke(c, stem, '#487453', 1.7);
      dab(c, '#609c65', a - 4, b - 7, 3.5, 5.5, -.8);
      dab(c, '#a3c97d', a - 4.8, b - 8.1, 2, 3.6, -.8);
      dab(c, '#83b470', a + 3, b - 4, 3.3, 5, .9);
      if (dy < 0 && rand() > .35) {
        dab(c, '#bf8f7d66', a + 2, b - 15, 3, 2);
        dab(c, '#fff2cf', a + 1, b - 16, 2.8, 2.1, -.4);
        dab(c, '#e5b2ba', a + 3, b - 14.5, 1.8, 1.8);
      }
    } else if (season === 'autumn') {
      // Dry stems, little rattling pods and copper leaves; a late green shoot remains.
      const stem = new Path2D(`M${a} ${b}q-2 -8 1 -18m0 6 5-4m-5 9-6-5`);
      stroke(c, stem, '#8b6946', 1.7);
      dab(c, '#a55f3f', a - 5, b - 7, 3.5, 6, -.95);
      dab(c, '#dba14d', a - 5.8, b - 8, 2.4, 4.5, -.95);
      dab(c, '#b57840', a + 6, b - 10, 2.8, 6.5, .2);
      dab(c, '#efca83', a + 5.2, b - 10.8, 1, 5, .2);
      for (let seed = 0; seed < 3; seed++) dab(c, '#815634', a + 6, b - 13 + seed * 3, .9, .8);
      if (dx < 0 && dy > 0) {
        dab(c, '#587f4a', a + 3, b - 3, 2, 4, .8);
        dab(c, '#a8b86b', a + 2.5, b - 4, .9, 2.8, .8);
      }
      dab(c, '#d69a54', a - 6, b + 2, 4, 2, -.3);
    } else {
      // Frost rims the furrows rather than whitening the whole green world.
      dab(c, '#cbdad0', a, b + 1, 8, 3.2, -.1);
      dab(c, '#f3f2db', a - 1.5, b - .2, 6, 1.7, -.1);
      const stalk = new Path2D(`M${a+3} ${b}l-1-9m0 3-3-3m3 1 3-3`);
      stroke(c, stalk, '#95836a', 1.6);
      dab(c, '#e5ead8', a + 2, b - 9, 2.4, 1.5);
      // A tiny hardy leaf is visibly alive even in the quiet winter bed.
      if (dx < 0 && dy > 0) {
        dab(c, '#497b64', a - 3, b - 3, 2.8, 4.5, -.6);
        dab(c, '#91b998', a - 3.5, b - 4, 1.3, 3, -.6);
        dab(c, '#f6f3d9', a - 4.6, b - 5.5, .8, 2, -.6);
      }
    }
  }
}

function beds(c, eachTile, season, earth) {
  for (const y of [480, 528, 576]) {
    const bed = new Path2D();
    bed.roundRect(97, y + 3, 238, 42, 15);
    stroke(c, bed, '#697332', 5);
    stroke(c, bed, '#f8d391', 2);
    c.fillStyle = {spring: '#a67f53', summer: '#b48255', autumn: '#aa754d', winter: '#a39b7b'}[season];
    c.fill(bed);
    if (earth) {
      c.save();
      c.globalAlpha = season === 'winter' ? .38 : .72;
      c.fillStyle = earth;
      c.fill(bed);
      c.restore();
    }
    c.save();
    c.clip(bed);
    eachTile((x, py, gid, rand) => {
      if (gid === soil && py > y && py < y + 48) kitchenGarden(c, x, py, rand, season);
    });
    c.restore();
  }
}

// Sample each centre line once. A broken rim and two lightly worn tracks
// along the tangent give the paths a hand-painted edge at every zoom.
function cartTracks() {
  const rand = rng(45);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const tracks = [];
  for (const [width, d] of lanes) {
    svg.setAttribute('d', d);
    const length = svg.getTotalLength();
    const rim = new Path2D(), left = [], right = [], details = [];
    let prev = svg.getPointAtLength(0);
    for (let s = 0; s < length; s += 3) {
      const p = svg.getPointAtLength(s), next = svg.getPointAtLength(Math.min(s + 3, length));
      const angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      const dx = Math.sin(angle), dy = -Math.cos(angle);
      const hw = width / 2 + Math.sin(s * .077) * 1.2 + Math.cos(s * .028) * 2.6;
      const offset = amount => [p.x + dx * amount, p.y + dy * amount];
      left.push(offset(hw + rand() * 1.9));
      right.push(offset(-hw - rand() * 1.9));
      const side = rand() > .5 ? 1 : -1;
      const [x, y] = offset(side * hw);
      const [a, b] = offset(side * hw * (.37 + rand() * .19));
      details.push({x, y, a, b, angle, seed: rand() * 1e6});
      prev = p;
    }
    for (const [x, y] of left.concat(right.reverse())) rim.lineTo(x, y);
    rim.closePath();
    tracks.push({rim, details});
  }
  return tracks;
}

function roads(c, tracks, visible, path) {
  for (const [size, colour] of [[9, '#8c813a67'], [4, '#916841a1'], [2, '#e3b671']]) {
    for (const track of tracks) stroke(c, track.rim, colour, size);
  }
  const earth = c.createLinearGradient(0, 275, 0, 950);
  earth.addColorStop(0, '#f4cf95');
  earth.addColorStop(.42, '#f7d599');
  earth.addColorStop(1, '#eac088');
  c.fillStyle = path ?? earth;
  for (const track of tracks) c.fill(track.rim);
  for (const {details} of tracks) {
    for (const {x, y, a, b, angle, seed} of details) {
      if (!visible(x, y)) continue;
      const r = rng(seed);
      dab(c, r() < .6 ? '#ab6b3d2a' : '#fff2bb63', a, b, 3 + r() * 11, .3 + 2.6 * r(), angle);
      if (r() < .33) dab(c, '#ffeeb17c', a + 2, b + 3, 3 + r() * 10, .7, angle);
      if (r() < .17) {
        const radius = .6 + r() * 2.2;
        dab(c, '#97683fc2', a, b + .6, radius, radius * .62, -.2);
        dab(c, '#ebc886', a - .45, b, radius * .92, radius * .54, -.2);
      }
      if (r() < .43) {
        dab(c, '#9b8c4066', x, y, r() * 6, 1 + r() * 2, angle);
        blades(c, x, y, 2 + r() * 6, r() < .35 ? '#b7b752' : '#62703abb', r);
      }
    }
  }
  // Three sun-worn doorstep stones, and the cauldron's patch of packed earth.
  for (const [x, y] of [[217, 293], [213, 304], [219, 315]]) {
    dab(c, '#8c7958', x, y + 1, 9, 4.5);
    dab(c, '#c8ad85', x, y, 8.5, 4);
    dab(c, '#f2d7a0', x - 2, y - 1, 5, 2);
  }
  dab(c, '#a57d45ac', 360, 404, 32, 19);
  dab(c, '#eac48a', 360, 402, 31, 19);
  dab(c, '#ffdb9f', 360, 398, 26, 17);
}

function square(c, cobbles) {
  const plaza = new Path2D('M1610 520 Q1670 478 1875 469 Q1970 462 2035 527 Q2069 595 2025 650 Q1900 676 1795 667 Q1666 676 1637 622 Z');
  stroke(c, plaza, '#9e825e', 2);
  c.fillStyle = cobbles ?? '#ba9670';
  c.fill(plaza);
  if (cobbles) return;
  c.save();
  c.clip(plaza);
  const rand = rng(73);
  for (let y = 450; y < 690; y += 16) {
    for (let x = 1584 + rand() * 33; x < 2090;) {
      const w = 19 + rand() * 17;
      const brick = new Path2D();
      brick.roundRect(x, y + rand(), w - 1, 13 + rand() * 2, 3 + rand() * 4);
      c.fillStyle = ['#dac096', '#d4b78e', '#e4caa3', '#e9cda5'][Math.floor(rand() * 4)];
      c.fill(brick);
      dab(c, '#fff5c980', x + w * .39, y + 2.5, w * .22, .85, -.03);
      if (rand() < .15) {
        dab(c, '#7075394f', x + 3, y, 7, 2);
        blades(c, x + 3, y + 1, 4, '#73783ab2', rand);
      }
      x += w;
    }
  }
  c.restore();
}

function reeds(c, x, y, r) {
  dab(c, '#68733850', x, y, 17, 4);
  blades(c, x - 2, y, 21, '#486638', r);
  blades(c, x + 4, y, 18, '#839240', r);
  for (const side of [-1, 1]) {
    const h = 17 + r() * 9;
    const stem = new Path2D();
    stem.moveTo(x + side * 2, y);
    stem.lineTo(x + side * 6, y - h);
    stroke(c, stem, '#516e30', 1.5);
    dab(c, '#88502b', x + side * 6, y - h, 2, 5, side * .15);
    dab(c, '#ce8843', x + side * 6 - .5, y - h - 1, .8, 3, side * .15);
  }
}

function pads(c, x, y, r) {
  for (let i = 0; i < 6; i++) {
    const a = x + 38 * r() - 19, b = y + 22 * r() - 11, size = 4 + r() * 6;
    dab(c, '#e4f7bc99', a, b, size * 1.22, size * .68);
    dab(c, '#367669', a, b, size, size * .56);
    dab(c, i % 2 ? '#8db95e' : '#6ca75b', a, b - 1, size, size * .48);
    dab(c, '#cbe488', a - 2, b - 3, size * .35, .8, -.2);
  }
  for (let i = -2; i <= 2; i++) dab(c, i % 2 ? '#f8bdd2' : '#ffeddf', x + i * 2, y - 4, 1.9, 5.3, i * .54);
  dab(c, '#ffc338', x, y - 3, 2, 1);
}

function beach(c, eachTile, ferry) {
  // A ragged drift line between the short grass and pale sand.
  eachTile((x, y, gid, r) => {
    if (gid !== sand) return;
    if (y < 1000) {
      for (let i = 0; i < 17; i++) {
        const a = x + r() * 51 - 26, b = y - 27 + r() * 7;
        dab(c, i % 3 ? '#acbb61' : '#bcb260', a, b, r() * 10, r() * 4, -.25);
        blades(c, a, b + 2, r() * 7 + 3, '#6a763a', r);
      }
      if (r() < .35 && Math.abs(x - ferry.x) > 65) reeds(c, x + 10, y - 19, r);
    }
    for (let i = 0; i < 15; i++) {
      const a = x + r() * 49 - 24, b = y + r() * 43 - 20;
      dab(c, i % 2 ? '#e5af5d6b' : '#fff5c4b0', a, b, r() * 10, .6 + r() * 1.5, -.09);
      if (i < 4) {
        const radius = 1 + r() * 3;
        dab(c, '#aa7c4baa', a, b, radius, radius * .55, -.3);
        dab(c, '#e6bb7f', a - .2, b - .7, radius * .8, radius * .45, -.3);
      }
    }
  });
}

function lupines(c, x, y, rand) {
  swatch(c, x, y, 26, 7, '#54773c94', rand);
  for (const side of [-2, -1, 0, 1, 2]) {
    const a = x + side * 6.5 + rand() * 4, b = y - rand() * 7;
    blades(c, a, b + 4, 11, '#567445', rand);
    const h = Math.floor(rand() * 5) + 4;
    for (let i = 0; i < h; i++) {
      const u = a + i * side * .6, v = b - i * 2.6 - 5;
      dab(c, '#785088', u, v, 3 - i * .25, 2.2);
      dab(c, '#d096bf', u - 1, v - 1, 1.8 - i * .15, 1.3);
    }
  }
}

function water(c, width, height, eachTile, shore, texture) {
  const sea = c.createLinearGradient(0, 890, 0, height);
  sea.addColorStop(0, '#7bcab6');
  sea.addColorStop(.43, '#61b2b5');
  sea.addColorStop(1, '#458da5');
  c.fillStyle = sea;
  c.fillRect(0, 0, width, height);
  if (texture) {
    c.save();
    c.globalAlpha = .48;
    c.fillStyle = texture;
    c.fillRect(0, 0, width, height);
    c.restore();
  }
  for (let spread = 105; spread > 16; spread -= 9) {
    stroke(c, shore, '#bbf6c11f', spread);
  }
  eachTile((x, y, gid, r) => {
    if (gid !== waterTile) return;
    for (let n = 0; n < 7; n++) {
      const a = x + r() * 54 - 27, b = y + r() * 50 - 25;
      swatch(c, a, b, 9 + r() * 32, 3 + r() * 4, n % 2 ? '#ffeec21e' : '#20578f19', r);
      if (n > 1 || r() < .2) continue;
      const line = new Path2D();
      const d = r() * 21 + 6;
      line.moveTo(a, b);
      line.quadraticCurveTo(a + d / 2, b + 3, a + d, b - 1);
      stroke(c, line, '#397a833d', 3);
      stroke(c, line, n ? '#fffad9c9' : '#a4ebd3ce', 1.6);
      dab(c, '#d8f5df', a + d + 4, b - 1, 1.8, .8);
    }
  });
  const lilies = [[92, 946], [357, 985], [722, 949], [792, 978], [1038, 1004],
    [1155, 1093], [1386, 1265], [1587, 991], [1919, 1022]];
  for (const [x, y] of lilies) {
    pads(c, x, y, rng(x));
  }
  stroke(c, shore, '#fffbe6aa', 16);
  c.setLineDash([12, 16, 31, 6, 13, 2, 8, 12]);
  stroke(c, shore, '#fffde4ba', 20);
  c.setLineDash([]);
  stroke(c, shore, '#518a7f', 12);
  stroke(c, shore, '#927153', 8);
  c.setLineDash([14, 3, 5, 6, 12, 23]);
  stroke(c, shore, '#ffe5ada1', 6);
  c.setLineDash([]);
}

function landing(c, x, y, direction, decking) {
  c.save();
  c.translate(x, y);
  c.scale(1, direction);
  c.fillStyle = '#3058616b';
  c.fillRect(-19, -34, 46, 65);
  for (let i = -3; i <= 1; i++) {
    const board = new Path2D();
    board.roundRect(-22, i * 12, 44, 12, 2);
    c.fillStyle = decking ?? (i % 2 ? '#c68e5c' : '#dba66a');
    c.fill(board);
    stroke(c, board, '#71513b', 1.6);
    dab(c, '#ffe0a5', -5, i * 12 + 3, 10, .8);
    dab(c, '#9e6845', 5, i * 12 + 8, 8, .8);
    for (const side of [-17, 17]) dab(c, '#694731', side, i * 12 + 6, 1.2, 1);
  }
  c.restore();
  for (const edge of [-1, 1]) {
    const a = x + 20 * edge, b = y + 16 * direction;
    dab(c, '#473221', a, b - 6, 4.5, 10);
    dab(c, '#8a5a36', a, b - 7, 3.5, 9);
    dab(c, '#f6c77d', a, b - 14, 4.5, 2.9);
    dab(c, '#926036', a, b - 14, 2.5, 1.3);
  }
}

// Shallow mill race and reed pools, with flat stones at the ford. These
// channels can be waded, unlike the deep water marked by the tile map.
function millRace(c) {
  const stream = new Path2D('M963 577 C1063 592 980 644 1000 674 S1070 726 982 761 Q955 773 993 814 T1019 976');
  const spring = new Path2D('M859 784 C825 747 746 768 759 811 S837 831 853 810 S857 805 859 784Z');
  for (const [colour, size] of [['#4e733e', 31], ['#cdba72', 27], ['#f8e1a1', 23],
    ['#428a86', 21], ['#80c5b3', 17], ['#a6d8b8', 11]]) {
    stroke(c, stream, colour, size);
    stroke(c, spring, colour, size);
    c.fillStyle = colour;
    c.fill(spring);
  }
  for (const [x, y] of [[994, 785], [999, 614], [1018, 690], [992, 767],
    [1003, 657], [1006, 855], [1031, 918], [814, 779], [766, 795], [805, 811]]) {
    dab(c, '#fffadcbd', x, y, 6, 1.3);
    dab(c, '#fffadc91', x + 5, y + 4, 4, .8);
  }
  const r = rng(517);
  for (const [x,y] of [[1020,607],[964,644],[795,767],[764,822],[855,814],[1047,720],[947,791]]) {
    reeds(c, x, y, r);
  }
  pads(c, 824, 803, r);
}

// Broad stones support both boots at the end of the marsh track. At the
// beach a few planks carry the shell walk across the shallow mill race.
function watersidePaths(c) {
  const stone = (x, y, w, h, angle) => {
    dab(c, '#36585566', x + 2, y + 5, w + 2, h + 1, angle);
    dab(c, '#79593c', x, y + 3, w, h, angle);
    dab(c, '#f2ddae', x, y, w, h, angle);
    dab(c, '#ccb994', x, y + 1, w - 1, h - 1, angle);
    dab(c, '#fbeac1', x - w * .29, y - h * .29, w * .51, h * .4, angle);
  };
  stone(843, 779, 10, 6, -.48);
  stone(826, 787, 11, 7, -.25);
  stone(811, 791, 9, 8, .07);
  stone(791, 791, 19, 12, -.12);

  const timber = rng(841);
  c.save();
  c.translate(1018, 886);
  c.rotate(-.045);
  c.fillStyle = '#453c3466';
  c.fillRect(-42, -12, 84, 33);
  c.fillStyle = '#63442b';
  c.fillRect(-42, -13, 84, 30);
  for (let i = 0; i < 8; i++) {
    const x = -41 + i * 10.3, y = -15 + 2 * timber();
    c.fillStyle = i % 3 === 0 ? '#c98b50' : '#e7ad69';
    c.fillRect(x, y, 9.6, 30);
    c.fillStyle = '#ffdc96';
    c.fillRect(x, y, 9.6, 1.3);
    c.fillStyle = '#95572f88';
    c.fillRect(x + 2 + 4 * timber(), y + 5 + 8 * timber(), 1, 10);
    for (const offset of [3, 27]) dab(c, '#75462c', x + 5, y + offset, 1.1, 1.1);
  }
  for (const x of [-40, 40]) for (const y of [-14, 16]) {
    dab(c, '#724125', x, y, 4, 4);
    dab(c, '#f7cf8e', x, y - 2, 3.8, 2.7);
    dab(c, '#ac7142', x + .5, y - 2, 1.9, 1.2);
  }
  c.restore();
}

// A few rows of the miller's wheat follow the high bank. Leave the path
// itself open for the longest boards, right through to the bend.
function wheat(c) {
  const r = rng(704);
  for (const [x, y, width] of [[1084, 594, 65], [1079, 607, 96], [1072, 620, 112], [1087, 633, 76],
    [1152, 633, 42], [1103, 643, 25], [1144, 715, 39], [1149, 725, 50], [1173, 735, 26]]) {
    swatch(c, x + width / 2, y, width * .58, 8, '#65481e55', r);
    for (let i = 0; i < width; i += 3 + r() * 2) {
      const u = x + i, v = y + Math.sin(i * .12) * 3 + 3 * r();
      const h = 11 + r() * 10;
      blades(c, u, v, h * .6, '#94713d', r);
      c.save();
      c.translate(u, v);
      c.rotate(.22 + .21 * Math.sin(u / 17) + r() * .22);
      dab(c, '#806333', 0, -h / 2, 1, h * .59);
      dab(c, '#ffe47a', -.25, -h / 2, .45, h * .6);
      dab(c, '#966135', 0, -h, 2.8, 5.8);
      for (let j = 0; j < 4; j++) {
        const d = j % 2 ? 1 : -1;
        dab(c, d < 0 ? '#fff09a' : '#ffb944', d * 1.15, -h + 3 - j * 2, 1.2, 2.6, d * .47);
      }
      c.restore();
    }
  }
  for (const [x,y] of [[1073,627], [1101,644], [1198,635], [1144,725]]) blossoms(c, x, y, r);
}

function ford(c) {
  // The new lane crosses the brook head-on. Run water beneath the stones
  // instead of covering the stream with the full width of the painted road.
  c.save();
  c.beginPath();
  c.rect(969, 641, 65, 54);
  c.clip();
  millRace(c);
  c.restore();
  for (let i = 0; i < 5; i++) {
    const x = 978 + 8.5 * i, y = 668 + Math.sin(i * 2.4) * 2, tilt = Math.cos(i) * .32;
    dab(c, '#564432', x, y + 2, 5.2, 7, tilt);
    dab(c, '#cec39c', x, y, 5, 6.5, tilt);
    dab(c, '#fff3ce', x - 1, y - 3, 3, 2, tilt);
  }
}

// A repeating fill needs a single frame without the atlas gutters.
// Share these little canvases across the four landscape chunks.
function groundPatterns(scene) {
  const patterns = {};
  if (!scene.textures.exists('scenery')) return patterns;
  const sheet = scene.textures.get('scenery');
  for (const material of ['grass', 'grass-light', 'grass-flowers', 'water', 'path', 'sand', 'soil', 'plaza', 'dock']) {
    const name = 'ground-' + material;
    if (!sheet.has(name)) continue;
    const {source, cutX, cutY, cutWidth, cutHeight} = sheet.get(name);
    const tile = document.createElement('canvas');
    tile.width = cutWidth;
    tile.height = cutHeight;
    const ctx = tile.getContext('2d');
    ctx.drawImage(source.image, cutX, cutY, cutWidth, cutHeight, 0, 0, cutWidth, cutHeight);
    if (material === 'grass-light' || material === 'grass-flowers') {
      // Feather individual meadow tiles into the continuous grass underpainting.
      ctx.globalCompositeOperation = 'destination-in';
      wash(ctx, cutWidth / 2, cutHeight / 2, cutWidth / 2, '#ffffffdd');
    }
    const pattern = ctx.createPattern(tile, 'repeat');
    // The landing runs north-south, with its planks across the walkway.
    const matrix = new DOMMatrix().scale(.5);
    if (material === 'dock') matrix.translateSelf(0, -12).rotateSelf(90);
    pattern.setTransform(matrix);
    patterns[material] = pattern;
  }
  return patterns;
}

function paint(c, eachTile, map, features, visible, season) {
  const {width, height, land, shore, tracks, ground} = features;
  c.lineCap = c.lineJoin = 'round';
  water(c, width, height, eachTile, shore, ground.water);
  c.save();
  c.clip(land);
  const grass = c.createLinearGradient(0, 0, 0, 950);
  for (const [s, shade] of [[0, '#839451'], [.32, '#cdcc7d'], [.63, '#9db366'], [1, '#749656']]) {
    grass.addColorStop(s, shade);
  }
  c.fillStyle = grass;
  c.fillRect(0, 0, width, height);
  if (ground.grass) {
    c.fillStyle = ground.grass;
    c.globalAlpha = .65;
    c.fillRect(0, 0, width, height);
    c.globalAlpha = 1;
  }
  wash(c, 215, 363, 338, '#ffe79677');
  wash(c, 1747, 131, 420, '#326b4fb0');
  wash(c, 750, 800, 307, '#407e64ad');
  wash(c, 1286, 547, 412, '#fbee8572');
  wash(c, 1994, 794, 309, '#ffdf7aa8');
  eachTile((x, y, gid, r) => {
    if (gid === waterTile) return;
    const patch = gid === lightGrass ? ground['grass-light'] : gid === flowers ? ground['grass-flowers'] : null;
    if (patch) {
      c.fillStyle = patch;
      c.fillRect(x - map.size / 2, y - map.size / 2, map.size, map.size);
    }
    meadow(c, x, y, gid, r);
  });
  if (visible(1752, 216)) glade(c);
  stroke(c, shore, '#a69754', 116);
  stroke(c, shore, '#e4bb77', 107);
  stroke(c, shore, ground.sand ?? '#f7d894', 94);
  stroke(c, shore, '#fff1b4', 28);
  beach(c, eachTile, map.markers.MainlandFerry);
  const island = new Path2D('M1223 1107 Q1278 1073 1338 1096 C1380 1112 1376 1198 1331 1216 S1316 1269 1248 1250 Q1211 1239 1190 1204 T1223 1107Z');
  stroke(c, island, '#b19a56', 5);
  c.fillStyle = '#bdd470';
  c.fill(island);
  eachTile((x, y, gid, r) => {
    if (gid === sand && y > 1100 && (x - 1274) ** 2 + (y - 1170) ** 2 < 3600) meadow(c, x, y, gid, r);
  });

  reeds(c, 1326, 1232, rng(216));
  blossoms(c, 1241, 1155, rng(711));
  millRace(c);
  roads(c, tracks, visible, ground.path);
  ford(c);
  wheat(c);
  watersidePaths(c);
  square(c, ground.plaza);
  beds(c, eachTile, season, ground.soil);
  eachTile((x, y, gid, r, obstacle) => {
    if (obstacle !== tree) return;
    swatch(c, x + 18, y + 24, 54, 20, '#335a423a', r);
    for (let k = 0; k < 18; k++) {
      dab(c, k % 3 ? '#f4e8984f' : '#39583b35', x + r() * 81 - 18, y + 1 + r() * 41, 2 + r() * 7, 2, -.3);
    }
  });
  const flowersByPath = [[77, 314], [446, 277], [374, 478], [30, 594], [811, 467],
    [983, 705], [1402, 308], [1829, 456], [1732, 690], [1490, 816]];
  for (const [x, y] of flowersByPath) {
    lupines(c, x, y, rng(x));
  }
  c.restore();
  for (const [key, direction] of [['MainlandFerry', 1], ['IslandFerry', -1]]) {
    const point = map.markers[key];
    landing(c, point.x, point.y, direction, ground.dock);
  }
}

export function paintLandscape(scene, farmData) {
  const season = seasonForMonth(new Date().getMonth());
  const map = scene.farm;
  const {size, width, height} = map;
  const ground = farmData.layers.find(layer => layer.name === 'Ground').data;
  const obstacles = farmData.layers.find(layer => layer.name === 'Obstacles').data;
  const w = width * size, h = height * size;
  const paper = document.createElement('canvas');
  paper.width = paper.height = 192;
  const grain = paper.getContext('2d');
  const tooth = grain.createImageData(192, 192), rand = rng(1212);
  for (let k = 0; k < tooth.data.length; k += 4) {
    const sample = rand() > .5 ? 255 : 0;
    tooth.data[k] = tooth.data[k + 1] = tooth.data[k + 2] = sample;
    tooth.data[k + 3] = rand() * 13;
  }
  grain.putImageData(tooth, 0, 0);
  const features = {width: w, height: h, ...coastline(farmData, ground), tracks: cartTracks(), ground: groundPatterns(scene)};
  const atlas = scene.textures.exists('willowbank') && scene.textures.get('willowbank');
  const crown = atlas && atlas.has('tree') && atlas.get('tree');
  // Four textures for the 44 × 29 valley, at most 1587 × 1419 apiece.
  const columns = 22, rows = 15, scale = 1.5;
  const chunkW = columns * size, chunkH = rows * size;
  for (let y = 0; y < h; y += chunkH) {
    const top = y === 0 ? north : y;
    for (let x = 0; x < w; x += chunkW) {
      const key = 'valley-' + x + '-' + y;
      if (!scene.textures.exists(key)) {
        const canvas = document.createElement('canvas');
        // Two pixels of shared scenery prevent filtering seams under camera zoom.
        canvas.width = (Math.min(w - x, chunkW) + 2) * scale;
        canvas.height = (Math.min(h - y, chunkH) + y - top + 2) * scale;
        const c = canvas.getContext('2d', {alpha: false});
        c.setTransform(scale, 0, 0, scale, -x * scale, -top * scale);
        // Seed each tile separately so an overhanging stroke is identical in
        // both chunks and no chunk needs to draw the rest of the world.
        function eachTile(draw) {
          for (let row = Math.max(0, y / size - 2); row < Math.min(height, (y + chunkH) / size + 2); row++) {
            for (let col = Math.max(0, x / size - 2); col < Math.min(width, (x + chunkW) / size + 2); col++) {
              const i = row * width + col;
              draw((col + .5) * size, (row + .5) * size, ground[i], rng(534 + i), obstacles[i]);
            }
          }
        }
        const visible = (a, b) => a >= x - 70 && b >= y - 70 && a < x + chunkW + 70 && b < y + chunkH + 70;
        paint(c, eachTile, map, features, visible, season);
        if (y === 0) treeline(c, w, crown, visible);
        c.fillStyle = c.createPattern(paper, 'repeat');
        c.fillRect(x, top, chunkW + 2, chunkH + y - top + 2);
        // Static image textures avoid keeping a second mutable RGBA copy.
        scene.textures.addImage(key, canvas);
      }
      scene.add.image(x, top, key).setOrigin(0).setScale(1 / scale).setDepth(-3);
    }
  }
  if (scene.textures.exists('scenery')) dressBanks(scene);
  return sunOnWater(scene, ground, map);
}

// Clumps are scenery. Keep them away from single, sparkling ingredients
// and from the approaches to the ferry, garden and mill.
function dressBanks(scene) {
  function place(name, x, y, width) {
    if (!scene.textures.get('scenery').has(name)) return;
    scene.add.image(x, y, 'scenery', name).setOrigin(.5, 1).setDisplaySize(width, width).setDepth(-1.8);
  }
  for (const [x, y] of [[185, 990], [436, 1026], [632, 959], [1090, 1045],
    [1185, 1012], [1481, 974], [1841, 1040], [1411, 1212]]) place('lily-pads', x, y, 46);
  for (const [x, y] of [[323, 936], [457, 905], [736, 902], [845, 830],
    [1067, 727], [1197, 927], [1379, 899], [1741, 922]]) place('reeds', x, y, 38);
  for (const [x, y] of [[186, 898], [494, 891], [758, 898], [1210, 944],
    [1442, 901], [1786, 943]]) place('rock-small', x, y, 32);
  for (const [x, y] of [[55, 291], [432, 271], [695, 815], [1104, 858],
    [1415, 848], [1550, 801], [1960, 746]]) place('bush', x, y, 46);
  for (const [x, y] of [[399, 266], [729, 816], [1370, 850]]) place('stump', x, y, 38);
  for (const [x, y] of [[85, 298], [465, 283], [346, 638], [1349, 854]]) place('flowers-pink', x, y, 23);
  for (const x of [361, 711, 1143, 1461]) place('mushrooms', x, 44, 22);
  for (const [x, y] of [[76, 636], [407, 286], [1118, 861], [1521, 824]]) place('flowers-yellow', x, y, 23);
  // At 48 px the post centres are 31 px apart along the sides and 42 across.
  // Lay the front rail last so the corner posts overlap. Keep the centre open.
  for (const x of [99.5, 331.5]) {
    for (const y of [613, 644]) place('fence-v', x, y, 48);
  }
  for (const x of [120, 162, 268, 310]) place('fence-h', x, 644, 48);
}

function sunOnWater(scene, ground, {width, size}) {
  const glints = [], rand = rng(8175);
  for (let i = 0; i < ground.length; i++) {
    if (ground[i] !== waterTile || rand() > .095) continue;
    const x = (i % width + rand() * .65 + .17) * size, y = (Math.floor(i / width) + .5) * size;
    const flash = scene.add.ellipse(x, y, 5 + 16 * rand(), 2.2, 0xfffee6).setDepth(-2);
    glints.push({flash, x, phase: rand() * tau});
  }
  return time => {
    const t = scene.still?.matches ? 0 : time / 840;
    for (const {flash, x, phase} of glints) {
      flash.x = x + Math.sin(t + phase) * 5;
      flash.alpha = Math.max(0, Math.sin(2 * t + phase)) ** 4;
    }
  };
}
