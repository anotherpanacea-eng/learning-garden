const entry = '/library.html?from=world';
const entryMarker = '<meta name="learning-garden-library" content="1">';
const connectionMessage = 'The Library needs a connection. You can keep playing here.';
const byId = id => document.getElementById(id);

export function attachLibraryDoor(farms, stopWalking) {
  const dialog = byId('library-door');
  const grownUp = byId('library-grown-up');
  const stay = byId('library-stay');
  const leave = byId('library-leave');
  const copy = byId('library-save-copy');
  const backup = byId('library-backup-note');
  const status = byId('library-door-status');
  const address = byId('library-safari-address');
  const addressField = byId('library-address');
  const standalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
  let attempt = null;
  let navigating = false;
  let fragment = '';

  function checkBackup() {
    const needed = farms.visitNeedsCopy();
    copy.hidden = backup.hidden = !needed;
    leave.textContent = needed ? 'Leave for the Library' : 'Open After the Storm';
    return needed;
  }

  address.hidden = !standalone;
  addressField.value = new URL(entry, window.location.origin).href;
  byId('copy-library-address').addEventListener('click', async () => {
    try {
      await window.navigator.clipboard.writeText(addressField.value);
      if (dialog.open) status.textContent = 'Library address copied.';
    } catch {
      if (!dialog.open) return;
      addressField.focus();
      addressField.setSelectionRange(0, addressField.value.length);
      status.textContent = 'Copy the selected address.';
    }
  });

  copy.addEventListener('click', () => {
    farms.downloadCopy();
    status.textContent = 'Your copy was offered for download. You can stay or leave.';
  });

  leave.addEventListener('click', async () => {
    if (attempt || navigating) return;
    const controller = new AbortController();
    attempt = controller;
    const copyOffered = !copy.hidden;
    leave.disabled = true;
    status.textContent = 'Finishing the save…';
    let timer;
    try {
      await farms.finishWrites();
      if (attempt !== controller || !dialog.open) return;
      if (checkBackup() && !copyOffered) {
        status.textContent = 'The visit needs a copy before you go. You can also choose to leave.';
        copy.focus();
        return;
      }
      status.textContent = 'Checking the Library…';
      timer = window.setTimeout(() => controller.abort(), 3000);
      const response = await window.fetch(entry, {cache: 'no-store', mode: 'same-origin', signal: controller.signal});
      const address = new URL(response.url);
      const libraryEntry = address.origin === window.location.origin && address.search === '?from=world' &&
        ['/library.html', '/library'].includes(address.pathname);
      if (!response.ok || !libraryEntry || !(await response.text()).includes(entryMarker)) throw new Error(connectionMessage);
      if (attempt !== controller || !dialog.open) return;
      window.location.assign(entry + fragment);
      navigating = true;
      stay.disabled = true;
      copy.disabled = true;
      status.textContent = 'Opening the Library…';
    } catch {
      if (attempt === controller && dialog.open) status.textContent = connectionMessage;
    } finally {
      window.clearTimeout(timer);
      if (attempt === controller) {
        attempt = null;
        if (!navigating) leave.disabled = false;
      }
    }
  });

  dialog.addEventListener('cancel', event => { if (navigating) event.preventDefault(); });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    attempt?.abort();
    attempt = null;
    leave.disabled = false;
    const action = byId('farm-action');
    (action.hidden ? byId('farm') : action).focus({preventScroll: true});
  });
  window.addEventListener('pageshow', () => {
    stopWalking();
    if (!navigating) return;
    navigating = false;
    leave.disabled = stay.disabled = copy.disabled = false;
    status.textContent = '';
    if (dialog.open) {
      checkBackup();
      stay.focus();
    }
  });

  return {
    get open() { return dialog.open; },
    show(stop) {
      fragment = stop?.route ?? '';
      byId('library-title').textContent = stop ? stop.room : 'Library';
      addressField.value = new URL(entry + fragment, window.location.origin).href;
      grownUp.open = false;
      status.textContent = '';
      checkBackup();
      if (!dialog.open) dialog.showModal();
      stay.focus();
    },
  };
}
