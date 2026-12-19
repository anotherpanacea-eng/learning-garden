import {worldStoryView} from './story-layer-core.mjs';

// Pages 4 and 5 open on entry. Listen for the ending, not the page count.
export function boxStage(story) {
  const {act1, act2, act3, act4, act5, act6} = worldStoryView(story);
  if (act5.ended || act6.started) return 'home';
  if (act4.ended || act5.started) return 'both-pins';
  if (act3.ended || act4.started) return 'echo';
  if (act2.celebrated || act2.inherited || act3.started) return 'first-pin';
  if (act1.earned || act1.inherited) return 'spring';
  return 'broken';
}

const turns = {
  broken: ['Two missing pins', 'The storm knocked Pip’s music box off the sill. It clicks instead of playing notes 3 and 6.'],
  spring: ['A steady spring', 'Pip straightened the spring. The wheel turns evenly now, but pins 3 and 6 are still missing.'],
  'first-pin': ['One pin back', 'Under a lantern, Dot spotted pin 3. Now only note 6 goes click.'],
  echo: ['An echo', 'A little wooden board came by boat. Pip slid it under the box. A low sound answers the tune. Pin 6 is still missing.'],
  'both-pins': ['All eight notes', 'When they folded up the meeting map, pin 6 rolled out. Now every note rings.'],
  home: ['Home again', 'Pip wound the box. Someone by the window picked up a guitar and played along.'],
};

export function attachMusicBox(leaf, audio) {
  const box = document.createElement('details');
  box.id = 'music-box';
  const summary = document.createElement('summary');
  const line = document.createElement('p');
  const pins = document.createElement('div');
  pins.className = 'box-pins';
  pins.setAttribute('aria-hidden', 'true');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  let stage, playing;

  function control(label, original) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      if (!box.open || document.hidden) return;
      if (playing === button) return audio.stopHearing();
      const clip = original ? 'broken' : stage;
      audio.stopHearing();
      playing = button;
      if (original) display('broken');
      button.textContent = 'Stop';
      audio.music(clip, status, () => {
        button.textContent = label;
        playing = null;
        if (original) display(stage);
      });
    });
    return button;
  }

  const wind = control('Wind the box', false);
  const before = control('Before repairs', true);
  box.append(summary, line, pins, wind, before, status);
  box.addEventListener('toggle', () => {
    if (box.open) box.scrollIntoView({block: 'nearest'});
    else {
      if (playing) audio.stopHearing();
      status.textContent = '';
    }
  });

  return function refresh(story, reset = false, afterActions = false) {
    const next = boxStage(story);
    if (reset) {
      box.open = false;
      // Keep both ways into the game visible on the storm page.
      if (afterActions) leaf.querySelector('#keeper-buttons').after(box);
      else leaf.prepend(box);
    }
    if (next === stage && !reset) return;
    if (playing) audio.stopHearing();
    stage = next;
    status.textContent = '';
    before.hidden = stage === 'broken';
    display(stage);
  };

  function display(clip) {
    const [name, words] = turns[clip];
    summary.textContent = 'Music box · ' + name;
    line.textContent = words;
    pins.replaceChildren();
    for (const [i, height] of [30, 46, 38, 64, 38, 53, 46, 60].entries()) {
      const pin = document.createElement('span');
      pin.textContent = i + 1;
      pin.style.setProperty('--pin', height + 'px');
      if ((i === 2 && ['broken', 'spring'].includes(clip)) ||
          (i === 5 && !['both-pins', 'home'].includes(clip))) pin.className = 'missing';
      pins.append(pin);
    }
  }
}
