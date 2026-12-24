# -*- coding: utf-8 -*-
"""Baut die Sleeves nach data/shop/sleeves/<id>.png.
Aufruf: python3 scripts/grafik/sleeves/bauen.py [--nach ORDNER] [--bogen DATEI] [id …]   (ohne ids: alle)
--nach schreibt woandershin (Entwurf), --bogen legt zusätzlich einen Kontaktbogen an."""
import glob, importlib, os, signal, sys, traceback
for _v in ('OMP_NUM_THREADS', 'OPENBLAS_NUM_THREADS'): os.environ.setdefault(_v, '1')  # sonst hängt der Pool
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from register import SLEEVES

for _f in sorted(glob.glob(os.path.join(HIER, 'szenen_*.py'))): importlib.import_module(os.path.basename(_f)[:-3])
ZIEL = os.path.join(REPO, 'data', 'shop', 'sleeves')


def eins(a):
    i, ziel = a; signal.signal(signal.SIGALRM, lambda *_: (_ for _ in ()).throw(TimeoutError('hängt'))); signal.alarm(60)
    try:
        f, rahmen = SLEEVES[i]; sz = f(); sz.fertig(os.path.join(ziel, i + '.png'), rahmen); signal.alarm(0); return i, None
    except Exception: return i, traceback.format_exc()


if __name__ == '__main__':
    arg = sys.argv[1:]; ziel = ZIEL; bogen = None
    if '--nach' in arg: k = arg.index('--nach'); ziel = arg[k + 1]; del arg[k:k + 2]; os.makedirs(ziel, exist_ok=True)
    if '--bogen' in arg: k = arg.index('--bogen'); bogen = arg[k + 1]; del arg[k:k + 2]
    ids = arg or sorted(SLEEVES)
    with Pool(4) as p:
        for i, e in p.imap_unordered(eins, [(i, ziel) for i in ids]):
            if e: print('FEHLER', i, e)
    if bogen:
        n = len(ids); sp = 4 if n in (4, 7, 8) else 3 if n <= 3 or n in (5, 6, 9) else 6; ze = -(-n // sp); w, h = (375, 525) if n <= 8 else (250, 350)
        B = Image.new('RGB', (sp * (w + 6), ze * (h + 6)))
        for k, i in enumerate(ids):
            f = os.path.join(ziel, i + '.png')
            if os.path.exists(f): B.paste(Image.open(f).resize((w, h), Image.BOX), (k % sp * (w + 6), k // sp * (h + 6)))
        B.save(bogen)
    print(len(ids), 'gebaut')
