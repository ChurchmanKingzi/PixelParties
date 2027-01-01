# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Arenen, Pokal und Titel backen, alles in Farben von data/palette.json.

  sprites/arena-<name>.png     400×256, Anzeige doppelt so groß; die Kampffläche dazu steht in js/arenen.js
  sprites/arena-<name>-klein.png  182×118, Vorschau in der Auswahl
  sprites/pokal.png            der Pokal, freigestellt (Titel, Auswahl, Siegerehrung)
  sprites/titel.png            320×180, das Stadion mit dem Pokal auf dem Sockel; sprites/titel-start.png dasselbe doppelt so groß (überbrückt das Laden)
Quellen: quellen/arenen/*.png von PixelLab (/create-image-pixflux, 400×256, als `init_image` eine grobe Skizze der Kampffläche mit `init_image_strength` 40 bis 70:
So liegt der Boden genau da, wo er soll). Aufruf: python3 arcade/the-pixel-cup/tools/arenen.py
"""
import importlib.util
import os

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
Q, ZIEL = os.path.join(HIER, 'quellen', 'arenen'), os.path.join(HIER, '..', 'sprites')
_s = importlib.util.spec_from_file_location('kulissen', os.path.join(HIER, '..', '..', 'hour-of-the-beast', 'tools', 'kulissen.py'))
kulissen = importlib.util.module_from_spec(_s)
_s.loader.exec_module(kulissen)
rasten = kulissen.rasten


def arenen():
    for n, k in (('ring', .84), ('hoehle', 1.0), ('plateau', .9)):      # k: etwas dunkler als das Rohbild, damit sich Figuren und Feuer vom Boden abheben
        a = np.array(Image.open(os.path.join(Q, n + '.png')).convert('RGB')).astype(float)
        Image.fromarray(rasten(a * k, 7)).save(os.path.join(ZIEL, f'arena-{n}.png'), optimize=True)
        v = Image.fromarray((a * k).astype(np.uint8)).resize((188, 120), Image.BOX).crop((3, 0, 185, 118))
        Image.fromarray(rasten(np.array(v).astype(float), 5)).save(os.path.join(ZIEL, f'arena-{n}-klein.png'), optimize=True)


def titel():
    p = Image.open(os.path.join(Q, 'pokal.png')).convert('RGBA')
    p.putalpha(p.getchannel('A').point(lambda v: 255 if v > 127 else 0))
    p = p.crop(p.getbbox())
    a = np.array(p)
    a[..., :3] = np.where(a[..., 3:] > 0, rasten(a[..., :3].astype(float), 6), 0)
    p = Image.fromarray(a)
    p.save(os.path.join(ZIEL, 'pokal.png'), optimize=True)
    h = Image.open(os.path.join(Q, 'halle.png')).convert('RGB')
    z = np.array(h).max(2).max(1)
    y = [i for i, v in enumerate(z) if v > 60]
    print('Halle', y[0], y[-1], 'Pokal', p.size)
    a = np.array(h).astype(float)
    a[:y[0]] = a[y[0]:y[0] + 1].mean(1, keepdims=True) * np.linspace(.2, 1, y[0])[:, None, None]      # schwarzer Balken oben läuft in den Nachthimmel aus
    a[140:] *= np.clip(np.linspace(1, -.25, 180 - 140), .03, 1)[:, None, None]                         # und unten ins Dunkel (dort stehen die Knöpfe)
    t = Image.fromarray(rasten(a, 8))
    t.save(os.path.join(ZIEL, 'titel.png'), optimize=True)
    return t, p


if __name__ == '__main__':
    arenen()
    t, p = titel()
    t.paste(p, (160 - p.width // 2, 138 - p.height), p)
    t.save(os.path.join(ZIEL, 'titel.png'), optimize=True)
    t.resize((640, 360), Image.NEAREST).save(os.path.join(ZIEL, 'titel-start.png'), optimize=True)
