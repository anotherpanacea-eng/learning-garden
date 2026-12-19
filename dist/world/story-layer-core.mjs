// Spec 681: shared world story layer (Acts III-VI) and Spec 249 arriving-later rules.
// Engine-free pure core; imports only ./first-page-core.mjs and ./loft-core.mjs.
import {
  ARRIVALS, INHERITED_READS, ACT3_CHAPTERS, ACT4_CHAPTERS, ACT4_PLANS,
  ACT5_PATHS, ACT5_CHANGES, ACT5_LIMITS, ACT6_PLANS,
  readArrival, readActs, hasPageOneRead, readStory, openAt,
} from './first-page-core.mjs';
import {offers as actTwoOffers, canCelebrate} from './loft-core.mjs';

export {
  ARRIVALS, INHERITED_READS, ACT3_CHAPTERS, ACT4_CHAPTERS, ACT4_PLANS,
  ACT5_PATHS, ACT5_CHANGES, ACT5_LIMITS, ACT6_PLANS,
  readArrival, readActs, hasPageOneRead,
};

const KNOWN_ACTS = Object.freeze(['III', 'IV', 'V', 'VI']);
const LATER_PLAN = /^[a-z][a-z-]{0,39}$/;
const ELIGIBLE_ONLY_KEYS = new Set(['reading', 'nile', 'cards', 'bow', 'globe']);
const plain = value => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

function mergeClosedArray(prevValue, nextArray, knownVocabulary) {
  if (!Array.isArray(prevValue)) return clone(nextArray);
  const unknownPrev = prevValue.filter(item => !knownVocabulary.includes(item));
  return unknownPrev.length ? [...clone(nextArray), ...clone(unknownPrev)] : clone(nextArray);
}

function clone(value) {
  return value === undefined ? undefined : structuredClone(value);
}

function canonicalAdd(existing, item, allowed) {
  const set = new Set(Array.isArray(existing) ? existing.filter(code => allowed.includes(code)) : []);
  set.add(item);
  return allowed.filter(code => set.has(code));
}

