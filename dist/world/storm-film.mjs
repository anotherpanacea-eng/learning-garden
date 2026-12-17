// After the Storm: intro film. Every shape and sound below is made in code.
export function mountStorm(root, onFrame) {
const D=46, W=1000, RES=1080, INK='#183f39';
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- math helpers ----------
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ss=(a,b,t)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
const lerp=(a,b,k)=>a+(b-a)*k;
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const fr=x=>x-Math.floor(x);
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a,b,k)=>{const A=Array.isArray(a)?a:hex(a),B=Array.isArray(b)?b:hex(b);return A.map((v,i)=>v+(B[i]-v)*k)};
const css=c=>Array.isArray(c)?`rgb(${c.map(Math.round).join(',')})`:c;
function track(keys,t){
 if(t<=keys[0][0])return keys[0].slice(1);
 for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const a=keys[i-1],b=keys[i],k=ss(a[0],b[0],t);return a.slice(1).map((v,j)=>lerp(v,b[j+1],k))}
 return keys[keys.length-1].slice(1);
}
const within=(t,ranges)=>ranges.some(([a,b])=>t>=a&&t<b);

// ---------- the weather, as functions of time ----------
const storm=t=>ss(2.5,8,t)*(1-ss(28,34,t));
const rainAmt=t=>ss(5,10,t)*(1-ss(28,33.5,t))*(0.62+0.38*ss(15,18,t)*(1-ss(25,29,t)));
const windAmt=t=>0.12+0.88*ss(2.5,7,t)*(1-ss(28,33,t));
const gust=t=>windAmt(t)*(0.78+0.22*Math.sin(t*1.7)+0.12*Math.sin(t*4.3+1));
const sunAmt=t=>ss(30,37,t);
// [lightning, thunder]. The gap between them grows, so the storm is moving away.
const FLASHES=[[18,18.6],[21.5,23.5],[25,28]];
const COUNTS=[[22.5,'1',0],[23.5,'2',0],[26,'1',1],[27,'2',1],[28,'3',1]];
const flash=t=>{let f=0;for(const[a]of FLASHES){const d=t-a;if(d>=0&&d<1.5)f=Math.max(f,Math.exp(-d*4.5))}return f*(reduced?0.25:0.9)};
const thunderHit=t=>{let f=0;FLASHES.forEach(([,b],i)=>{const d=t-b;if(d>=0&&d<1.5)f=Math.max(f,Math.exp(-d*5)*[1,.6,.35][i])});return f};
function camera(t){
 const push=ss(11.8,15.5,t)*(1-ss(29.5,35,t));
 const sh=reduced?0:thunderHit(t)*5;
 return {z:lerp(1.14,1.62,push),cx:lerp(520,600,push)+Math.sin(t*0.7)*3+Math.sin(t*37)*sh,cy:lerp(565,655,push)+Math.cos(t*0.5)*3+Math.cos(t*41)*sh};
}

