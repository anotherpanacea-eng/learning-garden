// Les Saules. All three painters inherit the caller's transform and leave it intact.
const ink = '#4b3031', cream = '#fff5ce', gold = '#ffcf58';
const {sin, cos, PI} = Math;
const houses = [
  {sign:'loaf', wall:'#ffde97', tiles:'#cc6242', trim:'#204d66', wood:'#397ea2', light:'#8dc9d8'},
  {sign:'flower', wall:'#ffd4ae', tiles:'#96504a', trim:'#225349', wood:'#428568', light:'#91c994'},
  {sign:'moon', wall:'#ffeaaf', tiles:'#446880', trim:'#503a63', wood:'#77609b', light:'#baa0c9'}
];

function paint(c, draw) {
  function at(x, y, scale, fn) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    fn();
    c.restore();
  }
  function shape(p, fill, stroke, width = 3) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  }
  const path = (d, ...args) => shape(new Path2D(d), ...args);
  const line = (d, colour = ink, w = 3) => path(d, null, colour, w);
  function oval(x, y, w, h, fill, stroke, angle = 0) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, 2 * PI);
    shape(p, fill, stroke);
  }
  function box(x, y, w, h, fill, stroke, r = 0) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    shape(p, fill, stroke);
  }
  function wash(y, end, ...colours) {
    const g = c.createLinearGradient(0, y, 0, end);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  c.save();
  c.lineJoin = c.lineCap = 'round';
  draw({c, at, path, line, oval, box, wash});
  c.restore();
}

// Identical enamel medallions on the houses and on the player's card.
export function paintSign(ctx, sign, x, y, size) {
  paint(ctx, ({at, path, line, oval, wash}) => {
    at(x, y, size / 128, () => {
      oval(0, 0, 62, 62, wash(-62, 62, '#fff1a3', '#ecae44', '#bd6e35'), ink);
      const enamel = sign === 'loaf' ? '#24546b' : sign === 'flower' ? '#fff9cd' : '#353055';
      oval(0, 0, 54, 54, enamel, ink);
      if (sign === 'loaf') {
        ctx.rotate(-.35);
        path('M-50 5C-49 -36 43 -42 50 1Q52 20 32 26Q4 32 -32 27Q-49 24 -50 5Z',
          wash(-28, 29, '#ffe890', '#ffbc4d', '#ce6325'), ink, 4);
        line('M-29 -17Q-18 -15 -15 -4M-7 -23Q4 -20 7 -8M15 -23Q25 -18 28 -8', '#9a431c', 7);
        line('M-37 11Q0 24 40 8', '#ffdb78', 4);
      } else if (sign === 'flower') {
        for (let i = 0; i < 5; i++) {
          ctx.rotate(PI * .4);
          path('M-11 -6C-55 -55 52 -66 13 -3Z', '#ed4e54', '#722835', 4);
          oval(-7, -37, 6, 3, '#ffab83', null, -.4);
        }
        oval(0, 0, 19, 19, gold, ink);
        oval(-4, -6, 7, 5, '#fff29a');
      } else {
        path('M3 -43C-25 -13 5 25 40 10C27 57 -41 49 -42 0Q-41 -39 3 -43Z',
          wash(-41, 46, '#fff4a3','#ffcf51','#e78b2d'), cream, 3);
        path('M23 -40Q25 -25 40 -23Q25 -20 23 -6Q21 -20 7 -23Q21 -25 23 -40', '#fff9bb');
      }
    });
  });
}

function shutters(b, house, opened) {
  const {c, at, path, line, oval, box, wash} = b;
  // Each leaf foreshortens around its outer hinge, then lies against the wall.
  for (const side of [-1, 1]) {
    at(side * 106, 0, 1, () => {
      const width = 1 - opened * 1.32;
      if (Math.abs(width) < .01) return;
      c.scale(-side * width, 1);
      box(0, -64, 106, 127, house.wood, ink, 3);
      box(9, -54, 88, 103, house.trim, ink, 3);
      for (let i = 0; i < 7; i++) {
        at(0, -52 + i * 14, 1, () => {
          path('M11 0H95L98 10H8Z', house.wood, house.trim, 2);
          line('M12 1H94', house.light, 2);
        });
      }
      line('M3 -60H102M102 -56V53', house.light, 3);
      for (const dy of [-44, 36]) {
        box(-4, dy, 27, 10, ink, null, 4);
        oval(15, dy + 5, 2.4, 2.4, gold);
      }
    });
  }
  if (opened === 0) {
    box(-23, -9, 46, 18, wash(-9,9,'#ffed88','#bb702d'), ink, 5);
    for (const x of [-13,13]) oval(x, 0, 3, 3, ink);
  }
}

