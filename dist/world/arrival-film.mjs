// The Library keeps its original player. Here the film itself is the clock,
// including when paused, replayed or showing still illustrations.
export function mountArrival(panel, caption, failed, {file = 'arrival-storm', duration = 68} = {}) {
  const video = panel.querySelector('video');
  const controls = panel.querySelector('.storm-controls');
  const toggle = panel.querySelector('[data-storm=toggle]');
  const sound = panel.querySelector('[data-storm=sound]');
  const clock = panel.querySelector('[data-storm=time]');
  const progress = panel.querySelector('[data-storm=prog]');
  const story = panel.querySelector('details');
  const controller = new AbortController();
  const {signal} = controller;
  let url, frame;
  function dispose() {
    controller.abort();
    cancelAnimationFrame(frame);
    video.pause();
    video.removeAttribute('src');
    video.load();
    if (url) URL.revokeObjectURL(url);
  }
  function error() {
    if (signal.aborted) return;
    dispose();
    failed();
  }
  const stamp = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  function update() {
    const t = Math.min(duration, video.currentTime);
    caption(t);
    progress.style.width = (100 * t / duration) + '%';
    const time = stamp(t) + ' / ' + stamp(duration);
    if (clock.textContent !== time) clock.textContent = time;
  }
  function tick() {
    update();
    if (!video.paused && !video.ended) frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    toggle.textContent = video.ended ? 'Replay' : video.paused ? 'Play' : 'Pause';
    tick();
  }
  async function play() {
    if (story.open) story.open = false;
    try {
      await video.play();
    } catch (e) {
      if (signal.aborted || e.name === 'AbortError') return;
      if (e.name === 'NotAllowedError') sync(); // A direct tap can start playback.
      else error();
    }
  }
  function pause() {
    video.pause();
    sync();
  }
  video.muted = true;
  video.addEventListener('error', error, {signal});
  video.addEventListener('loadedmetadata', () => {
    controls.hidden = false;
    sync();
    if (!story.open && !document.hidden) play();
  }, {signal});
  for (const event of ['play', 'pause', 'ended', 'seeked']) {
    video.addEventListener(event, sync, {signal});
  }
  toggle.addEventListener('click', () => video.paused ? play() : pause(), {signal});
  sound.addEventListener('click', () => {
    video.muted = !video.muted;
    sound.textContent = video.muted ? 'Turn sound on' : 'Turn sound off';
  }, {signal});
  story.addEventListener('toggle', () => { if (story.open) pause(); }, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, {signal});

  window.addEventListener('pagehide', pause, {signal});

  // Use a complete response from the offline cache, even on browsers that
  // would otherwise make byte-range requests for inline video.
  fetch(new URL('./art/' + file + '.mp4', import.meta.url), {signal})
    .then(response => {
      if (!response.ok) throw new Error('Film unavailable');
      return response.blob();
    })
    .then(blob => {
      if (signal.aborted) return;
      url = URL.createObjectURL(new Blob([blob], {type: 'video/mp4'}));
      video.src = url;
    }).catch(error);
  return dispose;
}
