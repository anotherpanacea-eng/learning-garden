import {createHash} from 'node:crypto';
import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const world = new URL('../dist/world/', import.meta.url);
const templatePath = new URL('./world-offline-worker.template.js', import.meta.url);
const workerPath = new URL('./offline-worker.js', world);
const placeholder = '/* Insert the generated generation here. */ null';

export const runtimePaths = Object.freeze([
  '../act-two-content.mjs', '../town-film.mjs', '../assets/town-film-poster.jpg',
  '../assets/town-film-take2.mp4', '../assets/town-film-take2.vtt',
  'short-films.mjs', 'short-films.css',
  'art/welcome-back-supper.mp4', 'art/welcome-back-supper.jpg',
  'art/postcard-home.mp4', 'art/postcard-home.jpg', 'art/ribbon-gate.mp4', 'art/ribbon-gate.jpg',
  'welcome.mjs', 'welcome.css', 'arrival-film.mjs', 'art/arrival-storm.mp4', 'art/arrival-stills.webp',
  'loft-core.mjs', 'loft.mjs', 'loft-stage.mjs', 'loft.css',
  'celebration.mjs', 'celebration.css',
  'content/act-six.json', 'act-six-core.mjs', 'act-six-panel.mjs', 'act-six-routes.mjs',
  'act-six-exchange.mjs', 'act-six-rain.mjs', 'act-six-journey.mjs', 'act-six-ending.mjs', 'act-six.css',
  'content/act-five.json', 'act-five-core.mjs', 'act-five-panel.mjs', 'act-five-paths.mjs',
  'act-five-props.mjs', 'act-five.css', 'act-five-props.css', 'returns.mjs', 'returns-core.mjs', 'returns.css',
  'content/act-four.json', 'act-four-panel.mjs', 'act-four-core.mjs', 'act-four-account.mjs',
  'act-four-orchard.mjs', 'act-four-gazette.mjs', 'act-four-meeting.mjs',
  'headline-core.mjs', 'headline.mjs',
  'second-shower-core.mjs', 'second-shower.mjs', 'art/second-shower.webp',
  'missing-date-core.mjs', 'missing-date.mjs', 'art/missing-date.webp',
  'act-four.css', 'act-four-evidence.css', 'act-four-meeting.css',
  'content/act-three.json', 'act-three-core.mjs', 'act-three-panel.mjs',
  'act-three-seeds.mjs', 'act-three-route.mjs', 'act-three-letters.mjs', 'act-three.css',
  'art/willowbank.json', 'art/willowbank.png', 'art/scenery.json', 'art/scenery.png', 'art/hero-walk.png', 'art/townsfolk.png',
  'art/flight.json', 'art/flight.png',
  'art/repairs.json', 'art/repairs.png', 'art/guessing-owl.png', 'paint.mjs', 'landscape.mjs', 'evening.mjs', 'evening.css', 'lantern-river.mjs', 'river-picture.mjs', 'morning.mjs', 'morning.css',
  'breakfast.mjs', 'breakfast.css', 'breakfast-stage.mjs', 'art/breakfast.webp',
  'nest.mjs', 'nest.css', 'little-dragon.mjs', 'art/island-nest.webp',
  'regatta.mjs', 'regatta-core.mjs', 'regatta-picture.mjs',
  'cauldron-core.mjs', 'cauldron.mjs', 'content/valley.json', 'core.mjs', 'farm-data.mjs', 'farm-panel.mjs', 'farm-store.mjs',
  'last-crate.mjs', 'last-crate-core.mjs', 'last-crate.css', 'proof-desk.mjs', 'proof-desk.css',
  'sound-paths.mjs', 'sound-paths-core.mjs', 'sound-paths.css',
  'workshop.mjs', 'workshop.css',
  'wind-pennant.mjs', 'wind-pennant.css',
  'lantern-time.mjs', 'lantern-time.css', 'lantern-time-core.mjs',
  'queue-bench.mjs', 'queue-bench.css', 'queue-bench-core.mjs',
  'lantern-plan.mjs', 'lantern-plan.css', 'lantern-plan-core.mjs', 'lantern-plan-art.mjs',
  'borrowed-rhyme.mjs', 'borrowed-rhyme.css', 'borrowed-rhyme-core.mjs', 'borrowed-rhyme-art.mjs',
  'encounter.css',
  'front-page.mjs', 'front-page.css', 'front-page-core.mjs',
  'under-floor.mjs', 'under-floor.css', 'under-floor-core.mjs',
  'two-boxes.mjs', 'two-boxes.css', 'two-boxes-core.mjs',
  'sliding-scenery.mjs', 'sliding-scenery.css', 'sliding-scenery-core.mjs',
  'costume-rack.mjs', 'costume-rack.css', 'costume-rack-core.mjs',
  'ribbon-cut.mjs', 'ribbon-cut.css', 'ribbon-cut-core.mjs',
  'plan-ahead.mjs', 'plan-ahead-core.mjs', 'plan-ahead.css',
  'debug-rail.mjs', 'debug-rail.css', 'debug-rail-core.mjs',
  'wind-bag.mjs', 'wind-bag.css', 'wind-bag-core.mjs',
  'bridge-deck.mjs', 'bridge-deck.css', 'bridge-deck-core.mjs',
  'seed-owl-core.mjs', 'seed-owl.mjs', 'seed-owl.css', 'ribbon-box-core.mjs', 'ribbon-box.mjs',
  'high-ford.mjs', 'high-ford-core.mjs', 'high-ford-scene.mjs', 'high-ford.css',
  'ribbon-box.css', 'field-games.css',
  'content/globe.json', 'content/globe-land.json', 'globe-core.mjs', 'globe.mjs', 'globe.css',
  'content/globe-photos/amazon.jpg', 'content/globe-photos/arctic.jpg', 'content/globe-photos/bear.jpg', 'content/globe-photos/emperor.jpg', 'content/globe-photos/flying-fish.jpg', 'content/globe-photos/humpback.jpg', 'content/globe-photos/leatherback.jpg', 'content/globe-photos/pacific.jpg', 'content/globe-photos/sloth.jpg', 'content/globe-photos/walrus.jpg', 'content/globe-photos/weddell.jpg',
  'content/jug.json', 'jug-core.mjs', 'jug.mjs', 'jug.css', 'regroup-core.mjs', 'regroup.mjs',
  'content/supper.json', 'supper-core.mjs', 'supper-scene.mjs', 'counter.css', 'batch-planner.mjs', 'counter.mjs', 'square.mjs',
  'content/ribbons.json', 'ribbon-core.mjs', 'ribbon-scene.mjs', 'bow-core.mjs', 'bow.mjs', 'bow.css',
  'content/bell-boat.json', 'quay-core.mjs', 'quay.mjs', 'quay.css', 'quay-scene.mjs', 'quay-houses.mjs', 'bell-boat.mjs',
  'score.mjs', ...[1, 2, 3, 4, 5, 6].flatMap(act =>
    ['Theme', 'Place', 'Moment'].map(kind => 'music/0' + act + '-' + kind + '.mp3')),
  'music-box.mjs', 'music/broken.mp3', 'music/spring.mp3', 'music/first-pin.mp3',
  'music/echo.mp3', 'music/both-pins.mp3', 'music/home.mp3',
  'narration.mjs', 'voices/barn.mp3', 'voices/shopA.mp3', 'voices/cottage.mp3', 'voices/shopB.mp3',
  'voices/boat.mp3', 'voices/half.mp3', 'voices/level.mp3',
  'guide-voice.mjs', 'voices/cues.mjs', 'voices/stage.mp3', 'voices/map.mp3',
  'voices/guide.mp3', 'voices/hints.mp3', 'voices/counts.mp3',
  'ask-around.mjs', 'ask-houses.mjs', 'ask-places.mjs', 'ask-street.mjs', 'voices/visits.mp3',
  'content/birthday.json', 'birthday-core.mjs', 'birthday.mjs', 'birthday-scene.mjs', 'birthday-jars.mjs', 'birthday.css',
  'content/garden-book.json', 'garden-core.mjs', 'garden-book.mjs', 'garden-scene.mjs', 'garden-plants.mjs', 'garden.css',
  'content/market-rate.json', 'market-rate-core.mjs', 'market-rate.mjs', 'market-rate.css',
  'reed-trade-core.mjs', 'reed-trade.mjs',
  'content/orchard.json', 'orchard-core.mjs', 'orchard.mjs', 'orchard-scene.mjs', 'orchard-coins.mjs', 'orchard.css',
  'content/tray.json', 'content/tray-photos/museum-tooth.jpg', 'content/tray-photos/footprints.jpg', 'tray-core.mjs', 'tray.mjs', 'tray.css',
  'content/first-page.json', 'first-page-core.mjs', 'first-page.mjs', 'first-page.css', 'storm-window.mjs', 'keepers-map.mjs',
  'story-layer-core.mjs', 'story-arrivals.mjs',
  'storm-song.mjs', 'dragon-family.mjs', 'art/flooded-island.webp',
  'content/bookstall.json', 'archive-core.mjs', 'bookstall.mjs', 'bookstall.css', 'bookstall-scene.mjs', 'glass.mjs', 'windows.mjs', 'windows.css',
  'sky-whale.mjs', 'star-trail.mjs', 'sky-loom.mjs', 'whale.mjs', 'whale.css',
  'art/archive-paris-1910-ph8646.jpg',
  'content/nile-cards.json', 'nile-cards.mjs', 'art/nile-boat-dp341852.jpg', 'art/nile-scroll-dt11633.jpg',
  'letter-cat.mjs', 'cat-counter.mjs', 'paper-fish.mjs', 'letter-cat.css', 'art/lucies-counter.webp',
  'mooring.mjs', 'paper-quay.mjs',
  'herons.mjs', 'heron.mjs', 'heron-pond.mjs', 'herons.css', 'art/heron-pool.webp',
  'content/reed-post.json', 'reed-core.mjs', 'reed.mjs', 'riverbank.mjs', 'reed.css', 'post-scene.mjs', 'marsh-scene.mjs',
  'hearth.css', 'pot-picture.mjs', 'pip.mjs', 'invitation.css', 'wick.mjs', 'moth.mjs', 'moth.css', 'craft-picture.mjs', 'handwork.css', 'handwork.mjs', 'barn-picture.mjs',
  'shadow-core.mjs', 'shadow.mjs', 'shadow.css', 'shadow-stage.mjs',
  'shadow-players.mjs', 'shadow-hats.mjs', 'art/shadow-players.png', 'art/island-crossing.webp',
  'content/window.json', 'clockwork-core.mjs', 'clockwork.mjs', 'clockwork.css',
  'clockwork-stage.mjs', 'clockwork-toys.mjs', 'art/shop-bear.png',
  'content/mill.json', 'mill-core.mjs', 'mill.mjs', 'mill-scene.mjs', 'mill.css',
  'index.html', 'library-door.mjs', 'maps/farm-tiles.png', 'maps/farm.json', 'offline.mjs', 'vendor/phaser.esm.min.js',
  'vendor/ink.mjs', 'dialogue-core.mjs', 'cutscene-core.mjs', 'dialogue-ui.mjs', 'at-short.mjs', 'cutscene-ui.mjs', 'dialogue.css',
  'content/dialogue/speakers.json', 'content/dialogue/barn.ink.json',
  'content/cutscenes/markers.json', 'content/cutscenes/barn-mended.json', 'content/strings.en.json',
  'content/cutscenes/acts12-markers.json',
  'content/cutscenes/acts12/celebration-supper.json',
  'content/cutscenes/acts12/first-page.json',
  'content/cutscenes/acts12/first-show.json',
  'content/cutscenes/acts12/lantern-walk.json',
  'content/dialogue/acts12-speakers.json', 'content/dialogue/at-short.en.json',
  'content/dialogue/stops/cafe.ink.json',
  'content/dialogue/stops/farm.ink.json',
  'content/dialogue/stops/ferry.ink.json',
  'content/dialogue/stops/marsh.ink.json',
  'content/dialogue/stops/mill.ink.json',
  'content/dialogue/stops/paris.ink.json',
  'content/dialogue/stops/ribbon.ink.json',
  'content/dialogue/stops/saules.ink.json',
  'content/dialogue/stops/vadoalto.ink.json',
  'content/dialogue/stops/woods.ink.json',
  'content/strings.acts12.en.json',
  'content/cutscenes/acts36-markers.json',
  'content/cutscenes/acts36/act-3-both-ways.json',
  'content/cutscenes/acts36/act-4-town-meeting.json',
  'content/cutscenes/acts36/act-5-return.json',
  'content/cutscenes/acts36/act-6-ways-open.json',
  'content/dialogue/acts36-speakers.json',
  'content/dialogue/acts36/cafe.ink.json',
  'content/dialogue/acts36/farm.ink.json',
  'content/dialogue/acts36/ferry.ink.json',
  'content/dialogue/acts36/marsh.ink.json',
  'content/dialogue/acts36/mill.ink.json',
  'content/dialogue/acts36/paris.ink.json',
  'content/dialogue/acts36/ribbon.ink.json',
  'content/dialogue/acts36/saules.ink.json',
  'content/dialogue/acts36/vadoalto.ink.json',
  'content/dialogue/acts36/woods.ink.json',
  'content/strings.acts36.en.json',
  'valley-core.mjs', 'valley.mjs', 'walk-core.mjs', 'walk.css', 'walk.mjs',
]);

const sha256 = value => createHash('sha256').update(value).digest('hex');

export function renderWorker(template, files) {
  const assets = [...files].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([path, data]) => [path, sha256(data)]);
  const fingerprint = sha256(template + '\n' + JSON.stringify(assets));
  if (template.split(placeholder).length !== 2) throw new Error('The worker needs one manifest location.');
  return template.replace(placeholder, JSON.stringify({fingerprint, assets}, null, 2));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const template = readFileSync(templatePath, 'utf8');
  const files = runtimePaths.map(path => [path, readFileSync(new URL(path, world))]);
  const generated = renderWorker(template, files);
  if (process.argv.includes('--check')) {
    if (readFileSync(workerPath, 'utf8') !== generated) {
      console.error('Offline worker is stale. Run node scripts/build-world-offline.mjs.');
      process.exitCode = 1;
    }
  } else {
    writeFileSync(workerPath, generated);
  }
}
