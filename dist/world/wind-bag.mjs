import {draw, starter, swap, tally} from './wind-bag-core.mjs';
import {paintMorning} from './morning.mjs';

const winds = ['', 'Puff', 'Breeze', 'Gust'];
const winners = ['', 'Duckling', 'Tie', 'Boat'];
const finishes = ['', 'Duckling wins.', 'A tie! Rabbit needs a flower.', 'The boat wins.'];
const title = tile => winds[tile] + ' · ' + winners[tile];

function showRace(canvas, strength) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const run = {trip: strength ? 1 : 0, strength};
  const started = performance.now();
  let frame;
  function paint(now) {
    const progress = Math.min(1, Math.max(0, (now - started) / 1400));
    paintMorning(ctx, run, progress);
    if (progress < 1 && canvas.isConnected) frame = requestAnimationFrame(paint);
  }
  if (!strength || matchMedia('(prefers-reduced-motion: reduce)').matches) paintMorning(ctx, run, 1);
  else paint(started);
  return () => cancelAnimationFrame(frame);
}

export const raceLog = 'Duckling won, then Boat, Boat, Duckling.';
export const raceExample = 'In a bag with one Puff and one Gust, draw Puff. Put it back. Draw Puff again. Both races went to Duckling. Gust was there all along.';

function archive(root) {
  root.innerHTML = `
    <p>“No ties,” says Pip. “There can’t have been a Breeze in the bag.”</p>
    <p>Puff means Duckling wins. Breeze means a tie. Gust means the boat wins. Every tile goes back in after each race.</p>
    <label><input class="wind-long" type="checkbox"> More words</label>
    <p class="wind-more">Pip wants to print that there was no Breeze. Look at the same races twice. What changes when the packing list turns up?</p>
    <div class="wind-files"></div>
    <details><summary>Show me another example</summary>
      <p>${raceExample}</p>
    </details>`;
  const files = root.querySelector('.wind-files');
  for (const list of [false, true]) {
    const box = document.createElement('fieldset');
    box.innerHTML = `<legend>${list ? 'Packing list found' : 'Race log alone'}</legend>
      <p>${raceLog}</p>
      ${list ? '<p>All four tiles in that bag: Puff, Puff, Gust, Gust.</p>' : ''}
      <p>Can we rule out Breeze?</p>
      <div class="wb-row"></div><p role="status"></p>`;
    for (const yes of [true, false]) {
      const action = document.createElement('button');
      action.type = 'button';
      action.textContent = yes ? 'Yes' : 'No';
      action.setAttribute('aria-pressed', 'false');
      action.onclick = () => {
        for (const other of box.querySelectorAll('button')) other.setAttribute('aria-pressed', String(other === action));
        const result = box.querySelector('[role=status]');
        result.textContent = list ?
          (yes ? 'Yes. ' : 'Check all four tiles. ') + 'The list covers the whole bag. There was no Breeze.' :
          (yes ? 'Breeze could still be inside. ' : 'Right to wait. ') + 'The same tile could come out again. We only know what came out.';
        result.scrollIntoView({block: 'nearest'});
      };
      box.querySelector('.wb-row').append(action);
    }
    if (list) {
      const reveal = document.createElement('details');
      reveal.innerHTML = '<summary>Open the packing list</summary>';
      reveal.append(box);
      files.append(reveal);
    } else files.append(box);
  }
}

