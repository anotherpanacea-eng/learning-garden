import {SCHOOLS} from './core.mjs';
import {makeTrail} from './star-trail.mjs';
import {drawCharm, drawFountain, drawTrail} from './sky-loom.mjs';
import {drawHat, drawWhale} from './whale.mjs';

const byId = id => document.getElementById(id);
const clamp = (x, low, high) => Math.min(Math.max(x, low), high);
const tau = Math.PI * 2;
const hats = ['crown', 'flower', 'bow'];
const skies = [
  [[.19, .48], [.5, .22], [.81, .49]],
  [[.81, .42], [.15, .56], [.38, .25]],
  [[.51, .56], [.83, .25], [.17, .3]],
];

function glow(c, x, y, radius, color) {
  const light = c.createRadialGradient(x, y, 0, x, y, radius);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  c.fillStyle = light;
  c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function spark(c, x, y, size, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - size);
  for (const [dx, dy] of [[.7, 0], [0, 1], [-.7, 0], [0, -1]]) {
    c.quadraticCurveTo(x, y, x + size * dx, y + size * dy);
  }
  c.fill();
}

function twilight(c, width, height, t) {
  c.save();
  c.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i++) {
    const y = height * (.06 + .05 * i);
    const light = c.createLinearGradient(0, y - height * .06, 0, y + height * .37);
    light.addColorStop(0, ['#9b47e68a', '#37dff785', '#5dffc95c'][i]);
    light.addColorStop(1, 'transparent');
    c.fillStyle = light;
    c.beginPath();
    c.moveTo(0, y);
    c.bezierCurveTo(width * .34, y + height * (.47 + .09 * Math.sin(t * .32 + i)),
      width * .73, y - .42 * height, width, y + height * (.09 + .05 * Math.cos(t * .35 + i)));
    c.lineTo(width, height);
    c.lineTo(0, height);
    c.fill();
  }
  for (let i = 1; i < 125; i++) {
    const x = width * (i * .618034 % 1), y = height * ((i * i * .14283926 + i * .39) % 1);
    const r = 1 + .32 * Math.cos(t * 1.4 + i);
    if (i % 5) {
      c.fillStyle = i % 3 ? '#ffedb997' : '#a4eaffb0';
      c.fillRect(x, y, r * 1.5, r * 1.5);
    } else spark(c, x, y, r * (3 + i % 6), '#ffefbcdc');
  }
  c.restore();
}

// The face stays at the centre of its tap target, even while the hat bobs.
function star(c, {x, y, id}, radius, awake, t, pop = 0) {
  c.save();
  c.translate(x, y);
  c.scale(radius / 32, radius / 32);
  glow(c, 0, 0, awake ? 83 : 60, awake ? '#ffcc41ce' : '#d3a2ff9e');
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8 - .3;
    const r = 44 + (1 - pop) * 38;
    if (pop > 0) spark(c, r * Math.cos(a), r * Math.sin(a), 17 * pop, '#fff8bd');
    if (awake && i % 2) spark(c, 37 * Math.cos(a), 40 * Math.sin(a), 7 + 3 * Math.cos(t * 3 + i), '#fffbea');
  }
  c.rotate(.056 * Math.sin(t * 1.6 + x));
  c.scale(1 + .18 * pop, 1 + .18 * pop);
  const gold = c.createLinearGradient(0, -20, 0, 28);
  gold.addColorStop(0, awake ? '#fffed0' : '#ffefaa');
  gold.addColorStop(.57, awake ? '#ffea57' : '#ffc77c');
  gold.addColorStop(1, awake ? '#ff9d10' : '#ec917a');
  c.fillStyle = gold;
  c.strokeStyle = '#522954';
  c.lineJoin = c.lineCap = 'round';
  c.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = k * Math.PI / 5;
    const r = k % 2 ? 19 : 31;
    c.lineTo(Math.sin(a) * r, -Math.cos(a) * r);
  }
  c.closePath();
  c.lineWidth = 8;
  c.stroke();
  c.lineWidth = 4;
  c.strokeStyle = '#fff9ca';
  c.stroke();
  c.fill();
  c.lineWidth = 2.6;
  c.strokeStyle = '#512645';
  for (const side of [-1, 1]) {
    const x = 10 * side;
    c.fillStyle = '#ff8b70';
    c.beginPath();
    c.ellipse(x * 1.38, 6, 4, 2.7, 0, 0, tau);
    c.fill();
    c.beginPath();
    if (awake) {
      c.fillStyle = '#452145';
      c.ellipse(x, 0, 3.2, 4.9, 0, 0, tau);
      c.fill();
      c.beginPath();
      c.fillStyle = '#fff';
      c.arc(x + 1, -1.7, 1.5, 0, tau);
      c.fill();
    } else {
      c.moveTo(x - 4, 0);
      c.quadraticCurveTo(x, 5, x + 4, 0);
      c.stroke();
    }
  }
  c.beginPath();
  if (awake) {
    c.moveTo(-4, 6);
    c.quadraticCurveTo(0, 12, 4, 6);
  } else {
    c.arc(0, 8, 1.6, 0, tau);
    c.fillStyle = '#512645';
    c.fill();
    c.font = 'bold 18px Georgia';
    c.fillStyle = '#fffadd';
    c.fillText('z', 28, -16);
    c.fillText('Z', 37, -27 + Math.sin(t * 2) * 3);
  }
  c.stroke();
  c.translate(0, -17 + Math.sin(t * 2 + x));
  c.rotate(-.12);
  c.scale(.42, .42);
  drawHat(c, id);
  c.restore();
}

