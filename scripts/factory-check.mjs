import {existsSync, readdirSync, readFileSync, realpathSync, statSync} from 'node:fs';
import {basename, dirname, extname, isAbsolute, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));

// Spec 667 §3 — all 12 task types and their permitted tiers
export const TASK_TIERS = Object.freeze({
  'ART-GEN': new Set(['M']),
  'ART-CUT': new Set(['B', 'A']),
  'ART-WIRE': new Set(['A']),
  'TOPIC-TRIAGE': new Set(['C', 'B', 'A']),
  'PACK-RECON': new Set(['B', 'A']),
  'FIVE-TEST': new Set(['B', 'A']),
  'COPY-LINT': new Set(['C', 'B', 'A']),
  'LANG-PANEL': new Set(['A']),
  'INVESTIGATE': new Set(['A-deep', 'A']),
  'SLICE-SPEC': new Set(['A']),
  'SLICE-BUILD': new Set(['A']),
  'REPIN': new Set(['B', 'A']),
});
export const TASK_TYPES = new Set(Object.keys(TASK_TIERS));
export const TIERS = new Set(['A', 'A-deep', 'B', 'C', 'M']);
export const ORDER_KEYS = ['id', 'type', 'tier', 'batch', 'inputs', 'output', 'checks', 'accept', 'forbid'];
export const PACK_VERDICTS = new Set(['fold', 'keep', 'merge', 'retire']);
export const FIVE_TEST_KEYS = ['need', 'handle', 'demonstration', 'different_use', 'lasts'];
export const MAX_TRIAGE_ROWS = 20;

