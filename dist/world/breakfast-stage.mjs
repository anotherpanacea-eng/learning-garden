// Original counter theatre. The river duckling has both feet out of the water.
const tau = Math.PI * 2;
function ease(t) {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
}

function kitchen(c) {
  const ink = '#76412e', blue = '#244969', cream = '#fff1bc';
  function at(x, y, size, angle, draw) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(size, size);
    draw(); c.restore();
  }
  function path(d, fill, stroke = null, width = 2.5) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, w, h, fill, stroke = null, width = 2.5) {
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, tau);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function wash(x, y, dx, dy, ...colours) {
    const g = c.createLinearGradient(x, y, dx, dy);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function shadow(x, y, w) {
    oval(x, y, w, Math.min(19, w * .42), '#5a220c33');
    oval(x, y, .84 * w, Math.min(13, w * .28), '#54271440');
  }
  function pea(x, y) {
    oval(x, y, 10, 10, wash(x - 5, y - 9, x + 3, y + 8, '#e0f97c', '#96bf32', '#527c23'), '#476429', 1.8);
    oval(x - 3, y - 4, 3, 2.4, '#fffbd0');
  }
  function duck(flap = 0) {
    for (const s of [-1, 1]) at(13 * s, 18, 1, s * -.21, () => {
      path('M-3 0L-4 9Q-14 14 -12 21Q-8 19 -4 22Q0 25 4 22Q10 19 13 21Q14 16 4 9L3 0Z', '#ff8424', ink, 1.8);
      path('M-1 12L-4 19M2 12L6 18', null, '#ffca59', 1.6);
    });
    path('M-29 9Q-54 5 -50 -19Q-41 -10 -23 -14Z', '#edac39', ink, 1.8);
    path('M-38 -2Q-31 -31 1 -22Q24 -18 30 2Q27 24 -2 25Q-32 24 -38 -2Z',
      wash(0, -20, 0, 26, '#ffe269', '#f9ae33', '#ffd868'), ink, 1.8);
    at(-2, -4, 1, flap * .38, () => {
      c.scale(1 + 1.2 * flap, 1 + .48 * flap);
      path('M4 2C-2 -13 -18 -6 -37 -13Q-37 -5 -33 -3Q-39 -2 -30 5Q-12 18 4 2Z',
        wash(0, -11, 0, 12, '#fff189', '#ffcb39'), '#9f642d', 1.4);
      path('M-32 -4Q-23 1 -17 0M-26 4Q-20 7 -12 5', null, '#d89128', 1.3);
    });
    path('M2 -13C-3 -41 20 -54 42 -40Q56 -21 39 -6Q18 6 9 -6',
      wash(8, -43, 36, 1, '#fff59a', '#ffda42', '#ffb033'), ink, 1.8);
    path('M9 -39Q5 -46 10 -50L18 -45L25 -53L27 -43', '#ffdf4b', '#a25a26', 1.5);
    oval(30, -27, 8.5, 9.5, '#fff8d5');
    oval(32, -27, 5.6, 7.6, '#412b23');
    oval(33.5, -30, 2.4, 2.4, 'white');
    path('M22 -39Q29 -44 36 -40', null, '#8d512a', 1.9);
    oval(34, -13, 7, 4, '#f28c46');
    path('M43 -25Q63 -29 68 -20Q62 -9 43 -14Z', '#ff8426', ink, 1.7);
    path('M46 -19Q56 -16 65 -19', null, '#a74b24', 1.2);
    path('M48 -23L56 -23', null, '#ffdf85', 1.7);
  }

  // Blue glaze, rolled porcelain lip and a ring of painted daisies.
  function bowl() {
    const glaze = wash(-113, 0, 115, 0, '#185a94', '#63c2ed', '#3087c6', '#245398', '#16396e');
    path('M-66 -117V-142Q-53 -155 0 -154Q55 -154 66 -142V-117Z', glaze, blue, 3);
    oval(0, -141, 64, 11, '#d5ecde', blue);
    oval(0, -141, 53, 7, '#3981b4');
    path('M-124 0Q-119 -137 0 -135Q115 -136 124 0Q0 38 -124 0Z', glaze, blue, 3);
    path('M-108 -65Q-12 -30 109 -65L120 -34Q8 6 -119 -34Z', '#d7f4efb0');
    for (let i = -3; i <= 3; i++) at(32 * i, -30 - 1.65 * i * i, 1, -.12 * i, () => {
      for (let j = 0; j < 5; j++) at(0, 0, 1, j * tau / 5, () => oval(0, -7, 4, 6, cream));
      oval(0, 0, 4.4, 4.4, '#dd832a');
    });
    path('M-91 -70Q-78 -102 -44 -113M-35 -116L-24 -118', null, '#ddffffcc', 7);
    path('M-123 -11Q-2 21 123 -11Q139 -7 128 7Q0 45 -128 7Q-139 -6 -123 -11Z', glaze, blue, 3);
    path('M-123 -6Q-45 13 54 10', null, '#cbffff', 4);
  }
  function snail() {
    path('M-68 27Q-10 18 23 -9L53 -16Q46 12 71 25Q36 42 -68 27Z', '#9acc82', '#4f5b39');
    oval(-17, -5, 45, 44, wash(-39, -40, 16, 41, '#ffb791', '#ce5a62'), ink, 3);
    path('M6 26C-51 51 -74 -33 -16 -37C30 -40 29 17 -6 17C-35 17 -33 -17 -14 -12Q-5 -10 -10 -3',
      null, '#ffe2a7', 6);
    path('M34 -32Q39 -59 30 -67M54 -33Q68 -59 77 -59', null, '#426144', 5);
    for (const x of [29, 78]) oval(x, x === 29 ? -66 : -59, 7, 7, '#7fbb72', '#4f5b39');
    oval(45, -22, 27, 26, '#b1dc89', '#4f5b39');
    path('M30 -24Q35 -17 41 -24M50 -24Q56 -17 61 -24', null, '#3d4439', 3);
    oval(46, -10, 4, 5, '#602f34');
  }

  function tin() {
    c.scale(1, .83);
    const metal = wash(-99, 0, 99, 0, '#932e44', '#f5887d', '#eb5b61', '#ca4053', '#932440');
    const brass = wash(-100, 0, 96, 0, '#b87c43', '#fff092', '#f4bb56', '#e29a42', '#a46130');
    path('M-96 -162H96V-8Q94 28 0 28Q-96 27 -96 -8Z', metal, ink, 3);
    path('M-96 -13Q0 35 96 -13V-4Q0 47 -96 -4Z', brass, ink, 1.6);
    path('M-96 -149Q0 -101 96 -149V-139Q0 -90 -96 -139Z', '#81283985');
    path('M-74 -133V-59M-74 -43V-28', null, '#ffc2a68c', 7);
    oval(0, -60, 55, 54, brass, ink);
    oval(0, -60, 48, 47, '#fff0bc', '#b54046');
    for (const s of [-1, 1]) at(0, -60, 1, .45 * s, () => {
      path('M0 32V-27', null, '#897535', 3);
      for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
        at(side * 6, 9 - i * 12, 1, side * .7, () => oval(0, 0, 4, 9, '#c98334', '#a5682e', 1));
      }
      oval(0, -26, 4.5, 10, '#dc9639');
    });
    path('M-105 -170V-153Q-97 -104 0 -113Q105 -111 105 -153V-170Z', brass, ink, 3);
    oval(0, -168, 105, 31, metal, ink, 3);
    oval(0, -168, 91, 23, '#ec7070', '#ffc482', 3);
    path('M-87 -160Q-52 -144 9 -147', null, '#ffe1b2', 4);
  }
  function biscuit() {
    path('M-6 -57Q9 -55 12 -50Q5 -34 24 -36Q18 -19 36 -20Q37 -7 53 -9C70 72 -54 86 -57 4Q-58 -53 -6 -57Z',
      wash(-30, -42, 32, 47, '#ffe993', '#dd8735'), ink, 4);
    for (const [x, y] of [[-20,-33],[-34,-4],[-9,-8],[13,11],[-18,23],[25,32],[1,40],[39,4]]) {
      oval(x, y, 6, 7, '#854125', '#622f27', 2);
      oval(x - 1, y - 2, 3, 2, '#b2663d');
    }
  }

  // The front brim passes in front of both possible occupants.
  function hat(found, rise, spring) {
    const straw = wash(-119, 0, 120, 0, '#b26b33', '#ffe086', '#f3b341', '#b86832');
    path('M-108 0L-85 102Q-73 134 0 134Q76 134 85 102L108 0Z', straw, ink, 3);
    for (let i = 0; i < 5; i++) {
      const w = 88 - i, h = 83 + 6 * i;
      path(`M${-w} ${h}q${w} 46 ${2*w} 0`, null, i % 2 ? '#fff5a7' : '#a65e2b', 2);
    }
    path('M-103 26L-94 77Q0 132 94 77L103 26Z', wash(-80, 0, 94, 0, '#137973', '#51c8af', '#117276'), '#28565a', 3);
    oval(0, 0, 144, 54, straw, ink, 3);
    oval(0, 0, 130, 45, '#f4b957', '#b26e32');
    oval(0, 0, 108, 37, '#834021', ink, 3);
    c.save();
    c.clip(new Path2D('M-110 -280H110V0Q100 58 0 43Q-100 51 -110 0Z'));
    if (found) {
      at(8, 113 - rise * 102 - spring * 23, 1.68, .7 * (1 - rise), () => {
        c.scale(-1, 1); duck(.24 * spring);
      });
    } else if (rise) {
      for (const side of [-1, 1]) at(side * 21, 56 - rise * 42 - spring * 20, rise, side * (.33 + spring * .22), () => {
        path('M-25 6Q-27 -29 -5 -118Q0 -135 5 -115Q27 -37 25 6Q0 26 -25 6Z',
          wash(-23, 0, 23, 0, '#c94922', '#ff9f35', '#ff6a14'), ink, 3);
        path('M-12 -72L1 -68M16 -48L3 -45M-22 -26L-9 -24', null, '#b94d20', 4);
        path('M-11 -45L-5 -89', null, '#ffdf7d', 4);
        path('M0 21Q-54 8 -45 -12Q-25 -14 -15 4Q-29 -32 -9 -14L4 2Q24 -36 31 -10L20 13Z', '#6e9d35', '#416335');
      });
    }
    c.restore();
    path('M-144 0C-111 70 111 70 144 0Q136 80 0 80Q-136 79 -144 0Z', straw, ink, 3);
    path('M-134 19C-100 79 100 79 134 19M-124 38C-76 85 76 85 124 38', null, '#fff0a6', 3);
    for (let i = -5; i <= 5; i++) at(22 * i, 64 - i * i * 1.09, 1, -.13 * i, () => {
      path('M-6 -5L1 4L8 -5', null, '#b76e2e', 2);
    });
    at(78, 74, 1, -.38, () => {
      path('M-11 7L-33 51L-15 45L-7 56L0 15L6 55L18 45L34 48L10 6Z', '#128577', '#235659');
      path('M0 -6Q-54 -41 -42 13Q-35 27 0 8Q43 35 43 10Q51 -41 0 -6Z', '#38b799', '#235659', 3);
      path('M-31 -4L-8 3M30 -8L9 2', null, '#b8efd4', 3);
      oval(0, 2, 12, 13, '#1c8c81', '#235659');
    });
  }
  return {at, shadow, pea, bowl, duck, snail, tin, biscuit, hat};
}