function isNonEmptyProgressValue(value) {
  if (value === undefined || value === null || value === false || value === 0 || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (plain(value)) return Object.keys(value).length > 0;
  return true;
}

export function canChooseArrival(rawStory) {
  if (rawStory === undefined || rawStory === null) return true;
  if (!plain(rawStory)) return false;
  if (Object.hasOwn(rawStory, 'arrival')) return false;
  if (Object.hasOwn(rawStory, 'acts')) {
    if (!plain(rawStory.acts) || Object.keys(rawStory.acts).length > 0) return false;
  }
  for (const [key, value] of Object.entries(rawStory)) {
    if (key === 'arrival' || key === 'acts' || ELIGIBLE_ONLY_KEYS.has(key)) continue;
    if (isNonEmptyProgressValue(value)) return false;
  }
  return true;
}

export function chooseArrival(rawStory, choice) {
  if (!ARRIVALS.includes(choice)) return null;
  if (plain(rawStory) && plain(rawStory.arrival) && rawStory.arrival.choice === choice) {
    return rawStory;
  }
  if (!canChooseArrival(rawStory)) return null;
  const base = plain(rawStory) ? clone(rawStory) : {};
  return {...base, arrival: {choice}};
}

export function markInheritedRead(story, item) {
  if (!INHERITED_READS.includes(item)) return null;
  const arrival = readArrival(story?.arrival);
  if (!arrival || arrival.choice === 'storm') return null;
  if (arrival.choice === 'mended' && item !== 'page1') return null;
  if (arrival.pages?.includes(item)) return story;
  const pages = canonicalAdd(arrival.pages, item, INHERITED_READS);
  return {...clone(story), arrival: {choice: arrival.choice, pages}};
}

export function openUpstreamLetter(story) {
  if (!plain(story)) return null;
  if (story.celebrated === true) {
    const acts = readActs(story.acts) ?? {};
    if (acts.III?.letterOpened === true) return story;
    const next = clone(story);
    next.acts = {...(plain(next.acts) ? next.acts : {}), III: {...(plain(next.acts?.III) ? next.acts.III : {}), letterOpened: true}};
    return next;
  }
  const arrival = readArrival(story.arrival);
  if (arrival?.choice === 'letter') return markInheritedRead(story, 'letter');
  return null;
}

export function storyPlanKind(rawStory) {
  const iv = plain(rawStory?.acts?.IV) ? rawStory.acts.IV : null;
  if (!iv || !Object.hasOwn(iv, 'plan')) {
    return {kind: 'absent', plan: null};
  }
  const value = iv.plan;
  if (ACT4_PLANS.includes(value)) return {kind: 'known', plan: value};
  if (typeof value === 'string' && LATER_PLAN.test(value)) return {kind: 'later', plan: value};
  return {kind: 'malformed', plan: null};
}

function hasUpstreamLetterRead(clean) {
  const earned = clean?.celebrated === true && clean?.acts?.III?.letterOpened === true;
  const inherited = clean?.arrival?.choice === 'letter' && Boolean(clean.arrival.pages?.includes('letter'));
  return earned || inherited;
}

export function startAct(story, act) {
  if (!KNOWN_ACTS.includes(act)) return null;
  const clean = readStory(story) ?? {};
  const acts = clean.acts ?? {};
  if (acts[act]?.started === true) return story;
  const next = plain(story) ? clone(story) : {};
  const nextActs = plain(next.acts) ? {...next.acts} : {};

  if (act === 'III') {
    if (!hasUpstreamLetterRead(clean)) return null;
    nextActs.III = {...(plain(nextActs.III) ? nextActs.III : {}), started: true};
    return {...next, acts: nextActs};
  }
  if (act === 'IV') {
    if (acts.III?.started !== true || acts.III?.ended !== true || acts.III?.page !== true) return null;
    nextActs.IV = {...(plain(nextActs.IV) ? nextActs.IV : {}), started: true, page: true};
    return {...next, acts: nextActs};
  }
  if (act === 'V') {
    if (acts.IV?.started !== true || acts.IV?.ended !== true) return null;
    nextActs.V = {...(plain(nextActs.V) ? nextActs.V : {}), started: true, page: true};
    return {...next, acts: nextActs};
  }
  if (act === 'VI') {
    if (acts.V?.started !== true || acts.V?.ended !== true) return null;
    nextActs.VI = {...(plain(nextActs.VI) ? nextActs.VI : {}), started: true};
    return {...next, acts: nextActs};
  }
  return null;
}

export function offerChapter(story, act, chapter) {
  const allowed = act === 'III' ? ACT3_CHAPTERS : act === 'IV' ? ACT4_CHAPTERS : null;
  if (!allowed || !allowed.includes(chapter)) return null;
  const clean = readStory(story) ?? {};
  const current = clean.acts?.[act];
  if (current?.started !== true) return null;
  if (current.offers?.includes(chapter)) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  const nextAct = {...(plain(nextActs[act]) ? nextActs[act] : {})};
  nextAct.offers = canonicalAdd(current.offers, chapter, allowed);
  nextActs[act] = nextAct;
  return {...next, acts: nextActs};
}

export function keepActFourPlan(story, rawStory, plan) {
  if (!ACT4_PLANS.includes(plan)) return null;
  const clean = readStory(story) ?? {};
  const iv = clean.acts?.IV;
  if (iv?.started !== true || iv.ended === true) return null;
  const kind = storyPlanKind(rawStory).kind;
  if (kind === 'later' || kind === 'malformed') return null;
  if (iv.plan === plan) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.IV = {...(plain(nextActs.IV) ? nextActs.IV : {}), plan};
  return {...next, acts: nextActs};
}

export function chooseActFivePath(story, path) {
  if (!ACT5_PATHS.includes(path)) return null;
  const clean = readStory(story) ?? {};
  const v = clean.acts?.V;
  if (v?.started !== true || v.ended === true) return null;
  if (v.path === path) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.V = {...(plain(nextActs.V) ? nextActs.V : {}), path};
  return {...next, acts: nextActs};
}

export function recordActFiveStep(story, path, step, value) {
  if (!ACT5_PATHS.includes(path)) return null;
  const clean = readStory(story) ?? {};
  const v = clean.acts?.V;
  if (v?.started !== true || v.ended === true || v.path !== path) return null;
  const current = v.projects?.[path] ?? {};
  let update;
  if (step === 'made') {
    if (value !== true) return null;
    if (current.made === true) return story;
    update = {made: true};
  } else if (step === 'change') {
    if (current.made !== true || !ACT5_CHANGES.includes(value)) return null;
    if (current.change === value) return story;
    update = {change: value};
  } else if (step === 'limit') {
    if (current.made !== true || typeof current.change !== 'string' || !ACT5_LIMITS[path].includes(value)) return null;
    if (current.limit === value) return story;
    update = {limit: value};
  } else {
    return null;
  }
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  const nextV = {...(plain(nextActs.V) ? nextActs.V : {})};
  const nextProjects = {...(plain(nextV.projects) ? nextV.projects : {})};
  nextProjects[path] = {...(plain(nextProjects[path]) ? nextProjects[path] : {}), ...update};
  nextV.projects = nextProjects;
  nextActs.V = nextV;
  return {...next, acts: nextActs};
}

export function endActFive(story, path) {
  if (!ACT5_PATHS.includes(path)) return null;
  const clean = readStory(story) ?? {};
  const v = clean.acts?.V;
  if (v?.started !== true || v.ended === true) return null;
  const project = v.projects?.[path];
  if (project?.made !== true || typeof project.change !== 'string' || typeof project.limit !== 'string') {
    return null;
  }
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.V = {...(plain(nextActs.V) ? nextActs.V : {}), kept: path, ended: true};
  return {...next, acts: nextActs};
}

export function keepExchangePlan(story, plan) {
  if (!ACT6_PLANS.includes(plan)) return null;
  const clean = readStory(story) ?? {};
  const vi = clean.acts?.VI;
  if (vi?.started !== true || vi.ended === true) return null;
  if (vi.plan === plan) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.VI = {...(plain(nextActs.VI) ? nextActs.VI : {}), plan};
  return {...next, acts: nextActs};
}

export function sendRainWarning(story) {
  const clean = readStory(story) ?? {};
  const vi = clean.acts?.VI;
  if (vi?.started !== true || vi.ended === true || !ACT6_PLANS.includes(vi.plan)) return null;
  if (vi.warned === true) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.VI = {...(plain(nextActs.VI) ? nextActs.VI : {}), warned: true};
  return {...next, acts: nextActs};
}

export function chooseRainPlan(story, rawStory, plan) {
  if (!ACT4_PLANS.includes(plan)) return null;
  const clean = readStory(story) ?? {};
  const vi = clean.acts?.VI;
  if (vi?.started !== true || vi.ended === true || vi.warned !== true) return null;
  if (storyPlanKind(rawStory).kind !== 'absent') return null;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.IV = {...(plain(nextActs.IV) ? nextActs.IV : {}), plan};
  return {...next, acts: nextActs};
}

export function sendFirstParcel(story) {
  const clean = readStory(story) ?? {};
  const vi = clean.acts?.VI;
  if (vi?.started !== true || vi.ended === true || vi.warned !== true) return null;
  if (vi.journey === true) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs.VI = {...(plain(nextActs.VI) ? nextActs.VI : {}), journey: true};
  return {...next, acts: nextActs};
}

export function endAct(story, act) {
  const clean = readStory(story) ?? {};
  const acts = clean.acts ?? {};
  if (act === 'III') {
    const iii = acts.III;
    if (iii?.started !== true || iii.ended === true || (iii.offers?.length ?? 0) < 3) return null;
    const next = clone(story);
    const nextActs = {...(plain(next.acts) ? next.acts : {})};
    nextActs.III = {...(plain(nextActs.III) ? nextActs.III : {}), ended: true};
    return {...next, acts: nextActs};
  }
  if (act === 'IV') {
    const iv = acts.IV;
    if (iv?.started !== true || iv.ended === true || !ACT4_PLANS.includes(iv.plan) || (iv.offers?.length ?? 0) < 2) return null;
    const next = clone(story);
    const nextActs = {...(plain(next.acts) ? next.acts : {})};
    nextActs.IV = {...(plain(nextActs.IV) ? nextActs.IV : {}), ended: true};
    return {...next, acts: nextActs};
  }
  if (act === 'VI') {
    const vi = acts.VI;
    if (vi?.started !== true || vi.ended === true || !ACT6_PLANS.includes(vi.plan) || vi.warned !== true || vi.journey !== true) return null;
    const next = clone(story);
    const nextActs = {...(plain(next.acts) ? next.acts : {})};
    nextActs.VI = {...(plain(nextActs.VI) ? nextActs.VI : {}), ended: true, page: true};
    return {...next, acts: nextActs};
  }
  return null;
}

export function revealPage(story, pageNumber) {
  if (!Number.isInteger(pageNumber)) return null;
  const clean = readStory(story) ?? {};
  const acts = clean.acts ?? {};
  const map = {3: 'III', 4: 'IV', 5: 'V', 6: 'VI'};
  const act = Object.hasOwn(map, pageNumber) ? map[pageNumber] : null;
  if (!act) return null;
  const current = acts[act];
  if (current?.started !== true) return null;
  if ((pageNumber === 3 || pageNumber === 6) && current.ended !== true) return null;
  if (current.page === true) return story;
  const next = clone(story);
  const nextActs = {...(plain(next.acts) ? next.acts : {})};
  nextActs[act] = {...(plain(nextActs[act]) ? nextActs[act] : {}), page: true};
  return {...next, acts: nextActs};
}

export function mergeStory(previousRaw, nextWrite) {
  if (!plain(nextWrite)) return plain(previousRaw) ? clone(previousRaw) : previousRaw;
  const out = plain(previousRaw) ? clone(previousRaw) : {};
  for (const [key, value] of Object.entries(nextWrite)) {
    if (value === undefined) continue;
    if (key === 'arrival' && plain(value) && plain(out.arrival)) {
      const mergedArrival = {...out.arrival, ...clone(value)};
      if (Array.isArray(value.pages)) {
        mergedArrival.pages = mergeClosedArray(out.arrival.pages, value.pages, INHERITED_READS);
      }
      out.arrival = mergedArrival;
    } else if (key === 'acts' && plain(value)) {
      const mergedActs = plain(out.acts) ? {...out.acts} : {};
      for (const [actKey, actValue] of Object.entries(value)) {
        if (actValue === undefined) continue;
        if (KNOWN_ACTS.includes(actKey) && plain(actValue) && plain(mergedActs[actKey])) {
          const prevAct = mergedActs[actKey];
          const nextAct = {...prevAct};
          for (const [field, fieldVal] of Object.entries(actValue)) {
            if (fieldVal === undefined) continue;
            if ((actKey === 'III' || actKey === 'IV') && field === 'offers' && Array.isArray(fieldVal)) {
              const vocab = actKey === 'III' ? ACT3_CHAPTERS : ACT4_CHAPTERS;
              nextAct.offers = mergeClosedArray(prevAct.offers, fieldVal, vocab);
            } else if (actKey === 'V' && field === 'projects' && plain(fieldVal) && plain(prevAct.projects)) {
              const mergedProjects = {...prevAct.projects};
              for (const [pathKey, projVal] of Object.entries(fieldVal)) {
                if (projVal === undefined) continue;
                mergedProjects[pathKey] = plain(projVal) && plain(mergedProjects[pathKey])
                  ? {...mergedProjects[pathKey], ...clone(projVal)}
                  : clone(projVal);
              }
              nextAct.projects = mergedProjects;
            } else {
              nextAct[field] = clone(fieldVal);
            }
          }
          mergedActs[actKey] = nextAct;
        } else {
          mergedActs[actKey] = clone(actValue);
        }
      }
      out.acts = mergedActs;
    } else {
      out[key] = clone(value);
    }
  }
  return out;
}

export function worldStoryView(story, rawStory = story) {
  const clean = readStory(story) ?? {};
  const arrival = clean.arrival ?? null;
  const acts = clean.acts ?? {};
  const inherited = {
    act1: arrival?.choice === 'mended' || arrival?.choice === 'letter',
    act2: arrival?.choice === 'letter',
  };
  const page1 = hasPageOneRead(clean);
  const page2 = clean.celebrated === true || Boolean(arrival?.choice === 'letter' && arrival.pages?.includes('page2'));
  const letterRead = hasUpstreamLetterRead(clean);
  const planKind = storyPlanKind(rawStory);
  const pages = [];
  if (page1) pages.push(1);
  if (page2) pages.push(2);
  if (acts.III?.page === true) pages.push(3);
  if (acts.IV?.page === true) pages.push(4);
  if (acts.V?.page === true) pages.push(5);
  if (acts.VI?.page === true) pages.push(6);

  const iii = acts.III ?? {};
  const iv = acts.IV ?? {};
  const v = acts.V ?? {};
  const vi = acts.VI ?? {};
  const act5CompletePaths = ACT5_PATHS.filter(p => {
    const item = v.projects?.[p];
    return item?.made === true && typeof item.change === 'string' && typeof item.limit === 'string';
  });

  const act3 = {
    started: iii.started === true,
    offers: iii.offers ?? [],
    ended: iii.ended === true,
    page: iii.page === true,
    canStart: iii.started !== true && letterRead,
    canEnd: iii.started === true && iii.ended !== true && (iii.offers?.length ?? 0) >= 3,
    canRevealPage: iii.started === true && iii.ended === true && iii.page !== true,
  };
  const act4 = {
    started: iv.started === true,
    offers: iv.offers ?? [],
    plan: iv.plan ?? null,
    planKind,
    ended: iv.ended === true,
    page: iv.page === true,
    canStart: iv.started !== true && iii.started === true && iii.ended === true && iii.page === true,
    canEnd: iv.started === true && iv.ended !== true && ACT4_PLANS.includes(iv.plan) && (iv.offers?.length ?? 0) >= 2,
  };
  const act5 = {
    started: v.started === true,
    path: v.path ?? null,
    projects: v.projects ?? {},
    kept: v.kept ?? null,
    completePaths: act5CompletePaths,
    ended: v.ended === true,
    page: v.page === true,
    canStart: v.started !== true && iv.started === true && iv.ended === true,
    canEnd: v.started === true && v.ended !== true && act5CompletePaths.length > 0,
  };
  const act6 = {
    started: vi.started === true,
    plan: vi.plan ?? null,
    warned: vi.warned === true,
    journey: vi.journey === true,
    ended: vi.ended === true,
    page: vi.page === true,
    canStart: vi.started !== true && v.started === true && v.ended === true,
    canWarn: vi.started === true && vi.ended !== true && ACT6_PLANS.includes(vi.plan) && vi.warned !== true,
    canChooseRainPlan: vi.started === true && vi.ended !== true && vi.warned === true && planKind.kind === 'absent',
    canSendParcel: vi.started === true && vi.ended !== true && vi.warned === true && vi.journey !== true,
    canEnd: vi.started === true && vi.ended !== true && ACT6_PLANS.includes(vi.plan) && vi.warned === true && vi.journey === true,
  };

  const nextActions = [];
  if (canChooseArrival(rawStory)) nextActions.push('choose-arrival');
  if (inherited.act1 && !page1) nextActions.push('read-inherited-page1');
  if (inherited.act2 && !page2) nextActions.push('read-inherited-page2');
  if (inherited.act2 && !letterRead) nextActions.push('open-inherited-letter');
  if (act3.canStart) nextActions.push('start-act-III');
  if (act3.canEnd) nextActions.push('end-act-III');
  if (act3.canRevealPage) nextActions.push('reveal-page-3');
  if (act4.canStart) nextActions.push('start-act-IV');
  if (act4.canEnd) nextActions.push('end-act-IV');
  if (act5.canStart) nextActions.push('start-act-V');
  if (act5.canEnd) nextActions.push('end-act-V');
  if (act6.canStart) nextActions.push('start-act-VI');
  if (act6.canWarn) nextActions.push('send-rain-warning');
  if (act6.canChooseRainPlan) nextActions.push('choose-rain-plan');
  if (act6.canSendParcel) nextActions.push('send-first-parcel');
  if (act6.canEnd) nextActions.push('end-act-VI');

  return {
    openAt: openAt(clean),
    canChooseArrival: canChooseArrival(rawStory),
    arrival,
    inherited,
    hasPageOne: page1,
    hasPageTwo: page2,
    letterRead,
    pages,
    act1: {earned: clean.page === true, inherited: inherited.act1},
    act2: {offers: actTwoOffers(clean), canCelebrate: canCelebrate(clean), celebrated: clean.celebrated === true, inherited: inherited.act2},
    act3,
    act4,
    act5,
    act6,
    nextActions,
  };
}