const HEX_PIN_RE = /^[0-9a-f]{7,40}$/;
const PLACE_RE = /^([a-z][a-z0-9-]*)(?:\/[a-z][a-z0-9-]+|\s+\([A-Za-z0-9][A-Za-z0-9\s'-]*\))?$/;
const FIVE_TEST_STATUS_RE = /^(?:met|mark only|missing|later,\s*slice\s+[1-9]\d*)$/;
const LOCAL_PATH_RE = /(?:^|[\s"'`(])(?:[A-Za-z]:[/\\]|\\\\[^\\\s]+\\[^\\\s]+|\/Users\/|\/home\/)/;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
const PRIVACY_KEY_RE = /^(?:age|ages|grade|dob|birth_date|child_name|student_name|real_name|email|(?:child|student|kid|learner|user)_(?:age|grade|name|email|dob))$/i;
const AGE_VALUE_RE = /\b(?:aged?\s+\d{1,2}\b|\d{1,2}[-\s]*(?:years?[-\s]+old|y\/o|yo)\b|grade\s*(?:k|\d{1,2})\b|(?:1st|2nd|3rd|[4-9]th|1[0-2]th)[-\s]+grade\b|kindergarten\b)/i;

const FIVE_TEST_ENTRY_SCHEMA = Object.freeze({
  type: 'object',
  required: ['status'],
  properties: {
    status: {type: 'string', pattern: FIVE_TEST_STATUS_RE.source},
    evidence: {type: 'string'},
    path: {type: 'string', minLength: 1},
    evidence_path: {type: 'string', minLength: 1},
  },
});

const FIVE_TEST_BLOCK_SCHEMA = Object.freeze({
  type: 'object',
  required: FIVE_TEST_KEYS,
  properties: Object.fromEntries(FIVE_TEST_KEYS.map(k => [k, FIVE_TEST_ENTRY_SCHEMA])),
});

// Spec 667 §7 F1 — exported JSON Schema Draft 2020-12 definitions
export const SCHEMAS = Object.freeze({
  order: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'Factory Work Order',
    type: 'object',
    required: ORDER_KEYS,
    properties: {
      id: {type: 'string', minLength: 1},
      type: {type: 'string', enum: [...TASK_TYPES]},
      tier: {type: 'string', enum: [...TIERS]},
      batch: {type: 'string', minLength: 1},
      inputs: {
        type: 'object',
        required: ['pins'],
        properties: {
          pins: {
            type: 'object',
            required: ['main'],
            properties: {
              main: {type: 'string', pattern: HEX_PIN_RE.source},
              marble: {type: 'string', pattern: HEX_PIN_RE.source},
            },
          },
          files: {type: 'array', items: {type: 'string', minLength: 1}},
          topic_ids: {type: 'array', minItems: 1, maxItems: MAX_TRIAGE_ROWS, uniqueItems: true, items: {type: 'string', minLength: 1}},
          assets: {type: 'array', minItems: 1, items: {type: 'string', minLength: 1}},
          requires: {type: 'array', minItems: 1, items: {type: 'string', minLength: 1}},
        },
      },
      output: {type: 'string', minLength: 1},
      checks: {type: 'array', minItems: 1, items: {type: 'string', minLength: 1}},
      accept: {type: 'string', minLength: 1},
      forbid: {type: 'array', minItems: 1, items: {type: 'string', minLength: 1}},
    },
  },
  topicTriage: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'TOPIC-TRIAGE Output',
    type: 'object',
    required: ['order', 'pins', 'open_questions', 'rows'],
    properties: {
      order: {type: 'string', minLength: 1},
      pins: {
        type: 'object',
        required: ['main', 'marble'],
        properties: {
          main: {type: 'string', pattern: HEX_PIN_RE.source},
          marble: {type: 'string', pattern: HEX_PIN_RE.source},
        },
      },
      open_questions: {type: 'array', items: {type: 'string'}},
      rows: {
        type: 'array',
        minItems: 1,
        maxItems: MAX_TRIAGE_ROWS,
        items: {
          type: 'object',
          required: ['topic_id', 'place', 'character', 'family', 'fit', 'hard', 'soft'],
          properties: {
            topic_id: {type: 'string', minLength: 1},
            place: {type: ['string', 'null']},
            character: {type: 'string', minLength: 1},
            family: {type: 'string', minLength: 1},
            fit: {type: 'integer', minimum: 0, maximum: 2},
            hard: {type: 'array', uniqueItems: true, items: {type: 'string', minLength: 1}},
            soft: {type: 'array', uniqueItems: true, items: {type: 'string', minLength: 1}},
            question: {type: ['string', 'null']},
          },
        },
      },
    },
  },
  packRecon: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'PACK-RECON Output',
    type: 'object',
    required: ['inventory_id', 'pins', 'families', 'topic_ids', 'world_home', 'five_tests', 'verdict', 'open_questions'],
    properties: {
      inventory_id: {type: 'string', minLength: 1},
      pins: {
        type: 'object',
        required: ['main'],
        properties: {
          main: {type: 'string', pattern: HEX_PIN_RE.source},
          marble: {type: 'string', pattern: HEX_PIN_RE.source},
        },
      },
      families: {type: 'array', minItems: 1, items: {type: 'string', minLength: 1}},
      topic_ids: {type: 'array', items: {type: 'string', minLength: 1}},
      world_home: {type: ['string', 'null']},
      five_tests: FIVE_TEST_BLOCK_SCHEMA,
      verdict: {type: 'string', enum: [...PACK_VERDICTS]},
      slice: {type: 'string', minLength: 1},
      open_questions: {type: 'array', items: {type: 'string'}},
    },
  },
  fiveTest: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    title: 'FIVE-TEST Output',
    type: 'object',
    required: ['spec', 'pins', 'tests'],
    properties: {
      spec: {type: 'string', minLength: 1},
      pins: {
        type: 'object',
        required: ['main'],
        properties: {
          main: {type: 'string', pattern: HEX_PIN_RE.source},
          marble: {type: 'string', pattern: HEX_PIN_RE.source},
        },
      },
      tests: FIVE_TEST_BLOCK_SCHEMA,
    },
  },
});

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isHexPin(value) {
  return typeof value === 'string' && HEX_PIN_RE.test(value.trim());
}

export function isRepoRegularFile(relPath, root) {
  if (!isNonEmptyString(relPath)) return false;
  const trimmed = relPath.trim();
  if (isAbsolute(trimmed) || /^[A-Za-z]:[/\\]/.test(trimmed) || trimmed.startsWith('\\\\')) return false;
  const normalized = trimmed.replaceAll('\\', '/');
  if (normalized.split('/').includes('..')) return false;
  const abs = resolve(root, normalized);
  const rel = relative(root, abs);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return false;
  try {
    const realRoot = realpathSync(root);
    const realAbs = realpathSync(abs);
    const realRel = relative(realRoot, realAbs);
    if (!realRel || realRel.startsWith('..') || isAbsolute(realRel)) return false;
    return statSync(realAbs).isFile();
  } catch {
    return false;
  }
}

function walkEntries(value, path = '', out = [], inTopForbid = false, depth = 0) {
  if (typeof value === 'string') {
    out.push({path, key: null, text: value, inTopForbid});
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => walkEntries(item, `${path}[${index}]`, out, inTopForbid, depth + 1));
  } else if (isObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      const next = path ? `${path}.${key}` : key;
      out.push({path: next, key, text: null, inTopForbid: false});
      const childForbid = depth === 0 && key === 'forbid' && Array.isArray(item);
      walkEntries(item, next, out, childForbid, depth + 1);
    }
  }
  return out;
}

