import {openWorkshop} from './workshop.mjs';
import {mountSound} from './sound-paths.mjs';
import {readContent, valley} from './core.mjs';
import {canCelebrate, offers} from './loft-core.mjs';
import {hasPageOneRead, openAt, readings} from './first-page-core.mjs';
import {atReading} from './at-short.mjs';
import {localVoice} from './narration.mjs';
import {canChooseArrival, markInheritedRead} from './story-layer-core.mjs';
import {attachArrivals} from './story-arrivals.mjs';
import {showPicture} from './paint.mjs';
import {paintMap} from './keepers-map.mjs';
import {askingAround} from './ask-around.mjs';
import {paintWindow} from './storm-window.mjs';
import {attachMusicBox} from './music-box.mjs';
import {singInRain} from './storm-song.mjs';

const byId = id => document.getElementById(id);
const el = name => byId('keeper-' + name);
function paragraph(words) {
  const p = document.createElement('p');
  p.textContent = words;
  return p;
}
function button(parent, label, act) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', act);
  parent.append(b);
  return b;
}

// The same parcel, unwrapped and finally opened to the bend in the brook.
const covers = {
  parcel: '<path d="M2 8q8-4 16 1 8-5 16-1v22q-8-3-16 1-8-4-16-1Z" fill="#a84e38"/><path d="M4 5q8-2 14 2 6-4 14-2v22q-7-2-14 2-7-4-14-2Z" fill="#fff5c8"/><path d="M18 8v20M8 19l6 1M8 23l5 1m9-4 6-2m-6 6 6-2" stroke-width="1.5"/><path d="M15 7q-1-9-7-4-3 6 7 4-6 2-5 8m5-8q7-9 10-4 2 5-10 4 8 2 10 8" fill="#ed7852" stroke="#a53921" stroke-width="3"/>',
  drying: '<path d="M7 5H27V30H4Q9 20 7 5Z" fill="#cc9348"/><path d="M10 4 32 7 28 32 7 28Z" fill="#fff2ab"/><path d="M15 11 26 13M14 16 22 17"/><path d="M24 17Q14 27 23 28Q32 28 24 17Z" fill="#61b3bc"/>',
  map: '<path d="M2 6Q11 3 18 8Q26 3 34 6V29Q27 26 18 31Q11 26 2 29Z" fill="#fff0af"/><path d="M18 8V31"/><path d="M7 10Q17 12 9 17T12 24" fill="none" stroke="#217784" stroke-width="3"/><path d="M22 20 26 10 31 20Z" fill="#71ab60"/>',
};

