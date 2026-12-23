import {mountPlan} from './plan-ahead.mjs';
import {study} from './workshop.mjs';
import {mountDeck} from './bridge-deck.mjs';
import {readContent} from './core.mjs';
import {startAct, keepExchangePlan, sendRainWarning, chooseRainPlan, sendFirstParcel, endAct, revealPage} from './story-layer-core.mjs';
import {actSixWorldView} from './act-six-core.mjs';
import {mountExchange} from './act-six-exchange.mjs';
import {mountRoutes} from './act-six-routes.mjs';
import {mountWarning, mountWater} from './act-six-rain.mjs';
import {mountJourney, mountHomecoming} from './act-six-journey.mjs';
import {mountEnding} from './act-six-ending.mjs';
import {atReading} from './at-short.mjs';

function add(root, tag, text = '', className = '') {
  const el = document.createElement(tag);
  el.textContent = text;
  el.className = className;
  root.append(el);
  return el;
}

export const actSixDescriptor = Object.freeze({
  act: 'VI', label: 'Act VI · The Opening of the Ways',
  canOpen: story => actSixWorldView(story).started,
  mount(host, state = {}) {
    const el = add(host, 'h2', actSixWorldView(state.story).ended ? 'The Ways are open' : 'The Opening of the Ways');
    return () => el.remove();
  },
});