function checkTextPrivacy(text, where, skipAgeCheck, label, errors) {
  if (LOCAL_PATH_RE.test(text)) {
    errors.push(`${label}: ${where} contains a machine-local or UNC path`);
  }
  for (const match of text.matchAll(EMAIL_RE)) {
    const email = match[0].toLowerCase();
    if (!email.endsWith('.invalid') && !email.endsWith('@example.com') && !email.endsWith('@example.org')) {
      errors.push(`${label}: ${where} contains an email-like identifier ("${match[0]}")`);
    }
  }
  if (!skipAgeCheck && AGE_VALUE_RE.test(text)) {
    errors.push(`${label}: ${where} contains an age or grade disclosure`);
  }
}

function checkPrivacy(data, label, errors) {
  for (const entry of walkEntries(data)) {
    if (entry.key !== null) {
      if (PRIVACY_KEY_RE.test(entry.key)) {
        errors.push(`${label}: disallowed personal/age field "${entry.path}"`);
      }
      checkTextPrivacy(entry.key, `key "${entry.path}"`, false, label, errors);
    }
    if (entry.text !== null) {
      checkTextPrivacy(entry.text, entry.path, entry.inTopForbid, label, errors);
    }
  }
}

function listJsonFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listJsonFiles(full));
    else if (entry.isFile() && extname(entry.name) === '.json') out.push(full);
  }
  return out.sort();
}

export function loadContext(root = ROOT) {
  const valley = JSON.parse(readFileSync(join(root, 'dist/world/content/valley.json'), 'utf8'));
  const stopIds = new Set((valley.stops ?? []).map(stop => stop.id));

  const manifest = JSON.parse(readFileSync(join(root, 'content/world/art-manifest.json'), 'utf8'));
  const artAssets = new Set(Object.keys(manifest.assets ?? {}));

  const topicsDoc = JSON.parse(readFileSync(join(root, 'curriculum/marble/topics.json'), 'utf8'));
  const topicNames = new Map(topicsDoc.topics.map(t => [t.id, t.name]));
  const topicIds = new Set(topicNames.keys());

  const depsDoc = JSON.parse(readFileSync(join(root, 'curriculum/marble/dependencies.json'), 'utf8'));
  const hardEdges = new Map();
  const softEdges = new Map();
  for (const edge of depsDoc.dependencies ?? []) {
    const bucket = edge.strength === 'hard' ? hardEdges : softEdges;
    if (!bucket.has(edge.topicId)) bucket.set(edge.topicId, new Set());
    bucket.get(edge.topicId).add(edge.prerequisiteId);
  }

  const strandsText = readFileSync(join(root, 'docs/six-act-strands.md'), 'utf8');
  const families = new Set(strandsText.match(/\b[A-Z]\d-(?:I|II|III|IV|V|VI|E\d+)\b/g) ?? []);

  const packsDoc = JSON.parse(readFileSync(join(root, 'factory/packs.json'), 'utf8'));
  const inventoryIds = new Set([
    ...(packsDoc.packs ?? []).map(item => item.id),
    ...(packsDoc.kinds_of_play ?? []).map(item => item.id),
  ]);

  const ordersById = new Map();
  for (const file of listJsonFiles(join(root, 'factory/orders'))) {
    try {
      const order = JSON.parse(readFileSync(file, 'utf8'));
      if (isObject(order) && isNonEmptyString(order.id)) ordersById.set(order.id, order);
    } catch {
      // Invalid order JSON is reported during order validation
    }
  }

  return {root, stopIds, artAssets, topicIds, topicNames, hardEdges, softEdges, families, inventoryIds, ordersById};
}

export function validPlace(place, stopIds) {
  if (place === null) return true;
  if (!isNonEmptyString(place)) return false;
  const match = PLACE_RE.exec(place.trim());
  return Boolean(match && stopIds.has(match[1]));
}

