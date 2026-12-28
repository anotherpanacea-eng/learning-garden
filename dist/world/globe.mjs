// Spec 677 · Dot's globe at the Lake ferry. The sky whale only asks; Dot and the
// cards supply the evidence. Only a pinned postcard is saved (story.globe).
import {readContent} from './core.mjs';
import {CODES, START, STEP, view, spin, tip, project, unproject, poles, describe, visible,
  turnTo, place, remove, reply, readGlobe} from './globe-core.mjs';
import {atReading} from './at-short.mjs';

const whale = `<svg viewBox="0 0 120 64" width="96" height="51" aria-hidden="true">
  <g class="globe-spout" fill="#fffadd" stroke="#512645" stroke-width="1.5">
    <path d="M70 12l3-9 3 9 9-3-6 7 8 4-9 1 2 9-7-6-6 6 2-9-9-1 8-4-6-7z"/></g>
  <path d="M8 40Q20 18 62 22Q100 24 104 38Q112 30 118 26Q114 40 116 52Q108 46 102 46Q90 58 52 56Q14 54 8 40Z"
    fill="#ffc77c" stroke="#522954" stroke-width="3" stroke-linejoin="round"/>
  <path d="M22 44Q50 52 88 46" fill="none" stroke="#ec917a" stroke-width="3" stroke-linecap="round"/>
  <circle cx="28" cy="34" r="3" fill="#452145"/></svg>`;

const SEA = [61, 143, 191], LAND = [124, 176, 106], ICE = [240, 246, 251];
let mask;

// Rasterise the Natural Earth 1:110m land layer once (public domain): 2 = ice, 1 = land, 0 = sea.
// Greenland and Antarctica are drawn as ice. The cap north of 80° is a picture of sea ice, not a measured edge.
function buildMask(land) {
  const w = 720, h = 360, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true});
  const shape = (rings, colour) => {
    g.fillStyle = colour;
    for (const ring of rings) {
      g.beginPath();
      ring.forEach(([lon, lat], i) => g[i ? 'lineTo' : 'moveTo']((lon + 180) * 2, (90 - lat) * 2));
      g.fill();
    }
  };
  shape(land.land, '#00ff00');
  shape(land.ice, '#0000ff');
  g.fillStyle = '#0000ff';
  g.fillRect(0, 0, w, (90 - land.seaIce.north) * 2);
  const px = g.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = px[i * 4 + 2] > 128 ? 2 : px[i * 4 + 1] > 128 ? 1 : 0;
  return {w, h, at(lat, lon) {
    const x = Math.min(w - 1, Math.max(0, Math.floor((lon + 180) * 2)));
    const y = Math.min(h - 1, Math.max(0, Math.floor((90 - lat) * 2)));
    return out[y * w + x];
  }};
}

