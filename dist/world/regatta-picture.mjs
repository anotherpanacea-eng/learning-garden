// Morning sky, then two surprises painted in the duckling’s own coordinates.
function mark(c, d, fill, ink, width = 1.6) {
  const path = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(path); }
  if (ink) { c.strokeStyle = ink; c.lineWidth = width; c.stroke(path); }
}

function wash(c, top, bottom, light, shade) {
  const g = c.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, light);
  g.addColorStop(1, shade);
  return g;
}

export function drawWind(c, direction, strength, t) {
  if (!strength) return;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  // Stay in the patch of sky between the willow and the sun on either tack.
  c.translate(360, 44);
  c.scale(direction, 1);
  c.translate((t - .5) * (40 + 14 * strength), 0);
  const curls = [
    'M-98 4 C-50 -4 16 10 60 3 C93 -2 82 -31 63 -25 C53 -22 54 -11 62 -10',
    'M-69 16 C-34 12 -7 14 5 16 C27 21 18 41 4 34 Q-3 30 3 25',
    'M-115 -9 Q-88 -12 -71 -10 C-43 -7 -42 -33 -59 -32 Q-70 -31 -65 -22',
  ];
  for (let i = 0; i < strength; i++) {
    c.save();
    c.translate(0, 2 * Math.sin(t * Math.PI * 2 + i));
    mark(c, curls[i], null, '#508985', 7.5);
    mark(c, curls[i], null, '#ffffe9', 4.2);
    c.restore();
  }
  // A loose leaf tumbles a little faster than the ribbon of air.
  for (let i = 0; i < strength; i++) {
    const turn = t * Math.PI * (1 + strength) + i * 2;
    c.save();
    c.translate([-30, 32, -92][i] + 55 * t, [-17, 18, 29][i] + 4 * Math.sin(turn));
    c.rotate(.8 * Math.sin(turn + 1));
    mark(c, 'M-12 2Q-4 -12 12 -3Q4 9 -12 2Z', i === 1 ? '#e7b658' : '#94b86e', '#65855f', 1.2);
    mark(c, 'M-13 3Q-6 0 7 -2', null, '#fff0ab', 1.3);
    c.restore();
  }
  c.restore();
}

function flower(c, r) {
  // Pivot at the crease in the bill, then let the heavy blossom nod.
  c.translate(58, -19);
  c.rotate(.95 * (1 - r) - .2 * Math.sin(r * Math.PI));
  c.scale(.5 + .5 * r, .5 + .5 * r);
  mark(c, 'M-3 10Q10 -12 23 -46', null, '#426f55', 4);
  mark(c, 'M10 -16Q12 -36 34 -31Q27 -14 10 -16Z', '#95be75', '#4a7c59');
  mark(c, 'M11 -17L28 -27', null, '#e2e7a4');
  c.translate(23, -46);
  for (let i = 0; i < 7; i++) {
    c.rotate(Math.PI * 2 / 7);
    mark(c, 'M0 3C-9 -2 -13 -16 -3 -23Q3 -28 8 -19Q13 -8 0 3Z',
      wash(c, -24, 0, i % 2 ? '#fff0da' : '#ffc6cc', '#e76387'), '#a55b71');
    mark(c, 'M0 -16Q-2 -12 0 -6', null, '#ffefe0');
  }
  mark(c, 'M-8 0C-8 -11 8 -11 8 0C8 10 -8 10 -8 0Z', '#ffce55', '#a87343', 2);
  mark(c, 'M-4 -2Q-2 -5 2 -4', null, '#fff6b6', 2.5);
}

function pearl(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, 2 * Math.PI);
  c.fillStyle = '#a8e1d6';
  c.fill();
  c.strokeStyle = '#477f80';
  c.lineWidth = 1.3;
  c.stroke();
  c.beginPath();
  c.arc(x - r * .25, y - r * .34, r * .44, 0, 2 * Math.PI);
  c.fillStyle = '#ffffee';
  c.fill();
}

function hat(c, r) {
  // The pad skips out of the wake, flips and lands over one eyebrow.
  const arc = 4 * r * (1 - r);
  if (r < 1) {
    for (const [x, lift] of [[-96, 51], [-65, 82], [-38, 57]]) {
      pearl(c, -68 + (x + 68) * r, 21 - lift * arc, 4.6 * arc);
    }
  }
  c.translate(-68 + 88 * r, 17 - 68 * r - 39 * arc);
  c.rotate(-.15 + .42 * arc);
  c.scale(1, -Math.cos(r * Math.PI));
  mark(c, 'M-44 2Q-47 -15 -17 -16L-4 -1L-6 -17C31 -22 58 -3 39 9Q22 23 -18 16Q-41 13 -44 2Z',
    wash(c, -17, 17, '#b7d872', '#429777'), '#3d775e', 2.4);
  mark(c, 'M-35 3Q-7 0 30 -8M-5 0L-24 -10M-4 0L16 11M-5 0L-14 11', null, '#e2efaa', 1.8);
  mark(c, 'M-39 6Q-10 22 35 8', null, '#387a62', 2.2);
  pearl(c, 11 + 15 * (1 - r), -10, 6);
  pearl(c, 24, -7, 3.4);
  pearl(c, -28, 2, 4.2);
}

export function drawGift(c, strength, reveal) {
  if (reveal <= 0 || strength < 2) return;
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.globalAlpha *= Math.min(1, reveal * 5);
  if (strength === 2) flower(c, reveal);
  else hat(c, reveal);
  c.restore();
}
