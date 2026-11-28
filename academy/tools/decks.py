# Schreibt die Gegnerdecks der Academy als Deckdateien des Spiels: python3 tools/decks.py <bibel.json> <spiel-repo>
# Quelle: decks.DECKS der Bibel (heroes, main, potions). Freddie und Branden haben dort keine volle Liste; ihre Decks
# entstehen vorläufig aus Struktur-Decks des Spiels mit ihren Helden (siehe EXTRA). Jede Karte wird gegen data/cards.json geprüft.
import json, os, sys, re
bibel, repo = sys.argv[1], sys.argv[2]
D = json.load(open(bibel, encoding='utf-8'))['decks']['DECKS']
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
m, p = sample('Structure Deck Burning Inferno')
EXTRA['branden'] = {'name': 'Hot Stuff', 'heroes': ['Luna Pele, the Flame Dancer', 'Tazune, the Angry Hot-Blood', 'Luna, the Flame Fairy'], 'main': m, 'potions': p}
m, p = sample('Structure Deck Shifting Sandlands')
m = [[k, c] for k, c in m if c not in ('Pure Advantage Camel', 'Rain of Arrows')] + [[4, 'Water Golem'], [3, 'Aquatic Arrows'], [1, 'Rain of Arrows']]
EXTRA['freddie'] = {'name': 'Aquatic', 'heroes': ['Silent Water Mizune', 'Kit, the Shark Researcher', 'Madaga, the Forsaken Seafarer'], 'main': m, 'potions': p}
out = os.path.join(repo, 'public', 'campaign', 'decks')
for f in os.listdir(out):
    if f.startswith('academy_') and f.endswith('.txt'): os.remove(os.path.join(out, f))
n = 0; skipped = []
for k, v in list(D.items()) + list(EXTRA.items()):
    if k.startswith('guest') or k.startswith('generic'): continue
    heroes = [h for h in v['heroes'] if h]
    main = sum(a for a, _ in v['main'])
    miss = [c for c in heroes + [c for _, c in v['main']] + [c for _, c in v.get('potions', [])] if c not in NAMES]
    if len(heroes) != 3 or main != 60 or miss: skipped.append((k, len(heroes), main, miss)); continue
    lines = ['=== PIXEL PARTIES DECK ===', 'Name: ' + v.get('name', k), 'Cover: ' + heroes[0], '', '== HEROES ==', *heroes, '', '== MAIN DECK ==']
    lines += ['%dx %s' % (a, c) for a, c in sorted(v['main'], key=lambda x: x[1])]
    lines += ['', '== POTION DECK ==']
    lines += ['%dx %s' % (a, c) for a, c in sorted(v.get('potions', []), key=lambda x: x[1])]
    lines += ['', '== SIDE DECK ==', '']
    open(os.path.join(out, 'academy_' + k + '.txt'), 'w', encoding='utf-8').write('\n'.join(lines))
    n += 1
print(n, 'Decks geschrieben; übersprungen:', skipped)
