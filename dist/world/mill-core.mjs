// One length is the space between two marks. Both banks and the rule
// share a zero. A runway works even if the plank does not fit exactly.
export function crossing(span, length) {
  if (!Number.isInteger(span) || span < 1 || span > 5 ||
      !Number.isInteger(length) || length < 0 || length > 5) return null;
  if (length < span) return 'short';
  return length === span ? 'fit' : 'long';
}

// A bridge is a placed object, not an answer to the current pack.
// Read it independently from both the errands and the repairs.
export function readBridge(value) {
  if (!value || Array.isArray(value) || typeof value !== 'object') return undefined;
  const {span, length} = value;
  if (Number.isInteger(span) && Number.isInteger(length) &&
      span >= 1 && span <= length && length <= 5) return {span, length};
  return undefined;
}
