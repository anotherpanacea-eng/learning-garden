// Six original cut-paper shop fronts, aligned with the native street controls.
// Art only: no text, hit testing, animation clock or saved state lives here.
const INK = '#60493e';
const TAU = Math.PI * 2;
export function paintStreet(c, v, t) {
  const time = Math.max(0, Math.min(1, Number(t) || 0));
  const visited = new Set(Array.isArray(v.asked) ? v.asked : []);
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  c.clearRect(0, 0, 720, 460);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  function path(d, fill, stroke = INK, width = 1.8) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, rx, ry, fill, stroke = null, width = 1.5) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function box(x, y, w, h, r, fill, stroke = null, width = 1.8) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function gradient(x, y, x2, y2, a, b) {
    const g = c.createLinearGradient(x, y, x2, y2); g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function glow(x, y, r, alpha = .4) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,217,121,${alpha})`); g.addColorStop(1, 'rgba(255,217,121,0)');
    c.fillStyle = g; c.fillRect(x-r, y-r, r*2, r*2);
  }
  function leaves(x, y, scale = 1, color = '#73977a') {
    c.save(); c.translate(x,y); c.scale(scale,scale);
    path('M0 0q-5-16-2-27m2 25q10-12 15-19',null,'#66836a',1.7);
    for(const [px,py,a] of [[-5,-19,-.6],[3,-12,.5],[10,-13,-.6],[15,-22,.7]]) {
      c.save(); c.translate(px,py); c.rotate(a); oval(0,0,4,8,color); c.restore();
    } c.restore();
  }
  function flower(x,y,size=1,color='#eaa58e') {
    c.save();c.translate(x,y);c.scale(size,size);
    path('M0 8V-5m0 10q-9-10-10-2 3 7 10 5',null,'#698263',1.7);
    for(let i=0;i<5;i++) oval(Math.cos(i*TAU/5)*4.5,-8+Math.sin(i*TAU/5)*4.5,3.7,3.7,color);
    oval(0,-8,2.4,2.4,'#d4a249'); c.restore();
  }
  function pot(x,y,scale=1) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    path('M-13-14H13L9 8Q0 12-9 8Z','#c58a6b','#805d48',1.5);
    box(-15,-18,30,7,2,'#e1a581','#805d48',1.5);
    flower(-5,-18,.85);flower(6,-23,.9,'#f4d3a2');c.restore();
  }
  function window(x,y,w,h,lit,arched=false) {
    const top = arched ? Math.min(w/2,h*.4) : 4;
    if(lit) glow(x+w/2,y+h/2,w*1.4,.26*ease(time/.7));
    box(x-3,y-3,w+6,h+6,[top+2,top+2,3,3],'#e8cf9c','#786348',1.5);
    box(x,y,w,h,[top,top,2,2],gradient(x,y,x+w,y+h,lit?'#fff4b6':'#b7d4cb',lit?'#efb65f':'#7da69f'),'#6b7761',1.2);
    path(`M${x+w/2} ${y+2}V${y+h}M${x} ${y+h*.55}h${w}`,null,'#ddd1a7',2);
    path(`M${x+5} ${y+6}l${w*.2} 0M${x+5} ${y+10}v${h*.2}`,null,'#fff8d9',1.6);
    box(x-6,y+h+2,w+12,5,1,'#b68b5d','#796449',1);
  }
  function door(x,y,w,h,color,lit,arch=true) {
    box(x-3,y-4,w+6,h+5,[arch?w/2+3:4,arch?w/2+3:4,2,2],'#b39270',INK,1.6);
    box(x,y,w,h,[arch?w/2:3,arch?w/2:3,1,1],gradient(x,y,x+w,y+h,color,'#506f69'),INK,1.5);
    if(arch) {
      box(x+6,y+7,w-12,h*.28,[w*.3,w*.3,2,2],lit?'#ffe4a0':'#b4d3c5','#536b60',1);
      path(`M${x+w/2} ${y+8}v${h*.26}`,null,'#e9d4a3',1.5);
    }
    path(`M${x+7} ${y+h*.5}v${h*.35}m${w-14} 0v-${h*.35}`,null,'#a8b49a',1);
    oval(x+w-8,y+h*.58,2.6,2.6,'#ecc574','#755c39',1);
    path(`M${x-7} ${y+h+3}h${w+14}l4 6H${x-12}Z`,'#d3c7a5','#9c9078',1);
  }
  function roof(d, a, b, rows = []) {
    const p = new Path2D(d);
    c.fillStyle=gradient(-70,-80,80,15,a,b);c.fill(p);
    c.save();c.clip(p);
    for(const [y,left,right] of rows) {
      path(`M${left} ${y}Q0 ${y+5} ${right} ${y}`,null,'#f2d49f55',1.5);
      for(let x=left+(Math.round(y)%2)*7;x<right;x+=17) path(`M${x} ${y}q4 5 3 11`,null,'#4d645333',1);
    }
    c.restore();c.strokeStyle=INK;c.lineWidth=2.4;c.stroke(p);
  }
  function body(d,a,b) {path(d,gradient(-80,-20,85,85,a,b),INK,2);}
  function foundation(x=-82,w=164) {
    path(`M${x} 78l${w} -3 10 12-${w+12} 5Z`,'#d2c9aa','#a59476',1.5);
    for(let i=0;i<5;i++) path(`M${x+13+i*31} 80l-2 8`,null,'#b5a68a',1);
  }
  function chimney(x,y,color='#bca18b') {
    path(`M${x} ${y+30}v-34l14-3 8 5v29Z`,color,INK,1.5);
    path(`M${x+1} ${y+1}l14-2m-13 9 16-2m-15 11 16-2`,null,'#e0c7a8',1.5);
    path(`M${x-3} ${y-6}l18-3 9 5-20 4Z`,'#d7c2a2',INK,1.5);
  }
  function bracket(x,y) {
    path(`M${x} ${y+13}V${y-16}q0-9 9-9h24q10 0 7 8`,null,INK,3);
    path(`M${x+2} ${y-14}q14 0 22-9`,null,'#b59a64',1.6);
    oval(x+36,y-17,3.2,3.2,null,INK,1.6);
  }
  function sign(x,y,index,painter) {
    const swing=Math.sin(time*Math.PI*2.4+index*.4)*(1-ease(time/.9))*.1;
    c.save();c.translate(x,y);c.rotate(swing);
    path('M-22-34v11m44-11v11',null,'#967649',2);
    // Dark offset and a pale inset lip make the signs small physical objects.
    oval(3,5,43,32,'#553b3a33');
    oval(0,0,44,33,gradient(-20,-26,30,35,'#f9e3ab','#c49e61'),INK,2.5);
    oval(0,0,39,28,null,'#fff1c6',1.6);
    painter();c.restore();
  }
  function seal() {
    const p=ease(time/.7), bump=1+Math.sin(p*Math.PI)*.12;
    c.save();c.translate(-80,-68);c.scale(1.53*bump,1.53*bump);
    path('M-6 2-10 22-2 17 5 21 7 1Z','#eee1bd','#bda982',1);
    const edge=[];
    for(let i=0;i<16;i++){const a=i*TAU/16,r=i%2?10:11;edge.push([Math.cos(a)*r,Math.sin(a)*r]);}
    path('M'+edge.map(p=>p.join(' ')).join('L')+'Z','#b83f2e','#7a241d',1.3);
    oval(-1,-1,7.1,7.1,null,'#ffdfa6',1);
    path('M-4 3q-1-9 7-9 1 9-7 9Zm1-1 5-6',null,'#fff1ba',1.3);
    c.restore();
  }
  function cafe(lit) {
    foundation();chimney(-54,-68,'#b6a69a');
    body('M-78-26 57-32 84-12V77L-77 83Z','#f6d7a1','#d5ae7e');
    path('M57-32 84-12V77L57 70Z','#bcae82',INK,1.5);
    roof('M-91-24-65-68 52-76 96-24 59-16Z','#587f83','#356b72',[-54,-40,-27].map(y=>[y,-83,87]));
    path('M-72-23 55-27',null,'#a9c3ac',2);
    window(-64,-8,35,39,lit);door(-14,6,34,69,'#59827c',lit);
    window(32,8,23,30,lit);
    // A soft striped awning, with broad scallops instead of tiny lettering.
    path('M-81-8 59-12 66 6-83 11Z','#f2ddab',INK,1.6);
    for(let i=0;i<7;i++) path(`M${-81+i*20} -8l19-.6 7 19-21 .7Z`,i%2?'#f8e5b6':'#b96655',null);
    path('M-83 10q9 12 20 0 10 11 21-1 10 10 21-1 10 10 21-1 10 10 21-1 10 10 21-1 10 10 20-1',null,INK,1.5);
    bracket(28,-38);
    sign(64,-26,0,()=>{
      path('M20-9q20-3 14 13-4 8-15 5',null,'#6c766a',6);
      path('M-26-11H22L17 13q-18 15-38-1Z',gradient(-20,-11,12,21,'#fdf2ce','#8ab5a2'),INK,2.2);
      oval(-2,-11,24,6,'#f9e9bf',INK,1.6);oval(-2,-11,18,3,'#985d3b');
      path('M-32 19q27 8 59-2',null,'#55796f',4);path('M-18-21q-5-7 1-11m14 11q-5-8 1-12',null,'#fff4d4',2.5);
    });
    pot(-88,78,.65);pot(43,77,.55);
  }
  function bakery(lit) {
    foundation(-83,166);chimney(38,-66,'#b77e65');
    body('M-75-33 58-35 84-14V78L-75 82Z','#efb78b','#ca8469');
    path('M58-35 84-14V78L58 68Z','#b97561',INK,1.5);
    roof('M-92-31-63-77 59-77 96-24 61-18Z','#dbaa60','#b37a48',[-66,-53,-40,-27].map(y=>[y,-85,86]));
    path('M-67-79 61-79',null,'#f1cf88',3);
    door(4,-3,39,81,'#567a77',lit);
    window(-60,0,42,45,lit,true);
    // These are the damp pages already on the baker's warm windowsill.
    path('M-65 49-20 44l8 17-50 6Z','#b5a17a','#8e7859',1);
    path('M-63 46-21 42l8 17-50 5Z','#eee2bd','#a59474',1);
    path('m-57 52 29-2',null,'#92a9a24d',3);
    bracket(26,-45);
    sign(62,-33,1,()=>{
      path('M-34 6Q-35-14-12-19 11-24 30-9 41 3 28 15L-24 18Q-33 17-34 6Z',gradient(-20,-19,5,21,'#f6d489','#c08442'),INK,2.3);
      path('M-23 4q6-17 13-10M-8 2q7-16 14-10M8 0q6-13 13-6',null,'#fff0b7',5);
      path('M-27 12q27 8 54-1',null,'#ad743b',1.5);
    });
    pot(80,80,.7);
  }
  function library(lit) {
    foundation();
    body('M-73-34 53-38 83-19V77L-73 82Z','#cfb2bc','#a8849f');
    path('M53-38 83-19V77L53 68Z','#876b87',INK,1.5);
    roof('M-90-30-65-61-48-62-48-76-28-76-28-88 17-88 17-75 36-75 36-62 58-62 96-24 52-14Z','#829b83','#587967',[-71,-57,-43,-29].map(y=>[y,-89,88]));
    path('M-23-78H12',null,'#cbd0a0',2);
    door(-17,0,39,79,'#75596b',lit);
    window(-59,1,25,45,lit,true);window(33,9,19,36,lit,true);
    // Fat spines in the windows are readable as books at a glance.
    for(const [x,h,col] of [[-56,16,'#c38065'],[-49,21,'#e1c68c'],[-42,18,'#678e89'],[37,19,'#efcd90'],[44,15,'#ba7e77']])box(x,37-h,5,h,1,col,'#756652',.7);
    bracket(29,-40);
    sign(64,-28,2,()=>{
      path('M0-14Q-18-24-33-18l2 35Q-15 10 0 22 16 9 33 14l3-34Q15-25 0-14Z','#947d95',INK,2);
      path('M0-17Q-16-26-30-20l2 31Q-12 7 0 17 15 6 29 10l3-31Q14-25 0-17Z','#fff0c9','#b5a17b',1);
      path('M0-17v34m-24-27 16 4m-15 3 15 4m16-7 17-5m-16 12 15-5',null,'#bca77f',1.3);
      path('M5-17 9 8l4-4 4 3-5-26','#b36968',null);
    });
    leaves(-87,85,.8);pot(79,78,.6);
  }
  function post(lit) {
    foundation(-84,169);
    body('M-74-37 56-34 84-12V79L-74 82Z','#a4bdc4','#7295a6');
    path('M56-34 84-12V79L56 70Z','#637b91',INK,1.5);
    roof('M-91-32-61-77 53-78 97-26 57-19Z','#ad786a','#865967',[-66,-52,-38].map(y=>[y,-86,88]));
    path('M-56-81h109',null,'#d7a089',2);
    door(-17,-1,35,79,'#476c76',lit);
    window(-62,0,28,43,lit);window(30,10,24,34,lit);
    path('M-64 9h31m-30 10h30m-29 10h29',null,'#6b8e8c',1.2);
    // A post box on a stout leg; its brass slot cannot be mistaken for a window.
    path('M-59 72v12',null,'#6e5b4b',4);
    box(-72,44,28,31,7,'#b15f55',INK,1.7);
    box(-68,51,20,4,1,'#513f3d');
    path('M-65 62h13',null,'#f1bf85',1.5);
    bracket(27,-43);
    sign(63,-31,3,()=>{
      path('M-31-18H30l2 39h-63Z',gradient(-20,-17,20,25,'#fff5d3','#e2cba0'),INK,2.2);
      path('M-31-18 0 4 30-18M-31 21-10 1m42 20L11 1',null,'#ad9873',1.8);
      oval(1,5,8,8,'#658da1',INK,1.4);path('M-2 7 3 1',null,'#cfdfd3',1.3);
    });
    pot(79,80,.55);
  }
  function gate(lit) {
    // A gate is a place in its own right, not a sixth shop with another roof.
    path('M-94 77Q-70 47-42 73 1 45 44 72 75 40 99 77L98 88H-95Z','#91ac81','#668468',1.5);
    for(const x of [-78,79]) {
      path(`M${x-9} 77V-35l9-13 9 13V77Z`,'#ceac75',INK,2);
      path(`M${x-5} 70V-32`,null,'#f2d399',2);oval(x,-30,3,3,'#8e704c');
    }
    path('M-78-31Q-6-92 79-31',null,INK,13);
    path('M-78-33Q-6-94 79-33',null,'#ba9c68',8);
    for(let i=0;i<8;i++) {
      const x=-63+i*18;
      path(`M${x-5} 74V0l5-9 5 9V74Z`,i%2?'#749a85':'#8cac8e',INK,1.5);
      path(`M${x-2} 69V4`,null,'#c6d1a4',1);
    }
    path('M-68 23H67v10H-68ZM-68 57H67v9H-68Z','#b99b66',INK,1.5);
    path('M-62 59 58 27',null,'#d3b47a',7);
    path('M-62 58 58 26',null,'#efcf94',1.2);
    path('M0 0v74',null,'#506853',2.5);oval(5,43,3,3,'#eedba4',INK,1);
    for(let i=0;i<5;i++){leaves(-90+i*6,-12-i*9,.9,'#78966b');leaves(84-i*5,-5-i*10,.85,'#99ac77');}
    for(const [x,y,col] of [[-86,-19,'#e4a28b'],[-72,-41,'#f0cc87'],[-51,-58,'#e8b79b'],[80,-20,'#efcd8d'],[60,-48,'#dd9387']])flower(x,y,.75,col);
    c.save();c.translate(0,-23);c.rotate(Math.sin(time*TAU)*(1-ease(time))*.04);
    // The bow itself is the dimensional sign: two full loops and long silk tails.
    path('M-10 2-32 66-12 54 0 68 13 7M9 0 36 57l-20-8-5 16-20-58',gradient(-20,0,22,60,'#be7d86','#8d566f'),INK,2);
    path('M-8-3Q-52-56-60-18-67 16-8 12M8-3Q52-55 61-19 68 14 8 12',gradient(-40,-40,30,20,'#e5a7a5','#b26d85'),INK,2.6);
    path('M-13-5Q-44-27-49-15q0 15 35 19M13-5q31-24 37-10 0 14-35 19',null,'#f5c8b7',3);
    path('M-10-12Q0-18 11-12L14 12Q1 23-12 12Z','#c78392',INK,2.1);
    path('M-5-10Q-8 1-4 13',null,'#efb7b3',2);c.restore();
    if(lit) {glow(63,50,31,.4);box(55,40,15,23,3,'#eac078','#6e6346',1.5);path('M62 41v21M56 52h13',null,'#fff0b8',1.5);}
    pot(-89,83,.6);pot(87,82,.55);
  }
  function mill(lit) {
    foundation(-85,174);chimney(-51,-72,'#b7aaa0');
    body('M-76-30 47-35 78-8V79L-76 82Z','#d4ccb0','#aba88c');
    path('M47-35 78-8V79L47 71Z','#8d9b8a',INK,1.5);
    roof('M-92-26-56-77 44-82 91-22 47-14Z','#6b9693','#456d73',[-67,-53,-39,-25].map(y=>[y,-86,88]));
    path('M-59-23V74M-73 33H40M35-28V76',null,'#8f775d',5);
    path('M-57-22V73M-71 31H38',null,'#c7ac80',1.3);
    door(-29,13,33,65,'#a07d58',lit);
    window(-55,-15,29,29,lit,true);
    // A truly big wheel, with a central boss, thick rim and carved paddles.
    c.save();c.translate(57,34);
    const turn=(1-ease(time))*.28;
    c.rotate(turn);
    oval(3,5,44,46,'#4d5c5444');
    oval(0,0,43,44,gradient(-30,-30,35,39,'#dbba81','#a97c53'),INK,2.5);
    oval(0,0,32,33,'#627c75',INK,2);
    for(let i=0;i<8;i++) {
      c.save();c.rotate(i*TAU/8);path('M-4-35 5-35 4-6-4-6Z','#c69e67',INK,1.2);
      path('M-11-44H11V-34H-11Z','#ddba7d',INK,1.3);path('M-7-41H7',null,'#f0d49e',1);c.restore();
    }
    oval(0,0,8,8,'#e2c58a',INK,2);oval(-1,-1,3,3,'#816345');c.restore();
    // A small flour sack and a clear wheel medallion hang above the door.
    bracket(15,-44);
    sign(51,-32,5,()=>{
      oval(0,0,24,24,'#d9b778',INK,2.2);oval(0,0,17,17,'#74988a',INK,1.5);
      for(let i=0;i<6;i++){const a=i*TAU/6;path(`M0 0 ${Math.cos(a)*21} ${Math.sin(a)*21}`,null,'#f6dda4',3);}
      oval(0,0,5,5,'#b17a46',INK,1.3);
    });
    path('M-75 81q-10-14-2-29h24q9 15 0 29Z','#efdfb1',INK,1.5);
    path('m-71 52 14 0m-8 4v16m-6-10 6 4 6-4',null,'#b59665',1.2);
    leaves(88,88,.65);
  }
  // Broad colour fields and two warm lanes unite the six aligned destinations.
  box(3,3,714,454,22,'#ead6ae','#8e7050',2.5);
  c.save();c.beginPath();c.roundRect(10,10,700,440,17);c.clip();
  c.fillStyle=gradient(0,10,0,450,'#e9ead4','#e4d9b5');c.fillRect(10,10,700,440);
  path('M-20 103Q94 46 204 100 323 36 448 100 584 40 741 103V173H-20Z','#cbd3ad',null);
  path('M0 200Q162 190 363 201T720 199V232Q536 218 356 229T0 232Z','#e8cba0',null);
  path('M0 423Q170 409 364 422T720 419V460H0Z','#dfc197',null);
  path('M0 227Q150 212 360 224T720 226M0 450Q166 436 367 447T720 445',null,'#f6e2b7',3);
  for(let i=0;i<30;i++) {
    const x=18+(i*79)%692,y=i<15?218:438;
    oval(x,y+(i%3)*3,2+i%3,1,'#bca782');
  }
  const places=[['cafe',120,111,cafe],['bakery',360,111,bakery],['library',600,111,library],
    ['post',120,337,post],['gate',360,337,gate],['mill',600,337,mill]];
  for(const [id,x,y,paint] of places) {
    c.save();c.beginPath();c.rect(x-110,y-100,220,200);c.clip();c.translate(x,y);
    oval(0,91,96,7,'#6c70552b');
    const arrive=1-ease((time+.04)/.7);
    c.translate(0,arrive*3);
    paint(visited.has(id));
    if(visited.has(id))seal();
    c.restore();
  }
  // Familiar Pip is a quiet companion in the lane, never another destination.
  if(v.stamp) {c.save();v.stamp('fox',228,227,27);c.restore();}
  c.save();c.globalAlpha=.065;
  for(let i=0;i<260;i++){c.fillStyle=i%3?'#fff9df':'#635444';c.fillRect((i*83)%720,(i*131)%460,1+(i%2),1);}
  c.restore();c.restore();
  box(10,10,700,440,17,null,'#fff1cb',2);
  path('M29 17H691M29 443H691',null,'#b18e5f',1);
  c.restore();
}
