import {BUSINESSES, COLOURS, INGREDIENTS, SCHOOLS, SITES, valley} from './core.mjs';
import {CauldronRound, availablePickups, ingredients, nextRequest, nextStep} from './cauldron-core.mjs';
import {attachFarmPanel} from './farm-panel.mjs';
import {attachLibraryDoor} from './library-door.mjs';
import {hasArt, paintActor, paintBarn, portrait, showPicture, stamp, townFront} from './paint.mjs';
import {paintPot} from './pot-picture.mjs';
import {attachValley} from './valley.mjs';

const byId = id => document.getElementById(id);
const names = {barn: 'barn', shopA: 'first shop', cottage: 'cottage', shopB: 'second shop', boat: 'boat'};
const siteById = Object.fromEntries(SITES.map(site => [site.id, site]));
const reach = 39;

function pictureJug(units, divisions) {
  const picture = document.createElement('span');
  picture.className = 'jug-picture';
  picture.style.setProperty('--sections', divisions);
  picture.setAttribute('aria-hidden', 'true');
  for (let section = divisions; section > 0; section--) {
    const mark = document.createElement('span');
    mark.classList.toggle('filled', units >= section);
    picture.append(mark);
  }
  return picture;
}

function waterName(units, divisions) {
  if (!units) return 'Empty';
  if (units === divisions) return 'One full jug';
  if (units * 2 === divisions) return 'One half jug';
  const sections = units === 1 ? 'section' : 'sections';
  return divisions === 2 ? `${units} half-jug ${sections}` : `${units} ${sections} of ${divisions}`;
}

function showWater(element, units, divisions) {
  const full = Math.floor(units / divisions);
  const pictures = [];
  if (full > 2) {
    const multiplier = document.createElement('span');
    multiplier.textContent = `${full} ×`;
    pictures.push(multiplier, pictureJug(divisions, divisions));
  } else {
    for (let i = 0; i < full; i++) pictures.push(pictureJug(divisions, divisions));
  }
  if (units % divisions || !units) pictures.push(pictureJug(units % divisions, divisions));
  element.replaceChildren(...pictures);
  element.setAttribute('aria-label', waterName(units, divisions));
}

function choice(text, label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  if (label) button.setAttribute('aria-label', label);
  button.addEventListener('click', action);
  return button;
}

function showRecipe(scene, element, recipe, round) {
  const items = Object.entries(recipe.items).map(([item, count]) => {
    const picture = document.createElement('span');
    const ingredient = INGREDIENTS[item];
    for (let i = 0; i < count; i++) picture.append(stamp(scene, item, ingredient.icon));
    picture.setAttribute('role', 'img');
    picture.setAttribute('aria-label', `${count} ${count === 1 ? ingredient.name : ingredient.many} needed, ${round.bag[item] ?? 0} in the bag`);
    return picture;
  });
  const water = document.createElement('span');
  water.id = element.id === 'barn-pictures' ? 'request-jug' : 'recipe-jug';
  water.className = 'jug-row';
  water.setAttribute('role', 'img');
  showWater(water, ...recipe.water);
  element.replaceChildren(...items, water);
}

function reaction(result) {
  if (result.ok) return ['✨', 'A mending potion!'];
  switch (result.problem) {
    case 'empty': return ['💨', 'The pot is empty.'];
    case 'water-more': return ['🌊', 'Splosh! Too much water.'];
    case 'water-less': return ['💧', 'It needs more water.'];
    case 'more': return [{petal: '🫧', acorn: '🐿️', mushroom: '🐸', shell: '🦀'}[result.item], `Too many ${INGREDIENTS[result.item].many}!`];
    case 'less': return [INGREDIENTS[result.item].icon, `Needs more ${INGREDIENTS[result.item].many}.`];
  }
}

function countedNames(needs) {
  const parts = needs.map(({item, count}) => `${count} ${count === 1 ? INGREDIENTS[item].name : INGREDIENTS[item].many}`);
  return parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : parts[0];
}

