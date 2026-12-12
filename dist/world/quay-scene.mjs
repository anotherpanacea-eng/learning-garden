import {signs, address} from './quay-core.mjs';
import {paintQuay, paintVisitor, paintSign} from './quay-houses.mjs';
import {paintBoat, paintCard, paintGift} from './bell-boat.mjs';

export const houseX = sign => 180 + 360 * signs.indexOf(sign);
export const windowY = level => level === 'above' ? 178 : 462;
const {PI, sin} = Math;
const unit = n => Math.min(1, Math.max(0, n));
const blend = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);

export function token(code, isSign = false) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 120;
  canvas.setAttribute('aria-hidden', 'true');
  const paint = isSign ? paintSign : paintGift;
  paint(canvas.getContext('2d'), code, 60, 60, 113);
  return canvas;
}

function route(c, card, t) {
  const {sign, level} = address(card);
  const x = houseX(card.from), y = 320;
  const end = houseX(sign), stop = windowY(level);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  c.arc(x, y, 76, 0, 2 * PI);
  c.moveTo(x + Math.sign(end - x) * 76, y);
  c.lineTo(end, y);
  c.lineTo(end, stop);
  for (const [width, ink] of [[19, '#603429'], [12, '#fff0a2']]) {
    c.lineWidth = width;
    c.strokeStyle = ink;
    c.stroke();
  }
  c.fillStyle = '#6c392b';
  c.beginPath();
  c.arc(blend(x, end, unit(t * 1.6)), blend(y, stop, unit((t - .625) / .375)), 22, 0, 2 * PI);
  c.fill();
  c.strokeStyle = '#ffcb4b';
  c.lineWidth = 9;
  c.stroke();
  c.restore();
}

function string(c, x, y, a, b) {
  c.save();
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(blend(x, a, .58), Math.min(y + 20, blend(y, b, .38) + 105), a, b);
  c.strokeStyle = '#592f21';
  c.lineWidth = 7;
  c.stroke();
  c.strokeStyle = '#ffcf7e';
  c.lineWidth = 3;
  c.stroke();
  c.restore();
}

export function createQuayScene(canvas, handle) {
  const shore = document.createElement('canvas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const surface of [canvas, shore]) {
    surface.width = 1620;
    surface.height = 1200;
    const c = surface.getContext('2d');
    c.scale(1.5, 1.5);
    c.lineJoin = c.lineCap = 'round';
  }
  paintQuay(shore.getContext('2d'));
  const c = canvas.getContext('2d');
  let state, started, frame, from, boatX = 540, pulling;

  function draw(now) {
    const {gift, reply, example, last} = state;
    const moving = !reduced.matches && !pulling;
    const time = !moving ? 1 : unit((now - started) / (reply ? 1150 : example ? 1300 : 480));
    const target = reply ? houseX(reply.sign) : 540;
    const end = reply && windowY(reply.level);
    const sail = ease(unit(time * (reply ? 3 : 1)));
    const ring = unit((time - .24) / .76);
    const bob = sin(PI * sail);
    boatX = pulling ? Math.min(900, Math.max(180, pulling.x)) : blend(from, target, sail);
    const height = 677 - 6 * bob;
    const x = boatX + 80, y = height - 6;
    handle.style.left = x / 10.8 + '%';
    handle.style.top = y / 8 + '%';
    c.drawImage(shore, 0, 0, 1080, 800);

    // The last gift waits on the sill, even on the next round. A new
    // arrival uses the whole window while the shutters are opening.
    if (last && !(reply?.sign === last.sign && reply.level === last.level)) {
      paintGift(c, last.gift, houseX(last.sign) + 93, windowY(last.level) + 35, 87);
    }
    if (example && !reply) route(c, example, ease(time));
    // A pigeon sends the reader back to the first symbol on the card.
    // With a sideways arrow this can be a different house from the goal.
    if (reply?.result === 'pigeon' && !pulling) {
      c.save();
      c.beginPath();
      c.arc(houseX(state.fromSign), 320, 79 + 6 * sin(PI * ring), 0, 2 * PI);
      c.lineWidth = 15;
      c.strokeStyle = '#6b3027';
      c.stroke();
      c.lineWidth = 9;
      c.setLineDash([13, 14]);
      c.strokeStyle = '#fff297';
      c.stroke();
      c.restore();
    }
    if (reply && ring > 0) {
      paintVisitor(c, target, end, reply.result, ring);
      if (reply.result === 'gift') {
        paintGift(c, gift, target + 65, end + 25, 130, unit((ring - .25) / .75));
      }
    }
    const splash = reply?.result === 'gift' ? sin(PI * ring) : .4 * bob;
    paintBoat(c, boatX, height, {splash, lean: Math.sign(target - from) * bob});
    if (pulling) {
      string(c, x, y + 45, pulling.x, pulling.y);
      paintCard(c, gift, pulling.x, pulling.y, 130);
    } else if (reply && time < .39) {
      const lift = ease(unit(time / .39));
      const a = blend(x, target, lift), b = blend(y, end, lift) - 64 * sin(PI * lift);
      string(c, x, y + 45, a, b);
      paintCard(c, gift, a, b, 138 - 56 * lift);
    } else {
      paintCard(c, gift, x, y, 138);
    }
    if (time < 1) frame = requestAnimationFrame(draw);
  }

  function settle() {
    if (state && reduced.matches) {
      cancelAnimationFrame(frame);
      draw(performance.now());
    }
  }
  reduced.addEventListener('change', settle);
  return {
    show(next, animate = true) {
      cancelAnimationFrame(frame);
      state = next;
      pulling = null;
      from = boatX;
      started = performance.now();
      draw(animate ? started : Infinity);
    },
    pull(point) {
      cancelAnimationFrame(frame);
      pulling = point;
      draw(Infinity);
    },
    destroy() {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', settle);
      shore.width = canvas.width = 0;
      state = null;
    },
  };
}