export function validateFiveTests(tests, label, ctx, errors) {
  if (!isObject(tests)) {
    errors.push(`${label}: five-test block must be an object`);
    return;
  }
  for (const key of FIVE_TEST_KEYS) {
    const entry = tests[key];
    if (!isObject(entry)) {
      errors.push(`${label}: ${key} must be an object`);
      continue;
    }
    const rawStatus = entry.status;
    const status = typeof rawStatus === 'string' ? rawStatus.trim() : '';
    if (!status || !FIVE_TEST_STATUS_RE.test(status)) {
      errors.push(`${label}: ${key} has invalid status "${rawStatus}"`);
    }
    if (Object.hasOwn(entry, 'evidence') && entry.evidence !== undefined && typeof entry.evidence !== 'string') {
      errors.push(`${label}: ${key} evidence must be a string when present`);
    }
    const hasEvidenceText = isNonEmptyString(entry.evidence);
    const hasPathKey = Object.hasOwn(entry, 'path') && entry.path !== undefined;
    const hasEvidencePathKey = Object.hasOwn(entry, 'evidence_path') && entry.evidence_path !== undefined;
    let validPathEvidence = false;
    if (hasPathKey) {
      if (!isRepoRegularFile(entry.path, ctx.root)) {
        errors.push(`${label}: ${key} path "${entry.path}" is not a repo-contained regular file`);
      } else {
        validPathEvidence = true;
      }
    }
    if (hasEvidencePathKey) {
      if (!isRepoRegularFile(entry.evidence_path, ctx.root)) {
        errors.push(`${label}: ${key} evidence_path "${entry.evidence_path}" is not a repo-contained regular file`);
      } else {
        validPathEvidence = true;
      }
    }
    if (status === 'met' && !hasEvidenceText && !validPathEvidence) {
      errors.push(`${label}: ${key} is "met" without evidence text or a valid repo file path`);
    }
  }
}

