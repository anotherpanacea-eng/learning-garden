#!/usr/bin/env python3
"""REPIN measurement (spec 667): compare the pinned Marble files with a newer upstream commit.

Reads only:
  - curriculum/marble/topics.json and dependencies.json (the current pin), checked against
    the pinned commit in an upstream checkout;
  - data/topics.json, data/dependencies.json, the topic ids of data/teaching-research.json and
    the retirement reports (reports/*retire*.json) at the target commit of that checkout;
  - curriculum/six-act-topic-plan.csv for the owning strand of each existing subject/domain;
  - tracked repository files, scanned for Marble topic ids, to list which local references move.

Writes factory/out/repin/*.csv and the generated block of the REPIN report. Nothing here changes
the pin, the runtime graph, dist/ or any save. Teaching-research text is never copied.

  python3 scripts/marble-repin-diff.py --upstream ../os-taxonomy            # write
  python3 scripts/marble-repin-diff.py --upstream ../os-taxonomy --check    # verify outputs are current

The upstream checkout needs both commits (a full clone of withmarbleapp/os-taxonomy).
"""
import argparse, collections, csv, io, json, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PIN = '96a7933754af672e1bfdbf7ecb05c325860c6e0d'
TARGET = 'd0e68328407b5c60a45f1e40bc0ef3a4e601284e'
OUT = ROOT / 'factory/out/repin'
REPORT = OUT / 'REPIN-d0e6832.md'
START, END = '<!-- repin:generated:start -->', '<!-- repin:generated:end -->'

# Proposed homes for subject/domain groups that do not exist at the pin. Proposals only: the owner
# assigns strands. X-* codes are the "explicit extension pathways outside Marble" in
# docs/six-act-strands.md, which upstream now partly covers.
PROPOSED = {
    ('Computing', 'Algorithms & Programming'): 'C1',
    ('Computing', 'Data Representation'): 'C1',
    ('Computing', 'Designing Digital Solutions'): 'C1',
    ('Computing', 'Digital Systems'): 'C1',
    ('Computing', 'Digital Tools & Collaboration'): 'C1',
    ('Computing', 'Privacy & Security'): 'C1',
    ('Geography', 'Maps & Spatial Skills'): 'X-cartography',
    ('Geography', 'Places & Environments'): 'X-cartography',
    ('History', 'Family & Community History'): 'H1',
    ('History', 'Early Societies'): 'H2',
    ('History', 'Modern History'): 'H2',
    ('Science', 'Design & Technology'): 'S1',
    ('Life Skills', 'Food & Cooking'): 'unowned',
    ('Life Skills', 'Health & Safety'): 'L3',
    ('Art & Design', 'Drawing & Mark Making'): 'X-visual-art',
    ('Art & Design', 'Visual Composition'): 'X-visual-art',
    ('Performing Arts', 'Music'): 'X-music',
    ('Performing Arts', 'Dance & Movement'): 'unowned',
    ('Français', 'Langage oral'): 'X-french',
    ('Français', 'Orthographe'): 'X-french',
}
FIVE = ['S4', 'S8', 'H2', 'C1', 'L2']
# Whole-graph indices that are regenerated from the pin; citations there are not hand references.
WHOLE_GRAPH = {'curriculum/topic-coverage.csv', 'curriculum/six-act-topic-plan.csv',
               'docs/learning-atlas.md', 'dist/grownup-atlas.json'}
SKIP_PREFIX = ('curriculum/marble/', 'factory/out/repin/')
ID = re.compile(r'mt_[A-Za-z0-9_-]{10}(?![A-Za-z0-9_-])')
UPPER_AGE = 7  # source ageRangeEnd >= 7: reference metadata only, never placement


def git(up, *a):
    return subprocess.run(['git', '-C', str(up), *a], check=True, capture_output=True).stdout


def at(up, commit, path):
    return json.loads(git(up, 'show', f'{commit}:{path}'))


def strand_of_domains():
    own = collections.defaultdict(collections.Counter)
    with open(ROOT / 'curriculum/six-act-topic-plan.csv', newline='', encoding='utf8') as f:
        for r in csv.DictReader(f):
            own[(r['subject'], r['domain'])][r['owning_strand']] += 1
    return {k: v.most_common(1)[0][0] for k, v in own.items()}, {
        r['topic_id']: r['owning_strand'] for r in csv.DictReader(open(ROOT / 'curriculum/six-act-topic-plan.csv', encoding='utf8'))}


