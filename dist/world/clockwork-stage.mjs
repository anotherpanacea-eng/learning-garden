import {flourish, parcel} from './clockwork-toys.mjs';

const ink = '#512f23', honey = '#ec9b35', cream = '#fff5c5', brass = '#ffc451';
const {PI, sin, cos} = Math;
export const stopX = i => 90 + 144 * i;

function shape(c, fill, stroke = ink, width = 4) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
}
function oval(c, x, y, rx, ry, ...colors) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, 2 * PI);
  shape(c, ...colors);
}
function box(c, x, y, w, h, r, ...colors) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  shape(c, ...colors);
}
function path(c, d, fill, stroke = ink, width = 4) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
}
function wash(c, y0, y1, ...stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  return g;
}
function twinkle(c, x, y, r, fill = cream) {
  c.save();
  c.translate(x, y);
  c.scale(r / 10, r / 10);
  path(c, 'M0 -14Q2 -2 10 0Q2 2 0 14Q-2 2 -10 0Q-2 -2 0 -14', fill, null);
  c.restore();
}

// All coordinates relative to the axle. The wheels turn by the length
// travelled, and the pendulum tail swings back on each acceleration.
function mouse(c, roll, click, hop, mood) {
  const metal = wash(c, -78, 5, '#fff3ab', '#fbc34f', '#d68a28', '#ae5922');
  const rose = wash(c, -90, -45, '#ffbf77', '#df5542', '#be4332');
  c.save();
  c.translate(0, -hop);
  c.rotate(-hop * .008);
  c.save();
  c.translate(-40, -22);
  c.rotate(sin(roll * 2) * .14 - hop * .02);
  const tail = 'M0 0Q-46 14 -40 -20C-35 -39 -9 -27 -21 -14Q-27 -10 -30 -15';
  path(c, tail, null, ink, 9);
  path(c, tail, null, brass, 4);
  c.restore();

  oval(c, 36, -62, 19, 23, metal);
  oval(c, 36, -63, 12, 15, rose, ink, 2);
  path(c, 'M-50 -10Q-58 -60 -10 -62Q15 -76 40 -58L71 -36Q75 -18 27 -8Q-2 5 -50 -10Z', metal);
  path(c, 'M-47 -33Q-33 -58 -8 -53M41 -54L55 -43', null, cream, 5);
  path(c, 'M9 -60Q-3 -35 11 -7L21 -9Q7 -36 18 -61Z', '#268a80', ink, 3);
  oval(c, 21, -64, 23, 25, metal);
  oval(c, 21, -65, 15, 17, rose, '#993c29', 3);
  path(c, 'M10 -68Q13 -79 23 -77', null, '#ffd991', 4);
  for (const dy of [-6, 6]) {
    c.beginPath();
    c.moveTo(50, -29);
    c.lineTo(80, -25 + dy);
    shape(c, null, '#3d211b', 2.5);
  }
  if (mood === 'sleep' || mood === 'catch') {
    path(c, mood === 'sleep' ? 'M34 -41Q41 -33 48 -41' : 'M34 -40Q40 -50 48 -40', null, ink, 4);
  } else {
    oval(c, 42, -41, 6, 8, '#301e1a', null);
    oval(c, 44, -44, 2.6, 2.6, '#fff', null);
  }
  oval(c, 71, -37, 8, 7, '#e75437', ink, 3.5);
  oval(c, 69, -40, 3, 2, cream, null);
  oval(c, 31, -27, 7, 4, '#ed8050', null);
  path(c, 'M42 -24Q47 -18 54 -25', null, ink, 2.5);

  // A little two-loop winding key is riveted through the casing.
  c.save();
  c.translate(-22, -29);
  c.rotate(click * PI / 2);
  for (const d of [-1, 1]) {
    oval(c, d * 10, 0, 10, 9, '#ffe396', ink, 3);
    oval(c, d * 11, 0, 4, 4, '#804323', null);
  }
  oval(c, 0, 0, 5, 5, cream, ink, 2);
  c.restore();
  box(c, -61, -63, 64, 10, 5, '#c24031', ink, 3);
  box(c, -50, -10, 97, 16, 6, '#ad472e');
  c.restore();

  for (const x of [-30, 29]) {
    c.save();
    c.translate(x, 0);
    c.rotate(roll);
    oval(c, 0, 0, 18, 18, '#17625f');
    oval(c, 0, 0, 13, 13, '#73c2a5', '#fcce62', 3);
    path(c, 'M0 -12V12M-12 0H12', null, '#125351', 4);
    oval(c, 0, 0, 5.5, 5.5, brass, ink, 2);
    c.restore();
  }
}

