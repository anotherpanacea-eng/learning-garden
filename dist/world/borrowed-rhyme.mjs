import {bank, first, limit, march, quiet, rehearsal, repeat, rest} from './borrowed-rhyme-core.mjs';
import {duck, foot, pot} from './borrowed-rhyme-art.mjs';

const directions = {
  short: ['Mira needs a duck march. Step once for each beat.', 'One duck is leaving. Step a goodbye.'],
  original: ['“Four footprints,” says Mira, “and rather a lot of ducks.” Press Step to march them on before the show.',
    '“One duck is going away,” says Mira. “Will you give her the same march for goodbye?”'],
  longer: ['Mira needs a duck parade before the show. Press Step for each beat. Let a few words ride on one step, or try another rhythm out loud.',
    'The last duck is going away. Try the same rhythm for a goodbye. Would you leave a little silence where she stood?'],
};
const boots = ['Boots by the', 'door,', 'boots on the', 'floor.'];
const samples = [march, [march[0], march[1], 'splat!', march[2], march[3]], repeat, quiet];
const labels = ['The march', 'A wet rhyme', 'A repeat', 'A quiet goodbye'];

export function mountRhyme(root, prefs) {
  const poem = rehearsal();
  let covered = false, example = 0;
  const find = selector => root.querySelector(selector);
  root.innerHTML = `
    <div class="wb-row" role="group" aria-label="Directions">
      <button data-reading="short">Short</button>
      <button data-reading="original">Original</button>
      <button data-reading="longer">Longer</button>
    </div>
    <p data-direction></p>
    <div class="wb-row" role="group" aria-label="Choose a poem to perform">
      <button data-mood="march">March</button><button data-mood="farewell">Farewell</button>
      <button data-cover>Cover</button>
    </div>
    <div class="br-stage">
      <div class="br-valance">${duck(false, false)}<b data-scene></b>${pot}</div>
      <div class="br-verse"></div>
      <ol class="br-feet" aria-label="Four footprints"></ol>
      <div class="br-pond"></div>
    </div>
    <div class="wb-row"><button data-step>Step</button><button data-rewind>Rewind</button></div>
    <p data-beat role="status"></p>
    <details>
      <summary>Get ready with Mira</summary>
      <p>Say coat, boat, cart. Listen to the ends. In Mira’s voice, coat and boat rhyme. Cart ends with a different sound before the t. How do they sound to you?</p>
      <p>Try your own pair away from the screen. A helper can say them too. Only your ears can tell.</p>
      <p>One way to walk four strong beats</p>
      <div class="br-example">${boots.map(word => `<span>${word}</span>`).join(' ')}</div>
      <button data-demo>Step with Mira</button>
      <span data-demo-beat role="status"></span>
    </details>
    <div class="br-edit">
      <b data-count></b>
      <div class="wb-row br-line" role="group" aria-label="Pick a beat in line two"></div>
      <p data-picked role="status"></p>
      <div class="wb-row">
        <button data-edit="earlier">← Earlier</button><button data-edit="later">Later →</button>
        <button data-edit="double">Double</button><button data-edit="remove">Remove</button>
      </div>
      <details open>
        <summary>Add a beat</summary>
        <div class="wb-row br-box">${bank.map((word, i) => `<button data-add="${i}">+ ${word}</button>`).join('')}</div>
      </details>
      <details>
        <summary>Try another ending</summary>
        <p>Read them aloud or step through one. Only “Use this line” replaces your ending.</p>
        ${samples.map((line, i) => `<div class="br-sample"><b>${labels[i]} · ${line.length} beats</b>
          <p>${line.join(' ')}</p>
          <button data-preview="${i}" aria-label="Try a beat · ${labels[i]}">Try a beat</button>
          <button data-use="${i}" aria-label="Use this line · ${labels[i]}">Use this line</button><p role="status"></p></div>`).join('')}
      </details>
      <p>Pick March or Farewell and perform it as it is, or change it first. Both poems stay here until you leave the Loft.</p>
    </div>`;

  const editor = find('.br-edit');
  const pieces = editor.querySelector('.br-line');
  const picked = editor.querySelector('[data-picked]');
  const beat = find('[data-beat]');
  let level = Object.hasOwn(directions, prefs.reading) ? prefs.reading : 'original';
  const reading = key => {
    level = key;
    for (const b of root.querySelectorAll('[data-reading]')) b.setAttribute('aria-pressed', b.dataset.reading === key);
    find('[data-direction]').textContent = directions[key][Number(poem.mood === 'farewell')];
  };

  function stage() {
    const farewell = poem.mood === 'farewell';
    const second = poem.position > 4;
    const n = second ? poem.position - 4 : poem.position;
    const words = second ? poem.line : first[poem.mood];
    const line = second ? 'Line two' : 'Line one';
    find('.br-stage').classList.toggle('br-night', farewell);
    find('[data-scene]').textContent = line;
    find('.br-verse').innerHTML = covered ? 'Behind the curtain' :
      `${first[poem.mood].join(' ')}<br>${poem.line.join(' ') || '(An empty line)'}`;
    const cell = i => {
      if (i >= n) return `<li>${foot}${i + 1}</li>`;
      const silent = !covered && words[i] === rest;
      return `<li aria-current="${i === n - 1 ? 'step' : 'false'}">${duck(silent, farewell)}${covered ? i + 1 : words[i]}</li>`;
    };
    find('.br-feet').innerHTML = [0, 1, 2, 3].map(cell).join('');
    find('.br-pond').classList.toggle('br-deep', poem.line.length > 4);
    find('.br-pond').innerHTML = n > 4 ?
      `<ol aria-label="Puddle" start="5">${words.slice(4, n).map((_, i) => cell(i + 4)).join('')}</ol>` :
      'Puddle for beats past four';
    if (!n) beat.textContent = covered ? 'Curtain down. Step from memory.' : 'The first duck is already leaning.';
    else {
      const word = words[n - 1];
      const sound = covered ? '' : word === rest ? ' · silent rest' : ' · ' + word;
      beat.textContent = `${line} · Beat ${n}${sound}${n > 4 ? (covered || word === rest ? ' · Puddle' : ' · Splash!') : ''}${poem.done ? ' · End' : ''}`;
    }
    find('[data-step]').textContent = poem.done ? 'Step again' : 'Step';
  }

  function editLine(message) {
    const {line, picked: index} = poem;
    pieces.innerHTML = line.map((word, i) =>
      `<button data-pick="${i}" aria-pressed="${i === index}">${word}</button>`).join('');
    editor.querySelector('[data-count]').textContent = `Line two · ${line.length} of ${limit} beats`;
    picked.textContent = message || (index >= 0 ? `Beat ${index + 1} · ${line[index]}` :
      line.length ? 'Pick a beat to move, double or remove.' : 'Add a beat or leave the line empty.');
  }

  function choose(mood) {
    poem.switchTo(mood);
    for (const b of root.querySelectorAll('[data-mood]')) b.setAttribute('aria-pressed', b.dataset.mood === mood);
    reading(level);
    editLine();
    stage();
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const d = button.dataset;
    if (d.reading) return reading(d.reading);
    if (d.mood) return choose(d.mood);
    if ('demo' in d) {
      const steps = find('.br-example').children;
      for (const step of steps) step.removeAttribute('aria-current');
      steps[example].setAttribute('aria-current', 'step');
      find('[data-demo-beat]').textContent = `Beat ${example + 1} · ${boots[example]}`;
      example = (example + 1) % boots.length;
      return;
    }
    if ('preview' in d) {
      const line = samples[d.preview];
      const i = Number(d.index || 0);
      button.parentNode.querySelector('[role=status]').textContent =
        `Beat ${i + 1} · ${line[i]}${i >= 4 ? ' · Splash!' : ''}`;
      d.index = (i + 1) % line.length;
      return;
    }
    if ('step' in d) {
      if (poem.done) poem.rewind();
      poem.step();
    } else if ('rewind' in d) poem.rewind();
    else if ('cover' in d) {
      covered = !covered;
      button.textContent = covered ? 'Reveal' : 'Cover';
      if (covered) editor.remove();
      else root.append(editor);
    } else if ('pick' in d) {
      poem.pick(Number(d.pick));
      editLine();
      pieces.children[poem.picked].focus({preventScroll: true});
      return;
    } else if ('use' in d) {
      poem.use(samples[d.use]);
      editLine();
      find('[data-step]').focus();
    } else {
      const message = poem.edit(d.edit || 'add', bank[d.add]);
      editLine(message);
    }
    stage();
  });
  choose('march');
}