// Draw one globe. Returns what can be hit on screen.
function render(canvas, v, {pins = [], lit = null, placed = [], chosen = null, names = {}} = {}) {
  const size = canvas.width, c = canvas.getContext('2d'), mid = size / 2, R = size * .34;
  c.clearRect(0, 0, size, size);
  const img = c.createImageData(size, size);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + .5 - mid) / R, y = (mid - py - .5) / R;
      const point = unproject(x, y, v);
      if (!point) continue;
      const shade = .62 + .38 * Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const base = [SEA, LAND, ICE][mask.at(point.lat, point.lon)];
      const i = (py * size + px) * 4;
      img.data[i] = base[0] * shade; img.data[i + 1] = base[1] * shade; img.data[i + 2] = base[2] * shade;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  c.lineWidth = Math.max(1, size / 240);
  c.strokeStyle = '#3d2c2f';
  c.beginPath(); c.arc(mid, mid, R, 0, Math.PI * 2); c.stroke();
  // The Equator, faint, on the near side only.
  c.strokeStyle = '#ffffffa0';
  c.setLineDash([size / 80, size / 80]);
  c.beginPath();
  let pen = false;
  for (let lon = -180; lon <= 180; lon += 3) {
    const p = project({lat: 0, lon}, v);
    if (p.z <= 0) { pen = false; continue; }
    c[pen ? 'lineTo' : 'moveTo'](mid + R * p.x, mid - R * p.y);
    pen = true;
  }
  c.stroke();
  c.setLineDash([]);
  // The pin, through both poles, drawn at every angle.
  const {north, south} = poles(v), font = Math.round(size / 26);
  c.font = `bold ${font}px Georgia, serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const [end, label] of [[north, 'North Pole'], [south, 'South Pole']]) {
    const len = Math.hypot(end.x, end.y);
    const tipX = mid + R * 1.16 * (len > .15 ? end.x / len : 0), tipY = mid - R * 1.16 * (len > .15 ? end.y / len : 0);
    if (len > .15) {
      const from = end.z >= 0 ? [mid + R * end.x, mid - R * end.y] : [mid + R * end.x / len, mid - R * end.y / len];
      c.strokeStyle = '#7a5523'; c.lineWidth = size / 70;
      c.beginPath(); c.moveTo(...from); c.lineTo(tipX, tipY); c.stroke();
      c.fillStyle = '#f5c04d'; c.beginPath(); c.arc(tipX, tipY, size / 55, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2b2026';
      // A sideways pin keeps its label inside the canvas.
      const side = Math.abs(end.x / len) > .7;
      c.textAlign = side ? (end.x > 0 ? 'right' : 'left') : 'center';
      c.fillText(label, tipX, tipY + (side ? -1.1 : end.y >= 0 ? -1.1 : 1.1) * font);
      c.textAlign = 'center';
    } else if (end.z > 0) {
      c.fillStyle = '#f5c04d'; c.beginPath(); c.arc(mid + R * end.x, mid - R * end.y, size / 40, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#2b2026'; c.fillText(label + ' (the pin points at you)', mid, mid - R - font);
    }
  }
  // Flags and the cards placed at them.
  const hits = {pins: [], markers: [], rear: []};
  for (const pin of pins) {
    const p = project(pin, v), x = mid + R * p.x, y = mid - R * p.y;
    if (!visible(pin, v)) { hits.rear.push({id: pin.id, x, y}); continue; }
    if (pin.id === lit) {
      c.fillStyle = '#fff3a6b0'; c.beginPath(); c.arc(x, y, size / 18, 0, Math.PI * 2); c.fill();
    }
    c.strokeStyle = '#3b2b25'; c.lineWidth = size / 160;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - size / 16); c.stroke();
    c.fillStyle = pin.id === lit ? '#e0503d' : '#d9863c';
    c.beginPath(); c.moveTo(x, y - size / 16); c.lineTo(x + size / 22, y - size / 20); c.lineTo(x, y - size / 26); c.fill();
    c.fillStyle = '#1f1a1d'; c.font = `bold ${Math.round(size / 30)}px system-ui, sans-serif`;
    c.fillText(pin.label, x, y + size / 28);
    hits.pins.push({id: pin.id, x, y: y - size / 30});
    placed.filter(([, at]) => at === pin.id).forEach(([card], i) => {
      const mx = x - size / 14 + i * size / 22, my = y + size / 14;
      const on = chosen && chosen[0] === card && chosen[1] === pin.id;
      c.fillStyle = on ? '#ffe17a' : '#fff6db'; c.strokeStyle = '#3b2b25'; c.lineWidth = size / (on ? 110 : 200);
      c.beginPath(); c.arc(mx, my, size / 40, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = '#1f1a1d'; c.font = `bold ${Math.round(size / 36)}px system-ui, sans-serif`;
      c.fillText((names[card] ?? card)[0], mx, my);
      hits.markers.push({card, pin: pin.id, x: mx, y: my});
    });
  }
  return hits;
}

function sizeCanvas(canvas) {
  const css = Math.round(canvas.getBoundingClientRect().width) || 280;
  const px = Math.min(440, Math.round(css * Math.min(2, window.devicePixelRatio || 1)));
  if (canvas.width !== px) canvas.width = canvas.height = px;
}

export function attachGlobe(round, farms, audio = {}, onPostcard = () => {}) {
  let dialog, origin, content, token = 0;
  const sound = (...args) => audio.playSound?.(...args);

  async function load() {
    if (content) return content;
    const [data, land] = await Promise.all([
      readContent(new URL('./content/globe.json', import.meta.url)),
      readContent(new URL('./content/globe-land.json', import.meta.url))]);
    mask ??= buildMask(land);
    content = data;
    return content;
  }

  async function open(trigger) {
    if (dialog?.open) return;
    origin = trigger;
    const mine = ++token;
    dialog = document.createElement('dialog');
    dialog.id = 'globe';
    dialog.setAttribute('aria-labelledby', 'globe-title');
    dialog.innerHTML = `<div class="dialog-heading"><h1 id="globe-title" tabindex="-1">Dot’s globe</h1>
      <button id="globe-close" aria-label="Close Dot’s globe">×</button></div>
      <p id="globe-line" role="status">Dot fetches the globe…</p>`;
    dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
    dialog.querySelector('#globe-close').onclick = close;
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('#globe-title').focus({preventScroll: true});
    try {
      await load();
    } catch {
      if (mine === token) dialog.querySelector('#globe-line').textContent = 'Dot can’t find the globe. Try again later.';
      return;
    }
    if (mine !== token || !dialog?.open) return;
    build(dialog);
  }

  function build(dialog) {
    const {pins, cards, pip, demo, postcards, columns} = content;
    const postcard = readGlobe(round.story?.globe);
    const pinOf = id => pins.find(p => p.id === id);
    const cardOf = id => cards.find(c => c.id === id);
    const names = Object.fromEntries(cards.map(c => [c.id, c.name]));
    let v = postcard ? turnTo(pinOf(postcard)) : view(START.spin, START.tip);
    let placed = [], card = null, chosen = null, hits = {pins: [], markers: [], rear: []}, step = 0;
    const photo = (item, cls = '') => item.photo
      ? `<img class="globe-photo ${item.fit === 'contain' ? 'globe-photo-whole' : ''} ${cls}" src="${item.photo}" alt="${item.alt ?? item.name}">`
      : `<span class="globe-photo globe-photo-pending ${cls}" role="img" aria-label="Photograph of ${item.name} to come">${item.name}</span>`;
    const credit = item => item.credit ? `<small class="globe-credit">Photo: ${item.credit.by}</small>` : '';
    const link = (href, text) => href ? `<a href="${href}" target="_blank" rel="noopener">${text}</a>` : text;
    const credits = [...cards, demo.card, ...pins.map(p => p.evidence)].filter(i => i.credit).map(i => `<li>
      <b>${i.name}</b>: “${i.credit.title}” by ${i.credit.by}. ${link(i.credit.licence, i.credit.rights)}.
      Source: ${link(i.credit.source, i.credit.source)}. Changes: ${i.credit.changes}</li>`).join('');
    const clues = columns.cards.map(id => cardOf(id)).map(c =>
      `<li><b>${c.name}</b>: ${c.oxygen} <i>Babies:</i> ${c.babies}</li>`).join('');
    dialog.insertAdjacentHTML('beforeend', `<div class="globe-scroll">
      <div id="globe-pip">${whale}<p>${pip.mixup} The whale peeks down and blows a spout of stars over his hat.
        <strong>The whale asks: “${pip.spout}”</strong></p></div>
      ${postcard ? `<div id="globe-return">${whale}<p><strong>The whale asks: “${pinOf(postcard).question}”</strong></p>
        <button id="globe-evidence-open" aria-expanded="false" aria-controls="globe-evidence">See Dot’s card</button>
        <div id="globe-evidence" class="globe-card" hidden>${photo(pinOf(postcard).evidence)}
          <b>${pinOf(postcard).evidence.name}</b><span>${pinOf(postcard).evidence.line}</span>${credit(pinOf(postcard).evidence)}</div></div>` : ''}
      <p class="globe-model">${content.model} ${content.climate}</p>
      <h2>Cards</h2>
      <div id="globe-cards" role="group" aria-label="Animal cards">${cards.map(c => `
        <button class="globe-card" data-card="${c.id}" aria-pressed="false">${photo(c)}<b>${c.name}</b>
          <span>${c.need}</span>${c.oxygen ? `<span><i>Oxygen:</i> ${c.oxygen}</span>` : ''}${c.babies ? `<span><i>Babies:</i> ${c.babies}</span>` : ''}</button>`).join('')}</div>
      <h2>Pins</h2>
      <ul id="globe-pins">${pins.map(p => `<li><button data-pin="${p.id}" aria-describedby="globe-extent-${p.id}">${p.label}</button><small id="globe-extent-${p.id}">${p.extent}</small></li>`).join('')}</ul>
      <div id="globe-stage">
        <canvas id="globe-canvas" tabindex="0" role="img"></canvas>
        <div class="globe-row" id="globe-turns">
          <button data-turn="spin-left">Spin left</button><button data-turn="spin-right">Spin right</button>
          <button data-turn="tip-toward">Tip towards me</button><button data-turn="tip-away">Tip away</button>
          <button data-turn="whole">Show the whole globe</button></div>
      </div>
      <h2>On the globe</h2>
      <ul id="globe-placed"></ul>
      <p id="globe-none">No cards on the globe yet.</p>
      <button id="globe-off" disabled>Take it off</button>
      <div class="globe-row" id="globe-actions">
        <button id="globe-show">Show me</button>
        <button id="globe-fish" aria-expanded="false" aria-controls="globe-columns">Fish or whale?</button>
        <button id="globe-cup" hidden>Taste the sea</button>
        <button id="globe-postcard" hidden>${postcards.offer}</button>
        <button id="globe-leave">Leave</button></div>
      <div id="globe-columns" hidden>
        <p>What the cards say:</p><ul id="globe-clues">${clues}</ul>
        <table><caption>Fish or whale?</caption>
          <thead><tr><td></td>${columns.cards.map(id => `<th scope="col">${names[id]}</th>`).join('')}</tr></thead>
          <tbody>${columns.rows.map(row => `<tr><th scope="row">${row.label}</th>${columns.cards.map(id => `<td>
            <div role="group" aria-label="${names[id]}, ${row.label.toLowerCase()}">${row.choices.map(choice =>
              `<button data-cell="${id}:${row.id}" data-choice="${choice}" aria-pressed="false">${choice}</button>`).join('')}</div></td>`).join('')}</tr>`).join('')}</tbody>
        </table>
        <p id="globe-columns-dot" hidden>Dot: “${pip.columns}”</p>
        <button id="globe-columns-close">Close</button></div>
      <div id="globe-postcards" hidden role="group" aria-label="${postcards.offer}">
        ${pins.map(p => `<button data-postcard="${p.id}">${p.postcard}</button>`).join('')}
        <button id="globe-postcards-later">Not now</button></div>
      <div id="globe-demo" hidden>
        <div class="globe-card">${photo(demo.card)}<b>${demo.card.name}</b><span>${demo.card.need}</span>${credit(demo.card)}</div>
        <canvas id="globe-spare" aria-hidden="true"></canvas>
        <p id="globe-demo-text" role="status"></p>
        <div class="globe-row"><button id="globe-next">Next</button><button id="globe-back">Back to my globe</button></div></div>
      <p id="globe-note" role="status"></p>
      <details id="globe-credits"><summary>Photo credits</summary><ul>${credits}</ul></details>
    </div>`);
    const $ = id => dialog.querySelector('#globe-' + id);
    const line = $('line'), canvas = $('canvas');
    line.textContent = postcard ? 'Your postcard’s place is lit.' : 'Dot: “' + content.opening + '”';

    function draw() {
      sizeCanvas(canvas);
      hits = render(canvas, v, {pins, lit: postcard, placed, chosen, names});
      canvas.dataset.spin = v.spin;
      canvas.dataset.tip = v.tip;
      const words = describe(v, content.areas, mask.at);
      canvas.setAttribute('aria-label', 'Globe. ' + words);
      const centre = unproject(0, 0, v);
      $('cup').hidden = !centre || mask.at(centre.lat, centre.lon) !== 0;
      return words;
    }
    function turn(next) {
      v = next;
      sound(190, 160, .05);
      line.textContent = draw();
    }
    function list() {
      const focused = $('placed').contains(document.activeElement);
      $('placed').replaceChildren(...placed.map(([c, p]) => {
        const li = document.createElement('li'), b = document.createElement('button');
        b.textContent = names[c] + ' at ' + pinOf(p).label;
        b.setAttribute('aria-pressed', String(chosen?.[0] === c && chosen?.[1] === p));
        b.onclick = () => choose([c, p]);
        li.append(b);
        return li;
      }));
      $('none').hidden = placed.length > 0;
      $('off').disabled = !chosen;
      $('postcard').hidden = placed.length === 0;
      if (focused) ($('placed').querySelector('[aria-pressed=true]') ?? $('placed').querySelector('button') ?? $('cards').querySelector('button')).focus();
    }
    function choose(pair) {
      chosen = pair;
      list();
      draw();
      line.textContent = names[pair[0]] + ' at ' + pinOf(pair[1]).label + ' is chosen. Take it off, or choose another.';
    }
    function say(r) {
      return r.who === 'whale' ? 'The whale asks: “' + r.text + '”' : 'Dot: “' + r.text + '”';
    }
    function drop(pin) {
      if (!card) {
        line.textContent = pinOf(pin).label + '. Choose a card first, then a pin.';
        return;
      }
      placed = place(placed, card, pin);
      sound(520, 640, .1);
      list();
      draw();
      line.textContent = names[card] + ' at ' + pinOf(pin).label + '. ' + say(reply(atReading(content, farms.preferences.reading), card, pin));
    }

    for (const b of dialog.querySelectorAll('[data-card]')) {
      b.onclick = () => {
        card = card === b.dataset.card ? null : b.dataset.card;
        for (const other of dialog.querySelectorAll('[data-card]')) other.setAttribute('aria-pressed', String(other.dataset.card === card));
        line.textContent = card ? names[card] + ' chosen. Now pick a pin.' : 'No card chosen.';
      };
    }
    for (const b of dialog.querySelectorAll('[data-pin]')) {
      b.onclick = () => {
        v = turnTo(pinOf(b.dataset.pin));
        const words = draw();
        if (card) drop(b.dataset.pin);
        else line.textContent = pinOf(b.dataset.pin).label + ': ' + pinOf(b.dataset.pin).extent + ' ' + words;
      };
    }
    const turns = {'spin-left': () => spin(v, -STEP), 'spin-right': () => spin(v, STEP),
      'tip-toward': () => tip(v, STEP), 'tip-away': () => tip(v, -STEP), whole: () => view(START.spin, START.tip)};
    for (const b of dialog.querySelectorAll('[data-turn]')) b.onclick = () => turn(turns[b.dataset.turn]());
    canvas.addEventListener('keydown', e => {
      const keys = {ArrowLeft: 'spin-left', ArrowRight: 'spin-right', ArrowUp: 'tip-away', ArrowDown: 'tip-toward'};
      if (!keys[e.key]) return;
      e.preventDefault();
      turn(turns[keys[e.key]]());
    });

    // Drag sideways to spin and up or down to tip. A tap picks a flag or a marker.
    let press;
    canvas.addEventListener('pointerdown', e => {
      if (!e.isPrimary) return;
      press = {x: e.clientX, y: e.clientY, v, moved: false, id: e.pointerId};
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', e => {
      if (!press || press.id !== e.pointerId) return;
      const dx = e.clientX - press.x, dy = e.clientY - press.y;
      if (!press.moved && Math.hypot(dx, dy) < 6) return;
      press.moved = true;
      v = view(press.v.spin - dx * .5, press.v.tip + dy * .5);
      draw();
    });
    canvas.addEventListener('pointerup', e => {
      if (!press || press.id !== e.pointerId) return;
      const {moved} = press;
      press = null;
      if (moved) { line.textContent = draw(); sound(190, 160, .05); return; }
      const rect = canvas.getBoundingClientRect(), k = canvas.width / rect.width;
      const x = (e.clientX - rect.left) * k, y = (e.clientY - rect.top) * k, near = canvas.width / 16;
      // The closest thing in reach, so a tap on one of two neighbouring animals picks that one.
      const hit = list => list.reduce((best, h) => {
        const d = Math.hypot(h.x - x, h.y - y);
        return d < near && (!best || d < best.d) ? {h, d} : best;
      }, null)?.h;
      const marker = hit(hits.markers), pin = hit(hits.pins), rear = hit(hits.rear);
      if (marker) choose([marker.card, marker.pin]);
      else if (pin) drop(pin.id);
      else if (rear) line.textContent = pinOf(rear.id).label + ' is on the far side. Turn the globe, or use the Pins list.';
    });
    canvas.addEventListener('pointercancel', () => { press = null; });

    $('off').onclick = () => {
      if (!chosen) return;
      placed = remove(placed, ...chosen);
      line.textContent = names[chosen[0]] + ' taken off ' + pinOf(chosen[1]).label + '.';
      chosen = null;
      list();
      draw();
      ($('placed').querySelector('button') ?? $('cards').querySelector('button')).focus();
    };

    $('fish').onclick = () => {
      const show = $('columns').hidden;
      $('columns').hidden = !show;
      $('fish').setAttribute('aria-expanded', String(show));
      if (show) $('columns').scrollIntoView({block: 'nearest'});
    };
    $('columns-close').onclick = () => { $('columns').hidden = true; $('fish').setAttribute('aria-expanded', 'false'); $('fish').focus(); };
    for (const b of dialog.querySelectorAll('[data-cell]')) {
      b.onclick = () => {
        for (const other of dialog.querySelectorAll(`[data-cell="${b.dataset.cell}"]`)) other.setAttribute('aria-pressed', String(other === b));
        // Dot speaks once every cell has a choice; the clues above are there from the start.
        const filled = new Set([...dialog.querySelectorAll('[data-cell][aria-pressed=true]')].map(x => x.dataset.cell));
        $('columns-dot').hidden = filled.size < columns.cards.length * columns.rows.length;
      };
    }
    $('cup').onclick = () => {
      sound(300, 220, .15);
      line.textContent = pip.cup + ' Dot: “' + pip.cupDot + '”';
    };

    // Show me: a spare globe. The player's own globe, angle and cards stay as they were.
    // Turned upside down and half way round, the northern seas stay on the near side.
    const demoViews = [view(pinOf('arctic').lon, 90), view(pinOf('arctic').lon + 180, 180), view(pinOf('arctic').lon + 180, 180)];
    function demoStep() {
      const spare = $('spare');
      spare.width = spare.height = 360;
      const walrus = [['walrus', 'arctic']];
      render(spare, demoViews[step], {pins: [pinOf('arctic')], placed: walrus, names: {walrus: 'Walrus'}});
      spare.dataset.spin = demoViews[step].spin;
      spare.dataset.tip = demoViews[step].tip;
      $('demo-text').textContent = demo.steps[step];
      $('next').hidden = step === demo.steps.length - 1;
    }
    $('show').onclick = () => {
      step = 0;
      $('demo').hidden = false;
      demoStep();
      $('demo').scrollIntoView({block: 'nearest'});
      $('next').focus();
    };
    $('next').onclick = () => { step = Math.min(step + 1, demo.steps.length - 1); demoStep(); ($('next').hidden ? $('back') : $('next')).focus(); };
    $('back').onclick = () => { $('demo').hidden = true; $('show').focus(); };

    $('postcard').onclick = () => {
      $('postcards').hidden = false;
      $('postcards').querySelector('button').focus();
    };
    $('postcards-later').onclick = () => { $('postcards').hidden = true; $('postcard').focus(); };
    for (const b of dialog.querySelectorAll('[data-postcard]')) {
      b.onclick = () => {
        const code = b.dataset.postcard;
        if (!CODES.includes(code)) return;
        round.story = {...round.story, globe: code};
        farms.changed();
        onPostcard();
        $('postcards').hidden = true;
        $('note').textContent = postcards.pinned + (farms.temporary ? postcards.temporary : '');
        $('postcard').focus();
      };
    }
    $('evidence-open')?.addEventListener('click', e => {
      const show = $('evidence').hidden;
      $('evidence').hidden = !show;
      e.currentTarget.setAttribute('aria-expanded', String(show));
    });
    $('leave').onclick = close;
    list();
    draw();
    new ResizeObserver(() => { if (dialog.open) draw(); }).observe(canvas);
  }

  function close() {
    if (!dialog) return;
    token++;
    audio.stopHearing?.();
    if (dialog.open) dialog.close();
    dialog.remove();
    dialog = null;
    origin?.focus({preventScroll: true});
    origin = null;
  }

  return {open, close, active: () => Boolean(dialog?.open)};
}
