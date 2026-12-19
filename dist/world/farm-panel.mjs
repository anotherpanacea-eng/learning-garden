import {endVisit} from './tray-core.mjs';
import {applyRound, emptyProgress, formatProgressPreview, loadRound, makeCopy, playPreferences, previewCopy, previewLegacy, readableFarm} from './farm-data.mjs';
import {readStory} from './first-page-core.mjs';
import {canChooseArrival, chooseArrival, mergeStory} from './story-layer-core.mjs';
import {openFarmStore} from './farm-store.mjs';
import {attachOffline} from './offline.mjs';

export {formatProgressPreview};

const byId = id => document.getElementById(id);
const symbols = ['🌻', '🐝', '🐌', '🐸', '🌙', '🦉', '🌿', '🍄', '🍓', '🥕', '🦋', '🐇'];
const pictureNames = ['Sunflower', 'Bee', 'Snail', 'Frog', 'Moon', 'Owl', 'Sprig', 'Mushroom', 'Strawberry', 'Carrot', 'Butterfly', 'Rabbit'];
const legacyKey = 'lg-world-prototype-v1';

function picture(index) {
  const symbol = symbols[index % symbols.length];
  const name = pictureNames[index % pictureNames.length];
  if (index < symbols.length) return {key: String(index), symbol, name};
  return {key: String(index), symbol: `${symbol} ${Math.floor(index / symbols.length) + 1}`,
    name: `${name} ${Math.floor(index / symbols.length) + 1}`};
}

function card(icon, label, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = icon;
  button.setAttribute('aria-label', label);
  button.addEventListener('click', action);
  return button;
}

function setPreference(target, key, value) {
  if (key === 'math') target.mathChoice = value;
  else target.story = mergeStory(target.story, {reading: value});
}

