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
Selbst gezeichnet: Sturmhimmel (geordnet gerastert), ferne Dünen, Rippel der Salzebene, Schatten,
Dunst über dem Salt Worm (Luftperspektive: in die Himmelsfarbe gemischt, drei gerasterte Töne, Fuß hinter den fernen Dünen).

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

# ------------------------------------------------------------------ Salt Worm (2×): weit hinter dem Horizont, im Dunst
# Ferne und Größe durch Luftperspektive (Nutzer-Wunsch): Der Wurm steigt HINTER der fernsten Dünenreihe auf – sein Fuß
# ist von den Dünen verdeckt – und ragt trotzdem fast bis an den oberen Rand: winzige Dünen, riesiger Körper.
# Keine Abdunklung und keine Unschärfe: Jeder Wurm-Pixel wird stark in die Himmelsfarbe seiner Höhe gemischt und auf
# drei Dunst-Töne reduziert (geordnetes Dithering), Kontrast und Detail gehen dabei verloren. Nur die roten Augen glimmen
# kräftiger durch den Dunst.
WX, WY = 18, HOR - 4 - worm.shape[0] + 10          # Fuß (unterste 10 Zeilen) liegt hinter den fernen Dünen
HAZE = 0.62                                         # Anteil Himmelsfarbe
for y, x in zip(*np.where(worm[:, :, 3] > 0)):
    X, Y = WX + x, WY + y
    if not (0 <= X < W and 0 <= Y < H): continue
    c = worm[y, x, :3].astype(float)
    sky = np.array(mix(SKY_T, SKY_B, min(1.0, Y / HOR) ** 1.2), float)
    lum = (c @ (0.3, 0.59, 0.11)) / 255.0
    eye = c[0] > c[1] + 50                           # rote Augen
    if eye:
        out = c * 0.55 + sky * 0.45
    else:
        # drei Dunst-Töne: dunkel / mittel / hell, gerastert zwischen den Stufen
        q = dith(lum, X, Y, 3)
        tone = (sky * 0.80, sky * 0.92 + 6, sky * 1.0 + 18)[min(2, int(q * 2 + 0.001))]
        out = c * (1 - HAZE) + np.array(tone) * HAZE
    P.a[Y, X, :3] = np.clip(out, 0, 255).astype(np.uint8)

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
for y in range(H):
    for x in range(W):
        s_ = SW[(y + 40) % 300, (x + 30) % 256]
        if s_[3] and P.a[y, x, 0] < 230:
            P.blend(x, y, s_[:3], 1.0 if y < HOR else 0.75)

# Echos Schatten auf der Düne (2×), unter seinem eigenen Sprite-Schatten
shadow(P, 62.5, 160.5, 19, 2.6, (132, 130, 140))

# ================================================================== Ebene 8×: Echo
# Gesichtsmitte Sprite-Spalte 10,0 (Augen 7–8 / 11–12) → 5 + 8·(5 + 10) = 125 → x 375
F8 = Plane(31, 44, 8, ox=5)
F8.paste(echo, 5, 19)
cv = compose_planes([P, F8])
save(cv, '49_salt_squall.png')
