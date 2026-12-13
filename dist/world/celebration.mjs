import {actTwoContent as story} from '../act-two-content.mjs';
import {townFilm, bindTownFilm, stopTownFilm} from '../town-film.mjs';
import {showPicture} from './paint.mjs';
import {paintShow} from './loft-stage.mjs';

const {celebration, page, letter} = story;
const panels = {party: celebration.title, ledger: page.title, letter: letter.title};
const pageButton = (id, label) => `<button type="button" id="celebration-${id}" data-part="${id}">${label}</button>`;
const ledgerButton = pageButton('ledger', 'Read the second page');

function party() {
  return `<div class="town-night">
    <canvas width="1680" height="892" role="img" aria-label="The curtain call under the lanterns. Pip takes a bow for the ducks."></canvas>
    <div><p>${celebration.longer[0]}</p><p>${celebration.longer[1]}</p>
    <p>The baker holds up a page. “Came off the windowsill by itself.”</p>
    ${ledgerButton}</div></div>
    ${townFilm()}`;
}

function ledger() {
  return `<div class="town-ledger">
    <section><p>${page.reveal}</p>
      <div class="town-controls" role="group" aria-label="Choose a reading">
        <button id="celebration-short" data-reading="short">Short</button>
        <button id="celebration-longer" data-reading="longer">Longer</button>
        <button id="celebration-original" data-reading="original">Water-stained original</button>
      </div>
      <div id="celebration-reading" aria-live="polite"></div>
    </section>
    <figure><table><caption>${page.datum}</caption>
      <thead><tr>${page.headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${page.rows.map(([year, cm]) => `<tr><th scope="row">${year}</th>
        <td style="--water:${cm / 1.6}%">${cm}</td></tr>`).join('')}</tbody>
    </table><figcaption>${page.caption}</figcaption></figure>
    </div>
    <p>A courier comes up the bridge road. The stamp is from Vadoalto, up the river.</p>
    <div class="town-controls">${pageButton('letter', 'Open the letter')}${pageButton('party', 'Back to the celebration')}</div>`;
}

function upstream() {
  return `<section class="town-paper">
    <div class="town-seal" aria-hidden="true">V</div>
    ${letter.longer.map(line => `<p>${line}</p>`).join('')}
    <small>${letter.caption}</small>
  </section>
  <p>${letter.close}</p>
  <p class="town-pause">To be continued…</p>
  <div class="town-controls">${ledgerButton}${pageButton('party', 'Back to the celebration')}</div>`;
}

// The farm has already celebrated. Reading and replay never change its story.
export function attachCelebration(scene, round, farms, refresh, audio) {
  const dialog = document.createElement('dialog');
  dialog.id = 'celebration';
  dialog.setAttribute('aria-labelledby', 'celebration-title');
  let opener, stop, reading;
  function stopScene() {
    stop?.();
    stop = null;
    stopTownFilm();
  }

  function read(amount) {
    reading = amount;
    for (const button of dialog.querySelectorAll('[data-reading]')) {
      button.setAttribute('aria-pressed', String(button.dataset.reading === reading));
    }
    const text = dialog.querySelector('#celebration-reading');
    text.innerHTML = reading === 'original' ?
      `<blockquote>${page.original}</blockquote><p>${page.explanation}</p>` :
      `<p>${page[reading][0]}</p>`;
  }

  function turn(part) {
    stopScene();
    const label = part === 'ledger' ? 'Keeper’s Page 2' : part === 'letter' ? 'From upstream' : 'Act II · Willowbank';
    dialog.innerHTML = `<div class="dialog-heading">
      <div><span>${label}</span><h1 tabindex="-1" id="celebration-title">${panels[part]}</h1></div>
      <button type="button" id="celebration-close">Back to the map</button>
    </div>${part === 'party' ? party() : part === 'ledger' ? ledger() : upstream()}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('h1').focus({preventScroll: true});
    if (part === 'party') {
      stop = showPicture(scene, dialog.querySelector('canvas'), paintShow,
        {mode: 'party', order: ['light', 'hat', 'bow']}, 4000);
      bindTownFilm(dialog, host => dialog.open && dialog.contains(host));
    }
    if (part === 'ledger') read(reading);
  }

  function open(event, initial = 'party') {
    if (dialog.open || round.story?.celebrated !== true) return;
    scene.stopWalking();
    audio.stopHearing();
    audio.stopNotes();
    opener = event.currentTarget;
    reading = ['original', 'longer'].includes(round.story.reading) ? round.story.reading : 'short';
    document.body.append(dialog);
    turn(initial);
  }

  function close() {
    if (!dialog.open) return;
    stopScene();
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    opener?.focus({preventScroll: true});
    opener = null;
  }
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'celebration-close') close();
    else if (button.dataset.part) turn(button.dataset.part);
    else if (button.dataset.reading) read(button.dataset.reading);
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });
  return {open, close};
}
