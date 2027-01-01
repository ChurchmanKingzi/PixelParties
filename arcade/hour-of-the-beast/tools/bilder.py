# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Grafik aus dem RPG-Maker-Original (quellen/spiel/) für den Browser backen.

  sprites/boden.png, oben.png   die Karte 320×240, getrennt in „unter den Figuren“ und „über den Figuren“
  sprites/<charset>.png         Figuren 24×32, Farbe 0 durchsichtig
  sprites/bild_<name>.png       Licht- und Nebelbilder der Befehle „Show Picture“
  sprites/portraet_<wer>.png    fünfmal 76×51 fürs Dialogfenster: das Gesicht der Figur in vierfacher Größe mit jedem Ausdruck (gesichter.py), dahinter ihre Ecke des Kellers
Aufruf: python3 arcade/hour-of-the-beast/tools/bilder.py
"""
import importlib
import os
import sys

from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
imp = importlib.import_module('import')
gesichter = importlib.import_module('gesichter')
Q = os.path.join(HIER, 'quellen', 'spiel')
ZIEL = os.path.join(HIER, '..', 'sprites')
# Unterkacheln (Spalte, Zeile im 3×4-Block) je Form einer Auto-Kachel: links oben, rechts oben, links unten, rechts unten
M, I = (1, 2), (2, 0)
FORM = [[I if n & 1 else M, I if n & 2 else M, I if n & 8 else M, I if n & 4 else M] for n in range(16)]
L, O, R, U = (0, 2), (1, 1), (2, 2), (1, 3)
FORM += [[L, I if n & 1 else L, L, I if n & 2 else L] for n in range(4)]
FORM += [[O, O, I if n & 2 else O, I if n & 1 else O] for n in range(4)]
FORM += [[I if n & 2 else R, R, I if n & 1 else R, R] for n in range(4)]
FORM += [[I if n & 1 else U, I if n & 2 else U, U, U] for n in range(4)]
LO, RO, RU, LU = (0, 1), (2, 1), (2, 3), (0, 3)
FORM += [[L, R, L, R], [O, O, U, U], [LO] * 4, [LO, LO, LO, I], [RO] * 4, [RO, RO, I, RO], [RU] * 4, [I, RU, RU, RU], [LU] * 4, [LU, I, LU, LU],
         [LO, RO, LO, RO], [LO, LO, LU, LU], [LU, RU, LU, RU], [RO, RO, RU, RU], [LO, RO, LU, RU], [LO, RO, LU, RU], [M] * 4, [M] * 4]


def lade(pfad, key=True):
    im = Image.open(os.path.join(Q, pfad))
    a = im.convert('RGBA')
    if key:            # Farbe 0 der Palette ist durchsichtig
        a.putalpha(im.point(lambda p: 0 if p == 0 else 255, 'L') if im.mode == 'P' else 255)
    return a


def kachel(chip, nr):
    k = Image.new('RGBA', (16, 16))
    if nr >= 10000:
        n = nr - 10000
        x, y = (18 + n % 6, 8 + n // 6) if n < 48 else (24 + (n - 48) % 6, (n - 48) // 6)
        return chip.crop((x * 16, y * 16, x * 16 + 16, y * 16 + 16))
    if nr >= 5000:
        n = nr - 5000
        x, y = (12 + n % 6, n // 6) if n < 96 else (18 + (n - 96) % 6, (n - 96) // 6)
        return chip.crop((x * 16, y * 16, x * 16 + 16, y * 16 + 16))
    b, s = divmod(nr - 4000, 50)
    bx, by = ((b % 2) * 3, 8 + b // 2 * 4) if b < 4 else (6 + b % 2 * 3, (b - 4) // 2 * 4)
    for i, (x, y) in enumerate(FORM[s]):
        qx, qy = (bx + x) * 16 + i % 2 * 8, (by + y) * 16 + i // 2 * 8
        k.paste(chip.crop((qx, qy, qx + 8, qy + 8)), (i % 2 * 8, i // 2 * 8))
    return k


def karte():
    m, c, ev, _ = imp.lies()
    chip_u, chip_o = lade('ChipSet/' + c['datei'] + '.png', False), lade('ChipSet/' + c['datei'] + '.png')
    boden, oben = Image.new('RGBA', (320, 240), (0, 0, 0, 255)), Image.new('RGBA', (320, 240))
    for i, (u, o) in enumerate(zip(m['unten'], m['oben'])):
        p = (i % 20 * 16, i // 20 * 16)
        k = Image.new('RGBA', (16, 16), (0, 0, 0, 255))
        k.alpha_composite(kachel(chip_o if u >= 5000 else chip_u, u))
        boden.paste(k, p)
        pl = c['pl'][18 + u - 5000] if u >= 5000 else c['pl'][6 + (u - 4000) // 50]
        if pl & 16:
            oben.paste(k, p)
        k = kachel(chip_o, o)
        (oben if c['pu'][o - 10000] & 16 else boden).alpha_composite(k, p)
    return boden, oben, ev


def figur(name, nr, d, pat):
    s = lade('CharSet/' + name + '.png')
    x, y = nr % 4 * 72 + pat * 24, nr // 4 * 128 + d * 32
    return s.crop((x, y, x + 24, y + 32))


def licht(im, name, deckt=.6):
    l = lade('Picture/' + name + '.png')
    l.putalpha(l.getchannel('A').point(lambda a: round(a * deckt)))
    im.alpha_composite(l)


# wer: (Blatt, Nr, Feld x, y, Richtung, Lichtbild, Ereignisse (Ritualkreis) zeigen)
PORTRAET = {'kris': ('chars3', 5, 9, 5, 2, 'LightmapRitual', True), 'klaus': ('chars1', 2, 9, 2, 2, 'LightmapRitual1', False), 'asriel': ('chars1', 5, 18, 11, 2, 'LightmapAsriel', False),
            'stephen': ('chars2', 5, 11, 2, 2, 'LightmapRitual1', False), 'ingo': ('chars2', 1, 7, 11, 2, 'LightmapEingang', False), 'rhia': ('chars4', 1, 2, 11, 2, 'LightmapRhia', False),
            'rachel': ('chars4', 5, 3, 6, 2, 'LightmapRachel', False), 'erwin': ('chars3', 1, 17, 6, 2, 'LightmapErwin', False)}


HAUTTON = {'rhia': ('ee9c7b', 'ee9c7b', 'f6cd8b', 'ffe6d5'), 'stephen': ('f6bd7b', 'd5a462', 'f6cd8b', 'ffe6d5'), 'kris': ('f8bc77', 'd5a464', 'f5ce88', 'ffe9d8'),
           'erwin': ('f6bd7b', 'd5a462', 'f6bd7b', 'ffd5a4'), 'rachel': ('f6cd8b', 'f6cd8b', 'f6cd8b', 'ffe6d5'), 'asriel': ('f6bd7b', 'd5a462', 'f6cd8b', 'ffe6d5')}


def augen_zu(im, x0, y0, zeile, ton):
    """Gefesselte haben die Augen zu: je Auge genau EIN schwarzer Strich (Spielgestalter 2.1.2027), sonst Haut, keine Brauen, kein Schatten. zeile = Zeile der Brauen; ton = Haut, Schatten, Nasenwurzel, Nase."""
    S, s, l, p = [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for h in ton]
    K = (0, 0, 0, 255)
    for dy, reihe in enumerate([[S, S, s, s, S, S], [S, S, l, l, S, S], [K, K, p, p, K, K]]):
        for dx, c in enumerate(reihe):
            im.putpixel((x0 + 9 + dx, y0 + zeile + dy), c)
    if ton == HAUTTON['stephen']:                                     # seine Brauen sind breiter
        for y in (zeile, zeile + 1):
            for x in (8, 15):
                im.putpixel((x0 + x, y0 + y), S if y == zeile else s)
    if ton == HAUTTON['rachel']:                                      # ihre Strähne zwischen den Augen
        im.putpixel((x0 + 12, y0 + zeile), (0x73, 0x29, 0x10, 255))


def extrablatt():
    """sprites/chars5.png, ergänzt für die Anklage: 0 Rhia, 1 Stephen, 2 Kris verschnürt (ihr Kopf auf dem gefesselten Körper des Originals, Augen zu), 3 Asriel mit
    Pistole nach rechts, 4 Asriel stehend. Alle Richtungen und Schritte zeigen dasselbe Bild."""
    koerper = figur('chars3', 3, 0, 2)
    def verschnuert(wer, blatt, nr):
        kopf, o = figur(blatt, nr, 2, 1), Image.new('RGBA', (24, 32))
        o.alpha_composite(koerper.crop((0, 17, 24, 32)), (0, 17))
        o.alpha_composite(kopf.crop((0, 0, 24, 18)), (0, 0))
        augen_zu(o, 0, 0, 14, HAUTTON[wer])
        return o
    bilder = [verschnuert('rhia', 'chars4', 1), verschnuert('stephen', 'chars2', 5), verschnuert('kris', 'chars3', 5), figur('chars3', 2, 2, 0).transpose(Image.FLIP_LEFT_RIGHT), figur('chars1', 5, 2, 1)]
    blatt = Image.new('RGBA', (288, 256))
    for n, f in enumerate(bilder):
        for d in range(4):
            for p in range(3):
                blatt.paste(f, (n % 4 * 72 + p * 24, n // 4 * 128 + d * 32))
    blatt.save(os.path.join(ZIEL, 'chars5.png'))


def portraets(boden, oben, ev):
    for wer, (blatt, nr, x, y, d, l, kreis) in PORTRAET.items():
        im = boden.copy()
        if kreis:
            for e in ev.values():
                s = e['seiten'][0]
                if s['wenn'] == [['s', 12]] and s['bild']:
                    im.alpha_composite(figur(s['bild'], s['nr'], s['dir'], s['pat']), (e['x'] * 16 - 4, e['y'] * 16 - 16))
        im.alpha_composite(oben)
        licht(im, l, .5)
        x0, y0 = x * 16 - 2, y * 16 - 9                           # Kopf und Schultern: 20×13 Punkte, vierfach vergrößert, Ränder je 2 px ab
        streifen = Image.new('RGB', (76 * len(gesichter.MIMIK), 51))
        for n, m in enumerate(gesichter.MIMIK):
            k = im.copy()
            k.alpha_composite(gesichter.zieh(figur(blatt, nr, d, 1), wer, m), (x * 16 - 4, y * 16 - 16))
            streifen.paste(k.crop((x0, y0, x0 + 20, y0 + 13)).convert('RGB').resize((80, 52), Image.NEAREST).crop((2, 0, 78, 51)), (n * 76, 0))
        streifen.save(os.path.join(ZIEL, f'portraet_{wer}.png'))


if __name__ == '__main__':
    boden, oben, ev = karte()
    boden.convert('RGB').save(os.path.join(ZIEL, 'boden.png'))
    oben.save(os.path.join(ZIEL, 'oben.png'))
    for n in ('chars1', 'chars2', 'chars3', 'chars4', 'object1'):
        b = lade(f'CharSet/{n}.png')
        if n == 'chars3':                                         # die Gefesselten des Originals: Erwin, Rachel, Asriel
            for reihe, wer, zeile in ((0, 'erwin', 12), (1, 'rachel', 13), (2, 'asriel', 13)):
                augen_zu(b, 3 * 72 + 48, reihe * 32, zeile, HAUTTON[wer])
        b.save(os.path.join(ZIEL, n + '.png'))
    listen = [b for e in ev.values() for s in e['seiten'] for b in s['tun']]
    for n in sorted({b[2] for b in listen if b[0] == 11110 and not b[2].startswith('IntroText') and b[2] != 'Blackscreen'}):
        b = lade(f'Picture/{n}.png')
        if n == 'Bombenrisse':                                    # Fehler des Originals: In Rachels Zimmer lag keine Bombe (t0424), also auch kein Riss
            b.paste((0, 0, 0, 0), (0, 56, 64, 112))
        b.save(os.path.join(ZIEL, f'bild_{n}.png'))
    extrablatt()
    portraets(boden, oben, ev)