export function checkOrder(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: order must be a JSON object`];

  for (const key of ORDER_KEYS) {
    if (!Object.hasOwn(data, key)) errors.push(`${label}: missing required key "${key}"`);
  }
  if (!isNonEmptyString(data.id)) errors.push(`${label}: "id" must be a non-empty string`);
  if (!TASK_TYPES.has(data.type)) {
    errors.push(`${label}: invalid type "${data.type}"`);
  } else if (!TASK_TIERS[data.type].has(data.tier)) {
    errors.push(`${label}: tier "${data.tier}" is not permitted for type "${data.type}"`);
  }
  if (!TIERS.has(data.tier)) errors.push(`${label}: invalid tier "${data.tier}"`);
  if (!isNonEmptyString(data.batch)) errors.push(`${label}: "batch" must be a non-empty string`);
  if (!isNonEmptyString(data.output)) errors.push(`${label}: "output" must be a non-empty string`);
  else if (/^(?:[\\/]|[A-Za-z]:)/.test(data.output.trim()) || data.output.trim().split(/[\\/]/).includes('..')) {
    errors.push(label + ': output must be relative without parent traversal');
  }
  if (!isNonEmptyString(data.accept)) errors.push(`${label}: "accept" must be a non-empty string`);

  if (!Array.isArray(data.checks) || !data.checks.length || data.checks.some(item => !isNonEmptyString(item))) {
    errors.push(`${label}: "checks" must be a non-empty array of non-empty strings`);
  }
  if (!Array.isArray(data.forbid) || !data.forbid.length || data.forbid.some(item => !isNonEmptyString(item))) {
    errors.push(`${label}: "forbid" must be a non-empty array of non-empty strings`);
  }

  const stem = basename(filePath, '.json');
  if (isNonEmptyString(data.id) && stem !== data.id) {
    errors.push(`${label}: filename stem "${stem}" does not match id "${data.id}"`);
  }
  const parentDir = basename(dirname(filePath));
  if (isNonEmptyString(data.batch) && parentDir !== data.batch) {
    errors.push(`${label}: parent directory "${parentDir}" does not match batch "${data.batch}"`);
  }

  if (!isObject(data.inputs)) {
    errors.push(`${label}: "inputs" must be an object`);
  } else {
    const pins = data.inputs.pins;
    if (!isObject(pins) || !isHexPin(pins.main)) {
      errors.push(`${label}: inputs.pins.main must be a 7-40 char lowercase hex commit pin`);
    }
    if (isObject(pins) && pins.marble !== undefined && !isHexPin(pins.marble)) {
      errors.push(`${label}: inputs.pins.marble must be a 7-40 char lowercase hex commit pin`);
    }
    if (['TOPIC-TRIAGE', 'PACK-RECON', 'REPIN'].includes(data.type) && !isHexPin(pins?.marble)) {
      errors.push(`${label}: ${data.type} requires valid inputs.pins.marble`);
    }
    if (data.type === 'TOPIC-TRIAGE') {
      const tids = data.inputs.topic_ids;
      if (!Array.isArray(tids) || !tids.length || tids.length > MAX_TRIAGE_ROWS) {
        errors.push(`${label}: TOPIC-TRIAGE requires 1-${MAX_TRIAGE_ROWS} inputs.topic_ids`);
      } else {
        const seenOrdered = new Set();
        for (const tid of tids) {
          if (!ctx.topicIds.has(tid)) {
            errors.push(`${label}: ordered topic_id "${tid}" is not pinned in topics.json`);
          } else if (seenOrdered.has(tid)) {
            errors.push(`${label}: duplicate ordered topic_id "${tid}" in inputs.topic_ids`);
          } else {
            seenOrdered.add(tid);
          }
        }
      }
    }
    if (data.inputs.files !== undefined) {
      if (!Array.isArray(data.inputs.files) || data.inputs.files.some(f => !isNonEmptyString(f))) {
        errors.push(`${label}: inputs.files must be an array of non-empty file paths`);
      } else {
        for (const rel of data.inputs.files) {
          if (!isRepoRegularFile(rel, ctx.root)) {
            errors.push(`${label}: inputs.files entry "${rel}" is not a repo-contained regular file`);
          }
        }
      }
    }
    if (data.type === 'ART-GEN') {
      const assets = data.inputs.assets;
      const requires = data.inputs.requires;
      if (assets !== undefined) {
        if (!Array.isArray(assets) || !assets.length || assets.some(a => !isNonEmptyString(a))) {
          errors.push(`${label}: ART-GEN inputs.assets must be a non-empty array of strings`);
        } else {
          for (const asset of assets) {
            if (!ctx.artAssets.has(asset)) {
              errors.push(`${label}: ART-GEN asset "${asset}" is not in content/world/art-manifest.json`);
            }
          }
        }
      }
      if (requires !== undefined) {
        if (!Array.isArray(requires) || !requires.length || requires.some(r => !isNonEmptyString(r))) {
          errors.push(`${label}: ART-GEN inputs.requires must be a non-empty array of non-empty strings`);
        }
      }
      if (assets === undefined && requires === undefined) {
        errors.push(`${label}: ART-GEN requires non-empty inputs.assets or non-empty string inputs.requires hold`);
      }
    }
  }

  checkPrivacy(data, label, errors);
  return errors;
}

// The six reviewed reports in #662–667 predate file-backed orders.
// Bind their different format to those files and Fleet records only.
const manualReports = new Map([
  ['life-skills', [2009, 26]], ['science', [2010, 46]], ['math-english', [2011, 47]],
  ['l3-batch-1', [2012, 30]], ['l3-batch-2', [2013, 34]], ['l3-batch-3', [2014, 24]],
]);

export function checkTopicTriage(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: topic-triage output must be a JSON object`];

  if (!isNonEmptyString(data.order)) {
    errors.push(`${label}: missing non-empty "order"`);
  }
  if (!isObject(data.pins) || !isHexPin(data.pins.main) || !isHexPin(data.pins.marble)) {
    errors.push(`${label}: pins.main and pins.marble must be valid hex commit pins`);
  }
  if (!Array.isArray(data.open_questions) || data.open_questions.some(q => typeof q !== 'string')) {
    errors.push(`${label}: "open_questions" must be an array of strings`);
  }
  if (!Array.isArray(data.rows) || !data.rows.length) {
    errors.push(`${label}: "rows" must be a non-empty array`);
    return errors;
  }
  const stem = basename(filePath, '.json');
  const report = manualReports.get(stem);
  const manual = report && label === 'factory/out/topic-triage/' + stem + '.json'
    && data.order === 'TOPIC-TRIAGE-' + stem && data.fleet === 'fleet-coordination#' + report[0];
  if (manual && data.rows.length !== report[1]) errors.push(label + ': incomplete manual report');
  if (!manual && data.rows.length > MAX_TRIAGE_ROWS) {
    errors.push(`${label}: "rows" exceeds Spec 667 limit of ${MAX_TRIAGE_ROWS} (${data.rows.length})`);
  }

  // Join to matching order when present in ctx.ordersById
  const matchedOrder = isNonEmptyString(data.order) ? ctx.ordersById.get(data.order) : undefined;
  if (!manual && isNonEmptyString(data.order) && !matchedOrder) {
    errors.push(`${label}: referenced order "${data.order}" not found in factory/orders/`);
  } else if (matchedOrder) {
    if (matchedOrder.type !== 'TOPIC-TRIAGE') {
      errors.push(`${label}: referenced order "${data.order}" has type "${matchedOrder.type}", expected TOPIC-TRIAGE`);
    }
    const oPins = matchedOrder.inputs?.pins;
    if (isHexPin(data.pins?.main) && isHexPin(oPins?.main) && data.pins.main !== oPins.main) {
      errors.push(`${label}: pins.main "${data.pins.main}" does not match order pin "${oPins.main}"`);
    }
    if (isHexPin(data.pins?.marble) && isHexPin(oPins?.marble) && data.pins.marble !== oPins.marble) {
      errors.push(`${label}: pins.marble "${data.pins.marble}" does not match order pin "${oPins.marble}"`);
    }
  }

  const seenTopics = new Set();
  const hasTopQuestion = Array.isArray(data.open_questions) && data.open_questions.some(isNonEmptyString);
  data.rows.forEach((row, index) => {
    const loc = `${label}: rows[${index}]`;
    if (!isObject(row)) {
      errors.push(`${loc} must be an object`);
      return;
    }
    const id = row.topic_id;
    if (!isNonEmptyString(id) || !ctx.topicIds.has(id)) {
      errors.push(`${loc} has unpinned topic_id "${id}"`);
    } else if (seenTopics.has(id)) {
      errors.push(`${loc} duplicates topic_id "${id}"`);
    } else {
      seenTopics.add(id);
    }

    if (!Object.hasOwn(row, 'place') || !validPlace(row.place, ctx.stopIds)) {
      errors.push(`${loc} has invalid or unknown place "${row.place}"`);
    }
    if (!isNonEmptyString(row.character) && !(manual && row.character === null)) {
      errors.push(`${loc} missing non-empty "character"`);
    }
    if (!isNonEmptyString(row.family) || !ctx.families.has(row.family.trim())) {
      errors.push(`${loc} has unknown family "${row.family}" (not in docs/six-act-strands.md)`);
    }
    if (Object.hasOwn(row, 'question') && row.question !== undefined && row.question !== null && typeof row.question !== 'string') {
      errors.push(`${loc} "question" must be a string or null when present`);
    }
    if (!Number.isInteger(row.fit) || row.fit < 0 || row.fit > 2) {
      errors.push(`${loc} fit must be integer 0, 1, or 2`);
    } else {
      if (row.place === null && row.fit !== 0) {
        errors.push(`${loc} has null place with non-zero fit ${row.fit}`);
      }
      if ((row.fit === 0 || row.place === null) && !isNonEmptyString(row.question) && !hasTopQuestion) {
        errors.push(`${loc} has fit 0 / null place without a row question or open_questions entry`);
      }
    }

    const expectedHard = ctx.hardEdges.get(id) ?? new Set();
    const expectedSoft = ctx.softEdges.get(id) ?? new Set();
    for (const [edgeField, expected] of [['hard', expectedHard], ['soft', expectedSoft]]) {
      if (!Array.isArray(row[edgeField])) {
        errors.push(`${loc} missing required array "${edgeField}"`);
        continue;
      }
      const seenPrereqs = new Set();
      for (const prereq of row[edgeField]) {
        if (seenPrereqs.has(prereq)) {
          errors.push(`${loc} duplicates ${edgeField} prerequisite "${prereq}"`);
          continue;
        }
        seenPrereqs.add(prereq);
        if (!ctx.topicIds.has(prereq)) {
          errors.push(`${loc} ${edgeField} prerequisite "${prereq}" is not in topics.json`);
        } else if (ctx.topicIds.has(id) && !expected.has(prereq)) {
          errors.push(`${loc} ${edgeField} prerequisite "${prereq}" is not a direct ${edgeField} edge of "${id}"`);
        }
      }
      if (ctx.topicIds.has(id)) {
        for (const requiredEdge of expected) {
          if (!seenPrereqs.has(requiredEdge)) {
            errors.push(`${loc} missing direct ${edgeField} prerequisite "${requiredEdge}" for "${id}"`);
          }
        }
      }
    }
  });

  if (matchedOrder && Array.isArray(matchedOrder.inputs?.topic_ids)) {
    const orderedSet = new Set(matchedOrder.inputs.topic_ids);
    for (const tid of orderedSet) {
      if (!seenTopics.has(tid)) errors.push(`${label}: missing ordered topic_id "${tid}" from order "${data.order}"`);
    }
    for (const tid of seenTopics) {
      if (!orderedSet.has(tid)) errors.push(`${label}: unexpected topic_id "${tid}" not in order "${data.order}"`);
    }
  }

  // A pinned title can contain an age. Exempt only that exact title, never free text.
  const rows = data.rows.map(row => isObject(row) && row.name === ctx.topicNames.get(row.topic_id)
    ? {...row, name: ''} : row);
  checkPrivacy({...data, rows}, label, errors);
  return errors;
}

