import {readContent} from './core.mjs';
import {actThreeWorldView, readings} from './act-three-core.mjs';
import {endAct, revealPage, worldStoryView, offerChapter} from './story-layer-core.mjs';
import {attachFloatingMarket} from './market-rate.mjs';
import {attachActThreeSeeds} from './act-three-seeds.mjs';
import {attachActThreeRoute} from './act-three-route.mjs';
import {attachActThreeLetters} from './act-three-letters.mjs';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[ch]));
}

function captureFocusSelector(dialog) {
  const active = document.activeElement;
  if (!active || !dialog.contains(active)) return null;
  if (active.id) return `#${CSS.escape(active.id)}`;
  for (const attr of ['data-rate-id', 'data-given', 'data-total', 'data-bundles', 'data-per', 'data-guess', 'data-act3-reading', 'data-open-chapter']) {
    if (active.hasAttribute(attr)) return `[${attr}="${CSS.escape(active.getAttribute(attr))}"]`;
  }
  if (active.hasAttribute('data-slot') && active.hasAttribute('data-value')) {
    return `[data-slot="${CSS.escape(active.getAttribute('data-slot'))}"][data-value="${CSS.escape(active.getAttribute('data-value'))}"]`;
  }
  return null;
}

export function renderWithFocus(dialog, html, fallbackSelector, afterDom) {
  const selector = captureFocusSelector(dialog);
  dialog.innerHTML = html;
  afterDom?.();
  if (!selector) return;
  const nextFocus = dialog.querySelector(selector) ?? (fallbackSelector ? dialog.querySelector(fallbackSelector) : null);
  nextFocus?.scrollIntoView?.({block: 'nearest'});
  nextFocus?.focus?.({preventScroll: true});
}

function isVisibleEnabled(el) {
  if (!el?.isConnected || el.hidden || el.disabled) return false;
  return el.checkVisibility?.() !== false;
}

export function canContinueChapterOpen(opener) {
  if (!(opener instanceof Node)) {
    return document.querySelectorAll('dialog[open]').length === 0;
  }
  if (!opener.isConnected) return false;
  if (opener instanceof Element && !isVisibleEnabled(opener)) return false;
  const hostDialog = opener.closest?.('dialog') ?? null;
  if (hostDialog) {
    if (!hostDialog.open) return false;
    if (hostDialog.id === 'valley' && hostDialog.dataset.view === 'map') return false;
  }
  const allowedUnder = hostDialog?.id === 'act-three-panel' ? new Set(['keeper', 'celebration', 'valley', 'herons', 'barn-request']) : null;
  const openDialogs = [...document.querySelectorAll('dialog[open]')];
  return openDialogs.every(d => d === hostDialog || allowedUnder?.has(d.id));
}

export async function loadChapterContent(dialog, opener, isCurrent, ensureContent, title, closeId, onClose) {
  try {
    const data = await ensureContent();
    if (!isCurrent() || dialog.open || !canContinueChapterOpen(opener)) return null;
    return data;
  } catch {
    if (!isCurrent() || dialog.open || !canContinueChapterOpen(opener)) return null;
    const headingId = closeId.replace(/-close$/, '-title');
    dialog.innerHTML = `<h1 id="${escapeHtml(headingId)}" tabindex="-1">${escapeHtml(title)}</h1><p role="status">This chapter is still drying. Try again soon.</p><button type="button" id="${escapeHtml(closeId)}">Close</button>`;
    document.body.append(dialog);
    dialog.showModal();
    const btn = dialog.querySelector(`#${CSS.escape(closeId)}`);
    btn?.addEventListener('click', () => onClose(), {once: true});
    btn?.focus?.({preventScroll: true});
    return null;
  }
}

export function restoreChapterOpener(opener, chapterKey) {
  const byId = opener?.id ? document.getElementById(opener.id) : null;
  const panelBtn = document.querySelector(`#act-three-panel[open] [data-open-chapter="${chapterKey}"]`);
  const target = [
    opener,
    panelBtn,
    byId,
    document.querySelector('#act-three-panel[open] #act3-end-btn'),
    document.querySelector('#act-three-panel[open] #act3-panel-close'),
    document.querySelector(`[data-open-chapter="${chapterKey}"]`),
  ].find(isVisibleEnabled);
  if (!target) return;
  target.scrollIntoView?.({block: 'nearest'});
  target.focus?.({preventScroll: true});
}

