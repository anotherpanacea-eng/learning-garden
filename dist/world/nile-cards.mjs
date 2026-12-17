// Spec 672. Two museum cards on Lucie's desk. Readings and strips are free and
// never checked. The only thing kept is that this farm saw Lucie's new label.
import {attachGlass} from './glass.mjs';

const el = name => document.getElementById('book-' + name);
const hint = 'Drag or use the arrow keys.';

export function nileDesk(round, farms, refresh, audio) {
  let pack, card, glass, plate, token = 0;
  let readings = {}, strips = {}, revised = false, returning = false, answered = false;
  const photos = {};

  function button(parent, text, action) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.onclick = action;
    parent.append(b);
    return b;
  }

  function describe(x, y, radius) {
    const scale = card.width / el('photo').naturalWidth;
    let best = null, gap = radius;
    for (const target of card.targets) {
      const d = Math.hypot(x - target.x / scale, y - target.y / scale);
      if (d < gap) { best = target; gap = d; }
    }
    const text = best?.text ?? hint;
    if (el('detail').textContent !== text) {
      audio.stopHearing();
      el('detail').textContent = text;
    }
  }
  function aim(target) {
    glass?.aim(target.x / card.width, target.y / card.height);
  }

  function label() {
    const has = Boolean(card.label);
    el('nile-label').hidden = !has;
    el('nile-pip').hidden = !card.pip || revised;
    el('nile-happened').hidden = !has || !revised;
    el('nile-answer').textContent = has && answered ? card.happened : '';
    if (!has) return;
    // Before the change only today's label shows. After it the old one stays, crossed out.
    const old = el('nile-old');
    old.hidden = !revised || returning;
    const struck = document.createElement('s');
    struck.textContent = card.label;
    old.replaceChildren('Before: ', struck);
    el('nile-text').textContent = revised ? card.revised : card.label;
    el('nile-pip-words').textContent = card.pip;
  }

  function reading() {
    const choice = readings[card.id];
    for (const b of el('nile-readings').children) b.setAttribute('aria-pressed', String(b.dataset.reading === choice));
    el('nile-reply').textContent = choice ? card.readings[choice] : '';
    // Lucie's next question waits for a first reading of this card.
    el('nile-lucie').textContent = card.lucie[choice ? card.lucie.length - 1 : 0];
  }

  function laid() {
    el('nile-strips').hidden = !returning;
    if (!returning) return;
    const on = strips[card.id] ?? new Set();
    for (const b of el('nile-strip-row').children) b.setAttribute('aria-pressed', String(on.has(b.dataset.strip)));
    el('nile-reasons').replaceChildren(...Object.keys(pack.strips).filter(key => on.has(key)).map(key => {
      const li = document.createElement('li');
      li.textContent = pack.strips[key] + ': ' + card.strips[key];
      return li;
    }));
  }

  function words() {
    if (!card) return 'Opening the Nile cards…';
    const lines = [card.name + '.', card.caption + '.', pack.scene, card.about, el('detail').textContent, el('nile-lucie').textContent];
    if (card.label) {
      if (!el('nile-old').hidden) lines.push(el('nile-old').textContent);
      lines.push(el('nile-text').textContent);
      if (!el('nile-pip').hidden) lines.push(card.pip, el('nile-revise').textContent + '.');
      if (!el('nile-happened').hidden) lines.push(el('nile-happened').textContent, el('nile-answer').textContent);
    }
    lines.push(pack.question, Object.values(pack.readings).join(', ') + '.');
    if (readings[card.id]) lines.push(pack.readings[readings[card.id]] + '.', el('nile-reply').textContent);
    // Each visible reason already includes its strip. Don't read unused interpretations.
    if (returning) {
      lines.push(pack.returning);
      const reasons = el('nile-reasons').children;
      if (!reasons.length) lines.push(Object.values(pack.strips).join('. ') + '.');
      for (const reason of reasons) lines.push(reason.textContent);
    }
    return lines.filter(Boolean).join(' ');
  }

  async function photo(item) {
    if (!photos[item.id]) {
      const image = new Image();
      image.id = 'book-photo';
      image.draggable = false;
      image.alt = item.alt;
      image.src = new URL('./' + item.image, import.meta.url);
      photos[item.id] = image.decode().then(() => image);
      photos[item.id].catch(() => { delete photos[item.id]; });
    }
    return photos[item.id];
  }

  // Each card gets a fresh glass; the last one goes before anything else happens.
  async function show(id) {
    const ticket = ++token;
    audio.stopHearing();
    glass?.destroy();
    glass = null;
    plate.replaceChildren();
    card = pack.cards.find(item => item.id === id);
    for (const b of el('cards').children) b.setAttribute('aria-pressed', String(b.dataset.card === id));
    el('caption').textContent = card.caption;
    el('nile-about').textContent = card.about;
    el('nile-credit').textContent = card.credit;
    el('targets').replaceChildren();
    for (const target of card.targets) button(el('targets'), target.label, () => aim(target));
    el('detail').textContent = '';
    label();
    reading();
    laid();
    let image;
    try {
      image = await photo(card);
    } catch {
      if (ticket === token) el('detail').textContent = 'This card didn’t arrive. Try the other card.';
      return;
    }
    if (ticket !== token) return;
    plate.append(image);
    const bounds = card.bounds && {...card.bounds, width: card.width, height: card.height};
    glass = attachGlass(plate, image, undefined, undefined, {bounds, onSample: describe});
    aim(card.targets[0]);
  }

  function revise() {
    if (revised || !card?.revised) return;
    audio.stopHearing();
    revised = true;
    label();
    el('nile-answer').textContent = card.revision;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el('nile-text').animate([{opacity: 0}, {opacity: 1}], {duration: 360});
    }
    // The new label is on the desk now. Only a kept farm remembers it.
    if (!farms.temporary && round.story?.nile !== true) {
      round.story = {...round.story, nile: true};
      farms.changed();
      refresh();
    }
    el('nile-happened').focus({preventScroll: true});
    audio.playSound(440, 660, .2, 'pluck');
  }

  function build() {
    el('nile-scene').textContent = pack.scene;
    el('nile-question').textContent = pack.question;
    for (const item of pack.cards) button(el('cards'), item.name, () => show(item.id)).dataset.card = item.id;
    for (const [key, name] of Object.entries(pack.readings)) {
      button(el('nile-readings'), name, () => {
        audio.stopHearing();
        if (readings[card.id] === key) delete readings[card.id];
        else readings[card.id] = key;
        reading();
        audio.playSound(300, 200, .12, 'pluck');
      }).dataset.reading = key;
    }
    for (const [key, name] of Object.entries(pack.strips)) {
      button(el('nile-strip-row'), name, () => {
        audio.stopHearing();
        const on = strips[card.id] ??= new Set();
        if (on.has(key)) on.delete(key); else on.add(key);
        laid();
        audio.playSound(360, 480, .1, 'pluck');
      }).dataset.strip = key;
    }
    el('nile-strip-words').textContent = pack.returning;
    el('nile-revise').onclick = revise;
    el('nile-happened').onclick = () => {
      audio.stopHearing();
      answered = true;
      el('nile-answer').textContent = card.happened;
    };
  }

  return {
    // A fresh desk for each opening of the bookstall. A return is decided here.
    reset() {
      readings = {};
      strips = {};
      answered = false;
      returning = revised = farms.savedNileLabel;
      card = null;
    },
    async enter(frame, failed) {
      audio.stopHearing();
      plate = frame;
      const ticket = ++token;
      if (!pack) {
        el('detail').textContent = 'Opening the Nile cards…';
        try {
          const response = await fetch(new URL('./content/nile-cards.json', import.meta.url));
          if (!response.ok) throw new Error('Missing Nile cards');
          const data = await response.json();
          if (ticket !== token) return;
          pack = data;
          build();
        } catch {
          if (ticket === token) failed();
          return;
        }
      }
      void show(card?.id ?? pack.cards[0].id);
    },
    leave() {
      audio.stopHearing();
      ++token;
      glass?.destroy();
      glass = null;
      plate?.replaceChildren();
    },
    cancel() { glass?.cancel(); },
    words,
  };
}
