// Original gouache garden pages. The rail, birds, book and Dot are a separate
// foreground; this painter keeps their middle band pale and quiet.
const TAU = Math.PI * 2;
const palettes = {
  spring: {sky: ['#dbe8dc','#d6e8dc','#f0d5b9'], wall: '#e7dfbd', soil: '#bdaf87', leaf: '#7f9e67', deep: '#527d60', flower: '#eac1be'},
  summer: {sky: ['#d8e7db','#c8e0db','#ecd1a9'], wall: '#e8dfb8', soil: '#b1ad7a', leaf: '#6f9662', deep: '#426e55', flower: '#eee3be'},
  autumn: {sky: ['#dfe1cc','#e5e1c4','#ebc3a0'], wall: '#e8d7b5', soil: '#c3a176', leaf: '#bd8b52', deep: '#8c6946', flower: '#d6ad69'},
  winter: {sky: ['#d8e3e5','#e6eded','#e2d3c7'], wall: '#e4e2d0', soil: '#d5dcd0', leaf: '#829b8a', deep: '#5f7d76', flower: '#eaf0df'},
};

export function paintGarden(c, v = {}, t = 1) {
  const season=palettes[v.season]?v.season:'spring',p=palettes[season];
  const time=[0,1,2].includes(v.time)?v.time:0;
  t=Math.max(0,Math.min(1,Number(t)||0));
  const moving=Math.sin(Math.PI*t),wind=Math.sin(t*TAU*1.15)*(1-t);
  const winter=season==='winter',autumn=season==='autumn';
  const ink='#777452';
  c.save();c.clearRect(0,0,840,480);c.lineCap=c.lineJoin='round';
  function path(d,fill,stroke=null,width=1) {
    const a=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(a);}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(a);}
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1,angle=0) {
    c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
  }
  function wash(x,y,w,h,a,b) {
    const g=c.createLinearGradient(x,y,x+w*.3,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(x,y,w,h);
  }
  function glow(x,y,r,tone) {
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,tone);g.addColorStop(1,tone.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function leaf(x,y,s,angle,tone=p.leaf) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
    path('M0 0Q-20-4-27-28Q-6-28 0 0Z',tone,p.deep,.8);
    path('M-2-3-22-23m9 10-1-9m-3 6-7-1',null,'#e3d5a867',.8);c.restore();
  }
  function blossom(x,y,s=1,tone=p.flower) {
    c.save();c.translate(x,y);c.scale(s,s);
    for(let i=0;i<5;i++)oval(Math.cos(i*TAU/5)*5,Math.sin(i*TAU/5)*5,4.8,3.8,tone,'#ae877433',.6,i*TAU/5);
    oval(0,0,2.2,2.2,'#d8b46b');oval(-.6,-.6,.8,.8,'#fff1c6');c.restore();
  }
  // One stable skyline and little arched garden door recur on every page.
  wash(0,0,840,480,p.sky[time],winter?'#f5efdf':'#f8eac8');
  glow(time===0?163:time===1?444:685,time===1?15:73,time===1?254:185,time===2?'#ffdfb77d':'#fff9d895');
  if(time!==1)oval(time===0?164:685,69,24,24,time===2?'#f5d39e':'#fff6d1');
  path('M-30 113Q60 64 155 106T335 95Q435 55 533 104T721 94Q785 70 870 115V185H-30Z',winter?'#bdccc3':'#b4c6a5');
  path('M-20 137Q122 91 244 129T481 120T720 125L860 106V193H-20Z',winter?'#d0dbd0':'#c7cfab');
  function roof(x,y,w,tone,high=35) {
    path(`M${x} ${y}h${w}v45h-${w}Z`,winter?'#dce1d0':'#ddcfaa','#a6967160',1);
    path(`M${x-8} ${y+3}l${w*.54} -${high} ${w*.54} ${high}Z`,tone,'#8c7c6255',1);
    for(let j=0;j<3;j++)path(`M${x+4+j*9} ${y-4-j*8}h${w-8-j*18}`,null,'#e2d6b366',.8);
    path(`M${x+w*.73} ${y-high*.48}v-${high*.8}h10v${high*.96}`,'#b8a183','#8d7a6255',1);
    for(const xx of [x+w*.24,x+w*.65])path(`M${xx} ${y+14}h13v18h-13Z`,'#a1b6a4','#b2a782',1);
    if(winter)path(`M${x-8} ${y+2}l${w*.54} -${high} ${w*.54} ${high}`,null,'#f4f2df',5);
  }
  roof(290,104,94,'#a5afa0',29);roof(475,111,121,'#b89e89',39);roof(608,96,83,'#c6b092',30);
  // The warm ochre cap and circular inset make the wall a recognizable place.
  path('M0 165Q182 154 366 161T840 150V358H0Z',p.wall);
  path('M0 158Q188 147 371 155T840 144L840 160Q588 170 372 168T0 171Z',winter?'#c4cbb7':'#b7aa80');
  path('M0 157Q182 147 372 154T840 144',null,winter?'#f5f2df':'#efe3ba',3);
  // Quiet, broad masonry. No dark seam passes through a sparrow silhouette.
  for(let j=0;j<3;j++) {
    const yy=188+j*47;
    path(`M0 ${yy}Q263 ${yy-5} 459 ${yy-1}T840 ${yy-7}`,null,'#b0a58018',1);
    for(let i=0;i<7;i++){const xx=(i*137+(j%2)*66)%840;path(`M${xx} ${yy+2}v38`,null,'#b5aa8a16',.8);}
  }
  c.save();c.translate(800,178);
  path('M-28 62V-22Q-28-56 0-56Q28-56 28-22V62Z','#c2cbb6','#a4ae9260',2);
  path('M-35 62V-23Q-35-65 0-65Q35-65 35-23V62',null,'#d4c9a9',10);
  path('M-32-24Q-32-60 0-60Q32-60 32-24',null,winter?'#f2f1df':'#eee1bc',3);
  for(let i=-1;i<=1;i++)path(`M${i*14} -23v82`,null,'#a4b19a55',1);
  oval(14,18,3,3,'#b6a06a','#9b8c62',.8);c.restore();
  oval(421,137,12,12,'#c6ba91','#b3a67a',1.2);oval(421,137,7,7,'#d9cfac');
  path('M421 132v10m-5-5h10',null,'#b5a97c',1.1);
  if(winter)path('M409 128q12-6 24 0',null,'#f7f3df',4);
  // Drier pale paths reserve the whole lower-left corner for Dot and her book.
  path('M0 338Q166 316 316 349T620 344Q732 329 840 348V480H0Z',winter?'#dce1d3':p.soil);
  path('M0 391Q210 323 399 371Q504 403 640 480H0Z',winter?'#edf0e3':'#e0d1a8');
  if(time===0) {
    path('M0 341Q212 318 399 355T840 345',null,winter?'#f8f8e9':'#e9e6bb',2);
    glow(71,334,240,'#f5f5de3f');
  }
  if(time===2) {
    path('M840 327 729 480H541L733 331Z',winter?'#889ca229':'#927c5030');
    glow(737,280,240,'#ffd99a33');
  }
  // Painterly shade/branchwork stays above the notes and birds.
  if(!winter) {
    path('M854-12Q769 9 748 55Q703 85 625 87',null,autumn?'#9d7952':'#8a8f62',8);
    path('M750 53Q740 17 704 3M710 74Q666 38 628 42M783 24Q812 49 824 89',null,autumn?'#9d7952':'#8a8f62',3);
    for(let i=0;i<19;i++) {
      const x=624+(i*43%207),y=13+(i*29%99);
      if(season==='spring') {leaf(x,y,.37,-.7+i*.31,'#b0b97b');blossom(x+10,y+7,.85+(i%3)*.16,i%2?'#f4d6cc':'#fff0d9');}
      else leaf(x,y,.8+(i%3)*.22,-.9+i*.43,autumn?['#bf8650','#d4ab63','#a9774b'][i%3]:['#799466','#a7b37b','#678662'][i%3]);
    }
  } else {
    path('M852-8Q783 22 760 69Q708 85 654 94M760 68Q747 30 708 7',null,'#9c9c86',5);
    path('M850-12Q783 18 761 64Q709 81 656 90',null,'#f7f5e5',4);
    for(let i=0;i<9;i++)leaf(758+i*9,23+(i%3)*14,.52,-.4+i*.4,'#a1afa0');
  }
  // A close painted bough frames the page; every leaf remains above the rail.
  path('M-12 10Q35 35 105 44Q133 46 159 61',null,winter?'#a3a793':'#8d8763',5);
  path('M42 32Q55 5 88-8M91 43Q98 18 129 11',null,winter?'#a3a793':'#8d8763',2.5);
  if(winter) {
    path('M-10 6Q35 31 104 40Q133 42 157 57',null,'#f8f6e8',4);
    for(let i=0;i<5;i++)leaf(16+i*26,19+(i%2)*10,.45,.1+i*.7,'#a4b3a0');
  } else for(let i=0;i<15;i++) {
    const x=8+(i*43%150),y=12+(i*23%62);
    leaf(x,y,season==='summer'?1.15:.66,-.7+i*.53,autumn?['#bc8c53','#d1ae69','#a47d50'][i%3]:season==='summer'?['#789663','#a7b37a','#8ca46d'][i%3]:'#a9b87c');
    if(season==='spring')blossom(x+4,y+2,.8+(i%3)*.24,i%2?'#f7d7cf':'#fff0d8');
  }
  // The four bed appearances share their outlines, changing plants, not paths.
  path('M624 480Q674 392 840 374V480Z',winter?'#b6c8b4':'#8d9e6b');
  path('M644 480Q699 409 840 394',null,winter?'#f5f4e4':'#c8bd86',10);
  path('M652 479Q714 419 840 405',null,winter?'#c8d5c4':'#6e8257',1.5);
  function bean(x,y,s=1,phase=0) {
    c.save();c.translate(x,y);c.scale(s,s);
    const sway=wind*(4+phase);
    path(`M0 0Q${-13+sway} -48 ${8+sway} -109`,null,p.deep,2.1);
    for(let i=0;i<5;i++) {
      const yy=-16-i*18,xx=(i%2?1:-1)*8+sway*(i/5);
      leaf(xx,yy,.62+i*.05,i%2?1.9:-.6,autumn?'#bba36a':p.leaf);
      if(!autumn)leaf(xx+8,yy-9,.5,i%2?.7:2.1,season==='spring'?'#acba7c':'#a5b87a');
      if(season==='spring'||season==='summer') {
        if(i%2)blossom(xx+12,yy-4,.6,season==='spring'?'#f0d4d1':'#f6e9ca');
        path(`M${xx} ${yy-9}q20-22 20-7q-6 8-11 0`,null,'#8da56b',1);
      } else {
        c.save();c.translate(xx+10,yy+1);c.rotate(.25+wind*.09);
        path('M0 0Q17 6 5 27Q1 23 0 0Z','#c5a06b','#92714a',1);
        path('M4 6q5 9 0 17',null,'#e3c591',.8);c.restore();
      }
    }c.restore();
  }
  if(!winter) {
    for(const [x,y,s,phase]of[[817,459,1.65,0],[751,463,1.02,2],[689,476,.78,4]])bean(x,y,s,phase);
    // Trellis poles read as garden equipment, distinct from the broad bird rail.
    path('M766 470 787 255 832 468M776 359h42M782 307h27',null,'#aaa078',3);
    for(let i=0;i<7;i++)leaf(818-(i%3)*32,465-i*3,.9,-1.6+i*.45,autumn?['#a27849','#c69552','#d4ae68'][i%3]:p.deep);
  } else {
    for(const [x,y,s]of[[702,457,1.1],[763,442,1.45],[820,457,1.1]]) {
      for(let i=0;i<7;i++)leaf(x,y,s,-2.3+i*.37,i%2?'#91aa97':'#6e8d83');
      path(`M${x-26*s} ${y-19*s}q${24*s} -15 ${48*s} -2`,null,'#eef2df',4);
      oval(x,y,6,3,'#b7cbb5');
    }
    c.save();c.translate(29,0);
    path('M785 371v-66q0-11 11-11',null,'#8b8c77',3);
    const lamp=c.createLinearGradient(774,329,801,365);lamp.addColorStop(0,'#f7d895');lamp.addColorStop(1,'#eab66c');
    glow(789,348,time===2?72:44,time===2?'#ffe0a079':'#ffe9b540');
    path('M777 333h25l3 31h-32Z',lamp,'#8d7957',1.5);
    path('M773 333l8-7h18l7 7ZM772 364h35v5h-35Z','#a79e7c','#8d7957',1);
    path('M789 326v-8a5 5 0 0 1 10 0v8',null,'#8d7957',1.5);
    path('M787 359q-5-7 2-16q7 11 2 16Z','#fff4ca');
    path('M773 330q17-6 32 0',null,'#faf6e5',3);
    c.restore();
    // Evergreen tip bends, giving the frosted garden one living motion.
    for(let i=0;i<6;i++)leaf(746+wind*i*.4,378-i*8,.55,-.7+i*.26,'#849e8c');
  }
  // Dew, drifting leaf or one petal is an observation detail, not another animal.
  if(time===0&&!winter)for(const [x,y]of[[702,432],[744,392],[791,419],[819,352]]) {
    oval(x,y,2.2,3,'#e9f2dba8','#b4cfbd',.5);oval(x-.6,y-1,.7,.8,'#fffbe8');
  }
  if(season==='spring') {
    c.save();c.translate(804-11*wind,165+moving*48);c.rotate(.6+wind);oval(0,0,5,2.4,'#f3c7bf');c.restore();
  } else if(autumn)leaf(799+wind*12,208+moving*53,.65,1.7+wind,'#c29a58');
  if(winter)for(let i=0;i<7;i++)oval(665+i*27,468-(i%3)*7,10,2.5,'#eff1df');
  // Sparse dry-brush flecks make this paint, while leaving the bird band clear.
  for(let i=0;i<150;i++) {
    const x=i*137%840,y=i*79%145;
    c.fillStyle=i%2?'#fff5d11a':'#748c6510';c.fillRect(x,y,3+i%4,.7);
  }
  c.restore();
}
