import {littleDragon, hatchling} from './little-dragon.mjs';

const notes = [293.66, 329.63, 369.99, 440, 493.88];
const pitch = ({y}) => Math.max(0, Math.min(4, Math.floor((545 - y) / 85)));
const key = id => document.getElementById('nest-' + id);
const dist = (a,b) => Math.hypot(b.x - a.x, b.y - a.y);
const clamp = t => Math.min(1, Math.max(0, t));
const ember = Array.from({length: 65}, (_,i) => {
  const u = i / 64;
  return {x: 115 + 410*u, y: 474 - 324*Math.sin(Math.PI*u), step:i};
});

// Each dot is a note that actually sounded. Carry the spark along the drawn
// line between those notes, regardless of how long the hand paused there.
function tune(points, calls) {
  const high = calls.some(p => pitch(p) === 4);
  const low = calls.some(p => pitch(p) === 0);
  const voice = high && low ? 'High and low' : high ? 'A high hum' : low ? 'A low hum' : 'A little hum';
  function at(beat) {
    const i = Math.floor(beat);
    if (i >= calls.length || points.length === 1) return points.at(-1);
    const a = calls[i].step, b = (calls[i+1] ?? points.at(-1)).step;
    const step = a + (b-a)*(beat-i);
    const j = points.findIndex(p => p.step >= step);
    if (j <= 0) return points[0];
    const from = points[j-1], to = points[j];
    const u = (step-from.step)/(to.step-from.step);
    return {x: from.x + (to.x-from.x)*u, y: from.y + (to.y-from.y)*u};
  }
  return {points, calls, at, reply: voice + '… hic!'};
}

function spark(c, x, y, r) {
  c.save();
  c.translate(x,y);
  c.lineJoin = 'round';
  c.beginPath();
  for (let i=0; i<4; i++) {
    c.lineTo(r,0);
    c.quadraticCurveTo(r*.16,r*.16,0,r);
    c.rotate(Math.PI/2);
  }
  c.closePath();
  c.lineWidth = 4;
  c.strokeStyle = '#954212';
  c.stroke();
  c.fillStyle = '#fffcd6';
  c.fill();
  c.restore();
}

function openNest(c, dragon) {
  // Willow twigs and rushes at dusk, with the dragon above the broken shell.
  c.save();
  c.lineCap = 'round';
  for (const side of [-1, 1]) {
    c.save();
    c.translate(320, 0);
    c.scale(side, 1);
    for (let n = 0; n < 5; n++) {
      const x = 198 + n * 22;
      c.lineWidth = 16;
      c.strokeStyle = n % 2 ? '#40877b' : '#286269';
      c.beginPath();
      c.moveTo(x, 521);
      c.quadraticCurveTo(x + 20, 388, x + n * 20 - 56, 240 - n * 29);
      c.stroke();
    }
    c.restore();
  }
  c.fillStyle = '#593946';
  c.beginPath();
  c.ellipse(320, 480, 303, 130, 0, 0, 2*Math.PI);
  c.fill();
  for (let i = 0; i < 10; i++) {
    c.beginPath();
    c.ellipse(320, 462 + i * 6, 304 - i * 4, 94, (i % 3 - 1) / 9, 0, 2*Math.PI);
    c.lineWidth = 11;
    c.strokeStyle = ['#be7645', '#e6ae63', '#734342'][i % 3];
    c.stroke();
  }
  c.translate(100, 49);
  c.scale(1.14, 1.14);
  hatchling(c, {...dragon, x: (dragon.x - 100) / 1.14, y: (dragon.y - 49) / 1.14});
  c.restore();
}

function paint(c, phrase, wake, progress, hiccup, hatched) {
  c.clearRect(0,0,640,640);
  const target = phrase?.at(progress*phrase.calls.length) ?? {x:405,y:225};
  if (hatched) {
    openNest(c, {...target, wake, hiccup});
  } else {
    c.save();
    c.translate(114,82);
    littleDragon(c, {x:target.x-114,y:target.y-82,wake,hiccup});
    // Soft reflected light along the rim puts the shadow inside the shell.
    const glow = c.createRadialGradient(191,220,74,200,247,215);
    glow.addColorStop(0,'#ffc65500');
    glow.addColorStop(.65,'#ffc35434');
    glow.addColorStop(1,'#fff58aba');
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = glow;
    c.fillRect(0,-12,400,490);
    c.restore();
  }
  if (!phrase) return;
  const {points, calls} = phrase;
  c.lineCap = c.lineJoin = 'round';
  c.beginPath();
  for (const p of points) c.lineTo(p.x,p.y);
  c.lineWidth = 12;
  c.strokeStyle = '#5a2a4ea6';
  c.stroke();
  c.lineWidth = 6;
  c.strokeStyle = '#fff6ae';
  c.stroke();
  for (const [i,p] of calls.entries()) {
    c.beginPath();
    c.arc(p.x,p.y,10,0,Math.PI*2);
    c.fillStyle = progress*calls.length >= i ? '#ffb535' : '#66e2df';
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = '#492642';
    c.stroke();
  }
  spark(c,target.x,target.y,24);
  if (progress === 1) {
    spark(c,420,148-hiccup*16,13+4*hiccup);
    spark(c,444,176-hiccup*12,8+3*hiccup);
  }
}

