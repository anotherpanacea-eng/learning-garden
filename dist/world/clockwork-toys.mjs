// The parcel travels in a 100-unit square. At the catch, give the moving
// parts the longer side of the stage, leaving Bear's face above the parcel.
const {sin, cos, PI} = Math;
const ink = '#512d2a', cream = '#fff6cc', gold = '#ffcb42', red = '#e84852', teal = '#30b3ae';

export function parcel(c, business, x, y, size) {
  paint(c, business, x, y, size, 0);
}

export function flourish(c, business, x, y, t) {
  paint(c, business, x, y, 82, t);
}

function paint(c, business, x, y, size, t) {
  const side = x > 450 ? -1 : 1;
  const phase = (start, end) => Math.min(1, Math.max(0, (t - start) / (end - start)));
  const open = 1 - (1 - phase(0, .7)) ** 3;
  const wobble = sin(PI * 6 * t) * (1 - t);
  c.save();
  c.translate(x, y);
  c.scale(size / 100, size / 100);
  c.lineJoin = c.lineCap = 'round';

  function at(x, y, scale, angle, draw) {
    if (scale <= 0) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function path(d, fill, stroke = ink, width = 3) {
    const shape = typeof d === 'string' ? new Path2D(d) : d;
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
  function line(d, colour = ink, width = 3) {
    path(d, null, colour, width);
  }
  function oval(x, y, w, h, fill, stroke = null) {
    const shape = new Path2D();
    shape.ellipse(x, y, w, h, 0, 0, 2 * PI);
    path(shape, fill, stroke);
  }
  function wash(top, bottom, light, shade) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, light);
    g.addColorStop(1, shade);
    return g;
  }
  function glint(x, y, scale) {
    at(x, y, scale, 0, () => path('M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14', cream, '#e9a134', 1.5));
  }
  function bow() {
    path('M0 0Q-31 -26 -22 5L-28 15L-6 8L0 0Q31 -26 22 5L28 15L6 8Z', teal);
    oval(0, 0, 7, 7, gold, ink);
  }

  function duck(wing, turn) {
    path('M-32 -9C-49 -45 8 -48 2 -11Q22 -6 38 -20Q46 21 0 25Q-43 27 -32 -9Z', wash(-34, 22, '#fff385', '#f49a27'));
    path('M-36 -24L-48 -17Q-43 -9 -29 -14Z', '#ff7f36');
    oval(-23, -23, 4, 5, ink);
    oval(-24, -25, 1.6, 1.6, cream);
    path('M-28 -37Q-15 -53 -3 -36L6 -32L-30 -30Z', red);
    path('M-11 4Q-3 -9 25 -3Q15 22 -8 13Z', wing);
    line('M-6 4Q-1 0 10 1', cream, 2.5);
    path('M-38 19H39L35 29H-34Z', '#a85c35');
    line('M-32 22H32', '#f6b359');
    for (const axle of [-21, 22]) {
      at(axle, 33, 1, turn, () => {
        oval(0, 0, 12, 12, red, ink);
        line('M-7 0H7M0 -7V7', cream);
        oval(0, 0, 4, 4, gold);
      });
    }
  }
  function parade() {
    for (let i = 3; i > 0; i--) {
      const p = phase(.13 * i, .46 + .16 * i);
      const roll = 1 - (1 - p) ** 2;
      const bounce = sin(p * 4 * PI);
      at(side * (102 * i - 2 * i * i) * roll, 7 + i * 3 - 10 * Math.abs(bounce),
        (.96 - i * .09) * Math.min(1, p * 8), .15 * bounce, () => {
          c.scale(side, 1);
          if (i === 3) {
            line('M20 8V-79', gold, 6);
            path('M20 -80Q46 -95 82 -73L58 -61L74 -40Q52 -57 20 -46Z', red);
            glint(40, -65, .8);
          }
          duck([null, '#e85453', '#729edb', '#84ba50'][i], roll * i * PI * 3);
        });
    }
    at(0, -5 * Math.abs(wobble), 1, .11 * wobble, () => duck(teal, 0));
  }

  function book() {
    if (t < .22) {
      at(0, 0, 1, -.15, () => {
        path('M-35 -29L-24 -38H35V32L24 42H-35Z', '#914145');
        path('M-32 29L-23 20H34L28 34L-30 38Z', cream);
        path('M-35 -30L-23 -39H35L24 -30V29H-35Z', wash(-30, 29, '#fa6e4f', '#ba3543'));
        line('M-24 -25V24M-31 -16H-24M-31 15H-24', gold);
        glint(0, 0, 1.4);
      });
    }
    const unfold = phase(.04, .24);
    at(0, 13 * unfold, unfold, 0, () => {
      path('M-58 -14Q-25 -21 0 -5Q25 -21 58 -14V17Q23 13 0 27Q-23 13 -58 17Z', '#c94646');
      path('M-54 -21Q-20 -26 0 -6Q20 -26 54 -21V9Q21 6 0 20Q-21 6 -54 9Z', cream);
      line('M0 -6V18M-44 -8L-16 -4M-44 0L-16 4', '#bc8351', 2);
    });
    const p = phase(.18, .72);
    at(14 * side, 7, p + .19 * sin(PI * p), 0, () => {
      c.scale(side, 1);
      // The folds of the wing and the tail share the book's central crease.
      path('M-12 4L41 -39L74 -37L92 -95L136 -58L113 -44L93 4L18 -6Z', '#66ce97');
      path('M40 -36L53 -92L104 -31L76 -44L55 -19Z', '#1e8f8b');
      path('M97 -26L102 1L75 7L63 -16Z', gold);
      at(78, -36, 1, .27 * sin(PI * p), () => {
        path('M2 14L-21 -80L33 -43L57 -76L49 -6L28 -23Z', '#78e0c0');
        path('M-21 -80L22 -34L2 14Z M22 -34L57 -76L49 -6Z', teal, '#176768', 2);
      });
      path('M91 -59L100 -121L117 -103L145 -112L138 -82L168 -74L156 -43L113 -50Z', '#69cd83');
      path('M109 -62L149 -60L141 -46L124 -54L118 -40Z', cream);
      oval(124, -80, 6, 7, ink);
      oval(122, -83, 2, 2, cream);
      oval(153, -67, 4, 3, ink);
      at(166, -52, phase(.66, .85), 0, () => {
        path('M0 0Q23 -34 58 -40L43 -15L85 -20Q62 15 7 9Z', '#f57537');
        path('M0 0L38 -17L27 -2L52 -5L21 7Z', '#ffe667', null);
        glint(89, -41, 1);
        glint(72, 10, .7);
      });
    });
  }

  function cake() {
    // Each layer pops out a little further off balance. Keep the cherry
    // bouncing until the very last tier stops wobbling.
    const second = phase(.08, .52);
    const third = phase(.38, .84);
    at(24 * side * open, 13 * open, 1 + .2 * open, side * (.22 * open + .28 * wobble), () => {
      oval(0, 32, 46, 10, '#70baba', ink);
      oval(0, 30, 43, 7, cream);
      function layer() {
        path('M-37 -12H37V26Q0 38 -37 26Z', wash(-12, 30, '#ffe18e', '#ed8c3e'));
        line('M-35 13Q-2 23 35 13', '#c93f50', 9);
        line('M-35 11Q-2 21 35 11', cream, 4);
        path('M-39 -12C-38 -30 40 -30 39 -12V2Q33 17 26 2Q20 -6 14 8Q7 15 2 4Q-4 -3 -10 6Q-18 16 -23 3Q-30 -6 -34 6Q-41 7 -39 -12Z', '#ffadab');
        oval(0, -13, 37, 9, cream);
        for (const i of [-24, -12, 12, 24]) oval(i, -12 + i % 5, 3, 2, i > 0 ? red : teal);
      }
      layer();
      const tier = (p, dx, dy, scale) => {
        at(dx * side, -dy * p, scale * (p + .16 * sin(p * PI)), side * (.18 + .44 * wobble), layer);
      };
      tier(second, 15, 44, .85);
      tier(third, 29, 79, .65);
      at(side * (15 * second + 14 * third), -31 - 40 * second - 30 * third - 16 * Math.abs(wobble), 1, wobble, () => {
        line('M0 -4Q-1 -14 10 -16', '#538041', 4);
        oval(0, 0, 11, 10, '#e83c4d', ink);
        oval(-4, -3, 3.5, 3, cream);
      });
    });
    at(side * 119, -63, open, 0, () => {
      c.scale(side, 1);
      line('M-4 -19Q12 -9 12 4M4 -34Q30 -20 30 0', cream, 5);
      glint(25, 19, 1);
    });
  }

  function flowers() {
    function flower(shade) {
      for (let j = 0; j < 6; j++) {
        at(0, 0, 1, j * PI / 3, () => oval(0, -11, 9, 10, shade, ink));
      }
      oval(0, 0, 9, 9, gold, ink);
    }
    c.scale(side, 1);
    path('M-40 -9L40 -10L5 46H-5Z', wash(-10, 46, cream, '#e09b52'));
    path('M-4 29L-40 -9L25 5Z', '#f2b767');
    at(0, 23, .81, 0, bow);
    const spread = open + .08 * wobble;
    line(`M0 12L${174 * spread} ${-24 - 31 * spread}`, '#925b38', 9);
    line(`M0 12L${174 * spread} ${-24 - 31 * spread}`, gold, 4);
    at(174 * spread, -24 - 31 * spread, .22 + .78 * spread, .25 * open + .2 * wobble, () => {
      path('M-103 9Q-71 -66 0 -64Q70 -64 103 9Q77 -4 53 16Q27 3 0 20Q-29 2 -53 16Q-79 -4 -103 9Z', wash(-66, 12, '#fff393', '#ff976a'));
      path('M-53 16Q-51 -34 0 -64Q51 -34 53 16Q26 3 0 20Q-26 3 -53 16Z', '#ef5a61');
      line('M0 -63V20');
      at(0, -64, .9, 0, () => flower(cream));
      for (const i of [-2, -1, 0, 1, 2]) {
        at(i * 48, 13 - 3 * Math.abs(i), 1, wobble, () => flower(i % 2 ? '#f991aa' : cream));
      }
    });
    for (const i of [-1, 1, 0]) {
      at(i * 23, i ? -11 : -27, 1 - .27 * open, .25 * i, () => flower(i ? '#ff717b' : cream));
    }
  }

  function lolly() {
    const spin = PI * 5 * (1 - (1 - t) ** 2);
    const dx = side * 142 * open * (2 - open), dy = -12 - 33 * open;
    const handle = 'M0 43L' + dx + ' ' + dy;
    line(handle, ink, 13);
    line(handle, cream, 7);
    at(dx, dy, 1 + .92 * open + .2 * wobble, spin, () => {
      oval(0, 0, 34, 34, '#f45967', ink);
      const stripe = new Path2D();
      for (let i = 0; i <= 70; i++) {
        const a = i * .21, r = i * .43;
        stripe.lineTo(r * cos(a), r * sin(a));
      }
      line(stripe, cream, 7);
      line('M-27 -9Q-24 -21 -13 -25', '#ffffffbb', 4.5);
    });
    at(dx * .2, 24, 1, .3 * wobble, bow);
    at(dx, dy, open, spin, () => {
      for (let i = 0; i < 3; i++) {
        at(0, 0, 1, i * 2 * PI / 3, () => {
          line('M43 -68Q67 -53 76 -24', cream, 4);
          glint(81, 0, .9);
        });
      }
    });
  }

  switch (business) {
    case 'books': book(); break;
    case 'bakery': cake(); break;
    case 'flowers': flowers(); break;
    case 'sweets': lolly(); break;
    default: parade();
  }
  c.restore();
}
