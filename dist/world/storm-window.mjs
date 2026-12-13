// Original paper-theatre sets. The neighbours are the same local atlas cast
// seen in Willowbank; this painter never owns time, input or story state.
const {PI, sin, cos, max, min} = Math;
const ink = '#523a38', paper = '#fff0cd';
export function paintWindow(c, v, t) {
  t = max(0, min(1, Number(t) || 0));
  const ease = (a, b) => { const p = max(0, min(1, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
  const settle = sin(PI * ease(0, 1));
  c.clearRect(0, 0, 720, 460);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  function path(d, fill, stroke = ink, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function ellipse(x, y, rx, ry, fill, stroke = null, width = 2) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function box(x, y, w, h, r, fill, stroke = null, width = 2) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function wash(top, bottom) {
    const g = c.createLinearGradient(0, 0, 0, 460); g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(0, 0, 720, 460);
  }
  function glow(x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function actor(key, x, y, width, rotation = 0) {
    c.save(); c.translate(x, y); c.rotate(rotation);
    const found = v.stamp?.(key, 0, 0, width);
    c.restore(); return found;
  }
  function flower(x, y, scale = 1, color = '#f1c275') {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path('M0 12Q-4-3 1-18M-1 2Q-15-9-13 2Q-6 8-1 7M0-7Q14-18 12-6Q5 0 0-2', null, '#4f7551', 3);
    for (let i = 0; i < 5; i++) ellipse(cos(i * PI * .4) * 6, -21 + sin(i * PI * .4) * 6, 5, 5, color);
    ellipse(0, -21, 3.5, 3.5, '#b87536'); c.restore();
  }
  function sprigs(x, y, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    for (let i = 0; i < 5; i++) {
      const px = i * 8; path(`M${px} 0q${i-3} -16 ${i*2-5} -28`, null, i % 2 ? '#7d9b6b' : '#456e61', 2);
      ellipse(px - 3, -14, 6, 3, '#7b9965'); ellipse(px + 3, -21, 5, 2.5, '#a8b67b');
    } c.restore();
  }
  function lamp(x, y, lit, color = v.lantern || '#efbd64', size = 1) {
    c.save(); c.translate(x, y); c.scale(size, size);
    if (lit) glow(0, 4, 57, '#ffda816b');
    path('M-12-13H12L15 15H-15Z', lit ? color : '#a79069', '#62493c', 2);
    path('M-15-13-9-20H9l6 7ZM-17 16h34v5h-34Z', '#6c5848', ink, 1.5);
    path('M-5-21v-5a5 5 0 0 1 10 0v5', null, '#71533c', 2);
    if (lit) { path('M-3 9Q-7 2 0-7Q7 2 3 9Z', '#fff3bd', null); path('M-10-8V9M10-8V9', null, '#fff2b9b0', 1); }
    c.restore();
  }
  function dragon(x, y, scale, tint = '#a9c6a5', mood = 'worried', flap = 0) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    ellipse(0, 48, 52, 10, '#263c4826');
    path('M25 23Q80 54 80 16Q76 39 49 20L30 4', tint, ink, 2.5);
    path(`M-4-6Q-65 ${-68-flap} -68-27L-48-30-43-8-25-13-13 7M12-8Q64 ${-71-flap} 70-29L51-31 48-9 30-15 20 7`, '#829fa4', ink, 2.5);
    path('M-25 4Q-37 40-15 47H22Q44 35 27 0Z', tint, ink, 2.5);
    ellipse(4, 25, 18, 22, '#e4d8ad');
    path('M-8 19q12 5 25 0m-25 9q13 5 25 0m-22 8q10 3 18 0', null, '#b8b287', 1.2);
    path('M-19 3q-7 15-4 23M-19-29q14-8 27-4', null, '#f5edc2', 2);
    path('M-28-25-32-48-14-37Q6-44 23-33L34-45 33-19Q54-6 38 9Q18 23-9 9Q-35 6-28-25Z', tint, ink, 2.5);
    path('m-20-39 4-14 7 13m22-1 8-13 3 15', '#e1d0a1', ink, 2);
    if (mood === 'sleep') {
      path('m-17-12 6 4 6-4m25 0 6 4 6-4', null, ink, 2.5);
      path('M13 4q9 5 15-1', null, ink, 2);
    } else {
      ellipse(-10, -12, 3.5, 5, ink); ellipse(22, -11, 3.5, 5, ink);
      path(mood === 'calm' ? 'M-19-23q5-2 11 0m25 0q6-2 11 1' : 'M-20-23q5-5 12-2m24 0q8-2 13 4', null, ink, 2.5);
      path(mood === 'calm' ? 'M11 3q8 7 17 0' : 'M12 6q4-4 9-1', null, ink, 2);
    }
    ellipse(34, -7, 2, 1.6, ink);
    path('M-22 36Q-37 44-29 49h22m25-10q17 7 8 11H8', tint, ink, 2);
    path('M-19 10q-16 6-10 15m51-13q13 1 13 10', null, ink, 3);
    c.restore();
  }
  function wrapped(x, y, scale = 1, angle = 0, label = false) {
    c.save(); c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
    ellipse(0, 48, 101, 12, '#513d3333');
    path('M-91-48-81-56 87-50 99-39 94 45 79 53-88 47-99 36Z', '#b89568', ink, 2.5);
    path('M-91-48 87-50 83 36-88 47Z', '#d8ba84', '#907249', 1.4);
    path('M-89 30Q-42 20-4 36T86 29L83 43-88 47Z', '#927e602d', null);
    path('M-96-14Q-22-6 95-17M-20-52-18 47', null, '#75563d', 3.5);
    path('M-96-16Q-22-8 95-19M-22-52-20 47', null, '#e8d6a8', 1.2);
    path('M-20-12Q-55-40-48-12Q-39 0-20-12Q0-39 7-19Q10-3-20-12M-20-12-4 18m-16-30-22 22', null, '#7f6041', 2.5);
    if (label) {
      c.save(); c.translate(37, 9); c.rotate(-.08);
      path('M-40-24 45-21 41 24-44 27Z', '#eee1bb', '#a69473', 1.4);
      for (let i = 0; i < 3; i++) path(`M-28 ${-11+i*10}q19 -5 51 0`, null, i === 2 ? '#6f7b7a66' : '#52646899', 2);
      c.restore();
      path('M-18-13Q-6-38 19-38', null, '#806747', 1.5);
      c.save(); c.translate(31, -38); c.rotate(.14 + .12 * settle);
      path('M-14-10 16-9 18 15-15 16-20 2Z', '#eadbb0', '#8c7553', 1.5);
      ellipse(-14, 1, 1.5, 1.5, '#88694e');
      c.font = 'italic 22px Georgia, serif'; c.fillStyle = '#5a635a'; c.fillText('H', -7, 10); c.restore();
      ellipse(-19, -12, 13, 12, '#a95447', '#703e36', 1.7);
      path('M-25-9q12-13 12-6m-8 11 7-15', null, '#e5a078', 1.2);
    }
    c.restore();
  }
  function clouds(y, shade, travel = 0) {
    c.save(); c.translate(travel, 0);
    path(`M-120 ${y+38}Q-80 ${y-11}-25 ${y+5}Q1 ${y-42} 68 ${y-15}Q108 ${y-64} 179 ${y-22}Q233 ${y-49} 268 ${y-11}Q329 ${y-47} 375 ${y+5}Q423 ${y-30} 475 ${y+13}L490 ${y+55}H-120Z`, shade, null);
    c.restore();
  }
  function landscape(morning = true) {
    wash(morning ? '#d7e8dc' : '#708b9a', morning ? '#fff0c9' : '#c6ccc0');
    glow(530, 82, 200, '#fff3bcbb');
    ellipse(536, 85, 37, 37, '#fff3c2');
    path('M-20 240Q120 113 245 224Q365 132 487 222Q603 124 760 238V460H-20Z', '#9caf91', null);
    path('M-20 277Q119 192 272 266Q413 180 541 260Q649 210 742 262V460H-20Z', '#bdc692', '#7d9478', 1);
    path('M-20 335Q142 270 360 325Q519 288 740 322V460H-20Z', '#d4d59d', null);
  }
  function storm() {
    landscape(false);
    const lift = ease(.02, .94);
    c.save(); c.globalAlpha = .65 * (1 - lift);
    c.fillStyle = '#4e6476'; c.fillRect(0, 0, 720, 460); c.restore();
    glow(105, 115, 220, '#ffe2a376');
    path('M0 286Q160 256 330 288T720 278V460H0Z', '#729ca4', '#587f8d', 2);
    for (let j = 0; j < 9; j++) {
      const y = 295 + j * 17;
      path(`M${(j*73)%140-60} ${y}q63 -9 119 0t115 0 114 0 115 0 115 0 115 0`, null, j % 2 ? '#cae0ce88' : '#476f8555', 2);
    }
    // The roost is now an island of reeds, not a dangerous adversary.
    path('M492 301Q550 261 675 291L720 320Q619 336 492 314Z', '#607e65', '#4e6b65', 2);
    path('M552 298q25-42 59-9 37-32 66 7', null, '#b69e70', 6);
    for (let i = 0; i < 10; i++) sprigs(500+i*21, 308+(i%2)*5, .6);
    actor('willow', 642, 202, 143);
    actor('farmhouse', 111, 238, 144);
    // A small silhouette of the damaged barn belongs only to this memory.
    path('M205 273v-29l27-24 32 31v23M201 244l26-26 16 20 27 11-30-4-15-17', '#9b7966', '#6f6457', 2);
    const drift = 63 * lift;
    dragon(405-drift, 258-19*settle, .93, '#c5c1c3', 'worried', 18*settle);
    dragon(483-drift, 309-12*settle, .56, '#d4c7a4', 'worried', 12*settle);
    dragon(339-drift, 314-16*settle, .57, '#9fb9b4', 'worried', 15*settle);
    path('M-20 391Q111 321 240 372L332 460H-20Z', '#71866b', '#51695c', 2);
    dragon(132, 361-5*settle, .64, '#a7cfb0', 'calm');
    path('M148 371Q166 370 181 358', null, '#523a38', 5);
    path('M148 371Q166 370 181 358', null, '#a7cfb0', 3);
    lamp(190, 355, true, v.lantern || '#efbd64', .64);
    // Three receding paper cloud layers open a warm way home.
    clouds(34, '#6b7d8f', -100*lift); clouds(-12, '#8294a0', 380+80*lift);
    clouds(-34, '#a6b2b3', -30-90*lift);
    c.save(); c.globalAlpha = .58 * (1-lift);
    for (let i=0;i<42;i++) { const x=(i*79)%760-20+18*t, y=(i*113)%330; path(`M${x} ${y}l-9 18`, null, '#d4e5df', 1.6); }
    c.restore();
    path('M18 404q12-15 25-4m-2 7 19-10m-3 16 18-9', null, '#d2d9a8', 2);
  }
  function parcel() {
    landscape();
    actor('farmhouse', 196, 198, 280);
    actor('tree', 637, 178, 213);
    path('M0 377Q215 284 416 351T720 359V460H0Z', '#b2bd78', null);
    path('M53 453Q213 329 410 390L472 460Z', '#e1c294', null);
    for(let i=0;i<17;i++) ellipse(60+i*27,410+sin(i*8)*21,2+i%3,1.2,'#b29468');
    // Wet terracotta, a generous geranium, and one awkward parcel.
    c.save(); c.translate(485, 299);
    ellipse(2, 62, 84, 13, '#4c5c4533');
    path('M-53-9H54L39 56Q0 69-40 54Z', '#bf7956', '#764e3e', 2.5);
    path('M-43 0 44 0 32 48Q2 58-32 47Z', '#d7976d', null);
    box(-60,-20,120,24,6,'#d8966b','#764e3e',2.5);
    for(let i=0;i<7;i++) flower(-45+i*15,-19-(i%3)*17,.9,i%2?'#dc8b77':'#f1c5a0');
    c.restore();
    wrapped(467-55*ease(.05,.9), 350-7*settle, .83, -.08+.09*settle);
    actor('fox', 307-12*settle, 328-8*settle, 127, -.05*settle);
    path(`M333 340Q367 ${321-8*settle} ${399-21*ease(.05,.9)} 337`, null, '#8b6d43', 2.5);
    actor('hero', 141, 334, 75);
    actor('dot', 586, 331-4*settle, 79, .04*settle);
    sprigs(23,431,1.2);sprigs(622,432,1.2);
    for(let i=0;i<6;i++) flower(50+i*118,411+sin(i*9)*15,.65,'#fff2c5');
    const drip=1-ease(.15,.85);
    c.save();c.globalAlpha=drip;
    for(const [x,y] of [[164,270],[254,264],[470,321],[506,324]]) ellipse(x,y+26*t,2,4,'#81a5a2');
    c.restore();
  }
  function label() {
    wash('#a6b7ac','#e6d5b0');
    glow(160,100,240,'#fff1c9a0');
    // A linen-covered bench turns the knot into a little discovery.
    path('M-20 295 740 244V460H-20Z','#b98d60','#806042',2);
    for(let j=0;j<7;j++) path(`M-10 ${306+j*25}l744-51`,null,'#d6b48a',2);
    path('M129 167 598 146 655 390 159 422Z','#eee0b9','#a68e69',2);
    for(let i=0;i<11;i++) path(`M${156+i*39} 185l43 214`,null,'#c6b48744',1);
    c.save(); c.translate(361,260-7*settle);c.rotate(-.075+.025*settle);
    wrapped(0,0,2.05,0,true);c.restore();
    actor('fox',91,335-6*settle,126,.08-.09*settle);
    actor('dot',642,313-10*settle,105,-.12+.08*settle);
    sprigs(585,431,1.3);
    for(let i=0;i<5;i++) ellipse(207+i*71,399+sin(i*4)*11,3+i%2,1.5,'#8c9e9760');
  }
  function drying() {
    wash('#e6be83','#c78f5d');
    // The bakery's deep wooden window makes a warm, quiet drying shelf.
    box(64,25,592,352,95,'#8b6547','#604733',6);
    box(81,39,558,325,83,'#f3d99c','#eac38a',4);
    c.save(); c.beginPath(); c.roundRect(91,49,538,305,72);c.clip();
    const g=c.createLinearGradient(0,40,0,350);g.addColorStop(0,'#c9dccb');g.addColorStop(.55,'#f9eac0');g.addColorStop(1,'#b9bc86');c.fillStyle=g;c.fillRect(91,49,538,305);
    glow(493,118,153,'#fff8cbd9');
    ellipse(495,112,32,32,'#fff6c4');
    path('M85 292Q213 181 351 283Q471 186 638 276V355H85Z','#a5b18b',null);
    actor('cafe',193,275,154);
    c.restore();
    path('M359 51V354M92 194H629',null,'#a6754d',12);
    path('M353 51V351M94 189H627',null,'#f7dfa4',3);
    // A diagonal blade of sunshine falls across the damp stack.
    path('M429 51 529 51 360 405 155 405Z','#fff4c34a',null);
    box(38,354,644,40,9,'#bd8752','#785336',3);
    path('M50 361H671',null,'#f7dba0',3);
    path('M59 393v30m602-30v30',null,'#8b5e3b',12);
    c.save();c.translate(359,344-4*ease(.05,.9));c.rotate(-.045);
    ellipse(0,37,156,13,'#76503730');
    for(let i=4;i>=0;i--) path(`M${-143-i*3} ${-43+i*4}L${136+i*4} ${-46+i*4}L${149+i} ${28+i*3}Q-5 ${45+i*3} ${-144-i*2} ${31+i*3}Z`,i?'#d5c7a3':'#eee3c0','#a58e66',1.2);
    path('M-140-40Q-69-17-25-38T142-36L146 30Q64 13 32 36T-141 31Z','#a6ad9233',null);
    c.fillStyle='#5a736e';c.font='italic 37px Georgia, serif';c.fillText('Sponge',-65,5);
    path('M-122-20q31-5 48 0m137 5 52-3m-210 33 28 1m120 6 30-2',null,'#7e8d8160',3);
    c.restore();
    // A loaf, an apron-fold and a tiny watcher, all outside the pages.
    ellipse(130,342,58,27,'#b77539',ink,2);
    path('M86 335Q128 281 176 333Z','#e9b967','#996337',2);
    path('m108 319 6 16m18-25 5 21m15-15 4 15',null,'#b1763d',3);
    actor('dot',586,315,92,-.02*settle);
    for(let i=0;i<3;i++) { const p=ease(.07+i*.08,.9);c.save();c.globalAlpha=.25*sin(PI*p);path(`M${286+i*54} ${286-27*p}q-12-11 0-22t0-20`,null,'#fff5d9',3);c.restore(); }
  }
  function diningRoom() {
    wash('#586878','#bd926d');
    path('M0 0H720V314H0Z','#586e6f',null);
    // The window holds dusk while the room gathers candlelight.
    box(213,33,294,212,72,'#c29966','#3c5352',5);
    box(228,47,264,183,61,'#7e9a9c','#e2bf86',3);
    path('M230 194Q294 137 367 191Q428 141 491 193V227H230Z','#596d73',null);
    path('M361 49V227M231 144H490',null,'#c4a16e',7);
    ellipse(435,88,16,16,'#f5dd9a');
    for(const [x,y] of [[270,85],[308,63],[402,60],[465,123]]) {ellipse(x,y,1.5,1.5,'#e9dfbe');}
    path('M0 309H720V460H0Z','#99734f',null);
    for(let i=0;i<9;i++) path(`M${-150+i*125} 460 360 302`,null,'#bd93632e',2);
    path('M0 22Q360 123 720 22',null,'#263f44',3);
    const count=max(0,min(6,Number(v.tables)||0));
    for(let i=0;i<6;i++) lamp(69+i*117,45+34*sin((i+.5)/6*PI),i<count,v.lantern||'#efbd64',.54);
    // Little shelves and the rabbit baker's comfortable copper oven.
    path('M28 146h112v12H28m-1 66h112v10H27',null,'#d4ad73',8);
    for(let i=0;i<4;i++) {box(37+i*27,120,18,26,5,['#b87050','#d8b671','#a9b493','#aa8b77'][i],ink,1.2);}
    path('M558 281V168Q610 109 663 168V281Z','#b68b63','#4d534c',3);
    path('M575 266v-67q35-35 70 0v67Z','#655e4a','#e2b67a',3);
    glow(611,242,59,'#f8bd623b');
    path('M590 263q-9-20 7-37-4 19 7 15 2-24 12-31 1 24 12 31 12-10 8 22Z','#e6ad59',null);
  }
  function table(x,y,scale,index,count) {
    c.save();c.translate(x,y);c.scale(scale,scale);
    const occupied=index<count;
    const people=[['mouse','baker'],['hero','otter','magpie'],['coven','mouse'],['fox','baker'],['dot','magpie','hero'],['mouse','otter','baker','coven']][index];
    if(occupied) people.forEach((key,i)=>actor(key,-56+i*112/(people.length-1),-43,people.length>2?46:53));
    path('M-65 18-68 65m126-47 7 47',null,'#614a39',7);
    path('M-76-9 76-9 83 35Q3 46-83 35Z',occupied?'#f1dab0':'#b7b49c','#625846',2);
    c.save();c.beginPath();c.moveTo(-76,-9);c.lineTo(76,-9);c.lineTo(83,35);c.quadraticCurveTo(3,46,-83,35);c.closePath();c.clip();
    c.globalAlpha=occupied?.42:.15;
    for(let row=0;row<3;row++)for(let col=0;col<9;col++)if((row+col)%2===0){c.fillStyle=index%2?'#b95f57':'#648e82';c.fillRect(-84+col*20,-9+row*20,20,20);}
    c.restore();
    ellipse(0,-4,76,18,occupied?'#ffe9bb':'#cac4a3','#6e6550',1.5);
    for(let i=0;i<(index===5?4:index===1||index===4?3:2);i++) {const x=-47+i*94/((index===5?4:index===1||index===4?3:2)-1);ellipse(x,0,12,5,occupied?'#fdf4d8':'#ded6b8','#a69470',1);if(occupied)ellipse(x,-2,6,3,'#e3b567');}
    lamp(0,-22,occupied,v.lantern||'#efbd64',.38);
    c.restore();
  }
  function supper() {
    diningRoom();
    const count=max(0,min(6,Number(v.tables)||0));
    for(let i=0;i<6;i++) {const row=i<3?0:1;const x=130+(i%3)*230;const y=row?348:253;const arrive= i===count-1 ? ease(.08,.88):1;c.save();c.globalAlpha=.65+.35*arrive;table(x,y+(1-arrive)*12,row?1.04:.78,i,count);c.restore();}
    // Pip waits in front; Ember can finally fold up very, very small.
    actor('fox',71,384-4*settle,72);
    if(count===6) {ellipse(620,412,65,17,'#a69491','#66515a',2);dragon(617,373+3*settle,.58,'#acd0b2','sleep');}
    else dragon(646,393-5*settle,.43,'#acd0b2','calm');
    for(let i=0;i<count;i++) glow(130+(i%3)*230,i<3?253:348,68,'#ffdc7f14');
  }
  function reveal() {
    diningRoom();
    c.save();c.globalAlpha=.35;
    for(let i=0;i<3;i++) table(127+i*232,303,.7,i,6);
    c.restore();
    glow(360,264,235,'#ffe7a24f');
    actor('fox',111,363,95,-.03*settle);
    dragon(624,378,.54,'#acd0b2','sleep');
    actor('dot',360,202-8*ease(.05,.9),158);
    const lift=ease(.03,.95);
    c.save();c.translate(360,276-18*lift);c.rotate(-.035*settle);
    ellipse(0,109,170,12,'#403e3430');
    // The dry first sheet is offered by its corners, never pulled apart.
    path('M-163-46Q-72-57 0-46Q82-59 162-46L167 100Q80 91 0 101Q-87 90-168 102Z','#fff0c9','#907b57',2.5);
    path('M-156-38Q-92-45-35-39M83 90l74 3',null,'#fffbe0',2);
    c.save();c.globalAlpha=.35;
    path('M-103-28Q-126-5-78 8T-48 45Q-103 69-57 82',null,'#5b9998',8);
    path('M-70-9Q-27-26 22-7T91 17L95 72Q45 89-4 67T-61 53Z','#9aaf75',null);
    for(let i=0;i<9;i++)sprigs(-36+(i%3)*38,18+Math.floor(i/3)*20,.38);
    c.restore();
    path('M-55-43Q-115-65-167-36M55-43Q115-65 165-36',null,'#443c42',7);
    ellipse(-167,-36,11,8,'#dbc39e',ink,2);ellipse(165,-36,11,8,'#dbc39e',ink,2);
    c.restore();
  }
  // A single cut-paper aperture keeps every frame composed, including t=1.
  box(4,4,712,452,25,'#e7c794','#694d39',3);
  c.save();c.beginPath();c.roundRect(12,12,696,436,19);c.clip();
  ({storm,parcel,label,drying,supper,reveal}[v.scene] || parcel)();
  // Quiet fixed flecks give the flat paper a shared print texture; no randomness.
  c.save();c.globalAlpha=.06;
  for(let i=0;i<330;i++){c.fillStyle=i%3?'#fff6d6':'#503e36';c.fillRect((i*97)%720,(i*151)%460,i%2+1,1);}
  c.restore();c.restore();
  box(12,12,696,436,19,null,'#fff2cc',2);
  path('M30 19H690M28 441H692',null,'#ad8254',1);
  for(const [x,y] of [[23,23],[697,23],[23,437],[697,437]]){ellipse(x,y,3,3,'#a87947');ellipse(x-1,y-1,1,1,'#fff0b9');}
  c.restore();
}
