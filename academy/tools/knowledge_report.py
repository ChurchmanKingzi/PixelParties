# Master-Liste für Schreibende: was Rowan und die Figuren bis zu einem Zeitpunkt übereinander wissen KÖNNEN, wo es thematisiert wird,
# und wie die Figuren zueinander stehen. Liest data/knowledge.json (erst python3 tools/knowledge.py laufen lassen).
#   python3 tools/knowledge_report.py                     Übersicht: je Figur Anzahl Fakten, davon mit Fundstelle
#   python3 tools/knowledge_report.py --char leona        alles zu Leona (Fakten, Fundstellen, was sie über Rowan/andere erfährt, Haltungen)
#   python3 tools/knowledge_report.py --char leona --day 3   nur, was bis einschließlich Tag 3 thematisiert sein KANN
#   python3 tools/knowledge_report.py --rowan [--day N]   was Figuren über Rowan erfahren können und wo
#   python3 tools/knowledge_report.py --open --char leona Fakten ohne Fundstelle (noch nirgends thematisiert – Stoff für neue Szenen)
# Ausgabe als Markdown auf stdout (lokal umleiten; nicht ins Repo).
import json, os, sys, argparse
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
ap = argparse.ArgumentParser(); ap.add_argument('--char'); ap.add_argument('--day', type=int); ap.add_argument('--rowan', action='store_true'); ap.add_argument('--open', action='store_true')
a = ap.parse_args()
K = json.load(open('data/knowledge.json', encoding='utf-8')); F, RB, RE = K['facts'], K['relBase'], K['relEvents']
day_ok = lambda d: a.day is None or (d or 0) <= a.day
def src_str(s):
    w = ('Tag ' + str(s.get('day'))) if s.get('day') else 'Tag ?'
    if s.get('from'): w += ' ab ' + s['from']
    if s.get('to'): w += ' bis ' + s['to']
    out = f"{s.get('scene', '?')} ({s.get('file', '?')}, {w}, {s.get('how', '?')}"
    if s.get('learner') and s.get('learner') != 'rowan': out += ', erfährt: ' + s['learner']
    if s.get('cond'): out += ', nur wenn: ' + s['cond']
    return out + ')' + ((' – ' + s['note']) if s.get('note') else '')

if a.rowan:
    print('# Was Figuren über Rowan erfahren können' + (f' (bis Tag {a.day})' if a.day else ''))
    for k, v in sorted(F.items()):
        if v['who'] != 'rowan': continue
        ss = [s for s in v['sources'] if day_ok(s.get('day'))]
        print(f"\n## {k} [{v['cat']}] {v['text']}")
        for s in ss: print('- ' + src_str(s))
        if not ss: print('- (noch nirgends thematisiert)')
    sys.exit()

if not a.char:
    by = {}
    for k, v in F.items():
        b = by.setdefault(v['who'], [0, 0]); b[0] += 1; b[1] += 1 if v['sources'] else 0
    print('| Figur | Fakten | mit Fundstelle |\n|---|---|---|')
    for w, (n, c) in sorted(by.items()): print(f'| {w} | {n} | {c} |')
    print(f"\nHaltungen: {len(RB)} Grundhaltungen aus der Bibel, {len(RE)} Änderungen aus Szenen.")
    sys.exit()

c = a.char
title = f"# {c}" + (f" – bis Tag {a.day}" if a.day else '')
print(title)
facts = [(k, v) for k, v in F.items() if v['who'] == c]
print('\n## Was Rowan über ' + c + ' erfahren kann')
for cat in ['trait', 'history', 'family', 'like', 'dislike', 'hobby', 'skill', 'habit', 'tic', 'body', 'opinion', 'plan', 'event', 'relation', 'deck', 'fear', 'want', 'secret']:
    rows = [(k, v) for k, v in facts if v['cat'] == cat]
    if not rows: continue
    print(f'\n### {cat}')
    for k, v in rows:
        ss = [s for s in v['sources'] if day_ok(s.get('day')) and (s.get('learner') in (None, '', 'rowan'))]
        if a.open and v['sources']: continue
        if a.day is not None and not ss and not a.open: continue
        print(f"- **{k}**{' (tief)' if v['deep'] else ''}: {v['text']}" + (f"  _Bibel: {v['how']}_" if v.get('how') else ''))
        for s in ss: print('  - ' + src_str(s))
        if not ss and not a.open: print('  - (noch nirgends thematisiert)')
print('\n## Was ' + c + ' über Rowan und andere erfahren kann')
any_ = False
for k, v in sorted(F.items()):
    for s in v['sources']:
        if (s.get('learner') or '') .split(',').count(c) and day_ok(s.get('day')):
            print(f"- {k} ({v['who']}): {v['text']}\n  - {src_str(s)}"); any_ = True
if not any_: print('- (nichts erfasst)')
print('\n## Haltungen')
for key, r in sorted(RB.items()):
    x, y = key.split('>')
    if c not in (x, y) or not day_ok(r.get('from')): continue
    print(f"- {x} → {y}: {r['v']:+d} ({r['label']}, ab Tag {r['from']}){' – ' + r['text'] if r.get('text') else ''}")
for e in RE:
    if c in (e.get('a'), e.get('b')) and day_ok(e.get('day')):
        print(f"- Ereignis: {e['a']} → {e['b']} {e['delta']:+d}: {e.get('why', '')} ({e.get('scene', '?')}, Tag {e.get('day', '?')}{', nur wenn: ' + e['cond'] if e.get('cond') else ''})")