export const actThreeDescriptor = Object.freeze({
  act: 'III',
  label: 'Act III · Beyond Willow Bridge',
  canOpen(story, rawStory = story) {
    return worldStoryView(story, rawStory).act3.started === true;
  },
  mount(host, state = {}) {
    if (!host) return () => {};
    const view = actThreeWorldView(state.story, state.rawStory, state.visitMonth ?? 0);
    const wrap = document.createElement('section');
    wrap.className = 'act3-card';
    wrap.innerHTML = `<h2>Act III · Beyond Willow Bridge</h2>
      <p>${view.offerCount} of 3 chapters offered (${view.ended ? 'ended' : view.started ? 'open' : 'not started'})</p>`;
    host.replaceChildren(wrap);
    return () => wrap.remove();
  },
});

export function attachActThree(scene, round, farms, refresh, audio, onReturnToKeeper, handback, ford, nextAct) {
  const url = new URL('./content/act-three.json', import.meta.url);
  let loadedContent = null;
  const preload = readContent(url).then(data => {
    loadedContent = data;
    return data;
  }).catch(() => null);

  async function ensureContent() {
    if (loadedContent) return loadedContent;
    const pre = await preload;
    if (pre) {
      loadedContent = pre;
      return loadedContent;
    }
    if (loadedContent) return loadedContent;
    const fresh = await readContent(url);
    loadedContent ??= fresh;
    return loadedContent;
  }

  const market = attachFloatingMarket(scene, round, audio, handback, {
    offer() {
      const next = offerChapter(round.story, 'III', 'market');
      if (!next || next === round.story) return;
      round.story = next;
      farms.changed();
      refresh();
    },
    restore(trigger) { restoreChapterOpener(trigger, 'market'); },
  });
  const seeds = attachActThreeSeeds(round, farms, refresh, audio, ensureContent);
  const route = attachActThreeRoute(round, farms, refresh, audio, ensureContent);
  const letters = attachActThreeLetters(round, farms, refresh, audio, ensureContent, ford);
  const chapters = {market, seeds, route, letters};

  const dialog = document.createElement('dialog');
  dialog.id = 'act-three-panel';
  dialog.setAttribute('aria-labelledby', 'act3-panel-title');
  let opener = null;
  let tab = 'story';
  let reading = 'short';
  let visit = 0;

  function render() {
    if (!dialog.open || !loadedContent) return;
    const content = loadedContent;
    const visitMonth = new Date().getMonth();
    const view = actThreeWorldView(round.story, farms.effectiveStoryRaw?.() ?? round.story, visitMonth);
    const activeReading = readings.includes(reading) ? reading : 'short';
    const progressText = view.pageRevealed
      ? content.ui.opened
      : view.ended
        ? content.ui.sent
        : view.canEnd
          ? content.ui.ready
          : content.ui.count.replace('{n}', String(view.offerCount));
    const length = activeReading === 'short' ? 'short' : 'longer';
    const pageData = content.page.readings[activeReading] ?? content.page.readings.short;
    const seasonLine = content.ending.seasons[view.seasonCode] ?? content.ending.seasons.autumn;

    renderWithFocus(dialog, `
      <div class="dialog-heading">
        <div>
          <span>${escapeHtml(content.subtitle)}</span>
          <h1 id="act3-panel-title" tabindex="-1">${escapeHtml(content.title)}</h1>
        </div>
        <button type="button" id="act3-panel-close">${escapeHtml(content.ui.close)}</button>
      </div>
      <div class="act3-controls" role="group" aria-label="Act III sections">
        <button type="button" id="act3-tab-story" aria-pressed="${String(tab === 'story')}">Beyond Willow Bridge</button>
        ${view.ended ? `<button type="button" id="act3-tab-ending" aria-pressed="${String(tab === 'ending')}">${escapeHtml(content.ending.title)}</button>` : ''}
        ${view.pageRevealed ? `<button type="button" id="act3-tab-page3" aria-pressed="${String(tab === 'page3')}">${escapeHtml(content.page.title)}</button>` : ''}
      </div>
      ${tab === 'ending' && view.ended ? `
        <section class="act3-card" aria-label="${escapeHtml(content.ending.title)}">
          <h2>${escapeHtml(content.ending.title)}</h2>
          ${content.ending[length].map(line => `<p>${escapeHtml(line)}</p>`).join('')}
          <p id="act3-season-line">${escapeHtml(seasonLine)}</p>
          <div class="act3-controls">
            ${!view.pageRevealed ? `<button type="button" id="act3-page3-btn" class="act3-primary">${escapeHtml(content.page.button)}</button>` : `<button type="button" id="act3-view-page3" class="act3-primary">Read Page 3</button>`}
          </div>
        </section>
      ` : tab === 'page3' && view.pageRevealed ? `
        <section class="act3-card" aria-label="${escapeHtml(content.page.title)}">
          <h2>${escapeHtml(content.page.title)}</h2>
          <svg class="act3-damp-page" viewBox="0 0 420 162" role="img" aria-label="Hollis’s damp letter. A long, thin H is still clear beside the smudge." stroke="#603e2a" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5">
            <ellipse cx="210" cy="127" rx="186" ry="21" stroke="none" fill="#8c562c" opacity=".14"/>
            <g transform="rotate(-4 210 80)">
              <path fill="#c99152" d="M82 30L332 23L352 131L71 141Z"/>
              <path fill="#ffebba" d="M62 12Q183 18 335 13Q319 89 350 128Q198 123 61 134Q77 78 62 12Z"/>
              <path fill="#efd59e" stroke="none" d="M64 14Q136 17 194 17L198 71L71 74Z"/>
              <path d="M194 17L201 127M71 74L329 69" stroke="#ca995d" fill="none" opacity=".6"/>
              <path d="M63 131Q73 102 71 75Q96 57 112 83T164 108Q198 114 206 126Z" fill="#d1b882" stroke="#bc995a" opacity=".65"/>
              <g stroke="#54496a" stroke-width="4" fill="none">
                <path d="M97 34H189M93 51H142M154 51H263M99 64H177M190 63H294M101 81H224M94 98H121M166 97H203"/>
                <path d="M240 88Q257 69 251 91L243 114M277 76Q265 105 269 110T297 107M234 101L281 89"/>
              </g>
              <path fill="#565076" stroke="none" opacity=".6" d="M109 94Q112 81 131 88Q143 81 149 90T170 94Q174 108 158 106Q149 121 137 108Q122 112 109 94"/>
              <circle cx="294" cy="99" r="3" fill="#54496a" stroke="none"/>
            </g>
            <g transform="translate(313 9)">
              <path fill="#6dbab8" d="M1 90Q-15 22 86 0L71 25L54 34L65 34Q46 78 1 90Z"/>
              <path d="M-22 114Q24 42 74 9" fill="none" stroke="#ffecaa" stroke-width="6"/>
              <path d="M-22 114Q24 42 74 9" fill="none" stroke-width="1.8"/>
            </g>
            <path fill="#386864" d="M24 81H53V93Q69 100 67 126Q60 141 14 132Q6 103 24 93Z"/>
            <rect x="20" y="73" width="37" height="13" rx="5" fill="#f4bd57"/>
            <ellipse cx="39" cy="74" rx="17" ry="5" fill="#463152"/>
            <path d="M27 100Q18 106 20 116" fill="none" stroke="#c2e8cd" stroke-width="5"/>
          </svg>
          <p>${escapeHtml(content.page.reveal)}</p>
          <div class="act3-controls" role="group" aria-label="Choose Page 3 reading length">
            ${readings.map(code => `
              <button type="button" data-act3-reading="${code}" aria-pressed="${String(code === activeReading)}">
                ${escapeHtml(content.page.readings[code].label)}
              </button>
            `).join('')}
          </div>
          <div id="act3-page3-copy" aria-live="polite">
            ${activeReading === 'original'
              ? `<blockquote>${escapeHtml(pageData.quote)}</blockquote><p>${escapeHtml(pageData.after)}</p>`
              : pageData.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
          <p>Hollis was the Keeper.</p>
          <button type="button" id="act3-next" class="act3-primary">${round.story.acts.IV?.started ? 'Revisit Page 4' : 'Continue · Page 4'}</button>
        </section>
      ` : `
        <section class="act3-card">
          <p><strong>${escapeHtml(content.question)}</strong></p>
          ${content.opening[length].map(line => `<p>${escapeHtml(line)}</p>`).join('')}
          <p id="act3-progress-status" class="act3-status" role="status">${escapeHtml(progressText)}</p>
          <div class="act3-controls">
            ${view.canEnd ? `<button type="button" id="act3-end-btn" class="act3-primary">${escapeHtml(content.ending.button)}</button>` : ''}
            ${view.canRevealPage ? `<button type="button" id="act3-page3-btn" class="act3-primary">${escapeHtml(content.page.button)}</button>` : ''}
          </div>
        </section>
        <div class="act3-grid">
          ${view.chapters.map(({id, offered}) => {
            const ch = content.chapters[id];
            return `
              <article class="act3-card">
                <h2>${escapeHtml(ch.title)}</h2>
                <p>${escapeHtml(ch.place)} · <strong>${offered ? 'Offered' : 'Open to explore'}</strong></p>
                <p>${escapeHtml(ch.short[0])}</p>
                <button type="button" data-open-chapter="${id}">${escapeHtml(offered ? 'Play again' : 'Visit chapter')}</button>
              </article>
            `;
          }).join('')}
        </div>
      `}
      <div class="act3-controls">
        <button type="button" id="act3-back-keeper">${escapeHtml(content.ui.backToKeeper)}</button>
      </div>
    `, '#act3-panel-title');
  }

  function resetState() {
    tab = 'story';
    reading = readings.includes(round.story?.reading) ? round.story.reading : 'short';
    market.close(false);
    seeds.reset();
    route.reset();
    letters.reset();
  }

  function close(restoreFocus = true) {
    ++visit;
    market.close(false);
    seeds.close(false);
    route.close(false);
    letters.close(false);
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    if (restoreFocus) opener?.focus?.({preventScroll: true});
    opener = null;
  }

  async function open(trigger, initialTab = 'story') {
    if (!actThreeDescriptor.canOpen(round.story, farms.effectiveStoryRaw?.() ?? round.story) || dialog.open) return;
    const req = ++visit;
    resetState();
    scene.stopWalking?.();
    audio.stopHearing?.();
    opener = trigger ?? document.activeElement;
    tab = initialTab;
    document.body.append(dialog);
    dialog.innerHTML = '<h1 id="act3-panel-title" tabindex="-1">Act III · Beyond Willow Bridge</h1><p role="status">Opening…</p>';
    dialog.showModal();
    dialog.querySelector('#act3-panel-title')?.focus({preventScroll: true});
    try {
      await ensureContent();
    } catch {
      if (req === visit && dialog.open) {
        dialog.innerHTML = '<h1 id="act3-panel-title" tabindex="-1">Act III · Beyond Willow Bridge</h1><p role="status">This chapter is still drying. Try again soon.</p><button type="button" id="act3-panel-close">Close</button>';
      }
      return;
    }
    if (req !== visit || !dialog.open) return;
    render();
    dialog.querySelector('#act3-panel-title')?.focus({preventScroll: true});
  }

  dialog.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'act3-panel-close') return close(true);
    if (btn.id === 'act3-next') {
      const trigger = opener;
      close(false);
      nextAct(trigger);
      return;
    }
    if (btn.id === 'act3-back-keeper') {
      close(false);
      onReturnToKeeper?.();
      return;
    }
    if (!loadedContent) return;
    if (btn.id === 'act3-tab-story') { tab = 'story'; render(); return; }
    if (btn.id === 'act3-tab-ending') { tab = 'ending'; render(); return; }
    if (btn.id === 'act3-tab-page3' || btn.id === 'act3-view-page3') { tab = 'page3'; render(); return; }
    if (btn.dataset.act3Reading) {
      reading = btn.dataset.act3Reading;
      if (readings.includes(reading) && round.story?.reading !== reading) {
        round.story = {...round.story, reading};
        farms.changed();
        refresh();
      }
      render();
      return;
    }
    if (btn.dataset.openChapter) {
      const target = chapters[btn.dataset.openChapter];
      if (!target) return;
      void target.open(btn);
      return;
    }
    if (btn.id === 'act3-end-btn') {
      const base = round.story;
      const next = endAct(base, 'III');
      if (!next || next === base) return;
      round.story = next;
      farms.changed();
      refresh();
      tab = 'ending';
      render();
      audio.moment(3, dialog, () => audio.playSound?.(740));
      return;
    }
    if (btn.id === 'act3-page3-btn') {
      const base = round.story;
      const next = revealPage(base, 3);
      if (!next || next === base) return;
      round.story = next;
      farms.changed();
      refresh();
      audio.playSound?.(784);
      tab = 'page3';
      render();
    }
  });

  dialog.addEventListener('cancel', event => { event.preventDefault(); close(true); });

  return {
    open,
    close: () => close(true),
    cancelPending: () => { for (const ch of Object.values(chapters)) ch.cancel?.(); },
    reset: () => { close(false); resetState(); },
    refresh: () => { if (dialog.open) render(); },
    market,
    seeds,
    route,
    letters,
    active: () => dialog.open || market.active() || seeds.active() || route.active() || letters.active(),
  };
}