function flowers(b, x, y, flip) {
  const {c, at, line, oval} = b;
  at(x, y, 1, () => {
    c.scale(flip, 1);
    line('M-10 1Q17 14 1 41Q-10 66 -37 73', '#355844', 4);
    for (let i = 0; i < 19; i++) {
      const a = i * 1.64;
      const dx = -26 + 35 * cos(a), dy = 10 * sin(a);
      oval(dx, dy, 15, 8, i % 3 ? '#5a853b' : '#8eae47', '#355844', a * 2);
      if (i < 7) oval(-6 - i * i * .8, i * 11, 14, 7, i % 2 ? '#50834d' : '#7aa341', null, i);
    }
    for (const [dx, dy, col] of [[-49,-9,'#ff8271'],[-26,-14,cream],[-4,1,'#f46855'],[-24,10,'#ffc56e']]) {
      for (let k = 0; k < 5; k++) oval(dx + 7 * cos(k * 1.257), dy + 7 * sin(k * 1.257), 5, 5, col);
      oval(dx, dy, 4, 4, '#ffdf64', '#bc642d');
    }
  });
}

function windowFrame(b, house, upper) {
  const {at, path, line, oval, box, wash} = b;
  box(-115, -64, 246, 154, '#9a532e56', null, 7);
  box(-119, -73, 238, 150, '#aa6036', ink, 4);
  line('M-114 -65V65M112 -62V62', '#efae55', 5);
  path('M-126 -64V-75Q0 -104 126 -75V-64Z', wash(-90, -64, '#fff4c6','#df9553'), ink, 4);
  line('M-120 -73Q0 -98 116 -73', cream, 4);
  shutters(b, house, 0);
  box(-133, 60, 266, 17, '#c07845', ink, 4);
  line('M-128 64H127', '#ffdc83', 5);
  for (const side of [-1, 1]) {
    at(side * 119, 0, 1, () => {
      line('M0 55V16', ink, 6);
      oval(0, 13, 6, 6, gold, ink);
      for (let i = 0; i < 3; i++) {
        at(-side * (7 + i * 16), 30, .79, () => {
          line('M0 38C-30 3 10 -2 2 14C-5 18 -6 12 -4 11M0 38Q15 20 13 6', ink, 4);
        });
      }
    });
    if (upper) flowers(b, side * 133, 57, side);
  }
  if (upper) {
    for (const x of [-114,114]) box(x-26,70,50,10,'#a35335',ink,4);
  }
}

function facade(b, house, x) {
  const {c, at, path, line, oval, box, wash} = b;
  at(x, 0, 1, () => {
    box(-180, 0, 360, 560, wash(50, 560, '#d99759',house.wall,cream,house.wall,'#ce8552'));
    // Flecks of limewash, old brick courses and the warm shadow of the eaves.
    for (let i = 0; i < 155; i++) {
      const dx = i * 137 % 334 - 167, dy = i * 91 % 496 + 53;
      oval(dx, dy, 2 + i % 8, .5 + i % 3, i % 3 ? '#a456322d' : '#fffbd55c');
    }
    for (const side of [-1,1]) {
      for (let i = 1; i < 16; i++) {
        box(side * 162 - 12, i * 34, 24, 31, i % 2 ? '#b65f3947' : '#ffdd9e8c', '#c48655', 4);
      }
      box(side * 174 - 6, 0, 12, 559, '#9d593c', ink);
    }
    path('M-172 24H172V105L-148 80Z', '#8d45293f');
    box(-180, 41, 360, 19, '#915139', ink);
    line('M-174 55H173','#f8ad5b',3);
    for (let row = 0; row < 2; row++) {
      for (let j = 0; j < 9; j++) {
        at(-160 + 40 * j, row * 27 - 15, 1, () => {
          path('M-19 0H19L20 30Q0 48 -20 30Z', house.tiles, ink, 2);
          line('M-12 7L-13 26Q-10 32 -3 31', '#fff0a96c', 5);
          line('M14 5L15 26', '#572e355d', 6);
        });
      }
    }
    box(-180, 533, 360, 29, '#784435', ink);
    for (let i = 0; i < 6; i++) {
      box(-179 + 60 * i, 534, 57, 23, wash(534,558,'#ecc58a','#b17963'), ink, 6);
    }
    for (const y of [178,462]) at(0, y, 1, () => windowFrame(b, house, y === 178));
    for (const side of [-1,1]) {
      at(side * 68, 320, 1, () => {
        c.scale(side, 1);
        line('M-16 0H50Q65 0 59 -9Q52 -16 47 -7M-12 -13Q24 -19 37 0Q21 15 -17 13', ink, 5);
        oval(28, 0, 6, 6, gold, ink);
      });
    }
    oval(3, 325, 69, 68, '#7641326e');
    paintSign(c, house.sign, 0, 320, 134);
  });
}

