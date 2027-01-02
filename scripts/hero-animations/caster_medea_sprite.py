# -*- coding: utf-8 -*-
"""Skin-Sprite „Caster Medea“ (Medea aus dem Fate-Universum) für Medea, the Swamp Witch.

Von Hand gesetzt: LEFT ist die linke Hälfte (14 Spalten), die rechte wird gespiegelt; FIX bricht danach die
Symmetrie (Licht von links, Falten, Hände). Der Stab ist eine eigene Ebene.
Erzeugt src/caster-medea-body.png, -staff.png und das Gesamtbild src/caster-medea.png (ohne Nebel).
Aufruf (aus scripts/hero-animations):  python3 caster_medea_sprite.py [Vorschau.png]
"""
import sys
import numpy as np
from PIL import Image
from anim_common import rgb

PAL = {
    'K': '0a110e', 'D': '18251f', 'G': '2b3f35', 'g': '44604f', 'h': '6b8a75',      # Umhang: schwarzgrün
    'o': '7a5212', 'Y': 'd19d2c', 'y': 'fbe27a',                                    # Gold
    'N': '150c1c', 'S': 'fbdcc8', 's': 'd59a8c', 'L': 'a8489c',                     # Kapuzenschatten, Haut, Lippen
    'b': '34388c', 'B': '6472cc', 'c': 'a5b4f6',                                    # Haar
    'M': '2e0f40', 'm': '522070', 'n': '7a379c', 'u': 'a05cc0',                     # Schulterumhang
    'Z': '170a2e', 'P': '2c1458', 'p': '45238a', 'q': '6239b0', 'r': '8a63d6',      # Kleid
    'X': '14141c', 'x': '34343f', 'W': 'dfe6ee', 'w': '8d99a8',                     # Handschuh, Silber
    'R': 'd02838',                                                                  # Quaste
    'T': '23272e', 't': '5c6672', 'V': '9fb0be', 'O': '8ff0e4', 'Q': 'e6fffb',      # Stab, Kristall
}
LEFT = [
    '..........KKKK',   # 0
    '........KKGggh',
    '.......KGgGGgg',
    '......KGgGGDGG',
    '......KgGGDoDo',
    '.....KGgGDoYyY',   # 5  Blüte auf der Kapuze
    '.....KGGDDDoYy',
    '.....KgGDoDDoY',
    '.....KGDoYYooY',   # 8  Goldsaum der Kapuze
    '.....KGoYNNYYo',
    '.....KGYbNNNNN',   # 10 Augen im Schatten
    '.....KDYbBNsSS',
    '.....KDobBsSSS',
    '....KGDobBsSSL',   # 13 Mund
    '....KGGDoBcsSS',
    '...KGgGDoBcbXX',   # 15 Halsband
    '..KGgGDmmcBcsS',
    '..KgGDmnumoBYy',
    '.KGgDMnunnmoYK',   # 18 Brosche
    '.KgGDMmnunmMoY',
    'KGgGDKMmnnmmMR',
    'KgGDGDKmmnnmMR',   # 21
    'KGgDGGDoMmnmmM',
    'KgGDGgDoqoYMmm',
    'KGDGgGDopqroYM',   # 24 Goldzacken
    'KgDGgDGopqrqoY',
    'KGDGgDGopqrqPo',
    'KGDgGDGoPqrrqP',
    'oGDgGDGoPpqrqp',
    'KYGgDGDoPpqrqp',   # 29
    '.KoYGGDoPpqqrq',
    '...KKoYoKPpqrq',
    '......KKKPpqqr',
    '........KPPpqq',
    '........ZPPPpp',   # 34
    '........ZZZZZZ',
]
BW, BH = 28, len(LEFT)
OX, OY = 6, 6                    # Lage der Figur in der Leinwand
SW, SH = 42, 44

