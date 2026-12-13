// Original thank-you miniature: an origami boat, the traveller's cinnamon
// paw-print and a duckling with priorities of its own. No clock or input here.
import {drawWind, drawGift} from './regatta-picture.mjs';
import {raceAt, raceTime} from './regatta-core.mjs';
const TAU = Math.PI * 2;
const ink = '#4d655d';
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { n=clamp(n); return n*n*(3-2*n); };

export function paintMorning(c,view,t) {
  t=clamp(Number(t)||0);
  const trip=view.trip===1?1:view.trip===2?2:0;
  const p=trip===1?ease(clamp(t*1.25)):trip===2?ease(t):0;
  const moving=trip?Math.sin(Math.PI*t):0;
  const breath=trip?Math.sin(t*TAU*2.1)*(1-t):0;
  const direction = trip === 2 ? -1 : 1;
  const {strength} = view;
  const race = strength && raceAt(direction, strength, t * raceTime(strength));
  // The bow projects 123 units from the fold. The beak projects 66 from
  // the duck's centre. Race the tips from the same mark in separate lanes.
  const scale = race ? .84 : 1;
  const boatX = race ? race.bow - direction * 123 * scale : trip===1?225+350*p:trip===2?575-350*p:225;
  const duckX = race ? race.beak - direction * 66 : trip===1?431+283*ease(clamp((t-.42)/.58)):trip===2?714-302*ease(clamp(t*1.7)):431;
  const lantern=view.lantern||'#e7bc68',pennant=view.pennant||'#88aaa4';
  c.save();c.clearRect(0,0,800,380);c.lineJoin=c.lineCap='round';
  function path(d,fill,stroke=ink,width=1.6) {
    const a=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(a);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(a);}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1.4,angle=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(x,y,x2,y2,a,b) {
    const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function glow(x,y,r,col) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function at(x,y,s,turn,draw) {
    c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);draw();c.restore();
  }
  function leaf(x,y,s,angle,colour) {
    at(x,y,s,angle,()=>{
      path('M0 0Q-22-15-4-36Q19-25 0 0Z',colour,'#6c886b',.8);
      path('M-1-3-4-29',null,'#d6d59a',.8);
    });
  }
  function ripple(x,y,w,col='#e5edc7',line=1.4) {
    path(`M${x-w} ${y}q${w*.33} -4 ${w*.66} -1m${w*.26} 0q${w*.54} 4 ${w*.99} -2`,null,col,line);
  }

  // Glazed turquoise water meets a town waking in the east light. Hazy
  // crowns recede behind a crooked cottage and the mill's round wheel.
  c.fillStyle=wash(0,0,0,380,'#cbdcd2','#f7d9a4');c.fillRect(0,0,800,380);
  c.fillStyle=wash(0,0,0,145,'#c8dcd6','#f7d8ad');c.fillRect(0,0,800,145);
  glow(547,57,192,'#fff5c8e6');oval(548,49,29,29,'#fff3c4');
  path('M-30 35Q21 22 51 31Q73 13 97 29Q127 23 147 37L199 39Q102 49-30 43Z','#ebdfce99',null);
  path('M368 12Q405 4 437 16Q462 9 480 19L512 21Q446 29 366 21Z','#fff0d48a',null);
  path('M607 74Q646 62 678 70Q695 53 718 67Q748 59 766 74L815 78Q723 89 607 83Z','#f7e4c790',null);
  path('M-15 99Q79 43 183 95T385 89T573 88Q694 35 815 93V154H-15Z','#aabb9e',null);
  path('M-10 116Q90 74 195 116Q285 80 368 113Q473 87 574 119Q714 77 809 107V156H-10Z','#8da68e',null);
  path('M35 113Q143 98 257 120Q347 103 438 115Q568 101 672 119L784 112V132H26Z','#e6d5ac45',null);
  // Bands of grove, not a row of identical trees. The warm upper dabs catch
  // sunrise while the cool undersides hold a continuous distant silhouette.
  for(let i=0;i<29;i++) {
    const x=-8+i*29,y=122-(i*13%19),r=12+i*7%12;
    oval(x,y,r,r*.82,i%3===0?'#7e9d82':i%3===1?'#8fa78a':'#9eb093');
    oval(x-3,y-r*.35,r*.7,r*.5,i%3===0?'#afbd94':'#b5c29f');
    path(`M${x} ${y+17}l-1-${r}m1 10-5-7`,null,'#708a7444',.8);
  }
  path('M-10 135Q136 121 269 137Q372 126 469 136Q609 118 814 134V158H-10Z','#829b7a',null);
  path('M12 136Q132 126 227 139M585 135q95-13 203 1',null,'#d9ca955f',2);
  function window(x,y,w,h,arch=false) {
    path(`M${x-2} ${y+h+2}h${w+4}`,null,'#8c7858',2);
    box(x,y,w,h,arch?w/2:1,'#dcb970','#84755a',.8);
    path(`M${x+2} ${y+1}v${h-2}m${w*.5} -${h-2}v${h-2}`,null,'#ffe7a5',.9);
    path(`M${x+w*.5} ${y}v${h}M${x} ${y+h*.52}h${w}`,null,'#a18d60',.7);
  }
  function box(x,y,w,h,r,fill,stroke=null,width=1) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  // A small, uneven Willowbank cottage: curved clay tiles, a blue door,
  // chimney masonry and flower boxes instead of triangular placeholders.
  at(128,129,1,0,()=>{
    path('M-41-36 20-35 40-18V8l-78 1Z','#caba91','#8c8165',1);
    path('M20-35 40-18V8L20 2Z','#abac87',null);
    path('M-53-34Q-36-43-30-67L23-61Q27-43 48-22L20-27Z',wash(-35,-64,15,-25,'#b39178','#8f8071'),'#817967',1.2);
    path('M-47-34Q-34-44-29-63L21-57M-39-43q30 5 65 6M-35-51l56 5',null,'#dcc49a',1.1);
    for(let i=0;i<6;i++)path(`M${-28+i*9} -60l-2 9m0 1-3 10`,null,'#90755e',.7);
    path('M-22-59v-27l12 1 1 28Z','#b5a387','#827d65',.9);
    path('M-24-84h16v5h-16Z','#d4bea0','#827d65',.8);
    path('M-19-73h8m-12 6h10',null,'#d4c3a2',.8);
    path('M-17-91q-5-11 3-14q9-4 2-13',null,'#d7dbc94f',3);
    box(-8,-21,14,30,[7,7,1,1],'#789a91','#7a8067',1);
    path('M-5-14v19m7-23V6',null,'#abc1a3',.8);oval(2,-1,1.1,1.1,'#e3c88a');
    window(-32,-21,13,15);window(12,-19,10,13);
    path('M-34-3h18m27-1h14',null,'#b09c6c',3);
    for(const x of [-30,-24,-18,14,20])oval(x,-5,2.7,2.2,x%3?'#a8b993':'#cfb590');
    path('M-45 8h88',null,'#dfcf9e',1.5);
  });
  // The mill has a warm east face, an attic light and a legible open wheel.
  at(675,132,1,0,()=>{
    path('M-42-45 12-47 35-31 34 7-44 8Z','#d5c49a','#8e8164',1.1);
    path('M12-47 35-31 34 7 13 1Z','#a9ab89',null);
    path('M-51-43Q-27-52-18-76L18-72 46-29 12-33Z',wash(0,-76,0,-29,'#aaa58b','#7f9185'),'#7b806b',1.2);
    path('M-45-44Q-26-52-18-72l34 5 24 35M-32-51l52 9m-44-20 36 5',null,'#dad2a7',1.3);
    path('M-35-44v49M13-39v42M-35-14l48 3M-35-39l48 6M-33 4l43-36',null,'#8f8b69',2.3);
    path('M-4 6v-24q0-13 15-11V6Z','#768f85','#7c8065',1);
    window(-28,-29,13,14);window(-19,-57,9,10,true);
    path('M-47 8h86M-45 3h17',null,'#e8d5a5',1.5);
    path('M27-27h20v6H27',null,'#a59470',2);
    oval(37,-5,20,22,'#958e6c','#72816c',1.3);
    oval(37,-5,15,17,'#91a89a','#c7ba8b',1.3);
    for(let i=0;i<10;i++) {
      const a=i*TAU/10,x=37+17*Math.cos(a),y=-5+19*Math.sin(a);
      path(`M37-5 ${x} ${y}`,null,'#887f5c',1.5);
      oval(x,y,2,1.5,'#d9c28c',null,1,a);
    }
    oval(37,-5,4,4,'#d9c691','#7e7e61',1);
    path('M21 16q18 3 39-1M26 21q13 2 24 0',null,'#d6dfb899',1.1);
  });
  path('M-4 136Q177 127 305 141Q500 129 804 141V380H-4Z',wash(0,139,0,380,'#a9c6b5','#4e9b9c'),null);
  path('M-5 179Q188 149 353 186Q550 161 804 174V270Q561 232 351 265Q150 223-5 246Z','#79b0a428',null);
  path('M-2 276Q210 239 402 283Q605 249 804 279V380H-2Z','#287c8e19',null);
  // Broken bands of sunrise read as reflection, not an opaque yellow road.
  for(let i=0;i<21;i++) {
    const y=144+i*9.7,spread=22+i*5.3,x=547+Math.sin(i*2.1)*14;
    oval(x,y,spread*(.5+.2*Math.sin(i*1.7)),1.25+(i%3)*.3,i%3===0?'#fff1bc6b':'#e7dca75e');
    if(i%3===1) ripple(x+spread*.8,y+4,spread*.3,'#dbe5b750',1);
  }
  for(let i=0;i<37;i++) {
    const x=22+(i*173%758),y=149+(i*37%218);
    const drift=moving*Math.sin(t*TAU+i)*2.6;
    ripple(x+drift,y,8+(i*7%27),i%3===0?'#eaf2cf5a':'#3f8f9445',.8+(i%2)*.4);
  }
  if (race) {
    drawWind(c, direction, strength, t);
    // Both lanes finish at the same pair of little mooring floats.
    const x = race.finish;
    c.save(); c.setLineDash([9, 7]);
    path(`M${x} 136V339`, null, '#306770', 6);
    path(`M${x} 136V339`, null, '#fff4b8', 3.5);
    c.restore();
    for (const y of [136, 339]) {
      oval(x,y+4,17,5,'#3468686e');
      oval(x,y-4,12,12,'#eb7053','#835142',2);
      oval(x-3,y-8,5,4,'#fff4be');
      ripple(x, y+6, 29);
    }
  }

  // Soft, immersed reflections under the moving souvenirs.
  c.save();
  c.translate(boatX, race ? 186 : 253);
  c.scale(direction * scale, scale);
  c.translate(-boatX, -253);
  oval(boatX+2,270,111,15,'#3c797d29');
  for(let i=0;i<4;i++) {
    c.save();c.globalAlpha=.13;
    oval(boatX-27,283+i*8,38-i*6,2.6-i*.3,lantern);
    c.globalAlpha=.11;oval(boatX+41,285+i*8,23-i*3,1.8,pennant);c.restore();
  }
  if(trip) for(let i=0;i<(race ? 1 + 2 * strength : 4);i++) {
    const length=34+i*15,back=boatX-(64+i*13);
    c.save();c.globalAlpha=.2+.35*moving;
    path(`M${back} ${267+i*4}q${-length*.4} ${-4-i*.3} ${-length} ${-2-i*.5}`,null,'#e7f1d0',1.3);
    c.restore();
  }
  // Thick cream paper, sharply folded planes and a warm ink paw-print. The
  // two copied decorations keep their supplied colours in every trip.
  at(boatX,253+breath*1.8,1,.018*breath,()=>{
    path('M-125-21-4-96 123-25 79 29-75 34Z',wash(-100,-75,91,32,'#f4e6bc','#dcc594'),'#7c8060',1.9);
    path('M-125-21-4-96 6-14Z','#fff4cf','#b2a17a',1.2);
    path('M-4-96 123-25 6-14Z','#e6d3a3','#a4936d',1.2);
    path('M-125-21 6-14-75 34Z','#f7e7b7','#aa9670',1.2);
    path('M6-14 123-25 79 29-75 34Z',wash(0,-19,20,37,'#f1dfac','#d6bd8a'),'#8a8260',1.3);
    path('M-125-21-75 34 6-14M-4-96 6-14 79 29',null,'#b6a37a',1.3);
    path('M-117-20-74 26 4-17 114-26',null,'#fff5d1',2);
    path('M-72 29 74 25',null,'#c0ab7b',1.3);
    // Cinnamon paw print from the cream rabbit who rowed past last night.
    at(35,7,.91,-.12,()=>{
      path('M-10 3Q-10-7 0-7Q10-7 10 3Q9 11 0 7Q-9 11-10 3Z','#ac7650',null);
      for(const [x,y,a] of [[-11,-10,-.45],[-4,-15,-.13],[5,-15,.1],[12,-9,.45]]) oval(x,y,3.6,5,'#ac7650',null,1,a);
      path('M-4 0q3-3 6 0',null,'#e8bc85',.7);
    });
    // One slender mast with the gold-edged pennant; broad colour stays clear.
    path('M18-29 18-133',null,'#74664a',4);
    path('M17-30 17-132',null,'#cfb578',1.2);
    oval(18,-135,4.1,4.1,'#ebc672','#a28d57',1);
    const flagTurn=breath*3.2*(strength || 1);
    path(`M20-131Q47 ${-134+flagTurn} 77-118L62-107 80-94Q49 ${-103-flagTurn} 20-104Z`,pennant,'#776a4c',1.3);
    path(`M21-105Q48 ${-103-flagTurn} 78-95`,null,'#f4d17a',3.4);
    path(`M24-127Q49 ${-127+flagTurn} 69-119`,null,'#fff2bf55',1.2);
    for(let i=0;i<6;i++) path(`M${28+i*7} ${-104+i*1.25}l3 3`,null,'#fff0b4',.8);
    // The lantern hangs off the other fold, letting its paper stay coloured
    // around a luminous core, just as in the evening's full-sized light.
    path('M-52-37-50-105h17v12',null,'#786747',2.5);
    at(-34,-91,1,breath*.045,()=>{
      path('M-5-7v-6q5-6 10 0v6',null,'#8a744d',1.8);
      glow(0,15,54,'#ffe3a758');
      path('M-17-6Q-27 15-16 34Q0 46 17 33Q26 12 17-6Z',lantern,'#806e4f',1.8);
      oval(0,15,11,23,'#ffedaf35');oval(0,15,4.5,20,'#fff3bd');
      for(const x of [-11,11]) path(`M${x} -3q${x*.4} 19 0 35`,null,'#eed6a485',1);
      path('M-17-7H17M-16 35H16',null,'#88734e',4);
      path('M-14-8H14M-13 35H13',null,'#e4c77c',1.1);
      path('M-4 39-4 47m8-8 0 6',null,'#bb9b5c',1.3);
    });
  });
  ripple(boatX,276,92,'#e6efc4b0',1.7);
  ripple(boatX+8,287,58,'#b7d8bd7a',1);

  c.restore();
  function duck(x,y,dabble) {
    oval(x+2,y+16,45,8,'#397b7c35');
    if(dabble) {
      at(x,y,1,-.3,()=>{
        // A very conspicuous tail-up pause: feet kick, head goes under and
        // concentric rings hold the place while the boat gets away.
        path('M-29 8Q-38-22-14-36Q11-45 25-16Q37 8 13 21Q-14 32-29 8Z',wash(-20,-37,20,25,'#fff0ab','#d8b35c'),'#8f8451',1.7);
        path('M-5-31-4-57 6-49 15-61 19-42 27-46 20-24Z','#f8e6a1','#9d8d58',1.3);
        path('M-21 0q17 9 32-5',null,'#c4a468',1.5);
        for(const [u,a] of [[-8,-.2],[10,.2]]) at(u,-34,1,a+breath*.2,()=>{
          path('M0 0v-15m0-1-12-5 2-6 10 4 8-4 4 6-12 5',null,'#bd8c47',2.8);
        });
      });
      ripple(x-7,y+21,41,'#eaf1c7',1.7);ripple(x+4,y+29,51,'#b9dac3',1.2);
      for(const [u,v,r] of [[-35,-5,3],[-42,-17,2.3],[36,-9,2.2]]) oval(x+u,y+v,r,r,null,'#e7f0c7',1.2);
      return;
    }
    at(x,y,1,breath*.025,()=>{
      const facing=trip===1?1:-1;
      c.scale(facing,1);
      // Rosy cheeks and a raised eyebrow: this duck knows it is winning.
      path('M-31 9Q-54 5-50-17Q-38-8-28-9Z','#e0bd71','#9c8b56',1.3);
      path('M-38-2Q-31-31 1-22Q24-18 30 2Q27 24-2 25Q-32 24-38-2Z',wash(0,-29,0,27,'#fbe7a5','#ddbd6c'),'#93814f',1.7);
      path('M-22-4Q-6-14 8-1Q0 14-17 8Z','#f4d786','#b09a5e',1.2);
      path('M-18 0q10 7 20 1',null,'#d2b16a',1);
      path('M2-13Q-2-34 12-42Q30-52 43-37Q55-20 39-6Q25 5 10-6Z',wash(8,-43,36,1,'#fff2b3','#e6c97a'),'#9d8c54',1.6);
      path('M9-39 10-48 17-44 23-50 26-41',null,'#d6b86b',2);
      const glance = strength === 1 ? ease(race.reveal) * 5 : 0;
      oval(31,-28,6.8,8.1,'#fff5cb');oval(33-glance,-27,3.7,5.8,'#495b47');oval(34-glance,-29,1.3,1.8,'#fffbe4');
      path('M24-39q6-5 13-1',null,'#9b854a',1.5);
      oval(39,-16,6.7,4.2,'#e8aa81');
      path('M43-24Q62-28 66-20Q61-10 43-15Z','#dca64e','#9c7d42',1.2);
      path('M47-19q7 2 13-1',null,'#fff1b5',1);
      if(race) drawGift(c, strength, race.reveal);
      if(race ? strength === 1 : trip===1) {
        path('M-21 7Q-44-18-43-28Q-24-26-10 1Z','#f2d78e','#aa9459',1.3);
        path('M-39-23-25-7',null,'#fff0b5',1.4);
      }
      // Paddles are behind the water surface, never extra animals.
      const kick=moving*Math.sin(t*TAU*4);
      path(`M-8 24l${-10+kick*4} 4m24-5 9 4`,null,'#bd9950',2);
    });
    ripple(x-3,y+23,45,'#e9f2cb',1.5);
    if((race ? strength === 1 : trip===1)&&t>.82) {
      const a=ease((t-.82)/.18);
      c.save();c.globalAlpha=a;
      path(`M${x+5} ${y-65}l-2-9m19 12 6-7`,null,'#e8d598',1.8);
      c.restore();
    }
  }
  const dabble=!race&&trip===2?ease((t-.33)/.23):0;
  const duckY=race?300:trip===2?267+18*dabble:267+(trip===1?Math.sin(t*Math.PI)*35:0);
  // A brief crossfade makes the duck turn into its dive rather than pop.
  if(dabble<1){c.save();c.globalAlpha=1-dabble;duck(duckX,duckY,false);c.restore();}
  if(dabble>0){c.save();c.globalAlpha=dabble;duck(duckX,duckY,true);c.restore();}
  if((race || trip===1)&&moving>.1) for(let i=0;i<3;i++) {
    const x=duckX-direction*(55+i*15),y=duckY+23+i*2;
    path(`M${x} ${y}q-11-5-20-1`,null,'#e8efc29c',1.2);
  }

  // Near lilies and reeds frame the tiny race; they never mask the finish.
  function lily(x,y,s,flower=false) {
    at(x,y,s,0,()=>{
      oval(2,6,35,5,'#2b767d20');
      path('M0 0 28-9Q52 8 20 19Q-14 27-33 10Q-38-6-12-12Z',wash(-28,-12,29,21,'#8caf88','#55928a'),'#4e8279',1.2);
      path('M0 0-12-12M0 0 17 13m-16-12-23 8',null,'#bad09b70',1);
      if(flower) {
        for(let i=0;i<7;i++) at(1,-8,1,i*TAU/7,()=>path('M0 5Q-14-5-3-23Q12-11 0 5Z',i%2?'#f2dbc5':'#fff1d2','#c8b696',.7));
        oval(1,-8,7,5,'#e9c771');
      }
    });
  }
  if (race) {
    lily(52,297,.84,true); lily(738,283,.87,true);
  } else {
    lily(104,331,.92,true);lily(58,296,.62);lily(665,326,.82,true);lily(716,304,.58);
  }
  for(const side of [0,800]) at(side,380,1,0,()=>{
    c.scale(side?-1:1,1);
    path('M-5 4 84-1Q68-20 29-19L-4-29Z','#5c8a78',null);
    for(let i=0;i<9;i++) {
      const x=i*7,h=54+(i*19%65),bend=14+(i*11%31);
      path(`M${x} 3Q${x-7} ${-h*.58} ${x+bend} ${-h}Q${x+1} ${-h*.4} ${x+6} 3Z`,i%2?'#749776':'#4b827a','#547c66',.6);
      if(i%4===1) {
        path(`M${x} 0Q${x+4} ${-h*.7} ${x+bend} ${-h-11}`,null,'#60795b',1.8);
        oval(x+bend,-h-12,4.6,13,'#b19865','#7f805b',.8,.13);
        path(`M${x+bend-1} ${-h-18}v8`,null,'#dec491',1);
      }
    }
  });
  // Willow fronds dip into the top of the page like the evening bank's
  // canopy, framing the sunlit opening without covering the tiny lantern.
  path('M-11-13Q78-6 143 12Q169 18 211 10',null,'#70856a',9);
  path('M-7-15Q85-10 145 8Q172 13 205 7',null,'#b5b68b',2.8);
  for(const [x,y,h,bend] of [[29,0,72,-11],[57,1,94,8],[83,3,66,5],[111,9,82,-9],[143,12,51,4],[176,14,37,8]]) {
    path(`M${x} ${y}q${bend} ${h*.5} 0 ${h}`,null,'#879978',1);
    for(let i=0;i<6;i++) {
      const u=x+Math.sin(i*.65)*bend*.45,v=y+9+i*h*.13;
      at(u,v,.58+(i%2)*.08,i%2?-.7:.65,()=>{
        path('M0 0Q-15 11-4 25Q5 12 0 0Z',i%3===0?'#b3bb85':i%3===1?'#91aa7d':'#a3b68b',null);
        path('M-1 3-3 20',null,'#d4d49b66',.8);
      });
    }
  }
  path('M806-8q-40-1-66 16m40-7-23 18',null,'#788d71',5);
  for(const [x,y,turn] of [[774,4,.5],[751,12,-.4],[790,15,.65],[761,29,-.5],[740,21,.3]])leaf(x,y,.66,turn,'#9aaf84');
  // A few tiny reflected sparks retain the sunrise in the complete still.
  for(const [x,y] of [[358,330],[490,315],[600,352]]) {
    path(`M${x-4} ${y}h8m-4-3v6`,null,'#e8edc580',1);
  }
  c.restore();
}
