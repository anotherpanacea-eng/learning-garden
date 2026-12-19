import {colours, pitches, repeatPart} from './ribbon-core.mjs';
import {
  BRAMBLE_STRIP, SHAPE_MARKS, canAnySlideMatch, canMagpieHelp,
  foldBow, isAlternatingTwoColour, lend, reactionTarget, readBow, slide,
} from './bow-core.mjs';
import {createRibbonScene} from './ribbon-scene.mjs';

const byId = id => document.getElementById(id);
const cap = s => s[0].toUpperCase() + s.slice(1);
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

function shapeSvg(colour) {
  if (colour === 'red') {
    return '<svg class="bow-mark" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7" fill="currentColor" stroke="#46252c" stroke-width="2"/></svg>';
  }
  if (colour === 'blue') {
    return '<svg class="bow-mark" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,3 17,17 3,17" fill="currentColor" stroke="#46252c" stroke-width="2" stroke-linejoin="round"/></svg>';
  }
  return '<svg class="bow-mark" viewBox="0 0 20 20" aria-hidden="true"><polygon points="10,2 18,10 10,18 2,10" fill="currentColor" stroke="#46252c" stroke-width="2" stroke-linejoin="round"/></svg>';
}

function colourWithShape(colour) {
  return `${colour} ${SHAPE_MARKS[colour]}`;
}

