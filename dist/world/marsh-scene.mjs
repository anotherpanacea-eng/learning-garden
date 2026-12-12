// Both visits use one fixed view of the marsh. The native slider shares this scale.
const heightOf = mark => 520 - 76 * mark;
const ink = '#40313a', cream = '#fff6cd', gold = '#ffd252';
const {sin, cos, PI} = Math;

export function createMarshScene(canvas) {
  canvas.width = 2000;
  canvas.height = 1240;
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

  function willow(x, y, size, later) {
    at(x, y, size, () => {
      path('M-29 1Q5 -10 -16 -103L-36 -129L-5 -111L3 -155L13 -97L45 -119Q4 -78 13 -19L32 1Z',
        later ? '#583d44' : '#73523d', ink, 2);
      line('M-9 -6Q7 -40 -7 -100M1 -90Q4 -49 2 -37', '#c08c50', 3);
      for (let i = 0; i < 9; i++) {
        const px = -78 + i * 20, py = -125 - 48 * sin(i * .4);
        const tone = i % 3 ? '#49855b' : '#346c59';
        oval(px, py, 32, 48, tone);
        oval(px - 6, py - 12, 24, 36, '#73a24d');
        at(px - 13, py, 1, () => {
          const leaf = 'M0 0Q-18 24 6 109Q3 71 11 52L18 97Q27 68 30 21Z';
          c.scale(i < 4 ? 1 : -1, .91 + sin(i * 2) * .24);
          path(leaf, tone);
          line('M2 6Q-7 30 4 68M18 34L20 60', '#a7bd5b', 3);
        });
      }
    });
  }

  function meadow(later) {
    box(0, 0, 1000, 190, later
      ? wash(0, 132, '#a68bc9', '#ffb37f', '#ffe28e')
      : wash(0, 141, '#77c9e6', '#c8edec', '#fff2b3'));
    const sun = later ? 483 : 768;
    halo(sun, 49, 130, '#fff586a6');
    oval(sun, 49, 32, 32, '#fffbd1');
    for (const [x, y, s] of [[298,39,.77],[564,66,.6],[828,56,1.2]]) {
      at(x,y,s, () => {
        path('M-89 0Q-50 -15 -34 -10Q-24 -30 -9 -23C4 -48 37 -38 46 -15Q63 -18 70 -6L102 1Q9 8 -89 0',
          later ? '#ffcca0' : '#fffde8');
        line('M-39 10L49 9M59 9H71', cream, 2.5);
      });
    }
    path('M0 111Q166 1 332 92Q404 53 468 91Q612 37 744 107Q849 32 1000 61V153H0Z',
      later ? '#937c9a' : '#82b9ad');
    path('M0 99Q105 39 341 110Q453 75 599 110Q807 63 1000 111V145H0Z',
      later ? '#685f82' : '#589989');
    for (let i = 0; i < 45; i++) {
      const x = 24 * i + 6 * cos(i), r = 14 + 7 * sin(i * 4) + 5 * cos(i * 2.8);
      oval(x, 117, r + 12, r + 5, later ? '#584e63' : '#387f66');
      oval(x - 4, 111 + 7 * sin(i * .73), r + 7, r, later ? '#7d6c62' : '#66a05c');
    }
    box(0, 122, 1000, 404, wash(122, 520, '#d9d96c', '#95bd55', '#598e4c'));
    path('M0 161Q277 182 442 136Q284 212 0 218ZM1000 154Q718 182 604 251Q806 194 1000 213Z', '#689957');
    path('M0 304Q230 197 652 253Q330 218 0 366ZM1000 295Q628 352 443 440Q774 322 1000 378Z', '#d9d46685');
    for (let i = 0; i < 370; i++) {
      const x = i * 149 % 1000, y = 125 + i * 163 % 397;
      oval(x, y, 3 + (i % 9) * (y / 250), .6 + y / 270, i % 4 ? '#fff5a659' : '#21583d44');
      if (i % 7 === 0) {
        at(x, y, y / 420, () => {
          line('M0 0L-5 -13M1 0L7 -8', '#4d824d', 3);
          oval(-4, -14, 4, 4, i % 3 ? '#fff8d6' : '#fe9461');
        });
      }
    }
    // Small islands of rushes and a few yellow flags on the far bank.
    for (const [x, y, size] of [[107,244,.72],[598,139,.41],[900,195,.7],[815,273,.9],[462,318,.44]]) {
      at(x, y, size, () => {
        oval(0, 0, 82, 7, '#50764480');
        for (let i = 0; i < 29; i++) {
          at(i * 5 - 70, 1, .4 + .4 * cos(i * 9), () => {
            c.rotate(.65 * sin(i * 2.5));
            path('M0 0L-4 -62L11 -2Z', i % 3 ? '#4d8155' : '#769c4a');
            if (i % 4 === 0) {
              oval(1, -49, 6, 15, gold, null, .6);
              oval(-10, -49, 6, 13, '#ffe57b', null, -.6);
            }
          });
        }
      });
    }
    willow(890, 192, .95, later);
    willow(59, 243, 1.47, later);
    for (let i = 0; i < 3; i++) {
      at(390 + 31 * i, 50 - sin(i * 3 + 2) * 9, .92 - i * .16, () => {
        line('M-11 -6Q-3 -6 0 2Q5 -7 14 -5', '#405564', 3);
      });
    }
    if (later) box(0, 0, 1000, 524, '#c54c563b');
  }

  function sparkle(x, y, size) {
    at(x, y, size, () => {
      path('M-12 0Q-1 -1 0 -17Q1 -1 12 0Q2 1 0 17Q-1 2 -12 0Z', '#fffcbd', '#fffdf0', 1.5);
    });
  }

  function water(y, later) {
    const clear = later ? '#ffdf9a' : '#e3fff5';
    // No reflections in the band beside the post. The surface meets it dead straight.
    box(0, y, 1000, 620 - y, later
      ? wash(y, 620, '#db9bb0', '#557aac', '#296393', '#244b72')
      : wash(y, 620, '#6fdddf', '#319ec4', '#207dab', '#17537b'));
    box(0, y, 1000, 4, '#294d59');
    box(0, y - 2, 1000, 4, clear);
    for (let i = 0; i < 210; i++) {
      const x = (i * 297) % 1000, py = y + 14 + (i * 179 % 463);
      if (py > 620 || (x > 110 && x < 477 && py < y + 35)) continue;
      const shade = i % 3 ? '#cef5f74c' : '#123f703c';
      oval(x, py, 4 + (i % 14) * 2.5, 1 + i % 3, shade);
    }
    for (let i = 0; i < 27; i++) {
      const x = (later ? 520 : 787) + (i + 42) * sin(i * 14);
      const py = y + 9 + i * (600 - y) / 27;
      oval(x, py, 7 + (i % 9) * 2.8, 2.3, later ? '#ffda91c0' : '#eeffcea8');
      if (i % 7 === 0) sparkle(x, py, .35 + i % 4 * .14);
    }
  }

  function reeds(x, y, scale) {
    at(x, y, scale, () => {
      for (let i = 0; i < 14; i++) {
        at(-43 + i * 7, 8, .54 + .36 * sin(i * 34), () => {
          c.rotate(.4 * sin(i * 7));
          path('M0 0Q-25 -141 5 -255Q1 -116 18 -2Z', i % 2 ? '#517f42' : '#7c9b3c', '#335749', 2);
          line('M3 -15Q-4 -98 0 -152', '#b6bc49', 3);
        });
      }
      for (let i = 0; i < 4; i++) {
        at((i - 2) * 24, 0, 1 - .13 * sin(i + 1.3), () => {
          c.rotate((i - 1.4) * .13);
          line('M0 0Q-11 -63 0 -244', '#345a47', 8);
          line('M0 0Q-11 -63 0 -244', '#b1a443', 4);
          box(-10, -231, 20, 67, '#854337', ink, 2.6, 10);
          line('M-5 -218V-188', '#de8248', 4);
        });
      }
      for (let i = 0; i < 9; i++) {
        at(-50 + i * 12, 13, 1, () => {
          c.rotate(.8 * sin(i));
          path('M-8 0Q-27 -59 3 -126Q-4 -68 16 -3Z', i % 3 ? '#41774f' : '#669041', '#295744', 2.4);
          line('M-1 -26Q-6 -54 -1 -87', '#b4be53', 2.5);
        });
      }
    });
  }

  function pad(x, y, size, blossom) {
    at(x, y, size, () => {
      oval(0, 12, 176, 49, '#163e5c71');
      oval(0, 8, 192, 60, null, '#9fe4d4');
      const leaf = 'M69 43C-148 78 -260 -26 -91 -44C111 -74 257 -4 91 38L18 17Z';
      path(leaf, wash(-33,45,'#a0cd52','#70a742','#417b42'), '#294a41', 4);
      line('M-139 2Q-60 -17 19 14M-92 35L5 14M104 -27L39 3M-19 -40L-5 0', '#50853d', 3);
      line('M-130 -20Q-92 -45 18 -42M-120 24Q-64 44 21 40', '#d4e47f', 4);
      oval(-117, 4, 13, 8, '#a4d897', '#36744e');
      oval(-120, 2, 4, 2, cream);
      if (blossom) {
        for (let i = 0; i < 7; i++) {
          at(0, -7, 1, () => {
            c.rotate((i - 3) * .46);
            path('M0 0Q-34 -27 0 -86Q34 -29 0 0Z', wash(-75, 0, '#fff8d8','#ffa5a1','#cc4b67'), '#985369', 2.6);
          });
        }
        oval(0, -21, 27, 15, gold, '#bb582f');
        path('M0 5Q-47 3 -66 -35Q-18 -36 0 -4Q19 -35 67 -39Q51 6 0 5Z', '#ff9c9a', '#ac4254', 3);
      }
    });
  }

  function post() {
    box(179, 73, 170, 574, '#885139', ink, 5, 6);
    box(192, 85, 149, 574, wash(86, 610, '#fff0bc', '#ffe6ac', '#efc885'), ink, 3);
    box(170, 61, 186, 33, '#c78244', ink, 4, 7);
    line('M180 68H347', '#ffce7a', 6);
    line('M180 87Q216 77 259 81T342 83', '#914533', 3);
    for (const x of [202, 325]) oval(x, 78, 6, 6, gold, ink);
    line('M202 100V620M332 101V620', '#d99d52', 3);
    // A tiny visitor on the cap. It sits clear of all six numbers.
    at(223, 56, 1, () => {
      oval(0, 0, 18, 5, ink);
      oval(0, -6, 14, 11, '#e75331', ink, -.18);
      oval(13, -5, 7, 7, ink);
      oval(16, -8, 1.8, 2, cream);
      for (const x of [-8, 2]) oval(x, -8, 3, 3, ink);
      line('M13 -9L17 -17M15 -8L23 -13', ink, 2);
    });
    c.font = 'bold 42px system-ui, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#372836';
    for (let i = 0; i <= 5; i++) {
      const y = heightOf(i);
      c.fillStyle = '#372836';
      c.fillText(String(i), 244, y);
      line('M281 ' + y + 'H339', '#372836', 8);
      if (i > 0) oval(264, y + 38, 47, 1.4, '#c486475a');
    }
  }

  function redClip(x, y) {
    at(x, y, 1, () => {
      path('M-16 0L16 -26H68Q88 -26 88 0Q88 26 68 26H16Z', '#cf392e', ink, 4.5);
      line('M-5 0L19 -19H66', '#ff9661', 4.5);
      line('M2 0H32', cream, 5);
      oval(57, 0, 17, 17, '#ffbc3e', ink);
      oval(57, 0, 9, 9, '#ffed9a', ink);
      line('M53 3L61 -4', '#a8552c', 3);
    });
  }

  function secondMark(y) {
    at(193, y, 1, () => {
      path('M20 0L-8 -17H-41L-57 -5V6L-40 17H-8Z', '#f9b633', ink, 4);
      path('M-58 -32L-27 0L-58 32L-89 0Z', gold, ink, 4);
      path('M-57 -22L-40 -2L-57 0L-79 0Z', cream);
      path('M-58 -15L-44 0L-58 15L-72 0Z', '#a85825', ink, 2);
      line('M-18 0H3', ink, 4);
    });
  }

  function hat(x, y, angle) {
    at(x, y, .99, () => {
      c.rotate(angle);
      // A cherry-red boater, a blue satin band, and a curled kingfisher plume.
      path('M-92 -10C-103 -32 86 -37 90 -11Q85 18 0 18Q-82 17 -92 -10Z', '#a93d33', ink, 4);
      path('M-58 -10L-46 -57C-38 -74 45 -74 50 -51L61 -10Q0 12 -58 -10Z',
        wash(-64, -3, '#ff9961', '#eb4933', '#b22c37'), ink, 4);
      path('M-54 -30Q-5 -13 56 -30L60 -10Q7 9 -58 -10Z', '#3673a3', ink, 3);
      line('M-49 -26Q4 -10 54 -26', '#8ac5d7', 3);
      line('M-37 -55Q-17 -64 19 -59', '#ffd298', 5);
      path('M45 -19Q44 -83 104 -88Q95 -68 81 -61L93 -62Q82 -42 65 -40L75 -36Q68 -26 45 -19Z',
        wash(-90, -26, '#65ddd0','#357aa6','#383f79'), ink, 3);
      line('M42 -16Q54 -49 88 -76', '#d5f7d9', 3);
      oval(42, -21, 13, 13, gold, ink);
      oval(40, -24, 6, 6, cream);
      path('M-94 -13Q-14 10 92 -14Q99 -8 89 0Q7 29 -84 5Q-99 2 -94 -13Z',
        '#fe6041', ink, 3.5);
      line('M-85 -7Q-20 10 59 -3', '#ffb561', 4);
    });
  }

  function frog(x, y, result, look, lift, later, puff) {
    const pleased = result === 'hat';
    const leaf = result === 'leaf';
    const startled = leaf || result === 'above';
    pad(x, y, .99, false);
    at(x - 107 - puff * 25, y - 113 - lift, 1 + .26 * puff, () => {
      const call = 'M0 -14Q-14 0 0 14M-15 -25Q-37 0 -15 25';
      line(call, ink, 11);
      line(call, '#fff7ac', 6);
    });
    at(x, y - 6 - lift, 1, () => {
      oval(0, 4, 101, 18, '#35673884');
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        path('M48 -48C82 -106 139 -66 90 -10Q108 -9 113 3Q111 17 90 12L46 2Z',
          wash(-58, 13, '#89c448', '#5c9e47', '#49854a'), ink, 4);
        line('M69 -17Q80 -39 91 -41M100 2L97 12', '#43643d', 3);
        oval(92, -57, 7, 3, '#cce177', null, .35);
        oval(100, -51, 3, 3, '#cce177');
        c.restore();
      }
      path('M-66 -68Q-61 -111 0 -103Q66 -114 67 -68Q90 11 0 14Q-83 14 -66 -68Z',
        '#8ac04b', ink, 4);
      oval(0, -30, 49, 40, '#fff3b3', '#64803a');
      line('M-30 -21Q0 -8 28 -21', '#f1c568', 3);
      for (const side of [-1, 1]) {
        at(49 * side, -47, 1, () => {
          c.scale(side, 1);
          c.rotate(pleased ? -1.88 : -.03 * look);
          path('M-13 -4Q-6 -17 6 -4L14 43Q21 58 5 56Q-4 69 -14 56C-22 66 -40 56 -23 40Z',
            '#9ecb50', ink, 3.5);
          line('M-13 46V55M0 45L5 55', '#588137', 3.2);
        });
      }
      at(0, -117, 1, () => {
        c.rotate(startled ? -.09 : pleased ? .04 : .035 * look);
        path('M-78 -15C-93 -72 -36 -94 -12 -52Q0 -55 13 -52C42 -98 96 -61 78 -12C142 80 -136 86 -78 -15Z',
          wash(-72, 60, '#b4da5b', '#8ec749', '#5baa5a'), ink, 4.5);
        path('M-76 20Q0 -2 76 20Q50 55 0 54Q-55 55 -76 20Z', '#fcf0aa');
        for (const dx of [-1, 0, 1]) oval(dx * 11, -34 + Math.abs(dx) * 7, 3.7, 6, '#72ab46', null, .38 * dx);
        for (const side of [-1, 1]) {
          at(47 * side, -34, 1, () => {
            if (pleased) {
              line('M-20 3Q0 -25 20 3', ink, 7);
            } else {
              oval(0, 0, 27, 29, '#fffcde', ink);
              const dx = later ? 8 : -9;
              const dy = startled ? -8 : look * 8;
              oval(dx, dy, startled ? 10 : 15, startled ? 13 : 18, '#312536');
              oval(dx + 5, dy - 7, 5, 6, '#fffde3');
              oval(dx - 5, dy + 7, 2.5, 2.5, '#b39675');
            }
          });
          if (puff > .12) {
            at(side * 84, 17, puff, () => {
              c.scale(side, 1);
              path('M-15 -18C31 -44 49 15 15 31Q-5 40 -26 20',
                wash(-22, 34, '#b9e55a', '#f6ea83', cream), ink, 4);
              line('M14 -15Q23 -11 23 -2', cream, 5);
            });
          }
          oval((65 + 15 * puff) * side, 8 + 5 * puff, 14, 7, '#f6a068');
          oval(10 * side, -2, 3.5, 4.4, '#385132', null, side * .5);
          oval(80 * side, -6, 4.1, 3.4, '#e4db64');
        }
        if (puff > .12) {
          oval(0, 25, 12 + 3 * puff, 8 + 10 * puff, '#762f39', ink);
          oval(0, 28 + 6 * puff, 9, 3 + 3 * puff, '#ff9180');
        } else if (pleased) {
          path('M-41 13Q0 24 41 13Q1 77 -41 13Z', '#763038', ink, 4);
          path('M-20 33Q0 24 20 33Q0 52 -20 33Z', '#ff9180');
        } else if (startled) {
          oval(0, 26, 14, 14, '#732f37', ink);
          oval(0, 32, 9, 6, '#f08a66');
        } else {
          line(later ? 'M-28 24Q0 9 28 24' : 'M-41 12Q-6 49 41 12M-44 16L-38 9M38 8L45 15', ink, 5);
        }
      });
    });
  }

  function dragonfly(x, y, t) {
    at(x, y, 1, () => {
      for (const side of [-1, 1]) {
        c.save();
        c.scale(side, .85 + .18 * sin(t * 13 * PI));
        oval(32, -14, 35, 13, '#ccffffde', '#345770', -.6);
        oval(28, 6, 28, 10, '#90e6edd9', '#345770', .2);
        line('M4 1L53 -28M7 3L44 9', '#fff9da', 2);
        c.restore();
      }
      line('M-3 11L-13 33M3 11L12 33', ink, 3);
      oval(0, 4, 10, 17, '#428cbf', ink);
      oval(0, -7, 18, 15, '#74dbe5', ink);
      for (const dx of [-8, 8]) {
        oval(dx, -10, 9, 11, '#fff9d7', ink);
        oval(dx, -7, 5, 6, ink);
        oval(dx + 2, -10, 1.8, 2, cream);
      }
      line('M-4 2Q1 6 5 2', ink, 2);
    });
  }

  function fish(x, y, t) {
    at(x + 13 * cos(PI * t * 2), y + 8 * sin(PI * t * 2), .91, () => {
      c.rotate(.24 + .09 * cos(t * 4 * PI));
      path('M29 0Q48 -21 69 -19Q60 -3 71 17Q45 18 29 4M-5 -18L4 -36L24 -15Z', '#ec5440', ink, 3);
      path('M-45 0Q-9 -53 38 0Q-4 57 -45 0Z', wash(-27, 25, '#ff6c41','#ffaa36','#ffe48a'), ink, 3);
      oval(-22, -4, 12, 13, '#fff6d7', ink);
      oval(-26, -7, 6, 7, ink);
      oval(-25, -10, 2.5, 2, cream);
      oval(-44, 0, 6, 7, '#cf482e', ink);
      path('M-3 3Q17 -3 22 14Q5 21 -3 3Z', '#ea5f32', ink, 2);
      line('M-5 -16Q-13 0 -2 14', '#884035', 2);
      for (const dx of [4, 13, 22]) oval(dx, -6, 2.5, 4, '#ffed9a');
    });
    for (let i = 0; i < 10; i++) {
      const by = y - 10 - (i * 21 + 46 * t) % 83;
      const bx = x - 56 - i * 12 + 8 * cos(i + t * 5);
      const r = 5 + i * 13 % 9;
      oval(bx, by, r, r, '#91fff155', '#e7fffa');
      oval(bx - r * .35, by - r * .42, 3, 2, '#fffccc', null, -.4);
    }
  }

  function fallenLeaf(x, y, p) {
    at(x, y, 1, () => {
      c.rotate(.13 + (1 - p) * PI);
      path('M-57 0Q-43 -39 17 -24L10 -14L54 -13Q25 38 -57 0Z',
        wash(-24,24,'#ffdc58','#e7852b','#c85c37'), ink, 3.5);
      line('M-69 7Q-10 0 34 -8M-30 1L-10 -18M-8 -2L12 10', '#8e452a', 3);
    });
  }

  function landscapeAt(level, later) {
    c = landscape;
    meadow(later);
    const edge = heightOf(level);
    water(edge, later);
    // Reed beds and the post stay rooted through both visits.
    reeds(968, 569, 1.58);
    reeds(880, 587, 1.05);
    reeds(25, 641, 1.31);
    pad(86, 591, .46, true);
    pad(897, 588, .62, true);
    if (edge < 470) pad(430, 599, .28, true);
    if (edge < 300) pad(773, 489, .3, false);
    post();
    c = display;
  }

  // The glints travel only in open water. A still point marks the exact surface.
  function reflection(y, pinned, progress) {
    const tip = pinned ? 438 : 359;
    const travel = Math.max(0, Math.min(1, (progress - .2) / .68));
    if (travel > 0 && travel < 1) {
      const x = 546 + (tip + 36 - 546) * travel;
      c.save();
      c.globalAlpha = sin(PI * travel);
      halo(x, y + 6, 36, '#fffba9');
      oval(x + 12, y, 40, 4, '#fffede');
      oval(x + 22, y + 9, 28, 2, gold);
      oval(x + 1, y + 16, 15, 2, cream);
      sparkle(x, y, 1);
      c.restore();
    }
    if (travel > .8) {
      at(tip, y, Math.min(1, 5 * (travel - .8)), () => {
        path('M0 0L32 -20L28 -6H65Q74 0 65 6H28L32 20Z', '#fffcd1', '#1a4553', 5);
        line('M17 0H60', '#f4ad36', 5);
      });
    }
  }

  let scene, previous, frame, started, called, destroyed = false;
  function draw(now) {
    const {level, clip, later, paired, result} = scene;
    const breeze = later && previous && !previous.later;
    const duration = result || breeze ? 940 : 320;
    if (reduced.matches) {
      started = -Infinity;
      if (called != null) called = -Infinity;
    }
    const t = Math.max(0, Math.min(1, (now - started) / duration));
    const call = called == null ? null : Math.max(0, Math.min(1, (now - called) / 920));
    const puff = call != null && call < .6 ? sin(PI * call / .6) : 0;
    const pulse = sin(PI * t);
    const edge = heightOf(level), mark = heightOf(clip);
    const padY = 552 - 43 * level + 9 * puff;
    const jump = pulse * (result === 'hat' ? 27 : 10);
    const frogX = 657;
    c.drawImage(background, 0, 0, 1000, 620);
    if (call != null) reflection(edge, mark === edge, call);
    frog(frogX, padY, result, Math.max(-1, Math.min(1, (mark - padY + 158) / 126)), jump, later, puff);
    const headY = padY - 194 - jump;
    const flying = result === 'hat' ? 1 - t : breeze ? t : later ? 1 : 0;
    const arc = sin(PI * flying);
    const hatX = frogX + 202 * flying;
    const hatY = headY + (350 - headY) * flying - 118 * arc;
    if (arc > .1) {
      at(hatX - 75, hatY - 17, .9, () => {
        line('M-113 -1Q-63 11 -15 -4M-75 19Q-43 24 0 14', '#fff7cf', 3.5);
      });
    }
    hat(hatX, hatY, -.07 + .34 * flying + .24 * sin(flying * 2 * PI));
    if (result === 'leaf') {
      fallenLeaf(frogX + 198 * (1 - t), headY + 16 - pulse * 81, t);
    }
    if (result === 'hat') {
      for (let i = 0; i < 7; i++) {
        const angle = i * .47;
        sparkle(frogX + 144 * cos(angle), padY - 100 - 166 * sin(angle), .56 + pulse * .56);
      }
    }
    if (later && paired) secondMark(edge);
    const stolen = result === 'above' ? pulse : 0;
    const clipX = 338 + 85 * stolen, clipY = mark - 29 * stolen;
    redClip(clipX, clipY);
    if (result === 'above') dragonfly(clipX + 54, clipY - 56, t);
    if (result === 'below') fish(480, mark + 32, t);
    if (t < 1 || (call != null && call < 1)) frame = requestAnimationFrame(draw);
  }

  function settle() {
    if (!scene || !reduced.matches) return;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  reduced.addEventListener('change', settle);
  return {
    show(next) {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      previous = scene;
      scene = {...next};
      if (!previous || previous.level !== next.level || previous.later !== next.later) {
        landscapeAt(next.level, next.later);
      }
      called = null;
      const now = performance.now();
      started = !previous && !scene.result ? -Infinity : now;
      draw(now);
    },
    croak() {
      if (!scene) return;
      // Keep the original clock running for any reaction already in progress.
      cancelAnimationFrame(frame);
      called = performance.now();
      draw(called);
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
