import {study} from './workshop.mjs';
import {ORDERS, SAILINGS, change, trade, bestReserve, pour, FIRST_TIE, trip} from './plan-ahead-core.mjs';

function add(parent, tag, text = '', cls = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  parent.append(el);
  return el;
}

function button(parent, label, click) {
  const b = add(parent, 'button', label);
  b.type = 'button';
  b.onclick = click;
  return b;
}

function toggle(parent, title, checked) {
  const label = add(parent, 'label');
  const box = add(label, 'input');
  box.type = 'checkbox';
  box.checked = checked;
  label.append(title);
  return box;
}

function count(parent, name, label, value, max, min = 0, format = String) {
  const field = add(parent, 'label', label);
  const sel = add(field, 'select');
  sel.name = name;
  for (let i = min; i <= max; i++) sel.add(new Option(format(i), i));
  sel.value = value;
  return () => Number(sel.value);
}

function guesses(parent, labels, answer) {
  const row = add(parent, 'div', '', 'wb-row');
  const keys = ['less', 'same', 'more'];
  labels.forEach((label, i) => {
    const choice = button(row, label, () => {
      for (const b of row.children) b.setAttribute('aria-pressed', String(b === choice));
      answer(i - 1);
    });
    choice.dataset.guess = keys[i];
  });
  return row;
}

function help(parent, hint, example) {
  const fold = add(parent, 'details');
  add(fold, 'summary', 'A hint and an example');
  add(fold, 'p', hint);
  add(fold, 'p', example);
}

function result(parent) {
  const line = add(parent, 'p');
  line.setAttribute('role', 'status');
  return text => { line.textContent = text; };
}

function check(parent, title, click) {
  button(parent, title, click).dataset.check = '';
}

// Group the marks in fives so two loads or two trays can be compared by eye.
function marks(n, sign = '●') {
  return sign.repeat(n).replace(/(.{5})/gu, '$1 ').trim() || '0';
}

function bun(root, second) {
  const order = ORDERS[Number(second)];
  const offer = change(order, order.pennies, order.nickels);
  add(root, 'p', second
    ? 'A box costs 8¢. Pip pays 20¢. The baker hands him three nickels. Can you make the change two ways?'
    : 'A bun costs 6¢. Pip pays 10¢. The baker hands him three pennies. Can you fix his change?');
  add(root, 'p', 'A penny is 1¢. A nickel is 5¢. Did Pip get the right change?');
  add(root, 'p', 'Count on from the price to what Pip paid. Compare that gap with the coins in his paw.', 'pa-words');
  add(root, 'p', second ? '5¢   5¢   5¢' : '1¢   1¢   1¢', 'pa-picture');
  add(root, 'p', order.price + '¢ + ? = ' + order.paid + '¢', 'pa-work');
  const prediction = add(root, 'div');
  const reply = add(root, 'p');
  const dish = add(root, 'div');
  dish.hidden = true;
  guesses(prediction, ['Too little', 'Exact', 'Too much'], guess => {
    reply.textContent = (guess === Math.sign(offer.extra) ? 'You spotted it. ' : 'Count again. ') +
      'He got ' + offer.total + '¢. ' + (second ? 'That’s 3¢ too much.' : 'He needs 1¢ more.') + ' Try your own dish.';
    dish.hidden = false;
  });
  reply.setAttribute('aria-live', 'polite');
  const row = add(dish, 'div', '', 'wb-row');
  const p = count(row, 'pennies', 'Pennies', order.pennies, 12);
  const n = count(row, 'nickels', 'Nickels', order.nickels, 3);
  const coins = add(dish, 'p', '', 'pa-picture');
  const saved = add(dish, 'p');
  let first;
  check(dish, 'Check my dish', () => {
    const {extra, total} = change(order, p(), n());
    const line = order.price + '¢ + ' + total + '¢ = ' + (order.price + total) + '¢. ';
    if (extra < 0) return say(line + 'Pip needs ' + (-extra) + '¢ more.');
    if (extra > 0) return say(line + 'Give back ' + extra + '¢.');
    if (!second) return say(line + 'Exact change. Pip tucks the bun under his hat.');
    if (first === n()) return say(line + 'That’s the same dish. Trade a nickel for pennies, or pennies for a nickel.');
    if (first !== undefined) return say(line + 'Two different ways to make 12¢!');
    first = n();
    saved.textContent = 'First dish · pennies ' + p() + ', nickels ' + n() + '.';
    say(line + 'Exact change. Now make 12¢ another way.');
  });
  const say = result(dish);
  dish.onchange = () => {
    say('');
    coins.textContent = 'Pennies ' + marks(p()) + ' · Nickels ' + marks(n(), '⬟');
  };
  dish.onchange();
  help(root, second ? 'Try trading one nickel for five pennies.' : 'Count up from 6¢. Would a 5¢ nickel take you past 10¢?', 'A roll costs 3¢. Pay 5¢. Count up from 3¢ with two pennies. 4¢, 5¢.');
}

