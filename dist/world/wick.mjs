// Wick is upright in this transparent 96px drawing. Rotate the whole sprite
// for the upside-down hat landing. Antennae start at y8; feet end at y90.
export function drawWick(c, colour, flap = 1, blink = false, feet = false) {
  const spread = Math.max(0, Math.min(1, Number(flap) || 0));
  const tint = /^#[\da-f]{6}$/i.test(colour) ? colour : '#d9ab58';
  const ink = '#6c603e', cream = '#fff3bd';
  c.save(); c.lineCap = c.lineJoin = 'round';
  function path(d, fill, stroke = null, width = 1.3) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1,angle=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(x,y,u,v,a,b) {
    const g=c.createLinearGradient(x,y,u,v);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  // A pale halo and double edges keep this small silhouette readable on
  // both the grass and the evening river, without an opaque badge behind it.
  const halo=c.createRadialGradient(48,48,8,48,48,35);
  halo.addColorStop(0,'#ffe7a733');halo.addColorStop(.7,'#ffe7a717');halo.addColorStop(1,'#ffe7a700');
  c.fillStyle=halo;c.fillRect(13,13,70,70);
  for(const side of [-1,1]) {
    c.save();c.translate(48,49);c.scale(side*(.32+.68*spread),1);
    const top=new Path2D('M-4-5Q-18-35-38-32Q-48-27-40-8Q-34 9-6 15Z');
    const lower=new Path2D('M-4 7Q-28-2-33 15Q-34 30-18 33Q-6 32-2 17Z');
    c.lineWidth=3;c.strokeStyle='#fff2cacc';c.stroke(top);c.stroke(lower);
    c.fillStyle=wash(-42,-30,-3,17,tint+'c9','#d8ebd4d9');c.fill(top);
    c.strokeStyle=tint;c.lineWidth=1.7;c.stroke(top);
    c.fillStyle=wash(-27,5,-4,32,'#f6d797d9',tint+'b8');c.fill(lower);
    c.strokeStyle=tint;c.lineWidth=1.4;c.stroke(lower);
    // A wide silk band, branching veins and one large ring are readable
    // markings even when the sprite is only thirty game pixels across.
    path('M-39-19Q-27-20-20-10Q-15-4-5-2',null,'#fff1b9b8',4);
    path('M-7 9Q-20-8-37-26M-7 9Q-19-3-40-8M-8 14-23 26',null,tint+'91',1);
    path('M-36-27Q-21-28-11-10',null,'#fff8ddaa',1.2);
    oval(-27,-13,7.5,8.4,'#746d5a77','#f8e7a7',1.6,-.28);
    oval(-27,-13,4.4,5.1,tint,'#fff1bd',.8,-.28);
    oval(-28,-15,1.5,2,'#fff8df');
    path('M-28 17Q-18 25-8 19',null,'#fff1bda8',2.7);
    for(const [x,y,r]of[[-37,-22,1.1],[-34,-4,1.2],[-18,-21,1],[-24,26,1.1],[-14,28,.9]])
      oval(x,y,r,r,'#fff2c6');
    c.restore();
  }
  // Little downy abdomen with a lantern-coloured waistcoat.
  oval(48,62,9,15,wash(42,49,53,77,'#e9c784','#c49b5d'),ink,1.2);
  path('M42 64q6 3 12 0m-11 6q5 3 10 0',null,'#9f8655',1);
  oval(48,56,10,8,tint,ink,1);
  path('M40 56q8 6 16 0',null,'#ffe6a1',1.5);
  // Feathery antennae, not hard horns; their broad tips survive downsampling.
  for(const side of [-1,1]) {
    c.save();c.translate(48,31);c.scale(side,1);
    path('M-6 2Q-15-4-16-20',null,ink,2.1);
    path('M-6 2Q-15-4-16-20',null,'#e9c478',1.1);
    for(let i=0;i<5;i++) {
      const y=-18+i*3.5,x=-16+i*.6;
      path(`M${x} ${y}l-6-3m6 3 4-3.5`,null,i%2?'#c7a35f':'#f2d58f',1.35);
    }
    oval(-16.2,-20,2.4,2.5,'#f7d88c',ink,1);
    c.restore();
  }
  // A honey-lit face, a crown of wispy fluff, and two enormous curious eyes.
  path('M34 32 31 28 38 29 39 23 44 27 48 22 51 27 57 24 58 29 65 28 62 34Q68 45 59 53Q48 60 37 53Q28 44 34 32Z',
    wash(39,24,56,57,'#fff2bd','#e2ba6e'),ink,1.35);
  path('M37 30q3-5 6 0m2-1q3-6 6-1m3 1q4-5 6-1',null,'#fff9db',1.4);
  oval(34.5,44.5,4,2.8,'#e9ac82');oval(61.5,44.5,4,2.8,'#e9ac82');
  if(blink) {
    path('M37 39q4 5 8 0m6 0q4 5 8 0',null,'#66573a',2);
  } else {
    for(const x of [40.5,55.5]) {
      oval(x,38.7,5.8,7.5,'#fff9dc','#a88d59',.7);
      oval(x+.8,39,3.6,5.3,'#655b40');
      oval(x+1.7,36.8,1.25,1.7,'#fffdf0');
    }
  }
  oval(48,45.5,1.4,1.1,'#bb9555');
  path('M43 48q5 5.7 10 0',null,'#84663e',1.55);
  path('M44 53q4 3 8 0',null,'#fff3cb',1);
  // Feet stay upright in this function. A 2.5px round cap at y88.75 gives
  // exact lowest y90; after rotation they wave up to y6. The antenna tips
  // rotate from y8 to the hat-contact y88, so place the centre 40px above it.
  if(feet) {
    path('M42 72Q34 76 40 82Q45 86 35 88.75M54 72Q62 76 56 82Q51 86 61 88.75',null,'#806b43',2.5);
    path('M42 72Q34 76 40 82M54 72Q62 76 56 82',null,'#f0cc7f',1.1);
  }
  c.restore();
}
