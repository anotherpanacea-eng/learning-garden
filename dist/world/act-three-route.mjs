import {FORD_TIMETABLE, checkFordArrival, formatClockMinutes} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';
import {canContinueChapterOpen, escapeHtml, loadChapterContent, renderWithFocus, restoreChapterOpener} from './act-three-panel.mjs';

export function attachActThreeRoute(round, farms, refresh, audio, ensureContent) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-route';
  dialog.setAttribute('aria-labelledby', 'act3-route-title');
  let opener = null;
  let content = null;
  let pathMode = null;
  let ribbonMarked = false;
  let guessMin = null;
  let statusText = '';
  let offerNote = '';
  let openSeq = 0;

  function resetState() {
    pathMode = null;
    ribbonMarked = false;
    guessMin = null;
    statusText = '';
    offerNote = '';
  }

  function hasDraft() {
    return pathMode !== null && guessMin !== null;
  }

  function render() {
    if (!dialog.open || !content) return;
    const copy = content.chapters.route;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('route'));
    const pathText = !pathMode ? 'The brook is rising. Pip needs dry stones for his parcel.' : pathMode === 'ribbon'
      ? 'The high stones are dry. Beyond the last gold knot the path splits.'
      : 'Water covers the low stones. Pip turns back with the parcel still dry.';
    renderWithFocus(dialog, `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)}</span>
          <h1 id="act3-route-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-route-close" aria-label="Close high ford route">Close</button>
      </div>
      <div class="act3-card">
        <p>${escapeHtml(copy.guide)}</p>
        <div class="act3-controls" role="group" aria-label="Compare path choices">
          <button type="button" id="act3-route-ribbon" aria-pressed="${String(pathMode === 'ribbon')}">High ribbon path</button>
          <button type="button" id="act3-route-low" aria-pressed="${String(pathMode === 'low')}">Low shortcut</button>
          <button type="button" id="act3-route-mark" aria-pressed="${String(ribbonMarked)}">${ribbonMarked ? 'Cut fork marked' : 'Mark the cut fork'}</button>
        </div>
        <p>${escapeHtml(pathText)} ${ribbonMarked ? 'Your fresh ribbon hangs clearly on the new post.' : 'The cut fork still waits for a ribbon.'}</p>
        <p>Start from Willowbank at <strong>${formatClockMinutes(FORD_TIMETABLE.departMinutes)}</strong> · walk for <strong>${FORD_TIMETABLE.walkMinutes} minutes</strong> along the ribbons. When do you reach the high ford?</p>
        <div class="act3-controls" role="group" aria-label="Choose arrival clock time">
          ${[510, 520, 525, 530, 540].map(m => `
            <button type="button" data-guess="${m}" aria-pressed="${String(guessMin === m)}">${formatClockMinutes(m)}</button>
          `).join('')}
          <button type="button" id="act3-route-check" class="act3-primary">Check timetable</button>
        </div>
        <p id="act3-route-status" class="act3-status" role="status">${escapeHtml(statusText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-route-offer" class="act3-primary" ${!started ? 'hidden disabled' : hasDraft() ? '' : 'disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-route-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
    `, '#act3-route-title');
  }

  function close(restoreFocus = true) {
    ++openSeq;
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    if (restoreFocus) restoreChapterOpener(opener, 'route');
    opener = null;
  }

  async function open(trigger) {
    if (dialog.open) return;
    const req = ++openSeq;
    resetState();
    opener = trigger ?? document.activeElement;
    if (!content) {
      const loaded = await loadChapterContent(dialog, opener, () => req === openSeq, ensureContent, 'Up to the High Ford', 'act3-route-close', () => close(true));
      if (!loaded || req !== openSeq || dialog.open || !canContinueChapterOpen(opener)) return;
      content = loaded;
    } else if (!canContinueChapterOpen(opener)) return;
    document.body.append(dialog);
    dialog.showModal();
    render();
    dialog.querySelector('#act3-route-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-route-close') return close(true);
    if (btn.id === 'act3-route-ribbon') { pathMode = 'ribbon'; statusText = ''; render(); return; }
    if (btn.id === 'act3-route-low') { pathMode = 'low'; statusText = ''; render(); return; }
    if (btn.id === 'act3-route-mark') { ribbonMarked = !ribbonMarked; statusText = ''; audio.playSound?.(494); render(); return; }
    if (btn.dataset.guess) { guessMin = Number(btn.dataset.guess); statusText = ''; render(); return; }
    if (btn.id === 'act3-route-check') {
      const res = checkFordArrival(FORD_TIMETABLE.departMinutes, FORD_TIMETABLE.walkMinutes, guessMin);
      if (!pathMode) {
        statusText = 'Which path will Pip try?';
      } else if (pathMode === 'low') {
        statusText = 'Pip cannot reach Dot that way today. Try a different crossing.';
      } else if (guessMin === null) {
        statusText = 'Choose a meeting time for Dot.';
      } else if (res.ok) {
        statusText = `Pip meets Dot at ${formatClockMinutes(res.arrivalMin)}. ${ribbonMarked ? "The next courier follows your ribbon." : "The next courier is stuck at the fork."}`;
        audio.playSound?.(587);
      } else {
        const dir = res.diffMin < 0 ? `${Math.abs(res.diffMin)} minutes early` : `${res.diffMin} minutes late`;
        statusText = `Dot arrives ${dir}. ${res.diffMin < 0 ? "She waits for Pip." : "Pip waits with the parcel."}`;
        audio.playSound?.(330);
      }
      render();
      return;
    }
    if (btn.id === 'act3-route-offer') {
      if (round.story?.acts?.III?.started !== true || !hasDraft()) return;
      const base = round.story;
      const next = offerChapter(base, 'III', 'route');
      if (next && next !== base) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.route.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(true); });
  return {open, close, cancel: () => { if (!dialog.open) ++openSeq; }, reset: () => { close(false); resetState(); }, active: () => dialog.open};
}