def retirements(up):
    names = [p for p in git(up, 'ls-tree', '--name-only', TARGET, 'reports/').decode().split('\n')
             if 'retire' in p and p.endswith('.json')]
    dest = {}
    for p in sorted(names):
        d = at(up, TARGET, p)
        src = p.split('/')[-1]
        for k, v in (d.get('merges') or {}).items():
            dest[k] = ([v] if isinstance(v, str) else list(v), src, 'merge')
        for k, v in (d.get('splitTransfers') or {}).items():
            dest.setdefault(k, ([v] if isinstance(v, str) else list(v), src, 'split'))
        for r in d.get('retirements') or []:
            dest.setdefault(r['retiredId'], ([x['topicId'] for x in r['destinations']], src, 'retirement'))
        for k in d.get('retired') or []:
            if isinstance(k, str):
                dest.setdefault(k, ([], src, 'retired'))
    return dest


def citations(ids):
    files = subprocess.run(['git', '-C', str(ROOT), 'ls-files'], check=True, capture_output=True,
                           text=True).stdout.split('\n')
    hits = collections.defaultdict(set)
    for f in files:
        if not f or f.startswith(SKIP_PREFIX):
            continue
        try:
            text = (ROOT / f).read_text(encoding='utf8')
        except (UnicodeDecodeError, FileNotFoundError, IsADirectoryError):
            continue
        for i in set(ID.findall(text)):
            if i in ids:
                hits[i].add(f)
    return hits


def kind(f):
    if f in WHOLE_GRAPH:
        return 'index'
    if f.startswith('dist/'):
        return 'runtime'
    return 'docs'


def to_csv(rows, cols):
    b = io.StringIO()
    w = csv.writer(b, quoting=csv.QUOTE_ALL, lineterminator='\n')
    w.writerow(cols)
    w.writerows(rows)
    return b.getvalue()


