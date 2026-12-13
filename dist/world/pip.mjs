// Original articulated Pip. The caller owns words, sound, controls and time.
const TAU=Math.PI*2,ink='#68472f';
const clamp=n=>Math.max(0,Math.min(1,n));
const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
export function paintLeak(c,v,t){
 t=clamp(Number(t)||0);
 const sneeze=v.event==='sneeze',caught=v.event==='catch',lean=sneeze?ease(t/.38):caught?.15*ease(t/.5):0;
 const shut=sneeze?ease((t-.54)/.18):0,pulse=Math.sin(t*Math.PI*4)*(1-t),splash=caught?ease((t-.51)/.25):0;
 c.save();c.clearRect(0,0,640,285);c.lineCap=c.lineJoin='round';
 function path(d,fill,stroke=ink,w=1.5){const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p);}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}}
 function oval(x,y,rx,ry,fill,stroke=null,w=1.2,a=0){c.beginPath();c.ellipse(x,y,rx,ry,a,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
 function wash(x,y,u,z,a,b){const g=c.createLinearGradient(x,y,u,z);g.addColorStop(0,a);g.addColorStop(1,b);return g;}
 function at(x,y,s,a,draw){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);draw();c.restore();}
 function glow(x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
 function drop(x,y,s=1,a=0){at(x,y,s,a,()=>{path('M0-12Q-2-4-6 2Q-10 13 0 15Q11 13 7 4Q3-3 0-12Z',wash(-7,-5,7,13,'#d9eee2','#7eb5b4'),'#72a4a2',1);path('M-2-1q-5 9-1 11',null,'#fff8df',2);oval(3,8,1.2,1.6,'#fffbe5');});}
 // Amber boards, warm window light, and a little cool sky through the roof.
 c.fillStyle=wash(0,0,640,285,'#d7ba8b','#bb9564');c.fillRect(0,0,640,285);
 path('M0 0H640V196Q346 175 0 203Z',wash(0,8,0,203,'#bba071','#e3ca96'),null);
 for(let i=0;i<12;i++){const x=i*59-18;path(`M${x} 22l-2 184`,null,'#92784e3b',1.2);path(`M${x+8} 31q-4 36-1 64m4 22-1 46`,null,'#fff1bc34',1);oval(x+28,163-i%4*23,2.2,4,'#9d80544d');}
 path('M58 190 59 70Q102 38 153 67L157 191Z','#a78a5d','#8d744d',2);
 path('M67 180 68 75Q105 52 145 74L149 180Z',wash(75,65,140,184,'#d4d3a0','#f8dfa1'),'#c4a471',1.2);
 glow(109,111,106,'#ffefb07d');path('M67 124 149 124M106 61 109 183',null,'#a18556',7);path('M69 121 147 121M104 66 107 179',null,'#ead09a',2);
 path('M62 183h94v9H60Z','#b99763','#8e754f',1.3);path('M61 184h92',null,'#f0d39a',1.8);
 path('M230 0 262 26 510 13 538 0Z','#b5c9bd',null);path('M264 0 292 15 344 0Z','#e8d8aa',null);
 path('M-8-2 266 7 257 25-8 20Z',wash(0,0,260,27,'#ad8051','#875f3e'),'#765936',1.6);
 path('M280 8 645-3 645 19 297 31 285 23 293 18Z',wash(290,0,620,31,'#9d764d','#b48d5c'),'#765936',1.6);
 path('M257 8 264 12 255 17 260 25 247 23M285 12l8 6-7 5',null,'#d8b780',1.6);path('M9 6 233 13M303 15 627 5',null,'#d4ae72',1.5);
 path('M18 20 56 24 65 204H48ZM571 20 592 18 601 198H582Z','#a37c50','#85673f',1.4);
 for(const[x,y]of[[31,12],[215,16],[317,23],[563,14]]){oval(x,y,2.2,2.2,'#725d3c');oval(x-.6,y-.6,.8,.8,'#d5ba82');}
 const leakX=sneeze?292:caught?455:328;
 path(`M275 22Q${leakX-28} 32 ${leakX} 27`,null,'#7ea9a270',2);path(`M${leakX} 26v6`,null,'#a7c9b5',1.7);
 glow(307,128,205,'#fff0af36');path('M71 75 144 75 334 237 179 251Z','#fff0b51a',null);
 // Curling sheets are unmarked lantern paper, visibly outside the recipe.
 path('M0 204Q331 178 640 196V285H0Z',wash(0,190,0,285,'#d7b477','#bc955c'),null);
 for(let i=0;i<9;i++){const x=i*82-19;path(`M${x} 201l-35 84`,null,'#a27c4840',1.1);path(`M${x+9} 219q15-6 27-3m-19 29 27-2`,null,'#f8d89b55',1);}
 oval(544,257,87,13,'#7d67442a');path('M494 212 604 203 625 240 503 257 484 246Z','#ba9c66','#9c8051',1.2);
 for(let i=0;i<4;i++){const y=243-i*4;path(`M493 ${y-27} 596 ${y-33} 617 ${y} 504 ${y+12} 488 ${y+4}Z`,i%2?'#e8d19b':'#efdba7','#b29a67',.85);path(`M504 ${y+9} 611 ${y-1}`,null,'#fff1c6',1);}
 path('M492 213Q541 206 573 210Q579 184 607 188Q590 205 606 231L507 245Q491 239 492 213Z',wash(525,190,559,248,'#fff0c7','#e8cd98'),'#b19a68',1.3);
 path('M573 210Q578 187 607 188Q587 203 606 231',null,'#fff7dc',2);path('M492 213Q502 213 507 245L530 242Q520 221 521 211Z','#a9bba05c',null);path('M499 225q10-5 19 2m-17 7 19-1',null,'#83a9a152',1.2);
 // Open, round bucket with softly ribbed sides and a high arched handle.
 oval(455,261,60,10,'#79644230');path('M411 196 420 252Q454 269 491 251L500 195Z',wash(410,200,500,245,'#9bb3a5','#6d948e'),'#647f70',1.6);
 for(let i=0;i<6;i++){const x=421+i*13;path(`M${x} 204l${(455-x)*.14} 45`,null,i%2?'#cad3ad70':'#597f7759',1.2);}
 path('M413 214q41 15 84-1M418 242q38 14 75-1',null,'#8eaa91',3);path('M414 213q40 13 82-1M419 241q37 12 73-1',null,'#d8d5a8',.9);
 path('M413 204Q403 133 455 135Q508 134 500 204',null,'#758776',4);path('M413 202Q407 139 455 139Q503 139 499 201',null,'#d9d3a1',1);
 oval(455,196,46,13,'#c7cfad','#658473',1.5);oval(455,196,40,9.8,'#537f79','#b6c5a0',1.1);oval(455,198,33,6.5,wash(425,193,484,203,'#9fc6b7','#6b9e97'));path('M411 195q44 17 88-1',null,'#e8dfb5',2.2);
 for(const x of[413,499]){oval(x,202,3.5,3.5,'#6b8270','#bbc69e',.9);oval(x-.5,201,.8,.8,'#ebdfb0');}
 // Body stays planted; the head leans independently and each ear pivots.
 oval(197,265,98,13,'#80633d24');
 at(181,222,1,0,()=>{
  path('M-40 20Q-103 37-107-3Q-117-33-79-50Q-84-27-59-21Q-24-12-23 11Z',wash(-102,-43,-43,35,'#d99b54','#b87039'),ink,1.7);
  path('M-91-44Q-100-34-97-22Q-84-28-83-15L-74-22-66-9-63-21Q-57-17-53-19Q-66-37-78-41Z','#f4e6bd','#bda97d',.8);
  path('M-95-30q-4 25 15 36',null,'#ecb36f',2);
  path('M-42-32Q-43-53-19-58Q8-62 28-37L40 23Q2 42-38 27Z',wash(-35,-50,28,35,'#e2a05a','#be7b3e'),ink,1.8);
  path('M-22-44Q-14-26-4-20Q9-35 20-34L24 22Q1 41-20 21L-17 7-26 0-21-8-31-17Z','#f3e5bc','#bd9b67',.9);
  path('M-31 20Q-43 28-37 41H-13Q0 34-10 25ZM15 22Q7 32 18 40H39Q53 32 39 21Z','#8d6441',ink,1.2);
  path('M-34 38h18m36-1h16',null,'#c29b62',1.3);
  path('M-37-5Q-52 13-38 22H-25Q-16 13-21 0M23-5Q40 9 30 23H19Q8 11 13 0',wash(0,-5,0,25,'#dca05a','#b7743c'),ink,1.5);
 });
 const headX=201+lean*28,headY=133-lean*8+shut*6;
 // Fur bridges the articulated neck back into the seated shoulders.
 if(lean>0){path(`M164 177Q${headX-25} ${headY+38} ${headX-18} ${headY+20}L${headX+24} ${headY+34}Q${headX+4} ${headY+65} 205 210L178 210Z`,wash(177,161,235,207,'#dba05c','#c48646'),ink,1.2);path(`M185 182Q${headX-3} ${headY+52} ${headX+18} ${headY+41}L${headX+8} ${headY+54}Q211 202 195 206Z`,'#f0e1b8',null);}
 path('M144 199q-4 8-1 14m5 4q-2 8 2 12m45-14q4 4 2 10M112 234q11 11 25 8',null,'#efc381',1.1);
 at(headX,headY,1,-.035+lean*.16-shut*.12+(sneeze?pulse*.045:0),()=>{
  at(-38,-28,1,-.13-shut*.34+(sneeze?pulse*.09:0),()=>{path('M-17 8-27-50Q-15-58 12-12L17 8Z',wash(-22,-48,9,8,'#a86d3f','#db9d57'),ink,1.7);path('M-12-3-20-40Q-9-38 6-10Z','#7d5940',null);path('M-10-7-17-31Q-6-30 1-12Z','#e1b39b',null);});
  at(36,-32,1,.15+shut*.37-(sneeze?pulse*.09:0),()=>{path('M-15 8Q-6-43 13-51Q22-46 20 10Z',wash(-10,-48,19,10,'#dca15f','#b87d41'),ink,1.7);path('M-6-6Q-1-31 12-39L11 4Z','#866047',null);path('M-1-10Q3-29 10-31L8-1Z','#dfb29b',null);});
  path('M-55-21Q-49-47-20-46Q3-53 26-42Q50-33 54-10L63 3 55 9 60 18 47 19Q30 42 1 43Q-33 42-50 25L-64 23-57 14-65 8-56 0Z',wash(-32,-48,26,40,'#e9b371','#ca8748'),ink,1.9);
  path('M-46-23Q-31-45-9-43Q4-45 15-40',null,'#f5c586',2.1);path('M-48-13l6-5m-9 12 6-3m75-20 7 4m-43-16 9 1',null,'#f2c58b',1.1);
  path('M-61 8Q-42-1-23 10Q-6 20 8 6Q20-7 43 0L57 11Q45 34 11 38Q-22 42-48 24Z','#f5e9c6','#c6a16b',.9);
  if(shut>.12){path('M-31-7q11 11 22 0M15-8q10 11 22-1',null,'#705136',3.5);path('M-5 27Q-2 12 11 22Q26 36 8 39Q0 38-5 27Z','#75533c','#765137',1.2);oval(11,32,6,4,'#d99c83');}
  else{for(const[x,y]of[[-23,-8],[24,-11]]){oval(x,y,10.5,13,'#faf0d1','#9f7d50',1);oval(x+3,y-2,5.4,8.6,'#67503b');oval(x+4,y-5,1.8,2.5,'#fffbe6');}path('M-35-25q12-7 23-1M14-28q12-8 23-1',null,'#8d623d',1.7);path('M-5 29Q5 36 16 28',null,'#8c6846',1.7);}
  path('M18 8Q35-5 52 5Q65 9 57 16Q48 26 28 19Z','#f9efce','#bc9765',.85);path('M51 3Q64 2 65 10Q61 18 55 15Q50 12 51 3Z','#66513c',ink,.8);oval(58,6,3.2,1.8,'#a4b39c');
  for(const[x,y]of[[30,13],[34,17],[39,12]])oval(x,y,.85,.85,'#9d8153');path('M25 17 11 15m16 6-16 1M43 19l12 5',null,'#b29464',.75);oval(-38,9,7,3,'#dfa47c');
  if(sneeze){c.save();c.globalAlpha=ease((t-.5)/.17);drop(54,-2,.63,-.2);path('M49 12q5 7 12 1',null,'#a5d6cb',1.8);c.restore();}
  path('M-28 36Q1 48 35 31L33 44Q10 57-20 47Z',wash(-20,32,30,55,'#6ba9bc','#3b7b9c'),'#52798a',1.2);
  path('M24 40Q38 41 43 52L30 54 24 64 15 48Z','#5f9bb2','#52798a',1.1);path('M24 42Q46 46 52 57L36 57 29 66 20 48Z','#87b8c3','#52798a',1.1);oval(20,43,6,5,'#a9d0cd','#52798a',1);path('M-22 39Q0 48 14 42',null,'#b8d8c9',1.5);
 });
 if(sneeze){c.save();c.globalAlpha=ease((t-.51)/.18);path('M310 148q14-8 24-6m-19 17q19-3 30 3',null,'#fcf1cf',2.2);drop(326,139,.22,.6);drop(340,160,.19,1.1);c.restore();}
 if(caught){c.save();c.globalAlpha=splash;path('M430 194 424 178 439 185 445 169 454 184 466 168 471 184 486 176 480 197Q456 207 430 194Z',wash(455,170,455,205,'#dceedd','#8fc0b2'),'#75a49a',1.1);path('M432 191q22 10 46 0',null,'#fff6d9',1.8);oval(455,199,24,4,null,'#e3edcd',1.3);for(const[x,y,s]of[[422,169,.2],[445,155,.22],[480,160,.22],[493,180,.18]])drop(x,y,s,(x-455)*.025);c.restore();}
 if(t<.55&&(sneeze||caught)){const p=ease(t/.55);drop(leakX,38+((sneeze?123:185)-38)*p,.7);}else if(!sneeze&&!caught)drop(leakX,74,.76);else drop(leakX,34,.33);
 for(const[x,y,r]of[[161,48,1.1],[178,65,.8],[336,71,1],[371,119,1.1],[390,88,.8],[548,74,.9]])oval(x,y,r,r,'#fff2bc80');
 c.restore();
}
