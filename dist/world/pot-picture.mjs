// A close-up of the enamel pot in the yard. The jugs outside the picture
// measure the water. Here there is only a dry interior or one fixed surface.
const ink = '#4b3032', cream = '#fff5cc', gold = '#ffce56';
const {sin, cos, PI} = Math;

export function paintPot(c, view, t) {
  const {event, item, problem, potion} = view;
  const colour = view.color || '#ffb628';
  const pulse = sin(t * PI);
  const stirring = event === 'stir';
  const wet = view.water && !potion;
  const metal = '#652f29';
  const copper = '#d28044';
  c.save();
  c.lineJoin = c.lineCap = 'round';

  function paint(shape, fill, stroke, width) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(shape);
    }
  }
  function path(d, fill, stroke, width = 1.6) {
    paint(new Path2D(d), fill, stroke, width);
  }
  function line(d, stroke = ink, width = 1.6) {
    path(d, null, stroke, width);
  }
  function oval(x, y, w, h, fill, stroke, angle = 0) {
    const shape = new Path2D();
    shape.ellipse(x, y, w, h, angle, 0, 2 * PI);
    paint(shape, fill, stroke, 1.4);
  }
  function wash(y, end, ...colours) {
    const g = c.createLinearGradient(0, y, 0, end);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function halo(x, y, radius, colour) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, colour);
    g.addColorStop(1, colour.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function at(x, y, scale, draw) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    draw();
    c.restore();
  }

  function box(x, y, w, h, fill, stroke, width = 2, radius = 0) {
    const shape = new Path2D();
    shape.roundRect(x, y, w, h, radius);
    paint(shape, fill, stroke, width);
  }

  function shine(x, y, size) {
    at(x, y, size, () => {
      path('M0 -13Q1 -1 10 0Q1 1 0 13Q-1 1 -10 0Q-1 -2 0 -13Z', '#fffbb5', '#fff9e5', 1.2);
    });
  }

  function yard() {
    box(0, 0, 720, 236, wash(0, 171, '#9fc174', '#e6da84', '#9cbe57', '#689344'));
    for (let i = 0; i < 37; i++) {
      const x = 20 * i, y = 8 + 11 * sin(i * .7);
      oval(x, y, 27, 19, i % 3 ? '#67964e' : '#437d53');
      oval(x - 3, y - 9, 20, 15, '#90b957');
    }
    box(0, 35, 720, 12, '#b47847', '#855237');
    for (let i = 0; i < 17; i++) {
      at(i * 45, 14 + 4 * sin(i * 1.8), 1, () => {
        c.rotate(.06 * cos(i));
        path('M-16 45V10L1 -2L16 11V45Z', wash(4, 44, '#ffe19c', '#d79c63'), '#985a3b', 2);
        line('M-11 36V12L-1 3M-1 20V39', '#ffdf91', 2);
        oval(6, 26, 2, 2, '#9c6038');
      });
    }
    for (const side of [-1, 1]) {
      at(360, 0, 1, () => {
        c.scale(side, 1);
        for (let j = 0; j < 3; j++) {
          at(100, 60 + j * 32, 1, () => {
            box(0, 0, 265, 24, '#b57242', '#895235', 2.5, 12);
            line('M12 6H259', '#f0b064', 4);
            for (let i = 0; i < 8; i++) {
              at(16 + i * 32, 11, 1 + .14 * sin(i * j), () => {
                oval(0, 4, 13, 5, '#814931');
                for (const sign of [-1, 1]) {
                  oval(sign * 6, -5, 11, 6, '#80ae45', '#557435', -sign * .7);
                  oval(sign * 5, -9, 5, 2, '#cbe471', null, -.7 * sign);
                }
                if (j !== 2) oval(0, -3, 6, 6, j ? '#ffb543' : '#f16c4d', '#ad5a38');
              });
            }
          });
        }
      });
    }
    for (let i = 0; i < 34; i++) {
      oval(218 + i * 193 % 286, 60 + i * 67 % 92, 5 + i % 5, 1.6, i % 3 ? '#fff6ac80' : '#719a3f87');
    }
    box(0, 151, 720, 85, wash(151, 236, '#ecb36d', '#ca844c', '#ba723e'));
    for (const y of [151, 186, 228]) {
      at(0, y, 1, () => {
        line('M0 0H720', '#8d5036', 3);
        line('M0 3H720', '#ffd184', 2);
        for (let i = 0; i < 12; i++) {
          at((i * 127 + y) % 720, 10 + i * 37 % 19, 1, () => {
            line('M-32 0Q-8 4 19 0T77 0', '#9a482c59', 2);
            if (i % 3 === 0) oval(10, 5, 12, 2.5, '#9a482c59');
          });
        }
      });
    }
    // Gingham and a slice of lemon, lavender in an old clay crock.
    box(0, 154, 185, 82, '#ffe6b4');
    for (let x = 0; x < 185; x += 22) box(x, 154, 9, 82, '#dd534758');
    for (let y = 157; y < 236; y += 22) box(0, y, 185, 10, '#dd534758');
    at(97, 186, 1, () => {
      oval(0, 5, 89, 28, '#7f423848');
      oval(0, 0, 87, 26, '#fef1b9', ink);
      oval(0, -2, 83, 23, '#4b91a0', ink);
      oval(0, -1, 71, 17, '#ffecbb', ink);
      oval(-22, 0, 30, 13, gold, metal);
      oval(-22, 0, 25, 10, '#f8bd30', cream);
      line('M-46 0H2M-22 -10V10M-38 -7L-6 7M-38 7L-6 -7', cream, 1.8);
      oval(24, 0, 19, 6, '#639449', '#335736', -.4);
      line('M10 6L36 -5', '#bfda6e', 2);
    });
    at(609, 170, 1, () => {
      oval(3, 19, 55, 10, '#77402d61');
      for (let i = 0; i < 7; i++) {
        c.save();
        c.rotate((i - 3) * .16);
        line('M0 -15V-111', '#3b5b3e', 4);
        for (let k = 0; k < 6; k++) {
          oval(k % 2 ? 3 : -3, -75 - k * 7 - 11 * sin(i * 4), 5, 8, i % 2 ? '#8166b4' : '#b17bbb', '#714677', k % 2 ? .63 : -.63);
        }
        oval(-8, -58, 6, 18, '#70a342', '#3b5b3e', -.6);
        c.restore();
      }
      path('M-38 -40L-29 14Q-4 28 29 14L38 -40Z', wash(-41, 19, '#8d442d','#df7b41','#bc5e34'), ink, 3);
      box(-43, -46, 86, 16, '#ee9050', ink, 2.5, 5);
      line('M-36 -41H34M-32 -14Q0 -6 33 -14', '#ffe19c', 3);
    });
    path('M48 0H157L334 236H218ZM191 0H230L408 236H365Z', '#fff0a728');
    halo(236, 42, 130, '#fff4a976');
    for (const side of [-1, 1]) {
      at(360, 0, 1, () => {
        c.scale(side, 1);
        line('M245 -8Q345 8 360 85', '#745139', 10);
        for (let j = 0; j < 16; j++) {
          const x = 237 + j * 8, y = 2 + j * j * .27;
          oval(x, y, 24, 9, j % 3 ? '#558847' : '#86ae45', '#3c6b47', j % 2 ? .94 : -.35);
        }
      });
    }
  }

  function cauldron() {
    at(360, 89, 1, () => {
      oval(6, 127, 133, 13, '#623b3470');
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        path('M60 101L77 91L85 124Q82 138 68 131Z', '#35475f', ink, 3);
        path('M67 124L84 118L87 128Q85 137 68 132Z', copper, ink, 2);
        c.restore();
      }
      const body = c.createRadialGradient(-48, 48, 5, -27, 37, 132);
      for (const [i, colour] of [[0,'#6b8496'],[.42,'#3b516c'],[.8,'#202d46'],[1,'#181a30']]) body.addColorStop(i, colour);
      path('M-95 2C-128 39 -125 114 -18 120Q-2 121 18 120C125 114 128 39 95 2Z', body, '#392530', 4);
      line('M-88 18Q-134 89 -34 111M34 111Q104 98 103 56', '#7b8390', 2.4);
      line('M-70 19Q0 62 74 18', '#172239', 10);
      path('M-65 41L-49 45L-57 63L-74 59ZM-43 47L-36 49L-42 66L-50 64Z', '#cbd7cf63');
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        const handle = 'M108 24C150 10 150 53 94 63';
        line(handle, ink, 16);
        line(handle, '#ae5f35', 10);
        line(handle, '#f3b65e', 4);
        oval(91, 63, 11, 14, copper, ink, .38);
        oval(89, 63, 7, 9, gold, metal, .38);
        oval(88, 61, 3, 3, cream);
        c.restore();
      }
      path('M9 45C-33 38 -38 100 4 100Q22 99 29 81C-3 92 -17 56 9 45Z',
        wash(44, 98, '#ffeba1','#efa83b','#a96131'), '#211b26', 3);
      line('M-4 48Q-24 53 -20 77', cream, 2.6);
      shine(24, 59, .58);
      shine(-36, 79, .35);
      oval(0, 5, 104, 35, '#9b512b', ink);
      oval(0, 0, 105, 35, wash(-34, 35, '#a75230','#f9bf68','#bc703c','#ffb75c'), ink);
      oval(0, -1, 94, 28.5, wet
        ? wash(-27, 30, '#176b96','#46c7ce','#77e4d9')
        : wash(-26, 28, '#151520','#2c2733','#503736'), ink);
      line('M-91 11Q-41 44 75 20M-86 -16Q-44 -37 17 -31', '#ffe296', 2.6);
      if (wet) {
        line('M-80 -6Q-51 -28 19 -21M-71 9Q-54 18 -27 18M29 17Q67 13 75 2', '#c1fff3', 2.5);
        for (const x of [-76,-57,51,68]) {
          const y = 10 * sin(x);
          oval(x, y, 5, 4, '#aaf4ed', '#2487a6');
          oval(x - 2, y - 1, 2, 1.5, cream);
        }
      }
    });
  }

  function ingredient(key, x, y, width) {
    if (view.stamp(key, x, y, width)) return;
    at(x, y, width / 32, () => {
      if (key === 'petal') {
        for (let i = 0; i < 5; i++) {
          c.rotate(PI * .4);
          oval(0, -8, 6, 8, '#ff97b1', '#9c3d4d');
        }
        oval(0, 0, 5, 5, gold, ink);
      } else if (key === 'acorn') {
        c.rotate(.48);
        path('M-10 -7Q-13 10 0 15Q13 10 10 -7Z', '#bc622c', ink, 2);
        box(-13, -11, 26, 9, '#f5bb71', ink, 2, 4);
        line('M0 -11V-15', ink, 3);
      } else if (key === 'mushroom') {
        oval(0, 6, 7, 10, cream, ink);
        path('M-15 2C-14 -22 14 -22 15 2Z', '#ec6845', ink, 2);
        oval(-5, -6, 3, 3, cream);
        oval(4, -9, 2, 2, cream);
      } else if (key === 'shell') {
        path('M-4 13C-44 -23 43 -23 4 13Z', '#ffbc9d', ink, 2);
        line('M-7 -6L-2 9M0 -9V9M7 -6L2 9', '#b96c43', 1.8);
      }
    });
  }

  function ingredients() {
    const contents = [];
    for (const [key, count] of Object.entries(view.pot)) {
      for (let i = 0; i < count; i++) contents.push(key);
    }
    const rows = Math.ceil(contents.length / 6);
    const columns = Math.ceil(contents.length / (rows || 1));
    const width = Math.min(35, 164 / columns, 49 / rows);
    const added = event === 'add' ? contents.lastIndexOf(item) : -1;
    for (let i = 0; i < contents.length; i++) {
      const row = Math.floor(i / columns), column = i % columns;
      const n = Math.min(columns, contents.length - row * columns);
      const x = 360 + (column - (n - 1) / 2) * Math.min(33, 165 / columns);
      const y = 89 + (row - (rows - 1) / 2) * width + 2 * sin(i * 4);
      const fall = i === added ? 1 - Math.min(1, t / .78) : 0;
      ingredient(contents[i], x - 69 * fall, y - 68 * fall * (2 - fall), width + 10 * fall);
      if (i === added && t < 1) shine(x + 21, y - 10 - fall * 48, .7 * pulse);
    }
    if (event === 'remove' && t < 1 && item) {
      ingredient(item, 358 - t * 97, 89 - t * 104, 29 * (1 - t * .7));
    }
  }

  function spoon() {
    const hand = view.spoon;
    const angle = hand ? Math.atan2((hand.y - 89) * 2.6, hand.x - 360) : 0;
    const x = hand ? Math.max(-71, Math.min(71, hand.x - 360)) : -45;
    const y = hand ? Math.max(-16, Math.min(16, hand.y - 89)) : -1;
    if (hand) {
      at(360, 89, 1, () => {
        c.scale(1, .31);
        c.rotate(angle);
        line('M76 0A76 76 0 0 0 -53 -54M-67 -35A76 76 0 0 0 -72 24', '#9eeafa', 6);
        line('M54 -4A54 54 0 0 1 -51 17', cream, 5);
      });
    }
    at(360 + x, 89 + y, 1, () => {
      oval(0, 2, 21, 6, '#06172d64');
      c.rotate(hand ? -.88 + .48 * cos(angle) : -2.28);
      if (hand) c.scale(.83, .83);
      line('M0 0H76', ink, 15);
      line('M0 0H76', '#bf683c', 10);
      line('M13 -2H74', '#ffcf77', 3);
      oval(0, 0, 17, 10, '#e8a450', ink);
      oval(-1, -1, 12, 6, '#a55434', metal);
      line('M46 -5V5M54 -5V5', gold, 4);
      oval(79, 0, 14, 12, '#b9463b', ink);
      oval(79, 0, 8, 7, '#ffcb55', metal);
      oval(79, 0, 3.4, 3.4, '#8b342b');
      oval(75, -7, 3, 1.5, cream);
    });
  }

  function pour() {
    const p = Math.min(1, t * 5, (1 - t) * 5);
    at(411, 96, p, () => {
      const stream = 'M29 -30Q5 -29 0 0';
      line(stream, '#196ca1', 14);
      line(stream, '#5ad3ed', 9);
      line(stream, '#dffff7', 3);
      oval(0, 0, 26, 7, null, '#e3fff4');
      line('M-9 -3L-15 -13M4 -3L16 -10', '#c2ffff', 4);
      for (let i = 0; i < 7; i++) {
        oval(21 * sin(i * 4), -7 - 16 * Math.abs(sin(i + t * 10)), 2, 3, cream);
      }
      at(29, -30, .91, () => {
        c.rotate(-.73 - .9 * pulse);
        const handle = 'M39 6H49Q56 6 56 13V26Q56 32 40 32';
        line(handle, ink, 7);
        line(handle, '#b0e3dd', 3);
        box(0, 0, 40, 55, '#e5fcf8', ink, 3, 5);
        const level = view.fill / view.divisions * (1 - t) * 50;
        box(2, 53 - level, 36, level, '#48badc');
        for (let i = 0; i < view.divisions; i++) line('M1 ' + i * 55 / view.divisions + 'H39', '#4b5365', 2);
        line('M6 5V44', '#ffffffcc', 3);
      });
    });
  }

  function swirl() {
    at(360, 85, pulse, () => {
      c.scale(1, .32);
      c.rotate(3 * PI * t);
      line('M-86 -2C-84 -94 76 -95 75 -5C76 73 -59 74 -59 1C-62 -57 40 -61 41 -2Q40 34 1 18', cream, 7);
    });
  }

  function bottle() {
    const p = stirring ? Math.min(1, t * 2) : 1;
    if (!p) return;
    at(365 + 92 * p, 97 + 15 * p - pulse * 17, p, () => {
      halo(0, 4, 105, colour + '9c');
      halo(0, 0, 74, '#fff6bfad');
      c.rotate(.13 + .28 * pulse);
      path('M-16 -55L-21 -81Q0 -88 21 -81L16 -55Z', '#b9703d', ink, 3);
      oval(0, -82, 21, 6, '#eaaa58', ink);
      line('M-13 -73V-66M7 -71L8 -76', '#7e4931', 3);
      path('M-18 -56V-28C-77 0 -59 69 0 69C59 69 77 0 18 -28V-56Z',
        wash(-44, 69, '#e5fff4ed','#c1eefaca','#fffbc0ea'), ink, 3.5);
      path('M-43 1Q-33 -19 -11 -22H11Q33 -19 43 1C63 69 -59 82 -43 1Z', colour, ink, 2);
      oval(0, 1, 42, 10, '#fff9bf52');
      path('M-35 16Q-25 56 25 45Q-25 75 -35 16', '#82265e69');
      oval(-29, -3, 7, 16, '#ffffffb3', null, .48);
      oval(-32, 19, 4, 6, '#ffffffa2');
      box(-25, -63, 50, 14, '#d4f2e9', ink, 3, 5);
      line('M-18 -58H10', '#fffbea', 4);
      line('M-20 -41H21', ink, 13);
      line('M-20 -41H21', gold, 7);
      path('M4 -40Q25 -69 40 -47Q52 -33 11 -38Q42 -30 44 -11L30 -18L22 -7Q23 -30 4 -40Z', '#db4d3c', ink, 2);
      oval(5, -41, 8, 9, '#f48445', ink);
      shine(8, 13, 1.55);
      shine(26, -1, .6);
      shine(-9, 33, .45);
    });
    for (let i = 0; i < 12; i++) {
      const x = 413 + 99 * cos(i * 2.4), y = 91 - 67 * sin(i * 2.4);
      shine(x, y, .37 + pulse * .4 + .16 * (i % 3));
    }
  }

  function splash(pop) {
    const rise = .78 + .43 * pulse;
    at(360, 85 - 12 * pop, pop, () => {
      c.scale(1, rise);
      path('M-76 -36Q-48 -31 -39 -13Q-38 -33 -52 -47Q-23 -43 -17 -18Q-8 -24 1 -46Q19 -21 14 -14Q38 -37 41 -49Q53 -32 41 -18Q71 -39 83 -31Q57 -12 46 2Q-5 17 -53 0Z',
        wash(-42, 9, '#effffb','#74defe','#2185ca'), '#246193', 2.5);
      line('M-39 -11Q3 6 40 -10M-22 0Q-11 4 1 3', '#f2fff2', 3);
      for (let i = 0; i < 15; i++) {
        const sign = i % 2 ? -1 : 1;
        const x = sign * (25 + (i * 31 % 88) * (.86 + .31 * pulse));
        const y = -9 - 40 * Math.abs(cos(i * 3.7 + t));
        oval(x, y, 4, 7, '#61dbff', '#277aad', sign * .72);
        oval(x - 1, y - 2, 1.5, 2, cream);
      }
    });
  }

  // The puff looks towards one thing the player can add. The request is
  // above the rim so it can't be mistaken for an item already in the mix.
  function askForMore() {
    const rise = Math.min(1, t * 2.5);
    const bounce = sin(PI * rise);
    at(366, 79 - 42 * rise - 5 * bounce, rise + .1 * bounce, () => {
      halo(8, 1, 66, '#ffe594bd');
      const edge = '#714442';
      // Cool shadows on the billows and a curl coming up from the copper lip.
      path('M-8 20Q-22 25 -9 32Q-25 31 -21 22Q-39 25 -39 10Q-55 -9 -32 -15Q-25 -34 -8 -23Q10 -43 22 -19Q44 -21 41 -2Q55 10 37 18Q28 30 14 21Q1 29 -8 20Z',
        wash(-26, 30, '#ffffea', '#fff4c7', '#edb287'), edge, 2.5);
      line('M-33 -7Q-30 -13 -25 -11Q-23 -23 -13 -19M-4 -17Q5 -28 14 -18', 'white', 4);
      for (const x of [-7, 17]) {
        oval(x, -3, 7, 9.5, '#fffef2', edge, .08);
        oval(x + 2, -3, 4.8, 7, '#402b41');
        oval(x + 3, -6, 1.7, 2, 'white');
        oval(x < 0 ? x - 10 : x + 10, 7, 7, 3.6, '#ff9b7a');
      }
      oval(7, 12, 5, 6, '#642d39', ink);
      oval(6, 15, 3, 2, '#f6927a');
      line('M-31 13q-15 8-23-9m-1 1l-6 0m6 0-3-7', edge, 3);
      oval(48, 5, 3.5, 3.5, cream, edge);
      oval(60, 1, 5, 5, cream, edge);
      at(99, 0, Math.min(1, t * 3), () => {
        oval(0, 0, 31, 31, '#fff9df', edge);
        oval(0, 0, 28, 28, '#fff4cc', '#ecb657');
        if (problem === 'water-less') {
          path('M0 -23C-6 -11 -16 -2 -16 6A16 16 0 0 0 16 6C16 -2 6 -11 0 -23Z',
            wash(-21, 22, '#affdff', '#4dcaee', '#3282ca'), '#294e80', 2.5);
          line('M-10 6q-1-4 4-9', '#fafffb', 4);
          shine(8, -7, .53);
        } else ingredient(item, 0, 0, 39);
      });
    });
  }

  function surprise() {
    const extra = problem === 'more';
    const frog = extra && item === 'mushroom', squirrel = extra && item === 'acorn';
    const crab = extra && item === 'shell';
    if (squirrel) {
      path('M25 21C82 48 95 -16 74 -26C46 -41 34 -6 51 -3Q66 1 61 -12C80 21 39 6 25 -2Z',
        wash(-28, 27, '#ffb251','#c34d24','#f2a646'), ink, 2.5);
    }
    for (const s of [-1,1]) {
      c.save();
      c.scale(s, 1);
      if (squirrel) {
        path('M8 -16Q26 -53 26 -15Z', '#dd7836', ink, 2);
        line('M21 -25L17 -18', '#fcbd92', 4);
      }
      if (crab) {
        line('M19 9Q53 8 52 -12M26 11L41 17M28 2L43 -4', ink, 6);
        path('M53 -8Q28 -19 45 -38L52 -26L59 -40Q81 -19 53 -8Z', '#f36143', ink, 2);
      }
      if (frog) oval(30, 14, 16, 10, '#90c456', ink, -.37);
      c.restore();
    }
    if (extra && item === 'petal') {
      for (let i = 0; i < 10; i++) {
        const x = (i % 2 ? 1 : -1) * (40 + 13 * (i % 5));
        const y = (22 + pulse * 14) * sin(i * 7 + t);
        const r = 6 + i;
        oval(x, y, r, r, '#fc9ac3db', '#9d426f');
        oval(x - r * .32, y - r * .42, 3.6, 3, cream);
      }
      oval(0, 0, 28, 28, '#ff9ac7', '#9d426f');
      oval(-12, -18, 7, 4, '#ffe4e9', null, -.42);
    } else if (extra) {
      const coat = crab ? '#f65c3f' : frog ? '#a6cf48' : '#de7635';
      oval(0, 1, 33, 23, coat, ink);
      if (!crab) oval(0, 11, 22, 11, cream);
      if (squirrel) path('M-4 4Q0 1 5 4L0 10Z', ink);
    } else {
      path('M-30 13C-49 9 -44 -15 -28 -13Q-25 -33 -8 -24Q5 -46 20 -22Q41 -21 34 -3Q49 16 21 22Q9 31 -9 22Q-30 29 -30 13Z',
        '#fff4d8', '#92604d', 2);
      line('M-42 -17Q-63 -11 -71 -24M41 1Q61 10 69 -3', cream, 4);
    }
    for (const s of [-1, 1]) {
      const y = crab || frog ? -20 : -5;
      if (crab || frog) oval(s * 16, y, 11, 11, cream, ink);
      oval(s * 16, y + 1, 5, 6, ink);
      oval(s * 16 - 1, y - 1, 1.5, 2, cream);
    }
    if (squirrel) line('M-7 12Q-4 16 0 11Q5 16 8 12', ink, 2.5);
    else oval(0, 8, 5, 6, '#733935', ink);
  }

  yard();
  cauldron();
  if (!potion && (!stirring || t === 1)) {
    spoon();
    ingredients();
  }
  if (event === 'pour' && wet && t > 0 && t < 1) pour();
  if (stirring && t < 1) swirl();
  if (potion) bottle();
  else if (stirring && problem && t > 0) {
    const pop = Math.min(1, t * 3);
    if (problem === 'water-more') splash(pop);
    else if (problem === 'water-less' || problem === 'less') askForMore();
    else at(360, 76 - pop * 18 - pulse * 11, pop, () => {
      c.rotate(.085 * sin(t * PI * 3));
      surprise();
    });
  }
  c.restore();
}
