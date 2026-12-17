import {TRADE_RATES, checkTradeRate} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';
import {canContinueChapterOpen, escapeHtml, loadChapterContent, renderWithFocus, restoreChapterOpener} from './act-three-panel.mjs';

function unitWord(unit, count) {
  if (count === 1) return unit;
  return unit === 'loaf' ? 'loaves' : unit + 's';
}

export function attachActThreeMarket(round, farms, refresh, audio, ensureContent) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-market';
  dialog.setAttribute('aria-labelledby', 'act3-market-title');
  let opener = null;
  let content = null;
  let rateId = TRADE_RATES[0].id;
  let givenFrom = TRADE_RATES[0].cases[0].givenFrom;
  let receivedTo = 0;
  let checkedText = '';
  let offerNote = '';
  let openSeq = 0;

  function currentRate() {
    return TRADE_RATES.find(r => r.id === rateId) ?? TRADE_RATES[0];
  }

  function resetState() {
    rateId = TRADE_RATES[0].id;
    givenFrom = TRADE_RATES[0].cases[0].givenFrom;
    receivedTo = 0;
    checkedText = '';
    offerNote = '';
  }

  function paintTray(rate, given, received) {
    const canvas = dialog.querySelector('#act3-market-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#f5ecd4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#6f4b2b';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 290, 140);
    ctx.strokeRect(340, 10, 290, 140);
    ctx.fillStyle = '#3f281f';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(`Brought: ${given} ${unitWord(rate.fromUnit, given)}`, 22, 34);
    ctx.fillText(`Traded: ${received} ${unitWord(rate.toUnit, received)}`, 352, 34);
    for (let i = 0; i < Math.min(given, 15); i++) {
      const col = i % 5;
      const row = Math.floor(i / 5);
      ctx.fillStyle = rate.id === 'loaves' ? '#d4503e' : '#b87638';
      ctx.beginPath();
      ctx.arc(44 + col * 48, 66 + row * 32, 12, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < Math.min(received, 12); i++) {
      const col = i % 4;
      const row = Math.floor(i / 4);
      ctx.fillStyle = rate.id === 'loaves' ? '#e1a84b' : '#4a8559';
      ctx.beginPath();
      ctx.roundRect(360 + col * 62, 52 + row * 30, 44, 22, 6);
      ctx.fill();
    }
  }

  function hasDraft() {
    return receivedTo > 0;
  }

  function render() {
    if (!dialog.open || !content) return;
    const rate = currentRate();
    const copy = content.chapters.market;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('market'));
    renderWithFocus(dialog, `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)}</span>
          <h1 id="act3-market-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-market-close" aria-label="Close floating market">Close</button>
      </div>
      <div class="act3-card">
        <p>${escapeHtml(copy.guide)}</p>
        <div class="act3-controls" role="group" aria-label="Choose a trade agreement">
          ${TRADE_RATES.map(item => `
            <button type="button" data-rate-id="${item.id}" aria-pressed="${String(item.id === rate.id)}">
              ${item.fromPer} ${escapeHtml(unitWord(item.fromUnit, item.fromPer))} for ${item.toPer} ${escapeHtml(unitWord(item.toUnit, item.toPer))}
            </button>
          `).join('')}
        </div>
        <canvas id="act3-market-canvas" class="act3-stage" width="640" height="160" role="img" aria-label="Trade tray showing ${givenFrom} ${escapeHtml(unitWord(rate.fromUnit, givenFrom))} beside ${receivedTo} ${escapeHtml(unitWord(rate.toUnit, receivedTo))}"></canvas>
        <div class="act3-controls" role="group" aria-label="Choose how much is brought">
          ${rate.cases.map(entry => `
            <button type="button" data-given="${entry.givenFrom}" aria-pressed="${String(entry.givenFrom === givenFrom)}">
              Bring ${entry.givenFrom} ${unitWord(rate.fromUnit, entry.givenFrom)}
            </button>
          `).join('')}
        </div>
        <div class="act3-controls" role="group" aria-label="Adjust amount traded">
          <button type="button" id="act3-market-less">One fewer ${escapeHtml(rate.toUnit)}</button>
          <span id="act3-market-count" aria-live="polite">${receivedTo} ${escapeHtml(unitWord(rate.toUnit, receivedTo))}</span>
          <button type="button" id="act3-market-more">One more ${escapeHtml(rate.toUnit)}</button>
          <button type="button" id="act3-market-check" class="act3-primary">Check trade rate</button>
        </div>
        <p id="act3-market-status" class="act3-status" role="status">${escapeHtml(checkedText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-market-offer" class="act3-primary" ${!started ? 'hidden disabled' : hasDraft() ? '' : 'disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-market-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
    `, '#act3-market-title', () => paintTray(rate, givenFrom, receivedTo));
  }

  function close(restoreFocus = true) {
    ++openSeq;
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    if (restoreFocus) restoreChapterOpener(opener, 'market');
    opener = null;
  }

  async function open(trigger) {
    if (dialog.open) return;
    const req = ++openSeq;
    resetState();
    opener = trigger ?? document.activeElement;
    if (!content) {
      const loaded = await loadChapterContent(dialog, opener, () => req === openSeq, ensureContent, 'Floating Market', 'act3-market-close', () => close(true));
      if (!loaded || req !== openSeq || dialog.open || !canContinueChapterOpen(opener)) return;
      content = loaded;
    } else if (!canContinueChapterOpen(opener)) return;
    document.body.append(dialog);
    dialog.showModal();
    render();
    dialog.querySelector('#act3-market-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-market-close') return close(true);
    if (btn.dataset.rateId) {
      rateId = btn.dataset.rateId;
      const rate = currentRate();
      givenFrom = rate.cases[0].givenFrom;
      receivedTo = 0;
      checkedText = '';
      audio.playSound?.(440);
      render();
      return;
    }
    if (btn.dataset.given) {
      givenFrom = Number(btn.dataset.given);
      receivedTo = 0;
      checkedText = '';
      render();
      return;
    }
    if (btn.id === 'act3-market-less') {
      receivedTo = Math.max(0, receivedTo - 1);
      checkedText = '';
      render();
      return;
    }
    if (btn.id === 'act3-market-more') {
      receivedTo = Math.min(12, receivedTo + 1);
      checkedText = '';
      render();
      return;
    }
    if (btn.id === 'act3-market-check') {
      const result = checkTradeRate(rateId, givenFrom, receivedTo);
      const fromText = `${givenFrom} ${unitWord(result.fromUnit, givenFrom)}`;
      if (result.ok) {
        checkedText = `Even exchange: ${fromText} matches ${result.expectedTo} ${unitWord(result.toUnit, result.expectedTo)}.`;
        audio.playSound?.(587);
      } else if (result.relation === 'short') {
        checkedText = `Pip has ${fromText}. At this rate the boat still owes him ${result.expectedTo - receivedTo} ${unitWord(result.toUnit, result.expectedTo - receivedTo)}.`;
        audio.playSound?.(330);
      } else {
        checkedText = `The boat would give away ${receivedTo - result.expectedTo} extra ${unitWord(result.toUnit, receivedTo - result.expectedTo)}. What can Pip put back?`;
        audio.playSound?.(330);
      }
      render();
      return;
    }
    if (btn.id === 'act3-market-offer') {
      if (round.story?.acts?.III?.started !== true || !hasDraft()) return;
      const base = round.story;
      const next = offerChapter(base, 'III', 'market');
      if (next && next !== base) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.market.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(true); });
  return {open, close, cancel: () => { if (!dialog.open) ++openSeq; }, reset: () => { close(false); resetState(); }, active: () => dialog.open};
}
