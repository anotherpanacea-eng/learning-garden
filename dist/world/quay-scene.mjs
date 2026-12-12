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

export function createQuayScene(canvas, handle, overlay) {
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
  let state, started, frame, from, boatX = 540, pulling, drift = 0;

  // One surface spans the address and the painting. Map both ends of the
  // string through the same CSS rectangles, including during pinch zoom.
  function pullLayer() {
    if (overlay.hidden) {
      const view = window.visualViewport;
      const w = Math.ceil(view?.width ?? innerWidth), h = Math.ceil(view?.height ?? innerHeight);
      const d = Math.min(2, devicePixelRatio * (view?.scale ?? 1), 2048 / Math.max(w, h));
      Object.assign(overlay.style, {
        left: (view?.offsetLeft ?? 0) + 'px', top: (view?.offsetTop ?? 0) + 'px',
        width: w + 'px', height: h + 'px',
      });
      overlay.width = Math.ceil(w * d);
      overlay.height = Math.ceil(h * d);
      overlay.hidden = false;
    }
    const art = canvas.getBoundingClientRect(), layer = overlay.getBoundingClientRect();
    const dx = overlay.width / layer.width, dy = overlay.height / layer.height;
    const pen = overlay.getContext('2d');
    pen.resetTransform();
    pen.clearRect(0, 0, overlay.width, overlay.height);
    pen.setTransform(dx * art.width / 1080, 0, 0, dy * art.height / 800,
      dx * (art.left - layer.left), dy * (art.top - layer.top));
    return pen;
  }

  function putDown() {
    pulling = null;
    if (!overlay.hidden) {
      overlay.hidden = true;
      overlay.width = 0;
    }
  }

  function draw(now) {
    const {gift, reply, example, last, drop} = state;
    const layer = pulling && pullLayer();
    const moving = !reduced.matches && !pulling;
    const time = !moving ? 1 : unit((now - started) / (reply ? 1150 : example ? 1300 : 480));
    const target = reply ? houseX(reply.sign) : 540;
    const end = reply && windowY(reply.level);
    const sail = ease(unit(time * (reply ? 3 : 1)));
    const wait = drop ? .04 : .24;
    const ring = unit((time - wait) / (1 - wait));
    const bob = sail < 1 ? sin(PI * sail) : 0;
    let wake;
    if (pulling) {
      const next = Math.min(900, Math.max(180, pulling.x));
      if (Math.abs(next - boatX) > 2) drift = Math.sign(next - boatX);
      boatX = next;
      wake = reduced.matches ? 0 : drift;
    } else {
      boatX = blend(from, target, sail);
      wake = drop ? drift * (1 - sail) : Math.sign(target - from) * bob;
    }
    const lean = .75 * wake + (reply ? .88 * sin(5 * PI * time) * (1 - time) : 0);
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
      if (reply.result === 'gift' && ring > .2) {
        const size = 130 * ease(unit((ring - .2) / .13));
        paintGift(c, gift, target + 65, end + 25, size, unit((ring - .25) / .75));
      }
    }
    const splash = reply?.result === 'gift' ? sin(PI * ring) : .4 * bob;
    paintBoat(c, boatX, height, {splash, lean, wake});
    const knotX = boatX + 74 - 2 * lean, knotY = height + 39 + 3.5 * lean;
    const flight = drop ? .18 : .39;
    if (pulling) {
      string(layer, knotX, knotY, pulling.x, pulling.y);
      paintCard(layer, gift, pulling.x, pulling.y, 138, 1);
    } else if (reply && time < flight) {
      // A release folds into the window from the finger. Only a tap
      // launches a card from the boat.
      const lift = ease(time / flight);
      const a = blend(drop?.x ?? x, target, lift);
      const b = blend(drop?.y ?? y, end, lift) - (drop ? 0 : 64 * sin(PI * lift));
      string(c, knotX, knotY, a, b);
      paintCard(c, gift, a, b, 138 - 56 * lift, drop ? 1 - lift : 0);
    } else {
      // A loop of the same cord peeks out above the card before a pull.
      c.save();
      c.beginPath();
      c.moveTo(x - 12, y - 63);
      c.bezierCurveTo(x - 39, y - 112, x + 42, y - 112, x + 12, y - 63);
      c.lineWidth = 12;
      c.strokeStyle = '#5b3029';
      c.stroke();
      c.lineWidth = 6;
      c.strokeStyle = '#fff19f';
      c.stroke();
      c.restore();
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
      putDown();
      if (!next.drop) drift = 0;
      from = boatX;
      started = performance.now();
      draw(animate ? started : Infinity);
    },
    pull(point) {
      if (!state) return;
      cancelAnimationFrame(frame);
      pulling = point;
      draw(Infinity);
    },
    destroy() {
      putDown();
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', settle);
      shore.width = canvas.width = 0;
      state = null;
    },
  };
}
