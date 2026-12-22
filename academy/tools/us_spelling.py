# Britische → amerikanische Schreibweise in allen Spieltexten (Wunsch des Autors: durchgehend amerikanisch,
# außer bei Figuren mit ausdrücklich britischem Akzent: BRIT = Figuren, deren Rede britisch bleibt (Maisie: „broad and northern“,
# „Me dad“, „Me mum“; Tobias: Saltgate, Spielgestalter 8.12.2026, Mundart siehe writing/characters/tobias/profile.md;
# Wilf: breites Yorkshire, Spielgestalter 22.12.2026: Britisch genau dann, wenn eine Figur den Dialekt konsistent spricht).
# Erzähltext über sie wird trotzdem umgestellt: In ihren Zeilen bleibt nur die Rede in Anführungszeichen britisch.
# Als Zeile einer BRIT-Figur gilt: { say: "<id>", … }, SAY("<id>", …) / SAY("<id>")(…), T("<id>", …), ["<id>", …] (Tupel),
# und Objekte mit Schlüssel <id> ("<id>": { … }, lines["<id>"] = { … }; Ladder- und Geschenkzeilen).
#   python3 tools/us_spelling.py [--dry]      (läuft im Ordner ap/)
# Geändert wird NUR Text in String-Literalen (JS) bzw. String-Werten (JSON); Bezeichner, Kommentare, Schlüssel und
# Zeichenketten, die wie Kennungen aussehen (klein, ohne Leerzeichen: "harbour", "b_kitchen_sw"), bleiben unberührt.
# Feste Wörterliste statt Endungsregeln ("surprise", "advise", "emphasis" bleiben so).
import re, sys, json, glob, os

DRY = '--dry' in sys.argv
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
BRIT = {'maisie', 'tobias', 'wilf'}

