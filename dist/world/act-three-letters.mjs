import {checkRiverReply} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';
import {canContinueChapterOpen, escapeHtml, loadChapterContent, renderWithFocus, restoreChapterOpener} from './act-three-panel.mjs';

const CARD_OPTIONS = Object.freeze({
  greeting: [
    {id: 'bonjour-leon', label: 'Bonjour, Léon'},
    {id: 'hola-nuria', label: 'Hola, Nuria'},
  ],
  topic: [
    {id: 'bridge', label: 'About your bridge'},
    {id: 'storm-post', label: 'About your flood post'},
  ],
  question: [
    {id: 'weather-yesterday', label: 'Did it rain there yesterday?'},
    {id: 'how-high-vadoalto', label: 'How high did the river rise?'},
  ],
});

const SLOT_ORDER = ['greeting', 'topic', 'question'];

function buildSlotOptions(attemptSeq) {
  return SLOT_ORDER.map((slot, slotIndex) => {
    const items = CARD_OPTIONS[slot];
    // Alternate across slots so correct answers never align in all-first or all-second positions.
    const flip = (attemptSeq + slotIndex) % 2 === 1;
    return [slot, flip ? [items[1], items[0]] : [items[0], items[1]]];
  });
}

export function attachActThreeLetters(round, farms, refresh, audio, ensureContent, ford) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-letters';
  dialog.setAttribute('aria-labelledby', 'act3-letters-title');
  let opener = null;
  let content = null;
  let cards = {greeting: '', topic: '', question: ''};
  let slotOptions = buildSlotOptions(0);
  let statusText = '';
  let offerNote = '';
  let openSeq = 0;
  let attemptSeq = 0;

  function resetState() {
    cards = {greeting: '', topic: '', question: ''};
    statusText = '';
    offerNote = '';
  }

  function hasDraft() {
    return SLOT_ORDER.some(slot => cards[slot]);
  }

  function render() {
    if (!dialog.open || !content) return;
    const copy = content.chapters.letters;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('letters'));
    renderWithFocus(dialog, `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)}</span>
          <h1 id="act3-letters-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-letters-close" aria-label="Close river letters">Close</button>
      </div>
      <div class="act3-compare">
        <section class="act3-card" aria-label="Nuria upstream post">
          <h2>From Vadoalto · Nuria (ES / EN)</h2>
          <p>“El río subió mucho.” The river rose a lot. Nuria drew her flood post in the margin.</p>
        </section>
        <section class="act3-card" aria-label="Léon downstream post">
          <h2>From Les Saules · Léon (FR / EN)</h2>
          <p>“L’eau a touché le pont.” The water touched the bridge.</p>
        </section>
      </div>
      <div class="act3-card">
        <p><strong>River words:</strong> river · el río · la rivière<br>water · el agua · l’eau<br>bridge · el puente · le pont</p>
        <p>${escapeHtml(copy.guide)}</p>
        <p id="act3-letter-draft" aria-live="polite">${SLOT_ORDER.map(slot => escapeHtml(CARD_OPTIONS[slot].find(opt => opt.id === cards[slot])?.label || '…')).join(' · ')}</p>
        ${slotOptions.map(([slot, list]) => `
          <div class="act3-controls" role="group" aria-label="Reply ${slot}">
            ${list.map(opt => `
              <button type="button" data-slot="${slot}" data-value="${opt.id}" aria-pressed="${String(cards[slot] === opt.id)}">
                ${escapeHtml(opt.label)}
              </button>
            `).join('')}
          </div>
        `).join('')}
        <div class="act3-controls">
          <button type="button" id="act3-letters-check" class="act3-primary">Check reply card</button>
        </div>
        <button type="button" id="act3-courier">Guide the courier home</button>
        <p id="act3-letters-status" class="act3-status" role="status">${escapeHtml(statusText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-letters-offer" class="act3-primary" ${!started ? 'hidden disabled' : hasDraft() ? '' : 'disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-letters-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
    `, '#act3-letters-title');
  }

  function close(restoreFocus = true) {
    ++openSeq;
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    if (restoreFocus) restoreChapterOpener(opener, 'letters');
    opener = null;
  }

  async function open(trigger) {
    if (dialog.open) return;
    const req = ++openSeq;
    slotOptions = buildSlotOptions(++attemptSeq);
    resetState();
    opener = trigger ?? document.activeElement;
    if (!content) {
      const loaded = await loadChapterContent(dialog, opener, () => req === openSeq, ensureContent, 'Letters Up the River', 'act3-letters-close', () => close(true));
      if (!loaded || req !== openSeq || dialog.open || !canContinueChapterOpen(opener)) return;
      content = loaded;
    } else if (!canContinueChapterOpen(opener)) return;
    document.body.append(dialog);
    dialog.showModal();
    render();
    dialog.querySelector('#act3-letters-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-courier') return ford.courier();
    if (btn.id === 'act3-letters-close') return close(true);
    if (btn.dataset.slot && btn.dataset.value) {
      cards = {...cards, [btn.dataset.slot]: btn.dataset.value};
      statusText = '';
      render();
      return;
    }
    if (btn.id === 'act3-letters-check') {
      const result = checkRiverReply(cards);
      const downstream = cards.greeting === 'bonjour-leon';
      if (result.ok) {
        statusText = downstream
          ? 'Dot has a letter for Léon downstream about rain at the bridge.'
          : 'Dot has a letter for Nuria upstream about the river level.';
        audio.playSound?.(587);
      } else if (result.missingSlots.length) {
        statusText = `Choose a card for ${result.missingSlots.join(', ')}.`;
        audio.playSound?.(440);
      } else {
        const address = downstream ? 'Your greeting is for Léon downstream.' : 'Your greeting is for Nuria upstream.';
        const clues = [];
        if (result.mismatchSlots.includes('topic')) clues.push(downstream ? 'Léon wrote about the bridge.' : 'Nuria reads the flood post.');
        if (result.mismatchSlots.includes('question')) clues.push(downstream ? 'Dot wonders about the rain.' : 'Dot still needs the height.');
        statusText = [address, ...clues, 'You can still offer your own draft.'].join(' ');
        audio.playSound?.(440);
      }
      render();
      return;
    }
    if (btn.id === 'act3-letters-offer') {
      if (round.story?.acts?.III?.started !== true || !hasDraft()) return;
      const base = round.story;
      const next = offerChapter(base, 'III', 'letters');
      if (next && next !== base) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.letters.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(true); });
  return {open, close, cancel: () => { if (!dialog.open) ++openSeq; }, reset: () => { close(false); resetState(); }, active: () => dialog.open};
}
