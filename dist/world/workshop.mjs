import {offerPennant} from './wind-pennant.mjs';
import {mountSound} from './sound-paths.mjs';
import {mountDebug} from './debug-rail.mjs';
import {mountWind} from './wind-bag.mjs';

// Optional questions on an existing page. Closing the fold keeps that attempt.
export function study(parent, id, label, build) {
  const fold = document.createElement('details');
  fold.id = id;
  fold.className = 'wb-fold';
  const summary = document.createElement('summary');
  summary.textContent = label;
  const body = document.createElement('div');
  body.className = 'wb-study';
  fold.append(summary, body);
  fold.addEventListener('toggle', () => {
    if (fold.open && !body.hasChildNodes()) build(body);
  });
  parent.append(fold);
  return fold;
}

export function attachWorkshop(farms, audio, round) {
  function connect(id, title, build) {
    const opener = document.getElementById(id);
    opener.addEventListener('click', () => {
      openWorkshop(opener, title, build, farms, audio);
    });
  }
  connect('debug-open', 'Bobbin’s rail', mountDebug);
  connect('knocks-open', 'Two mallets', (root, prefs) => mountSound(root, prefs, true));
  connect('wind-open', 'The duckling’s wind bag', (root, prefs) => {
    mountWind(root, prefs);
    offerPennant(root, round, farms);
  });
}

export function openWorkshop(opener, title, build, farms, audio) {
  audio.stopHearing();
  const panel = document.createElement('dialog');
  panel.id = 'workshop';
  panel.setAttribute('aria-labelledby', 'workshop-title');
  panel.innerHTML = '<div class="wb-title"><h1 id="workshop-title"></h1><button type="button" id="workshop-close">Close</button></div><div class="wb-study"></div>';
  panel.querySelector('h1').textContent = title;
  panel.querySelector('button').onclick = () => panel.close();
  panel.addEventListener('close', () => {
    panel.remove();
    if (!opener.hidden && opener.closest('dialog[open]')) opener.focus({preventScroll:true});
  }, {once:true});
  build(panel.querySelector('.wb-study'), farms.preferences);
  document.body.append(panel);
  panel.showModal();
}
