import {CARD_CODES, MAX_CARDS, runCards} from './clockwork-core.mjs';
import {paintStage} from './clockwork-stage.mjs';
import {spare} from './seed-owl-core.mjs';
import {compareBeds, compareRows, demo, demoRow, doorstep, original, repaired, shifted, tests} from './debug-rail-core.mjs';

const names = {forward: 'Forward', turn: 'Turn', pickup: 'Pick up', give: 'Give'};
const list = row => row.map(code => names[code]).join(' · ');
const events = {
  move: 'One stop forward.', turn: 'Bobbin turns around.',
  lift: 'Got it!', 'grab-air': 'Empty paws. There’s no parcel here.',
  full: 'Bobbin’s paws are already full.', 'empty-paws': 'Nothing to give.',
  delivered: 'Bear opens the parcel!', 'put-down': 'Bobbin puts the parcel down.',
  bump: 'Bonk! That’s the end of the rail.',
};

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  parent.append(el);
  return el;
}
function button(parent, text, act, cls) {
  const b = add(parent, 'button', text, cls);
  b.type = 'button';
  b.onclick = act;
  return b;
}
function status(parent) {
  const p = add(parent, 'p');
  p.setAttribute('role', 'status');
  return p;
}
function help(parent, label, text) {
  const box = add(parent, 'details');
  add(box, 'summary', label);
  add(box, 'p', text);
  return box;
}
function stage(parent) {
  const canvas = add(parent, 'canvas', '', 'debug-scene');
  canvas.width = 1800;
  canvas.height = 940;
  canvas.setAttribute('aria-hidden', 'true');
  const stops = add(parent, 'div', '', 'debug-stops');
  stops.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 6; i++) add(stops, 'b', i);
  const caption = add(parent, 'p', '', 'debug-caption');
  caption.setAttribute('aria-live', 'polite');
  const teddy = new Image();
  teddy.src = './art/shop-bear.png';
  return (round, pose) => {
    const {at, facing, parcel} = pose ?? {at: round.start, ...round};
    const paint = () => paintStage(canvas, {
      business: 'toys', trim: '#dd644b', teddy, cardMode: true,
      at, bear: round.bear, direction: facing, carrying: parcel === 'carried',
      parcelAt: parcel, cardEvent: pose?.event,
    });
    teddy.onload = paint;
    paint();
    const where = parcel === 'carried' ? 'in Bobbin’s paws' : parcel === 'bear' ? 'with Bear' : 'at ' + parcel;
    caption.textContent = `Bobbin at ${at}, facing ${facing > 0 ? 'right' : 'left'}. Parcel ${where}. Bear at ${round.bear}.`;
  };
}

function comparison(root) {
  add(root, 'p', 'Bobbin starts at 1. Bear waits at 3. Where could Bear leave a parcel so only one row works? Pick a stop, then run both rows.');
  const paint = stage(root);
  const plans = add(root, 'div', '', 'debug-plans');
  add(plans, 'p', 'A · ' + list(original));
  add(plans, 'p', 'B · ' + list(repaired));
  const choices = add(root, 'div', '', 'wb-row');
  const positions = [2, 4, 1];
  const spots = positions.map(i => button(choices, 'Parcel at ' + i, () => choose(i)));
  for (const b of spots) b.setAttribute('aria-pressed', 'false');
  const run = button(root, 'Run both', () => {
    const {a, b, split} = compareRows(parcel);
    const outcome = trace => trace.result === 'delivered' ? 'Bear gets it.' : 'Still at ' + parcel + '.';
    const next = split ? 'Move just the parcel. Can the other row deliver?' : 'Both miss. Try a stop Bobbin visits.';
    note.textContent = 'A · ' + outcome(a) + ' B · ' + outcome(b) + ' ' + next;
  }, 'debug-go');
  const note = status(root);
  let parcel;
  function choose(i) {
    parcel = i;
    spots.forEach((b, n) => b.setAttribute('aria-pressed', String(positions[n] === i)));
    paint({...shifted, parcel: i});
    note.textContent = '';
    run.disabled = false;
  }
  paint(shifted);
  run.disabled = true;
  add(root, 'p', 'Try 2 first. Then move the parcel to Bobbin’s starting stop. Keep the cards in the same order.', 'debug-more');
  help(root, 'Hint', 'Check where Bobbin stands when each row says Pick up.');
}

