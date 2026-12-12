// Original market paper theatre. Time, accessible copy and coin controls belong
// to the caller; the last frame is also the complete reduced-motion picture.
const TAU = Math.PI * 2;
const ink = '#563d35';
const clamp = n => Math.max(0, Math.min(1, n));
const smooth = n => { n = clamp(n); return n * n * (3 - 2 * n); };

export function paintMarket(c, v, t) {
  t = clamp(Number(t) || 0);
  const id = ['apples', 'spoon', 'ribbon'].includes(v.id) ? v.id : 'apples';
  const trade = v.event === 'trade' && v.fits;
  const page = v.event === 'story' && v.hasPage;
  const coins = (Array.isArray(v.coins) ? v.coins : []).slice(0, 8);
  const breath = Math.sin(t * Math.PI) * (1 - t);
  const wind = Math.sin(t * TAU * 1.3) * (1 - smooth(t));
  const colours = id === 'apples' ? ['#bd6050', '#f8e2ad'] : id === 'spoon' ? ['#598c91', '#f0dfb8'] : ['#9a6f92', '#ffe0ae'];
  c.save();
  c.clearRect(0, 0, 720, 360);
  c.lineCap = c.lineJoin = 'round';
  function path(d, fill, stroke = ink, width = 1.7) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, rx, ry, fill, stroke = null, width = 1.5, angle = 0) {
    c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function box(x, y, w, h, r, fill, stroke = null, width = 1.7) {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function wash(x, y, x2, y2, a, b) {
    const g = c.createLinearGradient(x, y, x2, y2);
    g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function at(x, y, s, turn, draw) {
    c.save(); c.translate(x, y); c.rotate(turn); c.scale(s, s); draw(); c.restore();
  }
  function apple(x, y, s = 1, core = false) {
    at(x, y, s, 0, () => {
      oval(0, 17, 15, 3, '#654c3426');
      if (core) {
        path('M-11-15Q0-19 11-15L8-8Q-3-4 8 1Q-2 7 9 10L12 15Q0 20-12 15L-8 8Q2 3-8-3Q2-8-10-10Z', '#f6d99d', '#86583a', 1.5);
        path('M-11-15Q0-20 11-15L7-10Q0-14-8-10ZM-9 11Q0 15 9 11l3 5q-12 5-24-1Z', '#ba5547', null);
        oval(0, 0, 1.7, 3.2, '#755039', null, 1, -.4);
      } else {
        path('M0-16C-19-29-30-8-19 10Q-10 25 0 18Q12 24 21 8C31-12 14-28 0-16Z', wash(-20,-20,18,20,'#f6ae60','#b9463d'), '#864137', 1.8);
        path('M-15-10q-8 9-1 18', null, '#ffe6a47d', 3.8);
        for (const [x,y] of [[10,-8],[13,-3],[8,4]]) oval(x,y,.7,.7,'#ffd88b');
      }
      path('M0-15q-2-9 3-13', null, '#74533a', 2.6);
      path('M3-22Q9-34 19-27Q14-17 3-22Z', '#6c965e', '#52714b', 1);
    });
  }
  function leaf(x, y, s, turn, colour) {
    at(x,y,s,turn,()=>path('M0 0Q-19-17-3-30Q15-18 0 0Z',colour,null));
  }
  function spoon(x, y, s = 1, turn = 0) {
    at(x,y,s,turn,()=>{
      path('M-2 5Q-4 28-3 39Q0 47 4 39L3 5Z',wash(-3,0,6,0,'#d39959','#916039'),'#72523b',1.5);
      oval(0,-5,10,16,wash(-9,-12,9,9,'#eac18a','#b57d48'),'#74543b',1.5);
      oval(-1,-7,6,11,'#9d693e');
      path('M-5-13q-3 8 0 14M0 10v27',null,'#f6d7a2',1.2);
    });
  }
  function ribbon(x,y,s=1,turn=0,colour='#c45759',many=false) {
    at(x,y,s,turn,()=>{
      path('M-4 2-27 36-10 32-5 40 5 7 12 39 19 30 33 33 5-3Z',colour,'#824451',1.3);
      const g=wash(-24,-17,20,16,'#f1a083',colour);
      if (many) {
        for(let i=0;i<5;i++) at(0,0,1,i*TAU/5,()=>path('M0 1Q-23-6-12-25Q10-28 0 1Z',g,'#824451',1.5));
      } else {
        path('M-2 0Q-33-33-37-10Q-40 10-3 4M3 0Q34-31 38-9Q41 12 4 4Z',g,'#824451',1.8);
        path('M-5 0-27-12M7 0 27-11',null,'#ffe0ae',1.4);
      }
      oval(0,2,7,6,'#b24f5c','#824451',1.4);
    });
  }
  function coin(x,y,n,turn=0,scale=1) {
    const r=n===5?12:n===10?10:11;
    at(x,y,scale,turn,()=>{
      oval(1,3,r, r*.68,'#6d4d3438');
      oval(0,1.5,r,r,n===1?'#9c6241':'#879b97','#77583f',1);
      oval(0,-1,r,r,wash(-r,-r,r,r,n===1?'#f5be81':'#f3edcd',n===1?'#bb744b':'#a5b9ad'),'#816043',1.3);
      oval(0,-1,r-3,r-3,null,n===1?'#d69763':'#829b92',.8);
      if(n===5) for(let j=0;j<5;j++) oval(Math.sin(j*TAU/5)*3,-1+Math.cos(j*TAU/5)*3,1.8,2.5,'#8d9d8b',null,1,-j*TAU/5);
      else if(n===10) path('M-4 2-1-5 2-3 4-6 5 2Z','#8f9e8e',null);
      else path('M-3 3Q-6-5 3-6Q7-1-3 3Zm0 0 6-7',null,'#9d6544',1.2);
      path('M-6-7q4-3 8-1',null,'#fff3c8',1.4);
    });
  }

  // Warm garden air, distant roofs and a curving path behind the close-up.
  c.fillStyle=wash(0,0,0,360,'#d1e0cf','#fff0c4'); c.fillRect(0,0,720,360);
  const sun=c.createRadialGradient(235,63,4,235,63,210);
  sun.addColorStop(0,'#fff8cf'); sun.addColorStop(1,'#fff8cf00'); c.fillStyle=sun;c.fillRect(0,0,470,280);
  path('M0 144Q87 93 184 141T367 126T560 138T720 113V360H0Z','#b4c1a0',null);
  path('M-20 208Q109 144 233 194T445 175T740 180V360H-20Z','#c9cd9e',null);
  path('M-30 360Q57 234 266 210Q91 296 155 360Z','#e7d3a8',null);
  for(const [x,y,w,col] of [[39,119,44,'#d9b88e'],[109,133,36,'#dbc89d'],[174,104,47,'#d7b58e']]) {
    box(x,y,w,58,2,col); path(`M${x-6} ${y+2}l${w*.6}-${w*.45} ${w*.6} ${w*.45}Z`,'#ac8d7e',null);
    box(x+w*.4,y+29,9,18,4,'#869d90');
  }
  path('M14 254Q48 176 42 39M43 123 7 78M42 86 85 36',null,'#81775b',14);
  for(let i=0;i<19;i++) {
    const x=8+(i*47%153),y=5+(i*31%89);
    oval(x,y,34+(i%3)*5,23, i%3===0?'#7d9a6d':i%3===1?'#95ae75':'#b3bc80');
  }
  for(const [x,y] of [[20,43],[96,31],[58,76],[133,55]]) apple(x,y,.32);
  path('M0 31Q100 74 227 39Q402 4 719 50',null,'#88785a',1.4);
  for(let i=0;i<12;i++) {
    const x=21+i*59,y=39+Math.sin(i*.67)*15;
    at(x,y,1,wind*.12,()=>path('M-12-3 13-2 1 21Z',['#d28165','#718f89','#c8a361','#a38394'][i%4],'#b59770',.8));
  }
  oval(432,325,275,25,'#77674625');
  // The canvas awning is curved, striped and caught once by the breeze.
  path('M261 75 264 324M674 69 680 319',null,'#75563f',8);
  path('M263 75 265 321M674 70 680 316',null,'#bf9567',3);
  const canopy=new Path2D('M233 33Q438 9 688 29L707 97Q441 119 216 101Z');
  c.fillStyle=colours[1];c.fill(canopy);
  c.save();c.clip(canopy);
  for(let i=0;i<10;i++) path(`M${224+i*52} 19l26-1 ${-3+i*.5} 99-28 1Z`,i%2?colours[1]:colours[0],null);
  path('M216 97Q458 114 707 91',null,'#74534335',10);c.restore();
  c.strokeStyle='#6f5442';c.lineWidth=2.5;c.stroke(canopy);
  for(let i=0;i<10;i++) {
    const x=217+i*49;
    path(`M${x} ${99+Math.sin(i*.32)*7}q24 ${23+wind*2} 49-1v-9q-24 6-49 0Z`,i%2?colours[1]:colours[0],'#896648',1.2);
    path(`M${x+6} ${105+Math.sin(i*.32)*7}q15 9 30 2`,null,'#fff2c049',1.3);
  }

  // Vendor portraits use the counter to hide their standing base naturally.
  if(id==='ribbon') {
    oval(575,234,67,11,'#59462f25');
    v.stamp?.('bramble',575,174-3*breath,113);
  } else at(572,174-3*breath,1,breath*.025,()=>{
    if(id==='apples') {
      path('M-43 71Q-47 29-25 17H25Q48 31 44 71Z',wash(-40,15,43,75,'#71958a','#426f69'));
      path('M-21 20-16 7 16 7 24 21 13 35-7 33Z','#d3a075');
      path('M-21 26Q0 44 22 26L28 73H-28Z','#e8c998','#82664a',1.2);
      path('M-18 22-24 48m43-26 7 25',null,'#f8e3b2',2.3);
      path('M-25-6Q-44-13-33-43Q-40-66-10-69Q19-79 33-53Q47-28 29-7Z','#5a433b');
      oval(-32,-47,14,17,'#6b4d3f');
      path('M-28-39Q-25-66 5-61Q32-61 31-35L27-8Q16 12-3 10Q-27 8-28-17Z',wash(-28,-43,29,10,'#e4b482','#bc805e'));
      path('M-29-36Q-29-63-4-64Q13-68 29-45Q12-52 7-57Q-10-31-29-36Z','#5b4238');
      path('M-17-62Q4-73 23-55',null,'#a17b57',2);
      oval(-15,-22,3,4.2,ink);oval(16,-22,3,4.2,ink);
      path('M-22-31q6-5 12-2m19 0q7-3 12 1M-2-19l-3 10 6 1M-8 0q12 9 22-2',null,ink,1.7);
      oval(-22,-10,6,3,'#df9878');oval(24,-11,5,3,'#df9878');
      oval(33,-38,6,5,'#b8785b');oval(31,-34,2,3,'#e4bd65');
      // A broad orchard hat has an apple-green band and a small leaf.
      path('M-51-48Q-23-67 37-53Q62-45 43-35Q2-27-51-39Z','#e5c78d','#8e704c',1.5);
      path('M-28-49-22-81Q5-95 30-72L34-48Z',wash(-20,-81,25,-44,'#f3d99d','#c5a16a'),'#8e704c',1.5);
      path('M-27-54Q5-63 33-52v8q-31-9-61 0Z','#6f8d65','#637a53',1);
      leaf(26,-54,.45,.7,'#93aa70');
    } else {
      path('M-43 71Q-45 26-23 15H25Q47 28 45 72Z',wash(-30,15,40,70,'#c49366','#9b684b'));
      path('M-27 20-19 65H26l-5-46-9-4-11 18-11-16Z','#526f79','#49616b',1.4);
      path('M-19 65v-19m43 19V47',null,'#a8c1b5',1.5);
      path('M-14 21-1 34 15 20 9 9H-7Z','#ddb18a');
      path('M-29-36Q-27-68 4-66Q37-69 32-30L28-4Q13 17-9 9Q-29 4-29-36Z',wash(-25,-50,25,10,'#e4b98d','#c08f71'));
      path('M-31-33Q-46-56-17-69Q7-80 31-60L36-35 23-40Q22-56 8-54Q-8-38-31-33Z','#695244');
      path('M-30-47Q-41-57-27-66Q-8-83 25-64L39-52Z','#61858a','#455e62',1.6);
      path('M-34-47q33-14 68-8',null,'#a3b8a1',3);
      oval(-14,-22,3,4,ink);oval(15,-22,3,4,ink);
      path('M-22-30q6-4 12-1m18-1q7-3 12 2M-2-20l-4 9 6 1',null,ink,1.6);
      path('M-2-6Q-18-13-16-3Q-12 6 0 0Q13 6 18-3Q18-13 3-7Z','#715044','#684637',1);
      path('M-5 6q8 6 15 0',null,ink,1.5);
      oval(-24,-12,5,2.5,'#d99a78');
    }
  });

  // A substantial, worn counter: amber end grain, blue shadow and brass nails.
  path('M243 244 682 236 681 318 255 329Z',wash(245,240,670,330,'#b88250','#99603f'),'#765039',2.3);
  path('M246 247 267 252 277 327 254 330Z','#8c5c40',null);
  for(let i=0;i<9;i++) {
    const x=269+i*46;
    path(`M${x} 252l3 70`,null,'#774b373b',1.4);
    path(`M${x+8} 260q-5 18 1 43m7-37q-4 20 2 33`,null,'#efbb7740',1);
    oval(x+17,263,1.6,1.6,'#e0b675','#7e5a3d',.5);
  }
  path('M236 227 671 217 693 239 245 253Z',wash(250,220,400,255,'#e7bc7f','#bb8652'),'#79563c',2);
  path('M246 247 683 234',null,'#f8d39a',2);
  // Quiet product cloth and a generous rim keep every object separate.
  path('M276 222 470 219 482 248 281 252Z',colours[1],'#a98b63',1);
  path('M282 247 478 243',null,colours[0],2);
  if(id==='apples') {
    path('M291 217 419 212 431 234 296 241Z','#bc8a55','#8b613e',1.2);
    for(const [x,y] of [[316,216],[361,214],[406,212]]) apple(x,y,.82);
    path('M295 233 428 227v10l-131 9Z','#d4aa6d','#926b44',1);
    path('M306 238 418 232',null,'#f0ce90',1.2);
  } else if(id==='spoon') {
    for(let i=0;i<4;i++) spoon(305+i*43,217-i*.8,.72,-.09+i*.06);
    // The seller's stock really is only spoons, including the hanging sample.
    path('M642 109v18',null,'#886947',1.4);spoon(642,143,.78,.08+wind*.05);
  } else {
    for(const [x,y,col] of [[309,229,'#b46a73'],[365,225,'#648d8e'],[421,224,'#c79a57']]) {
      oval(x,y,17,9,'#796047');oval(x,y-5,17,9,col,'#795345',1.2);
      oval(x,y-5,6,3,'#eac995','#795345',1);
      path(`M${x-16} ${y-4}v12q16 9 32-1v-12`,null,col,6);
    }
    ribbon(641,139,.58,.03+wind*.08,'#b15d74');
  }
  // Vendor hands gesture into the exchange without covering the coin dish.
  path(id==='ribbon'?'M553 215q-23 16-38 15':'M545 211q-22 14-37 19',null,id==='ribbon'?'#a27996':id==='apples'?'#658b7e':'#b78761',14);
  oval(507,230,12,7,id==='ribbon'?'#dca36e':'#d7a37b',ink,1.2,-.25);
  path('M501 229l9-3m-7 6 9-3',null,'#a6775a',.9);

  // Pip comes up to the customer's side; his familiar atlas face stays clear.
  oval(135,327,76,12,'#7764472b');
  c.save();c.translate(137+(v.event==='arrive'?-15*(1-smooth(t)):0),259-3*breath);c.rotate(-.025*breath);
  v.stamp?.('fox',0,0,137);c.restore();
  if(id==='apples'&&v.event==='trade') apple(218,307,.9,true);

  // The dish is a real oval tray, not a second set of interactive controls.
  const coinX=trade?(id==='spoon'?540:317):371;
  oval(coinX,291,coins.length>4?99:78,25,'#6d514035');
  oval(coinX,284,coins.length>4?99:78,25,wash(0,263,0,308,'#d5b68b','#a88662'),'#795a41',1.8);
  oval(coinX,281,coins.length>4?90:70,18,'#f5dfad','#b28d60',1.2);
  const gap=29, columns=Math.min(5,coins.length), start=coinX-(columns-1)*gap/2;
  coins.forEach((n,i)=>{
    const p=trade?smooth((t-.1-i*.045)/.63):1;
    const from=id==='spoon'?315:542;
    const target=start+(i%5)*gap;
    const x=from+(target-from)*p;
    const y=(coins.length>5?273:279)+Math.floor(i/5)*22-(trade?Math.sin(p*Math.PI)*27:0);
    coin(x,y,n,trade?(1-p)*TAU*(id==='spoon'?1:-1):0,coins.length>5?.85:1);
  });
  if(id==='ribbon'&&trade) {
    const one=coins.length===1&&coins[0]===5;
    const five=coins.length===5&&coins.every(n=>n===1);
    if(one||five) {
      const p=smooth((t-.6)/.4);
      c.save();c.globalAlpha=p;
      // A small butterfly for one coin; a wide five-loop rosette for five.
      ribbon(coinX,320,one?.63:.85,0,one?'#6b9490':'#bc6579',five);
      c.restore();
    }
  }
  if(page) at(419,275,1,-.07+breath*.025,()=>{
    oval(0,37,105,10,'#5f493234');
    path('M-94-54 82-49 96 43-89 49-100-36Z','#e7d3a2','#947957',1.7);
    path('M-90-47 79-43 88 35-85 41Z',wash(-70,-40,80,42,'#f5e5b8','#dfd09e'),'#b4a074',.8);
    path('M-92 12Q-52 1-48 39L-85 41Z','#9aaf9a59',null);
    path('M-85 24Q-56 10-46 37M-88 31Q-64 18-56 38',null,'#8dada26b',2);
    path('M-72-20Q-43-40-22-17T26-10Q57-34 72-18M-73 9Q-37-7-22 7T23 23Q47 3 77 10',null,'#91a380',7);
    path('M-67 26Q-44-12-5-27Q23-38 63-32',null,'#ba9666',2);
    path('M-5-47 1 39M-88-3 83-7',null,'#b49e7540',1.5);
    for(const [x,y] of [[-50,-27],[-22,19],[35,-24],[59,18]]) {
      path(`M${x-4} ${y+4}l4-10 5 10Z`,'#a1b08b','#899875',.8);
    }
    path('M-89 49-100-36-94-54',null,'#fff0c7',1.3);
    // The wet corner is a stain, never a second date or an invented label.
  });
  if(v.shared) {
    path('M666 113v17',null,'#694736',1.3);
    oval(666,112,4.7,4.7,'#b13c36','#743e34',1);
    path('M665 110l1-1',null,'#ffb58c',1.3);
    apple(665,145,.56);
  }
  // Foreground garden edges frame the page without obscuring the count.
  for(let i=0;i<13;i++) {
    const x=10+i*13,y=352+(i%3)*5;
    path(`M${x} ${y}q${i%2?8:-6} -13 ${i%2?5:-3} -26`,null,'#78915c',1.7);
    leaf(x-2,y-10,.42,-.7,'#9baa6c');leaf(x+2,y-16,.35,.8,'#7e9d68');
  }
  path('M0 359H720',null,'#a18e6330',2);
  c.restore();
}
