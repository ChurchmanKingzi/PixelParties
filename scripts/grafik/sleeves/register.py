# -*- coding: utf-8 -*-
"""Verzeichnis der Sleeve-Szenen: @sleeve(id, stoff, band, stein, zeichen, linie) vor einer Funktion, die eine Szene liefert."""
SLEEVES = {}


def sleeve(i, *rahmen):
    def d(f):
        assert i not in SLEEVES, i
        SLEEVES[i] = (f, rahmen); return f
    return d
