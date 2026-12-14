# Dateien in academy/src finden (Python-Gegenstück zu tools/lib.js: files/all/find). src/ ist nach Themen in Unterordner
# gegliedert; Werkzeuge suchen Dateien nur über ihren Namen, damit Verschieben zwischen Ordnern nichts kaputt macht.
import os
SRC = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src'))

def all_files():
    """Alle Dateien unter src/ (absolute Pfade), sortiert nach Dateinamen wie die Ladereihenfolge."""
    out = []
    for d, dirs, fs in os.walk(SRC):
        dirs[:] = [x for x in dirs if not x.startswith('.')]
        out += [os.path.join(d, f) for f in fs if not f.startswith('.')]
    return sorted(out, key=os.path.basename)

def find(name):
    """Pfad der Datei <name> irgendwo unter src/."""
    for p in all_files():
        if os.path.basename(p) == name: return p
    raise SystemExit(name + ' nicht in ' + SRC)

def scene_files():
    """Szenen-Dateien (NN-*.js) in Ladereihenfolge."""
    return [p for p in all_files() if p.endswith('.js') and os.path.basename(p)[:1].isdigit()]