export function attachActSix(scene, round, farms, refresh, audio, keeper) {
  const dialog = add(document.body, 'dialog');
  dialog.id = 'act-six';
  dialog.setAttribute('aria-labelledby', 'a6-title');
  const raw = () => farms.effectiveStoryRaw();
  const view = () => actSixWorldView(round.story, raw(), new Date().getMonth());
  let content, opener, visit = 0;
  function button(root, id, label, click, primary = false) {
    const b = add(root, 'button', label, primary ? 'a6-primary' : '');
    b.type = 'button';
    b.id = 'a6-' + id;
    b.onclick = () => { if (dialog.open && dialog.contains(b)) click(); };
    return b;
  }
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
    if (!dialog.open) return;
    audio.stopHearing();
    dialog.close();
    dialog.replaceChildren();
    if (restore) {
      const prior = opener?.isConnected && !opener.closest('dialog:not([open])') ? opener : document.getElementById('story-tag');
      prior?.focus({preventScroll: true});
    }
    opener = null;
  }
  dialog.addEventListener('click', e => {
    if (e.target.closest('button, summary')) audio.stopHearing();
  }, true);
  dialog.oncancel = e => { e.preventDefault(); close(); };

  function show(code) {
    audio.stopHearing();
    dialog.replaceChildren();
    const state = view();
    const head = add(dialog, 'div', '', 'a6-head');
    const title = add(head, 'h1', content.title);
    title.id = 'a6-title';
    title.tabIndex = -1;
    button(head, 'close', 'Close', () => close());
    const tools = add(dialog, 'div', '', 'a6-actions');
    const voice = add(dialog, 'p');
    voice.setAttribute('role', 'status');
    const root = add(dialog, 'section');
    const foot = add(dialog, 'div', '', 'a6-actions');
    const hear = words => { void audio.read(null, words, voice); };
    if (code !== 'ending') button(tools, 'hear', 'Hear', () => {
      // The English reader must not pronounce the French comparison cards.
      const lines = [...root.querySelectorAll('h2,p,blockquote,summary,#a6-parcels b,button[id^=a6-way-],button[data-hour]')].filter(el =>
        !el.closest('[lang=fr],#a6-warning-note') && el.getClientRects().length);
      hear(lines.map(el => el.innerText).join(' '));
    });
    button(tools, 'keeper', 'Keeper’s Pages', () => { close(false); keeper(); });
    const status = add(tools, 'span');
    status.id = 'a6-save';
    status.setAttribute('role', 'status');
    const update = () => { status.textContent = document.getElementById('visit-status').textContent; };
    update();
    void farms.finishWrites().then(update);

    const go = (id, label, destination, primary = false) =>
      button(foot, id, label, () => show(destination), primary);
    if (code === 'exchange') {
      mountExchange({root, content: atReading(content, farms.preferences.reading), view: state});
      go('routes', 'Compare the three Ways', 'routes', true);
    } else if (code === 'routes') {
      mountRoutes({root, content, view: state});
      study(root, 'bridge-trips', 'Test the bridge road', node => mountDeck(node, farms.preferences, true));
      mountPlan(root, 'clock', farms.preferences);
      if (!state.ended) {
        add(root, 'h2', 'Which plan will you keep?');
        add(root, 'p', 'Trade every week with letters, apples, honey and reeds. Or start small with one Way, apples up and reeds down.');
        const note = add(root, 'p');
        note.setAttribute('role', 'status');
        for (const [key, label] of [['full','Keep it'], ['small','Make it smaller']]) {
          button(foot, key, label, () => {
            if (apply(keepExchangePlan(round.story, key))) show(state.journey ? 'supper' : state.warned ? 'water' : 'warning');
          }, true);
        }
        button(foot, 'later', 'Not yet', () => { note.textContent = 'The map can wait. Come back when you’re ready.'; });
      }
      go('review-letter', 'Nuria’s letter', 'exchange');
    } else if (code === 'warning') {
      mountWarning(root);
      button(foot, 'warn', 'Send warning', () => {
        if (apply(sendRainWarning(round.story))) show('water');
      }, true);
      go('review-routes', 'Change the exchange plan', 'routes');
    } else if (code === 'water' || code === 'plain') {
      if (state.rain.canOfferReplacement && !state.journey && code !== 'plain') {
        add(root, 'h2', 'An empty pin');
        add(root, 'p', 'Dot checks the library wall. “The plan from the meeting is missing. Which one was it?”');
        add(root, 'p', 'Put one plan back for good or leave the pin empty.');
        for (const [id, label] of [['wall','The Wall'], ['sponge','The Sponge'], ['some-of-each','Some of Each'], ['plain','Let the water come']]) {
          button(foot, 'use-' + id, label, () => {
            if (id === 'plain') show('plain');
            else if (apply(chooseRainPlan(round.story, raw(), id))) show('water');
          });
        }
      } else {
        add(root, 'p', 'The warning is on its way to Léon.');
        mountWater(root, atReading(content, farms.preferences.reading), state);
        if (!state.ended) go('journey', 'The first journey', 'journey', true);
      }
    } else if (code === 'journey') {
      mountJourney(root, state.plan);
      button(foot, 'send', 'Send the first parcel', () => {
        if (apply(sendFirstParcel(round.story))) {
          show('supper');
          if (!state.journey) audio.moment(6, dialog);
        }
      }, true);
    } else if (code === 'supper') {
      mountHomecoming(root);
      button(foot, 'letter', 'Read Hollis’s letter', () => {
        if (apply(state.pageNeedsRecovery ? revealPage(round.story, 6) : endAct(round.story, 'VI'))) show('ending');
      }, true);
    } else if (code === 'ending') {
      mountEnding(root, atReading(content, farms.preferences.reading), state, hear);
      button(foot, 'play', 'Back to Willowbank', () => close(), true);
      go('review-rain', 'Revisit the rain', 'water');
      go('review-routes', 'See the Ways', 'routes');
    }
    if (!state.ended && ['water', 'plain', 'journey', 'supper'].includes(code)) {
      go('review-routes', 'Change the exchange plan', 'routes');
    }
    if (state.ended && state.page && code !== 'ending') go('again', 'Read Page 6', 'ending');
    title.focus();
    dialog.scrollTop = 0;
  }

  async function open(trigger) {
    if (dialog.open || (!view().started && !view().canStart)) return;
    const request = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    opener = trigger;
    const wait = add(dialog, 'h1', 'Opening…');
    wait.id = 'a6-title';
    button(dialog, 'close', 'Close', () => close());
    dialog.showModal();
    try {
      content ??= await readContent(new URL('./content/act-six.json', import.meta.url));
    } catch {
      if (request === visit) wait.textContent = 'The page is still drying. Try again soon.';
      return;
    }
    if (request !== visit || !dialog.open) return;
    if (!view().started && !apply(startAct(round.story, 'VI'))) return close();
    const v = view();
    show(v.ended && v.page ? 'ending' : v.pageNeedsRecovery || v.canEnd ? 'supper' :
      v.warned && v.plan ? 'water' : v.plan ? 'warning' : 'exchange');
  }
  return {open, active: () => dialog.open, reset: () => close(false)};
}
