import {showPicture} from './paint.mjs';
import {paintShow} from './loft-stage.mjs';
import {plans, sighting} from './garden-core.mjs';
import {offers} from './loft-core.mjs';

const cues = {light: 'Light', hat: 'Hat', bow: 'Bow'};
const lines = ['That’s my best hat!', 'A boat for a duck!', 'Encore!'];
const schedules = ['Morning', 'Tea', 'Both', 'All day'];
const counters = ['Stage', 'Tickets', 'Audience', 'Drinks'];
const markup = `
  <div class="dialog-heading">
    <div><span>Willowbank · Story Loft</span><h1 id="loft-title" tabindex="-1">The flying hat</h1></div>
    <button id="loft-close">Close</button>
  </div>
  <div class="loft-row" id="loft-doors">${counters.map((name,i) => `<button data-door="${i}">${name}</button>`).join('')}</div>
  <section id="loft-stage">
    <div>
      <canvas role="img" aria-label="Dot and Pip on a little stage above a pond full of ducks" width="1680" height="892"></canvas>
      <p id="loft-caption" role="status"></p>
      <div class="loft-row">
        <button id="loft-play">Play my show</button>
        <button id="loft-demo">Show me Mira’s</button>
        <button id="loft-next" hidden>Next</button>
        <button id="loft-skip" hidden>Back to my cues</button>
      </div>
    </div>
    <div>
      <p>“When do I change the light?” asks Dot. Choose two cards to swap them.</p>
      <div class="loft-row" id="loft-cues">${[0,1,2].map(i => `<button data-slot="${i}"></button>`).join('')}</div>
      <p>Give Dot a line. Say it with her if you like.</p>
      <div class="loft-row" id="loft-lines">${lines.map((line,i) => `<button data-line="${i}">${line}</button>`).join('')}</div>
      <p id="loft-invite"></p>
      <div class="loft-row"><button id="loft-share">Offer this idea</button>
      <button id="loft-magpie" hidden>Bring in the magpie</button></div>
    </div>
  </section>
  <section hidden>
    <h2>A ticket for the baker</h2>
    <p id="loft-market"></p>
    <p>The seat costs 6¢. She hands you a dime worth 10¢. Put her change in the dish.</p>
    <div class="loft-row"><button data-coin="1">Penny · 1¢</button><button data-coin="5">Nickel · 5¢</button><button id="loft-undo">Take one back</button></div>
    <p id="loft-dish" role="status"></p>
    <details><summary>Show me how to count on</summary>Start at 6¢. Slide a penny over each time. Seven, eight, nine, ten. Four pennies bring us back to a dime.</details>
  </section>
  <section hidden>
    <h2>When do the ducks come?</h2>
    <p id="loft-garden"></p>
    <p>Try another lookout time. Only the Garden book changes Dot’s plan.</p>
    <div class="loft-row">${schedules.map((name,i) => `<button data-plan-id="${i}">${name}</button>`).join('')}</div>
    <table><caption>Ducks at rehearsal</caption>
      <thead><tr><th>Day</th><th>Morning</th><th>Noon</th><th>Tea</th></tr></thead>
      <tbody aria-live="polite"></tbody></table>
    <details><summary>Show me the difference</summary>At the first morning check Dot saw zero ducks. If she looks only in the morning, the dash at tea means nobody checked. On day two the morning note blew away. A question mark means she looked but lost the count.</details>
  </section>
  <section hidden>
    <h2>Drinks at the interval</h2>
    <p id="loft-birthday"></p>
    <p>Four ducks are thirsty. Set out a cup for each.</p>
    <div class="loft-row"><button id="loft-pour">Add a cup</button><button id="loft-empty">Take one back</button></div>
    <p id="loft-tray" role="status"><span aria-hidden="true"></span><span></span></p>
    <details><summary>Show me with pairs</summary>Two ducks make a pair. Set two cups together for them. Two pairs need four cups. A third pair will need two more.</details>
  </section>`;

