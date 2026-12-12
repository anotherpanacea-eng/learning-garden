import {paintEmber} from './paint.mjs';
import {repeatPart, pitches} from './ribbon-core.mjs';

const ink = 0x602e23, cream = 0xfff4d3;
const steps = [392, 493.88, 587.33, 659.25, 783.99];

// Each painted morsel supplies one beat, with a little air between plates.
function setTable(g, {guests, bites}, x, y) {
  const w = Math.max(58, guests * 30 + 6), left = x - w / 2;
  g.fillStyle(0x533720, .27).fillEllipse(x + 2, y + 15, w + 8, 13);
  for (const foot of [left + 5, left + w - 12]) {
    g.fillStyle(ink).fillRoundedRect(foot, y + 5, 7, 12, 2);
    g.fillStyle(0xc58438).fillRect(foot + 1, y + 7, 3, 8);
  }
  g.fillStyle(ink).fillRoundedRect(left, y - 13, w, 26, 5);
  g.fillStyle(0xc53930).fillRoundedRect(left + 1, y - 12, w - 2, 24, 5);
  g.fillStyle(cream).fillRoundedRect(left + 1, y - 12, w - 2, 19, 4);
  for (let i = 2; i < w - 4; i += 8) {
    g.fillStyle(0xf88556).fillRect(left + i, y + 5, 4, 4);
    g.fillStyle(0xffe5aa).fillRect(left + i + 4, y + 8, 4, 3);
  }
  paintEmber(g, x, y - 11);
  // A thread of steam beside each wing.
  for (const side of [-1, 1]) {
    const a = x + 27 * side;
    g.lineStyle(1.7, 0xfff9df, .88).lineBetween(a, y - 13, a + side * 2, y - 17)
      .lineBetween(a + side * 2, y - 17, a, y - 21).lineBetween(a, y - 21, a + side, y - 24);
  }

  const beats = [];
  for (let i = 0; i < guests; i++) {
    const cx = x + (i - (guests - 1) / 2) * 30;
    g.fillStyle(0x284745).fillEllipse(cx, y, 29, 18);
    g.fillStyle(0x42a9a7).fillEllipse(cx, y - 1, 27, 15);
    g.fillStyle(0xc1f9dd).fillEllipse(cx, y - 2, 24, 12);
    // Back row first, then front. Keep three in a triangle and four in pairs.
    const back = bites < 3 ? 0 : bites === 3 ? 1 : 2;
    for (let n = 0; n < bites; n++) {
      const high = n < back, count = high ? back : bites - back;
      const bx = cx + (n - (high ? 0 : back) - (count - 1) / 2) * 8.7;
      const by = y + (high ? -6.4 : back ? .9 : -2);
      g.fillStyle(ink).fillEllipse(bx, by, 8.7, 8.4);
      g.fillStyle(0xffa332).fillCircle(bx, by + .25, 3.35);
      g.fillStyle(0xfffbe9).fillEllipse(bx, by - 1, 7, 3.7).fillCircle(bx, by - 2.6, 1.9);
      beats.push({x: bx, y: by, pitch: steps[n], delay: n + 1 === bites ? 475 : 275});
    }
  }
  return beats;
}

