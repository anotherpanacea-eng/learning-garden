// Original practice cents: value labels and simple leaf engravings, no real mint.
const metals = {
  1: {radius: 26, light: '#ffd4a0', face: '#dc9465', middle: '#bd704b', dark: '#79462f', shine: '#ffe6bb'},
  5: {radius: 28, light: '#fff9dd', face: '#d8d9c7', middle: '#a6afa6', dark: '#626f69', shine: '#fffdeb'},
  10: {radius: 24, light: '#f5faf0', face: '#c5d2d0', middle: '#91a6aa', dark: '#526d74', shine: '#ffffff'},
};
const scale = .79;
const centers = [[78,48],[186,48],[294,48],[402,48],[78,100],[186,100],[294,100],[402,100]];
const angles = [-.035,.045,-.025,.035,.025,-.04,.03,-.025];

function oval(c,x,y,rx,ry,fill,stroke,width=1) {
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function box(c,x,y,w,h,r,fill,stroke,width=1) {
  c.beginPath();c.roundRect(x,y,w,h,r);
  if(fill){c.fillStyle=fill;c.fill();}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
}
function line(c,d,colour,width=1) {
  c.strokeStyle=colour;c.lineWidth=width;c.stroke(new Path2D(d));
}
function coin(c,value) {
  const m=metals[value];if(!m)return;
  const r=m.radius;
  c.save();c.lineJoin=c.lineCap='round';
  // The lower edge is visible under the face: these are little solid objects.
  oval(c,32,34,r,r,m.dark,'#4e493b',.8);
  for(let i=0;i<15;i++) {
    const a=i*Math.PI/14;
    const x=32+Math.cos(a)*r,y=34+Math.sin(a)*r;
    line(c,`M${x} ${y-2.5}v2`,value===1?'#d58e59':'#dce1cc',.7);
  }
  const face=c.createLinearGradient(10,6,52,55);
  face.addColorStop(0,m.light);face.addColorStop(.36,m.face);face.addColorStop(.74,m.middle);face.addColorStop(1,m.face);
  oval(c,32,30,r,r,face,m.dark,1.2);
  oval(c,32,30,r-2.3,r-2.3,null,m.shine,1.2);
  oval(c,32,30,r-4.5,r-4.5,null,m.dark,.65);
  // Individual milled beads catch the warm light without pretending to be a
  // country's official coin design. The large value is always the main mark.
  for(let i=0;i<28;i++) {
    const a=i*Math.PI/14,rr=r-3.2;
    oval(c,32+Math.cos(a)*rr,30+Math.sin(a)*rr,.65,.65,i<15?m.dark:m.shine);
  }
  // Two restrained leaves sit below the value rather than behind its digits.
  line(c,'M21 45q11 8 22-1',m.dark,.9);
  for(const side of [-1,1]) {
    c.save();c.translate(32+side*9,45);c.rotate(side*.5);
    const leaf=new Path2D('M0 0Q-5-8-8-4Q-8 1 0 0Z');
    c.fillStyle=m.middle;c.fill(leaf);c.strokeStyle=m.shine;c.lineWidth=.7;c.stroke(leaf);c.restore();
  }
  const text=`${value}¢`;
  c.textAlign='center';c.textBaseline='alphabetic';
  c.font=`bold ${value===10?22:29}px Georgia, serif`;
  // Offset the pale and dark edges to read as stamped, raised metal.
  c.fillStyle=m.shine;c.fillText(text,31.4,38.1);
  c.fillStyle=m.dark;c.fillText(text,32.4,36.9);
  c.fillStyle=value===1?'#753f2c':'#415852';c.fillText(text,32,37.3);
  c.beginPath();c.arc(32,30,r-1.1,Math.PI*1.04,Math.PI*1.61);
  c.strokeStyle=m.shine;c.lineWidth=1.6;c.stroke();
  c.restore();
}

export function coinArt(c,value) {
  c.save();c.clearRect(0,0,64,64);coin(c,value);c.restore();
}

export function drawDish(c,values=[],t=1) {
  const coins=values.slice(0,8);
  t=Math.max(0,Math.min(1,Number(t)||0));
  c.save();c.clearRect(0,0,480,146);c.lineCap=c.lineJoin='round';
  // A low rolled lip, rounded cut handles and a soft, plausible table shadow.
  oval(c,240,135,222,9,'#3c291822');
  const side=c.createLinearGradient(0,11,0,139);
  side.addColorStop(0,'#c89559');side.addColorStop(.45,'#a36636');side.addColorStop(.82,'#754422');side.addColorStop(1,'#986331');
  box(c,8,13,464,126,23,side,'#634225',1.3);
  const top=c.createLinearGradient(0,7,0,130);
  top.addColorStop(0,'#efd0a0');top.addColorStop(.16,'#d7ab73');top.addColorStop(.7,'#b37e49');top.addColorStop(1,'#e0b981');
  box(c,8,7,464,126,22,top,'#8b5f36',1.3);
  box(c,13,11,454,117,19,null,'#f3d7a277',1.2);
  box(c,19,16,442,112,16,'#694c31','#a27845',1);
  // Inset green felt with dark stitched walls and a brighter front fold.
  const felt=c.createLinearGradient(0,21,0,124);
  felt.addColorStop(0,'#153f35');felt.addColorStop(.25,'#285849');felt.addColorStop(.73,'#346653');felt.addColorStop(1,'#244b3e');
  box(c,25,22,430,101,12,felt,'#443b27',1.1);
  box(c,28,25,424,95,10,null,'#6a98704a',.8);
  for(let i=0;i<280;i++) {
    const x=33+(i*71%413),y=29+(i*37%85);
    c.fillStyle=i%2?'#b7d2a00b':'#0a2b2512';c.fillRect(x,y,.8,1.2);
  }
  line(c,'M38 25H443M28 35v72', '#061f2155',2);
  line(c,'M39 121H442', '#9ab68b66',1);
  // Fine wood grain follows the long carved edges, never crosses the felt.
  for(let i=0;i<5;i++) {
    const yy=9+i*1.5;
    line(c,`M43 ${yy}Q161 ${yy-2} 244 ${yy+.5}T437 ${yy}`,'#92602c35',.65);
    line(c,`M42 ${128+i*1.5}Q161 ${126+i*1.5} 292 ${129+i*1.1}T437 ${128+i*1.5}`,'#7f50282b',.65);
  }
  for(const x of [13,467]) {
    oval(c,x,70,2.8,18,'#80562e','#d5ae70',.8);
    line(c,`M${x-1} 60v17`,'#513b25',1);
  }
  // Brass leaf inlays and pins are small material details, not game symbols.
  for(const [x,y,s] of [[35,16,1],[445,16,-1],[35,129,1],[445,129,-1]]) {
    c.save();c.translate(x,y);c.scale(s,1);
    const leaf=new Path2D('M0 0Q10-7 18-1Q10 7 0 0Z');
    c.fillStyle='#c6a057';c.fill(leaf);c.strokeStyle='#86662f';c.lineWidth=.7;c.stroke(leaf);
    line(c,'M1 0h15m-9 0 4-3m-1 3 4 2','#f0d69a',.65);
    oval(c,-4,0,1.4,1.4,'#edce88','#8d6a36',.6);c.restore();
  }
  coins.forEach((value,index)=>{
    if(!metals[value])return;
    const [x,y]=centers[index],newest=index===coins.length-1;
    const p=newest?t:1;
    const fall=17*(1-p)*(1-p),settle=Math.sin(p*Math.PI)*2.6;
    const arrivalScale=1+(1-p)*.1;
    oval(c,x+2,y+metals[value].radius*scale*.82+2,metals[value].radius*scale*.95,
      3.2+(1-p)*2.1,`rgba(3,23,18,${.24-(1-p)*.1})`);
    c.save();c.translate(x,y-fall+settle);c.rotate(angles[index]+(newest?(1-p)*.18:0));
    c.scale(scale*arrivalScale,scale*arrivalScale);c.translate(-32,-32);coin(c,value);c.restore();
  });
  c.restore();
}

// Coordinates are in the settled dish's 480 × 146 logical space. Traverse
// backwards just as a painter would pick the topmost object, preserving the
// original array index. Gaps and wooden rims cannot remove a coin.
export function coinAt(values,x,y) {
  if(!Number.isFinite(x)||!Number.isFinite(y))return -1;
  for(let i=Math.min(values.length,8)-1;i>=0;i--) {
    const metal=metals[values[i]];if(!metal)continue;
    const [cx,cy]=centers[i],angle=angles[i];
    const dx=(x-cx)/scale,dy=(y-cy)/scale;
    const localX=dx*Math.cos(angle)+dy*Math.sin(angle);
    const localY=-dx*Math.sin(angle)+dy*Math.cos(angle);
    // The visible disk is centred two pixels above the 64px tile centre.
    if(localX*localX+(localY+2)*(localY+2)<=metal.radius*metal.radius ||
      localX*localX+(localY-2)*(localY-2)<=metal.radius*metal.radius)return i;
  }
  return -1;
}
