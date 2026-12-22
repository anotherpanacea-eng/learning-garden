import {
  CASE_ORDER,
  LOFT_MATS,
  LOFT_TILES,
  MAT_INFO,
  MILL_MARKS,
  MILL_MARKER_TILE,
  MILL_MATS,
  MILL_REASONS,
  MILL_TILES,
  MILL_TOGGLES,
  PIP_CHANGES,
  PIP_REPLIES,
  READING_LEVELS,
  WINDOW_TILES,
  advanceHelp,
  advanceReady,
  allThreeMatsRun,
  answerCloseQuestion,
  answerNudge,
  chooseCrateMark,
  chooseCrateMat,
  chooseCrateReason,
  chooseMark,
  chooseMat,
  createCrateState,
  createSceneryState,
  feltTriedBothMarks,
  isFairMillTest,
  pickPipChanged,
  placeFriction,
  predictMat,
  releaseCrate,
  releaseSled,
  replyToPip,
  revealPipMarks,
  selectCase,
  setCrateReading,
  setReading,
  toggleCrateCheck,
  unfairMillReasons,
  useSetting,
} from './sliding-scenery-core.mjs';

const CASE_TITLES = {
  ready: 'Get ready',
  mats: 'Three mats',
  pip: 'Pip’s longer run',
  close: 'A close entrance',
};

const READING_LABELS = {
  short: 'Short',
  longer: 'Longer',
  original: 'Original',
};

const MARK_LABELS = {
  high: 'High mark',
  low: 'Low mark',
  top: 'Top mark',
  middle: 'Middle mark',
};

const MILL_TOGGLE_LABELS = {
  crate: 'Same crate',
  mark: 'Same chute mark',
  mat: 'Only the mat changes',
};

const MILL_CHANGED_PHRASES = {
  crate: 'crate changed',
  mark: 'chute mark changed',
  mat: 'more than the mat changed',
};

const MILL_REASON_LABELS = {
  before: 'It stopped before the marker',
  farthest: 'It went farthest',
  rough: 'It looked rough',
};

const COPY = {
  short: {
    intro: 'Help Mira stop the painted moon at the window mark. Test mats on the runway.',
    readyIntro: 'Try push, pull and friction on a spare star sled first.',
    readySteps: [
      '1. Push sends the star sled away from Pip’s paw.',
      '2. Pull on a string brings it back toward Pip.',
      '3. The cloth rubs against the sled. That rubbing works against the way it moves.',
      'All three steps done. Try the two nudges and place the friction label below.',
    ],
    readyPractice: 'Pick push or pull for each picture, then place the friction label.',
    matsIntro: 'Mira’s window mark is on tile 4. Which mat will stop the moon at the window?',
    matsControl: 'The release mark stays at the high mark. Try each mat.',
    pipIntro: 'Pip shows two runs: polished board stopped on tile 6, felt cloth on tile 2.',
    pipQuote: 'Pip says: “The board slides three times as far!”',
    pipAskChanged: 'Which thing did Pip change besides the mat?',
    pipRerun: 'Now rerun the felt cloth from the high mark to make a fair comparison.',
    closeIntro: 'Mira moves the window mark to tile 3, nearer the wings.',
    closeAsk: 'Can any mat stop at tile 3 from the high mark?',
    closeControl: 'Change the mat or the release mark to stop on tile 3.',
    helpIntro: 'A spare star sled on its own little runway:',
    helpSteps: [
      '1. Both mats get a run from the same mark.',
      '2. The only change is the mat.',
      '3. Compare where each stopped.',
    ],
    modelNote: 'For grown-ups: these tile stops are a fixed model, not real-material measurements.',
    millIntro: 'The miller needs a crate to slide down the chute and stop before the flour marker on tile 3.',
    millSetup: 'Set up a fair test before letting the crate go.',
    millPick: 'Pick a mat for the miller from the top mark and give one reason.',
    millNudge: 'What did the fair test show?',
    millModelNote: 'Model note: chute distances follow a fixed table to practise fair tests.',
  },
  longer: {
    intro: 'Mira wants the painted moon to glide onto the stage and stop right at the window mark, but Pip keeps sending it sailing past. Compare three runway mats with the same sled from the same mark.',
    readyIntro: 'Before using the stage runway, try pushes, pulls and rubbing on a spare star sled on a plain table.',
    readySteps: [
      '1. Push sends the star sled away from Pip’s paw. Watch the arrow labelled push point away.',
      '2. Pull on a string brings the star sled back toward Pip’s paw. The arrow labelled pull points back.',
      '3. Pip pushes the sled onto a rough cloth. It slows and stops. The cloth rubs against the sled. That rubbing works against the way it moves.',
      'All three steps are complete. Now match push or pull to each pictured nudge and place the friction label on the arrow working against motion.',
    ],
    readyPractice: 'Look at each arrow carefully: is the star sled moving away from Pip or coming back toward Pip? Then place the friction label.',
    matsIntro: 'Mira’s window mark sits on tile 4. Before running the sled, guess: which mat will stop the moon at the window?',
    matsControl: 'Keep the same wooden sled and release from the high mark each time so only the mat changes.',
    pipIntro: 'Pip placed two marker cards on the runway: polished board stopped on tile 6 and felt cloth stopped on tile 2.',
    pipQuote: 'Pip says: “The board slides three times as far!” Look closely before answering.',
    pipAskChanged: 'For a fair test, only the mat should change. Which thing did Pip change besides the mat?',
    pipRerun: 'Rerun the felt cloth from the high mark so both mats start from the exact same spot.',
    closeIntro: 'Mira moves the window mark nearer the wings, to tile 3. Now you can choose both the mat and the release mark.',
    closeAsk: 'Before running the sled: can any mat stop at tile 3 from the high mark?',
    closeControl: 'Test mats from the high mark and the low mark. Notice if you change both at once.',
    helpIntro: 'Watch Pip test two spare mats with a separate star sled. Your runway stays untouched:',
    helpSteps: [
      '1. Both mats get a run from the same mark on the ramp.',
      '2. The only change is the mat under the star sled.',
      '3. Compare where each stopped to see which mat rubbed more.',
    ],
    modelNote: 'For grown-ups: these stopping tiles come from a fixed teaching model showing how more friction slows a sled sooner, not real-material measurements.',
    millIntro: 'At the Brook mill delivery chute, the miller needs a crate to slide down and stop before the flour marker on tile 3. Two unlabeled mats, Mat A and Mat B, lie beside the chute.',
    millSetup: 'Turn on all three fair-test checks so only the mat changes between runs.',
    millPick: 'Choose Mat A or Mat B for the miller from the top mark, then choose the reason backed by the fair test.',
    millNudge: 'What did the fair test show? Look back at where Mat A and Mat B stopped from the top mark.',
    millModelNote: 'Model note: these chute stops come from a fixed table for fair-test practice, not measurements of real flour chutes.',
  },
  original: {
    intro: 'Rehearsal note from Mira: “The painted moon must glide onto the stage and halt neatly by the window mark—not sail into the wings.”',
    readyIntro: 'Backstage table with a spare star sled: check push, pull and friction before stepping onto the runway.',
    readySteps: [
      '1. Stage cue — Push: Pip’s paw nudges the star sled away across the table.',
      '2. Stage cue — Pull: a tug on the string draws the star sled back to Pip.',
      '3. Stage cue — Rough cloth: “The cloth rubs against the sled. That rubbing works against the way it moves.”',
      'All three cues checked. Try the two pictured nudges and label the friction arrow below.',
    ],
    readyPractice: 'Read each cue card: push or pull? Then place the friction label on the opposing arrow.',
    matsIntro: 'Stage mark: Window on tile 4. Mira asks: “Which mat will stop the moon at the window?”',
    matsControl: 'Same sled, same paper moon, fixed at the high release mark—test all three stage mats.',
    pipIntro: 'Pip pins up two chalk cards: polished board at tile 6, felt cloth at tile 2.',
    pipQuote: 'Pip grins: “The board slides three times as far!”',
    pipAskChanged: 'Check Pip’s setup: which thing did Pip change besides the mat?',
    pipRerun: 'Give the felt cloth a fair run from the high mark and compare the chalk marks.',
    closeIntro: 'New stage blocking: Mira shifts the window mark nearer the wings to tile 3.',
    closeAsk: 'Stage check before rehearsal: “Can any mat stop at tile 3 from the high mark?”',
    closeControl: 'Try any mat from either mark; Mira will keep whichever rehearsal setting you choose.',
    helpIntro: 'Pip’s rehearsal card — a second star sled on its own spare runway:',
    helpSteps: [
      '1. Both mats get a run from the same mark.',
      '2. The only change is the mat.',
      '3. Compare where each stopped.',
    ],
    modelNote: 'Grown-up note: fixed story-model distances for comparing surfaces, not physical lab claims.',
    millIntro: 'Miller’s tally: “A crate coming down the delivery chute must halt before the flour marker on tile 3. Try Mat A and Mat B.”',
    millSetup: 'Check all three fair-test switches before sliding a crate.',
    millPick: 'Recommend Mat A or Mat B from the top mark and mark the reason from your test.',
    millNudge: 'What did the fair test show? Check the fair-test markers from the top mark.',
    millModelNote: 'Model note: fixed chute table for fair-test practice, not physical mill measurements.',
  },
};

