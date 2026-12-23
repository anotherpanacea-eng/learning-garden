// Spec 98's four external links. Check the drawing before the switch:
// the model won't test a pair of leads sharing a lamp contact.
export const links = ['P–S', 'P–T', 'N–S', 'N–T'];

export function inspectPlan(mask, closed) {
  const pairs = [], shared = [];
  if ((mask & 5) === 5) pairs.push('P–S and N–S meet at S'), shared.push('S');
  if ((mask & 10) === 10) pairs.push('P–T and N–T meet at T'), shared.push('T');
  if (pairs.length) {
    // Name the shared contact, so one bypass never reads as two wires to remove.
    const fix = shared.length === 1 ? `Remove one of the two wires at ${shared[0]}.` : 'Remove one wire at S and one at T.';
    return {state: 'paused', reason: `Paused. ${pairs.join('. ')}. That drawing would skip the lamp with the switch closed. ${fix}`};
  }
  const missing = {
    0: 'Draw a wire from each cell end to a different lamp contact.',
    1: 'The return wire from T to N is missing.',
    2: 'The return wire from S to N is missing.',
    3: 'Both wires come from P. Remove one, then join N to the free lamp contact.',
    4: 'P still needs a wire to T.',
    8: 'P still needs a wire to S.',
    12: 'Both wires come from N. Remove one, then join P to the free lamp contact.',
  };
  if (!closed || missing[mask]) {
    const gap = closed ? '' : 'The switch leaves a gap after P. ';
    return {state: 'open', reason: ('Lamp off. ' + gap + (missing[mask] || '')).trim()};
  }
  const [first, second] = mask === 6 ? ['T', 'S'] : ['S', 'T'];
  return {state: 'glow', reason: `Light on the quay! Trace P through the closed switch to ${first}, through the lamp to ${second}, then back to N. The cell completes the loop.`};
}
