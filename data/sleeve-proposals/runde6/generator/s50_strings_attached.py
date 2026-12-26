# -*- coding: utf-8 -*-
"""50 Strings Attached – Gegner „Bomble That Bee“ (sample-Structure Deck Bomble That Bee, Bomblebees),
Held/Hauptmotiv: Tri Fecta, the Puppet Master (Base).

Idee (≠ Shop „Puppet Theater“: keine Bühne, kein Vorhang, keine Tribüne, keine Puppen-Tokens; ≠ „Dolls in the Dark“;
≠ „Heart of the Hive“: kein Bienenstock, keine Waben): Draußen im Sonnenschein sitzt der Puppenspieler groß am
grasbewachsenen Rand eines Felsüberhangs hoch über dem Waldtal und führt seine Bomblebees an Fäden wie Marionetten –
links die Carpet Bomblebee auf ihrem fliegenden Teppich, rechts die Dive Bomblebee im Sturzflug ins Tal, unten in der
Mitte die große Bomblebee. Fern im Tal ist gerade ein Ziel besiegt worden (Feuerball mit Rauch) – genau darauf reagieren
die Bomblebees laut Kartentext (150 Schaden, Flächenschaden, zurück ins Deck). Die Fäden beginnen an seinen Handpixeln
(Lage aus seiner Idle-Animation) und enden im Körper der jeweiligen Biene; der Rahmen-Vorschlag „twist“ (Seil) greift
die Fäden auf.

Quellen:
  Tri Fecta:  scripts/hero-animations/src/tri-fecta-the-puppet-master.png (24×24, Originalpixel des Nutzers, Base;
              entspricht MotiveIndia.xcf Ebene 344 „TriFecta“ der Kartenszene „Sichtbar“ 263, Lage 371,69 – das
              Nutzer-Sprite ist die neuere Fassung und hat Vorrang). Fäden beginnen an
              den Handpixeln (links Spalten 6–7, Zeile 19; rechts 15–16, Zeile 18), je Biene zwei; Fadenfarben wie in
              scripts/hero-animations/india.py
              (c4c4cc / 8a8a94, hell/dunkel abwechselnd).
  Bienen:     scripts/creature-animations/src/bomblebee.png (64×33), carpet-bomblebee.png (47×24, Komposit),
              dive-bomblebee.png (39×16, gespiegelt) – Originalpixel des Nutzers (nicht in den xcf-Dateien außer Dive
              Bomblebee = MotiveDeepsea 65).
  Tal:        MotiveGN.xcf Ebene 343 „Klippe“ (Waldtal bei Tag, 320×191, Ausschnitt), Grasnarbe des Überhangs aus
              demselben Tal (baumfreie Stelle).
  Fels:       MotiveGN.xcf Ebene 434 „Klippen“ (Felswand-Textur der RPG-Klippen).
Selbst gezeichnet: Himmel (geordnet gerastert), ferne Hügelkette, Haufenwolken am Horizont, Dunst über dem Tal
(Luftperspektive: in die Himmelsfarbe gemischt, oben stärker), Umriss des Überhangs samt Unterseite und Wand,
Kontaktschatten, Explosion mit Rauch, Fäden.

Skalierung (Tiefenebenen):
  Himmel, Wolken, Hügel, Tal, Explosion – 1×-Raster (250×350)
  Bienen und ihre Fäden                  – 2×-Raster (125×175): Bomblebee 128×66, Carpet 94×48, Dive 78×32 px (×3)
  Felsüberhang, Grasnarbe, Schatten      – 3×-Raster (84×117)
  Tri Fecta                              – 6×-Raster (42×59, um 5 px versetzt), 24×24 → 432×432 px.
  Die Fäden laufen von den Händen in die Tiefe zu den Bienen und sind im Raster der Bienen gezeichnet (1 Rasterpixel).
  Gesichtsmitte: Augen Sprite-Spalten 9 und 14, Kapuze 1–22 → Mitte x = 12,0 → 5 + 6·(8 + 12) = 125.
  Gemessen am PNG: Augen (Weiß 246,255,255 links / Cyan 0,251,255 rechts) x 321–428 → Gesichtsmitte x = 375,0.
"""
import math, random, os, json, sys
import numpy as np
from PIL import Image
from kitI import *  # noqa