// ---------- 2D paper layer ----------
const off=document.createElement('canvas');off.width=off.height=RES;
const g=off.getContext('2d');
const P=s=>new Path2D(s);
function piece(path,fill,{lw=2,sh=1,stroke=true}={}){
 if(sh){g.save();g.translate(1.6*sh,2.6*sh);g.fillStyle='rgba(16,38,33,.24)';g.fill(path);g.restore()}
 g.fillStyle=css(fill);g.fill(path);
 if(stroke){g.lineWidth=lw;g.strokeStyle=INK;g.stroke(path)}
}
function circ(x,y,r){const p=new Path2D();p.arc(x,y,r,0,Math.PI*2);return p}
function ell(x,y,rx,ry,rot=0){const p=new Path2D();p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);return p}
function line(d,lw=2,color=INK){g.lineWidth=lw;g.strokeStyle=color;g.stroke(typeof d==='string'?P(d):d)}
function dotf(x,y,r,c=INK){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function arms(aL,aR,len=27){g.beginPath();g.moveTo(34,67);g.lineTo(34+len*Math.cos(aL),67+len*Math.sin(aL));g.moveTo(76,67);g.lineTo(76+len*Math.cos(aR),67+len*Math.sin(aR));g.lineWidth=2.4;g.strokeStyle=INK;g.stroke()}
function eyes(pts,o){
 for(const[x,y]of pts){if(o.blink){g.beginPath();g.moveTo(x-2.5,y+o.ey);g.lineTo(x+2.5,y+o.ey);g.lineWidth=1.8;g.strokeStyle=INK;g.stroke()}else dotf(x+o.ex,y+o.ey,2.2)}
}

// Pip the fox and Dot the ladybug, cut from the same paths as the game's art.
const PIP={tail:P('M32 77Q1 83 15 53L32 65Z'),tip:P('M15 53Q8 63 12 69l9-8Z'),head:P('M29 55L29 15L48 28Q58 23 67 28L85 15L84 55L58 69Z'),face:P('M31 48L58 65L81 48L65 47L58 53L49 47Z'),body:P('M39 69Q58 58 77 69L80 101H35Z'),bag:P('M62 81h22v19h-22Z'),nose:P('M54 52h8l-4 5Z'),earL:P('M33 22L33 38L43 30Z'),earR:P('M81 22L81 38L71 30Z')};
function pipTail(o){
 const c=o.curl||0;g.save();g.translate(32,70);g.rotate(-0.8*c+Math.sin(o.t*3)*0.06*(1-c));g.scale(1+0.35*c,1+0.25*c);g.translate(-32,-70);
 piece(PIP.tail,'#ce8857');piece(PIP.tip,'#fff3db');g.restore();
}
function drawPip(o,part='all'){
 g.save();g.translate(o.x,o.y);g.rotate(o.lean||0);const sq=o.sq||0;g.scale(o.s*(1+sq*.6),o.s*(1-sq));g.translate(-57,-101);
 g.lineJoin=g.lineCap='round';
 if(part!=='front'){
  if(!(o.curl>0.02))pipTail(o);
  piece(PIP.body,'#ce8857');line('M39 69l37 20');piece(PIP.bag,'#b69068');line('M64 86h18');
  g.save();g.translate(58,66);g.rotate(o.tilt||0);g.translate(-58,-66);
  piece(PIP.head,'#ce8857');piece(PIP.earL,'#fff3db',{sh:0,lw:1.4});piece(PIP.earR,'#fff3db',{sh:0,lw:1.4});piece(PIP.face,'#fff3db',{sh:0});
  eyes([[46,43],[68,43]],o);g.fillStyle=INK;g.fill(PIP.nose);
  if(o.mouth==='o'){g.beginPath();g.ellipse(58,60.5,2.2,2.8,0,0,7);g.fillStyle=INK;g.fill()}
  g.restore();
  arms(o.aL,o.aR);
 }
 if(part!=='back'&&o.curl>0.02)pipTail(o);
 g.restore();
}
const DOT={body:ell(57,76,29,28),head:circ(57,42,22)};
function drawDot(o){
 g.save();g.translate(o.x,o.y);g.rotate(o.lean||0);const sq=o.sq||0;g.scale(o.s*(1+sq*.6),o.s*(1-sq));g.translate(-57,-104);
 g.lineJoin=g.lineCap='round';
 const w=o.ant||0;
 g.beginPath();g.moveTo(39,31);g.lineTo(32+w,19);g.moveTo(73,31);g.lineTo(81+w,19);g.lineWidth=2;g.strokeStyle=INK;g.stroke();
 dotf(32+w,18,3.2);dotf(81+w,18,3.2);
 piece(DOT.body,'#da8d8d');line('M57 50v52');
 for(const[x,y,r]of[[43,72,5],[71,72,5],[42,88,4],[72,88,4]])dotf(x,y,r);
 g.save();g.translate(57,62);g.rotate(o.tilt||0);g.translate(-57,-62);
 piece(DOT.head,'#fff3db');
 g.beginPath();g.arc(47,42,9,0,7);g.moveTo(76,42);g.arc(67,42,9,0,7);g.moveTo(56,42);g.lineTo(58,42);g.lineWidth=2;g.strokeStyle=INK;g.stroke();
 eyes([[47,42],[67,42]],o);
 if(o.mouth==='o'){g.beginPath();g.ellipse(57,56,3,3.6,0,0,7);g.fillStyle=INK;g.fill()}
 else line(o.mouth==='flat'?'M52 56h10':'M51 55q6 5 12-1');
 g.restore();
 arms(o.aL,o.aR);
 g.restore();
}
function drawSnail(o){
 g.save();g.translate(o.x,o.y);g.scale(o.s*(o.dir||1),o.s);g.lineJoin=g.lineCap='round';
 const r=o.hide||0;
 g.save();g.translate(-4,0);g.scale(1-0.75*r,1);g.translate(4,0);
 piece(P('M-40 0Q-44-14-24-16L22-16Q32-18 34-32Q40-46 48-34Q54-12 42 0Z'),'#b5c98f');
 const st=1-r;
 if(st>0.05){g.beginPath();g.moveTo(40,-38);g.lineTo(36,-38-22*st);g.moveTo(45,-37);g.lineTo(50,-37-20*st);g.lineWidth=2;g.strokeStyle=INK;g.stroke();dotf(36,-39-22*st,3.4);dotf(50,-38-20*st,3.4);}
 g.restore();
 g.save();g.translate(-6,-34);g.rotate(Math.sin(o.t*2)*0.03);
 piece(circ(0,0,27),'#e9b84a');
 g.beginPath();for(let a=0;a<4*Math.PI;a+=0.2){const rr=3+a*1.6;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.lineWidth=2;g.strokeStyle=INK;g.stroke();
 g.restore();g.restore();
}
function drawBird(o){
 g.save();g.translate(o.x,o.y);g.scale(o.s*(o.dir||1),o.s);g.lineJoin=g.lineCap='round';
 const f=1+(o.fluff||0)*0.18;
 if(!o.flying){g.beginPath();g.moveTo(-3,-6);g.lineTo(-4,0);g.moveTo(4,-6);g.lineTo(5,0);g.lineWidth=2;g.strokeStyle=INK;g.stroke()}
 piece(P('M-15-17L-32-25L-29-11Z'),'#835c42');
 piece(ell(0,-19,18*f,14*f),'#b69068');piece(ell(4,-14,10*f,7.5*f),'#fff3db',{sh:0});
 piece(circ(13,-33,10),'#b69068');dotf(16,-35,1.9);
 if(o.sing){piece(P('M21-36l9-3l-8 4Z'),'#e9b84a',{sh:0,lw:1.4});piece(P('M21-33l9 4l-9-1Z'),'#e9b84a',{sh:0,lw:1.4})}
 else piece(P('M21-35l9 2l-9 3Z'),'#e9b84a',{sh:0,lw:1.4});
 g.save();g.translate(-2,-22);g.rotate(o.flap||0);piece(ell(-6,0,13,6.5),'#835c42');g.restore();
 g.restore();
}
function drawLetter(x,y,rot,s=1){
 g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);g.translate(-37,-27);
 piece(P('M0 0h74v55H0Z'),'#fffdf4',{lw:2});
 g.beginPath();g.moveTo(0,4);g.lineTo(37,30);g.lineTo(74,4);g.moveTo(2,53);g.lineTo(29,31);g.moveTo(72,53);g.lineTo(45,31);g.lineWidth=2;g.strokeStyle='#c5b789';g.stroke();
 piece(circ(37,28,7),'#da8d8d',{sh:0,lw:1.5});g.restore();
}
function leafShape(){return P('M0 25Q-25-10 0-35Q26-10 0 25Z')}
const LEAF=leafShape();
function drawLeaf(x,y,rot,s,c='#75a183'){g.save();g.translate(x,y);g.rotate(rot);g.scale(s,s);piece(LEAF,c,{lw:2.4});line('M0 22v-44',2,'#397958');g.restore()}

// ---------- scenery ----------
const POT={x:600,y:700,r:140,R:165,bx:675,by:650,br:112};
const BUSHES=[...Array(13)].map((_,i)=>({x:-60+i*95+hash(i)*30,y:575+hash(i+9)*20,r:48+hash(i+3)*22}));
const BACKFLOWERS=[...Array(9)].map((_,i)=>({x:40+i*118+hash(i+40)*40,y:655+hash(i+41)*25,h:40+hash(i+42)*25,s:.55}));
const FRONTFLOWERS=[{x:95,y:965,h:120,s:1.15},{x:205,y:1005,h:95,s:1},{x:930,y:990,h:110,s:1.1},{x:330,y:985,h:70,s:.8},{x:700,y:1000,h:70,s:.8}];
const PUDDLES=[[245,935,72,13],[800,948,64,12],[455,990,58,11]];
const GROUNDLEAVES=[...Array(11)].map((_,i)=>({x:120+hash(i+60)*780,y:900+hash(i+61)*90,r:hash(i+62)*6,t:13+hash(i+63)*13}));
function cloudPath(x,y,s,seed){const p=new Path2D();for(let i=0;i<6;i++){const cx=x+(i-2.5)*38*s+hash(seed+i)*14*s,cy=y-hash(seed+i+.3)*40*s,r=(34+hash(seed+i+.7)*26)*s;p.moveTo(cx+r,cy);p.arc(cx,cy,r,0,7)}p.rect(x-120*s,y-6*s,240*s,34*s);return p}
const CLOUDS=[...Array(11)].map((_,i)=>({x:-80+i*115+hash(i+20)*50,y:60+hash(i+21)*170,s:.9+hash(i+22)*.8,layer:i%3,seed:i*7}));

function sky(t){
 const st=storm(t),sun=sunAmt(t);
 const top=mixc(mixc('#a9cadb','#6f8193',st),'#9ccbe0',sun),bot=mixc(mixc('#eef4e8','#9fadb5',st),'#fbe6b4',sun);
 const gr=g.createLinearGradient(0,-250,0,640);gr.addColorStop(0,css(top));gr.addColorStop(1,css(bot));
 g.fillStyle=gr;g.fillRect(-500,-500,2000,1200);
 if(sun>0){g.save();g.globalAlpha=sun;const sy=lerp(330,175,sun);
  const halo=g.createRadialGradient(805,sy,10,805,sy,260);halo.addColorStop(0,'rgba(255,240,190,.9)');halo.addColorStop(1,'rgba(255,240,190,0)');g.fillStyle=halo;g.fillRect(500,-200,700,700);
  piece(circ(805,sy,58),'#f3d78f',{lw:2.4});g.restore()}
 // morning sun before the storm
 const early=1-ss(2,6,t);if(early>0){g.save();g.globalAlpha=early;piece(circ(805,150,46),'#f3d78f',{lw:2.4});g.restore()}
 const rb=ss(34,40,t);
 if(rb>0){g.save();g.globalAlpha=rb*.55;['#da8d8d','#e9b84a','#f3d78f','#90b48f','#abc4da','#bdb3d6'].forEach((c,i)=>{g.beginPath();g.arc(330,700,470-i*16,Math.PI*1.05,Math.PI*1.95);g.lineWidth=16;g.strokeStyle=c;g.stroke()});g.restore()}
}
function clouds(t){
 const enter=ss(0.5,7.5,t),leave=ss(28.5,36,t),st=storm(t);
 // two fair-weather clouds from the game's opening scene
 g.save();g.globalAlpha=1-ss(3,7,t)+ss(38,44,t);
 piece(cloudPath(250+t*4,95,.55,91),'#fbfcfa',{stroke:false});piece(cloudPath(600+t*3,70,.45,93),'#fbfcfa',{stroke:false});g.restore();
 for(const c of CLOUDS){
  const x=c.x-(1-enter)*(1350+c.layer*150)+leave*(1500+c.layer*200)+Math.sin(t*.3+c.seed)*18+t*2*(c.layer+1);
  if(x<-500||x>1500)continue;
  const col=mixc(['#d9e3e8','#c3cfd8','#aebbc6'][c.layer],['#61717f','#56606d','#4b5764'][c.layer],st);
  piece(cloudPath(x,c.y+c.layer*30,c.s,c.seed),col,{stroke:false,sh:1.5});
 }
}
function bolt(t){
 FLASHES.forEach(([a],i)=>{const d=t-a;if(d<0||d>0.4)return;
  const x0=[820,250,690][i],pts=[];for(let k=0;k<=7;k++)pts.push([x0+(hash(i*9+k)-.5)*70+k*6,140+k*58]);
  const p=new Path2D();pts.forEach(([x,y],k)=>k?p.lineTo(x+7,y):p.moveTo(x+7,y));for(let k=pts.length-1;k>=0;k--)p.lineTo(pts[k][0]-7+(k===pts.length-1?7:0),pts[k][1]);p.closePath();
  g.save();g.globalAlpha=1-d/0.4;piece(p,'#fff1b8',{lw:2});g.restore();
 });
}
function hills(t){
 piece(P('M-300 640Q-40 470 300 540Q560 430 850 520Q1050 470 1300 560V760H-300Z'),'#90b48f',{stroke:false});
 const gu=gust(t);
 // fence where the sparrow lives
 g.save();g.lineJoin='round';
 piece(P('M60 520h360v14H60Zm0 40h360v14H60Z'),'#b69068',{lw:1.8});
 for(const x of[80,240,400])piece(P(`M${x-10} 610V488l10-12l10 12V610Z`),'#b69068',{lw:1.8});
 g.restore();
 for(const b of BUSHES){const x=b.x+Math.sin(t*2.1+b.x)*gu*6;piece(circ(x,b.y,b.r),'#75a183',{stroke:false,sh:1.2})}
}
function ground(t){
 piece(P('M-300 600Q300 560 600 600T1300 590V1300H-300Z'),'#d1e3cb',{stroke:false,sh:0});
 piece(P('M300 1300Q260 920 430 800Q525 720 500 598L540 598Q575 735 480 815Q370 930 590 1300Z'),'#f4e5bd',{stroke:false,sh:0});
 const pud=0.35+0.65*ss(8,24,t);
 PUDDLES.forEach(([x,y,rx,ry],i)=>{
  piece(ell(x,y,rx*pud,ry*pud),'#abc4da',{stroke:false,sh:0});
  g.save();g.beginPath();g.ellipse(x,y,rx*pud,ry*pud,0,0,7);g.clip();
  const ra=rainAmt(t);for(let k=0;k<6;k++){const ph=fr(t*1.3+hash(i*10+k)),cyc=Math.floor(t*1.3+hash(i*10+k));if(ra<0.15)break;
   const px=x+(hash(cyc*3+k+i)-.5)*rx*1.4*pud,py=y+(hash(cyc*5+k+i)-.5)*ry*1.2*pud;
   g.beginPath();g.ellipse(px,py,4+ph*24,1.5+ph*5,0,0,7);g.lineWidth=1.6;g.strokeStyle=`rgba(250,251,248,${(1-ph)*0.8})`;g.stroke()}
  g.restore();
  // sunlight glints after the storm
  const sun=sunAmt(t);if(sun>0)for(let k=0;k<3;k++){const tw=Math.max(0,Math.sin(t*3+k*2.1+i));glint(x+(k-1)*rx*.45*pud,y-2+(k%2)*4,7*tw*sun)}
 });
 for(const l of GROUNDLEAVES){const a=ss(l.t,l.t+1.5,t);if(a<=0)continue;g.save();g.globalAlpha=a;drawLeaf(l.x,l.y,l.r+1.4,0.42,'#75a183');g.restore()}
}
function glint(x,y,r){if(r<0.5)return;g.save();g.translate(x,y);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.25,-r*.25);g.lineTo(r,0);g.lineTo(r*.25,r*.25);g.lineTo(0,r);g.lineTo(-r*.25,r*.25);g.lineTo(-r,0);g.lineTo(-r*.25,-r*.25);g.closePath();g.fillStyle='#fffdf4';g.fill();g.restore()}
// A flower whose petals can tear free in the wind and blow away.
function flower(f,j,t,big){
 const gu=gust(t),sway=Math.sin(t*(2.2+hash(j)*1.4)+j)*gu*0.22+gu*0.12;
 const hx=f.x+Math.sin(sway)*f.h,hy=f.y-Math.cos(sway)*f.h;
 g.save();g.lineCap='round';
 line(`M${f.x} ${f.y}Q${f.x+sway*f.h*.2} ${f.y-f.h*.6} ${hx} ${hy}`,3.2*f.s,'#397958');
 if(big)drawLeaf(f.x+sway*f.h*.15+10*f.s,f.y-f.h*.35,0.9+sway,0.5*f.s);
 for(let i=0;i<7;i++){
  const a=i/7*Math.PI*2+sway,td=big?9+hash(j*13+i)*18:99,goes=hash(j*7+i*3)<0.45;
  if(goes&&t>td){const dt=t-td,px=hx+dt*(160+hash(i+j)*140)*(0.4+gust(t)),py=hy-Math.sin(dt*2.5+i)*40-dt*20+dt*dt*8;
   if(px<1200&&py<1100){g.save();g.translate(px,py);g.rotate(dt*4+i);piece(ell(0,0,9*f.s,4.5*f.s),'#e9b84a',{lw:1.4,sh:.6});g.restore()}continue}
  g.save();g.translate(hx,hy);g.rotate(a);piece(ell(13*f.s,0,10*f.s,5.5*f.s),'#e9b84a',{lw:1.6,sh:.6});g.restore();
 }
 piece(circ(hx,hy,7*f.s),'#835c42',{lw:1.6,sh:.6});
 const sun=sunAmt(t);if(big&&sun>0)glint(hx+8*f.s,hy-12*f.s,6*sun*Math.max(0,Math.sin(t*2.6+j)));
 g.restore();
}
// The tall sunflower bows in the storm and stays a little bent after.
function sunflower(t){
 const gu=gust(t),bend=0.08+storm(t)*0.55+ss(19,22,t)*0.25*(1-ss(31,38,t))+Math.sin(t*2)*gu*0.08;
 const bx=880,by=905,h=290,hx=bx+Math.sin(bend)*h*.95,hy=by-Math.cos(bend)*h;
 line(`M${bx} ${by}Q${bx+8} ${by-h*.6} ${hx} ${hy}`,6,'#397958');
 drawLeaf(bx-14,by-110,-1.1-bend*.3,.8);drawLeaf(bx+16,by-170,1.0+bend*.4,.7);
 g.save();g.translate(hx,hy);g.rotate(bend*1.2);
 for(let i=0;i<14;i++){g.save();g.rotate(i/14*Math.PI*2);piece(ell(46,0,21,9),'#e9b84a',{lw:1.6,sh:.7});g.restore()}
 piece(circ(0,0,32),'#835c42',{lw:2});
 for(let i=0;i<9;i++)dotf(Math.cos(i*2.4)*i*2.6,Math.sin(i*2.4)*i*2.6,2,'#5d3f2c');
 g.restore();
 return [hx,hy];
}
function potBody(){
 const dx=POT.bx-POT.x,dy=POT.by-POT.y,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;
 piece(ell(625,866,215,26),'rgba(24,63,57,.25)',{stroke:false,sh:0});
 const p=new Path2D();p.moveTo(POT.x+nx*POT.R,POT.y+ny*POT.R);p.lineTo(POT.bx+nx*POT.br,POT.by+ny*POT.br);p.arc(POT.bx,POT.by,POT.br,Math.atan2(ny,nx),Math.atan2(-ny,-nx),true);p.lineTo(POT.x-nx*POT.R,POT.y-ny*POT.R);p.closePath();
 piece(p,'#b86d47',{lw:2.4});
 line(`M${POT.x+nx*POT.R*.9-40} ${POT.y+ny*POT.R*.9-30}l60-40`,3,'#d9926a');
}
function potInside(t){
 const gr=g.createRadialGradient(POT.x+30,POT.y-20,10,POT.x,POT.y,POT.r);
 const warm=ss(13,16,t)*(1-ss(31,35,t));
 gr.addColorStop(0,css(mixc('#3b2219','#5e3424',warm)));gr.addColorStop(1,css(mixc('#7a4630','#a0603f',warm)));
 g.fillStyle=gr;g.beginPath();g.arc(POT.x,POT.y,POT.r,0,7);g.fill();
 // a floor of soft soil
 g.save();g.beginPath();g.arc(POT.x,POT.y,POT.r,0,7);g.clip();piece(ell(POT.x,POT.y+POT.r+18,POT.r*1.05,52),'#6b4a35',{stroke:false,sh:0});g.restore();
}
function potRim(){
 const p=new Path2D();p.arc(POT.x,POT.y,POT.R,0,7);p.moveTo(POT.x+POT.r,POT.y);p.arc(POT.x,POT.y,POT.r,0,7,true);
 g.save();g.fillStyle='rgba(16,38,33,.24)';g.translate(1.6,2.6);g.fill(p,'evenodd');g.restore();
 g.fillStyle='#d48a5e';g.fill(p,'evenodd');g.lineWidth=2.4;g.strokeStyle=INK;g.stroke(p);
 line(P(`M${POT.x-120} ${POT.y-82}A146 146 0 0 1 ${POT.x+20} ${POT.y-150}`),3,'#efb48d');
}

