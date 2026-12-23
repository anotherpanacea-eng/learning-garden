import {mountRhyme} from './borrowed-rhyme.mjs';
import {mountFloor} from './under-floor.mjs';
import {mountScenery} from './sliding-scenery.mjs';
import {mountCostume} from './costume-rack.mjs';
import {study} from './workshop.mjs';
import {mountPlan} from './plan-ahead.mjs';
import {showPicture} from './paint.mjs';
import {paintShow} from './loft-stage.mjs';
import {plans, sighting} from './garden-core.mjs';
import {offers, lateGuests, lateDemo, lateReply, bunDishes, bunDemo, bunLimit, bunReply, bunTotal, stageGoals, checkStageOrder, dotHelpPrompt} from './loft-core.mjs';
import {hasPageOneRead} from './first-page-core.mjs';
import {drawDish, coinAt} from './orchard-coins.mjs';
import {adjust, addBatch, checkTray} from './birthday-core.mjs';
import {paintJar} from './birthday-jars.mjs';

const cues = {light: 'Light', hat: 'Hat', bow: 'Bow'};
const lines = ['That’s my best hat!', 'A boat for a duck!', 'Encore!'];
const schedules = ['Morning', 'Tea', 'Morning + tea', 'Morning, noon + tea'];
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
      <p id="loft-goal-now"></p>
      <div class="loft-row" id="loft-cues">${[0,1,2].map(i => `<button data-slot="${i}"></button>`).join('')}</div>
      <p>Give Dot a line. Say it with her if you like.</p>
      <div class="loft-row" id="loft-lines">${lines.map((line,i) => `<button data-line="${i}">${line}</button>`).join('')}</div>
      <div id="loft-plan-strip">
        <div class="loft-row">
          <button id="loft-check">Check my order</button>
          <button id="loft-goal-toggle" aria-expanded="false">Set a stage goal</button>
          <button id="loft-ask-dot">Ask Dot</button>
        </div>
        <div class="loft-row" id="loft-goals" hidden>${stageGoals.map(goal => `<button data-goal-id="${goal.id}" aria-pressed="false">${goal.label}</button>`).join('')}<button data-goal-id="" aria-pressed="true">No goal card</button></div>
        <p id="loft-check-note" role="status"></p>
        <p id="loft-dot-note" role="status"></p>
        <p id="loft-sketch-note" role="status"></p>
      </div>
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
    <button id="loft-bun">At the interval: Pip buys a bun</button>
    <div id="loft-buns" hidden>
      <h3 id="loft-buns-title" tabindex="-1">Pip buys a honey bun</h3>
      <p id="loft-buns-words"></p>
      <p id="loft-apple" hidden>Pip brought your orchard dish. See the apple on the handle?</p>
      <p class="loft-sum">Bun 6¢ · Pip paid a dime, 10¢ · Change in the dish</p>
      <div id="loft-bun-plate"><canvas id="loft-bun-dish" width="960" height="292" aria-hidden="true"></canvas>
      <span id="loft-bun-pin" hidden aria-hidden="true"></span></div>
      <p id="loft-bun-total" role="status"></p>
      <div class="loft-row" id="loft-bun-coins" aria-label="Coins in Pip’s dish"></div>
      <div class="loft-row" id="loft-bun-add"><button data-bun-coin="1">Penny · 1¢</button><button data-bun-coin="5">Nickel · 5¢</button>
      <button id="loft-bun-undo">Take one back</button></div>
      <div class="loft-row"><button id="loft-bun-check">Pip checks his change</button><button id="loft-bun-next">Another bun</button></div>
      <p id="loft-bun-reply" role="status"></p>
      <div id="loft-bun-example" hidden>
        <p id="loft-bun-step" role="status"></p>
        <div class="loft-row"><button id="loft-bun-step-next">Next</button><button id="loft-bun-back">Back to my dish</button></div>
      </div>
      <div class="loft-row"><button id="loft-bun-show">Show me how Pip checks</button><button id="loft-bun-leave">Leave it</button></div>
    </div>
  </section>
  <section hidden>
    <h2>When do the ducks come?</h2>
    <p id="loft-garden"></p>
    <p>Try another lookout time. Only the Garden book changes Dot’s plan.</p>
    <div class="loft-row">${schedules.map((name,i) => `<button data-plan-id="${i}">${name}</button>`).join('')}</div>
    <p>Tap the counts Dot wrote on day one. How many times did she check?</p>
    <table><caption>Ducks at rehearsal</caption>
      <thead><tr><th>Day</th><th>Morning</th><th>Noon</th><th>Tea</th></tr></thead>
      <tbody aria-live="polite"></tbody></table>
    <p id="loft-counts" role="status"></p>
    <details><summary>Show me the difference</summary>This example uses the Morning plan. At the first morning check Dot saw zero ducks. With only morning checks, the dash at tea means nobody checked. On day two the morning note blew away. A question mark means she looked but lost the count.</details>
  </section>
  <section hidden>
    <h2>Drinks at the interval</h2>
    <p id="loft-birthday"></p>
    <p id="loft-thirst">Four ducks are thirsty. Set out a cup for each.</p>
    <div class="loft-row"><button id="loft-pour">Add a cup</button><button id="loft-empty">Take one back</button></div>
    <p id="loft-tray" role="status"><span aria-hidden="true"></span><span></span></p>
    <button id="loft-card" hidden>Use Ember’s card for the late pair</button>
    <div id="loft-late" hidden>
      <h3 id="loft-late-title" tabindex="-1">Ember’s card · one batch for a pair</h3>
      <p id="loft-late-words"></p>
      <p id="loft-fold" hidden><span aria-hidden="true"><i></i><i></i><i></i></span>Dot folds your party card so only one of its three batches shows.</p>
      <details><summary>What about all six ducks?</summary>
        Three pairs need three batches. Cloud-water takes 100 + 100 + 100 = 300 mL.
        Star-water takes 150 + 150 + 150 = 450 mL. The late pair needs just one batch.
      </details>
      <p id="loft-recipe">For two ducks · Cloud 100 mL · Star 150 mL</p>
      <div class="loft-row" id="loft-jars">${['cloud', 'star'].map(kind => `
        <div class="loft-jar">
          <strong>${kind === 'cloud' ? 'Cloud-water' : 'Star-water'}</strong>
          <canvas width="420" height="356" aria-hidden="true"></canvas>
          <b id="loft-${kind}-ml" aria-live="polite" aria-atomic="true"></b>
          <div class="loft-row"><button data-scoop="${kind}" data-delta="1" aria-label="Add 50 mL of ${kind}-water">+ 50 mL</button>
          <button data-scoop="${kind}" data-delta="-1" aria-label="Take 50 mL of ${kind}-water back">− 50 mL</button></div>
        </div>`).join('')}
      </div>
      <div class="loft-row" id="loft-mix"><button id="loft-batch">Add one batch</button><button id="loft-clear">Empty</button>
      <button id="loft-serve">Set out the tray for 2</button></div>
      <p id="loft-late-reply" role="status"></p>
      <div id="loft-example" hidden>
        <p id="loft-late-step" role="status"></p>
        <div class="loft-row"><button id="loft-late-next">Next</button><button id="loft-late-back">Back to my jars</button></div>
      </div>
      <div class="loft-row"><button id="loft-ember">Show me with Ember’s card</button><button id="loft-leave">Leave it</button></div>
    </div>
    <details><summary>Show me with pairs</summary>Two ducks make a pair. Set two cups together for them. Two pairs need four cups. A third pair will need two more.</details>
  </section>`;

export function attachLoft(scene, round, farms, refresh, audio) {
  let dialog, stop, opener, hush, drop, dropBun;
  function close() {
    if (!dialog) return;
    stop?.();
    hush?.();
    drop?.();
    dropBun?.();
    audio.stopHearing();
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
    mountPlan(get('buns').parentElement, 'bun', farms.preferences);
    study(get('stage'), 'costume-rack', 'Pip’s missing costume', root => mountCostume(root, farms.preferences));
    study(get('stage'), 'sliding-scenery', 'Pip’s sliding scenery', root => mountScenery(root, farms.preferences));
    study(get('stage'), 'borrowed-rhyme', 'The borrowed rhyme', root => mountRhyme(root, farms.preferences));
    study(get('stage'), 'under-floor', 'Scritch, scritch', root => mountFloor(root, farms.preferences, audio));
    const each = (selector, fn) => dialog.querySelectorAll(selector).forEach(fn);
    const canvas = dialog.querySelector('canvas');
    const given = offers(round.story);
    const order = ['hat', 'light', 'bow'];
    // A return is decided once, as the Loft opens on a kept farm that already
    // offered its show. Changing counters inside this visit never adds one.
    const returning = !farms.temporary && hasPageOneRead(round.story) && round.story?.show === true;
    let selected = -1, line = 0, magpie = false, step = -1, timers = [];
    let goalId = null, triedSelf = false, goalsOpen = false;
    const caption = get('caption');
    const mira = ['bow', 'light', 'hat'], fixed = ['light', 'hat', 'bow'];
    const steps = [
      'Mira’s rehearsal. A deep bow. The lamp glows. Splash! “A boat for a duck!” Pip says “Too soon!”',
      'Mira checks her order. “The bow came before the joke. I’ll move it last.”',
      'Mira tries again. The lamp glows. Splash! “A boat for a duck!” A deep bow. Pip laughs.',
    ];

    function clearFeedback() {
      get('check-note').textContent = '';
      get('dot-note').textContent = '';
    }
    function renderGoals() {
      const goal = stageGoals.find(item => item.id === goalId);
      get('goal-now').textContent = goal ? 'Goal · ' + goal.label : '';
      each('[data-goal-id]', b => b.setAttribute('aria-pressed', String((b.dataset.goalId || null) === goalId)));
    }
    function renderSketchNote(inDemo = false) {
      get('sketch-note').textContent = inDemo
        ? 'Mira checks her strip. Yours stays as you left it.'
        : returning ? (farms.preferences.reading === 'short'
          ? 'Dot’s sketchbook: check your order with Dot. Or pick a goal for Bramble’s magpie.'
          : 'Dot’s sketchbook: look over your running order with Dot, or pick a goal for Bramble’s magpie.')
        : '“Done!” says Pip. “Dot, will you fix it?” “Have you looked?” “Not yet.” Dot asks you, “What should the audience see?”';
    }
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
      renderGoals();
      renderSketchNote(false);
      get('magpie').setAttribute('aria-pressed', magpie);
      draw();
      caption.textContent = selected >= 0 ? cues[order[selected]] + ' picked. Choose its partner.' :
        magpie ? 'The magpie flutters in. Swap two cards to move its bow.' :
        'Dot has one hat. The ducks are seated. Dot says “' + lines[line] + '”';
    }
    each('[data-slot]', (b,i) => b.onclick = () => {
      if (selected === -1) selected = i;
      else if (selected === i) selected = -1;
      else {
        [order[selected], order[i]] = [order[i], order[selected]];
        selected = -1;
        triedSelf = true;
        clearFeedback();
      }
      direct();
      if (goalId) get('goal-now').scrollIntoView({block: 'nearest'});
    });
    each('[data-line]', (b,i) => b.onclick = () => { line = i; direct(); });
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function play() {
      step = -1;
      triedSelf = true;
      renderSketchNote(false);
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
      renderSketchNote(true);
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
    get('check').onclick = () => {
      triedSelf = true;
      get('check-note').textContent = checkStageOrder(order, goalId, {magpie}).summary;
      get('check-note').scrollIntoView({block: 'nearest'});
    };
    get('goal-toggle').onclick = () => {
      goalsOpen = !goalsOpen;
      get('goals').hidden = !goalsOpen;
      get('goal-toggle').setAttribute('aria-expanded', String(goalsOpen));
      if (goalsOpen) get('goals').scrollIntoView({block: 'nearest'});
    };
    each('[data-goal-id]', b => b.onclick = () => {
      goalId = b.dataset.goalId || null;
      renderGoals();
      clearFeedback();
    });
    get('ask-dot').onclick = () => {
      get('dot-note').textContent = dotHelpPrompt({triedSelf, goalId, magpie, short: farms.preferences.reading === 'short'}).text;
      get('dot-note').scrollIntoView({block: 'nearest'});
    };
    get('magpie').onclick = () => { magpie = !magpie; clearFeedback(); direct(); };
    function invite() {
      const shared = round.story?.show === true;
      get('magpie').hidden = !returning;
      get('share').hidden = !hasPageOneRead(round.story) || shared;
      // A temporary visit keeps nothing, so it never promises the magpie's return.
      get('invite').textContent = returning ?
        '“Your show’s on the bill,” says Dot. “Bramble’s magpie wants Pip’s part. Where should it bow?”' :
        shared && farms.temporary ? '“Your show’s on the bill for tonight!” says Dot. “Play it as often as you like.”' :
        shared ? '“Your show’s on the bill! Come back and see who wants Pip’s part.”' :
        hasPageOneRead(round.story) ? 'Even a first try can go to the gathering.' : 'Read the old map in Story to offer a show.';
    }
    get('share').onclick = () => {
      if (!hasPageOneRead(round.story) || round.story.show === true) return;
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
    function pay(reveal = true) {
      const total = coins.reduce((sum,n) => sum+n, 0);
      get('dish').textContent = coins.length ? coins.join(' + ') + ' = ' + total + '¢. ' +
        (total === 4 ? '“Just right!” The baker takes her seat.' : 'With the ticket that makes ' + (total+6) + '¢. ' +
        (total > 4 ? 'Over a dime! Take one back. Could smaller coins help?' : 'Under a dime. Which coin gets you closer?')) :
        'The dish is empty. Will the ticket and your change add up to a dime?';
      if (reveal) get('dish').scrollIntoView({block: 'nearest'});
      get('undo').disabled = !coins.length;
    }
    each('[data-coin]', b => b.onclick = () => { coins.push(Number(b.dataset.coin)); pay(); });
    // Undo disables itself on the last coin. Move focus before it does, or the
    // browser drops focus to the page after its next paint.
    get('undo').onclick = () => {
      coins.pop();
      if (!coins.length && document.activeElement === get('undo')) dialog.querySelector('[data-coin]').focus();
      pay();
    };
    pay(false);

    // Spec 674. Pip buys a bun with a dime and the player checks the baker's
    // change. Its own dish, separate from the ticket dish, gone on leaving.
    let purse = null, bunAt = 0, bunStep = -1, bunStop;
    const bunReplyEl = get('bun-reply');
    dropBun = () => bunStop?.();
    function showDish(values, drop) {
      bunStop?.();
      bunStop = showPicture(scene, get('bun-dish'), (c, v, t) => drawDish(c, values, t), {}, drop ? 280 : 0);
      get('bun-total').textContent = bunTotal(values);
      const guided = bunStep >= 0;
      get('bun-coins').replaceChildren(...(guided ? [] : values.map((coin, i) => {
        const b = document.createElement('button');
        const name = coin === 5 ? 'nickel' : 'penny', nth = values.slice(0, i + 1).filter(c => c === coin).length;
        b.textContent = 'Take back ' + name + ' ' + nth + ' · ' + coin + '¢';
        b.dataset.bunIndex = i;
        b.onclick = () => takeBack(i);
        return b;
      })));
      each('[data-bun-coin]', b => b.disabled = guided || values.length >= bunLimit);
      get('bun-undo').disabled = guided || !values.length;
      for (const id of ['bun-check', 'bun-next', 'bun-show']) get(id).disabled = guided;
    }
    function edit(next) {
      const focus = document.activeElement;
      purse = next;
      bunReplyEl.textContent = '';
      showDish(purse, true);
      // A coin button that just went away hands focus to the next sensible control.
      if (!focus?.isConnected || focus.disabled) (purse.length ? get('bun-undo') : dialog.querySelector('[data-bun-coin]')).focus();
      audio.playSound(330 + purse.length * 20, 430 + purse.length * 20, .14, 'pluck');
    }
    function takeBack(i) { edit(purse.filter((_, j) => j !== i)); }
    function serve(index) {
      bunAt = index % bunDishes.length;
      purse = [...bunDishes[bunAt]];
      bunReplyEl.textContent = '';
      showDish(purse, false);
    }
    get('bun').onclick = () => {
      bunStep = -1;
      const kept = given.includes('market');
      get('buns-words').textContent = kept ? '“Pip’s back from the market,” says Dot. “Can you check his change again?”' :
        '“Pip’s counting crumbs,” says Dot. “Can you check his change?”';
      get('apple').hidden = get('bun-pin').hidden = !kept;
      get('bun-example').hidden = true;
      get('buns').hidden = false;
      get('bun').hidden = true;
      serve(0);
      get('buns-title').focus();
      get('buns').scrollIntoView({block: 'nearest'});
    };
    each('[data-bun-coin]', b => b.onclick = () => { if (purse.length < bunLimit) edit([...purse, Number(b.dataset.bunCoin)]); });
    get('bun-undo').onclick = () => edit(purse.slice(0, -1));
    get('bun-dish').onclick = e => {
      if (bunStep >= 0) return;
      const box = e.currentTarget.getBoundingClientRect();
      const index = coinAt(purse, (e.clientX - box.left) / box.width * 480, (e.clientY - box.top) / box.height * 146);
      if (index >= 0) takeBack(index);
    };
    get('bun-check').onclick = () => {
      bunReplyEl.textContent = bunReply(purse);
      bunReplyEl.scrollIntoView({block: 'nearest'});
      if (bunReplyEl.textContent.includes('thanks')) audio.playSound(523, 784, .24, 'pluck');
    };
    get('bun-next').onclick = () => serve(bunAt + 1);
    // Pip's example uses its own dish and gives the player's dish back.
    function bunExample(index) {
      bunStep = index < bunDemo.length ? index : -1;
      const guided = bunStep >= 0;
      get('bun-example').hidden = !guided;
      get('bun-show').hidden = guided;
      bunReplyEl.hidden = guided;
      if (guided) {
        get('bun-step').textContent = bunDemo[bunStep].words;
        get('bun-step-next').textContent = bunStep === bunDemo.length - 1 ? 'Done' : 'Next';
        showDish(bunDemo[bunStep].coins, bunStep === 2);
        get('bun-step-next').focus();
      } else {
        showDish(purse, false);
        get('bun-show').focus();
      }
    }
    get('bun-show').onclick = () => bunExample(0);
    get('bun-step-next').onclick = () => bunExample(bunStep + 1);
    get('bun-back').onclick = () => bunExample(bunDemo.length);
    function leaveBuns(refocus) {
      if (!purse) return;
      bunStop?.();
      purse = null;
      bunStep = -1;
      get('buns').hidden = true;
      get('bun-example').hidden = true;
      get('bun-show').hidden = bunReplyEl.hidden = false;
      get('bun').hidden = false;
      if (refocus) get('bun').focus();
    }
    get('bun-leave').onclick = () => leaveBuns(true);

    const plan = given.includes('garden') ? plans.indexOf(round.story.garden) : 0;
    get('garden').textContent = given.includes('garden') ?
      'Dot opens your Garden book. “Will your plan work for ducks?”' : 'Dot starts with a morning check.';
    function look(index) {
      get('counts').textContent = '';
      each('[data-plan-id]', (b,i) => b.setAttribute('aria-pressed', index === i));
      const week = [[0,2,6],[null,3,4]];
      dialog.querySelector('tbody').innerHTML = week.map((row,d) =>
        '<tr><th scope="row">' + (d+1) + '</th>' + row.map((_,t) => {
          const {state,count} = sighting(week,plans[index],d,t);
          if (d === 0 && state === 'seen') {
            const time = ['Morning', 'Noon', 'Tea'][t];
            return '<td><button aria-pressed="false" aria-label="' + time + ', ' + count + ' seen">' + count + ' seen</button></td>';
          }
          return state === 'seen' ? '<td>' + count + ' seen</td>' :
            state === 'lost' ? '<td>? Lost</td>' : '<td>– No check</td>';
        }).join('') + '</tr>').join('');
    }
    dialog.querySelector('tbody').onclick = event => {
      const cell = event.target.closest('button');
      if (!cell) return;
      cell.setAttribute('aria-pressed', String(cell.getAttribute('aria-pressed') !== 'true'));
      const marked = dialog.querySelectorAll('tbody button[aria-pressed=true]');
      const zero = [...marked].some(b => b.textContent === '0 seen');
      get('counts').textContent = marked.length + (marked.length === 1 ? ' check' : ' checks') +
        ' marked.' + (zero ? ' Dot looked and saw no ducks. That counts as a check.' : '');
    };
    each('[data-plan-id]', (b,i) => b.onclick = () => look(i));
    look(plan);

    get('birthday').textContent = given.includes('birthday') ? '“I remember your birthday plan. Can you help with drinks?”' : '';
    let cups = 0, late = false;
    function pour(n) {
      const focus = document.activeElement;
      cups += n;
      const arriving = !late && cups === 4;
      if (arriving) {
        late = true;
        get('thirst').textContent = 'Six ducks are thirsty. Set out a cup for each.';
      }
      const message = !late ? 'Four seats.' :
        arriving ? '“We’re early for tomorrow!” Two late ducks. Six seats.' :
        cups < 6 ? 'Six seats.' :
        cups === 6 ? 'All six ducks have a drink!' :
        cups === 7 ? 'All six have a drink. One spare cup!' : 'All six have a drink. Two spare cups!';
      get('tray').firstElementChild.textContent = '☕ '.repeat(cups);
      get('tray').lastElementChild.textContent = (cups === 1 ? '1 cup. ' : cups + ' cups. ') + message;
      cupControls();
      if (focus === get('empty') && !cups) get('pour').focus();
      if (focus === get('pour') && cups === 8) get('empty').focus();
    }
    function cupControls() {
      // Cups pause while Ember's card is out. The card stays for the rest of the visit.
      get('empty').disabled = !cups || Boolean(mix);
      get('pour').disabled = cups >= 8 || Boolean(mix);
      get('card').hidden = !late || Boolean(mix);
    }
    get('pour').onclick = () => pour(1);
    get('empty').onclick = () => pour(-1);

    // Spec 673. Ember's recipe for the two late ducks, on a tray that lives
    // only while the strip is open. Nothing here is saved or counted.
    let mix = null, lesson = -1, shown = {cloud: 0, star: 0};
    const jars = {}, reply = get('late-reply');
    drop = () => Object.values(jars).forEach(end => end?.());
    function fill(amounts, animate) {
      dialog.querySelectorAll('.loft-jar canvas').forEach((jar, i) => {
        const kind = i ? 'star' : 'cloud', amount = amounts[kind], from = shown[kind] ?? 0;
        jars[kind]?.();
        jars[kind] = showPicture(scene, jar, paintJar, {kind, amount, from}, animate && from !== amount ? 520 : 0);
        if (amount !== shown[kind]) get(kind + '-ml').textContent = amount + ' mL';
      });
      shown = amounts;
      const guided = lesson >= 0;
      each('[data-scoop]', b => {
        const amount = mix[b.dataset.scoop];
        b.disabled = guided || (b.dataset.delta === '1' ? amount === 500 : amount === 0);
      });
      for (const id of ['batch', 'clear', 'serve', 'ember']) get(id).disabled = guided;
      get('clear').disabled ||= !mix.cloud && !mix.star;
    }
    function revealCorrection() {
      // A tap may centre the Serve button and leave the recipe above the phone.
      get('recipe').scrollIntoView({block: 'nearest'});
      reply.scrollIntoView({block: 'nearest'});
    }
    function change(next) {
      reply.classList.remove('filled');
      reply.textContent = '';
      if (!next) {
        reply.textContent = 'A whole batch won’t fit. Both portions must fit, so nothing went in.';
        revealCorrection();
        return;
      }
      const focus = document.activeElement;
      mix = next;
      fill(mix, true);
      if (focus?.disabled) focus.closest('.loft-row').querySelector('button:not(:disabled)')?.focus();
      const note = 330 + (mix.cloud + mix.star) / 2;
      audio.playSound(note, note + 100, .18, 'pluck');
    }
    get('card').onclick = () => {
      mix = {cloud: 0, star: 0};
      shown = {};
      lesson = -1;
      const kept = given.includes('birthday');
      get('late-words').textContent = kept ? '“I kept your birthday plan!” says Dot. “Can we use it just for these two?”' :
        '“Ember left this card,” says Dot. “One batch serves two ducks.”';
      get('fold').hidden = !kept;
      get('serve').textContent = 'Set out the tray for ' + lateGuests;
      reply.classList.remove('filled');
      reply.textContent = '';
      get('example').hidden = true;
      get('late').hidden = false;
      cupControls();
      fill(mix, false);
      get('late-title').focus();
      get('late').scrollIntoView({block: 'nearest'});
    };
    each('[data-scoop]', b => b.onclick = () => change(adjust(mix, b.dataset.scoop, Number(b.dataset.delta))));
    get('batch').onclick = () => change(addBatch(mix));
    get('clear').onclick = () => { change({cloud: 0, star: 0}); get('batch').focus(); };
    get('serve').onclick = () => {
      const check = checkTray(mix, lateGuests);
      reply.classList.toggle('filled', check.matches);
      reply.textContent = lateReply(check);
      revealCorrection();
      if (check.matches) audio.playSound(523, 784, .24, 'pluck');
    };
    // Ember's example uses its own tray. Leaving it puts the player's jars back.
    function example(index) {
      lesson = index < lateDemo.length ? index : -1;
      const guided = lesson >= 0;
      get('example').hidden = !guided;
      get('ember').hidden = guided;
      reply.hidden = guided;
      if (guided) {
        get('late-step').textContent = lateDemo[lesson].words;
        get('late-next').textContent = lesson === lateDemo.length - 1 ? 'Done' : 'Next';
        fill(lateDemo[lesson].tray, lesson > 0);
        get('late-next').focus();
      } else {
        fill(mix, false);
        get('ember').focus();
      }
    }
    get('ember').onclick = () => example(0);
    get('late-next').onclick = () => example(lesson + 1);
    get('late-back').onclick = () => example(lateDemo.length);
    function leave(refocus) {
      if (!mix) return;
      drop();
      mix = null;
      lesson = -1;
      get('late').hidden = true;
      get('example').hidden = true;
      get('ember').hidden = reply.hidden = false;
      cupControls();
      if (refocus) get('card').focus();
    }
    get('leave').onclick = () => leave(true);
    pour(0);
    function visit(index) {
      each(':scope > section', (panel,i) => panel.hidden = i !== index);
      each('[data-door]', (b,i) => b.setAttribute('aria-pressed', i === index));
      if (counters[index] !== 'Drinks') leave(false);
      if (counters[index] !== 'Tickets') leaveBuns(false);
      if (index === 0) direct();
      else { audio.stopHearing(); stop?.(); hush(); step = -1; }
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
