// The brim is the origin, both on the stars and on the calf.
const {abs, PI, sin, cos} = Math;
const ice = '#baffff', honey = '#fff6ac', midnight = '#10163d';

function wash(c, from, to, ...colours) {
  const g = c.createLinearGradient(0, from, 0, to);
  colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
  return g;
}

function path(c, d, fill, stroke, width = 3) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p); }
  return p;
}

function oval(c, x, y, w, h, fill, stroke, width) {
  const p = new Path2D();
  p.ellipse(x, y, w, h, 0, 0, PI * 2);
  path(c, p, fill, stroke, width);
}

function star(c, x, y, r) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  const light = c.createRadialGradient(0, 0, 0, 0, 0, 2);
  light.addColorStop(0, '#ffc346ed');
  light.addColorStop(1, '#ffbf4300');
  oval(c, 0, 0, 2, 2, light);
  path(c, 'M0 -1.2Q.1 -.1 .9 0Q.1 .1 0 1.2Q-.1 .1 -.9 0Q-.1 -.1 0 -1.2Z', honey);
  c.restore();
}

export function drawHat(c, hat) {
  if (!hat) return;
  c.save();
  c.lineJoin = c.lineCap = 'round';
  const ink = '#59223e';
  if (hat === 'crown') {
    const gold = wash(c, -57, -5, '#fff88e', '#ffcd3f', '#ef7824');
    path(c, 'M-42 -4L-54 -51L-24 -32L0 -61L24 -32L54 -51L42 -4Q0 5 -42 -4Z', gold, ink, 5);
    path(c, 'M-48 -43L-23 -25L0 -54L23 -25L48 -43L23 -34L0 -63L-23 -34Z', '#fffbc4');
    for (const s of [-1, 0, 1]) {
      const y = s ? -50 : -60;
      oval(c, s * 53, y, 7, 7, '#ffe661', ink, 3.5);
      oval(c, s * 53 - 2, y - 2, 3, 3, '#fffdd0');
      if (s) oval(c, s * 31, -22, 5, 5, ice, '#b25331');
    }
    path(c, 'M-44 -15Q0 -9 44 -15Q50 -8 44 -3Q0 5 -44 -3Q-50 -8 -44 -15Z', '#ffe054', ink, 4);
    path(c, 'M0 -40L14 -24L0 -9L-14 -24Z', wash(c, -38, -12, '#ffabd2', '#eb125e'), ink, 4);
    path(c, 'M0 -34L-8 -24L0 -25Z', '#fff5ea');
  } else if (hat === 'bow') {
    for (const s of [1, -1]) {
      c.scale(s, 1);
      path(c, 'M0 -34Q16 -23 48 -20L34 -11L38 2Q10 -3 0 -34Z', '#ed3565', ink, 4);
      path(c, 'M3 -40C49 -82 68 -69 55 -24Q52 -6 10 -27Z',
        wash(c, -64, -19, '#ff98b7', '#ff3665', '#cc1449'), ink, 5);
      path(c, 'M10 -35Q29 -45 42 -40Q23 -38 10 -30Z', '#951e51');
      path(c, 'M28 -52Q49 -65 51 -53', null, '#ffddd0', 5);
    }
    oval(c, 0, -34, 15, 17, wash(c, -48, -18, '#ffd991', '#fc335e'), ink, 5);
    oval(c, 3, -40, 5, 4, '#fff1bc');
  } else if (hat === 'flower') {
    for (const s of [1, -1]) {
      c.scale(s, 1);
      path(c, 'M2 -7Q18 -42 58 -29Q44 6 2 -7Z', wash(c, -34, -7, '#d4fa6f', '#37b975'), '#11404b', 5);
      path(c, 'M14 -12Q26 -21 45 -23', null, '#edffa9', 3.5);
    }
    c.translate(0, -32);
    for (let i = 0; i < 6; i++) {
      c.rotate(PI / 3);
      oval(c, 0, -19, 13, 15, wash(c, -34, -9, '#ffffff', '#fff1df', '#f6abb9'), '#803561', 3);
    }
    oval(c, 0, 0, 15, 15, wash(c, -14, 16, '#fff872', '#ff9029'), '#9e4132', 4);
    oval(c, 5, -5, 5, 4, '#ffffd3');
  }
  c.restore();
}

function flipper(c, x, y, size, angle, ghost, far) {
  c.save();
  c.translate(x, y);
  c.scale(size, abs(size));
  c.rotate(angle);
  const fin = 'M12 8C-12 44 -86 65 -117 46Q-122 42 -109 38C-60 28 -52 -8 -19 -13Q15 -18 12 8Z';
  if (ghost) {
    path(c, fin, '#8fffff19', ice, 3);
  } else {
    path(c, fin, wash(c, -10, 55, '#25315b', '#207499', '#66e0df'), ice, 3);
    path(c, 'M-116 43Q-68 37 -41 9Q-59 39 -116 43Z', '#77cdda');
    path(c, 'M-116 45Q-66 55 -6 17Q-65 67 -116 45Z', '#f7f5ce');
    for (const [px, py, r] of [[-24, 12, 3], [-35, 18, 2], [-30, 22, 1.6], [-54, 29, 2]]) {
      oval(c, px, py, r, r, ice);
    }
    if (far) {
      c.globalAlpha *= far * .45;
      path(c, fin, '#22175d');
    }
  }
  c.restore();
}

