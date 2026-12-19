import {actTwoContent as story} from '../act-two-content.mjs';
import {townFilm, bindTownFilm, stopTownFilm} from '../town-film.mjs';
import {showPicture} from './paint.mjs';
import {paintShow} from './loft-stage.mjs';
import {markInheritedRead, openUpstreamLetter, startAct} from './story-layer-core.mjs';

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

function ledger(inherited) {
  return `<div class="town-ledger">
    <section><p>${page.reveal}</p>
      <div class="town-controls" role="group" aria-label="Choose a reading">
        <button id="celebration-short" data-reading="short">Short</button>
        <button id="celebration-longer" data-reading="longer">Longer</button>
        <button id="celebration-original" data-reading="original">Water-stained original</button>
      </div>
      <p class="ledger-choice">These buttons change just this visit to Page 2.</p>
      <button id="celebration-choices">How I like to play</button>
      <div id="celebration-reading" aria-live="polite"></div>
    </section>
    <figure><table><caption>${page.datum}</caption>
      <thead><tr>${page.headers.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${page.rows.map(([year, cm]) => `<tr><th scope="row">${year}</th>
        <td style="--water:${cm / 1.6}%">${cm}</td></tr>`).join('')}</tbody>
    </table><figcaption>${page.caption}</figcaption></figure>
    </div>
    <p>A courier comes up the bridge road. The stamp is from Vadoalto, up the river.</p>
    <div class="town-controls">${pageButton('letter', 'Open the letter')}${inherited ? '' : pageButton('party', 'Back to the celebration')}</div>`;
}

function upstream(inherited, act3Started) {
  return `<section class="town-paper">
    <div class="town-seal" aria-hidden="true">V</div>
    ${letter.longer.map(line => `<p>${line}</p>`).join('')}
    <small>${letter.caption}</small>
  </section>
  <p>${letter.close}</p>
  <p class="town-pause">${act3Started ? 'Act III · Beyond Willow Bridge is open.' : 'Act III · Go upstream with Nuria’s letter.'}</p>
  <div class="town-controls"><button type="button" id="celebration-go-upstream">${act3Started ? 'Open Act III' : 'Go upstream'}</button>${ledgerButton}${inherited ? '' : pageButton('party', 'Back to the celebration')}</div>`;
}

// Earned celebration replay never writes to the save. Inherited 'letter' arrivals
// can view Page 2 and Nuria's upstream letter explicitly without fabricating celebration.
export function attachCelebration(scene, round, farms, refresh, audio, onGoUpstream) {
  const dialog = document.createElement('dialog');
  dialog.id = 'celebration';
  dialog.setAttribute('aria-labelledby', 'celebration-title');
  let opener, stop, reading, inheritedMode = false;
  function stopScene() {
    stop?.();
    stop = null;
    stopTownFilm();
  }

  function recordInherited(item) {
    if (!inheritedMode || round.story?.celebrated === true) return;
    const next = markInheritedRead(round.story, item);
    if (!next || next === round.story) return;
    round.story = next;
    farms.changed();
    refresh();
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
    const target = inheritedMode && part === 'party' ? 'ledger' : part;
    if (inheritedMode && target === 'ledger') recordInherited('page2');
    if (inheritedMode && target === 'letter') recordInherited('letter');
    const label = target === 'ledger' ? 'Keeper’s Page 2' : target === 'letter' ? 'From upstream' : 'Act II · Willowbank';
    dialog.innerHTML = `<div class="dialog-heading">
      <div><span>${label}</span><h1 tabindex="-1" id="celebration-title">${panels[target]}</h1></div>
      <button type="button" id="celebration-close">Back to the map</button>
    </div>${target === 'party' ? party() : target === 'ledger' ? ledger(inheritedMode) : upstream(inheritedMode, round.story?.acts?.III?.started === true)}`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('h1').focus({preventScroll: true});
    if (target === 'party') {
      stop = showPicture(scene, dialog.querySelector('canvas'), paintShow,
        {mode: 'party', order: ['light', 'hat', 'bow']}, 4000);
      bindTownFilm(dialog, host => dialog.open && dialog.contains(host));
    }
    if (target === 'ledger') read(reading);
  }

  function open(event, initial = 'party', first = false) {
    const earned = round.story?.celebrated === true;
    const inherited = !earned && round.story?.arrival?.choice === 'letter';
    if (dialog.open || (!earned && !inherited)) return;
    inheritedMode = inherited;
    scene.stopWalking();
    audio.stopHearing();
    audio.stopNotes();
    opener = event.currentTarget;
    reading = farms.preferences.reading;
    document.body.append(dialog);
    turn(inherited && initial === 'party' ? 'ledger' : initial);
    if (first && earned) audio.moment(2, dialog);
  }

  function close() {
    if (!dialog.open) return;
    stopScene();
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    opener?.focus({preventScroll: true});
    opener = null;
    inheritedMode = false;
  }
  function goUpstream() {
    const returnTarget = opener;
    const base = round.story;
    if (base?.acts?.III?.started !== true) {
      const opened = openUpstreamLetter(base);
      const started = opened ? startAct(opened, 'III') : null;
      if (!started) return;
      round.story = started;
      farms.changed();
      refresh();
    }
    close();
    void onGoUpstream?.(returnTarget);
  }
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.id === 'celebration-close') close();
    else if (button.id === 'celebration-go-upstream') goUpstream();
    else if (button.id === 'celebration-choices') {
      farms.editPreferences((prefs, key) => {
        if (key !== 'reading') return;
        read(prefs.reading);
        refresh();
      });
    } else if (button.dataset.part) turn(button.dataset.part);
    else if (button.dataset.reading) read(button.dataset.reading);
  });
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });
  return {open, close};
}