function rail(root) {
  add(root, 'p', 'Bring the parcel to Bear. Try Step.');
  const paint = stage(root);
  const guess = add(root, 'label', 'Parcel ends… ', 'debug-guess');
  const predict = add(guess, 'select');
  for (const option of ['My guess…', 'Still at 1', 'With Bear', 'In Bobbin’s paws', 'Somewhere else']) add(predict, 'option', option);
  const controls = add(root, 'div', '', 'wb-row');
  let row = [...original], count = 0, selected = -1;
  const step = button(controls, 'Step', () => advance(false), 'debug-go');
  const run = button(controls, 'Run', () => advance(true));
  button(controls, 'Rewind', () => reset(false));
  const note = status(root);
  const strip = add(root, 'div', '', 'debug-strip');
  const guidance = add(root, 'p', 'Tap two cards to swap them.');
  const edit = add(root, 'div', '', 'wb-row');
  const remove = button(edit, 'Remove card', () => {
    row.splice(selected, 1);
    reset(true);
    (step.disabled ? plus : step).focus();
  });
  button(edit, 'Original row', () => { row = [...original]; reset(true); });
  const extra = add(root, 'details');
  const plus = add(extra, 'summary', 'Add a card · up to eight');
  const tools = add(extra, 'div', '', 'wb-row');
  const more = CARD_CODES.map(code => button(tools, names[code], () => {
    row.push(code);
    reset(true);
    if (row.length === MAX_CARDS) plus.focus();
  }));
  add(extra, 'p', 'Forward moves one stop. Turn faces the other way. Give sets the parcel down if Bear isn’t there.');
  function mark() {
    [...strip.children].forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === selected));
      if (i === count) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    guidance.textContent = selected < 0 ? (row.length ? 'Tap two cards to swap them.' : 'Add a card to begin.') :
      `Card ${selected + 1} picked. Tap another to swap, or remove this one.`;
    remove.disabled = selected < 0;
    step.disabled = run.disabled = count === row.length;
    more.forEach(b => { b.disabled = row.length === MAX_CARDS; });
  }
  function reset(edited) {
    count = 0;
    selected = -1;
    if (edited) predict.selectedIndex = 0;
    paint(doorstep);
    note.textContent = row.length ? 'Watch each card. Stop at the first surprise.' : '';
    strip.replaceChildren();
    row.forEach((code, i) => {
      const b = button(strip, names[code], () => {
        if (selected < 0 || selected === i) {
          selected = selected < 0 ? i : -1;
          mark();
        } else {
          [row[i], row[selected]] = [row[selected], row[i]];
          reset(true);
          strip.children[i].focus();
        }
      });
      b.dataset.card = i + 1;
      b.setAttribute('aria-label', `Card ${i + 1}, ${names[code]}`);
    });
    mark();
  }
  function advance(all) {
    selected = -1;
    const {steps, result} = runCards(doorstep, row);
    count = all ? row.length : count + 1;
    const pose = steps[count - 1];
    paint(doorstep, pose);
    note.textContent = `${count} · ${names[pose.card]}. ${events[pose.event]}`;
    mark();
    if (count === row.length) {
      note.textContent += result === 'delivered' ? ' Delivered! Try both rows at a new stop.' : ' Bear is waiting. Try swapping two cards.';
      if (predict.selectedIndex > 0) {
        const end = pose.parcel === 'bear' ? 'With Bear' :
          pose.carrying ? 'In Bobbin’s paws' : 'At stop ' + pose.parcel;
        note.textContent += ' Your guess · ' + predict.value + '. End · ' + end + '.';
      }
      strip.children[0].focus({preventScroll: true});
    }
  }
  reset(false);
  help(root, 'Hint', 'Bobbin needs empty paws and the parcel at the same stop to pick it up.');
}