// ---------- characters over time ----------
const PIPK=[[0,330,872],[2.4,330,872],[3.4,345,874],[6.4,585,820],[9.2,585,820],[10.6,295,876],[11.1,295,876],[12.8,580,820],[29.6,580,820],[31.6,560,826],[33.6,470,885],[46,470,885]];
const DOTK=[[0,440,880],[2.6,440,880],[3.6,452,880],[6.9,665,822],[29.6,665,822],[34,700,888],[46,700,888]];
const SNAILK=[[0,190,893],[10.9,262,893]];
const BIRDFENCE=[242,476];
const BLINKS=[0.9,5.2,14.6,20.4,24.2,27.1,31,36.8,40.3,43.7];
function vel(keys,t){const a=track(keys,t-0.03),b=track(keys,t+0.03);return [(b[0]-a[0])/0.06,(b[1]-a[1])/0.06]}
function hop(keys,t,seed){const v=vel(keys,t),sp=Math.hypot(v[0],v[1]);return {bob:-Math.abs(Math.sin(t*15+seed))*18*clamp(sp/120),lean:clamp(v[0]/2400,-.14,.14),sp}}
function blinkAt(t,off=0){return BLINKS.some(b=>t>b+off&&t<b+off+0.13)}
function swingArms(t,base){return [2.1+0.55*Math.sin(t*15),1.05-0.55*Math.sin(t*15)]}

