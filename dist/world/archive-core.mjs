const choices = ['photo', 'dates', 'neither'];

// Only this optional detail code travels with a farm; answers stay at the desk.
export function readBookmark(value) {
  return ['boat', 'windows', 'rail'].includes(value) ? value : null;
}

export function stamp(slip, choice) {
  if (!slip || !choices.includes(choice) || !choices.includes(slip.answer) ||
      typeof slip.reasons?.[choice] !== 'string' || !slip.reasons[choice].trim()) return null;
  return {fits: choice === slip.answer, reason: slip.reasons[choice]};
}
