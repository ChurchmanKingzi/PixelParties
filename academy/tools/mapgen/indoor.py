# -*- coding: utf-8 -*-
"""Rooms with the lights off: the afternoon object sheet and the ground sheet recoloured for dusk and night indoors.
Unlike the outdoor sheets, lamps are off (only fire keeps its colour) and window glass shows the sky outside.
usage: python3 indoor.py <dir with objects.png (afternoon) and ground.png> """
import sys, os
import numpy as np
from PIL import Image
from pal import RAMP

d = sys.argv[1]
FIRE = set(tuple(c) for c in RAMP['lava'])
GLASS = [tuple(c) for c in RAMP['glass']]
SKY = {'dusk': [(120, 70, 90), (190, 110, 90), (236, 160, 110), (250, 210, 150)], 'night': [(22, 28, 60), (34, 46, 92), (52, 70, 128), (120, 140, 190)]}


def shade(c, pal):
    if c in GLASS:
        return SKY[pal][GLASS.index(c)]
    if c in FIRE:
        return c
    r, g, b = c
    if pal == 'dusk':
        r, g, b = r * 0.78 + 14, g * 0.66 + 8, b * 0.66 + 22
    else:
        r, g, b = r * 0.30 + 5, g * 0.36 + 9, b * 0.52 + 26
    return (int(max(0, min(255, r))), int(max(0, min(255, g))), int(max(0, min(255, b))))


def recolour(im, pal):
    a = np.array(im.convert('RGBA'))
    flat = a.reshape(-1, 4)
    key = (flat[:, 0].astype(np.uint32) << 16) | (flat[:, 1].astype(np.uint32) << 8) | flat[:, 2]
    uniq, inv = np.unique(key, return_inverse=True)
    lut = np.array([shade((int(k >> 16), int((k >> 8) & 255), int(k & 255)), pal) for k in uniq], dtype=np.uint8)
    flat[:, :3] = lut[inv]
    return Image.fromarray(flat.reshape(a.shape), 'RGBA')


for pal in ('dusk', 'night'):
    recolour(Image.open(os.path.join(d, 'objects.png')), pal).save(os.path.join(d, 'objects_in_%s.png' % pal))
    recolour(Image.open(os.path.join(d, 'ground.png')), pal).save(os.path.join(d, 'ground_in_%s.png' % pal))
    print(pal, os.path.getsize(os.path.join(d, 'objects_in_%s.png' % pal)) // 1024, 'KB')
