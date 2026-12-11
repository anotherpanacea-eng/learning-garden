import {CauldronRound, ingredients, pickups, recipe} from './cauldron-core.mjs';
import {attachFarmPanel} from './farm-panel.mjs';

const icons = {petal: '🌸', acorn: '🌰'};
const names = {petal: 'moonpetal', acorn: 'acorn'};
const portions = {petal: 'a moonpetal', acorn: 'an acorn'};
const byId = id => document.getElementById(id);
const reach = 39;

function jug(units) {
  const picture = document.createElement('span');
  picture.className = 'jug-picture';
  picture.setAttribute('aria-hidden', 'true');
  for (const filled of [units >= 2, units >= 1]) {
    const section = document.createElement('span');
    section.classList.toggle('filled', filled);
    picture.append(section);
  }
  return picture;
}

function nameWater(units) {
  return units === 0 ? 'Empty' : units === 1 ? 'One half jug' : units === 2 ? 'One full jug' : `${units} half-jug sections`;
}

function showWater(element, units) {
  const full = Math.floor(units / 2);
  const pictures = [];
  if (full > 2) {
    const multiplier = document.createElement('span');
    multiplier.textContent = `${full} ×`;
    pictures.push(multiplier, jug(2));
  } else {
    for (let i = 0; i < full; i++) pictures.push(jug(2));
  }
  if (units % 2 || !units) pictures.push(jug(units % 2));
  element.replaceChildren(...pictures);
  element.setAttribute('aria-label', nameWater(units));
}

function reaction(result) {
  if (result.ok) return ['✨', 'A mending potion!'];
  switch (result.problem) {
    case 'empty': return ['💨', 'The pot is empty.'];
    case 'water-more': return ['🌊', 'Splosh! Too much water.'];
    case 'water-less': return ['💧', 'It needs more water.'];
    case 'more': return result.item === 'petal'
      ? ['🫧', 'Bubbles! Too many moonpetals.'] : ['🐿️', 'A squirrel! Too many acorns.'];
    case 'less': return [icons[result.item], `Add another ${names[result.item]}.`];
  }
}

function paintBarn(barn, repaired) {
  barn.clear();
  barn.fillStyle(repaired ? 0xb35b4d : 0x887367).fillRect(-29, -34, 58, 35);
  barn.fillStyle(0x584445).fillRect(-10, -21, 20, 22);
  barn.fillStyle(repaired ? 0x934658 : 0x655b56);
  if (repaired) {
    barn.fillTriangle(-34, -34, 0, -59, 34, -34);
    barn.fillStyle(0xffd360).fillRect(-23, -26, 8, 9).fillRect(15, -26, 8, 9);
  } else {
    barn.fillTriangle(-34, -34, -9, -55, 3, -34).fillTriangle(12, -34, 22, -45, 34, -34);
  }
}