function windBag(root, prefs) {
  root.innerHTML = `
    <p>Rabbit gives a flower for every tie. “Will four races cost me the whole garden?”</p>
    <p>Tap a wind to try it. Draw to race for real.</p>
    <p class="wind-label"></p>
    <canvas width="800" height="380" aria-hidden="true"></canvas>
    <div class="wind-grid" role="group" aria-label="Try a wind"></div>
    <p class="wind-preview" role="status"></p>
    <p>The backs look alike. Mix, draw, put it back. Each tile has the same chance.</p>
    <div class="wb-row">
      <button type="button" data-draw="1">Draw one</button>
      <button type="button" data-draw="4">Draw four</button>
    </div>
    <section class="wind-log" aria-label="Race results">
      <p role="status"></p>
      <ol class="wind-grid" aria-label="Latest races in order"></ol>
      <p class="wind-total"></p>
    </section>
    <div class="wb-row">
      <label><input class="wind-long" type="checkbox"> More words</label>
      <label><input class="wind-pics" type="checkbox"> Pictures</label>
    </div>
    <p>Rabbit’s bag gives two ties in four races on average. <span class="wind-more">Two of the four tiles give a tie. One set of four races could have no ties, or even four.</span></p>
    <details class="wind-change"><summary>Change the odds</summary>
      <p>Swap one of Rabbit’s tiles. Can you make the boat more likely to win than to tie?</p>
      <div class="wb-row">
        <label>Take out <select name="slot"></select></label>
        <label>Put in <select name="wind">
          <option value="1">Puff</option><option value="2">Breeze</option><option value="3">Gust</option>
        </select></label>
      </div>
      <div class="wb-row"><button type="button" data-swap>Swap one tile</button>
        <button type="button" data-reset>Use Rabbit’s bag</button></div>
      <p role="status"></p>
      <p class="wind-original"></p>
    </details>
    <details><summary>Hint · Count the tiles</summary>
      <p>Each Gust gives the boat a win. Each Breeze gives a tie. Which has more tiles?</p>
      <p>No Gust? A boat win is impossible. One Gust in four? Possible. Four Gusts? Certain.</p>
    </details>
    <details><summary>Show me another example</summary>
      <p>Use a spare bag with one Puff and one Gust. Draw Puff, put it back and mix. You can draw Puff again. Duckling wins both races.</p>
    </details>`;
  const find = s => root.querySelector(s);
  const canvas = find('canvas');
  const grid = find('.wind-grid');
  const recent = find('ol');
  const change = find('.wind-change');
  const slot = find('[name=slot]');
  const logs = new Map();
  let bag = starter;
  let cancel = showRace(canvas, 0);
  const log = tiles => logs.get(tiles.join('')) || {duck: 0, tie: 0, boat: 0, recent: []};
  const total = ({duck, tie, boat}) => `${duck + tie + boat} ${duck + tie + boat === 1 ? 'race' : 'races'} · Duckling ${duck} · Ties ${tie} · Boat ${boat}`;
  change.open = prefs.math === 'plan';
  find('.wind-pics').checked = prefs.math === 'pictures';
  starter.forEach((tile, i) => slot.add(new Option(`${i + 1} · ${winds[tile]}`, i)));
  const tiles = starter.map((_, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.onclick = () => {
      cancel?.();
      cancel = showRace(canvas, bag[i]);
      find('.wind-preview').textContent = `Practice · ${winds[bag[i]]}. ${finishes[bag[i]]} No draw.`;
      canvas.scrollIntoView({block: 'nearest'});
    };
    grid.append(tile);
    return tile;
  });

  function render() {
    const record = log(bag);
    const size = record.duck + record.tie + record.boat;
    const original = bag.join('') === starter.join('');
    find('.wind-label').textContent = original ? 'Rabbit’s bag' : 'Your bag';
    recent.replaceChildren();
    tiles.forEach((tile, i) => {
      const value = bag[i];
      tile.setAttribute('aria-label', `Tile ${i + 1} · ${title(value)}`);
      const curls = Array.from({length: value}, (_, row) =>
        `<path d="M4 ${(4-value)*5 + 6 + row*10}h23c11 0 10 -10 3 -7"/>`);
      tile.innerHTML = `<svg class="wind-curl" aria-hidden="true" viewBox="0 0 42 34">${curls.join('')}</svg>${winds[value]}<small>${winners[value]}</small>`;
    });
    for (const value of record.recent) {
      const entry = document.createElement('li');
      entry.innerHTML = `${winds[value]}<small>${winners[value]}</small>`;
      recent.append(entry);
    }
    recent.hidden = !size;
    find('.wind-log [role=status]').textContent = size ?
      `Last race · ${finishes[record.recent.at(-1)]} Latest ${record.recent.length === 1 ? 'draw' : 'draws'} below.` : 'No draws yet.';
    find('.wind-total').textContent = total(record);
    find('.wind-original').textContent = 'Rabbit’s bag · ' + total(log(starter));
  }
  for (const button of root.querySelectorAll('[data-draw]')) {
    button.onclick = () => {
      const next = draw(bag, log(bag), +button.dataset.draw);
      logs.set(bag.join(''), next);
      find('.wind-preview').textContent = '';
      cancel?.();
      cancel = showRace(canvas, next.recent.at(-1));
      render();
      find('.wind-log').scrollIntoView({block: 'nearest'});
    };
  }
  function use(tiles) {
    bag = tiles;
    cancel?.();
    cancel = showRace(canvas, 0);
    find('.wind-preview').textContent = '';
    const {boat, tie} = tally(bag);
    const response = find('.wind-change [role=status]');
    const compare = boat > tie ? 'A win is more likely.' : boat === tie ? 'Both have the same chance.' : 'A tie is more likely.';
    response.textContent = `${bag.map(n => winds[n]).join(', ')}. Boat wins on ${boat} of 4 tiles. Ties on ${tie} of 4. ${compare} Draw above to test it.`;
    render();
    response.scrollIntoView({block: 'nearest'});
  }
  find('[data-swap]').onclick = () => use(swap(+slot.value, +find('[name=wind]').value));
  find('[data-reset]').onclick = () => use(starter);
  render();
}

export function mountWind(root, prefs, transfer = false) {
  root.classList.add('wind-study');
  if (transfer) archive(root);
  else windBag(root, prefs);
  root.querySelector('.wind-long').checked = prefs.reading === 'longer' || prefs.reading === 'original';
}
