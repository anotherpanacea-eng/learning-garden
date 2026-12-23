import {busiest, busiestAll, CLAIM_STEPS, claimStepResponse, plans, seasonForMonth, sighting} from './garden-core.mjs';
import {showPicture} from './paint.mjs';
import {paintGarden} from './garden-plants.mjs';
import {paintRail} from './garden-scene.mjs';
import {hasPageOneRead} from './first-page-core.mjs';
import {atReading} from './at-short.mjs';

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const times = ['morning', 'noon', 'teatime'];
const labels = {morning: 'Morning', tea: 'Teatime', both: 'AM + tea', all: 'All three'};
const schedule = {morning: 'Mornings', tea: 'Teatimes', both: 'Mornings and teatimes', all: 'All three times'};
const el = name => document.getElementById('garden-' + name);
const when = (day, time) => days[day] + ' ' + (time === 1 ? 'at ' : '') + times[time];
const birds = n => n + (n === 1 ? ' sparrow' : ' sparrows');
const description = ({state, count}) => state === 'skipped' ? 'We didn’t plan to look' :
  state === 'lost' ? 'Dot’s note is missing' : birds(count) + ' on the rail';
function claimPrompt(step, plan) {
  if (step === 'spring-morning') return {
    prompt: '“Thursday was the only morning when I saw two sparrows,” says Dot. ' +
      (plan === 'tea' ? 'Which plan shows mornings?' : 'Tap a note to check her claim.'),
  };
  if (step === 'spring-zero') {
    if (plan !== 'morning') return {prompt: 'First check Monday teatime. Then find the busiest visit on this plan.'};
    return {
      prompt: '“Monday morning has 0,” says Pip. “What does that tell us about Monday?”',
      choices: [
        {id: 'only-morning', label: 'We know the rail was empty then', reply: 'Dot checked that morning. Try Teatime to see who came later.'},
        {id: 'all-day', label: 'We know it was empty all day', reply: 'Let’s test that. Try AM + tea and check Monday again.'},
        {id: 'keep-plan', label: 'Keep mornings only', reply: 'We’ll keep our morning notes. The rest of Monday is still a mystery.'},
      ],
    };
  }
  if (step === 'spring-noon') {
    if (plan === 'all') return {prompt: 'Saturday noon used to show a dash. Tap that visit. What did the dash hide?'};
    if (plan !== 'both') return {prompt: 'There’s a dash at noon on Saturday. Which plan lets you look then?'};
    return {
      prompt: 'Saturday teatime shows 0. Saturday noon shows a dash (—). Do they mean the same thing?',
      choices: [
        {id: 'dash-is-zero', label: 'The dash means 0 birds', reply: 'Let’s test that. Try All three and check Saturday noon.'},
        {id: 'dash-not-zero', label: 'The dash means we skipped it', reply: 'We skipped noon. Try All three and tap Saturday noon to see who was there.'},
        {id: 'keep-both', label: 'Keep AM + tea', reply: 'We’ll leave noon a mystery. Shall we try another week?'},
      ],
    };
  }
  return {prompt: 'Here’s Dot’s autumn page. Tap the busiest visit you can find on this plan.'};
}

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
  let book, season, plan, previous, day, time, stop, visit = 0, claim = null;
  el('sound').append(document.querySelector('#mute-world svg').cloneNode(true));
  const isMuted = () => el('sound').getAttribute('aria-pressed') === 'true';
  const hintFor = view => view.count === null ? 'Pick a number in the book to see that visit.' :
    view.count === 0 ? 'Dot saw an empty rail. Tap her pencil.' :
    isMuted() ? 'Tap the sparrows to watch them hop.' : 'Tap the sparrows to play their notes.';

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
    el('hint').textContent = isMuted() ? 'Sparrow ' + (index + 1) + ' hops.' : 'Sparrow ' + (index + 1) + ' sings. Play another note!';
    picture('sing', index, 720);
    const pitch = [659, 740, 880, 988, 1109][index];
    audio.playSound(pitch, pitch * 1.5, .16, 'pluck');
  }

  function look(d, hour, reveal = false, selected = true) {
    day = d;
    time = hour;
    const page = atReading(book[season], farms.preferences.reading);
    const view = sighting(page.week, plan, day, time);
    for (const cell of table.querySelectorAll('button')) {
      cell.setAttribute('aria-pressed', String(selected && cell === table.rows[d].cells[hour + 1].firstChild));
    }
    const text = when(day, time) + ' · ' + description(view);
    el('caption').textContent = text;
    el('hint').textContent = hintFor(view);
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
    el('share').hidden = Boolean(claim) || !hasPageOneRead(round.story);
    el('share').disabled = saved === plan;
    el('share').textContent = saved === plan ? 'Plan offered' : saved ? 'Replace my plan' : 'Offer my plan';
  }

  function update() {
    const {week, caption, title} = atReading(book[season], farms.preferences.reading);
    dialog.dataset.season = season;
    el('line').textContent = caption;
    for (const option of seasons.children) option.setAttribute('aria-pressed', String(option.dataset.season === season));
    for (const choice of choices.children) choice.setAttribute('aria-pressed', String(choice.dataset.plan === plan));
    const summary = busiestAll(week, plan);
    const hiding = Boolean(claim);
    week.forEach((row, d) => row.forEach((_, hour) => {
      const cell = table.rows[d].cells[hour + 1].firstChild;
      const item = sighting(week, plan, d, hour);
      cell.dataset.state = item.state;
      cell.textContent = item.state === 'skipped' ? '—' : item.state === 'lost' ? '◩' : item.count;
      const busy = !hiding && item.count === summary.count;
      cell.classList.toggle('busiest', busy);
      cell.setAttribute('aria-label', when(d, hour) + '. ' + description(item) + (busy ? '. Busiest' : ''));
    }));
    const moments = summary.cells.map(c => when(c.day, c.time)).join(', ');
    const where = summary.cells.length > 1 ? 'Tie: ' + moments + '.' : 'Seen ' + moments + '.';
    const caveat = summary.lost ? (summary.count >= 5 ? ' 1 note missing (could tie 5).' : ' 1 note missing (could be higher, up to 5).') : '';
    const peak = schedule[plan] + ' · Most at once, ' + birds(summary.count) + '. ' + where + caveat;
    const old = previous && busiestAll(week, previous);
    el('best').textContent = peak + (old ? ' Earlier plan · ' + schedule[previous] +
      '. Highest count written down: ' + old.count + (old.lost ? ' (one note missing).' : '.') : '');
    el('best').hidden = hiding;
    el('find').hidden = hiding;
    el('zero').textContent = title + ' · Monday morning. Dot looked and saw 0 sparrows.';
    el('lost').textContent = '◩  ' + days[week.findIndex(row => row[0] === null)] + ' morning. Dot lost this note. We don’t know how many.';
    el('extra').textContent = plan === 'all' ? 'You planned every check. Dot’s lost note is still missing.' : 'Try another plan for this same week. What did Dot miss?';
    notePlan();
    look(0, plan === 'tea' ? 2 : 0, false, !claim);
  }
  function renderClaim() {
    const box = el('claim'), openBtn = el('claim-open');
    box.hidden = !claim;
    openBtn.setAttribute('aria-expanded', String(Boolean(claim)));
    if (!claim) return;
    const step = CLAIM_STEPS[claim.index];
    const spec = claimPrompt(step, plan);
    el('claim-title').textContent = book[season].title + ' · ' + (claim.index + 1) + ' of 4 · ' + schedule[plan];
    el('claim-prompt').textContent = spec.prompt;
    const choices = el('claim-choices');
    choices.replaceChildren();
    const list = spec.choices ?? [];
    if (step === 'autumn-return' && claim.autumnAnswered && plan === 'tea') {
      list.push({id: 'try-other', label: 'Want to look at another time?', reply: 'Try AM + tea or All three. What else did Dot see?'});
    }
    choices.hidden = !list.length;
    for (const ch of list) {
      const b = button(choices, ch.label, () => {
        claim.picked = ch.id;
        for (const x of choices.children) x.setAttribute('aria-pressed', String(x === b));
        claim.reply = ch.reply;
        el('claim-reply').textContent = claim.reply;
        el('claim-reply').scrollIntoView({block: 'nearest'});
      });
      b.dataset.choice = ch.id;
      b.setAttribute('aria-pressed', String(claim.picked === ch.id));
    }
    el('claim-reply').textContent = claim.reply || '';
    const last = claim.index === CLAIM_STEPS.length - 1;
    el('claim-next').hidden = last;
  }
  function startClaimStep(index) {
    claim.index = index;
    claim.picked = null;
    claim.reply = '';
    claim.autumnAnswered = false;
    const step = CLAIM_STEPS[index];
    if (step === 'spring-morning') { season = 'spring'; plan = 'morning'; }
    else if (step === 'spring-zero') { season = 'spring'; plan = 'morning'; }
    else if (step === 'spring-noon') { season = 'spring'; plan = 'both'; }
    else if (step === 'autumn-return') { season = 'autumn'; plan = 'tea'; }
    previous = null;
    help(false);
    update();
    renderClaim();
    el('claim-title').focus({preventScroll: true});
    el('claim').scrollIntoView({block: 'start'});
  }
  function openClaim() {
    if (claim) return closeClaim();
    claim = {saved: {season, plan, previous, day, time}, index: 0, picked: null, reply: '', autumnAnswered: false};
    startClaimStep(0);
  }
  function closeClaim() {
    if (!claim) return;
    const {saved} = claim;
    claim = null;
    season = saved.season;
    plan = saved.plan;
    previous = saved.previous;
    renderClaim();
    update();
    look(saved.day, saved.time);
    el('claim-open').focus();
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
        const restored = claim ? claim.saved : null;
        if (claim) {
          plan = restored.plan;
          claim = null;
          renderClaim();
        }
        season = key;
        previous = restored && key === restored.season ? restored.previous : null;
        help(false);
        update();
        if (restored && key === restored.season) look(restored.day, restored.time);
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
        if (claim) {
          claim.reply = '';
          claim.picked = null;
          claim.autumnAnswered = false;
          renderClaim();
          el('claim').scrollIntoView({block: 'start'});
        }
      });
      choice.dataset.plan = key;
      choice.setAttribute('aria-label', schedule[key]);
    }
    days.forEach((name, d) => {
      const row = table.insertRow(), th = document.createElement('th');
      th.scope = 'row';
      th.textContent = name.slice(0, 3);
      row.append(th);
      times.forEach((_, hour) => button(row.insertCell(), '', e => {
        look(d, hour, !claim && e.detail > 0);
        if (claim) {
          const step = CLAIM_STEPS[claim.index];
          const res = claimStepResponse(book[season].week, plan, step, d, hour);
          claim.reply = res.text;
          if (step === 'autumn-return' && plan === 'tea' && res.kind === 'plan-peak') claim.autumnAnswered = true;
          renderClaim();
          el('claim-reply').scrollIntoView({block: 'nearest'});
        }
      }));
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
  el('help').onclick = () => { if (claim) closeClaim(); help(example.hidden); };
  el('claim-open').onclick = openClaim;
  el('claim-close').onclick = closeClaim;
  el('claim-next').onclick = () => {
    if (!claim) return;
    if (claim.index + 1 < CLAIM_STEPS.length) startClaimStep(claim.index + 1);
  };
  el('sound').addEventListener('click', () => {
    if (!dialog.open || !book) return;
    queueMicrotask(() => {
      if (!dialog.open || !book) return;
      el('hint').textContent = hintFor(sighting(book[season].week, plan, day, time));
    });
  });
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
    claim = null;
    renderClaim();
    help(false);
    update();
    el('wait').hidden = true;
    el('pages').hidden = false;
    el('title').focus({preventScroll: true});
  }

  function close() {
    if (!dialog.open) return;
    ++visit;
    claim = null;
    renderClaim();
    stop?.();
    dialog.close();
  }
  el('open').onclick = open;
  el('close').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  return {open, close};
}
