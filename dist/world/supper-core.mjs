// A scoop stays together. An overfull plate leaves that scoop in the bowl.
export function scoop(plates, index, amount) {
  if (!Number.isInteger(index) || index < 0 || index >= plates.length || ![-1, 1, 2].includes(amount)) return plates;
  const count = plates[index] + amount;
  if (count < 0 || count > 5) return plates;
  return plates.map((n, i) => i === index ? count : n);
}

export function serve(plates, bites) {
  const total = plates.reduce((sum, n) => sum + n, 0);
  if (total === 0) return 'empty';
  if (total < plates.length * bites) return 'short';
  if (total > plates.length * bites) return 'over';
  return plates.every(n => n === bites) ? 'served' : 'uneven';
}

// Keep a table, independent of today's orders.
export function readSupper(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const {guests, bites} = value;
  if (Number.isInteger(guests) && guests >= 1 && guests <= 4 &&
      Number.isInteger(bites) && bites >= 1 && bites <= 5) return {guests, bites};
}