export function attachFirstPage(scene, round, farms, refresh, audio, serve, town) {
  const dialog = byId('keeper'), tag = byId('story-tag'), link = byId('story-map');
  const barn = byId('pip-story'), barnLabel = byId('pip-book');
  const hear = el('hear'), actions = el('buttons'), amounts = el('readings');
  el('title').setAttribute('aria-describedby', 'keeper-chapter');
  const voiceStatus = document.createElement('p');
  voiceStatus.id = 'voice-keeper-status';
  voiceStatus.setAttribute('role', 'status');
  voiceStatus.setAttribute('aria-live', 'polite');
  // A voice fallback can be a full passage. Let it scroll with the book.
  voiceStatus.style.gridColumn = '1 / -1';
  el('book').prepend(voiceStatus);
  // The first tab can lose its connection before the new worker serves it.
  const url = new URL('./content/first-page.json', import.meta.url);
  const firstLoad = readContent(url).catch(() => null);
  const island = new Image();
  island.src = new URL('./art/flooded-island.webp', import.meta.url);
  let pack, stop, current, orchard, trace, narration, cues, visit = 0;
  // A Short page has no recording. Without a device voice, Hear plays the recorded full telling.
  let recorded = null, hearing = 0;
  const arrivals = attachArrivals(scene, farms, refresh, audio, () => {
    if (dialog.open) show(openAt(round.story));
  });

  const book = el('book'), turn = el('turn');
  const musicBox = attachMusicBox(el('leaf'), audio);
  function bookmark() {
    const end = book.scrollHeight - book.clientHeight;
    const back = book.scrollTop >= end - 1;
    if (end <= 1 && document.activeElement === turn) el('title').focus({preventScroll: true});
    turn.hidden = end <= 1;
    turn.classList.toggle('up', back);
    turn.setAttribute('aria-label', back ? 'Back to picture' : 'Read on');
  }
  turn.addEventListener('click', () => {
    const end = book.scrollHeight - book.clientHeight;
    // Keep a little of the last paragraph in sight to continue the line.
    book.scrollTop = book.scrollTop >= end - 1 ? 0 : book.scrollTop + book.clientHeight * .85;
    bookmark();
  });
  book.addEventListener('scroll', bookmark);
  // Showing the bookmark can itself reflow the title and resize the book.
  const size = new ResizeObserver(() => requestAnimationFrame(bookmark));
  for (const part of [book, voiceStatus, el('leaf'), el('picture')]) size.observe(part);

  const invitations = {market: 'Weekly market', garden: 'Garden book', birthday: 'Ember’s birthday', show: 'First show'};
  function updateOffers() {
    const status = byId('page-offers');
    if (!status) return;
    const given = offers(round.story);
    const done = round.story?.celebrated;
    const inheritedLetter = round.story?.arrival?.choice === 'letter';
    const celebrate = byId('page-celebrate');
    celebrate.hidden = !canCelebrate(round.story);
    celebrate.textContent = done ? 'Replay celebration' : 'Celebrate';
    byId('page-ledger').hidden = byId('page-letter').hidden = !(done || inheritedLetter);
    const act3 = byId('page-act3');
    if (act3) act3.hidden = round.story?.acts?.III?.started !== true;
    const page3 = byId('page-ways');
    if (page3) page3.hidden = round.story?.acts?.III?.page !== true;
    for (const key of Object.keys(invitations)) {
      const b = byId('page-' + key);
      b.dataset.offered = String(given.includes(key));
      b.setAttribute('aria-description', given.includes(key) ? 'Idea offered' : 'Open invitation');
    }
    status.textContent = done ? 'The lanterns are still lit. Come back and play any time.' :
      celebrate.hidden ? 'Offer ideas from three places to celebrate. So far you’ve offered ' + given.length + '.' :
      'The gathering is ready! You can keep playing, too.';
    bookmark();
  }
  function townChapter() {
    const vi = round.story?.acts?.VI;
    if (vi?.started) {
      const finished = vi.ended && vi.page;
      if (finished) {
        const line = document.createElement('p');
        line.textContent = 'Willowbank, by Willow Brook. The Ways are open.';
        actions.append(line);
      }
      button(actions, finished ? 'Page 6 · Hollis’s letter' : 'Act VI · The Opening of the Ways', () => {
        close();
        void town.actSix.open(tag);
      }).id = 'page-act6';
    }
    if (round.story?.acts?.V?.started) {
      button(actions, 'Page 5 · For the next Keeper', () => {
        close();
        void town.actFive.open(tag);
      }).id = 'page-act5';
    }
    if (!round.story?.acts?.IV?.started) return;
    button(actions, 'Page 4 · The town meeting', () => {
      close();
      void town.actFour.open(tag);
    }).id = 'page-act4';
  }
  function direction(at) {
    const story = round.story;
    const river = story?.acts?.III;
    const vi = story?.acts?.VI;
    if (vi?.started) {
      if (vi.ended && vi.page) return 'Page 6 · Hollis’s letter';
      if (vi.journey || vi.ended) return 'Read Hollis’s letter';
      if (!vi.plan) return 'Compare the three Ways';
      return vi.warned ? 'Send the first parcel' : 'Warn Léon about the rain';
    }
    const journal = story?.acts?.V;
    if (journal?.started) {
      if (journal.ended) return 'Page 5 · Continue to Act VI';
      return journal.path ? 'Page 5 · Your project' : 'Page 5 · Pick a question';
    }
    const townAct = story?.acts?.IV;
    if (townAct?.started) {
      if (townAct.ended) return 'Page 4 · Meeting ending → Page 5';
      if (townAct.offers?.length >= 2) return 'Café · Town meeting';
      return townAct.offers?.includes('account') ? 'Old marsh · Rain trays' : 'Café · Hollis’s ledger';
    }
    if (river?.started) {
      if (river.page) return 'Page 3 · Continue to Page 4';
      if (river.ended) return 'Act III · Open Page 3';
      if (river.offers?.length >= 3) return 'Act III · Send the boats';
      const stops = {market: 'Lake ferry', seeds: 'Old marsh', route: 'Bramble’s gate', letters: 'Les Saules'};
      const next = Object.keys(stops).find(id => !river.offers?.includes(id));
      return 'Act III · Try ' + stops[next];
    }
    if (at === 'storm') return 'Open parcel';
    if (at === 'drying') return 'Serve supper at the café';
    if (at === 'supper') return `Café · Serve table ${story.tables + 1}`;
    if (at === 'feast') return story.parcel ? 'Follow Dot' : 'Find the parcel';
    if (!hasPageOneRead(story) && !story.celebrated) return 'Read Page 1';
    if (story.celebrated || story.arrival?.choice === 'letter') return 'Read Nuria’s letter';
    if (canCelebrate(story)) return 'Celebrate';
    const given = offers(story);
    const next = Object.keys(invitations).find(key => !given.includes(key));
    return `Offer an idea · Try ${invitations[next]}`;
  }
  function letterRead() {
    return round.story?.arrival?.pages?.includes('letter') || round.story?.acts?.III?.started;
  }
  function reminder() {
    if (dialog.open) musicBox(round.story);
    // A letter can open over the inherited Pages. Keep the same button for focus on return.
    if (dialog.open && letterRead() && byId('inherited-open-letter')) {
      byId('inherited-open-letter').textContent = 'Read the letter again';
      const detail = byId('inherited-letter-detail');
      if (detail) {
        detail.textContent = 'Nuria’s letter is here to read again. Every place in town stays open to play.';
        narration = Array.from(el('copy').children, line => line.textContent).join(' ');
      }
    }
    updateOffers();
    // Page 2 can change the farm reading while this map stays open below it.
    if (dialog.open && current === 'map' && !amounts.hidden &&
        amounts.querySelector('[aria-pressed=true]')?.dataset.code !== farms.preferences.reading) readPage();
    const at = openAt(round.story);
    // Two farms can share a cover but have different invitations.
    const hint = byId('story-direction');
    const words = direction(at);
    if (hint.firstElementChild.textContent !== words) hint.firstElementChild.textContent = words;
    hint.hidden = false;
    tag.setAttribute('aria-describedby', hint.id);
    const cover = at === 'map' ? 'map' : round.story?.parcel ? 'drying' : 'parcel';
    const tables = at === 'supper' || at === 'feast' ? round.story.tables : 0;
    const mark = cover + tables + (round.story?.acts?.VI?.started ? 'ways' : '') + (round.story?.acts?.V?.started ? 'projects' : '') + (round.story?.acts?.IV?.started ? 'town' : '') + (round.story?.acts?.III?.started ? 'river' : '');
    if (tag.dataset.cover === mark) return;
    tag.dataset.cover = mark;

    // The barn still names the parcel. The path shows where the book opens.
    const label = cover === 'map' ? 'The Keeper’s Pages' : cover === 'drying' ? 'Pip’s pages' : 'Pip’s parcel';
    let destination = at === 'map' ? 'The old map, Page 1' : at === 'drying' ? 'The warmest windowsill' : label;
    if (tables) {
      const plate = document.createElement('span');
      plate.textContent = tables + '/6';
      tag.replaceChildren(plate);
      const next = at === 'supper' ? 'Welcome-back supper' : round.story.parcel ? 'Follow Dot' : 'Find the parcel';
      destination = next + ', ' + tables + ' of 6 tables served';
    } else {
      tag.innerHTML = '<svg viewBox="0 0 36 36" aria-hidden="true" stroke="#61391c" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">' + covers[cover] + '</svg>';
    }
    const title = document.createElement('strong');
    title.textContent = 'Story';
    tag.append(title);
    if (round.story?.acts?.III?.started) destination = 'Beyond Willow Bridge';
    if (round.story?.acts?.IV?.started) destination = 'The Town Has Two Stories';
    if (round.story?.acts?.V?.started) destination = 'A Question of Your Own';
    if (round.story?.acts?.VI?.started) destination = 'The Opening of the Ways';
    tag.setAttribute('aria-label', 'Story · ' + destination);
    tag.title = destination;
    barnLabel.textContent = label;
    byId('pip-line').hidden = cover !== 'parcel';
    if (cover === 'parcel') barn.setAttribute('aria-describedby', 'pip-line');
    else barn.removeAttribute('aria-describedby');
    if (!link.dataset.ask) link.textContent = label;
    tag.hidden = false;
  }
  function keep(change) {
    round.story = {...round.story, ...change};
    farms.changed();
    refresh();
  }
  function picture(duration) {
    stop?.();
    const map = current === 'map';
    if (current === 'storm') {
      el('caption').textContent = pack.storm.caption;
      stop = singInRain(scene, el('scene'), island, valley.colours[round.day?.lantern], audio, pack.storm.song);
      return;
    }
    stop = showPicture(scene, el('scene'), map ? paintMap : paintWindow, {
      scene: current === 'feast' ? 'supper' : current,
      tables: round.story?.tables ?? 0, lantern: valley.colours[round.day?.lantern], trace, orchard,
    }, duration);
    if (map && el('patch')) {
      const hint = orchard ? pack.map.compare.lift : pack.map.compare.point;
      el('patch').setAttribute('aria-label', hint);
      el('point').textContent = hint;
    }
    el('orchard').setAttribute('aria-pressed', String(orchard));
    el('caption').textContent = trace ? pack.map.trace : orchard ? pack.map.overlay : map ? '' : pack[current].caption;
  }
  function readPage() {
    const code = farms.preferences.reading;
    const lines = pack.map.readings[code].paragraphs;
    for (const b of amounts.querySelectorAll('[data-code]')) b.setAttribute('aria-pressed', String(b.dataset.code === code));
    el('copy').replaceChildren(...lines.map(paragraph), paragraph(pack.map.question));
    cues = [code, 'question', 'limit'];
    narration = [...lines.map(line => line.replaceAll('[smudged word]', 'smudged word')),
      pack.map.question.replace(/^Mira:/, 'Mira asks:'), pack.map.limit].join(' ');
  }
  function parcelText() {
    const code = farms.preferences.reading;
    const section = pack[current];
    const lines = section[code] ?? section.lines;
    const paragraphs = lines.map(paragraph);
    if (current === 'label' && code === 'original') paragraphs[0].className = 'keeper-address-copy';
    el('copy').replaceChildren(...paragraphs);
    // Only the full account matches the recording. Use the local reader for the variants.
    cues = lines === section.lines ? [current] : null;
    narration = lines.join(' ');
  }
  function offerChoices() {
    amounts.hidden = false;
    button(amounts, 'How I like to play', () => {
      audio.stopHearing();
      farms.editPreferences((prefs, key) => {
        if (key === 'reading') {
          if (current === 'map') readPage();
          else parcelText();
        }
      });
    }).id = 'keeper-choices';
  }
  function compareMaps() {
    const text = pack.map.compare;
    const point = paragraph('');
    point.id = 'keeper-point';
    el('overlay').after(point);
    button(el('frame'), '', () => el('orchard').click()).id = 'keeper-patch';
    const panel = document.createElement('section');
    panel.id = 'keeper-compare';
    const ink = paragraph('“' + text.ink + '…”');
    ink.id = 'keeper-ink';
    ink.hidden = true;
    panel.append(paragraph(text.seen));
    const note = button(panel, text.note, () => {
      audio.stopHearing();
      ink.hidden = !ink.hidden;
      note.setAttribute('aria-expanded', String(!ink.hidden));
    });
    note.setAttribute('aria-expanded', 'false');
    note.setAttribute('aria-controls', ink.id);
    const answer = paragraph('');
    answer.setAttribute('role', 'status');
    const voice = paragraph('');
    voice.setAttribute('role', 'status');
    panel.append(ink, paragraph(text.water), paragraph(text.ask));
    for (const [choice, response] of text.responses) {
      button(panel, choice, () => {
        audio.stopHearing();
        answer.textContent = response;
        answer.scrollIntoView({block: 'nearest'});
      });
    }
    panel.append(answer);
    button(panel, text.hear, () => {
      const quote = ink.hidden ? '' : text.ink.replace('[smudged word]', 'smudged word.');
      const lines = [text.seen, text.note, quote, text.water, text.ask, answer.textContent];
      void audio.read(null, lines.join(' '), voice);
    });
    panel.append(voice);
    el('words').prepend(panel);
  }
  function mapControls() {
    for (const code of readings) {
      const b = button(amounts, pack.map.readings[code].label, () => {
        if (farms.preferences.reading === code) return;
        audio.stopHearing();
        keep({reading: code});
      });
      b.dataset.code = code;
    }
    offerChoices();
    readPage();
    const words = document.createElement('details');
    const label = document.createElement('summary');
    label.textContent = pack.words;
    words.append(label);
    for (const [word, meaning] of Object.entries(pack.map.glossary)) words.append(paragraph(word + ' · ' + meaning));
    words.addEventListener('toggle', () => {
      if (words.open && words.isConnected) words.scrollIntoView({block: 'nearest'});
    });
    el('words').replaceChildren(words);
    compareMaps();
    el('notes').append(paragraph(pack.map.limit));
  }
  function updateVoice() {
    hear.hidden = !dialog.open || book.hidden;
    hear.setAttribute('aria-label', 'Hear ' + el('title').textContent);
  }
  function putAwayOrKeep() {
    const away = button(actions, pack.away, close);
    if (!farms.temporary) return;
    const offer = button(actions, 'Keep this farm', () => {
      audio.stopHearing();
      offer.focus({preventScroll: true});
      farms.keepHere(() => {
        reminder();
        const note = paragraph('Farm saved with Page 1.');
        note.setAttribute('role', 'status');
        offer.replaceWith(note);
        away.focus();
      });
    });
  }

  function clearComparison() {
    el('patch')?.remove();
    el('point')?.remove();
    el('words').replaceChildren();
  }
  function show(name) {
    clearComparison();
    audio.stopHearing();
    current = name;
    recorded = null;
    musicBox(round.story, true, name === 'storm');
    trace = orchard = false;
    const section = pack[name], map = name === 'map';
    const {parcel, tables = 0, page} = round.story ?? {};
    const arrivalChoice = round.story?.arrival?.choice;
    const inheritedAct1 = arrivalChoice === 'mended' || arrivalChoice === 'letter';
    const inheritedAct2 = arrivalChoice === 'letter';
    const unreadInherited = map && inheritedAct1 && !hasPageOneRead(round.story);

    if (unreadInherited) {
      el('picture').append(el('caption'));
      el('chapter').textContent = 'Before you came';
      el('title').textContent = inheritedAct2 ? 'A letter from upstream' : 'After the mending';
      el('wait').hidden = true;
      book.hidden = false;
      el('scene').setAttribute('aria-label', pack.map.alt);
      el('overlay').hidden = amounts.hidden = el('words').hidden = true;
      actions.replaceChildren();
      amounts.replaceChildren();
      el('notes').replaceChildren();
      const lines = inheritedAct2
        ? [
            'Before you came, Willowbank dried out after the storm, found the first two pages, and gathered under the lanterns.',
            'A sealed letter from Vadoalto is waiting whenever you want to open it, and every place in town stays open to play.',
          ]
        : [
            'Before you came, the storm passed and Pip’s parcel dried on the windowsill.',
            'The first page is waiting whenever you want to read it, and three town ideas will open your own celebration.',
          ];
      el('copy').replaceChildren(...lines.map(paragraph));
      if (inheritedAct2) el('copy').lastElementChild.id = 'inherited-letter-detail';
      cues = [];
      narration = lines.join(' ');
      button(actions, 'Read Page 1', () => {
        const next = markInheritedRead(round.story, 'page1');
        if (next && next !== round.story) {
          round.story = next;
          farms.changed();
          refresh();
        }
        show('map');
      }).id = 'inherited-read-page1';
      if (inheritedAct2) {
        button(actions, 'Read Page 2', event => town.ending.open(event, 'ledger')).id = 'inherited-read-page2';
        button(actions, 'Open the letter', event => town.ending.open(event, 'letter')).id = 'inherited-open-letter';
        if (round.story?.acts?.III?.started === true) {
          button(actions, 'Act III · Beyond Willow Bridge', event => {
            close();
            void town.actThree?.open(event.currentTarget);
          }).id = 'inherited-act3';
        }
      }
      townChapter();
      reminder();
      button(actions, pack.replay, () => show('storm')).id = 'inherited-replay';
      putAwayOrKeep();
      picture(0);
      el('caption').textContent = 'Willowbank before you arrived.';
      updateVoice();
      el('title').focus({preventScroll: true});
      book.scrollTop = 0;
      bookmark();
      return;
    }

    // Keep a trace or orchard caption beside the drawing on a short screen.
    if (map) el('leaf').prepend(el('caption'));
    else el('picture').append(el('caption'));
    el('chapter').textContent = map ? section.caption : 'After the Storm';
    el('title').textContent = section.title;
    el('wait').hidden = true;
    book.hidden = false;
    el('scene').setAttribute('aria-label', section.alt);
    el('overlay').hidden = amounts.hidden = el('words').hidden = !map;
    actions.replaceChildren();
    amounts.replaceChildren();
    el('notes').replaceChildren();
    // Short lines for this page, if any. The recording only matches the full lines.
    const shortened = atReading(pack, farms.preferences.reading)[name]?.lines;
    const rewritten = Array.isArray(shortened) && shortened.some((line, i) => line !== section.lines[i]);
    const lines = [...(rewritten ? shortened : section.lines)];
    if (name === 'feast' && !parcel) lines.splice(1, 1, pack.leftBehind);
    if (name === 'supper' && tables) lines.push(pack.served + ' · ' + tables + ' / 6');
    if (name === 'drying' && tables === 6) lines.push(pack.afterSix);
    el('copy').replaceChildren(...lines.map(paragraph));
    cues = name === 'feast' ? ['feast', parcel ? 'withParcel' : 'withoutParcel'] : [name];
    const spoken = [...lines];
    if (name === 'supper' && tables > 0 && tables < 6) {
      cues.push('tables-' + tables);
      const number = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five'][tables];
      spoken[spoken.length - 1] = number + (tables === 1 ? ' table' : ' tables') + ' served out of six.';
    }
    if (name === 'drying' && tables === 6) cues.push('afterSix');
    if (rewritten) {
      const full = [...section.lines];
      if (name === 'drying' && tables === 6) full.push(pack.afterSix);
      recorded = {cues, narration: (name === 'storm' ? section.caption + ' ' : '') + full.join(' ')};
      cues = null;
    }
    narration = (name === 'storm' ? section.caption + ' ' : '') + spoken.join(' ');
    if (name === 'parcel' || name === 'label') {
      offerChoices();
      parcelText();
    }
    const go = (label, to) => button(actions, label, () => show(to));
    switch (name) {
      case 'storm':
        go(pack.morning, 'parcel');
        button(el('notes'), 'Dot’s sound paths', event => {
          openWorkshop(event.currentTarget, 'Dot’s second guess', mountSound, farms, audio);
        }).id = 'sound-paths-open';
        if (!page && !inheritedAct1 && tables < 6) go(pack.supper.title, 'supper');
        if (canChooseArrival(farms.effectiveStoryRaw?.())) {
          const linkBtn = button(el('notes'), 'Arrive at a later chapter…', event => arrivals.open(event.currentTarget));
          linkBtn.id = 'story-arrive-open';
          linkBtn.className = 'arrival-link';
        }
        break;
      case 'parcel':
        go(pack.uncover, 'label');
        break;
      case 'label':
        button(actions, pack.keep, () => {
          if (!parcel && !page && !inheritedAct1) keep({parcel: true});
          show('drying');
        });
        break;
      case 'drying':
        if (!page && !inheritedAct1) go(tables === 6 ? pack.return : pack.supper.title, tables === 6 ? 'feast' : 'supper');
        break;
      case 'supper':
        button(actions, pack.serve, () => { close(); serve(); });
        if (parcel) el('notes').append(paragraph(pack.reminder));
        break;
      case 'feast':
        go(parcel ? pack.dot : pack.find, parcel ? 'reveal' : 'parcel');
        break;
      case 'reveal':
        button(actions, pack.read, () => {
          const first = !inheritedAct1 && !round.story?.page;
          if (first) keep({page: true});
          show('map');
          if (first) audio.moment(1, dialog);
        });
        break;
      case 'map':
        mapControls();
        actions.append(Object.assign(document.createElement('h3'), {textContent: 'A Town of Our Own'}));
        const status = paragraph('');
        status.id = 'page-offers';
        status.setAttribute('role', 'status');
        actions.append(status);
        button(actions, invitations.market, town.market.open).id = 'page-market';
        button(actions, invitations.garden, town.garden.open).id = 'page-garden';
        button(actions, invitations.birthday, town.birthday.open).id = 'page-birthday';
        button(actions, invitations.show, town.loft.open).id = 'page-show';
        button(actions, 'Celebrate', event => {
          if (!canCelebrate(round.story)) return;
          const first = !round.story.celebrated;
          if (first) keep({celebrated: true});
          town.ending.open(event, 'party', first);
        }).id = 'page-celebrate';
        button(actions, 'Page 2', event => town.ending.open(event, 'ledger')).id = 'page-ledger';
        button(actions, 'Nuria’s letter', event => town.ending.open(event, 'letter')).id = 'page-letter';
        button(actions, 'Act III · Beyond Willow Bridge', event => {
          close();
          void town.actThree?.open(event.currentTarget);
        }).id = 'page-act3';
        button(actions, 'Page 3 · The Ways', event => {
          close();
          void town.actThree?.open(event.currentTarget, 'page3');
        }).id = 'page-ways';
        townChapter();
        updateOffers();
        putAwayOrKeep();
        break;
    }
    if ((parcel || hasPageOneRead(round.story)) && ['drying', 'supper', 'feast', 'map'].includes(name)) {
      button(actions, pack.visits.label, () => showVisit());
    }
    if ((page || inheritedAct1) && !map) go(pack.back, 'map');
    if (map || name === 'drying' || name === 'supper' || (name === 'feast' && parcel)) go(pack.replay, 'storm');
    picture(map ? 0 : 2800);
    updateVoice();
    el('title').focus({preventScroll: true});
    book.scrollTop = 0;
    bookmark();
  }
  function showVisit(place) {
    if (!dialog.open) return;
    audio.stopHearing();
    stop?.();
    musicBox(round.story, true);
    el('picture').append(el('caption'));
    clearComparison();
    const text = pack.visits;
    const answer = text.places.find(item => item.id === place);
    let asked = round.story?.asked ?? [];
    if (answer && !asked.includes(place)) {
      asked = [...asked, place];
      keep({asked});
    }
    el('chapter').textContent = hasPageOneRead(round.story) ? text.memory : text.chapter;
    el('title').textContent = answer?.who ?? text.street;
    el('wait').hidden = true;
    book.hidden = false;
    el('overlay').hidden = amounts.hidden = el('words').hidden = true;
    el('notes').replaceChildren();
    actions.replaceChildren();
    cues = ['ask-question'];
    narration = text.question;
    if (answer) {
      cues.push('ask-' + place);
      narration += ' ' + answer.answer;
      button(actions, text.around, () => showVisit());
    }
    button(actions, text.back, () => show(current));
    stop = askingAround(scene, text, place, asked, showVisit);
    updateVoice();
    el('title').focus({preventScroll: true});
    book.scrollTop = 0;
    bookmark();
  }
  // The street and the three matching stops lead to the same conversations.
  function entrance(stop, normal) {
    const id = stop === 'ribbon' ? 'gate' : stop;
    const asks = {mill: 'Ask the miller', cafe: 'Ask Ember', gate: 'Ask Bramble'};
    const direct = (round.story?.parcel || hasPageOneRead(round.story)) && asks[id];
    link.hidden = !normal && !direct;
    link.textContent = direct || barnLabel.textContent;
    link.dataset.ask = direct ? id : '';
  }
  async function open(place) {
    if (dialog.open) return;
    town.actThree?.cancelPending?.();
    const request = ++visit;
    scene.stopWalking();
    byId('header-buttons').querySelector('details').open = false;
    audio.stopHearing();
    el('chapter').textContent = '';
    el('title').textContent = barnLabel.textContent;
    el('wait').textContent = 'Opening…';
    el('wait').hidden = false;
    book.hidden = hear.hidden = turn.hidden = true;
    dialog.showModal();
    if (!pack) {
      try {
        pack ??= await firstLoad ?? await readContent(url);
        if (request !== visit) return;
      } catch {
        if (request === visit) el('wait').textContent = 'The pages are still drying. Try again soon.';
        return;
      }
    }
    current = openAt(round.story);
    if (place && (round.story?.parcel || hasPageOneRead(round.story))) showVisit(place);
    else show(current);
  }
  function close() {
    if (!dialog.open) return;
    ++visit;
    stop?.();
    audio.stopHearing();
    dialog.close();
  }
  dialog.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dialog.addEventListener('keydown', e => { if (e.key === 'Enter' && e.repeat) e.preventDefault(); });
  el('close').addEventListener('click', close);
  el('river').addEventListener('click', () => {
    trace = true;
    picture(3000);
    book.scrollTop = 0;
  });
  el('orchard').addEventListener('click', () => {
    trace = false;
    orchard = !orchard;
    picture(orchard ? 550 : 0);
    book.scrollTop = 0;
  });
  hear.addEventListener('click', () => {
    if (!dialog.open || book.hidden) return;
    const tap = ++hearing;
    const offer = !cues && recorded;
    const playFull = () => {
      // The reader owns muted and failure messages. Explain only a recording that actually started.
      void audio.read(offer.cues, offer.narration, voiceStatus).then(started => {
        if (started === true && tap === hearing && recorded === offer && dialog.open && !voiceStatus.textContent) {
          voiceStatus.textContent = 'This device has no reading voice, so you will hear the full story.';
        }
      });
    };
    if (offer && !localVoice()) playFull();
    else void audio.read(cues, narration, voiceStatus, offer && playFull);
  });
  barn.addEventListener('click', () => {
    barn.focus({preventScroll: true});
    void open();
  });
  tag.addEventListener('click', () => open());
  link.addEventListener('click', () => open(link.dataset.ask));
  return {open, close, entrance, refresh: reminder, active: () => dialog.open};
}
