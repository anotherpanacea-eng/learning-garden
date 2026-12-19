import {checkBoardDeadline, checkWarningCard, WARNING_CARDS} from './act-six-core.mjs';

export function mountWarning(root) {
  root.innerHTML = `
    <h2>Three days of rain</h2>
    <p>At the fourth mark on the flood post, Nuria puts down her pencil and rings the bell. A runner brings her note to Willowbank.</p>
    <blockquote>The brook is rising at Vadoalto. You have until evening.</blockquote>
    <details class="a6-paper" id="a6-prep">
      <summary>Help the baker and the miller</summary>
      <p>The flour is on the bakery floor. Which place is higher?</p>
      <div class="a6-actions"><button id="a6-cellar">Cellar</button><button id="a6-flour">Attic</button></div>
      <p id="a6-sacks" role="status"></p>
      <p>It’s 2 in the afternoon. The water is due at 6. It takes one hour to fit the mill boards. What’s the latest start?</p>
      <div class="a6-actions"><button data-start="4">4 pm</button><button data-start="5">5 pm</button><button data-start="6">6 pm</button></div>
      <p id="a6-deadline" role="status"></p>
    </details>
    <p>“Les Saules!” Dot drops a whole sack of mail. “If the water’s coming here, it’s going there next.”</p>
    <article class="a6-paper"><h2>To Léon at Les Saules</h2>
      <p>The brook is rising. It will reach you tomorrow morning. From Willowbank.</p>
      <p>Dot has the warning ready in French. You can send it now or try the cards first.</p>
    </article>
    <details class="a6-paper" id="a6-french">
      <summary>Which French card says the same?</summary>
      <div class="a6-stack"></div>
      <p id="a6-warning-note" class="a6-note" role="status"></p>
    </details>`;
  const get = id => root.querySelector('#a6-' + id);
  get('cellar').onclick = () => { get('sacks').textContent = 'The cellar is below the floor. Look up the stairs.'; };
  get('flour').onclick = () => { get('sacks').textContent = 'The flour is up in the attic. Pip leaves white pawprints on every stair.'; };
  for (const b of root.querySelectorAll('[data-start]')) {
    b.onclick = () => {
      const start = Number(b.dataset.start);
      const {ok, latestHour} = checkBoardDeadline(6, 1, start);
      get('deadline').textContent = ok ? '5 to 6 is one whole hour. That’s the last one before the water comes.' :
        start < latestHour ? 'Done at 5. There’s still a whole hour to spare. Could you start later?' :
        'At 6 the water’s already here. Count back one hour.';
    };
  }
  for (const code of ['correct', 'wrongDirection', 'wrongTime']) {
    const b = document.createElement('button');
    b.lang = 'fr';
    b.dataset.warning = code;
    b.textContent = WARNING_CARDS[code];
    b.onclick = () => {
      const result = checkWarningCard(code);
      get('warning-note').textContent = result.ok ?
        'The brook is rising and the water arrives tomorrow morning. Both clues match.' : result.hint;
    };
    get('french').querySelector('.a6-stack').append(b);
  }
}

export function mountWater(root, content, view) {
  const scene = view.rain.scene;
  const name = {wall: 'The Wall', sponge: 'The Sponge', 'some-of-each': 'Some of Each', plain: 'The water arrives'};
  root.innerHTML = `
    <article id="a6-water" class="a6-paper">
      <h2></h2>
      <p></p>
      <p>The miller scratches a new mark on the flood post and writes the date. Then, in the little space left over, <em>Warned in time.</em></p>
      <p>Out on the island a piece of shell rolls out of the nest.</p>
    </article>`;
  const card = root.querySelector('#a6-water');
  card.dataset.scene = scene;
  card.querySelector('h2').textContent = name[scene];
  card.querySelector('p').textContent = content.rain[scene];
  if (view.rain.unreadableNotice) {
    const notice = document.createElement('p');
    notice.textContent = 'The plan from the meeting is on a page this story can’t read yet. The water comes all the same.';
    card.prepend(notice);
  }
}
