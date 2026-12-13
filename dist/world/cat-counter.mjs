import {drawKitten} from './letter-cat.mjs';

const ink = '#51372d', cream = '#fff0bf', blue = '#285c85', rose = '#c74838';

function shape(c, d, fill, outline = ink, width = 3) {
  const path = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(path);
  }
  if (outline) {
    c.strokeStyle = outline;
    c.lineWidth = width;
    c.stroke(path);
  }
}
function shade(c, y1, y2, shades) {
  const paint = c.createLinearGradient(0, y1, 0, y2);
  shades.forEach((v, i) => paint.addColorStop(i / (shades.length - 1), v));
  return paint;
}
function oval(c, x, y, w, h, colour) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
  c.fillStyle = colour;
  c.fill();
}

function book(c, bookmark) {
  c.save();
  oval(c, 493, 523, 298, 42, '#6a291857');
  oval(c, 487, 515, 271, 37, '#4a1e1766');
  shape(c, 'M250 478L736 456 738 515Q740 534 721 535L256 542Q230 540 235 513Z', '#193751', '#102c3c', 4);
  shape(c, 'M256 476L723 469 722 524 262 530Z', shade(c, 480, 530, ['#b6743b','#f6c575','#ffecc0','#d8a05b']));
  for (const y of [496,501,515,519,525]) {
    shape(c, 'M270 ' + y + 'q243 -1 450 -6', null, '#ad653d86', 1.5);
  }
  shape(c, 'M285 350L261 526Q240 538 235 514V473Z', '#244561');
  shape(c, 'M302 352Q308 345 324 346L673 339Q686 340 689 352L736 465Q744 482 725 484L257 490Q224 489 241 461Z',
    shade(c, 339, 494, ['#337c9c','#30628b','#173f70']), '#16334c', 5);
  shape(c, 'M309 360L678 352 722 469 257 476Z M341 361L290 474', null, '#edc275', 3);
  shape(c, 'M682 354L703 411M280 478L719 472', null, '#e0e5bc', 1.4);
  for (const [x, y, slope] of [[257,475,-.4],[721,468,.3]]) {
    c.save();
    c.translate(x, y);
    c.transform(x < 500 ? 1 : -1, 0, slope, 1, 0, 0);
    shape(c, 'M0 0V-23Q8 -3 50 0Z M10 -11Q11 -24 21 -24Q24 -17 10 -11Z M23 -9Q37 -16 42 -10Q32 -4 23 -9Z', '#efc877', null);
    c.restore();
  }
  shape(c, 'M249 487L716 481', null, '#91cbca', 3);
  shape(c, 'M301 504L336 504C336 560 316 565 314 590L300 572L278 585Q305 530 301 504Z', '#ad3f38', '#683030');
  shape(c, 'M309 507Q312 538 291 566M329 507Q328 533 310 572', null, '#f79d58', 2);
  if (bookmark) {
    // A drawing on the projecting tab. No pixels from the historical print.
    c.translate(613, 513);
    c.rotate(-.12);
    shape(c, 'M-47 -10H42L49 66Q47 76 35 76H-36Q-48 76 -48 63Z', '#fff3ce', '#88522e');
    shape(c, 'M-39 -4H34L40 68H-39Z', '#ffdc85', '#a67c38', 2);
    const motif = {
      boat: 'M-29 33H30L20 48H-16Z M-3 29V3L19 29Z M-32 55Q-24 49 -15 55T2 55T20 55T33 55',
      windows: 'M-22 57V9H22V57Z M0 9V54M-22 31H22M-29 58H29',
      rail: 'M-29 12V57M27 12V57M-29 18H27M-28 18L27 54M27 18L-28 54',
    }[bookmark];
    shape(c, motif, bookmark === 'boat' ? blue : null, '#173852', 4);
  }
  c.restore();
}

function envelope(c, x, y, angle, scale, seal, open = false) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  shape(c, 'M-106 -59H104L109 69H-102Z', '#5c25194f', null);
  if (open) shape(c, 'M-108 -60L-10 -139Q-2 -145 7 -139L108 -60Z', '#e5a051');
  shape(c, 'M-108 -63H108V61H-108Z', shade(c, -70, 62, ['#fffde9','#fbe5be','#ecd396']));
  shape(c, 'M-104 -60L0 19 104 -60M-102 56L-30 -4M103 56L30 -4', null, '#ba8254', 2);
  if (!open) {
    shape(c, 'M-106 -61L-6 15Q0 18 7 14L106 -61Z', '#fff5d6', '#c68d59', 2);
    oval(c, 0, 10, 24, 23, '#80422c');
    oval(c, 0, 7, 22, 22, seal);
    oval(c, 0, 13, 10, 7, cream);
    for (const [dx, dy] of [[-12,3],[-5,-4],[5,-4],[12,3]]) oval(c, dx, dy, 3.8, 4.5, cream);
  }
  for (const side of [-59, 47]) {
    for (let i = 0; i < 10; i++) {
      const px = -104 + i * 21;
      shape(c, 'M' + px + ' ' + side + 'h11l5 10h-11Z', i % 2 ? blue : rose, null);
    }
  }
  c.restore();
}

