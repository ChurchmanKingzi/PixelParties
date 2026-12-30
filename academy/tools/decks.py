# Schreibt alle Decks der Academy als Deckdateien des Spiels: python3 tools/decks.py <bibel.json> <spiel-repo>
# EINZIGE Stelle, die public/campaign/decks/academy_* schreibt. Quellen (Vorrang von oben nach unten):
#   1. academy/data/decks/**/<id>.txt — fertige Decklisten, nach Zweck in Unterordnern; Ausgabe academy_<id>.txt (Dateiname = id,
#      über alle Ordner eindeutig):
#        figures/    Figuren mit eigener Liste statt Bibel-Eintrag (Chuck, Victoria, Eloise, Maisie, Helical, Freddie, Observer) und
#                    Quest-Fassungen von Figurendecks (dmitri_dark, dmitri_full: 71-q-dmitri.js; brant_charter: 71-q-livvie.js und 71-q-nathan.js;
#                    leo_trex: 71-q-tobias.js)
#        magnus/     Magnus' Rotation (magnus_<kurz>, 09-magnus-decks.js)
#        draft/      Friday-Night-Draft-Pool (fnd_<stufe>_<nr>, fnd.js)
#        rally/      Rallye-Decks (rally_<figur>, rl_race; systems/rally/)
#        singleton/  Swap Night der Stammgäste (single_<id>, 96-lanes.js)
#   2. decks.DECKS der Bibel (heroes, main, potions) für alle übrigen Figuren. Figuren mit „nodeck“ in cast.CAST (ein Satz, warum
#      sie nicht spielen) bekommen keine Deckdatei (OHNE_DECK). Branden spielt „Structure Deck Burning Inferno“ unverändert, Georgie
#      „Structure Deck The Hatchery“ (data/SampleDecks/; stehen als decks.DECKS.branden/georgie in der Bibel; optional „cover“ = Titelkarte, sonst der erste Held).
# Dazu: academy-buddies.json (Buddy-Deck-Regal) und academy-lines.json (Duell-Sprüche, Kopie von academy/data/duel-lines.json —
# dort ändern, nie in public/). Die Kartenprofile fürs Karten-Schenken (STORY.cardGift.addDeck in den Stadt-Dateien, CG_DECKS in
# 49-card-gifts.js) prüft test/academy-decks.test.js gegen die geschriebenen Dateien. Jede Karte wird gegen data/cards.json geprüft.
import json, os, sys, re
bibel, repo = sys.argv[1], sys.argv[2]
BIBEL = json.load(open(bibel, encoding='utf-8'))
D = BIBEL['decks']['DECKS']
cards = json.load(open(os.path.join(repo, 'data', 'cards.json'), encoding='utf-8'))
NAMES = {c['name'] for c in (cards if isinstance(cards, list) else cards.values())}
out = os.path.join(repo, 'public', 'campaign', 'decks')
for f in os.listdir(out):
    if f.startswith('academy_') and f.endswith('.txt'): os.remove(os.path.join(out, f))
OHNE_DECK = {k for k, c in BIBEL['cast']['CAST'].items() if c.get('nodeck')}
n = 0; skipped = []
extra_dir = os.path.join(os.path.dirname(bibel) or '.', 'data', 'decks')
eigene = {}
for d, _, fs in os.walk(extra_dir):
    for f in sorted(fs):
        if not f.endswith('.txt'): continue
        if f[:-4] in eigene: sys.exit('Deckname doppelt: ' + eigene[f[:-4]] + ' und ' + os.path.join(d, f))
        eigene[f[:-4]] = os.path.join(d, f)
for k, f in eigene.items():
    open(os.path.join(out, 'academy_' + k + '.txt'), 'w', encoding='utf-8').write(open(f, encoding='utf-8').read()); n += 1
for k, v in D.items():
    if k.startswith('guest') or k.startswith('generic') or k in OHNE_DECK or k in eigene: continue
    heroes = [h for h in v['heroes'] if h]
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
# Duell-Sprüche je Figur (server.js academyLinesFor) — Quelle academy/data/duel-lines.json
lines_src = os.path.join(os.path.dirname(bibel) or '.', 'data', 'duel-lines.json')
open(os.path.join(out, 'academy-lines.json'), 'w', encoding='utf-8').write(open(lines_src, encoding='utf-8').read())
