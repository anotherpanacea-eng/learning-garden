// Original foreground for Dot's garden book. The caller paints the garden
// first, owns input/time/sound and supplies the familiar local atlas stamp.
const TAU = Math.PI * 2;
const ink = '#66513d';
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => { n = clamp(n); return n * n * (3 - 2 * n); };

export function paintRail(c, v, t) {
  t = clamp(Number(t) || 0);
  const count = Number.isInteger(v.count) && v.count >= 0 && v.count <= 5 ? v.count : null;
  const seen = v.state === 'seen' && count !== null;
  const lost = v.state === 'lost' || (v.state !== 'skipped' && !seen);
  const quiet = v.time === 2;
  const finish = Math.sin(Math.PI * t);
  const warm = v.season === 'autumn' ? '#cda165' : v.season === 'winter' ? '#b2a28a' : '#d4b078';
  c.save();
  c.lineJoin = c.lineCap = 'round';
  // This module deliberately never clears or fills the backdrop.
  function path(d, fill, stroke = ink, width = 1.8) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1.5,turn=0) {
    c.beginPath(); c.ellipse(x,y,rx,ry,turn,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(x,y,x2,y2,a,b) {
    const g=c.createLinearGradient(x,y,x2,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function at(x,y,s,turn,draw) {
    c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s);draw();c.restore();
  }
  function feather(d,colour,width=2) {path(d,null,colour,width);}
  function leaf(x,y,s,turn,colour) {
    at(x,y,s,turn,()=>{
      path('M0 0Q-17-16-2-29Q15-15 0 0Z',colour,'#7c865d',.8);
      feather('M0-2-2-23','#d7d198',.8);
    });
  }
  // A rounded, waxed rail; fine grain stays subordinate to the bird silhouettes.
  for(const x of [51,767]) {
    path(`M${x} 308l2 172h34l-1-175Z`,wash(x,310,x+37,310,'#927553','#c0a074'),'#7b654c',2);
    path(`M${x+7} 331l3 143m10-136 1 129`,null,'#e9ce9b70',1.7);
    oval(x+18,348,3.3,3.3,'#6e5d49');oval(x+17.2,347.3,1,1,'#e0cb9f');
  }
  path('M-14 303Q214 290 422 299Q614 292 853 299L855 327Q625 321 422 328Q210 319-14 330Z',wash(0,293,0,332,'#f0d39b',warm),'#786149',2.7);
  path('M-8 325Q225 313 422 324Q640 316 848 323L847 335Q624 327 422 335Q208 326-8 338Z','#967653','#7c644b',1.3);
  feather('M-5 304Q226 294 418 303Q624 297 845 302','#fff0c2',2.5);
  for(let i=0;i<16;i++) {
    const x=i*57-12,y=311+(i%3)*2;
    feather(`M${x} ${y}q17-4 35-1m-26 5q10-2 24-1`,i%2?'#ad885e70':'#f9ddb070',1.15);
  }
  oval(636,313,12,3.5,null,'#9c7953',1.4);oval(636,313,5,1.4,'#b18d5e');
  // Seasonal little rail details are alive even on an observed zero.
  const nod = seen && count === 0 && v.action === 'tap' ? Math.sin(t*Math.PI*3)*(1-t)*.32 : 0;
  at(700,419,1,nod,()=>{
    feather('M0 57Q-18-5-9-56','#8e9662',2);
    for(let i=0;i<7;i++) {
      const y=-49+i*7,side=i%2?1:-1;
      feather(`M-10 ${y+4}l${side*12} -10`,'#a18f60',1.2);
      oval(-10+side*11,y-7,3,7,v.season==='winter'?'#e4dab3':'#bfac70',null,1,side*.55);
    }
    leaf(-4,20,.8,.7,'#a6ac71');leaf(-4,37,.65,-.8,'#8a9d6e');
  });
  if(v.season==='winter') {
    feather('M8 301q49-5 83-2m635-1q45-2 95 3','#f4f4dc',5);
    for(const [x,y] of [[43,291],[800,290]]) {
      feather(`M${x-4} ${y}h8m-4-4v8m-3-7 6 6m0-6-6 6`,'#ecf3dc',1.3);
    }
  } else if(v.season==='autumn') {
    leaf(603,305,.68,1.3,'#c58c55');leaf(625,309,.47,-1.1,'#d5ad68');
  }

  function bird(i) {
    const x=420+(i-(count-1)/2)*146;
    const arrival=v.action==='land'?ease((t-i*.055)/.62):1;
    const wingBeat=Math.sin((t*4.5+i*.13)*TAU)*(1-arrival);
    const active=i===v.singer&&(v.action==='sing'||v.action==='tap');
    const bounce=active?Math.sin(Math.PI*ease(t/.48))*9*(1-ease((t-.5)/.5)):0;
    const hop=v.action==='land'?Math.sin(Math.PI*ease((t-.58-i*.025)/.3))*7*(1-ease((t-.86)/.14)):0;
    const dir=i%2===0?1:-1;
    const flightY=-190*(1-arrival)-hop-bounce;
    const flightX=(i%2?1:-1)*(90+i*8)*(1-arrival);
    oval(x,299,35*arrival,5*arrival,'#72553d2b');
    at(x+flightX,242+flightY,1,dir*(1-arrival)*.28,()=>{
      c.scale(dir,1);
      // A broad tail, stepped primaries and umber shafts make a sparrow,
      // rather than a generic round songbird. Five stills remain five birds.
      path('M-21 19Q-48 20-67 5L-59 35-42 41-12 33Z','#b78d54','#70533a',1.8);
      path('M-23 27-59 19-52 32-20 33Z','#d6ad67',null);
      feather('M-27 29-54 23m29 11-22 1','#785936',1.7);
      if(arrival<1) {
        path(`M-16 9Q-58 ${-60-wingBeat*24}-61-62Q-39-58-22-23L-4 8Z`,'#d9b476','#785836',1.8);
        feather(`M-20 4-51 ${-47-wingBeat*17}m35 48-25 ${-40-wingBeat*10}`,'#926b3d',2);
      }
      // Golden mantle, pale pear-shaped belly and small grounded feet.
      path('M-29-3Q-40 27-20 43Q-8 53 15 43Q38 34 34 8L22-22Z',wash(-34,-18,28,47,'#d6b477','#b98b51'),'#795b3d',1.9);
      path('M-15-9Q-24 5-17 29Q-11 45 8 45Q34 40 32 13L20-13Z',wash(-3,-12,17,45,'#fff0c0','#e8d19c'),null);
      for(const [dx,dy] of [[-9,31],[-2,36],[8,35],[17,31]]) feather(`M${dx} ${dy}q1 4 0 6`,'#c5a474',.9);
      path('M-21-6Q-41 4-28 26Q-17 36-3 22Q6 2-8-11Z',wash(-34,-8,-2,30,'#ad7f45','#d2aa65'),'#80603b',1.4);
      for(const [x,y] of [[-29,2],[-22,-1],[-15,1],[-27,11],[-19,10],[-11,9]]) {
        path(`M${x} ${y}q-3 10 3 14l4-4q-3-8-7-10Z`,'#805f3b',null);
        feather(`M${x+1} ${y+1}l2 7`,'#dfc186',1.3);
      }
      feather('M-28 22q12 7 24-2','#f4d99f',2.4);
      // Large warm cheek, crisp eye stripe, curious eyebrow and a stout beak.
      path('M-25-17Q-23-42 2-45Q29-45 36-21Q41 3 21 14Q-5 17-22 3Z',wash(-26,-42,35,12,'#e6c78c','#cfaa6d'),'#795b3d',1.8);
      path('M-24-23Q-13-50 11-43Q25-42 33-29Q3-37-19-17Z','#99713e',null);
      for(const [x,y] of [[-14,-32],[-5,-37],[5,-38],[14,-35]]) feather(`M${x} ${y}l8 4`,'#ddba75',2.3);
      path('M-15-19Q5-30 29-22L32-13Q9-18-11-10Z','#795b3c',null);
      path('M-17-24Q6-34 28-26',null,'#ffedbb',3);
      oval(15,-17,7.2,8.8,'#f7e7b9');oval(17,-17,4.7,6.7,'#483d32');oval(18.5,-19,1.6,2,'#fff9df');
      feather(active?'M8-30q7-7 14-3':'M8-29q6-4 13-2','#785d3c',1.7);
      oval(23,-2,9,6.8,'#d99377');oval(23,-3,5.3,3.6,'#e8b395');
      path('M33-15 49-8 33-3Z','#ddb25f','#88673c',1.4);
      if(active) path('M34-7 46-5 34 1Z','#b77949','#88673c',1.2);
      path('M-2 8q4 9 10 7l4-7Z','#846342',null);
      // Toes land exactly on y300; no visual displacement at the final frame.
      feather('M-8 44-11 55m0 0-10 3m10-3 8 3M15 44l3 11m0 0-7 3m7-3 10 2','#8a6743',2);
      if(active) {
        const p=ease(t),fade=Math.sin(Math.PI*p);
        c.save();c.globalAlpha=.8*fade;
        for(let k=0;k<3;k++) {
          const x=53+k*13+12*p,y=-24-k*16-28*p;
          feather(`M${x} ${y}q8-3 8 5`,'#ac8950',2);
          oval(x,y+5,2.6,1.8,'#cda65d');
        }
        c.restore();
        // A complete still has a lifted wing and open beak, even when quiet.
        path('M-26 10Q-43-10-47-2Q-48 15-29 24Z','#c7a167','#85643e',1.4);
        feather('M-43 3-31 16','#f2d9a1',1.5);
      }
    });
  }
  if(seen) for(let i=0;i<count;i++) bird(i);
  else {
    // Opaque paper covers every bird slot AND the rail. A gap never poses as
    // an observed empty perch; the two missing-data states have distinct art.
    path('M-12 173 826 161 855 184 852 344-12 349Z','#9f89643d',null);
    path(lost?'M-12 164 744 154 753 174 768 163 780 187 795 179 808 202 840 205 852 338-12 343Z':'M-12 164 819 153 851 177 852 338-12 343Z',wash(0,155,0,345,'#fbefcc','#e4d1a3'),'#9c845e',2);
    path('M-12 180 819 168 838 185M-8 329 837 324',null,'#fff8de',2.5);
    path('M151 162 158 340M633 156 638 337',null,'#bda67755',1.5);
    path('M154 163 162 339M636 156 642 336',null,'#fff6d97a',1.6);
    path('M-8 245Q402 232 842 237',null,'#bca77b42',1);
    if(lost) {
      // A large turned-back, visibly ripped corner, not an ambiguous blank.
      path('M744 154 753 174 768 163 780 187 795 179 808 202 840 205Q795 218 766 235Q771 194 744 154Z','#c9ae7a','#9a7e55',1.4);
      path('M766 235q17-12 37-16',null,'#fff1c9',2);
      for(let i=0;i<7;i++) feather(`M${750+i*10} ${166+i*6}l-4 5`,'#f7e5bc',1);
      path('M376 202H432L464 234V294H376Z','#fff5d2','#966c44',4);
      path('M432 202V234H464Z','#b26d44','#966c44',3);
      path('M391 251h54m-54 17h37',null,'#b39e78',4);
    } else {
      path('M346 254Q420 250 494 254L493 266Q420 263 347 267Z','#9a8763',null);
      path('M350 254q69-3 139 0',null,'#c6b18a',1.4);
    }
  }

  // Dot's open field book and oversized pencil sit in front of the rail.
  oval(177,460,145,13,'#69573b20');
  at(211,424,1,-.08,()=>{
    path('M-78-28Q-38-41 0-28Q34-45 78-34L82 30Q38 23 0 42Q-36 23-81 35Z','#8a997a','#697454',1.8);
    path('M-74-33Q-35-47 0-32Q35-47 75-38L76 25Q36 19 0 36Q-33 19-77 29Z',wash(-70,-40,70,35,'#fff5d4','#e8d6aa'),'#a08b65',1.4);
    path('M0-30v65',null,'#bea77a',1.4);
    for(let i=0;i<4;i++) {
      const y=-18+i*11;
      feather(`M-63 ${y}q24-5 50 1M13 ${y-3}q26-7 51-3`,'#a8b39a90',1.2);
    }
    path('M-24-34-20 18-12 12-6 18-8-33Z','#c18b76',null);
    if(seen) {
      // No pictured bird icons or extra count: the rail alone owns the count.
      if(count===0) oval(44,4,9,11,null,'#8a9d83',2);
      else for(let i=0;i<count;i++) feather(`M${18+i*9} 4l-2 11`,'#8a9d83',1.6);
    }
  });
  v.stamp?.('dot',75,403,96);
  const pencilTap=seen&&count===0&&v.action==='tap'?Math.sin(t*Math.PI*4)*(1-t)*.16:0;
  at(139,416,1,-.66+pencilTap,()=>{
    path('M-5-92 4-92 5-3 0 10-6-3Z','#c39b58','#806a46',1.2);
    path('M-4-89 0-89 1-6-4-4Z','#f3d176',null);
    path('M1-88 4-88 5-5 1-6Z','#a67d43',null);
    path('M-6-3 5-3 0 10Z','#dfc69b','#806a46',.8);
    path('M-2 5 0 10 2 5Z','#5f5a49',null);
    path('M-5-92-5-101q5-6 9-1v10Z','#c99586','#806a46',1);
    path('M-5-93H4',null,'#e4d5a8',3);
  });
  if(v.kept) at(329,433,1,.08,()=>{
    oval(2,21,41,6,'#7563431c');
    path('M-42 1-5-7 12-38 18-5 41-17 25 4 42 11 9 18Z','#f6e8b8','#9b8863',1.5);
    path('M-42 1 9 18-5-7ZM-5-7 12-38 7 10Z','#d4c59b','#a19069',1);
    path('M7 10 41-17 25 4 9 18Z','#e3d5a9','#a19069',1);
    feather('M-36 2 4 13M-1-5 9-29','#fff5d2',1.3);
    oval(29,-1,1.5,1.5,'#857654');
  });
  // A tiny seed, not another bird, gives an observed zero a playful landmark.
  if(seen&&count===0) {
    oval(519,307,4.8,2.4,'#c5a36a','#8e7652',.8,-.3);
    if(v.action==='tap') {
      oval(255,424,18,16,null,'#944930',2.5,-.1);
      c.save();c.globalAlpha=finish*.5;
      for(const x of [180,192,204]) feather(`M${x} 374l3-7`,'#c5a366',1.8);
      c.restore();
    }
  }
  c.restore();
}
