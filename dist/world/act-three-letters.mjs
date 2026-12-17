import {RIVER_REPLY_FIXTURES, checkRiverReply} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';

function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
}

const CARD_OPTIONS = Object.freeze({
  greeting: [
    {id: 'hola-nuria', label: 'Hola, Nuria (Spanish)'},
    {id: 'bonjour-leon', label: 'Bonjour, Léon (French)'},
  ],
  topic: [
    {id: 'storm-post', label: 'About your storm flood post'},
    {id: 'ferry-paint', label: 'About the ferry oars'},
  ],
  question: [
    {id: 'how-high-vadoalto', label: 'How high did the river reach at Vadoalto?'},
    {id: 'weather-yesterday', label: 'What was the weather yesterday afternoon?'},
  ],
});

export function attachActThreeLetters(round, farms, refresh, audio, ensureContent) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-letters';
  dialog.setAttribute('aria-labelledby', 'act3-letters-title');
  let opener = null;
  let content = null;
  let cards = {...RIVER_REPLY_FIXTURES.valid};
  let statusText = '';
  let offerNote = '';

  function render() {
    if (!dialog.open) return;
    const copy = content.chapters.letters;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('letters'));
    dialog.innerHTML = `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)} · Free play &amp; Act III</span>
          <h1 id="act3-letters-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-letters-close" aria-label="Close river letters">Close</button>
      </div>
      <div class="act3-compare">
        <section class="act3-card" aria-label="Nuria upstream post">
          <h2>From Vadoalto · Nuria (ES / EN)</h2>
          <p>“El río subió hasta la marca tres.” The river rose up to mark three on our flood post.</p>
        </section>
        <section class="act3-card" aria-label="Léon downstream post">
          <h2>From Les Saules · Léon (FR / EN)</h2>
          <p>“L’eau a touché le pont.” The water touched the bridge below Willowbank.</p>
        </section>
      </div>
      <div class="act3-card">
        <p><strong>River cognates:</strong> río / rivière · agua / eau · puente / pont</p>
        <p>${escapeHtml(copy.guide)}</p>
        ${Object.entries(CARD_OPTIONS).map(([slot, list]) => `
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
        <p id="act3-letters-status" class="act3-status" role="status">${escapeHtml(statusText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-letters-offer" class="act3-primary" ${started ? '' : 'hidden disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-letters-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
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
    dialog.querySelector('#act3-letters-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-letters-close') return close();
    if (btn.dataset.slot && btn.dataset.value) {
      cards = {...cards, [btn.dataset.slot]: btn.dataset.value};
      statusText = '';
      render();
      return;
    }
    if (btn.id === 'act3-letters-check') {
      const result = checkRiverReply(cards);
      if (result.ok) {
        statusText = 'Clear reply card ready for Vadoalto’s storm-post pouch.';
        audio.playSound?.(587);
      } else {
        statusText = `Nuria’s storm note asks about ${result.mismatchSlots.join(', ')} — or keep your own reply card if you prefer.`;
        audio.playSound?.(440);
      }
      render();
      return;
    }
    if (btn.id === 'act3-letters-offer') {
      if (round.story?.acts?.III?.started !== true) return;
      const raw = farms.effectiveStoryRaw?.() ?? round.story;
      const next = offerChapter(raw, 'III', 'letters');
      if (next && next !== raw) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.letters.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  return {open, close, active: () => dialog.open};
}
