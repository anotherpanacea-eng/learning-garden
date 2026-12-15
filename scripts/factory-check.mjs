import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {basename, dirname, extname, join, relative, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../', import.meta.url)));

export const TASK_TYPES = new Set([
  'ART-GEN', 'ART-WIRE', 'TOPIC-TRIAGE', 'PACK-RECON', 'FIVE-TEST',
  'COPY-LINT', 'LANG-PANEL', 'INVESTIGATE', 'SLICE-SPEC', 'SLICE-BUILD', 'REPIN',
]);
export const TIERS = new Set(['A', 'A-deep', 'B', 'C', 'M']);
export const ORDER_KEYS = ['id', 'type', 'tier', 'batch', 'inputs', 'output', 'checks', 'accept', 'forbid'];
export const PACK_VERDICTS = new Set(['fold', 'keep', 'merge', 'retire']);
export const FIVE_TEST_KEYS = ['need', 'handle', 'demonstration', 'different_use', 'lasts'];

const LOCAL_PATH_RE = /(?:^|[\s"'`(])(?:[A-Za-z]:\\|\/Users\/|\/home\/)/;
const EMAIL_RE = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
const FIVE_TEST_STATUS_RE = /^(?:met|mark only|missing|later,\s*slice\s+.+)$/;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function walkStrings(value, path = '', out = []) {
  if (typeof value === 'string') {
    out.push([path, value]);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => walkStrings(item, `${path}[${index}]`, out));
  } else if (isObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      walkStrings(item, path ? `${path}.${key}` : key, out);
    }
  }
  return out;
}

function checkPrivacyStrings(data, label, errors) {
  for (const [field, text] of walkStrings(data)) {
    if (LOCAL_PATH_RE.test(text)) {
      errors.push(`${label}: ${field} contains a machine-local absolute path`);
    }
    if (EMAIL_RE.test(text) && !text.includes('.invalid') && !text.includes('example.com')) {
      errors.push(`${label}: ${field} contains an email-like identifier`);
    }
  }
}

export function loadContext(root = ROOT) {
  const valley = JSON.parse(readFileSync(join(root, 'dist/world/content/valley.json'), 'utf8'));
  const stopIds = new Set((valley.stops ?? []).map(stop => stop.id));

  const manifest = JSON.parse(readFileSync(join(root, 'content/world/art-manifest.json'), 'utf8'));
  const artAssets = new Set(Object.keys(manifest.assets ?? {}));

  const topicsDoc = JSON.parse(readFileSync(join(root, 'curriculum/marble/topics.json'), 'utf8'));
  const topicIds = new Set((topicsDoc.topics ?? []).map(topic => topic.id));

  const depsDoc = JSON.parse(readFileSync(join(root, 'curriculum/marble/dependencies.json'), 'utf8'));
  const hardEdges = new Map();
  const softEdges = new Map();
  for (const edge of depsDoc.dependencies ?? []) {
    const bucket = edge.strength === 'hard' ? hardEdges : softEdges;
    if (!bucket.has(edge.topicId)) bucket.set(edge.topicId, new Set());
    bucket.get(edge.topicId).add(edge.prerequisiteId);
  }

  const packsDoc = JSON.parse(readFileSync(join(root, 'factory/packs.json'), 'utf8'));
  const inventoryIds = new Set([
    ...(packsDoc.packs ?? []).map(item => item.id),
    ...(packsDoc.kinds_of_play ?? []).map(item => item.id),
  ]);

  return {root, stopIds, artAssets, topicIds, hardEdges, softEdges, inventoryIds};
}

export function validPlace(place, stopIds) {
  if (place === null) return true;
  if (!isNonEmptyString(place)) return false;
  const trimmed = place.trim();
  if (stopIds.has(trimmed)) return true;
  const base = trimmed.split(/[\s/(]/)[0];
  return stopIds.has(base);
}

export function checkOrder(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: order must be a JSON object`];

  for (const key of ORDER_KEYS) {
    if (!Object.hasOwn(data, key)) errors.push(`${label}: missing required key "${key}"`);
  }
  if (!isNonEmptyString(data.id)) errors.push(`${label}: "id" must be a non-empty string`);
  if (!TASK_TYPES.has(data.type)) errors.push(`${label}: invalid type "${data.type}"`);
  if (!TIERS.has(data.tier)) errors.push(`${label}: invalid tier "${data.tier}"`);
  if (!isNonEmptyString(data.batch)) errors.push(`${label}: "batch" must be a non-empty string`);
  if (!isNonEmptyString(data.output)) errors.push(`${label}: "output" must be a non-empty string`);
  if (!isNonEmptyString(data.accept)) errors.push(`${label}: "accept" must be a non-empty string`);

  if (!Array.isArray(data.checks) || !data.checks.length || data.checks.some(item => !isNonEmptyString(item))) {
    errors.push(`${label}: "checks" must be a non-empty array of strings`);
  }
  if (!Array.isArray(data.forbid) || !data.forbid.length || data.forbid.some(item => !isNonEmptyString(item))) {
    errors.push(`${label}: "forbid" must be a non-empty array of strings`);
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
    if (!isObject(data.inputs.pins) || !isNonEmptyString(data.inputs.pins.main)) {
      errors.push(`${label}: inputs.pins.main must be a non-empty commit pin`);
    }
    if (data.type === 'TOPIC-TRIAGE' && !isNonEmptyString(data.inputs.pins?.marble)) {
      errors.push(`${label}: TOPIC-TRIAGE requires inputs.pins.marble`);
    }
    if (data.type === 'ART-GEN') {
      const assets = data.inputs.assets;
      const requires = data.inputs.requires;
      if (assets !== undefined) {
        if (!Array.isArray(assets) || !assets.length) {
          errors.push(`${label}: ART-GEN inputs.assets must be a non-empty array`);
        } else {
          for (const asset of assets) {
            if (!ctx.artAssets.has(asset)) {
              errors.push(`${label}: ART-GEN asset "${asset}" is not in content/world/art-manifest.json`);
            }
          }
        }
      } else if (!Array.isArray(requires) || !requires.length) {
        errors.push(`${label}: ART-GEN requires non-empty inputs.assets or an explicit inputs.requires hold`);
      }
    }
  }

  checkPrivacyStrings(data, label, errors);
  return errors;
}

export function checkTopicTriage(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: topic-triage output must be a JSON object`];

  if (!isNonEmptyString(data.order)) errors.push(`${label}: missing non-empty "order"`);
  if (!isObject(data.pins) || !isNonEmptyString(data.pins.main) || !isNonEmptyString(data.pins.marble)) {
    errors.push(`${label}: pins.main and pins.marble are required`);
  }
  if (!Array.isArray(data.open_questions)) errors.push(`${label}: "open_questions" must be an array`);
  if (!Array.isArray(data.rows) || !data.rows.length) {
    errors.push(`${label}: "rows" must be a non-empty array`);
    return errors;
  }

  const seenTopics = new Set();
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

    if (!validPlace(row.place, ctx.stopIds)) {
      errors.push(`${loc} has unknown place "${row.place}"`);
    }
    if (!Number.isInteger(row.fit) || row.fit < 0 || row.fit > 2) {
      errors.push(`${loc} fit must be integer 0, 1, or 2`);
    } else if (row.place === null && row.fit !== 0) {
      errors.push(`${loc} has null place with non-zero fit ${row.fit}`);
    }

    const expectedHard = ctx.hardEdges.get(id) ?? new Set();
    const expectedSoft = ctx.softEdges.get(id) ?? new Set();
    for (const [edgeField, expected] of [['hard', expectedHard], ['soft', expectedSoft]]) {
      if (row[edgeField] === undefined) continue;
      if (!Array.isArray(row[edgeField])) {
        errors.push(`${loc} "${edgeField}" must be an array`);
        continue;
      }
      for (const prereq of row[edgeField]) {
        if (!ctx.topicIds.has(prereq)) {
          errors.push(`${loc} ${edgeField} prerequisite "${prereq}" is not in topics.json`);
        } else if (ctx.topicIds.has(id) && !expected.has(prereq)) {
          errors.push(`${loc} ${edgeField} prerequisite "${prereq}" is not a direct ${edgeField} edge of "${id}"`);
        }
      }
    }
  });

  checkPrivacyStrings(data, label, errors);
  return errors;
}