export function paintBreakfast(c, {hide, peek, t}) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  const {at, shadow, pea, bowl, duck, snail, tin, biscuit, hat} = kitchen(c);
  const lift = n => peek === n ? ease((t - .04) / .66) : 0;
  const bounce = n => peek === n ? Math.sin(Math.PI * ease((t - .16) / .75)) : 0;
  const up = lift(0), slide = lift(1), rise = lift(2);
  const helmet = hide === 0;
  shadow(160, 407, 135 - up * 48);
  if (helmet) at(151, 370 - 32 * bounce(0), 1.58, -.11 * bounce(0), () => duck(bounce(0) * .6));
  else at(160, 376 - 10 * bounce(0), 1, bounce(0) * .13, snail);
  at(160 + (helmet ? 22 : -15) * up, 385 - (helmet ? 104 : 125) * up - 78 * bounce(0),
    1, (helmet ? -.19 : .17) * up + .1 * bounce(0), bowl);

  shadow(480 - 87 * slide, 411 - 20 * slide, 106 - 20 * slide);
  if (slide) shadow(544, 416, 76 * slide);
  if (hide === 1) {
    const roll = ease((slide - .08) / .92);
    at(500 + 34 * roll, 358 + 16 * roll - 65 * bounce(1), 1.48, 3.05 * roll, () => {
      c.scale(-1, 1); duck(1 - roll);
    });
  } else {
    at(480 + 79 * slide, 353 + 11 * slide - 19 * bounce(1), 1, -1.4 * (1 - slide), biscuit);
  }
  at(480 - 87 * slide, 391 - 20 * slide - 10 * bounce(1), 1 - .21 * slide, -.1 * bounce(1), tin);

  shadow(800, 410, 109);
  at(800, 282 - 14 * bounce(2), 1, .08 * bounce(2), () => hat(hide === 2, rise, bounce(2)));
  for (const [x, y] of [[241,432],[275,422],[309,447],[512,443],[648,427],[717,450]]) {
    shadow(x, y + 8, 11);
    pea(x, y);
  }
  if (hide === 2) pea(682 + rise * 23, 439 - 192 * rise - 118 * bounce(2));
  else pea(682, 439);
  c.restore();
}

export function breakfastBadge(c) {
  c.save();
  c.lineJoin = c.lineCap = 'round';
  const {at, duck, bowl, pea} = kitchen(c);
  at(124, 63, 1.05, .12, () => duck());
  at(75, 99, .53, -.1, bowl);
  pea(159, 104);
  c.restore();
}