function cast(t){
 const th=thunderHit(t),peak=ss(16,18,t)*(1-ss(27,29,t)),shiver=Math.sin(t*55)*0.9*peak;
 const huddle=ss(12.9,14.5,t)*(1-ss(29.6,31,t));
 const letterLook=ss(37.4,38.2,t)*(1-ss(41.5,42.5,t));
 // Pip
 const [px,py]=track(PIPK,t),ph=hop(PIPK,t,0);
 let pip={t,x:px+shiver+th*8*huddle,y:py+ph.bob,s:1.42,lean:ph.lean,sq:th*0.07*huddle,ex:0,ey:0,blink:blinkAt(t),tilt:0,aL:2.1,aR:1.05,curl:huddle};
 if(t>1.6&&t<3.6){pip.ey=-1.6;pip.ex=0.6;pip.tilt=-0.08}
 if(t>2.5&&t<3.5){pip.aR=-0.25}
 if(ph.sp>40){[pip.aL,pip.aR]=swingArms(t)}
 const carrying=t>11.05&&t<12.95;
 if(carrying){pip.aL=2.55;pip.aR=2.85}
 if(huddle>0.5){pip.aL=1.25;pip.aR=1.95;pip.tilt=Math.sin(t*0.9)*0.04}
 if(t>30.3&&t<33.2){pip.aR=lerp(1.95,-0.5,ss(30.3,31,t));pip.ey=-1.4;pip.ex=1.2}
 if(t>34.2&&t<36.4){pip.aL=-2.25;pip.aR=-0.9;pip.ey=-1}
 if(letterLook>0){pip.ex=1.4*letterLook;pip.ey=1.3*letterLook;pip.tilt=0.12*letterLook;pip.aR=lerp(pip.aR,0.55,letterLook)}
 if(t>42.4){pip.aR=-0.95+0.35*Math.sin(t*9);pip.ex=0;pip.ey=0}
 if(t>18.55&&t<19.3)pip.mouth='o';
 // Dot
 const [dx,dy]=track(DOTK,t),dh=hop(DOTK,t,1.3);
 let dot={t,x:dx-shiver-th*8*huddle,y:dy+dh.bob,s:1.28,lean:dh.lean,sq:th*0.07*huddle,ex:-0.8,ey:0,blink:blinkAt(t,0.05),tilt:0,aL:2.2,aR:0.95,ant:Math.sin(t*3)*gust(t)*4};
 const plop=t-1.5;
 if(plop>0&&plop<0.9){dot.sq=0.16*Math.exp(-plop*5)*Math.cos(plop*18);dot.mouth='o';dot.aL=-2.3;dot.aR=-0.85}
 if(t>2.4&&t<3.7){dot.ey=-1.6;dot.ex=0;dot.tilt=0.06}
 if(dh.sp>40){const[a,b]=swingArms(t+0.2);dot.aL=a;dot.aR=b}
 if(t>8.4&&t<11.8){dot.aR=-0.95+0.45*Math.sin(t*10);dot.ex=-1.5}
 if(huddle>0.5&&t<29.6){dot.aL=0.9;dot.aR=2.3;dot.ex=-1.2}
 for(const[c]of COUNTS){const d=t-c;if(d>0&&d<0.55){dot.aR=-1.25;dot.ex=1;dot.ey=-1.2}}
 if(t>21.4&&t<28.6&&dot.aR===2.3){dot.ex=0.8;dot.ey=-1}
 if(t>18.55&&t<19.4)dot.mouth='o';
 if(t>34.2&&t<36.4){dot.aL=-2.2;dot.aR=-0.95;dot.ey=-1}
 if(letterLook>0){dot.ex=-1.5*letterLook;dot.ey=1.3*letterLook;dot.tilt=-0.1*letterLook;if(t<41.5){dot.aL=-2.3;dot.aR=-0.85;dot.mouth='flat'}}
 if(t>42.4){dot.aL=-2.2+0.35*Math.sin(t*9+1);dot.ex=0;dot.ey=0}
 // Snail
 let sn={t,s:1.0,dir:1,hide:0};
 if(t<11.05){[sn.x,sn.y]=track(SNAILK,t)}
 else if(carrying){sn.x=pip.x-46;sn.y=pip.y-44;sn.s=0.9}
 else if(t<33.6){[sn.x,sn.y]=track([[12.95,pip.x-46,pip.y-44],[13.5,522,836]],t)}
 else{[sn.x,sn.y]=track([[33.6,522,836],[34.6,490,892],[46,385,892]],t);sn.dir=-1}
 sn.hide=ss(18.6,18.8,t)*(1-ss(21,22.5,t))+ss(1.5,1.6,t)*(1-ss(2.6,3.2,t))*0;
 if(t>11.05&&t<12.95)sn.hide=0.6;
 // Sparrow
 let bd={t,s:1.15,dir:1,fluff:0,flap:0};
 const head=[pip.x+Math.sin(pip.tilt)*90,pip.y-74*pip.s*(1-pip.sq)];
 const onHead=t>13.3&&t<33.4;
 if(t<10.4){[bd.x,bd.y]=BIRDFENCE;bd.fluff=storm(t)*0.8;bd.dir=1}
 else if(t<13.3){const k=ss(10.4,13.3,t);bd.x=lerp(BIRDFENCE[0],head[0],k);bd.y=lerp(BIRDFENCE[1],head[1],k)-Math.sin(k*Math.PI)*130;bd.flying=true;bd.flap=Math.sin(t*28)*0.9-0.3}
 else if(onHead){bd.x=head[0];bd.y=head[1];bd.fluff=0.4+0.5*peak+th*0.5;bd.dir=t>24?-1:1}
 else if(t<35.6){const k=ss(33.4,35.6,t),h0=head;bd.x=lerp(h0[0],BIRDFENCE[0],k);bd.y=lerp(h0[1],BIRDFENCE[1],k)-Math.sin(k*Math.PI)*120;bd.flying=true;bd.flap=Math.sin(t*28)*0.9-0.3;bd.dir=-1}
 else{[bd.x,bd.y]=BIRDFENCE;bd.sing=Math.sin(t*9)>0.2&&t>35.8&&t<39.2}
 return {pip,dot,sn,bd,huddle,onHead,carrying};
}
const inPot=(t,r)=>within(t,r);

