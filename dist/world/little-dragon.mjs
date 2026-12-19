// Original silhouette for the singing shell. All movement comes from the call.
export function littleDragon(c, {x, y, wake, hiccup}) {
  const ink = '#49203c', gold = '#ffe09b';
  const open = wake * (1 - hiccup);
  const look = open * Math.tanh((x - 182) / 133);
  const lift = open * Math.tanh((y - 185) / 152);
  function path(d, fill, line = null, width = 2.5) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, w, h, fill, angle = 0) {
    c.beginPath(); c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
  }
  function shade(y1, y2, a, b) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    g.addColorStop(0, a); g.addColorStop(1, b);
    return g;
  }
  c.save();
  c.lineJoin = c.lineCap = 'round';
  c.translate(0, -16 * hiccup);

  // Nestled haunch, honey-coloured belly and one folded, scalloped wing.
  path('M123 185C75 239 67 350 161 387C247 410 335 376 323 304Q314 224 219 192Z',
    shade(240, 379, '#52203ef7', '#803048ef'), ink);
  path('M125 205Q75 336 167 365Q238 370 210 205Z', shade(242, 339, '#a24b49', '#e89459'));
  path('M106 283Q136 297 179 284M115 308Q142 320 174 312M123 329Q146 341 174 333', null, '#833d44', 3);
  c.save();
  c.translate(239, 277);
  c.rotate(-.16 * wake - .54 * hiccup);
  path('M-15 15Q14 -90 96 -86Q129 -64 106 14Q81 -9 63 21Q40 5 27 31Q3 12 -15 15Z',
    shade(-87, 27, '#d06a44db', '#792441fa'), ink, 4);
  path('M-10 9Q21 -68 94 -83Q50 -46 62 17M94 -83Q15 -46 27 26M94 -83Q89 -38 104 5', null, '#66223f', 5);
  path('M16 -32Q45 -73 93 -79M104 -70Q116 -52 112 -31', null, '#ffbf70', 3);
  c.restore();
  oval(259, 337, 53, 44, shade(293, 370, '#a6484c', '#612441'), -.3);
  path('M302 323Q293 293 264 299', null, '#f4955c', 3);

  // The tapered end of the tail uncurls from the cheek with the first note.
  const tip = 232 - 22 * wake + 12 * lift;
  const end = 57 - 9 * wake;
  path(`M318 306C341 420 182 450 95 391C38 352 25 ${tip + 36} ${end} ${tip}
    C${end - 12} ${tip + 64} 72 326 145 342Q228 363 279 329`,
    shade(254, 424, '#9f4143', '#50203f'), '#59203c', 3);
  path('M80 359Q161 443 286 376', null, '#df7854', 4);
  for (const [x, y, r] of [[88,347,4],[103,355,7],[124,369,5],[139,371,3],[260,368,6],[272,358,3]]) {
    oval(x, y, r, r * .74, '#ffb364a3', .35);
  }
  c.save();
  c.translate(end, tip);
  c.rotate(.1 - .3 * wake);
  path('M-2 16Q-29 0 -13 -36Q-2 -22 13 -20Q20 1 -2 16Z', shade(-36, 16, '#f3904e', '#81273e'), ink);
  path('M-8 -20Q1 -8 -2 7', null, gold, 2);
  c.restore();

  // Two forepaws folded over the tail.
  for (const [px, py] of [[110,322],[192,333]]) {
    c.save(); c.translate(px, py);
    path('M-9 -72Q-4 -39 -24 -14C-44 24 7 32 21 7Q36 -23 33 -61Q30 -89 15 -94Q-7 -102 -9 -72Z',
      shade(-71, 18, '#57203c', '#af4d4b'), ink, 3);
    path('M-13 17Q-15 9 -9 5M1 18Q0 10 5 6', null, ink, 3);
    path('M-25 -1Q-21 -14 -14 -18', null, '#f59761', 3);
    c.restore();
  }

  // The skull rocks at the neck. Moving the mask a little farther than the
  // skull lets the snout lead a turn without pulling the neck apart.
  c.translate(174 + 20 * look, 203 - 24 * wake + 15 * lift - 12 * hiccup);
  c.rotate(-.14 * (1 - wake) + .12 * look + .20 * hiccup);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    path('M34 -51Q56 -71 56 -98Q81 -88 68 -38Z', shade(-98, -44, '#f6b15fd9', '#a24044'), ink, 3);
    path('M48 -72L69 -64M54 -83L67 -79', null, '#8f3e41', 3);
    path('M66 -40Q86 -61 110 -61Q108 -21 80 -12Z', '#762440', ink, 3);
    path('M77 -37Q90 -48 101 -51Q98 -30 82 -24Z', '#e37d58');
    c.restore();
  }
  path('M-20 -62Q-18 -84 4 -91L4 -79L22 -86L13 -59Z', '#8c3544', ink);
  path('M-85 -9C-79 -90 56 -95 82 -23C114 20 83 66 24 73C-58 85 -119 45 -85 -9Z',
    shade(-67, 66, '#a84949fa', '#52213ffb'), ink, 4);
  path('M-78 -17Q-59 -62 -8 -64M23 -62Q56 -56 72 -31', null, '#ffb36fb0', 4);
  c.translate(13 * look, 9 * lift);
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    oval(10, -40, 5, 9, '#fcb7609c', .52);
    oval(62, 28, 18, 10, '#f478588c', -.18);
    oval(66, 25, 2.6, 2.6, gold);
    oval(57, 28, 1.8, 1.8, gold);
    c.translate(41, 3);
    path('M-12 -21Q-3 -28 8 -23', null, '#f5a568', 4);
    if (open > 0) {
      c.save(); c.scale(1, open);
      oval(0, 0, 18, 22, ink);
      oval(0, 0, 15, 19, shade(-19, 19, '#fff7c7', '#f7ab4d'));
      c.translate(4.5 * look * side - 1, 5 * lift);
      oval(0, 0, 9, 13, '#361732');
      oval(-3 * side, -6, 4, 4, '#fffbd8');
      oval(4 * side, 6, 1.9, 1.9, gold);
      c.restore();
    }
    c.globalAlpha *= 1 - open;
    path('M-15 4Q-3 17 16 3', null, '#ffda90', 5);
    c.restore();
  }
  c.translate(5 * look, 32 + 4 * lift);
  path('M-42 3C-47 -29 -10 -22 0 -19C24 -28 47 -19 42 6C38 35 -38 37 -42 3Z',
    shade(-20, 27, '#ffc979', '#c3654d'), '#632641', 3);
  oval(-10, -6, 4.3, 3.3, ink, .44);
  oval(10, -6, 4.3, 3.3, ink, -.44);
  c.save();
  c.globalAlpha *= 1 - hiccup;
  path('M-15 7Q0 18 15 7', null, ink, 3.6);
  c.restore();
  oval(0, 10, 9 * hiccup, 11 * hiccup, ink);
  c.restore();
}

// Draw the same wide-awake hatchling on the path and in the singing nest.
// A broken lower shell sits in front of the curled tail.
export function hatchling(c, {x = 182, y = 185, wake = 0, hiccup = 0} = {}) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  function shell(d, fill) {
    const shape = new Path2D(d);
    c.fillStyle = fill;
    c.fill(shape);
    c.strokeStyle = '#513148';
    c.lineWidth = 5;
    c.stroke(shape);
  }
  shell('M21 346L48 280L96 323L122 261L185 304L236 265L292 308L345 274L370 336Q193 468 21 346Z', '#ffdea4');
  littleDragon(c, {x, y, wake: .82 + .18 * wake, hiccup});
  const glaze = c.createLinearGradient(0, 330, 0, 452);
  glaze.addColorStop(0, '#fff0b2');
  glaze.addColorStop(.45, '#99e3cd');
  glaze.addColorStop(1, '#367d88');
  shell('M14 326L77 382L100 357L149 401L198 371L230 394L291 346L313 368L375 314Q361 458 199 459Q35 458 14 326Z', glaze);
  shell('M297 448L326 407L336 427L373 407Q360 467 297 448Z', glaze);
  c.restore();
}
