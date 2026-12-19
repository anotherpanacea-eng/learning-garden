import {busiest, plans, seasonForMonth, sighting} from './garden-core.mjs';
import {showPicture} from './paint.mjs';
import {paintGarden} from './garden-plants.mjs';
import {paintRail} from './garden-scene.mjs';
import {hasPageOneRead} from './first-page-core.mjs';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const times = ['morning', 'noon', 'teatime'];
const labels = {morning: 'Morning', tea: 'Teatime', both: 'AM + tea', all: 'All three'};
const schedule = {morning: 'Mornings', tea: 'Teatimes', both: 'Mornings and teatimes', all: 'All three times'};
const el = name => document.getElementById('garden-' + name);
const when = (day, time) => days[day] + ' ' + (time === 1 ? 'at ' : '') + times[time];
const birds = n => n + (n === 1 ? ' sparrow' : ' sparrows');
const description = ({state, count}) => state === 'skipped' ? 'We didn’t plan to look' :
  state === 'lost' ? 'Dot’s note is missing' : birds(count) + ' on the rail';

function button(parent, text, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = onClick;
  parent.append(b);
  return b;
}

function paint(c, v, t) {
  paintGarden(c, v, t);
  paintRail(c, v, t);
}

export function attachGarden(scene, round, farms, refresh, audio) {
  const dialog = document.getElementById('garden');
  const canvas = el('scene'), example = el('example');
  const seasons = el('seasons'), choices = el('plans'), rail = el('birds');
  const table = el('table').tBodies[0];
  let book, season, plan, previous, day, time, stop, visit = 0;
  el('sound').append(document.querySelector('#mute-world svg').cloneNode(true));

  function picture(action, singer, duration) {
    stop?.();
    const view = sighting(book[season].week, plan, day, time);
    stop = showPicture(scene, canvas, paint, {
      ...view, season, time, kept: Boolean(round.story?.garden), action, singer,
    }, duration);
  }

  function sing(index) {
    if (index < 0) {
      el('hint').textContent = 'Tap, tap! Dot circles the zero.';
      picture('tap', -1, 630);
      audio.playSound(278, 240, .095, 'pluck');
      return;
    }
    el('hint').textContent = 'Sparrow ' + (index + 1) + ' sings. Play another note!';
    picture('sing', index, 720);
    const pitch = [659, 740, 880, 988, 1109][index];
    audio.playSound(pitch, pitch * 1.5, .16, 'pluck');
  }

  function look(d, hour, reveal = false) {
    day = d;
    time = hour;
    const page = book[season];
    const view = sighting(page.week, plan, day, time);
    for (const cell of table.querySelectorAll('button')) {
      cell.setAttribute('aria-pressed', String(cell === table.rows[d].cells[hour + 1].firstChild));
    }
    const text = when(day, time) + ' · ' + description(view);
    el('caption').textContent = text;
    el('hint').textContent = view.count === null ? 'Pick a number in the book to see that visit.' :
      view.count === 0 ? 'Dot saw an empty rail. Tap her pencil.' : 'Tap the sparrows to play their notes.';
    canvas.setAttribute('aria-label', page.caption + ' ' + text + '.');
    rail.replaceChildren();
    if (view.count === 0) {
      const b = button(rail, '', () => sing(-1));
      b.setAttribute('aria-label', 'Tap Dot’s pencil');
      b.className = 'garden-pencil';
    }
    for (let i = 0; i < (view.count ?? 0); i++) {
      const target = button(rail, '', () => sing(i));
      target.setAttribute('aria-label', 'Sing, sparrow ' + (i + 1));
      target.style.left = (50 + (i - (view.count - 1) / 2) * 146 / 840 * 100) + '%';
    }
    picture('land', -1, 1450);
    if (reveal) el('picture').scrollIntoView({block: 'nearest'});
  }

  function notePlan() {
    const saved = round.story?.garden;
    el('kept').hidden = !saved;
    el('kept').textContent = saved ? 'In Dot’s book · ' + schedule[saved] : '';
    el('share').hidden = !hasPageOneRead(round.story);
    el('share').disabled = saved === plan;
    el('share').textContent = saved === plan ? 'Plan offered' : saved ? 'Replace my plan' : 'Offer my plan';
  }

  function update() {
    const {week, caption, title} = book[season];
    dialog.dataset.season = season;
    el('line').textContent = caption;
    for (const option of seasons.children) option.setAttribute('aria-pressed', String(option.dataset.season === season));
    for (const choice of choices.children) choice.setAttribute('aria-pressed', String(choice.dataset.plan === plan));
    const best = busiest(week, plan);
    week.forEach((row, d) => row.forEach((_, hour) => {
      const cell = table.rows[d].cells[hour + 1].firstChild;
      const item = sighting(week, plan, d, hour);
      cell.dataset.state = item.state;
      cell.textContent = item.state === 'skipped' ? '—' : item.state === 'lost' ? '◩' : item.count;
      const busy = item.count === best.count;
      cell.classList.toggle('busiest', busy);
      cell.setAttribute('aria-label', when(d, hour) + '. ' + description(item) + (busy ? '. Busiest' : ''));
    }));
    const peak = schedule[plan] + ' · Most at once, ' + birds(best.count) + '. First seen ' + when(best.day, best.time) + '.';
    const old = previous && busiest(week, previous);
    el('best').textContent = peak + (old ? ' Before, ' + schedule[previous].toLowerCase() + ' gave ' + old.count + ' at most.' : '');
    el('zero').textContent = title + ' · Monday morning. Dot looked and saw 0 sparrows.';
    el('lost').textContent = '◩  ' + days[week.findIndex(row => row[0] === null)] + ' morning. Dot lost this note. We don’t know how many.';
    el('extra').textContent = plan === 'all' ? 'You planned every check. Dot’s lost note is still missing.' : 'Try another plan for this same week. What did Dot miss?';
    notePlan();
    look(0, plan === 'tea' ? 2 : 0);
  }
  function help(show) {
    example.hidden = !show;
    el('help').setAttribute('aria-expanded', String(show));
    if (show) example.scrollIntoView({block: 'nearest'});
  }

  function bindBook() {
    for (const [key, page] of Object.entries(book)) {
      const turn = button(seasons, page.title, () => {
        if (season === key) return;
        season = key;
        previous = null;
        help(false);
        update();
      });
      turn.dataset.season = key;
    }
    for (const key of plans) {
      const choice = button(choices, labels[key], () => {
        if (plan === key) return;
        previous = plan;
        plan = key;
        help(false);
        update();
      });
      choice.dataset.plan = key;
      choice.setAttribute('aria-label', schedule[key]);
    }
    days.forEach((name, d) => {
      const row = table.insertRow(), th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name.slice(0, 3);
      row.append(th);
      times.forEach((_, hour) => button(row.insertCell(), '', e => look(d, hour, e.detail > 0)));
    });
  }

  el('share').onclick = () => {
    if (!dialog.open || !hasPageOneRead(round.story) || round.story.garden === plan) return;
    round.story = {...round.story, garden: plan};
    farms.changed();
    refresh();
    notePlan();
    picture('land', -1, 0);
    audio.playSound(523, 784, .24, 'pluck');
  };
  el('jump').onclick = () => {
    choices.querySelector('[aria-pressed=true]').focus({preventScroll: true});
    el('record').scrollIntoView({block: 'start'});
  };
  el('help').onclick = () => help(example.hidden);
  el('back').onclick = () => {
    help(false);
    el('help').focus();
  };
  el('find').onclick = () => {
    const best = busiest(book[season].week, plan);
    look(best.day, best.time, true);
  };

  async function open(e) {
    if (dialog.open) return;
    const token = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    e.currentTarget.focus({preventScroll: true});
    el('pages').hidden = true;
    el('wait').textContent = 'Turning the pages…';
    el('wait').hidden = false;
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!book) {
      try {
        const response = await fetch(new URL('./content/garden-book.json', import.meta.url));
        if (!response.ok) throw new Error('Missing garden book');
        const pages = await response.json();
        if (visit !== token) return;
        book = pages;
      } catch {
        if (visit === token) el('wait').textContent = 'Dot is looking for her book. Try again soon.';
        return;
      }
      bindBook();
    }
    season = seasonForMonth(new Date().getMonth());
    plan = round.story?.garden ?? 'morning';
    previous = null;
    help(false);
    update();
    el('wait').hidden = true;
    el('pages').hidden = false;
    el('title').focus({preventScroll: true});
  }

  function close() {
    if (!dialog.open) return;
    ++visit;
    stop?.();
    dialog.close();
  }
  el('open').onclick = open;
  el('close').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  return {open, close};
}
