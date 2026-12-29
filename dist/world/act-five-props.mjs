// Each little experiment lives only as long as its open project. All artwork,
// labels and captions below are local constants, with no input from the farm.
const ink = '#4b3441';
const paper = '#ffefc7';
const gold = '#ffbf52';
const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
const at = (x, y, drawing, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${drawing}</g>`;
const star = '<path fill="#fff1a5" stroke="none" d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7"/>';
const sky = `<rect width="360" height="180" fill="#34385f"/>${repeat(18, i =>
  at(12 + (i * 97) % 337, 10 + (i * 43) % 83, star, i % 3 ? .5 : 1))}`;
const barn = `<path fill="#cd6450" d="M-32 0V-36L0 -62L32 -36V0Z"/>
  <path fill="#784855" d="M-41 -33L-18 -62L0 -70L18 -62L41 -33L33 -30L12 -55L0 -60L-13 -55L-34 -30Z"/>
  <path fill="#7b4444" d="M-14 0V-30H14V0Z"/><path stroke="${paper}" d="M-13 -28L13 -2M13 -28L-13 -2"/>
  <circle cy="-45" r="5" fill="${gold}"/>`;
const reeds = `<path fill="#90ad54" d="M0 0Q-12 -20 -11 -33Q0 -22 0 0Q1 -20 11 -30Q11 -16 0 0"/>
  <path d="M0 0V-43"/><rect x="-4" y="-54" width="8" height="19" rx="4" fill="#ac5c39"/>`;

function garden(page = 0) {
  const visitors = [0, 2, 1, 3, 0, 1, 2];
  const flower = open => `
    <path fill="#b58250" d="M-19 0V-58L-13 -62V0Z"/>
    <path fill="#e98357" d="M-20 -54L-37 -58L-32 -49L-37 -43L-20 -45Z"/>
    <path fill="#91c96e" d="M0 0Q-2 -21 -11 -25Q7 -25 0 0Q2 -28 17 -31Q18 -15 0 0"/>
    <path d="M0 0Q0 -33 5 -42" fill="none"/>
    ${open ? '<path fill="#fffbe1" d="M3 -37Q7 -56 -13 -64Q-7 -69 0 -64Q9 -78 16 -65Q25 -68 26 -62Q11 -55 8 -37Z"/><path fill="#ffca63" d="M-2 -61Q9 -69 17 -61Q7 -53 -2 -61Z"/>'
      : '<path fill="#f5edd1" d="M4 -38Q-5 -48 4 -63Q18 -49 4 -38Z"/>'}`;
  const moth = `<path fill="#ffe6a6" d="M0 -3Q-22 -22 -19 -3L-11 0Q-13 15 0 5Q13 15 11 0L19 -3Q22 -22 0 -3Z"/>
    <path fill="none" d="M-5 -13Q0 -10 0 7M5 -13Q0 -10 0 -5"/>`;
  return {
    prompt: 'Turn the lantern cards. Which nights did the flowers have company?',
    actions: [
      ['next', 'Next card', () => { page = (page + 1) % 21; }],
      ['back', 'Back a card', () => { page = (page + 20) % 21; }],
      ['night', 'Next night', () => { page = (page + (page % 3 === 2 ? 3 : 2 - page % 3)) % 21; }],
    ],
    draw() {
      const phase = page % 3;
      const i = Math.floor(page / 3);
      const count = phase === 2 ? visitors[i] : phase === 1 && visitors[i] ? 1 : 0;
      const time = ['Day', 'Dusk', 'Night'][phase];
      const detail = !phase ? 'Three flags mark three closed flowers.'
        : `The flowers are open. We saw ${count} ${count === 1 ? 'moth' : 'moths'}.`;
      return [`${time} ${i + 1} of 7. ${detail}`, `
        ${phase === 2 ? sky : `<rect width="360" height="180" fill="${phase ? '#ee9582' : '#8ed4d8'}"/>
          <circle cx="310" cy="${phase ? 79 : 30}" r="22" fill="#ffed9b" stroke="none"/>`}
        <path fill="${phase === 2 ? '#244453' : '#46856c'}" d="M-6 85Q9 49 46 73Q69 42 107 77Q141 46 180 74Q223 42 248 73Q280 49 326 76Q354 57 366 78V180H-6Z"/>
        <path fill="#607952" d="M-5 148Q80 133 168 148T365 147V185H-5Z"/>
        <path d="M17 103C4 71 58 72 43 103" fill="none" stroke="${gold}"/>
        <rect x="15" y="100" width="31" height="43" rx="7" fill="#a64d38"/>
        <rect x="20" y="107" width="21" height="27" rx="5" fill="${phase ? '#ffb066' : '#764a49'}"/>
        ${repeat(3, n => at(103 + 98 * n, 152, flower(phase)))}
        ${repeat(count, n => at(113 + 92 * n, n === 1 ? 36 : 54, moth))}
      `];
    },
  };
}

function gazette() {
  let lead = 0;
  let orchard = false;
  const titles = ['Storm hits the barn', 'Bramble Was Right', 'Reeds spread'];
  return {
    prompt: 'Lay out the front page. Which picture goes with the headline?',
    actions: [
      ['headline', 'Swap headline', () => { lead = (lead + 1) % titles.length; }],
      ['picture', 'Swap picture', () => { orchard = !orchard; }],
    ],
    draw(cover = false) {
      const opinion = lead === 1;
      const report = lead === 2 ? 'The orchard keeper saw reeds past the post this week.'
        : 'Pip saw the barn roof come loose in the storm.';
      return [`${opinion ? 'Opinion' : 'News'} · ${titles[lead]}. ${opinion ? 'Bramble thinks the reeds should stay.' : report} Picture of the ${orchard ? 'reeds' : 'barn'}.`, `
        <rect width="360" height="180" fill="#37675d"/>
        <path d="M17 8H345L340 170L17 174Z" fill="${paper}"/>
        <path d="M28 45H329M28 50H329" stroke-width="2"/>
        ${cover ? '<path d="M49 28H306M174 76H311M174 94H297" stroke="#705452" stroke-width="8"/>' : `
        <g fill="${ink}" stroke="none" font-family="Georgia,serif" font-weight="bold" text-anchor="middle">
          <text x="180" y="37" font-size="27">Willowbank Gazette</text>
          <text x="245" y="80" fill="#9c3c28" font-size="19">${opinion ? 'OPINION' : 'NEWS'}</text>
          <text x="243" y="106" font-size="${lead === 0 ? 16 : 20}">${opinion ? 'Bramble' : titles[lead]}</text>
          ${opinion ? '<text x="243" y="129" font-size="20">Was Right</text>' : ''}
        </g>`}
        <path d="M30 65H149V154H30Z" fill="#aadce0"/>
        <path d="M31 133Q60 120 148 133V152H31Z" fill="${orchard ? '#6ca8b1' : '#9db470'}" stroke="none"/>
        ${orchard ? repeat(4, i => at(49 + 26 * i, 136, reeds, 1 + .15 * (i % 2))) : at(89, 139, barn, .93)}
        <path d="${opinion ? '' : 'M169 122H324M169 134H324'}M169 146H275" stroke="#ae8860" stroke-width="5"/>
      `];
    },
  };
}

function skyNight() {
  const shapes = ['crescent', 'half', 'full', 'too cloudy to see'];
  const pictures = [0, 1];
  const moon = shape => shape === 3
    ? '<path d="M-23 15Q-38 0 -20 -7Q-8 -32 9 -14Q24 -15 23 0Q39 13 19 15Z" fill="#a4bad0"/>'
    : `<circle r="26" fill="#544966"/>
    <path fill="#ffeda0" d="M0 -26A26 26 0 0 1 0 26${['Q35 0 0 -26', 'Z', 'A26 26 0 0 1 0 -26'][shape]}"/>`;
  return {
    prompt: 'Try two Moon sketches beside Hollis’s telescope. What if clouds got in the way?',
    actions: [
      ['sketch', 'First sketch', () => { pictures[0] = (pictures[0] + 1) % shapes.length; }],
      ['later', 'Later sketch', () => { pictures[1] = (pictures[1] + 1) % shapes.length; }],
    ],
    draw() {
      return [`First sketch, ${shapes[pictures[0]]}. Another night, ${shapes[pictures[1]]}. The little heron is on the lens cap.`, `
        ${sky}
        <path d="M-5 152L103 117L365 150V184H-5Z" fill="#af6550"/>
        <path d="M26 157L72 91L109 155M72 95L64 162" fill="none" stroke-width="9" stroke="#cc9253"/>
        <g transform="translate(68 79) rotate(-27)">
          <path d="M-64 -8H-37V8H-64Z" fill="#d0a348"/>
          <rect x="-42" y="-13" width="74" height="26" rx="4" fill="#88bdc0"/>
          <rect x="6" y="-17" width="63" height="34" rx="5" fill="${gold}"/>
          <path d="M19 -15V15M55 -15V15" stroke="#a95938" stroke-width="6"/>
          <rect x="64" y="-23" width="12" height="46" rx="4" fill="#88bdc0"/>
        </g>
        <circle cx="134" cy="139" r="23" fill="#50a0a3"/>
        <path d="M120 146Q129 132 136 141Q128 116 145 128L151 132L140 132Q150 154 120 146Z" fill="#fff1d6" stroke-width="2"/>
        <path d="M167 40Q207 29 253 43Q297 29 342 40V146Q300 134 253 151Q211 134 167 146Z" fill="${paper}"/>
        <path d="M253 44V150" stroke="#b97750"/>
        ${repeat(2, n => at(211 + 86 * n, 86, moon(pictures[n])))}
        <path d="M190 126H232M276 126H318" stroke="#b97750" stroke-width="4"/>
      `];
    },
  };
}

function show() {
  let packed = false;
  let heron = false;
  const hat = `<path fill="${gold}" d="M-24 0Q-26 -5 -14 -6L-10 -19Q-3 -24 9 -20L14 -6Q28 -6 24 0Q0 8 -24 0Z"/>`;
  const box = `<rect x="78" y="98" width="204" height="43" rx="6" fill="#a65738"/>
    <path d="M83 119H277M105 99V139M254 99V139" stroke="#e59952" stroke-width="6"/>
    <rect x="165" y="99" width="30" height="20" rx="4" fill="${gold}"/>`;
  return {
    prompt: 'Can Pip and the heron fit their whole show into one boat box?',
    actions: [
      ['pack', () => packed ? 'Unpack' : 'Pack the show', () => { packed = !packed; }],
      ['hat', 'Pass the hat', () => { packed = false; heron = !heron; }],
    ],
    draw() {
      const who = heron ? 'the heron' : 'Pip';
      return [packed ? `One box for Vadoalto. Open it to see who has the hat.`
        : `The box opens into a stage. The hat is on ${who}.`, `
        <rect width="360" height="180" fill="#ffc383"/>
        <circle cx="302" cy="45" r="25" fill="#fff1bd" stroke="none"/>
        <path d="M-3 95Q55 55 137 90Q298 54 366 94V180H-3Z" fill="#528576"/>
        <path d="M-3 112Q120 121 271 109T365 110V183H-3Z" fill="#4b99a1"/>
        ${packed ? `
          <path d="M78 97Q83 71 107 71H257Q276 72 282 97Z" fill="#c7834c"/>
          ${box}
          <path d="M20 123Q164 145 340 123L303 155Q184 176 53 155Z" fill="#8d4a42"/>
          <path d="M29 123Q166 144 332 123" fill="none" stroke="${gold}" stroke-width="7"/>
          <path d="M18 159H55M306 161H341M69 172H140" stroke="#aeebe0" fill="none"/>
        ` : `
          <rect x="65" y="9" width="228" height="110" rx="6" fill="#53456a"/>
          <path fill="#c43f4a" d="M66 10H109Q108 54 84 67L104 113H66ZM294 10H251Q252 54 276 67L256 113H294Z"/>
          ${at(178, 37, star)}${at(198, 55, star, .7)}
          <path d="M137 78V104M219 78V104" stroke-width="7" stroke="#deb35d"/>
          <path fill="#e5793a" d="M110 73L108 41L129 53H145L162 41L164 73L136 92Z"/>
          <path fill="#fff3ca" d="M111 72Q130 66 137 79Q147 67 163 72L136 92Z" stroke="none"/>
          <path d="M123 66H125M149 66H151M134 81H138" stroke-width="5"/>
          <path fill="#edf4e4" d="M246 75Q218 65 215 79Q222 65 222 59Q220 44 205 49L196 61L209 60Q191 100 246 75Z"/>
          <path fill="${gold}" d="M202 54L178 63H202Z"/><circle cx="210" cy="55" r="1"/>
          ${at(heron ? 213 : 135, 49, hat)}
          ${box}
        `}
      `];
    },
  };
}

function courier() {
  let open = false;
  let spring = false;
  const goat = `<path d="M-6 -12Q-9 -21 -17 -24M4 -12L12 -24" stroke-width="5" fill="none"/>
    <path d="M-5 11L0 23L7 11M-11 -11Q-36 -20 -29 -10L-16 -2L-8 14H8L16 -2L29 -10Q36 -20 11 -11Z" fill="#faf2d5"/>
    <path d="M-7 -4H-6M6 -4H7M-2 6H2" stroke-width="4"/>`;
  return {
    prompt: 'Unfold the map Bramble’s grandmother drew. Where could a letter get stuck?',
    actions: [
      ['unfold', () => open ? 'Fold the map' : 'Unfold the map', () => { open = !open; }],
      ['spring', () => spring ? 'Dry season' : 'Try spring', () => { open = true; spring = !spring; }],
    ],
    draw() {
      const warning = spring ? 'In spring the brook might flood the path. The long road stays high.'
        : 'The dotted path follows the brook past a goat and over the hill to Les Saules.';
      return [open ? warning : 'A letter to Léon takes three days on the long road. It waits for the mailbag at every village.', `
        <rect width="360" height="180" fill="#6c5050"/>
        <path d="M17 15L119 7L229 16L341 7V162L229 172L119 162L17 172Z" fill="#fbe4ab"/>
        <path d="M119 7L229 16V172L119 162Z" fill="#eac68d" stroke="#c59867"/>
        <path d="M44 112L86 44L138 67L183 30L242 44L310 99" stroke="#975346" stroke-width="6" fill="none"/>
        ${open ? `
          <path d="M174 125Q228 28 272 107L307 134Z" fill="#97af6b"/>
          <path d="M23 151Q146 157 225 119T338 144" fill="none" stroke="#5895b1" stroke-width="${spring ? 44 : 13}"/>
          <path d="M54 121Q111 143 187 104Q245 71 305 108" fill="none" stroke-dasharray="4 10" stroke-width="7" stroke="#452d43"/>
          ${at(142, 98, goat)}
          ${spring ? '<path d="M91 116Q109 124 136 113T184 103M101 137L165 130" stroke="#f7f4da" fill="none" stroke-width="5"/>' : ''}
        ` : `
          <rect x="126" y="85" width="97" height="62" rx="5" fill="#fff1cb"/>
          <path d="M127 87L174 120L221 87" fill="none"/><circle cx="174" cy="120" r="10" fill="#b54a38"/>
        `}
        ${at(49, 124, barn, .72)}${at(309, 118, barn, .72)}
      `];
    },
  };
}

function sponge() {
  let week = 0;
  const counts = [0, 0];
  const frog = `<path fill="#accc51" d="M-15 -14C-17 -28 -4 -27 0 -19C6 -27 18 -28 15 -14Q26 -5 16 0H-16Q-26 -5 -15 -14Z"/>
    <path d="M-10 -18V-17M10 -18V-17M-8 -9Q0 -4 8 -9" fill="none"/>`;
  return {
    prompt: 'Tally the frogs you spot. Check the reeds again a week later.',
    actions: [
      ['visit', () => week ? 'First visit' : 'Next week', () => { week = 1 - week; }],
      ['frog', 'Mark a frog', () => { counts[week] = Math.min(9, counts[week] + 1); }],
      ['undo', 'Take one off', () => { counts[week] = Math.max(0, counts[week] - 1); }],
    ],
    draw(cover = false) {
      const stems = week ? 5 : 3;
      return [`Visit ${week + 1}. ${stems} reed heads. The water reaches the ${week ? 'second' : 'first'} mark. Each mark is 10 cm. Frog tally for each visit, ${counts[0]} and ${counts[1]}.${counts[week] === 9 ? " This row is full." : ""}`, `
        <rect width="360" height="180" fill="#f3d79d"/>
        <path d="M-5 65Q43 25 100 60Q214 12 365 62V185H-5Z" fill="#65935d"/>
        <path d="M283 25L295 15L307 25V163H283Z" fill="#e2ae60"/>
        ${repeat(5, i => `<path d="M285 ${53 + i * 22}h14" stroke-width="5"/>`)}
        <path d="M-5 ${141 - week * 22}H365V184H-5Z" fill="#549eb2"/>
        ${repeat(stems, n => at(21 + 30 * n, 146 - week * 22, reeds, 1.3 + .3 * (n % 2)))}
        ${repeat(week ? 3 : 1, n => at(168 + n * 48, 140 - week * 22, frog))}
        <path d="M148 151H189M312 153H345M201 166H240" stroke="#bde4d1" stroke-width="4"/>
        ${cover ? '' : `<rect x="150" y="9" width="121" height="51" rx="6" fill="${paper}"/>
        <path d="M211 10V58" stroke-width="2"/>
        ${repeat(2, i => `<text x="${181 + 60 * i}" y="43" text-anchor="middle" font-size="24" font-weight="bold" fill="${ink}" stroke="none">${counts[i]}</text>`)}
        <path d="M${163 + 60 * week} 51h35" stroke="#af4e32" stroke-width="5"/>`}
      `];
    },
  };
}

const make = {
  'night-garden': garden, gazette, 'sky-night': skyNight,
  'travelling-show': show, 'courier-route': courier, 'sponge-again': sponge,
};

// Keepsake, not a record of the temporary experiment. Frame a detail of
// the project and keep the editable headline and tally out of the picture.
const covers = {
  'night-garden': 'Flowers beside a lantern at dusk',
  gazette: 'The barn on the front page',
  'sky-night': 'Hollis’s telescope and the heron lens cap',
  'travelling-show': 'Pip and the heron on the little stage',
  'courier-route': 'A letter on the folded map',
  'sponge-again': 'Reeds, a frog and the measuring post',
};

export function boundPicture(path) {
  const description = covers[path.id];
  const prop = path.id === 'night-garden' ? garden(1) : make[path.id]();
  const [, picture] = prop.draw(true);
  const frame = document.createElement('div');
  frame.className = 'a5-stitched';
  frame.setAttribute('role', 'img');
  frame.setAttribute('aria-label', description + '. One new red stitch in the spine.');
  frame.innerHTML = `<svg viewBox="0 0 448 246" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <rect x="8" y="8" width="431" height="226" rx="15" fill="#276961"/>
    <rect x="30" y="13" width="404" height="212" rx="9" fill="#cd9955"/>
    <rect x="30" y="10" width="401" height="208" rx="8" fill="${paper}"/>
    <path d="M47 15V210" stroke="#c99d6a"/>
    <rect x="58" y="21" width="366" height="186" rx="3" fill="#bc8543"/>
    <svg x="61" y="24" width="360" height="180" viewBox="0 0 360 180" overflow="hidden">
      ${picture}
    </svg>
    ${repeat(5, i => at(0, 35 + i * 37, `
      <circle cx="39" r="5" fill="${ink}"/><path d="M39 0Q-5 -16 6 8" stroke-width="10"/>
      <path d="M39 0Q-5 -16 6 8" stroke="${i === 4 ? '#ec5341' : '#ffd189'}" stroke-width="5"/>`))}
    <path d="M39 183C5 246 93 242 84 213C76 191 47 231 116 240" stroke="#b33930" stroke-width="5"/>
    <path d="M347 192H390V242L368 226L347 242Z" fill="#ce4e3c"/>
    ${at(369, 209, star, 1.4)}
  </svg>`;
  return frame;
}

export function mountProp(root, id) {
  const {prompt, actions, draw} = make[id]();
  const card = document.createElement('div');
  card.className = 'a5-prop';
  card.dataset.prop = id;
  card.innerHTML = `<p></p>
    <svg viewBox="0 0 360 180" role="img" focusable="false"></svg>
    <div class="a5-actions"></div>
    <p role="status"></p>`;
  card.querySelector('p').textContent = prompt;
  const scene = card.querySelector('svg');
  const status = card.querySelector('[role=status]');
  const controls = card.querySelector('.a5-actions');
  function paint() {
    const [caption, picture] = draw();
    scene.setAttribute('aria-label', caption);
    scene.innerHTML = `<g stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${picture}</g>`;
    actions.forEach(([, label], i) => {
      controls.children[i].textContent = typeof label === 'function' ? label() : label;
    });
    status.textContent = caption;
  }
  for (const [key, , change] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.a5Try = key;
    button.onclick = () => { change(); paint(); };
    controls.append(button);
  }
  paint();
  root.append(card);
}