export function checkPackRecon(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: pack-recon output must be a JSON object`];

  if (!isNonEmptyString(data.inventory_id) || !ctx.inventoryIds.has(data.inventory_id)) {
    errors.push(`${label}: inventory_id "${data.inventory_id}" is not in factory/packs.json`);
  }
  if (!isObject(data.pins) || !isHexPin(data.pins.main)) {
    errors.push(`${label}: pins.main must be a valid hex commit pin`);
  }
  if (isObject(data.pins) && Object.hasOwn(data.pins, 'marble') && data.pins.marble !== undefined && !isHexPin(data.pins.marble)) {
    errors.push(`${label}: pins.marble must be a valid hex commit pin when present`);
  }
  if (!PACK_VERDICTS.has(data.verdict)) {
    errors.push(`${label}: invalid verdict "${data.verdict}"`);
  }
  if (Object.hasOwn(data, 'slice') && data.slice !== undefined && !isNonEmptyString(data.slice)) {
    errors.push(`${label}: "slice" must be a non-empty string when present`);
  }
  if (data.verdict === 'fold' && !isNonEmptyString(data.slice)) {
    errors.push(`${label}: verdict "fold" requires a non-empty "slice"`);
  }
  if (!Object.hasOwn(data, 'world_home') || !validPlace(data.world_home, ctx.stopIds)) {
    errors.push(`${label}: explicit valid world_home (null or stop ID) is required`);
  }
  if (!Array.isArray(data.families) || !data.families.length) {
    errors.push(`${label}: "families" must be a non-empty array of strand families`);
  } else {
    for (const fam of data.families) {
      if (!isNonEmptyString(fam) || !ctx.families.has(fam.trim())) {
        errors.push(`${label}: unknown family "${fam}" (not in docs/six-act-strands.md)`);
      }
    }
  }
  if (!Array.isArray(data.topic_ids)) {
    errors.push(`${label}: "topic_ids" must be an array`);
  } else {
    for (const id of data.topic_ids) {
      if (!ctx.topicIds.has(id)) errors.push(`${label}: unpinned topic_id "${id}"`);
    }
  }
  validateFiveTests(data.five_tests, `${label}.five_tests`, ctx, errors);
  if (!Array.isArray(data.open_questions) || data.open_questions.some(q => typeof q !== 'string')) {
    errors.push(`${label}: "open_questions" must be an array of strings`);
  }

  checkPrivacy(data, label, errors);
  return errors;
}

export function checkFiveTest(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: five-test output must be a JSON object`];

  const specStr = typeof data.spec === 'string' ? data.spec.trim().replaceAll('\\', '/') : '';
  if (!specStr.startsWith('docs/specs/') || !specStr.endsWith('.md') || !isRepoRegularFile(specStr, ctx.root)) {
    errors.push(`${label}: spec "${data.spec}" must be a repo-contained regular file under docs/specs/`);
  }
  if (!isObject(data.pins) || !isHexPin(data.pins.main)) {
    errors.push(`${label}: pins.main must be a valid hex commit pin`);
  }
  if (isObject(data.pins) && Object.hasOwn(data.pins, 'marble') && data.pins.marble !== undefined && !isHexPin(data.pins.marble)) {
    errors.push(`${label}: pins.marble must be a valid hex commit pin when present`);
  }
  validateFiveTests(data.tests, `${label}.tests`, ctx, errors);

  checkPrivacy(data, label, errors);
  return errors;
}