rnd = random.Random(50)
REPO = os.path.abspath(os.path.join(HERE_I, '..', '..', '..', '..'))
SCR50 = '/tmp/claude-0/s/603479549581/scratchpad/b50'
TAG = sys.argv[1] if len(sys.argv) > 1 else 'x'   # nur Name der Voransicht


def png(rel):
    return np.array(Image.open(os.path.join(REPO, rel)).convert('RGBA'))


def xlayer(base, i):
    L = json.load(open('/home/user/sprites_export/%s/layers.json' % base, encoding='utf-8'))['layers'][i]
    return np.array(Image.open('/home/user/sprites_export/%s/%s' % (base, L['png'])).convert('RGBA'))


tri = keep('o50_trifecta', png('scripts/hero-animations/src/tri-fecta-the-puppet-master.png'))      # 24×24
bee = keep('o50_bomblebee', png('scripts/creature-animations/src/bomblebee.png'))                   # 64×33
carpet = keep('o50_carpet', png('scripts/creature-animations/src/carpet-bomblebee.png'))            # 47×24
dive = keep('o50_dive', png('scripts/creature-animations/src/dive-bomblebee.png'))                  # 39×16
valley = keep('o50_valley', crop_alpha(xlayer('MotiveGN', 343)))                                    # 320×191
cliff = keep('o50_cliff', crop_alpha(xlayer('MotiveGN', 434)))                                      # 320×240

STR = [(196, 196, 204), (138, 138, 148)]
SKY_T, SKY_B = (74, 128, 206), (196, 220, 238)
HAZE = (200, 222, 236)

# ================================================================== 1×: Himmel, ferne Hügel, Tal
B = Plane(250, 350, 1)
B.a[..., 3] = 255
for y in range(350):
    for x in range(250):
        t = min(1.0, y / 200.0) ** 0.9
        B.a[y, x, :3] = mix(SKY_T, SKY_B, dith(t, x, y, 10))
for x in range(250):
    h = 172 + 5 * math.sin(x / 23.0 + 1.0) + 3 * math.sin(x / 9.0)
    for y in range(int(h), 230):
        B.a[y, x, :3] = mix(HAZE, (150, 190, 170), 0.22)
# ferne Haufenwolken am Horizont (1×, im Dunst): je ein flacher Boden und runde Buckel
CLOUDS = [(158, [(4, 152, 7), (14, 149, 9), (26, 151, 7), (36, 153, 5)]),
          (156, [(176, 152, 6), (187, 148, 9), (199, 147, 8), (210, 151, 6), (219, 153, 4)]),
          (158, [(100, 155, 4), (109, 152, 6), (119, 154, 5)])]
for base, circ in CLOUDS:
    for y in range(130, base + 1):
        for x in range(250):
            hit = [(cx, cy, r) for cx, cy, r in circ if (x - cx) ** 2 + (y - cy) ** 2 <= r * r]
            if not hit: continue
            cx, cy, r = min(hit, key=lambda c: c[1])
            lit = (y - cy) < -0.25 * r + (x - cx) * -0.15
            c = (240, 246, 252) if lit else (214, 228, 240)
            if y >= base - 1: c = (204, 220, 236)
            B.a[y, x, :3] = c
VX, VY = -35, 152
B.paste(valley, VX, VY)
for y in range(VY, 350):
    for x in range(250):
        vy = y - VY
        if vy < valley.shape[0] and valley[vy, x - VX, 3] == 0: continue
        h = max(0.42, 0.78 - 0.0024 * vy)
        q = dith(h, x, y, 5)
        B.a[y, x, :3] = mix(tuple(B.a[y, x, :3]), HAZE, q)

