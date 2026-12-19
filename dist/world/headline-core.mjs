// The word tray is local to this page. Grammar changes with the lead, while
// the evidence and the editorial decision stay independent of reading support.
export const details = {
  boats: 'boats beside buildings',
  boards: 'a wooden railing on the left',
};

export function photoDraft(lead, claim, detail) {
  if (claim === 'rain') {
    if (lead === 'ask') return {
      line: 'How long did it rain in Paris?',
      reply: 'Print the question. A photo catches one moment. A rain record could tell us more.',
    };
    if (lead === 'guess') return {
      line: 'It might have rained for a week.',
      reply: 'That’s a possible guess. One photo can’t tell us how many days. Try asking about the rain.',
    };
    return {
      line: 'This photo proves it rained for a week.',
      reply: 'Where are the seven days? A photo shows one moment. Try a detail you can see or ask a question.',
    };
  }
  const sight = details[detail];
  if (lead === 'show') return {
    line: 'This photo shows ' + sight + '.',
    reply: 'Ready for print. Readers can point to ' + sight + ' in the photo.',
  };
  return {
    line: lead === 'ask' ? 'Can you see ' + sight + '?' : 'There might be ' + sight + '.',
    reply: 'Look again. You can see ' + sight + '. Tell readers what you saw, or ask about something the picture can’t settle.',
  };
}

export function dispatchDraft(lead, claim) {
  if (lead === 'hold') return {
    line: 'Did any reeds reach past the post at noon?',
    reply: 'Hold the story. Send the question to someone else who was at the post at noon. Compare the two accounts before printing.',
  };
  const past = claim === 'past';
  const words = past ? 'reeds reached past the post at noon.' : 'no reeds reached past the post at noon.';
  if (lead === 'keeper') return {
    line: 'The orchard keeper says ' + words,
    reply: past
      ? 'Ready for print. We can report what the keeper said. We still need another witness to check it.'
      : 'The keeper reports reeds past the post. The word “no” turns that report upside down.',
  };
  return {
    line: words[0].toUpperCase() + words.slice(1),
    reply: past
      ? 'Who saw them? We have just one report. Name the person who sent it or check with someone else.'
      : 'The keeper reports reeds past the post at noon. Your line says the opposite. Check the note.',
  };
}
