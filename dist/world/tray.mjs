// Spec 676 · Bramble's curiosity tray, inside her ribbon stall at the market.
// The player looks, stamps, hangs a tag and may offer a sign. Nothing here is
// scored or saved; the offered sign lasts for this visit only (tray-core.mjs).
import {attachGlass} from './glass.mjs';
import {drawHeron} from './heron.mjs';
import {readContent} from './core.mjs';
import {STAMPS, FAR, visitSign, offerSign, reply, unroll, step} from './tray-core.mjs';

// Drawn things: the marsh stone and Ember's shed scale. Willowbank fiction.
function drawStone(c, w, h) {
  c.fillStyle = '#7c8a6a'; c.fillRect(0, 0, w, h);
  const g = c.createRadialGradient(w * .42, h * .36, 10, w * .5, h * .52, w * .42);
  g.addColorStop(0, '#f6efe0'); g.addColorStop(.7, '#d9cfbb'); g.addColorStop(1, '#b4a88f');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(w * .5, h * .52, w * .36, h * .3, -.12, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#8d8270'; c.lineWidth = 3; c.stroke();
  for (const [x, y, r] of [[.42, .4, 22], [.36, .5, 14], [.51, .35, 12], [.56, .61, 17], [.48, .49, 10], [.63, .45, 13], [.3, .6, 10], [.7, .58, 8]]) {
    c.fillStyle = '#a79b84'; c.beginPath(); c.arc(w * x, h * y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#efe6d3'; c.beginPath(); c.arc(w * x - 1.5, h * y - 1.5, r * .45, 0, Math.PI * 2); c.fill();
  }
}
function drawScale(c, w, h) {
  c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, w, h);
  c.save(); c.translate(w * .5, h * .5);
  c.beginPath(); c.moveTo(0, -h * .38); c.bezierCurveTo(w * .36, -h * .3, w * .34, h * .26, 0, h * .38);
  c.bezierCurveTo(-w * .34, h * .26, -w * .36, -h * .3, 0, -h * .38);
  const g = c.createLinearGradient(-w * .3, -h * .3, w * .3, h * .3);
  g.addColorStop(0, '#b7e1b3'); g.addColorStop(.45, '#8bc9a5'); g.addColorStop(.6, '#e6d48a'); g.addColorStop(1, '#5ba58c');
  c.fillStyle = g; c.fill(); c.strokeStyle = '#3d4b44'; c.lineWidth = 3; c.stroke(); c.clip();
  c.strokeStyle = '#4f8c76'; c.lineWidth = 2;
  for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
    c.beginPath(); c.arc(col * 34 + (row % 2) * 17, row * 26, 20, .15 * Math.PI, .85 * Math.PI); c.stroke();
  }
  c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(w * .05, -h * .2, w * .08, h * .05, -.5, 0, Math.PI * 2); c.fill();
  c.restore();
  const sx = w * .66, sy = h * .66, s = c.createRadialGradient(sx, sy, 2, sx, sy, 22);
  s.addColorStop(0, '#2b2420'); s.addColorStop(.6, '#5a4632aa'); s.addColorStop(1, '#5a463200');
  c.fillStyle = s; c.beginPath(); c.arc(sx, sy, 22, 0, Math.PI * 2); c.fill();
}
function canvasPicture(draw, w = 720, h = 540) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  return c.toDataURL('image/png');
}
// Show me's heron: the game's own drawing, framed so crown and toes clear the edges.
function heronPicture() {
  return canvasPicture(c => {
    c.fillStyle = '#9fbf8f'; c.fillRect(0, 0, 768, 576);
    c.scale(2, 2); c.translate(192, 270);
    drawHeron(c, {bird: 0});
  }, 768, 576);
}
async function eggPicture() {
  const img = new Image();
  img.src = new URL('./art/willowbank.png', import.meta.url).href;
  await img.decode();
  return canvasPicture(c => {
    c.fillStyle = '#e9dcc0'; c.fillRect(0, 0, 768, 576);
    c.drawImage(img, 676, 569, 120, 133, 384 - 180, 288 - 200, 360, 399);
  }, 768, 576);
}

const html = s => String(s).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));