export function classifyFile(filePath, root = ROOT) {
  const rel = relative(root, resolve(filePath)).replaceAll('\\', '/');
  if (rel.startsWith('factory/orders/') && rel.endsWith('.json')) return 'order';
  if (rel.startsWith('factory/out/topic-triage/') && rel.endsWith('.json')) return 'topic-triage';
  if (rel.startsWith('factory/out/pack-recon/') && rel.endsWith('.json')) return 'pack-recon';
  if (rel.startsWith('factory/out/five-test/') && rel.endsWith('.json')) return 'five-test';
  return null;
}

export function checkFile(filePath, ctx) {
  const abs = resolve(ctx.root, filePath);
  const kind = classifyFile(abs, ctx.root);
  if (!kind) return [`${filePath}: unsupported factory JSON path`];
  let data;
  try {
    data = JSON.parse(readFileSync(abs, 'utf8'));
  } catch (err) {
    return [`${filePath}: invalid JSON (${err.message})`];
  }
  if (kind === 'order') return checkOrder(data, abs, ctx);
  if (kind === 'topic-triage') return checkTopicTriage(data, abs, ctx);
  if (kind === 'pack-recon') return checkPackRecon(data, abs, ctx);
  if (kind === 'five-test') return checkFiveTest(data, abs, ctx);
  return [];
}

