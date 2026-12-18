import {readContent, SITES} from './core.mjs';
import {portrait} from './paint.mjs';
import {RIM, add, alone, board, compare, mode, pour} from './jug-core.mjs';

const el = id => document.getElementById('jug-' + id);
const percent = units => (100 * units / RIM) + '%';

function smallJug({marks, jug}) {
  const cup = document.createElement('span');
  cup.className = 'jug-picture';
  cup.style.setProperty('--sections', jug);
  cup.setAttribute('aria-hidden', 'true');
  for (let n = jug; n > 0; n--) {
    const section = document.createElement('span');
    if (n <= marks) section.className = 'filled';
    cup.append(section);
  }
  return cup;
}

export function attachJug(scene, round, farms, audio, exits) {
  const dialog = document.createElement('dialog');
  dialog.id = 'jug-dialog';
  dialog.setAttribute('aria-labelledby', 'jug-title');
  dialog.innerHTML = `
    <div class="jug-row">
      <h1 id="jug-title" tabindex="-1">Pip’s jug</h1>
      <button id="jug-hear">Hear</button><button id="jug-close" aria-label="Close">×</button>
    </div>
    <div id="jug-scroll">
      <div id="jug-line"><span id="jug-who"></span><span role="status"><span id="jug-status"></span><small id="jug-save" data-trip-save hidden></small></span></div>
      <div id="jug-game" hidden>
        <div id="jug-bench">
          <div id="jug-glass">
            <div class="jug-vessel">
              <b>Your jug</b><div id="jug-stack"></div><div id="jug-gap" hidden></div>
            </div>
            <div class="jug-vessel" id="jug-measure">
              <b id="jug-label">Measure</b><div id="jug-echo" aria-hidden="true"></div>
              <div id="jug-guide" hidden></div>
              <div id="jug-demo" hidden></div>
            </div>
            <div id="jug-line-bar" hidden></div>
          </div>
          <div class="jug-row" id="jug-steps" hidden>
            <button id="jug-down" aria-label="Lower bar">▼</button>
            <div id="jug-level" tabindex="0" role="slider" aria-label="Bar" aria-valuemin="1"
              aria-valuemax="11" aria-orientation="vertical"></div>
            <button id="jug-up" aria-label="Raise bar">▲</button>
          </div>
        </div>
        <div id="jug-choices">
          <div id="jug-vs" hidden>
            <div class="jug-row" id="jug-vs-top">
              <button id="jug-vs-back">Back to the jug</button><div id="jug-vs-pairs" class="jug-row" role="group" aria-label="Pairs"></div>
            </div>
            <div id="jug-vs-strips">
              <div id="jug-vs-scale" aria-hidden="true"><span>12</span><span>6</span><span>0</span></div>
              <div class="jug-vs-jug" id="jug-vs-first" role="img"><b></b><span class="jug-vs-water"></span><small></small></div>
              <div class="jug-vs-jug" id="jug-vs-second" role="img"><b></b><span class="jug-vs-water" hidden></span><small></small></div>
              <div id="jug-vs-line" aria-hidden="true"></div>
            </div>
          </div>
          <p id="jug-task"></p>
          <div id="jug-vs-play" hidden>
            <div id="jug-vs-guess" class="jug-row" role="group" aria-labelledby="jug-task">
              <button data-guess="lower" aria-pressed="false">Lower</button><button data-guess="level" aria-pressed="false">Level</button><button data-guess="higher" aria-pressed="false">Higher</button>
            </div>
            <div class="jug-row"><button id="jug-vs-pour">Pour</button></div>
            <p id="jug-vs-previous" hidden></p>
          </div>
          <div id="jug-orders"></div>
          <div id="jug-actions" class="jug-row">
            <button id="jug-pour">Pour</button><button id="jug-carry">Carry</button>
            <button id="jug-alone">We need another trip</button>
          </div>
          <div id="jug-probe" class="jug-row" hidden>
            <button id="jug-another">Another trip</button><button id="jug-keep">Keep looking</button>
          </div>
          <div class="jug-row" id="jug-tools">
            <button id="jug-bar">Bar</button><button id="jug-ticks">Marks</button>
            <button id="jug-help">Show me</button><button id="jug-compare">Compare</button>
          </div>
          <button id="jug-switch" hidden></button>
        </div>
        <div id="jug-choice" hidden>
          <p></p><div id="jug-first" class="jug-row"></div>
          <button id="jug-later">Not now</button>
        </div>
        <div id="jug-example" hidden>
          <div id="jug-ask" class="jug-row">
            <button id="jug-yes">Yes, show me</button><button id="jug-no">Not now</button>
          </div>
          <button id="jug-back" hidden>Back</button>
        </div>
      </div>
    </div>
    <div class="jug-row" id="jug-exits">
      <button id="jug-map">Map</button><button id="jug-mend">Mend the barn</button>
      <button id="jug-story">Story</button>
    </div>`;
  document.body.append(dialog);
  const stackView = el('stack'), status = el('status'), orders = el('orders');
  const reset = document.createElement('button');
  reset.id = 'jug-reset';
  reset.textContent = 'Start over';
  let content, rows, origin, today, stack, edge, result, drag, version = 0;
  const name = site => content.neighbours[site].name;
  const row = site => rows.find(r => r.site === site);
  const names = () => stack.map(name).join(' and ');

  function say(words, site = 'barn') {
    audio.stopHearing();
    el('who').dataset.site = site;
    el('who').replaceChildren(portrait(scene, site, false));
    status.textContent = words;
    el('save').hidden = true;
  }

  function showBoard() {
    const list = content.orders[Number(today)].map(site => {
      const recipe = SITES.find(r => r.id === site).recipe;
      return {site, ...recipe, ...(today && content.changes[site])};
    });
    rows = board(list);
    orders.replaceChildren();
    for (const order of rows) {
      const {site, jug, marks} = order;
      const b = document.createElement('button');
      b.dataset.site = site;
      const label = document.createElement('span');
      label.textContent = name(site) + ' ' + marks + '/' + jug;
      b.append(portrait(scene, site), smallJug(order), label);
      b.onclick = () => place(site);
      orders.append(b);
    }
    orders.append(reset);
    el('switch').textContent = today ? 'Yesterday’s orders' : 'Today’s orders';
    start();
    if (today) {
      const site = round.trip.site;
      say(name(site) + ' · ' + content.neighbours[site].greeting, site);
    } else if (!el('switch').hidden) say('Yesterday’s orders. ' + content.opening);
  }

  function start() {
    edge = null;
    el('guide').hidden = true;
    setStack([]);
  }

  function place(site) {
    const next = add(stack, site);
    if (next !== stack) setStack(next);
    else if (stack.includes(site)) say(name(site) + '’s order is already in the jug.');
    else say('Take off an order first.');
  }

  function setStack(next) {
    cancelDrag();
    stack = next;
    result = null;
    el('choice').hidden = el('probe').hidden = true;
    el('choices').hidden = el('actions').hidden = false;
    stackView.inert = false;
    el('gap').hidden = true;
    delete el('glass').dataset.result;
    for (const b of orders.querySelectorAll('[data-site]')) {
      b.setAttribute('aria-disabled', stack.includes(b.dataset.site));
    }
    stackView.replaceChildren();
    el('echo').replaceChildren();
    for (const site of stack) {
      const strip = document.createElement('button');
      strip.dataset.site = site;
      strip.style.height = percent(row(site).units);
      strip.textContent = name(site) + ' ×';
      strip.setAttribute('aria-label', 'Take off ' + name(site));
      strip.onclick = () => {
        setStack(stack.filter(id => id !== site));
        orders.querySelector('[data-site="' + site + '"]').focus();
      };
      stackView.append(strip);
      const copy = document.createElement('span');
      copy.style.height = strip.style.height;
      el('echo').append(copy);
    }
    const state = mode(stack);
    el('task').textContent = content.task;
    el('pour').disabled = state !== 'pair';
    el('carry').disabled = true;
    el('alone').disabled = state !== 'alone';
    bar();
    if (state === 'idle') say(content.opening);
    else say(names() + ' in the jug. ' + (state === 'alone' ? 'Who else?' : content.prediction));
  }

  function orderWords({site, marks, jug, units}) {
    return name(site) + ', ' + marks + ' of ' + jug +
      (el('guide').hidden ? '' : ', ' + units + ' of 12 high');
  }

  function bar() {
    el('bar').disabled = !!stack.length;
    el('bar').setAttribute('aria-pressed', edge !== null);
    el('ticks').setAttribute('aria-pressed', !el('guide').hidden);
    for (const b of orders.querySelectorAll('[data-site]')) {
      b.setAttribute('aria-label', orderWords(row(b.dataset.site)));
    }
    el('steps').hidden = el('line-bar').hidden = edge === null;
    if (edge !== null) {
      el('level').setAttribute('aria-valuenow', edge);
      el('level').textContent = 'Bar at ' + edge + ' of 12';
      el('level').setAttribute('aria-valuetext', el('level').textContent);
      el('line-bar').style.bottom = percent(edge);
    }
  }

  function slide(value) {
    edge = Math.max(1, Math.min(11, value));
    bar();
    if (result) reveal();
  }

  el('bar').onclick = () => {
    edge = edge === null ? 6 : null;
    bar();
    if (edge !== null) say('Place the bar where you think the first order will end.');
    else say(content.opening);
  };
  el('ticks').onclick = () => {
    el('guide').hidden = !el('guide').hidden;
    bar();
  };
  el('up').onclick = () => slide(edge + 1);
  el('down').onclick = () => slide(edge - 1);
  el('level').onkeydown = e => {
    const moves = {ArrowUp: edge+1, ArrowDown: edge-1, ArrowLeft: edge-1, ArrowRight: edge+1, Home: 1, End: 11};
    if (Object.hasOwn(moves, e.key)) {
      e.preventDefault();
      slide(moves[e.key]);
    }
  };

  function reveal() {
    const units = stack.map(site => row(site).units);
    result = pour(units);
    const {total, gap, spill} = result;
    el('glass').dataset.result = result.result;
    el('gap').hidden = !gap;
    el('gap').style.height = percent(gap);
    el('carry').disabled = !!spill;
    el('task').textContent = spill ? 'Take off an order. Which one could you swap in?' :
      'Carry the water or try a different pair.';
    const effect = spill ? 'Splash! ' + spill + ' over the rim.' :
      gap ? 'Room for ' + gap + ' more.' : 'Right to the brim!';
    const comparison = edge === null ? '' : ' First order at ' + units[0] + ', bar at ' + edge + '.';
    if (!drag) el('scroll').scrollTop = 0;
    say(names() + ' · ' + total + ' of 12. ' + effect + comparison);
  }
  el('pour').onclick = reveal;
  el('alone').onclick = () => {
    el('scroll').scrollTop = 0;
    const {gap, fillers} = alone(rows, stack[0]);
    say((RIM - gap) + ' up, ' + gap + ' spaces left. ' +
      (fillers.length ? 'Two trips work too. Could one more order fit?' : 'Is any order ' + gap + '?'));
    el('task').textContent = 'Make two trips or keep looking for a match.';
    el('probe').hidden = false;
    el('actions').hidden = true;
    el('keep').focus();
  };
  el('keep').onclick = () => {
    setStack(stack);
    el('alone').focus();
  };

  function finish(note) {
    cancelDrag();
    say(note);
    el('choices').hidden = el('steps').hidden = true;
    stackView.inert = true;
    el('choice').hidden = false;
    el('choice').querySelector('p').textContent = content.tomorrow;
    el('first').replaceChildren();
    for (const site of stack) {
      const b = document.createElement('button');
      b.dataset.site = site;
      b.append(portrait(scene, site, true), name(site));
      b.onclick = () => {
        round.trip = {site, morning: false};
        farms.changed();
        el('switch').hidden = true;
        start();
        say(name(site) + ' first after sleep!' + (farms.temporary ? ' Just for this visit.' : ''), site);
        el('save').hidden = farms.temporary;
        orders.firstChild.focus();
      };
      el('first').append(b);
    }
    el('later').focus();
  }
  el('carry').onclick = () => finish(names() + ' both get their water! ' +
    (result.gap ? result.gap + ' spaces left.' : 'Right to the brim!'));
  el('another').onclick = () => finish(alone(rows, stack[0]).fillers.length ?
    'Two trips it is. Twice the scenery!' : 'Right, nobody asks for three. Two trips!');
  el('later').onclick = () => {
    start();
    orders.firstChild.focus();
  };
  reset.onclick = start;

  // Keep the attempt in place while the spare takes the right-hand glass.
  let savedLine;
  el('help').onclick = () => {
    cancelDrag();
    savedLine = [status.textContent, el('who').dataset.site];
    if (vs) dialog.dataset.vs = 'help';
    el('choices').hidden = el('steps').hidden = true;
    stackView.inert = true;
    el('example').hidden = el('ask').hidden = false;
    el('back').hidden = true;
    say('Shall I show you with a spare jug?');
    el('no').focus();
  };
  el('yes').onclick = () => {
    const spare = board(vs ? content.compare.help : content.spare);
    el('label').textContent = 'Spare';
    el('demo').replaceChildren();
    for (const {units, marks, jug} of spare) {
      const strip = document.createElement('span');
      strip.style.height = percent(units);
      strip.textContent = marks + ' of ' + jug;
      el('demo').append(strip);
    }
    el('demo').hidden = false;
    el('echo').hidden = el('ask').hidden = true;
    el('back').hidden = false;
    say(vs ? content.compare.example : content.example);
    el('back').focus();
  };
  el('back').onclick = el('no').onclick = () => {
    if (vs) dialog.dataset.vs = 'on';
    el('label').textContent = 'Measure';
    el('example').hidden = el('demo').hidden = true;
    stackView.inert = el('echo').hidden = el('choices').hidden = false;
    bar();
    say(...savedLine);
    el('help').focus();
  };
  // 679a: two jugs on one scale, each poured alone. Memory only, gone on exit.
  let vs = null, vsSaved;
  function leaveVs() {
    vs = null;
    delete dialog.dataset.vs;
    el('vs').hidden = el('vs-play').hidden = true;
  }
  function strip(box, r, shown) {
    const words = name(r.site) + ', ' + r.marks + ' of ' + r.jug;
    box.dataset.site = r.site;
    box.style.setProperty('--sections', r.jug);
    box.querySelector('b').textContent = name(r.site);
    box.querySelector('small').textContent = r.marks + ' of ' + r.jug;
    box.setAttribute('aria-label', shown ? words + ', stops at ' + r.units + ' of 12' : words);
    const water = box.querySelector('.jug-vs-water');
    water.hidden = !shown;
    water.style.height = shown ? percent(r.units) : '';
  }
  function drawVs() {
    const {pair: {first, second}, poured, prediction} = vs, a = row(first), b = row(second);
    const result = poured && compare(a, b), line = el('vs-line');
    for (const p of el('vs-pairs').children) p.setAttribute('aria-pressed', p.dataset.second === second);
    for (const g of el('vs-guess').children) g.setAttribute('aria-pressed', g.dataset.guess === prediction);
    strip(el('vs-first'), a, true);
    strip(el('vs-second'), b, poured);
    line.style.bottom = percent(result ? Math.min(a.units, b.units) : a.units);
    line.style.height = percent(result ? Math.abs(a.units - b.units) : 0);
    if (result) line.dataset.result = result;
    else delete line.dataset.result;
    const earlier = poured && prediction ? vs.previous : vs.last;
    el('vs-previous').hidden = !earlier;
    if (earlier) el('vs-previous').textContent = 'Last try: ' + name(earlier.first) + ' and ' +
      name(earlier.second) + '. You said ' + earlier.prediction + '. It was ' + earlier.result + '.';
  }
  function choose(pair, prediction = null) {
    Object.assign(vs, {pair, prediction, poured: false});
    drawVs();
    const b = row(pair.second);
    say(name(pair.first) + ' stops at ' + row(pair.first).units + ' of 12. ' + name(pair.second) +
      ' wants ' + b.marks + ' of ' + b.jug + ' marks.', pair.second);
    el('task').textContent = content.compare.ask;
  }
  el('compare').onclick = () => {
    cancelDrag();
    vsSaved = [status.textContent, el('who').dataset.site, el('save').hidden, el('task').textContent];
    vs = {previous: null, last: null};
    const list = content.compare.pairs.filter(p => p.morning === today && row(p.first) && row(p.second));
    el('vs-pairs').replaceChildren(...list.map(p => {
      const b = document.createElement('button');
      b.dataset.second = p.second;
      b.setAttribute('aria-label', name(p.first) + ' and ' + name(p.second));
      b.append(portrait(scene, p.second), name(p.second));
      b.onclick = () => choose(p);
      return b;
    }));
    dialog.dataset.vs = 'on';
    el('vs').hidden = el('vs-play').hidden = false;
    choose(list[0]);
    el('scroll').scrollTop = 0;
    el('vs-pairs').firstChild.focus();
  };
  for (const g of el('vs-guess').children) g.onclick = () => {
    if (vs.poured) return choose(vs.pair, g.dataset.guess);
    vs.prediction = g.dataset.guess;
    drawVs();
  };
  el('vs-pour').onclick = () => {
    const {pair, prediction, poured} = vs, a = row(pair.first), b = row(pair.second), result = compare(a, b);
    if (prediction && !poured) Object.assign(vs, {previous: vs.last, last: {...pair, prediction, result}});
    vs.poured = true;
    drawVs();
    const facts = name(pair.first) + ' stops at ' + a.units + ' of 12. ' + name(pair.second) + ' stops at ' +
      b.units + ' of 12. ' + result[0].toUpperCase() + result.slice(1) + '.';
    say(!prediction ? facts : facts + ' ' + (prediction === result ? content.compare.same :
      'You said ' + prediction + '. ' + pair.reason), pair.second);
    el('task').textContent = pair.then || content.compare.again;
  };
  el('vs-back').onclick = () => {
    const [words, site, saveHidden, task] = vsSaved;
    leaveVs();
    say(words, site);
    el('save').hidden = saveHidden;
    el('task').textContent = task;
    el('compare').focus();
  };

  el('hear').onclick = () => {
    if (!el('example').hidden) return audio.speak(status.textContent);
    if (vs) return audio.speak(status.textContent + ' ' + el('task').textContent +
      (el('vs-previous').hidden ? '' : ' ' + el('vs-previous').textContent));
    if (!el('choice').hidden) return audio.speak(status.textContent + ' ' + content.tomorrow + ' ' + names() + '. Or not now.');
    const list = rows.map(orderWords);
    const attempt = stack.length && !status.textContent.startsWith(names()) ? names() + ' in the jug. ' : '';
    audio.speak(attempt + status.textContent + ' ' + el('task').textContent + ' ' + list.join('. ') + '.');
  };

  function cancelDrag() {
    drag?.ghost?.remove();
    drag = null;
    el('glass').classList.remove('ready-to-drop');
  }
  dialog.addEventListener('pointerdown', e => {
    if (drag || !e.isPrimary || e.button !== 0) return;
    const source = e.target.closest('#jug-orders [data-site], #jug-level');
    if (!source) return;
    drag = {source, x: e.clientX, y: e.clientY, id: e.pointerId, edge};
    source.setPointerCapture(e.pointerId);
  });
  const inside = e => {
    const rect = el('glass').getBoundingClientRect();
    return e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
  };
  dialog.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const {source, x, y} = drag;
    if (source !== el('level') && !drag.ghost && Math.hypot(x - e.clientX, y - e.clientY) < 6) return;
    if (source === el('level')) {
      const rect = stackView.getBoundingClientRect();
      slide(drag.edge + Math.round((drag.y - e.clientY) / rect.height * RIM));
      return;
    }
    if (!drag.ghost) {
      drag.ghost = document.createElement('span');
      drag.ghost.id = 'jug-ghost';
      drag.ghost.append(smallJug(row(source.dataset.site)), name(source.dataset.site));
      dialog.append(drag.ghost);
    }
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    el('glass').classList.toggle('ready-to-drop', inside(e));
  });
  dialog.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const {ghost, source} = drag;
    cancelDrag();
    if (ghost) {
      // Stop the synthetic click even if the strip was dropped outside the jug.
      source.addEventListener('click', suppress, {once: true, capture: true});
      function suppress(event) { event.stopImmediatePropagation(); }
      setTimeout(() => source.removeEventListener('click', suppress, true), 0);
      if (inside(e)) place(source.dataset.site);
    }
  });
  dialog.addEventListener('lostpointercapture', e => {
    if (drag?.id === e.pointerId) cancelDrag();
  });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.repeat) e.preventDefault();
  });

  async function open(from) {
    if (dialog.open) return;
    const token = ++version;
    el('mend').hidden = from !== 'leak';
    origin = document.getElementById(from === 'leak' ? 'pip-jug' : 'jug-open');
    origin.focus({preventScroll: true});
    scene.stopWalking();
    el('label').textContent = 'Measure';
    el('game').hidden = el('example').hidden = el('demo').hidden = true;
    el('echo').hidden = false;
    el('hear').disabled = true;
    say('Fetching the jug…');
    dialog.showModal();
    el('scroll').scrollTop = 0;
    el('title').focus();
    if (!content) {
      try {
        const data = await readContent(new URL('./content/jug.json', import.meta.url));
        if (token !== version) return;
        content = data;
      } catch {
        if (token === version) say('Pip can’t find the jug. Try again later.');
        return;
      }
    }
    today = round.trip?.morning === true;
    el('switch').hidden = !today;
    el('game').hidden = el('hear').disabled = false;
    showBoard();
  }

  function close() {
    if (!dialog.open) return;
    version++;
    cancelDrag();
    leaveVs();
    audio.stopHearing();
    dialog.close();
    origin.focus({preventScroll: true});
  }
  el('switch').onclick = () => { today = !today; showBoard(); };
  el('mend').onclick = el('close').onclick = close;
  el('story').onclick = () => { close(); exits.story(); };
  el('map').onclick = () => { close(); exits.map(); };
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  return {open, close, get active() { return dialog.open; }};
}