def build_map():
    m = {}
    def add(uk, us):
        m[uk] = us
    # -our → -or (mit Ableitungen)
    for st in ['colo', 'favo', 'hono', 'humo', 'rumo', 'neighbo', 'labo', 'flavo', 'armo', 'harbo', 'behavio', 'cando', 'ranco',
               'rigo', 'savo', 'odo', 'vapo', 'valo', 'parlo', 'splendo', 'ardo', 'clamo', 'endeavo', 'savio', 'tumo', 'demeano', 'fervo']:
        for suf in ['ur', 'urs', 'ured', 'uring', 'urful', 'urfully', 'urless', 'urite', 'urites', 'urable', 'urably', 'urer', 'urers', 'urhood',
                    'urhoods', 'urly', 'ury', 'uries', 'uration', 'urist', 'urists', 'urism', 'urings', 'urful', 'urfulness', 'urmaster', 'urside', 'urfront']:
            add(st + suf, st + suf[1:])
    for pre in ['dis', 'un', 'multi', 'water', 'off', 'tri', 'two', 'bi', 'ill', 'well']:
        for w in ['coloured', 'colours', 'colour', 'colouring', 'favoured', 'favourite', 'honoured', 'honourable', 'humoured', 'behaviour', 'favourable']:
            add(pre + w, pre + w.replace('our', 'or'))
    # -re → -er
    for uk, us in [('centre', 'center'), ('centres', 'centers'), ('centred', 'centered'), ('centring', 'centering'), ('epicentre', 'epicenter'),
                   ('theatre', 'theater'), ('theatres', 'theaters'), ('amphitheatre', 'amphitheater'), ('amphitheatres', 'amphitheaters'),
                   ('metre', 'meter'), ('metres', 'meters'), ('kilometre', 'kilometer'), ('kilometres', 'kilometers'), ('centimetre', 'centimeter'),
                   ('centimetres', 'centimeters'), ('millimetre', 'millimeter'), ('millimetres', 'millimeters'), ('litre', 'liter'), ('litres', 'liters'),
                   ('fibre', 'fiber'), ('fibres', 'fibers'), ('sombre', 'somber'), ('spectre', 'specter'), ('spectres', 'specters'), ('sabre', 'saber'),
                   ('sabres', 'sabers'), ('sceptre', 'scepter'), ('sceptres', 'scepters'), ('lustre', 'luster'), ('calibre', 'caliber'), ('meagre', 'meager'),
                   ('manoeuvre', 'maneuver'), ('manoeuvres', 'maneuvers'), ('manoeuvred', 'maneuvered'), ('manoeuvring', 'maneuvering')]:
        add(uk, us)
    # -ise → -ize (nur diese Stämme)
    for st in ['alphabet', 'apolog', 'author', 'civil', 'critic', 'hospital', 'idol', 'item', 'memor', 'moral', 'organ', 'patron', 'real',
               'recogn', 'scandal', 'sexual', 'stabil', 'summar', 'sympath', 'emphas', 'priorit', 'minim', 'maxim', 'special', 'character',
               'familiar', 'visual', 'final', 'normal', 'optim', 'mesmer', 'agon', 'fantas', 'traumat', 'theor', 'harmon', 'standard', 'util',
               'scrutin', 'public', 'energ', 'sanit', 'custom', 'categor', 'social', 'rational', 'legitim', 'capital', 'romantic', 'dramat',
               'vocal', 'neutral', 'monopol', 'immortal', 'galvan', 'hypnot', 'tantal', 'sermon', 'philosoph', 'polar', 'victim', 'weapon',
               'fertil', 'crystall', 'caramel', 'vapor', 'pressur', 'demon', 'villain', 'random', 'memorial', 'compartmental', 'jeopard',
               'synchron', 'equal', 'formal', 'ideal', 'local', 'modern', 'national', 'personal', 'commercial', 'colon', 'terror', 'tranquil',
               'steril', 'steril', 'merchand', 'western', 'glamor', 'fossil', 'vandal', 'economi', 'prioritis', 'mobil', 'italic', 'digit',
               'trivial', 'trivial', 'spiritual', 'sensitiv', 'desensitiv', 'revital', 'apostroph', 'anglic', 'actual', 'conceptual', 'contextual',
               'initial', 'material', 'marginal', 'patron', 'oxid', 'harmon', 'improvis_no']:
        for a, b in [('ise', 'ize'), ('ises', 'izes'), ('ised', 'ized'), ('ising', 'izing'), ('isation', 'ization'), ('isations', 'izations'),
                     ('iser', 'izer'), ('isers', 'izers'), ('isable', 'izable')]:
            add(st + a, st + b)
            for pre in ['un', 're', 'over', 'de']:
                add(pre + st + a, pre + st + b)
    m.pop('improvis_noise', None)
    for a, b in [('analyse', 'analyze'), ('analysed', 'analyzed'), ('analyses_v', 'analyzes'), ('analysing', 'analyzing'), ('analyser', 'analyzer'),
                 ('paralyse', 'paralyze'), ('paralysed', 'paralyzed'), ('paralysing', 'paralyzing'), ('catalyse', 'catalyze'), ('catalysed', 'catalyzed')]:
        add(a, b)
    m.pop('analyses_v', None)   # "analyses" ist auch Plural von "analysis" – bleibt
    # -ll- → -l- vor Endungen
    for st in ['travel', 'cancel', 'label', 'level', 'initial', 'pencil', 'stencil', 'chisel', 'panel', 'quarrel', 'signal', 'spiral', 'counsel',
               'grovel', 'model', 'duel', 'fuel', 'dial', 'marvel', 'unravel', 'revel', 'tunnel', 'channel', 'shovel', 'swivel', 'total', 'rival',
               'snivel', 'towel', 'jewel', 'yodel', 'bevel', 'enamel', 'gravel', 'barrel', 'cudgel', 'funnel', 'hostel', 'kennel', 'libel',
               'medal', 'pedal', 'refuel', 'remodel', 'shrivel', 'tassel', 'tinsel', 'carol', 'distil', 'equal', 'ravel', 'unlabel', 'relabel', 'mislabel']:
        for a, b in [('led', 'ed'), ('ling', 'ing'), ('ler', 'er'), ('lers', 'ers')]:
            add(st + 'l' + a[1:] if False else st + a.replace('led', 'led'), None)  # Platzhalter, unten ersetzt
    for k in [k for k, v in m.items() if v is None]: m.pop(k)
    for st in ['travel', 'cancel', 'label', 'level', 'initial', 'pencil', 'stencil', 'chisel', 'panel', 'quarrel', 'signal', 'spiral', 'counsel',
               'grovel', 'model', 'duel', 'fuel', 'dial', 'unravel', 'revel', 'tunnel', 'channel', 'shovel', 'swivel', 'total', 'rival', 'snivel',
               'towel', 'yodel', 'bevel', 'enamel', 'cudgel', 'funnel', 'libel', 'pedal', 'refuel', 'remodel', 'shrivel', 'tassel', 'carol',
               'unlabel', 'relabel', 'mislabel', 'jewel', 'marvel', 'ravel', 'equal', 'vowel']:
        for a, b in [('led', 'ed'), ('ling', 'ing'), ('ler', 'er'), ('lers', 'ers'), ('lings', 'ings')]:
            add(st + 'l' + a[1:] if a.startswith('l') else st + a, st + b)
    for a, b in [('marvellous', 'marvelous'), ('marvellously', 'marvelously'), ('jewellery', 'jewelry'), ('jewelleries', 'jewelries'),
                 ('woollen', 'woolen'), ('woolly', 'wooly'), ('skilful', 'skillful'), ('skilfully', 'skillfully'), ('wilful', 'willful'),
                 ('wilfully', 'willfully'), ('fulfil', 'fulfill'), ('fulfils', 'fulfills'), ('fulfilment', 'fulfillment'), ('enrol', 'enroll'),
                 ('enrols', 'enrolls'), ('enrolment', 'enrollment'), ('enrolments', 'enrollments'), ('instalment', 'installment'),
                 ('instalments', 'installments'), ('distil', 'distill'), ('distils', 'distills')]:
        add(a, b)
    # -ence → -ense
    for a, b in [('defence', 'defense'), ('defences', 'defenses'), ('defenceless', 'defenseless'), ('offence', 'offense'), ('offences', 'offenses'),
                 ('licence', 'license'), ('licences', 'licenses'), ('pretence', 'pretense'), ('pretences', 'pretenses')]:
        add(a, b)
    # practise (Verb) → practice
    for a, b in [('practise', 'practice'), ('practised', 'practiced'), ('practises', 'practices'), ('practising', 'practicing'),
                 ('unpractised', 'unpracticed')]:
        add(a, b)
    # Einzelwörter
    for a, b in [('grey', 'gray'), ('greys', 'grays'), ('greyer', 'grayer'), ('greyest', 'grayest'), ('greyish', 'grayish'), ('greying', 'graying'),
                 ('greyed', 'grayed'), ('greyness', 'grayness'), ('storey', 'story'), ('storeys', 'stories'), ('curtsey', 'curtsy'),
                 ('curtseys', 'curtsies'), ('curtseyed', 'curtsied'), ('ropey', 'ropy'), ('programme', 'program'), ('programmes', 'programs'),
                 ('catalogue', 'catalog'), ('catalogues', 'catalogs'), ('catalogued', 'cataloged'), ('cataloguing', 'cataloging'),
                 ('cosy', 'cozy'), ('cosier', 'cozier'), ('cosiest', 'coziest'), ('moustache', 'mustache'), ('moustaches', 'mustaches'),
                 ('moustached', 'mustached'), ('pyjama', 'pajama'), ('pyjamas', 'pajamas'), ('aeroplane', 'airplane'), ('aeroplanes', 'airplanes'),
                 ('tyre', 'tire'), ('tyres', 'tires'), ('kerb', 'curb'), ('kerbs', 'curbs'), ('kerbside', 'curbside'), ('cheque', 'check'),
                 ('cheques', 'checks'), ('chequebook', 'checkbook'), ('mould', 'mold'), ('moulds', 'molds'), ('mouldy', 'moldy'), ('moulded', 'molded'),
                 ('plough', 'plow'), ('ploughed', 'plowed'), ('draught', 'draft'), ('draughts', 'drafts'), ('draughty', 'drafty'),
                 ('sceptical', 'skeptical'), ('sceptic', 'skeptic'), ('sceptics', 'skeptics'), ('scepticism', 'skepticism'),
                 ('aluminium', 'aluminum'), ('artefact', 'artifact'), ('artefacts', 'artifacts'), ('ageing', 'aging'), ('judgement', 'judgment'),
                 ('judgements', 'judgments'), ('learnt', 'learned'), ('spelt', 'spelled'), ('maths', 'math'), ('mum', 'mom'), ('mums', 'moms'),
                 ('anaesthetic', 'anesthetic'), ('anaesthetist', 'anesthesiologist'), ('paediatric', 'pediatric'),
                 ('encyclopaedia', 'encyclopedia'), ('haemorrhage', 'hemorrhage'), ('oesophagus', 'esophagus'), ('foetus', 'fetus'),
                 ('speciality', 'specialty'), ('specialities', 'specialties'), ('tonne', 'ton'), ('tonnes', 'tons'), ('gaol', 'jail'),
                 ('aeon', 'eon'), ('aeons', 'eons'), ('mollusc', 'mollusk'), ('molluscs', 'mollusks'), ('yoghurt', 'yogurt'),
                 ('plait', 'braid'), ('plaits', 'braids'), ('plaited', 'braided'), ('whisky', 'whiskey'), ('sulphur', 'sulfur'),
                 ('nought', 'naught'), ('noughts', 'naughts'), ('arse', 'ass'), ('arses', 'asses'), ('pedalo', 'paddle boat'),
                 ('dialled', 'dialed'), ('dialling', 'dialing'), ('fuelled', 'fueled'), ('fuelling', 'fueling')]:
        add(a, b)
    return m

