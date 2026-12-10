# Schreibt die Gegnerdecks der Academy als Deckdateien des Spiels: python3 tools/decks.py <bibel.json> <spiel-repo>
# Quelle: decks.DECKS der Bibel (heroes, main, potions). Vorrang haben fertige Decklisten des Autors unter data/decks/<id>.txt
# (Chuck, Victoria, Eloise, Maisie, Helical). Figuren mit dem Feld „nodeck“ in cast.CAST (ein Satz, warum sie nicht spielen) bekommen keine
# Deckdatei, auch wenn decks.DECKS einen Eintrag hat (OHNE_DECK). Freddie hat dort keine volle Liste; ihr Deck
# entsteht vorläufig aus einem Struktur-Deck des Spiels mit ihren Helden (siehe EXTRA). Branden spielt „Structure Deck Burning Inferno“ unverändert
# (Helden, Main Deck und Potions stehen als decks.DECKS.branden in der Bibel; optional „cover“ = Titelkarte, sonst der erste Held).
# Jede Karte wird gegen data/cards.json geprüft.
import json, os, sys, re
bibel, repo = sys.argv[1], sys.argv[2]
BIBEL = json.load(open(bibel, encoding='utf-8'))
D = BIBEL['decks']['DECKS']
cards = json.load(open(os.path.join(repo, 'data', 'cards.json'), encoding='utf-8'))
NAMES = {c['name'] for c in (cards if isinstance(cards, list) else cards.values())}
def sample(name):
    t = open(os.path.join(repo, 'data', 'SampleDecks', name + '.txt'), encoding='utf-8').read()
    sec, main, pot = None, [], []
    for line in t.splitlines():
        line = line.strip()
        if line.startswith('== '): sec = line; continue
        m = re.match(r'^(\d+)x\s+(.+)$', line)
        if m and sec == '== MAIN DECK ==': main.append([int(m.group(1)), m.group(2)])
        if m and sec == '== POTION DECK ==': pot.append([int(m.group(1)), m.group(2)])
    return main, pot
EXTRA = {}
m, p = sample('Structure Deck Shifting Sandlands')
m = [[k, c] for k, c in m if c not in ('Pure Advantage Camel', 'Rain of Arrows')] + [[4, 'Water Golem'], [3, 'Aquatic Arrows'], [1, 'Rain of Arrows']]
EXTRA['freddie'] = {'name': 'Aquatic', 'heroes': ['Silent Water Mizune', 'Kit, the Shark Researcher', 'Madaga, the Forsaken Seafarer'], 'main': m, 'potions': p}
out = os.path.join(repo, 'public', 'campaign', 'decks')
for f in os.listdir(out):
    if f.startswith('academy_') and f.endswith('.txt'): os.remove(os.path.join(out, f))
OHNE_DECK = {k for k, c in BIBEL['cast']['CAST'].items() if c.get('nodeck')}
HELD_TAUSCH = {}   # früher Inya: Mini → Transfer Student; Inya spielt jetzt laut Bibel Alice, the Puppeteer Girl
n = 0; skipped = []
extra_dir = os.path.join(os.path.dirname(bibel) or '.', 'data', 'decks')
eigene = {f[:-4]: os.path.join(extra_dir, f) for f in os.listdir(extra_dir) if f.endswith('.txt')} if os.path.isdir(extra_dir) else {}
for k, f in eigene.items():
    open(os.path.join(out, 'academy_' + k + '.txt'), 'w', encoding='utf-8').write(open(f, encoding='utf-8').read()); n += 1
for k, v in list(D.items()) + list(EXTRA.items()):
    if k.startswith('guest') or k.startswith('generic') or k in OHNE_DECK or k in eigene: continue
    heroes = [HELD_TAUSCH.get(k, {}).get(h, h) for h in v['heroes'] if h]
    main = sum(a for a, _ in v['main'])
    miss = [c for c in heroes + [c for _, c in v['main']] + [c for _, c in v.get('potions', [])] if c not in NAMES]
    if len(heroes) != 3 or main != 60 or miss: skipped.append((k, len(heroes), main, miss)); continue
    lines = ['=== PIXEL PARTIES DECK ===', 'Name: ' + v.get('name', k), 'Cover: ' + (v.get('cover') or heroes[0]), '', '== HEROES ==', *heroes, '', '== MAIN DECK ==']
    lines += ['%dx %s' % (a, c) for a, c in sorted(v['main'], key=lambda x: x[1])]
    lines += ['', '== POTION DECK ==']
    lines += ['%dx %s' % (a, c) for a, c in sorted(v.get('potions', []), key=lambda x: x[1])]
    lines += ['', '== SIDE DECK ==', '']
    open(os.path.join(out, 'academy_' + k + '.txt'), 'w', encoding='utf-8').write('\n'.join(lines))
    n += 1
# Buddy Decks (Campus Store, buddy-decks.js): je Figur aus cast.CAST mit eigener Deckdatei ein Eintrag, in der Reihenfolge der Bibel.
# Rowan, der Visitor (guest) und Figuren ohne Datei fehlen. Das Regal hat so viele Plätze, wie diese Liste Einträge hat.
written = {f[len('academy_'):-4] for f in os.listdir(out) if f.startswith('academy_') and f.endswith('.txt')}
buddies = []
for cid in BIBEL['cast']['CAST']:
    if cid in ('rowan', 'guest') or cid not in written: continue
    v = D.get(cid) or {}
    t = open(os.path.join(out, 'academy_' + cid + '.txt'), encoding='utf-8').read()
    nm = re.search(r'^Name:\s*(.+)$', t, re.M); cv = re.search(r'^Cover:\s*(.+)$', t, re.M)
    buddies.append({'id': cid, 'deck': nm.group(1).strip() if nm else v.get('name', cid), 'cover': cv.group(1).strip() if cv else ''})
open(os.path.join(out, 'academy-buddies.json'), 'w', encoding='utf-8').write(json.dumps(buddies, ensure_ascii=False, indent=1) + '\n')
print(n, 'Decks geschrieben; übersprungen:', skipped, '·', len(buddies), 'Buddy Decks')
