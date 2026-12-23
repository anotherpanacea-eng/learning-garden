import {mountBench} from './queue-bench.mjs';
import {mountPlan} from './plan-ahead.mjs';
import {mountCrate} from './last-crate.mjs';
import {study} from './workshop.mjs';
import {readContent} from './core.mjs';
import {actTwoContent} from '../act-two-content.mjs';
import {startAct, revealPage, offerChapter, keepActFourPlan, endAct} from './story-layer-core.mjs';
import {actFourWorldView} from './act-four-core.mjs';
import {mountAccount} from './act-four-account.mjs';
import {mountOrchard} from './act-four-orchard.mjs';
import {mountGazette} from './act-four-gazette.mjs';
import {mountMeeting, sketch} from './act-four-meeting.mjs';
import {playPreferences} from './farm-data.mjs';
import {mountShower} from './second-shower.mjs';
import {mountLedger} from './missing-date.mjs';

const activities = {account: mountAccount, orchard: mountOrchard, gazette: mountGazette, meeting: mountMeeting};
const labels = {short: 'Short', longer: 'Longer', original: 'Water-stained original'};

function add(parent, tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  parent.append(el);
  return el;
}
function button(parent, id, label, click, primary = false) {
  const b = add(parent, 'button', label, primary ? 'a4-primary' : '');
  b.id = 'a4-' + id;
  b.type = 'button';
  b.onclick = click;
  return b;
}

export const actFourDescriptor = Object.freeze({
  act: 'IV',
  label: 'Act IV · The Town Has Two Stories',
  canOpen: (story, raw) => actFourWorldView(story, raw).started,
  mount(host, state = {}) {
    const view = actFourWorldView(state.story, state.rawStory);
    const box = add(host, 'section', '', 'a4-box');
    add(box, 'h2', this.label);
    add(box, 'p', view.ended ? 'The meeting has ended.' : 'Ideas offered: ' + view.offers.length);
    return () => box.remove();
  },
});

