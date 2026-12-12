// Original pen-and-watercolour interpretation of the Library's fictional map.
// Landmarks and orchard outline follow mapArt; this drawing has no exact scale.
const brook = 'M87 22 Q131 98 246 128 T321 191 Q205 218 275 257 T443 272 Q490 337 606 405';
const marsh = 'M182 115 Q293 58 424 123 T529 278 Q435 340 279 287 T168 188 Z';
const orchard = 'M189 113 Q286 75 424 128 T508 269 Q417 328 279 282 T173 182 Z';

function waterPoints() {
  const points = [[87, 22]];
  let start = points[0];
  for (const [control, end] of [
    [[131,98],[246,128]], [[361,158],[321,191]],
    [[205,218],[275,257]], [[345,296],[443,272]], [[490,337],[606,405]],
  ]) {
    for (let i = 1; i <= 32; i++) {
      const u = i / 32, a = 1 - u;
      points.push([a*a*start[0] + 2*a*u*control[0] + u*u*end[0],
        a*a*start[1] + 2*a*u*control[1] + u*u*end[1]]);
    }
    start = end;
  }
  // Trace starts at the high crossing, and stops at the mill's stretch of water.
  return points.slice(15, 145);
}
const route = waterPoints();

export function paintMap(c, v = {}, t = 1) {
  c.save();
  c.clearRect(0, 0, 720, 460);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  const ink = '#544b34', green = '#65794e', blue = '#4f8288';
  let seed = 629;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  function path(d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function line(points, colour = ink, width = 1) {
    c.beginPath(); points.forEach(([x,y], i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.strokeStyle = colour; c.lineWidth = width; c.stroke();
  }
  function oval(x,y,rx,ry,fill,stroke,width = 1) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }
  function label(words,x,y,size = 26,angle = 0) {
    c.save(); c.translate(x,y); c.rotate(angle);
    c.font = `italic ${size}px Georgia, serif`;
    c.strokeStyle = '#f1e1b9'; c.lineWidth = 5; c.strokeText(words,0,0);
    c.fillStyle = '#443e2b'; c.fillText(words,0,0); c.restore();
  }
  const paper = 'M18 16 L133 12 L235 17 L355 11 L477 16 L598 12 L702 18 L706 116 L701 227 L707 335 L700 443 L591 447 L476 442 L357 449 L240 443 L125 448 L16 440 L12 336 L18 228 L12 117 Z';
  c.shadowColor = '#30271b55'; c.shadowBlur = 12; c.shadowOffsetY = 5;
  path(paper,'#e5d0a1'); c.shadowColor = 'transparent';
  c.save(); c.clip(new Path2D(paper));
  const wash = c.createLinearGradient(0,0,720,460);
  wash.addColorStop(0,'#ead7ab');wash.addColorStop(.35,'#f6e9c6');wash.addColorStop(.7,'#eddbb0');wash.addColorStop(1,'#dfc48d');
  c.fillStyle=wash;c.fillRect(0,0,720,460);
  // Tide marks, foxing and fibres belong to the sheet, not to its geography.
  for (const [x,y,r] of [[30,390,118],[687,30,130],[682,412,75]]) {
    const stain=c.createRadialGradient(x,y,r*.4,x,y,r);
    stain.addColorStop(0,'#8c65200a');stain.addColorStop(.77,'#a27d3022');stain.addColorStop(.82,'#96703038');stain.addColorStop(1,'#a27d3000');
    c.fillStyle=stain;c.fillRect(x-r,y-r,r*2,r*2);
  }
  for (let i=0;i<1400;i++) {
    const x=random()*720,y=random()*460;
    c.fillStyle=i%3?'#73562812':'#fff9db55';c.fillRect(x,y,random()*1.8+.3,.65);
  }
  path('M29 29 Q355 20 690 30 L688 429 Q350 437 29 426 Z',null,'#8c74446b',1);
  path('M34 34 L685 35 M35 420 L684 423',null,'#fff6d489',1);
  // Fold shadows are translucent, preserving all the drawing underneath.
  function folds() {
    for (const x of [240,480]) {
      const fold=c.createLinearGradient(x-8,0,x+9,0);
      fold.addColorStop(0,'#6a4d2800');fold.addColorStop(.45,'#6a4d2815');fold.addColorStop(.52,'#fffbe36b');fold.addColorStop(1,'#fffbe300');
      c.fillStyle=fold;c.fillRect(x-8,17,17,425);
    }
    const fold=c.createLinearGradient(0,221,0,239);
    fold.addColorStop(0,'#6a4d2800');fold.addColorStop(.45,'#6a4d281c');fold.addColorStop(.55,'#fffbe35c');fold.addColorStop(1,'#fffbe300');
    c.fillStyle=fold;c.fillRect(17,221,686,18);
  }
  c.save();c.translate(10,15);
  // Contour strokes follow the little hills of the older Library sketch.
  for (const [x,y,w] of [[46,39,123],[555,35,104],[568,370,100]]) {
    for (let j=0;j<4;j++) path(`M${x-j*4} ${y+j*7} Q${x+w*.45} ${y-30+j*5} ${x+w+j*4} ${y+j*7}`,null,'#81906b66',1.2);
    for(let j=0;j<12;j++){const px=x+j*w/12;line([[px,y+7],[px-2,y+13]],'#6a7c5255',.7);}
  }
  path(marsh,'#a6b88746','#6e855968',1.8);
  for(let j=0;j<3;j++) {
    c.save();c.translate(340,210);c.scale(1-j*.055,1-j*.07);c.translate(-340,-210);
    path(marsh,null,'#788b5a25',3);c.restore();
  }
  // Marsh pools and soft banks remain visible beneath the orchard tracing.
  for (const [x,y,rx,ry] of [[227,161,30,11],[389,193,43,13],[444,239,34,12],[317,273,31,9]]) {
    oval(x,y,rx+9,ry+5,'#a4b58229');oval(x,y,rx,ry,'#7da4a33b');
    path(`M${x-rx*.6} ${y+2} q${rx*.5} -5 ${rx} -1`,null,'#638d894d',1);
  }
  path('M80 85 Q157 122 143 229 T236 387 L534 382',null,'#a68c5d36',16);
  path('M80 85 Q157 122 143 229 T236 387 L534 382',null,'#b99b69',9);
  c.setLineDash([2,7]);path('M80 85 Q157 122 143 229 T236 387 L534 382',null,'#f9ecc8',2);c.setLineDash([]);
  path(brook,null,'#758c6555',30);path(brook,null,'#61877d',24);
  path(brook,null,'#85aeb2',20);path(brook,null,'#b4d0c5',12);
  path('M91 24 Q136 94 247 123 T325 186 Q209 214 278 252 T447 267 Q495 333 610 402',null,'#f3efd19e',2);
  // Crossing stones at the upper bend, reached from the bridge road.
  path('M113 136 Q130 115 153 91',null,'#b79e6e',7);
  for(let i=0;i<5;i++) {
    const x=139+i*6,y=93-i*4;
    oval(x,y,4.7,2.9,'#eee2bf','#73684d',1);
    line([[x-2,y-1],[x+1,y-1]],'#fff3d5',.8);
  }
  // A modest timber bridge belongs to the dry road around the marsh.
  path('M142 232 l-13 35 l13 5 l13 -35 Z','#c1a477','#665940',1.2);
  for(let i=0;i<7;i++)line([[141-i*1.9,236+i*4.6],[151-i*1.9,240+i*4.6]],'#706047',.8);
  line([[139,229],[126,268]],'#695c44',2);line([[156,234],[143,274]],'#695c44',2);
  for(const [x,y] of [[139,229],[132,249],[126,268],[156,234],[149,254],[143,274]])line([[x,y],[x,y-7]],'#6b5a3a',1.5);

  function reeds(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    oval(0,3,13,3,'#6d84552b');
    for(let i=-2;i<=2;i++) {
      const dx=i*4,h=15+(2-Math.abs(i))*4;
      path(`M${dx} 2 Q${dx-3} ${-h/2} ${dx+i} ${-h}`,null,green,1.1);
      path(`M${dx} -4 q${i<0?-8:8} -9 ${i<0?-11:11} -10`,null,'#82935c',1.1);
      if(i%2===0) {c.fillStyle='#7b6540';c.fillRect(dx+i-1,-h-4,2.4,6);}
    }
    c.restore();
  }
  for(const [x,y,s] of [[207,153,1],[432,155,1.2],[203,242,1.1],[376,284,1.1],[482,235,1.1],[224,185,.8],[455,195,.8],[344,144,.7],[509,263,.8],[291,293,.7],[387,311,.7]])reeds(x,y,s);
  // Tiny engraved rock clusters, with a pale edge on each faceted stone.
  for(const [x,y] of [[104,177],[179,324],[557,275],[578,320],[370,343],[76,342]]) {
    path(`M${x-7} ${y+3} l3 -8 l9 -3 l7 9 l-4 6 Z`,'#b7b49a','#79765b',.8);
    line([[x-4,y-4],[x+2,y-5],[x+8,y]],'#f7edca',1);
    oval(x+10,y+7,4,2,'#b2af92','#7f7a60',.6);
  }
  function willow(x,y,s=1) {
    c.save();c.translate(x,y);c.scale(s,s);
    oval(0,5,22,5,'#7e835333');
    path('M-4 3 Q-2 -14 -5 -36 L0 -45 L5 -31 Q1 -15 4 3 Z','#a08c5b','#655b3d',1.2);
    path('M0 -16 Q-17 -28 -19 -45 M1 -24 Q17 -38 18 -48',null,'#736941',2);
    for(let i=-3;i<=3;i++) {
      const px=i*7,top=-48+Math.abs(i)*3;
      oval(px,top+6,11,13,'#99a77773');
      path(`M${px} ${top} Q${px+13} ${top+10} ${px+7} ${top+37}`,null,'#71824c',1.2);
      path(`M${px-3} ${top+2} Q${px-10} ${top+14} ${px-8} ${top+32}`,null,'#79894f',1);
      for(let j=0;j<5;j++) {
        const yy=top+9+j*4;
        line([[px+7,yy],[px+10,yy-3]],'#647c4c',1.2);
        line([[px-7,yy],[px-10,yy-2]],'#859353',1.1);
      }
    }
    c.restore();
  }
  for(const [x,y,s] of [[66,217,1],[100,365,.75],[572,192,1.1],[636,268,.9],[368,369,.65]])willow(x,y,s);

  function mill() {
    oval(523,384,66,10,'#7c704132');
    path('M496 324 L548 324 L548 379 L496 379 Z','#e8ddbb',ink,1.5);
    path('M548 324 L568 336 L568 379 L548 379 Z','#bdbb96',ink,1.5);
    path('M487 325 L521 293 L558 325 Z','#9c6d4c',ink,1.7);
    path('M521 293 L542 300 L574 335 L558 325 Z','#805f46',ink,1.2);
    for(let j=0;j<4;j++) {
      const y=306+j*5;
      line([[521-(y-293),y],[521+(y-293),y]],'#d4ac78',.8);
      for(let i=0;i<4;i++)line([[514+i*6-j*2,y-3],[512+i*6-j*2,y]],'#664e38',.6);
    }
    path('M541 303 v-19 h10 v27','#9b8868',ink,1.1);
    path('M539 284 h14 v4 h-14 Z','#d3bc91',ink,1);
    path('M520 379 v-28 q0 -7 10 -7 q10 0 10 7 v28 Z','#776347',ink,1.2);
    for(let x=523;x<540;x+=4)line([[x,352],[x,378]],'#b29a6d',.7);
    oval(534,363,1.3,1.3,'#d9be77');
    for(const [x,y] of [[506,337],[526,329],[554,342]]) {
      path(`M${x-4} ${y-7} h9 v13 h-9 Z`,'#6f8e85',ink,1);
      line([[x+.5,y-7],[x+.5,y+6]],'#e6d7ad',1);line([[x-4,y-1],[x+5,y-1]],'#e6d7ad',1);
    }
    path('M496 371 h24 M540 371 h28 M497 376 h23 M541 376 h26',null,'#9e9677',1);
    for(let i=0;i<6;i++)line([[499+i*11,372],[499+i*11,378]],'#9e9677',.7);
    // A wheel with a visible hub, double rim, paddle ends and twelve spokes.
    oval(485,359,24,25,'#bca877',ink,2);
    oval(485,359,18,19,'#d7c89b','#756443',1.3);
    for(let i=0;i<12;i++) {
      const a=i*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a);
      line([[485+dx*4,359+dy*4],[485+dx*22,359+dy*23]],'#78603c',1.4);
      line([[485+dx*24-dy*3,359+dy*25+dx*3],[485+dx*24+dy*3,359+dy*25-dx*3]],'#62543a',2);
    }
    oval(485,359,4,4,'#8c7145',ink,1);
    path('M462 384 q20 7 43 -1 M468 390 q15 4 29 0',null,'#608e8b',1.2);
  }
  if(v.orchard) {
    c.save();c.globalAlpha=v.trace ? 1 : Math.min(1,Math.max(0,t));
    path(orchard,'#fff9df16','#9b6338',2.6);
    c.setLineDash([7,5]);path(orchard,null,'#f6e5bb',1);c.setLineDash([]);
    // The present outline is a tracing: trees stay hollow, marsh stays readable.
    for(const [x,y] of [[250,200],[365,219],[415,180],[330,270]]) {
      oval(x,y,13,12,'#c99a3920','#a56a37',1.8);
      oval(x-7,y+2,7,7,null,'#a56a37',1.2);oval(x+7,y,7,8,null,'#a56a37',1.2);
      path(`M${x} ${y+7} v19 m0 -9 l-6 -6 m6 4 l6 -7`,null,'#a56a37',1.7);
      for(const [dx,dy] of [[-4,-2],[5,2],[0,-6]])oval(x+dx,y+dy,1.7,1.7,'#ae6c35');
    }
    c.restore();
  }
  if(v.trace) {
    const progress=Math.min(1,Math.max(0,t));
    const end=Math.max(1,Math.floor((route.length-1)*progress));
    c.save();c.shadowColor='#eaffdc';c.shadowBlur=5;
    line(route.slice(0,end+1),'#f8f0ba',4.5);c.shadowBlur=0;
    line(route.slice(0,end+1),'#3d8d98',1.6);
    for(let i=12;i<=end;i+=17) {
      const [x,y]=route[i];oval(x,y,7,3,null,'#f9f3c7',1.6);
    }
    const [x,y]=route[end];oval(x,y,10,5,null,'#fff5b8',2);oval(x,y,3,2,'#3e7f8b');
    c.restore();
  }
  // The stream passes behind the mill; its lit route never paints on the roof.
  mill();
  // Compass engraving, outside the marsh and the separate orchard tracing.
  c.save();c.translate(622,95);
  oval(0,0,31,31,null,'#85734c',1);oval(0,0,27,27,null,'#b49b63',.6);
  for(let i=0;i<8;i++) {
    c.save();c.rotate(i*Math.PI/4);
    path('M0 -36 L6 -6 L0 0 L-6 -6 Z',i%2?'#c6ae74':'#6c7453','#746343',.8);
    path('M0 -36 L0 0 L-6 -6 Z','#e9d5a5',null);c.restore();
  }
  oval(0,0,3,3,'#9b7142');label('N',-7,-43,18);
  c.restore();
  // Large ink names are deliberately sparse and readable on a small phone.
  label('High ford',39,72,26,-.04);
  line([[121,79],[138,83]],'#766948',1);
  label('Willow Brook',228,70,28,.025);
  label('The Sponge',285,163,29,-.04);
  label('Bridge road',24,307,25,-.07);
  line([[127,296],[142,277]],'#766948',1);
  label('Mill',581,350,28,-.035);
  c.restore();
  folds();
  c.restore();
  path(paper,null,'#a085507d',1.2);
  // Worn fold nicks and corner stitching, without an author or a date.
  path('M236 16 l4 6 l4 -6 M476 16 l4 5 l3 -5 M13 230 l7 -3 l-5 -3 M702 229 l-6 3 l7 3',null,'#9f85577a',1.1);
  c.restore();
}