function arrow(c, from, to, radius) {
  c.save();
  c.translate((from.x + to.x) / 2, (from.y + to.y) / 2);
  c.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  c.beginPath();
  c.moveTo(-radius * .5, -radius);
  c.lineTo(radius * .58, 0);
  c.lineTo(-radius * .5, radius);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = '#31204b';
  c.lineWidth = 8;
  c.stroke();
  c.strokeStyle = '#fffcad';
  c.lineWidth = 4;
  c.stroke();
  c.restore();
}

function example(c) {
  c.save();
  c.scale(2, 2);
  for (const turn of [1, -1]) {
    c.save();
    c.translate(turn === 1 ? 0 : 480, turn === 1 ? 77 : 212);
    c.scale(turn, 1);
    const from = {x: 40, y: 0}, to = {x: 224, y: 0};
    drawTrail(c, [from, to], {school: 'visions', time: 0, scale: .78, still: true});
    arrow(c, from, to, 12);
    star(c, {...from, id: turn === 1 ? 'crown' : 'bow'}, 29, true, 0);
    const hat = turn === 1 ? 'bow' : 'crown';
    star(c, {...to, id: hat}, 29, true, 0);
    c.translate(402, 6);
    c.scale(.46, .46);
    drawWhale(c, {turn: 1, hat});
    c.restore();
  }
  c.restore();
}

// The hat rides on the same brim as the traveller, even on the broom.
// Draw the whale's three originals once and keep this loan out of the farm.
function lendHats(scene) {
  const sheet = scene.textures.createCanvas('star-hats', 144 * hats.length, 96);
  const brush = sheet.getContext();
  hats.forEach((hat, i) => {
    sheet.add(hat, 0, 144*i, 0, 144, 96);
    brush.save();
    brush.translate(144*i + 72, 82);
    drawHat(brush, hat);
    brush.restore();
  });
  sheet.refresh();
  const trim = scene.add.image(0, 0, 'star-hats', 'crown').setOrigin(.5, 82/96).setScale(.23).setVisible(false);
  const stars = scene.add.graphics().setVisible(false);
  for (const [x,y,r] of [[-19,-6,5],[17,-14,4],[9,-24,3],[-11,-21,3]]) {
    stars.fillStyle(0xffed85).fillPoints([[0,-1.6],[.26,-.3],[1,0],[.26,.3],[0,1.6],[-.26,.3],[-1,0],[-.26,-.3]]
      .map(([dx,dy]) => ({x:x+r*dx,y:y+r*dy})), true);
    stars.fillStyle(0xfffdf1).fillCircle(x,y,r*.44);
  }
  scene.hero.brim.add([trim, stars]);

  let bounce, puff;
  function settle() {
    bounce?.stop();
    puff?.stop();
    trim.setY(0).setAngle(0);
    stars.setVisible(false);
  }
  scene.still.addEventListener('change', settle);
  return hat => {
    settle();
    trim.setVisible(!!hat);
    if (!hat) return;
    trim.setFrame(hat);
    if (scene.still.matches) return;
    trim.setY(-27).setAngle(-21);
    stars.setVisible(true).setY(4).setAlpha(1);
    bounce = scene.tweens.add({targets: trim, y: 0, angle: 0, duration: 650, ease: 'Bounce.Out'});
    puff = scene.tweens.add({targets: stars, y: -13, alpha: 0, delay: 180, duration: 660});
  };
}

