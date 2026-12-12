// Léon's boat and the paper gifts. The caller owns the water, string and clock.
const {sin, cos, PI} = Math;
const ink = '#4b2b30', cream = '#fff6ce', honey = '#ffd469';
const blue = '#1d4962', white = '#ffffef';

function at(c, x, y, size, angle, draw) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.rotate(angle);
  c.lineJoin = c.lineCap = 'round';
  draw();
  c.restore();
}
function wash(c, top, bottom, ...colours) {
  const gradient = c.createLinearGradient(0,top,0,bottom);
  colours.forEach((colour, i) => gradient.addColorStop(i / (colours.length - 1), colour));
  return gradient;
}
function paint(c, shape, fill, stroke, width) {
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
function path(c, d, fill, stroke, width = 2) {
  paint(c,new Path2D(d),fill,stroke,width);
}
function line(c, d, stroke = ink, width = 2) {
  path(c,d,null,stroke,width);
}
function oval(c, x, y, rx, ry, fill, stroke, width = 2, angle = 0) {
  const shape = new Path2D();
  shape.ellipse(x,y,rx,ry,angle,0,2 * PI);
  paint(c,shape,fill,stroke,width);
}
function sparkle(c, x, y, size) {
  at(c,x,y,size,0, () => {
    path(c,'M0 -10Q2 -1 8 0Q1 2 0 10Q-2 1 -8 0Q-1 -2 0 -10Z',cream,'#cd7e29',1.8);
  });
}

// A damp cap and a very long beak.
function leon(c, splash) {
  const plumage = wash(c,-32,41,'#78efdd','#0eb7bf','#246995','#273354');
  path(c,'M-22 6Q-35 25 -61 28Q-54 41 -31 36L-44 44L-8 42Z',plumage,ink,3);
  path(c,'M18 -12Q48 10 31 45L-24 50Q-56 9 -24 -18Z',
    wash(c,-8,42,'#eb7634','#ffb239','#ffe6a4'),ink,3.5);
  path(c,'M-37 -11L-63 7L-55 8L-60 22Q-43 20 -26 -1Z','#cc3f3c',ink,2.6);
  path(c,'M-34 -9Q7 5 33 -11L39 3Q7 22 -37 4Z',wash(c,-10,10,'#ff8a64','#cc2d35'),ink,3);
  line(c,'M-22 3Q1 11 29 1','#ffe394',2.4);
  oval(c,22,10,6,6,honey,ink,2);
  path(c,'M-30 3Q0 -1 -5 24Q-19 43 -52 34L-45 29L-58 29Q-41 20 -30 3Z',plumage,ink,3);
  line(c,'M-39 26L-25 17M-30 29L-17 20M-19 31L-11 24','#82eee4',3.4);
  oval(c,-25,11,3,2,cream);
  oval(c,-17,9,3,2,cream);
  path(c,'M-39 -54Q-53 -49 -60 -50L-49 -39L-61 -34L-45 -29Q-39 4 5 3Q41 5 44 -34Q42 -62 12 -71Q-19 -77 -39 -54Z',
    wash(c,-71,0,'#51e6e5','#1684aa','#1c4264'),ink,3.6);
  line(c,'M-50 -46L-24 -51M-47 -35L-33 -36M-38 -24L-29 -28','#87eddf',3);
  path(c,'M-35 -18Q-18 -21 -13 -33L33 -34L40 -16Q20 12 -14 -1Q-32 -7 -35 -18Z',
    wash(c,-33,0,white,'#ffeabd'),ink,1.9);
  path(c,'M-26 -32Q-22 -52 -2 -52Q27 -62 36 -29Q26 -12 2 -11Q-25 -12 -26 -32Z',
    wash(c,-51,-12,'#ffd379','#ef7a2d'),'#8b4228',1.9);
  path(c,'M-21 -31Q-47 -28 -43 -14L-30 -13Q-21 -13 -17 -20Z',cream,blue,2);
  oval(c,12,-35,17,18,cream,ink,3);
  oval(c,15,-34,13.5,15.5,'#4a2527',ink,2);
  oval(c,17,-36,10,12,'#271e2a');
  oval(c,11,-41,5.5,5.5,white);
  oval(c,20,-30,2.7,2.7,cream);
  oval(c,-10,-21,9,4,'#e45739');
  line(c,'M-2 -54Q8 -63 21 -56','#28304b',3.5);
  // The bill opens into a smile underneath the darker upper half.
  path(c,'M32 -27L73 -20Q43 -4 31 -10Q23 -15 32 -27Z','#e27432',ink,2.7);
  path(c,'M30 -23L62 -20L34 -14Z','#7a322c');
  path(c,'M28 -20Q32 -36 42 -35L76 -21Q54 -23 28 -20Z',
    wash(c,-35,-20,'#7895a0','#253e55'),ink,2.8);
  line(c,'M38 -31L50 -29','#d2e5d9',2.4);
  // A little stamped envelope above the peak of his cap.
  at(c,-5,-62,1,-.13, () => {
    path(c,'M-32 4Q-57 -17 -29 -26Q4 -39 29 -27Q46 -22 33 -2Z',
      wash(c,-33,0,'#64a6cd','#285389','#182e52'),ink,3.5);
    line(c,'M-34 -13Q-28 -23 -5 -25','#98d6dd',3.2);
    path(c,'M-32 -8Q-4 -18 34 -10L34 2Q2 -3 -32 6Z','#db4337',ink,2.6);
    path(c,'M-30 1Q-8 -10 35 -4Q65 0 41 7Q14 4 -19 10Z','#243452',ink,2.7);
    line(c,'M-18 5Q1 -2 42 0',honey,2.5);
    path(c,'M-4 -23L15 -24L16 -11L-3 -10Z',honey,ink,2.3);
    line(c,'M-3 -22L6 -16L15 -23',ink,1.8);
    path(c,'M-41 -18Q-34 -27 -22 -27Q-18 -24 -26 -22Q-20 -16 -33 -15Q-37 -2 -41 -10Z',
      '#85e8f0',blue,1.9);
    oval(c,-36,-21,4,2,white);
    oval(c,-38,-2 + 6 * splash,3,4.5,'#7de3f2',blue,1.5);
  });
}

function bell(c, swing) {
  line(c,'M-157 34V-40Q-157 -56 -142 -56H-127Q-111 -55 -121 -44Q-128 -40 -131 -48',ink,10);
  line(c,'M-157 34V-40Q-157 -56 -142 -56H-127Q-111 -55 -121 -44Q-128 -40 -131 -48','#bd7442',5);
  line(c,'M-158 -9V-40Q-157 -56 -143 -57','#ffc468',2.1);
  at(c,-138,-51,1,-.09 + .17 * swing, () => {
    oval(c,0,6,6,7,null,ink,5.2);
    oval(c,0,6,6,7,null,honey,2.1);
    line(c,'M0 45Q-5 55 3 62',ink,6);
    line(c,'M0 45Q-5 55 3 62','#e3b172',3);
    path(c,'M-21 39Q-14 35 -14 24Q-13 10 0 11Q14 11 14 25Q14 34 21 39L21 43H-21Z',
      wash(c,10,41,'#f5a52a','#ffdd65','#ca6c18','#ffd55b'),ink,3);
    line(c,'M-10 30Q-10 18 -4 17','#fffbd0',3.3);
    line(c,'M-16 35Q0 39 16 35','#843c20',2);
    oval(c,0,43,21,5,ink,ink,2);
    oval(c,0,43,19,4,null,honey,1.8);
    oval(c,0,46,6,6,honey,ink,2.2);
    oval(c,-2,44,2,2,white);
  });
}

function hull(c) {
  path(c,'M-162 21C-73 57 89 52 165 12Q152 68 84 88Q16 106 -90 90Q-148 81 -162 21Z',
    wash(c,25,94,'#df914e','#ba5c32','#793a2a'),ink,4.4);
  path(c,'M-157 35C-84 65 87 61 159 26L149 48C74 78 -80 80 -151 56Z',
    wash(c,33,71,'#4dc8ce','#26759a','#264361'),ink,2.8);
  line(c,'M-151 54C-65 80 78 76 148 46',cream,3.5);
  line(c,'M-137 68Q-18 108 128 64','#723724',2.7);
  line(c,'M-129 73Q-85 85 -37 86M27 84L65 81M92 75L117 69','#f0a248',2.5);
  path(c,'M129 60Q147 40 151 18L166 10Q162 41 129 60Z',
    wash(c,12,63,'#ffcf61','#c47124'),ink,2.5);
  path(c,'M-162 14C-100 42 72 54 165 6L164 21C76 68 -91 57 -162 29Z',
    wash(c,12,53,'#ffde85','#d78435'),ink,3.4);
  line(c,'M-158 19C-94 47 73 56 162 11','#fff5b6',3.3);
  for (const [x,y] of [[-148,26],[-109,34],[-44,44],[1,45],[74,39],[148,22]]) {
    oval(c,x,y,3.4,3.4,honey,ink,1.8);
  }
  // Cork ring tied to the rail with a loop of flax rope.
  at(c,-75,58,1,.1, () => {
    line(c,'M-18 -15Q-39 -20 -30 3Q-25 24 -15 18M16 -17Q36 -24 29 5Q28 23 15 17M-13 20Q-4 36 13 20',ink,5);
    line(c,'M-18 -15Q-39 -20 -30 3Q-25 24 -15 18M16 -17Q36 -24 29 5Q28 23 15 17M-13 20Q-4 36 13 20','#f7c278',2.4);
    oval(c,0,0,20,20,null,ink,16);
    oval(c,0,0,20,20,null,cream,10);
    for (let i = 0; i < 4; i++) {
      at(c,0,0,1,.5 + i * PI / 2, () => {
        path(c,'M-7 -25Q0 -28 7 -25L4 -14Q0 -15 -4 -14Z','#e34634',ink,1.7);
        line(c,'M-4 -23H3','#ffa879',2.6);
      });
    }
  });
}

function drop(c, x, y, radius, angle) {
  at(c,x,y,radius,angle, () => {
    path(c,'M0 1.5Q-2 -1 0 -1.5Q2 -1 0 1.5Z','#65d7ee','#fffef3',.38);
    oval(c,-.2,-.8,.21,.31,white);
  });
}

export function paintBoat(ctx, x, y, {splash = 0, lean = 0, wake = 0} = {}) {
  at(ctx,x,y,1,0, () => {
    ctx.setLineDash([]);
    if (wake) {
      ctx.save();
      ctx.scale(Math.sign(wake),1);
      ctx.globalAlpha *= Math.abs(wake);
      path(ctx,'M-69 99Q-214 114 -306 80Q-216 97 -244 71Q-185 94 -206 66Q-157 87 -93 77Z',
        wash(ctx,66,106,'#edfddd','#79e4e2','#1985ad'),white,3);
      line(ctx,'M-119 98Q-178 105 -250 89M-279 74L-307 66M-198 106L-232 102',white,4);
      for (let i = 0; i < 4; i++) drop(ctx,-172 - i * 19,51 + i * 6,5 - i * .6,-.65);
      ctx.restore();
    }
    oval(ctx,1,90,151,15,'#1b696488');
    line(ctx,'M-156 93Q-130 105 -59 104M14 106L48 105M83 102Q138 99 154 91','#b5f7ed',4);
    at(ctx,0,0,1,.047 * lean, () => {
      path(ctx,'M-162 16Q-29 -8 165 8Q68 99 -162 23Z',
        wash(ctx,4,48,'#763724','#b46638'),ink,3.8);
      line(ctx,'M-144 17Q-26 1 138 10','#f6b462',4);
      for (const u of [-12,41,95]) {
        at(ctx,u,9,1,0, () => {
          path(ctx,'M0 0H15L1 32H-16Z',wash(ctx,0,32,'#e49e58','#8e502e'),ink,2.5);
          line(ctx,'M2 2H12M-10 26L1 4','#ffd278',2);
        });
      }
      at(ctx,-66,-9 - 4 * splash,1,.045 * lean - .056 * splash, () => leon(ctx,splash));
      bell(ctx,lean + splash);
      hull(ctx);
    });
    for (const dir of [-1,1]) {
      ctx.save();
      ctx.scale(dir,1);
      at(ctx,119,88,.72 + splash * .26,0, () => {
        path(ctx,'M-47 7Q-26 0 -25 -10Q-9 -6 -3 -15Q3 -5 11 -10Q26 -26 30 -23L28 -10Q45 -17 50 -6Q27 -4 4 6Z',
          wash(ctx,-23,8,'#f1fff6','#82e0ec','#3cb4cd'),'#effff8',2.6);
        line(ctx,'M-41 12Q-5 16 22 6',white,2.6);
      });
      if (splash > 0) {
        for (let i = 0; i < 4; i++) {
          drop(ctx,112 + 15 * i,78 - splash * (32 + (i * 57 % 88)),splash * (4 + i % 2 * 2),.43 - i * .3);
        }
      }
      ctx.restore();
    }
    if (splash > 0) {
      // A last splash tumbles back off his cap.
      at(ctx,-90,-85,splash,-.4, () => {
        path(ctx,'M-19 -3Q-16 -14 -10 -6Q-15 -22 -5 -20Q-2 -7 1 -13Q9 -25 17 -19Q7 -15 6 -6Q24 -18 21 -6Q10 6 -1 1Z',
          wash(ctx,-22,4,white,'#86ebfa','#28aeca'),blue,2.2);
        line(ctx,'M-11 -4Q-6 0 6 -6','#ecffff',3);
      });
      drop(ctx,-124,-61 - 37 * splash,6 * splash,-.41);
      drop(ctx,-145,-50 - 24 * splash,4 * splash,-.68);
      drop(ctx,-13,-58 - 39 * splash,5 * splash,.65);
    }
  });
}


function pinwheel(c, t) {
  line(c,'M-3 -7L8 45',ink,8);
  line(c,'M-3 -7L8 45','#f1b15d',4);
  at(c,-1,-6,.88,-.18 - (1 - t) ** 2 * PI * 3, () => {
    // Each paper vane folds back onto the same brass pin.
    const colours = [
      ['#ffae73','#ec4b39','#a52635'], ['#fff5a1','#efae21','#b95824'],
      ['#99ebdf','#2195bb','#245586'], ['#cfec86','#68ae48','#2d7659']
    ];
    colours.forEach(([light,mid,dark],i) => {
      at(c,0,0,1,i * PI / 2, () => {
        path(c,'M0 0L-36 -34L1 -32Q18 -17 0 0Z',wash(c,-33,-2,light,mid),ink,3);
        path(c,'M0 0Q-4 -23 -36 -34Q7 -33 0 0Z',dark,ink,2);
        line(c,'M-13 -29Q-1 -26 0 -15',light,2.7);
      });
    });
    oval(c,0,0,8,8,'#ffbd39',ink,2.8);
    oval(c,-2,-2,3,3,cream);
  });
}

function paperStar(c, t) {
  const pop = sin(PI * t);
  // Open five pleats like a fan. The inner corners of adjacent points
  // meet, leaving a bright face and a shadow on either side of each crease.
  const fold = .2 * PI * (.09 + .91 * t * t * (3 - 2 * t));
  const x = 23 * sin(fold), y = -23 * cos(fold);
  at(c,0,3,1 + .1 * pop,.18 * pop, () => {
    const gold = wash(c,-49,0,'#fff997','#ffce32','#ef922a');
    for (let i = -2; i <= 2; i++) {
      at(c,0,0,1,i * 2 * fold, () => {
        path(c,`M0 0L${-x} ${y}L0 -48L${x} ${y}Z`,gold);
        path(c,`M0 1L0 -48L${x} ${y}Z`,i % 2 ? '#f08c34' : '#e17629');
        line(c,'M0 -43V-3','#9d4b21',1.7);
        line(c,'M-3 -31L-3 -7','#fff6a6',2.5);
        line(c,`M${-x} ${y}L0 -48L${x} ${y}`,ink,3.4);
      });
    }
    oval(c,0,0,4.8,4.8,'#ff8528',ink,1.7);
    oval(c,-1,-1,2,2,cream);
  });
  sparkle(c,34,-30,.75 + .49 * pop);
  sparkle(c,-34,-26,.65 + .41 * pop);
}

function flowers(c, t) {
  const blossoms = [[-26,-3,'#ff8569'],[25,-3,'#ffda43'],[0,-25,'#fff6d6']];
  // The three stems uncoil from the knot in succession, carrying their buds.
  const buds = blossoms.map(([x,y,colour],i) => {
    const open = Math.min(1,Math.max(0,1.5 * t - i * .25));
    const spring = 1 - (1 - open) ** 2 * cos(open * 2 * PI);
    const tipX = x * spring, tipY = 30 + (y - 30) * spring;
    const stem = `M${4 - i * 4} 43Q0 21 ${tipX} ${tipY}`;
    line(c,stem,ink,6);
    line(c,stem,'#80ae3d',3.2);
    return {tipX,tipY,colour,open};
  });
  for (const dir of [-1,1]) {
    c.save();
    c.scale(dir,1);
    at(c,0,28,1 - .85 * (1 - t) ** 2,0, () => {
      path(c,'M3 0Q17 -23 42 -13Q31 7 3 0ZM1 -32Q7 -58 27 -65Q29 -42 1 -32Z',
        wash(c,-58,0,'#cfeb72','#57a83f','#258060'),'#2f5433',2.2);
      line(c,'M9 -3L31 -10M9 -38L22 -57','#39733d',2);
    });
    path(c,'M0 27Q23 17 22 29Q22 38 10 33L19 44L7 42L0 32Z','#ef6547',ink,2.2);
    c.restore();
  }
  oval(c,0,29,6,5,'#ffc759',ink,1.8);
  buds.forEach(({tipX,tipY,colour,open},i) => {
    at(c,tipX,tipY,.14 + .86 * open + .15 * sin(open * PI),open - 1, () => {
      for (let petal = 0; petal < 5; petal++) {
        at(c,0,0,1,petal * PI * .4, () => {
          oval(c,0,-11,9,10,colour,ink,2);
          oval(c,-3,-14,2,4,'#fff7c8b5');
        });
      }
      oval(c,0,0,8,8,i === 1 ? '#ba532d' : '#f39c27',ink,2);
      oval(c,-2,-2,3,3,cream);
    });
  });
}

export function paintGift(ctx, gift, x, y, size, t = 1) {
  at(ctx,x,y,size / 104 * (.44 + .56 * (1 - (1 - t) ** 3)),0, () => {
    ctx.setLineDash([]);
    if (gift === 'pinwheel') pinwheel(ctx,t);
    if (gift === 'star') paperStar(ctx,t);
    if (gift === 'flowers') flowers(ctx,t);
  });
}

export function paintCard(ctx, gift, x, y, size, held = 0) {
  at(ctx,x,y,size / 100,-.13 * held, () => {
    ctx.setLineDash([]);
    const trim = 'M-48 -44Q-48 -48 -42 -48H44Q48 -48 48 -43V33L34 48H-43Q-48 48 -48 43Z';
    if (held) {
      ctx.save();
      ctx.globalAlpha *= held;
      line(ctx,trim,'#713823',14);
      line(ctx,trim,'#fff78b',10);
      sparkle(ctx,47,-46,1.1);
      sparkle(ctx,-47,26,.74);
      ctx.restore();
    }
    // Folded corner, short stitching and two damp spots in the paper.
    path(ctx,trim,
      wash(ctx,-47,47,'#fffcde','#fff1c4','#edd397'),ink,3);
    path(ctx,'M47 32Q40 36 31 32Q35 39 33 48Z','#f6b65f',ink,2.1);
    ctx.setLineDash([4,4]);
    line(ctx,'M26 42H-42V-42H42V26','#b86546',1.5);
    ctx.setLineDash([]);
    oval(ctx,-32,32,8,6,'#61a99743');
    oval(ctx,-24,36,4,3,'#61a99751');
    paintGift(ctx,gift,0,0,83);
  });
}
