#!/usr/bin/env python3
"""Marble supplement: new upstream topics added beside the pinned taxonomy, never replacing it.

The pin in curriculum/marble/ stays at 96a7933 with every id, link and save that uses it.
curriculum/marble-supplement/ holds, unchanged from upstream commit d0e6832:
  - topics.json: every topic absent from the pin whose source age range reaches 7 or later,
    plus any newer topic those need as a prerequisite (age fields are reference metadata only);
  - dependencies.json: every upstream edge whose dependent topic is in the supplement and whose
    prerequisite is pinned or in the supplement;
  - suggested-for-pinned.json: upstream edges whose dependent topic is pinned and whose
    prerequisite is in the supplement. Suggestions only, kept apart from current pinned requirements;
  - prerequisite-drift.csv: hard edges from a supplement topic to a pinned prerequisite whose upstream
    record changed since the pin, so authors check what the shared id is assumed to teach;
  - teaching-research.json: the upstream records for supplement topics (agent-written proposals,
    CC BY-SA; paraphrase, never copy into game text);
  - overlaps.csv: for each supplement topic, pinned predecessors named in upstream merge or
    retirement maps, then the most similar pinned topics by shared words, for review. Nothing is
    renamed, merged or retired.

  python3 scripts/marble-supplement.py --upstream <os-taxonomy clone>          # rebuild
  python3 scripts/marble-supplement.py --upstream <os-taxonomy clone> --check  # rebuild matches (needs --upstream)
  python3 scripts/marble-supplement.py                                         # offline validation
"""
import argparse, collections, csv, io, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PIN = '96a7933754af672e1bfdbf7ecb05c325860c6e0d'
TARGET = 'd0e68328407b5c60a45f1e40bc0ef3a4e601284e'
DIR = ROOT / 'curriculum/marble-supplement'
AGE = 7
STOP = set('a an and or the of to in on for with by as at from is are be it its their they them this that these those '
           'how what why when which who into using use used can their each one two more than not such e g eg'.split())


def git_json(up, path):
    return json.loads(subprocess.run(['git', '-C', str(up), 'show', f'{TARGET}:{path}'], check=True,
                                     capture_output=True).stdout)


def pinned():
    t = json.loads((ROOT / 'curriculum/marble/topics.json').read_text(encoding='utf8'))['topics']
    e = json.loads((ROOT / 'curriculum/marble/dependencies.json').read_text(encoding='utf8'))['dependencies']
    return t, e


def words(t):
    return {w for w in re.findall(r'[a-z]+', (t['name'] + ' ' + t['name'] + ' ' + t['description']).lower())
            if w not in STOP and len(w) > 2}


def dump(x):
    return json.dumps(x, ensure_ascii=False, indent=1) + '\n'


