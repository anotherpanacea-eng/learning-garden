// Original storybook scenery. The wrapper travels with Pip; the pages stay
// at the bakery. These pictures neither identify the bird nor own story state.
const {PI, sin, cos, min, max} = Math;
const ink = '#503b43', cream = '#fff1cb';

export function paintHouses(c, v = {}, t = 1) {
  t = max(0, min(1, Number(t) || 0));
  const ease = (a, b) => { const n = max(0, min(1, (t - a) / (b - a))); return n * n * (3 - 2 * n); };
  const sway = sin(PI * ease(0, 1));
  c.save();
  c.clearRect(0, 0, 720, 460);
  c.lineCap = c.lineJoin = 'round';
  function path(d, fill, stroke = ink, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, rx, ry, fill, stroke = null, width = 2, rotation = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, rotation, 0, PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function box(x, y, w, h, r, fill, stroke = ink, width = 2) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function wash(top, bottom) {
    const g = c.createLinearGradient(0, 0, 0, 460);
    g.addColorStop(0, top); g.addColorStop(1, bottom);
    c.fillStyle = g; c.fillRect(0, 0, 720, 460);
  }
  function glow(x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color); g.addColorStop(1, color.slice(0, 7) + '00');
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function sprig(x, y, scale = 1) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path('M0 0Q-8-17 0-43M-2-10Q-23-26-21-12Q-14-2-2-7M-2-24Q18-41 18-27Q12-18-2-20', null, '#416956', 3);
    for (const [px, py] of [[0,-43],[-17,-16],[16,-28]]) oval(px, py, 5, 5, '#efc272', '#9b744b', 1);
    c.restore();
  }
  function stoneFloor(y, shade) {
    path(`M0 ${y}Q180 ${y-22} 360 ${y+2}T720 ${y-8}V460H0Z`, shade, null);
    for (let i = 0; i < 18; i++) {
      const x = 12 + (i * 113) % 710, py = y + 26 + (i * 37) % max(20, 440-y);
      oval(x, py, 12 + i % 4 * 4, 3, i % 2 ? '#714c4620' : '#fff4c733');
    }
  }
  function frame() {
    // Slightly uneven cream mount makes the three sets one little book.
    path('M11 15Q355 4 708 16L708 444Q354 454 12 443Z', null, '#fff2ca', 9);
    path('M18 22Q355 13 700 23L700 437Q350 446 20 436Z', null, '#91674977', 1.5);
    for (const x of [30, 690]) {
      path(`M${x-6} 37q6-15 12 0q-6 11-12 0M${x-6} 421q6-15 12 0q-6 11-12 0`, '#d8ae6c', null);
    }
  }
  function fox(x, ground, width = 100, lean = 0) {
    oval(x, ground + 1, width * .48, 8, '#47352e30');
    c.save(); c.translate(x, ground); c.rotate(lean);
    c.save(); c.scale(-1, 1);
    const stamped = v.stamp?.('fox', 0, -width * 1.29 / 2, width);
    c.restore();
    if (!stamped) {
      path('M-22-25Q-85-11-49-62Q-34-71-21-48', '#c46c39');
      path('M-48-62Q-70-51-61-33L-49-32Z', cream);
      path('M-22-24Q-33-56-17-76L19-77Q37-55 23-24Z', '#d88b48');
      path('M-26-76-29-112-5-99 20-111 29-80Q17-50-5-58Z', '#d88b48');
      path('M-23-84-3-69 24-86Q14-60-4-62Z', cream);
      oval(7,-80,3,3,ink); oval(-13,-84,2,3,ink);
      path('M-20-20-23-2H-8L-4-20M13-21 8-2H25L25-25', '#63453c');
    }
    c.restore();
  }
  function wrapper(x, y, angle = -.08) {
    c.save(); c.translate(x, y); c.rotate(angle);
    // Flat, crumpled wrapping paper with its label: no loose historical pages.
    path('M-32-19-20-23-10-19 12-22 31-17 28 18 15 21-4 17-26 23-34 10Z', '#c89b64', '#75503d', 2);
    path('M-22-14 22-15 24 12-23 16Z', '#e6c18a', '#b68a55', 1);
    path('M-33 1Q-10-6 31 2M-14-22-10 19', null, '#8d6543', 1.8);
    box(-5,-10,25,18,2,'#fff0c6','#a38860',1);
    path('M-14-2q-18-14-12 0q8 7 12 0q19-18 17-4q-6 9-17 4m0 0-9 16m9-16 10 13',null,'#875a40',1.7);
    c.restore();
  }
  function bread(x, y, scale = 1, angle = 0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(scale,scale);
    oval(0,8,46,10,'#6b382824');
    path('M-43 2Q-45-24-22-28Q-1-39 20-28Q46-24 45 1Q6 17-43 2Z','#ce843e','#81502f',2.2);
    path('M-34-7Q-11-30 22-18M-18-22-23-8M0-26-6-10M20-22 12-8',null,'#fff0b4',4);
    path('M-37 2Q0 11 36 2',null,'#a25d2d',1.4);
    c.restore();
  }
  function lamp(x,y) {
    glow(x,y+9,70,'#ffd27b68');
    path(`M${x} ${y-47}v22m-12 0h24l5 39h-34Z`,'#e4aa53','#654a3c',2.5);
    path(`M${x-18} ${y+16}h36m-27-34v25m18-25v25`,null,'#72553f',2);
    oval(x,y,4,8,'#fff2b9');
  }
  function cat(x,y,scale=1) {
    c.save(); c.translate(x,y); c.scale(scale,scale);
    oval(0,3,39,6,'#4d4e4826');
    path('M-28-1Q-41-22-16-31Q14-41 31-12Q38 2 15 4Z','#cc9c65','#665345',2);
    path('M-21-24-26-42-10-33 6-39 9-21Q-5-8-21-24Z','#d4ac78','#665345',2);
    path('M-18-24q4 4 8 0m8 0q4 4 7 0',null,'#665345',1.7);
    path(`M22 0Q${56+8*sway} -1 ${44+8*sway} -25Q32-39 25-25`,null,'#665345',10);
    path(`M22 0Q${56+8*sway} -1 ${44+8*sway} -25Q32-39 25-25`,null,'#cc9c65',6);
    c.restore();
  }
  function mill() {
    wash('#8ca4a2','#efe1b7');
    glow(550,86,210,'#ffe5a7aa');
    path('M0 199Q134 75 286 181Q418 121 720 179V365H0Z','#6c8f7e',null);
    path('M0 325Q155 265 317 320L720 322V460H0Z','#b6b584',null);
    // Turquoise millrace flows under the wooden wheel, never through its path.
    path('M-5 341Q166 304 299 350Q380 393 605 378L720 418V460H0Z','#48878b','#4c777b',2);
    for(let i=0;i<7;i++) path(`M${-20+i*108} ${385+i%2*18}q43-9 87 0`,null,'#b6d3b288',2);
    path('M60 270V114L155 53 279 126V288Z','#d7b986','#755944',3);
    path('M42 121 153 38 298 125 275 141 157 70 64 144Z','#793e49','#513c43',3);
    path('M78 159H249M80 211H250M154 82V275',null,'#9c7652',3);
    box(171,159,54,79,22,'#37666a','#715443',3);
    path('M198 162v71m-22-37h43',null,'#d4c798',3);
    box(95,233,49,62,6,'#5a6b57','#725841',3);
    const wheelTurn = -.2 + .38 * ease(.05,.95);
    c.save();c.translate(261,286);c.rotate(wheelTurn);
    oval(0,0,79,79,'#79583e','#493e38',5);
    oval(0,0,59,59,'#426e7022','#d5a568',6);
    for(let i=0;i<10;i++) {
      c.save();c.rotate(i*PI/5);
      path('M-5-72H5L9-9H-9Z','#c49358','#654c38',1.5);
      box(-19,-84,38,15,2,'#c7a66d','#665039',2);c.restore();
    }
    oval(0,0,15,15,'#b98951','#5f4536',3);c.restore();
    // The miller's recollection is framed as a soft-edged picture within the scene.
    c.save();
    const memory = 'M365 50Q386 21 422 41Q457 14 488 36Q526 12 560 34Q601 22 622 47Q672 43 679 83Q708 110 684 142Q704 180 676 202Q686 247 638 258Q596 283 561 261Q518 281 486 258Q442 277 417 251Q373 260 358 226Q323 207 339 174Q319 136 344 112Q326 73 365 50Z';
    path(memory,'#d5e0cf','#f9edc7',6);
    c.clip(new Path2D(memory));
    path('M335 190Q451 159 523 191T692 189V276H335Z','#9bbaa7',null);
    path('M335 222Q430 195 503 225T700 221V270H335Z','#74a4a1',null);
    path('M352 239q66-11 109 0m84 0q71-12 125 0',null,'#d3e0bf',2);
    path('M450 241Q477 222 519 233Q561 225 586 247Q537 263 482 254Z','#b8bd8c','#879d7e',1.5);
    // A flood post, not a named record or a revelation about its reader.
    path('M596 247V92l10-8 11 8v155Z','#a88b60','#665d4a',2.5);
    for(let i=0;i<6;i++)path(`M599 ${109+i*20}h${i%2?11:16}`,null,'#f4e7be',2.5);
    const nod=12*ease(.08,.88);
    path('M487 172 488 236m17-61 8 59 13 0m-38 2-14 0',null,'#795e42',3);
    path('M475 165Q457 134 480 117Q504 108 520 133L511 177Q490 187 475 165Z','#a7adb0','#58676b',2.3);
    path('M473 139Q490 125 508 146L496 174Q476 175 473 139Z','#7a8f94','#58676b',1.8);
    path(`M497 121Q527 119 527 ${83+nod}Q527 ${64+nod} 549 ${68+nod}`,null,'#58676b',12);
    path(`M497 121Q527 119 527 ${83+nod}Q527 ${64+nod} 549 ${68+nod}`,null,'#ced1c8',8);
    oval(551,69+nod,17,10,'#bec4c0','#58676b',2);
    path(`M564 ${69+nod}l39 6-39 3Z`,'#d7b263','#897448',1.4);
    oval(556,67+nod,2.5,2.5,'#394e50');
    path(`M540 ${62+nod}q-16-12-24-3`,null,'#697c80',3);
    cat(510,245,.72);
    c.restore();
    // Her recollection floats away from the present conversation, like flour dust.
    for(const [x,y,r] of [[374,284,11],[363,304,7],[351,318,4]]) oval(x,y,r,r,'#dbe0c7','#f7eac4',2);
    stoneFloor(374,'#cbb483');
    path('M369 421Q340 366 372 321L415 319Q444 363 432 420Z','#765467','#563c48',2.5);
    path('M381 327 394 367 416 328 409 380 380 378Z','#e2b583','#805f4b',2);
    oval(396,302,22,26,'#dfb58c','#715040',2);
    path('M376 307Q360 272 395 271Q426 269 419 301L410 281 391 284Z','#65555a','#51414a',2);
    oval(373,283,13,13,'#65555a','#51414a',2);
    path('M382 304q4 3 8 0m11-1q4 3 8-1M392 318q7 4 12-1',null,'#6c4d43',1.5);
    path('M379 352Q358 333 346 349m65 7q25 7 37-6',null,'#765467',12);
    path('M379 352Q358 333 346 349m65 7q25 7 37-6',null,'#d7a77d',6);
    path('M380 419v8h19m17-8v8h17',null,'#5a4240',7);
    fox(201,424,95,-.025*sway);
    wrapper(241,369,-.08+.06*sway);
    sprig(49,427,1);sprig(642,431,1.1);
  }
  function bakery() {
    wash('#93b7ad','#f2deb2');
    path('M54 365V100Q346-24 663 94V374Z','#e7b781','#8b5f49',3);
    path('M28 109Q339-33 687 100L674 128Q335 8 44 138Z','#97494d','#593f43',3);
    for(let i=0;i<15;i++)path(`M${55+i*42} ${102-52*sin((i+1)*PI/16)}l-2 15`,null,'#cf7e64',2);
    box(85,156,136,225,65,'#326c68','#754d3f',5);
    path('M98 273h111m-102 16h92m-92 18h92m-92 18h92',null,'#729385',2);
    oval(194,283,5,5,'#e7b85a','#644931',1.5);
    path('M113 217Q152 164 193 217V254H113Z','#ddbb6c','#dbc9a1',3);
    path('M153 196v56m-38-25h76',null,'#6b7457',3);
    // Broad deep window: the sheets lie on the warm sill beside the bread.
    path('M277 286V125Q448 48 619 124V291Z','#516b65','#815943',5);
    glow(450,190,156,'#f9cf7a88');
    path('M289 282V135Q448 66 607 135V283Z','#c59b62','#e9ce99',5);
    path('M448 99v187M290 192h316',null,'#6b5a49',6);
    for(let i=0;i<3;i++) {
      const x=337+i*91;
      oval(x,177,19,20,'#967a54');
      path(`M${x-9} 171q6-12 15-9`,null,'#f0d398',2);
    }
    path('M263 287 623 287 642 307 250 307Z','#e4c59a','#815943',3);
    box(260,306,373,18,3,'#b57c50','#805440',2);
    // The corner lifts once in the warm breath from the loaf, then rests visibly curled.
    const curl=9+12*ease(.12,.85);
    for(let i=0;i<3;i++) {
      const x=441+i*46,y=283+i%2*3;
      path(`M${x} ${y}l39-6 8 18-40 7Z`,'#f3e4b4','#aa936d',1.4);
      if(i===2)path(`M${x+36} ${y-6}q${curl} -${curl} 11 18l-4 0Z`,'#fff0c9','#aa936d',1.4);
      path(`M${x+8} ${y+3}l22-3`,null,'#b8b79977',1.3);
    }
    bread(353,278,.69);
    for(let i=0;i<3;i++) {
      const x=333+i*16;
      path(`M${x} 244q${-13+9*sway} -12 0-23t0-24`,null,'#fff4ccbb',2);
    }
    // The baker keeps his footing while the long loaf makes a very small bow.
    stoneFloor(375,'#d6b58b');
    oval(397,421,59,9,'#6642312c');
    if(!v.stamp?.('baker',397,421-112*203/120/2,112)) {
      path('M365 419 373 320H416L430 419Z',cream,'#72513d',3);
      oval(395,300,24,26,'#d9a078','#72513d',2);
      path('M366 285Q351 260 376 256Q389 234 409 252Q437 249 425 285Z',cream,'#72513d',2);
    }
    c.save();c.translate(472,350);c.rotate(-.07-.07*sway);
    path('M-47 9H115Q133 1 115-8H51L40-2H-47Z','#b6804f','#744c35',2);
    bread(83,-11,.97,-.04);c.restore();
    fox(189,424,98,.025*sway);
    wrapper(225,368,-.06);
    // Flour, a little broom, and rooted thyme make a worked-in doorstep.
    for(let i=0;i<12;i++)oval(342+i*13,433+(i%3)*3,2,1,'#fff0cb99');
    path('M84 343 59 421M47 411l25 8-13 26-24-9Z','#d3b877','#8c6748',2);
    sprig(636,429,1.1);
    box(615,419,42,25,4,'#aa6150','#79493d',2);
  }
  function library() {
    wash('#406e72','#94aaa0');
    path('M43 376V87Q355-24 677 84V378Z','#ddb981','#795744',3);
    path('M32 99Q353-14 689 94L683 123Q351 20 40 125Z','#70546a','#51404c',3);
    // Three arched bookcases form a warm, deep room behind the reader.
    for(let bay=0;bay<3;bay++) {
      const x=81+bay*184;
      path(`M${x} 335V142Q${x+75} 67 ${x+150} 142V336Z`,'#735454','#68493e',4);
      for(let row=0;row<4;row++) {
        const y=160+row*43;
        for(let i=0;i<8;i++) {
          const h=23+(i*7+row*11+bay*3)%16, px=x+9+i*17;
          const palette=['#517d74','#b77557','#b5a15f','#826482','#7a9b91'];
          box(px,y-h,13,h,1,palette[(i+row+bay)%5],'#4f4540',1);
          path(`M${px+3} ${y-h+6}h7m-7 ${h-12}h7`,null,'#f2d69a88',1);
        }
        path(`M${x-3} ${y+3}h156v7H${x-3}Z`,'#b68a5b','#71503e',1.3);
      }
    }
    glow(407,180,220,'#f2d49155');
    lamp(359,94);
    stoneFloor(374,'#b68e79');
    path('M72 380 642 380 676 443 41 443Z','#697b72','#dec49a',2);
    path('M87 389H630L653 432H64Z',null,'#d5b688',2);
    for(let i=0;i<17;i++)path(`M${79+i*32} 441v7`,null,'#d7c09a',2);
    // Librarian, kept deliberately unnamed, remembers a title rather than a person.
    oval(467,401,65,10,'#4a35352c');
    path('M421 393Q414 327 440 303H486Q520 329 517 394Z','#4b7771','#425a56',3);
    path('M441 304 457 343 478 304 493 334 477 374 438 365Z','#b9b77b','#596858',2);
    oval(461,279,25,31,'#d6ad8c','#715448',2);
    path('M437 287Q419 256 443 245Q467 232 485 252Q498 268 487 283L479 258Q461 267 441 259Z','#c7c4ad','#7b7d6c',2);
    const slip=5*ease(.14,.87);
    oval(450,278+slip,10,9,null,'#6d5a4e',2);
    oval(475,278+slip,10,9,null,'#6d5a4e',2);
    path(`M460 ${277+slip}h5m-25 0-6-4m51 4 5-4`,null,'#6d5a4e',1.8);
    oval(452,278+slip,2,2,'#493f3c');oval(474,278+slip,2,2,'#493f3c');
    path('M453 298q10 6 18-1',null,'#8c6651',1.7);
    path('M436 327Q422 311 425 289m67 40q-1-19-12-23',null,'#4b7771',13);
    path('M436 327Q422 311 425 289m67 40q-1-19-12-23',null,'#d6ad8c',6);
    // One finger saves the slipping spectacles as a bookmark curls into a moustache.
    c.save();c.translate(458,307);c.rotate(.08*sway);
    path('M-68 12Q-36-5 0 7Q34-5 67 10V47Q33 34 0 47Q-38 34-69 47Z','#6d526a','#4c4149',2.5);
    path('M-63 9Q-32-4 0 6Q33-4 62 8V39Q28 29 0 42Q-31 28-63 38Z','#efdfaf','#8f7e60',1.5);
    path('M0 7V41',null,'#ad9972',1.3);
    for(let i=0;i<3;i++)path(`M-52 ${17+i*7}q21-6 42 1m20-1q20-5 41-1`,null,'#a9a17c77',1.2);
    c.restore();
    const flick=ease(.02,.85);
    path(`M494 319Q${514-14*flick} ${292-20*sway} ${486-29*flick} ${289+5*sway}l4 5q${11+10*flick} -6 28 5q9 12 1 20Z`,'#d8b56e','#8e6b4e',1.3);
    // A squat writing table supports the book, with feet firmly on the rug.
    path('M366 359H550L563 376H355Z','#bf975f','#6c4c3d',2.5);
    path('M368 376v47h13l4-47m139 0 4 47h13v-47', '#8e654b','#654638',2);
    fox(195,423,97,-.03*sway);
    wrapper(237,369,-.1);
    // The little movable ladder goes nowhere mysterious; it is simply a room of books.
    path('M108 340 141 151m21 0 9 189m-49-137h43m-49 30h45m-50 29h48m-52 28h53m-58 27h58',null,'#69503e',5);
    path('M109 340 141 151m21 0 9 189',null,'#d4ae72',2);
    box(586,354,45,21,3,'#8c6477','#624b57',2);
    box(580,374,57,16,3,'#bf8a55','#624b45',2);
    sprig(642,424,.8);
  }
  if(v.place === 'mill') mill();
  else if(v.place === 'bakery') bakery();
  else library();
  frame();
  c.restore();
}
