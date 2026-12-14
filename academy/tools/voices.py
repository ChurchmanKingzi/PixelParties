# Erzeugt src/voices-data.js: die Sprech-„Stimme“ jeder Figur (Blips beim Einblenden wörtlicher Rede, Motor: src/voices.js).
#   python3 tools/voices.py            (aus academy/; danach wie immer build-game.js)
# Grundlage ist die Bibel: cast.CAST[id] (Geschlecht, Alter, „voice“ = Sprechweise in Worten). Aus dem ersten Satz der Sprechweise
# werden Tonhöhe, Tempo, Melodie, Klangfarbe und Lautstärke abgeleitet (Stichwörter wie deep/high/fast/slow/sing-song/flat/whisper),
# dazu ein fester Streuwert aus der ID, damit auch ähnlich beschriebene Figuren verschieden klingen. HAND überschreibt einzelne Werte
# für die Hauptfiguren (Spielgestalter 8.12.2026: „Jeder Charakter … eigene Stimme, in Tempo und Höhe stark verschieden“).
# Felder: f Grundton in Hz · t ms je Zeichen in Anführungszeichen · j Melodie-Streuung in Halbtönen · d Blip-Dauer in ms ·
#   w Klangfarbe (sq50/sq25/sq12 Rechteck mit Tastgrad, tri Dreieck, saw Sägezahn, nz Rauschen = Flüstern) · g Gleiten in Halbtönen
#   während des Blips (negativ = fällt ab, Drawl) · v Lautstärke · m Blip-Takt (0 = je Silbe, n = jeder n-te Buchstabe) ·
#   p Pausen-Faktor an Satzzeichen.
import json, re, zlib, os, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
CAST = json.load(open(os.path.join(ROOT, 'pa-data.json'), encoding='utf-8'))['cast']['CAST']

def has(s, *words):
    return any(re.search(r'\b' + w + r'\b', s) for w in words)

def derive(pid, p):
    h = zlib.crc32(pid.encode('utf-8'))
    rnd = lambda k: ((h >> (k * 5)) & 31) / 31.0   # 0..1, fest je ID
    sex, age = p.get('sex') or 'm', p.get('age') or 30
    s = (p.get('voice') or '').lower().split('rare habit')[0]
    s = re.split(r'(?<=[a-z])\.\s', s)[0]          # nur der erste Satz: die Grundstimme
    # Tonhöhe
    f = 132.0 if sex == 'm' else 250.0
    if age < 13: f *= 2.0 if sex == 'm' else 1.55
    elif age < 17: f *= 1.35 if sex == 'm' else 1.12
    elif age >= 70: f *= 0.86
    elif age >= 55: f *= 0.92
    if has(s, 'deep', 'thunderous', 'booming'): f *= 0.72
    elif has(s, 'baritone', 'gravelly', 'heavy'): f *= 0.8
    elif has(s, 'low'): f *= 0.85
    if has(s, 'high', 'squeaky', 'shrill'): f *= 1.45
    elif has(s, 'bright', 'sunny', 'chirpy', 'cheeky'): f *= 1.14
    f *= 2 ** ((rnd(0) * 8 - 4) / 12)               # ±4 Halbtöne Streuung
    # Tempo
    t = 34.0
    if has(s, 'very fast', 'tumbling', 'rapid', 'hurried'): t *= 0.5
    elif has(s, 'fast', 'quick', 'patter', 'chatty', 'punchy', 'brisk'): t *= 0.64
    if has(s, 'very slow', 'few words', 'sparse', 'sparing'): t *= 1.85
    elif has(s, 'slow', 'unhurried', 'deliberate', 'drawl', 'drawling', 'lazy', 'drowsy', 'drifting', 'rambling'): t *= 1.45
    t *= 0.9 + rnd(1) * 0.2
    # Melodie
    j = 2.0
    if has(s, 'sing-song', 'singing', 'musical', 'lilt', 'sings', 'sing'): j = 5.0
    elif has(s, 'flat', 'level', 'even', 'monotone', 'measured', 'exact', 'precise', 'clipped', 'formal'): j = 0.8
    elif has(s, 'loud', 'excited', 'delighted', 'eager', 'enthusiastic', 'wide open'): j = 3.2
    # Klangfarbe
    if has(s, 'whisper', 'whispers', 'mumbled'): w = 'nz'
    elif has(s, 'gravelly', 'rasp', 'crackly', 'salty', 'gruff', 'grudging'): w = 'saw'
    elif has(s, 'soft', 'gentle', 'warm', 'quiet', 'mild', 'drowsy'): w = 'tri'
    elif has(s, 'clipped', 'crisp', 'sharp', 'brisk', 'cool', 'military'): w = 'sq12'
    else: w = ['sq50', 'sq25', 'sq25', 'tri'][(h >> 3) & 3]
    # Blip-Dauer, Gleiten, Lautstärke, Takt, Pausen
    d = 52.0
    if has(s, 'clipped', 'crisp', 'short', 'punchy', 'military'): d = 34.0
    if has(s, 'drawl', 'drawling', 'lazy', 'slow', 'unhurried'): d = 72.0
    g = 0.0
    if has(s, 'drawl', 'drawling', 'lazy'): g = -3.0
    elif has(s, 'sing-song', 'lilt', 'musical'): g = 2.0
    v = 1.0
    if has(s, 'loud', 'thunderous', 'projected', 'booming', 'big', 'bluff'): v = 1.25
    if has(s, 'quiet', 'soft', 'mumbled', 'hesitant', 'shy'): v = 0.75
    if w == 'nz': v *= 0.85
    m = 0
    if has(s, 'very fast', 'fast', 'quick', 'patter', 'chatty', 'tumbling'): m = 2
    pz = 1.0
    if has(s, 'pauses', 'pause', 'silences', 'silence', 'few words', 'long'): pz = 1.8
    if has(s, 'no gap', 'tumbling', 'over one another'): pz = 0.5
    return dict(f=f, t=t, j=j, d=d, w=w, g=g, v=v, m=m, p=pz)

