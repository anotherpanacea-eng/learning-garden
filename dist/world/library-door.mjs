const entry = '/?from=world';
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
      addressField.select();
      status.textContent = 'Copy the selected address.';
    }
  });

  copy.addEventListener('click', () => {
    farms.downloadCopy();
    status.textContent = 'Your copy was offered for download. You can stay or leave.';
  });

  leave.addEventListener('click', async () => {
    if (attempt) return;
    const controller = new AbortController();
    attempt = controller;
    const copyOffered = checkBackup();
    leave.disabled = true;
    status.textContent = 'Checking the Library…';
    let timer;
    try {
      await farms.finishWrites();
      if (attempt !== controller || !dialog.open) return;
      if (checkBackup() && !copyOffered) {
        status.textContent = 'The visit needs a copy before you go. You can also choose to leave.';
        copy.focus();
        return;
      }
      timer = window.setTimeout(() => controller.abort(), 3000);
      const response = await window.fetch(entry, {cache: 'no-store', redirect: 'error', signal: controller.signal});
      if (!response.ok || !(await response.text()).includes(entryMarker)) throw new Error(connectionMessage);
      if (attempt !== controller || !dialog.open) return;
      window.location.assign(entry);
    } catch {
      if (attempt === controller && dialog.open) status.textContent = connectionMessage;
    } finally {
      window.clearTimeout(timer);
      if (attempt === controller) {
        attempt = null;
        leave.disabled = false;
      }
    }
  });

  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    attempt?.abort();
    attempt = null;
    leave.disabled = false;
    const action = byId('farm-action');
    (action.hidden ? byId('farm') : action).focus({preventScroll: true});
  });
  window.addEventListener('pageshow', stopWalking);

  return {
    get open() { return dialog.open; },
    show() {
      grownUp.open = false;
      status.textContent = '';
      checkBackup();
      if (!dialog.open) dialog.showModal();
      stay.focus();
    },
  };
}
