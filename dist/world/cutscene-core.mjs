// Spec 682: pure declarative cutscene validator and player. Zero DOM, window, fetch, or Phaser imports.

const AUTO_STEP_LIMITS = Object.freeze({
  camera: Object.freeze({min: 0, max: 5000}),
  walk: Object.freeze({min: 1, max: 8000}),
  react: Object.freeze({min: 0, max: 3000}),
  wait: Object.freeze({min: 1, max: 5000}),
});
const MAX_AUTO_BUDGET_MS = 20000;

const plain = value => {
  if (value === null || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};
const finiteInt = value => typeof value === 'number' && Number.isFinite(value) && Number.isInteger(value);

export function validateCutscene(doc, {markers, strings, speakers} = {}) {
  const errors = [];
  if (!plain(doc)) return ['Cutscene document must be a plain object'];

  const markerSet = markers instanceof Set
    ? markers
    : new Set(Array.isArray(markers) ? markers : Object.keys(markers?.markers ?? markers ?? {}));
  const speakerSet = speakers instanceof Set
    ? speakers
    : new Set(Array.isArray(speakers) ? speakers : Object.keys(speakers?.speakers ?? speakers ?? {}));
  const stringMap = plain(strings) ? strings : null;

  if (typeof doc.id !== 'string' || !/^[a-z0-9][a-z0-9-]{0,63}$/.test(doc.id)) {
    errors.push('Cutscene id must be a non-empty kebab-case string');
  }
  if (doc.skippable !== true) {
    errors.push('Cutscene must declare skippable: true');
  }
  if (!finiteInt(doc.maxDurationMs) || doc.maxDurationMs <= 0 || doc.maxDurationMs >= MAX_AUTO_BUDGET_MS) {
    errors.push(`Cutscene maxDurationMs must be an integer strictly between 0 and ${MAX_AUTO_BUDGET_MS}`);
  }
  if (!Array.isArray(doc.steps) || doc.steps.length === 0) {
    errors.push('Cutscene steps must be a non-empty array');
    return errors;
  }

  let autoTotalMs = 0;
  for (let i = 0; i < doc.steps.length; i++) {
    const step = doc.steps[i];
    if (!plain(step) || typeof step.type !== 'string') {
      errors.push(`Step ${i}: must be a plain object with a string type`);
      continue;
    }
    if (step.type === 'film') {
      errors.push(`Step ${i}: 'film' step is reserved and not executable`);
      continue;
    }
    if (Object.hasOwn(AUTO_STEP_LIMITS, step.type)) {
      const {min, max} = AUTO_STEP_LIMITS[step.type];
      if (typeof step.ms !== 'number' || !Number.isFinite(step.ms) || step.ms < min || step.ms > max) {
        errors.push(`Step ${i} (${step.type}): ms must be finite in [${min}, ${max}]`);
      } else {
        autoTotalMs += step.ms;
      }
      if (step.type === 'camera') {
        if (typeof step.target !== 'string' || !markerSet.has(step.target)) {
          errors.push(`Step ${i} (camera): unknown marker '${step.target}'`);
        }
      } else if (step.type === 'walk') {
        if (typeof step.actor !== 'string' || !speakerSet.has(step.actor)) {
          errors.push(`Step ${i} (walk): unknown actor '${step.actor}'`);
        }
        if (typeof step.to !== 'string' || !markerSet.has(step.to)) {
          errors.push(`Step ${i} (walk): unknown marker '${step.to}'`);
        }
      } else if (step.type === 'react') {
        if (typeof step.actor !== 'string' || !speakerSet.has(step.actor)) {
          errors.push(`Step ${i} (react): unknown actor '${step.actor}'`);
        }
        if (typeof step.pose !== 'string' || step.pose.trim().length === 0) {
          errors.push(`Step ${i} (react): pose must be a non-empty string`);
        }
      }
    } else if (step.type === 'sound') {
      if (step.ms !== 0) {
        errors.push(`Step ${i} (sound): ms must be explicitly 0`);
      }
      if (typeof step.cue !== 'string' || step.cue.trim().length === 0) {
        errors.push(`Step ${i} (sound): cue must be a non-empty string`);
      }
    } else if (step.type === 'line') {
      if (typeof step.speaker !== 'string' || !speakerSet.has(step.speaker)) {
        errors.push(`Step ${i} (line): unknown speaker '${step.speaker}'`);
      }
      if (typeof step.line !== 'string' || step.line.trim().length === 0) {
        errors.push(`Step ${i} (line): line id must be a non-empty string`);
      }
      if (typeof step.text !== 'string' || step.text.trim().length === 0) {
        errors.push(`Step ${i} (line): text must be a non-empty English string`);
      }
      if (stringMap && typeof step.line === 'string') {
        if (!Object.hasOwn(stringMap, step.line)) {
          errors.push(`Step ${i} (line): missing catalog entry in strings.en.json for '${step.line}'`);
        } else if (stringMap[step.line] !== step.text) {
          errors.push(`Step ${i} (line): text mismatch with strings.en.json for '${step.line}'`);
        }
      }
    } else {
      errors.push(`Step ${i}: unsupported step type '${step.type}'`);
    }
  }

  if (autoTotalMs >= MAX_AUTO_BUDGET_MS) {
    errors.push(`Cutscene automatic duration ${autoTotalMs}ms must be strictly < ${MAX_AUTO_BUDGET_MS}ms`);
  }
  if (finiteInt(doc.maxDurationMs) && autoTotalMs > doc.maxDurationMs) {
    errors.push(`Cutscene automatic duration ${autoTotalMs}ms exceeds maxDurationMs ${doc.maxDurationMs}ms`);
  }

  return errors;
}

export function createCutscenePlayer(doc, {reducedMotion = false} = {}) {
  const steps = Array.isArray(doc?.steps) ? doc.steps.map(s => ({...s})) : [];
  let index = 0;
  let finished = steps.length === 0;

  function skipReducedWaits() {
    while (!finished && reducedMotion && steps[index]?.type === 'wait') {
      index++;
      if (index >= steps.length) finished = true;
    }
  }
  skipReducedWaits();

  function formatStep(step) {
    if (!step) return null;
    if (reducedMotion && (step.type === 'camera' || step.type === 'walk' || step.type === 'react')) {
      return {...step, instant: true, ms: 0};
    }
    return {...step};
  }

  function current() {
    if (finished || index >= steps.length) return null;
    return formatStep(steps[index]);
  }

  function advance() {
    if (finished) return null;
    index++;
    if (index >= steps.length) {
      finished = true;
      return null;
    }
    skipReducedWaits();
    return current();
  }

  function skip() {
    if (finished) return;
    finished = true;
    index = steps.length;
  }

  return {
    current,
    advance,
    skip,
    get done() { return finished; },
    get stepIndex() { return index; },
  };
}
