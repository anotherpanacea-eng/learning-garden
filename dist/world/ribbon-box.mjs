import {ford, matchRibbon, puzzles, ribbonStrip} from './ribbon-box-core.mjs';

const marks = {red: '♥', blue: '◆', gold: '★'};
const names = {red: 'red heart', blue: 'blue diamond', gold: 'gold star'};
const phrases = {aba:'Red, gold, red', aab:'Red, red, gold', abc:'Red, gold, blue'};
const anchors = {stones:'Stones', claps:'Claps', stripes:'Stripes'};
const plans = {trace:'Trace the pattern', short:'Find the shortest repeat', say:'Say it aloud'};
const cue = {
  trace: 'Follow the stitches with a finger. Which stamp begins each group?',
  short: 'Try groups of one, two, then three. Which fits all the way along?',
  say: 'Call out each stamp. Keep the beat, even across the gap.',
  free: 'Which stamp would you stitch into the gap?',
};

function strip(puzzle, tile, hint, fits) {
  const row = ribbonStrip(puzzle, tile);
  const description = row.map((t,i) => !t ? 'gap' : (i === puzzle.gap ? 'your ' : '') + names[t]);
  const label = hint ? [0,3,6].map((start, i) =>
    'Group ' + (i + 1) + ': ' + description.slice(start, start + 3).join(', ')).join('. ') : description.join(', ');
  const groups = [0,3,6].map(start => {
    const tiles = row.slice(start,start+3).map((t,j) => {
      const i = start + j;
      return `<span class="rb-stamp ${t ?? ''} ${i === puzzle.gap ? 'rb-seam' : ''}" style="--i:${i}">${marks[t] ?? '?'}</span>`;
    });
    return `<span class="rb-unit">${tiles.join('')}</span>`;
  });
  return `<div class="rb-strip ${hint ? 'rb-guided' : ''} ${fits ? 'rb-stitched' : ''} ${puzzle === ford ? 'rb-faded' : ''}"
    role="img" aria-label="From the left clasp: ${label}">${groups.join('')}</div>`;
}

// A stitched bow at the clasp shows what Bramble made, even in silent play.
const bow = `<svg aria-hidden="true" viewBox="0 0 68 52" width="56" height="43" fill="#d34e48"
  stroke="#632e2b" stroke-width="2.4" stroke-linejoin="round">
  <path d="M30 19Q28 34 9 40L20 42L22 50Q36 39 35 21L38 20Q39 38 57 46L56 37L66 34Q48 34 39 16Z"/>
  <path d="M33 15Q0 -11 4 16Q1 39 33 23Q68 40 64 16Q67 -11 33 15Z"/>
  <path d="M11 9Q17 7 27 16M56 9Q50 7 40 16" fill="none" stroke="#ffbf86" stroke-linecap="round"/>
  <path d="M18 19L31 20M50 19L37 20"/>
  <rect x="27" y="12" width="14" height="15" rx="4" fill="#f5b43e"/>
</svg>`;

