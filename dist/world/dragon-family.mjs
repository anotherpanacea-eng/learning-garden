// Four paper dragons over the flood. The lantern bearer faces right.
// The three flyers listen towards the lamp, each at its own height.
const plum = '#422643', cream = '#fff4c4', peach = '#ff927d';
const coats = {
  ember:  ['#c4f489','#60bf83','#267472','#227978','#ffb664'],
  low:    ['#ffe1fa','#c294eb','#7958a7','#653e94','#ff9996'],
  middle: ['#fff799','#ffb348','#d75f42','#b73c57','#ffde83'],
  high:   ['#c4ffff','#64d6ed','#5072bb','#37428b','#ff94bd'],
};
const clamp = x => Math.min(1, Math.max(0, x));
const {PI, sin, cos} = Math;

export function paintFamily(c, song, t, lantern = '#ffbd53') {
  function path(d, fill, stroke = plum, width = 3) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, w, h, fill, tilt = 0, line, width = 2.5) {
    c.beginPath(); c.ellipse(x, y, w, h, tilt, 0, PI * 2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
  }
  function light(x, y, r, color) {
    const wash = c.createRadialGradient(x, y, 0, x, y, r);
    wash.addColorStop(0, color);
    wash.addColorStop(1, color.slice(0,7) + '00');
    c.fillStyle = wash;
    c.fillRect(x-r, y-r, r*2, r*2);
  }
  function shade(top, bottom, ...inks) {
    const wash = c.createLinearGradient(0, top, 0, bottom);
    inks.forEach((ink, i) => wash.addColorStop(i / (inks.length-1), ink));
    return wash;
  }
  function spark(x, y, size, color = cream) {
    c.save(); c.translate(x,y); c.scale(size,size);
    path('M0-1Q.1-.1 .8 0Q.1 .1 0 1Q-.1 .1-.8 0Q-.1-.1 0-1',color,null);
    c.restore();
  }

  const {players, notes, settled, reply, beat} = song;
  const intro = !notes.length;
  const now = t * song.duration;
  const phase = intro ? t * 3 : t;
  const flying = sin(t * PI);
  const step = reply ? Math.floor(now / beat) : notes.length-1;
  const voice = notes[step];
  const pulse = reply ? sin(PI * (now % beat) / beat) : sin(PI * clamp(now / 440));
  const end = reply ? clamp((now - notes.length * beat) / 800) : 0;
  const hiccup = sin(PI * clamp((end - .06) * 2.4));

  // Rain travels downwind, then breaks into ellipses over the shallows.
  const weather = intro ? 1-t : .25*flying;
  if (weather > 0) {
    c.save();
    c.globalAlpha = weather;
    c.fillStyle = '#1724474a'; c.fillRect(0,0,720,460);
    for (let i=0; i<85; ++i) {
      const d = (i*.379 + phase*(.57 + i%4*.12)) % 1;
      const y = 270 + i*53%185, x = 13 + i*163%704;
      if (d < .84) {
        const r = x + 158*(.84-d), h = (y+45)*d/.84-45;
        path('M'+r+' '+h+'l-7 16',null,'#d5f6ff82',1+i%3*.45);
      } else if (x > 245 || y < 380) {
        const f = (d-.84)/.16;
        c.globalAlpha = weather * (1-f);
        oval(x, y, 18*f, 5*f, null, 0, '#bfe9ff', 2);
        c.globalAlpha = weather;
      }
    }
    c.restore();
  }
  for (let i=0; i<8; ++i) {
    const x = 76 + 22*sin(i*2.4+phase*.6);
    oval(x, 269+i*8, 4+9*(1+cos(phase*2+i)), 1.3, '#ffda95ae');
  }

  function cousin(name, scale, offset) {
    const {x, y} = players[name];
    const [pale, colour, shadeInk, wing, lining] = coats[name];
    const ember = name === 'ember';
    const relieved = ember || settled.has(name);
    const hum = (name === voice || (ember && reply && voice)) ? pulse : 0;
    const jump = ember ? hiccup : 0;
    const flap = sin(phase*PI*2+offset) * flying;
    const lift = 7*flap + 13*hum;
    const left = ember ? x : x + (intro ? 19*(1-t)**2 : 0);
    const top = ember ? y - 12*jump : y - lift;
    if (relieved) light(left,top+6,104*scale,'#ffd67175');
    if (ember) oval(x-4,405,78,11,'#28283a8a');
    else {
      const water = name === 'low' ? 400 : name === 'middle' ? 348 : 287;
      for (let i=0; i<4; ++i) {
        const w = (45-9*i)*scale - lift*.2;
        oval(x+cos(i*3+phase*3)*9, water+i*6, w, 2, i%2 ? pale+'70' : colour+'88');
      }
    }
    c.save();
    c.translate(left,top);
    c.scale(ember ? scale : -scale,scale);
    const skin = shade(-25,60,pale,colour,shadeInk);
    // Sweeping tail, far wing, nearer scalloped wing with hinged spars.
    c.save(); c.translate(-19,35); c.rotate(-.1*flap-.15*hum);
    path('M8 1C-21 14-50 29-64 2Q-65 32-29 29Q4 27 13 14',skin);
    path('M-62 11Q-81 5-65-13Q-46 0-62 11Z',lining);
    path('M-43 19Q-24 24-10 16',null,cream,2);
    c.restore();
    function spread(far) {
      c.save();
      c.translate(far ? 19 : -17, 16);
      if (far) c.scale(-.75,.9);
      if (ember) c.scale(.78,.8);
      c.rotate(.18 + .36*flap + .32*hum - (ember ? .39 : 0));
      path('M4 0Q-33-64-83-45Q-63-26-76 9Q-61-3-47 16Q-31 3-22 20Q-5 14 4 0Z',
        shade(-48,16,wing,lining),plum,3.5);
      path('M-74-41Q-46-30-47 14M-74-41Q-39-36-22 18M-72-45Q-28-49 0 3',null,wing,4);
      path('M-78-45Q-57-52-36-40',null,cream,2.8);
      oval(-79,-46,4,4,pale,0,plum,2);
      c.restore();
    }
    spread(true);
    spread(false);

    // Pearl belly, folded hind legs and two small forepaws.
    path('M-28 0Q-56 51-17 60Q24 72 34 45Q40 28 21 3Z',skin);
    oval(8,36,23,25,shade(12,60,'#fffce1','#ffdc8b'),-.14);
    path('M-11 38Q7 45 27 37M-8 49Q7 54 23 47',null,'#da9654',1.8);
    for (const side of [-1,1]) {
      c.save(); c.translate(side*23,51); c.rotate(side*(.2*flap+.24*hum));
      oval(0,3,13,10,colour,-.3,plum);
      path('M2 4q3-4 6 0M-6 4q3-5 6-1',null,pale,2);
      c.restore();
      c.save(); c.translate(side*26,16); c.rotate(-side*(.31+.44*hum));
      oval(0,10,8,13,colour,0,plum);
      path('M-5 17q3-4 5 0m0 0q3-4 5-1',null,pale,1.8);
      c.restore();
    }

    if (name === 'low') {
      // A leaf pinned around the grown-up's shoulders.
      path('M-39 9Q-3 28 32 9Q23 31 2 32Q-23 30-39 9Z','#379d94');
      path('M-8 28Q-28 47-48 31Q-36 14-8 28Z','#6cdcaf');
      path('M-38 31L-10 28',null,'#286463',2);
      oval(-8,28,6,6,'#ffd67e',0,plum);
    }
    c.save();
    c.translate(0,-9*hum - 5*jump);
    c.rotate((relieved ? -.06 : .065) + .035*flap - .14*hum + .22*jump);
    // Sunny horn tips against the rain and velvet ear fins.
    for (const side of [-1,1]) {
      c.save(); c.scale(side,1);
      c.rotate(.06*flap);
      path('M23-28Q37-41 55-33Q51-16 30-14Z',colour);
      path('M37-26L49-31Q43-21 35-20',lining,null);
      path('M15-33Q28-42 29-60Q43-51 32-28Z',shade(-59,-29,cream,'#ffbd47','#ce6c42'));
      path('M29-48l6 3M26-41l8 4',null,'#cf793e',2);
      c.restore();
    }
    if (name === 'middle') {
      path('M-13-35Q-27-60 5-56Q23-56 14-43Q9-39 2-44L2-37',colour);
      path('M-9-48Q1-55 9-50',null,cream,3);
    } else if (name === 'high') {
      path('M-15-35Q-22-46-37-52Q-17-59-5-48L-9-62Q8-56 10-37',lining);
    } else path('M-11-37Q-7-49 4-51L9-39',lining);
    path('M-42-9Q-43-39-6-42Q32-45 39-18Q51 14 18 20Q-16 28-36 10Q-44 2-42-9Z',
      shade(-40,19,pale,colour,shadeInk),plum,3.2);
    path('M-36-21Q-30-36-8-37',null,'#fffedcbd',3);
    for (const side of [-1,1]) {
      c.save(); c.translate(side*21+3,-12); c.scale(side,1);
      oval(5,15,10,5,peach+'b5');
      if (hum > .46 || jump > .36 || (relieved && !ember)) {
        path('M-8 1Q0-10 8 0',null,plum,3.8);
      } else {
        oval(0,0,9,11,'#fffdea',0,plum,2);
        oval(2*side,1,7,9,plum);
        oval(2*side+2,-3,2.9,3.5,'#fff');
        oval(2*side-2,5,1.5,1.5,'#ffd489');
      }
      path(relieved ? 'M-7-15Q1-20 7-16' : 'M-8-19Q-4-13 7-13',null,plum,2.8);
      for(let i=0;i<3;i++) oval(10+4*i,10+3*(i%2),1.7,1.7,cream);
      c.restore();
    }
    // A single round muzzle. Keep the nostrils clear of the singing mouth.
    path('M-19 7Q-16-5 4-2Q15-7 29 1Q41 14 22 22Q-3 31-16 18Q-21 14-19 7Z',
      shade(0,23,'#fffada','#ffdc9e'),plum,2.4);
    oval(1,4,2,2.5,plum,-.3); oval(18,3,2,2.5,plum,.3);
    if (hum > .1 || jump > .05) {
      oval(10,14,6,4+4*hum,plum);
      oval(10,16+2*hum,4,2,peach);
    } else path(relieved ? 'M-3 11Q8 22 22 11' : 'M3 16Q9 10 16 16',null,plum,2.8);
    c.restore();
    c.restore();
  }
  cousin('high', .84, 1.3);
  cousin('middle', .96, 3);
  cousin('low', 1.13, 0);
  cousin('ember', .95, .9);

  // Ember's wick lights the near bank. Gold bubbles escape on the hiccup.
  c.save(); c.translate(194,373); c.rotate(.12*flying*sin(phase*7));
  light(0,0,87,'#ffbe4acf');
  path('M-8-19V-26a8 8 0 0 1 16 0v7',null,plum,4);
  path('M-17-16H17L14 19H-14Z',lantern);
  light(0,1,23,'#fffdb8');
  path('M-22-16L-10-24H10L22-16ZM-18 17H18L20 23H-20Z','#c2763b');
  path('M-5 9Q-8 3 2-10Q15 9 1 11Z','#fffddd',null);
  c.restore();
  if (!notes.length) return;

  if (end > 0) {
    for (let i=0;i<6;i++) {
      const progress = clamp((end - .045*i)*1.4);
      const x = 138+(48+i*14)*progress+sin(i+9*progress)*9;
      const y = 350-(74+(i*31%103))*progress;
      const size = (i%3+1)*4.5 * progress;
      light(x,y,2.7*size+.1,'#ffc14d92');
      oval(x,y,size,size,'#fff3ac60',0,'#ffe76f',2);
      spark(x-.35*size,y-.5*size,5*progress);
    }
  }
  // Leave a short, readable score in the water. Height indicates pitch, and
  // the hopping light follows Ember even when the sound is off.
  const index = Math.min(step, notes.length-1);
  const colors = {low: '#f8cbff', middle: '#ffe581', high: '#82f9fe'};
  function dot(i) {
    const key = notes[i];
    return [566 + (i - (notes.length-1)/2)*42, 385 + ({low: 21, middle: 0, high: -21})[key]];
  }
  const line = new Path2D();
  const start = dot(0);
  line.moveTo(...start);
  notes.forEach((_,i) => line.lineTo(...dot(i)));
  path(line, null, '#35274c', 8);
  path(line, null, cream, 3.5);
  notes.forEach((key,i) => {
    const [x,y] = dot(i);
    const active = i === index;
    if (active) light(x,y,42,'#ffcd4eeb');
    oval(x,y,active ? 14 : 11, active ? 12 : 9,colors[key],-.28,plum,3);
    oval(x-3,y-3,4,2.5,'#fff',-.33);
    if (active) {
      path('M'+(x+10)+' '+y+'v-32q11 1 13 12',null,plum,7);
      path('M'+(x+10)+' '+y+'v-32q11 1 13 12',null,cream,3.8);
      spark(x-8,y-22-11*pulse,8+5*pulse);
    }
  });
  if (voice) {
    const {x,y} = players[voice];
    light(x-54,y-30,45,'#ffdb5a8a');
    spark(x-70,y-15-15*pulse,10+12*pulse);
    spark(x-57,y-48-10*pulse,5+7*pulse);
  }
}