export function attachBow(round, farms, audio, onBowChanged) {
  const dialog = byId('bow-dialog');
  const soundBtn = byId('bow-sound');
  const canvas = byId('bow-canvas');
  const status = byId('bow-status');
  const playArea = byId('bow-play-area');

  // Spec 678 §6: clone the shared sound SVG icon from #mute-world into #bow-sound.
  const worldMute = byId('mute-world');
  if (worldMute && soundBtn && !soundBtn.firstElementChild) {
    soundBtn.innerHTML = worldMute.innerHTML;
  }
  const borrowBtn = byId('bow-borrow');
  const stripEl = byId('bow-strip');
  const foldedEl = byId('bow-folded');
  const aimEl = byId('bow-aim');
  const foldBtn = byId('bow-fold');
  const slideNextBtn = byId('bow-slide-next');
  const slideBackBtn = byId('bow-slide-back');
  const magpieBtn = byId('bow-magpie');
  const magpieBar = byId('bow-magpie-bar');
  const lendBtn = byId('bow-lend');
  const returnBtn = byId('bow-return');
  const wagBtn = byId('bow-wag');
  const nextSquareBtn = byId('bow-next-square');
  const tieBtn = byId('bow-tie');
  const tieChoicesEl = byId('bow-tie-choices');
  const helpBtn = byId('bow-help');
  const demoBar = byId('bow-demo-bar');
  const demoStripEl = byId('bow-demo-strip');
  const demoFoldedEl = byId('bow-demo-folded');
  const demoNextBtn = byId('bow-demo-next');
  const leaveBtn = byId('bow-leave');

  let stage = null;
  let opener = null;
  let copy = [];
  let netTurn = 0;
  let announcedAllRound = false;
  let guess = null;
  let folded = false;
  let lastFold = null;
  let selectedIdx = 0;
  let magpieAsking = false;
  let beforeLoan = null;
  let lentInfo = null;
  let wagging = false;
  let wagTimer = null;
  let unwoundCount = 0;
  let choosingTie = false;
  let demoActive = false;
  let demoStep = 0;
  let savedStatus = '';

  function pluck(colour) {
    const pitch = pitches[colour];
    if (pitch) audio.playSound(pitch, pitch, .29, 'pluck');
  }

  function stopWag() {
    if (wagTimer) {
      clearTimeout(wagTimer);
      wagTimer = null;
    }
    wagging = false;
    audio.stopNotes();
  }

  function say(text, persist = true) {
    status.textContent = text;
    if (persist) savedStatus = text;
  }

  function visibleEnabledButtons() {
    return Array.from(dialog.querySelectorAll('button')).filter(b =>
      !b.disabled && !b.hidden && b.offsetParent !== null && !b.closest('[hidden]')
    );
  }

  function focusControl(el) {
    if (!el || !dialog.open) return;
    el.focus();
    el.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }

  // Spec 678 §7: whenever an action disables or hides the focused button, move focus to
  // the nearest enabled control in DOM tab order — never to document.body.
  function keepFocus(previousButton) {
    if (!dialog.open) return;
    const active = document.activeElement;
    if (active && dialog.contains(active) && !active.disabled && !active.hidden && !active.closest('[hidden]')) {
      active.scrollIntoView({block: 'nearest', inline: 'nearest'});
      return;
    }
    const all = Array.from(dialog.querySelectorAll('button'));
    const enabled = visibleEnabledButtons();
    if (!enabled.length) return;
    const fromIdx = previousButton ? all.indexOf(previousButton) : -1;
    if (fromIdx >= 0) {
      for (let i = fromIdx + 1; i < all.length; i++) {
        if (enabled.includes(all[i])) { focusControl(all[i]); return; }
      }
      for (let i = fromIdx - 1; i >= 0; i--) {
        if (enabled.includes(all[i])) { focusControl(all[i]); return; }
      }
    }
    focusControl(enabled[0]);
  }

  function paintScene(extra = {}) {
    if (!stage) return;
    const tied = readBow(round.story?.bow) ?? null;
    const isMirror = Boolean((demoActive ? foldBow(demoStripFor(demoStep))?.mirror : folded && lastFold?.mirror));
    stage.show({
      at: null,
      result: null,
      colour: tied || 'gold',
      bow: tied,
      showPip: true,
      mirror: isMirror,
      wag: unwoundCount % 2 ? 1 : 0,
      ...extra,
    });
  }

  function demoStripFor(step) {
    if (step === 0) return [...BRAMBLE_STRIP];
    return slide(BRAMBLE_STRIP, 1);
  }

  // Spec 678 §4 step 4: render the strip bent end-to-end into a connected loop with partners aligned.
  function renderFoldView(foldResult, el) {
    el.replaceChildren();
    const loop = document.createElement('div');
    loop.className = 'bow-loop';
    const columns = document.createElement('div');
    columns.className = 'bow-loop-pairs';
    foldResult.pairs.forEach(([a, b], i) => {
      const pair = document.createElement('div');
      pair.className = 'bow-pair' + (a === b ? ' matched' : '');
      pair.setAttribute('aria-label', `Pair ${i + 1}: ${colourWithShape(a)} and ${colourWithShape(b)}${a === b ? ', match' : ''}`);
      pair.innerHTML =
        `<span class="bow-chip" data-colour="${a}">${shapeSvg(a)}${cap(a)}</span>` +
        `<span class="bow-link" aria-hidden="true">${a === b ? '★' : '↕'}</span>` +
        `<span class="bow-chip" data-colour="${b}">${shapeSvg(b)}${cap(b)}</span>`;
      columns.append(pair);
    });
    loop.append(columns);
    const bend = document.createElement('div');
    bend.className = 'bow-bend';
    if (foldResult.knot) {
      const knot = document.createElement('span');
      knot.className = 'bow-knot';
      knot.innerHTML = `Knot: ${shapeSvg(foldResult.knot)}${cap(foldResult.knot)}`;
      bend.append(knot);
    } else {
      bend.innerHTML = '<span class="bow-bend-arc" aria-hidden="true">↩</span>';
    }
    loop.append(bend);
    el.append(loop);
  }

  function renderStripInto(targetEl, squares, interactive) {
    targetEl.replaceChildren();
    targetEl.setAttribute('aria-label', 'Ribbon strip: ' + squares.map((c, i) => `${i + 1} ${colourWithShape(c)}`).join(', '));
    squares.forEach((colour, i) => {
      const li = document.createElement('span');
      li.className = 'bow-sq-item';
      li.setAttribute('role', 'listitem');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bow-sq';
      btn.dataset.colour = colour;
      btn.dataset.sqIndex = String(i);
      const isUnwound = interactive && unwoundCount > 0 && i >= squares.length - unwoundCount;
      const isActiveWag = interactive && unwoundCount > 0 && i === squares.length - unwoundCount;
      if (isUnwound) btn.classList.add('unwound');
      if (isActiveWag) btn.classList.add('active-wag');
      btn.setAttribute('aria-label', `Square ${i + 1}, ${colourWithShape(colour)}`);
      btn.setAttribute('aria-pressed', String(interactive && i === selectedIdx));
      btn.disabled = !interactive || wagging;
      btn.innerHTML = `${shapeSvg(colour)}<span>${cap(colour)}</span>`;
      li.append(btn);
      targetEl.append(li);
    });
  }

  function render(previousFocus = null) {
    helpBtn.textContent = demoActive ? 'Back to my bow' : 'Show me';
    helpBtn.setAttribute('aria-expanded', String(demoActive));

    if (demoActive) {
      playArea.hidden = true;
      demoBar.hidden = false;
      const strip = demoStripFor(demoStep);
      const res = foldBow(strip);
      renderStripInto(demoStripEl, strip, false);
      renderFoldView(res, demoFoldedEl);
      demoNextBtn.hidden = demoStep >= 2;
      paintScene();
      keepFocus(previousFocus);
      return;
    }

    playArea.hidden = false;
    demoBar.hidden = true;
    renderStripInto(stripEl, copy, true);
    document.getElementById('bow-question').textContent = folded
      ? 'Try another guess, then fold again.' : 'Which colour will match? Guess, then fold.';
    foldedEl.hidden = !folded;
    if (folded && lastFold) renderFoldView(lastFold, foldedEl);

    for (const btn of aimEl.querySelectorAll('button[data-aim]')) {
      btn.setAttribute('aria-pressed', String(guess === btn.dataset.aim));
      btn.disabled = wagging;
    }

    const loaned = Boolean(lentInfo);
    borrowBtn.disabled = wagging;
    foldBtn.disabled = wagging;
    slideNextBtn.disabled = wagging || loaned;
    slideBackBtn.disabled = wagging || loaned;
    magpieBtn.disabled = wagging || loaned || magpieAsking;
    magpieBar.hidden = !magpieAsking && !loaned;
    lendBtn.hidden = !magpieAsking;
    lendBtn.disabled = wagging || !magpieAsking || selectedIdx < 0 || selectedIdx >= copy.length;
    returnBtn.hidden = !loaned;
    returnBtn.disabled = wagging || !loaned;

    wagBtn.disabled = wagging;
    nextSquareBtn.disabled = false;
    tieBtn.disabled = wagging || !folded;

    tieChoicesEl.hidden = !choosingTie;
    if (choosingTie && lastFold) {
      tieChoicesEl.replaceChildren();
      for (const colour of lastFold.matches) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.tieColour = colour;
        b.innerHTML = `${shapeSvg(colour)}<span>${cap(colour)} (${SHAPE_MARKS[colour]})</span>`;
        tieChoicesEl.append(b);
      }
    }
    paintScene();
    keepFocus(previousFocus);
  }

  function loadStrip(squares, introLine) {
    stopWag();
    copy = [...squares];
    netTurn = 0;
    announcedAllRound = false;
    guess = null;
    folded = false;
    lastFold = null;
    selectedIdx = 0;
    magpieAsking = false;
    beforeLoan = null;
    lentInfo = null;
    unwoundCount = 0;
    choosingTie = false;
    say(introLine);
    render();
  }

  function openingLine(squares, borrowed) {
    const tied = readBow(round.story?.bow);
    if (!tied) {
      return borrowed ? 'Borrow mine.' : 'A copy. Your tune stays on the gate.';
    }
    const target = reactionTarget(squares, tied);
    let line = `Pip won’t take it off. Can we make him a ${target.colour} one?`;
    if (target.via === 'magpie') line += ' The magpie might help.';
    else if (target.via === null) line += ' Try my strip. It has every colour.';
    return line;
  }

  function foldSentence(res) {
    const parts = [];
    if (res.pairs.length) {
      const pairWords = res.pairs.map(([a, b]) => `${a} with ${b}`).join(', ');
      parts.push('Pairs: ' + pairWords + '.');
    }
    if (res.matches.length) {
      const matchWords = res.matches.map(c => `${cap(c)} (${SHAPE_MARKS[c]}) meets ${c}.`).join(' ');
      parts.push(matchWords);
    } else {
      parts.push('No colour meets itself.');
    }
    if (res.knot) {
      parts.push(`A ${res.knot} (${SHAPE_MARKS[res.knot]}) knot in the middle.`);
    }
    if (res.mirror) {
      parts.push('It’s the same both ways!');
    }
    if (guess) {
      if (guess === 'none') {
        parts.push(res.matches.length === 0 ? 'Just as you guessed — no match this time.' : 'A colour shone this time.');
      } else if (res.matches.includes(guess)) {
        parts.push(`Your guess shone — ${guess} matched!`);
      } else {
        parts.push(`${cap(guess)} did not meet itself on this fold.`);
      }
    }
    return parts.join(' ');
  }

  function doFold(trigger) {
    stopWag();
    unwoundCount = 0;
    choosingTie = false;
    lastFold = foldBow(copy);
    folded = true;
    say(foldSentence(lastFold));
    if (lastFold.matches.length) pluck(lastFold.matches[0]);
    else audio.playSound(330, 290, .18);
    render(trigger);
  }

  function doSlide(by, trigger) {
    if (lentInfo || wagging) return;
    stopWag();
    unwoundCount = 0;
    folded = false;
    lastFold = null;
    choosingTie = false;
    copy = slide(copy, by);
    netTurn += by;
    let line = `First square is now ${colourWithShape(copy[0])}.`;
    if (Math.abs(netTurn) >= copy.length) {
      netTurn = 0;
      if (!announcedAllRound && !canAnySlideMatch(copy)) {
        announcedAllRound = true;
        if (isAlternatingTwoColour(copy)) {
          line += ` ${cap(copy[0])} and ${copy[1]} take turns, so the fold always meets ${copy[0]} with ${copy[1]}.`;
        } else {
          line += ' All the way round, and no colour met itself.';
        }
        line += canMagpieHelp(copy) ? ' The magpie might help.' : ' Try my strip. It has every colour.';
      }
    }
    say(line);
    pluck(copy[0]);
    render(trigger);
  }

  function openMagpie(trigger) {
    if (lentInfo || wagging) return;
    stopWag();
    choosingTie = false;
    if (copy.length === 1) {
      say('That’s your only one!');
      audio.playSound(440, 520, .18);
      render(trigger);
      return;
    }
    magpieAsking = true;
    selectedIdx = Math.min(selectedIdx, copy.length - 1);
    say('Morning game! Choose a square and select Lend this one.');
    render(trigger);
    focusControl(lendBtn);
  }

  function doLend(trigger) {
    if (!magpieAsking || wagging) return;
    if (copy.length === 1) {
      magpieAsking = false;
      say('That’s your only one!');
      render(trigger);
      return;
    }
    const idx = Math.max(0, Math.min(selectedIdx, copy.length - 1));
    beforeLoan = [...copy];
    const colour = copy[idx];
    copy = lend(copy, idx);
    lentInfo = {index: idx, colour};
    magpieAsking = false;
    folded = false;
    lastFold = null;
    choosingTie = false;
    unwoundCount = 0;
    selectedIdx = Math.min(idx, copy.length - 1);
    say(`The magpie borrowed square ${idx + 1} (${colourWithShape(colour)}). Fold to see the new bow, or Ask for it back.`);
    pluck(colour);
    render(trigger);
  }

  function doReturn(trigger) {
    if (!lentInfo || !beforeLoan || wagging) return;
    copy = [...beforeLoan];
    beforeLoan = null;
    lentInfo = null;
    folded = false;
    lastFold = null;
    choosingTie = false;
    unwoundCount = 0;
    selectedIdx = 0;
    say('The magpie gave it back. Every square is in place.');
    audio.playSound(523, 659, .2);
    render(trigger);
  }

  function stepOneWagSquare(trigger) {
    if (unwoundCount >= copy.length) {
      unwoundCount = 0;
    }
    const idx = copy.length - 1 - unwoundCount;
    const colour = copy[idx];
    unwoundCount += 1;
    pluck(colour);
    let line = `Square ${idx + 1} unties: ${colourWithShape(colour)}.`;
    if (unwoundCount >= copy.length) {
      if (foldBow(copy).mirror) {
        line += ' The backwards tune sounds just the same!';
      } else {
        line += ' Backwards tune finished.';
      }
    }
    say(line);
    render(trigger);
  }

  function startWag(trigger) {
    stopWag();
    choosingTie = false;
    unwoundCount = 0;
    if (motion.matches) {
      // Spec 678 §4 step 8: under reduced motion, Ask Pip to wag takes off only the last square; Next square does the rest.
      stepOneWagSquare(trigger);
      return;
    }
    wagging = true;
    render(trigger);
    function tick() {
      if (!dialog.open || !wagging) return;
      const idx = copy.length - 1 - unwoundCount;
      const colour = copy[idx];
      unwoundCount += 1;
      pluck(colour);
      const finished = unwoundCount >= copy.length;
      if (finished) {
        wagging = false;
        wagTimer = null;
        let line = `Square ${idx + 1} unties: ${colourWithShape(colour)}.`;
        line += foldBow(copy).mirror ? ' The backwards tune sounds just the same!' : ' Backwards tune finished.';
        say(line);
        render(trigger);
        return;
      }
      say(`Square ${idx + 1} unties: ${colourWithShape(colour)}.`);
      render(trigger);
      wagTimer = setTimeout(tick, 320);
    }
    tick();
  }

  function commitTie(colour, trigger) {
    choosingTie = false;
    round.story = {...round.story, bow: colour};
    if (!farms.temporary) farms.changed();
    onBowChanged?.();
    const label = colour === 'plain' ? 'plain' : colour;
    say(farms.temporary ? 'Just for this visit! I’ll try not to wag.' : `Pip is wearing his ${label} bow!`);
    audio.playSound(659, 988, .28, 'pluck');
    render(trigger);
  }

  function startTie(trigger) {
    if (!folded || !lastFold || wagging) return;
    if (lastFold.matches.length === 0) return commitTie('plain', trigger);
    if (lastFold.matches.length === 1) return commitTie(lastFold.matches[0], trigger);
    choosingTie = true;
    say('Which colour shows?');
    render(trigger);
    focusControl(tieChoicesEl.firstElementChild);
  }

  function showDemoStep(step) {
    demoStep = step;
    const lines = [
      'Gold meets gold.',
      'Now blue meets blue. Each slide, a different colour meets itself.',
      'And when no slide gives the colour I want, sometimes the magpie can help.',
    ];
    say(lines[step], false);
    if (step === 0) pluck('gold');
    else if (step === 1) pluck('blue');
    else audio.playSound(494, 587, .18);
    render();
    focusControl(demoStep >= 2 ? helpBtn : demoNextBtn);
  }

  function toggleHelp() {
    stopWag();
    demoActive = !demoActive;
    if (!demoActive) {
      say(savedStatus || openingLine(copy, false), false);
      render();
      focusControl(helpBtn);
      return;
    }
    showDemoStep(0);
    focusControl(helpBtn);
  }

  function close() {
    if (!dialog.open) return;
    stopWag();
    stage?.destroy();
    stage = null;
    demoActive = false;
    copy = [];
    beforeLoan = null;
    lentInfo = null;
    magpieAsking = false;
    choosingTie = false;
    folded = false;
    lastFold = null;
    guess = null;
    unwoundCount = 0;
    dialog.close();
    opener?.focus({preventScroll: true});
    opener = null;
  }

  dialog.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || btn.disabled) return;
    if (btn === leaveBtn) return close();
    if (btn === helpBtn) return toggleHelp();
    if (demoActive) {
      if (btn === demoNextBtn && demoStep < 2) return showDemoStep(demoStep + 1);
      return;
    }
    if (btn === borrowBtn) {
      return loadStrip(BRAMBLE_STRIP, 'Borrow mine.');
    }
    if (btn.dataset.sqIndex !== undefined) {
      selectedIdx = Number(btn.dataset.sqIndex);
      render(btn);
      focusControl(stripEl.querySelector(`[data-sq-index="${selectedIdx}"]`));
      return;
    }
    if (btn.dataset.aim) {
      guess = guess === btn.dataset.aim ? null : btn.dataset.aim;
      render(btn);
      return;
    }
    if (btn === foldBtn) return doFold(btn);
    if (btn === slideNextBtn) return doSlide(1, btn);
    if (btn === slideBackBtn) return doSlide(-1, btn);
    if (btn === magpieBtn) return openMagpie(btn);
    if (btn === lendBtn) return doLend(btn);
    if (btn === returnBtn) return doReturn(btn);
    if (btn === wagBtn) return startWag(btn);
    if (btn === nextSquareBtn) {
      stopWag();
      return stepOneWagSquare(btn);
    }
    if (btn === tieBtn) return startTie(btn);
    if (btn.dataset.tieColour) return commitTie(btn.dataset.tieColour, tieBtn);
  });

  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (demoActive) toggleHelp();
    else close();
  });

  function open(event) {
    if (dialog.open) return;
    opener = event?.currentTarget ?? null;
    audio.stopHearing();
    audio.stopNotes();
    stage = createRibbonScene(canvas);
    const hasSavedTune = Boolean(round.ribbons);
    const initial = hasSavedTune ? repeatPart(round.ribbons) : [...BRAMBLE_STRIP];
    dialog.showModal();
    dialog.scrollTop = 0;
    loadStrip(initial, openingLine(initial, !hasSavedTune));
    focusControl(borrowBtn);
  }

  return {open, close};
}