# ferne Explosion im Tal (1×): ein besiegtes Ziel – darauf reagieren die Bomblebees (Kartentexte). Rauchwolke darüber,
# Feuerball in den Glutfarben der Explosion auf Tri Fectas Karte, beides leicht im Dunst.
EXC = (38, 292)
SMOKE = [(33, 274, 6), (42, 272, 7), (37, 265, 6), (45, 263, 5), (40, 257, 4)]
for cx, cy, r in SMOKE:
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            d = math.hypot(x - cx, y - cy) / r
            if d > 1: continue
            lit = (x - cx) + (y - cy) < -r * 0.3
            c = (206, 198, 194) if lit else (160, 148, 146)
            if y > 270 and (y - cy) > r * 0.3: c = (214, 150, 96)     # Unterseite vom Feuer angestrahlt
            if d > 0.85 and dith(0.5, x, y, 2) < 0.5: continue
            B.a[y, x, :3] = mix(c, HAZE, 0.30)
EXP = [(1.00, (110, 70, 52)), (0.86, (170, 74, 36)), (0.70, (236, 120, 32)), (0.50, (250, 186, 60)),
       (0.30, (255, 236, 150)), (0.14, (255, 252, 230))]
R0 = 14
for y in range(EXC[1] - R0 - 4, EXC[1] + R0 + 1):
    for x in range(EXC[0] - R0 - 4, EXC[0] + R0 + 5):
        dx, dy = x - EXC[0], (y - EXC[1]) * 1.2
        ang = math.atan2(dy, dx)
        r = math.hypot(dx, dy) / (R0 * (1 + 0.10 * math.sin(5 * ang + 0.7) + 0.06 * math.sin(9 * ang + 2.0)))
        col = None
        for lim, c in EXP:
            if r <= lim: col = c
        if col is None: continue
        if r > 0.92 and dith(0.5, x, y, 2) < 0.5: continue
        B.a[y, x, :3] = mix(col, HAZE, 0.15)

# ================================================================== 3×: Felsüberhang von rechts, Wand bis unten
M3 = Plane(84, 117, 3)
GR = valley[120:160, 60:140]
TOP0, FACE0, FACE1 = 51, 57, 63
TIP = 15
def under(y):   # linke Kante der Unterseite/Wand ab FACE1
    t = (y - FACE1) / (117 - FACE1)
    return TIP + 3 + 52 * (1 - (1 - t) ** 3.0) + 1.5 * math.sin(y * 1.3)
for y in range(TOP0, 117):
    for x in range(84):
        if y < FACE0:
            l = TIP + (FACE0 - y) * 0.6
            if x < l: continue
            c = GR[(y - TOP0) % GR.shape[0], x % GR.shape[1]]
            if y == TOP0: c = (0, 98, 0)
        elif y < FACE1:
            l = TIP + (y - FACE0) * 0.5
            if x < l: continue
            c = cliff[200 + (y - FACE0), (x + 7) % 320]
        else:
            l = under(y)
            if x < l: continue
            c = cliff[180 + (y - FACE1) % 60, (x + 7) % 320]
            c = mix(tuple(c[:3]), (34, 22, 30), 0.45 if x < l + 2 else 0.3)
        M3.px(x, y, tuple(c[:3]))
for x in range(84):
    if M3.a[FACE0, x, 3]:
        M3.px(x, FACE0, (0, 98, 0))
# Schatten unter Tri Fecta auf der Grasnarbe
for x in range(84):
    for y in range(TOP0 + 2, FACE0):
        if ((x + 0.5 - 41.5) / 17.0) ** 2 + ((y + 0.5 - 55.0) / 1.9) ** 2 <= 1 and M3.a[y, x, 3]:
            M3.blend(x, y, (0, 40, 10), 0.55)

# ================================================================== 2×: Bienen an Fäden
M2 = Plane(125, 175, 2)          # Bienen
S2 = Plane(125, 175, 2)          # Fäden (liegen hinter den Bienen, enden in ihren Körpern)
CAR = (11, 97)                   # Carpet Bomblebee links
BOM = (31, 126)                  # Bomblebee Mitte unten
DIV = (72, 112)                  # Dive Bomblebee rechts, gespiegelt: taucht nach links ins Tal
dive_l = flip(dive)
M2.paste(carpet, *CAR)
M2.paste(bee, *BOM)
M2.paste(dive_l, *DIV)

