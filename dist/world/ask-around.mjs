import {showPicture} from './paint.mjs';
import {paintStreet} from './ask-street.mjs';
import {paintHouses} from './ask-houses.mjs';
import {paintPlaces} from './ask-places.mjs';

const el = key => document.getElementById('keeper-' + key);

function placeButton(parent, name, action) {
  const control = document.createElement('button');
  control.type = 'button';
  const label = document.createElement('span');
  label.textContent = name;
  control.append(label);
  control.addEventListener('click', action);
  parent.append(control);
  return control;
}

// Keep the buildings in the picture operable by keyboard, even without motion.
export function askingAround(scene, text, place, asked, choose) {
  const doors = el('doors');
  const copy = el('copy');
  const picture = el('scene');
  const answer = text.places.find(item => item.id === place);
  const paint = !answer ? paintStreet :
    ['cafe', 'gate', 'post'].includes(place) ? paintPlaces : paintHouses;
  let stop;
  function play() {
    stop?.();
    stop = showPicture(scene, picture, paint, {place, asked}, answer ? 3100 : 2300);
  }

  doors.replaceChildren();
  doors.hidden = false;
  doors.classList.toggle('close-up', Boolean(answer));
  el('caption').textContent = answer?.caption ?? text.caption;
  picture.setAttribute('aria-label', answer?.alt ?? text.alt);
  const question = document.createElement('p');
  question.textContent = text.question;
  copy.replaceChildren(question);
  if (answer) {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let alternate = false;
    const replay = placeButton(doors, text.again, () => {
      if (!replay.isConnected) return;
      if (!motion.matches) return play();
      // Let a reader flip between two stills without turning motion back on.
      alternate = !alternate;
      stop?.();
      stop = showPicture(scene, picture, (c, v) => paint(c, v, alternate ? .36 : 1), {place}, 0);
    });
    replay.setAttribute('aria-label', text.again);
    const quote = document.createElement('p');
    // The emphasis belongs to the optional discussion, not the first reading.
    const [before, after] = answer.answer.split(answer.clue);
    const detail = document.createElement('mark');
    detail.textContent = answer.clue;
    quote.append(before, detail, after);
    const thought = document.createElement('details');
    thought.className = 'pip-thought';
    const summary = document.createElement('summary');
    summary.textContent = text.wonder;
    const words = document.createElement('p');
    words.textContent = answer.thought;
    thought.append(summary, words);
    copy.append(quote, thought);
  } else {
    for (const door of text.places) {
      const control = placeButton(doors, door.name, () => {
        if (control.isConnected) choose(door.id);
      });
      control.setAttribute('aria-label', door.name + ' · ' + door.play);
      if (asked.includes(door.id)) control.setAttribute('aria-description', text.asked);
    }
    const wrapper = document.createElement('div');
    wrapper.className = 'keeper-address';
    wrapper.append(text.address[0], document.createElement('br'), text.address[1]);
    const prompt = document.createElement('p');
    prompt.textContent = text.prompt;
    copy.append(wrapper, prompt);
  }
  play();
  return () => { stop?.(); doors.hidden = true; doors.replaceChildren(); };
}
