# Mundart-Prüfung für die britischen Ausnahmen (Maisie, Tobias) und die Inselmundart (CLAUDE.md, writing/STYLE.md, Harte Regeln 1).
#   python3 tools/dialect.py [tobias|maisie|insel] [--alle]      (läuft im Ordner academy/)
#   insel = Einheimische und Seeleute mit eigener Mundart: Silas, Abel, Hob, Jory, Finnian. Bei ihnen nur FREMD (kein Merkmal von
#   Maisie oder Tobias); ihre Schreibweise bleibt amerikanisch, die Mundart liegt in Satzbau und Wortwahl.
# Sammelt jede Rede der Figur (dieselbe Sprechererkennung wie tools/us_spelling.py) und meldet:
#   FREMD   – ein Merkmal der anderen Figur (Tobias sagt nie „love“, „aye“, „owt“ …; Maisie nie „ain't“, „you was“ …) oder der Inselmundart
#             („I'll not“, „I've a …“, „the both of you“; beide nie)
#   US      – amerikanische Schreibweise oder amerikanisches Wort in der Rede (color, gray, guy, cops …)
#   OHNE    – Tobias: eine Äußerung (eine Zeile, ab 6 Wörtern) ohne eines seiner Merkmale (Liste MERKMAL_TOBIAS);
#             Ausnahme: feste Formeln wie die Ladder-Herausforderung (FORMEL)
# Mit --alle auch jede Rede samt gefundenen Merkmalen. Exit-Code 1, wenn FREMD oder US gemeldet wurden.
import re, sys, os, glob, json
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
sys.path.insert(0, 'tools')
import us_spelling as U

INSEL = ['silas', 'abel', 'hob', 'jory', 'finnian']
WER = [a for a in sys.argv[1:] if not a.startswith('--')] or ['tobias']
if 'insel' in WER: WER = [w for w in WER if w != 'insel'] + INSEL
U.BRIT = U.BRIT | set(INSEL)     # nur zum Sammeln der Reden (dieses Skript schreibt nichts)
ALLE = '--alle' in sys.argv

# Merkmale (Wortgrenzen, ohne Groß-/Kleinschreibung). Eine Zeile Tobias trägt mindestens eins, höchstens zwei.
MERKMAL_TOBIAS = [
    r"ain't", r"\b(?:you|we|they) was\b", r"\bwas you\b", r"\bnever (?:took|saw|said|did|had|touched|asked|told|went|got|made|knew|meant|looked|lifted|"
    r"heard|came|gave|left|lost|won|paid|kept|let|thought|noticed|checked|counted|cried|hit|ran|sat|stopped|wanted|needed|liked|minded|missed)\b",
    r"\bthem (?:[a-z]+s|lot|one|kind|sort)\b", r"\bour Keeley\b", r"\bdead (?:easy|good|heavy|quiet|simple|right|lucky|careful|slow|fast|bad|cheap|dear|clever|"
    r"honest|still|serious|sure|nice|proud|tidy|soft|loud|sharp|posh|rich|keen|handy|patient|quiet|late|early)\b", r"\bmither(?:s|ed|ing)?\b", r"\bgraft(?:s|ed|ing|er|ers)?\b",
    r"\bgrass(?:es|ed|ing)?\b", r"\bskint\b", r"\bmugs?\b", r"\bbent\b", r"\bthe law\b", r"\bcheers\b", r"\byeah\?", r"\bson\b", r"\bquid\b",
    r"\bhalf (?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b", r"\bbloke\b", r"\bposh\b", r"\bdodgy\b", r"\bmate\b", r"\bsorted\b",
]
MAISIE_WOERTER = [r"\blove\b", r"\bta\b", r"\baye\b", r"\bowt\b", r"\bnowt\b", r"\bsummat\b", r"\bchampion\b", r"\bsound\b(?=[.!,])", r"\ban' all\b",
                  r"\bI were\b", r"\bme (?:dad|mum|nan|gran)\b", r"\blad\b", r"\blads\b", r"\blass\b", r"\beh\?", r", mind[.!]"]
MAISIE_SIGNATUR = [r"\blove\b(?=\s*[,.!?…—]|\s*$)", r"\bta\b", r"\baye\b", r"\bowt\b", r"\bnowt\b", r"\bsummat\b", r"\bchampion\b", r"\ban' all\b",
                   r"\bI were\b", r"\bme (?:dad|mum|nan|gran)\b", r", mind[.!]"]   # für die Inselmundart verboten (lad/lass/wee/folk erlaubt)
