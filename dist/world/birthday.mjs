import {adjust, addBatch, checkTray} from './birthday-core.mjs';
import {paintParty} from './birthday-scene.mjs';
import {paintJar} from './birthday-jars.mjs';
import {showPicture} from './paint.mjs';
import {hasPageOneRead} from './first-page-core.mjs';

const el = name => document.getElementById('birthday-' + name);
const kinds = ['cloud', 'star'];
const empty = () => ({cloud: 0, star: 0});

function describe(name, difference) {
  if (!difference) return name + ' is just right.';
  return name + ' needs ' + Math.abs(difference) + ' mL ' + (difference < 0 ? 'more.' : 'less.');
}

export function attachBirthday(scene, round, farms, refresh, audio) {
  const dialog = document.getElementById('birthday'), canvas = el('scene');
  const reply = el('reply'), example = el('example'), guests = el('guests');
  let pack, party, tray, bow, step, stop, timer, visit = 0;
  let shown = empty();
  const jars = {};
  el('sound').append(document.querySelector('#mute-world svg').cloneNode(true));

  function silence() {
    clearTimeout(timer);
    audio.stopNotes();
  }
  function ring() {
    silence();
    if (el('sound').getAttribute('aria-pressed') === 'true') return;
    const tune = [523, 784, 659, 880, 1047, 784];
    function play(i) {
      audio.playSound(tune[i], tune[i], .4, 'pluck');
      if (i + 1 < tune.length) timer = setTimeout(() => play(i + 1), i === 2 ? 260 : 135);
    }
    play(0);
  }
  el('sound').addEventListener('click', silence);
  document.addEventListener('visibilitychange', () => { if (document.hidden && dialog.open) silence(); });

  function sceneAt(event, duration = 1800) {
    stop?.();
    const kept = Boolean(round.story?.birthday);
    const moment = event === 'wish' ? 'The candle flame flares higher.' :
      event === 'match' ? 'A dab of icing sits on Ember’s nose.' : 'Ember leans over her birthday cake.';
    canvas.setAttribute('aria-label', moment + ' Pip wears a ' + bow + ' bow.' + (kept ? ' A ribbon marks the chair.' : ''));
    for (const colour of ['blue', 'gold']) el(colour).setAttribute('aria-pressed', String(colour === bow));
    stop = showPicture(scene, canvas, paintParty, {event, bow, kept}, duration);
  }
  function wish() {
    ring();
    sceneAt('wish', 2200);
    el('words').textContent = pack.wish;
  }
  el('bell').onclick = el('candle').onclick = el('wish').onclick = wish;
  for (const colour of ['blue', 'gold']) el(colour).onclick = () => {
    bow = colour;
    sceneAt('bow', 1100);
    el('words').textContent = pack[colour];
    audio.playSound(392, colour === 'blue' ? 523 : 659, .23, 'pluck');
  };
  el('story').onclick = () => {
    el('tale').hidden = !el('tale').hidden;
    el('story').setAttribute('aria-expanded', String(!el('tale').hidden));
    if (!el('tale').hidden) el('tale').scrollIntoView({block: 'nearest'});
  };

  function draw(amounts, animate = true) {
    for (const kind of kinds) {
      const b = el(kind), amount = amounts[kind], from = shown[kind];
      jars[kind]?.();
      jars[kind] = showPicture(scene, b.querySelector('canvas'), paintJar, {kind, amount, from},
        animate && from !== amount ? 520 : 0);
      el(kind + '-ml').textContent = amount + ' mL';
      const less = el('less-' + kind), focus = document.activeElement;
      b.disabled = !example.hidden || amount === 500;
      less.disabled = amount === 0;
      less.hidden = !example.hidden;
      if (example.hidden && focus === b && b.disabled) less.focus({preventScroll: true});
      if (example.hidden && focus === less && less.disabled) b.focus({preventScroll: true});
      b.querySelector('span').hidden = !example.hidden;
    }
    shown = amounts;
    el('empty').disabled = !tray.cloud && !tray.star;
  }

  function resetCheck() {
    if (reply.dataset.state === 'match') {
      silence();
      sceneAt('arrive', 0);
      el('words').textContent = pack.arrival;
    }
    delete reply.dataset.state;
    reply.textContent = '';
  }

  function update(next) {
    resetCheck();
    if (!next) {
      reply.textContent = 'A whole batch won’t fit. Both portions must fit, so nothing went in. Take a scoop back or empty the jars.';
      reply.scrollIntoView({block: 'nearest'});
      return;
    }
    tray = next;
    draw(tray);
    const note = 330 + (tray.cloud + tray.star) / 2;
    audio.playSound(note, note + 100, .18, 'pluck');
  }

  function invite() {
    for (const b of guests.children) b.setAttribute('aria-pressed', String(Number(b.value) === party));
    el('check').textContent = 'Set out the tray for ' + party;
  }
  for (const size of [2, 4, 6]) {
    const b = document.createElement('button');
    b.value = size;
    b.textContent = size + ' guests';
    const pairs = document.createElement('span');
    pairs.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < size / 2; i++) pairs.append(document.createElement('i'));
    b.prepend(pairs);
    b.onclick = () => {
      if (party === size) return;
      party = size;
      resetCheck();
      invite();
    };
    guests.append(b);
  }
  for (const kind of kinds) {
    el(kind).onclick = () => update(adjust(tray, kind, 1));
    el('less-' + kind).onclick = () => update(adjust(tray, kind, -1));
  }
  el('jump').onclick = () => {
    const control = !example.hidden ? 'next' : el('cloud').disabled ? 'less-cloud' : 'cloud';
    el(control).focus({preventScroll: true});
    el('recipe').scrollIntoView({block: 'start'});
    el(control).scrollIntoView({block: 'nearest'});
  };
  el('add').onclick = () => update(addBatch(tray));
  el('empty').onclick = () => {
    update(empty());
    el('cloud').focus({preventScroll: true});
  };
  el('check').onclick = () => {
    const {cloud, star, matches} = checkTray(tray, party);
    reply.dataset.state = matches ? 'match' : 'adjust';
    if (matches) {
      ring();
      sceneAt('match', 2150);
      el('words').textContent = pack.match;
      reply.textContent = Array(party / 2).fill('2').join(' + ') + (party > 2 ? ' = ' + party : '') +
        ' guests. Both jars are just right!';
    } else {
      reply.textContent = describe('Cloud', cloud) + ' ' + describe('Star', star);
    }
    reply.scrollIntoView({block: 'nearest'});
  };

  function lesson(index) {
    step = index;
    const guided = step !== null;
    example.hidden = !guided;
    el('live').hidden = el('invite').hidden = guided;
    el('recipe').textContent = guided ? 'Together for ' + (step < 6 ? 'two' : 'four') + ' guests' : 'One batch for two guests';
    if (guided) {
      const [cloud, star, words, action] = pack.lesson[step];
      const rows = el('pairs').children;
      rows[0].textContent = '2 guests · Cloud 100 mL · Star 150 mL';
      rows[1].hidden = step < 6;
      rows[1].textContent = '2 guests · Cloud 100 mL · Star ' + (step === 6 ? '100 mL ?' : '150 mL');
      el('step').textContent = words;
      el('next').textContent = action;
      draw({cloud, star}, step > 0);
      if (index === 0) el('next').focus({preventScroll: true});
      el('recipe').scrollIntoView({block: 'nearest'});
      el('next').scrollIntoView({block: 'nearest'});
    } else {
      draw(tray, false);
      el('help').focus();
    }
  }
  el('help').onclick = () => lesson(0);
  el('back').onclick = () => lesson(null);
  el('next').onclick = () => lesson(step + 1 < pack.lesson.length ? step + 1 : null);

  function mark() {
    el('kept').hidden = !round.story?.birthday;
    el('share').hidden = !hasPageOneRead(round.story) || Boolean(round.story.birthday);
  }
  el('share').onclick = () => {
    if (!dialog.open || !example.hidden || !hasPageOneRead(round.story) || round.story.birthday) return;
    round.story = {...round.story, birthday: true};
    farms.changed();
    refresh();
    mark();
    sceneAt(reply.dataset.state === 'match' ? 'match' : 'bow');
    audio.playSound(659, 988, .22, 'pluck');
    el('story').focus();
  };

  async function open(e) {
    if (dialog.open) return;
    const turn = ++visit;
    scene.stopWalking();
    audio.stopHearing();
    e.currentTarget.focus({preventScroll: true});
    el('party').hidden = true;
    el('wait').hidden = false;
    el('wait').textContent = 'Lighting the candle…';
    dialog.showModal();
    dialog.scrollTop = 0;
    if (!pack) {
      try {
        const response = await fetch(new URL('./content/birthday.json', import.meta.url));
        if (!response.ok) throw new Error('Party delayed');
        const data = await response.json();
        if (turn !== visit) return;
        pack = data;
      } catch {
        if (turn === visit) el('wait').textContent = 'The café is closed. Try again soon.';
        return;
      }
    }
    party = 4;
    tray = empty();
    bow = 'blue';
    el('words').textContent = pack.arrival;
    el('story').setAttribute('aria-expanded', 'false');
    el('tale').hidden = example.hidden = true;
    el('tale').textContent = pack.tale;
    el('recipe').textContent = 'One batch for two guests';
    el('invite').hidden = el('live').hidden = false;
    delete reply.dataset.state;
    reply.textContent = '';
    mark();
    invite();
    draw(tray, false);
    sceneAt('arrive');
    el('wait').hidden = true;
    el('party').hidden = false;
    el('title').focus({preventScroll: true});
  }
  function close() {
    if (!dialog.open) return;
    ++visit;
    stop?.();
    for (const kind of kinds) jars[kind]?.();
    silence();
    dialog.close();
  }
  el('close').onclick = close;
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  return {open, close};
}
