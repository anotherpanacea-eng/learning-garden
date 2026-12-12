import {bellBoat, showPicture} from './paint.mjs';
import {ringBell} from './quay.mjs';

const giftName = {star: 'paper star', pinwheel: 'pinwheel', flowers: 'flowers'};
export function windowStory({gift, level, sign}) {
  return 'Your ' + giftName[gift] + ' ' + level + ' the ' + sign + '.';
}

export function attachMooring(scene, landing, panel, audio) {
  const boat = bellBoat(scene, landing.x - 20, landing.y + 104);
  const portrait = document.getElementById('leon-visit');
  const street = document.createElement('canvas');
  street.id = 'paper-quay';
  street.width = 1080;
  street.height = 600;
  street.setAttribute('aria-hidden', 'true');
  let replay;

  function fit() {
    if (!street.isConnected) return;
    // On a short shore the paper folds out alongside the hull. In a
    // narrow view put it above the boat, clear of the caption and controls.
    const room = panel.getBoundingClientRect().top;
    const width = document.documentElement.clientWidth;
    const beside = width >= 480;
    const left = beside ? Math.min(290, width * .30) : 0;
    const bottom = room - (beside ? 6 : 74);
    const size = Math.max(0, Math.min(540, width - left - 12, (bottom - 6) * 1.8));
    street.style.width = size + 'px';
    street.style.left = (beside ? left : (width - size) / 2) + 'px';
    street.style.top = bottom - size / 1.8 + 'px';
  }

  function stop() {
    if (!replay) return;
    replay.finish?.();
    replay.button.classList.remove('counting');
    audio.stopNotes();
    street.style.transform = '';
    street.remove();
    replay = null;
  }

  function place(picture) {
    stop();
    boat(picture?.gift);
    for (const part of portrait.querySelectorAll('[data-gift]')) {
      part.setAttribute('display', part.dataset.gift === (picture?.gift ?? 'pinwheel') ? 'inline' : 'none');
    }
  }

  async function play(button, picture) {
    stop();
    const run = {button};
    replay = run;
    button.classList.add('counting');
    let paintStreet;
    try {
      ({paintStreet} = await import('./paper-quay.mjs'));
    } catch {
      // The landing, address and bell still work without the illustration.
    }
    if (replay !== run) return;
    if (!paintStreet || !street.getContext('2d')) {
      ringBell(audio, picture);
      button.classList.remove('counting');
      return;
    }
    panel.append(street);
    fit();
    // The folded sheet starts at the picture on Léon’s bow.
    const view = scene.cameras.main.worldView;
    const screen = scene.game.canvas.getBoundingClientRect();
    const page = street.getBoundingClientRect();
    const x = screen.left + (landing.x - 3 - view.x) * screen.width / view.width - page.left - page.width / 2;
    const y = screen.top + (landing.y + 103 - view.y) * screen.height / view.height - page.top - page.height * .8;
    let rang = false;
    run.finish = showPicture(scene, street, (c, saved, t) => {
      if (t < .4) {
        const fold = (1 - t / .4) ** 2;
        const lift = t * (1 - t / .4);
        street.style.transform = 'translate(' + x * fold + 'px,' + (y * fold - lift * 170) +
          'px) scale(' + (1 - .73 * fold) + ')';
      } else street.style.transform = '';
      paintStreet(c, saved, t);
      if (!rang && t >= .4) {
        rang = true;
        ringBell(audio, saved);
      }
      if (t === 1) button.classList.remove('counting');
    }, picture, 1750);
  }

  window.addEventListener('resize', fit);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  return {place, play, stop, fit};
}
