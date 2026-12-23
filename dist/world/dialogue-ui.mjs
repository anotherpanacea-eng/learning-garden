// Spec 682: Ink dialogue UI presenter. Reuses narration.mjs (device-local only), manages focus, never writes saves.
import {ALLOWED_EVENTS, openDialogue, projectWorldVars} from './dialogue-core.mjs';
import {shortLine} from './at-short.mjs';

const byId = id => document.getElementById(id);

function speakerDisplayName(speakersDoc, id) {
  const entry = speakersDoc?.speakers?.[id];
  if (typeof entry === 'string' && entry.trim()) return entry.trim();
  if (entry && typeof entry.name === 'string' && entry.name.trim()) return entry.name.trim();
  return id || 'Neighbour';
}

export function attachDialogue({
  read,
  stopHearing,
  onEvent,
  speakersUrl = './content/dialogue/speakers.json',
  prefix = '',
  onDismiss,
  // Short reading versions, keyed by #line id. Without a reading getter every line stays full.
  reading = null,
  shortUrl = './content/dialogue/at-short.en.json',
} = {}) {
  const element = name => byId(prefix + name);
  const strip = element('dialogue-strip');
  const speakerEl = element('dialogue-speaker');
  const textEl = element('dialogue-text');
  const choicesEl = element('dialogue-choices');
  const nextBtn = element('dialogue-next');
  const hearBtn = element('dialogue-hear');
  const closeBtn = element('dialogue-close');
  const statusEl = element('dialogue-status');

  const cache = new Map();
  let speakersDoc = null;
  let shortTable = null;
  let runner = null;
  let activeLine = null;
  let openerEl = null;
  let openState = false;
  let loadGen = 0;

  async function fetchJson(url) {
    if (cache.has(url)) return cache.get(url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cache.set(url, data);
    return data;
  }

  function clearAudio() {
    stopHearing?.();
    if (statusEl) statusEl.textContent = '';
  }

  function focusVisible(target) {
    if (target && typeof target.focus === 'function' && target.isConnected && !target.hidden) {
      target.focus();
      target.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    }
  }

  function restoreFocus(target) {
    focusVisible(target);
  }

  function close({returnFocus = true} = {}) {
    loadGen++;
    clearAudio();
    if (runner) {
      runner.close();
      runner = null;
    }
    activeLine = null;
    openState = false;
    if (choicesEl) choicesEl.replaceChildren();
    if (strip) strip.hidden = true;
    const prevOpener = openerEl;
    openerEl = null;
    if (prevOpener) onDismiss?.();
    if (returnFocus) restoreFocus(prevOpener);
  }

  function finish(events) {
    clearAudio();
    runner = null;
    activeLine = null;
    openState = false;
    if (choicesEl) choicesEl.replaceChildren();
    if (strip) strip.hidden = true;
    const prevOpener = openerEl;
    openerEl = null;
    onDismiss?.();
    const validEvents = (Array.isArray(events) ? events : []).filter(ev => ALLOWED_EVENTS.includes(ev));
    let handledFocus = false;
    for (const ev of validEvents) {
      if (onEvent?.(ev) === true) handledFocus = true;
    }
    if (!handledFocus) restoreFocus(prevOpener);
  }

  function renderStep() {
    if (!runner || !openState) return;
    clearAudio();
    const step = runner.next();
    if (step.type === 'line') {
      const short = shortLine(shortTable, step.lineId, reading?.());
      activeLine = short ? {...step, text: short} : step;
      speakerEl.textContent = speakerDisplayName(speakersDoc, step.speaker);
      textEl.textContent = activeLine.text;
      choicesEl.replaceChildren();
      choicesEl.hidden = true;
      nextBtn.hidden = false;
      hearBtn.hidden = false;
      focusVisible(textEl);
    } else if (step.type === 'choices') {
      activeLine = null;
      choicesEl.replaceChildren();
      choicesEl.hidden = false;
      nextBtn.hidden = true;
      hearBtn.hidden = true;
      for (const opt of step.options) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = opt.text;
        btn.dataset.lineId = opt.lineId ?? '';
        btn.addEventListener('click', () => {
          if (!runner || !openState) return;
          if (runner.choose(opt.index)) renderStep();
        });
        choicesEl.append(btn);
      }
      focusVisible(choicesEl.firstElementChild);
    } else {
      finish(step.events);
    }
  }

  async function open(scriptUrl, round, {opener = null} = {}) {
    close({returnFocus: false});
    const gen = ++loadGen;
    openerEl = opener ?? document.activeElement;
    openState = true;
    strip.hidden = false;
    speakerEl.textContent = 'Opening conversation…';
    textEl.textContent = '';
    choicesEl.replaceChildren();
    choicesEl.hidden = true;
    nextBtn.hidden = true;
    hearBtn.hidden = true;

    try {
      const [speakers, compiled, short] = await Promise.all([
        speakersDoc ? Promise.resolve(speakersDoc) : fetchJson(speakersUrl),
        fetchJson(scriptUrl),
        // A missing Short table only means full lines; it never blocks the conversation.
        reading && shortUrl ? fetchJson(shortUrl).catch(() => null) : null,
      ]);
      if (gen !== loadGen || !openState) return false;
      speakersDoc = speakers;
      shortTable = short;
      runner = openDialogue(compiled, projectWorldVars(round));
      renderStep();
      return true;
    } catch {
      if (gen !== loadGen || !openState) return false;
      speakerEl.textContent = 'Conversation';
      textEl.textContent = 'Conversation isn’t ready right now.';
      nextBtn.hidden = true;
      hearBtn.hidden = true;
      focusVisible(textEl);
      return false;
    }
  }

  nextBtn?.addEventListener('click', () => renderStep());
  closeBtn?.addEventListener('click', () => close({returnFocus: true}));
  hearBtn?.addEventListener('click', () => {
    if (!openState || !activeLine) return;
    const cues = activeLine.lineId ? [activeLine.lineId] : [];
    void read?.(cues, activeLine.text, statusEl);
  });
  textEl?.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && openState && activeLine && !nextBtn.hidden) {
      e.preventDefault();
      if (e.repeat) return;
      renderStep();
    }
  });
  strip?.addEventListener('keydown', e => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
  window.addEventListener('resize', () => {
    if (!openState || !strip || strip.hidden) return;
    const dialog = strip.closest?.('dialog');
    const active = document.activeElement;
    const target = active && active !== document.body && (dialog ? dialog.contains(active) : strip.contains(active))
      ? active
      : (!choicesEl.hidden ? choicesEl.firstElementChild : textEl);
    target?.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
  });

  return {
    open,
    close,
    get openState() { return openState; },
  };
}
