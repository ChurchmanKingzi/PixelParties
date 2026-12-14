# Prüft, ob alle in Szenen benutzten Wissens-Schlüssel (LEARN/TELL/WITNESS/KNOWS/HEARD) im Katalog stehen (Bibel-Basis + data/knowledge/*.json).
#   python3 tools/knowledge_check.py [datei …]     ohne Angabe: alle src/*.js
import json, re, sys, glob, os
os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/..')
sys.path.insert(0, 'tools'); import knowledge as K
facts, rel = K.base(); K.merge(facts, rel)
import srcpath
files = sys.argv[1:] or [os.path.relpath(p) for p in srcpath.scene_files()]
bad, n = [], 0
for f in files:
    t = open(f, encoding='utf-8').read()
    for m in re.finditer(r'\b(LEARN|TELL|WITNESS|KNOWS|HEARD)\(([^)]*)\)', t):
        args = re.findall(r'["\']([a-z0-9_]+)["\']', m.group(2))
        if m.group(1) in ('TELL', 'HEARD') and args: args = args[1:]
        if m.group(1) == 'WITNESS':
            inner = m.group(2); arr = re.match(r'\s*\[([^\]]*)\]', inner); 
            if arr: args = re.findall(r'["\']([a-z0-9_]+)["\']', inner[arr.end():])
            else: args = args[1:]
        for k in args:
            n += 1
            if k not in facts: bad.append((os.path.basename(f), m.group(1), k))
print(n, 'Schlüssel geprüft;', len(bad), 'unbekannt')
for b in bad[:60]: print('  ', *b)
sys.exit(1 if bad else 0)
