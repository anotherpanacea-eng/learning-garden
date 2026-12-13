// Original dusk visitors. Positions are in the evening's logical 800×400
// painting; the caller owns reveal time, canvas clearing and interruptions.
const TAU = Math.PI * 2, ink = '#40574e';
const clamp = n => Math.max(0, Math.min(1, Number(n) || 0));

function kit(c) {
  function path(d, fill, stroke = ink, w = 1.5) {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke(p);
    }
  }

  function oval(x, y, rx, ry, fill, stroke = null, w = 1.1, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, TAU);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      c.stroke();
    }
  }

  function wash(x, y, u, v, a, b) {
    const g = c.createLinearGradient(x, y, u, v);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }

  function at(x, y, s, a, draw) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    draw();
    c.restore();
  }

  function glow(x, y, r, col) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  return {path, oval, wash, at, glow};
}

export function drawFrog(c, sign, t, arrival) {
  const a = clamp(arrival);
  if (!a) return;
  const wave = Math.sin((Number(t) || 0) * 5) * (1 - a), splash = Math.sin(a * Math.PI);
  const {path, oval, wash, at, glow} = kit(c);
  c.save();
  c.lineJoin = c.lineCap = 'round';
  oval(552, 355, 66, 9, '#a6c3ab28');
  path('M482 357q29-9 53-1m34 0q27 8 56-3', null, '#c8d3b68a', 1.5);
  c.save();
  c.globalAlpha = a;
  at(552, 326 + 38 * (1 - a), .83 + .17 * a, -.025 * wave, () => {
    // Rounded haunches, broad webbed feet and a mint bib above the water.
    path('M-22 6Q-57-7-57 15Q-57 33-24 31M22 6Q57-7 57 15Q57 33 24 31', wash(0, 0, 0, 34, '#8ca77d', '#597b61'), ink, 1.6);
    path('M-27 24-47 32-51 27-59 34-62 28-70 34Q-55 40-25 34M27 24l20 8 4-5 8 7 3-6 8 6q-15 6-45 0', '#83a586', ink, 1.2);
    path('M-27-12Q-39 15-21 30Q0 40 23 29Q38 12 27-12Z', wash(0, -20, 0, 33, '#b0c99a', '#6f9a7d'), ink, 1.8);
    path('M-18-8Q0-17 20-7L20 22Q0 35-20 22Z', '#e5dfb1', '#a6b38b', 1);
    path('M-14 8q15 5 29 0m-27 10q13 4 25 0', null, '#bdc49a', 1);

    // One raised brow and eyes that really look at the borrowed signal.
    path('M-36-31Q-48-47-35-56Q-19-66-11-47Q10-57 20-47Q29-65 42-54Q52-42 40-29Q54-7 27 2Q0 11-29 0Q-53-9-36-31Z', wash(-30, -56, 33, 7, '#bcd5a6', '#7cae91'), ink, 1.9);
    for (const [x, y] of [[-26, -43], [31, -43]]) {
      oval(x, y, 11.5, 12.5, '#f6efc7', '#819d78', 1);
      oval(x + (sign === 'light' ? -2 : 2), y + 2, 5, 7.3, '#485a45');
      oval(x + (sign === 'light' ? -1 : 3), y - .6, 1.8, 2.5, '#fff9dd');
    }
    path(sign === 'light' ? 'M-37-57q10-9 20-1M22-56q10-3 17 3' : 'M-36-54q10-4 18 1M21-58q12-10 20-1', null, '#68815d', 1.7);
    oval(-35, -16, 8, 4.5, '#dca18b');
    oval(36, -17, 8, 4.5, '#dca18b');
    path('M-27-19Q0 1 29-20Q24 2 0 2Q-22 1-27-19Z', '#52684f', ink, 1.1);
    path('M-7-4q11-7 20-1Q8 5-7-4Z', '#dba48a', null);
    oval(-8, -28, 1.7, 1.5, '#6c8e70');
    oval(9, -28, 1.7, 1.5, '#6c8e70');
    for (const [x, y] of [[-38, -28], [-17, -54], [18, -35], [34, -29]]) oval(x, y, 2.2, 1.5, '#83a581');

    if (sign === 'light') {
      // Cupped hands with a single firefly: the tiny light is an imitation,
      // not another copy of the player's lantern or a second coloured flag.
      path('M-24 1Q-45 2-47-20M24 1Q11-6-33-23', null, '#709a7e', 9);
      path('M-51-25q-9 5-1 11 8 3 15-3m-10-11 4 7m9-8q10 4 2 12-7 4-14 0', null, '#aecba1', 4.3);
      glow(-44, -32, 44, '#ffdb7c97');
      glow(-43, -31, 21, '#fff1b9ad');
      oval(-44, -31, 4.5, 6, '#fff2b3', '#c9b577', .8);
      oval(-49, -35, 4.5, 2.8, '#f3f0c5aa', null, 1, -.6);
      oval(-39, -35, 4.5, 2.8, '#f3f0c5aa', null, 1, .6);
      oval(-44, -38, 2.6, 2.5, '#a8a77b');
      path('M-46-40-48-43m6 3 2-3', null, '#d9d5a5', .8);
      path('M-59-42l-5-4m26-3 1-5', null, '#fff2b659', 1);
    } else {
      // The leaf has a midrib, lobed outline and curling stalk: unmistakably
      // organic beside Rabbit's straight pole and triangular cloth pennant.
      path('M25 0Q44-7 47-28M-24 1q-6 16-13 17', null, '#709a7e', 9);
      oval(47, -29, 7, 6, '#b1cda0', ink, 1);
      at(49, -33, .75, .17 + wave * .17, () => {
        path('M0 5Q9-13 5-34', null, '#b2bc83', 2.4);
        path('M5-31-1-29-8-39-13-35-19-51-12-54-9-64-1-60 6-68 10-58 20-60 18-48 25-44 15-35 12-30Z', wash(-12, -65, 12, -28, '#d5cf8f', '#8fad7f'), '#6e9271', 1.3);
        path('M5-32 5-60M5-43-9-50m14 1 11-6', null, '#ecdfad', 1.1);
      });
      path('M-41 14q-7 4-11-1m4 5-8 1', null, '#b5cfa0', 3.5);
    }
  });
  c.restore();

  // A small pop, never an alarming wall of spray. The final rings remain.
  if (splash > .05) {
    c.save();
    c.globalAlpha = splash * .8;
    for (const [x, y, s] of [[486, 330, .7], [622, 329, .6], [497, 345, .5], [609, 347, .6]]) {
      path(`M${x} ${y}q-6-13 0-20q8 11 0 20Z`, '#bbd6bd', '#dbe5c4', .8);
    }
    c.restore();
  }
  path('M502 359q22-4 40-1m24 2q20 3 37-2', null, '#e3dfb766', 1.1);
  c.restore();
}