# ================================================================== 6×: Tri Fecta
# Gesichtsmitte: Augen Sprite-Spalten 9 und 14, Kapuze 1–22 → Mitte x = 12,0 → 5 + 6·(8 + 12) = 125 → x 375/750
F6 = Plane(42, 59, 6, ox=5)
TX, TY = 8, 4
F6.paste(tri, TX, TY)
# Hände: die hautfarbenen Pixel links (Sprite-Spalten 6–7, Zeilen 17–19) und rechts (15–16, Zeilen 17–18). Die Fäden
# beginnen an der Unterkante dieser Handpixel (Nutzer-Feedback: vorher endeten sie unter den Händen auf Höhe der Beine,
# weil die Handpunkte aus india.py im aufgepolsterten Animationsraster stehen, pads 2/2). Jede Biene hängt an zwei Fäden.
HANDS = {'L0': (6, 19), 'L1': (7, 19), 'R0': (15, 18), 'R1': (16, 18)}


def seg(pl, p0, p1):
    """1-Rasterpixel-Linie in Ebene pl von p0 nach p1 (Canvas-Koordinaten 250er-Raster), hell/dunkel abwechselnd."""
    k, ox = pl.k, pl.ox
    x0, y0 = (p0[0] - ox) / k, p0[1] / k
    x1, y1 = (p1[0] - ox) / k, p1[1] / k
    n = int(max(abs(x1 - x0), abs(y1 - y0)) * 3) + 1
    last = None; j = 0
    for i in range(n + 1):
        t = i / n
        q = (int(round(x0 + (x1 - x0) * t)), int(round(y0 + (y1 - y0) * t)))
        if q != last:
            pl.px(q[0], q[1], STR[j % 2]); j += 1; last = q


def hand(h):
    hx, hy = HANDS[h]
    return (F6.ox + 6 * (TX + hx) + 3, 6 * (TY + hy) + 5)     # Unterkante des Handpixels


def on2(sx, sy):
    return (2 * sx + 1, 2 * sy + 1)


# (Hand, Biene, Anknüpfpunkt im Bienen-Sprite): linke Hand führt die Carpet Bomblebee (linke Bombe, Hummelkopf) und
# die Bomblebee (Rücken), rechte Hand die Bomblebee (Rücken) und die Dive Bomblebee (Kopf, Flügel). Kein Faden läuft
# hinter einer fremden Biene durch (Prüfung: CHECK=1).
BEES = {'car': (carpet, CAR), 'bom': (bee, BOM), 'div': (dive_l, DIV)}
FADEN = [('L0', 'car', (8, 3)), ('L1', 'car', (24, 10)), ('L1', 'bom', (34, 3)),
         ('R0', 'bom', (38, 6)), ('R1', 'div', (5, 7)), ('R1', 'div', (22, 2))]
SF = Plane(125, 175, 2)          # Fadenstücke über dem Helden (Hand bis Sprite-Unterkante)
HERO_BOTTOM = 6 * (TY + 24)
for h, b, (lx, ly) in FADEN:
    bx, by = BEES[b][1]
    tgt = on2(bx + lx, by + ly)
    seg(S2, hand(h), tgt)
    seg(SF, hand(h), tgt)
SF.a[HERO_BOTTOM // 2:, :, 3] = 0   # unterhalb des Helden reicht die Fadenebene hinter den Bienen

cv = compose_planes([B, M3, S2, M2, F6, SF])
save(cv, '50_strings_attached.png')
if os.path.isdir(SCR50):
    half(os.path.join(HERE_I, '..', '50_strings_attached.png'), SCR50 + '/v_' + TAG + '.png')

if os.environ.get('CHECK'):
    # Prüfung: Fäden laufen nicht hinter fremden Bienen durch
    for h, o, (lx, ly) in FADEN:
        bx, by = BEES[o][1]
        t = Plane(125, 175, 2); seg(t, hand(h), on2(bx + lx, by + ly))
        for name, (sp, (qx, qy)) in BEES.items():
            if name == o: continue
            m = np.zeros((175, 125), bool); m[qy:qy + sp.shape[0], qx:qx + sp.shape[1]] = sp[..., 3] > 0
            print('Faden', h, o, 'hinter', name, int((m & (t.a[..., 3] > 0)).sum()))