// ---------- weather on top ----------
function rain(t){
 const ra=rainAmt(t);if(ra<0.01)return;
 const n=Math.floor(ra*520),gu=gust(t),slant=0.25+0.45*gu;
 g.lineCap='round';g.strokeStyle='rgba(232,242,250,.62)';g.lineWidth=2.2;g.beginPath();
 for(let i=0;i<n;i++){
  const sp=1.1+hash(i*1.7)*0.6,y=fr(t*sp+hash(i))*1250-150,x=((hash(i*3.1)*1600+y*slant+t*90*gu)%1600+1600)%1600-300;
  const dxp=x-POT.x,dyp=y-POT.y;if(dxp*dxp+dyp*dyp<175*175)continue;
  g.moveTo(x,y);g.lineTo(x-slant*26,y-26);
 }
 g.stroke();
 // splashes on the ground
 g.strokeStyle='rgba(240,247,250,.7)';g.lineWidth=1.6;g.beginPath();
 for(let j=0;j<Math.floor(ra*70);j++){const c=t*7+hash(j*2.3),cyc=Math.floor(c),ph=fr(c);const x=hash(cyc*1.3+j)*1100-50,y=880+hash(cyc*2.1+j)*130;const r=3+ph*8;
  if(Math.hypot(x-POT.x,y-POT.y)<170)continue;
  g.moveTo(x-r,y-ph*5);g.quadraticCurveTo(x-r*.4,y-r*.9,x-r*.2,y-r*.2);g.moveTo(x+r,y-ph*5);g.quadraticCurveTo(x+r*.4,y-r*.9,x+r*.2,y-r*.2)}
 g.stroke();
 // drips off the pot
 for(let k=0;k<3;k++){const a=-Math.PI*0.5+(k-1)*0.9,ph=fr(t*1.1+k*.37);if(ra<0.25)break;const sx=POT.x+Math.cos(a)*POT.R,sy=POT.y+Math.sin(a)*POT.R;if(Math.cos(a)<0.3&&Math.cos(a)>-0.3)continue;
  piece(ell(sx+Math.cos(a)*6,sy+ph*ph*260,3.2,5),'#d7e6f0',{lw:1.2,sh:0})}
}
function flyers(t){
 const w=windAmt(t);if(w<0.35)return;
 for(let i=0;i<16;i++){
  const sp=0.18+hash(i)*0.2,ph=fr(t*sp*(0.4+gust(t))+hash(i+5));const x=-150+ph*1400,y=300+hash(i+8)*560+Math.sin(t*2+i)*50-ph*120;if(Math.hypot(x-POT.x,y-POT.y)<185)continue;
  g.save();g.globalAlpha=clamp((w-0.35)*3);drawLeaf(x,y,t*3+i,0.38+hash(i+2)*0.2,i%4===0?'#90b48f':'#75a183');g.restore();
 }
}
function tags(t){
 for(const[c,label,grp]of COUNTS){const d=t-c,end=grp===0?24.4:29;if(d<0||t>end)continue;
  const idx=COUNTS.filter(x=>x[2]===grp).findIndex(x=>x[0]===c),fade=1-ss(end-0.4,end,t);
  const x=700+idx*42,y=640-idx*6,s=1+0.5*Math.exp(-d*9);
  g.save();g.globalAlpha=fade;g.translate(x,y);g.rotate((hash(c)-.5)*0.25);g.scale(s,s);
  piece(P('M-17-19h34v38h-34Z'),'#fffdf4',{lw:2});g.fillStyle=INK;g.font='700 26px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(label,0,2);g.restore();
 }
}
function letter(t){
 if(t<35.3)return;
 const k=clamp((t-35.3)/3.5),x=lerp(860,600,k)+Math.sin(k*Math.PI*3.2)*70*(1-k),y=lerp(-80,905,k*k*.4+k*.6),rot=Math.sin(k*Math.PI*4)*0.6*(1-k)+0.12*k;
 g.save();g.globalAlpha=1;piece(ell(x,925,40*ss(.6,1,k),6*ss(.6,1,k)),'rgba(24,63,57,.2)',{stroke:false,sh:0});drawLetter(x,y,rot,1.3);g.restore();
}
function title(t){
 const a=ss(39.4,40.6,t);if(a<=0)return;
 g.save();g.setTransform(RES/W,0,0,RES/W,0,0);g.globalAlpha=a;g.translate(500,150+(1-a)*-30);g.rotate(-0.025);
 piece(P('M-300-62h600v124h-600Z'),'#fffdf4',{lw:2.6,sh:1.6});
 g.fillStyle=INK;g.textAlign='center';g.textBaseline='middle';g.font='700 76px ui-rounded,"SF Pro Rounded",system-ui,sans-serif';g.fillText('After the Storm',0,-8);
 g.font='600 24px system-ui,sans-serif';g.fillStyle='#397958';g.fillText('FIRST MORNING',0,40);
 g.restore();
}

