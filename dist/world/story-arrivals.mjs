// Spec 681 / Spec 249: optional once-only arrival chooser for a fresh farm.
const OPTIONS = [
  {
    id: 'storm',
    title: 'Begin with the storm',
    short: 'Start on the rainy evening when Pip finds a damp parcel by the barn.',
    longer: 'Start from the beginning in Willowbank: wait out the rain, dry Pip’s parcel on the windowsill, serve the welcome-back supper, and open the first page yourself.',
  },
  {
    id: 'mended',
    title: 'Arrive after the mending',
    short: 'Start in town after the barn is mended, with Page 1 waiting to read.',
    longer: 'Step into Willowbank after the storm has passed. Before you came, the barn was mended and the first page dried. Read Page 1 when you like, make three town ideas, and choose your own celebration.',
  },
  {
    id: 'letter',
    title: 'Arrive with the letter from upstream',
    short: 'Start after the lantern gathering, with Page 1, Page 2, and Nuria’s sealed letter waiting.',
    longer: 'Arrive after Willowbank’s first celebration. Before you came, the first two pages were found and a courier brought a sealed letter from Vadoalto. Open them when you like, or play around town any time.',
  },
];

export function attachArrivals(scene, farms, refresh, audio, onJoined) {
  const dialog = document.createElement('dialog');
  dialog.id = 'story-arrivals';
  dialog.setAttribute('aria-labelledby', 'story-arrivals-title');
  let opener = null;
  let selected = null;
  let length = 'short';
  let busy = false;

  function renderCopy() {
    for (const btn of dialog.querySelectorAll('[data-preview-length]')) {
      btn.setAttribute('aria-pressed', String(btn.dataset.previewLength === length));
    }
    for (const option of OPTIONS) {
      const desc = dialog.querySelector(`[data-arrival-desc="${option.id}"]`);
      if (desc) desc.textContent = option[length];
    }
  }

  function setBusy(nextBusy) {
    busy = nextBusy;
    const join = dialog.querySelector('#arrival-join');
    if (join) join.disabled = busy || !selected;
    const back = dialog.querySelector('#arrival-back');
    if (back) back.disabled = busy;
    for (const input of dialog.querySelectorAll('input[name="arrival-choice"]')) input.disabled = busy;
    for (const btn of dialog.querySelectorAll('[data-preview-length]')) btn.disabled = busy;
  }

  function updateJoinButton() {
    setBusy(busy);
  }

  function close(restoreFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    dialog.replaceChildren();
    dialog.remove();
    const target = opener;
    opener = null;
    selected = null;
    busy = false;
    if (restoreFocus) target?.focus?.({preventScroll: true});
  }

  function open(trigger) {
    if (dialog.open) return;
    scene.stopWalking();
    audio.stopHearing();
    opener = trigger ?? document.activeElement;
    selected = null;
    length = 'short';
    busy = false;
    dialog.innerHTML = `
      <div class="dialog-heading">
        <div>
          <span>Willowbank · Arriving in the story</span>
          <h1 id="story-arrivals-title" tabindex="-1">Where would you like to join?</h1>
        </div>
        <button type="button" id="arrival-back">Back</button>
      </div>
      <p class="arrival-intro">You can choose where your farm’s story begins once. Every place on the valley map stays open either way.</p>
      <div class="arrival-length" role="group" aria-label="Preview length">
        <button type="button" id="arrival-short" data-preview-length="short" aria-pressed="true">Short</button>
        <button type="button" id="arrival-longer" data-preview-length="longer" aria-pressed="false">Longer</button>
      </div>
      <fieldset class="arrival-list">
        <legend>Choose a starting point</legend>
        ${OPTIONS.map(option => `
          <label class="arrival-choice" for="arrival-choice-${option.id}">
            <input type="radio" id="arrival-choice-${option.id}" name="arrival-choice" value="${option.id}">
            <span>
              <strong>${option.title}</strong>
              <small data-arrival-desc="${option.id}">${option.short}</small>
            </span>
          </label>
        `).join('')}
      </fieldset>
      <p id="arrival-status" role="status" aria-live="polite"></p>
      <div class="arrival-actions">
        <button type="button" id="arrival-join" disabled>Join this story</button>
      </div>
    `;
    document.body.append(dialog);
    dialog.showModal();
    dialog.scrollTop = 0;
    dialog.querySelector('#story-arrivals-title').focus({preventScroll: true});
    renderCopy();
    updateJoinButton();
  }

  dialog.addEventListener('change', event => {
    if (event.target?.name === 'arrival-choice') {
      selected = event.target.value;
      const status = dialog.querySelector('#arrival-status');
      if (status) status.textContent = '';
      updateJoinButton();
    }
  });

  dialog.addEventListener('click', async event => {
    const btn = event.target.closest('button');
    if (!btn) return;
    if (btn.id === 'arrival-back') {
      if (!busy) close(true);
      return;
    }
    if (btn.dataset.previewLength) {
      if (busy) return;
      length = btn.dataset.previewLength;
      renderCopy();
      return;
    }
    if (btn.id === 'arrival-join') {
      if (busy || !selected) return;
      setBusy(true);
      const status = dialog.querySelector('#arrival-status');
      if (status) status.textContent = 'Saving your starting point…';
      const choice = selected;
      const result = await farms.commitArrival(choice);
      if (!dialog.open) return;
      if (result?.status === 'joined') {
        close(false);
        refresh();
        onJoined?.(choice);
        return;
      }
      if (result?.status === 'error') {
        setBusy(false);
        if (status) {
          status.textContent = 'Could not save your starting point right now. Try Join this story again or choose Back.';
        }
        return;
      }
      selected = null;
      for (const input of dialog.querySelectorAll('input[name="arrival-choice"]')) input.checked = false;
      setBusy(false);
      if (status) {
        status.textContent = 'This farm already has a story in progress. Choose Back to continue where you are.';
      }
      updateJoinButton();
    }
  });

  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    if (!busy) close(true);
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Enter' && event.repeat) event.preventDefault();
  });

  return {open, close, active: () => dialog.open};
}
