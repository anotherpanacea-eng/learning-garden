const level = n => Number.isInteger(n) && n >= 0 && n <= 5;
const seals = new Set(['shell', 'leaf', 'star']);
const record = x => x && typeof x === 'object' && !Array.isArray(x);

export function readMarsh(value) {
  if (!record(value)) return;
  const {morning, later} = value;
  if (level(morning) && level(later)) return {morning, later};
}

export function pinClip(morning, clip) {
  if (!level(morning) || !level(clip)) return null;
  return clip === morning ? 'pin' : clip > morning ? 'above' : 'below';
}

export function changeAtPost(pair) {
  if (!readMarsh(pair)) return null;
  const {morning, later} = pair;
  return later === morning ? 'same' : later > morning ? 'higher' : 'lower';
}

// The brass window frames a space. It does not measure a precise height.
// Both supplied drawings have a mark strictly inside one of the spaces.
export function frameMark(band, mark) {
  if (!level(band) || band > 4 || !Number.isFinite(mark) || mark <= 0 || mark >= 5 ||
      Number.isInteger(mark)) return null;
  return mark < band ? 'above' : mark > band + 1 ? 'below' : 'print';
}

// Only the two physical envelopes survive. Preserve either if the other
// cannot be read, including when the new letter is still in the satchel.
export function readMail(value) {
  if (!record(value)) return;
  const {carried, delivered} = value;
  const kept = {};
  if (seals.has(carried)) kept.carried = carried;
  if (seals.has(delivered)) kept.delivered = delivered;
  if (kept.carried || kept.delivered) return kept;
}

export function sealLetter(mail, seal) {
  const old = readMail(mail);
  if (!seals.has(seal) || seal === old?.carried) return null;
  return {...old, carried: seal};
}

export function giveToDot(mail, location) {
  const letter = readMail(mail);
  if (location !== 'ferry' || !letter?.carried) return null;
  return {delivered: letter.carried};
}
