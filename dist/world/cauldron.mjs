import {BUSINESSES, COLOURS, INGREDIENTS, SCHOOLS, SITES, valley} from './core.mjs';
import {CauldronRound, availablePickups, ingredients, nextRequest, nextStep} from './cauldron-core.mjs';
import {attachWelcome} from './welcome.mjs';
import {attachFarmPanel} from './farm-panel.mjs';
import {attachLibraryDoor} from './library-door.mjs';
import {hasArt, hatchedMarker, heldFlask, paintActor, paintBarn, portrait, showPicture, signpost, stamp, townFront} from './paint.mjs';
import {paintPot} from './pot-picture.mjs';
import {attachSkyWhale} from './sky-whale.mjs';
import {attachShadowTheatre} from './shadow.mjs';
import {isIslandEggHatched} from './act-six-core.mjs';
import {attachNest} from './nest.mjs';
import {attachBreakfast} from './breakfast.mjs';
import {attachClockwork} from './clockwork.mjs';
import {paintLeak} from './pip.mjs';
import {paintMending} from './barn-picture.mjs';
import {attachScore} from './score.mjs';
import {createReader, localVoice, requestWords} from './narration.mjs';
import {guideCues} from './guide-voice.mjs';
import {attachValley} from './valley.mjs';
import {attachDialogue} from './dialogue-ui.mjs';
import {attachCutscene} from './cutscene-ui.mjs';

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

// Map the visible crop (object-fit: cover) back to the painted rim.
function inPainting(box, e) {
  const scale = Math.max(box.width / 720, box.height / 236);
  return {x: 360 + (e.clientX - box.left - box.width / 2) / scale,
          y: 118 + (e.clientY - box.top - box.height / 2) / scale};
}

function overPot({x, y}) {
  return Math.abs(x - 360) < 145 && y > 8 && y < 200;
}

function bindMixTools(panel, picture, round, drawSpoon) {
  const jug = byId('mix-jug'), pot = byId('pot-drop');
  let drag, pressed;

  function cancel() {
    pressed = null;
    if (!drag) return;
    const {source, id, copy} = drag;
    drag = null;
    if (source.hasPointerCapture(id)) source.releasePointerCapture(id);
    copy?.remove();
    jug.classList.remove('lifted');
    pot.classList.remove('ready-to-drop');
    if (source === picture) drawSpoon(null);
  }

  panel.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    pressed = e.target.closest('button, summary');
    if (drag) {
      pressed = null;
      panel.setPointerCapture(e.pointerId);
      e.preventDefault();
      return;
    }
    if (byId('mix-controls').hidden) return;
    const source = e.target.closest('#mix-jug, #pot-picture, #mix-ingredients button');
    if (!source || source.disabled) return;
    const box = picture.getBoundingClientRect();
    const start = inPainting(box, e);
    if (source === picture && !overPot(start)) return;
    e.preventDefault();
    pressed = null;
    source.setPointerCapture(e.pointerId);
    drag = {source, id: e.pointerId, box, x: e.clientX, y: e.clientY, moved: false,
      start, last: start, area: 0, length: 0};
    if (source === jug && round.jug) {
      drag.copy = pictureJug(round.jug, round.recipe.jug);
      drag.copy.id = 'held-jug';
      panel.append(drag.copy);
      jug.classList.add('lifted');
    }
    move(e);
  });

  function move(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const {source, copy, box, start, last} = drag;
    const now = picture.getBoundingClientRect();
    if (['x', 'y', 'width', 'height'].some(k => box[k] !== now[k])) return cancel();
    drag.moved ||= Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8;
    if (source === picture) {
      const p = inPainting(box, e);
      // Twice the signed area swept out from the starting point. Reversing
      // cancels out and a straight pull encloses nothing, at any speed.
      drag.area += (last.x - start.x) * (p.y - start.y) - (last.y - start.y) * (p.x - start.x);
      drag.length += Math.hypot(p.x - last.x, p.y - last.y);
      drag.last = p;
      drawSpoon(p);
    } else {
      pot.classList.toggle('ready-to-drop', drag.moved);
      if (copy) {
        copy.style.left = e.clientX + 'px';
        copy.style.top = e.clientY + 'px';
      }
    }
  }

  panel.addEventListener('pointermove', move);
  panel.addEventListener('pointerup', e => {
    move(e);
    if (!drag || e.pointerId !== drag.id) return;
    const {source, moved, area, length, start, last} = drag;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    cancel();
    if (source === picture) {
      // A broad turn in either direction. No need to close the loop.
      const gap = Math.hypot(last.x - start.x, last.y - start.y);
      if (moved && hit === picture && overPot(last) && Math.abs(area) > 1500 && length > gap * 1.8) {
        byId('stir').click();
      }
    } else if ((!moved && source.contains(hit)) || hit === picture || pot.contains(hit)) {
      if (source === jug) byId('pour').click();
      else source.click();
    }
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    panel.addEventListener(type, e => { if (drag?.id === e.pointerId) cancel(); });
  }
  // Touch may synthesize a click over a different control after release.
  // Only an ordinary press on that same button should produce a pointer click.
  panel.addEventListener('click', e => {
    if (drag || (e.detail && (!pressed || pressed !== e.target.closest('button, summary')))) {
      e.preventDefault();
      e.stopPropagation();
    }
    pressed = null;
  }, true);
  panel.addEventListener('keydown', e => {
    if (drag && e.key === 'Escape') {
      e.preventDefault();
      cancel();
    } else if ((e.key === 'Enter' && (drag || e.repeat)) || (drag && e.key === ' ')) e.preventDefault();
  });
  panel.addEventListener('scroll', cancel);
  window.addEventListener('resize', cancel);
  window.addEventListener('pagehide', cancel);
  return cancel;
}