export function shopSign(canvas, business) {
  const c = canvas.getContext('2d');
  c.clearRect(0, 0, 332, 190);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.translate(169, 157);
  c.scale(1.12, 1.12);
  oval(c, 0, 17, 85, 8, '#0c363a', null);
  twinkle(c, -83, -86, 10);
  twinkle(c, 66, -105, 7);
  mouse(c, .32, .25, 0);
  parcel(c, business, -30, -93, 64);
  c.restore();
}

function cabinet(c, trim, bear, pulse) {
  const center = stopX(bear);
  c.fillStyle = wash(c, 20, 350, '#0d2931', '#186667', '#124c50', '#0c3137');
  c.fillRect(0, 0, 900, 470);
  for (let i = 0; i <= 5; i++) {
    const x = stopX(i);
    box(c, x - 66, 32, 132, 285, 66, '#09263430', '#90d0ae24', 3);
    if (i === bear) continue;
    for (let j = 0; j < 5; j++) {
      twinkle(c, x + sin(i * 2 + j * 9) * 49, 88 + (i * 53 + j * 31) % 153,
        3 + (i + j * 5) % 6 + pulse, j === 2 ? '#ffec9b' : '#9bdebc70');
    }
  }
  const pool = c.createRadialGradient(center, 154, 8, center, 154, 199);
  pool.addColorStop(0, '#ffda73');
  pool.addColorStop(.46, '#ffbe554b');
  pool.addColorStop(1, '#e5973900');
  c.fillStyle = pool;
  c.fillRect(center - 200, 0, 400, 346);
  box(c, center - 82, 49, 164, 222, 81, '#98522c58', '#f9c879', 4);
  box(c, center - 74, 57, 148, 205, 74, null, '#ffe59880', 2);
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side < 0 ? 900 : 0, 0);
    c.scale(side, 1);
    box(c, -8, 0, 30, 360, 9, '#9a4e27');
    box(c, 5, 35, 10, 288, 5, honey, null);
    for (const y of [62, 298]) box(c, -6, y, 37, 20, 5, brass);
    c.restore();
  }
  c.fillStyle = wash(c, 270, 357, '#10515400', '#194948', '#144044', '#061e2a');
  c.fillRect(20, 270, 860, 87);
  // Scalloped canvas awning. Keep the shop paint undiluted in the folds.
  for (let i = 0; i < 14; i++) {
    const x = i * 900 / 14;
    c.save();
    c.translate(x, 0);
    path(c, 'M0 5H65V32Q32 65 0 32Z', i % 2 ? '#ffefba' : trim, ink, 3);
    path(c, 'M3 26Q33 53 62 26L62 32Q33 59 3 32Z', '#73342145', null);
    path(c, 'M3 7H62V16H3Z', '#613c2735', null);
    oval(c, 32, 48, 5.7 + pulse, 5.7 + pulse, '#ffec89', '#823d20', 2);
    c.restore();
  }
  box(c, -8, -6, 916, 17, 5, wash(c, 0, 12, brass, '#9f4d20'));
}

function customer(c, image, x, lean) {
  c.save();
  c.translate(x, 228);
  c.rotate(lean);
  if (image?.naturalWidth) {
    c.drawImage(image, -78, -170, 156, 170);
  } else {
    for (const side of [-1, 1]) oval(c, 40 * side, -143, 19, 19, honey);
    oval(c, 0, -48, 54, 54, honey);
    oval(c, 0, -111, 59, 48, brass);
    for (const side of [-1, 1]) {
      oval(c, 21 * side, -115, 6, 8, ink);
      oval(c, 51 * side, -48, 18, 18, brass);
    }
    oval(c, 0, -94, 28, 16, cream);
    oval(c, 0, -101, 8, 6, ink);
  }
  c.restore();
  box(c, x - 77, 226, 154, 11, 5, brass);
  c.save();
  c.translate(x, 237);
  path(c, 'M-20 0H20L0 22Z', cream);
  c.restore();
}