function boats(root, second) {
  const s = SAILINGS[Number(second)];
  add(root, 'p', 'Dot needs at least ' + s.goal + ' reed bundles. Keep 3 of 12 baskets for supper. Spend as few of the other 9 as you can.');
  add(root, 'p', 'Start fresh each time. A lot is one trade. You can mix boats and take extra reeds.');
  add(root, 'p', 'Count the bundles from both boats together. How many baskets are left?', 'pa-words');
  const sum = add(root, 'p', '', 'pa-work');
  const rows = add(root, 'div');
  function boat(name, cost, load) {
    const label = name.toUpperCase() + ' · ' + cost + ' baskets for ' + load + (load === 1 ? ' bundle' : ' bundles');
    add(rows, 'p', label + '.');
    const lots = count(rows, name, 'Lots from boat ' + name.toUpperCase(), 0, 5);
    add(rows, 'p', marks(cost) + ' → ' + marks(load, '▥'), 'pa-picture');
    return lots;
  }
  const a = boat('a', s.costA, s.loadA), b = boat('b', s.costB, s.loadB);
  check(root, 'Try this trade', () => {
    const {left, bundles, enough} = trade(s, a(), b());
    const line = 'A brings ' + a() * s.loadA + ', B brings ' + b() * s.loadB + '. ' +
      bundles + ' bundles for ' + (9 - left) + ' baskets. ';
    if (left < 0) return say(line + 'Over by ' + (-left) + '. Supper stays put. Try fewer lots.');
    say(line + 'Baskets left to trade · ' + left + '. ' + (!enough ? 'Still need ' + (s.goal - bundles) + ' more.' :
      left === bestReserve(s) ? 'Enough reeds for the fewest baskets!' : 'Enough reeds. Could you spend less?'));
  });
  const say = result(root);
  rows.onchange = () => {
    say('');
    sum.textContent = '12 − 3 = 9 to spend. Your lots cost ' +
      a() + ' × ' + s.costA + ' + ' + b() + ' × ' + s.costB + ' = ? baskets.';
  };
  rows.onchange();
  help(root, 'Try one boat alone, then a mix. Compare the baskets spent.',
    'On another dock, each lot costs 2 baskets for 3 bundles. Two lots cost 4 and bring 6.');
}

function trays(root, second) {
  add(root, 'p', '“Reeds always spill less,” says Pip. Each toy tray holds 8 drops. Bare soil can take up to 3 new drops, reeds up to 6.');
  add(root, 'p', 'Both start with 2, add 5 · bare spills 2, reeds 0. Both start with 7, add 6 · both spill 5.');
  add(root, 'p', second ? 'Add 6 drops to each. Find a fair tie. What’s the lowest start that still ties?' :
    'Try your own fair test. Change only the cover. Which tray will spill more?');
  add(root, 'p', 'A drop needs an empty space. Count how many spaces are still empty.', 'pa-words');
  add(root, 'p', 'Start means drops already in the tray.');
  add(root, 'p', '8 − start = empty spaces. Rain − new drops kept = spill. Try 8 − 2 = ?', 'pa-work');
  const rows = add(root, 'div', '', 'wb-row');
  function tray(key, label, initial) {
    const field = add(rows, 'fieldset');
    add(field, 'legend', label);
    const start = count(field, key, 'Start', initial, 8);
    const rain = second ? () => 6 : count(field, key + 'Rain', 'Rain', 5, 6, 1);
    const picture = add(field, 'p', '', 'pa-picture');
    const draw = () => {
      picture.textContent = 'Tray ' + '●'.repeat(start()) + '○'.repeat(8 - start()) + '  Rain ' + marks(rain(), '◆');
    };
    draw();
    field.onchange = draw;
    return {start, rain};
  }
  const bare = tray('bare', 'Bare', 2), reeds = tray('reeds', 'Reeds', second ? 2 : 4);
  add(root, 'p', 'Predict, then see the pour.');
  const guessesRow = guesses(root, ['Reeds spill more', 'Same spill', 'Bare spills more'], guess => {
    const t = pour(bare.start(), reeds.start(), bare.rain(), reeds.rain());
    const right = guess === Math.sign(t.bare.runoffNew - t.reeds.runoffNew);
    const counts = x => x.priorStored + ' already, ' + x.storedNew + ' kept, ' + x.runoffNew + ' spilled. ';
    const line = (right ? 'As you predicted. ' : 'Look again. ') + 'Bare · ' + counts(t.bare) + 'Reeds · ' + counts(t.reeds);
    if (!t.fair) return say(line + 'Uneven test. Match ' + (!t.sameStart && !t.sameRain ? 'starts and rain' : t.sameStart ? 'rain' : 'starts') + ' too.');
    say(line + 'Fair test. ' + (!t.tie ? 'Reeds spill less here. Try filling more spaces first.' :
      !second ? 'A tie! So reeds don’t always spill less.' : bare.start() > FIRST_TIE ?
        'A tie! Can you start lower?' : 'The lowest tie! At 4, bare spills 3 and reeds spill 2. At 5, just 3 spaces are free in each.'));
  });
  const say = result(root);
  rows.onchange = () => {
    say('');
    for (const b of guessesRow.children) b.removeAttribute('aria-pressed');
  };
  help(root, 'Match both starts and both showers. How much room is left?',
    'Two empty trays get 2 drops each. Each keeps both drops. Neither spills.');
}