// What the guide line says for each step code from nextStep. `spoken` drops
// the pictures so the read-aloud voice doesn't name emoji.
function stepWords(step, spoken) {
  const site = siteById[step.site];
  const place = site && names[site.id];
  switch (step.code) {
    case 'first-visit': return `Broken barn? Go talk to the neighbour.`;
    case 'visit': return `Someone at the ${place} needs help. Go and talk to them.`;
    case 'gather': {
      const list = spoken ? countedNames(step.missing)
        : step.missing.map(({item, count}) => INGREDIENTS[item].icon.repeat(count)).join(' ');
      return `Find ${list} for the ${place} potion.`;
    }
    case 'mix': return `You have everything! Mix the potion at the cauldron${spoken ? '' : ' 🥣'}.`;
    case 'deliver': return `Take the mending potion to the ${place}.`;
    case 'coven': return `Every place is mended! Find the coven${spoken ? '' : ' 🧙'} in town.`;
    case 'egg': return `Fly your broom over the water to the island. Something is waiting.`;
    default: return 'The town is mended. Explore, and repaint anything you like.';
  }
}

function paintSite(actor, stage) {
  const drawing = actor.building;
  drawing.clear();
  const repaired = stage?.state === 'mended';
  const savedColour = Number.isInteger(stage?.colour) ? COLOURS[stage.colour] : null;
  const colour = Number.parseInt((savedColour ?? COLOURS[0]).slice(1), 16);
  if (actor.changeBarn) {
    actor.changeBarn(repaired, colour);
    return;
  }
  if (actor.changeHull) {
    actor.changeHull(repaired);
    return;
  }
  if (actor.site.kind === 'boat') {
    drawing.fillStyle(repaired ? colour : 0x766850).fillPoints([
      {x: -25, y: -6}, {x: 26, y: -6}, {x: 15, y: 8}, {x: -14, y: 8},
    ], true);
    if (repaired) drawing.fillStyle(0xe7e4c7).fillTriangle(-1, -25, -1, -8, 16, -8);
    return;
  }
  if (actor.town) {
    townFront(drawing, repaired, colour);
    return;
  }
  drawing.fillStyle(repaired ? colour : 0x887367).fillRect(-29, -34, 58, 35);
  drawing.fillStyle(0x584445).fillRect(-10, -21, 20, 22);
  drawing.fillStyle(repaired ? 0x934658 : 0x655b56);
  if (repaired) {
    drawing.fillTriangle(-34, -34, 0, -59, 34, -34);
    drawing.fillStyle(0xffd360).fillRect(-23, -26, 8, 9).fillRect(15, -26, 8, 9);
  } else {
    drawing.fillTriangle(-34, -34, -9, -55, 3, -34).fillTriangle(12, -34, 22, -45, 34, -34);
  }
}

