// The counter and the caller's transparent plate targets share a 1000 × 510 spread.
const centre = (index, count) => 1000 * (index + .5) / count;
const ink = '#533136', cream = '#fff2cd', gold = '#ffca54';
const {sin, cos, PI} = Math;
const seats = {
  1: ['Ember'],
  2: ['Ember', 'Pip'],
  3: ['Pip', 'Ember', 'Puff'],
  4: ['Pip', 'Ember', 'Puff', 'Clover']
};
const places = [
  [], [[0, 0]], [[-39, 0], [39, 0]],
  [[0, -32], [-39, 31], [39, 31]],
  [[-39, -32], [39, -32], [-39, 31], [39, 31]],
  [[-37, -32], [37, -32], [-70, 28], [0, 28], [70, 28]]
];

// Pick a puff on the travelling side of the dish. On a five-puff
// plate that's the outside of the bottom row, leaving two tidy pairs.
function takeOne(n, right) {
  const slot = n === 5 ? (right ? 4 : 2) : right && (n === 2 || n === 4) ? 1 : 0;
  return {point: places[n][slot], rest: places[n].filter((_, i) => i !== slot)};
}

function slide(points, to, p) {
  return points.map(([x, y], i) => [x + (to[i][0] - x) * p, y + (to[i][1] - y) * p]);
}