export function checkAll(root = ROOT) {
  const ctx = loadContext(root);
  const errors = [];
  const orderFiles = listJsonFiles(join(root, 'factory/orders'));
  const triageFiles = listJsonFiles(join(root, 'factory/out/topic-triage'));
  const reconFiles = listJsonFiles(join(root, 'factory/out/pack-recon'));
  const fiveTestFiles = listJsonFiles(join(root, 'factory/out/five-test'));

  const seenOrderIds = new Map();
  for (const file of orderFiles) {
    let data;
    try {
      data = JSON.parse(readFileSync(file, 'utf8'));
    } catch (err) {
      errors.push(`${relative(root, file)}: invalid JSON (${err.message})`);
      continue;
    }
    errors.push(...checkOrder(data, file, ctx));
    if (isNonEmptyString(data?.id)) {
      if (seenOrderIds.has(data.id)) {
        errors.push(`Duplicate order id "${data.id}" in ${relative(root, file)} and ${seenOrderIds.get(data.id)}`);
      } else {
        seenOrderIds.set(data.id, relative(root, file));
      }
    }
  }
  for (const file of triageFiles) errors.push(...checkFile(file, ctx));
  for (const file of reconFiles) errors.push(...checkFile(file, ctx));
  for (const file of fiveTestFiles) errors.push(...checkFile(file, ctx));

  return {
    ok: errors.length === 0,
    counts: {
      orders: orderFiles.length,
      topicTriage: triageFiles.length,
      packRecon: reconFiles.length,
      fiveTest: fiveTestFiles.length,
    },
    errors,
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = process.argv.slice(2).filter(arg => arg !== '--all');
  if (args.length === 0) {
    const result = checkAll(ROOT);
    if (!result.ok) {
      for (const err of result.errors) console.error(`ERROR: ${err}`);
      process.exit(1);
    }
    const {orders, topicTriage, packRecon, fiveTest} = result.counts;
    console.log(`factory-check ok: ${orders} orders, ${topicTriage} topic-triage, ${packRecon} pack-recon, ${fiveTest} five-test.`);
  } else {
    const ctx = loadContext(ROOT);
    const errors = [];
    for (const target of args) {
      const abs = resolve(ROOT, target);
      if (!existsSync(abs) || !statSync(abs).isFile()) {
        errors.push(`${target}: file not found`);
        continue;
      }
      errors.push(...checkFile(abs, ctx));
    }
    if (errors.length) {
      for (const err of errors) console.error(`ERROR: ${err}`);
      process.exit(1);
    }
    console.log(`factory-check ok: ${args.length} file(s) validated.`);
  }
}