def build(up):
    pin_t, _ = pinned()
    pin = {t['id']: t for t in pin_t}
    up_t = git_json(up, 'data/topics.json')['topics']
    by = {t['id']: t for t in up_t}
    deps = git_json(up, 'data/dependencies.json')['dependencies']
    sup = {i for i, t in by.items() if i not in pin and (t.get('ageRangeEnd') or 0) >= AGE}
    grew = True
    while grew:
        grew = False
        for e in deps:
            if e['topicId'] in sup and e['prerequisiteId'] not in pin and e['prerequisiteId'] not in sup:
                sup.add(e['prerequisiteId'])
                grew = True
    topics = [t for t in up_t if t['id'] in sup]
    edges = [e for e in deps if e['topicId'] in sup and e['prerequisiteId'] in pin.keys() | sup]
    suggested = [e for e in deps if e['topicId'] in pin and e['prerequisiteId'] in sup]
    # Pinned ids that upstream merged or retired into a supplement topic (explicit predecessor links).
    pred = collections.defaultdict(set)
    reports = [p for p in subprocess.run(['git', '-C', str(up), 'ls-tree', '--name-only', TARGET, 'reports/'], check=True,
                                         capture_output=True, text=True).stdout.split('\n') if 'retire' in p and p.endswith('.json')]
    for path in sorted(reports):
        d = git_json(up, path)
        name = path.split('/')[-1]
        pairs = []
        for k in ('merges', 'splitTransfers'):
            for old, new in (d.get(k) or {}).items():
                pairs += [(old, n, name) for n in ([new] if isinstance(new, str) else new)]
        for r in d.get('retirements') or []:
            pairs += [(r['retiredId'], x['topicId'], name) for x in r['destinations']]
        for old, new, name in pairs:
            if old in pin and new in sup:
                pred[new].add((old, name))
    research = git_json(up, 'data/teaching-research.json')
    records = [r for r in research['records'] if r['topicId'] in sup]
    src = f'https://github.com/withmarbleapp/os-taxonomy/tree/{TARGET}'
    out = {
        'topics.json': dump({'version': 'v1', 'sourceCommit': TARGET, 'source': src, 'basePin': PIN,
                             'note': 'Unchanged upstream records for topics absent from the base pin. Supplements, never replaces, curriculum/marble/.',
                             'topicCount': len(topics), 'topics': topics}),
        'dependencies.json': dump({'version': 'v1', 'sourceCommit': TARGET, 'basePin': PIN,
                                   'note': 'Upstream edges (topicId depends on prerequisiteId) whose topicId is a supplement topic. A pinned prerequisite id means what the pinned record says; see prerequisite-drift.csv where upstream changed it.',
                                   'edgeCount': len(edges), 'dependencies': edges}),
        'suggested-for-pinned.json': dump({'version': 'v1', 'sourceCommit': TARGET, 'basePin': PIN,
                                           'note': 'Upstream edges whose topicId is pinned and whose prerequisiteId is a supplement topic. Suggestions only: they are not requirements of the pinned topics, and curriculum/marble/ is unchanged.',
                                           'edgeCount': len(suggested), 'dependencies': suggested}),
        'teaching-research.json': dump({'schemaVersion': research['schemaVersion'], 'version': research['version'],
                                        'sourceCommit': TARGET, 'basePin': PIN, 'notes': research['notes'],
                                        'recordCount': len(records), 'records': records}),
    }
    # Overlap review: closest pinned topics in the same subject by shared name/description words.
    pw = {i: words(t) for i, t in pin.items()}
    rows = []
    for t in sorted(topics, key=lambda t: (t['subject'], t['domain'], t['name'])):
        w = words(t)
        scored = sorted(((len(w & pw[i]) / len(w | pw[i]), i) for i in pin if pin[i]['subject'] == t['subject'] and w | pw[i]),
                        reverse=True)[:3]
        best = scored[0][0] if scored else 0
        # Count neighbours in both directions for the report only. Incoming links remain suggestions.
        linked = sorted({e['prerequisiteId'] if e['topicId'] == t['id'] else e['topicId'] for e in edges + suggested
                         if t['id'] in (e['topicId'], e['prerequisiteId'])} & pin.keys())
        preds = sorted(pred.get(t['id'], ()))
        rows.append([t['id'], t['name'], t['subject'], t['domain'], t.get('ageRangeStart', ''), t.get('ageRangeEnd', ''),
                     'yes' if any(r['topicId'] == t['id'] for r in records) else 'no',
                     ' | '.join(f"{i} {pin[i]['name']} ({src})" for i, src in preds),
                     'upstream predecessor' if preds else 'review: possible overlap' if best >= 0.3 else 'close neighbour' if best >= 0.2 else 'new ground',
                     ' | '.join(f"{i} {pin[i]['name']} ({s:.2f})" for s, i in scored if s >= 0.12),
                     len(linked)])
    b = io.StringIO()
    w = csv.writer(b, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(['topic_id', 'name', 'subject', 'domain', 'source_age_start', 'source_age_end', 'research_record',
                'upstream_predecessors_in_pin', 'overlap', 'closest_pinned_topics_with_word_similarity', 'pinned_topics_linked_by_upstream_edges'])
    w.writerows(rows)
    out['overlaps.csv'] = b.getvalue()
    # Hard prerequisites that are pinned ids whose upstream record changed since the pin.
    fields = ['name', 'description', 'evidence']  # what the id teaches; age metadata is not content
    rows = []
    for e in sorted(edges, key=lambda e: (by[e['topicId']]['name'], e['prerequisiteId'])):
        p = e['prerequisiteId']
        if e['strength'] != 'hard' or p not in pin:
            continue
        changed = [f for f in fields if pin[p].get(f) != by[p].get(f)]
        if not changed:
            continue
        rows.append([e['topicId'], by[e['topicId']]['name'], p, pin[p]['name'], by[p]['name'] if by[p]['name'] != pin[p]['name'] else '',
                     ' '.join(changed), 'pending'])
    b = io.StringIO()
    w = csv.writer(b, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(['topic_id', 'topic_name', 'pinned_prerequisite_id', 'pinned_prerequisite_name', 'upstream_name_if_changed',
                'changed_fields', 'review'])
    w.writerows(rows)
    out['prerequisite-drift.csv'] = b.getvalue()
    return out


def validate():
    pin_t, pin_e = pinned()
    pin = {t['id'] for t in pin_t}
    load = lambda n: json.loads((DIR / n).read_text(encoding='utf8'))
    T, E, S, R = (load(n) for n in ('topics.json', 'dependencies.json', 'suggested-for-pinned.json', 'teaching-research.json'))
    for name, f in (('topics.json', T), ('dependencies.json', E), ('suggested-for-pinned.json', S), ('teaching-research.json', R)):
        assert f.get('sourceCommit') == TARGET and f.get('basePin') == PIN, f'{name}: unexpected sourceCommit or basePin'
    sup = [t['id'] for t in T['topics']]
    ids = set(sup)
    assert T['topicCount'] == len(sup) == len(ids), 'duplicate or miscounted supplement topics'
    assert not ids & pin, 'a supplement topic reuses a pinned id'

    def edges(f, dependent, prereq):
        keys = set()
        for e in f['dependencies']:
            k = (e['prerequisiteId'], e['topicId'])
            assert k not in keys and k[0] != k[1] and e['strength'] in ('hard', 'soft'), f'bad edge {k}'
            assert k[1] in dependent and k[0] in prereq, f'edge in the wrong file {k}'
            keys.add(k)
        assert f['edgeCount'] == len(keys) == len(f['dependencies'])
        return keys

    own = edges(E, ids, ids | pin)
    suggested = edges(S, pin, ids)
    for t in T['topics']:
        assert (t.get('ageRangeEnd') or 0) >= AGE or any(p == t['id'] and c in ids for p, c in own), f'{t["id"]} not upper-range or needed'
    rec = [r['topicId'] for r in R['records']]
    assert R['recordCount'] == len(rec) == len(set(rec)) and set(rec) <= ids, 'research records must be supplement topics'
    with open(DIR / 'overlaps.csv', newline='', encoding='utf8') as f:
        rows = [r['topic_id'] for r in csv.DictReader(f)]
    assert len(rows) == len(set(rows)) == len(ids) and set(rows) == ids, 'overlaps.csv needs exactly one row per supplement topic'
    with open(DIR / 'prerequisite-drift.csv', newline='', encoding='utf8') as f:
        drift = [(r['pinned_prerequisite_id'], r['topic_id']) for r in csv.DictReader(f)]
    hard_to_pin = {(e['prerequisiteId'], e['topicId']) for e in E['dependencies']
                   if e['strength'] == 'hard' and e['prerequisiteId'] in pin}
    assert len(drift) == len(set(drift)) and set(drift) <= hard_to_pin, 'drift rows must be supplement hard edges to pinned ids'
    # Acyclic with the pin and the supplement's own edges. Suggested edges are not requirements, so they
    # are checked separately: pin + supplement + suggestions must also stay acyclic if an author adopts them.
    for label, extra in (('pin plus supplement', own), ('pin plus supplement plus suggestions', own | suggested)):
        out, indeg = collections.defaultdict(list), collections.Counter()
        for p, c in {(e['prerequisiteId'], e['topicId']) for e in pin_e} | extra:
            out[p].append(c)
            indeg[c] += 1
        nodes = pin | ids
        queue, seen = [n for n in nodes if not indeg[n]], 0
        while queue:
            n = queue.pop()
            seen += 1
            for c in out[n]:
                indeg[c] -= 1
                if not indeg[c]:
                    queue.append(c)
        assert seen == len(nodes), f'{label} has a cycle'
    print(f'Supplement valid: {len(ids)} topics beside {len(pin)} pinned, {len(own)} supplement edges, '
          f'{len(suggested)} separate suggestions for pinned topics, {len(drift)} drifted hard prerequisites to review, '
          f'{len(rec)} research records, graphs acyclic.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--upstream', type=Path, help='full os-taxonomy clone containing the target commit')
    ap.add_argument('--check', action='store_true', help='with --upstream: verify files match a rebuild')
    a = ap.parse_args()
    if a.check and not a.upstream:
        ap.error('--check rebuilds from upstream and needs --upstream; run with no arguments for offline validation')
    if a.upstream:
        files = build(a.upstream)
        if a.check:
            stale = [n for n, c in files.items() if not (DIR / n).exists() or (DIR / n).read_text(encoding='utf8') != c]
            if stale:
                sys.exit('Stale supplement: ' + ', '.join(stale))
        else:
            DIR.mkdir(exist_ok=True)
            for n, c in files.items():
                (DIR / n).write_text(c, encoding='utf8')
    validate()


if __name__ == '__main__':
    main()
