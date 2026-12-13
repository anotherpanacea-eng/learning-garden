// Grey herons at Old marsh. Coordinates are relative to the planted toes.
export function drawHeron(c, {bird = 0, bow = 0, leg = 0, wings = 0, effort = 0}) {
  const ink = '#443644', navy = '#27425b', ivory = '#fff6d7';
  const chick = bird === 2, friend = bird === 1;
  const fuss = chick ? effort : 0;
  const blue = chick ? '#8299ba' : friend ? '#467e86' : '#668db3';
  const light = chick ? '#ffe3ad' : friend ? '#99c0bd' : '#c0d8ea';
  const mix = (a, b, u) => a + (b - a) * u;
  function path(d, fill, line = ink, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, rx, ry, fill, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function wash(x1, y1, x2, y2, ...colours) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  c.save();
  c.lineCap = c.lineJoin = 'round';

  // The long back toe trails the foot as the ankle folds.
  function wader(x, ankleX, ankleY, footX, footY, toe) {
    const bone = `M${x} -95L${ankleX} ${ankleY}L${footX} ${footY}`;
    path(bone, null, ink, 7);
    path(bone, null, '#d28c40', 4);
    oval(ankleX, ankleY, 4.6, 5, ink);
    oval(ankleX, ankleY - .6, 3.2, 3.5, '#d59a50');
    path(`M${ankleX - 1} ${ankleY - 1}l2 -1`, null, '#ffe492', 1.5);
    c.save(); c.translate(footX, footY); c.rotate(toe);
    path('M-10 1L-2 -2Q2 -4 6 -2L21 0L5 1L12 3H-1L-4 1Z', '#ebaa4e', ink, 1.8);
    path('M0 -1L9 0', null, '#ffe58b', 1.5);
    c.restore();
  }
  wader(-16, -17, -46, 0, -4, 0);
  const ankleX = 14 + leg * (24 - 12 * bow), ankleY = -45 - 10 * leg;
  const swing = .43 + leg * (1.62 + .24 * fuss);
  wader(12, ankleX, ankleY, ankleX + 45 * Math.sin(swing), ankleY + 45 * Math.cos(swing), -.22 * leg);

  // Each wing opens from the shoulder. The long flight feathers spread
  // first, with two shorter overlapping layers catching the morning light.
  function wing(far) {
    const f = wings;
    c.save(); c.translate(far ? 7 : 2, -119);
    if (far) {
      c.translate(-24 * (1 - f), 5 * (1 - f));
      c.scale(-.36 - .56 * f, chick ? .51 - .08 * fuss : .66);
    }
    const wx = mix(-47, -50, f), wy = mix(-6, -70, f);
    const ex = mix(-17, -18, f), ey = mix(-20, -44, f);
    const fans = [
      [-89, 32, -72, -132], [-84, 36, -94, -122], [-74, 36, -112, -107],
      [-63, 35, -125, -88], [-52, 33, -126, -66], [-41, 30, -121, -46],
      [-30, 27, -110, -28], [-19, 22, -93, -13], [-8, 16, -74, -3],
    ];
    const shadow = wash(wx, wy, 0, 10, far ? '#435971' : blue, '#325171', '#25344c');
    path(`M12 2Q15 ${ey} ${ex} ${ey}Q${wx} ${ey} ${wx} ${wy}L-10 18Z`, shadow);
    for (let i = fans.length - 1; i >= 0; i--) {
      const [x, y, tx, ty] = fans[i];
      const tipX = mix(x, tx, f), tipY = mix(y, ty, f);
      const along = i / (fans.length - 1);
      const rootX = mix(wx, 6, along), rootY = mix(wy, -3, along);
      const dx = tipX - rootX, dy = tipY - rootY;
      const length = Math.hypot(dx, dy);
      c.save(); c.translate(rootX, rootY); c.rotate(Math.atan2(dy, dx));
      c.scale(length / 69, .72 + .48 * f);
      path('M-6 -7Q28 -18 67 -3Q74 0 64 3Q32 12 -6 7Z',
        wash(0, 0, 64, 1, blue, friend ? '#3b686f' : '#44668a', '#1e334c'), '#283f58', 1.5);
      path('M6 -3Q31 -6 58 -1', null, '#accad76e', 1.4);
      path('M51 -6Q60 -4 66 -2', null, '#c5dfea9c', 1.6);
      c.restore();
    }
    // The slate coverts end in an uneven row of rounded tips.
    c.save(); c.rotate(.96 * f); c.scale(1 + .23 * f, 1 + .46 * f);
    path('M10 3Q10 -28 -24 -26Q-57 -25 -73 14Q-63 13 -56 10Q-61 17 -63 20Q-53 21 -42 15Q-47 22 -47 24Q-32 26 -25 19Q-22 24 -9 20Q3 15 10 3Z',
      wash(0, -24, -5, 24, light, blue, '#406086'), navy, 1.8);
    path('M-58 5Q-43 4 -35 0M-46 12Q-35 11 -27 6M-32 16Q-22 15 -18 11M-17 16Q-8 14 -4 10',
      null, '#c0ddee96', 2);
    path('M12 0C8 -26 -20 -37 -43 -22Q-50 -18 -56 -6Q-47 -10 -42 -8L-45 -2Q-34 -3 -30 -6Q-32 0 -29 2Q-20 3 -15 -2Q-14 4 -8 7Q3 10 12 0Z',
      wash(-16, -27, -18, 8, ivory, light, blue), '#416582', 1.5);
    path('M-43 -17Q-24 -31 -7 -20', null, '#fffada', 3);
    path('M-30 -13L-35 -10M-19 -10L-23 -7M-8 -8L-11 -5', null, '#fffde5c9', 2.2);
    c.restore(); c.restore();
  }
  if (wings > 0) wing(true);

  path('M-43 -115Q-76 -92 -99 -82L-79 -83L-91 -73Q-60 -76 -34 -92Z', navy);
  path('M-80 -82Q-63 -87 -52 -98', null, '#89a8b9', 1.8);

  const arc = 4 * bow * (1 - bow);
  const hx = mix(friend ? 16 : 24, 78, bow) + 12 * arc + (1 - bow) * (leg * 3 + fuss * 4);
  const tuck = (chick ? 15 : 0) + 8 * leg + 15 * fuss;
  const hy = mix(-229 + tuck, chick ? -59 : -72, bow);
  const angle = mix((friend ? .07 : -.025) - .14 * leg + .24 * fuss, 1.21, bow);

  // A varying-width ribbon following the centre of the neck. Both edges
  // turn with the spine as the head arcs down towards its reflection.
  const fold = (1 - bow) ** 5;
  const ax = 3 + (102 - tuck) * fold - 25 * arc, ay = mix(-160 + .36 * tuck, -209, bow);
  const bx = hx - (68 - .6 * tuck) * fold - 21 * arc + 14 * bow * bow, by = mix(-175 + .72 * tuck, -220, bow);
  const edge = [];
  for (let i = 0; i <= 32; i++) {
    const t = i / 32, u = 1 - t;
    const curve = (a, b, d, e) => u*u*u*a + 3*t*u*u*b + 3*t*t*u*d + t*t*t*e;
    const slope = (a, b, d, e) => u*u*(b-a) + 2*u*t*(d-b) + t*t*(e-d);
    const x = curve(4, ax, bx, hx), y = curve(-100, ay, by, hy);
    const dx = slope(4, ax, bx, hx), dy = slope(-100, ay, by, hy);
    const r = (9 + 15 * u * u) / Math.hypot(dx, dy);
    edge.push(k => [x - k * dy * r, y + k * dx * r]);
  }
  const side = k => edge.map(p => p(k));
  const band = (a, b) => 'M' + side(a).concat(side(b).reverse()).join('L') + 'Z';
  const front = side(1), back = side(-1);
  const [cx, cy] = front[3], [nx, ny] = front[4];
  const breast = `M-79 -86C-54 -94 -38 -69 -13 -70C9 -71 ${cx - 2.6 * (nx - cx)} ${cy - 2.6 * (ny - cy)} ${cx} ${cy}
    L${front.slice(4).join('L')}L${back.reverse().join('L')}Q-57 -147 -79 -86Z`;
  path(breast, wash(0, -124, 0, -74, '#fff8e1', '#dfebee', '#8da3b6'), ink, 2.5);
  path(band(-.93, -.05), wash(0, -172, 0, -90, '#aec7d3','#a5bcc990'), null);
  path(band(-.78, -.4), wash(0, -161, 0, -118, '#7993a4','#92a9b700'), null);
  path(band(.14, .63), wash(0, -165, 0, -99, '#fffefd','#ffffea00'), null);
  path('M-70 -91Q-49 -85 -35 -90L-40 -86Q-27 -81 -15 -83L-21 -80Q-7 -77 7 -84Q-2 -78 -27 -105Q-58 -109 -70 -91Z',
    wash(0, -105, 0, -78, '#4a71884a', '#5f7f9366'), null);
  path('M-44 -85Q-36 -81 -30 -81M-24 -80Q-15 -77 -7 -78', null, '#e7f9f2', 1.9);
  for (let i = 3; i < 15; i += 3) {
    path(`M${edge[i](.15)}Q${edge[i+1](.44)} ${edge[i+2](.26)}L${edge[i+1](.05)}Z`, navy, null);
  }
  wing(false);

  // A swept crown, bright iris and warm lower mandible like the little
  // bird in the atlas. The youngest has short, unruly pin feathers.
  c.save(); c.translate(hx, hy); c.rotate(angle);
  if (chick) c.scale(1.14, 1.14);
  path('M-16 8Q-23 -10 -7 -16Q10 -22 21 -7L20 6Q14 19 -4 17Q-13 16 -16 8Z',
    wash(-6, -17, 0, 16, '#fffde4', ivory, '#d1d9cd'), ink, 2.4);
  const beak = chick ? 51 : 74;
  path(`M13 -4Q24 -7 ${beak} 3L19 10L11 6Z`,
    wash(16, -5, 16, 9, '#ffec82', friend ? '#f28b29' : '#f5b137', '#c56528'), '#653929', 1.9);
  path(`M15 4Q24 6 ${beak - 5} 3`, null, '#8c4929', 1.6);
  path(`M23 -2L${beak - 19} 1`, null, '#fff49c', 1.8);
  oval(20, .1, 2.5, 1.1, '#8f4c2c', .12);
  const plume = chick ? `M0 -8Q-9 -25 -20 ${-17 - 6 * fuss}L-16 -10Q-27 -18 -34 -10Q-22 -9 -22 -1L-30 3Q-19 8 -8 1Z`
    : friend ? 'M1 -9C-31 -15 -37 -3 -61 -27Q-56 -4 -28 0Q-48 5 -55 -1Q-46 17 -20 6L-6 -1Z'
    : 'M1 -9C-18 -20 -31 5 -53 -6Q-47 8 -27 5Q-33 11 -47 12Q-28 20 -12 4L-4 2Z';
  if (friend) path('M-4 -12Q-24 -28 -39 -24Q-24 -19 -17 -6Z', '#36566a');
  if (chick) path('M-12 -15Q-22 -24 -12 -30L-6 -20Q-4 -30 6 -27L2 -16', '#e7c697', ink, 1.5);
  path(plume, wash(0, -13, 0, 9, '#375e79', '#23334c'), ink, 1.6);
  path('M-7 -6Q-14 -9 -21 -3', null, '#76a1b5', 2);
  oval(-5, 10, 6, 3.3, '#f2ad77', .12);
  oval(5, -1, chick ? 11 : 9.6, chick ? 11.5 : 10.2, '#39293a');
  oval(5.2, -1, chick ? 9.3 : 8, chick ? 9.7 : 8.5, '#ffc63d');
  oval(6.8, -.8, chick ? 7 : 5.5, chick ? 7.9 : 6.8, '#161e33');
  oval(8, -4, 2.55, 2.55, 'white');
  oval(4.3, 2.7, 1.1, 1.1, '#bde0f8');
  path('M-1 -12Q4 -15 11 -12', null, '#b0875c', 1.5);
  if (chick && fuss) {
    c.globalAlpha *= fuss;
    path('M-3 -3Q5 -9 14 -4Q6 -17 -2 -9Z', '#f6d894', ink, 1.6);
  }
  c.restore(); c.restore();
}
