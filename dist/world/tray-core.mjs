// Spec 676 · Bramble's curiosity tray: the pure parts.
// Stamps, looks and ribbon guesses are never stored. The offered sign lasts for
// this visit only (§6 fallback): it lives beside the round object, not in a save.

export const STAMPS = ['real', 'story', 'cant'];
export const SIGNS = ['ask-library', 'lovely-stones', 'dinosaurs-real'];
export const MARSH_LINE = 'Bramble is looking for more stones by the bank.';
export const FAR = 7; // the slot beyond all three folds
export const FOLD = 4; // the first fold: from here on, every slot is before any people

const signs = new WeakMap();

export function visitSign(round) {
  return round && typeof round === 'object' ? signs.get(round) : undefined;
}

// A real farm change starts a new visit; a cancelled switch or a kept visit does not.
export function endVisit(round) {
  if (round && typeof round === 'object') signs.delete(round);
}

export function offerSign(round, code) {
  if (!SIGNS.includes(code) || !round || typeof round !== 'object') return false;
  signs.set(round, code);
  return true;
}

export function reply(content, thing, stamp) {
  return content.replies[thing]?.[stamp];
}

// Where the tag ends up after Bramble unrolls the ribbon is always the same.
// Only her words depend on where the player hung it: any fold is before people too.
export function unroll(content, slot) {
  return {slot: FAR, words: slot >= FOLD ? content.ribbon.far : content.ribbon.near};
}

export const step = (slot, by) => Math.max(0, Math.min(FAR, slot + by));

// The marsh stop keeps its water text in full; the sign only adds a line after it.
export function marshText(water, round) {
  return visitSign(round) ? water + ' ' + MARSH_LINE : water;
}
