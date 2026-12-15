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

  function near(x, y) {
    // The target closest to the glass, within about a lens width of source pixels.
    let best = null, gap = 260;
    for (const target of card.targets) {
      const d = Math.hypot(x * card.width - target.x, y * card.height - target.y);
      if (d < gap) { best = target; gap = d; }
    }
    return best;
  }
  function moved(x, y) {
    el('detail').textContent = near(x, y)?.text ?? hint;
  }
  function aim(target) {
    glass?.aim(target.x / card.width, target.y / card.height);
    el('detail').textContent = target.text;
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
    return [el('detail').textContent, el('nile-lucie').textContent, card.label ? el('nile-text').textContent : '',
      el('nile-pip').hidden ? '' : card.pip, el('nile-answer').textContent, el('nile-reply').textContent]
      .filter(Boolean).join(' ');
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
    glass = attachGlass(plate, image, moved, undefined, {bounds});
    aim(card.targets[0]);
  }

  function revise() {
    if (revised || !card?.revised) return;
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
        readings[card.id] = key;
        reading();
        audio.playSound(300, 200, .12, 'pluck');
      }).dataset.reading = key;
    }
    for (const [key, name] of Object.entries(pack.strips)) {
      button(el('nile-strip-row'), name, () => {
        const on = strips[card.id] ??= new Set();
        if (on.has(key)) on.delete(key); else on.add(key);
        laid();
        audio.playSound(360, 480, .1, 'pluck');
      }).dataset.strip = key;
    }
    el('nile-strip-words').textContent = pack.returning;
    el('nile-revise').onclick = revise;
    el('nile-happened').onclick = () => {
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
      returning = revised = !farms.temporary && round.story?.nile === true;
      card = null;
    },
    async enter(frame) {
      plate = frame;
      const ticket = ++token;
      if (!pack) {
        try {
          const response = await fetch(new URL('./content/nile-cards.json', import.meta.url));
          if (!response.ok) throw new Error('Missing Nile cards');
          const data = await response.json();
          if (ticket !== token) return false;
          pack = data;
          build();
        } catch {
          return false;
        }
      }
      if (ticket !== token) return false;
      void show(card?.id ?? pack.cards[0].id);
      return true;
    },
    leave() {
      ++token;
      glass?.destroy();
      glass = null;
      plate?.replaceChildren();
    },
    cancel() { glass?.cancel(); },
    words,
  };
}
