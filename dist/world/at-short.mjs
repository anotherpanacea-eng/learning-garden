// Short reading versions kept beside the full wording (reading-load batch 1).
// A content object may carry `atShort`: a map from a dotted path inside that
// object ("letter.1", "rain.wall") to the line shown when the farm's reading
// choice is Short. The full wording stays where it is and is what Full story
// and Original clues show. Reading never changes numbers or math settings.

export function atReading(content, reading) {
  const overlay = content?.atShort;
  if (reading !== 'short' || !overlay || typeof overlay !== 'object') return content;
  const copy = structuredClone(content);
  for (const [path, text] of Object.entries(overlay)) {
    if (typeof text !== 'string') continue;
    const keys = path.split('.');
    const last = keys.pop();
    let node = copy;
    for (const key of keys) node = node?.[key];
    if (node && typeof node[last] === 'string') node[last] = text;
  }
  return copy;
}

// Ink dialogue keeps one line per #line id. The Short table is keyed by that id.
export function shortLine(table, lineId, reading) {
  if (reading !== 'short' || !lineId || !table || typeof table !== 'object') return null;
  const text = table.lines?.[lineId];
  return typeof text === 'string' && text.trim() ? text : null;
}
