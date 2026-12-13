// A still reach at dawn. Timing belongs to the picture, never to the player.
// With the duck paddling steadily, vary only the push on the paper boat.
// All three pushes use the same clock and the same two marks on the water.
const factor = [0, .73, 1, 1.38];
const crossing = 2250;

export function raceTime(strength) {
  return crossing / Math.max(1, factor[strength]) + 700;
}

export function raceAt(direction, strength, elapsed) {
  const end = raceTime(strength) - 700;
  const paddled = Math.max(0, Math.min(end, elapsed)) / crossing;
  const start = direction === 1 ? 244 : 556;
  const finish = direction === 1 ? 678 : 122;
  const x = distance => start + (finish - start) * distance;
  return {
    finish,
    bow: x(paddled * factor[strength]),
    beak: x(paddled),
    reveal: Math.max(0, Math.min(1, (elapsed - end) / 700)),
  };
}

// Use displacement, not speed. A short tap keeps the original story.
export function windChoice(dx, dy, width) {
  const distance = Math.abs(dx);
  if (Math.max(distance, Math.abs(dy)) <= 9) return 0;
  if (distance < Math.abs(dy) || width <= 0) return -1;
  return distance < width * .21 ? 1 : distance < width * .42 ? 2 : 3;
}