function prefersReducedMotion() {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function el(parent, tag, text = '', cls = '') {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (cls) node.className = cls;
  if (parent) parent.append(node);
  return node;
}

function btn(parent, text, onClick, cls = '') {
  const node = el(parent, 'button', text, cls);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function matSwatchSvg(mat) {
  if (mat === 'board') {
    return `<svg class="ss-swatch" aria-hidden="true" viewBox="0 0 36 18">
      <rect x="1" y="1" width="34" height="16" rx="3" fill="#f3d293" stroke="#6c4526" stroke-width="1.5"/>
      <path d="M4 6H32M4 10H32M4 14H32" stroke="#996432" stroke-width="1.3"/>
    </svg>`;
  }
  if (mat === 'felt') {
    return `<svg class="ss-swatch" aria-hidden="true" viewBox="0 0 36 18">
      <rect x="1" y="1" width="34" height="16" rx="3" fill="#9fd2c3" stroke="#23574f" stroke-width="1.5"/>
      <path d="M3 6Q7 3 11 6T19 6T27 6T33 6M3 12Q7 9 11 12T19 12T27 12T33 12" fill="none" stroke="#23574f" stroke-width="1.4"/>
    </svg>`;
  }
  if (mat === 'rug') {
    return `<svg class="ss-swatch" aria-hidden="true" viewBox="0 0 36 18">
      <rect x="1" y="1" width="34" height="16" rx="3" fill="#e5a277" stroke="#6d3823" stroke-width="1.5"/>
      <g fill="#6d3823">
        <circle cx="7" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="23" cy="6" r="1.5"/><circle cx="30" cy="6" r="1.5"/>
        <circle cx="11" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/><circle cx="27" cy="12" r="1.5"/>
      </g>
    </svg>`;
  }
  const letter = mat === 'a' ? 'A' : 'B';
  return `<svg class="ss-swatch" aria-hidden="true" viewBox="0 0 36 18">
    <rect x="1" y="1" width="34" height="16" rx="3" fill="#e4d6b8" stroke="#5b432b" stroke-width="1.5"/>
    <text x="18" y="13" text-anchor="middle" font-size="11" font-weight="700" fill="#3a291a">${letter}</text>
  </svg>`;
}

function matTrackPattern(mat, x0, x1, y) {
  const width = x1 - x0;
  if (mat === 'board') {
    return `<rect x="${x0}" y="${y}" width="${width}" height="14" rx="2" fill="#f3d293" stroke="#6c4526" stroke-width="1.5"/>
      <path d="M${x0 + 4} ${y + 4}H${x1 - 4}M${x0 + 4} ${y + 8}H${x1 - 4}M${x0 + 4} ${y + 11}H${x1 - 4}" stroke="#9a6431" stroke-width="1.2"/>`;
  }
  if (mat === 'felt') {
    const waves = [];
    for (let x = x0 + 4; x < x1 - 12; x += 16) {
      waves.push(`M${x} ${y + 5}Q${x + 4} ${y + 1.5} ${x + 8} ${y + 5}T${x + 16} ${y + 5}`);
      waves.push(`M${x} ${y + 10.5}Q${x + 4} ${y + 7} ${x + 8} ${y + 10.5}T${x + 16} ${y + 10.5}`);
    }
    return `<rect x="${x0}" y="${y}" width="${width}" height="14" rx="2" fill="#9fd2c3" stroke="#23574f" stroke-width="1.5"/>
      <path d="${waves.join('')}" fill="none" stroke="#23574f" stroke-width="1.3"/>`;
  }
  if (mat === 'rug') {
    const dots = [];
    for (let x = x0 + 7; x < x1 - 4; x += 11) {
      dots.push(`<circle cx="${x}" cy="${y + 4.5}" r="1.7"/>`);
      dots.push(`<circle cx="${x + 5}" cy="${y + 10}" r="1.7"/>`);
    }
    return `<rect x="${x0}" y="${y}" width="${width}" height="14" rx="2" fill="#e5a277" stroke="#6d3823" stroke-width="1.5"/>
      <g fill="#6d3823">${dots.join('')}</g>`;
  }
  const label = mat === 'a' ? 'Mat A' : 'Mat B';
  return `<rect x="${x0}" y="${y}" width="${width}" height="14" rx="2" fill="#e4d6b8" stroke="#5b432b" stroke-width="1.5"/>
    <path d="M${x0 + 6} ${y + 7}H${x1 - 44}" stroke="#9b8667" stroke-width="1.2" stroke-dasharray="6 5"/>
    <text x="${x1 - 22}" y="${y + 10.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3a291a">${label}</text>`;
}

function starSledArt(x, y) {
  return `<g transform="translate(${x} ${y})">
    <path d="M-20 12H18Q24 12 25 7" fill="none" stroke="#633a1d" stroke-width="3" stroke-linecap="round"/>
    <rect x="-18" y="4" width="34" height="7" rx="2" fill="#cf8a49" stroke="#593218" stroke-width="1.6"/>
    <path d="M0 -17L4 -7L15 -6L7 1L9 11L0 5L-9 11L-7 1L-15 -6L-4 -7Z" fill="#ffd85e" stroke="#6c4516" stroke-width="1.6" stroke-linejoin="round"/>
  </g>`;
}

function moonSledArt(x, y, angle = 0) {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})">
    <path d="M-15 8H14Q19 8 20 4" fill="none" stroke="#61371c" stroke-width="2.6" stroke-linecap="round"/>
    <rect x="-14" y="1" width="27" height="6" rx="2" fill="#cf8a49" stroke="#593218" stroke-width="1.4"/>
    <circle cx="0" cy="-12" r="11" fill="#ffe78c" stroke="#6c4516" stroke-width="1.5"/>
    <path d="M4 -20A9 9 0 0 0 4 -4A7 7 0 0 1 4 -20Z" fill="#f2bd48"/>
    <circle cx="-4" cy="-14" r="1.4" fill="#6c4516"/>
    <path d="M-6 -9Q-2 -6 2 -9" fill="none" stroke="#6c4516" stroke-width="1.2" stroke-linecap="round"/>
  </g>`;
}

function crateArt(x, y, angle = 0) {
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})">
    <rect x="-14" y="-14" width="28" height="22" rx="2.5" fill="#d99752" stroke="#5c361a" stroke-width="1.8"/>
    <path d="M-14 -3H14M-4 -14V8M4 -14V8" stroke="#855025" stroke-width="1.5"/>
    <path d="M-11 -11L11 5" stroke="#855025" stroke-width="1.3"/>
  </g>`;
}

function forceArrowsSvg(x, y, showMoving, showFriction) {
  let out = '';
  if (showMoving) {
    const mx = Math.min(308, x + 12);
    out += `<g class="ss-arrow-moving">
      <path d="M${mx.toFixed(1)} ${(y - 14).toFixed(1)}H${(mx + 30).toFixed(1)}M${(mx + 24).toFixed(1)} ${(y - 19).toFixed(1)}L${(mx + 31).toFixed(1)} ${(y - 14).toFixed(1)}L${(mx + 24).toFixed(1)} ${(y - 9).toFixed(1)}" fill="none" stroke="#145f55" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${(mx + 15).toFixed(1)}" y="${(y - 22).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#145f55">moving</text>
    </g>`;
  }
  if (showFriction) {
    const fx = Math.max(96, x);
    out += `<g class="ss-arrow-friction">
      <path d="M${(fx + 6).toFixed(1)} 120H${(fx - 26).toFixed(1)}M${(fx - 20).toFixed(1)} 115L${(fx - 27).toFixed(1)} 120L${(fx - 20).toFixed(1)} 125" fill="none" stroke="#9e2a2b" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="${(fx - 10).toFixed(1)}" y="135" text-anchor="middle" font-size="9.5" font-weight="700" fill="#9e2a2b">friction</text>
    </g>`;
  }
  return out;
}

function pawArt(x, y) {
  return `<g transform="translate(${x} ${y})" fill="#d9874c" stroke="#5b341e" stroke-width="1.6">
    <ellipse cx="0" cy="4" rx="11" ry="9"/>
    <circle cx="-7" cy="-6" r="4"/>
    <circle cx="0" cy="-9" r="4"/>
    <circle cx="7" cy="-6" r="4"/>
  </g>`;
}

