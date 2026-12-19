import {study} from './workshop.mjs';
import {mountDebug} from './debug-rail.mjs';
import {SEED_BUNDLES, checkSeedBundles} from './act-three-core.mjs';
import {offerChapter} from './story-layer-core.mjs';
import {canContinueChapterOpen, escapeHtml, loadChapterContent, renderWithFocus, restoreChapterOpener} from './act-three-panel.mjs';

export function attachActThreeSeeds(round, farms, refresh, audio, ensureContent) {
  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-seeds';
  dialog.setAttribute('aria-labelledby', 'act3-seeds-title');
  let opener = null;
  let content = null;
  let plantSide = 'wet';
  let total = 12;
  let bundles = 0;
  let perBundle = 0;
  let statusText = '';
  let offerNote = '';
  let openSeq = 0;

  function resetState() {
    plantSide = 'wet';
    total = 12;
    bundles = 0;
    perBundle = 0;
    statusText = '';
    offerNote = '';
  }

  function paintBundles() {
    const canvas = dialog.querySelector('#act3-seeds-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = plantSide === 'wet' ? '#d9ede3' : '#f7ead2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#2d4a3d';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.fillText(plantSide === 'wet' ? 'Wet marsh edge · Reed (carrizo) thrives in wet soil' : 'Sunny hillside · Apple seedlings need drained soil', 18, 28);
    for (let b = 0; b < bundles; b++) {
      const bx = 24 + b * 118;
      ctx.fillStyle = '#d6a564';
      ctx.fillRect(bx, 56, 98, 72);
      ctx.strokeStyle = '#6f4b2b';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, 56, 98, 72);
      for (let s = 0; s < perBundle; s++) {
        const sx = bx + 13 + s * 18;
        ctx.strokeStyle = s >= SEED_BUNDLES.perBundle ? '#932f18' : '#3b7d4c';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(sx, 118);
        ctx.lineTo(sx, s >= SEED_BUNDLES.perBundle ? 41 : 72);
        ctx.stroke();
      }
    }
  }

  function hasDraft() {
    return bundles > 0 && perBundle > 0;
  }

  function render() {
    if (!dialog.open || !content) return;
    const copy = content.chapters.seeds;
    const started = round.story?.acts?.III?.started === true;
    const offered = Boolean(round.story?.acts?.III?.offers?.includes('seeds'));
    const exercise = dialog.querySelector('#seed-debug');
    renderWithFocus(dialog, `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(copy.place)}</span>
          <h1 id="act3-seeds-title" tabindex="-1">${escapeHtml(copy.title)}</h1>
        </div>
        <button type="button" id="act3-seeds-close" aria-label="Close seed exchange">Close</button>
      </div>
      <div class="act3-card">
        <p>“<span lang="es-ES">Carrizo</span>,” says Nuria. “Reed. We grow it by the river, where the ground is always wet.”</p>
        <p>${escapeHtml(copy.guide)}</p>
        <div class="act3-controls" role="group" aria-label="Compare ground moisture">
          <button type="button" id="act3-seeds-wet" aria-pressed="${String(plantSide === 'wet')}">Wet ground · Reed</button>
          <button type="button" id="act3-seeds-dry" aria-pressed="${String(plantSide === 'dry')}">Drained soil · Apple</button>
        </div>
        <canvas id="act3-seeds-canvas" class="act3-stage" width="640" height="148" role="img" aria-label="${bundles} bundles of ${perBundle} beside ${plantSide === 'wet' ? 'wet reed bank' : 'dry orchard row'}"></canvas>
        <div class="act3-controls" role="group" aria-label="Choose seedling order">
          ${SEED_BUNDLES.totals.map(value => `
            <button type="button" data-total="${value}" aria-pressed="${String(total === value)}">${value} seedlings</button>
          `).join('')}
        </div>
        <div class="act3-controls" role="group" aria-label="Choose number of bundles">
          ${[2, 3, 4, 5].map(value => `
            <button type="button" data-bundles="${value}" aria-pressed="${String(bundles === value)}">${value} bundles</button>
          `).join('')}
        </div>
        <div class="act3-controls" role="group" aria-label="Choose seedlings per bundle">
          ${[3, 4, 5].map(value => `
            <button type="button" data-per="${value}" aria-pressed="${String(perBundle === value)}">${value} per bundle</button>
          `).join('')}
        </div>
        <div class="act3-controls">
          <button type="button" id="act3-seeds-check" class="act3-primary">Pack bundles</button>
        </div>
        <p id="act3-seeds-status" class="act3-status" role="status">${escapeHtml(statusText)}</p>
      </div>
      <div class="act3-controls">
        <button type="button" id="act3-seeds-offer" class="act3-primary" ${!started ? 'hidden disabled' : hasDraft() ? '' : 'disabled'}>
          ${escapeHtml(offered ? copy.offeredLabel : copy.offerLabel)}
        </button>
      </div>
      <p id="act3-seeds-note" role="status">${escapeHtml(started ? offerNote || (offered ? copy.kept : '') : content.ui.offerDisabledHint)}</p>
    `, '#act3-seeds-title', paintBundles);
    if (exercise) dialog.append(exercise);
    else study(dialog, 'seed-debug', 'Check the seed sorter', node => mountDebug(node, farms.preferences, true));
  }

  function close(restoreFocus = true) {
    ++openSeq;
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    if (restoreFocus) restoreChapterOpener(opener, 'seeds');
    opener = null;
  }

  async function open(trigger) {
    if (dialog.open) return;
    const req = ++openSeq;
    resetState();
    opener = trigger ?? document.activeElement;
    if (!content) {
      const loaded = await loadChapterContent(dialog, opener, () => req === openSeq, ensureContent, 'Marsh Reeds & Apple Trees', 'act3-seeds-close', () => close(true));
      if (!loaded || req !== openSeq || dialog.open || !canContinueChapterOpen(opener)) return;
      content = loaded;
    } else if (!canContinueChapterOpen(opener)) return;
    document.body.append(dialog);
    dialog.showModal();
    render();
    dialog.querySelector('#act3-seeds-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    if (event.target.closest('#seed-debug')) return;
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-seeds-close') return close(true);
    if (btn.id === 'act3-seeds-wet') { plantSide = 'wet'; render(); return; }
    if (btn.id === 'act3-seeds-dry') { plantSide = 'dry'; render(); return; }
    if (btn.dataset.total) { total = Number(btn.dataset.total); bundles = 0; perBundle = 0; statusText = ''; render(); return; }
    if (btn.dataset.bundles) { bundles = Number(btn.dataset.bundles); statusText = ''; render(); return; }
    if (btn.dataset.per) { perBundle = Number(btn.dataset.per); statusText = ''; render(); return; }
    if (btn.id === 'act3-seeds-check') {
      const result = checkSeedBundles(total, bundles, perBundle);
      if (!hasDraft()) {
        statusText = bundles ? 'How many seedlings go in each crate?' : 'Choose how many crates to bring.';
      } else if (result.ok) {
        statusText = `Packed ${bundles} tidy bundles of ${perBundle} for ${result.product} seedlings.`;
        audio.playSound?.(587);
      } else if (result.wrongBundleSize) {
        statusText = `${result.product} places for ${total} seedlings. ${perBundle > SEED_BUNDLES.perBundle ? 'One in each bundle sticks out of the crate.' : 'Each crate has a space left.'} Can the same order fill the crates?`;
        audio.playSound?.(330);
      } else if (result.relation === 'short') {
        statusText = `${result.product} packed. ${total - result.product} seedlings are still on the bank.`;
        audio.playSound?.(330);
      } else {
        statusText = `The boat has ${result.product - total} empty places. How many crates can you send back?`;
        audio.playSound?.(330);
      }
      render();
      return;
    }
    if (btn.id === 'act3-seeds-offer') {
      if (round.story?.acts?.III?.started !== true || !hasDraft()) return;
      const base = round.story;
      const next = offerChapter(base, 'III', 'seeds');
      if (next && next !== base) {
        round.story = next;
        farms.changed();
        refresh();
        audio.playSound?.(660);
      }
      offerNote = content.chapters.seeds.kept;
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(true); });
  return {open, close, cancel: () => { if (!dialog.open) ++openSeq; }, reset: () => { close(false); resetState(); }, active: () => dialog.open};
}
