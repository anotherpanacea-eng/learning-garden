// Bramble's side of the rail. The playable ribbon bars live below it in the DOM.
const {sin, cos, PI} = Math;
const ink = '#512e33', gold = '#ffcc55', cream = '#fff2c1';
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function createRibbonScene(canvas) {
  const meadow = document.createElement('canvas');
  meadow.width = canvas.width = 2000;
  meadow.height = canvas.height = 720;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const display = canvas.getContext('2d');
  let c = meadow.getContext('2d');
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

  // A winding path leads to the little cluster of towers above the meadow.
  function turret(x, y, s) {
    at(x,y,s,0, () => {
      path('M-20 5L-17 -73H18L20 5Z', wash(-73,0,'#bd8765','#ffda96','#e3b77c'), '#845957');
      path('M8 -69H18L20 0H8Z', '#9160687d');
      for (const h of [-57,-30]) {
        at(0,h,1,0, () => {
          path('M-6 14V3Q0 -7 6 3V14Z', '#ffdc7c', '#724955', 3);
          line('M-6 6H6M0 1V12', '#aa6952', 1.7);
        });
      }
      line('M-21 -8H20M-21 -66H20', '#986451', 4);
      path('M-26 -69Q-5 -99 0 -136Q4 -100 27 -70Q2 -74 -26 -69Z',
        wash(-135,-69,'#a76393','#74557e','#414568'), '#604663');
      line('M-17 -76Q-4 -105 -1 -120M-13 -92Q-3 -95 9 -92', '#dba0a2');
      line('M0 -134V-153','#704656',2.5);
      oval(0,-137,4,4,gold,'#845144');
      path('M0 -153Q12 -157 27 -147Q16 -149 0 -142Z', '#e56d55', '#915556',1.5);
    });
  }

  function tree(x, y, size) {
    at(x,y,size,0, () => {
      path('M-30 2Q-7 -4 -14 -112L-49 -165L-11 -133L-6 -200L9 -157L52 -190L14 -128Q-10 -71 14 -8L33 1Z',
        wash(-192,9,'#4e5143','#67443b','#a46740'), '#4e4534',3);
      line('M-17 -4Q-2 -37 -10 -110M7 -12Q-9 -34 4 -125L20 -148', '#d78b51', 3);
      for (const [u,v,r] of [[-40,-160,61],[47,-167,54],[3,-220,72],[-57,-219,41],[52,-228,52]]) {
        oval(u,v,r,r,'#386953');
        for (let j = 0; j < 17; j++) {
          const a = PI * 2 * j / 17;
          const radius = r * (.34 + .07 * sin(j * 14));
          const dx = u + cos(a) * r * .78, dy = v + sin(a) * r * .78;
          oval(dx,dy,radius,radius,'#3a7052');
          oval(dx + 1,dy - 4,radius * .95,radius * .88,j % 3 ? '#609744' : '#78aa45');
        }
        oval(u,v - 5,r * .96,r * .82,'#70a544');
        for (let i = 0; i < 45; i++) {
          const a = i * 2.4, reach = r * Math.sqrt(i / 45);
          const px = u + cos(a) * reach, py = v - 13 + sin(a) * reach;
          oval(px,py,r * .19,r * .084, i % 4 ? '#a8c741' : '#4e8c49', null, 0, a);
          if (i % 4 === 2) oval(px + 4,py - 7,r * .1,r * .04,'#ffdf79',null,0,a + .4);
        }
      }
    });
  }

  function flower(x, y, size, colour) {
    at(x,y,size,sin(x) * .25, () => {
      line('M0 3Q-4 -14 1 -29','#47603a',3);
      path('M0 -7Q-14 -7 -18 -23Q-4 -21 0 -7Q5 -21 17 -21Q13 -7 0 -7Z', '#99b541','#42673e');
      for (let i = 0; i < 5; i++) {
        const a = i * PI * .4;
        oval(1 + 7 * sin(a),-29 - 7 * cos(a),6,7,colour,'#905638',1.2,a);
      }
      oval(1,-29,5,5,gold,'#b76a2a',1.6);
      oval(0,-31,2,1.4,cream);
    });
  }

  function landscape() {
    c.fillStyle = wash(0,208,'#87c7da','#b6e1d6','#ffeaac');
    c.fillRect(0,0,1000,360);
    light(410,71,269,'#fff3acb8');
    for (const [x,y,s] of [[115,65,1.4],[467,53,.81],[777,80,1.3],[940,34,.7]]) {
      at(x,y,s,0, () => {
        path('M-94 0Q-78 -10 -60 -6Q-49 -30 -26 -22C-7 -60 29 -43 41 -14Q58 -20 69 -6L100 1Q54 8 -94 0Z','#fffbdd');
        line('M-35 10H23M35 9H47','#fff8d9',3);
      });
    }
    path('M0 123Q104 63 222 116Q320 65 482 151Q664 49 795 145Q952 48 1000 95V232H0Z','#84b1a5');
    path('M0 146Q226 92 388 161Q463 72 621 120Q731 168 796 121Q942 79 1000 133V272H0Z','#6e9e79');
    for (let i = 0; i < 46; i++) {
      const x = 328 + i * 9;
      oval(x,141 + 21 * cos(x / 55),13,12 + 9 * sin(i),i % 3 ? '#508165':'#61915d');
    }
    turret(512,148,.66);
    turret(567,148,.89);
    turret(608,150,.53);
    path('M0 160Q127 94 350 187Q568 97 724 151Q825 183 1000 117V327H0Z',
      wash(131,325,'#b7c85b','#e0df73','#8cba4c','#5e953d'));
    path('M562 136Q445 153 562 165C696 178 490 188 469 218Q451 234 524 266L439 255C354 191 715 185 535 169Q448 150 562 136Z','#f6d684');
    for (const [x,y,s] of [[390,165,.19],[414,166,.22],[635,160,.18],[676,169,.29],[890,175,.41],[337,206,.48]]) tree(x,y,s);
    for (let i = 0; i < 360; i++) {
      const x = (i * 173) % 1000, y = 171 + (i * 59) % 149;
      oval(x,y,3 + i % 8,1 + i % 2, i % 4 ? '#fff7ac85' : '#51834d8f',null,0,.14 * sin(i));
    }
    light(514,145,137,'#fff59f64');
    tree(962,260,1.25);
    tree(48,281,1.49);
    tree(897,247,.64);
    for (let i = 0; i < 126; i++) {
      const x = 8 * i, y = 303 + 13 * cos(i * .14) - 60 * (Math.abs(x - 500) / 500) ** 3;
      oval(x,y,21,26 + 14 * sin(i),i % 3 ? '#517e3c' : '#689d42');
      oval(x - 4,y - 11,17,9,i % 2 ? '#a1c041' : '#77a744',null,0,sin(i));
    }
    for (let i = 0; i < 84; i++) {
      const x = (i * 139) % 1000 + 14 * cos(i);
      const y = 316 - (i * 37) % 62 + 5 * sin(i);
      flower(x,y,.51 + (i % 6) * .18,['#ff8869','#ffe397','#ffb0a2','#fffce1','#be9ade'][i % 5]);
    }
    for (const [x,y] of [[398,114],[471,227],[532,199],[642,88],[719,157],[860,59],[94,189],[922,213]]) {
      light(x,y,25,'#fffacbba');
      glint(x,y,.8);
    }
    // Pools of light break up the canopy and the darker part of the bank.
    light(76,36,148,'#ffef8659');
    light(915,156,175,'#ffd05b36');
    for (let i = 0; i < 94; i++) {
      const x = (i * 373) % 1000, y = 259 + 47 * sin(i * 2.2);
      oval(x,y,2 + i % 4,1.6,'#fff8b979',null,0,sin(i));
    }
    // Sun-worn wood, a bevel and a little brass at either end.
    path('M-4 318H1004V366H-4Z',wash(319,359,'#ffd885','#e59e48','#be703a','#8e4a30'),ink,4);
    line('M0 325H1000','#fff3b4',4);
    line('M0 353H1000','#773b2d',3);
    line('M0 358H1000','#f9af57',3);
    for (let i = 0; i < 14; i++) {
      at(i * 78,337 + 4 * sin(i * 7),1,0, () => {
        line('M0 0Q21 -6 59 -2M20 6Q53 3 74 7','#a7542c88',1.7);
        line('M4 2Q30 -3 47 -1','#ffdf8e',1.7);
      });
    }
    for (const x of [20,980]) {
      oval(x,338,11,11,'#9d5830',ink);
      oval(x,336,8,8,gold,ink);
      oval(x - 2,333,4,2,cream);
    }
  }
  landscape();
  c = display;


  // The bow itself can leave the hat, unlike the sewn-on patches.
  // Spec 678: plain bow has its own warm linen palette instead of falling back to red.
  function bow(colour) {
    const colours = {
      red: ['#ffb085','#ee5e4c','#b62d3b'],
      blue: ['#afe2ee','#529cea','#3451aa'],
      gold: ['#fff6ad','#ffbd3c','#b6682e'],
      plain: ['#fff6dc','#d9bc8c','#8e6d47']
    };
    const palette = colours[colour] || colours.red;
    const silk = wash(-28,28,...palette);
    for (const sign of [1,-1]) {
      c.save();
      c.scale(sign,1);
      path('M2 4Q21 35 49 25L43 39L54 46Q23 55 0 13Z',silk,ink,3);
      line('M12 19Q25 40 42 36',palette[0],3);
      path('M3 -3Q44 -49 45 -11C47 23 30 24 3 7Z',silk,ink,3.5);
      path('M9 3Q32 -8 36 2Q39 15 9 6Z',palette[2],ink,1.5);
      line('M15 -11Q33 -28 38 -18',palette[0],3.5);
      if (colour === 'blue') line('M24 -12L26 -4M32 -15L35 -6',cream,4);
      else if (colour === 'gold') star(30,-11,.69,cream);
      else if (colour === 'plain') line('M20 -10Q28 -12 35 -8',cream,2.5);
      else {
        oval(23,-8,3.2,3.2,cream);
        oval(33,-13,3.2,3.2,cream);
      }
      c.restore();
    }
    path('M-10 -9Q0 -15 10 -10Q15 0 9 12Q-2 16 -10 11Q-15 -1 -10 -9Z',silk,ink,3);
    line('M-7 -4Q-6 -9 2 -8',cream,3);
  }

  // Spec 678: Pip at Bramble's gate, wearing a tied tail bow and admiring a mirror fold in the water trough.
  function waterTrough(bowColour, mirror) {
    at(636, 304, 1, 0, () => {
      path('M-64 -16H64L56 20H-56Z', wash(-16, 20, '#b57b4a', '#7c4c2d'), ink, 3.5);
      oval(0, -14, 62, 14, '#7ac6dc', ink, 3);
      oval(0, -14, 52, 9, '#bceef7', null);
      if (mirror) {
        oval(-8, -14, 12, 5, '#ffb75c', '#8b4e24', 1.6);
        if (bowColour) at(16, -14, .28, 0, () => bow(bowColour));
        glint(-28, -22, .6, '#fffce0');
        glint(34, -20, .7, '#fffce0');
      }
    });
  }

  function pipAtGate(bowColour, mirror, wag) {
    at(504, 304, 1, 0, () => {
      oval(0, 14, 46, 7, '#4d2b2b55');
      // Fluffy orange tail wagging gently with the bow tied near its tip
      at(-36, -6, 1, -.2 + wag * .35, () => {
        path('M0 0C-34 -8 -44 -48 -20 -58Q-4 -64 4 -44C12 -24 14 -6 0 0Z', wash(-58, 0, '#ffae4c', '#e66c27'), ink, 3.5);
        path('M-22 -55Q-10 -60 -3 -46Q-14 -42 -22 -55Z', '#fff1cc', null);
        if (bowColour) at(-24, -44, .46, .25, () => bow(bowColour));
      });
      // Body & cream chest
      path('M-32 10Q-34 -34 0 -36Q34 -34 32 10Z', wash(-36, 10, '#f88f37', '#d85c24'), ink, 3.5);
      oval(4, -8, 17, 15, '#fff0c8', null);
      // Head, ears, happy eyes when admiring mirror
      at(4, -52, 1, mirror ? .1 : 0, () => {
        path('M-28 -10L-30 -36Q-18 -34 -10 -18Q0 -22 10 -18Q18 -34 30 -36L28 -10C38 22 -38 22 -28 -10Z',
          wash(-34, 16, '#ff9d3f', '#df6527'), ink, 3.5);
        oval(0, 4, 21, 12, '#fff2cf', null);
        if (mirror) {
          line('M-15 -5Q-10 -12 -5 -5M5 -5Q10 -12 15 -5', ink, 3.2);
        } else {
          oval(-11, -5, 4.5, 5.5, '#2b1a22');
          oval(11, -5, 4.5, 5.5, '#2b1a22');
          oval(-10, -7, 1.8, 2, '#fff');
          oval(12, -7, 1.8, 2, '#fff');
        }
        oval(0, 2, 4, 3, '#7b2c2a');
        line('M-6 8Q0 13 6 8', ink, 2.4);
      });
    });
  }

  function hat(colour, tied, cheer) {
    const shades = wash(-103,18,'#9478ba','#745194','#472d5f');
    // Crooked crown with two overlapping patches and their hand stitches.
    path('M-101 0C-53 -31 -74 -131 44 -96Q70 -87 100 -95Q94 -72 54 -67L110 -6Z',shades,ink,5);
    path('M33 -85Q53 -66 90 -91Q68 -85 33 -85L70 -27L30 -34Z','#49315e');
    line('M-56 -56Q-26 -110 31 -91','#cba0dc',5);
    path('M-51 -66L-16 -76L-7 -39L-42 -29Z','#a5c8e2',ink,2.5);
    path('M-17 -50L5 -57L12 -33L-10 -26Z','#d0a2ca',ink,2.5);
    line('M-54 -60L-47 -61M-49 -48L-42 -50M-40 -72L-37 -66M-29 -75L-26 -69M-20 -46L-12 -49M-16 -37L-8 -39M-5 -58L-4 -51',ink,2.6);
    path('M-83 -20Q-10 -44 86 -35L99 -18Q23 -27 -99 3Z',wash(-38,-4,'#fff1a9','#f7aa3d','#bb6e2f'),ink,3.3);
    line('M-80 -16Q-25 -34 46 -32','#fff4ba',3.4);
    path('M-148 31C-131 -9 7 -48 126 -9Q165 5 143 20Q127 30 101 22C55 4 -68 8 -115 33Q-145 47 -148 31Z',
      wash(-21,35,'#a586c5','#805493','#472f5c'),ink,5);
    line('M-140 26Q-86 -17 19 -20M60 -19Q105 -15 127 -5','#cf9ed3',4);
    line('M-133 31Q-12 -19 135 13','#efae57',3.6);
    if (tied) at(92,-23,1.04 + .16 * sin(cheer * PI),-.35 * (1 - cheer), () => bow(colour));
    else {
      oval(89,-23,14,14,gold,ink,3);
      oval(86,-29,6,4,cream);
    }
  }

  function eye(x, y, gaze, happy, blink) {
    at(x,y,1,0, () => {
      if (happy || blink) {
        line('M-14 4Q-3 -13 13 1','#41202a',6);
        line('M-12 2L-17 -1',ink,3);
        return;
      }
      oval(0,0,16,20,'#fff3d9',ink,3);
      oval(gaze,1,12,18,wash(-16,19,'#271623','#47232c','#a35b2f'),ink,2);
      oval(gaze,-1,8,12,'#2e1823');
      oval(gaze - 5,-8,5.4,6,'#fffef2');
      oval(gaze + 4,6,2.8,3,'#fff1a8');
      line('M-16 -6Q-4 -29 15 -11M-13 -11L-20 -14','#45202a',4);
    });
  }

  function bramble(gaze, tilt, cheer, blink, colour, attached) {
    at(220,127,1,0, () => {
      const hair = wash(0,175,'#4c2733','#8b4634','#492838');
      const skin = wash(17,117,'#934939','#cb7449','#e99a61');
      const cloth = wash(110,208,'#a279b9','#744991','#583375');
      path('M-99 1C-128 40 -84 72 -125 102Q-161 128 -128 148Q-116 162 -139 176Q-89 197 -64 167L67 187C107 202 150 167 130 125Q161 129 160 95Q128 127 123 74Q133 6 82 -12Q-11 -51 -99 1Z',
        hair,ink,5);
      line('M-104 24C-99 109 -154 105 -133 133M108 40Q139 122 87 126Q147 140 112 173','#bd6940',5);
      line('M-120 151Q-90 168 -79 128M117 120Q152 122 152 109','#f3954f',3);
      // Purple coat and a gold star clasp.
      path('M-92 189Q-82 90 -28 90H34Q83 93 95 189Z',cloth,ink,4.5);
      path('M-44 109L4 128L-17 151L-58 119ZM53 104L3 128L31 149L60 117Z','#b58ac4',ink,3);
      line('M4 128V187','#402045',4);
      line('M10 145V187',gold,3);
      star(-38,164,1.18);
      star(46,157,.88);
      star(6,131,1.47);
      // Round cheeks and scalloped fringe.
      for (const dir of [-1,1]) {
        oval(dir * 84,60,18,21,'#c47049',ink,4);
        oval(dir * 89,62,8,9,'#a5513d');
        oval(dir * 87,82,6,8,gold,ink,2);
      }
      path('M-83 12Q-91 69 -65 95C-21 134 58 120 79 78Q92 46 78 1Q36 -27 -83 12Z',skin,ink,4.6);
      path('M-89 45Q-106 0 -60 -17Q24 -40 80 -12L88 52Q67 46 45 16Q21 44 -25 26Q-10 25 -5 16Q-28 41 -56 31L-49 18Q-64 40 -89 45Z',hair,ink,3.5);
      line('M-77 33Q-49 16 -46 10M-34 24Q-7 20 0 7M21 26Q41 21 45 12','#ce7544',3.4);
      for (const dir of [-1,1]) {
        const x = dir * 55;
        oval(x,79,17,9,'#da594a88');
        oval(x,78,3,2,'#ffc586');
        oval(x + 9,81,2.1,2,'#8e4633');
        oval(x - 8,75,2,2,'#8e4633');
        eye(dir * 37,56,gaze,cheer > 0,blink);
      }
      line('M3 71L7 75L3 77','#984935',3);
      if (cheer) {
        path('M-20 85Q6 94 27 83Q16 110 -2 105Q-14 104 -20 85Z','#7d2c38',ink,3);
        path('M-10 100Q0 93 14 99Q2 109 -10 100Z','#fd9384');
      } else if (tilt) oval(6,94,8,9,'#742b38',ink,2);
      else line('M-9 90Q3 101 22 87',ink,4);

      at(0,tilt * 28,1,tilt * .54, () => hat(colour,attached,cheer));
      // Cheering sleeves pivot at the shoulder. The fists return to the rail.
      for (const dir of [-1,1]) {
        c.save();
        c.scale(dir,1);
        at(59,152,1,-cheer * 1.71, () => {
          path('M-4 -15Q30 -38 65 14L56 44Q13 57 -6 25',cloth,ink,4);
          line('M6 -13Q19 -20 38 -2','#ce9dc7',4.5);
          path('M41 4Q53 -4 71 9L67 23Q50 16 36 22Z','#e7a447',ink,3);
          path('M39 19Q55 8 72 19Q90 47 72 48Q65 55 54 50Q39 56 33 44Q22 44 25 34Q26 27 39 19Z',
            wash(17,52,'#f6af72','#d47c49','#ab563b'),ink,3.8);
          line('M34 43L36 34M54 49L53 38M71 47L68 35','#954432',2.7);
          line('M39 23Q53 17 63 21','#ffda9e',3);
        });
        c.restore();
      }
    });
  }


  function magpie(x, hop, wing, look, proud, turn) {
    // Duck under the brim while stepping past Bramble. Keep both faces readable.
    const near = smooth((248 - Math.abs(x - 220)) / 118);
    const scale = .98 - near * .55;
    oval(x,325,54 * scale,6,'#5a2e2f63');
    at(x,325 - hop * (64 - 49 * near),scale,0, () => {
      if (turn) c.scale(-1,1);
      const blue = wash(-118,-15,'#385970','#15526b','#352845');
      const brass = wash(-98,-34,'#ffdb77','#e19a35','#aa5233');
      // Toes, long iridescent tail and cream bib.
      for (const leg of [-22,18]) {
        at(leg,-22,1,hop * .36, () => {
          line('M1 -11L0 13L-8 20M-18 16L-1 13L11 18',ink,8);
          line('M1 -11L0 13L-8 20M-18 16L-1 13L11 18','#eab455',3);
        });
      }
      path('M31 -59Q68 -65 104 -112Q111 -88 91 -72Q127 -103 126 -80Q100 -31 40 -28Z',blue,ink,4.4);
      line('M54 -43Q89 -65 101 -94M71 -46Q105 -64 117 -79','#4ab9b5',5);
      path('M-22 -122C-105 -90 -72 -18 -4 -21Q72 -18 65 -77Q63 -128 -22 -122Z',
        wash(-106,-22,'#fffcef','#f9eaca','#cea582'),ink,4.6);
      path('M-30 -119L9 -100L35 -109Q68 -72 45 -44L4 -33L-16 -44L-33 -33Q-91 -49 -52 -111Z',brass,ink,4);
      path('M-41 -103L-14 -70L12 -103Z','#fff4cb',ink,3);
      line('M-13 -70L-16 -46M-44 -88L-17 -66L3 -73',ink,3);
      oval(-6,-53,5,5,gold,ink);
      star(15,-68,1);
      at(32,-97,1,-wing * 1.72, () => {
        path('M0 0C31 -5 49 25 30 48Q12 67 -18 59Q-11 50 -11 43Q-17 45 -24 43C-17 30 -21 6 0 0Z',blue,ink,4.3);
        path('M-17 22Q-14 -6 8 1Q29 7 32 28Q11 13 -17 22Z','#fdf3d5',ink,3);
        line('M-11 37L-2 26M-5 49L9 31M9 52L22 35','#4ab4b3',4.4);
      });


      at(-22,-136,1,look, () => {
        path('M-45 27C-75 -32 -23 -65 -10 -58L-23 -73Q-2 -75 19 -63L13 -73Q84 -54 63 -1Q56 41 27 36Q-23 66 -45 27Z',
          wash(-70,50,'#4c5365','#263444','#271e34'),ink,5);
        line('M-43 -29Q-32 -49 -8 -47M-2 -64Q10 -59 20 -48M27 -56Q53 -35 55 -11','#4e8091',5);
        path('M-48 13Q-3 26 23 -7Q55 3 38 31Q16 58 -30 42Q-44 34 -48 13Z',
          wash(0,47,'#fffdf0','#ffe8bb'),ink,3.2);
        oval(18,19,13,7,'#ee8465aa');
        // A brass key hangs from the beak and swings independently.
        at(-70,20,1,-look + .3 * wing, () => {
          line('M0 13V50H15V42H7V34H18',ink,11);
          line('M0 13V50H15V42H7V34H18',gold,5);
          oval(0,0,13,14,null,ink,11);
          oval(0,0,13,14,null,gold,5);
          line('M-11 -5Q-6 -14 2 -13M-1 19V34',cream,2);
        });
        path('M-39 -1Q-63 -6 -86 16Q-63 11 -54 22Q-34 19 -34 9Z','#8b653f',ink,3.8);
        path('M-39 -1Q-67 -8 -86 16Q-53 4 -34 9Z','#efab46',ink,3);
        line('M-69 8Q-54 0 -44 3','#ffee94',3);
        if (proud) line('M-32 -1Q-17 -24 -1 -3',cream,5.6);
        else {
          oval(-14,-7,22,24,'#ffe5ab',ink,3.5);
          oval(-17,-8,16,20,'#472832',ink,3);
          oval(-19,-11,12,15,'#231d26');
          oval(-22,-18,6,7,'#fffce4');
          oval(-10,-3,3,3,'#ffda90');
          line('M-33 -32Q-24 -41 -6 -34',cream,3.7);
        }
      });
    });
  }

  // Keep each note shorter than the next beat. On interruption the next hop
  // starts where the last one was actually painted.
  let scene, frame, started, destroyed = false;
  let birdX = 778, from = birdX;
  function draw(now) {
    const {at: bar, colour, result, bow: pipBow = null, mirror = false, showPip = false, wag = 0} = scene;
    const t = motion.matches ? 2 : Math.max(0, (now - started) / 1000);
    const tangle = result === 'tangle';
    const happy = result === 'tied' || result === 'song';
    const target = bar == null ? 778 : 1000 * bar;
    const perch = Math.max(73, Math.min(871, target));
    const moving = bar != null || from !== perch;
    const step = moving ? clamp(t / .215) : 1;
    birdX = from + (perch - from) * smooth(step);
    const hop = sin(step * PI) + (happy ? sin(PI * clamp((t - .22) / .45)) : 0);
    const tilt = tangle ? smooth((t - .35) / .17) + .12 * sin(2 * PI * clamp((t - .52) / .34)) : 0;
    const cheer = happy ? smooth((t - .09) / .35) : 0;
    const look = tangle
      ? -.45 * smooth(t / .15) + 1.28 * smooth((t - .28) / .13) - .68 * sin(PI * clamp((t - .54) / .32))
      : .09 - .3 * sin(PI * step);
    c.drawImage(meadow,0,0,1000,360);
    bramble(5 * Math.tanh((birdX - 220) / 180),tilt,cheer,tangle && t > .33 && t < .44,colour,!tangle);
    if (showPip || pipBow) {
      if (showPip || mirror) waterTrough(pipBow, mirror);
      pipAtGate(pipBow, mirror, wag);
    }
    if (bar != null) {
      const glow = {red:'#ff6856',blue:'#65c9ff',gold:'#ffdc5f'}[colour] || cream;
      light(target,325,51,glow + 'b0');
      glint(target,343,.9,glow);
    }
    magpie(birdX,hop,hop + cheer * .5,look,cheer > .6,birdX < 425);
    if (tangle) {
      const p = smooth(t / .4);
      const a = tilt * .54;
      const endX = 220 + 92 * cos(a) + 23 * sin(a);
      const endY = 127 + tilt * 28 + 92 * sin(a) - 23 * cos(a);
      at(target + (endX - target) * p, 351 + (endY - 351) * p - sin(p * PI) * 120,
        .65 + .39 * p, a + .5 * sin(p * PI * 2), () => bow(colour));
      if (tilt) line('M370 171L395 166M368 182L387 188',ink,4);
    }
    if (happy) {
      const p = smooth(t / .82);
      for (let i = 0; i < 12; i++) {
        const x = 230 + (134 + 58 * p) * cos(i * 2.4);
        const y = 165 + 90 * sin(i * 2.4) - 21 * p;
        glint(x,y,.8 + sin(PI * p) + .27 * cos(i),i % 2 ? '#ffef7a' : '#fffcdd');
      }
    }
    if (t < (result ? .9 : moving ? .215 : 0)) frame = requestAnimationFrame(draw);
  }

  function settle() {
    if (!scene || !motion.matches) return;
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  motion.addEventListener('change', settle);
  return {
    show(next) {
      if (destroyed) return;
      cancelAnimationFrame(frame);
      scene = {...next};
      from = birdX;
      started = performance.now();
      draw(started);
    },
    destroy() {
      destroyed = true;
      scene = null;
      cancelAnimationFrame(frame);
      motion.removeEventListener('change', settle);
      meadow.width = 0;
    }
  };
}
