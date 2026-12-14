#!/usr/bin/env python3
"""Marble supplement: new upstream topics added beside the pinned taxonomy, never replacing it.

The pin in curriculum/marble/ stays at 96a7933 with every id, link and save that uses it.
curriculum/marble-supplement/ holds, unchanged from upstream commit d0e6832:
  - topics.json: every topic absent from the pin whose source age range reaches 7 or later,
    plus any newer topic those need as a prerequisite (age fields are reference metadata only);
  - dependencies.json: every upstream edge with a supplement endpoint whose other endpoint is
    pinned or in the supplement. Edges whose dependent topic is pinned are suggestions upstream
    makes for an existing topic; the pinned files are not changed;
  - teaching-research.json: the upstream records for supplement topics (agent-written proposals,
    CC BY-SA; paraphrase, never copy into game text);
  - overlaps.csv: for each supplement topic, the most similar pinned topics, for review. Nothing
    is renamed, merged or retired.

  python3 scripts/marble-supplement.py --upstream <os-taxonomy clone>          # rebuild
  python3 scripts/marble-supplement.py --upstream <os-taxonomy clone> --check  # rebuild matches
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
    edges = [e for e in deps if (e['topicId'] in sup or e['prerequisiteId'] in sup)
             and e['topicId'] in pin.keys() | sup and e['prerequisiteId'] in pin.keys() | sup]
    research = git_json(up, 'data/teaching-research.json')
    records = [r for r in research['records'] if r['topicId'] in sup]
    src = f'https://github.com/withmarbleapp/os-taxonomy/tree/{TARGET}'
    out = {
        'topics.json': dump({'version': 'v1', 'sourceCommit': TARGET, 'source': src, 'basePin': PIN,
                             'note': 'Unchanged upstream records for topics absent from the base pin. Supplements, never replaces, curriculum/marble/.',
                             'topicCount': len(topics), 'topics': topics}),
        'dependencies.json': dump({'version': 'v1', 'sourceCommit': TARGET, 'basePin': PIN,
                                   'note': 'Upstream edges (topicId depends on prerequisiteId) with at least one supplement endpoint. An edge whose topicId is pinned is an upstream suggestion for an existing topic; curriculum/marble/ is unchanged.',
                                   'edgeCount': len(edges), 'dependencies': edges}),
        'teaching-research.json': dump({'schemaVersion': research['schemaVersion'], 'version': research['version'],
                                        'sourceCommit': TARGET, 'notes': research['notes'],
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
        linked = sorted({e['prerequisiteId'] if e['topicId'] == t['id'] else e['topicId'] for e in edges
                         if t['id'] in (e['topicId'], e['prerequisiteId'])} & pin.keys())
        rows.append([t['id'], t['name'], t['subject'], t['domain'], t.get('ageRangeStart', ''), t.get('ageRangeEnd', ''),
                     'yes' if any(r['topicId'] == t['id'] for r in records) else 'no',
                     'review: possible overlap' if best >= 0.3 else 'close neighbour' if best >= 0.2 else 'new ground',
                     ' | '.join(f"{i} {pin[i]['name']} ({s:.2f})" for s, i in scored if s >= 0.12),
                     len(linked)])
    b = io.StringIO()
    w = csv.writer(b, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(['topic_id', 'name', 'subject', 'domain', 'source_age_start', 'source_age_end', 'research_record',
                'overlap', 'closest_pinned_topics_with_word_similarity', 'pinned_topics_linked_by_upstream_edges'])
    w.writerows(rows)
    out['overlaps.csv'] = b.getvalue()
    return out


def validate():
    pin_t, pin_e = pinned()
    pin = {t['id'] for t in pin_t}
    load = lambda n: json.loads((DIR / n).read_text(encoding='utf8'))
    T, E, R = load('topics.json'), load('dependencies.json'), load('teaching-research.json')
    sup = [t['id'] for t in T['topics']]
    ids = set(sup)
    assert T['topicCount'] == len(sup) == len(ids), 'duplicate or miscounted supplement topics'
    assert not ids & pin, 'a supplement topic reuses a pinned id'
    assert T['basePin'] == PIN and T['sourceCommit'] == TARGET, 'unexpected commits'
    keys = set()
    for e in E['dependencies']:
        k = (e['prerequisiteId'], e['topicId'])
        assert k not in keys and k[0] != k[1] and e['strength'] in ('hard', 'soft'), f'bad edge {k}'
        assert ids & set(k) and set(k) <= ids | pin, f'edge outside pin and supplement {k}'
        keys.add(k)
    assert E['edgeCount'] == len(keys)
    for t in T['topics']:
        assert (t.get('ageRangeEnd') or 0) >= AGE or any(e['prerequisiteId'] == t['id'] and e['topicId'] in ids
                                                          for e in E['dependencies']), f'{t["id"]} not upper-range or needed'
    rec = [r['topicId'] for r in R['records']]
    assert R['recordCount'] == len(rec) == len(set(rec)) and set(rec) <= ids, 'research records must be supplement topics'
    with open(DIR / 'overlaps.csv', newline='', encoding='utf8') as f:
        assert [r['topic_id'] for r in csv.DictReader(f)] and {r for r in ids} == {r['topic_id'] for r in csv.DictReader(open(DIR / 'overlaps.csv', encoding='utf8'))}
    out, indeg = collections.defaultdict(list), collections.Counter()
    for p, c in {(e['prerequisiteId'], e['topicId']) for e in pin_e} | keys:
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
    assert seen == len(nodes), 'pin plus supplement has a cycle'
    into = sum(e['topicId'] in pin for e in E['dependencies'])
    print(f'Supplement valid: {len(ids)} topics beside {len(pin)} pinned, {len(keys)} edges '
          f'({into} upstream suggestions for pinned topics), {len(rec)} research records, combined graph acyclic.')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--upstream', type=Path)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    if a.upstream:
        files = build(a.upstream)
        stale = [n for n, c in files.items() if a.check and (not (DIR / n).exists() or (DIR / n).read_text(encoding='utf8') != c)]
        if not a.check:
            DIR.mkdir(exist_ok=True)
            for n, c in files.items():
                (DIR / n).write_text(c, encoding='utf8')
        if stale:
            sys.exit('Stale supplement: ' + ', '.join(stale))
    validate()


if __name__ == '__main__':
    main()