// ---------- one frame ----------
function paint(t){
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,RES,RES);g.setTransform(RES/W,0,0,RES/W,0,0);
 const cam=camera(t);
 g.save();g.translate(500,500);g.scale(cam.z,cam.z);g.translate(-cam.cx,-cam.cy);
 sky(t);clouds(t);bolt(t);hills(t);ground(t);
 // the bird's fence perch sits in front of the hedge; the drop lands on Dot
 BACKFLOWERS.forEach((f,i)=>flower(f,i+20,t,false));
 const sfl=sunflower(t);
 potBody();potInside(t);
 const c=cast(t);
 const pipIn=inPot(t,[[6.15,9.45],[12.55,32.9]]),dotIn=inPot(t,[[6.6,33.2]]),snIn=inPot(t,[[12.95,34.3]]);
 // inside the pot, back to front
 if(pipIn)drawPip(c.pip,c.huddle>0.02?'back':'all');
 if(dotIn)drawDot(c.dot);
 if(pipIn&&c.huddle>0.02)drawPip(c.pip,'front');
 if(snIn)drawSnail(c.sn);
 if(c.onHead&&pipIn)drawBird(c.bd);
 potRim();
 // outside, sorted by depth
 const out=[];
 if(!pipIn)out.push([c.pip.y,()=>drawPip(c.pip)]);
 if(!dotIn)out.push([c.dot.y,()=>drawDot(c.dot)]);
 if(!snIn&&!c.carrying)out.push([c.sn.y,()=>drawSnail(c.sn)]);
 out.sort((a,b)=>a[0]-b[0]).forEach(([,f])=>f());
 if(c.carrying)drawSnail(c.sn);
 if(!(c.onHead&&pipIn))drawBird(c.bd);
 // the first raindrop, right on Dot
 if(t>0.6&&t<1.5){const k=(t-0.6)/0.9;piece(ell(c.dot.x+2,lerp(260,c.dot.y-150,k*k),5,8),'#d7e6f0',{lw:1.5,sh:0})}
 if(t>1.5&&t<1.9){const k=(t-1.5)/0.4;for(let i=0;i<5;i++){const a=-Math.PI*(0.15+i*0.175);piece(circ(c.dot.x+Math.cos(a)*k*34,c.dot.y-150+Math.sin(a)*k*30+k*k*20,3.5*(1-k)+0.5),'#d7e6f0',{lw:1,sh:0})}}
 FRONTFLOWERS.forEach((f,i)=>flower(f,i,t,true));
 flyers(t);rain(t);tags(t);letter(t);
 g.restore();
 title(t);
 const sx=((805-cam.cx)*cam.z+500)/W,sy=((lerp(330,175,sunAmt(t))-cam.cy)*cam.z+500)/W;
 return {storm:storm(t),flash:flash(t),sun:sunAmt(t),rain:rainAmt(t),sunPos:[sx,1-sy]};
}