def build(up):
    for name in ('topics.json', 'dependencies.json'):
        local = json.loads((ROOT / 'curriculum/marble' / name).read_text(encoding='utf8'))
        assert local == at(up, PIN, f'data/{name}'), f'curriculum/marble/{name} differs from pin {PIN[:7]}'
    old_t, new_t = at(up, PIN, 'data/topics.json')['topics'], at(up, TARGET, 'data/topics.json')['topics']
    old_e, new_e = at(up, PIN, 'data/dependencies.json')['dependencies'], at(up, TARGET, 'data/dependencies.json')['dependencies']
    research = {r['topicId'] for r in at(up, TARGET, 'data/teaching-research.json')['records']}
    od, nd = {t['id']: t for t in old_t}, {t['id']: t for t in new_t}
    owner, topic_owner = strand_of_domains()
    retired = retirements(up)

    def strand(t):
        k = (t['subject'], t['domain'])
        if t['id'] in topic_owner:
            return topic_owner[t['id']], 'ledger'
        if k in owner:
            return owner[k], 'domain-owner'
        return PROPOSED.get(k, 'unowned'), 'proposed-new-domain'

    added = [t for t in new_t if t['id'] not in od]
    gone = [t for t in old_t if t['id'] not in nd]
    kept = [i for i in od if i in nd]
    ekey = lambda e: (e['prerequisiteId'], e['topicId'])
    oe, ne = {ekey(e): e for e in old_e}, {ekey(e): e for e in new_e}
    hard_pre = collections.defaultdict(list)
    for e in new_e:
        if e['strength'] == 'hard':
            hard_pre[e['topicId']].append(e['prerequisiteId'])

    cites = citations(set(od) | set(nd))
    files = {}

    # 1. New topics
    rows = []
    for t in sorted(added, key=lambda t: (strand(t)[0], t['subject'], t['domain'], t.get('ageRangeStart') or 0, t['name'])):
        s, basis = strand(t)
        rows.append([t['id'], t['name'], t['subject'], t['domain'], s, basis, t.get('ageRangeStart', ''),
                     t.get('ageRangeEnd', ''), 'yes' if (t.get('ageRangeEnd') or 0) >= UPPER_AGE else 'no',
                     'yes' if t['id'] in research else 'no',
                     ' | '.join(f"{p} {nd[p]['name']}" for p in sorted(hard_pre[t['id']])), t['description']])
    files['new-topics.csv'] = to_csv(rows, ['topic_id', 'name', 'subject', 'domain', 'strand', 'strand_basis',
                                            'source_age_start', 'source_age_end', 'age_end_7_plus',
                                            'research_record_at_target', 'hard_prerequisites', 'description'])

    # 2. Retired ids and where their references must move
    rows, unmapped = [], []
    for t in sorted(gone, key=lambda t: (-len(cites.get(t['id'], ())), t['name'])):
        d, src, how = retired.get(t['id'], ([], '', 'no published mapping'))
        if not d:
            unmapped.append(t)
        fs = sorted(cites.get(t['id'], ()))
        rows.append([t['id'], t['name'], t['subject'], t['domain'], topic_owner.get(t['id'], ''), how, src,
                     ' | '.join(f"{x} {nd[x]['name'] if x in nd else '(not in target)'}" for x in d),
                     sum(kind(f) == 'runtime' for f in fs), sum(kind(f) == 'docs' for f in fs),
                     ' | '.join(f for f in fs if kind(f) != 'index')])
    files['retired-ids.csv'] = to_csv(rows, ['topic_id', 'name', 'subject', 'domain', 'strand', 'how',
                                             'source_report', 'destinations', 'runtime_files', 'doc_files',
                                             'citing_files'])

    # 3. Kept topics that local files cite and whose source record changed
    fields = ['name', 'description', 'evidence', 'ageRangeStart', 'ageRangeEnd', 'subject', 'domain', 'type']
    rows = []
    for i in sorted(kept, key=lambda i: od[i]['name']):
        local = [f for f in cites.get(i, ()) if kind(f) != 'index']
        if not local:
            continue
        changed = [f for f in fields if od[i].get(f) != nd[i].get(f)]
        oh = {p for (p, c), e in oe.items() if c == i and e['strength'] == 'hard'}
        nh = {p for (p, c), e in ne.items() if c == i and e['strength'] == 'hard'}
        if not changed and oh == nh:
            continue
        rows.append([i, nd[i]['name'], od[i]['name'] if od[i]['name'] != nd[i]['name'] else '',
                     topic_owner.get(i, ''), ' '.join(changed),
                     f"{od[i].get('ageRangeStart')}-{od[i].get('ageRangeEnd')} -> {nd[i].get('ageRangeStart')}-{nd[i].get('ageRangeEnd')}"
                     if {'ageRangeStart', 'ageRangeEnd'} & set(changed) else '',
                     ' | '.join(f"{p} {nd[p]['name']}" for p in sorted(nh - oh)),
                     ' | '.join(f"{p} {od[p]['name']}" for p in sorted(oh - nh)),
                     sum(kind(f) == 'runtime' for f in local), ' | '.join(sorted(local))])
    files['changed-cited.csv'] = to_csv(rows, ['topic_id', 'name', 'previous_name', 'strand', 'changed_fields',
                                               'source_age_change', 'new_hard_prerequisites',
                                               'dropped_hard_prerequisites', 'runtime_files', 'citing_files'])

    # 4. Edge changes between topics present at both commits
    rows = []
    both = set(kept)
    for k in sorted(set(oe) | set(ne)):
        p, c = k
        if p not in both or c not in both:
            continue
        a, b = oe.get(k), ne.get(k)
        if a and b and a['strength'] == b['strength']:
            continue
        change = 'added' if not a else 'removed' if not b else f"{a['strength']}->{b['strength']}"
        rows.append([c, nd[c]['name'], p, nd[p]['name'], change, (b or a)['strength'], topic_owner.get(c, '')])
    rows.sort(key=lambda r: (r[6], r[1], r[3]))
    files['edges.csv'] = to_csv(rows, ['topic_id', 'topic_name', 'prerequisite_id', 'prerequisite_name',
                                       'change', 'strength', 'strand'])

    # Generated summary block
    by = collections.defaultdict(lambda: collections.Counter())
    for t in added:
        s = strand(t)[0]
        by[s]['added'] += 1
        by[s]['added7'] += (t.get('ageRangeEnd') or 0) >= UPPER_AGE
        by[s]['research'] += t['id'] in research and (t.get('ageRangeEnd') or 0) >= UPPER_AGE
    for t in gone:
        by[topic_owner.get(t['id'], '?')]['retired'] += 1
    for r in rows:
        by[r[6] or '?']['edges'] += 1
    for i in kept:
        if od[i].get('description') != nd[i].get('description') or od[i].get('evidence') != nd[i].get('evidence'):
            by[topic_owner.get(i, '?')]['rewritten'] += 1
    order = sorted(by, key=lambda s: (s.startswith(('X-', 'unowned', '?')), s))
    runtime_retired = sorted({f for t in gone for f in cites.get(t['id'], ()) if kind(f) == 'runtime'})
    doc_retired = {f for t in gone for f in cites.get(t['id'], ()) if kind(f) == 'docs'}
    g = [START, '',
         f'Pin `{PIN[:7]}` → target `{TARGET[:7]}`. Reproduce with `python3 scripts/marble-repin-diff.py --upstream <os-taxonomy clone> --check`.', '',
         '| | Pin | Target |', '| --- | ---: | ---: |',
         f'| Topics | {len(old_t):,} | {len(new_t):,} |',
         f'| Prerequisite edges | {len(old_e):,} | {len(new_e):,} |',
         f"| Hard edges | {sum(e['strength'] == 'hard' for e in old_e):,} | {sum(e['strength'] == 'hard' for e in new_e):,} |",
         f"| Subjects | {len({t['subject'] for t in old_t})} | {len({t['subject'] for t in new_t})} |",
         f"| Subject/domain groups | {len({(t['subject'], t['domain']) for t in old_t})} | {len({(t['subject'], t['domain']) for t in new_t})} |",
         f'| Topics with a teaching-research record | n/a (not stored) | {len(research & set(nd)):,} |', '',
         f'Topics kept {len(kept):,}; added {len(added):,} ({sum((t.get("ageRangeEnd") or 0) >= UPPER_AGE for t in added):,} with source age range reaching 7+); '
         f'retired {len(gone):,} ({len(gone) - len(unmapped)} with a published destination, {len(unmapped)} without). '
         f'Kept topics with rewritten description or evidence: {sum(by[s]["rewritten"] for s in by):,}. '
         f'Edge changes between kept topics: {len(rows):,}.', '',
         f'Retired ids are cited in {len(runtime_retired)} runtime files ({", ".join(f"`{f}`" for f in runtime_retired)}) '
         f'and {len(doc_retired):,} documentation, spec or factory files, besides the regenerated whole-graph indices.', '',
         '| Strand | Added | Added, age range 7+ | …with research record | Retired | Kept, text rewritten | Edge changes |',
         '| --- | ---: | ---: | ---: | ---: | ---: | ---: |']
    for s in order:
        c = by[s]
        mark = f'**{s}**' if s in FIVE else s
        g.append(f"| {mark} | {c['added']} | {c['added7']} | {c['research']} | {c['retired']} | {c['rewritten']} | {c['edges']} |")
    g += ['', 'Bold: the five strands of the I1 plan. `X-*`: extension pathways outside Marble in `docs/six-act-strands.md`; '
          'new-domain strands are proposals.', '']
    if unmapped:
        g.append('Retired without a published destination: ' + '; '.join(f"`{t['id']}` {t['name']}" for t in unmapped) + '.')
        g.append('')
    g.append(END)
    return files, '\n'.join(g)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--upstream', required=True, type=Path)
    ap.add_argument('--check', action='store_true')
    a = ap.parse_args()
    files, block = build(a.upstream)
    report = REPORT.read_text(encoding='utf8')
    i, j = report.index(START), report.index(END) + len(END)
    files[REPORT.name] = report[:i] + block + report[j:]
    stale = []
    for name, content in files.items():
        p = OUT / name
        if a.check:
            if not p.exists() or p.read_text(encoding='utf8') != content:
                stale.append(name)
        else:
            p.write_text(content, encoding='utf8')
    if stale:
        sys.exit('Stale REPIN output: ' + ', '.join(stale))
    print(('checked ' if a.check else 'wrote ') + ', '.join(sorted(files)))


if __name__ == '__main__':
    main()