// Project the two lobes into the same outline as the back and belly.
// The angle lags the stroke, so the tips keep moving as the tail changes course.
function flukes(x, y, angle, size) {
  const a = cos(angle) * size, b = sin(angle) * size;
  const p = (u, v) => `${x+a*u-b*v} ${y+b*u+a*v}`;
  return `${p(11, 6)} C${p(16, -19)} ${p(51, -27)} ${p(44, -66)}
    Q${p(7, -60)} ${p(-5, -27)} Q${p(-30, -48)} ${p(-64, -51)}
    C${p(-58, 2)} ${p(-22, -2)} ${p(-13, 10)}`;
}

function eye(c, x, y, scale, lookX, lookY, blink, happy, ghost) {
  if (abs(scale) < .02) return;
  c.save();
  c.translate(x, y);
  c.scale(scale, 1);
  if (!ghost) {
    oval(c, -22, 19, 15, 7, '#fa8dae88');
    for (const [px, py] of [[-29, 18], [-23, 15], [-19, 20]]) oval(c, px, py, 1.8, 1.8, '#ffd8b8');
    path(c, 'M-17 -24Q-10 -37 4 -30Q-10 -31 -17 -24', honey, honey, 2);
  }
  if (blink > .82) {
    path(c, 'M-15 3Q-3 -10 15 2', null, ghost ? ice : midnight, 5);
  } else {
    c.scale(1, (1 - blink) * (1 - .2 * happy));
    oval(c, 0, 0, 18, 20, wash(c, -20, 20, '#bea8eb', '#fffdee', '#ffe9b2'), midnight, 4);
    c.translate(4.7 * lookX, 5.8 * lookY);
    oval(c, 0, 0, 13.5, 14, wash(c, -10, 13, '#251641', '#0d183a', '#41b0c0'));
    oval(c, 0, -1, 10, 11, '#0b102f');
    oval(c, -4, -6, 5, 5, '#ffffff');
    oval(c, 5, 5, 2.6, 2.6, honey);
  }
  c.restore();
}

