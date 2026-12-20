import {orders, model} from './ribbon-cut-core.mjs';

function measure(n) {
  return Number.isInteger(n) ? String(n) : (Math.floor(n) || '') + '½';
}

function howMany(n, unit) {
  return measure(n) + ' ' + unit + (n === 1 ? '' : 's');
}

function reply(order, cut) {
  const {first, second, whole, fits, share} = cut;
  if (order.second) {
    if (fits) return 'The seller’s claim holds. Three equal parts make 9, two make 6. One part holds 3 apples.';
    if (share) return 'The groups match three to two. Can you change the apples in each block to fill both baskets?';
    if (first === order.second && second === order.first) return 'The baskets are swapped. The first needs 9 apples.';
    return 'Try three blocks in the first basket for every two in the second. How many apples belong in each block?';
  }
  if (fits && share) {
    return 'Both bows fit! Pip gets ' + measure(first) + ' and Dot gets ' + measure(second) +
      '. The roll is ' + howMany(whole, 'handspan') + ' long.';
  }
  const wrongSize = order.whole ? (whole > order.whole ? 'The drawing runs past the roll.' :
    'The drawing leaves ribbon over.') : (first > 8 ? 'Pip’s piece goes past 8.' : 'Pip’s piece falls short of 8.');
  if (share) return 'The bows share it two to three. ' + wrongSize + ' Try changing the block size.';
  if (!fits) return wrongSize + ' Try two blocks for Pip for every three for Dot.';
  const matched = order.whole ? 'The whole roll fits. ' : 'Pip’s length fits. ';
  if (first * 2 === second * 3) return matched + 'The shares are swapped. Dot needs the longer bow.';
  if (first === 2 * second) return matched + 'Pip has twice as much as Dot! Dot needs the longer bow. Pip gets two of five parts.';
  return matched + 'Check the split. In every five equal parts give two to Pip and three to Dot.';
}

function token(apples) {
  const paths = apples ?
    '<path d="M16 9C1 2 4 29 14 26L18 26C28 29 31 2 16 9Z"/><path d="M16 10V4M16 8Q19 1 25 4Q23 10 16 8Z"/>' :
    '<path d="M14 13L3 24L9 23L10 27L16 17L22 27L23 23L29 24L18 13Z"/><path d="M15 12Q0 -4 2 14Q3 23 16 15Q29 23 30 14Q32 -4 17 12Z"/><rect x="13" y="10" width="6" height="7" rx="2"/>';
  return '<svg aria-hidden="true" viewBox="0 0 32 30" stroke="#59331b" stroke-width="1.6" stroke-linejoin="round">' + paths + '</svg>';
}

function example(root) {
  const help = document.createElement('details');
  help.innerHTML = `
    <summary>A hint and a spare roll</summary>
    <p>Look at the bracket. Which blocks does it cover?</p>
    <p>On Mira’s roll, a cuff and sash share 8 handspans. The cuff needs one part and the sash needs three.</p>
    <div class="rc-guide" aria-hidden="true"></div>
    <div class="rc-strip" aria-hidden="true"><i></i><b></b><b></b><b></b></div>
    <p aria-live="polite"></p>
    <button type="button">Next step</button>`;
  const steps = [
    '1 + 3 = 4. The bracket covers four equal blocks.',
    '8 ÷ 4 = 2. Each block is 2 handspans long.',
    'The cuff gets 2. The sash gets 3 × 2 = 6. Together they use all 8.',
  ];
  const next = help.querySelector('button');
  let step = 0;
  next.onclick = () => {
    help.querySelector('[aria-live]').textContent = steps[step];
    step = (step + 1) % steps.length;
    next.textContent = step ? 'Next step' : 'Show again';
  };
  root.append(help);
}