function readyTableSvg(step) {
  const showStep = step >= 3 ? 2 : step;
  const table = `<rect x="8" y="84" width="344" height="16" rx="4" fill="#d9ad74" stroke="#674122" stroke-width="1.8"/>`;
  if (showStep === 0) {
    return `<svg class="ss-stage" role="img" aria-label="Pip’s paw pushes the star sled away to the right with a push arrow." viewBox="0 0 360 124">
      <rect width="360" height="124" rx="10" fill="#fff9e7"/>
      ${table}
      ${pawArt(56, 74)}
      ${starSledArt(188, 72)}
      <path d="M84 62H148M140 56L150 62L140 68" fill="none" stroke="#145f55" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="116" y="49" text-anchor="middle" font-size="13" font-weight="700" fill="#145f55">push</text>
      <text x="56" y="114" text-anchor="middle" font-size="10.5" font-weight="700" fill="#59351e">Pip’s paw</text>
      <text x="278" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#59351e">away from Pip →</text>
    </svg>`;
  }
  if (showStep === 1) {
    return `<svg class="ss-stage" role="img" aria-label="Pip pulls a string attached to the star sled, bringing it back toward Pip with a pull arrow." viewBox="0 0 360 124">
      <rect width="360" height="124" rx="10" fill="#fff9e7"/>
      ${table}
      ${pawArt(56, 74)}
      <path d="M68 74Q126 80 186 76" fill="none" stroke="#6e4425" stroke-width="2.2" stroke-dasharray="4 3"/>
      ${starSledArt(204, 72)}
      <path d="M168 54H104M112 48L102 54L112 60" fill="none" stroke="#6f2f63" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <text x="136" y="42" text-anchor="middle" font-size="13" font-weight="700" fill="#6f2f63">pull</text>
      <text x="56" y="114" text-anchor="middle" font-size="10.5" font-weight="700" fill="#59351e">Pip’s paw</text>
      <text x="278" y="42" text-anchor="middle" font-size="11" font-weight="700" fill="#59351e">← toward Pip</text>
    </svg>`;
  }
  return `<svg class="ss-stage" role="img" aria-label="The star sled slides right on rough cloth, with a moving arrow pointing right and a friction arrow pointing left under the sled." viewBox="0 0 360 124">
    <rect width="360" height="124" rx="10" fill="#fff9e7"/>
    ${table}
    ${matTrackPattern('rug', 86, 326, 76)}
    ${pawArt(46, 72)}
    ${starSledArt(206, 65)}
    <path d="M232 54H284M276 48L286 54L276 60" fill="none" stroke="#145f55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="258" y="43" text-anchor="middle" font-size="12" font-weight="700" fill="#145f55">moving</text>
    <path d="M214 96H156M164 90L154 96L164 102" fill="none" stroke="#9e2a2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="185" y="115" text-anchor="middle" font-size="12" font-weight="700" fill="#9e2a2b">friction</text>
  </svg>`;
}

