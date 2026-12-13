// The route itself is always the traveller's polyline. The little pictures
// beside it are spaced by distance, independent of the input sample rate.
const {PI, sin, cos} = Math;
const ink = '#30234f', milk = '#fff8dc', gold = '#ffd563';
const light = {
  music: '#ff65b4', fire: '#ff792f', earth: '#82eb69', air: '#6af5e2',
  water: '#51caff', visions: '#bb87ff', invisible: '#b7bee8',
};

function paint(c, shape, fill, stroke, width = 1) {
  const p = typeof shape === 'string' ? new Path2D(shape) : shape;
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = width;
    c.stroke(p);
  }
}

function dot(c, x, y, r, fill, stroke, width) {
  const p = new Path2D();
  p.arc(x, y, r, 0, 2 * PI);
  paint(c, p, fill, stroke, width);
}

function glow(c, x, y, r, colour) {
  const haze = c.createRadialGradient(x, y, 0, x, y, r);
  haze.addColorStop(0, colour + 'c0');
  haze.addColorStop(1, colour + '00');
  dot(c, x, y, r, haze);
}

function gleam(c, x, y, r, colour = milk) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  paint(c, 'M0 -1Q.14 -.1 .8 0Q.14 .1 0 1Q-.14 .1 -.8 0Q-.14 -.1 0 -1Z', colour);
  c.restore();
}

function notes(c, pair) {
  const shape = pair
    ? 'M-6 2V-8L10 -11V5C10 11 0 12 0 7Q0 3 6 3V-5L-2 -3V7C-2 12 -12 14 -12 7Q-12 3 -6 2Z'
    : 'M-2 2V-11Q1 -8 8 -7L9 0L2 -3V6C2 12 -9 14 -9 7Q-9 3 -2 2Z';
  paint(c, shape, '#ff66a5', ink, 2);
  paint(c, shape, null, '#ffe6eb', 1);
  paint(c, pair ? 'M-5 -6L8 -8.5M-9 6L-7 5' : 'M0 -7L5 -5M-6 6L-4 5', milk, 1.7);
}

function lantern(c) {
  paint(c, 'M-4 -7C-6 -15 6 -15 4 -7M0 6V12', null, gold, 1.6);
  paint(c, 'M-5 -8C-11 -6 -11 4 -5 7H5C11 4 11 -6 5 -8Z', '#fa4323', '#ffac48', 1.5);
  paint(c, 'M-5 -8H5M-5 7H5', null, ink, 3.4);
  paint(c, 'M-5 -8H5M-5 7H5', null, gold, 1.5);
  glow(c, 0, 0, 9, gold);
  paint(c, 'M-4 -1L-2 0Q0 -1 0 -6C8 4 0 7 -3 4Q-5 3 -4 -1', '#fffbc0');
  dot(c, 0, 11, 1.8, '#ff5943');
}

function flower(c, pink) {
  paint(c, 'M0 6Q4 -2 14 -3Q13 7 0 6Q-12 11 -14 1Q-6 -1 0 6', '#5cc34b', '#d8ff85');
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * PI / 5;
    dot(c, sin(a) * 6, -cos(a) * 6, 4.6, pink ? '#ff7893' : '#fff9cf', pink ? '#ffd5b9' : gold);
  }
  dot(c, 0, 0, 4, gold, '#d88039');
  dot(c, -1, -1.5, 1.5, milk);
}

function kite(c, sway) {
  paint(c, `M0 6q${-9 + sway} 5 ${1 + sway} 9`, null, milk, 1.5);
  paint(c, 'M-4 9L2 8V13L-4 14Z', '#ff897b', ink);
  paint(c, 'M0 -13L11 -5L0 8L-11 -5Z', '#44d7d7', ink, 2.5);
  paint(c, 'M0 -13L11 -5H-11L0 8Z', '#ff9074');
  paint(c, 'M0 -13L11 -5L0 8L-11 -5ZM-11 -5H11M0 -13V8', null, milk, 1.3);
}

function fish(c, sway) {
  dot(c, 0, 0, 11.8, '#338fdd99', '#9afaff', 1.4);
  paint(c, 'M-8 -5Q-6 -8 -3 -9M6 7L8 5', null, 'white', 1.7);
  paint(c, `M-4 1L-9 ${-3 + sway}V${5 + sway}Z`, '#ff8049', '#ffe68f');
  paint(c, 'M-5 1Q1 -9 9 1Q2 11 -5 1Z', gold, '#fff3a8');
  paint(c, 'M1 1L-3 -1L-2 3Z', '#fc6944');
  dot(c, 4, .2, 1.45, ink);
}

