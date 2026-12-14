// The Story Loft is a painted toy theatre. Each cue gets one third of the
// rehearsal. The brass plaques along the apron remember the order in a still.
// With the magpie in Pip's place, the bow's timing decides the joke: an early
// bow keeps the bird low while the cap sails over, a late one catches it.
// Mode 'move' slides the plaques from v.from to v.order for Mira's check.
const ink = '#482631', gold = '#ffc661', ivory = '#fff0c1', tau = 2 * Math.PI;
const clamp = x => Math.min(1, Math.max(0, x));
function ease(x) {
  x = clamp(x);
  return x * x * (3 - 2 * x);
}
export function paintShow(c, v, t) {
  const party = v.mode === 'party', playing = v.mode === 'play';
  const bird = !party && v.magpie, order = v.order ?? ['light', 'hat', 'bow'];
  const cue = id => playing ? clamp(3 * t - order.indexOf(id)) : 0;
  const flight = cue('hat'), light = cue('light');
  const early = bird && order.indexOf('bow') < order.indexOf('hat');
  const caught = bird && !early && flight >= .45;
  const sunset = party ? 1 : ease(light * 2);
  const bow = party ? clamp((t - .36) * 1.8) : cue('bow');
  const dip = x => Math.sin(Math.PI * ease(x));
  const nod = dip(bow * 1.25), reply = dip((bow - .2) * 1.25);
  const hop = dip((flight - .22) * 2.6);
  // Down quickly on the bow, still down while a lamp cue passes, up after the cap.
  const crouch = early ? ease(bow * 3) * (1 - ease((flight - .8) * 5)) : 0;
  const beat = party ? Math.sin(t * tau * 4) : 0;

  c.save();
  c.clearRect(0, 0, 840, 446);
  c.lineCap = c.lineJoin = 'round';
  function at(x, y, rotation, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(rotation);
    fn();
    c.restore();
  }
  function shape(d, fill, line = null, width = 2) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, rx, ry, fill, line = null, width = 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    c.fillStyle = fill;
    c.fill();
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(); }
  }
  function gradient(x, y, xx, yy, ...colours) {
    const g = c.createLinearGradient(x, y, xx, yy);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function glow(x, y, radius, colour) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, colour);
    g.addColorStop(1, '#fff5a400');
    oval(x, y, radius, radius, g);
  }
  function star(x, y, r, fill = ivory) {
    at(x, y, 0, () => {
      c.scale(r / 12, r / 12);
      shape('M0 -14 Q1 -2 11 0 Q1 2 0 14 Q-1 2 -11 0 Q-1 -2 0 -14', fill);
    });
  }
  function lamp(x, y, size, angle, lit) {
    at(x, y, angle, () => {
      c.scale(size, size);
      shape('M0 -160V-34', null, ink, 3);
      glow(0, 0, 100, lit ? '#ffcc49ed' : '#a4eaffaa');
      oval(0, 0, 27, 32, lit ? '#ff972f' : '#77afd9', ink, 3);
      oval(0, 0, 17, 31, lit ? '#ffdf76' : '#a6e4ff', '#ae633d');
      oval(0, 0, 7, 30, '#fffad3');
      shape('M-20 -25 L-13 -35H13L20 -25Z M-15 28H15V35H-15Z', gold, ink);
      shape('M0 35L7 50H-7Z', '#df4733', ink);
    });
  }

  // Two painted backdrops cross-fade as the lamp comes up.
  c.fillStyle = gradient(0, 0, 0, 300, '#282454', '#526aa6', '#82bec4', '#ffddb0');
  c.fillRect(0, 0, 840, 446);
  oval(426, 157, 57, 57, '#fff2c3');
  for (const [x, y] of [[180,133],[308,105],[486,86],[570,138],[640,120]]) star(x, y, 7);
  c.save();
  c.globalAlpha = sunset;
  c.fillStyle = gradient(0, 0, 0, 260, '#9b345b', '#ec5b41', '#ffab54', '#ffdc8f');
  c.fillRect(0, 0, 840, 320);
  glow(426, 186, 145, '#ffec70');
  oval(426, 188, 64, 64, '#fff3ac');
  c.restore();
  shape('M0 222Q117 156 238 181T452 202Q590 146 840 196V360H0Z', '#806485');
  shape('M0 202Q122 202 309 239T590 228Q693 197 840 201V360H0Z', '#386276');
  v.stamp?.('mill', 649, 209, 127);
  v.stamp?.('willow', 157, 179, 178);
  if (!party) v.stamp?.('marsh', 167, 282, 78);
  shape('M0 286Q420 264 840 286V360H0Z', '#265171');
  shape('M140 323Q420 250 700 323L688 358Q420 292 152 358Z',
    gradient(0, 289, 0, 355, '#f3bb7e','#b76348','#623848'), ink, 4);
  shape('M150 325Q420 256 690 325', null, '#ffe7a5', 6);
  for (let i = -8; i <= 8; i++) {
    const x = 420 + i * 31, y = 294 + i * i * .42;
    shape(`M${x} ${y} l${i * .9} 26`, null, '#7e4439', 2);
  }
  const beam = gradient(0, 68, 0, 330, '#fff9bdaf', '#ffed9050', '#ffb75508');
  if (sunset) {
    c.save(); c.globalAlpha = sunset;
    shape('M399 60L126 340H714L441 60Z', beam);
    c.restore();
  }
  if (party) {
    v.stamp?.('baker', 173, 249 - beat * 4, 90);
    for (let i = 0; i < 5; i++) {
      const d = i - 2;
      lamp(420 + 103 * d, 133 - d * d * 9 - 40 * (1 - ease(t * 3)), .68, .08 * Math.sin(t * tau + i), true);
    }
  }
  function cap() {
    shape('M-43 -8Q-57 -36 -4 -37Q51 -39 43 -10L33 4H-32Z',
      gradient(-20, -39, 16, 8, '#7dd7ed', '#3769a1', '#193058'), ink, 3);
    shape('M-34 -9Q-2 -15 36 -7L35 1Q0 -5 -34 1Z', gold, ink);
    shape('M-34 1Q19 -10 52 5Q33 17 -28 8Z', '#22436c', ink, 3);
    shape('M-9 -27H15V-11H-9Z M-9 -27L3 -18L15 -27', gold, '#7c4428', 2);
    shape('M-35 -23Q-30 -29 -19 -29', null, ivory, 3);
  }
  // Dot is a jointed puppet here. Her atlas portrait cannot take off its cap.
  const xDot = 297, yDot = 306, xHead = 7, yHead = -149;
  const lean = .43 * nod - .085 * hop;
  const damp = flight > .92 && !(bird && !early);
  oval(xDot, yDot, 65, 9, '#48202d66');
  at(xDot, yDot, lean, () => {
    shape('M-14 16V-57H-5V16Z', '#b2774e', ink);
    const red = gradient(-50, -87, 10, -24, '#ff9454','#dd3834','#8b1838');
    oval(-27, -64, 43, 49, red, ink, 4);
    for (const [x,y] of [[-53,-80],[-51,-49],[-31,-29]]) oval(x,y,9,11,ink);
    oval(-44, -94, 7, 4, '#ffc17d');
    for (const x of [-15, 22]) {
      oval(x, -16, 6, 14, ink);
      oval(x+4, -5, 14, 6, '#4c3546', ink);
    }
    oval(5, -58, 39, 40, '#312b41', ink, 3);
    shape('M-17 -87L36 -46', null, '#ca8047', 8);
    shape('M-33 -66L17 -59L12 -22L-37 -29Z', '#326489', ink, 3);
    shape('M-33 -66L-12 -43L17 -59', null, '#80c8d3', 3);
    oval(-11, -46, 5, 5, gold, ink);
    at(34, -58, -.28 - .3 * hop, () => {
      shape('M-8 -16H44V16H-8Z M-8 -16L18 4L44 -16', '#fff4cd', ink, 2.5);
      oval(18, 3, 6, 6, '#e54a41', ink);
      oval(-7, 9, 10, 8, ink);
    });
    for (const sign of [-1,1]) {
      const x = 7 + 58 * sign;
      shape(`M7 -99 Q${x} -115 ${x} -152`, null, ink, 5);
      oval(x,-152,7,7,'#6a3e40',ink,3);
      oval(x-2,-155,2.5,2.5,ivory);
    }
    oval(5, -109, 52, 48, '#392945', ink, 3);
    oval(12, -107, 43, 38, gradient(0,-145,0,-74,'#fff2bd','#fabc84'), ink, 2.6);
    for (const x of [-4, 34]) {
      oval(x, -97, 8, 4, '#ef9271');
      if (nod > .5) shape(`M${x-5} -109q5 -7 10 0`,null,ink,4);
      else {
        oval(x+2,-110,5.5,8,ink);
        oval(x+3,-113,2,2,'white');
      }
    }
    if (hop > .25) oval(18,-96,6,7,ink);
    else shape('M9 -96Q17 -79 26 -96Z','#c64c45',ink,2.5);
    if (flight === 0 || (flight === 1 && !(bird && !early))) at(xHead,yHead,damp ? .14 : .025,cap);
    if (damp) oval(57,-133,3.8,6,'#baeefc',ink,1.5);
  });

  const jump = early ? 0 : hop;
  const xFriend = 535 + 30 * jump, yFriend = 309 - 38 * jump + 44 * crouch;
  const turn = -.46 * reply + .17 * jump - .8 * crouch;
  // The magpie's beak in its own frame, from the willowbank atlas cut.
  const beak = [-58, -112];
  oval(xFriend, 306, 75, 10, '#48202d66');
  at(xFriend, yFriend, turn, () => {
    shape('M-5 70V-50H5V70Z', '#bb8051', ink);
    if (bird) v.stamp?.('magpie', 0, -84, 142);
    else v.stamp?.('fox', 0, -88, 139);
    if (caught) at(beak[0] - 6, beak[1] - 4, -.35, () => { c.scale(.72, .72); cap(); });
  });
  if (party) v.stamp?.('magpie', 675, 270 - 19 * dip((t-.67)*3), 104);

  // The cap clears the actor, floats for a beat, then springs back.
  if (bird && !early && flight > 0 && flight < .45) {
    // A short arc from Dot's head straight into the magpie's beak.
    const u = flight / .45;
    const bx = xFriend + Math.cos(turn) * beak[0] - Math.sin(turn) * beak[1];
    const by = yFriend + Math.sin(turn) * beak[0] + Math.cos(turn) * beak[1];
    at(304 + (bx - 304) * u, 157 + (by - 157) * u - 90 * Math.sin(Math.PI * u), u * Math.PI * 2, cap);
  } else if (flight > 0 && flight < 1 && !(bird && !early)) {
    // Over a bowed magpie the cap floats less far back and returns on a
    // higher arc, so it clears the bird's head both ways.
    const back = early ? 560 : 465;
    let x, y, angle;
    if (flight < .54) {
      const u = flight / .54;
      x = 304 + 305 * u;
      y = 157 + 178 * u - 108 * Math.sin(Math.PI * u);
      angle = u * Math.PI;
    } else if (flight < .72) {
      const u = (flight - .54) / .18;
      x = 609 - (609 - back) * u;
      y = 335 + 5 * Math.sin(u * tau);
      angle = Math.PI + .17 * Math.sin(u * tau);
    } else {
      const u = (flight - .72) / .28;
      x = back - (back - 304) * u;
      y = 335 - 178 * u - (early ? 150 : 95) * Math.sin(Math.PI * u);
      angle = Math.PI + (Math.PI + .14) * u;
    }
    at(x, y, angle, cap);
    for (let i = -2; i <= 2; i++) {
      const a = clamp((flight - .52) * 5);
      if (a > 0 && a < 1) oval(609 + i * 38 * a, 345 - (70 - Math.abs(i)*15)*Math.sin(Math.PI*a), 4, 8, '#c8f8ff');
    }
  }
  // Scalloped cloth pulled sideways by the stagehands.
  for (let row = 0; row < 2; row++) {
    const y = 353 + 22 * row, offset = 52 * row + Math.sin(t * tau * 3) * 19;
    let d = `M-160 ${y}`;
    for (let x = -125; x < 1020; x += 104) d += `Q${x + offset} ${y-28} ${x+52+offset} ${y}`;
    shape(d + 'V446H-170Z', row ? '#1b5479' : '#3b9baf', '#a2e7dc', 4);
    c.save(); c.setLineDash([5,8]); c.translate(0, 8);
    shape(d,null,'#d3fcfa',1.6); c.restore();
  }

  // Velvet wings and turned wooden apron.
  for (let side = 0; side < 2; side++) {
    c.save();
    if (side) { c.translate(840,0); c.scale(-1,1); }
    const velvet = gradient(0,0,143,0,'#4c142a','#b72a40','#731531','#da3849','#8c2037');
    shape('M0 0H177Q165 136 67 218Q119 278 138 396H0Z',velvet,ink,5);
    shape('M171 0Q151 143 65 217Q121 302 135 394',null,gold,6);
    shape('M44 0Q60 115 31 222Q87 289 77 394M97 0Q99 123 44 220Q105 280 106 394',null,'#5e1635',8);
    shape('M0 192L71 205L68 230L0 218Z',gold,ink,3);
    oval(68,217,14,14,ivory,'#bb722e',5);
    shape('M68 230L89 266L62 272Z',gold,ink);
    shape('M0 -10H440V29Q225 119 0 41Z',gradient(0,0,0,83,'#701434','#d64248','#821637'),ink,3);
    shape('M0 37Q220 112 430 27',null,gold,5);
    for (let i=0;i<5;i++) star(46+79*i, 35+19*Math.sin(i*.85), 9, gold);
    c.restore();
  }
  lamp(420,55,1.05, .14 * dip(light * 1.1), sunset > .4);
  if (party || bow > 0) {
    for (let i = 0; i < 40; i++) {
      const a = party ? t : bow;
      const x = 123 + (i*193)%591, y = 80 + ((i*61 + 300*a)%280);
      if (y > 127 && y < 312 && x > 205 && x < 635) continue;
      at(x,y,i + tau*a,() => {
        c.fillStyle = [gold,'#ff766e','#a2efcf',ivory][i%4];
        c.fillRect(-4,-7,7,13);
      });
    }
  }
  c.fillStyle = gradient(0,388,0,446,'#fed68b','#b36136','#692438','#3e1d30');
  c.fillRect(0,388,840,58);
  shape('M0 393H840M0 437H840',null,'#fbc264',3);

  // Front row. The ducks applaud and the smallest always comes in late.
  for (const side of [-1,1]) for (let i=0;i<2;i++) {
    const bob = dip((bow - i*.18)*1.4);
    at(420 + side*(319 - i*91),411 + 12*i - 27*bob - 6*beat, side*.12*bob,() => {
      c.scale(-side*(1-.2*i),1-.2*i);
      oval(0,25,49,32,'#f9bb45',ink,3);
      oval(4,-3,35,34,gradient(0,-40,0,29,'#fff4af','#f2b535'),ink,3);
      shape('M-10 -33Q-26 -54 1 -38Q8 -57 14 -33','#ffdf74',ink,3);
      oval(33,1,18,7,'#ef7e32',ink,3);
      oval(16,-9,4,6,ink);
      oval(17,-11,1.5,2,ivory);
      oval(5,3,7,4,'#ff9763');
      at(-13,22,-.36 - bob*1.2,() => oval(-9,0,25,12,'#ffdb62','#a45f35',2));
    });
  }
  const moving = v.mode === 'move' && v.from;
  if (!party) order.forEach((id,i) => {
    const done = cue(id) === 1, active = cue(id) > 0 && !done;
    const from = moving ? v.from.indexOf(id) : i, slide = moving ? ease(t) : 1;
    const lift = moving && id === 'bow' ? 46 * Math.sin(Math.PI * slide) : 0;
    at(420+(from + (i - from) * slide - 1)*92,410 - lift,0,() => {
      if (lift) glow(0,0,69,'#fffca7');
      if (active) glow(0,0,69,'#fffca7');
      oval(0,0,35,32,active ? ivory : done ? '#206564' : '#422945',gold,4);
      if (id === 'light') {
        oval(0,0,12,12,'#ffad31',ink);
        for(let j=0;j<8;j++) at(0,0,j*Math.PI/4,()=>shape('M0 -17V-23',null,gold,4));
      } else if (id === 'hat') {
        c.scale(.58,.58); at(0,10,-.16,cap);
      } else {
        shape('M-19 9H19L24 20H-24Z','#ef6256',ivory,2);
        oval(0,-6,13,13,gold,ink);
        shape('M-8 -5q3 5 6 0M2 -5q3 5 6 0',null,ink,2);
      }
    });
  });
  c.restore();
}
