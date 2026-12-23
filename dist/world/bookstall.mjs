import {mountInterval} from './queue-bench.mjs';
import {study} from './workshop.mjs';
import {mountRack} from './front-page.mjs';
import {mountRoom} from './under-floor.mjs';
import {mountSorter} from './two-boxes.mjs';
import {stamp} from './archive-core.mjs';
import {mountStall, markArt, envelopeArt, catArt} from './bookstall-scene.mjs';
import {attachGlass} from './glass.mjs';
import {nileDesk} from './nile-cards.mjs';
import {attachLetterCat} from './paper-fish.mjs';
import {attachWindows} from './windows.mjs';

const el = name => document.getElementById('book-' + name);
const pressed = (name, value) => el(name).setAttribute('aria-pressed', String(value));

export function attachBookstall(round, farms, refresh, audio) {
  const dialog = document.getElementById('bookstall');
  const studies = document.createElement('div');
  studies.id = 'book-studies';
  el('desk').after(studies);
  const react = mountStall(el('stall'));
  const cat = attachLetterCat(round, audio);
  const windows = attachWindows(audio);
  const stamped = new Set();
  const note = document.createElement('span');
  note.textContent = 'The cat claims one!';
  note.hidden = true;
  el('cat').append(catArt(), note);
  const stamps = [...el('stamps').children];
  const hint = 'Drag or use the arrow keys. To bookmark a view, choose Boat, Windows or Railing.';
  let visit = 0, pack, glass, selected, visible, dates, overlay, questions;
  let slip, practice, returnTop, returnButton;
  // Spec 672. Nile cards share the plate. Each side gets a fresh glass.
  const nile = nileDesk(round, farms, refresh, audio);
  const paris = el('caption').textContent;
  let print, nileOn = false;
  const current = () => overlay === 'help' ? practice : slip;
  const letters = () => overlay === 'help' ? pack.practice : pack.slips;
  const hearing = () => { el('hear').hidden = !pack || !(glass || nileOn) || !audio.localVoice(); };
  const button = (id, action) => el(id).addEventListener('click', action);

  function visitCat(event) {
    glass?.cancel();
    nile.cancel();
    event.currentTarget.focus({preventScroll: true});
    cat.open(dialog.open ? stamped.size : 0);
  }
  button('cat', visitCat);
  button('stall', visitCat);
  // Turning the phone can hide the large stall while the cat is visiting.
  document.getElementById('letter-cat').addEventListener('close', () => {
    if (dialog.open && !dialog.contains(document.activeElement)) el('cat').focus({preventScroll: true});
  });

  function offerSearch() {
    const inLetter = !overlay && questions && pack.slips[slip.index].id === 'windows';
    el('find').hidden = !inLetter;
    el('seek').hidden = !!overlay || dates || inLetter || selected?.id !== 'windows';
  }
  function search(event) {
    glass.cancel();
    windows.open(el('photo'), event.currentTarget);
  }
  button('seek', search);
  button('find', search);

  function tools() {
    offerSearch();
    el('lens').textContent = visible ? 'Put glass away' : 'Show glass';
    for (const {id} of pack.details) pressed(id, id === selected?.id);
    el('detail').textContent = selected?.text ?? hint;
    el('keep').disabled = !selected;
    el('keep').textContent = selected && selected.id === round.bookmark ? 'Bookmarked' :
      round.bookmark ? 'Move bookmark' : 'Bookmark';
  }
  function aim(detail) {
    selected = detail;
    visible = true;
    glass.aim(detail.x, detail.y);
    tools();
  }
  function moving() {
    if (!selected && visible) return;
    selected = null;
    visible = true;
    tools();
  }
  for (const id of ['boat', 'windows', 'rail']) {
    button(id, () => aim(pack.details.find(detail => detail.id === id)));
  }
  button('lens', () => {
    visible = !visible;
    glass.show(visible);
    tools();
  });
  button('keep', () => {
    if (!glass || !selected || overlay || dates) return;
    if (selected.id !== round.bookmark) {
      round.bookmark = selected.id;
      farms.changed();
      refresh();
    }
    react('keep');
    tools();
    audio.playSound(420, 690, .24, 'pluck');
  });

  function leaf(index) {
    pressed('first', index === 0);
    pressed('last', index === 1);
    el('fact').textContent = pack.dates[index].text;
  }
  for (const [index, id] of ['first', 'last'].entries()) {
    button(id, () => {
      leaf(index);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        el('fact').animate([{transform: 'rotateX(-50deg)'}, {transform: 'rotateX(0)'}], {duration: 260});
      }
    });
  }
  button('print', () => { dates = false; show(); });
  button('dates', () => { dates = true; show(); });

  function response() {
    const {reply, choice} = current();
    for (const item of stamps) item.setAttribute('aria-pressed', String(choice === item.dataset.stamp));
    el('response').dataset.outcome = reply ? (reply.fits ? 'fit' : 'try') : '';
    el('response').textContent = reply ? (reply.fits ? 'It fits! ' : 'Look again. ') + reply.reason : '';
  }
  function post() {
    const {index} = current(), pages = letters(), item = pages[index];
    el('count').textContent = (overlay === 'help' ? 'Try ' : 'Letter ') + (index + 1) + ' of ' + pages.length;
    el('question').textContent = item.question;
    offerSearch();
    el('sketch').replaceChildren(overlay === 'help' ? envelopeArt() : markArt(item.id));
    const names = overlay === 'help' ? ['Picture', 'Dates', 'Neither'] : ['Photo', 'Dates', 'Neither'];
    stamps.forEach((control, i) => control.replaceChildren(markArt(control.dataset.stamp), names[i]));
    response();
  }
  for (const control of stamps) {
    control.addEventListener('click', () => {
      const state = current();
      state.choice = control.dataset.stamp;
      const letter = letters()[state.index];
      state.reply = stamp(letter, state.choice);
      if (!overlay && state.reply) {
        stamped.add(letter.id);
        if (note.hidden && stamped.size === pack.slips.length) {
          note.hidden = false;
          el('cat').setAttribute('aria-label', note.textContent);
        }
      }
      response();
      el('response').scrollIntoView({block: 'nearest'});
      react(state.reply.fits ? 'fit' : 'try');
      audio.stopNotes();
      audio.playSound(200, 72, .12, 'pluck');
    });
  }
  function turn(step) {
    const size = letters().length;
    const next = {index: (current().index + step + size) % size};
    if (overlay === 'help') practice = next;
    else slip = next;
    post();
    react('wake');
    el('slip').scrollIntoView({block: 'nearest'});
    audio.playSound(350, 220, .09);
  }
  button('prev', () => turn(-1));
  button('next', () => turn(1));
  button('questions', () => {
    questions = !questions;
    show();
    if (questions) el('next').focus({preventScroll: true});
  });
  button('seal', () => {
    el('seal').setAttribute('aria-pressed', 'true');
    el('seal').lastChild.textContent = 'A green seal!';
    el('seal').setAttribute('aria-label', 'A green seal!');
    audio.playSound(380, 550, .19);
  });

  function desk() {
    studies.hidden = nileOn || !!overlay;
    for (const id of ['print', 'dates', 'sources', 'points', 'tools', 'post']) el(id).hidden = nileOn || el(id).hidden;
    el('cards').hidden = el('targets').hidden = el('nile-post').hidden = !nileOn;
    el('nile').textContent = nileOn ? 'Back to Paris' : 'Nile cards';
    if (nileOn) {
      el('view').hidden = false;
      el('calendar').hidden = true;
    }
  }
  function parisDesk() {
    for (const id of ['print', 'dates', 'sources', 'points', 'tools', 'post']) el(id).hidden = false;
    el('caption').textContent = paris;
    nileOn = false;
    desk();
  }
  function backToParis() {
    nile.leave();
    parisDesk();
    el('plate').append(print);
    glass = attachGlass(el('plate'), print, moving);
    show();
    // Paris comes back as it was left: the same detail, or the glass put away.
    if (visible) aim(selected ?? pack.details.find(item => item.id === round.bookmark) ?? pack.details[0]);
    else tools();
    el('nile').focus({preventScroll: true});
  }
  button('nile', () => {
    if (nileOn) return backToParis();
    if (!glass || questions || overlay) return;
    glass.destroy();
    glass = null;
    el('plate').replaceChildren();
    nileOn = true;
    desk();
    el('nile').focus({preventScroll: true});
    void nile.enter(el('plate'), () => {
      backToParis();
      el('detail').textContent = 'The Nile cards didn’t arrive. Try again soon.';
    });
  });

  function show() {
    glass?.cancel();
    if (nileOn) return;
    studies.hidden = !!overlay;
    const help = overlay === 'help', source = overlay === 'sources';
    const sorting = help || questions;
    el('title').textContent = help ? 'Practice' : source ? 'Our sources' : 'Lucie’s bookstall';
    el('back').hidden = !overlay;
    for (const id of ['cat', 'stall', 'print', 'dates', 'sources', 'actions']) el(id).hidden = !!overlay;
    // Close letters first. Their phone layout uses the same space as the cards.
    el('nile').hidden = !!overlay || questions;
    pressed('print', !dates);
    pressed('dates', dates);
    el('view').hidden = !!overlay || dates;
    el('calendar').hidden = !!overlay || !dates;
    el('example').hidden = !help;
    el('label').hidden = !source;
    el('post').hidden = source;
    el('intro').hidden = sorting;
    el('mail').hidden = !sorting;
    el('questions').setAttribute('aria-expanded', String(questions));
    el('questions').textContent = questions ? 'Close letters' : 'Questions';
    if (sorting && !source) post();
    else offerSearch();
    dialog.scrollTop = 0;
  }
  function aside(name) {
    returnTop = dialog.scrollTop;
    returnButton = el(name);
    overlay = name;
    practice = {index: 0};
    pressed('seal', false);
    el('seal').setAttribute('aria-label', 'Find the green seal');
    el('seal').replaceChildren(envelopeArt(), document.createElement('span'));
    react('wake');
    show();
    el('back').focus({preventScroll: true});
    dialog.scrollTop = 0;
  }
  function back() {
    overlay = null;
    show();
    if (slip.reply) react(slip.reply.fits ? 'fit' : 'try');
    else react('wake');
    returnButton.focus({preventScroll: true});
    dialog.scrollTop = returnTop;
  }
  button('back', back);
  button('sources', () => aside('sources'));
  button('help', () => aside('help'));
  button('hear', () => {
    if (nileOn) return audio.speak(nile.words());
    const words = overlay === 'sources' ? pack.sources.join(' ') : [
      overlay === 'help' ? 'An imaginary envelope with a green seal. ' + pack.exampleText :
        dates ? el('calendar').innerText : selected?.text ?? pack.alt,
      el('mail').hidden ? el('intro').innerText : el('question').innerText + ' ' + el('response').innerText,
    ].join(' ');
    audio.speak(words);
  });

  function cleanUp() {
    ++visit;
    studies.replaceChildren();
    windows.close();
    audio.stopHearing();
    audio.stopNotes();
    window.speechSynthesis?.removeEventListener('voiceschanged', hearing);
    glass?.destroy();
    glass = null;
    nile.leave();
    parisDesk();
    el('plate').replaceChildren();
    react('rest');
    stamped.clear();
    note.hidden = el('cat').hidden = true;
    el('cat').setAttribute('aria-label', 'Play with the cat');
    el('hear').hidden = el('desk').hidden = true;
  }
  function close() {
    cat.close();
    if (!dialog.open) return;
    cleanUp();
    dialog.close();
  }
  button('close', close);
  dialog.addEventListener('cancel', event => {
    if (!event.cancelable) return cleanUp();
    event.preventDefault();
    if (overlay) back();
    else close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.repeat && ['Enter', 'Escape'].includes(event.key)) event.preventDefault();
  });
  // A second finger on the desk mustn't turn a letter beneath the cat.
  let pressedButton;
  dialog.addEventListener('pointerdown', event => {
    pressedButton = event.isPrimary ? event.target.closest('button') : null;
    if (!event.isPrimary) glass?.cancel();
  });
  dialog.addEventListener('pointercancel', () => { pressedButton = null; });
  dialog.addEventListener('click', event => {
    audio.stopHearing();
    if (event.detail && pressedButton !== event.target.closest('button')) {
      event.preventDefault();
      event.stopPropagation();
    }
    pressedButton = null;
  }, true);

  async function open() {
    if (dialog.open) return;
    const ticket = ++visit;
    el('title').textContent = 'Lucie’s bookstall';
    el('wait').textContent = 'Opening the blue book…';
    overlay = null;
    dialog.showModal();
    try {
      if (!pack) {
        const res = await fetch(new URL('./content/bookstall.json', import.meta.url));
        if (!res.ok) throw new Error('Missing letters');
        const data = await res.json();
        if (visit !== ticket) return;
        pack = data;
      }
      const photo = new Image();
      photo.id = 'book-photo';
      photo.draggable = false;
      photo.alt = pack.alt;
      photo.src = new URL('./art/archive-paris-1910-ph8646.jpg', import.meta.url);
      await photo.decode();
      if (visit !== ticket || !dialog.open) return;
      print = photo;
      nile.reset();
      el('plate').append(photo);
      glass = attachGlass(el('plate'), photo, moving);
      el('label').replaceChildren(...pack.sources.map(text => {
        const p = document.createElement('p');
        p.textContent = text;
        return p;
      }));
      pack.dates.forEach(({date, label}, i) => {
        const when = document.createElement('strong');
        when.textContent = date;
        el(i ? 'last' : 'first').replaceChildren(when, label);
      });
      el('arrival').textContent = 'Arrived · ' + pack.exampleDate;
      slip = {index: 0};
      questions = dates = false;
      leaf(0);
      show();
      el('wait').textContent = '';
      el('desk').hidden = false;
      // Keep each attempt while looking at a source. Leave it behind on exit.
      study(studies, 'repeating-rack', 'The rack that repeats', node => mountRack(node, farms.preferences));
      study(studies, 'crowded-room', 'A quiet, crowded room', node => mountRoom(node, farms.preferences));
      study(studies, 'photo-sorter', 'The photo sorter', node => mountSorter(node, farms.preferences));
      study(studies, 'interval-books', 'A book for the interval', node => mountInterval(node, farms.preferences));
      aim(pack.details.find(item => item.id === round.bookmark) ?? pack.details[0]);
      react('wake');
      hearing();
      window.speechSynthesis?.addEventListener('voiceschanged', hearing);
      el('plate').focus({preventScroll: true});
      dialog.scrollTop = 0;
      audio.playSound(520, 610, .24, 'pluck');
    } catch {
      if (visit !== ticket) return;
      cleanUp();
      el('wait').textContent = 'The print didn’t arrive. Close the book and try again.';
    }
  }
  return {open, close, visitCat};
}
