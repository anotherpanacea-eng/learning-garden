import content from './content/valley.json' with {type: 'json'};
import {advanceDay} from './valley-core.mjs';

const byId = id => document.getElementById(id);
const places = new Map(content.stops.map(stop => [stop.id, stop]));
const tint = colour => Number.parseInt(content.colours[colour].slice(1), 16);

export function attachValley(scene, round, farms, library, playSound) {
  const map = byId('valley-map'), panel = byId('valley');
  const actions = byId('day-actions'), craft = byId('craft'), visit = byId('visit-room');
  const buttons = new Map();
  const painting = scene.add.graphics().setDepth(1);
  const cafe = places.get('cafe'), ferry = places.get('ferry');

  function refresh() {
    const {lantern, pennant, phase} = round.day ?? {};
    painting.clear();
    document.body.classList.toggle('dusk', phase === 'dusk');
    if (lantern) {
      const x = cafe.x - 32, y = cafe.y - 60;
      painting.lineStyle(4, 0x473334).lineBetween(x, y + 60, x, y - 10).lineBetween(x, y - 10, x + 20, y - 10);
      painting.fillStyle(0xffda75, .38).fillCircle(x + 18, y + 7, 26);
      painting.fillStyle(tint(lantern)).fillRoundedRect(x + 8, y - 8, 20, 29, 5);
      painting.fillStyle(0xffec98).fillEllipse(x + 18, y + 8, 9, 16);
    }
    if (pennant) {
      const x = ferry.x - 31, y = ferry.y - 68;
      painting.lineStyle(4, 0x473334).lineBetween(x, y + 66, x, y);
      painting.fillStyle(tint(pennant)).fillTriangle(x, y, x + 42, y + 13, x, y + 26);
      painting.lineStyle(3, 0xffce52).lineBetween(x, y + 26, x + 42, y + 13);
    }
  }

  function here() {
    return content.stops.find(stop => Math.hypot(scene.hero.x - stop.x, scene.hero.y - stop.y) < 40);
  }

  function travel(stop) {
    if (!scene.travelTo(stop)) return;
    playSound(390);
    draw();
    actions.firstElementChild.focus({preventScroll: true});
    panel.scrollTop = 0;
  }

  function draw(reaction = '') {
    const day = round.day ?? {phase: 'paper'};
    const [destination, instruction, action] = content.steps[day.phase];
    const current = here();
    const next = places.get(destination);
    const ready = current === next;
    byId('where').textContent = day.phase === 'dusk' ? 'Evening in Willowbank' : next.name;
    byId('day-text').textContent = [reaction, instruction].filter(Boolean).join(' ');
    craft.className = day.phase;
    craft.style.setProperty('--paper', content.colours[day.colour] ?? '#ffe1aa');
    craft.textContent = day.phase === 'dusk' ? '🌙' : day.phase === 'paper' ? '🏮' : day.phase === 'cloth' ? '🧵' : '';
    actions.replaceChildren();

    function button(label, run, colour) {
      const button = document.createElement('button');
      button.textContent = label;
      if (colour) button.style.setProperty('--swatch', content.colours[colour]);
      button.addEventListener('click', run);
      actions.append(button);
    }

    function make(colour) {
      const changed = advanceDay(round.day, day.phase, colour);
      if (!changed) return;
      round.day = changed;
      farms.changed();
      refresh();
      playSound(620);
      const replies = {
        hang: 'Pip waves. “I can see the ' + day.colour + ' light from the bridge!”',
        fly: 'Dot points. “The ' + day.colour + ' flag is flying!”',
        dusk: 'Morning! Your lantern and flag are still up.',
      };
      draw(replies[day.phase]);
      actions.firstElementChild.focus({preventScroll: true});
    }
    if (!ready) button('Go to ' + next.name, () => travel(next));
    else if (action) button(action, () => make());
    else for (const colour of Object.keys(content.colours)) {
      button(colour[0].toUpperCase() + colour.slice(1), () => make(colour), colour);
    }
    for (const [stop, control] of buttons) {
      control.setAttribute('aria-current', String(current === stop));
      const placed = stop === cafe ? day.lantern : stop === ferry ? day.pennant : null;
      control.style.setProperty('--placed', placed ? content.colours[placed] : 'transparent');
      control.title = placed ? placed + (stop === cafe ? ' lantern' : ' pennant') : stop.name;
    }
    byId('day-placements').textContent = [
      day.lantern && 'Café · ' + day.lantern + ' lantern',
      day.pennant && 'Ferry · ' + day.pennant + ' pennant',
    ].filter(Boolean).join('   /   ');
    byId('stop-story').textContent = current ? current.story : 'Choose a place to travel there.';
    visit.hidden = !current;
    if (current) visit.textContent = 'Visit ' + current.room + ' online';
  }

  for (const stop of content.stops) {
    const control = document.createElement('button');
    control.textContent = stop.icon + ' ' + stop.name;
    control.setAttribute('aria-label', 'Travel to ' + stop.name);
    control.addEventListener('click', () => travel(stop));
    buttons.set(stop, control);
    byId('valley-stops').append(control);
    if (['mill', 'ribbon', 'marsh', 'vadoalto', 'saules', 'cafe'].includes(stop.id)) {
      scene.add.text(stop.x, stop.y - 4, stop.icon, {fontFamily: 'system-ui', fontSize: '30px'}).setOrigin(.5, 1);
    }
  }
  visit.addEventListener('click', () => {
    const stop = here();
    if (!stop) return;
    panel.close();
    library.show(stop);
  });
  map.hidden = false;
  map.addEventListener('click', () => {
    scene.stopWalking();
    draw();
    panel.showModal();
    panel.scrollTop = 0;
  });
  refresh();
  return {refresh, get open() { return panel.open; }};
}
