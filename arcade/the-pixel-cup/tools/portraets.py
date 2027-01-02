# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Porträts der Kämpfer und ihrer Skins (sprites/portraet-<look>.png, 28×28): das echte Kartenbild, quadratisch auf die Figur gezoomt, wie Pixel Parties es
bei seinen CPU-Gegnern macht (Spielgestalter 2.1.2027). Kein Nachzeichnen, keine Farbänderung: reiner Ausschnitt aus data/card-art/native/.

Neuer Kämpfer oder Skin: Zeile in PORTRAETS seiner Datei in tools/kaempfer/, Zahlen = linke obere Ecke des Ausschnitts (Kopf knapp unter dem oberen Rand, Gesicht waagerecht mittig).
Aufruf: python3 arcade/the-pixel-cup/tools/portraets.py
"""
import glob
import os
import runpy

from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
KARTEN, ZIEL, SEITE = os.path.join(HIER, '..', '..', '..', 'data', 'card-art', 'native'), os.path.join(HIER, '..', 'sprites'), 28
AUSSCHNITT = {
    'monia': ('Cool_Rescuer_Monia', 35, 31),
    'delusional-monia': ('skin_Delusional_Monia', 24, 10),
    'lightning-fast-monia': ('skin_Lightning_Fast_Monia', 24, 9),
    'bartas': ('Bomb_Berserker_Bartas', 24, 13),
    'alien-invader-bartas': ('skin_Alien_Invader_Bartas', 24, 9),
    'karian': ('Grand_Inquisitor_Karian', 25, 10),
    'mega-warrior-karian': ('skin_Mega_Warrior_Karian', 25, 0),
    'ida': ('Ida_the_Adept_of_Destruction', 24, 18),
    'ida-the-fire-princess': ('skin_Ida_the_Fire_Princess', 24, 11),
    'beato': ('Beato_the_Butterfly_Witch', 34, 34),
    'beato-the-golden-witch': ('skin_Beato_the_Golden_Witch', 24, 15),
}

# Neue Kämpfer: PORTRAETS in tools/kaempfer/<id>.py
for _p in sorted(glob.glob(os.path.join(HIER, 'kaempfer', '*.py'))):
    AUSSCHNITT.update(runpy.run_path(_p)['PORTRAETS'])

if __name__ == '__main__':
    for look, (karte, x, y) in AUSSCHNITT.items():
        im = Image.open(os.path.join(KARTEN, karte + '.png')).convert('RGB')
        assert x + SEITE <= im.width and y + SEITE <= im.height, look
        im.crop((x, y, x + SEITE, y + SEITE)).save(os.path.join(ZIEL, f'portraet-{look}.png'), optimize=True)
