import {mountFrontPage} from './front-page.mjs';
import {mountLantern} from './lantern-time.mjs';
import {pennantTitle, checkBag} from './wind-pennant.mjs';
import {study} from './workshop.mjs';
import {mountDeck} from './bridge-deck.mjs';
import {mountWind} from './wind-bag.mjs';
import {playPreferences} from './farm-data.mjs';
import {classifyEvidenceCards} from './act-four-core.mjs';
import {mountCaption} from './headline.mjs';

export function mountGazette({root, content, story, windBag, prefs = playPreferences({story}), complete}) {
  root.innerHTML = `
    <div class="a4-paper">
      <strong>The Willowbank Gazette</strong>
      <div><b></b><b></b></div>
    </div>
    <p>Pip reads the headlines. Then he tries them the other way round. “Which one goes with the photo?”</p>
    <p>“Neither,” says the librarian. “This is a real flood in Paris. It can’t settle our argument about Willowbank.”</p>
    <div class="a4-box a4-exhibit">
      <div id="a4-photo-desk">
      <figure>
        <img id="a4-photo" alt="Floodwater along a row of buildings. Boats float beside them. On the left, wooden boards cross to form a railing. A person leans from an upstairs window.">
        <figcaption>Quai des Grands-Augustins, Paris, 1910<br>Paris Musées / Musée Carnavalet – Histoire de Paris · PH8646 · CC0</figcaption>
      </figure>
      </div>
      <div>
        <p>Make a label for the library window. Pick the two things you can see. Tap again to take a strip off.</p>
        <details id="a4-example">
          <summary>Show me</summary>
          <p>Here’s Pip’s sketch of Willow Bridge.</p>
          <svg viewBox="0 0 210 68" role="img" aria-label="The brook reaches the second step up to a bridge.">
            <path d="M6 62H39V44H72V26H105V9H204" fill="none" stroke="#634228" stroke-width="4"/>
            <path d="M5 44Q14 40 22 44T39 44H69V64H5Z" fill="#77c2d8" stroke="#246680" stroke-width="2"/>
            <path d="M115 64V10H201V64Q159 -10 115 64" fill="#bf935c" stroke="#634228" stroke-width="3"/>
            <text x="80" y="49">2</text>
          </svg>
          <p>We can see water at the second step. “It was higher yesterday” would be a guess.</p>
        </details>
        <div id="a4-strips"></div>
        <div id="a4-label" class="a4-paper"></div>
        <button id="a4-hang" type="button">Hang the label</button>
        <p class="a4-note" role="status" id="a4-label-note"></p>
      </div>
    </div>`;
  const get = id => root.querySelector('#a4-' + id);
  root.querySelectorAll('.a4-paper b').forEach((b, i) => { b.textContent = content.headlines[i]; });
  get('photo').src = new URL('./art/archive-paris-1910-ph8646.jpg', import.meta.url);
  mountCaption(get('photo-desk'), story?.reading);
  study(root, 'wind-log', 'Check the race report', node => mountWind(node, prefs, true));
  study(root, 'pennant-news', pennantTitle(windBag), node => checkBag(node, windBag));
  study(root, 'bridge-test', 'Test Pip’s bridge sketch', node => mountDeck(node, prefs));
  study(root, 'lantern-time', 'Which boat took the lanterns?', node => mountLantern(node, prefs));
  study(root, 'front-page', 'Turn over the front page', node => mountFrontPage(node, prefs));
  const chosen = new Set();
  const note = get('label-note');
  const label = get('label');
  const hang = get('hang');
  const selection = () => content.strips.filter(s => chosen.has(s.id)).map(s => s.text).join(' ');
  function draw() {
    label.textContent = chosen.size ? 'Draft · ' + selection() : 'Choose two strips';
    hang.disabled = chosen.size !== 2;
  }
  for (const {id, text} of content.strips) {
    const strip = document.createElement('button');
    strip.type = 'button';
    strip.dataset.a4Strip = id;
    strip.textContent = text;
    strip.setAttribute('aria-pressed', 'false');
    strip.onclick = () => {
      if (chosen.has(id)) chosen.delete(id);
      else if (chosen.size < 2) chosen.add(id);
      else {
        note.textContent = 'There’s room for two. Tap a strip you picked to take it off.';
        return;
      }
      strip.setAttribute('aria-pressed', String(chosen.has(id)));
      draw();
      note.textContent = chosen.size === 2 ? 'Try hanging your label.' : 'Pick ' + (chosen.size ? 'one more strip.' : 'two strips.');
    };
    get('strips').append(strip);
  }
  draw();
  hang.onclick = () => {
    const readings = Object.fromEntries(content.strips.map(({id}) => [id, chosen.has(id) ? 'saw' : 'guessed']));
    if (!classifyEvidenceCards(readings, content.strips).ok) {
      note.textContent = chosen.has('week')
        ? 'One photo can’t tell us how long it rained. Try changing that strip.'
        : 'Can you see inside every home? Try a detail you can point to.';
      return;
    }
    // Keep a fixed, factual exhibit while the host offers it to the meeting.
    label.textContent = 'Paris, 1910 · ' + selection();
    label.tabIndex = -1;
    get('strips').hidden = hang.hidden = true;
    note.textContent = 'Your label hangs beside the Paris photograph. Both Willowbank headlines are still open to question.';
    label.focus();
    complete();
  };
}