export function attachActFour(scene, round, farms, refresh, audio, keeper, projects) {
  const dialog = add(document.body, 'dialog');
  dialog.id = 'act-four';
  dialog.setAttribute('aria-labelledby', 'a4-title');
  const raw = () => farms.effectiveStoryRaw() ?? round.story;
  const view = () => actFourWorldView(round.story, raw(), round.visitWork);
  let content, opener, session, visit = 0;

  function apply(next) {
    if (!next) return false;
    if (next !== round.story) {
      round.story = next;
      farms.changed();
      refresh();
    }
    return true;
  }
  function close(restore = true) {
    ++visit;
    session = undefined;
    if (!dialog.open) return;
    audio.stopHearing();
    dialog.close();
    dialog.replaceChildren();
    if (restore) {
      const prior = opener?.isConnected && !opener.closest('dialog:not([open])') ? opener : document.getElementById('story-tag');
      prior?.focus({preventScroll: true});
    }
    opener = undefined;
  }
  dialog.addEventListener('click', e => {
    if (e.target.closest('button, summary')) audio.stopHearing();
  }, true);
  dialog.oncancel = e => { e.preventDefault(); close(); };

  function pin(parent, state) {
    const note = add(parent, 'aside', '', 'a4-pin');
    note.id = 'a4-pin';
    add(note, 'strong', 'On the library door');
    if (state.guideBeat === 'ending') {
      add(note, 'p', 'Mostly the rain.');
      add(note, 'strong', 'Could it be the rain and the Sponge together?');
    }
    for (const line of content.guide[state.guideBeat] ?? []) add(note, 'p', line);
  }
  function book(parent, state) {
    const leaf = add(parent, 'section', '', 'a4-leaf');
    add(leaf, 'h2', 'Page 4 · ' + content.page.title);
    const choices = add(leaf, 'div', '', 'a4-actions');
    const reading = round.story.reading ?? 'short';
    for (const [code, label] of Object.entries(labels)) {
      const control = button(choices, 'read-' + code, label, () => {
        if (round.story.reading !== code) apply({...round.story, reading: code});
        show('book', control.id);
      });
      control.setAttribute('aria-pressed', String(reading === code));
    }
    add(leaf, reading === 'original' ? 'blockquote' : 'p', content.page[reading]).id = 'a4-page-copy';
    pin(parent, state);
    add(parent, 'h2', content.question);
    add(parent, 'p', state.ended ? 'The plan is on the map. You can still bring another idea.' :
      state.offers.length >= 2 ? 'You have enough ideas. Choose a plan at the meeting.' :
      'Bring ideas from two different places to the meeting. You can try all three.');
    const grid = add(parent, 'div', '', 'a4-grid');
    for (const [code, chapter] of Object.entries(content.chapters)) {
      const tile = add(grid, 'div', '', 'a4-box');
      add(tile, 'span', chapter.stop + (state.offers.includes(code) ? ' · Offered' : ''));
      button(tile, 'visit-' + code, chapter.title, () => show(code), code === 'meeting' && state.offers.length >= 2);
    }
    if (state.ended) button(parent, 'replay', 'Read the ending again', () => show('ending'));
  }
  function ending(parent, state) {
    const plan = state.planKind === 'known' && content.plans.find(p => p.id === state.plan);
    add(parent, 'h2', 'The map we changed').dataset.a4Read = '';
    const spread = add(parent, 'div', '', 'a4-plan-spread');
    const copy = add(spread, 'div');
    copy.dataset.a4Read = '';
    if (plan) {
      add(copy, 'p', 'The town kept ' + plan.label + '. ' + plan.roost, 'a4-note');
      const map = add(spread, 'div', '', 'a4-signed-map');
      map.setAttribute('role', 'img');
      map.setAttribute('aria-label', plan.label + '. ' + plan.orchard + ' ' + plan.river + ' A thumbprint covers the mill roof.');
      map.innerHTML = sketch(plan.id, true);
    }
    const speaker = content.mind[state.mindChangeSpeaker];
    add(copy, 'p', speaker.speaker + ' says, “' + speaker.line + '”');
    pin(copy, state);
    add(parent, 'p', 'Bramble holds the map flat while Pip draws the new plan. When she lifts her hand, the mill has a thumbprint for a roof.').dataset.a4Read = '';
    button(parent, 'next', round.story.acts.V?.started ? 'Revisit Page 5' : 'Continue · Page 5', () => {
      const trigger = opener;
      close(false);
      projects(trigger);
    }, true);
  }
  function chapter(parent, code, state) {
    // Practice has no offer callback. Only the original chapter job can
    // supply evidence to the meeting.
    if (code === 'meeting') study(parent, 'queue-bench', 'A bench for the queue', node => mountBench(node, playPreferences(round)));
    if (code === 'orchard') mountShower(parent, playPreferences(round));
    if (code === 'orchard') mountPlan(parent, 'trays', playPreferences(round));
    if (code === 'account') {
      mountLedger(parent, playPreferences(round));
      study(parent, 'crate-file', 'Check the two shop diaries', node => mountCrate(node, playPreferences(round)));
    }
    const root = add(parent, 'section');
    const offer = content.chapters[code].offer;
    const foot = add(parent, 'div', '', 'a4-actions');
    let submit;
    if (offer && state.started) {
      submit = button(foot, 'offer', offer, () => {
        if (submit.disabled || !dialog.open || !root.isConnected) return;
        if (!apply(offerChapter(round.story, 'IV', code))) return;
        // An extra exhibit can join the book, never the meeting that already happened.
        if (!view().ended && code !== 'gazette') {
          round.visitWork ??= {};
          round.visitWork[code === 'orchard' ? 'suppliedTray' : 'ledgerRainCompare'] = true;
        }
        show('book', 'a4-visit-' + code);
      }, true);
      submit.disabled = true;
    }
    const active = () => dialog.open && root.isConnected;
    activities[code]({
      root, content, windBag: round.worldMarks?.windBag, rows: actTwoContent.page.rows, story: round.story, prefs: playPreferences(round), session, view: state,
      complete() { if (submit && active()) submit.disabled = false; },
      keep(plan) {
        if (active() && view().canKeepPlan && apply(keepActFourPlan(round.story, raw(), plan))) {
          show('meeting', 'a4-plan-status');
        }
      },
      end() {
        if (!active()) return;
        const now = view();
        if (now.ended) return show('ending');
        if (now.canEnd && apply(endAct(round.story, 'IV'))) {
          show('ending');
          audio.moment(4, dialog);
        }
      },
    });
  }
  function show(code, focus) {
    audio.stopHearing();
    if (code !== 'meeting' || !focus) session = {};
    const state = view();
    dialog.replaceChildren();
    const top = add(dialog, 'div', '', 'a4-head');
    const title = add(top, 'h1', content.chapters[code]?.title ?? content.title);
    title.id = 'a4-title';
    title.tabIndex = -1;
    button(top, 'close', 'Close', () => close());
    const tools = add(dialog, 'div', '', 'a4-actions');
    // Mirror the farm's own result. A drained queue can include a failed write.
    const status = add(tools, 'span');
    status.id = 'a4-save';
    status.setAttribute('role', 'status');
    const updateStatus = () => { status.textContent = document.getElementById('visit-status').textContent; };
    updateStatus();
    void farms.finishWrites().then(updateStatus);
    const voice = add(dialog, 'p');
    voice.setAttribute('role', 'status');
    const body = add(dialog, 'div');
    if (code === 'book') book(body, state);
    else if (code === 'ending') ending(body, state);
    else chapter(body, code, state);
    button(tools, 'hear', 'Hear', () => {
      const parts = body.querySelectorAll('#a4-plan-details, [data-a4-read]');
      const words = parts.length ? [...parts].map(el => el.innerText).join(' ') : body.innerText;
      void audio.read(null, words, voice);
    });
    if (state.started && code !== 'book') {
      button(tools, 'back', 'Page 4 & ideas', () => show('book'));
    }
    if (state.started) button(tools, 'keeper', 'Keeper’s Pages', () => { close(false); keeper(); });
    dialog.scrollTop = 0;
    const target = focus && document.getElementById(focus);
    if (target && target.tabIndex < 0) target.tabIndex = -1;
    (target || title).focus();
  }

  async function open(trigger, code = 'book') {
    if (dialog.open || (code === 'book' && !view().started && !view().canStart)) return;
    const request = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    opener = trigger;
    const wait = add(dialog, 'h1', 'Opening…');
    wait.id = 'a4-title';
    button(dialog, 'close', 'Close', () => close());
    dialog.showModal();
    try {
      content ??= await readContent(new URL('./content/act-four.json', import.meta.url));
    } catch {
      if (request === visit) wait.textContent = 'The page is still drying. Try again soon.';
      return;
    }
    if (request !== visit || !dialog.open) return;
    if (code === 'book') {
      const next = view().started ? revealPage(round.story, 4) : startAct(round.story, 'IV');
      if (!apply(next)) return close();
    }
    show(code);
  }
  return {
    open, active: () => dialog.open,
    reset() { close(false); round.visitWork = undefined; },
  };
}