// The leading light is the point that follows the line. The whale chases
// it at nose distance. It can turn around without tracing a second path.
export function attachSkyWhale(scene, {playSound, stopHearing, stopNotes}) {
  const wear = lendHats(scene);
  const wand = byId('whale-wand'), sky = byId('whale-sky'), field = byId('whale-field');
  const hint = byId('whale-hint'), turnButton = byId('whale-turn');
  const schoolButton = byId('whale-school'), status = byId('whale-status');
  const canvas = byId('whale-picture'), c = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const awake = new Set();
  let own, school, layout, stars, width, height, top, radius, size, light, hat;
  let route, points, distance, direction, turning, facing, tip, gesture;
  let frame, lastFrame, time, head, beat, happy, fountain, lastPitch, lastSong;

  function note(pitch) {
    const f = [294, 330, 392, 440, 494, 587, 660, 784][pitch];
    switch (school.id) {
      case 'music': playSound(f, f, .52, 'pluck'); break;
      case 'fire': playSound(.55 * f, .35 * f, .26, 'croak'); break;
      case 'earth': playSound(.5 * f, .5 * f, .57, 'hum'); break;
      case 'air': playSound(f, 1.5 * f, .31, 'peep'); break;
      case 'water': playSound(.5 * f, 1.3 * f, .18); break;
      case 'visions': playSound(.75 * f, f, .58, 'hum'); break;
      case 'invisible': playSound(1.5 * f, f, .32); break;
    }
  }

  function choose(magic) {
    school = magic;
    const icon = schoolButton.querySelector('canvas').getContext('2d');
    icon.setTransform(2, 0, 0, 2, 48, 48);
    icon.clearRect(-24, -24, 48, 48);
    drawCharm(icon, school.id);
    const label = schoolButton.querySelector('span');
    label.textContent = school.name;
    schoolButton.classList.toggle('own-magic', school === own);
    const next = SCHOOLS[(SCHOOLS.indexOf(school) + 1) % SCHOOLS.length];
    label.dataset.next = (next === own ? 'My ' : 'Try ') + next.name + ' ›';
    const current = (school === own ? 'My ' : 'Borrowed ') + school.name;
    schoolButton.setAttribute('aria-label', current + '. ' + (next === own ? 'Return to my ' : 'Borrow ') + next.name);
  }

  function report() {
    if (!route) {
      turnButton.removeAttribute('aria-description');
      status.textContent = 'Draw a trail or tap a star.';
      return;
    }
    const where = direction === 1 ? 'Out' : 'Back';
    turnButton.setAttribute('aria-description', direction === 1 ? 'Swim the same trail back.' : 'Swim the trail out again.');
    const who = hat ? 'a ' + hat + '!' : 'no hat yet';
    const done = awake.size === 3 ? ' All awake!' : '';
    status.textContent = where + (moving() ? '… ' : ' · ') + who + done;
  }

  function visit(id) {
    if (!awake.has(id) && awake.size === 2) {
      fountain = time;
      playSound(147, 294, 1.24, 'hum');
      playSound(220, 440, 1.13);
    }
    awake.add(id);
    byId(id + '-star').setAttribute('aria-pressed', 'true');
    hat = id;
    happy = time;
    const pitch = hats.indexOf(id) * 2 + 3;
    note(pitch);
    playSound([587, 880, 1175][hats.indexOf(id)], undefined, .84);
    report();
  }

  function moving() {
    return route && (direction === 1 ? distance < route.length : distance > 0);
  }

  // Use the entry edge for this direction, excluding the point we just
  // left. A turn inside a star doesn't wake that star a second time.
  function travel(to) {
    const previous = distance;
    distance = to;
    light = route.at(to);
    if (direction === 1) {
      for (const v of route.visits) if (v.start > previous && v.start <= to) visit(v.id);
    } else {
      for (let i = route.visits.length - 1; i >= 0; i--) {
        const v = route.visits[i];
        if (v.end < previous && v.end >= to) visit(v.id);
      }
    }
    if (!moving()) report();
  }

  // Look the way we're going, including at the very end of a trip.
  function aim() {
    const reach = 78 * size;
    const ahead = route.at(distance + direction * reach);
    const behind = route.at(distance - direction * reach);
    const dx = ahead.x - behind.x, dy = ahead.y - behind.y;
    const length = Math.hypot(dx, dy) || 1;
    // Curl towards us if the outside of this bend leaves no room
    // behind the nose. A small sideways wobble isn't a half turn.
    const space = dx > 0 ? light.x : width - light.x;
    const room = clamp((space - 180 * size) / (228 * size + radius), 0, 1);
    return {turn: clamp(dx / length * 2, -1, 1) * room, tip: -dy / length};
  }

  function swim(dt) {
    if (!route) return;
    if (motion.matches) {
      turning = 0;
      if (moving()) travel(direction === 1 ? route.length : 0);
      facing = aim().turn;
      tip = 0;
      return;
    }
    if (turning > 0) turning -= dt;
    else if (moving()) {
      const speed = clamp(Math.hypot(width, height) * .42, 210, 540);
      travel(clamp(distance + direction * speed * dt, 0, route.length));
    }
    const target = aim();
    facing += clamp(target.turn - facing, -dt * 4.8, dt * 4.8);
    tip += (target.tip * (moving() ? 1 : 0) - tip) * Math.min(1, dt * 7);
  }

  function launch(line) {
    const path = makeTrail(line, stars, radius);
    stopNotes();
    if (path.length < 1) return;
    route = path;
    points = line;
    distance = turning = 0;
    direction = 1;
    turnButton.disabled = false;
    for (const v of path.visits) if (v.start === 0 && hat !== v.id) visit(v.id);
    note(1);
    report();
    swim(0);
    paint();
  }

  function fresh() {
    interrupt();
    route = points = hat = null;
    direction = facing = 1;
    distance = turning = tip = time = beat = 0;
    fountain = happy = -10;
    layout = (layout + 1) % skies.length;
    awake.clear();
    turnButton.disabled = true;
    report();
    measure();
    playSound(196, 294, .88, 'hum');
    note(3);
  }

  function measure() {
    const box = field.getBoundingClientRect();
    const scaleX = box.width / width, scaleY = box.height / height;
    width = box.width;
    height = box.height;
    top = box.top;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(sky.clientHeight * dpr);
    c.setTransform(dpr, 0, 0, dpr, 0, dpr * top);
    size = Math.min(width / 700, height / 484, 1.14);
    radius = clamp(size * 38, 26, 44);
    stars = hats.map((id, i) => {
      const [u, v] = skies[layout][i];
      const star = {x: width * u, y: height * v, id};
      const button = byId(id + '-star');
      button.setAttribute('aria-pressed', String(awake.has(id)));
      Object.assign(button.style, {
        left: star.x + 'px', top: star.y + 'px', width: radius * 2 + 'px', height: radius * 2 + 'px',
      });
      return star;
    });
    head = null;
    if (!route) light = {x: Math.max(.6 * width, 416 * size + radius + 4), y: .8 * height};
    else {
      // Rotation stretches each segment differently. Keep our place on
      // this particular segment, including at self-crossings.
      let old = 0, next = 0;
      const scaled = points.map(p => ({x: p.x * scaleX, y: p.y * scaleY}));
      for (let i = 1; i < points.length && old < distance; i++) {
        const length = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
        if (!length) continue;
        next += Math.min(1, (distance - old) / length) *
          Math.hypot(scaled[i].x - scaled[i - 1].x, scaled[i].y - scaled[i - 1].y);
        old += length;
      }
      points = scaled;
      const atEnd = distance === route.length;
      route = makeTrail(points, stars, radius);
      distance = atEnd ? route.length : Math.min(next, route.length);
      light = route.at(distance);
    }
    paint();
  }

  function paint(dt = 0) {
    const still = motion.matches;
    const t = still ? 0 : time;
    const scale = Math.max(.65, size);
    const magic = school.id;
    c.clearRect(0, -top, width, sky.clientHeight);
    twilight(c, width, height, t);
    const line = gesture?.points ?? points;
    if (line) {
      drawTrail(c, line, {school: magic, time: t, scale, still, drawing: !!gesture});
      if (!gesture) {
        const middle = .5 * route.length;
        arrow(c, route.at(middle - direction * 10), route.at(middle + direction * 10), 11 * scale);
      }
    }

    // Leave room for both fins when looking out at the player.
    const edge = 101 * size;
    const left = (178 + 124 * Math.max(0, facing)) * size;
    const right = (178 + 124 * Math.max(0, -facing)) * size;
    const x = clamp(light.x - facing * (edge + radius + 4), left, width - right);
    const vertical = 1 - Math.abs(facing);
    const y = clamp(light.y + vertical * (155 * size + radius), 162 * size, height - 84 * size);
    if (!head || still) head = {x, y};
    else {
      const follow = 1 - Math.exp(-dt * 12);
      head.x += (x - head.x) * follow;
      head.y += (y - head.y) * follow;
    }
    const px = clamp(head.x, left, width - right), py = head.y + 7 * size * Math.sin(still ? 0 : beat);
    const gaze = gesture?.points.at(-1) ?? light;
    const lookX = clamp((gaze.x - px) / (edge + radius), -1, 1);
    const lookY = clamp((gaze.y - py) / edge, -1, 1);
    const pop = still ? 0 : Math.max(0, 1 - (t - happy) * 1.5);
    glow(c, px, py + 54 * size, size * 225, '#81ffff7d');
    c.save();
    c.translate(px, py);
    c.scale(size, size);
    drawWhale(c, {
      turn: facing, beat: still ? 0 : beat, tip, lookX, lookY, happy: pop,
      blink: Math.max(0, 1 - 10 * Math.abs(t % 4.3 - 3.7)), hat, ghost: magic === 'invisible',
    });
    const spout = time - fountain;
    if (spout < 2.6 || (still && awake.size === 3)) {
      c.rotate(-.17 * facing * tip);
      c.translate(-76 * facing, -69 + 11 * Math.abs(facing));
      c.rotate(.17 * facing * tip);
      drawFountain(c, {school: magic, time: spout, still, scale: Math.min(1.15, (py / size - 37) / 162)});
    }
    c.restore();
    glow(c, light.x, light.y, 34 * scale, '#fff897e6');
    spark(c, light.x, light.y, 16 * scale, '#ffffe2');
    for (const s of stars) star(c, s, radius, awake.has(s.id), t, hat === s.id ? pop : 0);
  }

  function tick(now) {
    const dt = Math.min(.065, (now - (lastFrame ?? now)) / 1000);
    lastFrame = now;
    time += dt;
    beat += dt * (moving() && !gesture ? 3.8 : 2);
    if (!gesture) swim(dt);
    paint(dt);
    frame = requestAnimationFrame(tick);
  }

  function interrupt() {
    const active = gesture;
    gesture = null;
    if (active && field.hasPointerCapture(active.id)) field.releasePointerCapture(active.id);
    stopNotes();
  }

  function resume() {
    cancelAnimationFrame(frame);
    lastFrame = null;
    if (!sky.open || hint.open || document.hidden) return;
    if (motion.matches) {
      if (!gesture) swim(0);
      paint();
    } else frame = requestAnimationFrame(tick);
  }

  function sample(e) {
    return {x: e.clientX, y: e.clientY - top};
  }

  field.addEventListener('pointerdown', e => {
    if (gesture || !e.isPrimary || e.button !== 0) return;
    e.preventDefault();
    stopNotes();
    field.setPointerCapture(e.pointerId);
    gesture = {id: e.pointerId, points: [light, sample(e)]};
    lastPitch = -1;
    lastSong = -Infinity;
    paint();
  });
  field.addEventListener('pointermove', e => {
    if (gesture?.id !== e.pointerId) return;
    const p = sample(e);
    p.x = clamp(p.x, 0, width);
    p.y = clamp(p.y, 0, height);
    const prev = gesture.points.at(-1);
    if (Math.hypot(p.x - prev.x, p.y - prev.y) < 2) return;
    gesture.points.push(p);
    const pitch = Math.round(7 * (1 - p.y / height));
    if (pitch !== lastPitch && e.timeStamp - lastSong > 105) {
      note(pitch);
      lastPitch = pitch;
      lastSong = e.timeStamp;
    }
    if (motion.matches) paint();
  });
  field.addEventListener('pointerup', e => {
    if (gesture?.id !== e.pointerId) return;
    const p = sample(e);
    const line = gesture.points;
    const tap = line.slice(1).every(q => Math.hypot(q.x - p.x, q.y - p.y) < 6);
    // A small hand aiming at the hat is still tapping the star.
    const target = tap && stars.find(s => Math.hypot(s.x - p.x, s.y - p.y) <= radius + 4 ||
      (Math.abs(p.x - s.x) < radius && p.y < s.y && p.y > s.y - 1.6 * radius));
    gesture = null;
    if (p.x >= 0 && p.x < width && p.y >= 0 && p.y < height) {
      if (target) launch([light, target]);
      else launch([...line, p]);
    } else stopNotes();
    paint();
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    field.addEventListener(type, e => {
      if (gesture?.id !== e.pointerId) return;
      interrupt();
      paint();
    });
  }
  sky.addEventListener('pointerdown', e => {
    if (!gesture) return;
    e.preventDefault();
    e.stopPropagation();
    interrupt();
    paint();
  }, true);

  // Pointer gestures finish on release above. Native button activation
  // (keyboard or assistive technology) swims straight to the centre.
  for (const id of hats) {
    byId(id + '-star').addEventListener('click', e => {
      if (e.detail !== 0 || gesture) return;
      launch([light, stars.find(s => s.id === id)]);
    });
  }
  sky.addEventListener('keydown', e => {
    if ((e.repeat || gesture) && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  wand.addEventListener('keydown', e => { if (e.repeat) e.preventDefault(); });
  turnButton.addEventListener('click', () => {
    if (!route || gesture) return;
    stopNotes();
    direction = -direction;
    turning = .44;
    playSound(440, 220, .4, 'hum');
    report();
    swim(0);
    paint();
  });
  schoolButton.addEventListener('click', () => {
    if (gesture) return;
    stopNotes();
    choose(SCHOOLS[(SCHOOLS.indexOf(school) + 1) % SCHOOLS.length]);
    note(4);
    paint();
  });
  byId('whale-new').addEventListener('click', fresh);
  byId('whale-show').addEventListener('click', () => {
    interrupt();
    paint();
    hint.showModal();
    resume();
    const diagram = hint.querySelector('canvas').getContext('2d');
    diagram.clearRect(0, 0, 960, 546);
    example(diagram);
  });
  byId('whale-continue').addEventListener('click', () => hint.close());
  hint.addEventListener('close', resume);

  function close(loan) {
    wear(loan);
    if (loan) wand.setAttribute('aria-description', 'Wearing a ' + loan + ' from the whale.');
    else wand.removeAttribute('aria-description');
    if (!sky.open) return;
    interrupt();
    hint.close();
    sky.close();
    cancelAnimationFrame(frame);
    wand.focus({preventScroll: true});
  }

  wand.addEventListener('click', () => {
    if (!own || sky.open) return;
    scene.stopWalking();
    stopHearing();
    choose(own);
    layout = -1;
    sky.showModal();
    fresh();
    resume();
  });
  byId('whale-close').addEventListener('click', () => close(hat));
  sky.addEventListener('cancel', e => {
    if (e.target !== sky) return;
    e.preventDefault();
    close(hat);
  });
  motion.addEventListener('change', resume);
  window.addEventListener('resize', () => {
    if (!sky.open) return;
    interrupt();
    measure();
  });
  window.addEventListener('blur', () => {
    if (!sky.open) return;
    interrupt();
    cancelAnimationFrame(frame);
    paint();
  });
  window.addEventListener('focus', resume);
  document.addEventListener('visibilitychange', () => {
    if (!sky.open) return;
    interrupt();
    resume();
  });
  return {
    get open() { return sky.open; },
    offer(magic) { own = magic; wand.hidden = !own; },
    reset() { close(null); },
  };
}