export function createSupperScene(canvas, lanternColour) {
  canvas.width = 2000;
  canvas.height = 1020;
  const background = document.createElement('canvas');
  background.width = canvas.width;
  background.height = canvas.height;
  const landscape = background.getContext('2d');
  const display = canvas.getContext('2d');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const context of [display, landscape]) {
    context.scale(2, 2);
    context.lineJoin = context.lineCap = 'round';
  }
  let c = display;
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

  function windowView() {
    const pane = new Path2D('M314 216V93C314 -46 686 -46 686 93V216Z');
    paint(pane, wash(0, 160, '#83bbd1', '#ffe8bb', '#ffbd7b'), ink, 22);
    c.save();
    c.clip(pane);
    halo(577, 70, 93, '#fff593c4');
    oval(577, 70, 23, 23, '#fff7be');
    path('M293 117Q367 44 454 107Q534 43 672 102L687 68V187H293Z', '#799998');
    path('M290 100Q426 63 517 152Q597 66 721 119V166H290Z', '#65916c');
    path('M290 142Q455 113 505 144Q610 111 710 155V215H290Z', '#b4b663');
    path('M446 143Q526 140 543 191H489Q536 160 446 143Z', '#90ced6');
    for (const [x, y, s] of [[387,132,.89],[421,132,.65],[572,148,.75],[612,139,1]]) {
      at(x, y, s, () => {
        box(-21, -27, 42, 30, '#f5d295', '#835746');
        path('M-26 -26L0 -51L26 -26Z', '#ca6949', '#835746', 2);
        box(-13, -19, 8, 11, gold, '#835746');
        box(3, -19, 12, 21, '#456878');
        oval(27, -13, 9, 23, '#416b59');
      });
    }
    for (let i = 0; i < 15; i++) {
      oval(316 + i * 26, 174 + 8 * sin(i), 24, 19, i % 3 ? '#417259' : '#568856');
    }
    c.restore();
    paint(pane, null, '#ba7447', 10);
    const bars = 'M437 6V214M562 6V214M314 89H686';
    line(bars, '#764436', 11);
    line(bars, '#cb884f', 5);
    box(292, 191, 416, 22, '#d38547', ink, 4, 5);
    line('M300 195H701', '#ffd18b', 4);
    for (const side of [-1, 1]) {
      at(500, 0, 1, () => {
        c.scale(side, 1);
        path('M89 -10Q111 58 164 105Q129 150 126 186Q154 203 199 186L205 -10Z',
          wash(0, 187, '#ca5746', '#f08a5f', '#bc4d40'), '#843d34', 3);
        line('M118 0Q137 66 178 103Q154 146 152 182M154 0L181 86', '#f7ab74', 5);
        line('M162 103L196 106', '#833c31', 16);
        line('M162 101L196 104', gold, 9);
      });
    }
  }

  function cupboard() {
    for (const side of [1, -1]) {
      at(500, 0, 1, () => {
        c.scale(side, 1);
        box(215, -24, 269, 202, '#925133', ink, 6, 7);
        for (let i = 0; i < 5; i++) {
          const jam = ['#b04b38', '#d58730', '#8e4a4b'][i % 3];
          at(248 + i * 51, 46, .86, () => {
            box(-21, -33, 42, 51, '#ffe0ac', ink, 3, 10);
            box(-18, -24, 36, 39, jam, null, 0, 7);
            path('M-24 -26L-19 -40H19L24 -26Q11 -20 0 -25Q-13 -19 -24 -26Z', '#fff0b8', ink, 2);
            line('M-19 -36H19', '#c05036', 4);
            oval(-11, -9, 3, 8, '#ffebaf9a');
            oval(0, 0, 8, 7, '#ffdf8a');
          });
        }
        box(202, 62, 306, 15, '#d68a49', ink, 3, 4);
        line('M207 65H500', '#ffca7a', 3);
        for (let i = 0; i < 4; i++) {
          at(247 + i * 68, 87, 1, () => {
            line('M0 -9V14', ink, 4);
            oval(0, 27, 9, 17, '#8c5034', '#f9b361');
            oval(0, 58, 27, 30, wash(25,81,'#f6b465','#c45d38','#873b36'), ink);
            oval(-7, 51, 17, 18, '#ffa050');
            line('M-20 50Q-18 39 -6 37', '#ffe08f', 3);
          });
        }
      });
    }
  }

  function lantern() {
    at(53, 61, 1, () => {
      line('M0 -68V-35', ink, 6);
      halo(0, 5, 105, '#ffbb31ce');
      path('M-22 -23C-40 -15 -39 27 -17 34H17C39 26 40 -15 22 -23Z',
        lanternColour || wash(-20, 31, '#fe7940', '#ffe582', '#ff7e2e'), ink, 4);
      line('M-13 -23Q-31 2 -11 32M13 -23Q31 2 11 32', lanternColour ? '#38293680' : '#b83d2b', 4);
      box(-21, -33, 42, 12, '#ea8b3a', ink, 3, 4);
      box(-21, 32, 42, 10, '#9e4d36', ink, 3, 4);
      line('M0 43V58', ink, 4);
      path('M0 53Q-6 54 -10 74Q0 82 10 74Q6 54 0 53Z', '#c84f36', ink, 2);
      if (lanternColour) oval(0, 5, 14, 25, '#ffe8a5');
      else halo(0, 6, 64, '#fff67da0');
      oval(0, 6, 8, 20, '#fff8b9');
    });
  }

  function bakehouse() {
    c = landscape;
    box(0, 0, 1000, 510, '#e4ac6b');
    for (let y = 0; y < 300; y += 47) {
      for (let x = 0; x < 1000; x += 47) {
        box(x, y, 45, 45, wash(y, y + 46, '#ffe4aa', '#e5ab6e'), '#b97e51', 1.4, 4);
        at(x + 22, y + 22, .8, () => {
          path('M-19 0Q-4 -3 0 -20Q4 -3 19 0Q4 3 0 20Q-4 3 -19 0Z', '#c56e55');
        });
      }
    }
    for (const x of [261, 695]) box(x, 0, 44, 276, '#9f5b39', ink, 3);
    windowView();
    cupboard();
    lantern();
    // Late sunlight catches the timber and the copper pans.
    halo(525, 91, 302, '#fff59e35');
    halo(160, 190, 223, '#ffbe4a2a');
    box(0, 242, 1000, 37, '#723d31');
    box(0, 268, 1000, 242, wash(268, 509, '#f4b267', '#d98746', '#b56938'));
    for (let j = 0; j < 4; j++) {
      at(0, 270 + j * 70, 1, () => {
        line('M0 0H1000', '#905035', 4);
        line('M0 4H1000', '#ffdf99', 3);
        for (let i = 0; i < 18; i++) {
          at((i * 163 + j * 87) % 1000, 12 + i * 61 % 54, 1, () => {
            line('M-34 1Q-13 -3 12 0T86 -3', '#95402e35', 2.5);
            if (i % 7 === 0) oval(8, 4, 13, 2.8, '#a454344d');
          });
        }
      });
    }
    c = display;
  }

  function eye(x, y, size, look, shut, down) {
    at(x, y, size, () => {
      if (shut) {
        line('M-12 1Q0 -15 12 1', ink, 5);
        return;
      }
      oval(0, 0, 13, 17, '#fff9e7', ink);
      oval(look * 4, down, 10, 14, '#432933');
      oval(look * 4 + 2, down - 5, 4.3, 5, '#fffde6');
      oval(look * 4 - 3, down + 7, 2, 2, '#bd8364');
    });
  }

  function whiskers(x, y, scale) {
    at(x, y, scale, () => {
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, 1);
        path('M0 8C-3 -7 11 -10 22 -6Q45 11 64 -9Q62 16 37 18Q19 24 0 8Z', '#fffaea', '#71412f', 3);
        line('M12 8Q26 17 41 10', '#f4cf91', 3);
        c.restore();
      }
    });
  }

  function friend(kind, look, happy, jump, frosted) {
    const clover = kind === 'Clover';
    const pip = kind === 'Pip';
    const fur = clover ? '#fff2d3' : pip ? '#e87932' : '#9dbddd';
    at(0, -76 - jump, 1, () => {
      c.scale(1, 1 + jump / 420);
      if (pip) {
        path('M34 58Q74 26 78 9Q113 73 57 94Z', fur, ink, 3);
        path('M58 39L78 9Q96 31 88 52L79 43L77 54L67 39Z', cream, ink, 2);
      }
      path('M-50 79Q-60 11 0 12Q60 12 50 79Z', fur, ink, 4);
      if (clover) {
        for (const s of [-1, 1]) {
          oval(34 * s, -82, 21, 64, fur, ink, s * .24);
          oval(34 * s, -86, 11, 47, '#ffa68e', null, s * .24);
        }
        path('M-45 45L-15 52L0 64L21 53L47 48L52 85H-52Z', '#60995b', ink, 2);
        at(40, -112, .88, () => {
          for (let i = 0; i < 5; i++) {
            oval(13 * cos(1.257 * i), 13 * sin(1.257 * i), 11, 11, '#fff6d6', '#aa794c');
          }
          oval(0, 0, 10, 10, gold, ink);
        });
        path('M-67 -2C-64 -85 61 -86 66 -4C80 64 -77 65 -67 -2Z', fur, ink, 4);
      } else if (pip) {
        path('M-43 37Q-6 57 50 35L-6 88L-41 66Z', '#4284a5', ink, 4);
        line('M-38 55Q-16 74 23 48', '#a3dcea', 4);
        path('M-51 26Q-72 13 -82 14L-68 3L-80 -2L-60 -21Q-71 -65 -54 -91Q-25 -79 -17 -55Q0 -61 21 -56Q37 -83 60 -90Q71 -61 60 -25L82 -2L70 0L83 15Q69 13 51 26Q1 72 -51 26Z',
          wash(-82,33,'#ec9653','#df6d27','#be4e2d'), ink, 4);
        for (const s of [-1, 1]) {
          c.save();
          c.scale(s, 1);
          path('M29 -52Q38 -67 53 -75Q60 -56 52 -32Z', '#853727', ink, 2);
          path('M38 -49L48 -64L49 -56L53 -59L50 -39Z', '#ffd395');
          c.restore();
        }
        path('M-72 12Q-36 -2 0 12Q36 -2 74 12Q55 17 41 31Q0 64 -43 30Z', cream);
      } else {
        path('M-44 -40L-54 -86L-15 -56M44 -40L54 -86L15 -56', gold, ink, 4);
        path('M-57 27Q-95 17 -71 -16Q-79 -48 -45 -52Q-31 -83 -6 -64Q14 -89 38 -58Q71 -62 67 -25Q99 2 68 21Q63 42 35 38Q14 57 -9 46Q-42 53 -57 27Z',
          wash(-74,51,'#f6f9ec','#abcaeb','#83a6cd'), ink, 4);
        line('M-12 -42C16 -26 35 -58 11 -60Q-5 -60 -3 -51', '#7e9fcc', 4);
        path('M-37 14Q1 -2 36 14Q36 41 0 39Q-39 39 -37 14Z', '#edf5e9');
      }
      for (const s of [-1, 1]) {
        eye(s * 31, -10, .74, look, happy, 3);
        oval(s * 45, 8, 10, 5, '#f88e77');
      }
      path('M-9 8Q0 3 9 8Q2 24 -9 8Z', pip ? ink : '#ab5553', ink, 2);
      line('M-15 18Q-9 27 0 16Q8 27 15 18', ink, 3);
      if (frosted) whiskers(0, 24, 1.22);
    });
    for (const s of [-1, 1]) {
      at(s * 32, -3 - jump * .6, 1, () => {
        c.rotate(s * jump * .026);
        const paws = pip ? '#723d34' : fur;
        oval(0, -6, 17, 22, paws, ink);
        oval(0, 2, 20, 14, paws, ink);
        line('M-5 7V14M6 7V14', pip ? ink : '#946465', 2.5);
      });
    }
  }

  function wing(open) {
    at(43, -43, 1, () => {
      c.rotate(.12 - open * .36);
      path('M-9 -15Q46 -38 35 -89Q86 -58 70 -1Q54 -15 42 6Q23 1 8 21Z',
        wash(-80, 12, '#fff3a1', '#ffbf37', '#dc7136'), ink, 4);
      line('M4 6Q45 -27 38 -81Q62 -35 42 5M40 -80Q64 -55 69 -11', '#b97334', 3);
      line('M3 -12Q42 -40 36 -84', '#ffe799', 4);
    });
  }

  function paw(x, y, angle, up) {
    at(x, y, 1, () => {
      c.rotate(angle);
      path('M-20 -18Q-21 -40 -6 -42Q11 -45 19 -18L22 0Q0 18 -20 1Z', '#68aa90', ink, 3);
      path('M-25 1Q-25 -16 -9 -13Q0 -20 10 -13Q24 -14 25 2Q25 18 8 14Q0 20 -10 14Q-26 17 -25 1Z', '#91c8a8', ink, 3.5);
      if (up) {
        oval(0, 2, 10, 7, '#feae83');
        for (const k of [-1, 0, 1]) oval(15 * k, -7, 4, 4, '#ffe295');
      } else line('M-9 6V13M9 6V13', '#40826e', 3);
    });
  }

  function emberFace(result, look, acted, frosted) {
    const sneeze = result === 'empty', hungry = result === 'short', happy = result === 'served';
    const creamBeard = result === 'over';
    path('M-21 -50Q-15 -81 -1 -94Q17 -78 18 -51Z', '#39825d', ink, 4);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      path('M25 -44Q57 -62 62 -84Q82 -52 58 -20Z', gold, ink, 4);
      line('M56 -64L68 -56M48 -56L62 -46', '#b56e36', 3);
      path('M54 -31Q79 -25 96 -41Q99 -4 62 6Z', '#5caa82', ink, 4);
      path('M63 -22Q79 -17 88 -29Q84 -7 68 -6Z', '#ffb660');
      c.restore();
    }
    path('M-74 0C-84 -88 79 -91 74 0C90 88 -90 88 -74 0Z',
      wash(-66, 64, '#b7e4ae', '#76bf9d', '#499e84'), ink, 4.5);
    for (const dx of [-1, 0, 1]) {
      oval(dx * 15, -48 + 6 * Math.abs(dx), 5, 8, '#529978', null, dx * .3);
    }
    for (const s of [-1, 1]) {
      eye(s * 36, -9, 1.14, look, happy || sneeze, result ? 4 : 2);
      oval(s * 57, 14, 12, 6, '#fa9880');
      at(s * 37, -34, 1, () => {
        c.rotate(s * (hungry ? .38 : -.09));
        line('M-10 1Q0 -5 10 0', ink, 3.6);
      });
    }
    path('M-49 29C-50 -4 -9 4 0 10C17 2 53 1 50 31C45 73 -43 73 -49 29Z', '#eaf3ce', ink, 3.3);
    for (const s of [-1, 1]) oval(14 * s, 18, 3.5, 5, '#4a7968', null, s * .56);
    if (happy || sneeze) {
      oval(4, 39, sneeze ? 14 : 22, 12 + 3 * acted, ink);
      oval(4, 46, sneeze ? 9 : 13, 6, '#ff9c78');
    } else if (hungry) {
      line('M-14 42Q-2 32 14 42', ink, 4);
    } else if (result === 'uneven') {
      oval(4, 39, 8, 9, ink);
    } else {
      line('M-26 31Q0 53 26 31', ink, 4);
      path('M-18 36L-13 48L-7 40M15 37L11 47L5 41', '#fffcdd', ink, 2);
    }
    if (creamBeard) whiskers(0, 34, .76 + .24 * acted);
    // Two helpings of cream? One ends up on her eyebrows.
    if (frosted) whiskers(0, creamBeard ? -46 : 29, 1.22);
  }

  function breath(sneeze, p) {
    at(sneeze ? -1 : 15, -85, .55 + .45 * p, () => {
      if (sneeze) {
        line('M5 -5Q60 -5 107 26Q138 47 153 36M7 5Q70 14 96 40C124 69 157 55 130 42M29 23Q59 26 82 49',
          '#fffce4', 5.5);
        for (let i = 0; i < 6; i++) {
          oval(80 + 14 * i, 20 + 25 * sin(i * 3.8), 9, 4, '#a9eff2', '#fffdea', .44);
        }
      } else {
        halo(84, 10, 91, '#ffce55cf');
        path('M0 0Q55 -13 76 4Q71 -7 56 -14C92 -16 106 6 155 -3Q141 27 112 25L129 31Q86 49 53 18Z',
          wash(-12, 34, '#ff8147', '#ffbf44', '#ff8550'), '#af492c', 2.5);
        path('M4 1Q32 -3 74 12L68 3Q89 16 120 9Q91 35 63 19Z', '#fff7a6');
        for (let j = 0; j < 6; j++) {
          at(57 + j * 19, 10 + 38 * sin(j * 2 + 1), .6 + .3 * cos(j), () => {
            path('M0 -15Q1 -2 11 0Q1 3 0 15Q-2 3 -11 0Q-2 -3 0 -15Z', '#ffef76', '#fff9d8', 2);
          });
        }
      }
    });
  }

  function ember(result, look, p, pulse, frosted) {
    const hungry = result === 'short', sneeze = result === 'empty';
    const curious = result === 'uneven', happy = result === 'served';
    const wobble = sin(p * PI * 6) * pulse;
    const bounce = pulse * (happy ? 18 : 7);
    // Stretch up from the counter, keeping Ember's tummy behind its edge.
    at(0, -bounce, 1, () => {
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        wing(pulse);
        c.restore();
      }
      c.save();
      c.translate(0, bounce);
      c.scale(1, 1 + bounce / 80);
      path('M-54 -1C-74 -102 73 -107 57 -1Z', '#58af8d', ink, 4);
      path('M-35 -1Q-43 -65 0 -79Q37 -68 38 -1Z', '#f6e9b6', ink, 3);
      line('M-29 -43Q0 -29 29 -43M-34 -23Q0 -11 34 -23', '#ddab72', 3);
      c.restore();
      at((hungry ? wobble * 6 : 0) + look * 6, -125 + (sneeze ? pulse * 11 : 0), 1, () => {
        c.rotate((curious ? .25 : .085) * look + (sneeze ? .14 : 0) + wobble * .064);
        emberFace(result, look, p, frosted);
      });
    });
    for (const s of [-1, 1]) {
      if (hungry) {
        paw(s * 22, -27 + 3 * wobble, s * 1.14, false);
        c.save();
        c.scale(s, 1);
        at(57 + 9 * pulse, -35, 1, () => {
          line('M-3 -11L10 -7L4 -1L21 6M-2 7L10 15M5 -21L20 -18', ink, 8);
          line('M-3 -11L10 -7L4 -1L21 6M-2 7L10 15M5 -21L20 -18', gold, 4);
        });
        c.restore();
      } else {
        const raised = (happy || curious) && s * look >= 0;
        paw(s * (raised ? 68 : 46), (raised ? -27 : 0) - pulse * 12, s * (raised ? -.97 : -.23), raised);
      }
    }
    if (happy || sneeze) {
      at(0, -bounce + (sneeze ? pulse * 11 : 0), 1, () => breath(sneeze, p));
    }
  }

  function bun() {
    path('M-31 0C-31 -31 31 -31 31 0C31 31 -31 31 -31 0Z',
      wash(-9, 22, '#ffe979', '#ffb641', '#da702d'), '#69382b', 4);
    path('M-28 -3Q-34 -17 -15 -19C-12 -34 12 -34 15 -19Q33 -18 28 -3Q21 5 10 0Q0 9 -10 0Q-21 5 -28 -3Z',
      '#fff8dc', '#69382b', 3);
    line('M-15 -10Q-12 -16 -6 -16M1 -21Q9 -18 10 -11', '#ffdda1', 3);
    line('M-16 7L-14 12M-6 10L-4 15', '#fff391', 3);
    oval(11, 10, 5, 2, '#ef9234', null, -.4);
  }

  function plate(points, focus, added, result, p, pulse, bites, practice) {
    const n = points.length;
    const tall = n > bites;
    const hint = result && result !== 'served';
    const w = n === 5 ? .96 : 1;
    oval(0, 8, 112, 87, '#67333184');
    if (focus) {
      oval(0, 0, 121, 98, '#fffbb9', ink);
      oval(0, 0, 118, 95, gold);
    }
    oval(0, 0, 113, 90, ink);
    oval(0, -2, 109, 85, wash(-82, 89, '#fffde9', '#f4e2ab', '#ffedc3'));
    oval(0, -1, 104, 80, practice ? '#91455b' : '#327788');
    oval(0, -1, 100, 76, '#fff8cc');
    oval(0, 0, 97, 73, practice ? wash(-68, 64, '#74334d', '#b15973', '#e38e8d')
      : wash(-68, 64, '#2b6275', '#448d98', '#6bbdb3'));
    if (practice) {
      for (let i = 0; i < 20; i++) oval(87 * cos(i * PI / 10), 63 * sin(i * PI / 10), 4, 4, cream);
    }
    // Space the real buns and empty outlines together, never paint an
    // outline on top of a real bun in a smaller, centred arrangement.
    if (hint && n < bites) {
      points = places[bites];
      for (const [x, y] of points.slice(n)) {
        at(x, y, 1, () => {
          c.setLineDash([9, 6]);
          path('M-31 0Q-34 -18 -15 -19C-12 -34 12 -34 15 -19Q34 -18 31 0C31 31 -31 31 -31 0Z',
            '#14374855', '#fff9d9', 5);
        });
      }
    }
    for (let slot = 0; slot < n; slot++) {
      const [x, y] = points[slot];
      const fresh = slot >= n - added;
      const shake = result === 'over' && tall ? pulse * sin(p * 7 * PI + y * .05) : 0;
      const hop = fresh ? 17 * sin(p * PI) : 0;
      oval(x, y + 14, 27, 12, '#194d5e81');
      at(x + 4 * shake, y - hop, w + (fresh ? .08 * pulse : 0), () => {
        c.rotate(shake * .25);
        bun();
        if (hint && slot >= bites) {
          // A little minus tag on the extra puff matches Take one back.
          oval(22, -15, 15, 15, '#993e31', '#fff7d7');
          line('M14 -15H30', '#fff7d7', 5);
        }
      });
    }
    if (n) {
      const y = points.length >= 3 ? -67 : -36;
      at(0, y, 1, () => {
        line('M-13 -3C-28 -15 -5 -21 -15 -31M10 -6C-1 -17 23 -20 14 -36', '#fff6c594', 4);
      });
    }
  }

  const dishScale = count => count === 4 ? 1 : 1.14;
  function positions(plates) {
    const scale = dishScale(plates.length);
    return plates.flatMap((n, i) => places[n].map(([x, y]) =>
      [centre(i, plates.length) + x * scale, 390 + y * scale]
    )).sort(([a], [b]) => a - b);
  }

  function passPuff(start, end, scale, p, peak = 248) {
    const [sx, sy] = start, [ex, ey] = end;
    const lift = 4 * p * (1 - p);
    const x = sx + (ex - sx) * p;
    const y = sy + (ey - sy) * p;
    const direction = Math.sign(ex - sx);
    const height = (sy + ey) / 2 - peak;
    oval(x, y + 15, 27 * scale * (1 - .36 * lift), 10, '#59302d5c');
    at(x, y - height * lift, scale * (1 + .17 * lift), () => {
      c.rotate(-.26 * direction * sin(2 * PI * p));
      if (lift > .08) {
        halo(0, 0, 65, '#fff6adb0');
        at(-direction * 44, 0, lift, () => {
          c.scale(direction, 1);
          line('M0 -9Q-15 -10 -27 -4M-6 3L-16 7', '#fff8ba', 4);
        });
      }
      bun();
    });
  }

  let scene, previous, frame, started, destroyed = false;
  let party;
  const frosted = new Set();
  function draw(now) {
    const {plates, focus, result, from} = scene;
    const count = plates.length;
    const guests = scene.guests;
    const passing = Number.isInteger(from);
    const splat = scene.tickle != null;
    const duration = scene.leap ? 820 : splat ? 430 : result ? 880 : passing ? 540 : 320;
    const progress = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - started) / duration));
    const p = splat ? 1 : progress;
    const pulse = sin(PI * p);
    const high = plates.indexOf(Math.max(...plates));
    const low = plates.indexOf(Math.min(...plates));
    // Turn from the tall pile to the low one, including pairs on the same side.
    const turn = Math.min(1, Math.max(0, (p - .34) / .29));
    const flight = p * p * (3 - 2 * p);
    const target = passing ? from + (focus - from) * flight
      : result === 'uneven' ? high + (low - high) * turn : result ? null : focus;
    c.drawImage(background, 0, 0, 1000, 510);
    for (const [i, guest] of guests.entries()) {
      let x = centre(i, count);
      // Make room for new friends without crossing the two already here.
      const oldSeat = scene.leap?.guests.indexOf(guest);
      if (oldSeat >= 0) x += (centre(oldSeat, scene.leap.guests.length) - x) * (1 - flight);
      const look = target == null ? 0 : (target - i) / Math.max(1, i, count - 1 - i);
      const scale = count === 4 ? .98 : 1.1;
      const cream = !scene.example && frosted.has(i);
      at(x, 267, scale, () => {
        if (scene.leap) {
          if (oldSeat === -1) c.globalAlpha = flight;
          c.translate(0, -12 * pulse);
        }
        if (passing) c.rotate(look * pulse * .105);
        if (scene.tickle === i) {
          const shake = sin(PI * progress);
          c.rotate(.14 * shake * sin(5 * PI * progress));
          c.scale(1 + .08 * shake, 1 - .1 * shake);
        }
        if (guest === 'Ember') ember(result, look, p, pulse, cream);
        else {
          const happy = result === 'served';
          const jump = happy ? 16 * Math.abs(sin(2 * PI * p)) : i === focus ? 8 * pulse : 0;
          friend(guest, look, happy, jump, cream);
        }
      });
    }
    const scale = dishScale(count);
    if (scene.leap && p < 1) {
      // Match puffs left to right. Stagger their hops so each can be followed.
      const {starts, ends, size} = scene.leap;
      for (let i = 0; i < count; i++) {
        at(centre(i, count), 390, scale, () => plate([], false, 0, null, p, pulse, scene.bites, false));
      }
      starts.forEach((point, i) => {
        const t = Math.max(0, Math.min(1, (p - .36 * i / (starts.length - 1)) / .64));
        passPuff(point, ends[i], size + (scale - size) * t, t, i % 2 ? 279 : 210);
      });
      frame = requestAnimationFrame(draw);
      return;
    }
    const layout = plates.map(n => places[n]);
    let start, end;
    if (passing && p < 1) {
      // The caller has already moved one. Reserve its landing spot,
      // sliding the other buns on the crockery while this one flies.
      const source = takeOne(plates[from] + 1, from < focus);
      const destination = takeOne(plates[focus], from > focus);
      layout[from] = slide(source.rest, layout[from], flight);
      layout[focus] = slide(places[plates[focus] - 1], destination.rest, flight);
      const onTable = (i, [x,y]) => [centre(i, count) + x * scale, 390 + y * scale];
      start = onTable(from, source.point);
      end = onTable(focus, destination.point);
    }
    for (const [i, n] of plates.entries()) {
      const added = previous && !result && !passing ? n - previous.plates[i] : 0;
      at(centre(i, count), 390, scale, () => {
        plate(layout[i], i === focus, added, result, p, pulse, scene.bites, scene.example === 'help');
      });
    }
    if (start) passPuff(start, end, scale, flight);
    frame = progress < 1 ? requestAnimationFrame(draw) : null;
  }

  function settle() {
    if (!scene || !reduced.matches) return;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }

  bakehouse();
  reduced.addEventListener('change', settle);
  return {
    // Use the happy supper poses without disturbing the guests at the original table.
    giftPortrait(who) {
      const face = document.createElement('canvas');
      face.width = face.height = 248;
      face.setAttribute('aria-hidden', 'true');
      const prior = c;
      try {
        c = face.getContext('2d');
        c.lineJoin = c.lineCap = 'round';
        if (who === 'ember') at(124, 237, 1, () => ember('served', 0, 1, 0, false));
        else at(116, 220, 1.13, () => friend('Pip', 0, true, 0, false));
      } finally {
        c = prior;
      }
      return face;
    },
    seat(count, table) {
      frosted.clear();
      party = seats[count];
      if (table === 3) {
        party = ['Pip', 'Ember'];
        frosted.add(0);
      } else if (table === 4) party = ['Clover', 'Ember', 'Puff'];
      return party;
    },
    hasCream(i) { return frosted.has(i); },
    tickle(i) {
      if (frosted.has(i)) frosted.delete(i);
      else frosted.add(i);
      this.show({...scene, from: null, tickle: i});
    },
    finishPass() {
      if (frame == null || scene?.from == null) return;
      cancelAnimationFrame(frame);
      draw(Infinity);
    },
    show(next) {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      previous = scene?.plates.length === next.plates.length ? scene : null;
      const regroup = next.example === 'what-if' || next.example === 'saved' && scene?.example === 'what-if';
      const leap = regroup ? {
        starts: positions(scene.plates), ends: positions(next.plates),
        size: dishScale(scene.plates.length), guests: scene.guests
      } : null;
      const row = next.example ? seats[next.plates.length] : party;
      const guests = next.example === 'what-if'
        ? [...scene.guests.filter(g => row.includes(g)), ...row.filter(g => !scene.guests.includes(g))]
        : row;
      scene = {...next, plates: [...next.plates], leap, guests};
      started = performance.now();
      draw(!previous && !leap && !next.result && next.from == null ? Infinity : started);
    },
    destroy() {
      destroyed = true;
      scene = previous = null;
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', settle);
      background.width = 0;
    }
  };
}