export function drawDucklings(c, pennant, t, arrival) {
  const a = clamp(arrival);
  if (!a) return;
  const cloth = /^#[\da-f]{6}$/i.test(pennant) ? pennant : '#d7ac68';
  const {path, oval, wash, at} = kit(c);
  const rhythm = Math.sin((Number(t) || 0) * 5) * (1 - a);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = a;

  // Swim to the right, in the open water left of Rabbit's docked hull.
  // Give each cloth its own strip of sky, even on a narrow screen.
  for (let i = 0; i < 3; i++) {
    const x = 46 + i * 77 - 80 * (1 - a), y = 304 + (i === 1 ? 16 : 0) + rhythm * (i % 2 ? 1.6 : -1.6);
    const flipped = i === 1;
    oval(x, y + 20, 30, 4.7, '#b7c6a82c');
    path(`M${x-32} ${y+21}q-14-4-26 0m25 5q-14-2-23 0`, null, '#c5d2b46b', 1.2);
    at(x, y, .87, 0, () => {
      path('M-19 3Q-37 0-36-16Q-27-9-16-10Z', '#dfb66f', '#9b8053', 1);
      path('M-26-1Q-22-24 4-20Q24-17 25 4Q24 25-3 25Q-25 24-26-1Z', wash(-19, -23, 15, 24, '#f4d99a', '#d2a85f'), '#957e51', 1.3);
      // Tuck the staff under the wing. The wind is the same for all
      // three. Only the middle duck has tied the gold hem on top.
      const top = -123 + rhythm * 2;
      const staff = `M-9 0L-12 ${top - 5}`;
      path(staff, null, '#42283a', 6.5);
      path(staff, null, '#efb451', 3.7);
      at(-12, top, 1, rhythm * .06, () => {
        oval(0, -6, 5.8, 5.8, '#ffcf61', '#492c36', 2.8);
        oval(-1.6, -7.5, 2.4, 2.4, '#fffae5');
        if (flipped) {
          c.translate(0, 45);
          c.scale(1, -1);
        }
        const flag = 'M1 0C21 -8 36 4 67 -13Q44 27 1 45Z';
        path(flag, cloth, '#342337', 8);
        path(flag, null, '#fff2c2', 3);
        path('M3 40Q37 26 60 -4', null, '#ffca4f', 6);
        path('M7 5Q20 2 30 4', null, '#fff5d375', 3);
      });
      path('M-17-3Q-3-15 11 0Q4 13-12 8Z', '#efd18d', '#b49a63', 1);
      path('M-11 1q9 5 17 0', null, '#ffe5ac', 1.1);
      path('M4-13Q-2-33 12-40Q29-47 38-32Q48-16 32-5Q18 4 9-5Z', wash(5, -42, 34, 1, '#ffe8ae', '#e2bf79'), '#9b8354', 1.3);
      path('M10-38 9-46 17-42 23-48 25-39', null, '#e8c57c', 1.7);
      oval(27, -27, 5.8, 7.1, '#fff0c6');
      oval(28.5, -26, 3.5, 5.3, '#4c5543');
      oval(29.5, -28, 1.1, 1.5, '#fff9e2');
      path('M21-37q7-4 13 0', null, '#9b814d', 1.2);
      oval(34, -15, 6, 3.7, '#e5a486');
      path('M37-24q18-3 20 5-7 7-19 4Z', '#dfad5c', '#a18450', 1);
      path('M42-18q6 1 10-1', null, '#ffe9b3', .8);
      path('M-3 24l-6 4m16-5 8 4', null, '#b78e52', 1.8);
    });
    path(`M${x-17} ${y+22}q19 4 37-1`, null, '#e4dfb780', 1);
  }
  c.restore();
}
