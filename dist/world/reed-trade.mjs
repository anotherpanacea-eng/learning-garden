import {playPreferences} from './farm-data.mjs';
import {receipt, response, startTrade, trade} from './reed-trade-core.mjs';

const replies = {
  smaller: 'Six bundles cover the short fence. The last basket goes home. The long fence would need more.',
  short: 'Six bundles. One basket left. It takes three to get another pair. What could the team do?',
  arrived: 'Two baskets arrive. Add them to the one you have and finish the trade.',
  fence: 'Eight bundles cover the long fence. There’s one left for repairs.',
  enough: 'Five would do. Six works too. Dot keeps one for repairs. Supper is safe.',
  over: 'Six is one too many. Undo a trade. Can you land on five?',
  sendNow: 'Six already meets the order. What would you send?',
  next: 'One more pair would still leave you short. Try filling the mat.',
  gap: 'Four, then six. There’s no way to trade for just five in pairs.',
  allowed: 'The next pair takes you to six. “At least five” lets Dot take an extra bundle.',
};

// Both jobs share the same mat and rate. Only the market switches out a quick route.
export function mountReedReturn(parent, round) {
  const box = document.createElement('div');
  parent.append(box);
  mountReedMat(box, round);
}

export function mountReedMat(box, round, quick) {
  const sponge = !quick;
  const prefs = playPreferences(round);
  let words = prefs.reading !== 'short', pictures = prefs.math === 'pictures';
  let state = startTrade(sponge), feedback = '';
  const invitation = sponge ? 'Plan a reed fence' : 'Can Dot get five?';
  box.className = 'reed-job';
  box.innerHTML = `
    <button type="button" data-reed="open" aria-expanded="false">${invitation}</button>
    <div class="reed-practice" hidden>
      <div class="reed-row" role="group" aria-label="Dot’s order" ${sponge ? 'hidden' : ''}>
        <button data-reed="exact">Exactly five</button>
        <button data-reed="minimum">At least five</button>
      </div>
      <p class="reed-goal"></p>
      <p class="reed-rate">Trade 3 baskets for 2 bundles. Whole pairs only.</p>
      <div class="reed-stores" aria-hidden="true">
        <div>Bank<div class="reed-bank"></div></div>
        <div>Mat<div class="reed-mat"></div></div>
        <div>Reeds<div class="reed-pairs"></div></div>
        <div class="reed-supper" hidden>Supper <i class="apple"></i><i class="apple"></i><i class="apple"></i></div>
      </div>
      <div role="status" aria-atomic="true">
        <p class="reed-count"></p>
        <p class="reed-reply"></p>
      </div>
      <button data-reed="try">${sponge ? 'Try it' : 'Try it · Set 3 aside for supper'}</button>
      <div class="reed-work" hidden>
        <div class="reed-row">
          <button data-reed="one">Add 1 basket</button>
          <button data-reed="fill">Fill the mat</button>
          <button data-reed="back">Take 1 back</button>
          <button data-reed="undo">Undo trade</button>
        </div>
        <div class="reed-row">
          <button data-reed="send">Send this load</button>
          <button data-reed="past" ${sponge ? 'hidden' : ''}>The next pair goes past five</button>
          <button data-reed="ask">Ask for 2 baskets</button>
          <button data-reed="reduce">Make a shorter fence</button>
        </div>
        <details>
          <summary>Show me on Pip’s mat</summary>
          Pip has 7 baskets. He trades 3 for two bundles, then 3 for two more.
          He has 4 bundles. His last basket can’t buy a pair on its own.
          <div class="reed-demo" aria-hidden="true">3 → 2 &nbsp; 3 → 2 &nbsp; 1 left</div>
        </details>
      </div>
      <div class="reed-row">
        <button data-reed="words">More words</button>
        <button data-reed="pictures">Pictures</button>
        <button data-reed="reset">Start over</button>
      </div>
    </div>`;
  const get = part => box.querySelector('.reed-' + part);
  const button = key => box.querySelector('[data-reed="' + key + '"]');
  function draw() {
    const {ready, mat, order} = state;
    const {bundles, used, short} = receipt(state);
    const target = order === 'exact' ? 'exactly five' : 'at least five';
    const job = sponge ? 'The Sponge team needs at least seven bundles for a long fence. Are 10 baskets enough?' :
      'Can Dot get ' + target + ' bundles? Keep 3 of 12 baskets for supper.';
    const detail = sponge ? ' The team wants to keep feet off the new reeds. Try a plan here. Your book won’t change.' :
      ' Dot is patching a roof. Exactly means no more and no less. At least means that many or more.';
    get('goal').textContent = job + (words ? detail : '') + (ready ? '' : ' Guess, then try it.');
    for (const key of ['exact', 'minimum']) button(key).setAttribute('aria-pressed', String(order === key));
    button('words').setAttribute('aria-pressed', String(words));
    button('pictures').setAttribute('aria-pressed', String(pictures));
    get('stores').hidden = !pictures;
    get('supper').hidden = sponge || !ready;
    get('bank').innerHTML = '<i class="apple"></i>'.repeat(mat.bank);
    get('mat').innerHTML = '<i class="apple"></i>'.repeat(mat.mat) + '<i></i>'.repeat(3 - mat.mat);
    get('pairs').innerHTML = '<span><i></i><i></i></span>'.repeat(mat.lots);
    get('count').textContent = (ready && !sponge ? 'Supper · 3  |  ' : '') +
      'Bank · ' + mat.bank + '  |  Mat · ' + mat.mat + '  |  Bundles · ' + bundles +
      (ready ? ' — ' + used + ' to market, ' + mat.lots + (mat.lots === 1 ? ' trade' : ' trades') : '');
    get('reply').textContent = feedback;
    button('try').hidden = ready;
    get('work').hidden = !ready;
    button('one').disabled = !mat.bank;
    button('fill').disabled = mat.bank + mat.mat < 3;
    button('back').disabled = !mat.mat;
    button('undo').disabled = !mat.lots;
    button('ask').hidden = button('reduce').hidden = !short;
  }
  box.onclick = event => {
    const btn = event.target.closest('[data-reed]');
    if (!btn || btn.disabled) return;
    const key = btn.dataset.reed;
    if (key === 'open') {
      const practice = get('practice');
      practice.hidden = !practice.hidden;
      if (quick) quick.hidden = !practice.hidden;
      btn.textContent = practice.hidden ? invitation : sponge ? 'Fold up the mat' : 'Back to quick trade';
      btn.setAttribute('aria-expanded', String(!practice.hidden));
      return;
    }
    if (key === 'words') words = !words;
    else if (key === 'pictures') pictures = !pictures;
    else if (key === 'reset') {
      state = startTrade(sponge);
      feedback = '';
      box.querySelector('details').open = false;
    } else {
      const next = trade(state, key);
      if (next) state = next;
      const code = response(state, key);
      feedback = code === 'more' ? 'Only ' + receipt(state).bundles + ' bundles. The order needs more.' : replies[code] || '';
    }
    draw();
    if (btn.disabled || btn.closest('[hidden]')) {
      const next = !state.ready ? 'try' : button('one').disabled ? 'send' : 'one';
      button(next).focus();
    }
    if (feedback && key !== 'pictures' && key !== 'words') get('reply').scrollIntoView({block: 'nearest'});
  };
  draw();
}