export function attachRibbonBox(round, farms) {
  const box = document.createElement('dialog');
  box.id = 'ribbon-box';
  box.setAttribute('aria-labelledby', 'rb-title');
  box.innerHTML = `
    <div class="rb-row"><h1 id="rb-title" tabindex="-1">Bramble’s ribbon box</h1>
      <button id="rb-close" aria-label="Close ribbon box">×</button></div>
    <div class="rb-scroll">
      <div id="rb-bonus">A tucked card! Mend the faded ribbon on Pip’s bag.</div>
      <div id="rb-page"></div>
      <div id="rb-status" role="status"></div>
      <div class="rb-row rb-tools">
        <button id="rb-hint">Hint</button><button id="rb-demo">Show me</button>
        <button id="rb-reset">Pause & reset</button>
      </div>
      <div class="rb-row rb-end"><button id="rb-pin">Tuck this rule card</button>
        <button id="rb-next">Next strip</button></div>
      <small id="rb-note" role="status"></small>
    </div>`;
  const find = id => box.querySelector('#rb-' + id);
  const page = find('page');
  let opener, deck, index, draft, demo;
  const puzzle = () => deck[index];
  function reset() {
    draft = {anchor:null, plan:null, tile:null, rule:null, hint:false};
    demo = false;
  }

  function feedback() {
    const {tile, rule, hint} = draft;
    const {tileFits, phraseFits, compare} = matchRibbon(puzzle(), tile, rule);
    const notes = [];
    if (hint) notes.push('Compare the first two groups of three. Each holds one repeat.');
    if (tile) notes.push(tileFits ? 'The stitch holds!' :
      `A snag! Compare your stamp with stamp ${compare + 1} from the clasp.`);
    if (rule) notes.push(phraseFits ? 'Your words fit from the clasp.' :
      'Try reading your words from the left clasp.');
    if (tileFits && phraseFits) return puzzle() === ford ?
      'The stitch holds! Pip ties it on. “My bag needed a belt.”' : 'The stitch holds! Bramble ties a bow for Pip.';
    return notes.join(' ');
  }

  function draw() {
    const {tile,rule,plan,anchor,hint} = draft;
    const showStrip = plan && !demo;
    find('bonus').hidden = puzzle() !== ford || demo;
    for (const id of ['hint','reset']) find(id).hidden = !showStrip;
    find('demo').hidden = demo;
    find('next').hidden = demo;
    find('status').textContent = showStrip ? feedback() : '';
    if (showStrip) {
      const {tileFits, phraseFits} = matchRibbon(puzzle(), tile, rule);
      if (tileFits && phraseFits) find('status').insertAdjacentHTML('afterbegin', bow);
    }
    if (demo) {
      const spare = {rule:'spare', gap:8};
      page.innerHTML = `<h2>Bramble’s spare lid</h2>
        <p>“I tried a gold star three times. Same snag every time!”</p>
        ${strip(spare, 'gold', false, false)}
        <p>“Wait. My woven border repeats. I’ll trace one group.”</p>
        ${strip(spare, 'red', true, true)}
        <p>“Two blue diamonds, one red heart. A heart fits here.”</p>
        <button id="rb-back">Back to my box</button>`;
    } else if (!anchor) {
      page.innerHTML = `<div class="rb-tale">
          <p>Bramble opens her grandmother’s box.</p>
          <p>“Three tries with the same tile! I’ll just try harder.”</p></div>
        ${strip(puzzle(), null, false, false)}
        <h2>Where have you seen or heard a pattern?</h2>
        <div class="rb-row">${Object.entries(anchors).map(([key,name]) =>
          `<button data-anchor="${key}">${name}</button>`).join('')}</div>
        <p>Check one group. Ask Bramble for a clue if you like.</p>
        <button id="rb-free">Just play</button>`;
      const bramble = document.querySelector('#bramble-visit svg');
      if (bramble) page.querySelector('.rb-tale').prepend(bramble.cloneNode(true));
    } else if (!plan) {
      page.innerHTML = `<p>${anchors[anchor]} can repeat. A ribbon can too.</p>
        ${strip(puzzle(),null,false,false)}
        <h2>What could Bramble try first?</h2>
        <div class="rb-stack">${Object.entries(plans).map(([key,name]) =>
          `<button data-plan="${key}">${name}</button>`).join('')}
          <button id="rb-free">Just play</button></div>`;
    } else {
      const fits = matchRibbon(puzzle(), tile, rule);
      page.innerHTML = `<h2>${puzzle().name}</h2>
        <p>${cue[plan]}</p>
        ${strip(puzzle(), tile, hint, fits.tileFits)}
        <div class="rb-row rb-tray" role="group" aria-label="Patch the gap">
          ${puzzle().tray.map(t => `<button data-tile="${t}" aria-label="${names[t]}" aria-pressed="${t === tile}">
           <span class="rb-stamp ${t}" aria-hidden="true">${marks[t]}</span>${t}</button>`).join('')}
        </div>
        <h2>What repeats from the left clasp?</h2>
        <div class="rb-row" role="group" aria-label="Describe the rule">
          ${puzzle().choices.map(r => `<button data-rule="${r}" aria-pressed="${r === rule}">${phrases[r]}</button>`).join('')}
        </div>`;
    }
  }

  function startPage() {
    draw();
    box.querySelector('.rb-scroll').scrollTop = 0;
    find('title').focus({preventScroll:true});
  }

  function close() {
    if (!box.open) return;
    box.close();
    box.remove();
    page.replaceChildren();
    draft = deck = null;
    if (opener?.isConnected) opener.focus({preventScroll:true});
    opener = null;
  }

  box.addEventListener('cancel', event => { event.preventDefault(); close(); });
  box.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b) return;
    const {anchor,plan,tile,rule} = b.dataset;
    if (b.id === 'rb-close') return close();
    if (b.id === 'rb-pin') {
      if (!round.worldMarks?.boxPatternRule) {
        round.worldMarks = {...round.worldMarks, boxPatternRule:true};
        farms.changed();
      }
      find('note').textContent = farms.temporary ? 'Tucked for this visit. Keep this farm to take it with you.' :
        'Tucked in the box. Open it again for the faded ribbon.';
      find('note').scrollIntoView({block:'nearest'});
      return;
    }
    if (tile || rule) {
      if (tile) draft.tile = tile;
      if (rule) draft.rule = rule;
      draw();
      page.querySelector(tile ? `[data-tile="${tile}"]` : `[data-rule="${rule}"]`).focus({preventScroll:true});
      return;
    }
    if (b.id === 'rb-hint') {
      draft.hint = true;
      draw();
      page.querySelector('.rb-strip').setAttribute('tabindex','-1');
      page.querySelector('.rb-strip').focus();
      return;
    }
    if (b.id === 'rb-demo') demo = true;
    if (b.id === 'rb-back') demo = false;
    if (b.id === 'rb-reset') reset();
    if (b.id === 'rb-next') {
      index = (index + 1) % deck.length;
      reset();
    }
    if (anchor) draft.anchor = anchor;
    if (plan) draft.plan = plan;
    if (b.id === 'rb-free') {
      draft.anchor ||= 'free';
      draft.plan = 'free';
    }
    startPage();
    if (b.id === 'rb-back') find('demo').focus();
  });
  return {
    open(trigger) {
      if (box.open) return;
      deck = round.worldMarks?.boxPatternRule ? [ford, ...puzzles] : puzzles;
      index = 0;
      find('note').textContent = '';
      opener = trigger;
      reset();
      document.body.append(box);
      box.showModal();
      startPage();
    },
    close, active: () => box.open,
  };
}
