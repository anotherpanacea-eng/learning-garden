// Equal steps on paper. No elapsed time, weather input or learner history.
export function pathsAt(lengths, steps) {
  const first = Math.min(...lengths);
  return lengths.map(length => ({
    left: Math.max(length - steps, 0),
    walked: Math.min(length, steps),
    first: steps >= first && length === first,
  }));
}

export const histories = [[1, 3, 5], [1, 3, 2], [1, 4, 2]];
export const rainOrder = ['Drops join', 'Rain falls', 'Water gathers'];
export const knocks = [[1, 4], [4, 1]];
