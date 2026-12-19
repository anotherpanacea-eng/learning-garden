import {post} from './high-ford-core.mjs';

// A 448 × 264 picture. Reuse the valley's own loaded atlases, including the
// four walking poses for each heading. Screen positions never move the farm hero.
export function paintFord(c, {scene, state, from, action, overhead}, t) {
  const trip = t < 1 && from;
  const view = trip ? from : state;
  const {at, dead, home, mark} = view;
  const fork = post(view);
  const paper = '#ffe5a7';
  const ink = '#513222';
  const near = at === 3 || home;
  const sailing = trip && action === 'ferry';
  const mix = (x, y) => x + (y - x) * t;
  c.lineJoin = c.lineCap = 'round';
  function shape(d, fill, border, width = 2) {
    const path = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (border) { c.strokeStyle = border; c.lineWidth = width; c.stroke(path); }
  }
  function oval(x, y, rx, ry, fill) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  function art(key, x, foot, width, sheet = 'scenery') {
    const atlas = scene.textures.get(sheet);
    if (!atlas.has(key)) return;
    const {source, cutX, cutY, cutWidth: w, cutHeight: h} = atlas.get(key);
    const height = width * h / w;
    c.drawImage(source.image, cutX, cutY, w, h, x - width / 2, foot - height, width, height);
  }
  const town = (key, x, y, w) => art(key, x, y, w, 'willowbank');
  function path(d, width) {
    shape(d, null, '#998753', width + 4);
    shape(d, null, '#ffe6a9', width);
    shape(d, null, '#ecc17b', width - 8);
  }
  function postAndBow(x, y, side, colour, scale = 1) {
    c.save();
    c.translate(x, y);
    c.scale(side === 'left' ? -scale : scale, scale);
    oval(0, 1, 20, 5, '#56432555');
    shape('M-8 0V-93H9L26 -83L9 -72V0Z','#a96c3d',ink,3);
    shape('M-3 -3V-88H7L16 -83',null,'#ffdb92',4);
    const hue = colour === 'Blue' ? '#498ee5' : '#ffba29';
    shape('M10 -53Q26 -34 15 -23L8 -28L2 -19L9 -57Z',hue,ink,3);
    shape('M14 -56Q36 -41 74 -20L57 -19L60 -7Q27 -27 14 -56Z',hue,ink,3);
    shape('M15 -56C-18 -88 -28 -37 12 -49C54 -35 56 -87 15 -56Z',hue,ink,3);
    shape('M-6 -61Q-2 -65 8 -57M24 -56Q37 -66 38 -61',null,'#fff5cb',3);
    shape('M8 -58Q14 -62 21 -58L21 -48Q15 -44 8 -48Z',hue,ink,3);
    c.restore();
  }
  function walker(x, y, width, frame = 12) {
    oval(x, y, width * .36, width * .085, '#46362245');
    if (scene.textures.exists('hero-walk')) art(frame, x, y + 1, width, 'hero-walk');
    else town('hero', x, y, width);
  }
  function gateBank(x, y, w) {
    town('willow', x, y, w);
    art('stump', x + w * .36, y + 10, w * .33);
  }
  function boatBank(x, y, w) {
    art('tree-pine', x, y, w);
    art('rock', x - w * .42, y + 4, w * .48);

  }
  function crossingMark(x, y, scale) {
    if (mark === 'ribbon') postAndBow(x, y, near && !overhead ? 'left' : 'right', 'Gold', scale);
    if (mark === 'cairn') {
      for (let i = 0; i < 3; i++) art('rock', x, y - scale * i * 16, (40 - i * 6) * scale);
    }
  }
  c.fillStyle = '#bad68a';
  c.fillRect(0, 0, 448, 264);
  for (let i = 0; i < 35; i++) {
    const x = i * 167 % 440, y = i * 97 % 264;
    shape('M'+x+' '+y+'l-3 -5m3 5l3 -4', null, '#88aa64', 1.5);
  }
  const river = (d, width) => {
    shape(d, null, '#695634', width + 18);
    shape(d, null, '#ffdfa4', width + 13);
    shape(d, null, '#3b6d7a', width + 3);
    shape(d, null, '#65adc2', width);
    shape(d, null, '#529bb7', width - 17);
    c.setLineDash([10, 15, 5, 55]);
    shape(d, null, '#c7e9d9', 2);
    c.setLineDash([]);
  };
  if (overhead || sailing) {
    path('M21 88Q80 52 115 86T213 85L277 201L433 228',22);
    river('M-20 169C180 190 225 85 480 136',52);
    gateBank(167, 100, 66);
    boatBank(376, 209, 76);
    town('ribbon', 32, 101, 56);
    for (let i = 0; i < 5; i++) art('rock-small', 218 + 12*i, 112 + i*14, 21);
    crossingMark(199, 101, .43);
    if (sailing) {
      town('ferry', mix(408, 38), 140 + 38*t - 17*Math.sin(t*Math.PI), 73);
    } else {
      town('ferry', 408, 140, 67);
      const [x, y] = [[34,94],[91,81],[133,105],home ? [284,200] : [211,86],[332,215]][at+1];
      oval(x,y,15,10,paper);
      walker(x,y,34);
    }
    return;
  }
  const sky = c.createLinearGradient(0,0,0,86);
  sky.addColorStop(0,'#94d8e8');
  sky.addColorStop(1,'#fff2c8');
  c.fillStyle = sky;
  c.fillRect(0,0,448,76);
  oval(335,38,23,23,'#fff3b0');
  for (const x of [60,255]) {
    oval(x,29,36,7,'#fff9e6');
    oval(x+3,24,17,11,'#fff9e6');
  }
  shape('M0 59Q60 14 124 55Q200 5 292 59Q378 4 448 60V79H0Z','#8eae88');
  shape('M0 57Q95 76 166 57T325 66Q385 43 448 60V81H0Z','#a8c678');
  if (fork && !dead) {
    path('M224 292Q232 165 163 139T-8 103',52);
    path('M226 198Q231 153 308 133T463 93',52);
    for (const x of [26,124,288,410]) art('tree-oak',x,87,69);
    for (const x of [9,54,382,439]) art('bush',x,210,79);
    const right = fork.side === 'right';
    postAndBow(right ? 273 : 175,157,fork.side,fork.colour);
    const side = action === 'guide' ? fork.side : action;
    const direction = side === 'left' ? -1 : 1;
    if (trip && action !== 'back') {
      const s = t*t;
      walker(224 + direction*207*s, 239 - 141*t, 58 - 19*t, (t < .32 ? 12 : direction < 0 ? 4 : 8) + Math.floor(t*8)%4);
    } else walker(224,trip ? mix(228,292) : 239,58,trip ? Math.floor(t*8)%4 : 12);
  } else if (dead) {
    path('M225 286Q187 190 230 128',66);
    for (const x of [36,122,334,436]) art('tree-oak',x,129,126);
    for (let x = 5; x < 500; x += 59) art('bush',x,158 + 13*Math.cos(x),98);
    town('bramble',310,201,63);
    walker(209,trip ? mix(209,290) : 218,60,0);
  } else if (at === -1) {
    path('M215 290Q213 136 319 101',54);
    town('ribbon',224,158,172);
    town('bramble',114,203,70);
    walker(218,235,53);
  } else {
    path('M178 280Q146 178 221 144L317 78',57);
    river('M-18 133C156 181 278 90 467 129',64);
    for (let i = 0; i < 5; i++) {
      const x = 187 + 19*i, y = 187 - 19*i;
      oval(x,y,19,4,'#d8f7f4');
      art('rock-small',x,y+4,36);
    }
    if (near) {
      gateBank(357,95,88);
      town('ferry',108,159,69);
      boatBank(51,213,88);
    } else {
      boatBank(351,94,77);
      town('ferry',386,135,62);
      gateBank(72,211,133);
    }
    if (near) crossingMark(317,97,.55);
    else crossingMark(89,242,.64);
    if (mark === 'guide') {
      c.setLineDash([4,9]);
      shape('M175 203L282 76',null,'#fff5b4',5);
      c.setLineDash([]);
      town('bramble',288,106,32);
    }
    if (trip && action === 'cross') walker(mix(161,287),mix(213,86)-Math.abs(Math.sin(t*6*Math.PI))*6,57-22*t,12+Math.floor(12*t)%4);
    else walker(167,233,55);
  }
  art('flowers-pink',33,259,48);
  art('flowers-yellow',410,257,55);
}