// The two creased fins hinge in opposite directions. The paper is folded
// from the same red and blue striped stock as the little envelope.
function fish(c, {x, y, turn, angle, flick, size}) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(turn * size, size);
  c.save();
  c.translate(-41, 0);
  c.rotate(.34 * flick);
  shape(c, 'M5 0L-38 -49 -34 -5 -42 37Z', '#fff6cc');
  shape(c, 'M4 0L-34 -5 -42 37Z', '#f5984b');
  shape(c, 'M-30 -36L-23 -29 -23 -4 -32 -4Z', blue, null);
  c.restore();
  shape(c, 'M-26 -16L-18 -59 26 -20Z', '#ef6840');
  shape(c, 'M-53 0L-1 -42 80 1 1 37Z', '#fff6d3', '#66342e', 4);
  shape(c, 'M-53 0L80 1 1 37Z', '#55c6bc');
  shape(c, 'M-53 0L-1 -42 18 1 1 37Z', '#ed5640');
  shape(c, 'M-53 0L17 0 1 37Z', '#b63936', null);
  shape(c, 'M-16 -25L-8 -33 7 -3 -3 -3Z', '#ffcc73', null);
  shape(c, 'M23 3L-18 11 -28 42Z', blue);
  shape(c, 'M22 3L-30 -11 -19 12Z', '#ffdf70');
  oval(c, 38, -7, 8, 8, '#21394d');
  oval(c, 40, -9, 2.6, 2.6, 'white');
  c.restore();
}

function heart(c, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  shape(c, 'M0 28C-7 23 -35 4 -26 -15Q-16 -33 0 -15Q14 -33 25 -17C35 1 11 20 0 28Z', '#ed5252', '#fff1a9', 4);
  oval(c, -16, -10, 4, 6, '#ffb091');
  c.restore();
}

const pile = [
  [807,521,-.08], [801,487,.17], [814,451,.05],
  [801,409,-.21], [802,368,.16], [812,329,-.1],
];
const tumbled = [
  [621,403,.38],[387,391,-.3],[487,380,.09],
  [574,310,-.21],[413,313,.14],[500,440,-.05],
];

export function paintCounter(c, {cat, toy, opened, count, bookmark, shower, love}) {
  c.save();
  c.scale(c.canvas.width / 960, c.canvas.height / 640);
  c.clearRect(0, 0, 960, 640);
  c.lineCap = c.lineJoin = 'round';
  if (toy?.behind) fish(c, toy);
  book(c, bookmark);
  envelope(c, 140, 519, -.19, 1, '#c73632', opened);
  if (!opened) {
    c.save();
    c.translate(152, 437);
    c.rotate(-.25);
    shape(c, 'M-24 18L-50 -20 -3 -11 13 -30 28 11Z', '#62c3c4');
    shape(c, 'M-24 18L-3 -11 16 14Z', '#ed523f', null);
    c.restore();
  }

  function letters(falling) {
    for (let i = 0; i < count; i++) {
      const [x, y, angle] = pile[i];
      const [u, v, tilt] = tumbled[i];
      const fly = Math.max(0, Math.min(1, (shower || 0) * 1.8 - i * .16));
      if (falling !== (fly > 0)) continue;
      const arc = 4 * fly * (1 - fly);
      envelope(c, x + (u - x) * fly, y + (v - y) * fly - (221 + i * 9) * arc,
        angle + (tilt - angle) * fly + arc * (i % 2 ? 1 : -1), .86 + .12 * fly,
        ['#268072', rose, blue][i % 3]);
    }
  }
  letters(false);
  oval(c, cat.x - 14, 425, 179 - cat.jump * .55, 33 - cat.jump * .1, '#11273873');
  if (toy && !toy.behind && !toy.air) fish(c, toy);
  c.save();
  c.translate(cat.x, cat.y);
  c.scale(1.1, 1.1);
  drawKitten(c, cat);
  c.restore();
  if (toy?.air) fish(c, toy);
  letters(true);
  if (love > 0) {
    heart(c, cat.x - 170, cat.y - 264 - 50 * love, love);
    heart(c, cat.x - 214, cat.y - 226 - 45 * love, .55 * love);
  }
  c.restore();
}
