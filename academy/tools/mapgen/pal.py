# -*- coding: utf-8 -*-
"""Shared palette and drawing helpers for the Caldera Key chipsets.

One palette, one light direction (from the top left), one dither (2x2 checker between neighbouring
tones of a ramp). Every tile and sprite is built from these ramps so the whole world shades alike."""
import random

T = 16  # tile size in pixels


def hx(s):
    s = s.lstrip('#')
    return (int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16))


# Ramps run dark -> light. Hue shifts towards blue in the shade and towards yellow in the light.
RAMP = {
    'deep':   ['#1b2a5c', '#22407a', '#2a5a98', '#3b78b0'],
    'sea':    ['#2a6a9a', '#3a8fb4', '#58b4c4', '#8cd6d0'],
    'foam':   ['#a8e0dc', '#d8f2ea', '#f6fbf4'],
    'sand':   ['#b08a58', '#cfa96c', '#e6c98a', '#f4e2ae'],
    'dirt':   ['#6a4630', '#8a5f3c', '#a87c4e', '#c49a66'],
    'grass':  ['#2c6a3a', '#3f8a42', '#62a84a', '#8cc45a'],
    'jungle': ['#17402e', '#215a36', '#2f7a3e', '#4a9a48'],
    'rock':   ['#2a2836', '#3e3b4c', '#5a5766', '#7c7a86'],
    'ash':    ['#3a2e34', '#56434a', '#765c60', '#96787a'],
    'cobble': ['#5a5560', '#78727a', '#989296', '#b8b2b0'],
    'plaza':  ['#a09484', '#bcb09c', '#d6ccb6', '#ece4d0'],
    'plank':  ['#5a3c28', '#7a5434', '#9a7044', '#b88c5a'],
    'lava':   ['#8a2a1c', '#d0502a', '#f08a34', '#fad070'],
    'white':  ['#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4'],
    'cream':  ['#a8906c', '#c8b088', '#e2cfa6', '#f4e8c8'],
    'red':    ['#6a1f2a', '#96303a', '#c04a44', '#e07458'],
    'tile':   ['#7a2c24', '#a8452e', '#cc6438', '#e88a50'],
    'blue':   ['#1e2f6a', '#2c4a9a', '#3f6fc4', '#6a9ae0'],
    'gold':   ['#7a5a1c', '#b0842a', '#dcb040', '#f6dc78'],
    'teal':   ['#164a4c', '#1f6f6a', '#2f968a', '#5cc0a8'],
    'purple': ['#2c1f4a', '#46306e', '#6a4a98', '#9470c0'],
    'wood':   ['#3a2618', '#5a3a22', '#7c5430', '#a07444'],
    'thatch': ['#6a5226', '#8c6e30', '#b08e40', '#d0b25a'],
    'slate':  ['#23283a', '#343c52', '#4a556e', '#66728c'],
    'brick':  ['#5c2a22', '#84402e', '#a85a3c', '#c47a52'],
    'glass':  ['#3a6a8a', '#5a9ab4', '#8cc8d4', '#c8eef0'],
    'dark':   ['#0e0c16', '#1a1626', '#28223a', '#3a3250'],
    'leaf':   ['#184a2c', '#22683a', '#34904a', '#5cb85a'],
    'palm':   ['#1c5a34', '#2a7c40', '#44a44c', '#7cc85c'],
    'pine':   ['#122e2c', '#1a443a', '#286048', '#3c8058'],
    'skin':   ['#8a5a44', '#b87c5c', '#dca47c', '#f4c8a0'],
    'pink':   ['#8a3a5c', '#b8507a', '#e07898', '#f6a8b8'],
    'yellow': ['#a07818', '#d0a428', '#f0cc48', '#fbe890'],
    'orange': ['#8a4416', '#b8621e', '#e08a30', '#f6b458'],
}
RAMP = {k: [hx(c) for c in v] for k, v in RAMP.items()}
OUTLINE = hx('#141020')


def tone(ramp, t, x=0, y=0):
    """Colour of a ramp at a fractional position 0..len-1, dithered with the house 2x2 checker."""
    r = RAMP[ramp]
    t = max(0.0, min(len(r) - 1, t))
    i = int(t)
    f = t - i
    if i >= len(r) - 1:
        return r[-1]
    if f < 0.4:
        return r[i]
    if f > 0.6:
        return r[i + 1]
    return r[i + 1] if (x + y) % 2 == 0 else r[i]


def vnoise(seed):
    """Deterministic value noise 0..1 on integer coordinates, with smooth interpolation helper."""
    def h(x, y):
        n = (x * 374761393 + y * 668265263 + seed * 2147483647) & 0xffffffff
        n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
        return ((n ^ (n >> 16)) & 0xffff) / 65535.0

    def s(x, y):
        x0, y0 = int(x // 1), int(y // 1)
        fx, fy = x - x0, y - y0
        fx, fy = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy)
        a, b, c, d = h(x0, y0), h(x0 + 1, y0), h(x0, y0 + 1), h(x0 + 1, y0 + 1)
        return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
    return h, s


def fbm(s, x, y, octaves=4):
    v, a, f, tot = 0.0, 1.0, 1.0, 0.0
    for _ in range(octaves):
        v += a * s(x * f, y * f)
        tot += a
        a *= 0.5
        f *= 2
    return v / tot


class Img:
    """Tiny RGBA canvas with pixel-art helpers (no anti-aliasing anywhere)."""

    def __init__(self, w, h):
        from PIL import Image
        self.w, self.h = w, h
        self.im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
        self.px = self.im.load()

    def p(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h and c is not None:
            self.px[x, y] = (c[0], c[1], c[2], 255)

    def get(self, x, y):
        if 0 <= x < self.w and 0 <= y < self.h:
            return self.px[x, y]
        return (0, 0, 0, 0)

    def rect(self, x0, y0, w, h, fn):
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                self.p(x, y, fn(x, y) if callable(fn) else fn)

    def outline(self, c=OUTLINE):
        """1px dark outline around everything opaque (keeps sprites readable on any ground)."""
        todo = []
        for y in range(self.h):
            for x in range(self.w):
                if self.px[x, y][3] == 0:
                    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        if self.get(x + dx, y + dy)[3] == 255:
                            todo.append((x, y))
                            break
        for x, y in todo:
            self.px[x, y] = (c[0], c[1], c[2], 255)

    def paste(self, other, x, y):
        self.im.alpha_composite(other.im, (x, y))
        self.px = self.im.load()
