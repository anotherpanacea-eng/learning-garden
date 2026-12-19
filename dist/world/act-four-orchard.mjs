import {runTrayComparison, classifyEvidenceCards} from './act-four-core.mjs';

function sortNotes(box, cards) {
  const placements = {};
  const note = box.querySelector('[role=status]');
  for (const {id, text} of cards) {
    const row = document.createElement('div');
    row.className = 'a4-actions';
    row.setAttribute('role', 'group');
    row.setAttribute('aria-label', text);
    const slip = document.createElement('span');
    slip.textContent = text;
    row.append(slip);
    for (const kind of ['saw', 'guessed']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = kind === 'saw' ? 'Saw' : 'Guessed';
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        placements[id] = kind;
        for (const b of row.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === button));
        const result = classifyEvidenceCards(placements, cards);
        if (result.ok) note.textContent = 'The notes tell us what grew there. We still need to find out why the ground is wet.';
        else if (result.mismatched.includes(id)) note.textContent = kind === 'saw'
          ? 'Could you point to what made the puddle? That part is a hunch.'
          : 'Take another look. Could you point to those plants in the orchard?';
        else note.textContent = result.complete ? 'Check the other notes. Which one tries to explain why?' : 'Try another note.';
      };
      row.append(button);
    }
    note.before(row);
  }
}

export function mountOrchard({root, content, view, complete}) {
  const {capacity, priorStored, newRain} = content.trays;
  root.innerHTML = `
    <p id="a4-nuria"></p>
    <p>The orchard keeper points to three apple trees in a puddle. Reeds grow between them.
      “It’s as if the Sponge is trying to come back,” says Nuria.</p>
    <div class="a4-box">
      <p>Which tray will send more water down the slope? Each holds ${capacity} drops and starts with ${priorStored}.
        Give each ${newRain} more. Only the cover changes.</p>
      <details id="a4-example">
        <summary>Show me</summary>
        <p>Pip’s cup holds five drops. Four are in it already. He adds two. One fills the last space and one lands on his toes.</p>
      </details>
      <div class="a4-trays">
        <div id="a4-bare"><strong>Bare slope</strong></div>
        <div id="a4-sponge"><strong>Reed sponge</strong></div>
      </div>
      <div class="a4-actions">
        <button id="a4-drop" type="button">Add 1 to each</button>
        <button id="a4-rain" type="button"></button>
      </div>
      <p class="a4-note" role="status" id="a4-tray-result" tabindex="-1"></p>
    </div>
    <details class="a4-box" id="a4-full">
      <summary>What if both trays start full?</summary>
      <p>Imagine both have ${capacity} drops already. Another ${newRain} fall on each. Would they spill the same amount?</p>
      <div class="a4-actions">
        <button type="button" id="a4-full-same" aria-pressed="false">Same amount</button>
        <button type="button" id="a4-full-different" aria-pressed="false">Different amounts</button>
      </div>
      <p class="a4-note" role="status" id="a4-full-note"></p>
    </details>
    <details class="a4-box" id="a4-notes">
      <summary>Sort the neighbors’ notes</summary>
      <p>What could they see? What did they guess?</p>
      <p class="a4-note" role="status"></p>
    </details>`;
  const get = id => root.querySelector('#a4-' + id);
  get('nuria').textContent = view.seedsOffered
    ? '“Remember those seed bundles?” Nuria waves you over.'
    : '“Look what’s growing here,” says Nuria.';
  const drop = get('drop'), rain = get('rain'), result = get('tray-result');
  let poured = 0;
  function draw() {
    const comparison = runTrayComparison({...content.trays, newRain: poured});
    for (const key of ['bare', 'sponge']) {
      const {storedNew, runoffNew, emptySlots} = comparison[key];
      const tray = get(key);
      tray.querySelector('section')?.remove();
      tray.insertAdjacentHTML('beforeend', `
        <section>
          <div class="a4-wells" aria-hidden="true">
            ${'<i class="a4-old"></i>'.repeat(priorStored)}${'<i class="a4-wet"></i>'.repeat(storedNew)}${'<i></i>'.repeat(emptySlots)}
          </div>
          <div>${priorStored} old + ${storedNew} new</div>
          <div>${emptySlots} empty</div>
          <div class="a4-runoff" aria-hidden="true">${'<i class="a4-wet"></i>'.repeat(runoffNew)}</div>
          <b>${runoffNew} ran off</b>
        </section>`);
    }
    if (poured < newRain) {
      rain.textContent = poured === newRain - 1 ? 'Pour the last drop' : 'Pour all ' + (newRain - poured) + ' left';
      result.textContent = poured ? `${poured} added to each. So far ${comparison.bare.runoffNew} ran off the bare slope and ${comparison.sponge.runoffNew} off the reeds.` : '';
      return;
    }
    drop.disabled = rain.disabled = true;
    rain.textContent = 'Rain finished';
    result.textContent = `Of the ${newRain} new drops, the bare slope kept ${comparison.bare.storedNew} and let ${comparison.bare.runoffNew} run off. The reeds kept all ${comparison.sponge.storedNew}. Our trays can’t tell us when a real flood would reach the mill.`;
    result.focus();
    complete();
  }
  drop.onclick = () => { poured++; draw(); };
  rain.onclick = () => { poured = newRain; draw(); };
  draw();

  // A thought experiment. Only the first pair can contribute to the meeting.
  const same = get('full-same'), different = get('full-different');
  for (const button of [same, different]) {
    button.onclick = () => {
      const full = runTrayComparison({...content.trays, priorStored: capacity});
      same.setAttribute('aria-pressed', String(button === same));
      different.setAttribute('aria-pressed', String(button === different));
      get('full-note').textContent = (button === same ? 'They match. ' : 'Even the reeds have no room left. ') +
        `The bare tray spills ${full.bare.runoffNew}. The reed tray spills ${full.sponge.runoffNew} too.`;
    };
  }
  sortNotes(get('notes'), content.cards);
}
