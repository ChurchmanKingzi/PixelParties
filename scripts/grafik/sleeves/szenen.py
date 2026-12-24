# -*- coding: utf-8 -*-
"""Szenen der Sleeves. Jede Funktion gibt eine Szene zurück; Name = Datei in data/shop/sleeves/, dazu Metall und Edelstein des Rahmens."""
from baukasten import Szene, ebene, karte, held, quelle
SZENEN = {}


def sleeve(name, metall, stein):
    def d(f):
        SZENEN[name] = (f, metall, stein)
        return f
    return d


@sleeve('pixel-parties', 'gold', 'blau')
def pixel_parties():
    s = Szene()
    s.setz(ebene('', 72, (252, 121, 327, 226)), 0, 0)
    s.setz(ebene('', 1058, (32, 0, 64, 35)), 6, 51)
    s.setz(ebene('', 1060), 37, 50)
    s.setz(quelle('schrift_pixel'), 20, 9)
    s.setz(quelle('schrift_parties'), 17, 89)
    return s


@sleeve('afterimage', 'bronze', 'gruen')
def afterimage():
    s = Szene()
    s.setz(karte('Japan', [247, 245, 239, 238, 217, 183], 121 - 37, 62), 0, 0)
    s.steh(ebene('Japan', 229), 37, 93)
    s.steh(ebene('Japan', 147), 24, 94)
    return s


@sleeve('wowhalla-watch', 'eisen', 'orange')
def wowhalla():
    s = Szene()
    s.setz(karte('Coolhalla', [257], 160, 10), 0, 0)
    s.setz(ebene('Coolhalla', 207), -90, 24)
    s.setz(karte('Coolhalla', [254, 250, 253, 249], 174, 41), 0, 0)
    s.setz(karte('Coolhalla', [256, 255], 170, 129), 0, 0)
    s.steh(ebene('Coolhalla', 219), 41, 97)
    return s


@sleeve('rise-of-the-phoenix', 'gold', 'orange')
def phoenix():
    s = Szene()
    s.setz(ebene('Moe', 562, (90, 140, 165, 245)), 0, 0)
    s.setz(ebene('Moe', 486), -66, 56)
    s.setz(ebene('Moe', 227), 19, 67)
    s.setz(ebene('Moe', 359, (0, 0, 78, 57)), -2, 14)
    return s


@sleeve('count-of-the-deep', 'eisen', 'rot')
def count():
    s = Szene()
    s.setz(ebene('Deepsea', 60, (300, 60, 375, 165)), 0, 0)
    s.setz(ebene('Deepsea', 378), -6, 0)
    s.setz(ebene('Deepsea', 77, (182, 150, 257, 200)), 0, 62)
    s.steh(ebene('Deepsea', 375), 37, 66)
    s.setz(ebene('Deepsea', 335, (0, 0, 17, 9)), 10, 10)
    s.setz(ebene('Deepsea', 335, (6, 16, 23, 24)), 46, 15)
    s.steh(ebene('Deepsea', 335, (214, 88, 238, 111)), 37, 97)
    return s


@sleeve('caldera-dance', 'bronze', 'orange')
def caldera():
    s = Szene()
    s.setz(ebene('Hawaii', 83, (131, 62, 206, 167)), 0, 0)
    s.setz(ebene('Deri', 34), 6, 4)
    s.steh(ebene('Hawaii', 59), 37, 98)
    s.steh(held('luna-pele-the-flame-dancer'), 39, 84)
    return s


@sleeve('feathered-serpent', 'gold', 'gruen')
def serpent():
    s = Szene()
    s.setz(karte('SteamDwarfs', [94, 302, 298, 301, 296], 208, 146), 0, 0)
    return s


@sleeve('life-serum', 'silber', 'rosa')
def life():
    s = Szene()
    s.setz(ebene('GN', 73, (236, 178, 311, 283)), 0, 0)
    s.steh(ebene('GN', 346), 37, 97)
    return s


@sleeve('trojan-gift', 'bronze', 'tuerkis')
def trojan():
    s = Szene()
    s.setz(ebene('Deri', 254, (355, 60, 430, 165)), 0, 0)
    s.setz(ebene('Deri', 202), 0, 4)
    return s


@sleeve('end-of-the-rainbow', 'gold', 'gruen')
def rainbow():
    s = Szene()
    s.setz(ebene('Moe', 551, (60, 204, 135, 309)), 0, 0)
    s.setz(ebene('GN', 386, (74, 44, 149, 109)), 0, 42)
    bogen = ebene('Britain', 245)                                  # Regenbogen, Willy und Goldsack; statt des rechten Sacks der Topf
    s.setz(bogen.crop((0, 0, 45, 41)), 1, 32)
    s.setz(bogen.crop((45, 0, 73, 17)), 46, 32)
    s.setz(bogen.crop((66, 17, 73, 41)), 67, 49)
    s.steh(ebene('Britain', 234), 57, 78)
    s.setz(ebene('GN', 386, (106, 96, 122, 108)), 6, 94)           # leere Wiesenkachel, darauf Blumenkacheln derselben Wiese
    s.setz(ebene('GN', 386, (160, 64, 176, 80)), 10, 79)
    s.setz(ebene('GN', 386, (80, 96, 96, 112)), 42, 83)
    return s