export function attachNest({playSound, stopNotes}) {
  const dialog = document.getElementById('island-nest');
  const field = key('field'), reply = key('reply');
  const c = key('song').getContext('2d');
  c?.setTransform(1080/640,0,0,1080/640,0,0);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let sent, stroke, frame, quiet = false, hatched = false;
  const title = key('title'), hint = key('hint');
  const originalTitle = title.textContent;
  const originalHint = Array.from(hint.childNodes);
  function setHatch(value) {
    hatched = value;
    dialog.dataset.hatched = String(value);
    title.textContent = value ? 'A little dragon' : originalTitle;
    if (value) {
      const draw = document.createElement('strong');
      draw.textContent = 'Draw a tune across the nest.';
      hint.replaceChildren('The egg hatched after the rain! ', draw);
    } else hint.replaceChildren(...originalHint);
  }
  function still() {
    if (c) paint(c, sent, 0, 1, 0, hatched);
    reply.textContent = sent?.reply ?? 'Can you make it hum back?';
  }
  function stop() {
    stroke = null;
    cancelAnimationFrame(frame);
    stopNotes();
  }
  function pause() {
    if (!dialog.open) return;
    stop();
    still();
  }
  function note(point, answer) {
    if (quiet) return;
    const f = notes[pitch(point)];
    playSound(f, f, .38, answer ? 'peep' : 'hum');
  }

  function sing(points, calls = points, hearBoth = true) {
    if (hearBoth) stop();
    else stroke = null; // Let the last drawn note ring.
    quiet = key('sound').getAttribute('aria-pressed') === 'true';
    sent = tune(points, calls);
    const tick = calls.length === 1 ? 285 : 165;
    const span = calls.length*tick;
    const answer = hearBoth ? span+125 : 230;
    const start = performance.now();
    let last = -1;
    reply.textContent = sent.reply;
    if (reduced.matches) still();
    function move(now) {
      if (!dialog.open || document.hidden) return;
      const t = Math.max(0,now-start);
      const inReply = t >= answer;
      const elapsed = inReply ? t-answer : t;
      const i = Math.floor(elapsed/tick);
      const event = inReply ? i+calls.length : i;
      if ((inReply || hearBoth) && i < calls.length && event !== last) {
        note(calls[i],inReply);
        last = event;
      }
      const finish = t - answer - span;
      if (!reduced.matches && c) {
        const wake = clamp(t/235) * clamp(1-finish/470);
        const hiccup = Math.sin(Math.PI*clamp((finish-90)/260));
        const progress = inReply || hearBoth ? clamp(elapsed/span) : 1;
        paint(c,sent,wake,progress,hiccup,hatched);
      }
      if (finish < 480) frame = requestAnimationFrame(move);
      else still();
    }
    move(start);
  }

  function point(e) {
    const r = field.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width, y = (e.clientY-r.top)/r.height;
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return null;
    return {x:x*640, y:y*640};
  }
  function draw(e) {
    if (stroke?.id !== e.pointerId) return;
    const p = point(e);
    if (!p) return pause();
    const {points} = stroke;
    if (points.length && dist(points.at(-1),p) < 4) return;
    // Keep long scribbles responsive, preserving the start and later turns.
    if (points.length >= 512) stroke.points = points.filter((_,i) => !(i%2));
    p.step = (points.at(-1)?.step ?? -1) + 1;
    stroke.points.push(p);
    if (stroke.last !== pitch(p) && performance.now()-stroke.time > 65) {
      stroke.last = pitch(p);
      stroke.time = performance.now();
      note(p,false);
      // A long song gets a short answer to its last nine notes.
      stroke.calls.push(p);
      if (stroke.calls.length > 9) stroke.calls.shift();
    }
    if (c) paint(c,tune(stroke.points,stroke.calls),1,1,0,hatched);
  }
  dialog.addEventListener('pointerdown', e => {
    if (!e.isPrimary || stroke) { pause(); return; }
    if (e.target !== field || e.button !== 0) return;
    stop();
    quiet = key('sound').getAttribute('aria-pressed') === 'true';
    field.setPointerCapture(e.pointerId);
    stroke = {id:e.pointerId,points:[],calls:[],time:-Infinity};
    draw(e);
  });
  field.addEventListener('pointermove',draw);
  field.addEventListener('pointerup',e => {
    draw(e);
    if (stroke?.id === e.pointerId) sing(stroke.points,stroke.calls,false);
  });
  for (const event of ['pointercancel','lostpointercapture']) field.addEventListener(event,e => {
    if (stroke?.id === e.pointerId) pause();
  });
  field.addEventListener('click',e => { if (!e.detail) sing([{x:320,y:315}]); });
  key('low').addEventListener('click',() => sing([{x:227,y:467}]));
  key('high').addEventListener('click',() => sing([{x:382,y:153}]));
  key('ember').addEventListener('click',() => sing(ember, [0,6,12,19,32,45,52,58,64].map(i => ember[i])));
  key('sound').addEventListener('click',() => { quiet = true; });
  dialog.addEventListener('keydown',e => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  key('close').addEventListener('click',() => dialog.close());
  dialog.addEventListener('close',() => {
    if (dialog.open) return;
    stop();
    sent = null;
    document.getElementById('farm-action').focus({preventScroll:true});
  });
  reduced.addEventListener('change',pause);
  window.addEventListener('pagehide',pause);
  return {
    get open() { return dialog.open; },
    show(afterRain) {
      stop();
      setHatch(afterRain);
      sent = null;
      still();
      dialog.showModal();
      field.focus({preventScroll:true});
    },
    pause,
    reset() {
      if (dialog.open) { stop(); dialog.close(); }
      sent = null;
      setHatch(false);
      reply.textContent = '';
      c?.clearRect(0, 0, 640, 640);
    },
  };
}
