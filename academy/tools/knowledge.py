# Wissens-Katalog der Kampagne: was Rowan und die Figuren übereinander wissen KÖNNEN, wo es thematisiert wird, wie sie zueinander stehen.
#   python3 tools/knowledge.py            baut  data/knowledge.json (vollständiger Katalog mit Fundstellen, für Schreibende)
#                                          und  src/07-knowledge.js  (schlanker Laufzeit-Katalog: STORY.facts, STORY.relBase)
# Quellen:
#   1. Bibel pa-data.json (cast.CAST): traits (Schlüssel = Bibel-Id, z. B. leona_13), likes (<id>_like_N), dislikes (<id>_dislike_N),
#      fears (<id>_fear), wants (<id>_want), secret (<id>_secret), Sprech-Eigenheit aus voice „RARE habit“ (<id>_habit),
#      bonds (Grundhaltung a→b, siehe LABEL), Deck (<id>_deck, entspricht dem Flag deck_known_<id>).
#   2. Fragmente data/knowledge/*.json (von den Szenen-Durchgängen):
#      { "facts":   { "<key>": { "who": id, "cat": kategorie, "text": "englischer Satz", "deep": bool } },   # neue Fakten
#        "sources": [ { "key", "scene", "file", "day", "from", "to", "how", "learner", "cond", "note" } ],      # wo thematisiert
#        "rel":     [ { "a", "b", "delta", "why", "scene", "file", "day", "cond" } ] }                       # Haltungsänderungen
#   3. Anime (Bex' Referenzen, src/08-anime.js): Katalog cast.ANIME (Schlüssel → name, short, year, about) und je Figur cast.CAST.<id>.anime
#      (Liste der Serien, die sie kennt) → STORY.anime = { cat: { key: [name, short] }, knows: { id: [keys] } }; ohne Bibel aus data/knowledge.json.
# Kategorien: trait like dislike fear want secret habit deck history family skill hobby tic body opinion plan event relation about_rowan
import json, os, re, sys, glob
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')

LABEL = {'family': 4, 'best friends': 4, 'dating': 4, 'crush': 3, 'friends': 2, 'fellow sleuths': 2, 'mentor': 2, 'protégé': 2,
         'admirer': 2, 'teammates': 1, 'roommates': 1, 'colleagues': 1, 'owes': 1, 'strangers': 0, 'exes': -1, 'rivals': -1,
         'distrusts': -2, 'enemies': -3}

def habit_of(voice):
    m = re.search(r'RARE habit[^:]*:\s*(.+?)(?:\.\s*$|$)', voice or '', re.S)
    return m.group(1).strip().rstrip('.') if m else None

def base():
    if not os.path.exists('pa-data.json'):
        # Ohne Bibel (z. B. im Spiel-Repo unter academy/): Basis-Fakten und Grundhaltungen aus dem zuletzt erzeugten Katalog übernehmen
        K = json.load(open('data/knowledge.json', encoding='utf-8'))
        facts = {k: dict(v, sources=[]) for k, v in K['facts'].items() if not v.get('added_by')}
        return facts, K['relBase']
    d = json.load(open('pa-data.json', encoding='utf-8')); C = d['cast']['CAST']
    facts, rel = {}, {}
    def add(key, who, cat, text, deep=False, how=None):
        if not text: return
        facts[key] = {'who': who, 'cat': cat, 'text': text.strip(), 'deep': bool(deep), 'how': how or '', 'sources': []}
    for cid, c in C.items():
        for t in c.get('traits') or []:
            if isinstance(t, dict) and t.get('id'): add(t['id'], cid, 'trait', t.get('text'), False, t.get('how'))
        for i, x in enumerate(c.get('likes') or [], 1): add(f'{cid}_like_{i}', cid, 'like', x)
        for i, x in enumerate(c.get('dislikes') or [], 1): add(f'{cid}_dislike_{i}', cid, 'dislike', x)
        if c.get('fears'): add(f'{cid}_fear', cid, 'fear', c['fears'] if isinstance(c['fears'], str) else '; '.join(c['fears']), True)
        if c.get('wants'): add(f'{cid}_want', cid, 'want', c['wants'] if isinstance(c['wants'], str) else '; '.join(c['wants']), True)
        if c.get('secret'): add(f'{cid}_secret', cid, 'secret', c['secret'] if isinstance(c['secret'], str) else json.dumps(c['secret'], ensure_ascii=False), True)
        h = habit_of(c.get('voice'))
        if h: add(f'{cid}_habit', cid, 'habit', h)
        dk = c.get('deck')
        geliehen = False
        if isinstance(dk, str) and dk.startswith('('):                  # z. B. Tomi: „(does not play …)“, spielt in der Kampagne aber ein geliehenes Deck
            st = ((c.get('duel') or {}).get('style') or '')
            if ':' in st[:40]: dk, geliehen = st.split(':')[0].strip(), True
        if dk:
            name = dk if isinstance(dk, str) else (dk.get('name') if isinstance(dk, dict) else str(dk))
            txt = ('Keeps no deck of his own; plays a borrowed ' + name + ' deck.') if geliehen else ('Plays ' + name + '.')
            add(f'{cid}_deck', cid, 'deck', txt, False, 'Deck talk (flag deck_known_' + cid + ').')
        for b, v in (c.get('bonds') or {}).items():
            if isinstance(v, dict):
                rel[cid + '>' + b] = {'v': LABEL.get(v.get('label'), 0), 'from': v.get('from') or 0, 'label': v.get('label'), 'text': v.get('text', ''), 'public': bool(v.get('public'))}
    # Bibel-Ids, die im Spiel anders heißen (zurzeit keine; die Kanzlerin heißt in Bibel und Spiel vicar)
    GAME_ID = {}
    for v in facts.values(): v['who'] = GAME_ID.get(v['who'], v['who'])
    rel = {'>'.join(GAME_ID.get(x, x) for x in k.split('>')): v for k, v in rel.items()}
    return facts, rel