const hour = n => (n % 12 || 12) + (n < 12 ? ' am' : ' pm');

function clock(root, second) {
  add(root, 'p', second ? 'Home by 3 pm. Allow 2 hours out, 1 to load and 3 back. Try with and without an hour waiting for the ferry.' :
    'Home by 4 pm. Allow 3 hours out and 3 back. Try with and without an hour to unload.');
  add(root, 'p', 'Leave on the hour. Find the latest start each way. Getting home right on time counts.');
  add(root, 'p', 'Count time on shore between the two trips. Try moving your start one hour at a time.', 'pa-words');
  add(root, 'p', second ? 'With the wait, allow 2 + 1 + 1 + 3 = ? hours.' :
    'Without unloading, allow 3 + 3 = ? hours.', 'pa-work');
  const inputs = add(root, 'div', '', 'wb-row');
  const start = count(inputs, 'start', 'Set off', 12, 12, 8, hour);
  const delay = toggle(inputs, second ? 'Wait for the ferry · 1 hour' : 'Unload · 1 hour', second);
  delay.name = 'delay';
  const drawing = add(root, 'p', '', 'pa-picture');
  const found = add(root, 'p');
  const latest = [];
  check(root, 'Try this start', () => {
    const t = trip(second, start(), delay.checked);
    const line = startLabel() + ' → home at ' + hour(t.home) + '. ';
    if (t.slack < 0) return say(line + 'Hours late · ' + (-t.slack) + '. Try earlier.');
    if (t.slack > 0) return say(line + 'You made it. Hours to spare · ' + t.slack + '. Try later.');
    latest[Number(delay.checked)] = hour(start());
    found.textContent = 'Latest starts · without extra hour ' + (latest[0] || '?') + ', with it ' + (latest[1] || '?') + '.';
    say(line + 'Latest start! ' + (latest[0] && latest[1] ? 'One more hour on shore means leaving an hour earlier.' : 'Now change the time on shore.'));
  });
  const say = result(root);
  function startLabel() {
    const t = trip(second, start(), delay.checked);
    return hour(start()) + ' + ' + t.out + ' out + ' + t.shore + ' on shore + ' + t.back + ' back';
  }
  inputs.onchange = () => {
    const t = trip(second, start(), delay.checked);
    drawing.textContent = hour(start()) + ' · Out ' + marks(t.out, '▶') + ' Shore ' + marks(t.shore, '■') + ' Back ' + marks(t.back, '◀');
    say('');
  };
  inputs.onchange();
  help(root, 'Count back from the deadline. Noon is 12 pm.',
    'Home by noon with an hour each way and no stop? Leave at 10 am, turn back at 11 am.');
}

const jobs = {
  bun: ['Check the baker’s dish', 'One bun', 'A box of buns', bun],
  boats: ['Which boat saves baskets?', 'Six bundles', 'Five bundles', boats],
  trays: ['Can Pip make a fair test?', 'Your shower', 'Lowest tie', trays],
  clock: ['When must we leave?', 'Unloading', 'The ferry', clock],
};

export function mountPlan(parent, kind, prefs) {
  const [title, first, second, build] = jobs[kind];
  const plan = prefs?.math === 'plan';
  const fold = study(parent, 'plan-' + kind, title, root => {
    root.classList.add('pa');
    const cases = add(root, 'div', '', 'wb-row');
    const options = add(root, 'div', '', 'wb-row');
    function option(key, label, initial) {
      const box = toggle(options, label, initial);
      box.dataset.option = key;
      box.onchange = () => root.classList.toggle('pa-' + key + '-on', box.checked);
      box.onchange();
    }
    option('pictures', 'Pictures', prefs?.math === 'pictures');
    option('work', 'Work it out', prefs?.math === 'work');
    option('words', 'More words', prefs?.reading !== 'short');
    const rounds = [first, second].map((name, i) => {
      const tab = button(cases, name, () => show(i));
      tab.dataset.case = i;
      const node = add(root, 'div');
      node.dataset.round = i;
      build(node, Boolean(i));
      return {tab, node};
    });
    function show(index) {
      rounds.forEach(({tab, node}, i) => {
        tab.setAttribute('aria-pressed', String(i === index));
        node.hidden = i !== index;
      });
    }
    show(plan ? 1 : 0);
  });
  fold.open = plan;
}
