import {mountRibbonCut} from './ribbon-cut.mjs';
import {study} from './workshop.mjs';
import {mountPlan} from './plan-ahead.mjs';
import {playPreferences} from './farm-data.mjs';
import {choices, example, move, opening, rate, tally} from './market-rate-core.mjs';
import {mountReedMat} from './reed-trade.mjs';
import {stamp} from './paint.mjs';

// Both entrances open a fresh mat. Only the explicit offer can change a story.
export function attachFloatingMarket(scene, round, audio, onHandback, chapter) {
  const panel = document.createElement('dialog');
  panel.id = 'boats';
  panel.setAttribute('aria-labelledby', 'boats-title');
  panel.innerHTML = `
    <div class="dialog-heading">
      <h1 id="boats-title" tabindex="-1">Floating market</h1>
      <button id="boats-hear">Hear</button>
      <button id="boats-leave">Leave it</button>
    </div>
    <p id="boats-wait" role="status"></p>
    <div id="boats-extra" hidden></div>
    <div id="boats-game" hidden>
      <div id="boats-guide"><span id="boats-pip"></span><div><p id="boats-intro"></p><b id="boats-rate"></b></div></div>
      <p id="boats-need"></p>
      <p id="boats-call" hidden><span lang="es-ES">¡Pan, cestas, miel!</span> Bread, baskets, honey.</p>
      <div id="boats-board">
        <div><b id="boats-bank"></b><div id="boats-apples" aria-hidden="true"></div></div>
        <div><b>Trade mat</b><div id="boats-slots" aria-hidden="true"></div></div>
        <div><b id="boats-count"></b><div id="boats-reeds" aria-hidden="true"></div></div>
      </div>
      <div role="status" aria-atomic="true">
        <p id="boats-tally"></p>
        <p id="boats-note"></p>
      </div>
      <div class="boats-row" id="boats-edits">
        <button data-move="place">Place a basket</button>
        <button data-move="lift">Take one back</button>
        <button data-move="pull">Pull a lot apart</button>
      </div>
      <div class="boats-row" id="boats-plans">
        <button data-move="supper"></button>
        <button data-move="keeper">Add one more basket</button>
        <button data-move="pip">Bring Pip's three more</button>
        <button data-move="landing">Leave it at the landing</button>
        <button data-move="orchard">Bring it back to the orchard</button>
        <button data-move="later">Decide later</button>
        <button data-move="fresh">Fresh market day</button>
      </div>
      <div id="boats-story" class="boats-row" hidden>
        <button id="act3-market-offer" disabled>Offer this load</button>
        <span id="boats-kept" role="status"></span>
      </div>
      <p id="boats-tip" role="status"></p>
      <div class="boats-row" id="boats-help">
        <button id="boats-hint">A hint</button>
        <button id="boats-demo">Show me</button>
      </div>
      <div class="boats-row" id="boats-example">
        <button id="boats-next">Next</button>
        <button id="boats-back">Back to my baskets</button>
      </div>
    </div>`;
  document.body.append(panel);
  const el = name => panel.querySelector('#boats-' + name);
  const control = name => panel.querySelector('[data-move="' + name + '"]');
  el('pip').append(stamp(scene, 'fox', '🦊'));
  let copy, visit, hint, demo, opener, turn = 0;
  const offer = panel.querySelector('#act3-market-offer');
  const started = () => round.story?.acts?.III?.started === true;
  const hasDraft = () => visit.mat.mat > 0 || visit.mat.lots > 0;
  const steps = example();
  const plural = (n, unit) => n + ' ' + unit + (n === 1 ? '' : 's');

  function note(totals, available) {
    if (demo !== null) return copy.demo[demo];
    if (visit.answer) return copy[visit.answer];
    if (visit.parked) return copy.parked;
    if (available.supper) return copy.choice;
    if (available.keeper) return copy.nine;
    if (available.pip) return copy.question;
    if (available.later) return round.spareVisit
      ? (round.spareVisit === 'landing' ? 'Dot still has your first basket at the landing.' :
        'The keeper still has your first basket at the Weekly market.') : copy.ten;
    if (!totals.waiting && totals.baskets === 12) return copy.twelve;
    if (visit.mat.mat) return plural(rate.baskets - visit.mat.mat, 'more basket') + ' to fill this mat.';
    return totals.lots ? 'Each lot sends 3 baskets out and brings 2 bundles back.' : '';
  }

  function render() {
    const showing = demo !== null;
    const mat = showing ? steps[demo] : visit.mat;
    const totals = tally(mat, rate), {lots, bundles, waiting} = totals;
    const available = choices(visit, round.spareVisit);
    el('title').textContent = showing ? 'The trader’s example' : visit.answer ? 'Your receipt' :
      visit.day === 'fresh' ? 'Fresh market day' : 'Floating market';
    el('intro').hidden = showing || visit.day !== 'opening' || totals.baskets !== 9 || waiting !== 9;
    el('need').hidden = showing || visit.day !== 'opening';
    const offered = round.story?.acts?.III?.offers?.includes('market');
    el('call').hidden = el('story').hidden = showing || !started();
    offer.disabled = showing || !started() || !hasDraft();
    offer.textContent = offered ? 'Load offered' : 'Offer this load';
    el('kept').textContent = offered ? 'Dot has your plan for the boat.' : '';
    const parked = !showing && visit.parked;
    el('bank').textContent = mat.bank + (parked ? ' in the skiff' : ' on the bank');
    el('apples').classList.toggle('skiff', parked);
    el('apples').innerHTML = '<i class="apple"></i>'.repeat(mat.bank);
    el('slots').innerHTML = '<i class="apple"></i>'.repeat(mat.mat) + '<i></i>'.repeat(rate.baskets - mat.mat);
    el('reeds').innerHTML = '<span><i></i><i></i></span>'.repeat(lots);
    el('count').textContent = plural(bundles, 'bundle');
    el('tally').textContent = [plural(totals.baskets, 'basket'), plural(lots, 'lot'),
      plural(bundles, 'bundle'), plural(waiting, 'basket') + ' waiting'].join(' · ');
    el('note').textContent = note(totals, available);
    el('tip').textContent = !showing && hint !== null ? copy.hints[hint] : '';
    el('example').hidden = !showing;
    el('next').hidden = demo === steps.length - 1;
    el('help').hidden = el('plans').hidden = showing;
    el('edits').hidden = showing || parked || Boolean(visit.answer);
    control('supper').textContent = parked ? 'Put them back' : 'Set these aside for supper';
    for (const btn of el('plans').children) {
      const key = btn.dataset.move;
      btn.hidden = !available[key] && !(key === 'pip' && totals.baskets === 12);
    }
    const why = {place: 'The bank is empty.', lift: 'The mat is empty.', pull: 'There are no lots yet.',
      pip: 'Pip already brought three baskets.'};
    for (const [key, reason] of Object.entries(why)) {
      const btn = control(key);
      btn.disabled = !available[key];
      if (btn.disabled) btn.setAttribute('aria-description', reason);
      else btn.removeAttribute('aria-description');
    }
  }

  el('extra').addEventListener('click', () => audio.stopHearing());
  panel.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn || !panel.open || !visit || btn.disabled) return;
    if (el('extra').contains(btn)) return;
    if (btn === offer) {
      if (started() && demo === null && hasDraft()) chapter.offer();
      return render();
    }
    if (btn === el('hear')) {
      if (el('game').hidden) return audio.speak(el('extra').innerText);
      const text = ['intro', 'rate', 'need', 'bank', 'tally', 'note', 'tip'].map(el)
        .filter(line => !line.hidden && line.textContent).map(line => line.textContent);
      return audio.speak(text.join(' '));
    }
    audio.stopHearing();
    let focus;
    if (btn === el('demo')) { demo = 0; focus = el('next'); }
    else if (btn === el('back')) { demo = null; focus = el('demo'); }
    else if (btn === el('next') && demo !== null && demo < steps.length - 1) {
      demo++;
      if (demo === steps.length - 1) focus = el('back');
    } else if (demo !== null) return;
    else if (btn === el('hint')) {
      const length = tally(visit.mat, rate).baskets === 10 ? 3 : 2;
      hint = hint === null ? 0 : (hint + 1) % length;
    } else {
      const action = btn.dataset.move;
      const next = move(visit, action, round.spareVisit);
      if (!next) return;
      visit = next;
      hint = null;
      if (action === 'orchard' || action === 'landing') {
        round.spareVisit = action;
        onHandback();
      }
    }
    render();
    if (!focus && (btn.disabled || btn.closest('[hidden]'))) {
      focus = el('plans').querySelector('button:not([hidden]):not(:disabled)') ?? control('place');
      if (!control('place').disabled && !el('edits').hidden) focus = control('place');
    }
    focus?.focus();
  });

  async function open(event) {
    if (panel.open) return;
    const token = ++turn;
    scene.stopWalking();
    audio.stopHearing();
    opener = event;
    opener?.focus({preventScroll: true});
    el('hear').disabled = el('game').hidden = el('extra').hidden = true;
    el('wait').textContent = 'Tying up the boat…';
    el('title').textContent = 'Floating market';
    panel.showModal();
    panel.scrollTop = 0;
    el('title').focus();
    try {
      if (!copy) {
        const response = await fetch(new URL('./content/market-rate.json', import.meta.url));
        if (!response.ok) throw new Error();
        copy = await response.json();
      }
      if (turn !== token) return;
      visit = opening();
      mountReedMat(el('extra'), round, el('game'));
      mountPlan(el('extra'), 'boats', playPreferences(round));
      study(el('extra'), 'ribbon-cut', 'One cut for two bows', node => mountRibbonCut(node, playPreferences(round)));
      el('extra').hidden = false;
      demo = hint = null;
      el('intro').textContent = copy.opening;
      el('rate').textContent = copy.order;
      el('need').textContent = copy.requests;
      render();
      el('wait').textContent = '';
      el('hear').disabled = el('game').hidden = false;
    } catch {
      if (turn === token) el('wait').textContent = 'The boat hasn’t arrived. Try again soon.';
    }
  }

  function close(restore = true) {
    ++turn;
    visit = null;
    el('extra').onclick = null;
    el('extra').replaceChildren();
    if (panel.open) {
      audio.stopHearing();
      panel.close();
      if (restore) chapter.restore(opener);
    }
    opener = null;
  }
  el('leave').onclick = close;
  panel.addEventListener('cancel', e => { e.preventDefault(); close(); });
  panel.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  return {open, close, active: () => panel.open};
}
