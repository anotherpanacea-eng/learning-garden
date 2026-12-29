// Two slots. A new reader gets a copy, even if the first note was supplied.
export function revision(first, books = false) {
  const draft = first.what && first.why ? {...first} : books ?
    {what: 'poems', why: 'quick'} : {what: 'queue', why: 'wait'};
  return {draft, edit: {...draft}};
}

// Replies say what the bench does for this visitor. Any question left in a
// reply names the tiles that answer it, so the player always has a next tap.
export function benchReply({what, why}, carter) {
  if (what === 'path') return 'A bench in the middle path blocks the barrow’s way. ' +
    'Which place tile keeps the bench out of the path?';
  if (!what || !why) return '';
  if (why === 'there') return (what === 'stage' ? 'The queue is by the door. ' : '') +
    'That says where the queue is. ' + (carter ? 'Which reason tile says what the barrow needs?' :
      'Which reason tile says how the bench helps the visitor?');
  if (why === 'colour') return carter ?
    'A color doesn’t make room for wheels. Which reason tile says what the barrow needs?' :
    'A color can’t rest sore feet. Which reason tile says how the seat helps?';
  if (why === 'clear') return carter ?
    'There’s room for both wheels. The carter pushes the barrow straight past.' :
    'The path stays clear, but the tired visitor needs a seat for the wait. ' +
    'Which reason tile says how the seat helps?';
  if (carter) return 'That reason is for the tired visitor. Which reason tile says what the barrow needs?';
  return why === 'wait' ? 'The visitor can rest those sore feet while the line inches along.' :
    'The visitor can sit and watch the line, then get up when it moves.';
}

const same = (a, b) => a.what === b.what && a.why === b.why;
export const carterFits = ({what, why}) => what !== 'path' && !!what && why === 'clear';

// What happens when a note is handed over in Change the visitor. A revision
// that still matches the draft is not taken: there is nothing new in it yet.
export function giveReply(kind, draft, edit) {
  if (kind === 'revision' && same(draft, edit)) return {taken: false,
    text: 'The revision still matches the draft word for word. Change a tile for the carter first.'};
  const note = kind === 'draft' ? draft : edit;
  const text = 'The hall manager takes the ' + kind + '. ' + (carterFits(note) ?
    'The bench stays by the side, and the barrow rolls through.' : note.what === 'path' ?
      'The bench blocks the path. The carter still needs room to push the barrow past.' : kind === 'draft' ?
      'It was written for the tired visitor and says nothing about the barrow.' :
      'The bench is out of the way. Which reason tile tells the carter there’s room for the barrow?');
  return {taken: true, text};
}

// A reason that fits the time gets a reply that says so. A true reason that
// misses the time, or a cover that says nothing about time, gets its own reply.
export function bookReply({what, why}, evening) {
  if (!what || !why) return '';
  if ((why === 'quick') !== (what === 'poems')) return 'Which book does that reason describe?';
  if (why === 'dragon') return 'The dragon is on the cover, but a cover doesn’t say how long a book takes. ' +
    'Which reason tile is about time?';
  if (evening) return what === 'novel' ?
    'One very long story fills the whole evening.' :
    'Each poem is quick, but the performer wants one long story tonight. Which book is one long story?';
  return what === 'poems' ?
    'Each poem is quick to finish, so the performer can read one before the next scene.' :
    'It is very long, too long to finish before the next scene. Which book fits a short break?';
}