function choice(text, label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = text;
  if (label) button.setAttribute('aria-label', label);
  button.addEventListener('click', action);
  return button;
}

function ingredientAmount(item, count) {
  return count + ' ' + INGREDIENTS[item][count === 1 ? 'name' : 'many'];
}

function showRecipe(scene, element, recipe, round) {
  const items = Object.entries(recipe.items).map(([item, count]) => {
    const picture = document.createElement('span');
    const ingredient = INGREDIENTS[item];
    for (let i = 0; i < count; i++) picture.append(stamp(scene, item, ingredient.icon));
    const label = document.createElement('b');
    label.textContent = ingredientAmount(item, count);
    picture.append(label);
    picture.setAttribute('role', 'img');
    picture.setAttribute('aria-label', `${label.textContent} needed, ${round.bag[item] ?? 0} in the bag`);
    return picture;
  });
  const water = document.createElement('span');
  water.id = element.id === 'barn-pictures' ? 'request-jug' : 'recipe-jug';
  water.className = 'jug-row';
  water.setAttribute('role', 'img');
  showWater(water, ...recipe.water);
  // Keep the request in its own units, even if the measuring jug has finer marks.
  const label = document.createElement('b');
  const fraction = recipe.water.join('/');
  label.textContent = fraction === '1/2' ? 'Half a jug' : fraction + ' jug';
  water.append(label);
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
  return needs.map(({item, count}) => {
    const amount = ['Zero', 'One', 'Two', 'Three'][count] ?? count;
    const noun = INGREDIENTS[item][count === 1 ? 'name' : 'many'].replace('moonpetal', 'moon petal');
    return amount + ' ' + noun + '.';
  }).join(' ');
}

function delivery(site) {
  return site === 'barn' ? 'Take the barn potion to the neighbor.' : `Take the mending potion to the ${names[site]}.`;
}

// What the guide line says for each step code from nextStep. `spoken` drops
// the pictures so the read-aloud voice doesn't name emoji.
function stepWords(step, spoken) {
  const site = siteById[step.site];
  const place = site && names[site.id];
  switch (step.code) {
    case 'first-visit': return spoken ? 'Broken barn? Go talk to the neighbor.' : 'Find Pip’s broken barn.';
    case 'visit': return `Someone at the ${place} needs help. Go and talk to them.`;
    case 'gather': {
      if (spoken) return `For the ${place} potion, find these. ${countedNames(step.missing)}`;
      const list = step.missing.map(({item, count}) => INGREDIENTS[item].icon + ' ' + ingredientAmount(item, count)).join(', ');
      return `Find ${list} for the ${place} potion.`;
    }
    case 'mix': return `You have everything! Mix the potion at the cauldron${spoken ? '' : ' 🥣'}.`;
    case 'deliver': return delivery(step.site);
    case 'coven': return `Every place is mended! Find the coven${spoken ? '' : ' 🧙'} in town.`;
    case 'egg': return `Fly your broom over the water to the island. Something is waiting.`;
    default: return 'The town is mended. Explore, and repaint anything you like.';
  }
}