FIX = {(15, 27): 'p', (16, 28): 'p', (16, 29): 'p', (16, 30): 'P', (17, 31): 'P', (17, 32): 'P', (17, 33): 'P'}   # schräge Kleidfalte


def body():
    rows = [r + r[::-1] for r in LEFT]
    a = np.zeros((SH, SW, 4), np.uint8)
    dark = {'h': 'g', 'g': 'G', 'r': 'q', 'u': 'n', 'c': 'B'}
    for y, r in enumerate(rows):
        assert len(r) == BW, (y, len(r))
        for x, ch in enumerate(r):
            ch = FIX.get((x, y), dark.get(ch, ch) if x >= 15 else ch)
            if ch != '.':
                a[y + OY, x + OX] = rgb(PAL[ch])
    return a


# Stab: Ringkopf oben, Kristall in der Mitte, Schaft leicht schräg; die Hand sitzt bei HAND
STAFF = [   # (x0, y0, Zeile)
    (29, 0, '..tVVVt..'),
    (29, 1, '.VT...Tt.'),
    (29, 2, 'tT..Y..Tt'),
    (29, 3, 'V..YOY..T'),
    (29, 4, 'V.YOQOY.T'),
    (29, 5, 't..YOY..T'),
    (29, 6, 'tT..Y..Tt'),
    (29, 7, '.tT.Y.Tt.'),
    (29, 8, '..ttYtt..'),
    (29, 9, '.T.oYo.T.'),
    (29, 10, '..T.t.T..'),
]
SHAFT = [(33, y) for y in range(10, 41)]


def staff():
    a = np.zeros((SH, SW, 4), np.uint8)
    for x, y in SHAFT:
        a[y, x] = rgb(PAL['V' if y % 7 == 3 else 't'])
        a[y, x + 1] = rgb(PAL['T'])
    a[41, 33] = rgb(PAL['Y'])
    for x0, y, row in STAFF:
        for k, ch in enumerate(row):
            if ch != '.':
                a[y, x0 + k] = rgb(PAL[ch])
    return a


HANDS = [   # rechte Hand am Stab, linke Hand ausgestreckt (Leinwandkoordinaten)
    (31, 26, 'WxxX'), (30, 27, 'WwXxX'), (31, 28, 'wXXX'),
    (1, 23, 'X'), (0, 24, 'XxX.KKK'), (1, 25, 'XxxWnuMK'), (0, 26, 'XxxXWmnmMK'), (1, 27, 'X.XXwMmmMK'), (6, 28, 'KMMK'),
]


def hands():
    a = np.zeros((SH, SW, 4), np.uint8)
    for x0, y, row in HANDS:
        for k, ch in enumerate(row):
            if ch != '.':
                a[y, x0 + k] = rgb(PAL[ch])
    return a


if __name__ == '__main__':
    b, s, h = body(), staff(), hands()
    im = Image.new('RGBA', (SW, SH))
    for l in (b, s, h):
        im.alpha_composite(Image.fromarray(l))
    bh = Image.fromarray(b); bh.alpha_composite(Image.fromarray(h))
    Image.fromarray(b).save('src/caster-medea-body.png')
    Image.fromarray(s).save('src/caster-medea-staff.png')
    Image.fromarray(h).save('src/caster-medea-hands.png')
    im.save('src/caster-medea.png')
    if len(sys.argv) > 1:
        ref = Image.open('src/medea-the-swamp-witch-ohne-gas.png').convert('RGBA').crop((18, 4, 54, 34))
        hel = Image.open('src/classmate-hel.png').convert('RGBA'); hel = hel.crop(hel.getbbox())
        bg = Image.new('RGBA', (SW + 60, SH), (110, 110, 110, 255))
        bg.alpha_composite(im); bg.alpha_composite(ref, (SW, SH - 30)); bg.alpha_composite(hel, (SW + 40, 6))
        bg.resize((bg.width * 14, bg.height * 14), 0).save(sys.argv[1])