export function paintQuay(ctx) {
  paint(ctx, b => {
    const {c, at, path, line, oval, box, wash} = b;
    houses.forEach((house,i) => facade(b, house, 180 + i * 360));
    box(0, 560, 1080, 240, wash(560, 800, '#35666a', '#40a1aa','#347f97','#25587c'));
    for (let i = 0; i < 92; i++) {
      const x = (i * 127) % 1080;
      const y = 562 + i * 7 % 140;
      const r = Math.min(50, (708 - y) / 3);
      const reflected = houses[Math.floor(x / 360)];
      oval(x, y, r + 5, r * .17, x % 360 < 68 || x % 360 > 287 ? '#ffc88780' : reflected.wood + '8a');
    }
    for (let i = 0; i < 173; i++) {
      const x = i * 181 % 1080, y = 566 + i * 83 % 233;
      oval(x, y, 3 + (i * 7 % 34), 1 + i % 3, ['#1c50665a','#ffdf935c','#bef1e97a'][i % 3]);
    }
    for (const side of [-1,1]) {
      at(540, 0, 1, () => {
        c.scale(side, 1);
        // Willow curtains at the edges, clear of the signs.
        for (let i = 0; i < 6; i++) {
          at(432 + 19 * i, -9, 1 + i * .36, () => {
            path('M0 0Q-10 37 19 49L12 24Q15 25 22 33L24 0Z', i % 2 ? '#547e39' : '#779840', '#37583d', 1.5);
            line('M5 0Q3 22 12 33', '#c0c85c', 2.5);
          });
        }
        at(510, 756, 1, () => {
          oval(-7, 11, 75, 13, '#244f65a3');
          path('M-10 4C-50 28 -123 -3 -37 -18Q51 -27 44 4L7 10L-26 -3Z', '#76a743', '#2b544d');
          line('M-64 -4L-32 -3M-22 -12L-10 -3', '#cbd96b', 2);
          for (let i = -2; i < 3; i++) {
            at(-9, -6, .93, () => {
              c.rotate(i * .47);
              path('M0 0Q-16 -7 0 -39Q15 -7 0 0', '#ffa291', '#8c4b51', 1.5);
            });
          }
          oval(-9, -9, 10, 6, gold);
        });
      });
    }
  });
}

function neighbour(b, house, gift, upper) {
  const {c, at, path, line, oval, box, wash} = b;
  const mouse = house.sign === 'flower', fox = house.sign === 'loaf';
  const fur = fox ? '#f18337' : mouse ? '#d09d75' : '#fff0cf';
  box(-36, 15, 72, 55, house.wood, ink, 16);
  path('M-33 30Q0 52 33 30L17 56H-18Z', upper ? gold : '#f96e52', ink);
  for (const s of [-1, 1]) {
    at(s * 32, -24, 1, () => {
      c.scale(s, 1);
      if (fox) {
        path('M-23 6Q-19 -17 15 -36Q26 -18 18 14Z', fur, ink, 4);
        path('M-7 -6L12 -25L12 1Z', '#973f31');
      } else {
        const radius = mouse ? 24 : 13;
        oval(0, -8, radius, mouse ? 24 : 37, fur, ink, .24);
        oval(0, -9, radius * .64, mouse ? 15 : 27, '#f49387', null, .24);
      }
    });
  }
  path('M-49 -3C-51 -52 49 -51 49 -3C66 49 -65 49 -49 -3Z', wash(-40,32,fur,fur,'#ffdaa2'), ink, 4);
  if (fox) path('M-50 4Q-20 3 1 17Q24 4 50 4Q35 33 2 34Q-35 31 -50 4Z', cream);
  for (const s of [-1,1]) {
    at(s * 24, -6, 1, () => {
      if (gift) line('M-8 0Q0 -12 8 0', ink, 5);
      else {
        oval(0, 0, 10, 12, cream, ink);
        oval(3, -1, 6, 8, ink);
        oval(4, -4, 2, 3, cream);
      }
      oval(s * 11, 15, 9, 5, '#f4896a');
    });
    oval(28 * s, 58, 15, 10, fur, ink);
  }
  path('M-8 6Q0 2 9 6Q1 20 -8 6Z', ink);
  if (gift) line('M-13 15Q-5 25 0 13Q5 25 14 15', ink, 3.3);
  else oval(0, 22, 6, 7, '#783133', ink);
}

