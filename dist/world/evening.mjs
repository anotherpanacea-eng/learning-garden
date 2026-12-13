import {valley} from './core.mjs';
import {drawWick} from './wick.mjs';
import {boatPoint, riverSignals} from './lantern-river.mjs';
import {drawDucklings, drawFrog} from './river-picture.mjs';

const ink = '#4a3041';
const cream = '#fff1b7';
const {sin, cos, PI} = Math;

// A painted bank and a moving river, viewed from the opposite shore.
// Coordinates are on an 800 x 400 spread, with two device pixels per unit.
export function playEvening(host, day, audio) {
  const lantern = valley.colours[day.lantern] ?? valley.colours.coral;
  const pennant = valley.colours[day.pennant] ?? valley.colours.blue;
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 800;
  canvas.style.cssText = 'display:block;width:100%;height:auto;border-radius:14px';
  canvas.setAttribute('aria-hidden', 'true');
  const bank = canvas.cloneNode(), foreground = canvas.cloneNode();
  const landscape = bank.getContext('2d'), reedsLayer = foreground.getContext('2d'), display = canvas.getContext('2d');
  if (!landscape || !reedsLayer || !display) return () => {};
  let c = landscape;

  function startPage() {
    c.scale(2, 2);
    c.lineJoin = c.lineCap = 'round';
  }
  function paint(shape, fill, stroke, width) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(shape);
    }
  }
  function path(d, fill, stroke, width = 1.6) {
    paint(new Path2D(d), fill, stroke, width);
  }
  function line(d, stroke = ink, width = 1.6) {
    path(d, null, stroke, width);
  }
  function oval(x, y, w, h, fill, stroke, angle = 0) {
    const shape = new Path2D();
    shape.ellipse(x, y, w, h, angle, 0, 2 * PI);
    paint(shape, fill, stroke, 1.4);
  }
  function wash(y, end, ...colours) {
    const g = c.createLinearGradient(0, y, 0, end);
    colours.forEach((colour, i) => g.addColorStop(i / (colours.length - 1), colour));
    return g;
  }
  function halo(x, y, radius, colour) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, colour);
    g.addColorStop(1, colour.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }
  function at(x, y, scale, draw) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    draw();
    c.restore();
  }

  // The far hills recede into the last pink light.
  function sky() {
    c.fillStyle = wash(0, 192, '#343763', '#77649b', '#dd8f9d', '#ffcc8d');
    c.fillRect(0, 0, 800, 200);
    halo(256, 62, 104, '#fff3a947');
    path('M262 35C240 45 244 84 279 77A28 28 0 1 1 262 35Z', '#fff6c7');
    for (let i = 1; i < 68; i++) {
      const r = .6 + (i % 5) * .21;
      oval(i * 173 % 797, (i * i * 17) % 116, r, r, '#fff4cfab');
    }
    for (const [x, y, size] of [[86, 100, .9], [364, 82, .68], [682, 102, 1.3]]) {
      at(x, y, size, () => {
        path('M-80 1Q-62 -4 -40 -5Q-33 -17 -16 -14C-11 -34 21 -32 30 -14Q44 -16 52 -7L86 1Q36 5 -80 1Z', '#ef9f9d87');
        line('M-59 6L42 6M17 12L77 12', '#ffcfac8c', 2);
      });
    }
    path('M0 116Q82 65 191 142C292 168 346 98 431 128S556 88 666 117L800 84V198H0Z', '#766696');
    path('M0 151Q64 107 151 144T303 164C379 130 458 155 526 169Q723 109 800 137V198H0Z', '#585788');
    path('M0 158Q52 133 122 171C230 189 328 184 400 166S532 146 625 177L800 126V206H0Z', '#444e73');
    for (let i = 0; i < 55; i++) {
      const x = i * 9, y = 189 - 38 * Math.exp(-((x - 50) ** 2) / 9800) - 26 * Math.exp(-((x - 451) ** 2) / 8600);
      const r = 8 + 4 * cos(i * 43);
      oval(x, y, r, r * (i % 6 ? 1 : 2.6), '#394967');
    }
    for (const [x, y, size] of [[98, 162, .72], [136, 161, 1], [175, 174, .65], [339, 172, .7], [369, 165, 1]]) {
      at(x, y, size, () => {
        path('M-17 -1H14V20H-17Z', '#91566b');
        path('M-22 1L-13 -14H10L19 1Z', '#453959');
        line('M-10 9h3m8 0h3', '#ffd078', 4);
      });
    }
    c.fillStyle = wash(194, 400, '#a283a3', '#52759a', '#315478', '#20385a');
    c.fillRect(0, 194, 800, 206);
    path('M0 179Q37 159 111 181Q156 193 231 191L257 195L0 217ZM800 163L471 175Q394 189 300 195L800 220Z', '#2e445b');
    line('M135 200L231 197M292 198L376 200M233 203L311 202', '#efbcb1', 2);
  }

  // Foliage comes in several depths, warm at the top, cool on the underside.
  function leaves(x, y, size, base, light) {
    at(x, y, size, () => {
      path('M-39 9Q-57 -11 -36 -19Q-36 -38 -17 -37Q-4 -56 18 -40Q42 -43 40 -22Q64 -10 46 10Q46 30 23 27Q1 45 -15 31Q-46 32 -39 9Z', base, '#393348');
      path('M-43 -9Q-37 -20 -29 -19Q-34 -37 -14 -33Q0 -51 17 -36Q37 -39 35 -22Q48 -17 48 -6Q35 -16 26 -8Q12 -29 -5 -16Q-23 -23 -28 -10Z', light);
      line('M-29 7q6 8 14 2q3 6 11 3M16 4q7 1 9 -5M-7 -25q4 -6 9 -5', '#ffdd9770', 2);
    });
  }
  function shore() {
    path('M800 117Q744 70 703 134C650 132 511 152 463 186Q435 198 395 206Q470 220 507 216L800 262Z', '#394f56', ink);
    for (let i = 0; i < 9; i++) {
      leaves(486 + i * 39, 160 - i * 5 - sin(i * 4) * 20, .9 + .38 * cos(i), '#385457', '#637351');
    }
    path('M800 207Q713 195 619 198Q524 187 470 200L436 211L497 218L530 228L653 253Q761 267 800 285Z', '#746553', ink);
    path('M800 194Q705 178 576 188L462 197L443 211L559 220L637 232Q740 232 800 254Z', '#9a895c', ink);
    path('M800 209Q724 188 687 193L656 201Q740 203 800 238Z', '#617050');
    for (let i = 0; i < 12; i++) {
      at(586 + 21 * i, 232 + i * 3.8 + 3 * sin(i * 9), .7 + .32 * Math.abs(sin(i)), () => {
        path('M-16 5L-11 -7L4 -13L17 -6L20 9L7 14L-15 10Z', '#665565', ink);
        path('M-13 1L-10 -6L4 -11L14 -6L8 -2Z', '#ab8b80');
      });
    }
  }

  function cafe() {
    // Curved tiles, uneven ridge line and a little attic under the gable.
    path('M551 123L641 133L686 89L741 140V211L652 220L548 207Z', '#d88c5d', ink, 3);
    path('M650 133L687 76L739 137V208L650 218Z', '#f2c276', ink, 2);
    path('M548 123L643 136L687 88L740 148V164L686 112L650 160L553 143Z', '#994e47');
    path('M535 125Q562 101 577 61L682 70Q658 116 642 142Z', '#98454d', ink, 3);
    path('M543 120Q563 102 580 64L674 73Q647 109 637 133Z', wash(65, 131, '#ef9270', '#c46352', '#9f4651'));
    for (let row = 0; row < 6; row++) {
      at(573 - row * 6, 72 + row * 10, 1, () => {
        c.transform(1, .13, -.58, 1, 0, 0);
        for (let i = 0; i < 7; i++) {
          at(i * 13, 0, 1, () => {
            line('M0 -6V1Q7 5 13 1V-6', '#733845', 1.4);
            if ((i + row) % 3) line('M2 -4V0Q5 2 10 1', '#ffc3838c', 1.5);
          });
        }
      });
    }
    path('M568 64L575 55L688 62L758 145L745 149L687 79L644 146L634 138L678 72Z', '#793f42', ink, 2.5);
    line('M576 58L687 66L752 144M683 77L642 138', '#ffa06b', 3);
    path('M585 89V43L608 47V92Z', '#c7795b', ink, 2);
    path('M581 49V38L611 41V53Z', '#e29566', ink, 2);
    line('M587 57l10 1m-6 10l16 2m-12 8l9 1', '#8a4543', 2);
    line('M549 129L548 204L650 217L739 207L740 143M649 142L650 217M651 151L739 145', '#713e3f', 6);
    line('M554 132L644 147M654 155L734 149', '#fcba65', 2);
    path('M659 216V175C660 152 688 150 690 175V213Z', '#5e5d63', ink, 3);
    line('M665 173v36m8 -45v46m8 -43v42', '#443c51', 2);
    oval(683, 190, 3, 3, '#ffd471', ink);
    oval(688, 125, 15, 15, '#7c4345', ink);
    // A steaming cup on a painted wooden sign above the café windows.
    at(604, 127, 1, () => {
      oval(0, 0, 20, 18, '#784143', ink);
      oval(0, 0, 17, 15, '#456362', '#ffb16b');
      path('M-10 -2H7Q7 9 -1 9Q-9 9 -10 -2Z', cream);
      line('M6 0Q16 -2 8 5H5M-9 9H8M-3 -5Q-6 -7 -2 -10M2 -5Q0 -8 3 -10', cream, 1.8);
    });
    for (let i = 0; i < 3; i++) leaves(583 + i * 19, 208 + i * 2, .26, '#64704c', '#ab9f4c');
    path('M742 201L754 222L655 237L644 224Z', '#9c7960', ink);
    line('M648 229L747 211M657 235L751 218', '#efb86f', 2);
  }

  function dock() {
    for (const x of [440, 536, 629]) {
      path(`M${x} 232h12l-2 51h-9Z`, '#543c44', ink);
      oval(x + 6, 285, 17, 2, '#ced89b6b');
    }
    path('M411 243L541 215L667 228L634 265L414 257Z', '#6a4241', ink, 2);
    path('M410 242L540 212L668 225L631 254L409 248Z', '#b16a4c', ink, 2);
    path('M417 244L542 216L661 225L627 249Z', '#dd9763');
    for (let i = 0; i < 10; i++) {
      line(`M${429 + i * 21} ${248 + i * .55}L${504 + i * 16} ${222 + (i - 3) ** 2 * .18}`, '#7f443c', 1.4);
    }
    line('M412 246L629 252L665 226M440 236L544 214', '#ffcc86', 2);
    for (const [x, y] of [[425, 220], [527, 226], [627, 230]]) {
      path(`M${x} ${y}h13l-1 38h-11Z`, '#804a38', ink, 2);
      oval(x + 6, y, 7, 4, '#eda561', ink);
      line(`M${x} ${y + 9}l13 -1m-13 4l13 -1`, '#f9c790', 2);
    }
    line('M482 227L479 91', ink, 9);
    line('M481 225L478 91', '#d79157', 4);
    oval(479, 91, 7, 8, '#ffcc60', ink);
  }

  function windowLight(x, y, w, h, brightness) {
    c.save();
    c.translate(x, y);
    const round = w === h;
    const glass = new Path2D();
    if (round) glass.arc(0, 0, w / 2, 0, 2 * PI);
    else glass.rect(-w / 2, -h / 2, w, h);
    paint(glass, '#4c425f', ink, 6);
    c.globalAlpha = brightness;
    halo(0, 0, w * 1.9, '#ffc04b98');
    paint(glass, wash(-h / 2, h / 2, '#fff9cb', '#ffdf74', '#e68a43'), '#915035', 2);
    c.globalAlpha = 1;
    line(`M0 ${-h / 2}v${h}M${-w / 2} 0h${w}`, '#763e39', 3);
    if (!round) line(`M${-w / 2 - 4} ${h / 2 + 4}h${w + 8}`, '#783f39', 5);
    c.restore();
  }

  function lights(t, progress, answer) {
    const fade = offset => Math.min(1, Math.max(0, progress * 5 - offset));
    windowLight(688, 125, 23, 23, fade(2));
    windowLight(714, 180, 26, 35, fade(3));
    windowLight(625, 178, 24, 34, fade(.9));
    windowLight(590, 175, 24, 34, fade(0));
    // The lantern swings by its hook. The paper keeps its colour around a bright core.
    at(538, 125, 1, () => {
      c.rotate(.065 * sin(t * 2.3));
      line('M0 0v18M0 60v19', ink, 3);
      halo(0, 40, 85 + 3 * sin(t * 5.7), '#ffb841da');
      oval(0, 40, 23, 26, lantern, ink);
      oval(0, 40, 13, 24, '#ffec9854', '#674134');
      oval(0, 40, 6, 21, '#fff19e');
      line('M-11 15h22m-22 49h22', ink, 6);
      line('M-10 15H9M-10 64H9M-2 71l-2 8m6 -8l2 8', '#f3b24d', 3);
    });
    const gust = answer?.sent === 'flag' ? Math.max(0, 1 - answer.age / 1.5) : 0;
    const wave = (5 + gust * 9) * sin(t * 3.2), tip = (8 + gust * 14) * sin(t * 3.2 - .95);
    path(`M476 101C452 ${95 + wave} 433 ${120 - wave} 399 ${112 + tip}
      Q439 ${142 - wave} 476 146Z`, pennant, ink, 2.5);
    line(`M474 141Q442 ${138 - wave} 407 ${115 + tip}`, '#ffcf58', 4);
    line(`M474 105Q455 ${101 + wave} 431 113`, '#ffe0b05c', 3);
  }

  // A small, laden visiting boat. Its passenger steers by the café light.
  function crossing(t, progress, answer) {
    const ease = answer ? progress : 1 - (1 - progress) ** 2;
    const {x, y} = boatPoint(ease);
    const stroke = 2 * PI * 3 * progress;
    const pull = sin(stroke) * (1 - progress ** 8), lift = 1 - cos(stroke);
    at(x, y + 1.9 * sin(2.5 * t), .62 + .38 * ease, () => {
      oval(0, 6, 93, 7, '#172f50a6');
      for (let i = 0; i < 5; i++) {
        const drift = sin(t * 2 + i * 4) * 8;
        oval(drift + 12, 13 + i * 6, 77 - i * 10, 2.6, '#7d404065');
        oval(drift + 56, 13 + i * 7, 7 + 3 * sin(t + i), 1.4, '#ffca6aaa');
      }
      line('M-75 1q-19 -6 -38 0m56 4q-29 2 -42 7m140 -8q22 5 46 -5', '#c3d0bf', 2);
      c.rotate(.026 * sin(2.5 * t + .6));
      path('M-83 -31Q-15 -47 86 -39L71 -8L-65 -7Z', '#754340', ink, 2.5);
      const shaded = answer && !answer.lit;
      for (const [cx, cy] of [[-52, -28], [-30, -39], [-11, -26]]) {
        at(cx, cy, 1, () => {
          path('M-12 8L-12 -8L8 -10L12 6Z', shaded ? '#715267' : '#cb8652', ink);
          line('M-12 -2L10 -4M-3 -9L-2 8', shaded ? '#967583' : '#ffdc8d', 2);
        });
      }
      // Rabbit ears and a scarf that settles as the boat slows down.
      at(12, -57, 1, () => {
        path('M-17 35Q-24 3 0 2Q18 3 18 33Z', shaded ? '#2f4268' : '#3967a0', ink, 2.2);
        path(`M-6 8Q-22 ${-1 + sin(t * 5) * 3} -37 ${8 + ease * 9}L-30 18Q-20 9 -3 16Z`, '#e9724e', ink, 2);
        oval(-12 - pull * 2, -23, 6, 20, '#ffdfab', ink, -.4 - pull * .13);
        oval(1, -22, 6, 22, '#fff1c9', ink, -.13);
        oval(1, -25, 2.6, 14, '#df927c', null, -.13);
        path('M-16 -3C-15 -26 10 -24 14 -9Q29 -5 17 4Q-8 15 -16 -3Z', shaded ? '#d5aca2' : '#ffecc3', ink, 2);
        if (t % 4.2 < .16 && t > 1) line('M5 -8q3 3 6 0', ink, 2);
        else oval(8, -8, 2.3, 2.8, ink);
        oval(19, -5, 3, 2, ink);
        oval(1, -2, 4, 2.6, '#f29c7c');
        line('M-14 6Q1 13 12 8', '#d64e3b', 7);
        line(`M-7 18Q-3 25 ${8 + pull * 7} 20`, '#27426b', 3);
      });
      path('M-86 -36Q-16 -18 88 -42Q77 -11 52 -2Q-5 5 -60 -2Q-79 -14 -86 -36Z',
        wash(-39, 0, '#d67e4c', '#aa493a', '#662d37'), ink, 3);
      line('M-83 -34Q-12 -16 84 -40', '#ffcf83', 5);
      line('M-75 -20Q1 -8 77 -26M-69 -11Q-8 -1 66 -15', '#753838', 2);
      for (let i = -2; i <= 2; i++) oval(i * 25, -20 - i * 1.2, 2, 2, '#ffd687');
      // The blade dips on the pull and lifts clear on the return.
      const grip = 24 + 7 * pull, blade = -28 - 16 * pull, depth = 16 - lift * 10;
      const shaft = `M${grip} -39L${blade} ${depth}`;
      line(shaft, ink, 7);
      line(shaft, '#e49655', 4);
      oval(grip, -39, 6, 5, '#ffecc3', ink);
      oval(blade, depth, 14, 4.5, '#c87841', ink, Math.atan2(-39 - depth, grip - blade));
      if (depth > 9) oval(blade, depth + 2, 18, 1.6, '#a9cdda');
      if (answer) return;
      line('M68 -38L67 -65L52 -65V-59', ink, 3);
      halo(52, -50, 35, '#ffc052df');
      path('M45 -56H59L57 -42H47Z', cream, '#824731', 2);
      line('M43 -57H61', ink, 3);
    });
  }

  function willow() {
    path('M807 78C776 122 790 160 754 189Q787 187 800 173L817 170Z', '#644350', ink, 3);
    for (const [x, y, size] of [
      [752, 1, .8], [712, -28, .64], [796, 33, 1.4], [771, 6, .96],
      [10, 35, .87], [48, 15, .71],
    ]) {
      at(x, y, size, () => {
        path('M-39 96Q-54 -3 6 -24C46 -20 53 13 44 66Q40 51 35 44Q34 71 24 80Q28 47 23 38Q17 82 4 93Q11 77 5 50Q0 68 -11 80Q-15 19 -39 96Z', '#335159', ink);
        for (let i = -3; i <= 3; i++) {
          const top = i * i * 1.4;
          path(`M0 -18 Q${i * 13} -9 ${i * 12 - 2} ${56 + top}Q${i * 12 + 9} 0 0 -18Z`, i % 2 ? '#617651' : '#476556');
        }
      });
    }
  }

  // Light is an answer the other bank can see. A short trail on the river
  // points from the working lamp to the newly illuminated cargo.
  function replyOnWater(t, state) {
    const {x, y} = boatPoint(state.progress);
    if (state.lit) {
      const beam = c.createLinearGradient(520, 160, x, y);
      beam.addColorStop(0, '#ffeb8a50');
      beam.addColorStop(1, '#ffb45c0a');
      path(`M538 164L${x - 65} ${y + 12}L${x - 42} ${y - 103}Z`, beam);
      halo(x + 12, y - 47, 106, '#ffe89799');
      for (let i = 0; i < 22; i++) {
        const mix = i / 22;
        const dx = x + (515 - x) * mix + 16 * sin(i + t);
        oval(dx, y + 10 + 38 * mix + 6 * cos(4 * i + t), 4 + 3 * sin(i + t), 1.3, '#ffd78d99');
      }
    }
    if (state.sent === 'flag' && state.age < 1.65) {
      c.save();
      c.globalAlpha = 1 - state.age / 1.65;
      for (let i = 0; i < 3; i++) {
        const reach = 30 + state.age * 165 + i * 21;
        line(`M${445 - reach} ${270 + 9 * i}q${reach / 2} 21 ${reach} 3`, '#d7ebdf', 2);
      }
      c.restore();
    }
  }

  function signalPicture(sign, t, x, y, size) {
    at(x, y, size, () => {
      if (sign === 'light') {
        halo(0, 0, 77, '#ffdb64e8');
        for (let i = 0; i < 8; i++) {
          const a = i * PI / 4;
          const r = 48 + 5 * sin(t * 4);
          line(`M${34 * cos(a)} ${34 * sin(a)}L${r * cos(a)} ${r * sin(a)}`, cream, 3);
        }
        line('M-10 -22Q0 -47 10 -22', ink, 4);
        oval(0, 0, 23, 25, lantern, ink);
        oval(0, 0, 10, 23, '#fff1a3');
        line('M-12 -24H12 M-12 24H12', ink, 6);
        line('M-11 -24H11 M-11 24H11', '#eebb6e', 2);
      } else {
        const h = 5 * sin(t * 4);
        line('M-18 -26L-10 39', ink, 6);
        line('M-18 -26L-10 39', '#f5ab52', 3);
        path(`M-17 -24C8 -11 21 ${-34 + h} 58 ${-20 + h}Q19 ${8 + h} -13 17Z`, pennant, ink, 3);
        line(`M-13 12Q19 ${3 + h} 51 ${-17 + h}`, '#ffdc7c', 4);
        line(`M-14 -21C8 -10 26 ${-29 + h} 51 ${-20 + h}`, '#fff5d8', 2);
        oval(-18, -28, 5, 5, cream, ink);
      }
    });
  }

  function passenger(t, state) {
    const {x, y} = boatPoint(state.progress);
    const sign = state.call ?? (state.step === 3 ? state.sent : null);
    if (sign) {
      const wave = sign === 'flag' ? 5 * sin(t * 4) : 0;
      const dx = (sign === 'flag' ? 41 : 29) + wave + 11 * state.progress;
      const dy = -97 - 9 * state.progress + 2 * sin(t * 2.5);
      const gripY = -34 - 16 * state.progress;
      const pole = sign === 'flag' ? dx - 10 : dx;
      at(x, y, 1, () => {
        line(`M${pole} -28L${pole} ${dy + 23}`, ink, 5);
        line(`M${pole} -28L${pole} ${dy + 23}`, '#df9254', 2);
        const arm = `M${10 + 6 * state.progress} ${-27 - 14 * state.progress}Q24 ${gripY + 15} ${pole} ${gripY}`;
        line(arm, ink, 12);
        line(arm, '#4779aa', 8);
        oval(pole, gripY, 6, 7, '#fff0ba', ink);
      });
      signalPicture(sign, t, x + dx, y + dy, 1);
    } else {
      // A hand to the ear. Now the shore gets to call first.
      at(x + 38, y - 56 + 3 * sin(4 * t), 1, () => {
        line('M-22 18Q-5 28 1 1', ink, 12);
        line('M-22 18Q-5 28 1 1', '#38649d', 8);
        oval(0, -4, 8, 12, '#fff0bc', ink, .4);
        line('M12 -14l12 -7M12 -5l13 1M10 3l7 7', cream, 3);
      });
    }
  }

  function procession(t, age) {
    for (let i = 0; i < 5; i++) {
      const p = Math.max(0, Math.min(1, (age - .16 * i) / 1.6));
      if (!p) continue;
      const x = 18 + (274 - i * 52) * (1 - (1 - p) ** 2);
      const y = 115 - 49 * sin(p * PI) + 25 * cos(i * .95) + 6 * sin(t * 2 - i);
      const size = i ? .42 : .7;
      at(x, y, size, () => {
        halo(0, 14, 80, '#ffd86fa3');
        line('M0 16V53', ink, 3);
        oval(0, 55, 12, 15, lantern, ink);
        oval(0, 55, 6, 13, cream);
        line('M-7 41H7 M-7 68H7', ink, 4);
        c.translate(-48, -48);
        drawWick(c, lantern, .68 + .32 * sin(13 * t - i));
      });
      oval(x, 238 + 7 * i + 6 * cos(t + i), 14, 2, '#ffdf9280');
    }
  }

  function carry(t, {x, y, sign}) {
    const light = sign === 'light';
    const homeX = light ? 538 : 447, homeY = light ? 165 : 125;
    const curl = (x + homeX) / 2;
    line(`M${homeX} ${homeY}Q${curl} ${y + 75} ${x} ${y}`, light ? '#fff4acb8' : '#b0eefccb', 4);
    if (y > 180) {
      halo(x, y, 96, light ? '#ffdc73b5' : '#7fccc492');
      for (let i = 1; i <= 3; i++) {
        oval(x, y, i * 18, i * 4, null, light ? cream : '#addcde');
      }
    }
    signalPicture(sign, t, x, y - 42, .94);
  }

  function reeds() {
    for (const edge of [0, 800]) {
      c.save();
      c.translate(edge, 400);
      if (edge) c.scale(-1, .8);
      path('M0 -71Q34 -73 76 -34Q103 -28 171 -24L240 8H-5Z', '#293b49', ink);
      for (let i = 0; i < 37; i++) {
        const x = i * 6, height = 104 * (1 - x / 230) * (.6 + .42 * sin(i * 31));
        const dx = 30 * cos(i * 31);
        at(x, 0, 1, () => {
          path(`M-9 2Q-6 ${-height * .9} ${dx} ${-height}Q7 ${-height * .44} 9 3Z`,
            ['#43605c', '#253949', '#54704f'][i % 3], '#243448', 1);
          if (i % 8 === 2) {
            line(`M0 2Q0 ${-height - 12} ${dx} ${-height - 25}`, '#253447', 3);
            oval(dx, -height - 25, 5, 15, '#81454a', ink, dx * .023);
          }
        });
      }
      for (let i = 1; i < 10; i++) oval(18 * i, -12 - 13 * sin(i), 3, 4, '#eb9386', ink, i);
      c.restore();
    }
  }

  // Reverse the painted banks in broken horizontal bands once. The near
  // waterfront sits lower on the page than the hamlet across the river.
  function reflections() {
    c.save();
    c.scale(1, -1);
    for (const [x, edge, width, level] of [[0, 211, 390, 202], [400, 288, 400, 271]]) {
      for (let y = edge; y < 400; y += 3) {
        const wobble = 6 * sin(5 * y) + 4 * sin(19 * y);
        c.globalAlpha = .27 * (400 - y) / (400 - edge) * Math.min(1, (y - edge) / 10);
        c.drawImage(bank, 2 * x, 2 * (2 * level - y - 3), width * 2, 6, x + wobble, -y - 3, width, 3);
      }
    }
    c.restore();
  }

  function river(t, progress) {
    const drift = sin(t * 1.3);
    for (let i = 1; i < 90; i++) {
      const x = 800 * ((i * 79) % 137) / 137, y = 199 + i * 2.3;
      if (x > 390 && y < 287) continue;
      const swish = sin(t * 1.65 + i * 5);
      oval(x + swish * 9, y + drift, 4 + i % 15 + 3 * swish, .7 + i / 120, '#abc6da52');
    }
    for (const [x, y, spread, colour] of [[244, 204, 37, '#ffe8bd'], [128, 205, 14, '#ffc986'],
      [546, 278, 29, '#ffd185'], [604, 272, 36, '#ffdc93'], [719, 277, 22, '#ffac75']]) {
      if (x > 580) c.globalAlpha = progress;
      for (let i = 0; i < 24; i++) {
        const fade = 1 - i / 24;
        const k = sin(i * 7 + x + t * 2);
        oval(x + spread * (k + cos(i * 17)) * .64, y + 4.8 * i + k, spread * (.37 + k * .25), 1.42 * fade, colour + 'ac');
      }
      c.globalAlpha = 1;
    }
    for (const [x, y, size] of [[65, 284, .73], [94, 296, .65], [190, 356, 1], [232, 367, .55], [655, 342, .94], [700, 320, .72]]) {
      at(x + 2 * drift, y + sin(t * 2 + x), size, () => {
        oval(0, 2, 28, 10, '#1b3247');
        path('M26 0A26 9 0 1 0 17 7L0 0Z', '#538875', ink);
        line('M-20 -4Q-9 -9 11 -6', '#9dc48c', 2);
        if (size > .8) {
          for (let j = -2; j <= 2; j++) oval(j * 4, -8 + j * j, 4, 10, '#f4a1a2', '#9c5c71', j * .56);
          oval(0, -4, 5, 3, '#ffdb84');
        }
      });
    }
  }

  startPage();
  sky();
  shore();
  cafe();
  dock();
  for (const [x, y, r] of [[4, 25, 1.7], [89, -19, 1.4], [13, 100, 1.4], [71, 53, 1], [140, 4, .7]]) {
    leaves(x, y, r, '#273b50', '#485962');
  }
  willow();
  c = reedsLayer;
  startPage();
  reflections();
  landscape.drawImage(foreground, 0, 0, 800, 400);
  c.clearRect(0, 0, 800, 400);
  reeds();
  c = display;
  startPage();

  function draw(t) {
    const state = game?.frame();
    const progress = state?.progress ?? Math.min(1, t / 5.4);
    c.drawImage(bank, 0, 0, 800, 400);
    river(t, progress);
    lights(t, progress, state);
    if (state) replyOnWater(t, state);
    if (state?.step === 3) {
      if (state.sent === 'light') procession(t, state.age);
      else drawDucklings(c, pennant, t, Math.min(1, state.age / 2));
    }
    crossing(t, progress, state);
    if (state) passenger(t, state);
    c.save();
    if (state?.sent === 'flag' && state.age < 1.7) {
      const bend = .09 * sin(state.age * 8) * (1 - state.age / 1.7);
      c.transform(1, 0, bend, 1, -400 * bend, 0);
    }
    c.drawImage(foreground, 0, 0, 800, 400);
    c.restore();
    for (let i = 0; i < 6; i++) {
      const age = (i + 2 * t) % 6, x = 597 - age * 8 + 4 * sin(t + age);
      c.globalAlpha = sin(PI * age / 6);
      oval(x, 35 - age * 7, 6 + age * 2, 5 + age, '#ffe9dd38');
      c.globalAlpha = 1;
    }
    for (const [x, y] of [[167, 71], [324, 36], [393, 68], [514, 24]]) {
      const r = 3 + 2 * sin(t * 2 + x);
      line(`M${x} ${y - r}v${2 * r}M${x - r} ${y}h${2 * r}`, cream, 1.7);
    }
    for (let i = 0; i < 12; i++) {
      const x = (i * 29) % 168 + 13 * sin(i + t * .63);
      const y = 322 + 41 * cos(i * 5 + t * .6);
      const glow = 1.4 + sin(t * 2 + i * 12);
      const edge = i % 2 ? x : 800 - x;
      halo(edge, y, glow * 6, '#ffda5c80');
      oval(edge, y, glow, glow, cream);
    }
    if (state?.frog) drawFrog(c, state.frog, t, Math.min(1, state.age * 2.7));
    if (state?.drag) carry(t, state.drag);
  }

  host.replaceChildren(canvas);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, start, last;
  let game;
  if (day.lantern && day.pennant) {
    const controls = document.getElementById('river-controls');
    controls.style.setProperty('--flag', pennant);
    controls.style.setProperty('--lamp', lantern);
    game = riverSignals(canvas, audio, still, () => draw(still.matches ? 6 : (performance.now() - start) / 1000));
  }
  function tick(now) {
    if (now - last >= 1000 / 24) {
      draw((now - start) / 1000);
      last = now;
    }
    frame = requestAnimationFrame(tick);
  }
  function play() {
    cancelAnimationFrame(frame);
    start = last = performance.now();
    draw(still.matches ? 6 : 0);
    if (!still.matches) frame = requestAnimationFrame(tick);
  }
  play();
  still.addEventListener('change', play);
  return () => {
    cancelAnimationFrame(frame);
    still.removeEventListener('change', play);
    game?.stop();
    canvas.remove();
  };
}
