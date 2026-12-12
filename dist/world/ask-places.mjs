// Original little paper-theatre visits; the established atlas supplies the cast.
// The sheet Pip carries is the empty wrapper, never the pages at the bakery.
export function paintPlaces(c, v, t) {
  t = Math.max(0, Math.min(1, Number(t) || 0));
  const pi = Math.PI, wave = Math.sin(pi * t), ink = '#573d3a';
  const ease = (a,b) => {const p=Math.max(0,Math.min(1,(t-a)/(b-a)));return p*p*(3-2*p);};
  const rise=ease(.06,.46), slip=ease(.6,.94);
  c.save();c.clearRect(0,0,720,460);c.lineCap=c.lineJoin='round';
  function path(d,fill,stroke=ink,width=2) {
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=2) {
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,pi*2);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function box(x,y,w,h,r,fill,stroke=null,width=2) {
    c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(top,bottom) {
    const g=c.createLinearGradient(0,0,0,460);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(0,0,720,460);
  }
  function light(x,y,r,colour) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function actor(key,x,y,width,angle=0) {
    c.save();c.translate(x,y);c.rotate(angle);v.stamp?.(key,0,0,width);c.restore();
  }
  function leaf(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);path('M0 0q-14 -5-15-17Q0-17 0 0q14-6 15-21Q0-17 0 0', '#759565','#526c50',1);c.restore();
  }
  function flowers(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    for(let i=0;i<5;i++) {
      const a=i*11,yy=-16-(i%3)*12;path(`M${a} 4q-6 -22 2 ${yy}`,null,'#647e51',2);leaf(a,yy+14,.5);
      for(let j=0;j<5;j++)oval(a+2+Math.cos(j*pi*.4)*6,yy+Math.sin(j*pi*.4)*6,4,4,i%2?'#dd9076':'#f4d68c');oval(a+2,yy,2,2,'#a97c45');
    }c.restore();
  }
  function floor(inside=true) {
    path('M0 366Q170 343 366 362T720 356V460H0Z',inside?'#d3ad7e':'#c1c69a',null);
    if(inside) {
      for(let i=0;i<10;i++)path(`M${i*100-150} 460L${i*55+73} 357`,null,'#9b775438',1.5);
      path('M0 402Q330 389 720 397M0 439Q350 420 720 432',null,'#fff0c545',1);
    } else {
      for(let i=0;i<25;i++){const x=i*37%720,y=386+i*19%66;oval(x,y,8+i%5,3,'#79876b29');}
      path('M69 460Q187 373 405 391L465 460Z','#e6cba0',null);
    }
  }
  function wrapper(x,y,angle=0,stringEnd=null) {
    c.save();c.translate(x,y);c.rotate(angle);
    // The uneven outline and unfolded corners make this unmistakably empty.
    path('M-45-19-32-25 5-20 40-25 47-13 39 22 8 17-25 24-48 13Z','#c89c65','#846144',1.7);
    path('M-44-16-20-8 11-19M-20-8-27 20M-20-8 15 15 40 20',null,'#9f7d50',1);
    path('M-25-13 23-16 28 9-24 12Z','#f4e3b9','#a28a61',1.1);
    for(let i=0;i<3;i++)path(`M-17 ${-6+i*5}q12-3 ${29-i*4} -1`,null,'#7c7e7277',1.3);
    path('M-47 2q32-12 89 2',null,'#785c40',2);
    path('M-9 0q-23-25-24-4Q-24 8-9 0Q6-23 10-7Q12 4-9 0',null,'#f0d596',1.4);
    oval(-36,5,7,6,'#a75e4b','#81493d',1);c.restore();
    if(stringEnd)path(`M${x+39} ${y+2} Q${x+85} ${y+47} ${stringEnd[0]} ${stringEnd[1]}`,null,'#846442',2.2);
  }
  function pip(x=183,y=329) {
    oval(x+5,420,65,9,'#66544229');
    c.save(); c.translate(x, y); c.scale(-1, 1);
    actor('fox',0,-wave*3,155,wave*.025);
    c.restore();
    path(`M${x+34} ${y+35}q25-16 42-5`,null,'#965b35',10);
    path(`M${x+34} ${y+33}q25-16 42-5`,null,'#e5a258',6);
  }
  function holdWrapper(x,y) {
    path(`M${x-51} ${y-5}q11 3 19 12`,null,'#965b35',10);
    path(`M${x-51} ${y-7}q11 3 19 12`,null,'#e8aa64',6);
    oval(x-32,y+7,8,5,'#fff0cc','#a66b41',1.3);
    path(`M${x-34} ${y+6}l1 3m3-3 1 3`,null,'#b48c61',.8);
  }
  function cup(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    oval(0,15,24,5,'#f4e5bf','#a99572',1);
    path('M-15-10h30l-3 19q-13 9-24 0Z','#faf0d4','#7b7964',1.7);
    path('M14-5q19-4 15 8q-3 9-15 5',null,'#7b7964',2.5);
    oval(0,-9,14,3,'#a17c4c','#7b7964',1);c.restore();
  }
  function paneWindow(x,y,w,h) {
    box(x-8,y-8,w+16,h+16,37,'#b68c61','#70523e',2.5);
    box(x,y,w,h,29,'#b9d6c6','#765d47',2);
    c.save();c.beginPath();c.roundRect(x,y,w,h,29);c.clip();
    light(x+w*.7,y+30,110,'#fff5b5c9');
    path(`M${x-10} ${y+h*.67}q${w*.5} -55 ${w+20} 1v${h}h-${w+20}Z`,'#8ba88c',null);
    actor('willow',x+w*.55,y+h*.65,w*.65);
    path(`M${x+w/2} ${y}v${h}M${x} ${y+h*.52}h${w}`,null,'#8b7857',5);
    path(`M${x+11} ${y+13}v${h-26}`,null,'#fff3d67a',2);c.restore();
    box(x-16,y+h-3,w+32,14,3,'#d4b380','#8a684b',1.8);
  }
  function ember(x,y) {
    c.save();c.translate(x,y);
    const stretch=8*rise;
    oval(0,63,49,9,'#5b513a22');
    path('M23 40Q70 69 70 34Q65 53 37 31','#a6cdb0',ink,2);
    path('M-18 10Q-57-27-56-6L-42-6-37 14-23 8M19 8Q50-29 57-8L43-8 38 11 28 8','#e7b477',ink,2);
    path(`M-23 ${9-stretch}Q-36 57-14 61H24Q37 45 23 ${6-stretch}Z`,'#a7ceb1',ink,2.2);
    oval(2,35-stretch/2,17,23,'#f0dfaf');
    path(`M-26 ${-17-stretch}l-4-21 17 10Q5 ${-36-stretch} 23 ${-22-stretch}l10-15-1 26Q49 ${2-stretch} 31 ${15-stretch}Q5 ${25-stretch}-17 ${12-stretch}Q-34 ${6-stretch}-26 ${-17-stretch}Z`,'#acd4b5',ink,2.2);
    path(`M-15 ${-28-stretch}l5-14 6 12M17 ${-25-stretch}l9-13 2 15`,'#f0cc83',ink,1.5);
    for(const dx of [-10,16]) {
      oval(dx,-7-stretch,3,4,ink);oval(dx-1,-8-stretch,1,1,'#fff9d9');
      path(`M${dx-5} ${-17-stretch}q5 -3 10 0`,null,ink,1.7);
    }
    path(`M1 ${7-stretch}q8 7 17 0`,null,ink,1.8);oval(27,1-stretch,5,2,'#e0a48a');
    path('M-17 57q-15 9-5 11h15M15 57q17 8 8 11H9','#a7ceb1',ink,2);
    // Both arms visibly lift the napkin: the crown is a bit much for Ember.
    const hatY=7-54*rise+7*slip;
    path(`M-22 20Q-41 ${hatY+15}-28 ${hatY+3}M24 19Q43 ${hatY+15} 29 ${hatY+3}`,null,ink,7);
    path(`M-22 20Q-41 ${hatY+15}-28 ${hatY+3}M24 19Q43 ${hatY+15} 29 ${hatY+3}`,null,'#a7ceb1',4.5);
    c.save();c.translate(5*slip,hatY);c.rotate(.23*slip);
    path('M-34 0-38-22-17-12-4-30 9-12 31-25 34 0Z','#fff0c3','#a58a61',1.8);
    path('M-33-2h67v7h-67Z','#efd49a','#a58a61',1);path('M-17-12l4 12M9-12l-1 12',null,'#d8bf8a',1);c.restore();
    c.restore();
  }
  function cafe() {
    wash('#ead7b4','#f6e6c1');light(168,142,250,'#fff8d8bc');
    path('M0 33Q359 13 720 34V60H0Z','#96734f','#77533e',2);
    for(let i=0;i<11;i++)path(`M${i*73} 60v147`,null,'#c4a57b55',1);
    paneWindow(55,83,210,174);
    path('M36 65Q161 28 284 66L269 118Q240 99 215 112Q190 96 167 112Q139 97 112 112Q84 99 49 123Z','#b77061','#855247',2);
    path('M48 70q83 19 221-1',null,'#e8ab85',2);
    box(338,88,299,117,12,'#799789','#4f716b',3);
    for(let i=0;i<3;i++){box(361+i*85,111,64,70,6,'#abc0a2','#698c7b',1.2);path(`M${369+i*85} 164q20-38 42-3`,null,'#eff0c7',2);}
    box(320,235,346,67,16,'#b77f63','#865a45',2);
    for(let i=0;i<7;i++)oval(347+i*45,262,3,3,'#e8bd8d','#885b45',1);
    floor();
    path('M350 304l-8 99M626 300l11 105',null,'#765a40',13);
    path('M333 290Q487 263 661 287L674 310Q489 334 320 310Z','#ddb984','#825e42',2.5);
    path('M345 291Q492 272 650 290',null,'#ffedbe',2);
    cup(599,286,.76);oval(563,286,29,8,'#f6e7bc','#9b7a54',1);
    for(let i=0;i<3;i++)oval(551+i*11,281-i%2*3,8,6,'#e3b373','#9b7a54',1);
    path('M391 379l-7 33m68-34 9 34',null,'#78593e',7);box(372,368,94,15,5,'#d49a63','#79573e',2);
    ember(421,307);
    pip(184,329);wrapper(262,356,-.12,[322,383]);holdWrapper(262,356);
    flowers(20,438,1.25);flowers(658,438,1.1);
    path('M23 460l-7-47h66l-7 47Z','#bc7b5b','#88573f',2);
  }
  function gate() {
    wash('#c3d9cd','#f5e6b9');light(540,75,240,'#fff6c7c0');
    path('M0 241Q138 128 283 231Q423 153 555 224Q638 174 720 211V460H0Z','#9eb394',null);
    path('M0 293Q183 219 382 284T720 265V460H0Z','#b9c28c',null);
    actor('willow',79,187,191);actor('tree',637,172,189);
    floor(false);
    // An open ribbon gate: a place to visit, never an access lock.
    for(const x of [360,630]) {
      box(x,200,24,190,5,'#b99970','#77583e',2);path(`M${x-6} 207l18-24 19 24Z`,'#d2b787','#77583e',2);
      for(let i=0;i<4;i++)path(`M${x+5} ${230+i*35}q8 9 13 2`,null,'#90724f',1);
    }
    for(const y of [247,302,351])path(`M385 ${y}l244 6`,null,'#9b805c',13);
    for(let i=0;i<7;i++)path(`M${402+i*34} 245l7 109`,null,'#c5ac7d',10);
    path('M385 270Q492 207 633 272',null,'#856c46',2);
    for(let i=0;i<7;i++) {
      const x=390+i*37,y=269-31*Math.sin(i*pi/6),sway=Math.sin(t*pi*2+i)*wave*7;
      path(`M${x} ${y}l${-8+sway} 45 12-8 9 12-1-47Z`,['#bf786c','#d8b66c','#7eaaa2'][i%3],ink,1.3);
    }
    // Bramble's slight tilt is deliberation, while her bird has another idea.
    oval(543,383,59,9,'#57704927');actor('bramble',538,282,135,-.035*wave);
    path('M518 286q-14 8-7 20l11-9',null,'#72547b',7);
    oval(521,295,6,5,'#f0c79f','#76533f',1.3);
    pip(170,328);
    const birdX=387-50*rise+16*slip,birdY=321-14*wave;
    oval(birdX,372-14*wave,35,6,'#59714e20');actor('magpie',birdX,birdY,93,-.17*rise+.08*slip);
    wrapper(250,354,-.12-wave*.035,[birdX-28,333-14*wave]);holdWrapper(250,354);
    // String bends toward the beak, but Pip retains the wrapper and both ends.
    path(`M${birdX-28} ${333-14*wave}q-9-9-21 2t-9 13`,null,'#dfbf83',1.3);
    flowers(51,423,1.2);flowers(652,422,.9);
    path('M43 455q-13-21-4-35m7 34q8-27 20-29',null,'#6a8c57',3);
  }
  function envelope(x,y,w=46,angle=0,tint='#f2dfb4',seal='#a96352') {
    c.save();c.translate(x,y);c.rotate(angle);
    box(-w/2,-w*.31,w,w*.62,2,tint,'#957955',1.3);
    path(`M${-w/2} ${-w*.31}L0 3l${w/2} ${-w*.31}M${-w/2} ${w*.31}L-7-1M${w/2} ${w*.31}L7-1`,null,'#b3976c',1);
    oval(0,3,3.6,3.6,seal,'#9b7252',.7);c.restore();
  }
  function post() {
    wash('#c6d5c5','#f0deb8');light(145,123,240,'#fff2c6ba');
    paneWindow(48,62,198,188);
    box(287,45,379,223,8,'#9c7652','#6c523f',3);
    for(let row=0;row<3;row++)for(let col=0;col<5;col++) {
      const x=302+col*70,y=60+row*65;
      box(x,y,58,52,3,'#665842','#c8a370',2);
      if((row+col)%3!==0){envelope(x+29,y+33,39,-.08+col*.03,'#e8d6b1',col%2?'#7d9d8a':'#ba7b60');}
      box(x+19,y+44,20,5,1,'#d3b477','#8c714e',.7);
    }
    floor();
    // A postal cap is a surprisingly poor pigeonhole.
    const catchIt=ease(.38,.88), mailX=372+135*catchIt,mailY=150-61*Math.sin(pi*catchIt)+55*catchIt;
    path('M373 153q63-101 136 38',null,'#b3936555',1.2);
    for(let i=0;i<4;i++)path(`M${403+i*18} ${110+i*7}l6-3`,null,'#c3a675',1);
    oval(511,383,54,9,'#65554022');actor('dot',509,275-wave*4,116,.025*wave);
    // Three almost-matching letters are fanned out in Dot's hands. The prose
    // supplies the names; the drawing never creates readable address evidence.
    for(let i=0;i<3;i++)envelope(479+i*28,292-(i===1?12:0),53,(i-1)*.18,'#f6e4bd',i===2?'#c39753':'#75988b');
    envelope(mailX,mailY,50,.16+catchIt*.16,'#f5e7c6','#b67960');
    path('M373 324l-6 93M644 324l9 93',null,'#70553c',13);
    path('M347 314Q499 298 672 312L682 334Q506 350 337 336Z','#d5ae75','#7b583e',2.5);
    box(350,336,318,70,5,'#b78d5e','#825e41',2);
    for(let i=0;i<3;i++)box(367+i*97,348,80,42,3,'#c49b6a','#92704c',1);
    oval(408,369,7,3,'#e0be7d','#98754a',1);oval(505,369,7,3,'#e0be7d','#98754a',1);oval(602,369,7,3,'#e0be7d','#98754a',1);
    cup(625,310,.65);
    path('M376 309q0-19 14-19t14 19Z','#c6a561','#7d6847',1.5);oval(390,312,21,4,'#a28751','#7d6847',1);oval(390,288,3,3,'#e6c988','#7d6847',1);
    pip(183,329);wrapper(263,355,-.13,[325,390]);holdWrapper(263,355);
    path('M24 460l-7-59q34-14 68 0l-4 59Z','#ad8a61','#7f6549',2);
    for(let i=0;i<5;i++)envelope(37+i*7,400-i%2*6,35,(i-2)*.1);
    flowers(665,427,.8);
  }
  if(v.place==='gate')gate();else if(v.place==='post')post();else cafe();
  // A quiet printed edge makes these drawings part of the same open storybook.
  c.save();c.strokeStyle='#fff3d166';c.lineWidth=3;c.strokeRect(11,11,698,438);c.restore();
  c.restore();
}