function flutter(b, pigeon, p) {
  const {c, at, path, line, oval, box} = b;
  const arc = sin(p * PI);
  if (pigeon) {
    at(55 + 18 * arc, 2 - 28 * arc, .97, () => {
      c.rotate(.24 - .54 * arc);
      path('M7 13L53 -29L71 -2L31 22Z', '#8796b0', ink, 4);
      path('M-39 -19C-52 -52 -1 -59 3 -29Q3 -12 35 -7C61 45 -58 59 -39 -19Z',
        '#b9ccdb', ink, 4);
      path('M-39 -11Q-19 -3 2 -22L11 -10Q-8 13 -38 6Z', '#438680', ink);
      at(2, -4, 1, () => {
        c.rotate(-.6 - sin(p * 5 * PI) * .73);
        path('M0 0Q14 -33 63 -23L46 -9L62 -7L49 1L55 9Q10 44 0 0Z', '#8292af', ink, 4);
        line('M20 -12L23 13M34 -14L37 10', '#485773', 6);
      });
      oval(-26, -33, 10, 11, cream, ink);
      oval(-29, -34, 5, 6, ink);
      path('M-38 -34L-61 -24L-37 -20Z', gold, ink);
      line('M-17 38L-22 49H-32M0 39V48H-9', '#e28444', 4);
    });
    for (let i = 0; i < 6; i++) {
      at(63 + 72 * cos(i * 2.4), 54 * sin(i * 2.4) - 20 * arc, .79, () => {
        c.rotate(i + p * 4);
        path('M0 0Q-27 -10 -6 -37Q11 -20 0 0Z', '#fffdea', '#485575', 2);
        line('M-3 -18L2 7', '#7e93b2', 2.5);
      });
    }
  } else {
    at(65 + 11 * arc, -27 + 20 * p - 23 * arc, .95, () => {
      c.rotate(.26 + (p - 1) * 4);
      path('M-15 -48Q0 -27 15 -48L50 -34L39 -7L26 -11L29 37H-28L-25 -11L-38 -7L-49 -34Z', '#fb694b', ink, 4);
      line('M-21 1H21M-21 16H21', cream, 9);
      line('M-17 -41Q0 -15 17 -41', cream, 5);
    });
    for (const side of [-1,1]) {
      at(71 + side * (51 + arc * 11), 13 + side * 25 - 36 * arc, .79, () => {
        c.rotate(side * .42 - (1 - p) * PI * 2);
        path('M-12 -33H14V19Q14 39 -18 35Q-41 33 -30 16L-12 9Z', '#fffbdc', ink, 4);
        box(-16, -36, 33, 14, '#5195bb', ink, 3);
        line('M-8 -8H10M-8 2H10', '#5195bb', 5);
      });
    }
  }
}

export function paintVisitor(ctx, x, y, result, t) {
  const house = houses[Math.floor(x / 360)];
  const opened = Math.min(1, t * 3.3);
  const progress = Math.max(0, (t - .18) / .82);
  paint(ctx, b => {
    const {c, at, box, wash} = b;
    at(x, y, 1, () => {
      if (opened === 0) return;
      box(-109, -65, 218, 128, wash(-65,62,'#4d293c','#7c4142','#da8851'), ink);
      b.line('M-104 -60H104', '#a7613d', 4);
      c.save();
      const opening = new Path2D();
      opening.rect(-108, -65, 216, 128);
      c.clip(opening);
      at(-51, 8 + 132 * (1 - opened) - 6 * sin(progress * PI), .94, () => neighbour(b, house, result === 'gift', y < 320));
      c.restore();
      shutters(b, house, opened);
      for (const side of [-1,1]) {
        at(side * 128, 52, 1, () => {
          box(-20, 0, 40, 14, '#ad653e', ink, 4);
          if (y < 320) at(0, -4, .78, () => flowers(b, 0, 0, side));
          else b.line('M-17 5H17', gold, 3);
        });
      }
      if (result !== 'gift' && progress > 0) {
        at(0, 0, Math.min(1, progress * 4), () => flutter(b, result === 'pigeon', progress));
      }
    });
  });
}