export function attachCauldron(scene) {
  const round = new CauldronRound();
  const barn = scene.add.graphics().setPosition(264, 375);
  const actors = [
    {id: 'neighbour', x: 264, y: 408, icon: '👩🏼‍🌾', label: 'Talk to the neighbour'},
    {id: 'cauldron', x: 360, y: 408, icon: '🥣', label: 'Open the cauldron'},
    ...pickups.map(spot => ({...spot, icon: icons[spot.item], label: `Pick ${portions[spot.item]}`})),
  ];
  const {MainlandFerry, MainlandArrival, IslandFerry, IslandArrival, Woods, TownSquare} = scene.farm.markers;
  if (MainlandFerry && MainlandArrival && IslandFerry && IslandArrival) {
    actors.push(
      {id: 'ferry-island', ...MainlandFerry, crossing: IslandArrival, icon: '⛵', label: 'Sail to the island', arrival: 'You reached the island.'},
      {id: 'ferry-mainland', ...IslandFerry, crossing: MainlandArrival, icon: '⛵', label: 'Sail to the mainland', arrival: 'You reached the mainland.'},
    );
  }
  for (const [label, point] of [['Woods', Woods], ['Willowbank', TownSquare]]) {
    if (point) scene.add.text(point.x, point.y - 20, label, {
      color: '#362e36', backgroundColor: '#fbefd9', padding: {x: 7, y: 4}, fontSize: '16px',
    }).setOrigin(.5, 1);
  }
  for (const actor of actors) {
    actor.marker = scene.add.text(actor.x, actor.y, actor.icon, {fontFamily: 'system-ui', fontSize: '30px'})
      .setOrigin(.5, 1).setDepth(1);
  }
  const request = byId('barn-request');
  const panel = byId('cauldron-panel');
  const action = byId('farm-action');
  const potDrop = byId('pot-drop');
  const mixControls = byId('mix-controls');
  const stirButton = byId('stir');
  const muteButtons = document.querySelectorAll('[data-mute-world]');
  const hear = byId('hear-request');
  const hearHelp = byId('hear-help');
  const message = byId('round-message');
  const worldMessage = byId('round-world-message');
  let nearby;
  let drag;
  const suppressedClicks = new Set();
  let sound;
  let hearing;
  let muted = false;

  function playSound(frequency) {
    if (muted || !window.AudioContext) return;
    try {
      sound ??= new AudioContext();
      if (sound.state === 'suspended') void sound.resume().catch(() => {});
      const tone = sound.createOscillator(), volume = sound.createGain();
      const now = sound.currentTime;
      tone.frequency.value = frequency;
      volume.gain.setValueAtTime(.04, now);
      volume.gain.exponentialRampToValueAtTime(.001, now + .13);
      tone.connect(volume).connect(sound.destination);
      tone.start(now);
      tone.stop(now + .14);
    } catch {
      // Pictures and status text provide feedback when audio is unavailable.
    }
  }

  function localVoice() {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    return voices.find(voice => voice.localService && /^en(?:-|$)/i.test(voice.lang));
  }

  function updateHearControls() {
    const available = Boolean(localVoice());
    hear.hidden = !available || round.repaired;
    hearHelp.hidden = !available;
  }

  function stopHearing() {
    if (hearing) window.speechSynthesis.cancel();
    hearing = null;
  }

  function speak(text) {
    const voice = localVoice();
    if (!voice || muted) return;
    stopHearing();
    hearing = new SpeechSynthesisUtterance(text);
    hearing.voice = voice;
    window.speechSynthesis.speak(hearing);
  }

  function cancelDrag() {
    if (!drag) return;
    const {id, source} = drag;
    drag = null;
    suppressedClicks.add(source);
    potDrop.classList.remove('ready-to-drop');
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
  }

  function enabled(actor) {
    return !round.picked.has(actor.id);
  }

  function setNearby(hero) {
    nearby = actors.filter(enabled).find(actor => Math.hypot(actor.x - hero.x, actor.y - hero.y) <= reach);
    const label = nearby?.label ?? '';
    if (action.textContent !== label) action.textContent = label;
    const hidden = !nearby;
    if (action.hidden !== hidden) action.hidden = hidden;
  }

  function render() {
    for (const item of ingredients) {
      const bag = byId(`bag-${item}`);
      bag.textContent = round.bag[item];
      bag.parentElement.setAttribute('aria-label', `${round.bag[item]} ${names[item]}${round.bag[item] === 1 ? '' : 's'}`);
      const add = byId(`add-${item}`);
      add.querySelector('[data-count]').textContent = round.bag[item];
      add.disabled = !round.bag[item];
      add.setAttribute('aria-description', `${round.bag[item]} in the bag`);
      const remove = byId(`remove-${item}`);
      remove.querySelector('[data-items]').textContent = icons[item].repeat(round.pot[item]);
      remove.querySelector('[data-count]').textContent = round.pot[item];
      remove.disabled = !round.pot[item];
      remove.setAttribute('aria-description', `${round.pot[item]} in the pot`);
    }
    for (const actor of actors) actor.marker.setVisible(enabled(actor));
    paintBarn(barn, round.repaired);
    byId('potion-bag').hidden = !round.potion;
    byId('deliver-potion').hidden = !round.potion || round.repaired;
    byId('barn-pictures').hidden = round.repaired;
    byId('barn-title').textContent = round.repaired ? 'The barn is mended!' : 'Can you mend my barn?';
    mixControls.hidden = round.potion || round.repaired;
    stirButton.hidden = mixControls.hidden;
    byId('mix-done').hidden = !mixControls.hidden;
    byId('mix-done').textContent = round.repaired ? 'The barn is mended!' : 'Take the potion to the barn.';
    updateHearControls();
    showWater(byId('mix-jug'), round.jug);
    byId('fill-half').setAttribute('aria-pressed', round.jug === 1);
    byId('fill-full').setAttribute('aria-pressed', round.jug === 2);
    const attempted = round.attemptedWater !== null;
    byId('poured-label').textContent = attempted ? 'You poured' : 'In the pot';
    showWater(byId('poured-jug'), round.attemptedWater ?? round.water);
  }

  function describe(element, text, picture = '') {
    element.querySelector('[data-picture]').textContent = picture;
    element.querySelector('[data-message]').textContent = text;
  }

  function activate(actor) {
    if (!actor || !enabled(actor) || request.open || panel.open) return;
    scene.stopWalking();
    if (actor.crossing) {
      if (!scene.travelTo(actor.crossing)) return;
      setNearby(scene.hero);
      describe(worldMessage, actor.arrival, actor.icon);
      playSound(340);
      return;
    }
    if (actor.item) {
      if (!round.pick(actor.id)) return;
      farms.changed();
      const actionHadFocus = document.activeElement === action;
      render();
      setNearby(scene.hero);
      if (actionHadFocus && action.hidden) byId('farm').focus({preventScroll: true});
      describe(worldMessage, `Picked ${portions[actor.item]}.`, icons[actor.item]);
      playSound(480);
    } else {
      render();
      (actor.id === 'neighbour' ? request : panel).showModal();
      playSound(450);
    }
  }

  function add(item) {
    if (!round.add(item)) return;
    render();
    describe(message, `Added ${portions[item]}.`, icons[item]);
    playSound(350);
  }

  for (const item of ingredients) {
    const source = byId(`add-${item}`);
    source.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      if (drag) {
        suppressedClicks.add(source);
        return;
      }
      suppressedClicks.delete(source);
      drag = {id: event.pointerId, source, x: event.clientX, y: event.clientY, moved: false};
      source.setPointerCapture(event.pointerId);
    });
    source.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId || drag.source !== source) return;
      drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 10;
      potDrop.classList.toggle('ready-to-drop', drag.moved);
    });
    source.addEventListener('pointerup', event => {
      if (drag?.id !== event.pointerId || drag.source !== source) return;
      const moved = drag.moved || Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 10;
      drag = null;
      potDrop.classList.remove('ready-to-drop');
      if (!moved) return;
      suppressedClicks.add(source);
      if (potDrop.contains(document.elementFromPoint(event.clientX, event.clientY))) add(item);
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      source.addEventListener(type, event => {
        if (drag?.id === event.pointerId) cancelDrag();
      });
    }
    source.addEventListener('click', event => {
      if (event.detail && suppressedClicks.has(source)) return;
      add(item);
    });
    byId(`remove-${item}`).addEventListener('click', () => {
      if (!round.takeOut(item)) return;
      render();
      describe(message, `Returned ${portions[item]}.`, icons[item]);
      playSound(300);
    });
  }

  for (const [id, units] of [['fill-half', 1], ['fill-full', 2]]) {
    byId(id).addEventListener('click', () => {
      if (!round.fill(units)) return;
      render();
      describe(message, `${nameWater(units)} ready to pour.`, '💧');
      playSound(410);
    });
  }
  byId('pour').addEventListener('click', () => {
    const poured = round.pour();
    render();
    describe(message, poured ? 'Water in the pot.' : 'Fill the jug first.', '💧');
    playSound(poured ? 280 : 210);
  });
  stirButton.addEventListener('click', () => {
    const result = round.stir();
    if (!result) return;
    if (result.ok) farms.changed();
    const [picture, text] = reaction(result);
    render();
    const showReaction = () => {
      describe(message, text, picture);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        message.querySelector('[data-picture]').animate([{transform: 'translateY(9px)'}, {transform: 'translateY(0)'}], 210);
      }
    };
    const announcement = message.querySelector('[data-message]');
    if (announcement.textContent === text) {
      describe(message, '');
      requestAnimationFrame(() => { if (panel.open && !announcement.textContent) showReaction(); });
    } else {
      showReaction();
    }
    playSound(result.ok ? 590 : 230);
    if (result.ok) byId('close-cauldron').focus();
  });
  byId('deliver-potion').addEventListener('click', () => {
    if (!round.deliver()) return;
    farms.changed();
    render();
    describe(worldMessage, 'The barn is mended!', '✨');
    describe(byId('barn-result'), 'The barn is mended!', '✨');
    playSound(660);
    byId('close-request').focus();
  });
  function closeMixing() {
    cancelDrag();
    stopHearing();
    round.close();
    byId('cauldron-help').open = false;
    describe(message, '');
    render();
  }
  panel.querySelector('form').addEventListener('submit', closeMixing);
  panel.addEventListener('cancel', closeMixing);
  request.addEventListener('close', stopHearing);
  action.addEventListener('click', () => activate(nearby));
  for (const button of muteButtons) {
    button.addEventListener('click', () => {
      muted = !muted;
      for (const control of muteButtons) {
        control.setAttribute('aria-pressed', muted);
        control.querySelector('span').textContent = muted ? '🔇' : '🔊';
      }
      if (muted) stopHearing();
    });
  }
  hear.addEventListener('click', () => speak('Can you mend my barn? I need two moonpetals, one acorn, and half a jug of water.'));
  hearHelp.addEventListener('click', () => speak('One of these two equal sections is half a jug. Fill to the middle mark and pour.'));
  byId('cauldron-help').addEventListener('toggle', event => { if (!event.currentTarget.open) stopHearing(); });
  window.speechSynthesis?.addEventListener('voiceschanged', updateHearControls);
  byId('mute-world').hidden = false;
  for (const id of ['request-jug', 'recipe-jug']) showWater(byId(id), recipe.water);
  showWater(byId('help-jug'), 1);
  render();
  const farms = attachFarmPanel(round, () => {
    describe(worldMessage, '');
    render();
  }, reset => {
    scene.stopWalking();
    if (reset !== false) scene.hero.setPosition(scene.farm.spawn.x, scene.farm.spawn.y);
  });

  return {
    setNearby,
    cancelDrag,
    modalOpen: () => request.open || panel.open || farms.modalOpen(),
    target(point, hero) {
      const actor = actors.filter(enabled).find(actor => Math.abs(point.x - actor.x) < 23 &&
        point.y > actor.y - 36 && point.y < actor.y + 17);
      if (!actor) return point;
      if (Math.hypot(actor.x - hero.x, actor.y - hero.y) > reach) return actor;
      activate(actor);
      return null;
    },
  };
}