function ghost(c, sway) {
  paint(c, 'M-9 9V-1C-9 -14 9 -14 9 -1L11 9L6 6L2 10L-3 6Z', '#eaeaff55', '#efeaff', 1.3);
  for (const x of [-4, 3]) {
    dot(c, x, -1, 3.8, 'white', ink);
    dot(c, x + sway, -.5, 1.9, ink);
  }
}

// Two friends hiding amongst the stars.
function constellation(c, rabbit) {
  const stars = rabbit
    ? [[-9, 6], [-11, 0], [-6, -4], [-3, -4], [-8, -12], [-3, -11], [1, -6],
       [2, -13], [5, -11], [5, -6], [9, -5], [12, 0], [7, 2], [9, 6]]
    : [[-6, 6], [-9, 2], [-8, -8], [-3, -4], [3, -4], [8, -8], [9, 2], [6, 6], [0, 8]];
  const p = new Path2D();
  for (const [x, y] of stars) p.lineTo(x, y);
  p.closePath();
  paint(c, p, '#5e33a4bb', '#ece0ff', .9);
  for (const [x, y] of stars) dot(c, x, y, 1, milk);
  if (rabbit) {
    dot(c, -12, 3, 2.3, milk);
    dot(c, 7, -2, 1.3, gold);
    paint(c, 'M-6 6L-2 3L-4 .5', null, '#dec0ff');
  } else {
    paint(c, 'M-7 3L-12 2M-7 5L-12 6M7 3L12 2M7 5L12 6M-1 4H1L0 5Z', null, milk, 1);
    gleam(c, -3.5, 1, 2.5, gold);
    gleam(c, 3.5, 1, 2.5, gold);
  }
}

function charm(c, school, index, sway) {
  const odd = index % 2;
  switch (school) {
    case 'music': notes(c, !odd); break;
    case 'fire': lantern(c); break;
    case 'earth': flower(c, !odd); break;
    case 'air': kite(c, sway * 3); break;
    case 'water': fish(c, sway); break;
    case 'visions': constellation(c, odd); break;
    case 'invisible': ghost(c, sway * 1.3); break;
  }
}

export function drawCharm(c, school) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.setLineDash([]);
  c.scale(1.25, 1.25);
  glow(c, 0, 0, 15, light[school]);
  charm(c, school, 0, 0);
  c.restore();
}

function ornament(c, school, i, dx, dy, time) {
  const sway = sin(i * 2.4 + time * 2.6);
  const side = i % 3 === 1 ? -1 : 1;
  const distance = (school === 'visions' ? 23 : 17) + 2 * sway;
  const x = side * dy * distance, y = -side * dx * distance;
  if (school === 'earth') {
    paint(c, `M0 0Q${x / 2 + 6} ${y / 2} ${x} ${y}`, null, '#aeff8f', 1.9);
    c.save();
    c.rotate(Math.atan2(dy, dx));
    c.scale(1, side);
    paint(c, 'M0 0Q3 10 14 9Q12 1 0 0', '#62d476', '#cfef73');
    c.restore();
  } else if (school === 'water') {
    dot(c, -x * .65, -y * .65, 3.7, '#55b7ff77', '#b6f7ff');
    dot(c, -x * .65 - 1, -y * .65 - 1, 1, milk);
    dot(c, -x + 5, -y + 1, 2, '#b7faff');
  } else {
    gleam(c, -x * .68, -y * .68, 4 + 2 * sway);
    dot(c, 9 * dx - x + sway, 9 * dy - y, 1.5, light[school]);
  }
  c.translate(x, y);
  if (school === 'water' && dx < 0) c.scale(-1, 1);
  c.rotate(school === 'air' ? -.35 + sway * .25 : .16 * sway);
  if (school === 'visions') c.scale(1.4, 1.4);
  else if (i % 3 === 1) c.scale(.76, .76);
  glow(c, 0, 0, 18, light[school]);
  charm(c, school, i, sway);
}

