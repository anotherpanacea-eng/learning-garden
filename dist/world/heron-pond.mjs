import {drawHeron} from './heron.mjs';

const tau = 2 * Math.PI;

function ring(c, x, y, radius, colour, width, start = 0, end = tau) {
  c.beginPath();
  c.ellipse(x, y, radius, radius * .22, 0, start, end);
  c.lineWidth = width;
  c.strokeStyle = colour;
  c.stroke();
}

function reed(c, x, y, scale, lean) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.rotate(lean);
  c.lineCap = 'round';
  for (const [top, length, width, ink] of [
    [-150, 150, 5, '#4b5e31'], [-185, 46, 13, '#633921'], [-185, 42, 7, '#976124'],
  ]) {
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.beginPath();
    c.moveTo(0, top);
    c.lineTo(0, top + length);
    c.stroke();
  }
  for (const side of [-1, 1]) {
    c.scale(side, 1);
    c.beginPath();
    c.moveTo(0, 2);
    c.quadraticCurveTo(3, -77, 45, -114);
    c.quadraticCurveTo(19, -82, 3, 0);
    c.fillStyle = side < 0 ? '#355039' : '#637833';
    c.fill();
    c.lineWidth = 1.6;
    c.strokeStyle = '#e5c455';
    c.stroke();
  }
  c.restore();
}

function minnow(c, trick, t, x, y) {
  // A little arc above the ripples. On the way back, try a somersault.
  const lift = 4 * t * (1 - t);
  const backwards = trick % 2 === 0;
  c.save();
  c.translate(Math.min(790, Math.max(170, x)), Math.max(416, Math.min(586, y)));
  c.scale(backwards ? -1 : 1, 1);
  ring(c, 0, 7, 86 * lift, '#16546a77', 4);
  c.translate(228 * (t - .5), 42 - 132 * lift);
  c.rotate((t - .5) * 3 + (backwards ? tau * t : 0));
  c.scale(Math.min(1, lift * 2), Math.min(1, lift * 2));
  c.lineJoin = 'round';
  c.lineWidth = 3;
  c.strokeStyle = '#86411e';
  function paint(path, colour) {
    const p = new Path2D(path);
    c.fillStyle = colour;
    c.fill(p);
    c.stroke(p);
  }
  c.save();
  c.translate(-27, 0);
  c.rotate(.29 * Math.sin(6 * Math.PI * t));
  paint('M3 0 Q-7 -17 -26 -20 Q-26 -7 -18 0 Q-28 10 -26 19 Q-8 15 3 0Z', '#ff8834');
  c.restore();
  paint('M-19 -10 Q-28 -30 -10 -27 Q7 -24 11 -16', '#f07522');
  const gold = c.createLinearGradient(0, -19, 0, 16);
  gold.addColorStop(0, '#eb5821');
  gold.addColorStop(.56, '#ffb326');
  gold.addColorStop(1, '#fff3ab');
  paint('M-32 0 Q-6 -28 22 -15 Q43 -2 24 12 Q-9 27 -32 0Z', gold);
  paint('M-3 2 Q-8 14 -18 9 Q-15 -3 -3 2', '#ff8938');
  paint('M15 6 Q21 12 27 5', '#ffdb62');
  paint('M11 -6 a7 8 0 1 0 14 0 a7 8 0 1 0 -14 0', '#fffce3');
  c.fillStyle = '#233345';
  c.beginPath();
  c.arc(20, -7, 4, 0, tau);
  c.fill();
  c.fillStyle = '#fff9cb';
  for (const [dx, dy] of [[21,-9],[-8,-6],[0,-9],[-1,-3]]) {
    c.beginPath();
    c.arc(dx, dy, 1.8, 0, tau);
    c.fill();
  }
  if (backwards) {
    c.strokeStyle = '#214438';
    paint('M1 -17 L-9 -33 L6 -28 L13 -43 L21 -27 L32 -32 L26 -15 Q13 -20 1 -17', '#ffe76b');
  }
  c.restore();
}

// The whole top half is the source for the image in the water. Keep the
// reflection attached to the toes even while the neck and wings are moving.
export function heronPond(canvas) {
  const c = canvas.getContext('2d');
  const sky = document.createElement('canvas');
  sky.width = canvas.width;
  sky.height = canvas.height / 2;
  const birds = sky.getContext('2d');
  const unit = canvas.width / 960;
  c.scale(unit, unit);
  birds.scale(unit, unit);

  function above(flock) {
    birds.clearRect(0, 0, 960, 320);
    flock.forEach((pose, bird) => {
      const size = [1.08, .93, .76][bird];
      birds.save();
      birds.translate(pose.x, 320);
      birds.scale(bird === 2 ? -size : size, size);
      drawHeron(birds, {bird, ...pose});
      birds.restore();
    });
    reed(birds, 5, 320, .79, .37);
    reed(birds, 928, 320, .84, -.16);
    reed(birds, 955, 320, .61, -.55);
  }

  function paint(flock, splash) {
    c.clearRect(0, 0, 960, 640);
    c.drawImage(sky, 0, 0, 960, 320);
    c.save();
    c.translate(0, 640);
    c.scale(1, -1);
    c.globalAlpha = .56;
    if (!splash) c.drawImage(sky, 0, 0, 960, 320);
    else {
      const {x, y, t} = splash;
      // Expand the disturbed patch from the fingertip. Offset thin bands
      // within it, leaving the rest of the pond still.
      const radius = 80 + 560 * t;
      for (let row = 0; row < 320; row += 5) {
        const dy = 640 - row - y;
        const span = Math.sqrt(Math.max(0, radius ** 2 - (1.65 * dy) ** 2));
        const left = Math.max(0, x - span), right = Math.min(960, x + span);
        const shift = Math.sin(row * .42 + 26 * t) * 36 * (1 - t) * Math.min(1, span / 90);
        function band(a, b, offset) {
          if (b > a) c.drawImage(sky, a * unit, row * unit, (b - a) * unit, 5 * unit,
            a + offset, row, b - a, 5);
        }
        band(0, left, 0);
        band(left, right, shift);
        band(right, 960, 0);
      }
    }
    c.restore();
    for (const {x} of flock) {
      ring(c, x, 320, 56, '#24493488', 5, .24, 3.2);
      ring(c, x, 320, 58, '#fff9ce', 3, 0, 2.86);
      ring(c, x, 320, 83, '#fff8bc', 2, 2.6, 5);
      ring(c, x + 2, 325, 72, '#fff5b3', 3, .06, .98);
      ring(c, x - 16, 372, 47, '#fffbdb81', 2.5, .15, 2.7);
    }
    if (!splash) return;
    const {x, y, t, trick} = splash;
    c.save();
    c.beginPath();
    c.rect(0, 320, 960, 320);
    c.clip();
    c.globalAlpha = Math.min(1, (1 - t) * 3);
    for (let i = 0; i < 3; i++) {
      const radius = 10 + i * 17 + (90 + i * 100) * t;
      ring(c, x, y + 4, radius, '#24576e99', 6 - i);
      ring(c, x, y, radius, '#fffce3', 4 - i);
    }
    c.restore();
    minnow(c, trick, t, x, y);
  }
  return {above, paint};
}
