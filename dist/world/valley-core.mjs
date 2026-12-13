// Only codes travel with the farm. A damaged errand cannot close a farm.
const colours = new Set(['coral', 'blue', 'leaf']);
const phases = new Set(['paper', 'candle', 'hang', 'cloth', 'trim', 'fly', 'dusk']);

export function readDay(value) {
  if (!value || !phases.has(value.phase)) return undefined;
  const {phase, lantern, pennant, colour} = value;
  const day = {phase};
  if (colours.has(lantern)) day.lantern = lantern;
  if (colours.has(pennant)) day.pennant = pennant;
  if (['candle', 'hang', 'trim', 'fly'].includes(phase)) {
    if (colours.has(colour)) day.colour = colour;
    else day.phase = ['candle', 'hang'].includes(phase) ? 'paper' : 'cloth';
  }
  return day;
}

export function advanceDay(day = {phase: 'paper'}, action, colour) {
  const {lantern, pennant} = day;
  // Keep is a decision about one object already in the world. It never
  // stands in for choosing a colour halfway through making another one.
  if (action === 'keep-lantern' && day.phase === 'paper' && colours.has(lantern)) {
    return {...day, phase: 'cloth'};
  }
  if (action === 'keep-pennant' && day.phase === 'cloth' && colours.has(pennant)) {
    return {...day, phase: 'dusk'};
  }
  if (day.phase !== action) return null;
  switch (action) {
    case 'paper':
    case 'cloth':
      return colours.has(colour) ? {...day, colour, phase: action === 'paper' ? 'candle' : 'trim'} : null;
    case 'candle': return {...day, phase: 'hang'};
    case 'hang': return {phase: 'cloth', lantern: day.colour, pennant};
    case 'trim': return {...day, phase: 'fly'};
    case 'fly': return {phase: 'dusk', lantern, pennant: day.colour};
    case 'dusk': return {phase: 'paper', lantern, pennant};
    default: return null;
  }
}