function buildCase(root, key) {
  const order = orders[key], apples = key === 'apples';
  const names = apples ? ['First', 'Second'] : ['Pip', 'Dot'];
  const known = apples ? '9 and 6 apples' : order.whole ? 'Whole roll · ' + order.whole : 'Pip only · 8';
  const job = apples ? 'First basket, 9 apples. Second basket, 6. The seller says three parts to two. Draw the groups. How many apples make one part?' :
    (order.whole ? 'Cut a roll of ' + order.whole + ' handspans for two bows.' : 'Pip’s bow takes 8 handspans. Find Dot’s length and the whole roll.') +
    ' For every two equal parts Pip gets, Dot needs three.';
  const detail = apples ? 'Try the same number of apples in every block. See if both baskets match the seller’s count.' :
    'Pip and Dot are dressing their stalls. Draw on paper first. Every block must be the same length, even across the cut.';
  const unit = apples ? 'apple' : 'handspan';
  const node = document.createElement('div');
  node.dataset.cut = key;
  node.innerHTML = `
    <p><b>${job}</b></p>
    <p class="rc-detail">${detail}</p>
    <div class="rc-inputs">
      <label>${names[0]} · blocks<select name="left"></select></label>
      <label>${names[1]} · blocks<select name="right"></select></label>
      <label>${apples ? 'Apples' : 'Handspans'} per block<select name="size"></select></label>
    </div>
    <div class="rc-mat">
      <div class="rc-known">${known}</div>
      <div class="rc-guide" aria-hidden="true"></div>
      <div class="rc-strip" aria-hidden="true"></div>
      <div class="rc-key">
        <span>${token(apples)}${names[0]} · plain</span>
        <span>${token(apples)}${names[1]} · stripes</span>
      </div>
      <div class="rc-sums"></div>
      <div class="rc-total" aria-live="polite"></div>
    </div>
    <button type="button" class="rc-check">${apples ? 'Check the baskets' : 'Try my cut'}</button>
    <p role="status"></p>`;
  const find = selector => node.querySelector(selector);
  const [left, right, size] = node.querySelectorAll('select');
  for (let n = 1; n <= 6; n++) {
    left.add(new Option(n, n));
    right.add(new Option(n, n));
  }
  const step = apples ? 1 : .5;
  for (let n = step; n <= 5; n += step) size.add(new Option(measure(n), n));
  size.value = '1';
  const status = find('[role=status]');
  const strip = find('.rc-strip');
  const guide = find('.rc-guide');
  const draw = () => model(order, +left.value, +right.value, +size.value);
  function update() {
    const {first, second, whole} = draw();
    // Show the known length and the drawing on the same scale, even after overshooting.
    const reference = order.whole || order.first + (order.second || 0);
    const width = n => 100 * n / Math.max(whole, reference) + '%';
    guide.style.width = width(reference);
    if (apples) guide.innerHTML = '<span></span>';
    strip.style.width = width(whole);
    strip.innerHTML = '<i></i>'.repeat(+left.value) + '<b></b>'.repeat(+right.value);
    find('.rc-sums').textContent = left.value + ' × ' + measure(+size.value) + ' = ' + measure(first) +
      ' · ' + right.value + ' × ' + measure(+size.value) + ' = ' + measure(second);
    find('.rc-total').textContent = names[0] + ' ' + measure(first) + ' · ' + names[1] + ' ' + measure(second) +
      ' · Total ' + howMany(whole, unit);
    status.textContent = '';
  }
  node.onchange = update;
  update();
  find('.rc-check').onclick = () => { status.textContent = reply(order, draw()); };
  root.append(node);
  return node;
}

export function mountRibbonCut(root, prefs) {
  root.innerHTML = `
    <div class="rc-jobs">
      <button type="button" data-order="roll">15 handspans</button>
      <button type="button" data-order="pip">Pip’s 8</button>
      <button type="button" data-order="long">25 handspans</button>
      <button type="button" data-order="apples">Apple baskets</button>
    </div>
    <div class="rc-aids"></div>
    <p>Draw equal blocks. The bracket marks what you know.</p>`;
  for (const [title, cls, checked] of [
    ['Pictures', 'rc-pictures', prefs.math === 'pictures'],
    ['Work it out', 'rc-work', prefs.math === 'work'],
    ['More words', 'rc-words', prefs.reading !== 'short'],
  ]) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.onchange = () => root.classList.toggle(cls, input.checked);
    input.onchange();
    label.append(input, title);
    root.querySelector('.rc-aids').append(label);
  }
  const jobs = [...root.querySelectorAll('[data-order]')].map(button => {
    const node = buildCase(root, button.dataset.order);
    button.onclick = () => choose(button.dataset.order);
    return {button, node};
  });
  function choose(key) {
    for (const {button, node} of jobs) {
      node.hidden = key !== node.dataset.cut;
      button.setAttribute('aria-pressed', String(!node.hidden));
    }
  }
  choose(prefs.math === 'plan' ? 'pip' : 'roll');
  example(root);
}