export function attachTray(host, round, refresh, audio = {}) {
  let content, panel, opening = null, glasses = [], thing = null, stamps = {}, slot = 0, unrolled = false, demoStep = 0, cardRead = false, shown = [], demoTicket = null;
  const sound = (...args) => audio.playSound?.(...args);
  const opener = document.createElement('button');
  opener.id = 'tray-open';
  opener.hidden = true;
  opener.textContent = 'Bramble’s curiosity tray';
  opener.setAttribute('aria-expanded', 'false');
  opener.setAttribute('aria-controls', 'tray');
  host.append(opener);

  const $ = id => panel?.querySelector('#tray-' + id);
  // One status line, moved beside the controls just used so a phone shows the reply.
  const say = (text, near) => {
    const line = $('status');
    if (near && line.previousElementSibling !== near) near.after(line);
    line.textContent = text;
    if (near) line.scrollIntoView({block: 'nearest'});
  };
  const things = () => [...content.things, ...(visitSign(round) === 'ask-library' ? [content.footprint] : [])];
  const pictures = {};
  const src = item => item.photo ?? pictures[item.id];
  const glassOn = (frame, img, bounds) => {
    const glass = attachGlass(frame, img, undefined, undefined, bounds ? {bounds} : {});
    glasses.push(glass);
    return glass;
  };
  const dropGlasses = () => { for (const g of glasses) g.destroy(); glasses = []; };

  function creditLine(item) {
    const c = item.credit;
    if (!c) return '';
    const link = (href, text) => href ? `<a href="${href}" target="_blank" rel="noopener">${html(text)}</a>` : html(text);
    return `<p class="tray-credit">Photo: “${html(c.title)}”, ${html(c.by)}. ${link(c.licence, c.rights)}. Source: ${link(c.source, c.source)}. ${html(c.changes)}</p>`;
  }

  async function load() {
    if (content) return;
    content = await readContent(new URL('./content/tray.json', import.meta.url));
    pictures.stone = canvasPicture(drawStone);
    pictures.scale = canvasPicture(drawScale);
  }

  async function open() {
    if (panel) return close();
    if (opening) return;
    // Closing or changing stall while the content loads cancels this opening.
    const ticket = opening = {};
    try { await load(); } catch {
      if (opening === ticket) { opening = null; opener.textContent = 'The tray hasn’t arrived yet. Try again soon.'; }
      return;
    }
    if (opening !== ticket) return;
    opening = null;
    opener.textContent = content.open;
    // Keep the same objects until the next visit, even if the sign changes.
    shown = things();
    panel = document.createElement('section');
    panel.id = 'tray';
    panel.setAttribute('aria-label', content.title);
    const sign = content.signs.find(s => s.id === visitSign(round));
    panel.innerHTML = `
      <p class="tray-sign" id="tray-sign">${html(sign ? sign.text : content.sign)}</p>
      <p id="tray-status" role="status">${html('Bramble: “' + (sign ? sign.line : content.opening) + '”')}</p>
      <div class="tray-row" id="tray-things" role="group" aria-label="On the tray">${shown.map(t =>
        `<button data-thing="${t.id}" aria-pressed="false">${html(t.name)}</button>`).join('')}</div>
      <div id="tray-look" hidden>
        <div class="tray-frame" id="tray-frame" tabindex="0" role="img"><img id="tray-photo" alt=""></div>
        <div class="tray-row" id="tray-looks" role="group" aria-label="Look closely at"></div>
        <div class="tray-row" id="tray-stamps" role="group" aria-label="Stamp it"></div>
        <button id="tray-read" hidden>Read the card</button>
        <div id="tray-card" hidden></div>
        <div id="tray-credit"></div>
      </div>
      <div id="tray-side" hidden>
        <div class="tray-pair">
          <div class="tray-frame" id="tray-side-tooth" tabindex="0" role="img" aria-label="The museum tooth"><img alt=""></div>
          <div class="tray-frame" id="tray-side-stone" tabindex="0" role="img" aria-label="The stone from the marsh"><img alt=""></div>
        </div>
        <div class="tray-row" id="tray-pairs" role="group" aria-label="Compare">${content.side.pairs.map(p =>
          `<button data-pair="${p.id}">${html(p.label)}</button>`).join('')}</div>
        <button id="tray-side-done">Back to the tray</button>
      </div>
      <div id="tray-ribbon" hidden>
        <p>Bramble unrolls a ribbon along the tray. Where does the T. rex tag go?</p>
        <ol id="tray-tags"></ol>
        <div class="tray-row" id="tray-ribbon-keys">
          <button id="tray-earlier">Move towards today</button>
          <button id="tray-later">Move further back</button>
          <button id="tray-unroll">Unroll the ribbon</button>
        </div>
        <p class="tray-note">${html(content.ribbon.note)}</p>
      </div>
      <div class="tray-row" id="tray-actions">
        <button id="tray-show" aria-expanded="false" aria-controls="tray-demo">Show me</button>
        <button id="tray-signs-open" aria-expanded="false" aria-controls="tray-signs">Help Bramble with her sign</button>
        <button id="tray-leave">Leave the tray</button>
      </div>
      <div id="tray-signs" class="tray-row" role="group" aria-label="Offer Bramble a sign" hidden>${content.signs.map(s =>
        `<button data-sign="${s.id}">${html(s.text)}</button>`).join('')}<button id="tray-signs-skip">Not now</button></div>
      <div id="tray-demo" hidden>
        <div class="tray-frame" id="tray-demo-frame" tabindex="0" role="img"><img alt=""></div>
        <p id="tray-demo-text" role="status"></p>
        <div class="tray-row"><button id="tray-next">Next</button><button id="tray-back">Back to the tray</button></div>
      </div>`;
    host.append(panel);
    opener.setAttribute('aria-expanded', 'true');
    wire();
    sound(330, 392, .12, 'pluck');
    panel.querySelector('[data-thing]').focus({preventScroll: true});
    panel.scrollIntoView({block: 'nearest'});
  }

  function choose(id) {
    thing = shown.find(t => t.id === id);
    for (const b of panel.querySelectorAll('[data-thing]')) b.setAttribute('aria-pressed', String(b.dataset.thing === id));
    dropGlasses();
    $('look').hidden = false;
    $('side').hidden = true;
    const img = $('photo');
    img.src = src(thing);
    img.alt = thing.alt;
    $('frame').setAttribute('aria-label', thing.name + '. ' + thing.alt + ' Arrow keys move the glass.');
    const glass = glassOn($('frame'), img, thing.bounds);
    img.decode?.().then(() => { if (glasses.includes(glass)) glass.show(false); }).catch(() => {});
    $('looks').innerHTML = thing.looks.map(l => `<button data-look="${l.id}">${html(l.label)}</button>`).join('');
    for (const b of $('looks').querySelectorAll('[data-look]')) {
      b.onclick = () => {
        const look = thing.looks.find(l => l.id === b.dataset.look);
        glass.aim(look.x, look.y);
        say(look.label + ': ' + look.text, $('looks'));
      };
    }
    const footprint = thing.id === 'footprint';
    $('stamps').setAttribute('aria-label', footprint ? thing.question : 'Stamp it');
    $('stamps').innerHTML = footprint
      ? `<span class="tray-ask">${html(thing.question)}</span>` + thing.choices.map(c =>
        `<button data-choice="${c.id}">${html(c.label)}</button>`).join('')
      : content.stamps.map(s =>
        `<button data-stamp="${s.id}" aria-pressed="${stamps[thing.id] === s.id}">${html(s.label)}</button>`).join('');
    for (const b of $('stamps').querySelectorAll('[data-stamp]')) b.onclick = () => stamp(b.dataset.stamp);
    for (const b of $('stamps').querySelectorAll('[data-choice]')) {
      b.onclick = () => { say(thing.choices.find(c => c.id === b.dataset.choice).reply, $('stamps')); sound(392, 330, .1, 'pluck'); };
    }
    $('read').hidden = thing.id !== 'tooth' && !footprint;
    $('card').hidden = true;
    $('credit').innerHTML = creditLine(thing);
    say(thing.name + '. Move the glass, or choose a look.', $('things'));
  }

  function readCard() {
    $('card').hidden = false;
    $('card').innerHTML = `<p>${html(thing.card)}</p>${thing.note ? `<details><summary>For grown-ups</summary><p>${html(thing.note)}</p></details>` : ''}`;
    if (thing.id === 'tooth' && !cardRead) {
      cardRead = true;
      showRibbon();
    }
  }

  function stamp(id) {
    if (!STAMPS.includes(id)) return;
    stamps[thing.id] = id;
    for (const b of $('stamps').querySelectorAll('[data-stamp]')) b.setAttribute('aria-pressed', String(b.dataset.stamp === id));
    sound(140, 110, .09, 'pluck');
    const r = reply(content, thing.id, id);
    if (r.card) readCard();
    if (r.side) side();
    say(r.who + ': “' + r.text + '”', r.side ? $('pairs') : $('stamps'));
  }

  function side() {
    dropGlasses();
    $('look').hidden = true;
    $('side').hidden = false;
    const tooth = content.things.find(t => t.id === 'tooth');
    const pair = {};
    for (const [key, item] of [['tooth', tooth], ['stone', content.things.find(t => t.id === 'stone')]]) {
      const frame = $('side-' + key), img = frame.querySelector('img');
      img.src = src(item);
      img.alt = item.alt;
      pair[key] = glassOn(frame, img, item.bounds);
    }
    for (const b of panel.querySelectorAll('[data-pair]')) {
      b.onclick = () => {
        const p = content.side.pairs.find(x => x.id === b.dataset.pair);
        pair.tooth.aim(...p.tooth);
        pair.stone.aim(...p.stone);
        say(p.text + ' Bramble: “' + content.side.bramble + '”', $('pairs'));
      };
    }
    panel.querySelector('[data-pair]').focus({preventScroll: true});
  }

  function tags() {
    const list = $('tags');
    const words = content.ribbon.tags;
    list.replaceChildren(...content.ribbon.slots.map((name, i) => {
      const li = document.createElement('li');
      li.dataset.slot = i;
      const label = document.createElement('span');
      label.textContent = i < words.length ? words[i] : '…';
      li.append(label);
      if (i === slot) {
        const tag = document.createElement('button');
        tag.id = 'tray-tag';
        tag.textContent = content.ribbon.tooth;
        tag.setAttribute('aria-label', content.ribbon.tooth + ' tag, ' + name + '. Arrow keys move it.');
        tag.setAttribute('aria-describedby', 'tray-status');
        tag.addEventListener('keydown', e => {
          const by = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
          if (!by || unrolled) return;
          e.preventDefault();
          move(step(slot, by));
          $('tag').focus();
        });
        tag.addEventListener('pointerdown', e => { if (!unrolled) { tag.setPointerCapture(e.pointerId); tag.dataset.dragging = '1'; } });
        tag.addEventListener('pointerup', e => {
          if (!tag.dataset.dragging) return;
          delete tag.dataset.dragging;
          const over = document.elementsFromPoint(e.clientX, e.clientY).find(n => n.dataset?.slot !== undefined && n.closest?.('#tray-tags'));
          if (over && +over.dataset.slot !== slot) move(+over.dataset.slot);
        });
        li.append(tag);
      }
      return li;
    }));
    list.dataset.unrolled = String(unrolled);
    $('tag').scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
  function move(to) {
    slot = to;
    tags();
    sound(520, 560, .05, 'pluck');
    say('The T. rex tag is ' + content.ribbon.slots[slot] + '.', $('ribbon-keys'));
  }
  function showRibbon() {
    $('ribbon').hidden = false;
    slot = 0;
    unrolled = false;
    tags();
  }

  function demo(n) {
    demoStep = n;
    const s = content.demo.steps[n];
    $('demo-text').textContent = s.text + (s.stamp ? ' Stamp: ' + s.stamp + '.' : '');
    $('next').hidden = n === content.demo.steps.length - 1;
    const [glass] = demoGlass;
    if (s.on === 'heron') glass?.aim(.5, .42);
    if (s.on === 'egg') glass?.aim(.5, .55);
  }
  let demoGlass = [];
  async function showDemo() {
    // Dismissing Show me or closing the tray while the egg decodes makes this showing stale.
    const ticket = demoTicket = {};
    $('demo').hidden = false;
    $('show').setAttribute('aria-expanded', 'true');
    $('next').hidden = true;
    $('back').onclick = endDemo;
    $('demo-text').textContent = 'Opening the example…';
    const frame = $('demo-frame'), img = frame.querySelector('img');
    pictures.heron ??= heronPicture();
    try { pictures.egg ??= await eggPicture(); } catch { pictures.egg = null; }
    if (!panel || demoTicket !== ticket) return;
    const pick = () => {
      const on = content.demo.steps[demoStep].on;
      const tooth = content.things.find(t => t.id === 'tooth');
      const [pic, alt] = on === 'card' ? [tooth.photo, 'The museum card on the tray: ' + tooth.alt]
        : on === 'egg' && pictures.egg ? [pictures.egg, 'The dragon egg from the island.']
        : [pictures.heron, 'A grey heron, the same bird as at the Old marsh.'];
      if (img.getAttribute('src') !== pic) img.src = pic;
      img.alt = alt;
      frame.setAttribute('aria-label', 'The librarian’s spare card. ' + img.alt);
    };
    for (const g of demoGlass) g.destroy();
    const glass = attachGlass(frame, img);
    demoGlass = [glass];
    const run = n => { demo(n); pick(); img.decode?.().then(() => { if (demoTicket === ticket && demoStep === n) demo(n); }).catch(() => {}); };
    run(0);
    $('next').onclick = () => { run(Math.min(demoStep + 1, content.demo.steps.length - 1)); ($('next').hidden ? $('back') : $('next')).focus(); };
    $('next').focus({preventScroll: true});
  }
  function endDemo() {
    demoTicket = null;
    for (const g of demoGlass) g.destroy();
    demoGlass = [];
    $('demo').hidden = true;
    $('demo-text').textContent = '';
    $('show').setAttribute('aria-expanded', 'false');
    $('show').focus({preventScroll: true});
  }

  function wire() {
    for (const b of panel.querySelectorAll('[data-thing]')) b.onclick = () => choose(b.dataset.thing);
    $('read').onclick = readCard;
    $('side-done').onclick = () => { dropGlasses(); $('side').hidden = true; choose('stone'); };
    $('earlier').onclick = () => { if (!unrolled) move(step(slot, -1)); };
    $('later').onclick = () => { if (!unrolled) move(step(slot, 1)); };
    $('unroll').onclick = () => {
      const result = unroll(content, slot);
      unrolled = true;
      slot = result.slot;
      tags();
      sound(260, 200, .3, 'pluck');
      say('Bramble: “' + result.words + '”', $('ribbon-keys'));
    };
    $('show').onclick = () => ($('demo').hidden ? showDemo() : endDemo());
    $('signs-open').onclick = () => {
      const show = $('signs').hidden;
      $('signs').hidden = !show;
      $('signs-open').setAttribute('aria-expanded', String(show));
    };
    $('signs-skip').onclick = () => { $('signs').hidden = true; $('signs-open').setAttribute('aria-expanded', 'false'); $('signs-open').focus(); };
    for (const b of panel.querySelectorAll('[data-sign]')) {
      b.onclick = () => {
        if (!offerSign(round, b.dataset.sign)) return;
        const sign = content.signs.find(s => s.id === b.dataset.sign);
        $('sign').textContent = sign.text;
        say('Bramble hangs the new sign. “Thank you! It’s up for today.”', $('signs'));
        sound(659, 880, .2, 'pluck');
        refresh();
      };
    }
    $('leave').onclick = () => { close(); opener.focus({preventScroll: true}); };
  }

  function close() {
    opening = null;
    demoTicket = null;
    shown = [];
    if (!panel) return;
    dropGlasses();
    for (const g of demoGlass) g.destroy();
    demoGlass = [];
    panel.remove();
    panel = null;
    thing = null;
    stamps = {};
    slot = 0;
    unrolled = false;
    cardRead = false;
    opener.setAttribute('aria-expanded', 'false');
  }

  opener.onclick = open;
  return {
    stall(id) { opener.hidden = id !== 'ribbon'; if (id !== 'ribbon') close(); },
    close,
    get open() { return Boolean(panel); },
  };
}