# Hauptfiguren von Hand (überschreiben einzelne Werte; der Rest bleibt abgeleitet).
HAND = {
    'rowan':    dict(f=150, t=30, j=1.6, w='sq25', d=46, v=0.85),
    'tavita':   dict(f=82, t=46, j=1.2, w='tri', d=90, g=-1, p=1.5, v=1.25),
    'nathan':   dict(f=210, t=15, j=4, w='sq50', d=30, m=2, p=0.4, v=1.3),
    'inya':     dict(f=330, t=21, j=2.2, w='sq12', d=30, m=2, p=0.8),
    'dmitri':   dict(f=74, t=60, j=0.6, w='saw', d=70, p=2.2, v=0.85),
    'baylee':   dict(f=66, t=68, j=0.5, w='tri', d=110, g=-2, p=2.4),
    'trixie':   dict(f=560, t=17, j=4.5, w='sq25', d=28, m=2, g=2, v=1.15),
    'maisie':   dict(f=300, t=23, j=3, w='sq50', d=40, m=2),
    'fiona':    dict(f=170, t=62, j=1, w='tri', d=95, g=-2, p=2.3),
    'rana':     dict(f=280, t=24, j=1.2, w='sq12', d=32),
    'livvie':   dict(f=360, t=22, j=2, w='tri', d=36, m=2, v=0.8),
    'hedda':    dict(f=290, t=18, j=2.6, w='sq50', d=34, m=2, v=1.3),
    'freya':    dict(f=230, t=44, j=3.5, w='tri', d=70, g=1, p=2),
    'ed':       dict(f=175, t=24, j=3.6, w='saw', d=48, g=-2, v=1.25),
    'tobias':   dict(f=96, t=46, j=0.9, w='sq12', d=56, p=1.7),
    'leona':    dict(f=240, t=34, j=0.4, w='sq50', d=44),
    'viktor':   dict(f=88, t=56, j=0.7, w='sq25', d=60, p=2.2, v=0.85),
    'tomi':     dict(f=200, t=16, j=3, w='sq25', d=30, m=2),
    'sammy':    dict(f=118, t=38, j=0.8, w='tri', d=60, v=0.75),
    'marit':    dict(f=270, t=30, j=4.2, w='sq50', d=58, g=1.5, v=1.35),
    'teobalt':  dict(f=165, t=26, j=1, w='sq12', d=36),
    'noor':     dict(f=245, t=36, j=0.7, w='tri', d=46, v=0.8),
    'eberhart': dict(f=112, t=44, j=0.4, w='sq12', d=50, p=1.6),
    'mikoto':   dict(f=250, t=17, j=4, w='sq25', d=28, m=2, p=0.6),
    'cas':      dict(f=104, t=28, j=2.4, w='saw', d=54, g=-1),
    'victoria': dict(f=340, t=40, j=1.4, w='tri', d=56),
    'georgie':  dict(f=470, t=44, j=1.6, w='tri', d=40, v=0.6, p=2),
    'ashton':   dict(f=140, t=42, j=2.2, w='sq25', d=78, g=-3),
    'gideon':   dict(f=150, t=32, j=0.6, w='sq12', d=34, v=0.75),
    'magnus':   dict(f=185, t=18, j=1.4, w='sq12', d=28, m=2),
    'branden':  dict(f=420, t=15, j=4.6, w='sq50', d=30, m=2, v=1.35),
    'pilar':    dict(f=310, t=21, j=3.2, w='sq25', d=38, m=2),
    'sebastian':dict(f=100, t=38, j=1.2, w='tri', d=66),
    'helical':  dict(f=125, t=40, j=0.6, w='tri', d=50, v=0.85),
    'zeynep':   dict(f=235, t=36, j=0.6, w='sq12', d=40, v=0.85),
    'rox':      dict(f=200, t=26, j=2.6, w='saw', d=40, g=-2, v=1.35),
    'camille':  dict(f=275, t=38, j=1.8, w='tri', d=56),
    'wren':     dict(f=255, t=30, j=3.4, w='nz', d=44, v=0.7),
    'bex':      dict(f=315, t=18, j=3, w='sq50', d=34, m=2, v=1.2),
    'odalys':   dict(f=240, t=24, j=5, w='sq50', d=48, g=1.5, v=1.3),
    'chuck':    dict(f=96, t=40, j=3, w='saw', d=70, g=-1, v=1.2),
    'willas':   dict(f=120, t=18, j=2.6, w='saw', d=36, m=2, v=1.35),
    'lilia':    dict(f=200, t=40, j=0.4, w='sq12', d=44, v=0.85),
    'jessica':  dict(f=265, t=44, j=2.2, w='tri', d=70),
    'mabon':    dict(f=520, t=60, j=6, w='tri', d=140, g=4),   # eine Katze; spricht nie in Anführungszeichen
}

out = {}
for pid, p in CAST.items():
    v = derive(pid, p); v.update(HAND.get(pid, {}))
    out[pid] = [round(v['f'], 1), round(v['t'], 1), round(v['j'], 1), round(v['d']), v['w'], round(v['g'], 1), round(v['v'], 2), v['m'], round(v['p'], 2)]

lines = ['// ERZEUGT von tools/voices.py aus pa-data.json (cast.CAST) — nicht von Hand ändern, sondern dort (HAND) und neu erzeugen.',
         '// Je Figur: [f Hz, t ms/Zeichen, j Halbtöne, d ms, Klangfarbe, g Gleiten, v Lautstärke, m Takt, p Pausen] — Motor: voices.js.',
         'window.PP_VOICES = {']
for pid in sorted(out):
    lines.append('  ' + json.dumps(pid) + ': ' + json.dumps(out[pid], ensure_ascii=False) + ',')
lines.append('};')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import srcpath
with open(srcpath.find('voices-data.js'), 'w', encoding='utf-8') as fh:
    fh.write('\n'.join(lines) + '\n')
print('voices-data.js:', len(out), 'Stimmen')