function tieGate(g, line, x, y) {
  const width = line.length * 14 + 14;
  g.fillStyle(0x57321d, .21).fillEllipse(x, y + 19, width + 10, 8);
  for (const side of [-1, 1]) {
    const post = x + width / 2 * side;
    g.fillStyle(ink).fillRoundedRect(post - 3.5, y - 11, 7, 32, 2).fillCircle(post, y - 12, 5);
    g.fillStyle(0xea9548).fillRect(post - 2, y - 10, 3, 28).fillCircle(post, y - 12, 4);
    g.fillStyle(0xffea84).fillCircle(post - .5, y - 13, 2.5);
  }
  g.fillStyle(ink).fillRect(x - width / 2, y - 8, width, 5);
  g.fillStyle(0xe4ac57).fillRect(x - width / 2, y - 7, width, 2);
  return line.map((colour, i) => {
    const cx = x + (i - (line.length - 1) / 2) * 14;
    const silk = {red: 0xc72b41, blue: 0x2163a4, gold: 0xffbf35}[colour];
    for (const inset of [0, 1]) {
      const l = cx - 6.5 + inset, r = cx + 6.5 - inset;
      g.fillStyle(inset ? silk : ink).fillRoundedRect(l, y - 10 + inset, r - l, 21 - 2 * inset, 2)
        .fillTriangle(l, y + 8, l, y + 16 - inset * 2, cx + 2, y + 8)
        .fillTriangle(r, y + 8, r, y + 16 - inset * 2, cx - 2, y + 8);
    }
    g.fillStyle(cream, .52).fillRect(cx - 4.5, y - 8, 9, 2);
    g.fillStyle(ink, .48).fillRect(cx - 5.5, y - 5, 11, 2);
    if (colour === 'red') {
      g.fillStyle(cream).fillCircle(cx - 2, y, 2).fillCircle(cx + 2, y + 5, 2);
    } else if (colour === 'blue') {
      g.lineStyle(2.3, 0xd9f8ff).lineBetween(cx - 5, y + 5, cx + 3, y - 2)
        .lineBetween(cx - 2, y + 10, cx + 5, y + 3);
    } else {
      g.fillStyle(ink).fillTriangle(cx, y - 2.8, cx - 3.6, y + 7.5, cx + 1, y + 4)
        .fillTriangle(cx, y - 2.8, cx + 3.6, y + 7.5, cx - 1, y + 4)
        .fillTriangle(cx - 5.5, y + 1, cx + 5.5, y + 1, cx, y + 5);
    }
    return {x: cx, y: y + 2, pitch: pitches[colour], delay: 300};
  });
}

export function attachSquare(scene, cafe, gate, bird, audio) {
  const goods = scene.add.graphics().setDepth(-.22);
  const light = scene.add.graphics().setDepth(-.21);
  const perch = bird.y;
  let supper, ribbons, timer, hop, current;
  function land() {
    hop?.stop();
    hop = null;
    bird.setY(perch).setAngle(0);
  }
  scene.still.addEventListener('change', land);
  function stop() {
    if (!current) return;
    clearTimeout(timer);
    audio.stopNotes();
    light.clear();
    land();
    current.classList.remove('counting');
    current = null;
  }
  function place(round) {
    stop();
    goods.clear();
    supper = round.supper && setTable(goods, round.supper, cafe.x - 26, cafe.y + 39);
    ribbons = round.ribbons && tieGate(goods, repeatPart(round.ribbons), gate.x - 55, gate.y + 23);
  }
  function play(id, button) {
    stop();
    const meal = id === 'cafe', beats = meal ? supper : ribbons;
    if (!beats) return;
    current = button;
    current.classList.add('counting');
    function beat(i) {
      if (i === beats.length) return stop();
      const {x, y, pitch, delay} = beats[i];
      light.clear();
      if (meal) {
        light.lineStyle(3.5, 0x792a2c).strokeCircle(x, y, 5.8);
        light.lineStyle(2.2, 0xfff759).strokeCircle(x, y, 5.8);
        light.fillStyle(0xfffbca).fillCircle(x, y - .5, 3.5);
      } else {
        light.lineStyle(4, ink).strokeRoundedRect(x - 7, y - 13, 14, 28, 3);
        light.lineStyle(2.6, 0xfffa82).strokeRoundedRect(x - 7, y - 13, 14, 28, 3);
        light.fillStyle(ink).fillTriangle(x - 6, y + 23, x, y + 15, x + 6, y + 23);
        light.fillStyle(cream).fillTriangle(x - 3.5, y + 22, x, y + 17, x + 3.5, y + 22);
        land();
        if (!scene.still.matches) {
          hop = scene.tweens.add({targets: bird, y: perch - 6, angle: i % 2 ? 12 : -12,
            yoyo: true, duration: 115, ease: 'Sine.Out'});
        }
      }
      audio.playSound(pitch, pitch, meal ? .19 : .29, 'pluck');
      timer = setTimeout(() => beat(i + 1), delay);
    }
    beat(0);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {place, play, stop};
}
