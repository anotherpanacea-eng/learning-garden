import {changeAtPost, frameMark, pinClip, sealLetter} from './reed-core.mjs';

const byId = id => document.getElementById(id);
const focus = button => button.focus({preventScroll: true});
export const reedPitch = n => 215 + 68 * n;
const morning = pair => ({pair, marker: 0});

export function attachReed(round, farms, refresh, audio, toDock) {
  const dialog = byId('reed'), input = byId('reed-marker'), help = byId('reed-help');
  const trackArea = byId('reed-track'), controls = byId('reed-controls');
  const main = byId('reed-main'), title = byId('reed-title'), detail = byId('reed-detail');
  const reply = byId('reed-feedback'), hear = byId('reed-hear'), note = byId('reed-note');
  const next = byId('reed-next'), kept = byId('reed-kept'), compare = byId('reed-compare');
  const wax = byId('wax'), slip = note.querySelector('p');
  const picture = byId('reed-stage'), call = byId('call-frog'), reading = byId('frog-level');
  const impression = byId('held-seal');
  let post, pack, stage, index, draft, practice, grip, stopCroak;
  const page = () => practice || draft;
  const dash = () => practice ? 1.5 : pack.post.estimate / pack.post.step;
  const movable = () => post ? !page().printed : !page().pinned;
  const limit = () => post ? 4 : 5;

  function showPond() {
    const {pair, marker, later, result, found, pinned} = page();
    const {morning, later: end} = pair;
    const level = later ? end : morning;
    // The frog rides his pad. The measuring stick stays put.
    call.style.top = (552 - 43 * level - 220) / 620 * 100 + '%';
    const lines = pack.taglines;
    const change = changeAtPost(pair);
    title.textContent = practice ? 'Practice · Look at the clip' :
      found ? 'A very fine hat!' : later ? 'What changed?' : pinned ? 'Morning' : 'Slide the clip to morning’s waterline';
    main.textContent = later ? 'Morning' : pinned ? 'Later' : 'Pin';
    next.hidden = false;
    next.textContent = practice ? change === 'same' ? 'A rise' : 'No change' : 'Next';
    // Leave the comparison under the player's finger. On a double tap,
    // Help or Next used to jump into its place as the hat came back.
    kept.hidden = !!practice || !round.marsh || !!found;
    compare.hidden = !later || !!practice;
    for (const b of compare.children) {
      b.disabled = !!found;
      if (found) b.setAttribute('aria-pressed', String(b.dataset.level === change));
      else b.removeAttribute('aria-pressed');
    }
    input.setAttribute('aria-label', 'Slide the clip');
    input.setAttribute('aria-valuetext', 'Clip at ' + marker);
    byId('reed-value').textContent = 'My clip · ' + marker;
    detail.textContent = 'The water is at ' + level + ' ' + (later ? 'later in the day' : 'in the morning') +
      '. The ' + (pinned ? 'morning' : 'sliding') + ' clip is at ' + marker + '. ' +
      (later ? 'Compare the water with the morning clip.' : 'What will change? The post is numbered from 0 to 5.');
    if (practice) {
      reply.textContent = later ? (change === 'same' ? lines.still : lines.teach) :
        'Morning. The clip and the water meet at ' + marker + '.';
    } else if (found && later) {
      reply.textContent = lines[change] + (change === 'same' ? ' We only saw the water twice.' :
        ' Why did it ' + (change === 'higher' ? 'rise' : 'fall') + '? The post can’t tell us.');
    } else if (result === 'leaf' && later) {
      reply.textContent = lines.leaf + ' You chose ' + page().guess + '.';
    } else if (later) {
      reply.textContent = lines.pin + ' Is the water higher, the same or lower?';
    } else {
      reply.textContent = pinned ? 'Morning. The water met the clip at ' + marker + '.' : lines[result] || '';
    }
    if (later && (found || practice || result === 'leaf')) {
      reply.textContent = 'Morning ' + marker + ' · Later ' + level + '. ' + reply.textContent;
    } else if (!pinned && result) {
      reply.textContent += ' Water at ' + level + '.';
    }
    stage.show({level, clip: marker, later: !!later, paired: !!(found || practice || result === 'leaf'),
      result: pinned && !later ? null : result || null});
  }

  let announce;
  function quietFrog() {
    stopCroak?.();
    stopCroak = null;
    cancelAnimationFrame(announce);
    reading.textContent = '';
  }
  call.addEventListener('click', () => {
    if (!stage || post || grip) return;
    const {pair, later} = page();
    const level = later ? pair.later : pair.morning;
    audio.stopHearing();
    quietFrog();
    audio.stopNotes();
    stage.croak();
    // A second call at the same level must make a fresh announcement.
    announce = requestAnimationFrame(() => { reading.textContent = 'Water at ' + level + '.'; });
    stopCroak = audio.playSound(reedPitch(level), reedPitch(level) * .73, .38, 'croak');
  });

  function showPost() {
    const {marker, result, seal, printed} = page();
    const {step, unit} = pack.post;
    const band = marker * step + '–' + (marker + 1) * step + ' ' + unit;
    const bounds = practice ? '50 and 100' : '200 and 250';
    title.textContent = practice ? 'Practice · Frame the dash' :
      seal ? 'Nuria’s letter for Dot' : printed ? 'Seal the letter for Dot' : 'Nuria’s sketch · Frame the red dashes';
    input.setAttribute('aria-label', 'Slide the frame');
    input.setAttribute('aria-valuetext', 'Frame from ' + marker * step + ' to ' + (marker + 1) * step + ' cm');
    byId('reed-value').textContent = band;
    detail.textContent = (practice ? 'A different practice drawing.' : pack.sketch + '. Nuria marks a past storm.') +
      ' Zero is ordinary level. The marks go up in steps of 50 cm to 250 cm. The dash is between ' +
      bounds + ' cm. ' + input.getAttribute('aria-valuetext') + '.';
    main.hidden = !!printed && !seal;
    main.textContent = seal ? 'Go to Dot' : practice ? 'Try' : 'Print';
    wax.hidden = !printed || !!seal;
    next.hidden = !seal;
    next.textContent = 'Again';
    kept.hidden = true;
    note.hidden = !printed;
    slip.textContent = printed ? (seal ? pack.parcel + ' ' : '') + pack.scope : '';
    if (seal) {
      reply.textContent = 'A ' + seal + ' seal for Dot at Lake ferry. In your bag!';
    } else if (printed) {
      reply.textContent = pack.parcel + (round.mail?.carried ?
        ' A different seal replaces the ' + round.mail.carried + ' letter in your bag.' : '');
    } else if (result === 'print') {
      reply.textContent = 'The dash fits between 50 and 100 cm. Try the letter now.';
    } else if (result) {
      reply.textContent = result === 'above' ? pack.taglines.emptyAbove : pack.taglines.emptyBelow;
    } else {
      reply.textContent = practice ? marker === 0 ? 'Move up one space to put the dash inside.' : 'Try this frame. Does the dash fit?' : '';
    }
    if (!printed) {
      const guide = (practice ? '' : 'The dash marks a past storm. ') + 'Each step is ' + step + ' ' + unit + '.';
      reply.textContent = guide + ' ' + (reply.textContent || 'Is the dash inside your frame?');
    }
    stage.show({band: marker, mark: dash(), result: result || null, seal: seal || null});
  }

  function show() {
    quietFrog();
    call.hidden = post;
    const move = movable();
    help.textContent = practice ? 'Back' : 'Help';
    help.setAttribute('aria-expanded', String(!!practice));
    input.disabled = !move;
    input.max = String(limit());
    input.value = String(page().marker);
    byId('reed-move').hidden = !move;
    byId('reed-down').setAttribute('aria-disabled', String(page().marker === 0));
    byId('reed-up').setAttribute('aria-disabled', String(page().marker === limit()));
    compare.hidden = wax.hidden = note.hidden = true;
    note.open = false;
    main.hidden = false;
    if (post) showPost();
    else showPond();
  }

  function moveTo(value) {
    if (!stage || !movable()) return;
    const n = Math.max(0, Math.min(limit(), Math.round(value)));
    if (n === page().marker) return;
    audio.stopHearing();
    page().marker = n;
    page().result = null;
    show();
    audio.playSound(reedPitch(n), 166 + 32 * n);
  }

  // Touch the painted track, leaving the range to keys and assistive
  // input. Native dragging would remap the picture to the browser's
  // own endpoints and pull the clip off the finger mid-gesture.
  // Both artists use the same upright. Its foot runs below the zero
  // point. Snap the centre of a frame or a clip to the nearest position.
  function track(e) {
    if (grip?.id !== e.pointerId || grip.seal || !stillAligned()) return;
    const {box} = grip;
    const y = (e.clientY - box.top) / box.height * 620;
    moveTo((520 - y) / 76 - (post ? .5 : 0));
  }
  function release(cancel) {
    if (!grip) return;
    const {id, start, tool, seal} = grip;
    grip = undefined;
    controls.style.minHeight = '';
    if (tool.hasPointerCapture(id)) tool.releasePointerCapture(id);
    if (seal) {
      impression.replaceChildren();
      picture.classList.remove('stamping', 'on-letter');
    } else if (cancel && stage) {
      Object.assign(page(), start);
      show();
    }
  }
  // Claim a tool, never an idle finger on the scenery. Capture a blocked
  // second press on the dialog so a late release cannot click the button.
  for (const type of ['pointerdown', 'keydown', 'click']) {
    dialog.addEventListener(type, e => {
      if (!grip || e.key === 'Escape' || e.key === 'Tab' || !e.target.closest('#reed-play')) return;
      if (type === 'pointerdown') dialog.setPointerCapture(e.pointerId);
      e.preventDefault();
      e.stopPropagation();
    }, true);
  }
  trackArea.addEventListener('pointerdown', e => {
    if (e.button !== 0 || grip || !stage || !movable()) return;
    e.preventDefault();
    focus(input);
    // A miss disappears as soon as the clip moves. Hold its space
    // until release so the centred dialog can't move under a finger.
    controls.style.minHeight = controls.getBoundingClientRect().height + 'px';
    trackArea.setPointerCapture(e.pointerId);
    grip = {id: e.pointerId, tool: trackArea, start: {...page()}, box: picture.getBoundingClientRect()};
    track(e);
  });
  trackArea.addEventListener('pointermove', track);
  trackArea.addEventListener('pointerup', e => {
    if (grip?.id !== e.pointerId) return;
    track(e);
    release(false);
  });
  for (const type of ['pointercancel', 'lostpointercapture']) {
    dialog.addEventListener(type, e => { if (grip?.id === e.pointerId) release(true); });
  }
  window.addEventListener('blur', () => release(true));
  // Opening the long slip on a short screen allows the dialog itself
  // to scroll. Guard the release too, before a queued scroll or resize.
  function stillAligned() {
    if (!grip) return false;
    const box = picture.getBoundingClientRect();
    if (['x', 'y', 'width', 'height'].every(key => grip.box[key] === box[key])) return true;
    release(true);
    return false;
  }
  window.addEventListener('resize', stillAligned);
  dialog.addEventListener('scroll', stillAligned);
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(true); });
  input.addEventListener('input', () => {
    if (grip) input.value = String(page().marker);
    else moveTo(input.valueAsNumber);
  });
  for (const [name, step] of [['up', 1], ['down', -1]]) {
    byId('reed-' + name).addEventListener('click', () => {
      release(false);
      moveTo(page().marker + step);
    });
  }

  function startAction() {
    release(true);
    audio.stopHearing();
  }
  function toggleHelp() {
    startAction();
    practice = practice ? null : post ? {marker: 0} : {pair: pack.example, marker: pack.example.morning, pinned: true};
    show();
    audio.playSound(practice ? 560 : 340);
    focus(movable() ? input : help);
  }
  help.addEventListener('click', toggleHelp);
  next.addEventListener('click', () => {
    startAction();
    if (practice) {
      const pair = practice.pair === pack.example ? pack.visits.find(v => v.morning === v.later) : pack.example;
      practice = {pair, marker: pair.morning, pinned: true};
    } else if (post) {
      draft = {marker: 0};
    } else {
      index = (index + 1) % pack.visits.length;
      draft = morning(pack.visits[index]);
    }
    show();
    audio.playSound(370, 480);
    focus(movable() ? input : main);
  });
  function happyFrog(pair) {
    return {pair, marker: pair.morning, pinned: true, later: true, found: true, result: 'hat'};
  }
  kept.addEventListener('click', () => {
    startAction();
    draft = happyFrog(round.marsh);
    show();
    audio.playSound(390, 580);
    focus(main);
  });
  main.addEventListener('click', () => {
    release(false);
    audio.stopHearing();
    const sheet = page();
    if (post) {
      if (sheet.seal) {
        close();
        toDock();
        return;
      }
      sheet.result = frameMark(sheet.marker, dash());
      sheet.printed = sheet.result === 'print' && !practice;
      show();
      if (sheet.printed) focus(wax.firstElementChild);
      if (sheet.result === 'print') audio.playSound(280, 110, .24);
      else audio.playSound(250, 380, .29);
    } else if (sheet.pinned) {
      sheet.later = !sheet.later;
      show();
      audio.playSound(sheet.later ? 420 : 350);
    } else {
      const result = pinClip(sheet.pair.morning, sheet.marker);
      if (result === 'pin') {
        sheet.pinned = sheet.later = true;
        sheet.result = null;
        audio.playSound(270, 680, .33);
      } else {
        sheet.result = result;
        audio.playSound(420, result === 'above' ? 760 : 120, .29);
      }
      show();
    }
    if (!compare.hidden) focus(compare.firstElementChild);
  });
  for (const button of compare.children) {
    button.addEventListener('click', () => {
      if (practice || !draft.later || draft.found) return;
      startAction();
      const pair = draft.pair;
      const guess = button.dataset.level;
      if (guess === changeAtPost(pair)) {
        draft = happyFrog(pair);
        if (round.marsh?.morning !== pair.morning || round.marsh?.later !== pair.later) {
          round.marsh = {...pair};
          farms.changed();
          refresh();
        }
        audio.playSound(310, 790, .36);
      } else {
        draft.result = 'leaf';
        draft.guess = guess;
        audio.playSound(310, 150, .28);
      }
      show();
      if (draft.found) focus(next);
    });
  }
  function press(seal) {
    if (!stage || !post || practice || !draft.printed || draft.seal || grip) return;
    startAction();
    draft.seal = seal;
    const mail = sealLetter(round.mail, seal);
    if (mail) {
      round.mail = mail;
      farms.changed();
      refresh();
    }
    draft.result = 'sealed';
    audio.playSound(520, 165, .23);
    show();
    focus(main);
  }

  function moveSeal(e) {
    const {box, x, y} = grip;
    grip.moved ||= Math.hypot(e.clientX - x, e.clientY - y) >= 7;
    impression.style.left = e.clientX + 'px';
    impression.style.top = e.clientY + 'px';
    // The open flap, both paws and the paper as it comes up to meet them.
    const u = (e.clientX - box.left) / box.width;
    const v = (e.clientY - box.top) / box.height;
    const onLetter = u >= .49 && u <= .84 && v >= .53 && v <= .97;
    picture.classList.toggle('on-letter', onLetter);
    return onLetter;
  }
  // A stamp lands on pointerup. A touch click may hit the new Help or
  // Go to Dot button now under the finger. End this touch at the seal.
  wax.addEventListener('touchend', e => e.preventDefault(), {passive: false});
  // Printing and sealing move focus. A held key must not also activate
  // the next button. Arrow repeats still move the frame one mark at a time.
  dialog.addEventListener('keydown', e => {
    if (e.repeat && e.key === 'Enter') e.preventDefault();
  });
  for (const tool of wax.children) {
    const seal = tool.dataset.seal;
    tool.addEventListener('pointerdown', e => {
      if (e.button !== 0 || grip || practice || !draft.printed || draft.seal) return;
      e.preventDefault();
      focus(tool);
      tool.setPointerCapture(e.pointerId);
      grip = {id: e.pointerId, tool, seal, x: e.clientX, y: e.clientY, box: picture.getBoundingClientRect()};
      impression.append(tool.firstElementChild.cloneNode(true));
      picture.classList.add('stamping');
      moveSeal(e);
    });
    tool.addEventListener('pointermove', e => {
      if (grip?.id === e.pointerId && grip.tool === tool && stillAligned()) moveSeal(e);
    });
    tool.addEventListener('pointerup', e => {
      if (grip?.id !== e.pointerId || grip.tool !== tool || !stillAligned()) return;
      const stamp = moveSeal(e) || !grip.moved;
      release(false);
      if (stamp) press(seal);
    });
    // Pointer releases have already landed or missed. Keyboard and
    // assistive activations arrive as clicks without a pointer count.
    tool.addEventListener('click', e => { if (!e.detail) press(seal); });
  }

  const voice = () => { hear.hidden = !audio.localVoice(); };
  hear.addEventListener('click', () => {
    const words = [title.textContent, detail.textContent, reply.textContent];
    if (!note.hidden) words.push(slip.textContent);
    audio.speak(words.join(' '));
  });
  function cleanUp() {
    release(false);
    audio.stopHearing();
    quietFrog();
    audio.stopNotes();
    stage?.destroy();
    stage = null;
    byId('reed-picture').replaceChildren();
    byId('reed-play').hidden = true;
    window.speechSynthesis?.removeEventListener('voiceschanged', voice);
  }
  function close() {
    if (!dialog.open) return;
    cleanUp();
    dialog.close();
  }
  byId('reed-close').addEventListener('click', close);
  dialog.addEventListener('cancel', e => {
    e.preventDefault();
    if (stage && practice) toggleHelp();
    else close();
  });

  let visit = 0;
  async function open(id) {
    if (dialog.open) return;
    const current = ++visit;
    post = id === 'vadoalto';
    dialog.dataset.mode = post ? 'post' : 'marsh';
    title.textContent = post ? 'Vadoalto' : 'Old marsh';
    byId('reed-close').setAttribute('aria-label', 'Back to ' + title.textContent);
    byId('reed-away').textContent = '';
    hear.hidden = true;
    dialog.showModal();
    audio.playSound(390);
    try {
      if (!pack) {
        const response = await fetch(new URL('./content/reed-post.json', import.meta.url));
        if (!response.ok) throw new Error('Missing sketch');
        const data = await response.json();
        if (!dialog.open || current !== visit) return;
        pack = data;
      }
      const create = post ? (await import('./post-scene.mjs')).createPostScene :
        (await import('./marsh-scene.mjs')).createMarshScene;
      if (!dialog.open || current !== visit) return;
      const canvas = document.createElement('canvas');
      byId('reed-picture').append(canvas);
      stage = create(canvas);
      practice = null;
      index = 0;
      draft = post ? {marker: 0} : morning(pack.visits[0]);
      byId('reed-play').hidden = false;
      show();
      voice();
      window.speechSynthesis?.addEventListener('voiceschanged', voice);
      focus(input);
      dialog.scrollTop = 0;
    } catch {
      if (!dialog.open || current !== visit) return;
      cleanUp();
      byId('reed-away').textContent = 'The river is quiet. Try again another day.';
    }
  }
  return {open, close};
}
