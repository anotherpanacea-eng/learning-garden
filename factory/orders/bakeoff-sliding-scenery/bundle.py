"""Write anonymised judge bundles for the sliding-scenery bake-off.

    python3 factory/orders/bakeoff-sliding-scenery/bundle.py --kit <kit pin> \
        --out <folder outside the repo> REF_A REF_B REF_C [--run]

Each REF is a fetched build branch or commit. For each build, in shuffled order,
the script writes <out>/<letter>/build.patch (the diff against the kit pin,
measured from where the build left the kit branch and leaving out the seat's build record), stat.txt, and with --run journey.txt (the
shared journey's result in a throwaway worktree). Words that name a model or
vendor are replaced with [seat] and counted in scrub.txt. The ref behind each
letter goes to <out>/key.json only. Give judges the letter folders, never the key.
Set CHROME_PATH for --run if Playwright cannot find Chromium by itself.
"""
import argparse
import json
from pathlib import Path
import random
import re
import subprocess
import tempfile

NAMES = re.compile(r'\b(claude|anthropic|opus|sonnet|fable|codex|openai|gpt[-\w.]*|gemini|google|neon)\b', re.I)
RECORDS = ':(exclude)factory/out/bakeoff-sliding-scenery'
JOURNEY = 'test/world-sliding-scenery-journey-browser.py'


def git(*args, cwd=None):
    return subprocess.run(['git', *args], cwd=cwd, check=True, capture_output=True, text=True).stdout


def journey(ref, kit):
    with tempfile.TemporaryDirectory() as tmp:
        tree = Path(tmp) / 'tree'
        git('worktree', 'add', '--detach', str(tree), ref)
        try:
            # A build that started on an earlier kit pin plays the current journey.
            (tree / JOURNEY).write_text(git('show', f'{kit}:{JOURNEY}'))
            done = subprocess.run(['python3', 'test/world-sliding-scenery-journey-browser.py'], cwd=tree,
                                  capture_output=True, text=True, timeout=900)
            tail = (done.stdout + done.stderr).strip().splitlines()[-40:]
            return ('pass' if done.returncode == 0 else 'fail') + '\n\n' + '\n'.join(tail) + '\n'
        finally:
            git('worktree', 'remove', '--force', str(tree))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--kit', required=True)
    parser.add_argument('--out', required=True, type=Path)
    parser.add_argument('--run', action='store_true')
    parser.add_argument('refs', nargs=3)
    args = parser.parse_args()
    root = Path(git('rev-parse', '--show-toplevel').strip()).resolve()
    out = args.out.resolve()
    if out == root or root in out.parents:
        parser.error('--out must be outside the repository')
    refs = list(args.refs)
    random.SystemRandom().shuffle(refs)
    key = {}
    for letter, ref in zip('ABC', refs):
        head = git('rev-parse', ref).strip()
        base = git('merge-base', args.kit, head).strip()
        folder = out / letter
        folder.mkdir(parents=True, exist_ok=False)
        patch, count = NAMES.subn('[seat]', git('diff', base, head, '--', '.', RECORDS))
        (folder / 'build.patch').write_text(patch)
        (folder / 'stat.txt').write_text(NAMES.sub('[seat]', git('diff', '--stat=120', base, head, '--', '.', RECORDS)))
        (folder / 'scrub.txt').write_text(f'{count} model or vendor names replaced with [seat]\n')
        (folder / 'README.txt').write_text(
            f'Build {letter}. Apply build.patch to the kit pin to play it:\n'
            f'  git worktree add --detach ../build-{letter} {args.kit} && cd ../build-{letter} && git apply <path>/build.patch\n'
            '  python3 test/world-sliding-scenery-journey-browser.py\n')
        if args.run:
            (folder / 'journey.txt').write_text(NAMES.sub('[seat]', journey(head, args.kit)))
        key[letter] = {'ref': ref, 'head': head, 'base': base}
    (out / 'key.json').write_text(json.dumps(key, indent=2) + '\n')
    print(f'Wrote bundles A, B and C to {out}. key.json is for the report, not the judges.')


if __name__ == '__main__':
    main()
