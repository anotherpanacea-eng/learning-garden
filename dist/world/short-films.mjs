import {mountArrival} from './arrival-film.mjs';

// One copy of the approved English cues for both the film and its offline transcript.
const films = {
  cafe: {
    title: 'Welcome Back, Neighbors', file: 'welcome-back-supper', duration: 34,
    cues: [
      [0.0, "[A bell rings.] Pip and Dot open the café."],
      [4.4, "Two plates. Two puffs on each."],
      [6.9, "Now three plates of two. Six puffs!"],
      [9.4, "Two plates of three. Still six."],
      [11.9, "Pip wants seconds. Two each."],
      [13.68, "Cream whiskers!"],
      [14.4, "Three friends get two apiece."],
      [16.9, "Four plates. Three puffs each."],
      [18.66, "[Chimes.] Twelve puffs. All six lanterns glow."],
      [21.15, "Ember takes a deep breath."],
      [23.4, "[Whoosh!] A spark shoots up."],
      [24.5, "Fireworks above the café!"],
      [27.25, "[The music settles.]"],
      [29.6, "Welcome Back, Neighbors"],
    ],
  },
  paris: {
    title: 'A Postcard Home', file: 'postcard-home', duration: 32,
    cues: [
      [0.0, "[A waltz plays.] Dot stamps the postcard."],
      [1.4, "[Paper rustles.] Fold the corners in."],
      [3.6, "Pip, Dot and the parcel climb aboard."],
      [5.15, "[Wind rushes.] Over the rooftops!"],
      [7.4, "Below them is Paris."],
      [9.86, "Through the clouds they go."],
      [13.5, "[Chirps.] A flock flies past."],
      [17.0, "Night falls."],
      [18.1, "[Bells.] The stars draw a star."],
      [22.4, "Day breaks over Willowbank."],
      [25.2, "The farmhouse comes into view."],
      [27.4, "[A soft bump.] The postcard lands."],
      [29.04, "Pip and Dot bring the parcel home."],
      [30.2, "A Postcard Home"],
    ],
  },
  ribbon: {
    title: 'Through the Ribbon Gate', file: 'ribbon-gate', duration: 31,
    cues: [
      [0.0, "[Wind whistles.] Pip and Dot fly in."],
      [3.4, "Bramble opens the gate."],
      [5.0, "How many bundles of ribbon?"],
      [7.4, "[Bells.] Four."],
      [8.55, "Eight."],
      [9.7, "Twelve. Three rows of four."],
      [11.4, "[Zip!] The ribbons fly up."],
      [13.4, "Each ribbon finds its arc."],
      [15.55, "A magpie brings the last bow."],
      [18.65, "[A galloping tune.] Off they go!"],
      [21.4, "Past the mill, over the trees."],
      [24.55, "The barn comes into view."],
      [26.5, "[A bump and a chirp.] They land."],
      [28.0, "Through the Ribbon Gate"],
    ],
  },
};

export function attachShortFilms(audio) {
  const entry = document.getElementById('short-watch');
  let screen;

  function offer(stop) {
    const film = films[stop];
    entry.hidden = !film;
    entry.textContent = film ? 'Watch ' + film.title + ' · 0:' + film.duration : '';
  }

  function watch(stop) {
    const film = films[stop];
    if (!film || screen) return;
    audio.stopHearing();
    const panel = document.getElementById('short-screen').content.firstElementChild.cloneNode(true);
    screen = panel;
    const line = panel.querySelector('#short-line');
    const story = panel.querySelector('details');
    const video = panel.querySelector('video');
    panel.querySelector('h1').textContent = film.title;
    video.poster = new URL('./art/' + film.file + '.jpg', import.meta.url);
    for (const [, text] of film.cues) {
      const p = document.createElement('p');
      p.textContent = text;
      story.append(p);
    }
    function caption(t) {
      const [, text] = film.cues.findLast(([start]) => start <= t);
      if (line.textContent !== text) line.textContent = text;
    }
    function failed() {
      panel.querySelector('.storm-controls').hidden = true;
      video.hidden = true;
      line.textContent = 'The film couldn’t play. Here’s the story.';
      story.open = true;
    }
    document.body.append(panel);
    panel.showModal();
    caption(0);
    const dispose = mountArrival(panel, caption, failed, film);
    panel.querySelector('button').onclick = () => panel.close();
    panel.onclose = () => {
      dispose();
      panel.remove();
      screen = null;
    };
  }

  return {offer, watch, close: () => screen?.close()};
}
