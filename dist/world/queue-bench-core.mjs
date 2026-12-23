// Two slots. A new reader gets a copy, even if the first note was supplied.
export function revision(first, books = false) {
  const draft = first.what && first.why ? {...first} : books ?
    {what: 'poems', why: 'quick'} : {what: 'queue', why: 'wait'};
  return {draft, edit: {...draft}};
}

export function benchReply({what, why}, carter) {
  if (what === 'path') return 'Can the barrow get through with the bench there?';
  if (!what || !why) return '';
  if (why === 'there') return (what === 'stage' ? 'The queue is by the door. ' : '') +
    'What about the queue helps the visitor?';
  if (why === 'colour') return 'How does the colour help this visitor?';
  if (why === 'clear') return carter ?
    'There’s room for both wheels. What else could come along the path?' :
    'How does the seat help with the wait?';
  if (carter) return 'What does the carter need for the barrow?';
  return why === 'wait' ? 'The visitor can rest those sore feet. How will they know when it’s their turn?' :
    'The visitor can watch the line from the bench. When should they get up?';
}

export function bookReply({what, why}, evening) {
  if (!what || !why) return '';
  if ((why === 'quick') !== (what === 'poems')) return 'Which book does that reason describe?';
  return evening ? 'How does that fit a whole evening with one story?' :
    'How does that fit the time before the next scene?';
}