// ---------- WebGL2 light and paper ----------
const cv=root.querySelector('canvas');
const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});
let present;
if(gl){
 const vs=`#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;
 const fs=`#version 300 es
precision highp float;
uniform sampler2D tex;uniform float T,storm,flash,sun,rain;uniform vec2 sunPos;
in vec2 uv;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
 vec2 q=uv,off=vec2(0);
 // a few raindrops on the lens at the height of the storm
 if(rain>.5){vec2 gp=uv*6.;vec2 id=floor(gp);vec2 f=fract(gp)-.5;float r=h(id);
  float life=fract(T*.18+r);vec2 c=vec2(h(id+3.)-.5,h(id+7.)-.5)*.5;float rad=.16*step(.8,r)*smoothstep(0.,.08,life)*(1.-smoothstep(.75,1.,life))*smoothstep(.5,.9,rain);
  float d=length(f-c);float m=rad>.001?1.-smoothstep(rad*.55,rad,d):0.;off=-(f-c)*m*.12;}
 vec3 col=texture(tex,q+off).rgb;
 // paper: soft blotches plus long fibres
 float gr=n(uv*180.)*.45+n(uv*520.)*.3+n(vec2(uv.x*60.,uv.y*700.)+3.)*.25;
 col*=.94+.09*gr;
 // storm light
 float l=dot(col,vec3(.3,.59,.11));
 col=mix(col,mix(col,vec3(l),.3)*vec3(.62,.69,.82),storm);
 col+=flash*vec3(.5,.56,.72)*(.45+.55*col);
 // morning sun and rays
 vec2 d=uv-sunPos;float a=atan(d.y,d.x);
 float ray=pow(n(vec2(a*9.,T*.15)),3.)*(1.-smoothstep(0.,1.1,length(d)));
 col+=sun*vec3(1.,.86,.55)*(ray*.22+.08*(1.-smoothstep(0.,.7,length(d))));
 col*=mix(vec3(1),vec3(1.04,1.,.93),sun);
 float v=length(uv-.5);col*=1.-(.16+.22*storm)*smoothstep(.3,.85,v);
 o=vec4(col,1);
}`;
 const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
 const prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,vs));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(prog);gl.useProgram(prog);
 const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 const U=k=>gl.getUniformLocation(prog,k);
 present=(t,u)=>{gl.viewport(0,0,RES,RES);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,off);
  gl.uniform1f(U('T'),t);gl.uniform1f(U('storm'),u.storm);gl.uniform1f(U('flash'),u.flash);gl.uniform1f(U('sun'),u.sun);gl.uniform1f(U('rain'),u.rain);gl.uniform2f(U('sunPos'),u.sunPos[0],u.sunPos[1]);
  gl.drawArrays(gl.TRIANGLES,0,3)};
}else{
 const c2=cv.getContext('2d');present=()=>{c2.drawImage(off,0,0)};
}
function draw(t){present(t,paint(t))}

// ---------- sound, all synthesized ----------
function buildAudio(ac,out,t0){
 const sr=ac.sampleRate;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
 const white=ac.createBuffer(1,sr*2,sr);{const d=white.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=rnd()*2-1}
 const brown=ac.createBuffer(1,sr*4,sr);{const d=brown.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=(l+0.02*(rnd()*2-1))/1.02;d[i]=l*3.5}}
 const src=(b,loop=true)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=loop;return s};
 const filt=(type,f,q=0.7)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b};
 const gain=v=>{const x=ac.createGain();x.gain.value=v;return x};
 const at=x=>t0+x,N=m=>440*Math.pow(2,(m-69)/12);
 const master=gain(0.85),comp=ac.createDynamicsCompressor();master.connect(comp).connect(out);
 master.gain.setValueAtTime(0.85,at(44.5));master.gain.linearRampToValueAtTime(0,at(D));
 // rain and wind follow the same curves the picture uses
 const rn=src(white),rhp=filt('highpass',500),rlp=filt('lowpass',8000),rg=gain(0);rn.connect(rhp).connect(rlp).connect(rg).connect(master);
 const wn=src(brown),wbp=filt('bandpass',400,0.6),wg=gain(0);wn.connect(wbp).connect(wg).connect(master);
 rg.gain.setValueAtTime(0,at(0));wg.gain.setValueAtTime(0,at(0));rlp.frequency.setValueAtTime(8000,at(0));wbp.frequency.setValueAtTime(400,at(0));
 for(let t=0.25;t<=D;t+=0.25){const ins=ss(12.5,15,t)*(1-ss(29.5,33,t));
  rg.gain.linearRampToValueAtTime(0.3*rainAmt(t)*(1-0.35*ins),at(t));rlp.frequency.linearRampToValueAtTime(lerp(8000,1500,ins),at(t));
  wg.gain.linearRampToValueAtTime(0.9*windAmt(t)*(0.6+0.4*Math.sin(t*1.7))*(1-0.45*ins),at(t));wbp.frequency.linearRampToValueAtTime(220+480*gust(t),at(t))}
 rn.start(at(0));wn.start(at(0));rn.stop(at(D));wn.stop(at(D));
 // thunder, each one farther away
 FLASHES.forEach(([,th],i)=>{const near=[1,.7,.45][i];
  const s=src(brown),lp=filt('lowpass',[320,220,170][i]),gn=gain(0);s.connect(lp).connect(gn).connect(master);
  gn.gain.setValueAtTime(0,at(th));gn.gain.linearRampToValueAtTime(2.2*near,at(th+0.07));let tt=th+0.07;
  for(let k=0;k<6;k++){tt+=0.22+rnd()*0.35;gn.gain.linearRampToValueAtTime((0.5+rnd()*0.9)*near*(1-k/7)*1.6,at(tt))}
  gn.gain.linearRampToValueAtTime(0,at(tt+1.3));s.start(at(th));s.stop(at(tt+1.5));
  if(i===0){const c=src(white,false),hp=filt('highpass',1200),cg=gain(0);c.connect(hp).connect(cg).connect(master);cg.gain.setValueAtTime(0.5,at(th));cg.gain.exponentialRampToValueAtTime(0.001,at(th+0.35));c.start(at(th));c.stop(at(th+0.4))}
 });
 const bell=(time,f,v=0.12,dec=1.6)=>{for(const[m,a]of[[1,1],[2.01,.32],[3.9,.1]]){const o=ac.createOscillator();o.frequency.value=f*m;const e=gain(0);o.connect(e).connect(master);
  e.gain.setValueAtTime(0,at(time));e.gain.linearRampToValueAtTime(v*a,at(time+0.008));e.gain.exponentialRampToValueAtTime(0.0001,at(time+dec/m));o.start(at(time));o.stop(at(time+dec/m+0.05))}};
 const pad=(notes,a,b,v,type='sine',lpF=900)=>{const lp=filt('lowpass',lpF),e=gain(0);lp.connect(e).connect(master);
  e.gain.setValueAtTime(0,at(a));e.gain.linearRampToValueAtTime(v,at(a+2));e.gain.setValueAtTime(v,at(b-2));e.gain.linearRampToValueAtTime(0,at(b));
  notes.forEach((m,i)=>{const o=ac.createOscillator();o.type=type;o.frequency.value=N(m);o.detune.value=(i%2?6:-6);o.connect(lp);o.start(at(a));o.stop(at(b+0.1))})};
 // a happy start, cut off by one raindrop
 [[0.25,72],[0.6,76],[0.95,79],[1.3,81]].forEach(([t,m])=>bell(t,N(m),0.1,1.2));
 {const o=ac.createOscillator(),e=gain(0);o.frequency.setValueAtTime(480,at(1.5));o.frequency.exponentialRampToValueAtTime(1350,at(1.6));o.connect(e).connect(master);
  e.gain.setValueAtTime(0.25,at(1.5));e.gain.exponentialRampToValueAtTime(0.001,at(1.75));o.start(at(1.5));o.stop(at(1.8))}
 pad([45,52],3,14,0.05,'triangle',500);
 pad([48,55,64],13.5,31,0.03);
 [[15.4,67],[16.2,64],[17,60]].forEach(([t,m])=>bell(t,N(m),0.05,1.8));
 COUNTS.forEach(([t])=>bell(t,N(88),0.07,0.6));
 // rain ticking on the pot
 for(let t=13.2;t<29.5;t+=0.16+rnd()*0.42)if(rainAmt(t)>0.3)bell(t,1700+rnd()*1700,0.025,0.14);
 // the sun comes back
 [[31.6,72],[32,76],[32.4,79],[32.8,84],[34.6,84],[34.9,86],[35.2,88],[36.4,86],[36.8,84],[37.2,81],[37.6,79],[40.6,91],[41.5,88],[42.4,84]].forEach(([t,m])=>bell(t,N(m),0.09,1.5));
 [72,76,79,84].forEach(m=>bell(39.5,N(m),0.08,4.5));
 pad([48,55,64,67],38.8,D,0.035);
 for(let t=35.8;t<39.2;t+=0.12+rnd()*0.3){const o=ac.createOscillator(),e=gain(0),f=2600+rnd()*900;o.frequency.setValueAtTime(f,at(t));o.frequency.exponentialRampToValueAtTime(f*1.5,at(t+0.07));o.connect(e).connect(master);
  e.gain.setValueAtTime(0.05,at(t));e.gain.exponentialRampToValueAtTime(0.001,at(t+0.09));o.start(at(t));o.stop(at(t+0.1))}
 {const s=src(white),bp=filt('bandpass',3000,1.2),e=gain(0);s.connect(bp).connect(e).connect(master);e.gain.setValueAtTime(0,at(35.3));
  for(let t=35.4;t<38.8;t+=0.18)e.gain.linearRampToValueAtTime(0.03+0.04*Math.abs(Math.sin(t*9)),at(t));e.gain.linearRampToValueAtTime(0,at(38.9));s.start(at(35.3));s.stop(at(39))}
 bell(38.8,N(60),0.06,0.4);
}
function wav(buf){const ch=buf.numberOfChannels,len=buf.length*ch*2+44,ab=new ArrayBuffer(len),v=new DataView(ab);let p=0;
 const s=x=>{for(const c of x)v.setUint8(p++,c.charCodeAt(0))},u32=x=>{v.setUint32(p,x,true);p+=4},u16=x=>{v.setUint16(p,x,true);p+=2};
 s('RIFF');u32(len-8);s('WAVEfmt ');u32(16);u16(1);u16(ch);u32(buf.sampleRate);u32(buf.sampleRate*ch*2);u16(ch*2);u16(16);s('data');u32(len-44);
 const data=[...Array(ch)].map((_,i)=>buf.getChannelData(i));for(let i=0;i<buf.length;i++)for(let c=0;c<ch;c++){v.setInt16(p,clamp(data[c][i],-1,1)*32767,true);p+=2}
 return new Blob([ab],{type:'audio/wav'})}

// ---------- playback ----------
const world = root !== document;
const control = key => world ? root.querySelector('[data-storm="' + key + '"]') : document.getElementById(key);
const startBtn=control('start'),toggle=control('toggle'),prog=control('prog'),timeEl=control('time'),soundButton=control('sound');
let ac=null,playing=false,clock0=0,heldAt=0,frameRequest=null;
let soundEnabled=false,audioSource=null,audioRequest=0,scorePromise=null;
const fmt=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
// Picture time never depends on creating, rendering or resuming an audio context.
const now=()=>playing?(performance.now()-clock0)/1000:heldAt;
function stopAudio(){audioRequest++;if(audioSource){try{audioSource.stop();audioSource.disconnect();}catch{}audioSource=null;}}
function updateSound(){if(soundButton.disabled)return;soundButton.textContent=soundEnabled?'Turn sound off':'Turn sound on';}
function scoreBuffer(){
 if(!scorePromise){
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Offline)throw new Error('Offline audio unavailable');
  const offline=new Offline(2,Math.ceil(48000*D),48000);
  buildAudio(offline,offline.destination,0);
  scorePromise=offline.startRendering();
 }
 return scorePromise;
}
function joinAudio(){
 const request=++audioRequest;
 // Request media playback on supported WebKit before starting sound. Silent film autoplay never calls this.
 try{if(window.navigator?.audioSession)window.navigator.audioSession.type='playback';}catch{}
 try{
  const AC=window.AudioContext||window.webkitAudioContext;
  ac||=new AC();const context=ac;
  // Resume within the tap, then seek the rendered score when it is ready.
  const resumed=context.resume(),buffer=scoreBuffer();
  Promise.all([resumed,buffer]).then(([,score])=>{
   if(request!==audioRequest||!soundEnabled||!playing||context!==ac)return;
   const offset=Math.max(0,now());if(offset>=D)return;
   const source=context.createBufferSource();source.buffer=score;source.connect(context.destination);
   source.start(context.currentTime,offset);audioSource=source;
  }).catch(()=>audioUnavailable(request));
 }catch{audioUnavailable(request);}
}
function audioUnavailable(request){
 if(request!==audioRequest)return;
 stopAudio();soundEnabled=false;updateSound();soundButton.textContent='Sound unavailable';soundButton.disabled=true;
}
function tick(){
 frameRequest=null;if(!playing)return;let t=now();
 if(t>=D){t=D;heldAt=D;playing=false;stopAudio();toggle.textContent='Replay';if(embedded)parent.postMessage('garden-film-finished',location.origin);}
 draw(Math.max(0,t));
 onFrame?.(t);
 prog.style.width=(clamp(t/D)*100)+'%';timeEl.textContent=`${fmt(Math.max(0,t))} / ${fmt(D)}`;
 if(playing)frameRequest=requestAnimationFrame(tick);
}
function start(sound=true){
 if(frameRequest!==null)cancelAnimationFrame(frameRequest);stopAudio();
 heldAt=0;clock0=performance.now();playing=true;soundEnabled=sound;updateSound();
 if(startBtn)startBtn.hidden=true;
 soundButton.hidden=false;toggle.disabled=false;toggle.textContent='Pause';
 if(soundEnabled)joinAudio();frameRequest=requestAnimationFrame(tick);
}
startBtn?.addEventListener('click',()=>start(true));
toggle.addEventListener('click',()=>{
 if(toggle.textContent==='Replay')return start(soundEnabled);
 if(playing){heldAt=now();playing=false;if(frameRequest!==null)cancelAnimationFrame(frameRequest);stopAudio();toggle.textContent='Play';}
 else{clock0=performance.now()-heldAt*1000;playing=true;toggle.textContent='Pause';if(soundEnabled)joinAudio();frameRequest=requestAnimationFrame(tick);}
});
cv.addEventListener('click',()=>{if(!toggle.disabled)toggle.click();});
if(!world)addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();startBtn.hidden?toggle.click():start();}});
function freeze(){heldAt=Math.min(D,now());playing=false;stopAudio();if(frameRequest!==null)cancelAnimationFrame(frameRequest);frameRequest=null;toggle.textContent=heldAt>=D?'Replay':'Play';const context=ac;ac=null;if(context)context.close().catch(()=>{});}
if(!world)addEventListener('pagehide',freeze);
const params=new URLSearchParams(location.search),embedded=!world&&params.get('embedded')==='1';
if(embedded){document.documentElement.classList.add('embedded-film');document.querySelector('.back').hidden=true;}
soundButton.onclick=()=>{stopAudio();soundEnabled=!soundEnabled;updateSound();if(soundEnabled&&playing)joinAudio();};
if(world)start(false);
else if(params.get('autoplay')==='1'){
 soundButton.hidden=false;
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)start(false);
 else draw(15.2);
}else draw(15.2);

// For recording: only the standalone player exposes controls for stepping the clock.
if(world)return () => {
 freeze();
 gl?.getExtension('WEBGL_lose_context')?.loseContext();
};
window.film={duration:D,draw,canvas:cv,async audioWav(rate=48000){const oac=new OfflineAudioContext(2,Math.ceil(rate*D),rate);buildAudio(oac,oac.destination,0);return wav(await oac.startRendering())}};
}
