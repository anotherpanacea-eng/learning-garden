// Original autumn café paper theatre. The cake and dragon are play, not the
// measured tray. The caller owns time, sound, controls and the saved idea.
const TAU = Math.PI * 2;
const ink = '#654637';
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { n=clamp(n); return n*n*(3-2*n); };
export function paintParty(c,v,t) {
  t=clamp(Number(t)||0);
  const wish=v.event==='wish',match=v.event==='match';
  const flare=wish?ease((t-.16)/.59):0;
  const bounce=Math.sin(t*Math.PI)*(1-t);
  const wind=Math.sin(t*TAU*1.35)*(1-t);
  c.save();c.clearRect(0,0,840,446);c.lineCap=c.lineJoin='round';
  function path(d,fill,stroke=ink,width=1.8) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1.5,turn=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,turn,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function box(x,y,w,h,r,fill,stroke=null,width=1.8) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(x,y,x2,y2,a,b) {
    const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function glow(x,y,r,colour) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function at(x,y,s,turn,draw) {
    c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);draw();c.restore();
  }
  function curl(x,y,s,turn,colour) {
    at(x,y,s,turn,()=>{
      path('M0-16Q-13-16-10-6Q-6 4 8-3Q21-10 18 3Q16 16 3 21',null,'#785a4140',4.5);
      path('M0-18Q-13-18-10-8Q-6 2 8-5Q21-12 18 1Q16 14 3 19',null,colour,3.5);
      path('M-5-17q-7 3-3 9',null,'#fff2ba',1);
    });
  }
  function bow(x,y,s,turn,gold=false) {
    at(x,y,s,turn,()=>{
      const light=gold?'#ffe7a0':'#a8d1d9',dark=gold?'#d8a146':'#5f8d9f',edge=gold?'#a57c40':'#4e7185';
      if(gold) {
        path('M-3 3-20 38-8 33-1 39 4 7 15 34 20 25 33 30 7 1Z',dark,edge,1.4);
        for(let i=0;i<4;i++) at(0,0,1,i*TAU/4+.3,()=>path('M0 2Q-27-3-14-24Q10-29 0 2Z',wash(-20,-20,8,5,light,dark),edge,1.4));
      } else {
        path('M-4 4-26 30-9 28-3 36 3 7 16 35 22 27 35 30 7 1Z',dark,edge,1.4);
        path('M-3 0Q-41-31-41-6Q-40 17-3 6M3 0Q43-32 42-4Q40 18 4 6Z',wash(-30,-23,25,18,light,dark),edge,1.8);
        path('M-6 2-29-9M7 2 30-10',null,'#dcf0e3',1.4);
      }
      oval(0,3,7,6,light,edge,1.4);
    });
  }
  function star(x,y,s,turn=0,colour='#ffe6a0') {
    at(x,y,s,turn,()=>path('M0-9 2-2 8 0 2 2 0 9-2 2-8 0-2-2Z',colour,null));
  }

  // Jewelled window, broad late sunlight, and autumn leaves on the sill.
  c.fillStyle=wash(0,0,840,446,'#eee0b8','#bc8e75');c.fillRect(0,0,840,446);
  const pane=new Path2D('M250 262V113Q250 16 454 17Q685 13 685 113V262Z');
  c.fillStyle=wash(0,20,0,270,'#a8c4ba','#f8d397');c.fill(pane);
  c.save();c.clip(pane);
  glow(574,99,172,'#fff0b9dd');oval(576,91,27,27,'#fff4c6');
  path('M225 168Q321 99 417 164T617 150T712 162V271H225Z','#9aa985',null);
  path('M231 218Q345 155 460 209T704 191V269H231Z','#bdba81',null);
  path('M420 221Q498 212 544 267H488Q510 244 420 221Z','#a5c0ad',null);
  for(const [x,y,s,col] of [[312,214,.7,'#cb9b72'],[366,203,.8,'#c3a777'],[624,217,.7,'#d4a778']]) at(x,y,s,0,()=>{
    box(-24,-35,48,39,2,col);path('M-29-35 0-61 29-35Z','#a07d70',null);box(-7,-22,14,26,6,'#768c83');
  });
  for(let i=0;i<11;i++) {
    const x=265+i*46,y=217+(i%3)*11;
    oval(x,y,28,22,i%3===0?'#b27b52':i%3===1?'#bda264':'#8f9c70');
    path(`M${x} ${y+24}v-24`,null,'#90775a',2);
  }
  c.restore();
  c.lineWidth=11;c.strokeStyle='#8c674b';c.stroke(pane);c.lineWidth=4;c.strokeStyle='#e7bd7f';c.stroke(pane);
  path('M392 24V259M539 24V259M252 124H683',null,'#996b4b',9);
  path('M390 26V258M537 26V258M254 122H681',null,'#e6b47b',3);
  box(233,255,472,22,6,'#c89d67','#90684d',2);
  path('M243 259H694',null,'#f2d49a',3);
  // Sweeping curtains leave the faces and candle completely clear.
  path('M166-12Q159 110 231 159L205 265Q157 288 113 261L122-12Z',wash(110,0,240,250,'#a06468','#c4816d'),'#835451',2.3);
  path('M695-12Q699 103 680 138L730 273Q779 280 808 250L802-12Z',wash(690,0,810,240,'#bc7a66','#8e5c63'),'#835451',2.3);
  path('M145 0Q139 135 210 164M170 10Q171 101 220 143M779 0Q777 96 714 156M755 13Q756 104 701 142',null,'#e1a07c80',2.3);
  path('M202 151q14 9 30 4M682 149q12 7 28-2',null,'#cda45e',7);
  glow(603,179,220,'#ffdf8c35');
  path('M-30 17Q397 115 870 22',null,'#977a4d',1.8);
  for(let i=0;i<14;i++) {
    const x=12+i*63,y=29+Math.sin((i+.3)*Math.PI/14)*47;
    at(x,y,1,wind*.08,()=>{
      path('M-18-3 17-3 2 30Z',wash(-12,-4,14,28,i%2?'#ffe9b2':'#f3d087',i%2?'#d8b56c':'#d0a25b'),'#b49055',1);
      path('M-12 1 1 24 11 1',null,'#fff2c476',1.2);
    });
  }
  for(const [x,y,s,a,col] of [[62,134,1,-.4,'#cc9c59'],[783,119,.9,.5,'#f0d08b'],[225,88,.65,.2,'#a8ba9c'],[715,210,.7,.4,'#dfb371']])
    curl(x+wind*7,y+wind*3,s,a+wind*.1,col);
  // Slanting light is painted onto the room, not over the dragon's face.
  path('M558 132 684 134 816 365 648 365Z','#ffe9ab24',null);
  path('M398 128 530 128 615 368 470 367Z','#ffeabd1c',null);
  box(0,274,840,172,0,wash(0,274,0,446,'#d9b487','#b68d6a'));
  for(let i=0;i<7;i++) path(`M${i*137} 289l-38 157`,null,'#98745d25',1.2);

  // Ember's rounded café chair remembers an offered idea, never a fit.
  path('M295 364 291 236Q287 193 340 184Q395 177 420 217L429 363Z',wash(290,210,425,370,'#a76e53','#704f43'),'#684c3e',2.3);
  path('M309 354 306 237Q305 209 341 201Q380 198 402 224L412 352Z','#b6825c','#d4aa72',1.6);
  for(const x of [321,348,377]) path(`M${x} 222l4 126`,null,'#875c45',3);
  if(v.kept) bow(302,245,.36,-.22,true);

  // Large, familiar mint pocket dragon: golden swept horns, pale muzzle,
  // pink cheeks and the same three forehead marks as the supper portrait.
  at(393,257-8*bounce,1.05,wish?.04*flare:0,()=>{
    path('M-48 48Q-112 65-113 16Q-133 61-91 85Q-55 108-18 67Z','#78b396',ink,2.3);
    path('M-93 78-100 68-103 80-112 72-109 85-117 84',null,'#d4b765',4);
    path('M-47 3Q-102-22-109-68Q-105-101-69-64L-53-73-35-21M43 0Q100-21 112-64Q103-94 75-61L52-69 33-20',wash(-100,-80,90,20,'#9ebca0','#6e9d92'),ink,2.4);
    path('M-47-17-88-58-81-31-63-31M47-17 89-57 80-30 62-30',null,'#d2caa0',1.7);
    path('M-49 2Q-65 26-57 83Q0 105 60 82Q62 28 46 1Z',wash(0,0,0,99,'#8bc9a5','#5ba58c'),ink,2.7);
    path('M-32 20Q0 4 35 22L40 83Q0 99-39 82Z','#eee2b5','#9b9c78',1.5);
    path('M-35 42q35 12 72 0m-74 20q36 12 77 0',null,'#c6b78c',1.5);
    at(0,-64,1,match?-.03:0,()=>{
      path('M-18-46Q-15-69 0-82Q16-67 17-47Z','#569472',ink,2);
      for(const s of [-1,1]) {
        c.save();c.scale(s,1);
        path('M26-42Q55-57 61-78Q79-48 57-20Z',wash(36,-75,66,-20,'#f8d47a','#d7a14c'),ink,2.4);
        path('M51-57 65-49M44-49 60-40',null,'#b68b47',1.5);
        path('M53-29Q77-21 91-39Q95-3 61 3Z','#80b996',ink,2.4);
        path('M64-22Q78-17 84-28Q82-8 67-7Z','#e6c077',null);
        c.restore();
      }
      path('M-73-4C-83-84 78-89 74-4C87 78-86 78-73-4Z',wash(0,-66,0,68,'#b7e1b3','#6db99a'),ink,3.1);
      for(const dx of [-1,0,1]) oval(dx*15,-48+6*Math.abs(dx),4.5,7,'#65a180',null,1,dx*.3);
      for(const s of [-1,1]) {
        oval(s*57,12,12,6,'#eaa18a');
        path(`M${s*35-10} -33q10-7 20-1`,null,ink,2.5);
        if(match) path(`M${s*35-12} -8q12-13 24 0`,null,ink,3);
        else {
          oval(s*35,-10,14,18,'#f7f0ca',ink,1.7);
          oval(s*35+5,-8,7.5,11,'#544638');oval(s*35+7,-12,2.6,3.2,'#fffbe2');
        }
      }
      path('M-47 25Q-48-3-12 2Q0 8 15 2Q52-3 50 27Q45 64 0 62Q-45 64-47 25Z','#e7edc6',ink,2.2);
      oval(-14,17,3,4,'#648c77',null,1,-.4);oval(17,17,3,4,'#648c77',null,1,.4);
      if(wish) {
        oval(20,37,9,10,'#715b48');oval(21,37,4.6,5.5,'#3f4538');
        path('M-29 31q9 7 17 2M35 29q6-4 10-1',null,'#b2c3a0',1.7);
      } else {
        path('M-26 32Q1 58 29 31',null,ink,3);
        path('M-18 39-13 49-7 44M17 39 12 49 7 44','#fffae0',ink,1.1);
      }
      if(match) {
        // The icing lands on the top of the nose, not a beard or a score mark.
        path('M-6 9Q-14-1-5-8Q-1-19 9-12Q20-16 23-5Q33 0 21 10L13 17Q6 21 3 11Z','#fff7df','#d1b890',1.2);
        path('M-3 3q6-5 14-1m1 1 5 4',null,'#e6a894',2);
        oval(5,-6,2,2,'#dcae73');
      }
    });
    // Resting paws and little gold claws peep over the cake table later.
    for(const s of [-1,1]) at(s*56,66,1,s*.12,()=>{
      path('M-20-14Q-28 13-6 17H12Q29 5 19-15Z','#8ecba5',ink,2);
      for(const x of [-11,1,13]) oval(x,11,2.4,5,'#f4d88b','#ad945c',.7);
    });
  });

  // Left side companions are the same printed cast as the garden and café.
  oval(128,420,74,11,'#715c4424');oval(227,360,57,10,'#715c4421');
  v.stamp?.('bramble',226,284,104);
  v.stamp?.('fox',116,346,122);
  const tying=v.event==='bow'?Math.sin(t*Math.PI)*(1-t)*.12:0;
  path('M211 319Q185 320 157 341',null,'#9b789c',9);
  oval(158,339,8,5,'#e3ac7a',ink,1.1,-.5);
  bow(134,347,.66,-.12+tying,v.bow==='gold');

  // The cake is a glorious object, entirely separate from the measured jars.
  path('M448 368 805 354 839 446H427Z',wash(440,355,780,445,'#e7c89b','#c8a16f'),'#a57d53',1.8);
  path('M450 371 807 358',null,'#ffdfa7',3);
  path('M448 405 815 392',null,'#b78f5c55',1.5);
  for(let i=0;i<7;i++) path(`M${463+i*48} 370l8 76`,null,i%2?'#fff1ca44':'#a97d4c22',12);
  oval(593,365,151,24,'#75543b25');
  oval(590,354,149,23,'#b89d6a','#8b724c',1.6);oval(590,349,145,20,'#f4e0ad','#a58a5d',1.2);
  path('M478 301H703v38q-110 34-225 0Z',wash(480,300,700,344,'#e9bd80','#d1975d'),'#a97448',1.5);
  oval(590,301,112,23,'#fff0cf','#cda77b',1.5);
  path('M478 299Q492 309 504 304Q515 304 515 318Q525 333 533 311Q543 302 553 312Q564 321 572 310Q584 301 597 313Q609 328 619 309Q629 303 641 314Q654 322 664 307Q678 300 703 299v13q-113 27-225 0Z','#fff0d1','#cfaf88',1.2);
  path('M505 264H677v35q-80 27-172 0Z',wash(510,265,674,303,'#edcca0','#daa578'),'#b08b61',1.4);
  oval(591,264,86,19,'#fff5d7','#d3b68d',1.3);
  path('M505 263Q520 273 532 268Q541 267 544 283Q554 294 559 274Q571 264 581 275Q592 287 602 271Q614 263 624 276Q638 289 646 269Q658 265 677 263v12q-85 22-172 0Z','#fff2d1','#d0b18a',1.2);
  for(let i=0;i<11;i++) {
    const a=Math.PI*.1+i*Math.PI*.08,x=590+99*Math.cos(a),y=303+16*Math.sin(a);
    oval(x,y,3.5,3,'#cc8790','#ad7077',.6);
  }
  for(const [x,y,s,col] of [[524,263,.85,'#d6968f'],[654,263,.85,'#d6968f'],[544,250,.65,'#d4b16f'],[636,250,.65,'#d4b16f']]) at(x,y,s,0,()=>{
    for(let k=0;k<5;k++) oval(Math.cos(k*TAU/5)*5,Math.sin(k*TAU/5)*5,4,4,col);
    oval(0,0,3,3,'#fff0ba');
  });
  for(const [x,y] of [[552,265],[627,264]]) {
    path(`M${x} ${y}q-3-11 9-13 2 11-9 13Z`,'#8da17e','#6d8b6d',.8);
  }
  // One candle. Its body stays fixed, so a transparent native target can match.
  box(578,198,20,59,4,wash(578,200,600,255,'#b6c7b2','#769d9a'),'#668c85',1.4);
  for(let y=207;y<253;y+=13) path(`M580 ${y}l16-6`,null,'#edf0c9',4);
  oval(588,198,10,3.6,'#e5e9bd','#76988a',1);
  path('M588 199q3-6 0-12',null,'#806044',1.8);
  const fireHeight=24+flare*73;
  glow(588,177-flare*15,52+flare*65,wish?'#ffcf777a':'#ffe3a74d');
  at(588,188,1,.08*wind,()=>{
    path(`M0 1Q${-23-flare*18} -13 -9 ${-fireHeight*.65}Q-2 ${-fireHeight*.9} ${8+flare*12} ${-fireHeight}Q${-3+flare*12} ${-fireHeight*.56} ${13+flare*13} ${-fireHeight*.5}Q${29+flare*12} -7 0 1Z`,wash(0,-fireHeight,0,0,'#ffe3a3','#ef9b4c'),'#c78948',1.4);
    path(`M0-1Q-14-9-2 ${-fireHeight*.48}Q2 ${-fireHeight*.7} 6 ${-fireHeight*.62}Q2 ${-fireHeight*.28} 9 ${-fireHeight*.21}Q13-4 0-1Z`,'#fff6cb',null);
  });
  if(wish) {
    const air=ease(t/.35);
    c.save();c.globalAlpha=.6*air;
    path('M433 230Q476 218 526 197M435 239Q490 239 551 209',null,'#f5f1cf',2.5);
    path('M453 224Q476 222 486 216',null,'#fff9df',1.5);c.restore();
    for(const [x,y,s,a] of [[549,120,.9,.3],[635,138,.7,-.3],[636,93,.5,.2]]) star(x,y,s*(.6+.4*flare),a,'#ffeab2');
  }
  if(match) {
    glow(411,187,40,'#fff2bd27');
    for(const [x,y,s] of [[466,137,.65],[325,105,.55],[464,253,.4]]) star(x,y,s,.2);
  }
  // A little brass cake bell is visible play, with no amount or guest cue.
  at(763,326,1.24,wish || match ? .54*wind : -.09*bounce,()=>{
    oval(0,24,25,5,'#76523d25');
    path('M-17 16Q-8 7-10-6Q-9-22 4-21Q17-19 16-5Q14 8 24 15Z',wash(-12,-21,20,17,'#ffe1a0','#c8954d'),'#977242',1.7);
    oval(3,-25,4,5,'#d4aa60','#967145',1);path('M-18 17q21 6 43-1',null,'#ac8046',4);
    oval(4,20,4,4,'#9b7543');path('M-5-13q-4 8-3 15',null,'#fff1bb',2);
  });
  for(const [x,y,s,a,col] of [[40,402,.75,.4,'#d3b378'],[807,377,.7,-.4,'#e4bd73'],[345,421,.6,.3,'#adbd9c']]) curl(x+wind*4,y,s,a+wind*.12,col);
  // Fixed dry-brush highlights; deterministic frames never shimmer randomly.
  for(let i=0;i<48;i++) {
    c.fillStyle=i%2?'#fff0c616':'#8e67440d';c.fillRect(i*97%840,i*67%446,2+i%4,.6);
  }
  c.restore();
}
