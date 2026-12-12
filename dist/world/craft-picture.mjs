// A small picture beside the craft controls. All coordinates are in the
// caption's 520 x 240 space. The same triangle and lantern travel on the map.
const ink = '#543129', cream = '#fff5c7', gold = '#ffda6a';
const papers = ['#db594f', '#3b77b6', '#429365'];
const {sin, cos, PI} = Math;

// Centres of the grips in the same space as the painting.
const fan = [[76,125],[181,125],[286,125]];
export const craftHandles = {
  paper: fan, cloth: fan, candle: [[304,123]], hang: [[186,143]], trim: [[89,174]], fly: [[300,78]],
};
const clamp = n => Math.max(0,Math.min(1,n));

export function paintCraft(c, view, t) {
  const {phase, color, stamp, ready, hand} = view;
  const hanging = phase === 'hang' && ready;
  const hoisting = phase === 'fly' && ready;
  const choosing = phase === 'paper' || phase === 'cloth';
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
      if (phase === 'fly' && !ready) {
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
        // The visitor who rows into the evening picture, already on the water.
        at(258 + 43 * p,149 - 5 * bounce,.88,-.06 * bounce, () => {
          light(29,-27,40,'#fff199ed');
          line('M-60 9L35 6M-33 15L12 14',cream,4);
          path('M-25 -16Q-27 -38 -4 -33Q10 -31 9 -11Z','#345092',ink,4);
          path('M-24 -30L-40 -42L-20 -38L3 -36L2 -29Z','#eb5446',ink);
          path('M-22 -38Q-30 -45 -18 -56C-42 -84 -23 -86 -13 -62C-20 -93 -1 -87 -5 -60Q9 -58 12 -48Q22 -38 7 -35Q-10 -30 -22 -38Z',cream,ink);
          oval(2,-48,3,3,ink);
          box(22,-38,17,22,4,gold,ink);
          oval(30,-28,4,7,'#fffeed');
          path('M-52 -17Q5 -9 54 -24Q47 6 -14 3Q-44 1 -52 -17Z','#bc5d39',ink,4);
          line('M-43 -12Q-4 -6 45 -18',gold,3);
          line('M1 -23L-41 15',ink,7);
          line('M1 -23L-41 15','#f3a04d',4);
          oval(1,-22,7,6,cream,ink);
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


  function material(shade) {
    if (flag) {
      for (let j = 0; j < 8; j++) line(`M${j * 10 - 34} 54l-2 17`,cream,4);
      path('M-38 -52H39V24L48 58Q28 66 6 59L-33 63L-38 28Z',shade,ink,4);
      line('M-23 50L9 47L35 51',cream,4);
      line('M-26 -26L-21 34M24 -33V11L31 36','#fffaf64d',7);
      box(-44,-70,87,48,16,shade,ink,4);
      line('M-39 -57Q-34 -66 -21 -63L18 -62','#fff4c98c',5);
      oval(36,-46,14,23,'#fee4ad',ink,4);
      oval(37,-46,6,12,'#935332',ink,2);
    } else {
      path('M-50 -72H29L52 -49V72H-50Z',shade,ink,4);
      line('M-42 56V-64H20','#fffce66e',4);
      path('M29 -72L51 -49L31 -46Z','#fff1bf',ink);
      path('M-48 49L50 -16V6L-48 70Z','#fffcea24');
    }
  }

  function materials() {
    oval(176,205,147,17,'#7a392769');
    fan.forEach(([x,y], i) => {
      const side = i - 1, spread = .66 + .34 * p;
      if (i === hand?.index) {
        oval(x,202,43,8,'#773b2860');
        return;
      }
      at(181 + (x - 181) * spread,y + 6 * side - bounce * (i + 1) * 5,
        1,side * (flag ? .12 : .23) * spread, () => material(papers[i]));
    });
    if (hand) {
      const {x,y,index,over} = hand;
      light(x,y,109,over ? '#fffa9cf5' : '#fff8ce98');
      at(x,y,over ? .83 : 1.06,over ? .21 : -.13, () => material(papers[index]));
      if (over) glint(x - 42,y - 40,1.5);
    }
  }

  // Bring the chosen sheet to the bench and turn its edges inward.
  function foldPaper() {
    const f = clamp(t / .46);
    const x = fan[papers.indexOf(color)]?.[0] ?? 174;
    at(x + (174 - x) * f,125 - 21 * sin(PI * f),1,0, () => {
      material(color);
      for (const side of [-1,1]) {
        at(side * 50,0,1,0, () => {
          c.scale(-side * f,1);
          path('M0 -72L48 -62V60L0 72Z',color,ink,3);
          path('M0 -72L48 -62V60L0 72Z','#ffecba40');
          line('M40 -52V54',cream,3);
        });
      }
    });
  }

  function spark() {
    const [sx,sy] = craftHandles.candle[0];
    const x = hand?.x ?? sx, y = hand?.y ?? sy;
    if (!hand) {
      c.setLineDash([4,12]);
      line('M273 114Q233 66 187 110',ink,5);
      c.setLineDash([]);
    }
    light(x,y,73,'#fff477ed');
    if (hand?.over) light(174,114,95,'#ffbd26ee');
    at(x,y,hand?.over ? 1.22 : 1,0, () => {
      path('M0 -34Q5 -6 27 0Q5 5 0 34Q-6 6 -27 0Q-4 -6 0 -34Z','#ffb32f',ink,4);
      glint(0,0,1.24);
      glint(20,-26,.66);
      glint(-21,23,.5);
    });
  }

  function hook() {
    line('M169 -6V24C169 46 204 45 201 22',ink,12);
    line('M168 -6V24C168 44 204 44 200 22',gold,5);
    if (hand?.over) glint(201,22,1.42);
  }

  function lantern() {
    const burning = phase !== 'candle';
    if (!burning && t < .46 && !hand) return foldPaper();
    const moving = hanging && hand;
    const x = moving && !hand.over ? hand.x : bench ? 174 : 186;
    let y = done ? 123 : hanging ? 143 : 127;
    if (moving) y = hand.over ? 116 : Math.max(106,hand.y);
    if (bench || hanging) oval(181,205,85,13,'#6b30277a');
    if (burning) light(x,y,157,'#ffffa9ed');
    if (done || hanging) hook();
    const scale = hanging ? .77 : done ? .86 : .94;
    const swing = done ? .32 * sin(PI * t * 2) * (1 - t) : 0;
    at(x,y - scale * 103,scale,swing, () => {
      c.translate(0,103);
      oval(0,-65,33,38,null,ink,8);
      oval(0,-65,33,38,null,gold,3.2);
      c.save();
      c.scale(burning ? 1 : .74 + clamp((t - .46) * 3) * .26,1);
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
    if (!burning) spark();
  }

  function needle() {
    const [x,y] = craftHandles.trim[0];
    const progress = hand?.progress ?? 0;
    const px = x + progress * (290 - x), py = y - 36 * progress + 10 * sin(PI * progress);
    const thread = `M69 201Q15 234 29 170Q35 144 64 169Q${px - 4} ${py + 24} ${px} ${py}`;
    if (progress) {
      line(`M${px} ${py}l-6 ${23 * (1 - progress)}`,ink,7);
      line(`M${px} ${py}l-6 ${23 * (1 - progress)}`,gold,4);
    } else {
      line(thread,ink,8);
      line(thread,gold,4);
    }
    // The eye takes the thread along the hem, even on a wobbly stroke.
    at(px,py,1,-.73 - progress * .64, () => {
      path('M-7 -8Q-23 0 -7 8L69 4L92 0L69 -4Z','#fffde3',ink,4);
      line('M21 3L68 1','#95bbc5',2);
      oval(0,0,5,4,ink);
      line('M0 0L-13 9',gold,4);
      glint(84,0,.99);
    });
    if (hand?.over) glint(297,135,1.55);
  }

  function rope(progress) {
    const [x,y] = craftHandles.fly[0];
    const endX = hand ? Math.max(261,Math.min(348,hand.x)) : x;
    const endY = y + progress * (200 - y);
    const cable = `M60 118V25Q60 14 72 14H284Q300 14 300 30L${endX} ${endY}`;
    line(cable,ink,10);
    line(cable,cream,5);
    oval(300,22,13,13,'#be7432',ink,4);
    oval(300,22,5,5,gold,ink,2);
    if (!hand) {
      line('M300 122V171M279 152L300 174L321 152',ink,14);
      line('M300 122V171M279 152L300 174L321 152',gold,7);
    }
    if (hand?.over) light(endX,endY,56,'#fff4a6');
    oval(endX,endY,20,20,null,ink,16);
    oval(endX,endY,20,20,null,'#f75d42',9);
    line(`M${endX - 18} ${endY - 8}q3 -10 14 -11`,cream,4);
  }

  function pennant() {
    const pull = hand?.progress ?? 0;
    const flutter = bench ? 0 : (5 + 9 * bounce) * cos(PI * 3 * t);
    const y = bench ? 64 : hoisting ? 101 - 63 * pull : 36;
    const scale = hoisting || done ? .82 : 1;
    const x = hoisting || done ? 54 : 66;
    if (!bench) {
      box(x - 12,27,16,230,5,wash(0,211,'#f5ba5b','#9a4b2b'),ink,4);
      line(`M${x - 7} 28V240`,cream,3);
      oval(x - 4,23,13,13,gold,ink,4);
      if (hoisting) rope(pull);
    }
    at(x,y,scale,0, () => {
      // The bolt unrolls across the table, leaving the cutting behind it.
      const reveal = bench && !hand ? 234 * clamp(t * 1.6) : 234;
      const tip = 73 + flutter;
      c.save();
      c.beginPath();
      c.rect(-4,-5,reveal + 8,163);
      c.clip();
      path(`M0 0Q84 ${26 - flutter} 121 ${41 - flutter}T234 ${tip}Q158 ${91 + flutter} 116 ${114 + flutter}T0 148Z`,color,ink,5);
      path('M40 14Q61 52 41 132L81 122Q95 68 84 30Z','#fff6dd39');
      path('M111 40Q127 73 108 114L135 103Q147 74 133 48Z','#56263332');
      c.restore();
      if (reveal < 234) {
        at(reveal,76,1 - .87 * clamp((reveal - 180) / 54),PI / 2, () => {
          box(-70,-23,140,46,18,color,ink,4);
          line('M-59 11H54','#fff3c9b0',5);
          oval(63,0,16,23,cream,ink,4);
          oval(63,0,7,11,ink);
        });
      }
      // Expose just the sewn portion while the needle is being pulled.
      const hem = `M4 139Q75 131 116 ${106 + flutter}Q158 ${84 + flutter} 209 ${tip + 2}`;
      c.save();
      c.beginPath();
      c.rect(0,0,bench ? 23 + 201 * pull : hoisting || done ? 234 : 234 * p,160);
      c.clip();
      line(hem,'#8a451f',10);
      line(hem,gold,7);
      c.setLineDash([5,8]);
      line(hem,'#fff9cd',3);
      c.restore();
    });
    if (bench && (hand || t >= .53)) needle();
  }

  if (phase === 'lit' || hanging) cafe();
  else hills();
  if (phase === 'lit') light(187,104,179,'#fffec896');
  if (bench || done || phase === 'fly' || hanging) boards(bench ? 142 : 175);
  const size = flag ? 146 : 132;
  const lift = bounce * (done ? 16 : 6) + (choosing && hand?.over ? 10 : 0);
  oval(418,206,69,10,'#532c2857');
  if (choosing && hand) light(418,119,114,hand.over ? '#fff7ac' : '#fff7ac99');
  if (!stamp(flag ? 'dot' : 'fox',418,121 - lift,size)) {
    // If the atlas is unavailable, keep the little letter on the table.
    at(419,166 - lift,.86,-.12, () => {
      box(-67,-45,134,90,8,cream,ink,5);
      path('M-64 -41L-1 8L64 -41Z','#fffbe2',ink,4);
      oval(0,6,15,15,'#db594f',ink,4);
    });
  }
  if (choosing) materials();
  else if (flag) pennant();
  else lantern();
  if (!bench && !hoisting && !hanging) {
    for (const [x,y] of [[48,96],[260,34],[292,163],[328,99],[472,26]]) {
      glint(x,y - 15 * bounce, .85 + bounce * .5);
    }
  }
  c.restore();
}
