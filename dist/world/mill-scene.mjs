import {crossing} from './mill-core.mjs';

// The ruler lives immediately below this picture. One space is 110 units on both.
const zero = 220, space = 110, road = 345, parked = 110, axle = 56;
const ink = '#593732', cream = '#fff0c3', gold = '#ffcf5b';
const {sin, cos, PI} = Math;

export function createMillScene(canvas) {
  canvas.width = 2000;
  canvas.height = 1120;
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

  function wheel(x, y, size, rotation, spokes) {
    at(x, y, size / 30, () => {
      c.rotate(rotation);
      for (let i = 0; i < spokes; i++) {
        c.rotate(PI * 2 / spokes);
        path('M-3 0L-2 -28H2L3 0Z', '#c97d42', ink, 1.8);
        line('M-1 -7V-22', '#f8bb70', 1);
      }
      const rim = 'M-26 0a26 26 0 1 0 52 0a26 26 0 1 0 -52 0';
      line(rim, ink, 10);
      line(rim, '#a45b38', 5);
      line(rim, '#efaa5c', 2.5);
      oval(0, 0, 8, 8, '#b86737', ink);
      oval(0, 0, 4.5, 4.5, gold, ink);
      oval(-1, -2, 1.6, 1.2, cream);
    });
  }

  function mill() {
    // Stucco, blue doors and curved clay tiles echo the mill on the path.
    path('M0 191V98L62 39L148 67L193 98V190Z', '#c9935d', '#735047', 3);
    path('M0 190V96L62 32L122 96V190Z', wash(51, 193, '#ffedb6', '#f5c381'), '#735047', 3);
    path('M0 101H122V110H0ZM6 102V190H13V102ZM106 102V190H114V102Z', '#a3653a', ink);
    path('M140 55V14H161V64ZM136 18V9H166V18Z', '#c87651', ink, 2);
    path('M-12 111L62 24L160 32L212 112L128 119L62 44L-7 116Z', '#ad4a36', ink, 3);
    for (let i = 0; i < 5; i++) {
      at(66 + i * 13, 25 + i * 16.5, 1 - i * .031, () => {
        for (let j = 0; j < 6; j++) {
          at(j * 15, j, 1, () => {
            path('M0 0L15 1L26 18Q22 23 14 19Z', '#d56941', '#92392c');
            line('M5 4L14 15', '#f69a53', 3.4);
          });
        }
      });
    }
    line('M-9 112L62 32L130 116L211 111', ink, 10);
    line('M-9 111L62 31L130 115L211 110', '#dea45b', 5);
    oval(62, 76, 16, 16, '#82513a', ink);
    oval(62, 76, 12, 12, gold, ink);
    line('M62 62V90M49 76H75', ink, 3);
    path('M23 190V146C23 109 76 109 76 146V190Z', '#9e6045', ink, 3);
    path('M30 190V147C30 118 69 118 69 147V190Z', wash(125, 190, '#5597b5', '#326484'), ink);
    line('M40 134V187M50 130V187M60 134V187', '#2c5671', 2);
    oval(62, 162, 3, 4, gold, ink);
    path('M84 127H101V156H84Z', '#ffd26d', ink, 2);
    for (let i = 0; i < 3; i++) {
      oval(93 + i * 8, 158, 11, 6, i % 2 ? '#67854d' : '#8f9c40');
      oval(91 + i * 7, 153, 3, 3, '#ff8090');
    }
    path('M-8 187H134V197H-8Z', '#c09872', ink, 2);
    oval(177, 155, 53, 56, '#633f32');
  }

  function paddles(now) {
    // The lower paddles travel with the brook. Each one lifts a little
    // spray as it emerges on the left. Keep the spray behind the wagon.
    const step = reduced.matches ? 0 : now / 780;
    const angle = (.26 + step) * PI / 6;
    at(437, 147, .96, () => {
      c.save();
      c.beginPath();
      c.rect(-65, -65, 130, 117);
      c.clip();
      at(0, 0, 1, () => {
        c.rotate(angle);
        for (let i = 0; i < 12; i++) {
          c.rotate(PI / 6);
          path('M-9 -51L-8 -59H7L10 -51Z', '#b76235', ink, 2);
          line('M-6 -57H6', '#efac62', 2);
        }
      });
      wheel(0, 0, 54, angle, 12);
      c.restore();
      path('M-44 53Q-36 44 -28 48Q-24 39 -16 48Q-10 45 1 49Q12 42 20 49Q27 44 36 53Q-10 58 -44 53Z', '#e6fff1');
      for (let i = 0; i < 6; i++) {
        const p = (step + i * .16) % 1;
        const x = -27 - (14 + i * 4) * p;
        const y = 51 - (12 + 6 * (i % 3)) * 4 * p * (1 - p);
        oval(x, y, 1.7 + i % 2, 3.6, '#b0f5ef', '#f7ffec', 1.2 - 2.4 * p);
      }
      const wave = (step % 1) * 8;
      line('M' + (-19 - wave) + ' 58h21m7 0h6', '#faffef', 2.6);
    });
  }

  function tree(x, y, size, fruit) {
    at(x, y, size, () => {
      path('M-10 1Q-2 -29 -9 -55L-25 -86L-3 -66L5 -109L8 -52L28 -72L9 -43Q5 -18 13 1Z', '#865b45', '#5e463d', 2);
      for (const [dx, dy, r] of [[-20,-89,32],[23,-80,28],[6,-116,31],[-30,-112,21],[31,-106,22]]) {
        oval(dx, dy, r, r, '#488366');
        oval(dx - 2, dy - 8, r * .93, r * .84, '#70a452');
        oval(dx - 6, dy - 15, r * .66, r * .5, '#95bd52');
        for (let j = 0; j < 6; j++) {
          oval(dx + 16 * sin(j * 2), dy - 17 + 9 * cos(j * 2), 4, 2, '#d1d963', null, j);
        }
      }
      if (fruit) {
        for (const [dx, dy] of [[-26,-85],[27,-70],[3,-93],[-10,-126],[21,-110],[-39,-109]]) {
          oval(dx, dy, 6, 6, '#de4932', '#994634');
          oval(dx - 2, dy - 2, 2, 1.6, '#ffb259');
          oval(dx + 3, dy - 7, 4, 2, '#355c48', null, -.4);
        }
      }
    });
  }

  function valley(cargo) {
    c.fillStyle = wash(0, 185, '#83cadc', '#fff1bc');
    c.fillRect(0, 0, 1000, 230);
    halo(650, 57, 217, '#fff5b98c');
    for (const [x,y,s] of [[101,72,1.3],[498,58,.6],[723,70,1.1],[950,90,1.5]]) {
      at(x,y,s, () => {
        path('M-84 0Q-65 -7 -51 -5Q-43 -21 -26 -18C-18 -58 30 -45 35 -18Q55 -20 64 -5L92 1Q16 8 -84 0', '#fff9dd');
        line('M-34 10L44 9M51 9H61', '#fff9dd', 2);
      });
    }
    path('M0 125Q110 50 277 143Q411 9 590 119Q746 46 860 121L1000 58V230H0Z', '#81b7a4');
    path('M0 164Q140 57 352 171Q475 110 581 136Q852 31 1000 170V230H0Z', '#76a77b');
    path('M0 159Q145 103 379 176Q572 92 764 171Q863 109 1000 129V240H0Z', '#b7c866');
    for (let i = 0; i < 9; i++) {
      const x = 575 + i * 12;
      oval(x, 150 + 8 * cos(i), 11, 22 + 15 * sin(i * .8), i % 2 ? '#528362' : '#699653');
    }
    path('M0 198Q163 134 416 193Q703 123 1000 189V360H0Z', wash(161, 358, '#d8dd69', '#80b355'));
    for (const x of [112,196,244,482,521,702,765,987]) tree(x, 195, .5 + .13 * sin(x), false);
    at(267, -2, .96, mill);
    // Clumps of trees frame the two ends of the road.
    tree(38, 201, 1.73, cargo === 'apples');
    tree(831, 217, 1.1, cargo === 'apples');
    tree(997, 200, 1.94, cargo === 'apples');
    for (let i = 0; i < 138; i++) {
      const x = (i * 139) % 1000, y = 195 + i * 31 % 85;
      oval(x, y, 3 + i % 9, 1.8, i % 3 ? '#fff39973' : '#4784565e');
    }
    for (let i = 0; i < 3; i++) {
      at(536 + i * 26, 46 + 8 * sin(i * 2.9 + 2), .8 - i * .11, () => {
        line('M-12 -4Q-5 -5 0 2Q3 -6 12 -7', '#4a6869', 3);
      });
    }
  }

  function flower(x, y, size, colour) {
    at(x, y, size, () => {
      line('M0 0Q3 -14 -3 -30', '#386652', 3);
      oval(-5, -12, 8, 3.6, '#82a645', '#386652', .4);
      oval(6, -8, 8, 3.8, '#a5c840', '#386652', -.6);
      for (let i = 0; i < 5; i++) {
        oval(-3 + 5 * cos(i * 1.257), -30 + 5 * sin(i * 1.257), 4.5, 4.5, colour);
      }
      oval(-3, -30, 4, 4, '#ffb636', '#ac692b');
    });
  }

  function bank(x, direction, width, cargo) {
    c.save();
    c.translate(x, 0);
    c.scale(direction, 1);
    c.beginPath();
    c.rect(0, 0, width, 560);
    c.clip();
    // Keep an uninterrupted wall under each landing, down to the measuring stick.
    c.fillStyle = '#615152';
    c.fillRect(0, road, width, 215);
    for (let row = 0; row < 4; row++) {
      for (let i = 0, step = 0; step < width; i++) {
        const w = 61 + (i * 79 + row * 41) % 52;
        const y = 346 + row * 53;
        c.beginPath();
        c.roundRect(step + 2, y, w - 4, 49, 10);
        c.fillStyle = wash(y, y + 50, '#e7c286', '#ba8a61', '#956857');
        c.fill();
        c.fillStyle = (row + i) % 3 ? '#74575732' : '#f7d28a3b';
        c.fill();
        oval(step + w * .35, y + 15, w * .22, 2.4, '#ffe3b255');
        step += w;
      }
    }
    // A few hardy plants growing down and out between the stones.
    const green = wash(338, 525, '#689548', '#316852');
    for (let i = 0; i < width; i += 10) {
      const h = 20 + 57 * (1 + cos(i * .033)) * Math.min(1, i * .01);
      oval(i + 12, 356 + h * .5, 11, h * .64, green);
      for (let j = 0; j < h; j += 16) {
        oval(i + 13, 372 + j, 8, 4, j % 3 ? '#739b42' : '#91ae46', null, sin(j + i));
      }
    }
    c.fillStyle = wash(285, 366, '#b8ce5d', '#71943a');
    c.fillRect(0, 282, width, 86);
    c.fillStyle = wash(308, 348, '#eec679', '#ffe3a2', '#d09856');
    c.fillRect(0, 312, width, 38);
    for (let i = 0; i < width; i += 7) {
      oval(i + 6, 311 + 3 * sin(i), 7, 4, '#f1cb7c');
      oval(i + 6, 354 + 4 * cos(i), 5, 3, '#b4cb50');
      if (i % 5 === 0) oval(i + 9, 326 + 9 * cos(i), 8, 2, '#d8a25d');
    }
    for (let i = 26; i < width; i += 12) {
      if (i % 5 === 0) flower(i, 304, .67, i % 3 ? cream : '#f67b68');
      oval(i, 304, 7, 3, '#699644', null, sin(i));
    }
    // Vines and flower clusters grow only at the sides.
    for (let i = 0; i < 28; i++) {
      const px = width - 95 + 77 * sin(i * 23);
      const py = 570 - (px - width + 200) * .24 + 14 * sin(i);
      oval(px, py + 22, 60, 38, ['#456f47','#548547','#698f37'][i % 3]);
    }
    for (let i = 0; i < 16; i++) {
      const px = width - 177 + 11 * i, py = 542 + 11 * sin(i * 13);
      oval(px, py + 9, 19, 9, i % 3 ? '#84ad45' : '#a9be48', null, cos(i));
      if (i % 3 === 0) flower(px, py + 17, .84 + .34 * cos(i), i % 2 ? cream : '#ff8270');
    }
    if (cargo === 'flour') {
      for (let j = 0; j < 7; j++) {
        at(width - 8 - j * 9, 560, 1.1 + .4 * cos(j), () => {
          c.rotate(-.03 * j);
          line('M0 0Q2 -37 0 -90', '#bd7934', 3);
          for (let k = 0; k < 5; k++) {
            for (const side of [-1, 1]) {
              oval(side * 4, -61 - k * 7, 7, 3.5, '#ffcc57', '#ba7836', side);
            }
          }
        });
      }
    }
    c.restore();
  }

  function brook(lip, cargo) {
    c.save();
    const water = new Path2D('M408 196C475 224 220 209 220 302V560H' + lip
      + 'V302C' + lip + ' 249 576 213 452 196Z');
    paint(water, wash(196, 560, '#acedd2', '#3bafbb', '#277da0', '#35b6b4'), '#458e7b', 6);
    c.clip(water);
    for (let i = 0; i < 170; i++) {
      const x = 220 + i * 177 % 457, y = 198 + i * 97 % 362;
      const scale = (y - 155) / 405;
      oval(x, y, 4 + 30 * scale * sin(i) ** 2, 1 + 2 * scale, i % 4 ? '#e9ffc443' : '#1266824f');
    }
    for (let i = 0; i < 3; i++) {
      at(403 + i * 11, 192, .5, () => {
        path('M0 0Q28 -6 50 16Q28 6 0 12Z', '#f8fff0');
      });
    }
    c.restore();
    bank(zero, -1, zero, cargo);
    bank(lip, 1, 1000 - lip, cargo);
    for (const x of [zero, lip]) {
      const sign = x === zero ? -1 : 1;
      at(x, 0, 1, () => {
        c.scale(sign, 1);
        path('M0 309H22V560H0Z', '#7d4e3a', ink, 3);
        path('M0 311H13V560H0Z', '#ffcf57');
        line('M1 314V560', '#fffcc7', 4);
        path('M-2 314L11 290L25 314Z', gold, ink, 3);
        line('M10 299L5 309', '#fffccc', 3);
      });
    }
    // Open water remains divided into precisely the same intervals as the plank.
    for (let x = zero; x < lip; x += space) {
      at(x, road, 1, () => {
        path('M5 0H105V43H5Z', '#a2f0ec80', '#e2fff5', 3);
        line('M33 24q10 9 22 0q10 9 22 0', '#d5fcfb', 3.5);
        if (x > zero) {
          c.setLineDash([10, 12]);
          line('M0 56V560', '#cff9edc9', 4);
        }
      });
    }
  }

  function bridge(length, span, hint, lit) {
    for (let i = 0; i < length; i++) {
      at(zero + i * space, road, 1, () => {
        const extra = i >= span;
        const timber = extra ? wash(0, 43, '#fff3b0', '#ffda69', '#de9833')
          : wash(0, 43, '#ffe99c', '#e99c48', '#c47436');
        path('M0 0H110V43H0Z', timber, ink, 4);
        line('M4 4H106', '#fff3b5', 5);
        line('M4 37Q24 33 58 36T106 34M3 12Q42 17 68 12T106 14', '#ab5f314e', 3);
        if (extra) line('M36 12L55 21L74 12M36 23L55 32L74 23', '#9e5228', 4);
        else {
          line('M27 26Q47 22 79 26', '#ab5f314e', 3);
          oval(48 + i % 2 * 15, 19, 10, 3, '#b162384f');
        }
        if (i === lit) {
          path('M5 5H105V38H5Z', '#fff8c745', '#fffdd4', 6);
          line('M9 41H101', '#fffdae', 4);
        }
        for (const x of [13, 97]) {
          oval(x, 22, 5.5, 5.5, '#683e33');
          oval(x, 21, 3, 3, '#ffdd77');
        }
      });
    }
    if (length >= span) {
      // Keep the far bank aligned with the ruler through a long overhang.
      at(zero + span * space, road, 1, () => {
        line('M0 0V44', ink, 6);
        line('M0 0V44', '#ffef94', 3);
        oval(0, 39, 6, 6, gold, ink);
        oval(-1, 37, 2, 2, '#fffac5');
      });
    }
    if (hint) {
      for (let i = 0; i < span; i++) {
        at(zero + i * space, road, 1, () => {
          path('M7 2H103V215H7Z', '#ffea6e40', '#fff294', 5);
          path('M7 47H103V77L55 98L7 77Z', '#ffe377', ink, 2);
          line('M24 66H86M33 57L24 66L33 75M77 57L86 66L77 75', '#75462d', 4);
        });
      }
    }
  }

  function postbox(cargo) {
    if (cargo === 'parcels') {
      path('M784 254V154H798V254Z', '#c6783f', ink, 3);
      path('M747 191V151Q747 130 769 130H811Q829 132 829 153V191Z', '#c14b37', ink, 3);
      path('M747 191V151Q747 130 766 130Q786 130 786 152V191Z', '#fc7555', ink, 3);
      line('M755 152H777', ink, 5);
      line('M808 165V115H828', ink, 6);
      path('M807 108H839V126H807Z', gold, ink, 3);
    }
  }

  function welcome(x) {
    // The baker hops along the fence to watch the cart use the longest runway.
    const hop = Math.max(0, Math.min(1, (x - 765) / 104));
    at(925 - 183 * hop, 202 - 42 * Math.abs(sin(2 * PI * hop)), .91, () => {
      for (const s of [-1, 1]) {
        oval(23 * s, -54, 15, 49, '#fff0ca', ink, .22 * s);
        oval(23 * s, -57, 7, 34, '#f6a592', null, .22 * s);
      }
      path('M-37 93Q-43 20 -7 21Q34 19 39 93Z', '#548eb2', ink, 3);
      path('M-28 50Q-9 57 15 50L25 88H-36Z', '#fbe2b2', ink, 2);
      oval(29, 61, 12, 23, '#fff2cc', ink, -.44);
      oval(-44, 40, 13, 25, '#fff2cc', ink, -.66);
      path('M-46 0C-43 -54 42 -59 45 0C55 56 -52 56 -46 0Z', '#fff1cc', ink, 3.5);
      for (const s of [-1, 1]) {
        at(-7 + 20 * s, -1, 1, () => {
          line('M-6 2Q0 -11 6 1', ink, 4);
          oval(s * 8, 12, 7.5, 4.5, '#fc9c79');
        });
      }
      path('M-14 6Q-7 2 0 6Q-6 19 -14 6', '#aa5345');
      line('M-16 14Q-11 19 -7 12Q-2 19 2 14', ink, 2.5);
      path('M-30 38Q-6 45 20 37L10 53L-15 52Z', '#e45a3e', ink, 2);
    });
    for (const y of [242, 270]) {
      path('M743 ' + y + 'h263v15H743Z', '#c58349', ink, 3);
      line('M745 ' + (y + 3) + 'h260', '#ffcf7b', 3);
    }
    for (const x of [758, 849, 973]) {
      at(x, 230, 1, () => {
        path('M-10 62V0L0 -9L10 0V62Z', '#dc9e5b', ink, 3);
        line('M-5 4V55', '#ffe098', 3);
        for (const y of [18, 49]) oval(0, y, 3, 3, ink);
      });
    }
    for (let i = 0; i < 13; i++) flower(728 + i * 22, 297, .8 + .3 * sin(i), i % 3 ? cream : '#ff7971');
  }

  function loadCart(cargo) {
    if (cargo === 'flour') {
      for (const [x, y, s] of [[-22,-73,1],[41,-72,.84],[-58,-68,.68]]) {
        at(x, y, s, () => {
          path('M-10 -60L-22 -81L-4 -79L5 -87L16 -82L9 -60Q46 -28 36 8Q20 21 -34 11Q-49 -19 -10 -60Z',
            wash(-65, 12, '#fff2bd', '#efd198', '#daa166'), ink, 3);
          line('M-14 -61L12 -64M-12 -56L15 -60', '#a35a39', 4);
          line('M-12 -48Q-29 -26 -27 -12', cream, 5);
          line('M0 1V-35', '#9e663b', 2.5);
          for (let i = 0; i < 3; i++) {
            for (const side of [-1, 1]) oval(6 * side, -13 - 8 * i, 7, 3, '#ab6834', null, -side * .85);
          }
        });
      }
    } else if (cargo === 'parcels') {
      for (const [x, y, w, h, colour] of [[-73,-112,74,49,'#e09152'],[-3,-124,73,54,'#73b69c'],[-58,-151,67,39,'#f4bc5c']]) {
        at(x, y, 1, () => {
          c.fillStyle = colour;
          c.fillRect(0, 0, w, h);
          c.strokeStyle = ink;
          c.lineWidth = 3;
          c.strokeRect(0, 0, w, h);
          line('M3 3h' + (w - 6), '#fff9c991', 4);
          line('M' + w / 2 + ' 0v' + h + ' M1 19h' + (w - 2), cream, 6);
          at(w / 2, 0, 1, () => {
            path('M0 0C-37 2 -12 -26 0 0C22 -26 27 4 0 0Z', cream, ink, 2);
          });
        });
      }
    } else {
      for (let i = 0; i < 12; i++) {
        at(-56 + i % 4 * 38 + 3 * sin(i), -128 + Math.floor(i / 4) * 24 + 7 * cos(i), 1, () => {
          line('M0 -9Q-2 -20 5 -25', ink, 4);
          oval(10, -17, 10, 4.5, '#8bae39', '#43663e', -.4);
          path('M0 -13C-24 -25 -27 17 0 20C21 20 28 -23 0 -13Z',
            wash(-15, 16, '#ff9550', '#ef4930', '#b73435'), ink, 2.6);
          oval(-9, -5, 4, 6, '#ffcd78', null, .35);
        });
      }
    }
  }

  function cat(splash, smile, sway) {
    const orange = wash(-67, 43, '#ffa33d', '#eb6f25');
    const stripe = '#af491f';
    // A white-tipped tail keeps its balance as the wagon tips.
    at(-45, 23, 1, () => {
      c.rotate(sway * .17);
      const tail = 'M3 0C-33 5 -50 -23 -45 -43C-41 -59 -23 -55 -24 -44';
      line(tail, ink, 23);
      line(tail, '#f18229', 16);
      line('M-20 3L-13 -10M-38 -8L-26 -16M-50 -26L-36 -30', stripe, 5);
      line('M-45 -44C-41 -59 -23 -55 -24 -44', cream, 16);
    });
    path('M-6 -22C-69 -42 -88 39 -45 40H23Q41 21 24 -13Z', orange, ink, 4);
    path('M-25 4Q-30 42 -1 39H21Q39 17 23 0Z', cream);
    path('M-44 -14L-41 5L-54 -6M-62 4L-46 14L-64 16', stripe);
    for (const x of [-44, -12, 20]) oval(x, 35, 13, 8, cream, ink);
    at(5, -23 - (splash ? 7 : 0), 1, () => {
      c.rotate(sway * .09);
      path('M-44 -8L-46 -51Q-45 -61 -36 -57L-14 -39Q2 -44 20 -39L42 -57Q48 -60 49 -50L46 -9C64 53 -61 52 -44 -8Z', orange, ink, 4);
      path('M-38 -45L-21 -32L-36 -20ZM42 -45L28 -32L40 -21Z', '#ffaf93', '#c75832', 2);
      path('M-14 -38Q-10 -18 -4 -20L-5 -39M1 -40Q3 -8 10 -20L13 -39M17 -38L17 -20L27 -40M-45 -5L-27 2L-45 5M47 -6L37 -1L47 3', stripe);
      path('M-37 10Q-10 8 7 -6Q21 7 45 8Q43 31 7 34Q-30 35 -37 10Z', '#fff2d1');
      for (const s of [-1, 1]) {
        at(7 + 22 * s, -5, 1, () => {
          if (smile) line('M-7 0Q0 -12 7 0', ink, 5);
          else {
            if (splash) oval(0, 0, 11, 13, '#fffbe2', ink);
            oval(2, 1, 6, 8, '#3b2928');
            oval(4, -2, 2, 2.5, '#fff8dc');
          }
          oval(2 * s, 12, 7, 3, '#fb9475');
          c.scale(s, 1);
          line('M9 16L30 13M10 21L27 25', ink, 2.5);
        });
      }
      path('M1 5Q7 2 13 5Q7 17 1 5Z', '#a5463a', ink);
      if (splash) oval(7, 20, 5, 6, ink);
      else line('M-4 14Q2 22 7 11Q13 21 18 14', ink, 2.8);
    });
    if (smile || splash) {
      oval(41, 20, 11, 21, '#f38532', ink, .61);
      oval(52, 6, 12, 11, cream, ink);
      oval(53, 6, 5, 4, '#e58b79');
    }
  }

  function cart(x, cargo, tilt, bounce, surprised, happy, sway) {
    at(x - axle, road - 29, 1, () => {
      c.rotate(tilt);
      c.translate(axle, 0);
      at(0, -bounce, 1, () => {
        loadCart(cargo);
        at(23, -158, 1, () => {
          c.rotate(-tilt * .76);
          cat(surprised, happy, sway);
        });
        path('M-83 -72H83L72 -2H-72Z', wash(-70, 0, '#e58342', '#b4462c'), ink, 4);
        line('M-74 -45H77M-71 -22H73', '#863925', 4);
        line('M-73 -41H74M-70 -18H70', '#f19e56', 3);
        path('M-86 -77H87V-65H-86ZM-73 -64L-62 -65L-56 -5H-66ZM73 -64L62 -65L56 -5H66Z', '#ffcb67', ink, 3.5);
        path('M-86 -9H86V2H-86Z', '#83432d', ink, 3);
        for (const dx of [-66, 66]) oval(dx, -55, 3, 3, ink);
      });
      for (const dx of [-axle, axle]) wheel(dx, 0, 29, (x - parked) / 29 - tilt, 8);
    });
  }

  function splash(end, t) {
    const pop = Math.min(1, t / .28);
    const jump = Math.sin(PI * Math.min(1, t / .73));
    const r = 1 - Math.min(1, t / 1.16);
    at(end + 32, 389, 1, () => {
      halo(12, 4, 81, '#a3fffb99');
      for (const d of [0, 1, 2]) {
        const w = (d + 1) * 22 + 11 * (1 - r);
        oval(6, 19, w, w * .26, null, '#cef8ed');
      }
      at(0, 0, .65 + .35 * pop, () => {
        c.scale(1, .63 + 1.1 * jump);
        path('M-39 24Q-37 5 -61 -13C-49 -17 -35 -9 -29 -5Q-33 -24 -48 -32Q-20 -37 -10 -6Q11 -10 28 -43Q39 -29 29 -11Q49 -38 71 -31Q47 -6 47 5L72 1Q63 27 22 31Z',
          wash(-19, 25, '#fbfff4', '#7be3ef', '#2397c1'), '#edffff', 5);
        line('M-28 12Q-8 27 33 15M-45 31Q-16 42 21 38', '#fafff2', 5);
      });
      for (let i = 0; i < 15; i++) {
        const sign = i % 2 ? 1 : -1;
        const x = sign * (31 + (i * 31 % 84) * (.35 + .65 * pop));
        const y = (42 + i * 53 % 103) * (.27 + .78 * jump);
        oval(x, -y, 3 + i % 3, 5 + i % 6, '#86ebff', '#f9ffff', sign * .46);
      }
    });
    // The fish leaps up to meet the kitten. Hold their surprised faces at rest.
    at(end + 98 + pop * 126, 390 - pop * 118 - jump * 70, pop, () => {
      c.rotate(.19 + .34 * jump);
      path('M24 0Q55 -30 62 -25Q54 -3 65 17Q46 20 24 5M-9 -21Q-10 -41 24 -30L13 -12Z', '#ef6942', ink, 3);
      path('M-45 -2Q-16 -53 36 -1Q-2 54 -45 5Z', wash(-24, 24, '#ff8151', '#ffb230', '#ffeb96'), ink, 4);
      path('M-1 5Q9 3 21 13Q5 30 -1 5Z', '#e56636', ink, 2);
      oval(-21, -5, 10, 11, '#fff6d5', ink);
      oval(-24, -6, 5.5, 7, ink);
      oval(-26, -9, 2, 2, cream);
      line('M-45 2Q-36 11 -28 6M-6 -11Q-12 -1 -7 9', ink, 2.5);
      for (const x of [3, 13, 23]) oval(x, -5, 3, 4, '#ffe280');
      oval(-60, -13, 6, 6, '#c2f3eda1', '#fff9d5');
      oval(-75, -22, 3, 3, '#c2f3eda1', '#fff9d5');
    });
  }

  function arrival(x, t) {
    const p = Math.min(1, t / .78);
    for (let i = 0; i < 10; i++) {
      at(x - 18 + (90 + p * 68) * cos(i * 2.4), 160 + 52 * sin(i) - 88 * p + 36 * p * p,
        (.4 + .75 * sin(PI * p)) * (1 + .32 * sin(i)), () => {
          if (i % 2) {
            c.rotate(i + p * PI);
            path('M-13 0Q-6 -15 13 0Q5 15 -13 0Z', '#99bd4b', '#578154', 2);
          } else {
            path('M-12 0Q-2 -2 0 -17Q3 -3 12 0Q3 2 0 17Q-2 2 -12 0Z', '#ffdd55', '#fffceb', 2);
          }
        });
    }
    at(x + 38, 65 - 23 * p, .8 + .33 * sin(PI * p), () => {
      path('M0 -5C14 -35 48 -8 0 23C-50 -9 -10 -30 0 -5Z', '#f15d4a', ink, 3);
      oval(-10, -8, 4, 3, '#ffc59c');
    });
  }

  let scene, frame, started, lastTurn, destroyed = false;

  // While parked, repaint just the wheel and spray at about 24 fps.
  function idle(now) {
    if (document.hidden || reduced.matches) return;
    if (now - lastTurn >= 40) {
      c.drawImage(background, 734, 158, 280, 280, 367, 79, 140, 140);
      paddles(now);
      lastTurn = now;
    }
    frame = requestAnimationFrame(idle);
  }

  function draw(now) {
    const {span, length, cargo, result, hint, end, from, travel} = scene;
    const t = Math.max(0, (now - started) / 1000);
    c.drawImage(background, 0, 0, 1000, 560);
    paddles(now);
    // During a push the leading wheel can sit on the very last edge.
    // Once it rolls off the plank there is no wood under it to light up.
    const front = parked + from + axle;
    const lit = !result && front <= end ? Math.min(length - 1, Math.floor((front - zero) / space)) : -1;
    bridge(length, span, hint, lit);

    // Roll only the distance still to go. A short roll continues just
    // past the supported position before pivoting around the rear wheel.
    const short = result === 'short';
    const remaining = travel - from;
    const duration = (short ? .25 + length * .08 : .78 + length * .13) * Math.sqrt(remaining / travel);
    const p = !result ? 0 : duration ? Math.min(1, t / duration) : 1;
    const x = parked + from + remaining * (short ? p * p : p * p * (3 - 2 * p));
    const tip = short ? Math.min(1, Math.max(0, (t - duration) / .18)) : 0;
    const after = t - duration - (short ? .15 : 0);
    const tilt = tip * .62 + (short && after > 0 ? .08 * sin(Math.min(1, after / .36) * PI * 2) : 0);
    const bounce = 5 * sin(p * PI) * Math.abs(sin(x * PI / 55));
    const sway = sin(p * PI * 7) + (result && after > 0 ? sin(Math.min(1, after / .73) * PI * 2) : 0);
    welcome(x);
    oval(x, road - 1, 81, 6, '#4e302854');
    cart(x, cargo, tilt, bounce, tip > 0, !short && p === 1, sway);
    if (result && after > 0) {
      if (short) splash(end, after);
      else arrival(x, after);
    }
    if (document.hidden || reduced.matches) return;
    if (result && after < 1.16) frame = requestAnimationFrame(draw);
    if (!result && !hint && !from) {
      lastTurn = now;
      frame = requestAnimationFrame(idle);
    }
  }

  function refresh() {
    cancelAnimationFrame(frame);
    if (!scene || document.hidden) return;
    if (reduced.matches) started = -Infinity;
    draw(performance.now());
  }
  reduced.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
  return {
    show(next) {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      if (!scene || scene.span !== next.span || scene.cargo !== next.cargo) {
        c = landscape;
        valley(next.cargo);
        brook(zero + next.span * space, next.cargo);
        postbox(next.cargo);
        c = display;
      }
      const end = zero + next.length * space;
      const short = crossing(next.span, next.length) === 'short';
      const travel = end - parked + (short ? -8 : 99);
      const limit = short ? end - parked - axle : travel;
      const from = next.result ? Math.max(0, Math.min(next.from ?? 0, limit)) : 0;
      scene = {...next, end, travel, limit, from};
      const now = performance.now();
      started = reduced.matches ? -Infinity : now;
      draw(now);
    },
    preview(dx) {
      if (!scene || scene.result || scene.hint) return 0;
      const offset = Math.max(0, Math.min(dx, scene.limit));
      if (scene.from !== offset) {
        scene.from = offset;
        refresh();
      }
      return offset;
    },
    destroy() {
      destroyed = true;
      scene = null;
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', refresh);
      document.removeEventListener('visibilitychange', refresh);
      background.width = 0;
    }
  };
}