export function attachLoft(scene, round, farms, refresh, audio) {
  let dialog, stop, opener, hush;
  function close() {
    if (!dialog) return;
    stop?.();
    hush?.();
    dialog.close();
    dialog.remove();
    dialog = null;
    opener?.focus({preventScroll: true});
  }
  function open(event) {
    if (dialog) return;
    opener = event.currentTarget;
    scene.stopWalking();
    audio.stopHearing();
    audio.stopNotes();
    dialog = document.createElement('dialog');
    dialog.id = 'loft';
    dialog.setAttribute('aria-labelledby', 'loft-title');
    dialog.innerHTML = markup;
    document.body.append(dialog);
    const get = id => dialog.querySelector('#loft-' + id);
    const each = (selector, fn) => dialog.querySelectorAll(selector).forEach(fn);
    const canvas = dialog.querySelector('canvas');
    const given = offers(round.story);
    const order = ['hat', 'light', 'bow'];
    // A return is decided once, as the Loft opens on a kept farm that already
    // offered its show. Changing counters inside this visit never adds one.
    const returning = !farms.temporary && round.story?.page === true && round.story?.show === true;
    let selected = -1, line = 0, magpie = false, step = -1, timers = [];
    const caption = get('caption');
    const mira = ['bow', 'light', 'hat'], fixed = ['light', 'hat', 'bow'];
    const steps = [
      'Mira’s rehearsal. A deep bow. The lamp glows. Splash! “A boat for a duck!” Pip says “Too soon!”',
      'Mira checks her order. “The bow came before the joke. I’ll move it last.”',
      'Mira tries again. The lamp glows. Splash! “A boat for a duck!” A deep bow. Pip laughs.',
    ];

    hush = () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
    function draw(sequence = order, play = false, bird = magpie, extra = {}) {
      stop?.();
      hush();
      stop = showPicture(scene, canvas, paintShow, {
        mode: play ? 'play' : 'still', order: [...sequence], magpie: bird, ...extra,
      }, play ? 5400 : extra.mode === 'move' ? 1800 : 0);
      get('skip').hidden = !play && step < 0;
      get('next').hidden = step < 0;
      canvas.setAttribute('aria-label', 'Dot and ' + (bird ? 'a magpie' : 'Pip') + ' on stage. ' +
        sequence.map(cue => cues[cue]).join(', '));
    }
    function direct() {
      step = -1;
      each('[data-slot]', (b,i) => {
        b.textContent = (i+1) + ' · ' + cues[order[i]];
        b.dataset.cue = order[i];
        b.setAttribute('aria-pressed', i === selected);
      });
      each('[data-line]', (b,i) => b.setAttribute('aria-pressed', line === i));
      get('magpie').setAttribute('aria-pressed', magpie);
      draw();
      caption.textContent = selected >= 0 ? cues[order[selected]] + ' picked. Choose its partner.' :
        magpie ? 'The magpie flutters in. Swap two cards to move its bow.' :
        'Pip has one hat. The ducks are seated. Dot says “' + lines[line] + '”';
    }
    each('[data-slot]', (b,i) => b.onclick = () => {
      if (selected === -1) selected = i;
      else {
        [order[selected], order[i]] = [order[i], order[selected]];
        selected = -1;
      }
      direct();
    });
    each('[data-line]', (b,i) => b.onclick = () => { line = i; direct(); });
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function play() {
      step = -1;
      const said = '“' + lines[line] + '”';
      const early = order.indexOf('bow') < order.indexOf('hat');
      const actions = !magpie ? {light: 'The lamp glows.', hat: 'Splash! ' + said, bow: 'A deep bow.'} :
        early ? {light: 'The lamp glows.', bow: 'The magpie bows early.',
          hat: 'Whoosh! The hat sails right over its head. ' + said} :
          {light: 'The lamp glows.', hat: 'Snap! The magpie catches the hat. ' + said,
            bow: 'It bows with the hat in its beak.'};
      draw(order, true, magpie);
      audio.playSound(392, 659, .21, 'pluck');
      caption.textContent = order.map(cue => actions[cue]).join(' ') +
        (magpie ? ' The ducks laugh. Try the bow the other way?' : ' Keep the joke or try a new order?');
      if (magpie) {
        // The sound follows the cap: a long rising whoosh over the bowed bird,
        // or one short snap where the beak closes. Both end in applause.
        const at = order.indexOf('hat') * 1800;
        if (early) later(at + 300, () => audio.playSound(220, 880, .7, 'hum'));
        else later(at + 800, () => audio.playSound(1175, 1568, .07, 'pluck'));
        for (let i = 0; i < 4; i++) later(5400 + i * 160, () => audio.playSound(523 + 60 * i, 587 + 60 * i, .12, 'peep'));
      }
      canvas.scrollIntoView({block: 'nearest'});
    }
    // Mira's three steps each wait for Next, so every caption stays readable.
    function show(next) {
      step = next;
      if (step > 2) {
        direct();
        caption.textContent = 'Your cues are just as you left them.';
        get('demo').focus();
        return;
      }
      if (step === 1) draw(fixed, false, false, {mode: 'move', from: mira});
      else draw(step ? fixed : mira, true, false);
      if (step !== 1) audio.playSound(392, 659, .21, 'pluck');
      get('next').textContent = step === 2 ? 'Done' : 'Next';
      caption.textContent = steps[step];
      canvas.scrollIntoView({block: 'nearest'});
    }
    get('demo').onclick = () => { show(0); get('next').focus(); };
    get('next').onclick = () => show(step + 1);
    get('play').onclick = play;
    get('skip').onclick = () => {
      const demo = step >= 0;
      direct();
      get(demo ? 'demo' : 'play').focus();
    };
    get('magpie').onclick = () => { magpie = !magpie; direct(); };
    function invite() {
      const shared = round.story?.show === true;
      get('magpie').hidden = !returning;
      get('share').hidden = !round.story?.page || shared;
      get('invite').textContent = returning ?
        '“Your show’s on the bill,” says Dot. “Bramble’s magpie wants Pip’s part. Where should it bow?”' :
        shared ? '“Your show’s on the bill! Come back and see who wants Pip’s part.”' :
        round.story?.page ? 'Even a first try can go to the gathering.' : 'Read the old map in Story to offer a show.';
    }
    get('share').onclick = () => {
      if (round.story?.page !== true || round.story.show === true) return;
      round.story = {...round.story, show: true};
      farms.changed();
      refresh();
      invite();
      get('play').focus();
      audio.playSound(523, 784, .24, 'pluck');
    };

    // Fresh props for each visit. The counters never make offers.
    const coins = [];
    get('market').textContent = given.includes('market') ? '“I saw your idea at the market,” says Dot. “Try this ticket.”' : '';
    function pay() {
      const total = coins.reduce((sum,n) => sum+n, 0);
      get('dish').textContent = coins.length ? coins.join(' + ') + ' = ' + total + '¢. ' +
        (total === 4 ? '“Just right!” The baker takes her seat.' : 'With the ticket that makes ' + (total+6) + '¢.') : 'The dish is empty.';
      get('undo').disabled = !coins.length;
    }
    each('[data-coin]', b => b.onclick = () => { coins.push(Number(b.dataset.coin)); pay(); });
    get('undo').onclick = () => { coins.pop(); pay(); };
    pay();

    const plan = given.includes('garden') ? plans.indexOf(round.story.garden) : 0;
    get('garden').textContent = given.includes('garden') ?
      'Dot opens your Garden book. “Let’s use your plan for the ducks.”' : 'Dot starts with a morning check.';
    function look(index) {
      each('[data-plan-id]', (b,i) => b.setAttribute('aria-pressed', index === i));
      const week = [[0,2,6],[null,3,4]];
      dialog.querySelector('tbody').innerHTML = week.map((row,d) =>
        '<tr><th scope="row">' + (d+1) + '</th>' + row.map((_,t) => {
          const {state,count} = sighting(week,plans[index],d,t);
          return state === 'seen' ? '<td>' + count + ' seen</td>' :
            state === 'lost' ? '<td>? Lost</td>' : '<td>– No check</td>';
        }).join('') + '</tr>').join('');
    }
    each('[data-plan-id]', (b,i) => b.onclick = () => look(i));
    look(plan);

    get('birthday').textContent = given.includes('birthday') ? '“I remember your birthday plan. Can you help with drinks?”' : '';
    let cups = 0, late = false;
    function pour(n) {
      cups += n;
      if (cups === 4) late = true;
      get('tray').firstElementChild.textContent = '☕ '.repeat(cups);
      get('tray').lastElementChild.textContent = (cups === 1 ? '1 cup. ' : cups + ' cups. ') + (!late ? 'Four seats.' :
        cups === 6 ? 'All six ducks have a drink!' : 'A late pair waddles in. Now there are six seats.');
      get('empty').disabled = !cups;
      get('pour').disabled = cups >= 8;
    }
    get('pour').onclick = () => pour(1);
    get('empty').onclick = () => pour(-1);
    pour(0);
    function visit(index) {
      each('section', (panel,i) => panel.hidden = i !== index);
      each('[data-door]', (b,i) => b.setAttribute('aria-pressed', i === index));
      if (index === 0) direct();
      else { stop?.(); hush(); step = -1; }
    }
    each('[data-door]', (b,i) => b.onclick = () => visit(i));
    dialog.oncancel = e => { e.preventDefault(); close(); };
    get('close').onclick = close;
    invite();
    visit(0);
    dialog.showModal();
    get('title').focus({preventScroll: true});
  }
  return {open, close};
}