MAP = build_map()
SKIP_BRIT_NODE = True
WORD = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?")
def _cardnames():
    names = set()
    for f in ['../data/cards.json', '/home/user/PixelParties/data/cards.json', os.path.relpath(__import__('srcpath').find('cards.json'))]:
        try:
            d = json.load(open(f, encoding='utf-8'))
            it = d if isinstance(d, list) else (d.values() if isinstance(d, dict) else [])
            for x in it:
                if isinstance(x, dict) and isinstance(x.get('name'), str): names.add(x['name'])
                elif isinstance(x, list) and x and isinstance(x[0], str): names.add(x[0])
            if isinstance(d, dict): names.update(k for k in d if isinstance(k, str) and ' ' in k)
        except Exception: pass
    return sorted(names, key=len, reverse=True)
# Kartennamen bleiben wörtlich (z. B. „Mummy Maker Machine“), ebenso Earl Grey und der Trank („as if it were a draught“)
_CN = [n for n in _cardnames() if re.search(r'(?i)mumm|grey|colour|our\b|ise|re\b', n)]
PROTECT = re.compile('|'.join([r"Earl Grey", r"were a draught", r"\b[a-z][a-z0-9]*(?:_[a-z0-9]+)*__\d+\b"] + [re.escape(n) for n in _CN]))   # Raum-Ids im Fließtext ("harbour__1")
IDLIKE = re.compile(r"^[a-z0-9_.:/#?=&%@-]*$")
counts = {}