function nudgePictureSvg(direction) {
  const table = `<rect x="6" y="64" width="228" height="12" rx="3" fill="#d9ad74" stroke="#674122" stroke-width="1.5"/>`;
  if (direction === 'away') {
    return `<svg class="ss-nudge-art" role="img" aria-label="Star sled moving away from Pip’s paw to the right." viewBox="0 0 240 84">
      <rect width="240" height="84" rx="8" fill="#fffaf0"/>
      ${table}
      ${pawArt(38, 54)}
      ${starSledArt(146, 52)}
      <path d="M62 42H112M105 37L114 42L105 47" fill="none" stroke="#145f55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }
  return `<svg class="ss-nudge-art" role="img" aria-label="Star sled coming toward Pip’s paw on a string to the left." viewBox="0 0 240 84">
    <rect width="240" height="84" rx="8" fill="#fffaf0"/>
    ${table}
    ${pawArt(38, 54)}
    <path d="M50 54Q102 60 156 56" fill="none" stroke="#6e4425" stroke-width="2" stroke-dasharray="4 3"/>
    ${starSledArt(172, 52)}
    <path d="M136 38H86M93 33L84 38L93 43" fill="none" stroke="#6f2f63" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function frictionQuizSvg(placed) {
  const labelledAgainst = placed === 'against';
  return `<svg class="ss-nudge-art" role="img" aria-label="Star sled sliding right over rough cloth with Arrow 1 pointing right along the motion and Arrow 2 pointing left under the sled." viewBox="0 0 320 108">
    <rect width="320" height="108" rx="8" fill="#fffaf0"/>
    <rect x="8" y="66" width="304" height="14" rx="3" fill="#d9ad74" stroke="#674122" stroke-width="1.5"/>
    ${matTrackPattern('rug', 44, 290, 60)}
    ${starSledArt(154, 49)}
    <path d="M180 38H246M238 32L248 38L238 44" fill="none" stroke="#145f55" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="214" y="27" text-anchor="middle" font-size="11.5" font-weight="700" fill="#145f55">${labelledAgainst ? '1 · moving →' : 'Arrow 1 →'}</text>
    <path d="M162 84H98M106 78L96 84L106 90" fill="none" stroke="#9e2a2b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="130" y="102" text-anchor="middle" font-size="11.5" font-weight="700" fill="#9e2a2b">${labelledAgainst ? '2 · friction ←' : 'Arrow 2 ←'}</text>
  </svg>`;
}

function helpRunwaySvg(step) {
  const xStart = 72;
  const tileW = 46;
  const labels = [1, 2, 3, 4, 5].map(t =>
    `<text x="${xStart + (t - 0.5) * tileW}" y="114" text-anchor="middle" font-size="10" font-weight="700" fill="#543620">${t}</text>
     <path d="M${xStart + t * tileW} 88V100" stroke="#855a36" stroke-width="1"/>`
  ).join('');
  const laneA = step >= 0 ? `<circle cx="${xStart + 3.5 * tileW}" cy="58" r="6" fill="#23574f"/><text x="${xStart + 3.5 * tileW}" y="47" text-anchor="middle" font-size="9.5" font-weight="700" fill="#16473e">Smooth · 4</text>` : '';
  const laneB = step >= 1 ? `<rect x="${xStart + 1.5 * tileW - 6}" y="72" width="12" height="12" rx="2" fill="#9e2a2b"/><text x="${xStart + 1.5 * tileW}" y="68" text-anchor="middle" font-size="9.5" font-weight="700" fill="#822223">Woolly · 2</text>` : '';
  const compare = step >= 2 ? `<path d="M${xStart + 1.5 * tileW} 32H${xStart + 3.5 * tileW}" stroke="#6c4516" stroke-width="2" stroke-dasharray="3 3"/><text x="${xStart + 2.5 * tileW}" y="26" text-anchor="middle" font-size="9.5" font-weight="700" fill="#59351e">Compare stops</text>` : '';
  return `<svg class="ss-help-art" role="img" aria-label="Spare star sled worked example showing two runs from the same release mark on a five-tile runway." viewBox="0 0 320 126">
    <rect width="320" height="126" rx="8" fill="#fffdf3" stroke="#caa26b" stroke-width="1.2"/>
    <path d="M12 48L72 90H302V102H12Z" fill="#e6c38d" stroke="#6f4725" stroke-width="1.5"/>
    <circle cx="28" cy="59" r="5" fill="#145f55"/>
    <text x="16" y="20" font-size="9.5" font-weight="700" fill="#145f55">Same mark</text>
    ${starSledArt(36, 52)}
    ${labels}
    ${laneA}
    ${laneB}
    ${compare}
  </svg>`;
}

// Runway geometry for Loft (8 tiles, level run x=80..344, tile width 33).
function loftTileX(tile) {
  return 80 + (tile - 0.5) * 33;
}

function loftRampPoint(mark) {
  return mark === 'low' ? {x: 52, y: 70, angle: 37} : {x: 26, y: 48, angle: 37};
}

function renderLoftRunwaySvg(options) {
  const {mat, mark, windowTile, sled, markers, showArrows, showMarksOnPins} = options;
  const x0 = 80;
  const x1 = 80 + LOFT_TILES * 33;
  const yTrack = 98;
  const wx = loftTileX(windowTile);

  const tileMarks = [];
  for (let t = 1; t <= LOFT_TILES; t++) {
    const tx = loftTileX(t);
    tileMarks.push(
      `<line x1="${x0 + t * 33}" y1="${yTrack}" x2="${x0 + t * 33}" y2="${yTrack + 14}" stroke="#7b5231" stroke-width="1"/>` +
      `<text x="${tx}" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#4f311b">${t}</text>`
    );
  }

  const highActive = mark === 'high';
  const lowActive = mark === 'low';
  const pins = markers.map((entry, idx) => {
    const sameTileBefore = markers.slice(0, idx).filter(m => m.tile === entry.tile).length;
    const px = loftTileX(entry.tile) + (sameTileBefore - 0.5 * Math.min(2, sameTileBefore)) * 10;
    const color = entry.mat === 'board' ? '#9a6431' : entry.mat === 'felt' ? '#145f55' : '#9e2a2b';
    const shape = entry.mat === 'board'
      ? `<rect x="${px - 4}" y="154" width="8" height="8" fill="${color}" stroke="#fff" stroke-width="1"/>`
      : entry.mat === 'felt'
        ? `<circle cx="${px}" cy="158" r="4.5" fill="${color}" stroke="#fff" stroke-width="1"/>`
        : `<path d="M${px} 153L${px + 5} 162H${px - 5}Z" fill="${color}" stroke="#fff" stroke-width="1"/>`;
    const tag = showMarksOnPins ? entry.mark[0].toUpperCase() : '';
    return shape + (tag ? `<text x="${px + 8}" y="162" text-anchor="start" font-size="8" font-weight="700" fill="${color}">${tag}</text>` : '');
  }).join('');

  const sledPos = sled ?? loftRampPoint(mark);
  const arrows = showArrows ? forceArrowsSvg(sledPos.x, sledPos.y, true, true) : '';
  const aria = `Side-on runway with ramp and ${LOFT_TILES} numbered tiles. Window mark on tile ${windowTile}. ${MAT_INFO[mat].name} mat on the track. Release mark at ${mark}.`;

  return `<svg class="ss-stage" role="img" aria-label="${aria}" viewBox="0 0 360 168">
    <rect width="360" height="168" rx="10" fill="#fff9e7"/>
    <g transform="translate(${wx - 16} 14)">
      <text x="16" y="-3" text-anchor="middle" font-size="8.5" font-weight="700" fill="#533120">Window</text>
      <rect x="0" y="0" width="32" height="26" rx="4" fill="#d9eef2" stroke="#533120" stroke-width="2"/>
      <path d="M16 0V26M0 13H32" stroke="#533120" stroke-width="1.6"/>
      <path d="M16 26V84" stroke="#533120" stroke-width="1.5" stroke-dasharray="3 3"/>
    </g>
    <path d="M12 40L80 98H348V112H12Z" fill="#dfba80" stroke="#643e21" stroke-width="1.8" stroke-linejoin="round"/>
    ${matTrackPattern(mat, x0, x1, yTrack)}
    <g>
      <circle cx="26" cy="52" r="${highActive ? 6.5 : 4.5}" fill="${highActive ? '#145f55' : '#fff4d2'}" stroke="#145f55" stroke-width="2"/>
      <text x="16" y="34" font-size="9.5" font-weight="700" fill="#145f55">High</text>
      <rect x="47" y="70" width="${lowActive ? 11 : 8}" height="${lowActive ? 11 : 8}" rx="1.5" transform="rotate(45 52 75)" fill="${lowActive ? '#6f2f63' : '#fff4d2'}" stroke="#6f2f63" stroke-width="2"/>
      <text x="40" y="92" font-size="9.5" font-weight="700" fill="#6f2f63">Low</text>
    </g>
    <line x1="${x0}" y1="139" x2="${x1}" y2="139" stroke="#caa26b" stroke-width="1"/>
    ${tileMarks.join('')}
    ${moonSledArt(sledPos.x, sledPos.y, sledPos.angle ?? 0)}
    ${arrows}
    ${pins}
  </svg>`;
}

// Runway geometry for Brook mill chute (6 tiles, level run x=86..338, tile width 42).
function millTileX(tile) {
  return 86 + (tile - 0.5) * 42;
}

function millRampPoint(mark) {
  return mark === 'middle' ? {x: 56, y: 70, angle: 35} : {x: 28, y: 48, angle: 35};
}

function renderMillChuteSvg(options) {
  const {mat, mark, cratePos, markers, showArrows} = options;
  const x0 = 86;
  const x1 = 86 + MILL_TILES * 42;
  const yTrack = 96;
  const flourEdge = x0 + MILL_MARKER_TILE * 42;

  const tileMarks = [];
  for (let t = 1; t <= MILL_TILES; t++) {
    const tx = millTileX(t);
    tileMarks.push(
      `<line x1="${x0 + t * 42}" y1="${yTrack}" x2="${x0 + t * 42}" y2="${yTrack + 14}" stroke="#7b5231" stroke-width="1"/>` +
      `<text x="${tx}" y="150" text-anchor="middle" font-size="11" font-weight="700" fill="#4f311b">${t}</text>`
    );
  }

  const pins = markers.map((entry, idx) => {
    const offset = (idx % 3 - 1) * 10;
    const px = millTileX(entry.tile) + offset;
    const color = entry.fair ? '#145f55' : '#9e2a2b';
    return `<circle cx="${px}" cy="158" r="4.5" fill="${color}" stroke="#fff" stroke-width="1"/>
      <text x="${px + 7}" y="162" text-anchor="start" font-size="8" font-weight="700" fill="${color}">${entry.mat.toUpperCase()}</text>`;
  }).join('');

  const topActive = mark === 'top';
  const midActive = mark === 'middle';
  const pos = cratePos ?? millRampPoint(mark);
  const arrows = showArrows ? forceArrowsSvg(pos.x, pos.y, true, true) : '';
  const aria = `Mill delivery chute with ${MILL_TILES} tiles and flour marker at tile ${MILL_MARKER_TILE}. Unlabeled Mat ${mat.toUpperCase()} on the floor, crate at ${mark} mark.`;

  return `<svg class="ss-stage" role="img" aria-label="${aria}" viewBox="0 0 360 168">
    <rect width="360" height="168" rx="10" fill="#fff9e7"/>
    <g transform="translate(${flourEdge - 2} 12)">
      <path d="M0 16V84" stroke="#9e2a2b" stroke-width="2.2" stroke-dasharray="4 3"/>
      <rect x="-24" y="0" width="48" height="16" rx="4" fill="#fff2cc" stroke="#9e2a2b" stroke-width="1.5"/>
      <text x="0" y="11" text-anchor="middle" font-size="9" font-weight="700" fill="#9e2a2b">Flour · 3</text>
    </g>
    <path d="M12 40L86 96H344V110H12Z" fill="#dfba80" stroke="#643e21" stroke-width="1.8" stroke-linejoin="round"/>
    ${matTrackPattern(mat, x0, x1, yTrack)}
    <g>
      <circle cx="28" cy="52" r="${topActive ? 6.5 : 4.5}" fill="${topActive ? '#145f55' : '#fff4d2'}" stroke="#145f55" stroke-width="2"/>
      <text x="16" y="34" font-size="9.5" font-weight="700" fill="#145f55">Top</text>
      <rect x="51" y="70" width="${midActive ? 11 : 8}" height="${midActive ? 11 : 8}" rx="1.5" transform="rotate(45 56 75)" fill="${midActive ? '#6f2f63' : '#fff4d2'}" stroke="#6f2f63" stroke-width="2"/>
      <text x="38" y="92" font-size="9.5" font-weight="700" fill="#6f2f63">Mid</text>
    </g>
    <line x1="${x0}" y1="139" x2="${x1}" y2="139" stroke="#caa26b" stroke-width="1"/>
    ${tileMarks.join('')}
    ${crateArt(pos.x, pos.y, pos.angle ?? 0)}
    ${arrows}
    ${pins}
  </svg>`;
}

function animateSlide({host, startPos, baseX, endX, endY, drawFrame, onDone}) {
  if (prefersReducedMotion()) {
    drawFrame({x: endX, y: endY, angle: 0}, true);
    onDone();
    return () => {};
  }
  const duration = 640;
  const started = performance.now();
  let frameId = 0;
  let finished = false;
  function complete() {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frameId);
    drawFrame({x: endX, y: endY, angle: 0}, true);
    onDone();
  }
  function tick(now) {
    if (finished) return;
    if (!host.isConnected) {
      complete();
      return;
    }
    const raw = Math.min(1, Math.max(0, (now - started) / duration));
    if (raw < 0.25) {
      const u = raw / 0.25;
      const x = startPos.x + (baseX - startPos.x) * u;
      const y = startPos.y + (endY - startPos.y) * u;
      const angle = startPos.angle * (1 - u);
      drawFrame({x, y, angle}, true);
    } else {
      const u = (raw - 0.25) / 0.75;
      const eased = 1 - (1 - u) * (1 - u);
      const x = baseX + (endX - baseX) * eased;
      drawFrame({x, y: endY, angle: 0}, true);
    }
    if (raw < 1) frameId = requestAnimationFrame(tick);
    else complete();
  }
  frameId = requestAnimationFrame(tick);
  return complete;
}

function makeReadingBar(parent, current, onChange) {
  const bar = el(parent, 'div', '', 'ss-reading');
  bar.setAttribute('role', 'group');
  bar.setAttribute('aria-label', 'Reading choice');
  el(bar, 'span', 'Words:', 'ss-reading-label');
  const buttons = READING_LEVELS.map(level => {
    const b = btn(bar, READING_LABELS[level], () => onChange(level));
    b.dataset.reading = level;
    b.setAttribute('aria-pressed', String(level === current));
    return b;
  });
  return next => {
    for (const b of buttons) {
      b.setAttribute('aria-pressed', String(b.dataset.reading === next));
    }
  };
}

function makeHelpFold(parent, getCopy, getStep, onNext) {
  const fold = el(parent, 'details', '', 'ss-help');
  fold.dataset.help = '';
  const opener = el(fold, 'summary', 'Check where Pip let go');
  const body = el(fold, 'div', '', 'ss-help-body');
  const intro = el(body, 'p');
  const art = el(body, 'div');
  const line = el(body, 'p', '', 'ss-help-step');
  line.setAttribute('aria-live', 'polite');
  const nextBtn = btn(body, 'Next', () => {
    onNext();
    paint();
  });
  nextBtn.dataset.helpNext = '';

  fold.addEventListener('toggle', () => {
    if (!fold.open) opener.focus({preventScroll: true});
    else paint();
  });

  function paint() {
    const c = getCopy();
    const step = getStep();
    intro.textContent = c.helpIntro;
    art.innerHTML = helpRunwaySvg(step);
    line.textContent = c.helpSteps[step];
    nextBtn.textContent = step === 2 ? 'Next · start over' : 'Next';
  }
  paint();
  return paint;
}

function buildMarkerCard(entry, options = {}) {
  const card = document.createElement('div');
  card.className = 'ss-marker';
  card.dataset.marker = '';
  card.dataset.mat = entry.mat;
  card.dataset.mark = entry.mark;
  card.dataset.tile = String(entry.tile);
  const name = options.mill
    ? `Mat ${entry.mat.toUpperCase()}`
    : MAT_INFO[entry.mat].name;
  const parts = [name];
  if (options.showMark !== false) {
    parts.push(`${entry.mark} mark`);
  }
  parts.push(`tile ${entry.tile}`);
  if (options.mill) {
    if (entry.fair) {
      parts.push('fair test');
      card.classList.add('ss-marker-fair');
    } else {
      const reasons = entry.changed.map(k => MILL_CHANGED_PHRASES[k]).join(', ');
      parts.push(`not a fair comparison (${reasons})`);
      card.classList.add('ss-marker-unfair');
    }
  } else if (options.windowTile && entry.tile === options.windowTile) {
    card.classList.add('ss-marker-hit');
  }
  card.innerHTML = matSwatchSvg(entry.mat);
  const label = document.createElement('span');
  label.textContent = parts.join(' · ');
  card.append(label);
  return card;
}

function matsStatusText(state) {
  const m = state.mats;
  if (m.lastAction === 'init') {
    return 'Pick a prediction or a mat, then let go from the high mark.';
  }
  if (m.lastAction === 'predict') {
    const label = m.prediction === 'unsure' ? 'Not sure' : MAT_INFO[m.prediction].name;
    return `Prediction kept: ${label}. Pick a mat and press Let go from the high mark.`;
  }
  if (m.lastAction === 'use' && m.used) {
    return `Mira will use the ${MAT_INFO[m.used.mat].lower} for this rehearsal.`;
  }
  const latest = m.markers[m.markers.length - 1];
  if (!latest) return 'Pick a mat and press Let go from the high mark.';
  let text = `${MAT_INFO[latest.mat].name} · high mark · stopped on tile ${latest.tile}.`;
  if (allThreeMatsRun(m.markers)) {
    text += ' More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.';
    if (m.prediction === 'rug') {
      text += ' You picked the rough rug. It stopped on tile 2, short of the window.';
    } else if (m.prediction === 'board') {
      text += ' You picked the polished board. It stopped on tile 6, past the window.';
    }
  }
  return text;
}

function pipStatusText(state) {
  const p = state.pip;
  if (p.lastAction === 'init') {
    return 'Pip shows polished board on tile 6 and felt cloth on tile 2. Choose a reply.';
  }
  if (p.lastAction === 'reply') {
    if (p.reply === 'agree') {
      return 'Pip asks: “Shall we check where I let go?”';
    }
    if (p.reply === 'see') {
      return 'Look at Pip’s ramp marks: polished board went from the high mark (tile 6), felt cloth from the low mark (tile 2).';
    }
    if (p.reply === 'unfair') {
      return 'Polished board went from the high mark and felt cloth from the low mark. What did Pip change besides the mat?';
    }
  }
  if (p.lastAction === 'reveal') {
    return 'Polished board went from the high mark (tile 6) and felt cloth went from the low mark (tile 2). What changed besides the mat?';
  }
  if (p.lastAction === 'changed') {
    if (p.changed === 'mark') {
      return 'Two things changed. We can’t tell which one made the difference. Rerun the felt cloth from the high mark.';
    }
    if (p.changed === 'mat') {
      return 'The mat is what we want to test. Check where each sled started on the ramp — what else did Pip change?';
    }
    if (p.changed === 'sled') {
      return 'Pip used the same wooden sled and paper moon both times. Look at where he let go on the ramp.';
    }
  }
  if (p.lastAction === 'run') {
    const latest = p.markers[p.markers.length - 1];
    let text = `${MAT_INFO[latest.mat].name} · high mark · stopped on tile ${latest.tile}.`;
    if (latest.mat === 'felt') {
      text += ' The board still went farther, but 6 and 4. Three times as far came from changing two things.';
    }
    return text;
  }
  return 'Compare Pip’s two runs and rerun the felt cloth from the high mark.';
}

function closeStatusText(state) {
  const c = state.close;
  if (c.lastAction === 'init') {
    return 'Window mark moved to tile 3. Answer the question or test any mat and mark.';
  }
  if (c.lastAction === 'answer') {
    if (c.answer === 'no') {
      return 'No — from the high mark the stops are 6, 4 and 2, so none stops on tile 3. Try the low mark too.';
    }
    if (c.answer === 'yes') {
      return 'Try the mats from the high mark to check: the stops are 6, 4 and 2. Then try the low mark.';
    }
    return 'Not sure yet — test the mats from both marks to see what stops on tile 3.';
  }
  if (c.lastAction === 'use' && c.used) {
    return `Mira keeps ${MAT_INFO[c.used.mat].lower} from the ${c.used.mark} mark for this rehearsal.`;
  }
  const latest = c.markers[c.markers.length - 1];
  if (!latest) return 'Choose a mat and release mark, then press Let go.';
  let text = `${MAT_INFO[latest.mat].name} · ${latest.mark} mark · stopped on tile ${latest.tile}.`;
  if (latest.tile === WINDOW_TILES.close) {
    text += ' That stops the moon right at the window on tile 3.';
  }
  if (latest.twoChanges) {
    text += ' That changed the mat and the mark together.';
  }
  if (feltTriedBothMarks(c.markers)) {
    text += ' Felt cloth can’t stop at 3 from either mark (4 or 2).';
  }
  return text;
}

function readyStatusText(state, copy) {
  const r = state.ready;
  if (r.lastAction === 'init' || r.lastAction === 'step') {
    return copy.readySteps[r.step];
  }
  if (r.lastAction === 'nudge-away') {
    return r.nudgeAway === 'push'
      ? 'Push! Pushing sends the star sled away from Pip’s paw.'
      : 'That arrow points away from Pip’s paw. A pull brings the sled toward Pip. Try again.';
  }
  if (r.lastAction === 'nudge-toward') {
    return r.nudgeToward === 'pull'
      ? 'Pull! Pulling on the string brings the star sled toward Pip.'
      : 'That arrow points toward Pip’s paw. A push sends the sled away. Try again.';
  }
  if (r.lastAction === 'friction') {
    return r.frictionArrow === 'against'
      ? 'Friction! The cloth rubs against the sled. That rubbing works against the way it moves.'
      : 'Arrow 1 points along the way the sled is moving. Friction works against motion. Try the other arrow.';
  }
  return copy.readySteps[r.step];
}

function millStatusText(state, copy) {
  if (state.lastAction === 'init') {
    return 'Turn on the fair-test checks, pick a mat and chute mark, and slide the crate.';
  }
  if (state.lastAction === 'toggle') {
    return isFairMillTest(state.toggles)
      ? 'Fair test ready: same crate, same chute mark, only the mat changes.'
      : `Not a fair comparison yet (${unfairMillReasons(state.toggles).map(k => MILL_CHANGED_PHRASES[k]).join(', ')}).`;
  }
  if (state.lastAction === 'mat') {
    return `Selected Mat ${state.selectedMat.toUpperCase()} at the ${state.selectedMark} mark.`;
  }
  if (state.lastAction === 'mark') {
    return `Chute mark set to ${state.selectedMark} mark for Mat ${state.selectedMat.toUpperCase()}.`;
  }
  if (state.lastAction === 'run') {
    const latest = state.markers[state.markers.length - 1];
    if (!latest) return 'Slide the crate to test a mat.';
    const fairNote = latest.fair
      ? 'fair test.'
      : `not a fair comparison (${latest.changed.map(k => MILL_CHANGED_PHRASES[k]).join(', ')}).`;
    return `Mat ${latest.mat.toUpperCase()} · ${latest.mark} mark · stopped on tile ${latest.tile} · ${fairNote}`;
  }
  if (state.lastAction === 'reason') {
    if (state.reason !== 'before') {
      return copy.millNudge;
    }
    if (state.selectedMat === 'b') {
      return 'Mat B for the miller: from the top mark in a fair test, Mat B stopped the crate on tile 3, before the flour marker.';
    }
    return 'Check the fair test from the top mark: Mat A slid to tile 5, past the flour marker on tile 3. Which mat stopped before the marker?';
  }
  return 'Test Mat A and Mat B from the top mark.';
}

export function mountScenery(root, prefs) {
  root.classList.add('ss-root');
  let state = createSceneryState(prefs);
  const copy = () => COPY[state.reading];

  const intro = el(root, 'p', '', 'ss-lead');
  const syncReading = makeReadingBar(root, state.reading, level => {
    state = setReading(state, level);
    syncReading(state.reading);
    paintTextOnly();
  });

  const nav = el(root, 'div', '', 'wb-row ss-cases');
  nav.setAttribute('role', 'group');
  nav.setAttribute('aria-label', 'Choose a case');
  const caseButtons = {};
  for (const id of CASE_ORDER) {
    const b = btn(nav, CASE_TITLES[id], () => {
      finishActiveSlide();
      state = selectCase(state, id);
      syncCases();
    });
    b.dataset.case = id;
    caseButtons[id] = b;
  }

  let finishSlide = null;
  function finishActiveSlide() {
    if (finishSlide) {
      const done = finishSlide;
      finishSlide = null;
      done();
    }
  }

  // Pane 1: Get ready
  const readyPane = el(root, 'section', '', 'ss-pane');
  readyPane.dataset.pane = 'ready';
  const readyIntro = el(readyPane, 'p', '', 'ss-copy');
  const readyArt = el(readyPane, 'div', '', 'ss-stage-wrap');
  const readyStepText = el(readyPane, 'p', '', 'ss-step-line');
  const readyNext = btn(readyPane, 'Next', () => {
    state = advanceReady(state);
    paintReady();
  }, 'ss-go');
  readyNext.dataset.next = '';
  const readyPracticeIntro = el(readyPane, 'p', '', 'ss-copy');
  const nudgesWrap = el(readyPane, 'div', '', 'ss-nudges');

  const awayBox = el(nudgesWrap, 'fieldset', '', 'ss-card');
  awayBox.dataset.nudge = 'away';
  el(awayBox, 'legend', 'Picture 1 · Moving away');
  el(awayBox, 'div').innerHTML = nudgePictureSvg('away');
  const awayRow = el(awayBox, 'div', '', 'wb-row');
  const awayPush = btn(awayRow, 'Push', () => { state = answerNudge(state, 'away', 'push'); paintReady(); });
  awayPush.dataset.force = 'push';
  const awayPull = btn(awayRow, 'Pull', () => { state = answerNudge(state, 'away', 'pull'); paintReady(); });
  awayPull.dataset.force = 'pull';

  const towardBox = el(nudgesWrap, 'fieldset', '', 'ss-card');
  towardBox.dataset.nudge = 'toward';
  el(towardBox, 'legend', 'Picture 2 · Coming toward Pip');
  el(towardBox, 'div').innerHTML = nudgePictureSvg('toward');
  const towardRow = el(towardBox, 'div', '', 'wb-row');
  const towardPush = btn(towardRow, 'Push', () => { state = answerNudge(state, 'toward', 'push'); paintReady(); });
  towardPush.dataset.force = 'push';
  const towardPull = btn(towardRow, 'Pull', () => { state = answerNudge(state, 'toward', 'pull'); paintReady(); });
  towardPull.dataset.force = 'pull';

  const frictionBox = el(readyPane, 'fieldset', '', 'ss-card');
  el(frictionBox, 'legend', 'Place the friction label');
  const frictionArt = el(frictionBox, 'div');
  const frictionRow = el(frictionBox, 'div', '', 'wb-row');
  const arrowAlong = btn(frictionRow, 'Arrow 1 · along the slide →', () => {
    state = placeFriction(state, 'along');
    paintReady();
  });
  arrowAlong.dataset.arrow = 'along';
  const arrowAgainst = btn(frictionRow, 'Arrow 2 · back against the slide ←', () => {
    state = placeFriction(state, 'against');
    paintReady();
  });
  arrowAgainst.dataset.arrow = 'against';

  const readyStatus = el(readyPane, 'p', '', 'ss-status');
  readyStatus.setAttribute('role', 'status');

  function paintReady() {
    const c = copy();
    const r = state.ready;
    readyIntro.textContent = c.readyIntro;
    readyArt.innerHTML = readyTableSvg(r.step);
    readyStepText.textContent = c.readySteps[r.step];
    readyNext.textContent = r.step < 3 ? 'Next' : 'Start steps again';
    readyPracticeIntro.textContent = c.readyPractice;
    awayPush.setAttribute('aria-pressed', String(r.nudgeAway === 'push'));
    awayPull.setAttribute('aria-pressed', String(r.nudgeAway === 'pull'));
    towardPush.setAttribute('aria-pressed', String(r.nudgeToward === 'push'));
    towardPull.setAttribute('aria-pressed', String(r.nudgeToward === 'pull'));
    frictionArt.innerHTML = frictionQuizSvg(r.frictionArrow);
    arrowAlong.setAttribute('aria-pressed', String(r.frictionArrow === 'along'));
    arrowAgainst.setAttribute('aria-pressed', String(r.frictionArrow === 'against'));
    readyStatus.textContent = readyStatusText(state, c);
  }

  // Helper to build mat picker buttons
  function makeMatButtons(parent, onPick) {
    const group = el(parent, 'div', '', 'wb-row ss-mats');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Choose a runway mat');
    const map = {};
    for (const mat of LOFT_MATS) {
      const b = btn(group, '', () => onPick(mat), 'ss-mat-btn');
      b.dataset.mat = mat;
      b.innerHTML = matSwatchSvg(mat);
      const wrap = document.createElement('span');
      wrap.className = 'ss-mat-text';
      const strong = document.createElement('strong');
      strong.textContent = MAT_INFO[mat].name;
      const small = document.createElement('small');
      small.textContent = MAT_INFO[mat].texture;
      wrap.append(strong, small);
      b.append(wrap);
      map[mat] = b;
    }
    return map;
  }

  // Pane 2: Three mats
  const matsPane = el(root, 'section', '', 'ss-pane');
  matsPane.dataset.pane = 'mats';
  const matsHead = el(matsPane, 'div', '', 'ss-pane-head');
  const matsIntro = el(matsHead, 'p', '', 'ss-copy');
  const matsWindow = el(matsHead, 'span', 'Window mark · tile 4', 'ss-window-badge');
  matsWindow.dataset.window = '';
  matsWindow.dataset.tile = String(WINDOW_TILES.mats);

  const predictBox = el(matsPane, 'fieldset', '', 'ss-card');
  el(predictBox, 'legend', 'Which mat will stop the moon at the window?');
  const predictRow = el(predictBox, 'div', '', 'wb-row');
  const predictButtons = {};
  for (const choice of [...LOFT_MATS, 'unsure']) {
    const label = choice === 'unsure' ? 'Not sure' : MAT_INFO[choice].name;
    const b = btn(predictRow, label, () => {
      state = predictMat(state, choice);
      paintMats();
    });
    b.dataset.predict = choice;
    predictButtons[choice] = b;
  }

  const matsArt = el(matsPane, 'div', '', 'ss-stage-wrap');
  const matsControlNote = el(matsPane, 'p', '', 'ss-note');
  const matsButtons = makeMatButtons(matsPane, mat => {
    finishActiveSlide();
    state = chooseMat(state, 'mats', mat);
    paintMats();
  });
  const matsActionRow = el(matsPane, 'div', '', 'wb-row');
  el(matsActionRow, 'span', 'Release mark · High mark (fixed)', 'ss-pill');
  const matsRelease = btn(matsActionRow, 'Let go from the high mark', () => {
    finishActiveSlide();
    const mat = state.mats.selectedMat;
    const nextState = releaseSled(state, 'mats');
    const latest = nextState.mats.markers[nextState.mats.markers.length - 1];
    finishSlide = animateSlide({
      host: matsPane,
      startPos: loftRampPoint('high'),
      baseX: 80,
      endX: loftTileX(latest.tile),
      endY: 92,
      drawFrame: (pos, arrows) => {
        matsArt.innerHTML = renderLoftRunwaySvg({
          mat,
          mark: 'high',
          windowTile: WINDOW_TILES.mats,
          sled: pos,
          markers: state.mats.markers,
          showArrows: arrows,
          showMarksOnPins: false,
        });
      },
      onDone: () => {
        finishSlide = null;
        state = nextState;
        paintMats(true);
      },
    });
  }, 'ss-go');
  matsRelease.dataset.release = '';

  const matsMarkers = el(matsPane, 'div', '', 'ss-markers');
  const matsFinding = el(matsPane, 'p', '', 'ss-finding');
  matsFinding.hidden = true;
  const matsStatus = el(matsPane, 'p', '', 'ss-status');
  matsStatus.setAttribute('role', 'status');
  const matsUse = btn(matsPane, 'Use the felt cloth for the show', () => {
    state = useSetting(state, 'mats');
    paintMats();
  }, 'ss-use');
  matsUse.dataset.use = '';
  const paintMatsHelp = makeHelpFold(
    matsPane,
    copy,
    () => state.mats.helpStep,
    () => { state = advanceHelp(state, 'mats'); }
  );

  function paintMats(showStoppedSled = false) {
    const c = copy();
    const m = state.mats;
    matsIntro.textContent = c.matsIntro;
    matsControlNote.textContent = c.matsControl;
    for (const [choice, b] of Object.entries(predictButtons)) {
      b.setAttribute('aria-pressed', String(m.prediction === choice));
    }
    for (const [mat, b] of Object.entries(matsButtons)) {
      b.setAttribute('aria-pressed', String(m.selectedMat === mat));
    }
    const last = m.markers[m.markers.length - 1];
    const showLast = (showStoppedSled || (last && last.mat === m.selectedMat));
    matsArt.innerHTML = renderLoftRunwaySvg({
      mat: m.selectedMat,
      mark: 'high',
      windowTile: WINDOW_TILES.mats,
      sled: showLast && last ? {x: loftTileX(last.tile), y: 92, angle: 0} : loftRampPoint('high'),
      markers: m.markers,
      showArrows: Boolean(showLast && last),
      showMarksOnPins: false,
    });
    matsMarkers.replaceChildren(...m.markers.map(entry =>
      buildMarkerCard(entry, {windowTile: WINDOW_TILES.mats})
    ));
    const doneAll = allThreeMatsRun(m.markers);
    matsFinding.hidden = !doneAll;
    if (doneAll) {
      let note = 'More rubbing between sled and mat stopped the moving sled sooner here. The felt cloth stops it at the window.';
      if (m.prediction === 'rug') note += ' You picked the rough rug. It stopped on tile 2, short of the window.';
      else if (m.prediction === 'board') note += ' You picked the polished board. It stopped on tile 6, past the window.';
      matsFinding.textContent = note;
    }
    matsUse.textContent = `Use the ${MAT_INFO[m.selectedMat].lower} for the show`;
    matsUse.setAttribute('aria-pressed', String(Boolean(m.used && m.used.mat === m.selectedMat)));
    matsStatus.textContent = matsStatusText(state);
    paintMatsHelp();
  }

  // Pane 3: Pip's longer run
  const pipPane = el(root, 'section', '', 'ss-pane');
  pipPane.dataset.pane = 'pip';
  const pipHead = el(pipPane, 'div', '', 'ss-pane-head');
  const pipIntro = el(pipHead, 'p', '', 'ss-copy');
  const pipWindow = el(pipHead, 'span', 'Window mark · tile 4', 'ss-window-badge');
  pipWindow.dataset.window = '';
  pipWindow.dataset.tile = String(WINDOW_TILES.pip);
  const pipQuote = el(pipPane, 'p', '', 'ss-quote');

  const pipArt = el(pipPane, 'div', '', 'ss-stage-wrap');
  const pipMarkers = el(pipPane, 'div', '', 'ss-markers');

  const pipReplyBox = el(pipPane, 'fieldset', '', 'ss-card');
  el(pipReplyBox, 'legend', 'Answer Pip');
  const pipReplyRow = el(pipReplyBox, 'div', '', 'wb-row');
  const replyLabels = {
    agree: 'I agree',
    see: 'I need to see where you let go',
    unfair: 'That wasn’t fair',
  };
  const pipReplyButtons = {};
  for (const key of PIP_REPLIES) {
    const b = btn(pipReplyRow, replyLabels[key], () => {
      state = replyToPip(state, key);
      paintPip();
    });
    b.dataset.reply = key;
    pipReplyButtons[key] = b;
  }

  const pipAgreePrompt = el(pipPane, 'div', '', 'ss-card');
  pipAgreePrompt.hidden = true;
  el(pipAgreePrompt, 'p', 'Pip asks: “Shall we check where I let go?”');
  btn(pipAgreePrompt, 'Check where Pip let go', () => {
    state = revealPipMarks(state);
    paintPip();
  });

  const pipRevealBox = el(pipPane, 'fieldset', '', 'ss-card');
  pipRevealBox.hidden = true;
  const pipRevealLegend = el(pipRevealBox, 'legend', 'Which thing did Pip change besides the mat?');
  el(pipRevealBox, 'p', 'Pip let the polished board go from the high mark (tile 6), and the felt cloth from the low mark (tile 2).');
  const pipChangedRow = el(pipRevealBox, 'div', '', 'wb-row');
  const changeLabels = {
    mat: 'the mat',
    mark: 'the release mark',
    sled: 'the sled',
  };
  const pipChangedButtons = {};
  for (const key of PIP_CHANGES) {
    const b = btn(pipChangedRow, changeLabels[key], () => {
      state = pickPipChanged(state, key);
      paintPip();
    });
    b.dataset.changed = key;
    pipChangedButtons[key] = b;
  }

  const pipRerunNote = el(pipPane, 'p', '', 'ss-note');
  const pipMats = makeMatButtons(pipPane, mat => {
    finishActiveSlide();
    state = chooseMat(state, 'pip', mat);
    paintPip();
  });
  const pipActionRow = el(pipPane, 'div', '', 'wb-row');
  el(pipActionRow, 'span', 'Release mark · High mark (same as board)', 'ss-pill');
  const pipRelease = btn(pipActionRow, 'Let go from the high mark', () => {
    finishActiveSlide();
    const mat = state.pip.selectedMat;
    const nextState = releaseSled(state, 'pip');
    const latest = nextState.pip.markers[nextState.pip.markers.length - 1];
    finishSlide = animateSlide({
      host: pipPane,
      startPos: loftRampPoint('high'),
      baseX: 80,
      endX: loftTileX(latest.tile),
      endY: 92,
      drawFrame: (pos, arrows) => {
        pipArt.innerHTML = renderLoftRunwaySvg({
          mat,
          mark: 'high',
          windowTile: WINDOW_TILES.pip,
          sled: pos,
          markers: state.pip.markers,
          showArrows: arrows,
          showMarksOnPins: state.pip.revealed,
        });
      },
      onDone: () => {
        finishSlide = null;
        state = nextState;
        paintPip(true);
      },
    });
  }, 'ss-go');
  pipRelease.dataset.release = '';

  const pipStatus = el(pipPane, 'p', '', 'ss-status');
  pipStatus.setAttribute('role', 'status');
  const paintPipHelp = makeHelpFold(
    pipPane,
    copy,
    () => state.pip.helpStep,
    () => { state = advanceHelp(state, 'pip'); }
  );

  function paintPip(showStoppedSled = false) {
    const c = copy();
    const p = state.pip;
    pipIntro.textContent = c.pipIntro;
    pipQuote.textContent = c.pipQuote;
    pipRevealLegend.textContent = c.pipAskChanged;
    pipRerunNote.textContent = c.pipRerun;
    for (const [key, b] of Object.entries(pipReplyButtons)) {
      b.setAttribute('aria-pressed', String(p.reply === key));
    }
    pipAgreePrompt.hidden = !(p.reply === 'agree' && !p.revealed);
    pipRevealBox.hidden = !p.revealed;
    for (const [key, b] of Object.entries(pipChangedButtons)) {
      b.setAttribute('aria-pressed', String(p.changed === key));
    }
    for (const [mat, b] of Object.entries(pipMats)) {
      b.setAttribute('aria-pressed', String(p.selectedMat === mat));
    }
    const playerRuns = p.markers.filter(entry => !entry.supplied);
    const last = playerRuns[playerRuns.length - 1];
    const showLast = showStoppedSled || (last && last.mat === p.selectedMat);
    pipArt.innerHTML = renderLoftRunwaySvg({
      mat: p.selectedMat,
      mark: 'high',
      windowTile: WINDOW_TILES.pip,
      sled: showLast && last ? {x: loftTileX(last.tile), y: 92, angle: 0} : loftRampPoint('high'),
      markers: p.markers,
      showArrows: Boolean(showLast && last),
      showMarksOnPins: p.revealed,
    });
    pipMarkers.replaceChildren(...p.markers.map(entry =>
      buildMarkerCard(entry, {
        windowTile: WINDOW_TILES.pip,
        showMark: !entry.supplied || p.revealed,
      })
    ));
    pipStatus.textContent = pipStatusText(state);
    paintPipHelp();
  }

  // Pane 4: A close entrance
  const closePane = el(root, 'section', '', 'ss-pane');
  closePane.dataset.pane = 'close';
  const closeHead = el(closePane, 'div', '', 'ss-pane-head');
  const closeIntro = el(closeHead, 'p', '', 'ss-copy');
  const closeWindow = el(closeHead, 'span', 'Window mark · tile 3', 'ss-window-badge');
  closeWindow.dataset.window = '';
  closeWindow.dataset.tile = String(WINDOW_TILES.close);

  const closeAskBox = el(closePane, 'fieldset', '', 'ss-card');
  const closeAskLegend = el(closeAskBox, 'legend', 'Can any mat stop at tile 3 from the high mark?');
  const closeAskRow = el(closeAskBox, 'div', '', 'wb-row');
  const answerLabels = {yes: 'Yes', no: 'No', unsure: 'Not sure'};
  const closeAnswerButtons = {};
  for (const key of ['yes', 'no', 'unsure']) {
    const b = btn(closeAskRow, answerLabels[key], () => {
      state = answerCloseQuestion(state, key);
      paintClose();
    });
    b.dataset.answer = key;
    closeAnswerButtons[key] = b;
  }

  const closeArt = el(closePane, 'div', '', 'ss-stage-wrap');
  const closeControlNote = el(closePane, 'p', '', 'ss-note');
  const closeMats = makeMatButtons(closePane, mat => {
    finishActiveSlide();
    state = chooseMat(state, 'close', mat);
    paintClose();
  });

  const closeMarkRow = el(closePane, 'div', '', 'wb-row');
  closeMarkRow.setAttribute('role', 'group');
  closeMarkRow.setAttribute('aria-label', 'Choose a release mark');
  const closeMarkButtons = {};
  for (const mark of ['high', 'low']) {
    const b = btn(closeMarkRow, MARK_LABELS[mark], () => {
      finishActiveSlide();
      state = chooseMark(state, mark);
      paintClose();
    });
    b.dataset.mark = mark;
    closeMarkButtons[mark] = b;
  }

  const closeRelease = btn(closeMarkRow, 'Let go', () => {
    finishActiveSlide();
    const mat = state.close.selectedMat;
    const mark = state.close.selectedMark;
    const nextState = releaseSled(state, 'close');
    const latest = nextState.close.markers[nextState.close.markers.length - 1];
    finishSlide = animateSlide({
      host: closePane,
      startPos: loftRampPoint(mark),
      baseX: 80,
      endX: loftTileX(latest.tile),
      endY: 92,
      drawFrame: (pos, arrows) => {
        closeArt.innerHTML = renderLoftRunwaySvg({
          mat,
          mark,
          windowTile: WINDOW_TILES.close,
          sled: pos,
          markers: state.close.markers,
          showArrows: arrows,
          showMarksOnPins: true,
        });
      },
      onDone: () => {
        finishSlide = null;
        state = nextState;
        paintClose(true);
      },
    });
  }, 'ss-go');
  closeRelease.dataset.release = '';

  const closeMarkers = el(closePane, 'div', '', 'ss-markers');
  const closeStatus = el(closePane, 'p', '', 'ss-status');
  closeStatus.setAttribute('role', 'status');
  const closeUse = btn(closePane, 'Keep this setting for the rehearsal', () => {
    state = useSetting(state, 'close');
    paintClose();
  }, 'ss-use');
  closeUse.dataset.use = '';
  const paintCloseHelp = makeHelpFold(
    closePane,
    copy,
    () => state.close.helpStep,
    () => { state = advanceHelp(state, 'close'); }
  );

  function paintClose(showStoppedSled = false) {
    const c = copy();
    const cl = state.close;
    closeIntro.textContent = c.closeIntro;
    closeAskLegend.textContent = c.closeAsk;
    closeControlNote.textContent = c.closeControl;
    for (const [key, b] of Object.entries(closeAnswerButtons)) {
      b.setAttribute('aria-pressed', String(cl.answer === key));
    }
    for (const [mat, b] of Object.entries(closeMats)) {
      b.setAttribute('aria-pressed', String(cl.selectedMat === mat));
    }
    for (const [mark, b] of Object.entries(closeMarkButtons)) {
      b.setAttribute('aria-pressed', String(cl.selectedMark === mark));
    }
    const last = cl.markers[cl.markers.length - 1];
    const showLast = showStoppedSled || (last && last.mat === cl.selectedMat && last.mark === cl.selectedMark);
    closeArt.innerHTML = renderLoftRunwaySvg({
      mat: cl.selectedMat,
      mark: cl.selectedMark,
      windowTile: WINDOW_TILES.close,
      sled: showLast && last ? {x: loftTileX(last.tile), y: 92, angle: 0} : loftRampPoint(cl.selectedMark),
      markers: cl.markers,
      showArrows: Boolean(showLast && last),
      showMarksOnPins: true,
    });
    closeMarkers.replaceChildren(...cl.markers.map(entry =>
      buildMarkerCard(entry, {windowTile: WINDOW_TILES.close})
    ));
    closeUse.textContent = `Keep ${MAT_INFO[cl.selectedMat].lower} (${cl.selectedMark} mark) for the rehearsal`;
    closeUse.setAttribute('aria-pressed', String(Boolean(
      cl.used && cl.used.mat === cl.selectedMat && cl.used.mark === cl.selectedMark
    )));
    closeStatus.textContent = closeStatusText(state);
    paintCloseHelp();
  }

  const modelNote = el(root, 'p', '', 'ss-model-note');

  const panes = {
    ready: readyPane,
    mats: matsPane,
    pip: pipPane,
    close: closePane,
  };

  function syncCases() {
    for (const id of CASE_ORDER) {
      const active = state.activeCase === id;
      caseButtons[id].setAttribute('aria-pressed', String(active));
      panes[id].hidden = !active;
    }
  }

  function paintTextOnly() {
    const c = copy();
    intro.textContent = c.intro;
    modelNote.textContent = c.modelNote;
    readyIntro.textContent = c.readyIntro;
    readyStepText.textContent = c.readySteps[state.ready.step];
    readyPracticeIntro.textContent = c.readyPractice;
    if (state.ready.lastAction === 'init' || state.ready.lastAction === 'step') {
      readyStatus.textContent = readyStatusText(state, c);
    }
    matsIntro.textContent = c.matsIntro;
    matsControlNote.textContent = c.matsControl;
    pipIntro.textContent = c.pipIntro;
    pipQuote.textContent = c.pipQuote;
    pipRevealLegend.textContent = c.pipAskChanged;
    pipRerunNote.textContent = c.pipRerun;
    closeIntro.textContent = c.closeIntro;
    closeAskLegend.textContent = c.closeAsk;
    closeControlNote.textContent = c.closeControl;
    paintMatsHelp();
    paintPipHelp();
    paintCloseHelp();
  }

  intro.textContent = copy().intro;
  modelNote.textContent = copy().modelNote;
  paintReady();
  paintMats();
  paintPip();
  paintClose();
  syncCases();
}

export function mountCrate(root, prefs) {
  root.classList.add('ss-root', 'ss-mill');
  let state = createCrateState(prefs);
  const copy = () => COPY[state.reading];

  let finishSlide = null;
  function finishActiveSlide() {
    if (finishSlide) {
      const done = finishSlide;
      finishSlide = null;
      done();
    }
  }

  const head = el(root, 'div', '', 'ss-pane-head');
  const intro = el(head, 'p', '', 'ss-copy');
  const flourMark = el(head, 'span', 'Flour marker · tile 3', 'ss-window-badge');
  flourMark.dataset.window = '';
  flourMark.dataset.tile = String(MILL_MARKER_TILE);

  const syncReading = makeReadingBar(root, state.reading, level => {
    state = setCrateReading(state, level);
    syncReading(state.reading);
    paintTextOnly();
  });

  const setupBox = el(root, 'fieldset', '', 'ss-card');
  const setupLegend = el(setupBox, 'legend', 'Set up a fair test');
  const setupRow = el(setupBox, 'div', '', 'wb-row');
  const toggleButtons = {};
  for (const key of MILL_TOGGLES) {
    const b = btn(setupRow, MILL_TOGGLE_LABELS[key], () => {
      state = toggleCrateCheck(state, key);
      paint();
    }, 'ss-toggle');
    b.dataset.toggle = key;
    toggleButtons[key] = b;
  }
  const setupNote = el(setupBox, 'p', '', 'ss-note');

  const art = el(root, 'div', '', 'ss-stage-wrap');

  const matRow = el(root, 'div', '', 'wb-row');
  matRow.setAttribute('role', 'group');
  matRow.setAttribute('aria-label', 'Choose an unlabeled mat');
  const matButtons = {};
  for (const mat of MILL_MATS) {
    const b = btn(matRow, `Mat ${mat.toUpperCase()}`, () => {
      finishActiveSlide();
      state = chooseCrateMat(state, mat);
      paint();
    });
    b.dataset.mat = mat;
    matButtons[mat] = b;
  }

  const markRow = el(root, 'div', '', 'wb-row');
  markRow.setAttribute('role', 'group');
  markRow.setAttribute('aria-label', 'Choose a chute mark');
  const markButtons = {};
  for (const mark of MILL_MARKS) {
    const b = btn(markRow, MARK_LABELS[mark], () => {
      finishActiveSlide();
      state = chooseCrateMark(state, mark);
      paint();
    });
    b.dataset.mark = mark;
    markButtons[mark] = b;
  }

  const releaseBtn = btn(markRow, 'Slide the crate', () => {
    finishActiveSlide();
    const mat = state.selectedMat;
    const mark = state.selectedMark;
    const nextState = releaseCrate(state);
    const latest = nextState.markers[nextState.markers.length - 1];
    finishSlide = animateSlide({
      host: root,
      startPos: millRampPoint(mark),
      baseX: 86,
      endX: millTileX(latest.tile),
      endY: 88,
      drawFrame: (pos, arrows) => {
        art.innerHTML = renderMillChuteSvg({
          mat,
          mark,
          cratePos: pos,
          markers: state.markers,
          showArrows: arrows,
        });
      },
      onDone: () => {
        finishSlide = null;
        state = nextState;
        paint(true);
      },
    });
  }, 'ss-go');
  releaseBtn.dataset.release = '';

  const markersWrap = el(root, 'div', '', 'ss-markers');

  const reasonBox = el(root, 'fieldset', '', 'ss-card');
  const reasonLegend = el(reasonBox, 'legend', 'Pick a mat for the miller from the top mark and give one reason');
  const pickedMatLine = el(reasonBox, 'p', '', 'ss-note');
  const reasonRow = el(reasonBox, 'div', '', 'wb-row');
  const reasonButtons = {};
  for (const reason of MILL_REASONS) {
    const b = btn(reasonRow, MILL_REASON_LABELS[reason], () => {
      state = chooseCrateReason(state, reason);
      paint();
    });
    b.dataset.reason = reason;
    reasonButtons[reason] = b;
  }

  const status = el(root, 'p', '', 'ss-status');
  status.setAttribute('role', 'status');
  const modelNote = el(root, 'p', '', 'ss-model-note');

  function paintTextOnly() {
    const c = copy();
    intro.textContent = c.millIntro;
    setupLegend.textContent = c.millSetup;
    reasonLegend.textContent = c.millPick;
    modelNote.textContent = c.millModelNote;
    if (state.lastAction === 'reason' && state.reason !== 'before') {
      status.textContent = millStatusText(state, c);
    }
  }

  function paint(showStoppedCrate = false) {
    const c = copy();
    intro.textContent = c.millIntro;
    setupLegend.textContent = c.millSetup;
    reasonLegend.textContent = c.millPick;
    modelNote.textContent = c.millModelNote;

    for (const key of MILL_TOGGLES) {
      const on = state.toggles[key];
      toggleButtons[key].setAttribute('aria-pressed', String(on));
      toggleButtons[key].textContent = `${on ? '✓' : '○'} ${MILL_TOGGLE_LABELS[key]}`;
    }
    setupNote.textContent = isFairMillTest(state.toggles)
      ? 'Fair test: all three checks are on.'
      : `Not a fair comparison until all three are on (${unfairMillReasons(state.toggles).map(k => MILL_CHANGED_PHRASES[k]).join(', ')}).`;

    for (const mat of MILL_MATS) {
      matButtons[mat].setAttribute('aria-pressed', String(state.selectedMat === mat));
    }
    for (const mark of MILL_MARKS) {
      markButtons[mark].setAttribute('aria-pressed', String(state.selectedMark === mark));
    }

    const last = state.markers[state.markers.length - 1];
    const showLast = showStoppedCrate || (last && last.mat === state.selectedMat && last.mark === state.selectedMark);
    art.innerHTML = renderMillChuteSvg({
      mat: state.selectedMat,
      mark: state.selectedMark,
      cratePos: showLast && last ? {x: millTileX(last.tile), y: 88, angle: 0} : millRampPoint(state.selectedMark),
      markers: state.markers,
      showArrows: Boolean(showLast && last),
    });

    markersWrap.replaceChildren(...state.markers.map(entry =>
      buildMarkerCard(entry, {mill: true})
    ));

    pickedMatLine.textContent = `Current mat choice: Mat ${state.selectedMat.toUpperCase()} (from the top mark).`;
    for (const reason of MILL_REASONS) {
      reasonButtons[reason].setAttribute('aria-pressed', String(state.reason === reason));
    }
    status.textContent = millStatusText(state, c);
  }

  paint();
}
