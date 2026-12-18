# -*- coding: utf-8 -*-
"""49 Salt Squall – geplanter Gegner „Echo“ (Deck-ID planned:echo, Salt-Dunes-Deck),
Held/Hauptmotiv: Echo, Child of the Salt Dunes (Base).

Idee (≠ 37 „Sandtrap Oasis“: keine Draufsicht, keine Wüste mit Oase; ≠ Gewitter-Sleeves: Salzsturm statt Blitz):
Über die Salzdünen fegt der Sturm von „The Salt Dunes“ (40 Schaden für alle am Ende jedes Zuges) – Echo steht groß und
unbeeindruckt mitten darin, denn er nimmt 40 Schaden weniger. Hinter ihm bäumt sich der riesige Salt Worm aus der
Salzebene, zwei Salt Sharks ziehen ihre Flossen durchs Salz: alle Salt-Kreaturen überstehen den Sturm (ihr Auslöser),
und jede überlebte Verletzung lässt Echo eine Kopie herbeirufen. Sturmhimmel mit staubig-rosa Horizont.

Quellen (Originalpixel des Nutzers; Echo und die Salt-Kreaturen sind nicht in den xcf-Dateien, die Treffer von
findcards.py für „The Salt Dunes“ (MotiveMoe 106, MotiveGrailWar 16) sind Fehltreffer auf graue Flächen):
  Echo: scripts/hero-animations/src/echo-child-of-the-salt-dunes.png (18×22, unverändert samt halbtransparentem
        Bodenschatten; Base-Sprite, wie auf data/card-art/native/Echo_Child_of_the_Salt_Dunes.png).
  Salt Worm: scripts/creature-animations/src/salt-worm.png (96×83; ein Pixel mit Alpha 127 deckend gesetzt wie in
        salt_worm.py). Salt Shark: …/salt-shark.png (35×12, Flosse + Körperschatten; der rechte gespiegelt).
  Salzsturm: public/areas/the-salt-dunes/sturm-a.png + sturm-b.png (Sturmstreifen der Area, nebeneinander gekachelt).
  Salzgrau: Palette der Kartenkunst „The Salt Dunes“ (148…204 grau).
Selbst gezeichnet: Sturmhimmel (geordnet gerastert), ferne Dünen, Rippel der Salzebene, Salzwall um den Fuß des
Wurms, Schatten.

Skalierung (Tiefenebenen):
  Himmel, Dünen, Salzebene, Salt Worm, Salt Sharks, Sturmstreifen, Bodenschatten – 2×-Raster (125×175)
  Echo – 8×-Raster (31×44, um 5 px versetzt), 18×22 → 432×528 px.
  Gesichtsmitte: Augen Sprite-Spalten 7–8 und 11–12 → Mitte 10,0 → 5 + 8·(5 + 10) = 125.
  Gemessen am PNG: Augen (Weiß + Oliv) x 303–446 → Gesichtsmitte x = 375,0.
"""
import math, random, os
import numpy as np
from PIL import Image
from kitI import *  # noqa

rnd = random.Random(49)
REPO = os.path.abspath(os.path.join(HERE_I, '..', '..', '..', '..'))


def png(rel):
    return np.array(Image.open(os.path.join(REPO, rel)).convert('RGBA'))


# ------------------------------------------------------------------ Quellen (Originalpixel des Nutzers)
echo = keep('o49_echo', png('scripts/hero-animations/src/echo-child-of-the-salt-dunes.png'))     # 18×22
worm = png('scripts/creature-animations/src/salt-worm.png'); worm[worm[..., 3] > 0, 3] = 255     # 96×83
worm = keep('o49_salt_worm', worm)
shark = keep('o49_salt_shark', png('scripts/creature-animations/src/salt-shark.png'))            # 35×12
st_a = png('public/areas/the-salt-dunes/sturm-a.png')                                          # 128×300
st_b = png('public/areas/the-salt-dunes/sturm-b.png')

# Farben (Salz-Grau der Kartenkunst „The Salt Dunes“, Sturmhimmel)
SALT = [(148, 148, 148), (158, 158, 158), (167, 167, 167), (176, 176, 176), (185, 185, 185), (197, 197, 197), (204, 204, 204), (222, 222, 226)]
SKY_T, SKY_B = (54, 58, 82), (176, 158, 164)

W, H = 125, 175
P = Plane(W, H, 2)
P.a[..., 3] = 255

# ------------------------------------------------------------------ Himmel (2×): Sturmhimmel, gerastert
HOR = 96
for y in range(H):
    for x in range(W):
        t = min(1.0, y / HOR)
        P.a[y, x, :3] = mix(SKY_T, SKY_B, dith(t ** 1.2, x, y, 6))