INSEL_WOERTER = [r"\b(?:I|it|we|you|he|she|they|that)'ll not\b", r"\bI've a\b", r"\bthe both of (?:you|us|them)\b"]   # Satzbau der Inselmundart: für Maisie und Tobias verboten (O-270)
TOBIAS_WOERTER = [r"ain't", r"\b(?:you|we|they) was\b", r"\bour Keeley\b", r"\bmither", r"\bgraft", r"\bgrass(?:ed)?\b", r"\bthe law\b", r"\bdead (?:easy|good|heavy)\b"]
US_WOERTER = [r"\bguys?\b", r"\bcops?\b", r"\bgonna\b", r"\bwanna\b", r"\bgotta\b", r"\bkinda\b", r"\bbuddy\b", r"\bdude\b", r"\bpal\b", r"\bmom\b",
              r"\bcandy\b", r"\bcookies?\b", r"\bsidewalk\b", r"\btrash\b", r"\bgarbage\b", r"\bvacation\b", r"\bmath\b", r"\bawesome\b", r"\bokay\b",
              r"\bapartment\b", r"\bcheck\b(?= (?:please|for the))"]
US_SCHREIB = {us: uk for uk, us in U.MAP.items() if us != uk}
for w in ('ass', 'story', 'stories', 'check', 'checks', 'checked', 'practice', 'practiced', 'learned', 'burned', 'spelled', 'dreamed', 'ton', 'tons',
          'jail', 'braid', 'braids', 'naught', 'eon', 'eons', 'specialty', 'curb', 'tire', 'tires', 'program', 'programs', 'draft', 'drafts', 'plow'):
    US_SCHREIB.pop(w, None)          # mehrdeutig (story/storey, check/cheque, practice Nomen) – nicht melden

FORMEL = {'Tobias Crowe. Challenging Rowan Vance. Ranked.'}   # Ladder-Formel, für alle Figuren gleich
funde = []
def hook(wer, rede):
    if wer in WER: funde.append((DATEI[0], wer, rede))
DATEI = ['']
U.HOOK = hook

import srcpath
for f in [os.path.relpath(p) for p in srcpath.all_files() if p.endswith('.js')]:
    if f.endswith(('07-knowledge.js', 'voices-data.js')): continue
    DATEI[0] = f; U.conv_js(open(f, encoding='utf-8').read())
for f in ['data/duel-lines.json', 'pa-data.json']:
    DATEI[0] = f; U.walk(json.load(open(f, encoding='utf-8')))

def treffer(liste, s): return [m.group(0) for p in liste for m in re.finditer(p, s, re.I)]
fehler = 0; ohne = 0
for f, wer, rede in funde:
    s = re.sub(r'\[\[[a-z_0-9]+\|([^\]]*)\]\]', r'\1', rede)
    fremd = (treffer(MAISIE_SIGNATUR, s) + treffer([t for t in TOBIAS_WOERTER if 'grass' not in t], s)) if wer in INSEL else treffer(MAISIE_WOERTER if wer == 'tobias' else TOBIAS_WOERTER, s) + treffer(INSEL_WOERTER, s)
    us = [] if wer in INSEL else treffer(US_WOERTER, s) + [w for w in re.findall(r"[A-Za-z]+", s) if w.lower() in US_SCHREIB]
    merk = treffer(MERKMAL_TOBIAS, s) if wer == 'tobias' else []
    worte = len(re.findall(r"[A-Za-z']+", s))
    if fremd: print('FREMD', f, wer, fremd, '|', s[:160]); fehler += 1
    if us: print('US   ', f, wer, us, '|', s[:160]); fehler += 1
    if wer == 'tobias' and not merk and worte >= 6 and not any(x in s for x in FORMEL) and re.search(r'[.!?…—]\W*$', s.strip()):
        ohne += 1
        if not ALLE: print('OHNE ', f, '|', s[:160])
    if ALLE: print('     ', f, wer, merk, '|', s[:200])
print(f'{len(funde)} Reden von {", ".join(WER)}; {fehler} mit fremden/amerikanischen Wörtern; {ohne} Sätze (ab 6 Wörtern) ohne Merkmal', file=sys.stderr)
sys.exit(1 if fehler else 0)
