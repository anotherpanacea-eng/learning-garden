// A complete quay record only up to the stated cutoff. Compare times,
// never break a tie by the order of the illustrations.
export const editions = {
  bell: {title: 'Find the bell', times: {reed: 9, bell: 10, apple: 11}},
  first: {title: 'First sailing', times: {reed: 9, bell: 10, apple: 11}, choices: ['reed', 'apple', 'blank']},
  late: {title: 'Late bell', times: {reed: 9, apple: 11, bell: 12}, choices: ['blank', 'reed', 'apple']},
  stamp: {title: 'Same stamp', times: {apple: 10, bell: 10, reed: 11}, choices: ['apple', 'blank', 'reed']},
  ducks: {title: 'Garden report', counts: {Mon: 2, Tue: null, Wed: 0}, choices: ['Mon', 'Tue', 'Wed']},
};

export const names = {
  reed: 'Reed boat', apple: 'Apple boat', blank: 'Name still missing', bell: 'Bell',
  Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday',
};

export function reviewEdition(key, phrase, marks, choice) {
  const {times, choices, counts} = editions[key];
  const selected = new Set(marks);
  if (!choices) {
    return selected.has('bell') && selected.size === 1
      ? {line: 'The bell rang at 10. The reed boat left before it. The apple boat left after it.'}
      : {hint: 'Find the ringing bell between the two departures.'};
  }
  if (phrase !== 'clue') return {hint: counts
    ? 'Which words tell us both that someone looked and how many ducks they saw?'
    : 'Underline the words that tell you which trip to look for.'};
  if (selected.size > 2) return {hint: 'Keep two marks. Tap one again to take it off.'};
  if (counts) {
    if (selected.size !== 2 || ![0, null].every(n => [...selected].some(day => counts[day] === n))) {
      return {hint: 'Mark the two days to compare. Find a zero and a dash.'};
    }
    if (!choice) return {hint: 'Which day can Pip print?'};
    if (counts[choice] === null) return {hint: 'A dash means nobody checked. There may have been ducks.'};
    if (counts[choice] !== 0) return {hint: 'Ducks were counted that day. Look for a count of zero.'};
    return {line: names[choice] + ' · The pond was checked. No ducks in sight.'};
  }
  const boats = ['reed', 'apple'].sort((a, b) => times[a] - times[b]);
  const sailing = boats.find(boat => times[boat] > times.bell);
  const evidence = sailing || boats[1];
  if (!selected.has('bell')) return {hint: 'Mark the bell. The report counts from that sound.'};
  if (selected.size !== 2 || !selected.has(evidence)) {
    const other = boats.find(boat => selected.has(boat) && boat !== evidence);
    if (!other) return {hint: sailing ? 'Pair the bell with one boat. Which left after the bell?' :
      'Both sailed earlier. Mark the last sailing and the bell.'};
    if (!sailing) return {hint: 'One more boat sailed before the bell. Pair the last sailing with the bell.'};
    return {hint: times[other] === times.bell
      ? 'Those stamps show the same time. Which stamp comes later?'
      : 'That boat left before the bell. Compare its time with the other boat’s.'};
  }
  if (!choice) return {hint: 'What can Pip print with these two marks?'};
  if (!sailing) return choice === 'blank'
    ? {line: 'Lantern boat · ______. Both boats left before noon. Please send the next sailing time and boat name.'}
    : {hint: 'The bell rang at noon. The record stops there. Can we name the next boat yet?'};
  if (choice === 'blank') return {hint: 'The log does show a departure after the bell. Check your marks.'};
  if (choice !== sailing) return {hint: 'Compare the boat you named with the later time you marked.'};
  return {line: names[sailing] + ' takes the lanterns! The bell rang at ' + times.bell + ' and that boat left at ' + times[sailing] + '.'};
}
