import {ACT5_CHANGES, ACT5_LIMITS, ACT5_PATHS} from './first-page-core.mjs';
import {worldStoryView} from './story-layer-core.mjs';

// The story layer reads earlier codes by shape. A choice from an older
// version still counts even when we can't supply a label for it.
function summary(act, path) {
  const project = ACT5_PATHS.includes(path) ? act.projects[path] : null;
  const change = project?.change ?? null;
  const limit = project?.limit ?? null;
  return {
    made: project?.made === true, change, limit,
    complete: act.completePaths.includes(path),
    historical: (change !== null && !ACT5_CHANGES.includes(change)) ||
      (limit !== null && !ACT5_LIMITS[path].includes(limit)),
  };
}

export function pathProgress(story, path) {
  return summary(worldStoryView(story).act5, path);
}

export function bindablePaths(story) {
  return worldStoryView(story).act5.completePaths;
}

export function seasonCodeForMonth(month) {
  if (!Number.isInteger(month) || month < 0 || month > 11) return null;
  if (month < 2 || month === 11) return 'winter';
  if (month < 5) return 'spring';
  return month < 8 ? 'summer' : 'autumn';
}

export function actFiveWorldView(story, rawStory = story, visitMonth = 0) {
  const {act5} = worldStoryView(story, rawStory);
  const paths = ACT5_PATHS.map(id => ({id, ...summary(act5, id)}));
  // A portable copy may retain the ending but omit older step codes.
  // Never substitute the currently active project for the bound page.
  const kept = paths.find(p => p.id === act5.kept && p.complete);
  return {
    ...act5, paths,
    activePath: ACT5_PATHS.includes(act5.path) ? act5.path : null,
    pageNeedsRecovery: act5.started && !act5.page,
    bindablePaths: act5.completePaths,
    keptSummary: act5.ended && kept ? kept : null,
    frozen: act5.ended,
    seasonCode: seasonCodeForMonth(visitMonth),
  };
}
