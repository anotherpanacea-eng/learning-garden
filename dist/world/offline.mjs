function query(worker, action) {
  if (!worker) return Promise.resolve({ready: false});
  return new Promise(resolve => {
    const channel = new MessageChannel();
    const finish = result => {
      clearTimeout(timeout);
      channel.port1.close();
      resolve(result);
    };
    const timeout = setTimeout(() => finish({ready: false}), action === 'retry' ? 25000 : 3500);
    channel.port1.onmessage = event => finish(event.data);
    try {
      worker.postMessage({action}, [channel.port2]);
    } catch {
      finish({ready: false});
    }
  });
}

export function attachOffline() {
  const status = document.getElementById('offline-message');
  const retry = document.getElementById('try-offline');
  const workers = navigator.serviceWorker;
  if (!workers) {
    status.textContent = 'Offline play is unavailable in this browser.';
    return {refresh() {}};
  }

  const root = new URL('/', window.location.origin);
  void workers.getRegistration(root).then(registered => {
    if (!registered) return workers.register('/home-worker.js', {scope: '/', updateViaCache: 'none'});
  }).catch(() => { /* Offline world play is independent of the front door. */ });

  let registration;
  let failed = false;
  let busy = false;
  let reading = 0;
  const watched = new WeakSet();

  async function refresh() {
    const read = ++reading;
    const result = await query(registration?.active, 'status');
    if (read !== reading) return;
    if (busy) status.textContent = 'Checking offline files…';
    else if (registration?.waiting) status.textContent = 'World update ready. In each tab, check for “Farm saved.” or save a copy before closing. A copy may miss progress from newer versions. Close all world tabs, then reopen.';
    else if (result.ready) status.textContent = failed ? 'This world is ready offline. An update could not finish.' : 'This world is ready offline.';
    else if (registration?.installing && !failed) status.textContent = 'Downloading offline files…';
    else status.textContent = 'Offline play is unavailable. Try again online.';
    // A first download can finish before this tab uses the world worker.
    document.getElementById('offline-first').hidden = busy || !result.ready ||
      Boolean(registration.waiting) || workers.controller === registration.active;
    retry.hidden = busy || Boolean(registration?.installing) || (result.ready && !failed);
  }

  function inspect(worker) {
    if (!worker || watched.has(worker)) return;
    watched.add(worker);
    let installed = false;
    const changed = () => {
      if (worker.state === 'installed' || worker.state === 'activating' || worker.state === 'activated') installed = true;
      if (worker.state === 'redundant' && !installed) failed = true;
      void refresh();
    };
    worker.addEventListener('statechange', changed);
    changed();
  }

  async function connect() {
    const registered = await workers.register('./offline-worker.js', {scope: './', updateViaCache: 'none'});
    if (registered !== registration) {
      registration = registered;
      registration.addEventListener('updatefound', () => {
        failed = false;
        inspect(registration.installing);
      });
    }
    inspect(registration.installing ?? registration.waiting ?? registration.active);
  }

  async function checkNetwork() {
    if (busy) return;
    busy = true;
    failed = false;
    void refresh();
    try {
      if (registration?.active) {
        const result = await query(registration.active, 'retry');
        if (!result.ready) failed = true;
        await registration.update();
      } else {
        await connect();
      }
    } catch {
      failed = true;
    } finally {
      busy = false;
      void refresh();
    }
  }

  retry.addEventListener('click', checkNetwork);
  workers.addEventListener('controllerchange', refresh);
  void checkNetwork();
  return {refresh};
}