def case_like(src, dst):
    if src.isupper() and len(src) > 1: return dst.upper()
    if src[0].isupper(): return dst[0].upper() + dst[1:]
    return dst

def conv_text(s):
    if IDLIKE.match(s) or not s: return s
    holes = []
    def keep(mo): holes.append(mo.group(0)); return '\x00%d\x00' % (len(holes) - 1)
    s2 = PROTECT.sub(keep, s)
    def rep(mo):
        w = mo.group(0); base = w.split("'")[0]; rest = w[len(base):]
        us = MAP.get(base.lower())
        if not us: return w
        counts[base.lower()] = counts.get(base.lower(), 0) + 1
        return case_like(base, us) + rest
    s2 = WORD.sub(rep, s2)
    return re.sub(r'\x00(\d+)\x00', lambda mo: holes[int(mo.group(1))], s2)

HOOK = None          # tools/dialect.py: HOOK(wer, rede) für jede Rede einer BRIT-Figur
WHO = [None]
def conv_brit(s, q='"', who=None):
    # Rede in Anführungszeichen (\" im "-String, " im `- oder '-String) bleibt, Erzähltext dazwischen wird umgestellt
    pat = re.compile(r'\\"(.*?)\\"', re.S) if q == '"' else re.compile(r'"(.*?)"', re.S)
    nq = s.count('\\"') if q == '"' else s.count('"')
    if nq % 2:                                   # zusammengesetzte Rede ("\"… " + t + " …\"") – Bruchstück bleibt ganz
        if HOOK: HOOK(who or WHO[0], re.sub(r'\\?"', '', s))
        return s
    out = []; k = 0; spans = []
    for mo in pat.finditer(s):
        out.append(conv_text(s[k:mo.start()])); out.append(mo.group(0)); k = mo.end(); spans.append(mo.group(1))
    out.append(conv_text(s[k:]))
    if HOOK and spans: HOOK(who or WHO[0], ' … '.join(spans))     # eine Zeile = eine Äußerung, auch über mehrere Anführungen
    return ''.join(out)