function owl(root) {
  const header = add(root, 'div', '', 'debug-owl');
  const image = add(header, 'img');
  image.alt = '';
  image.src = './art/guessing-owl.png';
  add(header, 'p', 'Which packet sends two rules to different beds? Check the printed plan.');
  add(root, 'p', 'The owl tries each rule on the same packet. Neither rule learns from a test.', 'debug-more');
  const buttons = add(root, 'div', '', 'wb-row');
  const colour = button(buttons, 'Color or water', () => change('colour'));
  const shape = button(buttons, 'Shape or water', () => change('shape'));
  const clue = add(root, 'p');
  add(root, 'p', 'Water · Wet goes to the marsh. Dry goes to the orchard.');
  const tray = add(root, 'div', '', 'debug-packets');
  const tryIt = button(root, 'Test this packet', () => {
    const {a, b, split, plan} = compareBeds(packet, feature);
    const name = feature === 'shape' ? 'Shape' : 'Color';
    note.textContent = `${name} → ${a}. Water → ${b}. Printed plan → ${plan}. ` +
      (split ? 'Only the water rule matches this packet.' : 'Both match. Find a packet where the rules split.');
  }, 'debug-go');
  const note = status(root);
  let feature, packet;
  function change(key) {
    if (feature === key) return;
    feature = key;
    colour.setAttribute('aria-pressed', String(key === 'colour'));
    shape.setAttribute('aria-pressed', String(key === 'shape'));
    clue.textContent = key === 'shape' ? 'Shape · Round goes to the orchard. Long goes to the marsh.' :
      'Color · Red goes to the orchard. Other colors go to the marsh.';
    image.style.objectPosition = key === 'shape' ? '66.66% center' : '33.33% center';
    tray.replaceChildren();
    note.textContent = '';
    tryIt.disabled = true;
    for (const item of tests[key]) {
      const b = button(tray, item.name, () => {
        packet = item;
        for (const other of tray.children) other.setAttribute('aria-pressed', String(other === b));
        note.textContent = '';
        tryIt.disabled = false;
      });
      b.setAttribute('aria-pressed', 'false');
      add(b, 'span', item.colour + ' · ' + item.shape + ' · ' + item.water);
    }
  }
  change('colour');
  help(root, 'Hint', 'Trace the same packet twice. What does its water tag say?');
  const {a, b, plan} = compareBeds(spare, 'shape');
  help(root, 'Show me a spare packet', `Marsh bells · round, wet. Shape → ${a}. Water → ${b}. The plan says ${plan}.`);
}

export function mountDebug(root, prefs, transfer = false) {
  const panel = add(root, 'section', '', 'debug-lab');
  const words = add(panel, 'label', '', 'debug-words');
  const toggle = add(words, 'input');
  toggle.type = 'checkbox';
  words.append(' More words');
  toggle.onchange = () => { panel.classList.toggle('debug-brief', !toggle.checked); };
  toggle.checked = prefs.reading !== 'short';
  toggle.onchange();
  if (transfer) return owl(panel);

  add(panel, 'p', 'Bobbin’s a toy. The computer follows your input, card by card.');
  const chooser = add(panel, 'div', '', 'wb-row');
  const fix = button(chooser, 'Fix a row', () => switchTo(false));
  const test = button(chooser, 'Test both rows', () => switchTo(true));
  add(panel, 'p', '“Can I leave it on the doorstep?” asks Bear. Even if a card is out of place, the computer follows it.', 'debug-more');
  const bench = add(panel, 'div');
  const lab = add(panel, 'div');
  rail(bench);
  comparison(lab);
  function switchTo(compare) {
    bench.hidden = compare;
    lab.hidden = !compare;
    fix.setAttribute('aria-pressed', String(!compare));
    test.setAttribute('aria-pressed', String(compare));
  }
  switchTo(false);
  panel.append(words);
  const example = help(panel, 'Show me a spare rail', 'Bobbin starts at 3 with the parcel. Turn left, go forward to 2, then Give.');
  const paint = stage(example);
  const {steps} = runCards(demo, demoRow);
  let i = 0;
  paint(demo);
  const next = button(example, 'Turn', () => {
    i = (i + 1) % (steps.length + 1);
    paint(demo, steps[i - 1]);
    next.textContent = i === steps.length ? 'Rewind' : names[demoRow[i]];
  });
}
