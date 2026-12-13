import {drawWick} from './wick.mjs';
import {drawHat} from './shadow-hats.mjs';
import {stops, lampY, puppet, projection} from './shadow-core.mjs';

// Use one opaque cutout twice. Threshold out the soft halo and the translucent
// edges before making the shadow from the very same outline.
function cutout() {
  const moth = document.createElement('canvas');
  moth.width = moth.height = 192;
  const m = moth.getContext('2d');
  m.scale(2, 2);
  drawWick(m, '#e89731');
  const pixels = m.getImageData(0, 0, 192, 192);
  for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 60 ? 255 : 0;
  m.putImageData(pixels, 0, 0);
  const shade = moth.cloneNode();
  const s = shade.getContext('2d');
  s.drawImage(moth, 0, 0);
  s.globalCompositeOperation = 'source-in';
  s.fillStyle = '#50304a';
  s.fillRect(0, 0, 192, 192);
  return {moth, shade};
}
let wick;

export function paintStage(c, {players, school, lamp, hats, blocked, active, example}, t) {
  wick ??= cutout();
  const ink = '#49253b', gold = '#f6bf54', cream = '#fff3b1';
  c.lineCap = c.lineJoin = 'round';
  function wash(y1, y2, ...inks) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    inks.forEach((colour, i) => g.addColorStop(i / (inks.length - 1), colour));
    return g;
  }
  function path(d, colour, edge, width = 4) {
    const p = new Path2D(d);
    if (colour) { c.fillStyle = colour; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(p); }
  }
  function oval(x, y, w, h, colour, edge, width = 4) {
    c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI);
    c.fillStyle = colour; c.fill();
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(); }
  }
  function band(y, h, colour) { c.fillStyle = colour; c.fillRect(0, y, 960, h); }
  function star(x, y, size, colour) {
    c.save(); c.translate(x, y); c.scale(size, size);
    path('M0 -1 Q.16 -.14 .77 0 Q.15 .14 0 1 Q-.16 .14 -.77 0 Q-.15 -.14 0 -1', colour);
    c.restore();
  }
  function glow(x, y, r) {
    const halo = c.createRadialGradient(x, y, 0, x, y, r);
    halo.addColorStop(0, '#fffbd3'); halo.addColorStop(.65, '#fff4a2c9'); halo.addColorStop(1, '#fff49000');
    oval(x, y, r, r, halo);
  }

  // A linen screen and a pair of velvet drapes.
  band(0, 580, wash(0, 282, '#c6865e', '#f8d796', '#fff0c3', '#df9b69'));
  for (let x = 0; x < 960; x += 12) {
    c.fillStyle = x % 24 ? '#ffeead23' : '#a3604f0f';
    c.fillRect(x, 0, 3, 266);
  }
  band(265, 55, wash(265, 320, '#9c5040', '#e5a358', '#844039'));
  band(304, 200, wash(304, 442, '#562c40', '#236364', '#143d51'));
  band(303, 10, gold); band(313, 4, ink); band(317, 3, '#db6c3e');
  for (let x = 0; x < 960; x += 60) {
    path(`M${x} 320 q30 65 60 0`, '#993453', gold, 3);
    oval(x + 30, 355, 4, 7, gold);
  }
  for (const side of [1, -1]) {
    c.save(); c.translate(side === 1 ? 0 : 960, 0); c.scale(side, 1);
    path('M0 0H340Q198 52 145 30Q105 156 55 179Q97 217 111 296Q51 325 0 292Z',
      wash(0, 284, '#711c3c', '#cc454a', '#751b37', '#ad3048'), ink, 7);
    path('M24 0Q40 67 11 147Q79 72 76 0M101 0Q95 102 26 165Q111 97 125 0M15 184Q53 210 29 300L70 304Q59 214 15 184', '#641c39');
    path('M160 0Q113 142 45 175M55 183Q97 238 109 293', null, gold, 6);
    path('M2 163L52 172L48 191L1 187Z', gold, ink);
    oval(52, 181, 13, 13, cream, gold);
    path('M56 193Q85 208 69 231L102 219Q85 191 56 193', gold, ink, 3);
    path('M90 0Q212 55 345 0', '#8c2540', gold);
    for (const [x,y] of [[112,45],[354,68],[130,121],[375,166],[333,225],[106,371],[406,379]]) star(x,y,11,gold);
    c.restore();
  }

  const target = projection(lamp);
  const cone = wash(130, lampY, '#fff8ae00', '#ffe67a55', '#ffea8577', '#fffabdc4');
  path(`M${lamp} ${lampY}L${target.x - 172} ${target.y}h344Z`, cone);
  glow(target.x, target.y, 182);
  if (blocked) c.drawImage(wick.shade, target.x - 102, target.y - 102, 204, 204);
  if (example && blocked) {
    c.save();
    c.setLineDash([7, 13]);
    path('M208 505L752 131', null, '#a94b35', 7);
    c.restore();
    path('M714 133L752 131L737 167', null, cream, 10);
  }

  for (const [i, x] of stops.entries()) {
    const hat = hats[i], on = active === i ? t : 1;
    const bounce = Math.sin(on * Math.PI) ** 2;
    const hidden = hat?.school === 'invisible' && !hat.encore;
    const flying = hat?.school === 'air' && hat.encore;
    const lift = flying ? 32 * Math.min(1, on * 2) + 11 * bounce : 12 * bounce;
    const size = 160;
    if (!hidden) oval(x, 285, 68 - lift * .6, 9, '#57213488');
    c.save();
    c.translate(x, 288 - lift);
    c.rotate(.11 * Math.sin(on * Math.PI * 4) * bounce);
    if (!hidden || on < .44) {
      c.save();
      if (hidden) c.globalAlpha = 1 - on / .44;
      if (hat?.school === 'invisible' && hat.encore) {
        const pop = Math.min(1, on * 2);
        c.scale(pop, pop); c.rotate(-.12);
      }
      if (players.naturalWidth) c.drawImage(players, i * 384, 0, 384, 384, -size / 2, -size, size, size);
      else {
        // Painted stand-ins keep the brim on each head even without the sheet.
        const fur = ['#98bd53', '#ffcd46', '#c18153'][i];
        oval(0, -47, 47, 44, fur, ink);
        if (i === 2) for (const x of [-46, 46]) oval(x, -119, 21, 21, fur, ink);
        oval(0, -95, 60, 52, fur, ink);
        for (const x of [-26, 26]) {
          const y = i ? -102 : -125;
          if (!i) oval(x, y, 22, 23, cream, ink);
          oval(x, y, 8, 10, ink);
          oval(x - 2, y - 3, 3, 3, '#fff');
        }
        if (!i) path('M-34 -93Q0 -60 34 -93', null, ink, 5);
        if (i === 1) oval(0, -78, 35, 14, '#ed8632', ink);
        if (i === 2) {
          oval(0, -80, 29, 22, '#fdd596');
          oval(0, -89, 12, 8, ink);
        }
      }
      c.restore();
    }
    if (hat) {
      c.translate(0, -size + (i === 0 ? 8 : 19) + (hidden ? 44 : 0));
      const drop = Math.min(1, on * 4);
      c.scale(drop, drop);
      drawHat(c, hat.school, i, hat.encore, on);
    }
    c.restore();
    if (bounce > 0) for (let j = 0; j < 7; j++) {
      const a = 2 * Math.PI * j / 7 + on * .6;
      star(x + Math.cos(a) * (90 + on * 48), 153 + Math.sin(a) * 120, 20 * bounce, '#ffffdc');
    }
  }
  if (blocked) {
    c.save();
    c.shadowColor = '#312036';
    c.shadowBlur = 8;
    c.shadowOffsetY = 5;
    c.drawImage(wick.moth, puppet.x - 51, puppet.y - 51, 102, 102);
    c.restore();
  }

  // An inlaid brass runner and a sliding enamel lantern.
  band(439, 141, wash(439, 580, '#b25838', '#723340', ink));
  band(440, 7, gold); band(447, 5, '#572539');
  path('M118 505H842', null, '#381e37', 30);
  path('M118 504H842', null, '#dd9747', 13);
  path('M118 500H842', null, cream, 4);
  for (const x of stops) {
    oval(x, lampY, 36, 36, '#3f2341', gold, 6);
    star(x, lampY, 26, gold);
    if (x !== lamp) {
      c.save(); c.translate(x, lampY); c.scale(x > lamp ? 1 : -1, 1);
      path('M-94 -16L-75 0L-94 16', null, cream, 8);
      c.restore();
    }
  }
  c.save(); c.translate(lamp, lampY);
  glow(0, 0, 119);
  oval(0, 54, 70, 10, '#432338ab');
  path('M-26 -39C-67 -107 67 -107 26 -39', null, ink, 17);
  path('M-26 -39C-67 -107 67 -107 26 -39', null, gold, 9);
  path('M-53 -34L-42 40H42L53 -34Z', '#ffd14c', ink, 7);
  // Enamel pictures on the lamp. Leave the rail stars and Wick's silhouette alone.
  oval(0, 1, 40, 37, '#fffbe1', ink, 4);
  switch (school.id) {
    case 'music':
      path('M-13 13V-15L16 -22V7', null, ink, 8);
      oval(-19, 15, 11, 9, school.color, ink);
      oval(10, 10, 11, 9, school.color, ink);
      break;
    case 'fire':
      path('M-4 -28C1 -12 -30 -5 -19 15C-9 33 32 27 20 -9L13 -1Q13 -20 -4 -28Z', '#ee4933', ink);
      path('M2 0Q-16 21 0 22Q14 22 2 0Z', '#ffe34e');
      break;
    case 'earth':
      path('M0 23Q3 -3 -12 -7M0 12L12 -6', null, '#305135', 6);
      path('M-2 3Q-25 5 -28 -16Q-4 -21 -2 3ZM4 3Q-2 -20 26 -23Q28 -3 4 3Z', school.color, '#244835');
      break;
    case 'air':
      path('M-20 -11H6C22 -11 13 -32 2 -22M-27 1H20Q32 1 25 -10M-16 13H6C18 13 14 31 3 24', null, '#116184', 6);
      break;
    case 'water':
      path('M0 -27C-7 -13 -21 -7 -20 8A20 20 0 0 0 20 8C21 -7 7 -13 0 -27Z', school.color, ink);
      path('M-8 0Q-15 11 -6 14', null, '#ebffff', 6);
      break;
    case 'visions':
      oval(0, -3, 22, 22, school.color, ink);
      star(-4, -6, 15, '#fffcd9');
      path('M-14 15H14L21 24H-21Z', gold, ink);
      break;
    case 'invisible':
      path('M-22 23V-2A22 22 0 0 1 22 -2V23L11 15L0 24L-11 15Z', '#dfdeff', ink, 5);
      for (const x of [-8, 8]) oval(x, -3, 4, 7, ink);
      break;
  }
  const copper = wash(-66, -30, '#ffd56c', '#ee7440', '#bd3732');
  path('M-59 -31Q-56 -51 -20 -55L-14 -66H14L20 -55Q56 -51 59 -31Z', copper, ink, 6);
  path('M-46 34H46L58 51Q0 62 -58 51Z', '#dc5231', ink, 6);
  path('M-45 44H45M-45 -38H39', null, gold, 5);
  c.restore();
}