export function checkPackRecon(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: pack-recon output must be a JSON object`];

  if (!isNonEmptyString(data.inventory_id) || !ctx.inventoryIds.has(data.inventory_id)) {
    errors.push(`${label}: inventory_id "${data.inventory_id}" is not in factory/packs.json`);
  }
  if (!isObject(data.pins) || !isNonEmptyString(data.pins.main)) {
    errors.push(`${label}: pins.main is required`);
  }
  if (!PACK_VERDICTS.has(data.verdict)) {
    errors.push(`${label}: invalid verdict "${data.verdict}"`);
  }
  if (data.verdict === 'fold' && !isNonEmptyString(data.slice)) {
    errors.push(`${label}: verdict "fold" requires a non-empty "slice"`);
  }
  if (!validPlace(data.world_home ?? null, ctx.stopIds)) {
    errors.push(`${label}: unknown world_home "${data.world_home}"`);
  }
  if (!Array.isArray(data.topic_ids)) {
    errors.push(`${label}: "topic_ids" must be an array`);
  } else {
    for (const id of data.topic_ids) {
      if (!ctx.topicIds.has(id)) errors.push(`${label}: unpinned topic_id "${id}"`);
    }
  }
  if (!Array.isArray(data.open_questions)) {
    errors.push(`${label}: "open_questions" must be an array`);
  }

  checkPrivacyStrings(data, label, errors);
  return errors;
}

export function checkFiveTest(data, filePath, ctx) {
  const errors = [];
  const label = relative(ctx.root, filePath).replaceAll('\\', '/');
  if (!isObject(data)) return [`${label}: five-test output must be a JSON object`];

  if (!isNonEmptyString(data.spec) || !existsSync(resolve(ctx.root, data.spec))) {
    errors.push(`${label}: spec path "${data.spec}" does not exist`);
  }
  if (!isObject(data.pins) || !isNonEmptyString(data.pins.main)) {
    errors.push(`${label}: pins.main is required`);
  }
  if (!isObject(data.tests)) {
    errors.push(`${label}: "tests" must be an object`);
    return errors;
  }

  for (const key of FIVE_TEST_KEYS) {
    const entry = data.tests[key];
    if (!isObject(entry)) {
      errors.push(`${label}: tests.${key} must be an object`);
      continue;
    }
    if (!isNonEmptyString(entry.status) || !FIVE_TEST_STATUS_RE.test(entry.status.trim())) {
      errors.push(`${label}: tests.${key} has invalid status "${entry.status}"`);
    }
    if (entry.status === 'met' && !isNonEmptyString(entry.evidence)) {
      errors.push(`${label}: tests.${key} is "met" without evidence`);
    }
    if (isNonEmptyString(entry.path) && !existsSync(resolve(ctx.root, entry.path))) {
      errors.push(`${label}: tests.${key} evidence path "${entry.path}" does not exist`);
    }
  }

  checkPrivacyStrings(data, label, errors);
  return errors;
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
