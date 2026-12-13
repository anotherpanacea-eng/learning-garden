import {envelope, hatInMarsh, paintNuria} from './paint.mjs';
import {reedPitch} from './reed.mjs';

const ink = 0x563225, yellow = 0xffdd70;

// A little leather pocket on the landing. The old letter stays here
// until the new one lands, even though the farm already has the new seal.
function pocket(g, x, y, seal) {
  g.clear();
  // The satchel hangs on a short rail fastened to the pier.
  g.fillStyle(0x164440, .34).fillEllipse(x + 4, y + 21, 53, 8);
  g.fillStyle(ink).fillRoundedRect(x - 36, y - 5, 65, 9, 2);
  g.fillStyle(0xb16a34).fillRect(x - 35, y - 4, 63, 6);
  g.fillStyle(0xffcc7f).fillRect(x - 35, y - 4, 63, 2);
  for (const a of [x - 23, x + 23]) {
    g.fillStyle(ink).fillRoundedRect(a - 4, y - 10, 8, 31, 3);
    g.fillStyle(0xbc7e47).fillRect(a - 3, y - 10, 4, 29);
    g.fillStyle(ink).fillEllipse(a, y - 10, 10, 7);
    g.fillStyle(0xfacd81).fillEllipse(a, y - 10, 8, 5);
    g.fillStyle(0x965730).fillEllipse(a, y - 10, 4, 2.4);
    g.lineStyle(1.5, 0xffce78).lineBetween(a - 4, y + 6, a + 4, y + 4)
      .lineBetween(a - 4, y + 9, a + 4, y + 7);
    g.lineStyle(1.6, 0xf9ffe7, .82).lineBetween(a - 6, y + 20, a, y + 21);
  }
  g.fillStyle(ink).fillRoundedRect(x - 19, y - 9, 38, 25, 4);
  g.fillStyle(0x275357).fillRoundedRect(x - 17, y - 7, 34, 20, 3);
  if (seal) envelope(g, x, y - 2, seal);
  g.fillStyle(ink).fillRoundedRect(x - 19, y + 6, 38, 10, 4);
  g.fillStyle(0x408785).fillRoundedRect(x - 17, y + 7, 34, 7, 3);
  g.lineStyle(1.5, 0x9de1c1).lineBetween(x - 15, y + 8, x + 15, y + 8);
  for (const side of [-13, 13]) g.fillStyle(yellow).fillCircle(x + side, y + 11, 1.4);
  g.fillStyle(0x9e5534).fillRoundedRect(x - 3, y + 7, 6, 8, 1);
  g.fillStyle(yellow).fillRect(x - 2, y + 10, 4, 2);
}

export function attachRiverbank(scene, market, marsh, ferry, audio) {
  const stall = scene.add.graphics().setDepth(-.22);
  stall.fillStyle(0x533720, .27).fillEllipse(market.x - 68, market.y + 20, 35, 10);
  paintNuria(stall, market.x - 68, market.y + 20);
  const pond = scene.add.graphics().setDepth(-.22);
  const splash = scene.add.graphics().setDepth(-.2);
  const pouch = scene.add.graphics().setDepth(-.22);
  const letter = scene.add.graphics().setDepth(.85);
  const dockX = ferry.x + 55, dockY = ferry.y - 15;
  let marks, calling, timer, seal, flight = null;

  function land() {
    cancelAnimationFrame(flight);
    flight = null;
    letter.clear();
    pocket(pouch, dockX, dockY, seal);
  }

  function stop() {
    if (flight !== null) land();
    stopCalls();
  }

  function stopCalls() {
    if (!calling) return;
    clearTimeout(timer);
    audio.stopNotes();
    splash.clear();
    calling.classList.remove('counting');
    calling = null;
  }

  function place(round, handingOver) {
    stop();
    pond.clear();
    marks = round.marsh && hatInMarsh(pond, round.marsh, marsh.x - 14, marsh.y + 30);
    seal = round.mail?.delivered;
    if (!handingOver || scene.still.matches || document.hidden || !seal) return land();

    // The satchel changes hands when the traveller faces the other way.
    const x = scene.hero.x - 20 * scene.hero.scaleX, y = scene.hero.y - 14;
    const start = performance.now();
    envelope(letter, 0, 0, seal);
    function toss(now) {
      const t = Math.max(0, (now - start) / 620);
      if (t >= 1) return land();
      const lift = 4 * t * (1 - t);
      letter.setPosition(x + (dockX - x) * t, y + (dockY - 2 - y) * t - 64 * lift)
        .setAngle(-18 * Math.sin(2 * Math.PI * t));
      flight = requestAnimationFrame(toss);
    }
    toss(start);
  }

  function listen(button) {
    stop();
    if (!marks) return;
    calling = button;
    calling.classList.add('counting');
    function call(i) {
      const {level, x, y} = marks[i];
      const note = reedPitch(level);
      splash.clear();
      splash.lineStyle(4, ink).strokeCircle(x, y, 7.5);
      splash.lineStyle(2.5, 0xfff991).strokeCircle(x, y, 7.5);
      const throat = marsh.x - 14;
      splash.fillStyle(0xfbe398).fillEllipse(throat, marsh.y + 29, 15, 10);
      splash.fillStyle(ink).fillCircle(throat, marsh.y + 27, 2);
      audio.playSound(note, note * .73, .38, 'croak');
      timer = setTimeout(() => {
        splash.clear();
        timer = setTimeout(i ? stop : () => call(1), 180);
      }, 600);
    }
    call(0);
  }
  scene.still.addEventListener('change', () => { if (flight !== null) land(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {place, listen, stopCalls, stop};
}
