// Painted from the brim up, in the theatre's local units. Each trick has
// a resting pose at t = 1, including the answering notes and the raised wings.
const {PI, sin} = Math;
const ink = '#4c2930', gold = '#ffbf39', cream = '#fff6c5', rose = '#ef5270', teal = '#31c4be';

export function drawHat(c, school, friend, encore, t) {
  const grow = (start, end) => 1 - (1 - Math.max(0, Math.min(1, (t - start) / (end - start)))) ** 3;
  const sway = sin(t * 6 * PI) * (1 - t);
  c.save();
  c.lineJoin = c.lineCap = 'round';

  function at(x, y, size, angle, draw) {
    if (size <= 0) return;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    c.rotate(angle);
    draw();
    c.restore();
  }
  function path(d, fill, stroke = ink, width = 4) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  }
  function line(d, colour, width = 3) {
    path(d, null, colour, width);
  }
  function oval(x, y, w, h, fill, stroke = null, width) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, 0, 0, 2 * PI);
    path(p, fill, stroke, width);
  }
  function wash(top, bottom, light, dark) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    return g;
  }
  function glint(x, y, size) {
    at(x, y, size, 0, () => path('M0 -14Q2 -2 11 0Q2 2 0 14Q-2 2 -11 0Q-2 -2 0 -14Z', cream, '#c16632', 2));
  }

  function bell() {
    at(0, -6 * Math.abs(sway), 1, .13 * sway, () => {
      oval(0, -84, 12, 12, gold, ink);
      oval(0, -84, 5, 5, ink);
      oval(-17 * sway, -2, 12, 12, '#ce613f', ink);
      path('M-56 -14C-28 -37 -48 -78 0 -79C48 -78 28 -37 56 -14Z', wash(-78, -15, '#fff183', '#e78122'));
      line('M-22 -50Q-18 -65 -6 -66', cream, 7);
      path('M-39 -35Q0 -24 39 -35L44 -23Q0 -13 -44 -23Z', rose, '#983640', 3);
      path('M-54 -19Q0 -12 54 -19C65 -19 65 -3 55 -4Q0 4 -55 -4C-65 -3 -65 -19 -54 -19Z', gold);
      line('M-51 -13Q-28 -9 -14 -10', cream, 4);
    });
    const notes = encore ? [[-69, -58, teal], [58, -84, rose], [73, -42, gold]] : [[67, -62, rose]];
    notes.forEach(([x, y, fill], i) => {
      const p = grow(.06 + i * .22, .45 + i * .22);
      at(x, y + 30 * (1 - p), p, (i === 0 ? -.25 : .19) + .2 * sway, () => {
        path('M-1 3V-28Q4 -21 14 -21L14 -9L5 -13V8C2 24 -19 20 -16 10Q-13 2 -1 3Z', fill, ink, 3);
      });
    });
  }

  function pan() {
    for (const side of [-1, 1]) {
      oval(54 * side, -29, 19, 10, gold, ink);
      oval(57 * side, -29, 10, 4, ink);
    }
    oval(0, -38, 55, 14, '#923832', ink);
    for (let i = -2; i <= 2; i++) {
      const hop = Math.max(0, sin(PI * (5 * t + i * .4))) * (1 - t);
      oval(19 * i, -45 - 19 * hop, 12, 15, gold, '#ae5325', 3);
      oval(19 * i - 4, -51 - 19 * hop, 4, 5, cream);
    }
    if (encore) {
      const kernels = [[-33, -51], [31, -55], [-20, -76], [20, -75], [0, -51], [0, -96]];
      kernels.forEach(([x, y], i) => {
        const p = grow(i * .11, i * .11 + .38);
        at(x, -40 + (y + 40) * p, p, i + (1 - p) * PI, () => {
          path('M-18 6Q-27 -10 -13 -13Q-6 -28 7 -17Q26 -21 20 -3Q29 12 11 14Q3 27 -9 17Q-24 21 -18 6Z', wash(-18, 19, '#fffdf1', '#ffda87'), '#883d2e', 3);
          line('M-6 4Q0 -4 8 1', '#db8331', 5);
        });
      });
    } else {
      for (const i of [-1, 0, 1]) {
        at(22 * i, -65 + Math.abs(i) * 6, 1, sway * .24, () => {
          line('M0 0C-16 -15 16 -16 2 -34', '#b35534', 8);
          line('M0 0C-16 -15 16 -16 2 -34', cream, 4);
        });
      }
    }
    path('M-56 -39Q0 -25 56 -39Q53 -7 29 0Q0 8 -29 0Q-53 -7 -56 -39Z', wash(-39, 4, '#fd8155', '#ae2b31'));
    line('M-50 -32Q0 -20 50 -32', gold, 5);
    line('M-40 -23Q-35 -13 -23 -12', '#ffbd81', 5);
  }

  function pot() {
    at(0, -31, grow(0, .53), sway * .2, () => {
      line('M0 2Q10 -28 -6 -47', '#30563d', 9);
      path('M3 -13Q-39 -7 -43 -42Q-11 -45 3 -13ZM3 -19Q9 -49 43 -42Q35 -18 3 -19Z', wash(-42, -12, '#b3e954', '#48a058'), '#30563d');
      line('M-27 -32L-6 -20M12 -25L28 -34', '#e2f699', 3);
      if (encore) {
        at(-5, -49, grow(.22, .73), (1 - t) * PI, () => {
          for (let i = 0; i < 6; i++) {
            at(0, 0, 1, PI * i / 3, () => oval(0, -21, 15, 18, wash(-38, -6, '#ff919b', '#e42f6e'), '#82274a', 3));
          }
          oval(0, 0, 17, 17, gold, ink);
          oval(-4, -6, 7, 5, cream);
        });
      }
    });
    path('M-42 -37H42L32 0Q0 8 -32 0Z', wash(-35, 6, '#a8432d', '#fa8851'));
    path('M-48 -45Q0 -38 48 -45V-27Q0 -19 -48 -27Z', '#eb7546');
    line('M-41 -37L-12 -35', '#ffbe72', 4);
    path('M0 -12C-18 -25 -20 -9 0 0C20 -9 18 -25 0 -12Z', cream, null);
  }

  function beanie() {
    if (encore) {
      for (const side of [-1, 1]) {
        at(38 * side, -16, grow(.14, .49), side * sway * .33, () => {
          c.scale(side, 1);
          path('M0 -12Q24 -13 49 -39Q57 -27 39 -16Q46 -7 30 -3Q30 8 0 6Z', cream);
          line('M12 -3L31 -12', '#e6ac62', 4);
        });
      }
    }
    path('M-52 -13C-50 -76 50 -76 52 -13Z', wash(-60, -11, '#ff8e5b', '#ec3544'));
    path('M-22 -13Q-20 -48 0 -60Q20 -48 22 -13Z', cream);
    path('M-58 -20Q0 -10 58 -20V-2Q0 9 -58 -2Z', wash(-20, 3, '#87eeff', '#268dc9'));
    line('M-47 -12L-21 -9', '#d5feff', 4);
    line('M0 -59V-85', ink, 9);
    at(0, -85, 1, 0, () => {
      c.scale(1, .33);
      c.rotate(PI * ((encore ? 10 : 6) * (2 - t) * t + (encore ? .24 : .05)));
      for (let i = 0; i < (encore ? 4 : 2); i++) {
        c.rotate(encore ? PI / 2 : PI);
        path('M0 -5Q60 -43 76 -8Q74 25 0 8Z', i % 2 ? teal : gold, ink, 6);
        line('M31 -10L56 -13', cream, 6);
      }
    });
    oval(0, -85, 12, 10, '#f45e46', ink);
    oval(-3, -88, 5, 3, cream);
  }

  function bubble() {
    const rise = grow(0, .48);
    at(0, -49 * rise, rise, 0, () => {
      oval(0, 0, 48, 48, wash(-46, 48, '#94eaffcc', '#6484de99'), '#365284');
      if (encore) {
        at(0, 2 - 10 * Math.abs(sway), grow(.17, .62), .23 * sway, () => {
          path('M-36 -3Q-22 5 -6 -2C-22 -36 29 -41 27 -12Q27 1 18 4Q34 24 3 27Q-28 30 -36 -3Z', wash(-30, 27, '#fff977', '#ffab23'));
          path('M23 -14L39 -9Q35 1 20 -4Z', '#ff7136', ink, 3);
          oval(12, -18, 4, 5, ink);
          path('M-20 5Q2 1 6 13Q-10 26 -20 5Z', gold, '#b86222', 3);
        });
      }
      path('M-43 18Q-25 10 0 18T43 18A47 47 0 0 1 -43 18Z', '#27b5da', '#365284', 3);
      line('M-39 20Q-25 14 0 21T39 21', '#d9ffff', 4);
      line('M-36 -13Q-31 -31 -14 -36', '#ffffff', 7);
      oval(32, -23, 4, 5, '#fffbd9');
    });
    for (const i of [-1, 1]) {
      const p = grow(i < 0 ? .24 : .4, .88);
      if (p) oval(64 * i * p, -(58 + 30 * i) * p, 11 * p, 11 * p, '#aeeaf3', '#365284', 3 * p);
    }
  }

  function prediction() {
    if (friend === 0) {
      path('M-17 -42Q-14 -25 -24 -10C-30 10 30 10 24 -10Q14 -25 17 -42Z', cream);
      oval(0, -38, 56, 13, '#ffe2a4', ink);
      path('M-58 -39C-54 -119 54 -119 58 -39Q0 -48 -58 -39Z', wash(-98, -35, '#ff7751', '#d93135'));
      oval(-24, -65, 11, 12, cream);
      oval(6, -80, 10, 9, cream);
      oval(31, -59, 9, 8, cream);
    } else if (friend === 1) {
      path('M25 -54C73 -92 77 -8 25 -15L26 -27C59 -19 58 -64 28 -40Z', teal);
      path('M-27 -29L-63 -67L-48 -67L-22 -52C20 -89 63 -41 33 -6Q4 8 -26 -4Z', wash(-64, -8, '#68f0dc', '#159092'));
      path('M-27 -59Q-10 -95 28 -63L32 -58Z', teal);
      oval(0, -83, 9, 9, gold, ink);
      line('M-18 -40L-15 -30', cream, 6);
      glint(12, -31, 1.25);
    } else {
      path('M-47 -42H47L34 0Q0 6 -34 0Z', '#efa53f');
      line('M-27 -32L-20 -7M0 -32V-6M27 -32L20 -7', cream, 7);
      path('M-45 -30Q-66 -43 -39 -56Q-41 -72 -19 -71Q0 -96 21 -71Q41 -72 39 -56Q66 -43 45 -30Q31 -24 22 -34Q0 -19 -22 -34Q-31 -24 -45 -30Z', wash(-86, -20, '#ffd6d5', '#f75b94'));
      line('M-29 -52Q-7 -52 19 -60', cream, 6);
      line('M1 -90Q2 -102 15 -104', ink, 5);
      oval(0, -84, 13, 13, '#e43249', ink);
      oval(-4, -88, 5, 4, cream);
    }
  }

  function crystal() {
    const reveal = encore ? grow(.05, .7) : 0;
    at(0, -16 * reveal, 1 - reveal, 0, () => {
      oval(0, -59, 45, 45, wash(-104, -14, '#d2cbff', '#6949c9'), ink);
      line('M-38 -63Q-34 -84 -14 -92', '#fffaff', 6);
      path('M-32 -30Q0 -13 32 -30L44 -4Q0 8 -44 -4Z', '#6748aa');
      line('M-36 -9Q0 -3 36 -9', gold, 5);
      glint(0, -15, .9);
    });
    at(0, -34 * (1 - reveal), (.51 + .49 * reveal) * (encore ? 1 : grow(0, .65)), .12 * sway, prediction);
    glint(-71, -55, grow(.25, .62));
    glint(64, -78, .8 * grow(.59, .89));
  }

  function wizard() {
    at(0, -5 * Math.abs(sway), 1, sway * .15, () => {
      if (encore) c.scale(-1, 1);
      path('M-44 -10Q-26 -83 -4 -99Q17 -111 59 -72L18 -74L43 -10Z', wash(-101, -10, '#9863ee', '#453aa1'));
      path('M-36 -37Q0 -26 35 -37L41 -18Q0 -8 -41 -18Z', '#f09328');
      path('M-12 -35H12V-13H-12Z', gold);
      path('M-5 -29H5V-20H-5Z', ink);
      path('M-65 -14Q0 -5 65 -14Q68 7 0 6Q-68 7 -65 -14Z', '#6752b8');
      path('M-2 -78Q-25 -55 -1 -43Q13 -42 15 -55Q-8 -50 -2 -78Z', cream, null);
      line('M58 -73L60 -57', gold, 4);
      glint(60, -49, 1.2);
    });
  }

  switch (school) {
    case 'music': bell(); break;
    case 'fire': pan(); break;
    case 'earth': pot(); break;
    case 'air': beanie(); break;
    case 'water': bubble(); break;
    case 'visions': crystal(); break;
    case 'invisible': wizard(); break;
  }
  c.restore();
}
