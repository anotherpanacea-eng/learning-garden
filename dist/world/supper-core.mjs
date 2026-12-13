// A scoop stays together. An overfull plate leaves that scoop in the bowl.
export function scoop(plates, index, amount) {
  if (!Number.isInteger(index) || index < 0 || index >= plates.length || ![-1, 1, 2].includes(amount)) return plates;
  const count = plates[index] + amount;
  if (count < 0 || count > 5) return plates;
  return plates.map((n, i) => i === index ? count : n);
}

// A failed pass leaves both dishes alone, including when the second is full.
export function move(plates, from, to) {
  if (from === to) return plates;
  const lifted = scoop(plates, from, -1);
  if (lifted === plates) return plates;
  const placed = scoop(lifted, to, 1);
  return placed === lifted ? plates : placed;
}

export function serve(plates, bites) {
  const total = plates.reduce((sum, n) => sum + n, 0);
  if (total === 0) return 'empty';
  if (total < plates.length * bites) return 'short';
  if (total > plates.length * bites) return 'over';
  return plates.every(n => n === bites) ? 'served' : 'uneven';
}

// Prefer swapping the number of plates and the size of each share.
// For two pairs, try four friends with one apiece.
export function anotherTable({guests, bites}) {
  for (const count of [bites, 4, 3, 2, 1]) {
    if (count === guests) continue;
    const other = readSupper({guests: count, bites: guests * bites / count});
    if (other) return other;
  }
}

// Keep a table, independent of today's orders.
export function readSupper(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const {guests, bites} = value;
  if (Number.isInteger(guests) && guests >= 1 && guests <= 4 &&
      Number.isInteger(bites) && bites >= 1 && bites <= 5) return {guests, bites};
}