def merge(facts, rel):
    events, unknown = [], []
    frags = [(os.path.basename(f)[:-5], json.load(open(f, encoding='utf-8'))) for f in sorted(glob.glob('data/knowledge/*.json'))]
    for tag, frag in frags:                                             # erst alle Fakten (Fragmente dürfen Schlüssel anderer Fragmente nutzen) …
        for k, v in (frag.get('facts') or {}).items():
            if k in facts: facts[k]['sources'] += []                    # vorhandener Schlüssel: Text der Bibel bleibt
            else: facts[k] = {'who': v.get('who'), 'cat': v.get('cat', 'trait'), 'text': v.get('text', ''), 'deep': bool(v.get('deep')), 'how': v.get('how', ''), 'sources': [], 'added_by': tag}
    for tag, frag in frags:                                             # … dann die Fundstellen und Haltungsänderungen
        for s in frag.get('sources') or []:
            k = s.get('key')
            if k in facts: facts[k]['sources'].append({x: s[x] for x in ('scene', 'file', 'day', 'from', 'to', 'how', 'learner', 'cond', 'note') if s.get(x) not in (None, '')})
            else: unknown.append((tag, k))
        for r in frag.get('rel') or []: r = dict(r); r['frag'] = tag; events.append(r)
    for v in facts.values(): v['sources'].sort(key=lambda s: (s.get('day') or 99, s.get('from') or ''))
    return events, unknown

def american(facts):
    # Fakttexte sind Erzähltext über die Figur (People-Fenster) und stehen darum immer in amerikanischer Schreibweise,
    # auch bei Figuren mit britischer Rede (Maisie: ihr Bibel-Eintrag bleibt britisch, siehe tools/us_spelling.py)
    sys.path.insert(0, 'tools'); import us_spelling
    for v in facts.values(): v['text'] = us_spelling.conv_text(v['text'])

def anime():
    # Bex' Anime-Referenzen: Katalog und wer welche Serie kennt (Laufzeit: STORY.anime, src/08-anime.js)
    if not os.path.exists('pa-data.json'):
        try: return json.load(open('data/knowledge.json', encoding='utf-8')).get('anime') or {'cat': {}, 'knows': {}}
        except Exception: return {'cat': {}, 'knows': {}}
    d = json.load(open('pa-data.json', encoding='utf-8')); A = d['cast'].get('ANIME') or {}
    sys.path.insert(0, 'tools'); import us_spelling
    cat = {k: [us_spelling.conv_text(v.get('name', k)), us_spelling.conv_text(v.get('short') or v.get('name', k))] for k, v in A.items()}
    knows = {cid: [x for x in (c.get('anime') or []) if x in A] for cid, c in d['cast']['CAST'].items() if c.get('anime')}
    return {'cat': cat, 'knows': knows}

def write(facts, rel, events, an=None):
    os.makedirs('data', exist_ok=True)
    json.dump({'facts': facts, 'relBase': rel, 'relEvents': events, 'anime': an or {'cat': {}, 'knows': {}}}, open('data/knowledge.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # Geheimnisse (secret) nur als Schlüssel ausliefern, nicht im Klartext (sie stehen nie im People-Fenster)
    slim = {k: [v['who'], v['cat'], '' if v['cat'] == 'secret' else v['text'], 1 if v['deep'] else 0] for k, v in facts.items()}
    rb = {k: [v['v'], v['from']] for k, v in rel.items() if v['v']}
    js = ('<script>/* 07-knowledge.js */\n// ERZEUGT von tools/knowledge.py aus der Bibel und data/knowledge/*.json – nicht von Hand ändern.\n'
          '// STORY.facts[key] = [figur, kategorie, text, tief]; STORY.relBase["a>b"] = [haltung, ab Tag]. Helfer: 05-helpers.js (LEARN, TELL, FEEL …).\n'
          'STORY.facts = ' + json.dumps(slim, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'STORY.relBase = ' + json.dumps(rb, ensure_ascii=False, separators=(',', ':')) + ';\n'
          'STORY.anime = ' + json.dumps(an or {'cat': {}, 'knows': {}}, ensure_ascii=False, separators=(',', ':')) + ';\n</script>\n')
    import srcpath
    open(srcpath.find('07-knowledge.js'), 'w', encoding='utf-8').write(js)

if __name__ == '__main__':
    an = anime(); facts, rel = base(); events, unknown = merge(facts, rel); american(facts); write(facts, rel, events, an)
    n_src = sum(len(v['sources']) for v in facts.values()); n_cov = sum(1 for v in facts.values() if v['sources'])
    print(f'Anime: {len(an["cat"])} Serien, {len(an["knows"])} Figuren mit Wissen')
    print(f'{len(facts)} Fakten ({n_cov} mit Fundstelle, {n_src} Fundstellen), {len(rel)} Grundhaltungen, {len(events)} Haltungsänderungen')
    if unknown: print('Unbekannte Schlüssel in Fundstellen:', len(unknown), unknown[:20])
