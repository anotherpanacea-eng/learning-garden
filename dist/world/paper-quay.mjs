import {signs} from './quay-core.mjs';
import {paintSign} from './quay-houses.mjs';
import {paintGift} from './bell-boat.mjs';

const ink = '#4b3031', cream = '#fff5ce', gold = '#ffcf58';
const papers = [
  ['#ffde97', '#cc6242', '#397ea2', '#204d66', '#8dc9d8'],
  ['#ffd4ae', '#96504a', '#428568', '#225349', '#91c994'],
  ['#ffeaaf', '#446880', '#77609b', '#503a63', '#baa0c9'],
];

export function paintStreet(c, {sign, level, gift}, t) {
  c.clearRect(0, 0, 540, 300);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  function ease(start, end) {
    const p = Math.min(1, Math.max(0, (t - start) / (end - start)));
    return p * p * (3 - 2 * p);
  }
  function path(d, fill, stroke = ink, width = 2) {
    const shape = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(shape);
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(shape);
    }
  }
  const line = (d, colour, width) => path(d, null, colour, width);

  function wash(top, bottom, from, to) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    return g;
  }

  // A folded edge, the cream leaves of the book and a wash of blue on top.
  function water(spread) {
    const w = 96 + 164 * spread, dip = 14 * spread;
    const leaf = `M-76 -17L${18-w} ${-17-dip}L${-w} ${30-dip}L-80 38L0 33L80 38L${w} ${30-dip}L${w-18} ${-17-dip}L76 -17Z`;
    c.save();
    c.translate(0, 8);
    path(leaf, '#ad5941', ink, 4);
    c.translate(0, -4);
    path(leaf, '#ffdf97');
    c.translate(0, -4);
    path(leaf, wash(-6, 38, '#235e79', '#67ddd3'), cream, 6);
    line(leaf, ink, 1.5);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      path(`M75 0L${w-18} ${-dip}L${w-3} ${28-dip}L80 36Z`, s < 0 ? '#2d829c' : '#469ab2', null);
      line('M75 -5L80 35', '#baf8e4', 3);
      line('M8 13Q23 19 38 13T68 13M19 25H45', cream, 2.5);
      c.transform(spread, -.09 * spread, 0, 1, 82, 0);
      line('M8 18H41M48 17H57M86 25L149 21M107 11H123', '#b5f3df', 3);
      path('M19 27L43 16L58 22L90 6L76 24L52 28Z', '#eefff3', null);
      c.restore();
    }
    c.restore();
  }

  function windowAt(y, selected, [,, wood, dark, light]) {
    const open = selected ? ease(.4, .6) : 0;
    c.save();
    c.translate(0, y);
    path('M-50 34L-55 23L-49 -25L51 -22V33Z', '#8e3c2533', null);
    path('M-48 30V-26Q0 -36 48 -26V30Z', '#95532d');
    path('M-44 26V-23H44V26Z', wash(-24, 25, '#2c223e', '#89402b'));
    path('M-49 -22V-28Q0 -38 49 -28V-22Z', '#f5b95d');
    line('M-45 -26Q0 -35 45 -26', cream, 3);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(44 * s, 0);
      // Turn each shutter around its outside hinge and expose its reverse.
      c.transform(-s * (1 - open * 1.46), .16 * Math.sin(Math.PI * open), 0, 1, 0, 0);
      path('M0 -23H44V25H0Z', wood);
      path('M5 -18H39V19H5Z', dark, dark);
      for (let j = -16; j < 18; j += 9) {
        c.fillStyle = wood;
        c.fillRect(6, j, 32, 6);
        c.fillStyle = light;
        c.fillRect(6, j, 32, 2);
      }
      line('M3 -21H41V20', light, 1.6);
      line('M0 -13H9M0 13H9', ink, 4);
      c.restore();
    }
    if (!open) path('M-8 -3H8V4H-8Z', gold);
    path('M-55 23H55L50 30H-50Z', '#bc6039');
    line('M-50 25H50', '#ffdb86', 2.5);
    if (selected && t > .5) {
      const rise = ease(.5, .7);
      const p = Math.min(1, (t - .5) * 2);
      const pop = Math.sin(Math.PI * p);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        c.translate(35, -12);
        c.scale(rise, rise);
        path('M0 -9L2 -2L8 0L2 2L0 9L-2 2L-8 0L-2 -2Z', cream, gold, 1);
        c.restore();
      }
      const span = gift === 'pinwheel' ? 75 : 65;
      paintGift(c, gift, 0, 21 - 22 * rise - 4 * pop, (span + 6 * pop) * rise, p);
    }
    c.restore();
  }

  function facade(i) {
    const [paper, tiles, wood, dark] = papers[i];
    const peak = [-224, -241, -225][i];
    const cut = `M-75 0V-191L0 ${peak}L75 -191V0Z`;
    // A notched chimney, then the cut edge and cast shadow of the house.
    c.save();
    c.scale(i === 0 ? 1 : -1, 1);
    path('M-61 -198V-224H-44L-40 -219V-198Z', tiles);
    path('M-62 -219L-44 -219V-197H-62Z', '#cc7145');
    path('M-66 -224H-42V-218H-66Z', '#ffd097');
    line('M-57 -216V-202', '#f4ae6b', 3);
    c.restore();
    c.save();
    c.translate(3, 4);
    path(cut, '#8d5131', ink, 6);
    c.restore();
    path(cut, wash(-205, -5, paper, cream), ink, 5);
    line(cut, cream, 3);
    // The concertina casts its darkest shadow just inside each fold.
    const edge = i === 0 ? 74 : -74;
    const crease = c.createLinearGradient(edge, 0, 0, 0);
    crease.addColorStop(0, '#8b392a66');
    crease.addColorStop(1, '#bf572000');
    path('M-73 -189H73V-2H-73Z', crease, null);
    path('M-73 -189L72 -189V-165L-73 -180Z', '#aa613445', null);
    if (i === 1) {
      path('M0 -234L12 -219L0 -203L-12 -219Z', cream);
      path('M0 -228L6 -219L0 -210L-6 -219Z', wood, dark);
    }
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      path('M65 -192H73V-2H65Z', '#bd693f', null);
      line('M66 -190V-3', cream, 2);
      path(`M0 ${peak}L74 -192V-185L0 ${peak + 9}Z`, tiles);
      line(`M3 ${peak + 3}L72 -190`, '#ffd885', 2);
      // Cut-paper sprigs pinned behind the enamel sign.
      path('M25 -95Q39 -99 43 -114Q50 -105 39 -97Q52 -110 61 -102Q55 -93 38 -93Q53 -92 51 -81Q39 -81 34 -92L25 -91Z',
        '#61934f', '#36583b', 1.6);
      line('M27 -94L55 -100M36 -95L43 -107', '#d9e681', 2);
      for (const y of [-173,-145,-117,-67,-39,-11]) {
        line(`M68 ${y}h4`, '#ffce84', 4);
      }
      c.restore();
    }
    c.save();
    c.translate(0, -197);
    for (let k = -4; k <= 4; k++) {
      c.save();
      c.translate(k * 16, 0);
      path('M-8 0H8V7Q0 15 -8 7Z', tiles, ink, 1.6);
      line('M-5 3L-4 6', '#fff2b980', 2);
      c.restore();
    }
    c.restore();
    line('M-68 -3H68', '#a75032', 4);
    paintSign(c, signs[i], 0, -96, 55);
    windowAt(-158, signs[i] === sign && level === 'above', papers[i]);
    windowAt(-34, signs[i] === sign && level === 'below', papers[i]);
  }

  // Two vertical creases hinge the outer leaves to the centre. The far
  // edges recede upstream as the cut-outs lift from the paper water.
  const lift = ease(0, .32);
  const angle = 2.1 - 1.82 * ease(.02, .4);
  const across = Math.cos(angle), depth = .22 * Math.sin(angle);
  c.translate(270, 247);
  water(Math.max(0, across));
  c.scale(1, .34 + .66 * lift);
  for (const s of [-1, 1]) {
    c.save();
    c.translate(s * 75, 0);
    c.transform(across, -s * depth, 0, 1, 0, 0);
    c.translate(s * 75, 0);
    if (across < 0) {
      path('M-75 0V-191L0 -224L75 -191V0Z', '#c58550', ink, 4);
      line('M-69 -10V-190L0 -215L69 -190V-10Z', cream, 3);
    } else {
      facade(1 + s);
    }
    c.restore();
  }
  facade(1);
  c.restore();
}
