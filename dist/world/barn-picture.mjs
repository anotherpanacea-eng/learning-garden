import {barnTrim} from './paint.mjs';

const ink = '#613625', cream = '#ffedbb';
const {PI, sin, cos} = Math;

// The repaired atlas frame is the ruler for both the mending and the paint.
export function paintMending(c, {stamp, color, repaint}, t) {
  c.clearRect(0, 0, 520, 210);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  const ease = (start, end) => {
    const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return p * p * (3 - 2 * p);
  };
  function path(d, fill, stroke = ink, width = 2) {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(shape);
    }
  }
  function oval(x, y, w, h, fill) {
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, 2 * PI);
    c.fillStyle = fill;
    c.fill();
  }
  function gleam(x, y, size) {
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    path('M0 -14Q1 -1 10 0Q1 1 0 14Q-1 1 -10 0Q-1 -1 0 -14Z', '#fffabb', '#ef9c2e', 1.4);
    c.restore();
  }

  // A grassy vignette with a few pickets, grass tufts and buttercups.
  oval(263, 169, 226, 32, '#c5d76a');
  oval(244, 172, 202, 26, '#93b250');
  oval(279, 182, 119, 22, '#f2cd80');
  for (let i = 1; i < 14; i++) {
    oval(227 + i * 10, 194 + 5 * sin(i * 15), 1.8 + i % 4, 1.2, i % 3 ? '#ffecab' : '#b88b59');
  }
  for (const x of [38, 396]) {
    c.save();
    c.translate(x, 149);
    path('M0 -18L83 -25V-13L0 -6Z', '#c67b3d');
    for (let j = 0; j < 3; j++) {
      c.translate(23, -2);
      path('M-7 12V-31L0 -38L7 -31V12Z', '#e9a252');
      path('M3 12L4 -20L7 -32V12Z', '#9c4e29', null);
      path('M-4 10V-29L0 -33', null, cream);
      path('M1 7L0 -4L1 -7M-2 -19V-27', null, '#bb6d36', 1.3);
      oval(1, -12, 2, 2, ink);
    }
    c.restore();
  }
  for (let i = 0; i < 25; i++) {
    const x = i < 12 ? 47 + i * 8 : 398 + (i - 12) * 7;
    const y = 163 + 10 * sin(i * 2.5);
    c.save();
    c.translate(x, y);
    c.rotate(.41 * sin(i));
    c.scale(1, .92 + .21 * sin(31 * i));
    path('M0 4Q-10 0 -10 -9L-3 -4L-1 -17L3 -4L9 -11Q10 -4 0 4Z',
      i % 3 ? '#50834a' : '#81a23e', '#446434', 1);
    if (i % 2) {
      for (let k = 0; k < 5; k++) {
        oval(4 * cos(k * 1.26), -16 + 4 * sin(k * 1.26), 3, 3, i % 3 ? '#fff9dd' : '#ff9471');
      }
      oval(0,-16,3,3,'#efa124');
    }
    c.restore();
  }

  c.save();
  c.translate(101, 10);
  oval(110, 155, 115, 29, '#57371e62');
  function building(whole) {
    const ok = whole ? stamp('repaired', 105, 93.5, 210) : stamp('barn', 105, 99, 210);
    if (ok) return;
    // A timber silhouette keeps the paint and open doors grounded without the atlas.
    path('M12 79L31 51L66 107L198 76V141L66 180L12 145Z', '#bf4f30');
    path('M0 86L31 42L167 11L209 82L65 119L31 56L7 90Z', whole ? '#98532f' : '#82604c');
    path('M114 118L157 106V156L114 170Z', '#663c24');
  }

  // The courses settle one beside the next. Complementary clips keep
  // broken shingles from showing through transparent gaps in the new roof.
  if (repaint || t >= .58) building(true);
  else {
    const steps = new Path2D();
    const sparks = [];
    for (let i = 0; i < 6; i++) {
      const rise = ease(i * .046, .35 + i * .046);
      const y = 187 * (1 - rise);
      steps.rect(35 * i, y, 35, 187 - y);
      if (rise > .1 && rise < .92) sparks.push([35 * i + 17, y]);
    }
    c.save();
    c.clip(steps);
    building(true);
    c.restore();
    steps.rect(0, 0, 210, 187);
    c.save();
    c.clip(steps, 'evenodd');
    building(false);
    c.restore();
    for (const [x,y] of sparks) gleam(x,y,.87);
  }

  const brush = repaint ? ease(.02, .76) : ease(.33, .79);
  const edge = 7 + 198 * brush;
  function boards(pigment, start, width) {
    c.save();
    c.beginPath();
    c.rect(start, 0, width, 187);
    c.clip();
    barnTrim(Number.parseInt(pigment.slice(1), 16), (points, tone, line, alpha = 1) => {
      c.globalAlpha = alpha;
      const d = 'M' + points.map(p => p.join(' ')).join('L');
      const paint = '#' + tone.toString(16).padStart(6, '0');
      if (line) path(d, null, paint, line);
      else path(d, paint, null);
    });
    c.restore();
  }
  if (repaint && brush < 1) boards(repaint, edge, 210 - edge);
  boards(color, 0, edge);

  if (brush > 0 && brush < 1) {
    c.save();
    c.translate(edge, 129 - 16 * brush + 24 * sin(brush * PI * 5));
    if (repaint) {
      c.rotate(.53);
      path('M-10 -16L-6 -30Q-5 -44 -3 -52Q1 -58 4 -51L7 -31L10 -16Z', '#ac5334');
      path('M-12 -1L-10 -22H10L12 -1L3 -4L0 0Z', color);
      path('M-11 -22H11V-12H-11Z', '#efb957');
      path('M-6 -9L-7 -3M1 -9V-6', null, cream, 1.5);
    }
    gleam(0, 0, 1.3);
    gleam(-12, 18, .54);
    c.restore();
  }
  const raised = ease(.59, .86);
  if (raised) {
    path('M168 72V14', null, ink, 4);
    c.save();
    c.translate(168, 14);
    c.scale(raised, 1);
    path('M1 0L58 16L1 32Z', color, ink, 3);
    path('M6 6L34 14', null, '#fff8e6ab', 2.5);
    c.restore();
  }
  c.restore();

  const cheer = ease(.53, .96);
  const leap = sin(PI * cheer);
  oval(372, 181, 45 - 9 * leap, 10, '#7044266a');
  c.save();
  c.translate(370, 180 - 23 * leap);
  c.rotate(.1 * leap);
  if (!stamp('fox', 0, -55.47, 86)) {
    path('M-29 -65L-31 -93L-11 -81H11L30 -92L27 -64L0 -41Z', '#ed8138');
    path('M-25 -61L0 -57L25 -61L0 -43Z', cream);
    oval(-11,-68,3,5,ink);
    oval(11,-68,3,5,ink);
    oval(0,-57,5,3,ink);
    path('M-15 -46L1 -40L14 -46L21 -4H-21Z', '#4084a7');
  }
  c.restore();
  if (cheer) {
    c.save();
    c.translate(367, 48 - 20 * cheer);
    c.scale(cheer + .25 * leap, cheer + .25 * leap);
    path('M0 -4C-12 -25 -33 -4 0 15C33 -4 12 -25 0 -4Z', '#eb5748');
    oval(-7,-6,3,2,cream);
    c.restore();
    for (let i = 0; i < 7; i++) {
      const a = i * PI / 6;
      gleam(359 + 72 * cos(a), 106 - 82 * sin(a) + (1 - cheer) * 42, (i % 2 ? .5 : .7) * (cheer + leap));
    }
  }
  c.restore();
}
