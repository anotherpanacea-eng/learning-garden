import {FORD_TIMETABLE, checkFordArrival, formatClockMinutes} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
}

export function attachActThreeRoute(round, farms, refresh, audio, ensureContent) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-route';
  dialog.setAttribute('aria-labelledby', 'act3-route-title');
  let opener = null;
  let content = null;
  let pathMode = 'ribbon';
  let ribbonMarked = true;
  let guessMin = FORD_TIMETABLE.departMinutes + FORD_TIMETABLE.walkMinutes;
  let statusText = '';
  let offerNote = '';

  function render() {
    if (!dialog.open) return;
    const copy = content.chapters.route;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('route'));
    const pathText = pathMode === 'ribbon'
      ? 'High ribbon path: dry crossing stones, blue & gold knots clear at every fork.'
      : 'Low muddy shortcut: slick stones beside the cut ditch when water rises.';
    dialog.innerHTML = `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)} · Free play &amp; Act III</span>
          <h1 id="act3-route-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-route-close" aria-label="Close high ford route">Close</button>
      </div>
      <div class="act3-card">
        <p>${escapeHtml(copy.guide)}</p>
        <div class="act3-controls" role="group" aria-label="Compare path choices">
          <button type="button" id="act3-route-ribbon" aria-pressed="${String(pathMode === 'ribbon')}">High ribbon path</button>
          <button type="button" id="act3-route-low" aria-pressed="${String(pathMode === 'low')}">Flooded shortcut</button>
          <button type="button" id="act3-route-mark" aria-pressed="${String(ribbonMarked)}">${ribbonMarked ? 'Cut fork marked' : 'Mark the cut fork'}</button>
        </div>
        <p>${escapeHtml(pathText)} ${ribbonMarked ? 'Your fresh ribbon hangs clearly on the new post.' : 'The cut fork still waits for a ribbon.'}</p>
        <p>Start at <strong>${formatClockMinutes(FORD_TIMETABLE.departMinutes)}</strong> · walk for <strong>${FORD_TIMETABLE.walkMinutes} minutes</strong>. When do you reach Vadoalto?</p>
        <div class="act3-controls" role="group" aria-label="Choose arrival clock time">
          ${[510, 520, 525, 530, 540].map(m => `
            <button type="button" data-guess="${m}" aria-pressed="${String(guessMin === m)}">${formatClockMinutes(m)}</button>
          `).join('')}
          <button type="button" id="act3-route-check" class="act3-primary">Check timetable</button>
        </div>
        <p id="act3-route-status" class="act3-status" role="status">${escapeHtml(statusText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-route-offer" class="act3-primary" ${started ? '' : 'hidden disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-route-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
    `;
  }

  function close() {
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    opener?.focus?.({preventScroll: true});
    opener = null;
  }

  async function open(trigger) {
    if (dialog.open) return;
    opener = trigger ?? document.activeElement;
    statusText = '';
    offerNote = '';
    content ??= await ensureContent();
    document.body.append(dialog);
    dialog.showModal();
    render();
    dialog.querySelector('#act3-route-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-route-close') return close();
    if (btn.id === 'act3-route-ribbon') { pathMode = 'ribbon'; render(); return; }
    if (btn.id === 'act3-route-low') { pathMode = 'low'; render(); return; }
    if (btn.id === 'act3-route-mark') { ribbonMarked = !ribbonMarked; audio.playSound?.(494); render(); return; }
    if (btn.dataset.guess) { guessMin = Number(btn.dataset.guess); statusText = ''; render(); return; }
    if (btn.id === 'act3-route-check') {
      const res = checkFordArrival(FORD_TIMETABLE.departMinutes, FORD_TIMETABLE.walkMinutes, guessMin);
      if (res.ok) {
        statusText = `Right on time: arriving at ${formatClockMinutes(res.arrivalMin)}.`;
        audio.playSound?.(587);
      } else {
        const dir = res.diffMin < 0 ? `${Math.abs(res.diffMin)} minutes early` : `${res.diffMin} minutes late`;
        statusText = `At ${formatClockMinutes(guessMin)}, that is ${dir} — count ${FORD_TIMETABLE.walkMinutes} minutes past 8:00.`;
        audio.playSound?.(330);
      }
      render();
      return;
    }
    if (btn.id === 'act3-route-offer') {
      if (round.story?.acts?.III?.started !== true) return;
      const raw = farms.effectiveStoryRaw?.() ?? round.story;
      const next = offerChapter(raw, 'III', 'route');
      if (next && next !== raw) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.route.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  return {open, close, active: () => dialog.open};
}