function paintSite(actor, stage, business) {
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
    const painted = actor.changeFront?.(repaired, business, colour);
    if (repaired || !painted) townFront(drawing, repaired, colour);
    actor.showShop?.(repaired && !painted ? business : null);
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
      label: site.id === 'barn' ? 'Talk to the neighbor' : `Visit the ${names[site.id]}`})),
  ];
  // Text draws at a higher resolution so it stays sharp under the camera zoom.
  const textResolution = Math.min(4, Math.ceil((window.devicePixelRatio || 1) * 1.4));
  const markerStyle = {fontFamily: 'system-ui', fontSize: '30px', resolution: textResolution};
  const buildMarker = actor => paintActor(scene, actor) ?? scene.add.text(actor.x, actor.y, actor.icon, markerStyle).setOrigin(.5, 1).setDepth(1);
  const itemActors = new Map();
  signpost(scene, markers.Woods.x + 48, markers.Woods.y - 92, 'Woods', textResolution);
  signpost(scene, markers.TownSquare.x - 8, markers.TownSquare.y - 95, 'Willowbank', textResolution);
  signpost(scene, markers.LibraryDoor.x - 71, markers.LibraryDoor.y - 30, 'Library', textResolution);
  for (const actor of actors) {
    actor.town = hasArt(scene, 'farmhouse');
    actor.marker = buildMarker(actor);
    if (actor.id === 'egg') {
      // The nest sits beside its approach tile, even when the hero is flying.
      actor.moored = true;
      actor.marker.setPosition(actor.x - 28, actor.y + 12).setDepth(.55);
      actor.shell = actor.marker;
      actor.song = scene.add.text(actor.x - 66, actor.y - 45, '♫', {
        fontSize: '24px', color: '#4b2853', stroke: '#fff7bd', strokeThickness: 4, resolution: textResolution,
      }).setDepth(.6);
    }
    if (actor.id === 'barn') paintBarn(scene, actor);
    if (actor.town && actor.site?.kind === 'shop') {
      // The boards come down, but the door stays put as the keeper steps aside.
      actor.onBuilding = p => Math.abs(p.x - actor.x - 41) <= 24 && p.y >= actor.y - 87 && p.y <= actor.y - 27;
    }
    if (actor.site) actor.building = scene.add.graphics().setPosition(actor.x, actor.y - (actor.id === 'barn' ? 33 : actor.town && actor.id !== 'boat' ? 64 : 38));
  }

  if (hasArt(scene, 'pot')) byId('stir').prepend(stamp(scene, 'pot', ''));
  const request = byId('barn-request');
  const panel = byId('cauldron-panel');
  const action = byId('farm-action');
  const flask = heldFlask(scene);
  const yard = byId('hearth');
  const picture = document.createElement('canvas');
  picture.id = 'pot-picture';
  picture.width = 1440;
  picture.height = 472;
  let endPicture, still;
  const cancelDrag = bindMixTools(panel, picture, round, spoon => {
    endPicture?.();
    endPicture = showPicture(scene, picture, paintPot, spoon ? {...still, event: 'idle', spoon} : still, 0);
  });
  function paintMix(event = 'idle', detail = {}) {
    endPicture?.();
    if (!round.recipe && !round.potion) return;
    if (!picture.isConnected) yard.append(picture);
    still = {
      pot: {...round.pot}, water: round.water > 0, potion: round.potion,
      color: SCHOOLS.find(school => school.id === round.school)?.color ?? null,
      event, ...detail,
    };
    const duration = event === 'idle' || event === 'fill' ? 0 : event === 'add' ? 420 : 720;
    endPicture = showPicture(scene, picture, paintPot, still, duration);
  }
  function clearMix() {
    cancelDrag();
    endPicture?.();
    picture.remove();
  }
  panel.addEventListener('close', () => { if (!panel.open) clearMix(); });
  const mixControls = byId('mix-controls');
  const marks = byId('jug-marks');
  const stirButton = byId('stir');
  for (const id of ['map-sound', 'mill-sound', 'counter-sound', 'reed-sound', 'quay-sound', 'book-sound', 'keeper-sound', 'clockwork-sound', 'shadow-sound', 'nest-sound', 'breakfast-sound', 'heron-sound', 'cat-sound', 'window-sound', 'whale-sound']) byId(id).append(byId('mute-world').querySelector('svg').cloneNode(true));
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
  const controls = new Map();
  let nearby, sound, requestId, decision, markedJob;
  // Keep a quiet tab quiet on reload. No sound setting belongs to a farm.
  let muted = false;
  try { muted = sessionStorage.getItem('willowbank-muted') === '1'; } catch { /* Storage can be unavailable. */ }
  const voices = new Set();
  function stopNotes() {
    for (const tone of voices) tone.stop();
    voices.clear();
  }

  let plucked, throat, hum, peep, purr;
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
      } else if (instrument === 'hum' || instrument === 'peep') {
        // The same pitch and envelope, first round and soft, then reedy.
        hum ??= sound.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, .24, .08]));
        peep ??= sound.createPeriodicWave(new Float32Array(4), new Float32Array([0, 1, .07, .42]));
        tone.setPeriodicWave(instrument === 'hum' ? hum : peep);
        volume.gain.setValueAtTime(.0001, now);
        volume.gain.linearRampToValueAtTime(.058, now + .031);
        volume.gain.linearRampToValueAtTime(.04, now + .143);
      } else if (instrument === 'purr') {
        // Two warm breaths with the rumble high enough to hear on a phone.
        purr ??= sound.createPeriodicWave(new Float32Array(13),
          new Float32Array([0, .1, .2, .36, .67, .65, .42, .28, .21, .16, .13, .07, .05]));
        tone.setPeriodicWave(purr);
        volume.gain.setValueAtTime(.0001, now);
        volume.gain.linearRampToValueAtTime(.1, now + .15);
        volume.gain.linearRampToValueAtTime(.022, now + .53);
        volume.gain.linearRampToValueAtTime(.084, now + .73);
        volume.gain.linearRampToValueAtTime(.045, now + 1.06);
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

  const context = () => sound ??= new AudioContext();
  const reader = createReader(context);
  let score;
  function stopHearing() {
    score?.stop();
    reader.stop();
  }
  function read(id, text, status, recover) {
    score?.stop();
    return reader.read(id, text, status, muted, undefined, recover);
  }
  function speak(text) {
    void read(null, text);
  }
  function voiceStatus(button, name, label) {
    button.setAttribute('aria-label', label);
    const status = document.createElement('span');
    status.id = 'voice-' + name + '-status';
    status.setAttribute('role', 'status');
    button.parentElement.after(status);
    return status;
  }
  const requestStatus = voiceStatus(hear, 'request', 'Hear the request');
  const helpStatus = voiceStatus(hearHelp, 'help', 'Hear the jug hint');
  const guideStatus = byId('voice-guide-status');
  window.addEventListener('pagehide', stopHearing);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopHearing(); });
  // A dialog covers the guide, even if the ingredients didn't change.
  const opened = new MutationObserver(changes => {
    if (changes.some(change => change.target.open)) {
      reader.stop(guideStatus);
      reader.stopMusic();
      day?.moth.interrupt();
    }
  });
  for (const dialog of document.querySelectorAll('dialog')) {
    opened.observe(dialog, {attributeFilter: ['open']});
  }

  function describe(element, text, picture = '') {
    element.querySelector('[data-picture]').textContent = picture;
    element.querySelector('[data-message]').textContent = text;
  }

  const nest = attachNest({playSound, stopNotes});
  let pickupAt, showingEgg = false;
  let lastCount;
  function announce(text, picture, kind) {
    lastCount?.classList.remove('just-picked');
    pickupAt = kind === 'pickup' ? {x: scene.hero.x, y: scene.hero.y} : null;
    showingEgg = kind === 'egg';
    describe(worldMessage, text, picture);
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

  function hits(actor, point) {
    return actor.marker.visible && Math.abs(point.x - actor.x) < 23 &&
      point.y > actor.y - 36 && point.y < actor.y + 17;
  }

  function enabled(actor) {
    if (actor.id === 'coven') return !nextRequest(round.places) && !round.broom;
    return true;
  }

  const cutsceneOwnedActors = new Set();

  const island = actors.find(actor => actor.id === 'egg');
  function refreshNest() {
    const hatched = isIslandEggHatched(round.story);
    const label = hatched ? 'Meet the little dragon' : round.egg ? 'Hum to the egg' : 'Look at the egg';
    if (island.label === label && island.hatched === hatched) return;
    island.label = label;
    island.hatched = hatched;
    if (hatched) {
      island.dragon ??= hatchedMarker(scene, island.shell.x, island.shell.y);
      if (showingEgg) announce('');
    }
    island.shell.setVisible(!hatched);
    island.dragon?.setVisible(hatched);
    island.marker = hatched ? island.dragon : island.shell;
    island.song.setVisible(hatched || round.egg);
  }

  function setNearby(hero, autoPick = false) {
    // The rain may arrive via Story without a cauldron action or a farm reload.
    refreshNest();
    day?.nearby();
    let best = reach;
    nearby = null;
    for (const actor of actors) {
      if (!actor.marker.visible) continue;
      const distance = Math.hypot(actor.x - hero.x, actor.y - hero.y);
      // Leave the feet on the action point. Give the two figures room to meet.
      if (!actor.moored && !cutsceneOwnedActors.has(actor.id)) {
        const side = actor.id === 'coven' || actor.id === 'library' ? -1 : 1;
        const gap = Math.max(0, 1 - distance / 45);
        actor.marker.x = actor.x + side * gap * 37;
        actor.greet?.(distance <= reach && !scene.flying, gap);
        actor.showRoof?.(hero);
      }
      if (distance > best) continue;
      best = distance;
      nearby = actor;
    }
    // The tap already chose an ingredient. Don't offer another Pick
    // on the way past a flower or just before the bag changes.
    if (!autoPick) {
      for (const actor of itemActors.values()) {
        const distance = Math.hypot(actor.x - hero.x, actor.y - hero.y);
        if (distance >= best) continue;
        best = distance;
        nearby = actor;
      }
    }
    if (pickupAt && (day?.open || Math.hypot(hero.x - pickupAt.x, hero.y - pickupAt.y) > scene.farm.size)) announce('');
    if (showingEgg && nearby?.id !== 'egg') announce('');
    const label = nearby?.label ?? '';
    if (action.textContent !== label) {
      action.replaceChildren();
      if (nearby) action.append(portrait(scene, nearby.hatched ? 'hatchling' : nearby.item ?? nearby.id), label);
    }
    const hidden = !nearby;
    if (action.hidden !== hidden) action.hidden = hidden;
  }

  function keepFocus(hadFocus) {
    if (hadFocus && action.hidden) byId('farm').focus({preventScroll: true});
  }

  const drip = byId('pip-leak'), aside = byId('pip-aside');
  const leakCanvas = drip.querySelector('canvas');
  let stopLeak, stopDrop, dropTimer;

  function quietDrip() {
    clearTimeout(dropTimer);
    stopDrop?.();
    stopDrop = undefined;
  }
  function endLeak() {
    quietDrip();
    stopLeak?.();
    stopLeak = undefined;
    drip.hidden = true;
  }
  function splash(event) {
    if (drip.hidden || (event !== 'arrive' && !request.open)) return;
    quietDrip();
    stopLeak?.();
    stopLeak = showPicture(scene, leakCanvas, paintLeak, {event}, 1500);
    if (event === 'arrive') {
      aside.textContent = '“My lantern paper’s getting wet!”';
      return;
    }
    reader.stop(requestStatus);
    const caught = event === 'catch';
    aside.textContent = caught ? 'Plink! “My nose thanks you.”' :
      '“Ah… AH… CHOO! Right up my nose!”';
    if (muted) return;
    const soundDrop = () => {
      if (!request.open || drip.hidden || document.hidden) return;
      stopDrop = caught ? playSound(1046, 880, .46, 'pluck') : playSound(570, 116, .28, 'croak');
    };
    if (scene.still.matches) soundDrop();
    else {
      stopDrop = playSound(740, 390, .34, 'pluck');
      dropTimer = setTimeout(soundDrop, caught ? 485 : 685);
    }
  }
  byId('pip-nose').onclick = () => splash('sneeze');
  byId('pip-jug').onclick = () => day.jug.open('leak');
  byId('pip-bucket').onclick = () => splash('catch');
  hear.addEventListener('click', quietDrip);
  window.addEventListener('pagehide', quietDrip);
  document.addEventListener('visibilitychange', () => { if (document.hidden) quietDrip(); });

  const reveal = byId('barn-reveal');
  const invitation = byId('make-with-pip');
  const barnCanvas = document.createElement('canvas');
  barnCanvas.width = 1040;
  barnCanvas.height = 420;
  let stopMending;
  function showBarn(duration, repaint) {
    stopMending?.();
    reveal.append(barnCanvas);
    stopMending = showPicture(scene, barnCanvas, paintMending, {
      color: COLOURS[round.places.barn.colour] ?? COLOURS[0], repaint,
    }, duration);
  }
  function clearBarn() {
    stopMending?.();
    barnCanvas.remove();
    reveal.hidden = true;
  }

  const sky = attachSkyWhale(scene, {playSound, stopNotes, stopHearing});
  const theatre = attachShadowTheatre(scene, {playSound, stopNotes, stopHearing, cancelDrag});
  const spell = byId('cast-spell');
  spell.addEventListener('click', () => theatre.open(round.school));
  const breakfast = attachBreakfast({playSound, stopNotes, stopHearing});
  // Spec 675: pass lazy farm callbacks because `const farms` is declared later in this scope.
  const showShopToy = attachClockwork({
    playSound, stopNotes, stopHearing, round,
    save: () => farms.changed(),
    isTemporary: () => farms.temporary,
  });
  const dialogue = attachDialogue({
    read,
    stopHearing,
    onEvent(ev) {
      if (ev === 'open.barn_request' && request.open) {
        const target = !byId('barn-pictures').hidden ? byId('barn-pictures') : byId('close-request');
        target.focus({preventScroll: true});
        return true;
      }
      return false;
    },
  });
  const cutsceneStage = (() => {
    let walkRaf = 0;
    const savedActorPos = new Map();
    const reactingActors = new Set();
    let savedCameraFollow = null;
    const cueMap = {
      chime: () => playSound(660, 880, .18, 'pluck'),
      supper_bell: () => playSound(523, 784, .22, 'pluck'),
      cheer: () => playSound(587, 880, .2, 'peep'),
    };
    function resolveMarker(name, markersDoc) {
      const def = markersDoc?.markers?.[name];
      if (def?.relativeTo === 'valley.barn.position') {
        return {x: valley.barn.position.x + (def.dx ?? 0), y: valley.barn.position.y + (def.dy ?? 0)};
      }
      const mapMarker = scene.farm?.markers?.[name];
      if (mapMarker) return {x: mapMarker.x, y: mapMarker.y};
      return null;
    }
    function stopWalk() {
      if (walkRaf) { cancelAnimationFrame(walkRaf); walkRaf = 0; }
    }
    return {
      resolveMarker,
      camera(name, pt, ms) {
        const cam = scene.cameras?.main;
        if (!cam || !pt) return;
        if (!savedCameraFollow) {
          savedCameraFollow = {
            roundPixels: cam.roundPixels ?? true,
            lerpX: cam.lerp?.x ?? 1,
            lerpY: cam.lerp?.y ?? 1,
            offsetX: cam.followOffset?.x ?? 0,
            offsetY: cam.followOffset?.y ?? 0,
          };
        }
        if (ms <= 0 || typeof cam.pan !== 'function') cam.centerOn?.(pt.x, pt.y);
        else cam.pan(pt.x, pt.y, ms, 'Sine.easeInOut', true);
      },
      walk(actorId, toName, pt, ms) {
        stopWalk();
        const actor = actors.find(a => a.id === actorId);
        if (!actor?.marker || !pt) return;
        cutsceneOwnedActors.add(actorId);
        if (!savedActorPos.has(actorId)) savedActorPos.set(actorId, {x: actor.marker.x, y: actor.marker.y});
        if (ms <= 0) {
          actor.marker.setPosition?.(pt.x, pt.y);
          return;
        }
        const startX = actor.marker.x, startY = actor.marker.y;
        const t0 = performance.now();
        const tick = now => {
          const p = Math.min(1, (now - t0) / ms);
          actor.marker.setPosition?.(startX + (pt.x - startX) * p, startY + (pt.y - startY) * p);
          if (p < 1) walkRaf = requestAnimationFrame(tick);
          else walkRaf = 0;
        };
        walkRaf = requestAnimationFrame(tick);
      },
      react(actorId) {
        reactingActors.add(actorId);
        actors.find(a => a.id === actorId)?.cheer?.();
      },
      sound(cue) {
        if (muted) return;
        (cueMap[cue] ?? (() => playSound(580)))();
      },
      cancel() {
        stopWalk();
        for (const [actorId, pos] of savedActorPos.entries()) {
          actors.find(a => a.id === actorId)?.marker?.setPosition?.(pos.x, pos.y);
        }
        savedActorPos.clear();
        for (const actorId of reactingActors) {
          actors.find(a => a.id === actorId)?.settle?.();
        }
        reactingActors.clear();
        cutsceneOwnedActors.clear();
        const cam = scene.cameras?.main;
        if (savedCameraFollow && scene.hero && cam?.startFollow) {
          cam.panEffect?.reset?.();
          const f = savedCameraFollow;
          cam.startFollow(scene.hero, f.roundPixels, f.lerpX, f.lerpY);
          cam.setFollowOffset?.(f.offsetX, f.offsetY);
        }
        savedCameraFollow = null;
      },
    };
  })();
  const cutscene = attachCutscene({
    read,
    stopHearing,
    playSound,
    reducedMotion: () => scene.still.matches,
    stage: cutsceneStage,
  });
  byId('barn-talk').addEventListener('click', () => {
    if (!request.open || requestId !== 'barn') return;
    cutscene.skip();
    void dialogue.open('./content/dialogue/barn.ink.json', round, {opener: byId('barn-talk')});
  });

  function renderRequest() {
    if (!requestId) return;
    const site = siteById[requestId];
    const mended = round.isMended(requestId);
    breakfast.offer(requestId === 'shopA' && !decision);
    showShopToy(site.kind === 'shop' && !decision, mended ? round.places[requestId] : null);
    const title = requestId === 'barn' ? (mended ? 'The barn is mended!' : valley.barn.request) :
      mended ? `The ${names[requestId]} is mended!` : site.ask;
    const afloat = requestId === 'boat' && mended;
    byId('skiff-welcome').hidden = !afloat;
    byId('barn-title').textContent = afloat ? 'Otter’s skiff' : title;
    const show = requestId === 'barn' && mended && !decision;
    const leaking = requestId === 'barn' && !mended && !decision && !round.potion;
    byId('neighbour').hidden = show || leaking || afloat;
    if (leaking && drip.hidden) {
      drip.hidden = false;
      splash('arrive');
    } else if (!leaking) endLeak();
    if (!show && !leaking && !afloat) byId('neighbour').replaceChildren(portrait(scene, requestId, mended));
    invitation.hidden = !show || (round.day?.phase ?? 'paper') !== 'paper';
    byId('pip-story').hidden = !show;
    byId('pip-thanks').hidden = invitation.hidden;
    if (!invitation.hidden) {
      const light = round.day?.lantern;
      byId('pip-thanks').textContent = light ?
        '“Shall we keep your ' + light + ' lantern for tonight?”' :
        '“My lantern paper will stay dry! The last boat needs a light.”';
      invitation.textContent = light ? 'Choose with Pip' : 'Make a lantern with Pip';
    }
    if (!show) clearBarn();
    else if (reveal.hidden) {
      reveal.hidden = false;
      showBarn(0);
    }
    byId('barn-pictures').hidden = mended || Boolean(decision);
    byId('barn-pictures').setAttribute('aria-label', `The ${names[requestId]} recipe`);
    if (!mended) showRecipe(scene, byId('barn-pictures'), site.recipe, round);
    byId('barn-talk').hidden = requestId !== 'barn' || Boolean(decision);
    byId('help-neighbour').hidden = mended || Boolean(decision) || round.potion || round.job !== requestId;
    hear.hidden = mended || Boolean(decision);
    byId('deliver-potion').hidden = mended || Boolean(decision) || !round.potion || round.job !== requestId;
    byId('select-request').hidden = mended || Boolean(decision) || round.potion || round.job === requestId;
    byId('repaint-site').hidden = !mended || site.kind === 'boat' || Boolean(decision);
    byId('potion-target').textContent = round.potion && round.job && round.job !== requestId ? `Your potion is for the ${names[round.job]}.` : '';
  }

  function renderRecipe() {
    const recipe = round.recipe;
    mixControls.hidden = round.potion || !recipe;
    if (mixControls.hidden && panel.open && help.open) reader.stop(helpStatus);
    stirButton.hidden = mixControls.hidden;
    byId('mix-done').hidden = !mixControls.hidden;
    byId('mix-message').textContent = round.potion && round.job ? delivery(round.job) : 'The town is mended!';
    byId('carry-potion').hidden = !round.potion;
    const school = SCHOOLS.find(s => s.id === round.school);
    sky.offer(school);
    spell.hidden = !school;
    if (school) {
      const parent = mixControls.hidden ? byId('mix-done') : panel;
      if (spell.parentElement !== parent) parent.append(spell);
      spell.textContent = `Cast shadows · ${school.name}`;
    }
    byId('school-choice').hidden = Boolean(round.school || (!round.potion && !SITES.some(site => round.isMended(site.id))));
    hearHelp.hidden = false;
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
      if (actor.id === 'egg') refreshNest();
      if (!actor.site) continue;
      const stage = round.places[actor.id];
      // A portable farm can carry extra fields. Only a mended shop owns a sign.
      const shop = actor.site.kind === 'shop' && stage?.state === 'mended'
        ? BUSINESSES.find(business => business.id === stage.business) : null;
      paintSite(actor, stage, shop);
      if (!actor.showShop) actor.marker.setText(shop ? `${actor.icon}${shop.icon}` : actor.icon);
    }
    byId('potion-bag').hidden = !round.potion;
    flask(round.potion, SCHOOLS.find(school => school.id === round.school)?.color ?? null);
    broom.hidden = !round.broom;
    broom.setAttribute('aria-pressed', String(Boolean(scene.flying)));
    renderRequest();
    renderRecipe();
    renderGuide();
  }

  function renderGuide() {
    const previous = stepWords(step, true);
    step = nextStep(round, seen);
    if (previous !== stepWords(step, true)) reader.stop(guideStatus);
    const text = stepWords(step, false);
    guide.dataset.step = step.code;
    byId('duck-trail').hidden = step.code !== 'visit' || step.site !== 'shopA';
    if (guideLine.textContent !== text) {
      guideLine.replaceChildren();
      for (const token of Array.from(text)) {
        const item = ingredients.find(key => INGREDIENTS[key].icon === token);
        guideLine.append(item ? stamp(scene, item, token) : token);
      }
      guideLine.normalize();
    }
    guide.hidden = false;
    hearGuide.hidden = false;
  }

  function guideTarget(hero) {
    if (day?.moth.leading || !step.target) return null;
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

  function repairButton(button) {
    const target = guideTarget(scene.hero);
    button.hidden = !target;
    if (!target) return;
    const name = target.hatched ? 'the little dragon' : target.portion ?? (target.id === 'barn' ? 'Pip' : 'the ' + (names[target.id] ?? target.id));
    const verb = nearby === target ? 'Back to ' : scene.flying ? 'Fly to ' : 'Walk to ';
    button.replaceChildren(button.querySelector('svg'), 'Repairs · ' + verb + name,
      portrait(scene, target.hatched ? 'hatchling' : target.item ?? target.id));
  }

  function actorAt(point, direct) {
    return actors.find(actor => hits(actor, point)) ?? direct ??
      actors.find(a => (!scene.flying || a.id === 'egg') && a.marker.visible && (a.onBuilding?.(point) ||
        (Math.abs(point.x - a.marker.x) < (a.moored ? 28 : 21) && point.y > a.marker.y - 45 && point.y < a.marker.y + 10)));
  }

  function activate(actor) {
    if (!actor || !actor.marker.visible || request.open || panel.open || library.open || nest.open || farms.modalOpen()) return;
    const hadFocus = document.activeElement === action;
    scene.stopWalking();
    if (actor.id === 'library') {
      library.show();
    } else if (actor.crossing) {
      if (!scene.travelTo(actor.crossing)) return;
      render();
      setNearby(scene.hero);
      keepFocus(hadFocus);
      announce(actor.arrival, actor.icon);
      playSound(340);
    } else if (actor.item) {
      if (!round.pick(actor.id)) return;
      farms.changed();
      render();
      setNearby(scene.hero);
      keepFocus(hadFocus);
      announce(`Picked ${actor.portion}.`, actor.icon, 'pickup');
      lastCount = byId('bag-' + actor.item).parentElement;
      lastCount.classList.add('just-picked');
      if (!scene.still.matches) lastCount.animate?.([
        {transform:'translateY(0)'}, {transform:'translateY(-7px)',offset:.32}, {transform:'translateY(0)'},
      ], {duration:360, easing:'ease-out'});
      playSound(480);
    } else if (actor.id === 'coven' || actor.id === 'egg') {
      const broomLesson = actor.id === 'coven';
      const discovered = broomLesson ? round.learnBroom() : round.discoverEgg();
      if (discovered) {
        farms.changed();
        render();
        setNearby(scene.hero);
        keepFocus(hadFocus);
      }
      if (!broomLesson && (!discovered || isIslandEggHatched(round.story))) {
        announce('');
        nest.show(isIslandEggHatched(round.story));
      } else if (discovered) {
        announce(broomLesson ? 'The coven taught you to fly.' : 'You found a warm dragon egg!', actor.icon, broomLesson ? null : 'egg');
        playSound(630);
      }
    } else {
      if (pickupAt) announce('');
      if (actor.site) {
        requestId = actor.id;
        seen.add(actor.id);
        decision = null;
        byId('paint-panel').hidden = true;
        describe(byId('barn-result'), '');
        byId('barn-result').classList.remove('confirmed');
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
    paintMix('add', {item});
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

  for (const item of ingredients) {
    const bag = byId('bag-' + item);
    bag.parentElement.replaceChildren(stamp(scene, item, INGREDIENTS[item].icon), ' ', bag);
    const add = itemControl(item, 'Add', () => addItem(item));
    const remove = itemControl(item, 'Return', () => {
      if (!round.takeOut(item)) return;
      render();
      paintMix('remove', {item});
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
    const fill = round.jug;
    const poured = round.pour();
    render();
    if (poured) paintMix('pour', {fill, divisions: round.recipe.jug});
    describe(message, poured ? 'Water in the pot.' : 'Fill the jug first.', '💧');
    playSound(poured ? 280 : 210);
  });
  stirButton.addEventListener('click', () => {
    const hadIngredients = Object.values(round.pot).some(count => count > 0);
    const result = round.stir();
    if (!result) return;
    const school = SCHOOLS.find(choice => choice.id === round.school);
    const [picture, text] = reaction(result);
    if (result.ok) {
      farms.changed();
      day.moth.repairs();
    }
    render();
    paintMix('stir', result);
    const refunded = hadIngredients && (result.problem === 'more' || result.problem === 'water-more');
    announceStir(refunded ? text + ' Back in the bag.' : text, result.ok && school ? school.spark[0] : picture);
    playSound(result.ok ? 520 + 30 * Math.max(0, SCHOOLS.indexOf(school)) : 230);
    if (result.ok) byId('carry-potion').focus();
  });
  for (const school of SCHOOLS) {
    byId('school-options').append(choice(`${school.icon} ${school.name}`, `Choose ${school.name} magic`, () => {
      if (!round.chooseSchool(school.id)) return;
      farms.changed();
      render();
      paintMix('school');
      describe(message, `${school.name} magic. Tap Whale on the path to call a sky whale!`, school.spark[0]);
      playSound(490 + SCHOOLS.indexOf(school) * 31);
      spell.focus();
    }));
  }
  byId('help-neighbour').addEventListener('click', () => {
    stopHearing();
    day.moth.repairs();
    request.close();
  });
  byId('select-request').addEventListener('click', () => {
    if (!round.chooseRequest(requestId)) return;
    day.moth.repairs();
    farms.changed();
    render();
    describe(byId('barn-result'), `Recipe chosen for the ${names[requestId]}.`);
    playSound(420);
  });

  function finishRepair() {
    if (!decision) return;
    const {repaint, colour, business} = decision;
    const previous = repaint && COLOURS[round.places[requestId]?.colour];
    const done = repaint ? round.repaint(requestId, colour, business) : round.deliver(requestId, colour, business);
    if (!done) return;
    decision = null;
    byId('paint-panel').hidden = true;
    farms.changed();
    render();
    const text = repaint ? 'The new color is ready!' : `The ${names[requestId]} is mended!`;
    announce('');
    if (requestId === 'barn') {
      day.refresh();
      showBarn(1300, previous);
      if (!repaint) {
        void cutscene.play('./content/cutscenes/barn-mended.json', {
          onDone: () => { if (request.open) byId('close-request').focus({preventScroll: true}); },
        });
      }
    }
    if (requestId !== 'boat') byId('barn-title').textContent = text;
    byId('barn-result').classList.add('confirmed');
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
    stopHearing();
    dialogue.close({returnFocus: false});
    cutscene.skip();
    describe(byId('barn-result'), '');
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
    const button = choice('', `Color ${index + 1}`, () => {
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
    theatre.reset();
    stopHearing();
    clearMix();
    round.close();
    byId('cauldron-help').open = false;
    describe(message, '');
    render();
  }
  panel.querySelector('form').addEventListener('submit', closeMixing);
  panel.addEventListener('cancel', closeMixing);
  request.querySelector('form').addEventListener('submit', stopHearing);
  request.addEventListener('cancel', e => {
    if (dialogue.openState) {
      e.preventDefault();
      dialogue.close({returnFocus: true});
      return;
    }
    if (cutscene.playing) {
      e.preventDefault();
      cutscene.skip();
      return;
    }
    stopHearing();
  });
  request.addEventListener('close', () => {
    if (request.open) return;
    dialogue.close({returnFocus: false});
    cutscene.skip();
    // Wait until the dialog is out of the way before the neighbour waves.
    if (byId('barn-result').classList.contains('confirmed')) {
      actors.find(actor => actor.id === requestId)?.cheer?.();
    }
    decision = requestId = null;
    breakfast.offer(false);
    showShopToy(false);
    clearBarn();
    endLeak();
    reader.stop(requestStatus);
  });
  request.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.repeat) e.preventDefault();
  });
  const seat = byId('skiff-seat'), board = byId('skiff-board');
  function showSeat() { seat.hidden = seat.complete && !seat.naturalWidth; }
  seat.addEventListener('error', showSeat);
  seat.addEventListener('load', showSeat);
  showSeat();

  // A touch can stay captured on a button after the finger slides off it.
  // Only a fresh press and release on this same invitation may set sail.
  let boarding;
  request.addEventListener('pointerdown', e => {
    boarding = e.target === board && e.isPrimary && e.button === 0 ? e.pointerId : null;
  });
  request.addEventListener('pointercancel', () => { boarding = null; });
  window.addEventListener('blur', () => { boarding = null; });
  board.addEventListener('pointerup', e => {
    boarding = boarding === e.pointerId && document.elementFromPoint(e.clientX, e.clientY) === board;
  });
  board.addEventListener('click', e => {
    if ((e.detail && boarding !== true) || !request.open || requestId !== 'boat' || !round.isMended('boat')) return;
    boarding = null;
    stopHearing();
    request.close();
    activate(actors.find(actor => actor.id === 'ferry-island'));
    (action.hidden ? byId('farm') : action).focus({preventScroll: true});
  });
  byId('skiff-stay').addEventListener('click', () => request.close());

  invitation.addEventListener('click', () => {
    if (!request.open || invitation.hidden) return;
    request.close();
    day.startPaper();
  });
  // The action button can change under a held finger as the hero moves.
  let pressed;
  action.addEventListener('pointerdown', () => { pressed = nearby; });
  action.addEventListener('pointercancel', () => { pressed = null; });
  action.addEventListener('blur', () => { pressed = null; });
  // An abandoned mouse press ends elsewhere without a click. A touch can
  // send pointerleave even on a successful tap, so check the release.
  window.addEventListener('pointerup', e => {
    if (pressed && !action.contains(e.target)) pressed = null;
  });
  action.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.repeat) e.preventDefault();
    else pressed = nearby;
  });
  action.addEventListener('click', () => {
    const original = pressed;
    pressed = null;
    if (!original || original === nearby) activate(nearby);
  });
  broom.addEventListener('click', () => {
    if (!round.broom) return;
    scene.setFlying(!scene.flying);
    announce(scene.flying ? 'You are flying.' : 'Back on the ground.', '🧹');
    playSound(550);
  });
  for (const button of muteButtons) {
    button.setAttribute('aria-pressed', String(muted));
    button.addEventListener('click', () => {
      muted = !muted;
      score.sync();
      try {
        if (muted) sessionStorage.setItem('willowbank-muted', '1');
        else sessionStorage.removeItem('willowbank-muted');
      } catch { /* The control still works for this visit. */ }
      for (const control of muteButtons) {
        control.setAttribute('aria-pressed', String(muted));
      }
      stopHearing();
      if (muted) {
        theatre.quiet();
        day.stopCalls();
        quietDrip();
        stopNotes();
      }
    });
  }
  hear.addEventListener('click', () => {
    const site = siteById[requestId];
    if (request.open && !hear.hidden && site) void read(site.id, requestWords(site), requestStatus);
  });
  const help = byId('cauldron-help');
  hearHelp.addEventListener('click', () => {
    if (!panel.open || !help.open || !round.recipe) return;
    void read(round.recipe.jug === 2 ? 'half' : 'level', byId('help-jug-explanation').textContent, helpStatus);
  });
  help.querySelector('summary').addEventListener('click', () => { if (help.open) reader.stop(helpStatus); });
  help.addEventListener('toggle', () => { if (!help.open) reader.stop(helpStatus); });
  byId('carry-potion').addEventListener('click', () => day.moth.repairs());
  hearGuide.addEventListener('click', () => {
    void read(guideCues(step), stepWords(step, true), guideStatus);
  });
  byId('mute-world').hidden = false;
  render();
  let day;
  const welcome = attachWelcome(scene, () => {
    scene.stopWalking();
    stopHearing();
    stopNotes();
  });
  score = attachScore(round, context, () => muted, reader);
  const farms = attachFarmPanel(round, welcome, () => {
    score.reset();
    for (const actor of actors) actor.settle?.();
    nest.reset();
    breakfast.offer(false);
    sky.reset();
    theatre.reset();
    dialogue.close({returnFocus: false});
    cutscene.skip();
    stopHearing();
    cancelDrag();
    // Another farm (or a fresh visit) starts its own guide: no request opened yet.
    seen.clear();
    day?.refresh();
    announce('');
    render();
  }, reset => {
    if (reset === false) scene.stopWalking();
    else scene.travelTo(scene.farm.spawn);
  });

  const library = attachLibraryDoor(farms, () => scene.stopWalking());
  day = attachValley(scene, round, farms, library, {
    playSound, read, speak, stopHearing, localVoice, stopNotes,
    moment: score.moment,
    music(clip, status, finish) {
      score.stop();
      return reader.music(clip, status, muted, finish);
    },
  });

  return {
    setNearby,
    cancelDrag,
    interrupt() { day.moth.interrupt(); day.herons.pause(); day.stopCalls(); nest.pause(); breakfast.pause(); },
    guideTarget, repairButton, actorAt,
    // The arrow hands over to the action button once its target is in reach.
    actionable: actor => actor !== null && actor === nearby,
    modalOpen: () => sky.open || day.open || request.open || panel.open || library.open || nest.open || farms.modalOpen(),
    directAt(point) {
      return [...itemActors.values()].find(actor => hits(actor, point)) ?? day.marshAt(point);
    },
    arrive(pickup, hero) {
      if (document.body.dataset.visit !== 'playing' || itemActors.get(pickup.id) !== pickup ||
          Math.hypot(pickup.x - hero.x, pickup.y - hero.y) > reach) return;
      activate(pickup);
    },
    target(point, hero, direct) {
      if (typeof direct === 'function') return direct();
      const actor = actorAt(point, direct);
      if (!actor) return point;
      if (Math.hypot(actor.x - hero.x, actor.y - hero.y) > reach) return actor;
      activate(actor);
      return null;
    },
  };
}
