import {mountCrate} from './last-crate.mjs';
import {study} from './workshop.mjs';
import {addProof} from './proof-desk.mjs';
import {readContent} from './core.mjs';
import {startAct, revealPage, chooseActFivePath, recordActFiveStep, endActFive} from './story-layer-core.mjs';
import {actFiveWorldView, pathProgress} from './act-five-core.mjs';
import {boundPicture} from './act-five-props.mjs';
import {add, button, mountPath} from './act-five-paths.mjs';
import {mountReedReturn} from './reed-trade.mjs';
import {mountDispatch} from './headline.mjs';
import {playPreferences} from './farm-data.mjs';
import {mountShower} from './second-shower.mjs';
import {mountReturns} from './returns.mjs';
import {mountLedger} from './missing-date.mjs';

export const actFiveDescriptor = Object.freeze({
  act: 'V', label: 'Act V · A Question of Your Own',
  canOpen: story => actFiveWorldView(story).started,
  mount(root, state = {}) {
    const box = add(root, 'section');
    add(box, 'h2', 'Act V · A Question of Your Own');
    add(box, 'p', actFiveWorldView(state.story).ended ? 'Page bound' : 'Blank Pages');
    return () => box.remove();
  },
});

export function attachActFive(scene, round, farms, refresh, audio, keeper, finale) {
  const dialog = add(document.body, 'dialog');
  dialog.id = 'act-five';
  dialog.setAttribute('aria-labelledby', 'a5-title');
  const view = () => actFiveWorldView(round.story, farms.effectiveStoryRaw(), new Date().getMonth());
  let content, opener, browse, visit = 0;
  function saveStatus() {
    const el = dialog.querySelector('#a5-save');
    if (!el) return;
    const read = () => { el.textContent = document.getElementById('visit-status').textContent; };
    read();
    void farms.finishWrites().then(read);
  }
  function apply(next) {
    if (!dialog.open || browse || !next) return false;
    if (round.story !== next) {
      round.story = next;
      farms.changed();
      refresh();
      saveStatus();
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
      const target = opener?.isConnected && !opener.closest('dialog:not([open])') ? opener : document.getElementById('story-tag');
      target?.focus({preventScroll: true});
    }
    opener = null;
  }
  dialog.oncancel = e => { e.preventDefault(); close(); };
  dialog.addEventListener('click', e => {
    if (e.target.closest('button, summary')) audio.stopHearing();
  }, true);

  function binding(root, path) {
    add(root, 'p', 'Bind one project to finish this chapter. Once it’s bound, you can still try every table.');
    const bind = button(root, 'bind-' + path.id, 'Bind this page · ' + path.title, () => {
      const state = view();
      if (!bind.isConnected || !state.canEnd || !state.bindablePaths.includes(path.id)) return;
      if (apply(endActFive(round.story, path.id))) {
        show('ending', state.seasonCode);
        audio.moment(5, dialog);
      }
    }, true);
    bind.dataset.a5Bind = path.id;
  }
  function invitations(root, state) {
    if (browse || state.frozen) {
      add(root, 'p', 'Try any table. Nothing you try here will change the book.');
      if (!browse) button(root, 'replay', 'Read the bound page', () => show('ending'));
    } else {
      const leaf = add(root, 'div', '', 'a5-paper');
      add(leaf, 'h2', 'Page 5 · ' + content.page);
      add(leaf, 'p', content.opening);
      if (playPreferences(round).reading !== 'short') add(leaf, 'p', content.longer);
      add(leaf, 'strong', 'Choose one question. You can swap and come back.');
    }
    const grid = add(root, 'div', '', 'a5-grid');
    for (const path of content.paths) {
      const card = add(grid, 'article', '', 'a5-paper');
      const buttonPath = button(card, 'path-' + path.id, path.title, () => {
        if (!buttonPath.isConnected) return;
        if (browse || state.frozen || apply(chooseActFivePath(round.story, path.id))) show(path.id);
      });
      buttonPath.dataset.a5Path = path.id;
      add(card, 'p', path.ask);
      if (browse || state.frozen) continue;
      const progress = pathProgress(round.story, path.id);
      if (progress.complete) binding(card, path);
      else if (progress.made) add(card, 'strong', progress.change ? 'Next · Pick a limit' : 'Next · Change it or keep it');
      else if (state.activePath === path.id) add(card, 'strong', 'Your open question');
    }
  }
  function ending(root, state, season) {
    const leaf = add(root, 'section', '', 'a5-paper');
    leaf.id = 'a5-ending';
    add(leaf, 'h2', 'A Question of Our Own');
    const kept = state.keptSummary;
    if (kept) {
      const path = content.paths.find(p => p.id === kept.id);
      leaf.append(boundPicture(path));
      add(leaf, 'h3', path.title);
      add(leaf, 'p', path.ask);
      const last = path.limits.find(l => l.id === kept.limit);
      if (last) add(leaf, 'blockquote', last.text);
    }
    add(leaf, 'p', 'Your project is bound into the Keeper’s Pages.');
    if (season) add(leaf, 'p', content.seasons[season]).id = 'a5-season';
    add(leaf, 'p', 'Mira runs her finger down the spine. “Here’s where Hollis stopped writing.” Pip slides his paw down one more stitch.');
    add(leaf, 'p', 'Open the Keeper’s Pages and wind the music box. Someone’s playing along.');
    button(leaf, 'next', round.story.acts.VI?.started ? 'Revisit Act VI' : 'Continue · The Opening of the Ways', () => {
      const trigger = opener;
      close(false);
      finale(trigger);
    }, true);
  }
  function show(code, season) {
    audio.stopHearing();
    const state = view();
    const path = content.paths.find(p => p.id === code);
    dialog.replaceChildren();
    const head = add(dialog, 'div', '', 'a5-head');
    const title = add(head, 'h1', path?.title ?? (browse ? 'Blank Pages table' : 'Act V · ' + content.title));
    title.id = 'a5-title';
    title.tabIndex = -1;
    button(head, 'close', 'Close', () => close());
    const tools = add(dialog, 'div', '', 'a5-actions');
    const voice = add(dialog, 'p');
    voice.setAttribute('role', 'status');
    const body = add(dialog, 'section');
    if (path || code === 'ending') button(tools, 'back', 'All six invitations', () => show('list'));
    button(tools, 'hear', 'Hear', () => { void audio.read(null, body.innerText, voice); });
    if (!browse) {
      button(tools, 'keeper', 'Keeper’s Pages', () => { close(false); keeper(); });
      const status = add(tools, 'span');
      status.id = 'a5-save';
      status.setAttribute('role', 'status');
      saveStatus();
    }
    if (!browse && state.pageNeedsRecovery) {
      button(body, 'recover', 'Open Page 5', () => {
        if (apply(revealPage(round.story, 5))) show(state.ended ? 'ending' : 'list');
      }, true);
    } else if (path) {
      mountPath({
        root: body, path, readonly: browse || state.frozen, binding,
        practice(table) {
          const prefs = playPreferences(round);
          const planFirst = prefs.math === 'plan' && path.id === 'sponge-again';
          if (planFirst) mountReturns(table, prefs, path.id);
          if (path.id === 'sponge-again') {
            mountReedReturn(table, round);
            mountShower(table, prefs, true);
          }
          if (path.id === 'gazette') {
            mountDispatch(table, prefs.reading);
            mountLedger(table, prefs, true);
            study(table, 'crate-cast', 'Check the opening night report', node => mountCrate(node, prefs, true));
            addProof(table, prefs, false, audio.stopHearing);
          } else if (path.id === 'travelling-show') {
            addProof(table, prefs, true, audio.stopHearing);
          }
          if (!planFirst) mountReturns(table, prefs, path.id);
        },
        progress: () => pathProgress(round.story, path.id),
        record: (step, value) => body.isConnected && apply(recordActFiveStep(round.story, path.id, step, value)),
      });
    } else if (code === 'ending' && state.ended && !browse) ending(body, state, season);
    else invitations(body, state);
    title.focus();
    dialog.scrollTop = 0;
  }

  async function open(trigger, preview = false) {
    if (dialog.open || (!preview && !view().started && !view().canStart)) return;
    const request = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    opener = trigger;
    browse = preview;
    const wait = add(dialog, 'h1', 'Opening…');
    wait.id = 'a5-title';
    button(dialog, 'close', 'Close', () => close());
    dialog.showModal();
    try {
      content ??= await readContent(new URL('./content/act-five.json', import.meta.url));
    } catch {
      if (request === visit) wait.textContent = 'The page is still drying. Try again soon.';
      return;
    }
    if (request !== visit || !dialog.open) return;
    if (!browse && !view().started && !apply(startAct(round.story, 'V'))) return close();
    show(!browse && view().ended ? 'ending' : 'list');
  }
  return {open, active: () => dialog.open, reset: () => close(false)};
}