# Sprecher-Aufrufe: SAY/SAYA/SAYQ/T(id, Text) und Tupel [id, Text]; NICHT TALK/AFF/NOTE/MET … (dort spricht nicht die Figur)
SPEAKER_BEFORE = re.compile(r'(?:\bsay:\s*|\b(?:SAY[A-Z]?|T)\(\s*|(?<![A-Za-z0-9_\]\)])\[\s*|lines\[\s*)$')
# Schlüssel ohne Anführungszeichen: tobias: { … } / tobias: ["…", …] / tobias: "…"; Rede-Listen: const P_TOBIAS = [ … ]
IDKEY_AFTER = re.compile(r'^\s*:\s*(\{|\[(?=\s*["\'`])|(?=["\'`]))')
POOL_AFTER = re.compile(r'^\s*=\s*\[')
KEYED_AFTER = re.compile(r'^\s*(?:\]\s*=|:)\s*\{')
# Kurzhelfer je Datei, die für eine BRIT-Figur sprechen: const MA = (text, o) => ({ say: "maisie", … }) / MA = L("maisie") / SAY("tobias")
HELPER_DEF = re.compile(r'\b([A-Z][A-Za-z0-9]{0,4})\s*=\s*(?:(?:L|SAY)\(\s*["\'](%s)["\']\s*\)|\([^()\n]*\)\s*=>[^\n]*?\bsay:\s*["\'](%s)["\'])' % ('|'.join(BRIT), '|'.join(BRIT)))
def conv_js(src):
    # st: Stapel offener Klammern; skip: Stapeltiefe, ab der Zeilen einer BRIT-Figur gelesen werden (Rede bleibt britisch)
    out = []; i = 0; n = len(src); last = ''; st = []; skip = None; arm = None
    HELP = {m.group(1): m.group(2) or m.group(3) for m in HELPER_DEF.finditer(src)}
    def tail(): return ''.join(out[-12:])[-60:]
    while i < n:
        c = src[i]
        if c == '/' and i + 1 < n and src[i + 1] == '/':
            j = src.find('\n', i); j = n if j < 0 else j; out.append(src[i:j]); i = j; continue
        if c == '/' and i + 1 < n and src[i + 1] == '*':
            j = src.find('*/', i + 2); j = n if j < 0 else j + 2; out.append(src[i:j]); i = j; continue
        if c in '"\'':
            j = i + 1
            while j < n and src[j] != c:
                if src[j] == '\\': j += 1
                if src[j] == '\n': break
                j += 1
            body = src[i + 1:j]
            if arm == 'str':
                arm = None; out.append(c + conv_brit(body, c) + (src[j] if j < n else '')); i = j + 1; last = 'x'; continue
            if skip is not None and body.startswith('\\"') and re.search(r'\{\s*text:\s*$', tail()):
                out.append(c + conv_text(body) + (src[j] if j < n else '')); i = j + 1; last = 'x'; continue   # Option = Rowans Rede
            if body in BRIT and skip is None:
                if KEYED_AFTER.match(src[j + 1:j + 40]) or (re.search(r'\bCHAL\(\s*$', tail()) and re.match(r'\s*,\s*\{', src[j + 1:j + 20])):
                    arm = '{'; WHO[0] = body       # "tobias": { … } / lines["tobias"] = { … } / CHAL("tobias", { … })
                elif SPEAKER_BEFORE.search(tail()): skip = len(st); WHO[0] = body       # say: "tobias" / SAY("tobias", … / ["tobias", …
            out.append(c + (conv_brit(body, c) if skip is not None else conv_text(body)) + (src[j] if j < n else '')); i = j + 1; last = 'x'; continue
        if c == '`':
            j = i + 1; buf = ''; holes = []
            while j < n and src[j] != '`':
                if src[j] == '\\': buf += src[j:j + 2]; j += 2; continue
                if src[j] == '$' and j + 1 < n and src[j + 1] == '{':
                    dd = 0; k = j
                    while k < n:
                        if src[k] == '{': dd += 1
                        elif src[k] == '}':
                            dd -= 1
                            if dd == 0: break
                        k += 1
                    holes.append(src[j:k + 1]); buf += '\x01%d\x01' % (len(holes) - 1); j = k + 1; continue
                buf += src[j]; j += 1
            brit = skip is not None or arm == 'str'
            if arm == 'str': arm = None
            res = conv_brit(buf, '`') if brit else conv_text(buf)
            res = re.sub(r'\x01(\d+)\x01', lambda mo: holes[int(mo.group(1))], res)
            out.append('`' + res + '`'); i = j + 1; last = 'x'; continue
        if c == '/' and (last == '' or last in '(,=:[!&|?{};+-*%<>~^'):
            j = i + 1; cls = False
            while j < n:
                if src[j] == '\\': j += 2; continue
                if src[j] == '[': cls = True
                elif src[j] == ']': cls = False
                elif src[j] == '/' and not cls: break
                elif src[j] == '\n': break
                j += 1
            j += 1
            while j < n and src[j].isalpha(): j += 1
            out.append(src[i:j]); i = j; last = 'x'; continue
        out.append(c)
        if c in '{([':
            st.append(c)
            if arm and c == arm and skip is None: skip = len(st); arm = None
        elif c in '})]':
            if st: st.pop()
            if skip is not None and len(st) < skip:
                skip = None
                if c == ')' and re.match(r'\s*\(', src[i + 1:i + 8]): arm = '('    # SAY("tobias")("…")
        if not c.isspace():
            last = c if not (c.isalnum() or c in '_$') else 'x'
            if c.isalnum() or c in '_$':
                m = re.match(r'[A-Za-z0-9_$]+', src[i:]); w = m.group(0)
                if skip is None and arm is None and (i == 0 or not (src[i - 1].isalnum() or src[i - 1] in '_$.')):
                    pm = re.match(r'P_([A-Z]+)$', w)
                    if w in HELP and last != '.' and re.match(r'\s*\(', src[i + len(w):i + len(w) + 8]):
                        arm = '('; WHO[0] = HELP[w]                                    # MA("…") mit MA = Maisie-Helfer
                    elif w in BRIT and last != '.' and (km := IDKEY_AFTER.match(src[i + len(w):i + len(w) + 40])):
                        arm = km.group(1) or 'str'; WHO[0] = w
                    elif pm and pm.group(1).lower() in BRIT and POOL_AFTER.match(src[i + len(w):i + len(w) + 20]):
                        arm = '['; WHO[0] = pm.group(1).lower()
                if w in ('return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'else', 'do', 'yield', 'await'): last = '('
                out.append(w[1:]); i += len(w); continue
        i += 1
    return ''.join(out)

def conv_html(src):
    # Skripte wie JS; Text zwischen Tags außerhalb von <style>/<script> direkt
    parts = re.split(r'(<script\b[^>]*>.*?</script>|<style\b[^>]*>.*?</style>)', src, flags=re.S)
    res = []
    for p in parts:
        if p.startswith('<script'):
            m = re.match(r'(<script\b[^>]*>)(.*)(</script>)$', p, re.S); res.append(m.group(1) + conv_js(m.group(2)) + m.group(3))
        elif p.startswith('<style'): res.append(p)
        else: res.append(re.sub(r'>([^<]+)<', lambda mo: '>' + conv_text(mo.group(1)) + '<', p))
    return ''.join(res)

def walk_brit(o, path=(), who=None):
    # Knoten einer BRIT-Figur: reine Rede (Duellzeilen: path == (), Bibel-"lines") bleibt, sonst nur Erzähltext umstellen
    if isinstance(o, dict): return {k: walk_brit(v, path + (k,), who) for k, v in o.items()}
    if isinstance(o, list): return [walk_brit(v, path, who) for v in o]
    if isinstance(o, str):
        if not path or path[0] in ('lines', 'greeting', 'victory', 'defeat', 'heroKilled'):
            if HOOK: HOOK(who, o)
            return o
        return conv_brit(o, '"', who)
    return o

def walk(o, keys=None, path=()):
    if isinstance(o, dict): return {k: ((walk_brit(v, (), k) if path[-1:] == ('CAST',) else (walk_brit(v, (), k) and v)) if (k in BRIT and path[-1:] in (('CAST',), ()) and keys is None and SKIP_BRIT_NODE) else walk(v, keys, path + (k,)) if (keys is None or k in keys or not isinstance(v, str)) else v) for k, v in o.items()}
    if isinstance(o, list): return [walk(v, keys, path) for v in o]
    if isinstance(o, str): return conv_text(o)
    return o

def save(path, old, new):
    if old == new: return
    print('geändert:', path)
    if not DRY: open(path, 'w', encoding='utf-8').write(new)

if __name__ == '__main__':                                             # als Modul (tools/knowledge.py) nur conv_text nutzen
    import srcpath
    for f in [os.path.relpath(p) for p in srcpath.all_files() if p.endswith('.js')]:
        t = open(f, encoding='utf-8').read(); save(f, t, conv_js(t))
    for f in ['src/_head.html', 'src/_tail.html']:
        t = open(f, encoding='utf-8').read(); save(f, t, conv_html(t))
    for f, keys, fmt in [('data/duel-lines.json', None, 'lines'), ('pa-data.json', None, 'bible'), ('files/assets/map/world.json', {'name', 'text', 'sign', 'label'}, 'world')]:
        if not os.path.exists(f): continue
        t = open(f, encoding='utf-8').read(); d = json.loads(t)
        nd = walk(d, keys)
        if nd == d: continue
        if fmt == 'bible': new = json.dumps(nd, ensure_ascii=False, indent=1)
        elif fmt == 'world':
            new = json.dumps(nd, ensure_ascii=False, separators=(',', ':')) if '\n' not in t.strip() else json.dumps(nd, ensure_ascii=False, indent=1)
        else:
            ind = 2 if '\n  "' in t else (1 if '\n "' in t else None)
            new = json.dumps(nd, ensure_ascii=False, indent=ind) + ('\n' if t.endswith('\n') else '')
        save(f, t, new)
    print(sum(counts.values()), 'Ersetzungen;', ', '.join(f'{k}→{MAP[k]}:{v}' for k, v in sorted(counts.items(), key=lambda kv: -kv[1])[:60]))
