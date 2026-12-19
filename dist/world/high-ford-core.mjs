// The posts stay put. Turning around changes both the order and the side we see.
const posts = [{colour: 'Blue', side: 'left'}, {colour: 'Gold', side: 'right'}];
export const marks = ['ribbon', 'cairn', 'guide'];
export const start = () => ({at: 0, home: false, dead: null, mark: null});

export function post({at, home}) {
  const fork = posts[at];
  if (!fork || !home) return fork;
  return {colour: fork.colour, side: fork.side === 'left' ? 'right' : 'left'};
}

export function step(state, action) {
  const {at, home, dead, mark} = state;
  if (dead) return action === 'back' ? {...state, dead: null} : null;
  if (at === -1) return action === 'again' ? {...start(), mark} : null;
  if (at === 3) {
    if (action === 'ferry') return {...state, at: -1, home: true};
    if (action === 'return') return {...state, at: 2, home: true};
  }
  const direction = home ? -1 : 1;
  if (action === 'back') {
    if (!home && !at) return null;
    const previous = at - direction;
    return {...state, at: previous, home: home && previous < 3};
  }
  if (at === 2) {
    if (marks.includes(action)) return {...state, mark: action};
    if (action !== 'cross' || !mark) return null;
  } else {
    const fork = post(state);
    if (!fork || !['left', 'right', 'guide'].includes(action)) return null;
    if (action !== 'guide' && action !== fork.side) return {...state, dead: action};
  }
  return {...state, at: at + direction};
}