// The far eye and fin disappear around the cheek while the back unfolds.
// Turn is signed. The drawing below is the arc from head-on to right profile.
export function drawWhale(c, {
  turn = 1, beat = 0, lookX = 0, lookY = 0, blink = 0, happy = 0,
  tip = 0, hat = null, ghost = false
} = {}) {
  const side = turn < 0 ? -1 : 1, t = abs(turn);
  const mix = (front, profile) => front + (profile - front) * t;
  const lift = sin(beat), sway = cos(beat);
  const tailX = mix(-92, -211), tailY = mix(3, -22 - 32 * lift - 9 * tip);
  const angle = -.68 + .35 * sin(beat - .8), size = Math.max(0, (t - .32) * 1.34);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.scale(side, 1);
  c.rotate(-.17 * tip * t);

  const stroke = -.27 * lift + .13 - .10 * happy;
  const back = `M0 -78C${mix(-38,-56)} -78 ${mix(-64,-97)} ${mix(-67,-51)} ${mix(-79,-140)} ${mix(-47,-40)+8*t*sway}
    C${mix(-89,-175)} ${mix(-34,-31)+9*t*sway} ${mix(-93,-192)} ${mix(-20,9)+tailY}
    ${flukes(tailX, tailY, angle, size)}`;
  const body = new Path2D(`${back} C${mix(-89,-201)} ${mix(49,44)+tailY} ${mix(-44,-133)} 74 0 74
    C44 74 89 52 92 3 C95 -47 63 -78 0 -78Z`);
  // Keep the far fin and the dorsal fin outside the translucent silhouette.
  c.save();
  if (ghost) {
    const outside = new Path2D(body);
    outside.rect(-320, -170, 640, 340);
    c.clip(outside, 'evenodd');
  }
  const far = mix(.68, .82) - .17 * sin(t * PI);
  flipper(c, mix(88, 3), mix(28, 30), -far, stroke - 2.29 * t - .08 * tip * t, ghost, t);
  if (t > 0) {
    c.translate(mix(-50, -118), mix(-25, -42)+7*t*sway);
    c.scale(t, t);
    path(c, 'M38 0Q-7 -47 -37 -26Q-20 -19 -24 8Z', ghost ? '#bdffff20' : wash(c, -30, 0, '#68d8e8', '#242b69'), ice);
  }
  c.restore();

  if (ghost) {
    path(c, body, '#8effff17', '#84eaff48', 10);
    path(c, body, null, ice, 3.5);
  } else {
    path(c, body, wash(c, -78, 67, '#83eff1', '#3169a1', '#1e2e72', '#322360', '#534d8a'), '#112055', 8);
    path(c, body, null, ice, 4);
  }
  c.save();
  c.clip(body);

  if (!ghost) {
    path(c, `M-342 ${tailY-78} Q-126 ${tailY*.3+19} -49 -45Q34 -86 92 -14L100 -104H-342Z`, '#89ffff25');
    if (size > 0) {
      c.save();
      c.translate(tailX, tailY);
      c.rotate(angle);
      c.scale(size, size);
      path(c, 'M-68 -56L-6 -31L51 -73Q42 -28 7 -17Q-56 -10 -68 -56',
        wash(c, -66, -16, '#91ffffd9', '#45ace588', '#2a409100'));
      path(c, 'M-63 -50Q-41 -21 -13 -12Q-44 -13 -63 -50M43 -65Q35 -38 7 -20Q21 -44 43 -65', '#b3f6e3bc');
      path(c, 'M-53 -45Q-24 -44 -5 -25Q-27 -38 -53 -45', '#ffeccc');
      for (const [px, py, r] of [[-43, -27, 3], [-36, -22, 1.4], [18, -40, 3], [11, -33, 2]]) {
        oval(c, px, py, r, r, honey);
      }
      c.restore();
    }
    path(c, 'M-55 -63Q4 -92 56 -58Q7 -80 -55 -63', '#cafafb');
    path(c, 'M59 -54Q79 -42 83 -22Q72 -43 59 -54', '#fff0c9');
    c.save();
    c.translate(mix(-87, -44), -23+4*t*sway);
    c.scale(t, t);
    for (const [x, y, r] of [[-6,-6,8],[-53,-8,10],[-79,15,5],[-96,-1,6],[-116,8,4]]) {
      star(c, x, y - x * sway * .05, r * (.9 + .15 * sin(beat + x)));
    }
    for (const [x, y, r] of [[-8,13,3],[-16,-14,2],[-32,-24,3],[-12,7,1.6],
      [-33,1,2],[-51,17,3],[-70,1,2],[-71,21,2],[-101,19,3],[-107,6,2],[-124,0,2]]) {
      oval(c, x, y - x * sway * .05, r, r, ice);
    }
    c.restore();
    c.save();
    c.globalAlpha *= t;
    for (const [x, y, r] of [[-11,-45,2],[17,-52,3],[28,-48,1.6],[49,-34,2],[70,-18,3],[74,-9,1.6]]) {
      oval(c, x, y, r, r, '#c2fcf9ad');
    }
    c.restore();
    star(c, 38*t, -36, 6 + sway);
  }

  // The pale lower jaw runs back into the throat. The folds fan out with it.
  const smileX = mix(-28, 24), smileY = 14 - 6 * happy;
  const endX = mix(28, 99), endY = mix(smileY, 0);
  const mouth = `M${smileX} ${smileY} C${smileX+11} ${31+happy*7} ${endX-14} ${31+happy*7} ${endX} ${endY}`;
  const throat = new Path2D(`${mouth}C${endX+42} 60 113 39 130 13V90H-218V${mix(35, 33+tailY)}
    C${mix(-112,-178)} ${34+tailY*.68} ${smileX-49} 66 ${smileX} ${smileY}Z`);
  path(c, throat, ghost ? '#affeff22' : wash(c, 10, 76, '#a4e3e3', '#fff6d5', '#ffedc8', '#a5c5db'));
  c.save();
  c.clip(throat);
  for (let i = -3; i <= 3; i++) {
    const x = 10*i + t*63;
    path(c, `M${x} 17Q${x+7*i-17*t} 54 ${i*22-43*t} 83`, null, ghost ? '#cbffff70' : '#3c809f82', 2.7);
  }
  c.restore();
  path(c, mouth, null, ghost ? ice : midnight, 5);
  oval(c, smileX, smileY, 4, 4, ghost ? ice : midnight);
  oval(c, endX, endY, 4, 4, ghost ? ice : midnight);

  const gaze = lookX * side;
  eye(c, mix(-51, 0), 0, 1, gaze, lookY, blink, happy, ghost);
  eye(c, 51 + 65 * t, 0, -Math.max(0, 1 - 2.8*t*t), -gaze, lookY, blink, happy, ghost);
  c.restore();

  flipper(c, mix(-88, -55), 28, mix(.68, 1), stroke + .06*t + .2*t*tip, ghost, 0);

  c.save();
  c.translate(-76*t, -69 + 11*t);
  oval(c, 0, 0, 10, 3, ghost ? ice : '#1e3967');
  path(c, 'M-9 -1Q0 -6 9 -1', null, ice, 2);
  c.restore();
  c.translate(10*t, -70);
  c.rotate(t * (.11 + .04 * sway));
  drawHat(c, hat);
  c.restore();
}
