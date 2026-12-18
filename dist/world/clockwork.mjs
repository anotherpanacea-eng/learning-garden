import {hasPageOneRead} from './first-page-core.mjs';
import {BUSINESSES, COLOURS} from './core.mjs';
import {MAX_CARDS, readCards, runCards, trip} from './clockwork-core.mjs';
import {paintStage, shopSign, stopX} from './clockwork-stage.mjs';

const part = name => document.getElementById('clockwork-' + name);
const steps = n => n === 1 ? '1 step' : n + ' steps';
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const CARD_LABELS = {forward: 'Forward', turn: 'Turn round', pickup: 'Pick up', give: 'Give'};
const CARD_STEP_MS = 480;

// A first visit may still be using the network until the player reopens
// the world. Bring the small pack along without blocking the valley.
async function readWindow() {
  try {
    const response = await fetch(new URL('./content/window.json', import.meta.url));
    if (response.ok) return await response.json();
  } catch { /* Retry on entry. */ }
  return null;
}

// The shop lends the toy a colour and a parcel. Everything else stays
// inside the box and goes away when the player shuts the lid, except
// an explicit card-mode Pin on a saved farm (Spec 675).
export function attachClockwork({playSound, stopNotes, stopHearing, round = null, save = null, isTemporary = () => true}) {
  const box = document.getElementById('clockwork');
  const open = part('open'), track = part('track'), status = part('status');
  const add = part('wind'), undo = part('undo'), go = part('go'), again = part('again');
  const help = part('help'), tools = part('tools');
  const modes = part('modes'), modeWind = part('mode-wind'), modeCards = part('mode-cards');
  const cardsPanel = part('cards-panel'), palette = part('palette'), cardsFull = part('cards-full');
  const rowEl = part('row');
  const moveEarlier = part('move-earlier'), moveLater = part('move-later'), takeOut = part('take-out');
  const cardClear = part('card-clear'), cardGo = part('card-go'), cardNext = part('card-next');
  const cardAll = part('card-all'), cardAnother = part('card-another'), cardPin = part('card-pin');
  const cardDemoBar = part('card-demo-bar'), cardDemoStrip = part('card-demo-strip'), cardDemoNext = part('card-demo-next');

  let business, trim, pack, teddy, delivery;
  const firstLoad = readWindow();
  // Wind-mode state
  let mode = 'wind';
  let index, at, bear, wind, direction, result, example, running, drag, frame, finish;
  // Card-mode state (Spec 675)
  let cardInitialized = false;
  let cardIndex = 0;
  let cardRow = [];
  let selectedCard = -1;
  let cardTrace = null;
  let cardStepIdx = -1;
  let cardRunning = false;
  let cardStepping = false;
  let deliverySoundPlayed = false;
  let pinEnabled = false;
  let shownContrast = false;
  let cardExample = false;
  let cardDemoStep = 0;
  let cardPose = null;
  let cardStatusLine = '';

  const note = (pitch, duration = .16) => playSound(pitch, pitch, duration, 'pluck');
  const cardRound = () => pack.cards.rounds[cardIndex];

  function stop() {
    cancelAnimationFrame(frame);
    frame = finish = null;
  }
  function animate(ms, draw) {
    stop();
    const start = performance.now();
    function tick(now) {
      if (!box.open) return;
      const t = reduced.matches ? 1 : Math.min(1, Math.max(0, (now - start) / ms));
      if (t < 1) frame = requestAnimationFrame(tick);
      else stop();
      draw(t);
    }
    finish = () => tick(start + ms);
    tick(start);
  }
  // Turning motion back on can be reported after a new trip has begun.
  // Only a request for still play should jump to the final pose.
  reduced.addEventListener('change', () => { if (reduced.matches) finish?.(); });

  function paint(changes) {
    paintStage(track, {business, trim, teddy, at, bear, wind, direction, result, ...changes});
  }
  function paintCard(pose, extra = {}) {
    paintStage(track, {
      business, trim, teddy,
      cardMode: true,
      at: pose.at,
      position: pose.position ?? pose.at,
      bear: pose.bear,
      direction: pose.facing,
      wind: 0,
      carrying: pose.carrying,
      parcelAt: pose.parcel,
      cardEvent: pose.event ?? null,
      result: pose.result ?? null,
      t: pose.t ?? 1,
      ...extra,
    });
  }
  function say(line, detail = '') {
    status.firstElementChild.textContent = line;
    status.lastElementChild.textContent = detail;
  }
  function sayCard(line) {
    cardStatusLine = line;
    // During an animated run announce only the start and finish. At a pause,
    // distances must agree with the picture, including after Show me.
    say(line, cardRunning ? '' : cardDetail(cardPose));
  }
  function describe() {
    if (result === 'catch') return say(delivery.finish, 'Bear has the ' + delivery.item + '.');
    const distance = steps(Math.abs(bear - at)) + (direction === 1 ? ' right.' : ' left.');
    const line = result ? pack.mishaps[result] : wind
      ? steps(wind) + (wind === trip(at, bear, wind).limit ? '. Fully wound!' : ' wound up.')
      : 'Bring Bear the ' + delivery.item + '. Wind one click per step.';
    say(line, 'Bear is ' + distance + ' ' + steps(wind) + ' on the key.');
  }

  function showKey(n) {
    part('count').textContent = n;
    add.querySelector('svg').style.transform = 'rotate(' + n * 90 + 'deg)';
  }

  function initialCardPose(r) {
    return {
      at: r.start,
      position: r.start,
      bear: r.bear,
      facing: r.facing,
      carrying: r.parcel === 'carried',
      parcel: r.parcel,
      event: null,
      result: null,
      t: 1,
    };
  }

  function relativeSummary(r, finalStep) {
    const diffBear = Math.abs(finalStep.at - r.bear);
    if (finalStep.parcel === 'bear') {
      return delivery.finish + ' Bear has the ' + delivery.item + '.';
    }
    if (finalStep.carrying) {
      if (diffBear === 0) return 'Bobbin’s beside Bear. Still holding the parcel.';
      const passed = (finalStep.at - r.bear) * (r.bear - r.start) > 0;
      return 'Bobbin stopped with the parcel, ' + steps(diffBear) + (passed ? ' past Bear.' : ' from Bear.');
    }
    if (typeof finalStep.parcel === 'number') {
      const diffParcel = Math.abs(finalStep.at - finalStep.parcel);
      if (diffParcel === 0) return 'Bobbin holds empty paws right by the parcel.';
      return 'Bobbin holds empty paws, ' + steps(diffParcel) + ' from the parcel.';
    }
    return 'Bobbin stopped, ' + steps(diffBear) + ' from Bear.';
  }

  function cardDetail({at, facing, bear, parcel}) {
    const distance = to => to === at ? 'here' :
      steps(Math.abs(to - at)) + (to > at ? ' right' : ' left');
    const parcelNote = parcel === 'carried' ? 'Parcel on Bobbin’s back.' :
      parcel === 'bear' ? 'Bear has the parcel.' : 'Parcel ' + distance(parcel) + '.';
    return 'Bobbin faces ' + (facing === 1 ? 'right. ' : 'left. ') +
      parcelNote + ' Bear ' + distance(bear) + '.';
  }

  function stepOutcomeLine(step, idx) {
    const prefix = 'Card ' + (idx + 1) + ' (' + CARD_LABELS[step.card] + '): ';
    switch (step.event) {
      case 'move': return prefix + 'Bobbin rolls forward.';
      case 'bump': return prefix + 'Bonk! Bobbin bumped the end post.';
      case 'turn': return prefix + 'Bobbin turns round.';
      case 'lift': return prefix + 'Bobbin picks up the parcel.';
      case 'grab-air': return prefix + 'Bobbin grabs at air.';
      case 'full': return prefix + 'Bobbin already carries the parcel.';
      case 'put-down': return prefix + 'Bobbin sets the parcel down.';
      case 'empty-paws': return prefix + 'Bobbin holds out empty paws.';
      case 'delivered': return prefix + delivery.finish;
      default: return prefix + 'Done.';
    }
  }

  function cardEventSound(ev) {
    if (ev === 'move') note(440, .12);
    else if (ev === 'turn') note(523, .14);
    else if (ev === 'bump') playSound(180, 95, .22);
    else if (ev === 'lift') playSound(480, 720, .18, 'pluck');
    else if (ev === 'put-down') playSound(520, 340, .18, 'pluck');
    else if (ev === 'grab-air' || ev === 'full' || ev === 'empty-paws') playSound(310, 220, .18);
    else if (ev === 'delivered') {
      deliverySoundPlayed = true;
      note(659, .36);
      note(988, .44);
    }
  }

  function renderCardRow() {
    const labelParts = cardRow.map((c, i) => `${i + 1} ${CARD_LABELS[c].toLowerCase()}`);
    rowEl.setAttribute('aria-label', labelParts.length ? 'Your cards: ' + labelParts.join(', ') : 'Your cards');
    rowEl.replaceChildren();
    cardRow.forEach((code, i) => {
      const item = document.createElement('span');
      item.className = 'card-slot';
      item.setAttribute('role', 'listitem');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.cardIndex = String(i);
      btn.textContent = CARD_LABELS[code];
      btn.setAttribute('aria-label', `${i + 1} ${CARD_LABELS[code]}`);
      btn.setAttribute('aria-pressed', String(i === selectedCard));
      if ((cardRunning || cardStepping) && i === cardStepIdx) {
        btn.setAttribute('aria-current', 'step');
      }
      if (cardRunning || cardStepping) btn.setAttribute('aria-disabled', 'true');
      item.append(btn);
      rowEl.append(item);
    });
  }

  function controls() {
    box.dataset.mode = mode;
    modeWind.setAttribute('aria-pressed', String(mode === 'wind'));
    modeCards.setAttribute('aria-pressed', String(mode === 'cards'));
    const busy = running || cardRunning;
    modeWind.setAttribute('aria-disabled', String(busy || cardStepping));
    modeCards.setAttribute('aria-disabled', String(busy || cardStepping));

    if (mode === 'wind') {
      const caught = result === 'catch';
      box.dataset.result = result || '';
      for (const button of [undo, add, go]) button.hidden = caught;
      again.hidden = !caught;
      showKey(wind);
      add.setAttribute('aria-disabled', String(running || caught || wind === trip(at, bear, wind).limit));
      undo.setAttribute('aria-disabled', String(running || !wind));
      go.setAttribute('aria-disabled', String(running));
      help.setAttribute('aria-disabled', String(running));
      help.setAttribute('aria-expanded', String(example));
      help.textContent = example ? 'Back to Bobbin' : 'Show me';
      modes.hidden = example;
      tools.hidden = example;
      cardsPanel.hidden = true;
      cardDemoBar.hidden = true;
      return;
    }

    // Card mode
    box.dataset.result = cardTrace?.result || '';
    tools.hidden = true;
    help.setAttribute('aria-disabled', String(cardRunning));
    help.setAttribute('aria-expanded', String(cardExample));
    help.textContent = cardExample ? 'Back to my cards' : 'Show me';
    modes.hidden = cardExample;
    cardsPanel.hidden = cardExample;
    cardDemoBar.hidden = !cardExample;
    if (cardExample) {
      cardDemoNext.hidden = cardDemoStep >= pack.cards.sample.steps.length - 1;
      return;
    }

    const full = cardRow.length >= MAX_CARDS;
    cardsFull.hidden = !full;
    for (const btn of palette.querySelectorAll('[data-add-card]')) {
      btn.setAttribute('aria-disabled', String(full || cardRunning || cardStepping));
    }
    const validSel = selectedCard >= 0 && selectedCard < cardRow.length && !cardRunning && !cardStepping;
    moveEarlier.setAttribute('aria-disabled', String(!validSel || selectedCard === 0));
    moveLater.setAttribute('aria-disabled', String(!validSel || selectedCard === cardRow.length - 1));
    takeOut.setAttribute('aria-disabled', String(!validSel));
    cardClear.setAttribute('aria-disabled', String(cardRunning || cardStepping || cardRow.length === 0));
    cardGo.hidden = cardStepping;
    cardGo.setAttribute('aria-disabled', String(cardRunning));
    cardNext.hidden = !cardStepping;
    cardAll.hidden = !cardStepping;
    cardAnother.setAttribute('aria-disabled', String(cardRunning || cardStepping));
    cardPin.setAttribute('aria-disabled', String(!pinEnabled || cardRunning || cardStepping || cardRow.length === 0));
    renderCardRow();
  }

  function cardPromptLine() {
    return hasPageOneRead(round?.story) && round?.story?.market ? pack.cards.marketIntro : pack.cards.intro;
  }

  function resetCardPreview(message = null) {
    stop();
    cardTrace = null;
    cardStepIdx = -1;
    cardStepping = false;
    pinEnabled = false;
    cardPose = initialCardPose(cardRound());
    paintCard(cardPose);
    if (message !== null) {
      const job = cardPose.carrying ? 'Take the parcel to Bear.' : 'Pick up the parcel and take it to Bear.';
      sayCard(job + ' ' + message);
    }
  }

  function restoreCardStatus() {
    sayCard(cardStatusLine);
  }

  function enterCardMode() {
    stop();
    stopNotes();
    mode = 'cards';
    if (!cardInitialized) {
      cardInitialized = true;
      cardIndex = 0;
      selectedCard = -1;
      const pinned = readCards(round?.story?.cards);
      if (pinned) {
        cardRow = [...pinned];
        resetCardPreview(pack.cards.pinnedIntro);
        controls();
      } else {
        cardRow = [];
        resetCardPreview(cardPromptLine());
        controls();
      }
      return;
    }
    controls();
    if (cardPose) paintCard(cardPose);
    else paintCard(initialCardPose(cardRound()));
    restoreCardStatus();
  }

  function enterWindMode() {
    stop();
    stopNotes();
    mode = 'wind';
    controls();
    describe();
    paint();
  }

  function appendContrastOnce(line) {
    if (shownContrast) return line;
    shownContrast = true;
    return line + ' ' + pack.cards.contrast;
  }

  function finishCardRun(trace, finalStepPrefix = '') {
    cardRunning = false;
    cardStepping = false;
    pinEnabled = cardRow.length >= 1 && cardRow.length <= MAX_CARDS;
    cardStepIdx = trace.steps.length - 1;
    const finalStep = trace.steps.at(-1);
    const r = cardRound();
    cardPose = {
      at: finalStep.at,
      position: finalStep.at,
      bear: r.bear,
      facing: finalStep.facing,
      carrying: finalStep.carrying,
      parcel: finalStep.parcel,
      event: finalStep.event,
      result: trace.result,
      t: 1,
    };
    controls();
    paintCard(cardPose);
    const summary = relativeSummary(r, finalStep);
    const combined = finalStepPrefix
      ? (finalStep.event === 'delivered'
          ? finalStepPrefix + ' Bear has the ' + delivery.item + '.'
          : finalStepPrefix + ' ' + summary)
      : summary;
    sayCard(appendContrastOnce(combined));
    // Show all can skip the delivery step. Play it here only if it was skipped.
    if (trace.result === 'delivered' && !deliverySoundPlayed) cardEventSound('delivered');
  }

  function applyCardStep(trace, idx, announceStep) {
    const step = trace.steps[idx];
    const r = cardRound();
    cardStepIdx = idx;
    cardPose = {
      at: step.at,
      position: step.at,
      bear: r.bear,
      facing: step.facing,
      carrying: step.carrying,
      parcel: step.parcel,
      event: step.event,
      result: null,
      t: 1,
    };
    controls();
    paintCard(cardPose);
    cardEventSound(step.event);
    if (announceStep) sayCard(stepOutcomeLine(step, idx));
  }

  function runCardRow() {
    if (cardRunning || cardStepping || cardExample) return;
    stop();
    const r = cardRound();
    const trace = runCards(r, cardRow);
    if (!trace) return;
    deliverySoundPlayed = false;
    cardTrace = trace;
    selectedCard = -1;
    if (trace.result === 'sleep') {
      pinEnabled = false;
      cardPose = {...initialCardPose(r), result: 'sleep'};
      controls();
      sayCard(appendContrastOnce(pack.cards.sleep));
      playSound(190, 95, .24);
      animate(590, t => paintCard({...cardPose, t}));
      return;
    }

    if (reduced.matches) {
      if (trace.steps.length === 1) {
        applyCardStep(trace, 0, false);
        finishCardRun(trace, stepOutcomeLine(trace.steps[0], 0));
        return;
      }
      cardStepping = true;
      applyCardStep(trace, 0, true);
      cardNext.focus();
      return;
    }

    // Animated run: announce once on Go, highlight each card, never stop early on mishap.
    cardRunning = true;
    pinEnabled = false;
    cardStepIdx = 0;
    controls();
    sayCard('Bobbin sets off.');
    const totalMs = CARD_STEP_MS * trace.steps.length;
    let lastIdx = -1;
    animate(totalMs, t => {
      if (t >= 1) return finishCardRun(trace);
      const raw = t * trace.steps.length;
      const idx = Math.min(trace.steps.length - 1, Math.floor(raw));
      const localT = raw - idx;
      const prev = idx === 0 ? initialCardPose(r) : trace.steps[idx - 1];
      const step = trace.steps[idx];
      if (idx !== lastIdx) {
        lastIdx = idx;
        cardStepIdx = idx;
        renderCardRow();
        cardEventSound(step.event);
      }
      const pos = step.event === 'move' ? prev.at + (step.at - prev.at) * localT : step.at;
      cardPose = {
        at: step.at,
        position: pos,
        bear: r.bear,
        facing: step.facing,
        carrying: step.carrying,
        parcel: step.parcel,
        event: step.event,
        result: null,
        t: localT,
      };
      paintCard(cardPose);
    });
  }

  function advanceManualCard() {
    if (!cardStepping || !cardTrace) return;
    const nextIdx = cardStepIdx + 1;
    if (nextIdx >= cardTrace.steps.length - 1) {
      const lastIdx = cardTrace.steps.length - 1;
      applyCardStep(cardTrace, lastIdx, false);
      finishCardRun(cardTrace, stepOutcomeLine(cardTrace.steps[lastIdx], lastIdx));
      cardGo.focus();
    } else {
      applyCardStep(cardTrace, nextIdx, true);
    }
  }

  function showAllCards() {
    if (!cardStepping || !cardTrace) return;
    const lastIdx = cardTrace.steps.length - 1;
    finishCardRun(cardTrace, stepOutcomeLine(cardTrace.steps[lastIdx], lastIdx));
    cardGo.focus();
  }

  function showCardDemoStep(stepNum) {
    stop();
    cardDemoStep = stepNum;
    const sample = pack.cards.sample;
    const entry = sample.steps[stepNum];
    const trace = runCards(sample, entry.row);
    cardDemoStrip.textContent = entry.row.map(c => CARD_LABELS[c]).join(' → ');
    controls();
    if (cardDemoNext.hidden) help.focus();
    say(entry.line, 'An example. Your cards stay as you left them.');
    const paintDemoFinal = () => {
      const finalStep = trace.steps.at(-1);
      paintCard({
        at: finalStep.at,
        position: finalStep.at,
        bear: sample.bear,
        facing: finalStep.facing,
        carrying: finalStep.carrying,
        parcel: finalStep.parcel,
        event: finalStep.event,
        result: trace.result,
        t: 1,
      });
    };
    if (reduced.matches) {
      paintDemoFinal();
      note(stepNum === 0 ? 440 : 659);
      return;
    }
    let lastIdx = -1;
    animate(CARD_STEP_MS * trace.steps.length, t => {
      if (t >= 1) return paintDemoFinal();
      const raw = t * trace.steps.length;
      const idx = Math.min(trace.steps.length - 1, Math.floor(raw));
      const localT = raw - idx;
      const prev = idx === 0 ? initialCardPose(sample) : trace.steps[idx - 1];
      const step = trace.steps[idx];
      if (idx !== lastIdx) {
        lastIdx = idx;
        cardEventSound(step.event);
      }
      const pos = step.event === 'move' ? prev.at + (step.at - prev.at) * localT : step.at;
      paintCard({
        at: step.at,
        position: pos,
        bear: sample.bear,
        facing: step.facing,
        carrying: step.carrying,
        parcel: step.parcel,
        event: step.event,
        result: null,
        t: localT,
      });
    });
  }

  function toggleCardExample() {
    if (cardRunning) return;
    cardExample = !cardExample;
    stop();
    stopNotes();
    if (!cardExample) {
      controls();
      paintCard(cardPose ?? initialCardPose(cardRound()));
      restoreCardStatus();
      help.focus();
      return;
    }
    showCardDemoStep(0);
    help.focus();
  }

  function pinCardRow() {
    if (!pinEnabled || cardRunning || cardStepping || !cardRow.length || !round) return;
    round.story = {...round.story, cards: [...cardRow]};
    const temp = Boolean(isTemporary?.());
    if (!temp) save?.();
    shopSign(open.querySelector('canvas'), business, round.story.cards);
    sayCard(temp ? 'Pinned in the window for this visit!' : 'Pinned in the window!');
    note(659, .22);
  }

  function begin(i) {
    index = i;
    ({start: at, bear} = pack.rounds[i]);
    wind = 0;
    direction = Math.sign(bear - at);
    example = running = false;
    result = null;
    controls();
    describe();
    add.focus();
    note(523);
    animate(710, t => paint({pulse: Math.sin(t * Math.PI)}));
  }

  function choose(n) {
    if (n === wind || !trip(at, bear, n)) return;
    const old = wind;
    wind = n;
    result = null;
    controls();
    describe();
    note(392 * 2 ** (wind / 6));
    animate(180, t => paint({winding: old + (n - old) * t, pulse: Math.sin(Math.PI * t)}));
  }

  function land(move) {
    at = move.end;
    wind = 0;
    running = false;
    const focusAgain = tools.contains(document.activeElement);
    result = move.result;
    if (result === 'past') direction *= -1;
    controls();
    describe();
    const won = result === 'catch';
    if (won) {
      if (focusAgain) again.focus();
      note(659, .42);
      note(988, .5);
    } else {
      playSound(result === 'sleep' ? 190 : 1020, result === 'short' ? 1600 : 95, .24);
    }
    animate(won ? 1790 : 590, t => paint({t}));
  }

  function launch() {
    if (result === 'catch' || example || running) return;
    const move = trip(at, bear, wind);
    if (!wind) return land(move);
    result = null;
    running = true;
    controls();
    say('Here goes!', steps(wind) + (direction > 0 ? ' right.' : ' left.'));
    let last = -1;
    animate(166 * wind, t => {
      if (t === 1) return land(move);
      const count = wind * t;
      if (Math.floor(count) !== last) {
        last = Math.floor(count);
        note(392 * 2 ** (last / 6));
      }
      paint({position: at + direction * count, winding: wind - count, pulse: Math.sin(Math.PI * (count % 1))});
    });
  }

  function showExample() {
    if (mode === 'cards') return toggleCardExample();
    if (running) return;
    example = !example;
    stopNotes();
    controls();
    note(494);
    if (!example) {
      stop();
      describe();
      paint();
      return;
    }
    const {start, bear: target} = pack.sample;
    const count = target - start;
    say('Two clicks. Two steps. Hello, Bear!', 'An example. Your trip stays as you left it.');
    let last = 0;
    animate(2450, t => {
      const lit = Math.min(count, Math.floor(t * 4));
      if (lit !== last) note(480 + 80 * lit);
      last = lit;
      const moved = Math.max(0, Math.min(1, (t - .55) * 3)) * count;
      paint({at: start, bear: target, direction: 1, wind: lit, winding: lit - moved,
        position: start + moved, pulse: Math.abs(Math.sin(moved * Math.PI)), result: null});
    });
  }

  function drop() {
    if (!drag) return;
    const id = drag.id;
    drag = null;
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
    if (box.open && mode === 'wind') {
      showKey(wind);
      describe();
      paint();
    }
  }
  function point(e) {
    const r = track.getBoundingClientRect();
    return {x: (e.clientX - r.left) * 900 / r.width, y: (e.clientY - r.top) * 470 / r.height};
  }
  function preview(e) {
    const {x, y} = point(e);
    const n = Math.round((x - stopX(at)) * direction / 144);
    return x >= 0 && x <= 900 && y >= 0 && y <= 470 && n > 0 && trip(at, bear, n) ? n : null;
  }
  track.addEventListener('pointerdown', e => {
    if (mode !== 'wind' || drag || !e.isPrimary || e.button !== 0 || !delivery || running || example || result === 'catch') return;
    const p = point(e);
    if (Math.abs(p.x - stopX(at)) > 85 || p.y < 202) return;
    stop();
    drag = {id: e.pointerId, n: null};
    track.setPointerCapture(e.pointerId);
  });
  track.addEventListener('pointermove', e => {
    if (mode !== 'wind' || drag?.id !== e.pointerId) return;
    const n = preview(e);
    if (drag.n === n) return;
    drag.n = n;
    if (n) {
      note(392 * 2 ** (n / 6));
      say(steps(n) + '. Lift to wind.');
    } else describe();
    showKey(n ?? wind);
    paint({wind: n ?? wind, result: n ? null : result});
  });
  track.addEventListener('pointerup', e => {
    if (mode !== 'wind' || drag?.id !== e.pointerId) return;
    const n = preview(e);
    drop();
    if (n) choose(n);
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    track.addEventListener(name, e => { if (e.pointerId === drag?.id) drop(); });
  }
  window.addEventListener('blur', drop);
  window.addEventListener('resize', drop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && box.open) { drop(); finish?.(); stopNotes(); }
  });
  box.addEventListener('keydown', e => {
    if (e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) e.preventDefault();
  });
  box.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button || !delivery) return;
    drop();
    if (button.getAttribute('aria-disabled') === 'true') return;
    if (button === modeWind && mode !== 'wind') return enterWindMode();
    if (button === modeCards && mode !== 'cards') return enterCardMode();
    if (button === help) return showExample();
    if (mode === 'wind') {
      if (button === add) choose(wind + 1);
      if (button === undo) choose(wind - 1);
      if (button === go) launch();
      if (button === again) begin((index + 1) % pack.rounds.length);
      return;
    }
    // Card mode interactions
    if (button === cardDemoNext) return showCardDemoStep(cardDemoStep + 1);
    const addCode = button.dataset.addCard;
    if (addCode && cardRow.length < MAX_CARDS) {
      cardRow.push(addCode);
      selectedCard = cardRow.length - 1;
      resetCardPreview(cardPromptLine());
      controls();
      note(440 + cardRow.length * 25, .12);
      return;
    }
    if (button.dataset.cardIndex !== undefined) {
      const idx = Number(button.dataset.cardIndex);
      selectedCard = selectedCard === idx ? -1 : idx;
      controls();
      const target = rowEl.querySelector(`[data-card-index="${idx}"]`);
      target?.focus();
      return;
    }
    if (button === moveEarlier && selectedCard > 0) {
      [cardRow[selectedCard - 1], cardRow[selectedCard]] = [cardRow[selectedCard], cardRow[selectedCard - 1]];
      selectedCard -= 1;
      resetCardPreview(cardPromptLine());
      controls();
      if (selectedCard === 0) rowEl.querySelector('[data-card-index="0"]')?.focus();
      return;
    }
    if (button === moveLater && selectedCard >= 0 && selectedCard < cardRow.length - 1) {
      [cardRow[selectedCard + 1], cardRow[selectedCard]] = [cardRow[selectedCard], cardRow[selectedCard + 1]];
      selectedCard += 1;
      resetCardPreview(cardPromptLine());
      controls();
      if (selectedCard === cardRow.length - 1) rowEl.querySelector(`[data-card-index="${selectedCard}"]`)?.focus();
      return;
    }
    if (button === takeOut && selectedCard >= 0 && selectedCard < cardRow.length) {
      cardRow.splice(selectedCard, 1);
      selectedCard = cardRow.length ? Math.min(selectedCard, cardRow.length - 1) : -1;
      resetCardPreview(cardPromptLine());
      controls();
      const focusTarget = selectedCard >= 0
        ? rowEl.querySelector(`[data-card-index="${selectedCard}"]`)
        : palette.querySelector('[data-add-card="forward"]');
      focusTarget?.focus();
      return;
    }
    if (button === cardClear) {
      cardRow = [];
      selectedCard = -1;
      resetCardPreview(cardPromptLine());
      controls();
      palette.querySelector('[data-add-card="forward"]')?.focus();
      return;
    }
    if (button === cardGo) return runCardRow();
    if (button === cardNext) return advanceManualCard();
    if (button === cardAll) return showAllCards();
    if (button === cardAnother) {
      cardIndex = (cardIndex + 1) % pack.cards.rounds.length;
      resetCardPreview(cardPromptLine());
      controls();
      note(523, .14);
      return;
    }
    if (button === cardPin) return pinCardRow();
  });

  open.addEventListener('click', async () => {
    if (box.open || open.hidden) return;
    stopHearing();
    mode = 'wind';
    cardInitialized = false;
    cardRow = [];
    cardIndex = 0;
    selectedCard = -1;
    cardTrace = null;
    cardStepIdx = -1;
    cardRunning = cardStepping = pinEnabled = shownContrast = cardExample = false;
    cardPose = null;
    cardStatusLine = '';
    const image = teddy = new Image();
    image.onload = () => {
      if (teddy === image && box.open && delivery && !frame && !example && !cardExample && !drag) {
        if (mode === 'wind') paint();
        else if (cardPose) paintCard(cardPose);
      }
    };
    image.src = './art/shop-bear.png';
    tools.hidden = help.hidden = track.hidden = modes.hidden = cardsPanel.hidden = cardDemoBar.hidden = true;
    say('Opening the box…');
    box.showModal();
    pack ??= await firstLoad ?? await readWindow();
    if (!box.open || teddy !== image) return;
    if (!pack) {
      say('Save your farm, then reopen the world to try the toy.');
      return;
    }
    delivery = pack.deliveries[business];
    help.hidden = track.hidden = modes.hidden = false;
    begin(0);
  });
  box.addEventListener('close', () => {
    if (box.open) return;
    drop();
    stop();
    stopNotes();
    teddy = delivery = null;
    mode = 'wind';
    cardInitialized = cardRunning = cardStepping = pinEnabled = shownContrast = cardExample = false;
    cardRow = [];
    cardTrace = cardPose = null;
    cardStatusLine = '';
    selectedCard = cardStepIdx = -1;
    if (!open.hidden) open.focus();
  });

  return (visible, place) => {
    open.hidden = !visible;
    if (!visible) {
      if (box.open) box.close();
      return;
    }
    const shop = BUSINESSES.find(b => b.id === place?.business);
    business = shop?.id ?? 'toys';
    trim = COLOURS[place?.colour] ?? '#e96349';
    open.style.setProperty('--trim', trim);
    open.querySelector('strong').textContent = shop?.name ?? '';
    if (shop) open.setAttribute('aria-describedby', 'clockwork-business');
    else open.removeAttribute('aria-describedby');
    part('title').textContent = shop?.name ?? 'Bobbin’s box';
    shopSign(open.querySelector('canvas'), business, readCards(round?.story?.cards));
  };
}