export function drawTrail(c, points, {school, time = 0, scale = 1, still, drawing}) {
  if (!points.length || scale <= 0) return;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.setLineDash([]);
  const colour = light[school], t = still ? 0 : time;
  const path = new Path2D();
  path.moveTo(points[0].x, points[0].y);
  for (const {x, y} of points) path.lineTo(x, y);
  paint(c, path, null, colour + '11', 22 * scale);
  paint(c, path, null, colour + '22', 15 * scale);
  paint(c, path, null, colour + '43', 9 * scale);
  paint(c, path, null, colour, 5 * scale);
  paint(c, path, null, school === 'invisible' ? '#ffffff77' : milk, 1.8 * scale);
  c.setLineDash([2 * scale, (school === 'invisible' ? 9 : 30) * scale]);
  paint(c, path, null, 'white', 3 * scale);
  c.setLineDash([]);

  // Leave some sky between pictures, even when circling the same spot.
  const occupied = new Set();
  const step = (school === 'visions' ? 82 : 62) * scale;
  let gap = step * .5, index = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1], b = points[i];
    const vx = b.x - a.x, vy = b.y - a.y, length = Math.hypot(vx, vy);
    if (!length) continue;
    for (; gap <= length; gap += step) {
      const x = a.x + gap * vx / length, y = a.y + gap * vy / length;
      const cell = Math.floor(2 * x / step) + ',' + Math.floor(2 * y / step);
      if (occupied.has(cell)) continue;
      occupied.add(cell);
      c.save();
      c.translate(x, y);
      c.scale(scale, scale);
      ornament(c, school, index++, vx / length, vy / length, t);
      c.restore();
    }
    gap -= length;
  }
  const tip = points[points.length - 1];
  glow(c, tip.x, tip.y, (drawing ? 28 : 14) * scale, colour);
  gleam(c, tip.x, tip.y, (drawing ? 13 : 7) * scale);
  c.restore();
}

export function drawFountain(c, {school, time = 0, scale = 1, still}) {
  const t = still ? 1.1 : time;
  if (t <= 0 || t >= 2.6) return;
  const colour = light[school];
  c.save();
  c.scale(scale, scale);
  c.lineJoin = c.lineCap = 'round';
  c.setLineDash([]);
  c.globalAlpha *= Math.min(1, t * 6, (2.6 - t) * 2.5);
  glow(c, 0, 0, 42, colour);

  // The whale sends up three pairs of jets. When it stops blowing,
  // the last drops follow the first ones up over the crest.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const rise = 124 - i * 32, spread = (26 + 28 * i) * side;
      const x = p => spread * p * (.65 + .35 * p);
      const y = p => -rise * p * (2 - p);
      const lead = (t - .05 * i) * 1.18;
      const from = Math.max(0, lead - 1.5);
      const to = Math.min(1.35, lead);
      if (lead < 0) continue;
      const tint = i === 1 ? gold : colour;
      if (from < to) {
        const jet = new Path2D();
        for (let p = from; p < to; p += .05) jet.lineTo(x(p), y(p));
        jet.lineTo(x(to), y(to));
        c.save();
        c.globalAlpha *= Math.min(1, (to - from) * 2);
        paint(c, jet, null, tint + '35', 13);
        paint(c, jet, null, tint, 4);
        paint(c, jet, null, milk, 1.8);
        c.restore();
      }
      for (let p = lead; p > from; p -= .23) {
        if (p > 1.88) continue;
        const size = Math.min(1, (1.88 - p) * 2.5);
        dot(c, x(p), y(p), 3 * size, milk);
        gleam(c, x(p) + side * 11, y(p) - 14, (5 + 2 * cos(7 * p + t)) * size, tint);
      }
      if (lead < 1.74) {
        c.save();
        c.translate(x(lead), y(lead));
        c.globalAlpha *= Math.min(1, lead * 2, (1.74 - lead) * 3);
        glow(c, 0, 0, 20, tint);
        if (i === 1) gleam(c, 0, 0, 15);
        else {
          c.rotate(side * .23 * sin(lead * 5));
          if (school === 'water') c.scale(side, 1);
          charm(c, school, side < 0 ? 1 : 0, sin(t * 5));
        }
        c.restore();
      }
    }
  }
  const peak = Math.min(1, t * 1.5);
  const y = -123 * peak * (2 - peak);
  c.globalAlpha *= Math.max(0, Math.min(1, (1.9 - t) * 2));
  glow(c, 0, y, 36, gold);
  gleam(c, 0, y, 22 + 3 * sin(6 * t), gold);
  gleam(c, 0, y, 16);
  c.restore();
}