// One editor for the gear, the staged picture and any open activity.
// It sits above the caller so changing the text never closes the task.
function openPreferences(current, change) {
  // A second open can precede the previous dialog’s queued close event.
  document.querySelector('#play-preferences:not([open])')?.remove();
  const editor = document.createElement('dialog');
  editor.id = 'play-preferences';
  editor.setAttribute('aria-labelledby', 'play-preferences-title');
  editor.innerHTML = `
    <form method="dialog" class="dialog-heading">
      <h1 id="play-preferences-title">How I like to play</h1>
      <button type="submit" autofocus>Done</button>
    </form>
    <fieldset><legend>Math</legend>
      <label><input type="radio" name="math" value="pictures"><span><strong>Try with pictures</strong>Fit two water strips.</span></label>
      <label><input type="radio" name="math" value="work"><span><strong>Work it out</strong>Compare halves and quarters.</span></label>
      <label><input type="radio" name="math" value="plan"><span><strong>Plan ahead</strong>Find how much more the jug must hold.</span></label>
    </fieldset>
    <fieldset><legend>Reading</legend>
      <label><input type="radio" name="reading" value="short"><span><strong>Short</strong>Look for the reeds.</span></label>
      <label><input type="radio" name="reading" value="longer"><span><strong>Full story</strong>Read what Pip and Dot noticed.</span></label>
      <label><input type="radio" name="reading" value="original"><span><strong>Original clues</strong>Compare an old note with the map.</span></label>
    </fieldset>`;
  for (const input of editor.querySelectorAll('input')) {
    input.checked = input.value === current[input.name];
    input.onchange = () => change(input.name, input.value);
  }
  editor.onkeydown = event => {
    if (event.repeat && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  };
  editor.onclose = () => editor.remove();
  document.body.append(editor);
  editor.showModal();
}

function download(name, data) {
  const href = URL.createObjectURL(new Blob([data], {type: 'application/json'}));
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = name;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function earlierTown() {
  try { return window.localStorage.getItem(legacyKey); } catch { return null; }
}

const progressPreview = formatProgressPreview;

export function attachFarmPanel(round, welcome, refreshRound, resetWalk) {
  const offline = attachOffline();
  const picker = byId('farm-picker');
  const panel = byId('grown-up-panel');
  const message = byId('farm-message');
  const visit = byId('visit-status');
  const shortcut = byId('visit-keep');
  const gear = byId('open-farm-panel');
  const pictures = byId('farm-pictures');
  const choices = byId('new-farm-pictures');
  const persistence = byId('persistence-note');
  const pickerMessage = byId('picker-message');
  const startNew = byId('start-new-farm');
  const options = byId('farm-options');
  const pickerTitle = byId('farm-picker-title');
  const backToVisit = byId('back-to-visit');
  const name = byId('hero-name');
  const fileInput = byId('farm-file');
  const recoveryDownload = byId('download-original');
  const selection = byId('new-farm');
  const confirm = byId('confirm-farm');
  const database = Promise.resolve().then(() => openFarmStore(window.indexedDB)).catch(() => null);
  let owner = null;
  let pending = 0;
  let writes = Promise.resolve();
  let trouble = '';
  let permission = null;
  let requestRunning = false;
  let staged = null;
  let selectedPicture = null;
  let working = false;
  let canReturnToVisit = false;
  let afterKeeping;

  function editPreferences(onChange, currentMath) {
    const current = playPreferences(round);
    // An activity can temporarily show a different problem from its farm default.
    if (currentMath) current.math = currentMath;
    openPreferences(current, (key, value) => {
      setPreference(round, key, value);
      // A settings change must not settle an open task or rewrite other
      // fields of an older farm. Build from the latest queued revision.
      if (owner) queueSave(current => {
        const progress = {...current.progress};
        setPreference(progress, key, value);
        return {progress};
      });
      onChange?.(playPreferences(round), key);
    });
  }

  const settings = card('How I like to play', 'How I like to play', () => editPreferences());
  byId('choose-farm').after(settings);
  // The candidate may be a completely different farm. Stage these edits only
  // on the proposed record, never on the visit behind the picker.
  const setup = card('How I like to play', 'How I like to play', () => {
    const candidate = staged.progress;
    openPreferences(playPreferences(candidate), (key, value) => setPreference(candidate, key, value));
  });
  choices.after(setup);

  function status() {
    settings.hidden = Boolean(staged);
    setup.hidden = !staged?.progress;
    setup.disabled = working;
    panel.classList.toggle('keep-from-day', Boolean(afterKeeping));
    visit.classList.toggle('save-failed', Boolean(trouble));
    visit.textContent = owner && !trouble ? pending ? 'Saving farm…' : 'Farm saved.' : 'This visit isn’t saved.';
    // The regular status is behind the jug and the morning note.
    for (const note of document.querySelectorAll('[data-trip-save]')) {
      note.textContent = owner ? ' ' + visit.textContent : '';
    }
    shortcut.hidden = Boolean(owner && !trouble);
    shortcut.querySelector('strong').textContent = trouble ? 'Save help' : 'Keep farm';
    shortcut.disabled = working || pending > 0;
    message.textContent = trouble;
    byId('choose-farm').disabled = working || pending > 0;
    byId('keep-farm').hidden = Boolean(owner && !trouble);
    byId('hero-name-form').hidden = !owner || Boolean(trouble);
    byId('keep-farm').disabled = working || pending > 0;
    confirm.disabled = working || pending > 0 || selectedPicture === null;
    byId('close-grown-up').disabled = working;
    byId('cancel-farm').disabled = working;
    recoveryDownload.hidden = staged?.recovery === undefined && owner?.recovery === undefined;
    byId('farm-device-note').hidden = !owner;
    byId('persistence-granted').hidden = !owner || permission !== true;
    persistence.hidden = !owner || (permission === true && !trouble);
  }

  async function checkPersistence(request = false) {
    if (requestRunning) return;
    requestRunning = true;
    try {
      const storage = window.navigator.storage;
      if (await storage?.persisted?.()) permission = true;
      else permission = request && await storage?.persist?.() === true;
    } catch {
      permission = false;
    } finally {
      requestRunning = false;
      status();
    }
  }

  function clearSelection() {
    if (selection.parentElement === picker) {
      panel.append(selection);
      options.hidden = false;
      pickerTitle.textContent = 'Choose a farm';
    }
    staged = null;
    selectedPicture = null;
    selection.hidden = true;
    fileInput.value = '';
    status();
  }

  function enter(farm, stayHere = false, spare = undefined) {
    document.body.dataset.visit = 'playing';
    owner = farm;
    trouble = '';
    name.value = typeof farm?.heroName === 'string' ? farm.heroName : '';
    byId('farm-hero-name').textContent = name.value;
    clearSelection();
    if (picker.open) picker.close();
    if (panel.open) panel.close();
    // A picture chosen at bedtime belongs to the visit already on screen.
    if (stayHere) {
      // Keep the current location, ingredients and open visit. Only the two
      // picture-time choices may differ from the staged snapshot.
      round.mathChoice = farm.progress.mathChoice;
      if (farm.progress.story?.reading !== undefined) {
        round.story = {...round.story, reading: farm.progress.story.reading};
        round.storyRaw = mergeStory(round.storyRaw, round.story);
      }
    } else {
      endVisit(round);
      loadRound(round, farm?.progress ?? emptyProgress());
      round.spareVisit = spare;
      resetWalk();
      refreshRound();
    }
    status();
  }

  async function listFarms() {
    try { return await (await database)?.list() ?? null; } catch { return null; }
  }

  async function openPicker(fromVisit = false) {
    if (pending || working) return;
    resetWalk(false);
    clearSelection();
    if (panel.open) panel.close();
    pictures.replaceChildren();
    startNew.hidden = true;
    pickerMessage.textContent = '';
    canReturnToVisit = fromVisit;
    backToVisit.hidden = !fromVisit;
    picker.showModal();
    document.body.dataset.visit = 'picking';
    const farms = await listFarms();
    if (!picker.open) return;
    if (!farms) {
      pickerMessage.textContent = 'Farms could not be read.';
      return;
    }
    if (trouble) pickerMessage.textContent = 'Go back and save a copy before starting a new farm.';
    else startNew.hidden = false;
    for (const farm of farms) {
      if (!readableFarm(farm)) {
        pickerMessage.textContent = 'A farm could not open in this version.';
        continue;
      }
      const face = picture(Number(farm.picture));
      pictures.append(card(face.symbol, `Open ${face.name} farm`, async () => {
        if (working) return;
        working = true;
        try {
          const fresh = await (await database)?.get(farm.id);
          if (!picker.open) return;
          if (readableFarm(fresh)) enter(fresh);
          else pickerMessage.textContent = 'That farm could not open.';
        } catch {
          if (picker.open) pickerMessage.textContent = 'That farm could not open.';
        } finally {
          working = false;
          status();
        }
      }));
    }
  }

  async function choosePicture(candidate, text) {
    staged = candidate;
    selectedPicture = null;
    byId('farm-preview').textContent = text;
    choices.replaceChildren();
    selection.hidden = false;
    status();
    if (!candidate.progress) return;
    const farms = await listFarms();
    if (staged !== candidate) return;
    if (!farms && options.hidden) {
      byId('farm-preview').textContent = 'Farms could not be read. Cancel and try again.';
      return;
    }
    const taken = new Set((farms ?? []).map(farm => farm.picture));
    for (let index = 0; choices.childElementCount < symbols.length; index++) {
      const face = picture(index);
      if (taken.has(face.key)) continue;
      const button = card(face.symbol, `Choose ${face.name}`, () => {
        selectedPicture = face.key;
        for (const item of choices.children) item.setAttribute('aria-pressed', String(item === button));
        status();
      });
      button.setAttribute('aria-pressed', 'false');
      choices.append(button);
    }
  }

  function queueSave(changes) {
    if (!owner || trouble) return;
    const id = owner.id;
    pending++;
    status();
    writes = writes.then(async () => {
      if (owner?.id !== id || trouble) return;
      const payload = typeof changes === 'function' ? changes(owner) : changes;
      const update = await (await database).save(id, owner.revision, payload);
      if (owner?.id !== id) return;
      if (update.status === 'saved') owner = update.farm;
      else trouble = update.status === 'stale' ? 'This farm changed. Save a copy of this visit before choosing the farm again.'
        : 'The save stopped. You can keep playing and save a copy of this visit.';
    }).catch(() => {
      trouble = 'The save stopped. You can keep playing and save a copy of this visit.';
    }).finally(() => {
      pending--;
      byId('farm-hero-name').textContent = typeof owner?.heroName === 'string' ? owner.heroName : '';
      status();
    });
  }

  // Lend the chooser the existing confirmation controls. A fresh candidate
  // never uses keepVisit(), which would snapshot the farm we are leaving.
  startNew.addEventListener('click', async () => {
    if (working || pending || trouble || !picker.open) return;
    pickerTitle.textContent = 'Start a new farm';
    options.hidden = true;
    picker.append(selection);
    const warning = canReturnToVisit && !owner ? ' This unsaved visit will end.' : '';
    const choosing = choosePicture({progress: emptyProgress()},
      'Choose a picture to start at the storm. Your other farms stay.' + warning);
    picker.scrollTop = 0;
    byId('cancel-farm').focus({preventScroll: true});
    await choosing;
    if (picker.open && options.hidden) choices.firstElementChild?.focus();
  });
  function cancelFresh() {
    clearSelection();
    startNew.focus();
  }
  byId('just-explore').addEventListener('click', () => enter(null));
  backToVisit.addEventListener('click', () => picker.close());
  // Browser checks wait on this to know whether the picker or the world is up.
  picker.addEventListener('close', () => { document.body.dataset.visit = 'playing'; });
  picker.addEventListener('cancel', event => {
    event.preventDefault();
    if (working) return;
    if (options.hidden) return cancelFresh();
    if (canReturnToVisit) picker.close();
    else enter(null);
  });
  function openPanel() {
    afterKeeping = undefined;
    resetWalk(false);
    byId('recover-town').hidden = earlierTown() === null;
    panel.showModal();
    void offline.refresh();
    status();
    if (owner) void checkPersistence();
  }
  gear.addEventListener('click', openPanel);
  shortcut.addEventListener('click', () => {
    if (document.body.dataset.visit !== 'playing' || document.querySelector('dialog[open]') ||
        shortcut.hidden || working || pending) return;
    shortcut.focus({preventScroll: true});
    if (owner) return openPanel();
    resetWalk(false);
    void keepHere(() => gear.focus({preventScroll: true}));
  });
  // Opening with Enter moves focus straight to a picture. Wait for a new press.
  for (const dialog of [picker, panel]) dialog.addEventListener('keydown', event => {
    if (event.repeat && event.target.matches('button') && (event.key === 'Enter' || event.key === ' ')) event.preventDefault();
  });
  panel.addEventListener('close', () => {
    if (panel.open) return;
    afterKeeping = undefined;
    if (!working && !picker.open) clearSelection();
  });
  panel.addEventListener('cancel', event => { if (working) event.preventDefault(); });
  byId('choose-farm').addEventListener('click', () => openPicker(true));
  function keepVisit() {
    const progress = applyRound(owner?.progress ?? emptyProgress(), round);
    return choosePicture({progress}, afterKeeping
      ? 'Choose a picture for this farm. It stays in this browser on this device.'
      : 'Keep this visit. Choose a farm picture.');
  }
  byId('keep-farm').addEventListener('click', keepVisit);

  async function keepHere(done) {
    if (owner || working || panel.open) return;
    afterKeeping = done;
    const choosing = keepVisit();
    panel.showModal();
    panel.scrollTop = 0;
    await choosing;
    if (panel.open && afterKeeping === done) choices.firstElementChild?.focus();
  }
  byId('recover-town').addEventListener('click', () => {
    const recovery = earlierTown();
    const preview = previewLegacy(recovery);
    if (preview.status === 'missing') return;
    const text = preview.status === 'ready' ? progressPreview(preview.progress) : 'This earlier town could not be read.';
    void choosePicture({progress: preview.progress, recovery}, text);
  });
  byId('load-farm-copy').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const recovery = await file.arrayBuffer();
      if (!panel.open || fileInput.files[0] !== file) return;
      const preview = previewCopy(new TextDecoder().decode(recovery));
      const text = preview.status === 'ready' ? progressPreview(preview.progress) : preview.status === 'unsupported'
        ? 'This copy is from an unsupported version.' : 'This copy could not be read.';
      void choosePicture({progress: preview.progress, recovery}, text);
    } catch {
      if (panel.open) void choosePicture({}, 'This copy could not be read.');
    }
  });
  byId('cancel-farm').addEventListener('click', () => {
    if (options.hidden) return cancelFresh();
    if (afterKeeping) panel.close();
    else clearSelection();
  });
  confirm.addEventListener('click', async () => {
    if (working || pending || !staged?.progress || selectedPicture === null) return;
    working = true;
    status();
    try {
      const store = await database;
      if (!store) throw new Error('No farm storage');
      const result = await store.create({...staged, id: crypto.randomUUID(), picture: selectedPicture});
      if (result.status === 'saved') {
        const fresh = selection.parentElement === picker;
        const done = fresh ? undefined : afterKeeping;
        // Keeping this visit preserves the handback. Starting or importing replaces it.
        const spare = !fresh && !staged.recovery ? round.spareVisit : undefined;
        enter(result.farm, Boolean(done), spare);
        if (fresh) welcome.open(undefined, true);
        done?.();
        void checkPersistence(result.first);
      } else if (result.status === 'occupied') {
        byId('farm-preview').textContent = 'That picture is taken. Choose another picture.';
        selectedPicture = null;
        for (const item of choices.children) item.setAttribute('aria-pressed', 'false');
      } else {
        throw new Error('The farm could not be read.');
      }
    } catch {
      byId('farm-preview').textContent = options.hidden
        ? 'The new farm could not be saved. Cancel and try again.'
        : 'The farm could not be saved. You can keep playing or save a copy.';
    } finally {
      working = false;
      status();
    }
  });
  function downloadCopy() {
    download('learning-garden-farm.json', makeCopy(applyRound(owner?.progress ?? emptyProgress(), round)));
  }

  byId('save-farm-copy').addEventListener('click', downloadCopy);
  recoveryDownload.addEventListener('click', () => {
    const original = staged?.recovery ?? owner?.recovery;
    if (original !== undefined) download('learning-garden-recovery-original.json', original);
  });
  byId('hero-name-form').addEventListener('submit', event => {
    event.preventDefault();
    queueSave({heroName: name.value.trim()});
  });

  status();
  // A replay must never start a new visit or replace an existing farm.
  void listFarms().then(farms => {
    if (owner || picker.open || panel.open) return;
    if (farms?.length !== 0) return void openPicker();
    if (earlierTown() !== null) return enter(null);
    document.body.dataset.visit = 'welcoming';
    welcome.open(keep => {
      enter(null);
      if (keep) void keepHere(() => gear.focus({preventScroll: true}));
    });
  });
  function isPlainRecord(value) {
    if (value === null || typeof value !== 'object') return false;
    const proto = Object.getPrototypeOf(value);
    return proto === Object.prototype || proto === null;
  }

  function effectiveStoryRaw() {
    const raw = round.storyRaw;
    if (raw !== undefined && !isPlainRecord(raw)) return raw;
    return mergeStory(raw, round.story);
  }

  async function commitArrival(choice) {
    const currentRaw = effectiveStoryRaw();
    if (!canChooseArrival(currentRaw)) return {status: 'ineligible'};
    const candidate = chooseArrival(currentRaw, choice);
    if (!candidate) return {status: 'ineligible'};
    if (!owner) {
      round.storyRaw = structuredClone(candidate);
      round.story = readStory(candidate);
      return {status: 'joined', story: round.story};
    }
    if (trouble) return {status: 'stale'};
    const id = owner.id;
    pending++;
    status();
    let outcome = {status: 'stale'};
    const task = writes.then(async () => {
      if (owner?.id !== id || trouble) return;
      const store = await database;
      if (!store) {
        outcome = {status: 'error'};
        return;
      }
      const fresh = await store.get(id);
      if (owner?.id !== id || !readableFarm(fresh) || fresh.revision !== owner.revision) {
        outcome = {status: 'stale'};
        return;
      }
      const latestRaw = fresh.progress?.story;
      const combinedRaw = (latestRaw !== undefined && !isPlainRecord(latestRaw))
        ? latestRaw : mergeStory(latestRaw, round.story);
      if (!canChooseArrival(combinedRaw)) {
        outcome = {status: 'ineligible'};
        return;
      }
      const nextStory = chooseArrival(combinedRaw, choice);
      if (!nextStory) {
        outcome = {status: 'ineligible'};
        return;
      }
      const nextProgress = applyRound(fresh.progress, {...round, story: nextStory});
      const update = await store.save(id, owner.revision, {progress: nextProgress});
      if (owner?.id !== id) return;
      if (update.status === 'saved') {
        owner = update.farm;
        round.storyRaw = structuredClone(owner.progress.story);
        round.story = readStory(owner.progress.story);
        outcome = {status: 'joined', story: round.story};
      } else if (update.status === 'stale') {
        outcome = {status: 'stale'};
      } else {
        outcome = {status: 'error'};
      }
    }).catch(() => {
      outcome = {status: 'error'};
    }).finally(() => {
      pending--;
      status();
    });
    writes = task;
    await task;
    return outcome;
  }

  return {
    changed() {
      if (round.story !== undefined && (round.storyRaw === undefined || isPlainRecord(round.storyRaw))) {
        round.storyRaw = mergeStory(round.storyRaw, round.story);
      }
      if (owner) queueSave(current => ({progress: applyRound(current.progress, round)}));
    },
    get preferences() { return playPreferences(round); },
    editPreferences,
    effectiveStoryRaw,
    commitArrival,
    get temporary() { return !owner; },
    // The current round may still be waiting for a write, or need a recovery copy.
    get savedNileLabel() { return owner?.progress.story?.nile === true; },
    keepHere,
    modalOpen() { return panel.open || picker.open || welcome.visible || Boolean(byId('play-preferences')?.open); },
    finishWrites() { return writes; },
    downloadCopy,
    visitNeedsCopy() {
      if (trouble) return true;
      if (owner) return false;
      return Boolean(round.mathChoice || round.worldMarks || round.trip || round.day || round.bridge || round.supper || round.ribbons || round.marsh || round.mail || round.quay || round.bookmark || round.story ||
        round.picked.size || round.potion || round.school || round.broom || round.egg ||
        round.job !== 'barn' || Object.keys(round.places).length ||
        Object.values(round.bag).some(count => count > 0) || Object.values(round.pot).some(count => count > 0));
    },
  };
}
