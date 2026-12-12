// Original pretend-drink jars. Both use the same straight measuring column:
// zero is y150, 500mL is y50, so every 50mL interval is exactly ten pixels.
const bottom = 150, full = 50;
const clamp = n => Math.max(0,Math.min(500,Number(n)||0));
const smooth = n => n*n*(3-2*n);

export function paintJar(c,v={},t=1) {
  const kind=v.kind==='star'?'star':'cloud';
  const gold=kind==='star';
  const amount=clamp(v.amount),from=v.from===undefined?amount:clamp(v.from);
  t=Math.max(0,Math.min(1,Number(t)||0));
  const current=from+(amount-from)*smooth(t);
  const level=bottom-(bottom-full)*current/500;
  const pouring=amount>from&&t>0&&t<1;
  const pulse=pouring?Math.sin(Math.PI*t):0;
  const ink='#536a68',blue='#347fac',amber='#d7a13b';
  c.save();c.clearRect(0,0,210,178);c.lineCap=c.lineJoin='round';
  function path(d,fill,stroke=null,width=1) {
    const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1,angle=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function line(d,colour,width=1) {path(d,null,colour,width);}
  const outside='M72 23H142V33Q160 39 160 53V144Q160 158 147 158H67Q54 158 54 144V53Q54 39 72 33Z';
  const inside=new Path2D('M60 49H154V144Q154 150 148 150H66Q60 150 60 144Z');
  // A grounded shadow and a narrow glass foot; neither has a liquid colour.
  oval(108,162,61,7,'#63543a1c');
  oval(110,161,45,2.7,'#fff6d21c');
  path(outside,'#eef5e90b','#91a6a1',1.9);
  path('M72 25H142V33Q155 37 157 48',null,'#f5f8e7c9',2);
  path('M59 55V142Q59 153 69 153H145',null,'#cbd9c59c',2.6);
  line('M155 61v80q0 12-10 13', '#718b8559',1.3);

  if(current>0) {
    c.save();c.clip(inside);
    const liquid=c.createLinearGradient(60,50,154,151);
    if(gold) {
      liquid.addColorStop(0,'#f3d178');liquid.addColorStop(.42,'#e8bd56');liquid.addColorStop(1,'#c98e2e');
    } else {
      liquid.addColorStop(0,'#76bcce');liquid.addColorStop(.35,'#4797bd');liquid.addColorStop(1,'#296b9e');
    }
    // A rectangle gives an unambiguous horizontal surface and proportional
    // height. Patterns are clipped to that same exact measured amount.
    c.fillStyle=liquid;c.fillRect(60,level,94,bottom-level);
    c.save();c.beginPath();c.rect(60,level,94,bottom-level);c.clip();
    if(gold) {
      for(let i=-8;i<12;i++)line(`M${55+i*15} 44l62 116`,'#9d70272f',3.3);
      for(let i=-8;i<12;i++)line(`M${58+i*15} 44l62 116`,'#fff0b541',1);
    } else {
      for(let row=0;row<10;row++)for(let col=0;col<6;col++) {
        const x=66+col*16+(row%2)*7,y=57+row*10;
        oval(x,y,2.4,1.8,'#c8e7df85');
        oval(x+.4,y+.2,1.1,.8,'#e8f3dc38');
      }
    }
    c.restore();
    // This highlight lies on the true flat level, never above a zero reading.
    line(`M61 ${level+.65}H153`,gold?'#fff0b9':'#d1eeea',1.3);
    line(`M64 ${level+2}H150`,gold?'#c08a3466':'#1e689155',.7);
    c.restore();
  }

  // Fixed graduations sit outside the liquid and never travel with its level.
  // Eleven ticks enclose ten equal intervals; only 0, 250 and 500 are numbered.
  for(let i=0;i<=10;i++) {
    const y=bottom-i*10,major=i%5===0;
    line(`M${major?43:48} ${y}H59`,major?'#4e6865':'#77928a',major?1.4:1);
    if(major) {
      c.font='bold 13px Georgia, serif';c.textAlign='right';c.textBaseline='middle';
      c.strokeStyle='#fff8df';c.lineWidth=2.4;c.strokeText(String(i*50),38,y);
      c.fillStyle='#3f5e5c';c.fillText(String(i*50),38,y);
    }
  }
  // Side reflections stay on the glass walls, without painting an empty base
  // blue or gold. The full mark remains below the shoulder and opening.
  line('M63 58v58', '#f5fae8a6',2.7);
  line('M63 124v12', '#f5fae87a',2.7);
  line('M150 62v76', '#edf6e654',1.3);
  line('M68 155h78', '#f9f9e3b8',1.8);
  oval(107,22,35,5.4,'#f6f8e60b','#6e8983',1.5);
  oval(107,21,29.7,2.8,null,'#c3d1bd',1);
  path('M72 22v5Q107 34 142 27v-5',null,'#8a9d87',1.8);
  line('M75 24Q107 29 138 24','#ecedc8',1.5);
  // A little autumn-café cord tag distinguishes the ingredient without relying
  // on colour. It is attached above the measured column, not floating in it.
  path('M141 27q20-2 27 15',null,'#a58a52',1.4);
  path('M161 39l11-3 15 11-4 15-16-2-8-11Z','#f1dfb0','#ad915b',1.1);
  oval(165,42,1.2,1.2,'#a28b5a');
  if(gold)path('M174 43l2.7 5.4 6 .8-4.3 4.1 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.1 6-.8Z','#d4a13f','#9e7834',.7);
  else path('M165 51q-2-6 3-6q4-7 8-1q8-2 8 5q3 7-5 7h-10q-5 0-4-5Z','#a7c9cf','#6e949b',.8);

  if(pouring) {
    // A brief ladle stream adds life without changing the jar's measuring
    // geometry. It disappears completely on the final, exact still frame.
    c.save();c.globalAlpha=pulse;
    const streamX=111+Math.sin(t*Math.PI*2)*1.1;
    path(`M${streamX+5} 12Q${streamX-2} 30 ${streamX} ${level}`,null,gold?'#dca52b':'#438db6',4.7);
    path(`M${streamX+4} 13Q${streamX} 35 ${streamX+1} ${level}`,null,gold?'#fff0ac':'#b6e2e3',1.3);
    if(current>0) {
      line(`M${streamX-11} ${level}q6-5 9 0m5 0q6-5 11 0`,gold?'#f6d675':'#86c7d7',1.6);
      oval(streamX-7,level-5,1.5,2.2,gold?amber:blue);
      oval(streamX+9,level-8,1.3,1.8,gold?amber:blue);
    }
    c.translate(141,7);c.rotate(-.3+Math.sin(Math.PI*t)*.14);
    path('M-20-2q17-9 31 0l-2 11q-13 10-25 0Z','#c58950','#805939',1.1);
    oval(-3,-2,17,4,gold?'#eac158':'#66abc6','#8e623f',1);
    line('M12 0l32-8','#996c42',4);line('M12-1l31-8','#edc88d',1.3);
    c.restore();
  }
  c.restore();
}