# ferne Dünen (zwei Reihen, blass im Dunst)
for x in range(W):
    h1 = HOR - 6 + 3 * math.sin(x / 11.0 + 0.4) + 2 * math.sin(x / 5.3)
    h2 = HOR - 2 + 2 * math.sin(x / 8.0 + 2.0) + 1.5 * math.cos(x / 3.7)
    for y in range(int(h1), H):
        P.a[y, x, :3] = (176, 176, 186) if y < h2 else P.a[y, x, :3]
    for y in range(int(h2), H):
        P.a[y, x, :3] = (190, 190, 196)

# Salzebene: Wellenlinien (Rippel) wie in der Kartenkunst, nach vorn weiter auseinander
for y in range(HOR, H):
    for x in range(W):
        d = (y - HOR) / (H - HOR)
        base = SALT[5] if d < 0.3 else SALT[4]
        P.a[y, x, :3] = base
        ph = (y - HOR) ** 1.25 * 0.9 + 3 * math.sin(x / 9.0 + y / 13.0)
        if int(ph) % 7 == 0: P.a[y, x, :3] = SALT[2]
        elif int(ph) % 7 == 1: P.a[y, x, :3] = SALT[6]


def shadow(pl, cx, cy, rx, ry, col=(110, 110, 120), a=255):
    for y in range(int(cy - ry) - 1, int(cy + ry) + 2):
        for x in range(int(cx - rx) - 1, int(cx + rx) + 2):
            if ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1:
                pl.px(x, y, col, a)


# ------------------------------------------------------------------ Salt Worm (2×) bäumt sich hinter Echo aus der Ebene
WX, WY = 18, 101 - worm.shape[0]                    # Fuß (Zeile 82) steckt bei y 100 im Salz
P.paste(worm, WX, WY)
# halbtransparente dunkle Ebene über dem Wurm: er steht weit hinten und ist in Wahrheit riesig (Nutzer-Wunsch)
for y, x in zip(*np.where(worm[:, :, 3] > 0)):
    P.blend(WX + x, WY + y, (38, 38, 50), 0.5)
# aufgeworfener Salzwall um den Fuß: flacher Hügel, oben hell, unten mit Schattenkante; verdeckt die Fußkante
FX = WX + 72
for x in range(FX - 30, FX + 31):
    t = abs(x - FX) / 30.0
    top = 101 - 5.0 * (1 - t ** 2) ** 0.8
    for y in range(int(round(top)), 103):
        if y == int(round(top)): c = (222, 222, 226)
        elif y >= 102: c = SALT[1]
        else: c = SALT[5] if (x + y) % 2 else SALT[4]
        P.px(x, y, c)
    P.px(x, 103, (140, 140, 150))


# Salt Sharks (2×) ziehen links und rechts durch die Salzebene (Flosse + Körperschatten im Salz)
# rechts zieht einer nach rechts davon, links einer nach links – beide Flossen frei neben Echo
P.paste(flip(shark), 79, 110)
P.paste(shark, 12, 121)

# ------------------------------------------------------------------ naher Dünenkamm (Echos Düne), vorn
for x in range(W):
    crest = 140 - 4 * math.cos((x - 62) / 40.0) + 1.5 * math.sin(x / 6.0)
    for y in range(int(crest), H):
        dd = y - crest
        c = SALT[6] if dd < 1 else (SALT[4] if dd < 3 else SALT[3])
        ph = dd ** 1.1 * 0.8 + 2.5 * math.sin(x / 7.0 + dd / 9.0)
        if dd >= 3 and int(ph) % 6 == 0: c = SALT[1]
        elif dd >= 3 and int(ph) % 6 == 1: c = SALT[5]
        P.a[y, x, :3] = c


# ------------------------------------------------------------------ Salzsturm (2×): Streifen aus der Area „The Salt Dunes“
SW = np.concatenate([st_a, st_b], 1)[:, :, :]       # 256×300
WM = np.zeros((H, W), bool)                          # Wurm-Maske: dort nur halb deckend, damit Augen und Maul lesbar bleiben
WM[WY:WY + worm.shape[0], WX:WX + worm.shape[1]] = worm[:, :, 3] > 0
for y in range(H):
    for x in range(W):
        s_ = SW[(y + 40) % 300, (x + 30) % 256]
        if s_[3] and P.a[y, x, 0] < 230:
            P.blend(x, y, s_[:3], 0.4 if WM[y, x] else (1.0 if y < HOR else 0.75))

# Echos Schatten auf der Düne (2×), unter seinem eigenen Sprite-Schatten
shadow(P, 62.5, 160.5, 19, 2.6, (132, 130, 140))

# ================================================================== Ebene 8×: Echo
# Gesichtsmitte Sprite-Spalte 10,0 (Augen 7–8 / 11–12) → 5 + 8·(5 + 10) = 125 → x 375
F8 = Plane(31, 44, 8, ox=5)
F8.paste(echo, 5, 19)
cv = compose_planes([P, F8])
save(cv, '49_salt_squall.png')
