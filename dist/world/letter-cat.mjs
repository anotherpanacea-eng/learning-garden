// Lucie’s ginger tabby, up close. Origin at the paws on the book.
export function drawKitten(c, {sleep = 0, stretch = 0, crouch = 0, reach = 0,
    lookX = 0, lookY = 0, blink = 0, tail = 0, ear = 0} = {}) {
  const ink = '#602f2a', dark = '#45232b', stripe = '#b04a25', cream = '#fff0cc';
  const awake = 1 - sleep;
  const x = lookX * awake, y = lookY * awake;
  // Resting, curled, stretching, gathering for a jump, and scooping.
  const pose = (sit, bed, pet, ready, scoop) => sit + (bed - sit) * sleep +
    (pet - sit) * stretch + (ready - sit) * crouch + (scoop - sit) * reach;
  const hx = pose(-27, -76, -68, -55, -64) + 7*x;
  const hy = pose(-173, -91, -119, -87, -118) + 5*y;
  const hip = pose(59, 78, 88, 75, 79);
  const back = pose(-162, -163, -201, -147, -156);
  function path(d, fill, line = null, width = 3) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
    return p;
  }
  function oval(x, y, rx, ry, fill, tilt = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, tilt, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function wash(x0, y0, x1, y1, ...colours) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  c.save();
  c.lineCap = c.lineJoin = 'round';

  // A curl behind the haunch unwinds across the toes at bedtime.
  const fold = 4 * sleep * awake;
  const turnX = pose(184, 175, 186, 184, 183) + tail * 5 + 5 * fold;
  const turnY = pose(-89, -61, -191, -98, -123) + 8 * tail * awake;
  const tipX = pose(145, -79, 152, 135, 143) + tail * 12 * awake;
  const tipY = pose(-102, -61, -216, -159, -138) - 16 * tail * awake + 6 * tail * sleep + 38 * fold;
  const tx = -9 - 14 * sleep - 28 * fold, ty = -83 * awake + 59 * sleep;
  // Start at the tip so the cream end and the dark bands follow the curve.
  const end = `M${tipX} ${tipY}
    C${tipX - 58 + 99*sleep + 22*fold} ${tipY - 37*awake + 63*sleep} ${turnX+tx} ${turnY+ty} ${turnX} ${turnY}`;
  const base = `C${turnX-tx*.75} ${turnY-ty*.75} ${hip+69} ${-3 - 115 * sleep} ${hip} ${-44 - 59 * sleep - 60 * stretch}`;
  function rings(front) {
    c.save();
    const brush = front ? end : end + base;
    if (front) {
      c.lineCap = 'butt';
      oval(tipX, tipY, 24, 24, ink);
    }
    path(brush, null, ink, 48);
    path(brush, null, wash(0, turnY - 45, 0, turnY + 70, '#ffbf60', '#ed8735', '#ca572b'), 41);
    c.lineCap = 'butt';
    c.setLineDash([16, 28]);
    c.lineDashOffset = -1;
    path(brush, null, '#ab4825', 41);
    c.lineCap = 'round';
    c.setLineDash([15, 600]);
    c.lineDashOffset = 0;
    path(brush, null, wash(0, tipY-18, 0, tipY+21, '#fffbea', cream, '#f6bb76'), 41);
    c.restore();
  }
  rings(false);

  // Back, folded hind leg and the pale ruff down the breast.
  const shoulder = pose(-25, -45, -23, -31, -44);
  c.save();
  const body = path(`M${shoulder-43} ${hy+16}
    Q${hip-63} ${back-10} ${hip+8} ${back}
    C${hip+89} ${back+12} ${hip+82} -23 ${hip+26} -15
    Q${shoulder+26} 10 ${shoulder-29} -40Z`,
    wash(hip, back, hip - 30, -11, '#ffca72', '#ee8c35', '#ce602e', '#9a3f23'), ink, 4);
  c.clip(body);
  c.translate(hip, back);
  path('M-57 -17Q-62 24 -35 48Q-43 14 -29 -10M-14 -18Q-22 23 0 60Q8 20 12 -17M31 -1Q24 33 16 42Q45 36 51 7', stripe);
  path('M-52 7Q13 -10 43 21', null, '#ffe49f93', 6);
  path('M69 50Q35 49 16 68Q45 62 72 74M70 85Q48 80 17 99Q53 93 71 109', '#b84f24');
  c.restore();
  c.save(); c.translate(hip, -53 - 22 * stretch); c.scale(1, 1 + .49 * stretch);
  path('M-26 30C-56 -28 -1 -69 31 -50Q68 -28 53 14Q44 43 6 47L-18 43',
    wash(9, -53, 27, 43, '#ffa849', '#ef8c36', '#be5224'), '#843b26', 3);
  path('M37 -43Q13 -41 0 -26Q21 -33 49 -29Q43 -40 37 -43M53 -22Q29 -22 20 -10Q42 -16 56 -8', stripe);
  path('M-28 -12Q-23 -36 1 -45', null, '#ffd682', 4);
  c.restore();
  function paw(px, py, size, angle) {
    c.save(); c.translate(px, py); c.rotate(angle); c.scale(size, size);
    path('M-25 12Q-38 4 -27 -10Q-21 -18 -10 -17Q2 -24 13 -16Q25 -17 29 -4Q34 12 21 14Q15 18 5 16Q-5 20 -13 15Z',
      wash(0, -19, 0, 18, '#fffcdf', '#ffedc3', '#edb474'), ink, 3.2);
    path('M-13 15Q-18 9 -13 2M5 16Q1 10 5 3', null, '#b87751', 2.6);
    path('M-24 -4Q-16 -13 -10 -10M-3 -12Q5 -16 11 -10', null, '#ffffef', 3.5);
    c.restore();
  }
  paw(hip - 19 + 24 * stretch, -18, .98, .03);
  c.save(); c.translate(shoulder, -85);
  path('M-46 -52L61 -52Q71 -28 50 -7L57 -9Q54 2 32 13L40 14L4 49L7 39Q-13 39 -30 18L-26 18Q-49 -1 -46 -52Z',
    wash(0, -53, 0, 39, '#f0bd79', '#fff2c7', '#ffd797'));
  path('M-19 10Q-11 25 -1 24L0 18L12 26L23 15', null, '#fff7d7', 4);
  c.restore();

  function foreleg(left) {
    const px = left ? pose(-60, -119, -145, -90, -160) : pose(8, -33, -56, 4, -11);
    const py = left ? pose(-12, -14, -14, -13, -9) : -9;
    const sx = shoulder + (left ? -32 : 38);
    const sy = pose(-110, -59, -100, -72, -87);
    // Keep the wrist tucked inside the paw, even at full reach.
    c.save(); c.translate(sx, sy);
    c.rotate(Math.atan2(sx - px, py - sy));
    c.scale(left ? -1 : 1, Math.hypot(px - sx, py - sy) / 100);
    const arm = path('M-24 -3C-30 36 -14 50 -21 95Q-6 109 20 96C24 72 29 44 26 2Q9 -34 -24 -3Z',
      wash(-23, 0, 24, 0, '#cb5a29', '#ef893a', '#ffb451'), ink, 3.8);
    c.clip(arm);
    path('M29 23Q8 26 -13 42Q10 39 29 42M29 51Q1 50 -12 62Q7 59 28 69', stripe);
    path('M-25 38Q-12 39 -7 47L-24 51M-21 62Q-13 61 -4 69L-24 72', '#bf5728');
    path('M-24 92Q-9 73 0 79L5 72L10 78L24 73V104H-25Z', cream);
    path('M22 42L21 53M20 58L18 72', null, '#ffdb86', 3.3);
    c.restore();
    paw(px, py, left ? 1 + .05 * reach : 1, left ? .1 * reach - .04 : .04);
  }
  foreleg(true); foreleg(false);
  // The bib tips lie over the shoulders when the kitten sits up.
  c.save(); c.translate(shoulder, -100);
  c.scale(1, 1 - .78 * (sleep + crouch + stretch + reach));
  path('M-43 -22Q-42 0 -30 11L-29 6Q-28 22 -11 33L-12 26Q-2 36 9 38L7 30Q25 27 31 11L33 15Q42 0 43 -16Z',
    wash(0, -19, 0, 38, '#f6bc76', cream, '#ffe1a5'));
  path('M-26 4L-19 11M-14 12Q-6 23 5 23L3 15L14 19', null, '#fffadf', 4);
  c.restore();

  c.save();
  c.translate(hx, hy);
  c.rotate(-.05 - .13 * sleep + .18 * stretch + .05 * x - .06 * reach);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1); c.translate(57, -39);
    c.rotate(.11 * ear * side + .11 * side * x + .15 * crouch - .07 * stretch);
    path('M-29 -11Q-7 -47 26 -64Q33 -67 35 -58Q41 -21 24 16L-19 12Z',
      wash(33, -60, -4, 9, '#ffc86b', '#ed802f', '#a64c29'), ink, 4);
    path('M-17 -7Q1 -32 24 -48Q29 -12 16 6Z',
      wash(11, -46, 6, 2, '#ffbe98', '#ee7966', '#ae3c40'), '#9f432d', 2.5);
    path('M-8 -1Q-11 -15 5 -27L2 -15L18 -25L13 -15L28 -20L16 6Z', '#ffe2ad');
    path('M17 -33Q25 -46 23 -38M7 -25L12 -31', null, '#ffddbf', 2.4);
    path('M-16 -17Q1 -41 22 -53', null, '#ffeab0', 3);
    c.restore();
  }
  const face = path('M-81 -13C-80 -49 -39 -72 0 -69Q43 -71 73 -39Q85 -23 84 -5L95 4L87 5L94 19L86 18Q79 42 48 56Q5 74 -39 60Q-76 49 -85 23L-93 24L-87 10L-94 9Z',
    wash(-17, -68, 2, 63, '#ffc164', '#f99c41', '#f49b44', '#e06b34'), ink, 4);
  c.save(); c.clip(face);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    path('M77 -23Q67 -16 56 -14Q72 -9 88 -15L91 -28M95 -7Q75 -3 62 8Q77 7 95 3M97 11Q72 13 61 25Q76 23 94 21',
      stripe);
    path('M80 32Q58 39 40 24Q23 12 13 17Q3 19 -6 12V72H76Z', '#ffda94');
    c.restore();
  }
  path('M-42 -66Q-41 -39 -25 -30Q-30 -51 -23 -70M-15 -72Q-13 -43 -2 -23Q8 -42 11 -72M25 -71Q29 -48 20 -31Q36 -38 43 -68',
    stripe);
  path('M-50 -52Q-12 -77 42 -55', null, '#fff2ac7a', 5);
  path('M-20 -59L-18 -50M15 -58L15 -52M-50 -46L-45 -39M43 -49L40 -43', null, '#ffe297', 3);
  c.restore();

  c.translate(-6 + 8 * x, 5 * y - 9 * stretch);
  path('M-19 19Q-7 14 0 4Q8 15 20 19L13 35H-14Z', '#ffdd9e');
  const closed = 1 - (1 - blink) * Math.max(0, 1 - sleep - stretch);
  for (const side of [-1, 1]) {
    c.save(); c.translate(37 * side, -1);
    path('M-16 -30Q-5 -39 10 -35', null, '#97421e', 4);
    path('M-19 -22Q-4 -30 14 -25', null, '#ffdb85', 4);
    c.save();
    const lid = 4 * closed + 11 * closed ** 6 - 20 * stretch * closed;
    const wide = 1 - closed;
    const corner = 23 - 14 * closed;
    const eye = path(`M-23 4C${-corner} ${lid-37*wide} ${corner} ${lid-40*wide} 23 4
      C${corner} ${lid+30*wide} ${-corner} ${lid+30*wide} -23 4Z`, '#fff7d9', dark, 3.8 + closed);
    c.clip(eye);
    c.translate(7 * x - 2 * side, 7 * y - 1);
    oval(0, 0, 21, 25, wash(0,-23,0,23, '#173238', '#287269', '#7ec095', '#d6d875'));
    for (let i = -4; i <= 4; i++) {
      const a = i * .27;
      oval(17 * Math.sin(a), 20 * Math.cos(a), .9, 3, '#e1fcaa87', -a);
    }
    oval(0, -1, 13 + 2*crouch, 18 + 2*crouch, '#211d29');
    oval(-6, -10, 6, 6.7, '#fffee8');
    oval(7, 5, 2.7, 3, '#ddffff');
    c.restore();
    c.restore();
  }
  oval(0, 48, 24, 15, '#fff6d4');
  for (const side of [-1, 1]) {
    oval(side * 53, 27, 14, 7, '#ec734fa1');
    oval(side * 17, 35, 25, 19, wash(0, 16, 0, 52, '#fff9d8', '#ffedc7'));
    for (const [px, py] of [[23,30],[33,34],[26,40]]) oval(side * px, py, 1.7, 1.7, '#bd7652');
    c.save(); c.scale(side, 1);
    path('M38 29Q78 13 109 19M40 36Q78 34 111 46M37 41Q61 45 83 59', null, '#66312aca', 2.3);
    path('M40 27Q64 17 93 17M43 35Q68 33 102 42', null, '#ffe4af', 1.5);
    c.restore();
  }
  if (stretch > 0) {
    oval(0, 46, 12 * stretch, 11 * stretch, dark);
    oval(0, 51, 7 * stretch, 5 * stretch, '#f78880');
  }
  path('M0 32V39Q-7 49 -17 41M0 39Q8 50 18 40', null, dark, 3.3);
  path('M-11 25Q-12 19 0 20Q13 19 11 25Q10 30 0 34Q-9 30 -11 25Z',
    wash(0, 20, 0, 34, '#ff9f90', '#c85955'), dark, 2.6);
  oval(-4, 24, 3.5, 1.8, '#ffccab');
  c.restore();
  rings(true);
  c.restore();
}