function rail(c, {at, bear, wind, direction, position}) {
  c.fillStyle = wash(c, 357, 470, '#8c4226', '#b36534', '#793422', '#562822');
  c.fillRect(0, 357, 900, 114);
  for (const y of [360, 454]) box(c, -6, y, 912, 11, 3, wash(c, y, y + 11, cream, honey, '#a35831'));
  box(c, 53, 405, 794, 14, 6, '#391f19', '#e09852', 2);
  const from = stopX(at), end = stopX(at + direction * wind);
  if (wind) box(c, Math.min(from, end), 408, Math.abs(from - end), 7, 2, '#ffe28c', null);
  c.textAlign = 'center';
  c.font = 'bold 43px Georgia, serif';
  for (let i = 0; i < 6; i++) {
    const x = stopX(i);
    const n = (i - at) * direction;
    const chosen = n > 0 && n <= wind;
    if (i === bear) {
      c.save();
      c.translate(x, 412);
      c.rotate(PI / 4);
      box(c, -33, -33, 66, 66, 7, '#fffad0', '#462723', 4);
      c.restore();
    }
    oval(c, x, 412, 32, 32, chosen ? '#ffe783' : '#502e27', ink);
    oval(c, x, 412, 27, 27, chosen ? '#fff6b7' : '#123d42', chosen ? '#ffbf36' : '#cd9954', 3);
    if (chosen) {
      c.fillStyle = ink;
      c.fillText(n, x, 427);
    } else if (i === bear) {
      twinkle(c, x, 412, 17);
    } else if (i === at) {
      oval(c, x, 412, 12, 12, '#78d8c1', '#d3ffcd', 3);
    } else {
      oval(c, x, 412, 7, 7, '#829c8c', null);
    }
  }
  c.save();
  c.translate(stopX(position), 360);
  path(c, 'M-18 -3H18L0 17Z', '#78d8c1', ink, 3);
  c.restore();
}

function reaction(c, x, direction, result, t) {
  c.save();
  c.translate(x, 304);
  c.scale(direction, 1);
  const rise = sin(t * PI);
  if (result === 'past') {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(79 + 60 * i + rise * 36, -38 + 31 * i);
      path(c, 'M0 0Q30 -12 80 0C118 8 125 -33 101 -31Q88 -29 96 -19', null, '#fff2bd', 5);
      twinkle(c, 55, -15, 7);
      c.restore();
    }
  } else if (result === 'sleep') {
    for (let i = 0; i < 3; i++) {
      c.save();
      c.translate(80 + i * 23, -65 - i * 31 - rise * 20);
      c.scale(direction, 1);
      c.fillStyle = cream;
      c.font = 'bold ' + (26 + 6 * i) + 'px Georgia, serif';
      c.fillText('z', 0, 0);
      c.restore();
    }
  } else if (result === 'short') {
    for (const [dx, dy, r] of [[77, -35, 6], [91, -52, 9], [83, -78, 14]]) {
      oval(c, dx, dy - rise * 28, r, r, '#65e7da80', '#ffffca', 2.5);
      oval(c, dx - r * .3, dy - rise * 28 - r * .3, r / 4, r / 4, cream, null);
    }
  }
  c.restore();
}

export function paintStage(canvas, view) {
  const c = canvas.getContext('2d');
  const {business, trim, teddy, direction, at, bear, wind, position = at,
    result, t = 1, winding = wind, pulse = 0} = view;
  const x = stopX(position), target = stopX(bear);
  const hop = result === 'short' ? 14 * Math.abs(sin(2 * PI * t)) : pulse * 4;
  const tilt = result === 'past' ? -.2 * sin(t * PI * 2) : -.035 * direction * pulse;
  c.save();
  c.scale(2, 2);
  c.lineJoin = c.lineCap = 'round';
  cabinet(c, trim, bear, pulse);
  customer(c, teddy, target, tilt);
  rail(c, {...view, position});
  oval(c, x, 355, 71, 5, '#0a252a', null);
  c.save();
  c.translate(x, 339);
  c.scale(direction, 1);
  mouse(c, (position - at) * direction * 8, winding, hop, result);
  c.restore();

  if (result === 'catch') {
    const lift = Math.min(1, t * 5);
    if (lift < 1) {
      parcel(c, business, x - direction * 30 * (1 - lift), 244 - 58 * lift - sin(PI * lift) * 32, 68 + lift * 14);
    } else {
      flourish(c, business, target, 186, (t - .2) / .8);
    }
  } else {
    parcel(c, business, x - direction * 30, 244 - hop * 1.4, 68);
    reaction(c, x, direction, result, t);
  }
  c.restore();
}
