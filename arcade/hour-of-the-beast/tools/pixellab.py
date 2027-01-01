# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Kulissen für Intro und Outro von PixelLab (nur Hintergründe; alle Figuren darin sind Originalsprites aus dem Spiel und Pixel Parties).

Zum Bauen NICHT nötig: Die ausgewählten Bilder liegen in quellen/pixellab/<name>.png (320×128), tools/kulissen.py rastet sie in die Palette ein.
Schlüssel und Ablauf wie arcade/moe-wars/tools/pixellab.py. Aufruf: python3 pixellab.py <name|alle> <ordner> [saat …]
"""
import importlib.util
import os
import sys
from concurrent.futures import ThreadPoolExecutor

HIER = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location('moe_pixellab', os.path.join(HIER, '..', '..', 'moe-wars', 'tools', 'pixellab.py'))
moe = importlib.util.module_from_spec(_s)
_s.loader.exec_module(moe)

STIL = ' 16-bit JRPG pixel art background, no characters, no people, no text, rich dithering, limited dark palette.'
BILDER = {
    'sterne': ('side', 'Night sky over black rolling hills and a lonely old stone mansion with one lit window, huge blood red constellation of five stars forming a pentagram in the sky, faint violet nebula, eerie.'),
    'wand': ('side', 'A colossal ancient stone wall floating in a black starry void, a huge jagged glowing crack splitting the middle of the wall, burning orange and red hellfire light pouring out through the crack, embers.'),
    'wurzel': ('side', 'Dark dead forest clearing at night, black twisted gnarled roots and thorny vines creeping over the ground from both sides, dark red fog, empty open earth in the center, ominous.'),
    'lichtung': ('high top-down', 'Top-down view of a dark green forest clearing at night, dense round leafy bushes and trees framing the edges, a few brown tree stumps, empty grass in the center, SNES RPG map.'),
    'lava': ('high top-down', 'Hell throne hall, floor of black basalt cobblestones with glowing red lava between the stones, wall of roaring yellow and orange flames along the top edge, empty floor in the center.'),
    'asche': ('side', 'Ash covered graveyard wasteland at dusk, three simple crooked gravestones side by side in the center, burning ruined city on the horizon under a blood red sky, drifting smoke.'),
    'krater': ('side', 'An enormous perfectly round smoking crater in a flat barren wasteland seen from its rim, tiny ruined houses at the edge, pale dawn sky with thin clouds, absurdly large empty hole filling the lower half.'),
    'kirchhof': ('side', 'Front yard of a small gothic stone church at golden sunrise, church with open door on the left side, wide flat cobblestone plaza filling the whole lower third from edge to edge, low stone wall and trees behind it, warm peaceful light.'),
    'kerker': ('side', 'Dungeon wall with two identical prison cells side by side, each cell with a stone back wall and straw on the floor seen through thick vertical iron bars, massive stone pillar between them, one torch on the pillar, flat stone floor along the bottom.'),
}
# Einzelne Gegenstände mit durchsichtigem Grund: (Breite, Höhe, Blick, Beschreibung)
DINGE = {
    'lupe': (32, 32, 'side', 'A magnifying glass icon, round brass rim, pale blue glass with a white glint, short brown wooden handle pointing to the lower right.'),
    'kuchentisch': (96, 56, 'low top-down', 'A wooden folding table with a white tablecloth, on it four different cakes and pies: a pink frosted cake with cherry, a chocolate cake, an apple pie, a cupcake tower. Bake sale.'),
    'schild': (64, 72, 'side', 'An empty blank wooden sign board on a single wooden post, old planks, no writing.'),
    'erde': (48, 32, 'low top-down', 'A fresh grave mound, a small oblong heap of loose brown dirt with a few pebbles.'),
}


def ding(name, saat, ordner):
    b, h, blick, text = DINGE[name]
    r = moe.ruf('/create-image-pixflux', {'description': text + ' 16-bit JRPG pixel art item, light from the top left, strong shading.', 'image_size': {'width': b, 'height': h}, 'view': blick, 'text_guidance_scale': 8, 'shading': 'detailed shading', 'detail': 'highly detailed', 'outline': 'single color black outline', 'no_background': True, 'seed': saat})
    p = os.path.join(ordner, f'{name}_{saat}.png')
    moe.bild(r['image']).save(p)
    return p


def mache(name, saat, ordner):
    blick, text = BILDER[name]
    r = moe.ruf('/create-image-pixflux', {'description': text + STIL, 'image_size': {'width': 320, 'height': 128}, 'view': blick, 'text_guidance_scale': 8, 'shading': 'detailed shading', 'detail': 'highly detailed', 'outline': 'selective outline', 'seed': saat})
    p = os.path.join(ordner, f'{name}_{saat}.png')
    moe.bild(r['image']).save(p)
    return p


if __name__ == '__main__':
    namen = list(BILDER) if sys.argv[1] == 'alle' else sys.argv[1].split(',')
    saaten = [int(s) for s in sys.argv[3:]] or [1]
    with ThreadPoolExecutor(3) as ex:
        for p in ex.map(lambda a: (ding if a[0] in DINGE else mache)(*a, sys.argv[2]), [(n, s) for n in namen for s in saaten]):
            print(p)
