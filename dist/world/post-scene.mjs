// The first 440 units are Nuria’s paper. Only the frame moves on that sketch.
const {sin, cos, PI} = Math;
const ink = '#512e33', gold = '#ffcc55', cream = '#fff2c1';
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function createPostScene(canvas) {
  const riverbank = document.createElement('canvas');
  riverbank.width = canvas.width = 2000;
  riverbank.height = canvas.height = 1240;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const display = canvas.getContext('2d');
  let c = riverbank.getContext('2d');
  for (const context of [display, c]) {
    context.scale(2, 2);
    context.lineCap = context.lineJoin = 'round';
  }

  function at(x, y, scale, angle, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function wash(y, end, ...colours) {
    const g = c.createLinearGradient(0, y, 0, end);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function light(x, y, radius, colour) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, colour);
    g.addColorStop(1, colour.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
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
  function path(d, fill, stroke, width = 2) {
    paint(new Path2D(d), fill, stroke, width);
  }
  function line(d, colour = ink, width = 2) {
    path(d, null, colour, width);
  }
  function oval(x, y, rx, ry, fill, stroke, width = 2, angle = 0) {
    const shape = new Path2D();
    shape.ellipse(x, y, rx, ry, angle, 0, 2 * PI);
    paint(shape, fill, stroke, width);
  }
  function star(x, y, size, colour = gold) {
    at(x,y,size,0, () => {
      path('M0 -11L3 -3L11 -3L5 2L7 10L0 5L-7 10L-5 2L-11 -3L-3 -3Z', colour, '#9a542e', 1.4);
      line('M-5 -2H-2L0 -7', cream, 1.6);
    });
  }
  function glint(x, y, size, colour = cream) {
    at(x,y,size,0, () => path('M0 -14Q2 -2 10 0Q2 1 0 14Q-1 2 -10 0Q-2 -2 0 -14Z', colour));
  }


  function box(x, y, w, h, r, fill, stroke, width = 2) {
    const shape = new Path2D();
    shape.roundRect(x,y,w,h,r);
    paint(shape,fill,stroke,width);
  }
  function shop(x, y, size, wall, awning) {
    at(x,y,size,0, () => {
      path('M-66 0V-81H66V0Z',wall,'#795249',3);
      path('M-66 -81H66V-63L-66 -70Z','#99504266');
      path('M-74 -82L-49 -125H51L77 -82Z',wash(-125,-84,'#fdab66','#c4523e'),'#85524a',3);
      for (let i = -4; i <= 4; i++) {
        const x = i * 11;
        line(`M${x} -123L${x * 1.5} -83`,'#9c4634',6);
        line(`M${x - 2} -123L${x * 1.5 - 2} -83`,'#ffc079',3);
      }
      line('M-59 -102H62M-50 -125H51','#8a4738',3);
      line('M-60 -100H62M-50 -122H51','#f7a75e',2);
      for (const dx of [-39,0,39]) {
        at(dx,-64,1,0, () => {
          box(-12,0,23,26,3,'#579595','#794d3f',3);
          line('M-10 10H9M0 0V24','#ffe39d',3);
          box(-16,23,31,6,1,'#b36e44',ink);
        });
      }
      box(-52,-25,105,26,2,'#79483b');
      for (let i = 0; i < 7; i++) {
        const colour = i % 2 ? '#fff3d5' : awning;
        at(-56 + 16 * i,-27,1,0, () => {
          path('M0 -7H16V5Q8 17 0 5Z',colour,'#914d3f',1.5);
          line('M2 -5H14','#ffdfae',2);
          oval(5,22,7,5,['#f88c46','#afc64b','#f5c65d'][i % 3]);
          oval(12,21,6,4,i % 2 ? '#f1ae36':'#e36341');
        });
      }
      line('M-56 -1H56','#e69b57',5);
    });
  }
  function reeds(x, y, s) {
    at(x,y,s,0, () => {
      for (let i = -3; i <= 3; i++) {
        at(i * 7,0,.8 + .26 * cos(i * 4),i * .12, () => {
          if (i % 2 === 0) {
            line('M0 0Q-3 -90 4 -162','#6c803f',5);
            box(-5,-153,15,48,8,wash(-151,-101,'#edb659','#ac4f31','#623c32'),'#653f32');
            line('M-1 -145V-123','#f6da91',2);
          }
          path('M0 2Q-27 -48 -14 -108Q-12 -64 8 -8Z',
            wash(-100,2,'#cad058','#579256','#2b6653'),'#476544',2);
          line('M1 -15Q-10 -48 -13 -84','#dbe066',2);
        });
      }
    });
  }
  function market() {
    c.fillStyle = wash(0,238,'#7abbcf','#ffedb5');
    c.fillRect(0,0,1000,620);
    light(570,78,190,'#fff5aaa6');
    for (const [x,y,s] of [[494,54,.7],[723,74,1.25],[957,39,.86]]) {
      at(x,y,s,0, () => {
        path('M-86 0Q-62 -9 -55 -7Q-48 -34 -23 -24C-5 -60 31 -39 37 -14Q52 -20 67 -6L92 0Q43 8 -86 0Z','#fffbdd');
        line('M-39 10H15M29 9H42','#fffbdd',3);
      });
    }
    path('M350 138Q509 4 655 124Q754 22 892 118L1000 47V244H350Z','#8db9a3');
    path('M350 92Q525 65 701 153Q884 27 1000 148V244H350Z','#72a470');
    for (let i = 0; i < 28; i++) {
      const x = 423 + i * 23;
      oval(x,165,22,53 + 21 * cos(i * 4),i % 2 ? '#558458' : '#99b94e');
    }
    shop(661,185,1.12,'#ffe3ac','#df5a45');
    shop(844,179,1.18,'#edc278','#ce4e42');
    shop(978,191,.88,'#ffdf99','#5599ac');
    shop(526,198,1.05,'#ffdc8f','#df5c42');
    shop(735,195,.95,'#fff1cd','#70a59b');
    // Flower baskets on the awnings. A little shade under the eaves.
    for (const [x,y] of [[491,159],[565,159],[936,159],[984,155],[708,162]]) {
      box(x - 14,y,28,6,2,'#be643e','#87452d');
      for (let i = 0; i < 6; i++) {
        oval(x - 11 + i * 4,y - 2,4,6,i % 2 ? '#538942' : '#a9c355', null, 0, i * 2);
        oval(x - 9 + i * 4,y - 4 + 4 * sin(i * 3),2.7,2.7,i % 2 ? '#ff986c':'#fff3a0');
      }
    }
    for (let i = 0; i < 15; i++) {
      box(411 + i * 43,192,43,16,4,'#b89970','#84654a');
    }
    for (let i = 0; i < 9; i++) {
      const x = 469 + i * 63;
      box(x,180,11,34,2,'#955e3f','#593d34');
      oval(x + 5,180,6,3,'#f0bd76',ink,1.6);
      line(`M${x} 192h11M${x} 196h11`,cream,2.7);
    }
    c.fillStyle = wash(207,526,'#529d9a','#8fd5bf','#4faca6','#378487');
    c.fillRect(430,207,570,358);
    for (let i = 0; i < 80; i++) {
      const x = 430 + 587 * (i * .618 % 1), y = 216 + i * 39 % 290;
      const width = 9 + i % 5 * 6;
      oval(x,y,width,2.4, i % 3 ? '#fffbc982' : '#2675737a');
    }
    light(491,234,137,'#ffe18772');
    for (const [x,y] of [[494,248],[460,299],[574,225],[923,273],[970,333]]) glint(x,y,.8);
    reeds(977,504,1.25);
    reeds(503,537,1.02);
    reeds(450,541,1.39);
    // A writing desk by the river.
    path('M390 511H1000V621H390Z',wash(511,622,'#f8c279','#d99146','#ba693d'),ink,4);
    line('M440 518H1000M440 575H1000','#ffe6a3',4);
    line('M440 569H1000','#8c4933',5);
    for (let i = 0; i < 12; i++) {
      at(406 + i % 6 * 109,532 + (i > 5 ? 53 : 0) + 6 * sin(i * 6),1,0, () => {
        line('M0 1Q48 -5 89 3M24 12Q77 8 109 10','#8f452a82',2.4);
        line('M4 4Q45 0 81 6M34 14L65 13','#ffda8e',2);
      });
    }
  }

  const level = i => 520 - i * 76;
  function paper() {
    box(-24,-15,462,650,27,'#90522f',ink,4);
    box(-12,-6,443,628,20,'#e3a849','#f9ca6c',4);
    path('M3 16L419 12L422 590L399 612H2Z','#784628');
    path('M0 10Q124 5 249 10L415 7L418 581L389 605Q236 601 0 605Z',
      wash(9,609,'#ffe9b0','#fff5ce','#ffefc6','#ffe2a2'),'#8b5d37',3);
    path('M387 604L418 579Q400 585 386 581Z','#e3b965','#976d45');
    line('M17 24V591M30 24V591','#d4976a77',2);
    for (let i = 0; i < 122; i++) {
      oval(29 + (i * 179) % 376,23 + (i * 73) % 540,1 + i % 4,.95,'#a2632130',null,0,.34 * sin(i));
    }
    line('M369 17L406 16L407 68M357 22H347M36 594H71','#dfa665',2);
    // Clip and sketched reed distinguish the paper from the river itself.
    box(49,-9,94,45,10,wash(0,38,'#f4aa4a','#ffe797','#b86529'),ink,3);
    box(62,5,68,13,6,'#835030',ink,2);
    line('M57 29H135','#ffeab0',3);
    line('M69 108Q75 85 63 52M69 105Q63 94 48 91Q55 105 69 105Q86 95 88 75Q72 82 69 105','#9c7048',3);
    line('M65 72L64 58','#9c7048',9);
    const print = '#282334';
    box(264,104,92,481,6,wash(105,580,'#f7d699','#ecc17c','#f8dba0'),'#7f4c33',4);
    line('M274 111V572M281 128Q275 274 282 344M340 212Q349 329 341 454M327 532L327 574','#bf804b',2.2);
    line('M351 109V578M275 108H346','#ffedbe',4);
    oval(310,119,6,5,'#a86a3a','#6d452c');
    oval(310,565,6,5,'#a86a3a','#6d452c');
    c.fillStyle = print;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = 'bold 46px system-ui, sans-serif';
    c.fillText('cm',310,61);
    c.textAlign = 'right';
    c.font = 'bold 51px system-ui, sans-serif';
    for (let i = 0; i < 6; i++) {
      const y = level(i);
      c.fillStyle = print;
      c.fillText(String(i * 50),174,y);
      line(`M246 ${y}H374`,print,7);
    }
    c.font = 'bold 35px system-ui, sans-serif';
    c.fillStyle = print;
    c.textAlign = 'center';
    c.fillText('ordinary level',146,568,220);
  }

  function frameBand(band, mark) {
    const top = level(band + 1);
    const brass = wash(-7,82,'#fff4a1','#f4b339','#a45b27','#ffd767','#be6329');
    // The top and bottom rails meet the ticks at their exact heights.
    for (const x of [210,410]) {
      at(x,top,1,0, () => {
        if (x > 310) c.scale(-1,1);
        const corner = 'M29 0H1Q-8 0 -8 9V67Q-8 76 1 76H29';
        line(corner,ink,21);
        line(corner,brass,14);
        line('M25 -4H0Q-12 -4 -12 8V65','#fff4a3',3);
        box(-20,21,24,34,7,brass,ink,3);
        line('M-14 31H-2M-14 39H-2M-14 47H-2',ink,2.6);
      });
    }
    const y = level(mark);
    c.save();
    // A pale edge separates the four dashes from the solid scale marks.
    c.setLineDash([21,12]);
    c.lineCap = 'butt';
    c.beginPath();
    c.moveTo(250,y);
    c.lineTo(370,y);
    c.lineWidth = 16;
    c.strokeStyle = '#fffbe3';
    c.stroke();
    c.lineWidth = 10;
    c.strokeStyle = '#ae123c';
    c.stroke();
    c.restore();
  }

  market();
  paper();
  c = display;


  function quill() {
    line('M-23 40L35 -78',ink,12);
    line('M-23 40L35 -78','#f7c36b',6);
    path('M-8 5Q-25 -49 13 -80L13 -61Q22 -101 78 -125Q79 -80 55 -58L64 -61Q54 -35 27 -29L37 -26Q17 2 -8 5Z',
      wash(-125,0,'#aff2c5','#28b9ad','#246780'),ink,4);
    path('M-8 5L78 -125Q79 -80 55 -58L64 -61Q54 -35 27 -29L37 -26Q17 2 -8 5Z','#25416a55');
    line('M-7 5Q47 -81 70 -108M5 -16L26 -25M24 -49L22 -63M43 -74L61 -82','#f6edb2',3.2);
    line('M4 -22L0 -52M21 -40L43 -49','#aff6d3',3);
    path('M-17 18L-7 25L-16 43L-29 51L-29 33Z',wash(20,50,'#fff7bb','#e59936'),ink,3);
    line('M-21 36L-28 48',ink,2);
    oval(-21,35,3,3,ink);
  }

  function eye(x, happy, gaze) {
    at(x,-7,1,0, () => {
      if (happy) {
        line('M-19 3Q-4 -22 17 -2',ink,8);
        return;
      }
      oval(0,0,23,27,'#fff3db',ink,3.7);
      oval(-4,gaze,18,23,wash(-23,19,'#2f1b25','#67302b','#ad5625'),ink,2);
      oval(-6,gaze - 2,13,18,'#311b21');
      oval(-11,gaze - 11,7,7,'#fffef3');
      oval(1,gaze + 6,3.8,4,'#ffebac');
      line('M-21 -9Q-7 -37 18 -18M14 -20L22 -24',ink,4);
    });
  }

  function face(happy, gaze) {
    const fur = wash(-135,96,'#d7924b','#b46030','#793d28');
    const lightFur = wash(-36,94,'#ffdf9e','#ffebbb','#e8ae68');
    for (const side of [-1,1]) {
      at(side * 112,-61,1,0, () => {
        oval(0,0,38,38,fur,ink,5);
        oval(0,0,24,25,'#9c4932',ink,3);
        oval(0,4,14,17,'#e39365');
        line('M-27 -8Q-19 -34 6 -29','#ffd37a',4);
      });
    }
    path('M-123 -36Q-103 -111 -43 -115Q-51 -123 -62 -124Q-42 -134 -18 -120Q-11 -135 4 -138L-1 -123Q18 -138 39 -130L26 -119Q116 -112 128 -23Q151 19 137 52L145 60L128 63Q106 110 7 114Q-99 112 -131 62L-144 58L-135 49Q-146 9 -123 -36Z',
      fur,ink,5.7);
    line('M-109 -55Q-94 -90 -59 -98M-55 -106Q-29 -111 -14 -105M-7 -117L-2 -124M14 -111L29 -114',
      '#f6bc63',5.2);
    for (const side of [-1,1]) {
      c.save();
      c.scale(side,1);
      path('M0 -27C-20 -44 -53 -72 -81 -40Q-91 -29 -90 -3C-154 12 -131 66 -80 83Q-43 105 0 103',
        lightFur);
      line('M-96 -44L-103 -35M-107 -26L-114 -15M-92 -28L-96 -20','#f5b967',3.6);
      line('M-69 -52Q-53 -65 -35 -55','#683224',5);
      c.restore();
    }
    eye(-62,happy,gaze);
    eye(49,happy,gaze);
    oval(-87,28,20,10,'#ee8569a8');
    oval(78,28,21,10,'#ee8569a8');
    // One blue-black paw print where she nudged her cheek with the pen.
    path('M84 21Q108 5 112 16L107 25L113 29Q111 38 93 35L96 28L84 31Z','#43506b');
    oval(113,39,4,3,'#43506b');
    oval(87,38,2.5,2.1,'#43506b');
    oval(-6,40,68,39,'#fff0cd');
    if (happy) {
      path('M-33 54Q-6 63 23 53Q5 99 -22 77Z','#8e3431',ink,3.7);
      path('M-21 74Q-7 65 10 76Q-3 90 -21 74Z','#f48d77');
    }
    path('M-34 24C-48 2 22 -1 23 16Q24 30 -5 39Q-22 38 -34 24Z',
      wash(6,39,'#6f4542','#371e29'),ink,4);
    oval(-18,15,9,4,'#ffdfab',null,0,-.22);
    line('M-6 38V49Q-20 68 -40 49M-6 49Q8 68 29 47',ink,4.6);
    for (const side of [-1,1]) {
      at(-7,0,1,0, () => {
        c.scale(side,1);
        oval(48,30,3.3,3.3,'#ae6c3b');
        oval(61,39,2.8,2.8,'#ae6c3b');
        oval(47,45,2.5,2.5,'#ae6c3b');
        line('M74 39Q115 32 167 43M73 53Q124 56 154 76M71 65Q111 77 133 93',ink,3.4);
      });
    }
  }

  function coat() {
    // A turquoise courier sash and a cross-body strap over the cream bib.
    path('M-138 143Q-123 -36 -75 -58H63Q143 -27 152 144Z',wash(-43,146,'#9b4a28','#c87439','#703722'),ink,5);
    path('M-90 142Q-87 15 -50 -14H33Q102 23 101 142Z',wash(-22,146,'#ffd593','#fff3c7','#eeb56b'),ink,3);
    path('M-119 100L66 -37L102 0L-91 145Z',wash(-33,142,'#81dbc8','#259490','#175468'),ink,5);
    line('M-104 104L67 -23M-88 128L87 -2','#ffe084',4);
    path('M-89 -15L-56 -34L133 94L104 113Z',wash(-20,121,'#d58036','#874029'),ink,5);
    line('M-64 -21L116 101','#f0b15b',3);
    at(-5,25,1,.08, () => {
      oval(0,0,24,24,'#cb7228',ink,3);
      oval(0,-2,20,20,gold,ink,3);
      oval(0,-2,15,15,'#3b8a87',ink);
      path('M-4 7Q-12 -9 11 -13Q9 6 -4 7Z','#f5dd76',ink,2);
      line('M-6 10L4 -4',ink,2);
    });
  }

  function satchel(bounce) {
    at(875,496 - bounce * 38,1,.065 - .13 * bounce, () => {
      box(-92,-54,190,137,18,wash(-40,81,'#bd632e','#834027','#5f3128'),ink,5);
      box(-94,-54,183,129,16,wash(-39,79,'#feaf4b','#be572a','#963e23'),ink,4);
      path('M-89 -51Q-108 -100 -53 -103H69Q98 -100 89 -55Z',
        wash(-104,-54,'#f0a34c','#a04227'),ink,4);
      oval(0,-48,94,20,'#51222a',ink,3.8);
      for (let i = -1; i <= 1; i++) {
        at(i * 36,-56 - (i === 1 ? 17 : 0) - bounce * (13 + i * 4),1,.19 * i, () => {
          box(-40,-20,78,43,4,'#ffedba',ink,2.6);
          line('M-38 -18L0 5L34 -17','#be7540',3.8);
        });
      }
      path('M-95 -52Q-19 -35 96 -51L96 10Q28 47 -86 17Z',
        wash(-46,27,'#f9b050','#b2552c'),ink,4.5);
      c.setLineDash([7,6]);
      line('M-85 -35L-79 9Q12 31 87 5L87 -34','#fff2ba',2.7);
      c.setLineDash([]);
      box(-13,-8,32,75,7,'#7d3528',ink,3);
      box(-21,4,49,36,7,gold,ink,3.8);
      box(-14,12,35,20,5,'#893824',ink,2);
      line('M3 11V27',gold,6);
      oval(3,54,5,5,gold,ink,1.7);
    });
  }

  function paw() {
    path('M-30 -15C-43 -44 -5 -50 14 -35Q41 -36 40 -10Q47 4 36 13Q37 37 14 32Q-10 43 -24 22Q-42 20 -30 -15Z',
      wash(-34,36,'#e39855','#ac572d','#763728'),ink,4.5);
    line('M6 -28Q18 -26 20 -12M-8 -32Q-1 -28 0 -17M-20 -18Q-17 -11 -14 -8','#763528',3.1);
    line('M-19 -30Q-11 -38 3 -32','#ffbe68',4);
  }

  function point(direction, progress) {
    // The arm rises for a low band, and turns down for a high band.
    const angle = direction < 0 ? -.69 : 1.02;
    at(638,393,progress * (direction < 0 ? .80 : .98),angle, () => {
      path('M3 -33Q-85 -60 -122 -29Q-166 3 -132 34Q-85 50 -4 34Z',
        wash(-50,47,'#dd8848','#993e22'),ink,5);
      line('M-18 -31Q-76 -47 -101 -33','#f9bc66',5);
      line('M-231 -50L-243 -60M-236 -25L-252 -23M-229 -5L-242 7','#fffaba',5);
      path('M-124 -30Q-153 -64 -161 -32L-194 -33Q-222 -33 -219 -15Q-219 -4 -195 -3L-168 -1Q-178 15 -166 21Q-160 33 -150 30Q-139 46 -123 33Q-104 24 -108 -2Z',
        wash(-41,34,'#e59651','#bf632d','#7d3927'),ink,5);
      line('M-168 0L-149 4M-171 13L-149 18M-180 -24H-205','#74362a',3);
    });
  }


  function lookingGlass(rise) {
    at(786 + (1 - rise) * 51,424 - rise * 173,1,.16 - .19 * rise, () => {
      line('M54 24V91',ink,24);
      line('M54 24V91','#e9a539',15);
      box(-57,-43,116,83,10,null,ink,16);
      box(-57,-43,116,83,10,null,wash(-43,40,'#fff7a7','#d58e29','#ffdf6c'),9);
      line('M-54 -17V-33Q-54 -41 -43 -41H-17',cream,3);
      path('M79 63Q132 78 127 127Q116 177 64 145L40 90Z',
        wash(78,137,'#da7a3e','#8a3828'),ink,4.5);
      at(58,83,.87,.4,paw);
    });
  }
  function snail(rise) {
    at(501,604,.78 * rise,0, () => {
      const brown = '#68402a';
      path('M-60 -2Q-31 -12 -26 -36Q-20 -72 2 -74Q27 -78 31 -56L29 -23Q37 -9 64 -8Q55 10 -32 9Z',
        wash(-57,7,'#e0dc62','#8ba43e'),brown,4.6);
      oval(23,-32,39,38,wash(-68,1,'#ffc984','#da663f','#b14337'),brown,4.6);
      line('M24 -28C34 -29 34 -44 20 -44C-4 -43 1 -11 25 -11C59 -11 61 -60 24 -62Q-5 -65 -12 -34',brown,5);
      line('M39 -55Q55 -40 43 -24M6 -30Q7 -47 25 -45','#ffe28f',3.6);
      for (const dx of [-28,2]) {
        const x = dx - 10;
        const y = -54 - rise * (dx < 0 ? 43 : 54);
        line(`M-13 -52L${x} ${y}`,brown,10);
        line(`M-13 -52L${x} ${y}`,'#c3d04f',5);
        oval(x,y,17,19,'#fff6cb',brown,4);
        oval(x - 4,y - 6,9,10,ink);
        oval(x - 6,y - 10,3.7,3.7,'#fffef6');
      }
      line('M-23 -43Q-15 -34 -8 -45',brown,3);
      oval(-22,-36,4,2.6,'#ffb77b');
    });
  }

  function stamp(seal) {
    // A raised brass impression against a scalloped pool of red wax.
    for (let i = 0; i < 8; i++) {
      oval(30 * cos(i * PI / 4),30 * sin(i * PI / 4),14,15,'#ab2f2c','#842721',2);
    }
    oval(0,0,39,39,wash(-38,39,'#f77853','#c42b31','#95212b'),ink,3.5);
    oval(0,0,33,33,'#9b1f2c','#ffab67',3.3);
    if (seal === 'leaf') {
      path('M-17 15Q-30 -15 22 -22Q24 25 -17 15Z',gold,cream,2.6);
      line('M-20 21L10 -9M-4 6L-6 -6M-2 3L11 4','#843529',3.4);
      line('M-22 23L-14 15',cream,3.6);
    } else if (seal === 'shell') {
      path('M-10 14L-24 -3Q-28 -12 -19 -13Q-17 -22 -8 -20Q0 -29 8 -20Q17 -23 19 -13Q28 -12 24 -3L10 14L12 19Q1 25 -12 19Z',
        gold,cream,2.4);
      line('M-7 10L-16 -9M-3 10L-6 -16M3 10L6 -16M7 10L16 -9M-8 14H8','#843529',3.4);
    } else star(0,0,2.4);
  }

  function letter(seal, printed, pop) {
    box(-118,-58,236,134,10,wash(-56,81,'#fff9d1','#ecb76f'),ink,4.8);
    if (!seal) {
      path('M-116 -51L-19 -98Q0 -106 17 -98L116 -51L-1 33Z','#d9a464',ink,4);
      if (printed) {
        box(-91,-99,182,132,5,'#fff5c9',ink,3);
        // A reed vignette on the impression. The full qualified report is in the DOM.
        line('M-11 -39L-13 -72M6 -41L16 -79M-37 -43Q-22 -40 1 -32M-37 -43L-44 -63','#407463',4);
        line('M-13 -72L-13 -85M16 -80L18 -89M-44 -65L-47 -75','#925231',8);
        path('M0 -40L-26 -75L-21 -49Q-19 -32 0 -40Q23 -39 39 -76Q16 -65 0 -40Z','#799947','#436d45');
      }
    }
    path('M-116 -53L-4 19L116 -53L116 66Q116 74 106 74H-108Q-116 74 -116 65Z',
      wash(-50,80,'#fff4c5','#f3c679'),ink,3.5);
    path('M-113 68L-7 -2Q0 -7 8 -2L113 68','#ffe4a5','#a26a41',3.6);
    if (seal) {
      path('M-113 -55H113L15 12Q0 21 -14 12Z','#fff7d7','#764127',4);
      at(0,7,1 + .22 * pop,0, () => stamp(seal));
    }
  }

  let scene, started, frame, destroyed = false;
  function draw(now) {
    const {band, mark, result, seal} = scene;
    const t = motion.matches ? 2 : Math.max(0, (now - started) / 1000);
    const miss = result === 'above' || result === 'below';
    const sealed = result === 'sealed';
    const printed = result === 'print';
    const success = printed || sealed;
    const practice = mark === 1.5;
    const progress = smooth(t / .34);
    const bounce = sin(PI * clamp(t / .56));
    const smile = success && t > .14;
    const direction = result === 'above' ? -1 : 1;
    c.drawImage(riverbank,0,0,1000,620);
    frameBand(band,mark);

    oval(835,561,144,27,'#5c312f55');
    // Her forearms reach over the edge of the desk.
    c.save();
    c.beginPath();
    c.rect(440,0,560,510);
    c.clip();
    at(735,381,1,0,coat);
    c.restore();
    oval(765,531,170,13,'#4d272239');
    satchel(sealed ? bounce : 0);
    at(738,259 - (success ? bounce * 15 : 0),1,miss ? .04 * direction * progress : -.045, () => {
      at(115,-72,1,.04,quill);
      face(smile,miss ? -direction * 5 : 2 - band);
    });

    if (miss) {
      lookingGlass(progress);
      const pointTime = smooth((t - .26) / .3);
      if (pointTime) point(direction,pointTime);
      const peek = smooth((t - .11) / .27);
      if (peek) snail(peek);
    } else {
      const issued = success && !practice;
      path('M635 385Q552 400 551 513Q557 548 592 533L646 465',
        wash(401,530,'#cc753d','#843a25'),ink,4.5);
      line('M611 399Q573 414 565 459','#f4ac5a',4);
      // Press down on the very same sheet that's waiting in her paws.
      const lift = sealed ? 1 : progress;
      const press = sealed ? sin(PI * clamp(t / .21)) : 0;
      at(665 + (sealed ? 31 * progress : 0),
        issued ? 521 - lift * 52 - bounce * 19 + press * 19 : 530,
        issued ? .74 + lift * .29 - press * .065 : .72,issued ? -.12 : -.08, () => {
          letter(issued && sealed ? seal : null,issued && printed,bounce);
          at(-113,20,.87,-.25,paw);
          at(113,20,.87,.26,paw);
        });
      if (issued) {
        for (let i = 0; i < 7; i++) {
          const x = 681 + (181 + 16 * bounce) * cos(i * 2.4);
          const y = 469 + 105 * sin(i * 2.4);
          glint(x,y,progress + bounce * .8);
        }
      }
    }
    if (result && t < .57) frame = requestAnimationFrame(draw);
  }

  function settle() {
    if (!scene || !motion.matches) return;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  motion.addEventListener('change',settle);
  return {
    show(next) {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      scene = {...next};
      started = performance.now();
      draw(started);
    },
    destroy() {
      destroyed = true;
      scene = null;
      cancelAnimationFrame(frame);
      motion.removeEventListener('change',settle);
      riverbank.width = 0;
    }
  };
}