export function attachCauldron(scene) {
  const round = new CauldronRound();
  const markers = scene.farm.markers;
  const positions = {barn: valley.barn.position, shopA: markers.ShopA, cottage: markers.Cottage,
    shopB: markers.ShopB, boat: markers.Boatkeeper};
  const actors = [
    {id: 'cauldron', ...valley.barn.pot, icon: '🥣', label: 'Open the cauldron'},
    {id: 'ferry-island', ...markers.MainlandFerry, crossing: markers.IslandArrival, icon: '⛵', label: 'Sail to the island', arrival: 'You reached the island.'},
    {id: 'ferry-mainland', ...markers.IslandFerry, crossing: markers.MainlandArrival, icon: '⛵', label: 'Sail to the mainland', arrival: 'You reached the mainland.'},
    {id: 'library', ...markers.LibraryDoor, icon: '📚', label: 'Open the Library'},
    {id: 'coven', ...markers.Coven, icon: '🧙', label: 'Talk to the coven'},
    {id: 'egg', ...markers.Egg, icon: '🥚', label: 'Look at the egg'},
    ...SITES.map(site => ({id: site.id, site, ...positions[site.id], icon: site.who,
      label: site.id === 'barn' ? 'Talk to the neighbour' : `Visit the ${names[site.id]}`})),
  ];
  // Text draws at a higher resolution so it stays sharp under the camera zoom.
  const textResolution = Math.min(4, Math.ceil((window.devicePixelRatio || 1) * 1.4));
  const markerStyle = {fontFamily: 'system-ui', fontSize: '30px', resolution: textResolution};
  const buildMarker = actor => paintActor(scene, actor) ?? scene.add.text(actor.x, actor.y, actor.icon, markerStyle).setOrigin(.5, 1).setDepth(1);
  const itemActors = new Map();
  for (const [label, point] of [['Woods', markers.Woods], ['Willowbank', markers.TownSquare], ['Library', markers.LibraryDoor]]) {
    const x = point.x + (point === markers.LibraryDoor ? -69 : -8);
    const y = point.y - (point === markers.LibraryDoor ? 30 : 95);
    scene.add.text(x, y, label, {color: '#fff4d2', backgroundColor: '#59432b',
      fontFamily: 'Georgia, serif', padding: {x: 7, y: 4}, fontSize: '13px', resolution: textResolution}).setOrigin(.5, 1);
  }
  for (const actor of actors) {
    actor.town = hasArt(scene, 'farmhouse');
    actor.marker = buildMarker(actor);
    if (actor.id === 'barn') paintBarn(scene, actor);
    if (actor.site) actor.building = scene.add.graphics().setPosition(actor.x, actor.y - (actor.id === 'barn' ? 33 : actor.town && actor.id !== 'boat' ? 64 : 38));
  }

  if (hasArt(scene, 'pot')) byId('stir').prepend(stamp(scene, 'pot', ''));
  const request = byId('barn-request');
  const panel = byId('cauldron-panel');
  const action = byId('farm-action');
  const yard = byId('hearth');
  const picture = document.createElement('canvas');
  picture.id = 'pot-picture';
  picture.width = 1440;
  picture.height = 472;
  let endPicture;
  function paintMix(event = 'idle', item, problem) {
    endPicture?.();
    if (!round.recipe && !round.potion) return;
    if (!picture.isConnected) yard.append(picture);
    endPicture = showPicture(scene, picture, paintPot, {
      pot: {...round.pot}, water: round.water > 0, potion: round.potion,
      color: SCHOOLS.find(school => school.id === round.school)?.color ?? null,
      event, item, problem,
    }, event === 'idle' || event === 'fill' ? 0 : event === 'add' ? 420 : 720);
  }
  function clearMix() {
    endPicture?.();
    picture.remove();
  }
  panel.addEventListener('close', () => { if (!panel.open) clearMix(); });
  const potDrop = byId('pot-drop');
  const mixControls = byId('mix-controls');
  const marks = byId('jug-marks');
  const stirButton = byId('stir');
  for (const id of ['map-sound', 'mill-sound', 'counter-sound', 'reed-sound', 'quay-sound']) byId(id).append(byId('mute-world').querySelector('svg').cloneNode(true));
  const muteButtons = document.querySelectorAll('[data-mute-world]');
  const hear = byId('hear-request');
  const hearHelp = byId('hear-help');
  const broom = byId('broom-mode');
  const message = byId('round-message');
  const worldMessage = byId('round-world-message');
  const guide = byId('guide');
  const guideLine = byId('guide-line');
  const hearGuide = byId('hear-guide');
  const seen = new Set();
  let step = nextStep(round, seen);
  const suppressedClicks = new Set();
  const controls = new Map();
  let nearby, drag, sound, hearing, requestId, decision, markedJob;
  let muted = false;
  const voices = new Set();
  function stopNotes() {
    for (const tone of voices) tone.stop();
    voices.clear();
  }

  let plucked, throat;
  function playSound(frequency, end = frequency, duration = .13, instrument) {
    if (muted || !window.AudioContext) return;
    try {
      sound ??= new AudioContext();
      if (sound.state === 'suspended') void sound.resume().catch(() => {});
      const tone = sound.createOscillator(), volume = sound.createGain();
      const now = sound.currentTime;
      tone.frequency.setValueAtTime(frequency, now);
      if (end !== frequency) tone.frequency.exponentialRampToValueAtTime(end, now + duration);
      if (instrument === 'pluck') {
        // A short attack and three quiet harmonics for the ribbon gate.
        plucked ??= sound.createPeriodicWave(new Float32Array(5), new Float32Array([0, 1, .35, .14, .06]));
        tone.setPeriodicWave(plucked);
        volume.gain.setValueAtTime(.0001, now);
        volume.gain.linearRampToValueAtTime(.052, now + .006);
      } else if (instrument === 'croak') {
        // Two pulses of one falling note, starting at the clip's pitch.
        throat ??= sound.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .38, .6, .19, .1]));
        tone.setPeriodicWave(throat);
        volume.gain.setValueAtTime(.0001, now);
        volume.gain.linearRampToValueAtTime(.073, now + .024);
        volume.gain.linearRampToValueAtTime(.013, now + .105);
        volume.gain.linearRampToValueAtTime(.058, now + .15);
      } else volume.gain.setValueAtTime(.04, now);
      volume.gain.exponentialRampToValueAtTime(.001, now + duration);
      tone.connect(volume).connect(sound.destination);
      tone.onended = () => voices.delete(tone);
      tone.start(now);
      voices.add(tone);
      tone.stop(now + duration + .01);
      return () => tone.stop();
    } catch {
      // Pictures and status text provide feedback when audio is unavailable.
    }
  }

  function localVoice() {
    const voices = window.speechSynthesis?.getVoices() ?? [];
    return voices.find(voice => voice.localService && /^en(?:-|$)/i.test(voice.lang));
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

  function describe(element, text, picture = '') {
    element.querySelector('[data-picture]').textContent = picture;
    element.querySelector('[data-message]').textContent = text;
  }

  function syncPickups() {
    const visible = new Set();
    for (const spot of availablePickups(round)) {
      visible.add(spot.id);
      if (!itemActors.has(spot.id)) {
        const {icon, name} = INGREDIENTS[spot.item];
        const article = spot.item === 'acorn' ? 'an' : 'a';
        const actor = {...spot, icon, portion: `${article} ${name}`, label: `Pick ${article} ${name}`};
        actor.marker = buildMarker(actor);
        itemActors.set(spot.id, actor);
      }
    }
    for (const [id, actor] of itemActors) {
      if (!visible.has(id)) {
        actor.marker.destroy();
        itemActors.delete(id);
      }
    }
  }

  function enabled(actor) {
    if (actor.id === 'egg') return !round.egg;
    if (actor.id === 'coven') return !nextRequest(round.places) && !round.broom;
    return true;
  }

  function setNearby(hero) {
    day?.nearby();
    let best = reach;
    nearby = null;
    for (const actor of actors) {
      if (!actor.marker.visible) continue;
      const distance = Math.hypot(actor.x - hero.x, actor.y - hero.y);
      // Leave the feet on the action point. Give the two figures room to meet.
      if (!actor.moored) {
        const side = actor.id === 'coven' || actor.id === 'library' ? -1 : 1;
        const gap = Math.max(0, 1 - distance / 45);
        actor.marker.x = actor.x + side * gap * 37;
      }
      if (distance > best) continue;
      best = distance;
      nearby = actor;
    }
    for (const actor of itemActors.values()) {
      const distance = Math.hypot(actor.x - hero.x, actor.y - hero.y);
      if (distance >= best) continue;
      best = distance;
      nearby = actor;
    }
    const label = nearby?.label ?? '';
    if (action.textContent !== label) action.textContent = label;
    const hidden = !nearby;
    if (action.hidden !== hidden) action.hidden = hidden;
  }

  function keepFocus(hadFocus) {
    if (hadFocus && action.hidden) byId('farm').focus({preventScroll: true});
  }

  function renderRequest() {
    if (!requestId) return;
    const site = siteById[requestId];
    const mended = round.isMended(requestId);
    const title = requestId === 'barn' ? (mended ? 'The barn is mended!' : valley.barn.request) :
      mended ? `The ${names[requestId]} is mended!` : site.ask;
    byId('barn-title').textContent = title;
    byId('neighbour').replaceChildren(portrait(scene, requestId));
    byId('barn-pictures').hidden = mended || Boolean(decision);
    byId('barn-pictures').setAttribute('aria-label', `The ${names[requestId]} recipe`);
    if (!mended) showRecipe(scene, byId('barn-pictures'), site.recipe, round);
    byId('help-neighbour').hidden = mended || Boolean(decision) || round.potion || round.job !== requestId;
    hear.hidden = !localVoice() || mended || Boolean(decision);
    byId('deliver-potion').hidden = mended || Boolean(decision) || !round.potion || round.job !== requestId;
    byId('select-request').hidden = mended || Boolean(decision) || round.potion || round.job === requestId;
    byId('repaint-site').hidden = !mended || site.kind === 'boat' || Boolean(decision);
    byId('potion-target').textContent = round.potion && round.job && round.job !== requestId ? `Your potion is for the ${names[round.job]}.` : '';
  }

  function renderRecipe() {
    const recipe = round.recipe;
    mixControls.hidden = round.potion || !recipe;
    stirButton.hidden = mixControls.hidden;
    byId('mix-done').hidden = !mixControls.hidden;
    byId('mix-done').textContent = round.potion && round.job ? `Take the potion to the ${names[round.job]}.` : 'The town is mended!';
    byId('school-choice').hidden = Boolean(round.school || (!round.potion && !SITES.some(site => round.isMended(site.id))));
    hearHelp.hidden = !localVoice();
    if (!recipe) return;
    const divisions = recipe.jug;
    showRecipe(scene, byId('recipe-pictures'), recipe, round);
    if (markedJob !== round.job) {
      markedJob = round.job;
      const [parts, whole] = recipe.water;
      showWater(byId('help-request-jug'), parts, whole);
      showWater(byId('help-jug'), parts * divisions / whole, divisions);
      byId('help-jug-explanation').textContent = divisions === 2
        ? 'One of two equal sections is half a jug.' : 'Find the same level on the marked jug.';
      marks.replaceChildren();
      for (let units = 1; units <= divisions; units++) {
        const label = units === divisions ? 'Fill to the top' : units * 2 === divisions ? 'Fill halfway' : `Fill to mark ${units} of ${divisions}`;
        const text = units === divisions ? 'Full' : divisions === 2 ? '½' : `${units}/${divisions}`;
        const button = choice(text, label, () => {
          if (!round.fill(units)) return;
          render();
          paintMix('fill');
          describe(message, `${waterName(units, divisions)} ready to pour.`, '💧');
          playSound(410);
        });
        marks.append(button);
      }
    }
    for (const [index, button] of [...marks.children].entries()) button.setAttribute('aria-pressed', String(round.jug === index + 1));
    showWater(byId('mix-jug'), round.jug, divisions);
    const attempted = round.attemptedWater !== null;
    byId('poured-label').textContent = attempted ? 'You poured' : 'In the pot';
    showWater(byId('poured-jug'), round.attemptedWater ?? round.water, divisions);
  }

  function render() {
    for (const [item, {add, remove}] of controls) {
      const count = round.bag[item] ?? 0, inPot = round.pot[item] ?? 0;
      const names = INGREDIENTS[item];
      const bag = byId(`bag-${item}`);
      bag.textContent = count;
      bag.parentElement.hidden = count === 0 && (item === 'mushroom' || item === 'shell');
      bag.parentElement.setAttribute('aria-label', `${count} ${count === 1 ? names.name : names.many}`);
      add.querySelector('[data-count]').textContent = count;
      add.disabled = !count;
      add.setAttribute('aria-description', `${count} in the bag`);
      const pictures = remove.querySelector('[data-items]');
      pictures.replaceChildren();
      for (let i = 0; i < Math.min(inPot, 8); i++) pictures.append(stamp(scene, item, names.icon));
      remove.querySelector('[data-count]').textContent = inPot;
      remove.disabled = !inPot;
      remove.setAttribute('aria-description', `${inPot} in the pot`);
    }
    syncPickups();
    for (const actor of actors) {
      actor.marker.setVisible(enabled(actor));
      if (!actor.site) continue;
      const stage = round.places[actor.id];
      paintSite(actor, stage);
      const shop = BUSINESSES.find(business => business.id === stage?.business);
      if (actor.showShop) actor.showShop(shop);
      else actor.marker.setText(shop ? `${actor.icon}${shop.icon}` : actor.icon);
    }
    byId('potion-bag').hidden = !round.potion;
    broom.hidden = !round.broom;
    broom.setAttribute('aria-pressed', String(Boolean(scene.flying)));
    renderRequest();
    renderRecipe();
    renderGuide();
  }

  function renderGuide() {
    step = nextStep(round, seen);
    const text = stepWords(step, false);
    guide.dataset.step = step.code;
    if (guideLine.textContent !== text) {
      guideLine.replaceChildren();
      for (const token of Array.from(text)) {
        const item = ingredients.find(key => INGREDIENTS[key].icon === token);
        guideLine.append(item ? stamp(scene, item, token) : token);
      }
      guideLine.normalize();
    }
    guide.hidden = false;
    hearGuide.hidden = !localVoice();
  }

  function guideTarget(hero) {
    if (!step.target) return null;
    const fixed = actors.find(actor => actor.id === step.target);
    if (fixed) return fixed.marker.visible ? fixed : null;
    const wanted = new Set(step.missing?.map(need => need.item));
    let best = null, distance = Infinity;
    for (const actor of itemActors.values()) {
      if (!wanted.has(actor.item)) continue;
      const away = Math.hypot(actor.x - hero.x, actor.y - hero.y);
      if (away < distance) { best = actor; distance = away; }
    }
    return best;
  }

  function activate(actor) {
    if (!actor || !actor.marker.visible || request.open || panel.open || library.open || farms.modalOpen()) return;
    const hadFocus = document.activeElement === action;
    scene.stopWalking();
    if (actor.id === 'library') {
      library.show();
    } else if (actor.crossing) {
      if (!scene.travelTo(actor.crossing)) return;
      render();
      setNearby(scene.hero);
      keepFocus(hadFocus);
      describe(worldMessage, actor.arrival, actor.icon);
      playSound(340);
    } else if (actor.item) {
      if (!round.pick(actor.id)) return;
      farms.changed();
      render();
      setNearby(scene.hero);
      keepFocus(hadFocus);
      describe(worldMessage, `Picked ${actor.portion}.`, actor.icon);
      playSound(480);
    } else if (actor.id === 'coven' || actor.id === 'egg') {
      const broomLesson = actor.id === 'coven';
      if (!(broomLesson ? round.learnBroom() : round.discoverEgg())) return;
      farms.changed();
      render();
      setNearby(scene.hero);
      keepFocus(hadFocus);
      describe(worldMessage, broomLesson ? 'The coven taught you to fly.' : 'You found a warm dragon egg!', actor.icon);
      playSound(630);
    } else {
      if (actor.site) {
        requestId = actor.id;
        seen.add(actor.id);
        decision = null;
        byId('paint-panel').hidden = true;
        describe(byId('barn-result'), '');
      }
      render();
      if (!actor.site) paintMix();
      (actor.site ? request : panel).showModal();
      playSound(450);
    }
  }

  function addItem(item) {
    if (!round.add(item)) return;
    render();
    paintMix('add', item);
    describe(message, `Added ${INGREDIENTS[item].name}.`, INGREDIENTS[item].icon);
    playSound(350);
  }

  function itemControl(item, kind, run) {
    const ingredient = INGREDIENTS[item];
    const article = item === 'acorn' ? 'an' : 'a';
    const button = choice('', `${kind} ${article} ${ingredient.name}`, run);
    button.id = `${kind === 'Add' ? 'add' : 'remove'}-${item}`;
    const inner = document.createElement('span');
    inner.setAttribute('aria-hidden', 'true');
    const pictures = document.createElement('span');
    pictures.dataset.items = '';
    if (kind === 'Add') pictures.append(stamp(scene, item, ingredient.icon));
    const count = document.createElement('span');
    count.dataset.count = '';
    inner.append(pictures, ' ', count);
    button.append(inner);
    return button;
  }

  function bindIngredientDrag(source, item) {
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
      const target = document.elementFromPoint(event.clientX, event.clientY);
      if (target === picture || potDrop.contains(target)) addItem(item);
    });
    for (const type of ['pointercancel', 'lostpointercapture']) {
      source.addEventListener(type, event => { if (drag?.id === event.pointerId) cancelDrag(); });
    }
  }

  for (const item of ingredients) {
    const bag = byId('bag-' + item);
    bag.parentElement.replaceChildren(stamp(scene, item, INGREDIENTS[item].icon), ' ', bag);
    const add = itemControl(item, 'Add', event => { if (!event.detail || !suppressedClicks.has(add)) addItem(item); });
    bindIngredientDrag(add, item);
    const remove = itemControl(item, 'Return', () => {
      if (!round.takeOut(item)) return;
      render();
      paintMix('remove', item);
      describe(message, `Returned ${INGREDIENTS[item].name}.`, INGREDIENTS[item].icon);
      playSound(300);
    });
    controls.set(item, {add, remove});
    byId('mix-ingredients').append(add);
    byId('pot-ingredients').append(remove);
  }

  function announceStir(text, picture) {
    const announce = () => {
      describe(message, text, picture);
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        message.querySelector('[data-picture]').animate([{transform: 'translateY(9px)'}, {transform: 'translateY(0)'}], 210);
      }
    };
    const label = message.querySelector('[data-message]');
    if (label.textContent === text) {
      describe(message, '');
      requestAnimationFrame(() => { if (panel.open && !label.textContent) announce(); });
    } else announce();
  }

  byId('pour').addEventListener('click', () => {
    const poured = round.pour();
    render();
    if (poured) paintMix('pour');
    describe(message, poured ? 'Water in the pot.' : 'Fill the jug first.', '💧');
    playSound(poured ? 280 : 210);
  });
  stirButton.addEventListener('click', () => {
    const result = round.stir();
    if (!result) return;
    const school = SCHOOLS.find(choice => choice.id === round.school);
    const [picture, text] = reaction(result);
    if (result.ok) farms.changed();
    render();
    paintMix('stir', result.item, result.problem);
    announceStir(text, result.ok && school ? school.spark[0] : picture);
    playSound(result.ok ? 520 + 30 * Math.max(0, SCHOOLS.indexOf(school)) : 230);
    if (result.ok) byId('close-cauldron').focus();
  });
  for (const school of SCHOOLS) {
    byId('school-options').append(choice(`${school.icon} ${school.name}`, `Choose ${school.name} magic`, () => {
      if (!round.chooseSchool(school.id)) return;
      farms.changed();
      render();
      paintMix('school');
      describe(message, `${school.name} magic.`, school.spark[0]);
      playSound(490 + SCHOOLS.indexOf(school) * 31);
      byId('close-cauldron').focus();
    }));
  }
  byId('help-neighbour').addEventListener('click', () => request.close());
  byId('select-request').addEventListener('click', () => {
    if (!round.chooseRequest(requestId)) return;
    farms.changed();
    render();
    describe(byId('barn-result'), `Recipe chosen for the ${names[requestId]}.`);
    playSound(420);
  });

  function finishRepair() {
    if (!decision) return;
    const {repaint, colour, business} = decision;
    const done = repaint ? round.repaint(requestId, colour, business) : round.deliver(requestId, colour, business);
    if (!done) return;
    decision = null;
    byId('paint-panel').hidden = true;
    farms.changed();
    render();
    const text = repaint ? 'The new colour is ready!' : `The ${names[requestId]} is mended!`;
    describe(worldMessage, text, '✨');
    describe(byId('barn-result'), text, '✨');
    playSound(660);
    byId('close-request').focus();
  }

  function refreshDecision() {
    const site = siteById[requestId];
    const needsShop = site.kind === 'shop' && !decision.repaint;
    const earlier = round.places[requestId]?.business;
    byId('choose-business').hidden = site.kind !== 'shop' || BUSINESSES.some(choice => choice.id === earlier);
    byId('finish-repair').disabled = decision.colour === null || (needsShop && !decision.business);
    for (const [index, button] of [...byId('paint-colours').children].entries()) button.setAttribute('aria-pressed', String(decision.colour === index));
    for (const [index, button] of [...byId('paint-businesses').children].entries()) button.setAttribute('aria-pressed', String(decision.business === BUSINESSES[index].id));
  }

  function beginRepair(repaint) {
    decision = {repaint, colour: null, business: null};
    if (siteById[requestId].kind === 'boat') {
      decision.colour = 0;
      finishRepair();
      return;
    }
    byId('paint-panel').hidden = false;
    renderRequest();
    refreshDecision();
    playSound(430);
    byId('paint-colours').firstElementChild.focus();
  }
  COLOURS.forEach((colour, index) => {
    const button = choice('', `Colour ${index + 1}`, () => {
      decision.colour = index;
      refreshDecision();
      playSound(430);
    });
    button.style.setProperty('--paint-colour', colour);
    byId('paint-colours').append(button);
  });
  for (const business of BUSINESSES) {
    const button = choice('', business.name, () => {
      decision.business = business.id;
      refreshDecision();
      playSound(460);
    });
    button.append(stamp(scene, business.id, business.icon), ' ', business.name);
    byId('paint-businesses').append(button);
  }
  byId('deliver-potion').addEventListener('click', () => beginRepair(false));
  byId('repaint-site').addEventListener('click', () => beginRepair(true));
  byId('finish-repair').addEventListener('click', finishRepair);

  function closeMixing() {
    cancelDrag();
    stopHearing();
    clearMix();
    round.close();
    byId('cauldron-help').open = false;
    describe(message, '');
    render();
  }
  panel.querySelector('form').addEventListener('submit', closeMixing);
  panel.addEventListener('cancel', closeMixing);
  request.addEventListener('close', () => { decision = null; stopHearing(); });
  action.addEventListener('click', () => activate(nearby));
  broom.addEventListener('click', () => {
    if (!round.broom) return;
    scene.setFlying(!scene.flying);
    describe(worldMessage, scene.flying ? 'You are flying.' : 'Back on the ground.', '🧹');
    playSound(550);
  });
  for (const button of muteButtons) {
    button.addEventListener('click', () => {
      muted = !muted;
      for (const control of muteButtons) {
        control.setAttribute('aria-pressed', String(muted));
      }
      if (muted) {
        stopNotes();
        stopHearing();
      }
    });
  }
  hear.addEventListener('click', () => {
    const site = siteById[requestId];
    if (!site) return;
    const items = Object.entries(site.recipe.items).map(([item, count]) => `${count} ${count === 1 ? INGREDIENTS[item].name : INGREDIENTS[item].many}`);
    speak(`${site.ask} I need ${items.join(', ')} and ${waterName(...site.recipe.water).toLowerCase()} of water.`);
  });
  hearHelp.addEventListener('click', () => speak(byId('help-jug-explanation').textContent));
  hearGuide.addEventListener('click', () => speak(stepWords(step, true)));
  byId('cauldron-help').addEventListener('toggle', event => { if (!event.currentTarget.open) stopHearing(); });
  window.speechSynthesis?.addEventListener('voiceschanged', () => { renderRequest(); renderGuide(); hearHelp.hidden = !localVoice(); });
  byId('mute-world').hidden = false;
  render();
  let day;
  const farms = attachFarmPanel(round, () => {
    // Another farm (or a fresh visit) starts its own guide: no request opened yet.
    seen.clear();
    day?.refresh();
    describe(worldMessage, '');
    render();
  }, reset => {
    if (reset === false) scene.stopWalking();
    else scene.travelTo(scene.farm.spawn);
  });

  const library = attachLibraryDoor(farms, () => scene.stopWalking());
  day = attachValley(scene, round, farms, library, {playSound, speak, stopHearing, localVoice, stopNotes});

  return {
    setNearby,
    cancelDrag,
    guideTarget,
    // The arrow hands over to the action button once its target is in reach.
    actionable: actor => actor !== null && actor === nearby,
    modalOpen: () => day.open || request.open || panel.open || library.open || farms.modalOpen(),
    target(point, hero) {
      const matches = actor => actor.marker.visible && Math.abs(point.x - actor.x) < 23 &&
        point.y > actor.y - 36 && point.y < actor.y + 17;
      const actor = actors.find(matches) ?? [...itemActors.values()].find(matches) ??
        actors.find(a => !scene.flying && a.marker.visible && (a.onBuilding?.(point) ||
          (Math.abs(point.x - a.marker.x) < (a.moored ? 28 : 21) && point.y > a.marker.y - 45 && point.y < a.marker.y + 10)));
      if (!actor) return point;
      if (Math.hypot(actor.x - hero.x, actor.y - hero.y) > reach) return actor;
      activate(actor);
      return null;
    },
  };
}
