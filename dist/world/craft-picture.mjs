// A small picture beside the craft controls. All coordinates are in the
// caption's 520 x 240 space. The same triangle and lantern travel on the map.
const ink = '#543129', cream = '#fff5c7', gold = '#ffda6a';
const papers = ['#db594f', '#3b77b6', '#429365'];
const {sin, cos, PI} = Math;

export function paintCraft(c, view, t) {
  const {phase, color, stamp} = view;
  const flag = ['cloth', 'trim', 'fly', 'raised'].includes(phase);
  const done = phase === 'lit' || phase === 'raised';
  const bench = ['paper', 'cloth', 'candle', 'trim'].includes(phase);
  const p = 1 - (1 - t) ** 3;
  const bounce = sin(PI * t);
  c.save();
  c.lineJoin = c.lineCap = 'round';

  function at(x, y, size, angle, draw) {
    c.save();
    c.translate(x,y);
    c.scale(size,size);
    c.rotate(angle);
    draw();
    c.restore();
  }
  function wash(y, end, ...colours) {
    const g = c.createLinearGradient(0,y,0,end);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function light(x, y, radius, colour) {
    const g = c.createRadialGradient(x,y,0,x,y,radius);
    g.addColorStop(0,colour);
    g.addColorStop(1,colour.slice(0,7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius,y - radius,radius * 2,radius * 2);
  }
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
  function path(d, fill, stroke, width = 3) {
    paint(new Path2D(d),fill,stroke,width);
  }
  function line(d, stroke = ink, width = 3) {
    path(d,null,stroke,width);
  }
  function oval(x, y, rx, ry, fill, stroke, width = 2) {
    const shape = new Path2D();
    shape.ellipse(x,y,rx,ry,0,0,2 * PI);
    paint(shape,fill,stroke,width);
  }
  function box(x, y, w, h, r, fill, stroke, width = 3) {
    const shape = new Path2D();
    shape.roundRect(x,y,w,h,r);
    paint(shape,fill,stroke,width);
  }
  function glint(x, y, k) {
    at(x,y,k,0, () => path('M0 -15Q2 -2 10 0Q1 2 0 15Q-2 2 -10 0Q-1 -2 0 -15Z',cream,'#da8f32',1.6));
  }

  function hills() {
    const late = phase === 'raised';
    c.fillStyle = late ? wash(0,148,'#9277a2','#ffc38d','#ffdc88') : wash(0,148,'#85cbdc','#fff2ae');
    c.fillRect(0,0,520,240);
    light(308,49,142,'#fff6a7bc');
    oval(308,49,28,28,cream);
    for (const x of [38,210,478]) {
      at(x,29 + 12 * sin(x),.79,0, () => {
        path('M-78 2Q-50 -8 -33 -6C-27 -29 9 -40 23 -14Q39 -19 54 -6L84 1Q29 6 -78 2Z','#fff9de');
      });
    }
    path('M0 92Q79 24 210 99Q279 47 386 94Q467 58 520 68V240H0Z',late ? '#927384':'#79ac8a');
    path('M0 98Q95 56 204 119Q333 80 520 111V240H0Z',late ? '#625c77':'#71944b');
    if (flag) {
      c.fillStyle = late ? wash(114,225,'#bd8794','#44749a','#25566e') : wash(114,210,'#83c8b7','#3d9f9e');
      c.fillRect(0,114,520,126);
      for (let i = 0; i < 58; i++) {
        oval(i * 137 % 520,122 + i * 29 % 90,6 + i % 13,1.8,i % 3 ? '#fff2b395' : '#f5fff9');
      }
      if (phase === 'fly') {
        for (const y of [63,102]) {
          at(245 + 14 * bounce,y,.86,0, () => {
            line('M-45 0H22C56 1 38 -26 26 -13',cream,4);
            line('M-14 10H29',cream,3);
          });
        }
      }
      if (bench) {
        // A glimpse of the wheel behind the mill workbench.
        path('M-5 97V21L34 -8L95 0L133 41V107Z','#f5d397','#7b4838');
        path('M-8 23L32 -13L103 -4L147 38L54 27L30 6L-3 37Z','#c65f46',ink);
        line('M49 1L68 25M73 0L97 31M100 2L124 34','#ffad71',5);
        at(76,80,1,0, () => {
          for (let i = 0; i < 5; i++) {
            c.rotate(PI / 5);
            line('M0 -43V43',ink,9);
            line('M0 -43V43','#c78445',4);
          }
          oval(0,0,44,44,null,ink,14);
          oval(0,0,44,44,null,'#d89343',8);
          oval(0,0,10,10,gold,ink,4);
        });
      }
      if (late) {
        at(254 + 56 * p,151 - 3 * bounce,.75,0, () => {
          path('M-40 -9Q-1 -4 40 -14Q30 6 -10 4Q-32 4 -40 -9Z','#c17036',ink,4);
          line('M4 -9V-55',ink,4);
          path('M0 -52Q-24 -41 -31 -15L1 -18ZM10 -42L32 -22L11 -19Z',cream,ink,2.6);
          line('M-28 10L20 8M27 9L38 7',cream,4);
        });
      }
    } else {
      path('M0 118Q177 77 347 120Q467 88 520 118V240H0Z',wash(94,225,'#d0da5b','#729c47'));
      path('M259 114Q408 121 299 145Q251 156 302 240H131C80 149 400 136 259 114Z','#e8bd6c');
      if (phase === 'hang') {
        path('M-5 139V66L50 16L110 68V138Z','#ffe0a1',ink);
        path('M-7 68L49 9L120 66L113 76L50 26L-8 81Z','#416e75',ink,4);
        box(32,89,35,51,13,'#518898',ink);
        oval(50,62,13,13,gold,ink);
      }
      for (let i = 0; i < 30; i++) {
        const x = i * 87 % 530;
        oval(x,143 + 8 * sin(i),21,17,i % 2 ? '#739837':'#598649');
        oval(x,135 + 9 * sin(i),6,5,i % 3 ? cream:'#ffa274');
      }
    }
  }

  function cafe() {
    c.fillStyle = wash(0,240,'#954731','#d88a47','#f7bd64');
    c.fillRect(0,0,520,240);
    box(28,24,467,179,6,ink);
    for (let i = 0; i < 5; i++) {
      box(40 + 91 * i,34,79,151,3,wash(37,189,'#bf603e','#ffc655','#ffef9a'));
    }
    box(22,112,482,13,2,'#93452a',ink);
    for (let i = 0; i < 10; i++) {
      at(i * 52,0,1,0, () => {
        path('M0 -8H52V27Q27 58 0 27Z',i % 2 ? cream : '#e36a4c',ink);
        line('M3 20Q27 40 49 20','#ffdc9b',3);
      });
    }
    line('M18 153Q45 97 7 72M495 136Q512 104 497 91',ink,7);
    for (let i = 0; i < 13; i++) {
      const x = i % 2 ? 12 : 504, y = 59 + i * 9;
      oval(x,y,23,10,i % 3 ? '#6b9446':'#9aac43','#5c6134');
      oval(x + 8 * sin(i),y - 8,8,8,i % 2 ? '#f39066':cream,ink);
    }
  }

  function boards(y) {
    c.fillStyle = wash(y,240,'#ffe59c','#e69449','#b56838');
    c.fillRect(0,y,520,240 - y);
    line(`M0 ${y}H520M0 ${y + 37}H520`,ink,4);
    line(`M0 ${y + 6}H520M0 ${y + 42}H520`,'#ffde8d',3);
    for (let i = 0; i < 12; i++) {
      at(i * 89 % 520,y + 18 + (i > 5 ? 38 : 0),1,0, () => {
        line('M0 0Q38 8 72 3','#8d492682',2);
        line('M7 4Q38 11 61 7','#ffe09e',2);
      });
    }
  }


  function materials() {
    oval(176,205,147,17,'#7a392769');
    papers.forEach((shade, i) => {
      const side = i - 1;
      const spread = .66 + .34 * p;
      at(179 + side * (flag ? 96 : 83) * spread,129 + 8 * side - bounce * (i + 1) * 5,
        1,side * (flag ? .12 : .31) * spread, () => {
          if (flag) {
            // Rolled bolts with a curled selvedge and fringe.
            for (let j = 0; j < 8; j++) line(`M${j * 10 - 34} 54l-2 17`,cream,4);
            path('M-38 -52H39V24L48 58Q28 66 6 59L-33 63L-38 28Z',shade,ink,4);
            line('M-23 50L9 47L35 51','#fff3c9',4);
            line('M-26 -26L-21 34M24 -33V11L31 36','#fffaf64d',7);
            box(-44,-70,87,48,16,shade,ink,4);
            line('M-39 -57Q-34 -66 -21 -63L18 -62','#fff4c98c',5);
            oval(36,-46,14,23,'#fee4ad',ink,4);
            oval(37,-46,6,12,'#935332',ink,2);
          } else {
            path('M-54 -72H33L56 -49V72H-54Z',shade,ink,4);
            line('M-46 56V-64H20','#fffce66e',4);
            path('M30 -72L55 -49L32 -46Z','#fff1bf',ink,3);
            path('M-51 49L49 -16V6L-50 70Z','#fffcea24');
          }
        });
    });
  }

  function lantern() {
    const burning = phase !== 'candle';
    const x = bench ? 174 : 180;
    const y = done ? 135 : 127;
    if (bench) oval(x,205,85,13,'#6b30277a');
    if (burning) light(x,y,157,'#ffffa9ed');
    if (done) line('M180 -8V42',ink,8);
    at(x,y - (done ? bounce * 12 : 0),.94,done ? .18 * sin(PI * t * 2) * (1 - t) : 0, () => {
      oval(0,-65,33,38,null,ink,8);
      oval(0,-65,33,38,null,gold,3.2);
      c.save();
      c.scale(.64 + p * .36,1);
      box(-65,-74,130,151,42,color,ink,5);
      line('M-34 -65Q-75 2 -33 65M31 -67Q74 2 33 65','#5524346e',6);
      line('M-36 -62Q-53 -40 -54 -4','#fff9cfab',5);
      oval(0,0,32,60,burning ? '#ffed99':'#623837',ink,3);
      c.restore();
      for (const h of [-80,66]) {
        box(-49,h,98,16,6,wash(h,h + 16,'#eb973a','#92472c','#65312a'),ink,4);
        line(`M-38 ${h + 4}H38`,gold,3.6);
      }
      if (burning) {
        light(0,0,49 + 16 * bounce,'#ffef88d9');
        path('M-1 -54Q-27 -24 -17 -7Q4 20 17 -13Q24 -27 -1 -54Z','#fffdeb','#ffb735',3);
        oval(-2,-16,8,15,'#ffdc68');
      }
      line('M0 -14V8',burning ? ink : '#f5d99b',4);
      box(-14,2,28,48,6,wash(0,50,'#fffceb','#ffce6f'),ink,3);
      path('M-15 6Q-20 -4 -7 0H14Q18 19 9 17L4 7Q-10 12 -15 6Z',cream,ink,2);
      line('M-17 51H18',ink,5);
    });
  }

  function pennant() {
    const amplitude = bench ? 0 : 5 + 9 * bounce;
    const flutter = amplitude * cos(PI * 3 * t);
    const y = bench ? 64 : 36 + (done ? (1 - p) * 64 : 0);
    at(66,y,1,bench ? .05 : 0, () => {
      if (!bench) {
        box(-12,-9,16,236,5,wash(0,211,'#f5ba5b','#9a4b2b'),ink,4);
        line('M-7 6V209',cream,3);
        oval(-4,-10,13,13,gold,ink,4);
      }
      const tip = 73 + flutter;
      path(`M0 0Q84 ${26 - flutter} 121 ${41 - flutter}T234 ${tip}Q158 ${91 + flutter} 116 ${114 + flutter}T0 148Z`,color,ink,5);
      path('M40 14Q61 52 41 132L81 122Q95 68 84 30Z','#fff6dd39');
      path('M111 40Q127 73 108 114L135 103Q147 74 133 48Z','#56263332');
      if (bench) {
        line('M37 139Q-37 192 -6 102Q4 82 23 108',ink,6);
        line('M37 139Q-37 192 -6 102Q4 82 23 108',gold,3);
        line('M19 119L87 68',ink,8);
        line('M19 119L87 68','#f4ecd6',4);
        oval(23,116,7,7,cream,ink,2);
        oval(23,116,3,3,ink);
        line('M23 116L18 109',gold,3.5);
      } else {
        // Stitch the lower edge from the staff to the tip, then let it fly.
        c.save();
        c.beginPath();
        c.rect(0,0,235 * p,160);
        c.clip();
        const hem = `M4 139Q75 131 116 ${106 + flutter}Q158 ${84 + flutter} 209 ${tip + 2}`;
        line(hem,'#8a451f',10);
        line(hem,gold,7);
        c.setLineDash([5,8]);
        line(hem,'#fff9cd',3);
        c.restore();
      }
    });
  }

  if (phase === 'lit') cafe();
  else hills();
  if (phase === 'lit') light(187,104,179,'#fffec896');
  if (bench || done || phase === 'fly') boards(bench ? 142 : 175);
  const size = flag ? 146 : 132;
  const lift = bounce * (done ? 16 : 6);
  oval(418,206,69,10,'#532c2857');
  if (!stamp(flag ? 'dot' : 'fox',418,121 - lift,size)) {
    // If the atlas is unavailable, keep the little letter on the table.
    at(419,166 - lift,.86,-.12, () => {
      box(-67,-45,134,90,8,cream,ink,5);
      path('M-64 -41L-1 8L64 -41Z','#fffbe2',ink,4);
      oval(0,6,15,15,'#db594f',ink,4);
    });
  }
  if (phase === 'paper' || phase === 'cloth') materials();
  else if (flag) pennant();
  else lantern();
  if (!bench) {
    for (const [x,y] of [[48,96],[260,34],[292,163],[328,99],[472,26]]) {
      glint(x,y - 15 * bounce, .85 + bounce * .5);
    }
  }
  c.restore();
}
