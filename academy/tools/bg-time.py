#!/usr/bin/env python3
# Tageszeit-Fassungen der gemalten Gesprächshintergründe:  python3 academy/tools/bg-time.py [Optionen] [name …]
#
# Für jedes <name>.png in public/academy/assets/bg (ohne Zeit-Endung) entstehen <name>_dusk.png und <name>_night.png daneben
# (Paletten-PNG). Keine Tönung über das ganze Bild: jede Farbe des Bildes wird einzeln umgesetzt (Farbe → Farbe je Lichtstufe),
# die Pixel bleiben hart; Übergänge zwischen Lichtstufen und Himmelsbändern laufen über das 4×4-Bayer-Raster des Spiels.
#
#   Himmel    blaue Himmelsfarben + Wolken, die an Himmel grenzen. Abend: gebänderter Sonnenuntergang (violett → orange),
#             Nacht: tiefes Blau, Sterne, Mond (wo ein freies Stück Himmel ist). Wasser am Himmel übernimmt dessen Ton.
#   Lichter   Fensterglas von Gebäuden (außen) leuchtet abends/nachts; Lampen/Laternen bekommen einen kleinen Raster-Hof;
#             Feuer, Lava, Hologramme (Neonfarben) behalten ihre Farbe und leuchten selbst.
#   Innen     Abend: tiefes Orange durch die Fenster, warme Flecken; Nacht: Lampen an (warmer Raum, dunkelblaue Fenster).
#   Außen/Innen wird geschätzt (Himmelsanteil im oberen Bilddrittel) und lässt sich in OVERRIDES festlegen.
#
# Optionen:  --dir <ordner>   Quelle (Standard: public/academy/assets/bg des Repos)
#            --out <ordner>   Ziel (Standard: Quelle)
#            --debug <ordner> Masken (Himmel/Wolken/Wasser/Glas/Feuer/Lampen) als Bild ablegen
#            --force          auch Fassungen überschreiben, die nicht von diesem Werkzeug stammen
# Von Hand gemalte Fassungen (<name>_night.png ohne die Kennung „bg-time“ im PNG-Text) bleiben unangetastet.
# Danach:  node academy/tools/bg-index.js   (schreibt academy/src/bg-index.js; build-game.js ruft es selbst auf)
import os, sys, zlib, random, colorsys
import numpy as np
from PIL import Image, PngImagePlugin

# ───────── Tabelle für Handarbeit: je Bild, alles optional ─────────
#   skip      True: Bild auslassen (keine Fassungen)
#   indoor    True/False: Innenraum (sonst geschätzt)
#   sky       (x0, y0, x1, y1): Himmel/Wolken/Wasser nur in diesem Kasten suchen
#   nosky     [(x0, y0, x1, y1), …]: hier nie Himmel/Wolke/Wasser (weiße Wände, blaue Gegenstände …)
#   nowater   [(x0, y0, x1, y1), …]: hier kein Wasser (blaue Markise, Schornstein, Schild vor dem Himmel)
#   outside   [(x0, y0, x1, y1), …]: (innen) Bildteile, die im Freien liegen (Außenwand neben einer offenen Tür): Außenlicht, Lampen wirken
#   addsky    [(x0, y0, x1, y1), …]: helle/blaue Pixel hier zählen als Himmel bzw. Wolke
#   view      [(x0, y0, x1, y1), …]: (innen) Blick nach draußen — dort gilt das Außenlicht statt des Raumlichts
#   windows   [(x0, y0, x1, y1), …]: zusätzliche Leuchtfenster (alle Pixel im Kasten außer sehr dunklen Sprossen)
#   nowindows [(x0, y0, x1, y1), …]: hier kein automatisches Fensterglas;  True: gar keins
#   glass     (h0, h1, s0, s1, v0, v1): Farbbereich für Fensterglas (HSV, Grad/0–1) statt des Standards
#   lights    [(x, y, r) | (x, y, r, stärke) | (x, y, r, stärke, kern)]: Lichtquellen (Lampe, Laterne); kern = Radius, in dem
#             helle Pixel als Lampenglas aufleuchten;  stärke 0–1
#   autolamps True: kleine, sehr helle gelbe Flecken als Lampen werten (Standard: aus, zu viele Fehlgriffe bei Gepäck/Schildern)
#   keep      [(x0, y0, x1, y1) | [(x, y), …], …]: selbstleuchtend, Farben bleiben (Feuer, Lava, Bildschirme, Lichtkegel);
#             Kasten oder Vieleck.  keepsat: dasselbe, aber nur kräftige Farben (bunte Leuchtzeichen vor neutralem Grund)
#   cool      True: das Lampenlicht dieses Bildes ist kühl (Hologramm, Bildschirmlicht) statt warm
#   nokeep    [(x0, y0, x1, y1), …]: hier nichts automatisch als selbstleuchtend werten;  True: gar nichts
#   patches   [[(x, y), (x, y), …], …]: (innen, Abend) Vielecke für warme Lichtflecken
#   sunpatch  [(x0, y0, x1, y1), …]: gemalter Sonnenfleck (Boden, Tisch) in diesem Kasten; nachts verschwindet er (die hellen
#             Holz-/Bodenfarben im Kasten fallen auf die Schattenfarben daneben, Maserung bleibt), abends leuchtet er eine Stufe wärmer
#   window    [(x0, y0, x1, y1) | [(x, y), …], …]: (innen; Kasten oder Vieleck) Fenster samt Aussicht: wie view, und ALLES im Kasten, was nicht Himmel/Wasser ist
#             (Häuser, Hof, Sprossen), bekommt das Außenlicht
#   skyall    [Kasten | Vieleck, …]: alles in der Fläche ist Himmel (bedeckter/abendlicher Himmel, Milchglas, Jalousien,
#             Oberlichter): Helligkeitsrang → Wolkenrampe der Stunde.  greysky: dasselbe, nur für blasse helle Farben (S ≤ 0,35, V ≥ 0,55)
#   sun       (x, y, r): gemalte Sonne im Himmel; nachts verschwindet ihr Hof, an ihrer Stelle steht der Mond
#   nolight   True: (innen) nachts kein Deckenlicht annehmen, wenn keine Lampen angegeben sind (verlassene Räume)
#   strength  0–1: wie stark die Stunde das Bild (außer Himmel/Wasser) verändert; für lichtlose/unterirdische Orte klein wählen
#   same      True | ['dusk'] | ['night']: diese Stunden zeigen das Bild unverändert (Nacht-/Abendszenen von Haus aus, fensterlose
#             Räume mit Kunstlicht); es entsteht keine Datei, die Zuordnung steht in academy/data/bg-time.json (→ bg-index.js)
#   moon      (x, y) | False
#   ambient   0–3: Grundlichtstufe nachts (innen Standard 1, außen 0)
OVERRIDES = {
  'commons_kitchen': {'view': [(100, 36, 156, 204), (408, 88, 484, 162)], 'lights': [(314, 82, 210, 1.0, 5)],
                      'sunpatch': [(258, 250, 570, 359), (440, 215, 639, 252)]},
  'commons_room':    {'view': [(396, 82, 493, 164)], 'lights': [(437, 90, 170, 1.0, 4), (349, 57, 190, 1.0, 5)], 'sunpatch': [(306, 224, 474, 272)]},
  'ferry_lounge':    {'view': [(262, 45, 318, 182), (333, 70, 361, 172), (367, 84, 389, 162), (410, 104, 444, 140)],
                      'lights': [(505, 12, 300, 1.0, 0), (497, 66, 220, 1.0, 0), (300, 8, 230, 0.9, 0)]},
  'ferry_bridge':    {'indoor': True, 'outside': [(0, 0, 154, 359), (488, 0, 639, 359), (0, 301, 639, 359), (0, 0, 639, 14)], 'view': [(206, 80, 432, 124), (160, 68, 188, 152), (452, 68, 484, 152)],
                      'lights': [(319, 44, 270, 1.0, 6), (512, 42, 95, 0.85, 6)]},
  'ferry_deck':      {'nokeep': True, 'windows': [(68, 146, 100, 180)], 'lights': [(85, 102, 80, 1.0, 5)]},
  'quad':            {'nowater': [(262, 4, 342, 52)]},
  'ferry_dock':      {'nowater': [(140, 0, 200, 80), (335, 78, 440, 116)]},
  'ferry_stern':     {'nowater': [(392, 0, 639, 102), (180, 120, 245, 165)], 'nowindows': True},
  'main_gate':       {'lights': [(123, 44, 70, 1.0, 7), (492, 77, 70, 1.0, 7)], 'keepsat': [(205, 22, 438, 112)]},
  'trial_dome':      {'indoor': True, 'cool': True, 'nosky': [(246, 82, 396, 300), (150, 196, 639, 359)],
                      'keep': [[(262, 82), (378, 82), (424, 262), (216, 262)], [(216, 248), (424, 248), (424, 276), (216, 276)]],
                      'lights': [(320, 215, 230, 1.0, 0)]},
  # ── von Haus aus Abend/Nacht oder fensterlos mit Kunstlicht: zu jeder Stunde das Bild selbst ──
  'night_market':    {'same': True},
  'gala_ballroom':   {'same': True},
  'arcade':          {'same': True},
  'bar':             {'same': True},
  'broadcast_studio': {'same': True},
  'card_archive':    {'same': True},
  'card_shop':       {'same': True},
  'pawn_shop':       {'same': True},
  'theatre':         {'same': True},
  'maintenance_tunnels': {'same': True},
  'mosaic_vault':    {'same': True},
  'vault_antechamber': {'same': True},
  'hollow_field':    {'same': True},
  # ── im Abendlicht gemalt: das Bild ist der Abend (und der Tag), nur die Nacht ist eine eigene Fassung ──
  'bonfire_pit':     {'indoor': False},
  'volcano_rim':     {'indoor': False},
  # ── lichtlose Orte: die Stunde ändert wenig ──
  'crater':          {'indoor': False, 'strength': 0.55, 'greysky': [(0, 0, 639, 78)], 'moon': False},
  'lava_tubes':      {'indoor': True, 'strength': 0.3, 'nolight': True, 'ambient': 0},
  'sea_cave':        {'indoor': True, 'strength': 0.5, 'nolight': True, 'ambient': 0},
  # ── draußen ──
  'harbor':          {'indoor': False},
  'main_street':     {'indoor': False},
  'jungle_trail':    {'indoor': False},
  'waterfall':       {'indoor': False},
  'ruin_gate':       {'indoor': False},
  'greenhouse':      {'indoor': False, 'nowindows': True},
  'north_shore':     {'indoor': False, 'greysky': [[(0, 0), (420, 0), (340, 40), (200, 88), (172, 132), (0, 138)]], 'moon': False},
  'umbra_house':     {'indoor': False, 'greysky': [(0, 0, 639, 150)], 'nowindows': True},
  'duel_terraces':   {'nowindows': [(0, 100, 639, 359)], 'nokeep': True},
  'cliff_path':      {'nowindows': True},
  'campus_south_walk': {'nokeep': True},
  'summit_shrine':   {'sun': (523, 78, 60)},
  'great_arena':     {'indoor': False, 'nowater': [(0, 0, 639, 359)], 'nowindows': True, 'nokeep': True, 'keep': [(285, 78, 356, 182)],
                      'lights': [(320, 140, 120, 0.8, 0)]},
  # ── Innenräume: Fenster, echte Lampen, Sonnenflecken ──
  'boathouse':       {'window': [(214, 94, 424, 182)], 'lights': [(320, 60, 260, 0.7, 0)], 'sunpatch': [(200, 182, 440, 300)]},
  'boutique':        {'lights': [(340, 72, 300, 1.0, 8)], 'sunpatch': [(0, 262, 300, 359)]},
  'cafe':            {'window': [(444, 100, 490, 200), (520, 85, 600, 250)], 'lights': [(128, 97, 150, 1.0, 5), (195, 97, 240, 1.0, 5), (262, 97, 150, 1.0, 5)],
                      'sunpatch': [(330, 212, 610, 292)]},
  'cafeteria':       {'window': [(476, 78, 520, 212), (536, 72, 604, 215)], 'lights': [(300, 0, 340, 1.0, 0)],
                      'sunpatch': [(330, 300, 600, 359)]},
  'campus_store':    {'window': [(0, 22, 120, 158)], 'lights': [(340, 25, 320, 1.0, 0), (500, 40, 280, 1.0, 0)]},
  'chancellor_office': {'lights': [(583, 140, 210, 1.0, 10), (400, 10, 240, 0.7, 0)], 'sunpatch': [(40, 222, 330, 300)]},
  'chuck_workshop':  {'lights': [(380, 92, 210, 1.0, 4), (578, 205, 130, 0.9, 0)], 'keep': [(566, 192, 590, 216)], 'sunpatch': [(240, 224, 600, 246)]},
  'classroom':       {'lights': [(300, 40, 300, 1.0, 0), (480, 40, 300, 1.0, 0)], 'sunpatch': [(20, 236, 340, 330)]},
  'clock_tower':     {'lights': [(60, 98, 180, 1.0, 6), (420, 60, 200, 0.8, 0)]},
  'commons_laundry': {'window': [(146, 88, 240, 160)], 'lights': [(268, 82, 240, 1.0, 4)], 'sunpatch': [(165, 228, 420, 262)]},
  'council_room':    {'window': [[(0, 24), (160, 62), (160, 152), (60, 196), (0, 205)]], 'lights': [(320, 0, 330, 1.0, 0)], 'sunpatch': [(310, 288, 392, 346)]},
  'design_lab':      {'skyall': [[(130, 0), (300, 0), (290, 38), (200, 38)]], 'lights': [(411, 24, 260, 1.0, 0), (380, 62, 240, 1.0, 0)]},
  'faculty_wing':    {'window': [(240, 75, 322, 170)], 'lights': [(290, 40, 300, 1.0, 0)]},
  'gym':             {'lights': [(320, 0, 340, 1.0, 0)], 'keep': [(200, 82, 256, 108)], 'sunpatch': [(150, 228, 460, 300)]},
  'infirmary':       {'window': [[(573, 47), (614, 36), (612, 50), (606, 102), (604, 162), (573, 159)], [(484, 70), (500, 66), (500, 72), (497, 104), (494, 149), (484, 148)]],
                      'lights': [(300, 60, 320, 1.0, 0)], 'sunpatch': [(290, 228, 560, 330)]},
  'infirmary_ward':  {'skyall': [(484, 80, 527, 165), (540, 50, 575, 190), (600, 25, 639, 225)], 'lights': [(373, 125, 70, 1.0, 9), (408, 125, 70, 1.0, 9)], 'ambient': 0},
  'inn':             {'window': [(0, 80, 75, 170)], 'lights': [(240, 185, 230, 1.0, 0)]},
  'job_board':       {'window': [[(533, 80), (545, 66), (558, 72), (562, 90), (562, 142), (533, 142)], [(580, 60), (600, 36), (625, 28), (639, 28), (639, 142), (580, 142)]],
                      'lights': [(404, 46, 300, 1.0, 6)]},
  'lecture_hall':    {'keep': [(370, 60, 540, 235)], 'lights': [(450, 150, 200, 0.9, 0), (320, 0, 340, 0.9, 0)]},
  'library':         {'lights': [(165, 160, 110, 1.0, 0), (230, 160, 110, 1.0, 0), (405, 160, 110, 1.0, 0), (465, 160, 110, 1.0, 0)]},
  'old_print_works': {'window': [(78, 28, 152, 205), (288, 90, 382, 136), (226, 118, 242, 202)], 'skyall': [(150, 0, 530, 30)], 'nolight': True},
  'rare_common_room': {'lights': [(300, 15, 330, 1.0, 0), (430, 15, 300, 1.0, 0)]},
  'rare_lobby':      {'window': [(552, 50, 639, 180)], 'lights': [(240, 10, 300, 1.0, 0), (440, 10, 300, 1.0, 0)]},
  'spa':             {'skyall': [(5, 35, 100, 90), (108, 62, 158, 98)], 'lights': [(252, 48, 200, 1.0, 14), (545, 55, 200, 1.0, 14), (233, 295, 110, 1.0, 12), (330, 110, 200, 1.0, 0)]},
  'spectral_lobby':  {'window': [(277, 98, 356, 204)], 'lights': [(320, 45, 300, 1.0, 0)]},
  'student_lounge':  {'lights': [(318, 62, 280, 1.0, 5), (525, 40, 280, 1.0, 5)], 'sunpatch': [(270, 225, 460, 330)]},
  'umbra_room9':     {'window': [(288, 102, 340, 160)], 'skyall': [(288, 102, 340, 160)], 'nolight': True, 'strength': 0.6},
}

TIMES = ('dusk', 'night')
MARK = 'bg-time'
B4 = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], dtype=np.float32).reshape(4, 4)   # Hausraster (DISSOLVE_ORDER)
MAXCOL = 160

def hexc(s): s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255
SKY = {
  'dusk':  [hexc(c) for c in ('2e2a5e', '4a3072', '733b7c', 'a8497a', 'd4606a', 'ec8452', 'f6ab52', 'fbd27a')],
  'night': [hexc(c) for c in ('090d22', '0c1230', '101a40', '16244f', '1d3060', '263f74')],
}
CLOUD = {   # dunkel → hell
  'dusk':  [hexc(c) for c in ('4f3570', '7c4480', 'b3587c', 'e07d6c', 'f6a878', 'fdd49a')],
  'night': [hexc(c) for c in ('131b3c', '1a2649', '24345c', '314672', '445e8c')],
}
WATER = {
  'dusk':  [hexc(c) for c in ('2c2452', '443068', '6a3f7c', '9a4f80', 'cf6a70', 'f09a5c', 'fbd084')],
  'night': [hexc(c) for c in ('080c20', '0c1430', '111d44', '182a5a', '233c78', '3a5c9c', '7f9ed0')],
}
GLOW = [hexc(c) for c in ('a8481f', 'd97a2c', 'f2a63e', 'fbd066', 'fff0ae')]   # erleuchtetes Glas, dunkel → hell
STAR = [hexc(c) for c in ('fff6d8', 'c8d6ff', '8198d0', '5a70ac')]
MOON = [hexc(c) for c in ('fbf6d4', 'e2dbaa', '34508a')]

# ───────── kleine Bildhelfer (ohne scipy) ─────────
def shift(m, dx, dy, fill=False):
    o = np.full_like(m, fill)
    h, w = m.shape
    xs, xd = (slice(0, w - dx), slice(dx, w)) if dx >= 0 else (slice(-dx, w), slice(0, w + dx))
    ys, yd = (slice(0, h - dy), slice(dy, h)) if dy >= 0 else (slice(-dy, h), slice(0, h + dy))
    o[yd, xd] = m[ys, xs]
    return o
def dil1(m, eight=True):
    o = m | shift(m, 1, 0) | shift(m, -1, 0) | shift(m, 0, 1) | shift(m, 0, -1)
    if eight: o |= shift(m, 1, 1) | shift(m, -1, 1) | shift(m, 1, -1) | shift(m, -1, -1)
    return o
def dilate(m, r):
    for i in range(r): m = dil1(m, i % 2 == 0)
    return m
def erode(m, r): return ~dilate(~m, r)
def dist(m, R):
    """Abstand zur Maske (achteckig genähert), jenseits von R: R + 1."""
    d = np.full(m.shape, R + 1, dtype=np.float32); d[m] = 0; cur = m
    for i in range(1, R + 1):
        nxt = dil1(cur, i % 2 == 0); d[nxt & ~cur] = i; cur = nxt
    return d
def label(m):
    """Zusammenhängende Gebiete (8er-Nachbarschaft): (Marken ab 1, Anzahl)."""
    h, w = m.shape; lab = np.zeros((h, w), dtype=np.int32); par = [0]
    def find(a):
        while par[a] != a: par[a] = par[par[a]]; a = par[a]
        return a
    prev = []
    for y in range(h):
        row = m[y]; d = np.diff(np.concatenate(([0], row.view(np.int8), [0])))
        st = np.nonzero(d == 1)[0]; en = np.nonzero(d == -1)[0]; cur = []; j = 0
        for a, b in zip(st.tolist(), en.tolist()):
            L = len(par); par.append(L)
            while j < len(prev) and prev[j][1] < a: j += 1
            k = j
            while k < len(prev) and prev[k][0] <= b:
                ra, rb = find(prev[k][2]), find(L)
                if ra != rb: par[rb] = ra
                k += 1
            cur.append((a, b, L)); lab[y, a:b] = L
        prev = cur
    root = np.array([find(i) for i in range(len(par))], dtype=np.int32)
    uq, inv = np.unique(root, return_inverse=True)
    remap = inv.astype(np.int32)
    if uq[0] != 0: remap += 1
    remap[0] = 0
    return remap[lab], int(remap.max())
def comps(m, minsize=1):
    lab, n = label(m); out = []
    if not n: return lab, out
    cnt = np.bincount(lab.ravel(), minlength=n + 1)
    ys, xs = np.nonzero(lab); l = lab[ys, xs]
    order = np.argsort(l, kind='stable'); ys, xs, l = ys[order], xs[order], l[order]
    cuts = np.concatenate(([0], np.cumsum(cnt[1:])))
    for i in range(1, n + 1):
        if cnt[i] < minsize: continue
        a, b = cuts[i - 1], cuts[i]
        out.append({'id': i, 'n': int(cnt[i]), 'x0': int(xs[a:b].min()), 'x1': int(xs[a:b].max()), 'y0': int(ys[a]), 'y1': int(ys[b - 1])})
    return lab, out
def fill_holes(m):
    lab, n = label(~m)
    if not n: return m
    edge = np.unique(np.concatenate((lab[0], lab[-1], lab[:, 0], lab[:, -1])))
    hole = np.ones(n + 1, dtype=bool); hole[edge] = False; hole[0] = False
    return m | hole[lab]
def boxmask(shape, boxes):
    m = np.zeros(shape, dtype=bool)
    for x0, y0, x1, y1 in boxes or []: m[max(0, y0):y1 + 1, max(0, x0):x1 + 1] = True
    return m
def polymask(shape, polys):
    from PIL import ImageDraw
    im = Image.new('1', (shape[1], shape[0]), 0); d = ImageDraw.Draw(im)
    for p in polys or []: d.polygon([tuple(q) for q in p], fill=1)
    return np.array(im, dtype=bool)
def band(v, by):
    """Stufen mit Rasterübergang: ganze Stufe, um die Stufengrenze herum Bayer-Mischung (halbe Stufenbreite)."""
    i = np.floor(v); f = np.clip((v - i - 0.25) / 0.5, 0, 1)
    return (i + (f > by)).astype(np.int32)
def lum(c): return c[..., 0] * 0.299 + c[..., 1] * 0.587 + c[..., 2] * 0.114
def ramp(cols, t):
    """Farbe aus einer Rampe, t in 0–1 (linear zwischen den Stützfarben)."""
    cols = np.array(cols); t = np.clip(np.asarray(t, dtype=np.float32), 0, 1) * (len(cols) - 1)
    i = np.minimum(np.floor(t).astype(int), len(cols) - 2); f = (t - i)[..., None]
    return cols[i] * (1 - f) + cols[i + 1] * f
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

# ───────── Farbumsetzung je Lichtstufe (0 = Grundlicht … 3 = voll im Lampenlicht) ─────────
def grade(c, when, indoor, cool=False):
    """c: (N,3) in 0–1 → (4,N,3): die Farbe in den vier Lichtstufen."""
    y = lum(c)[:, None]
    lit = np.clip(c * np.array([1.03, 0.86, 0.62]), 0, 1)
    if when == 'night':
        if indoor:
            lit = np.clip(c * np.array([1.06, 0.92, 0.70]), 0, 1)
            base = (c * 0.72 + y * 0.28) * np.array([0.44, 0.37, 0.58]) + np.array([0.012, 0.012, 0.045])
            w = (0, 0.36, 0.70, 1.0)
        else:
            base = (c * 0.55 + y * 0.45) * np.array([0.27, 0.33, 0.55]) + np.array([0.015, 0.02, 0.065])
            w = (0, 0.30, 0.60, 0.90)
    else:
        t = smooth(0.12, 0.80, y)
        if indoor:
            base = c * (np.array([0.64, 0.46, 0.55]) * (1 - t) + np.array([1.04, 0.76, 0.52]) * t)
            lit = np.clip(c * np.array([1.14, 0.88, 0.56]) + np.array([0.03, 0.0, 0.0]), 0, 1)
            w = (0, 0.34, 0.67, 1.0)
        else:
            base = c * (np.array([0.60, 0.47, 0.72]) * (1 - t) + np.array([1.03, 0.80, 0.66]) * t)
            w = (0, 0.28, 0.55, 0.80)
    if cool: lit = np.clip(c * np.array([0.80, 0.98, 1.06]), 0, 1)
    return np.clip(np.stack([base * (1 - k) + lit * k for k in w]), 0, 1)

def analyse(name, rgb, ov):
    h, w = rgb.shape[:2]
    flat = rgb.reshape(-1, 3); key = (flat[:, 0].astype(np.int32) << 16) | (flat[:, 1].astype(np.int32) << 8) | flat[:, 2]
    uq, idx = np.unique(key, return_inverse=True); idx = idx.reshape(h, w)
    cols = np.stack([(uq >> 16) & 255, (uq >> 8) & 255, uq & 255], axis=1).astype(np.float32) / 255
    hsv = np.array([colorsys.rgb_to_hsv(*c) for c in cols]); H, S, V = hsv[:, 0] * 360, hsv[:, 1], hsv[:, 2]
    A = {'idx': idx, 'cols': cols, 'H': H, 'S': S, 'V': V}
    # Farbklassen
    c_sky = (H >= 192) & (H <= 216) & (S >= 0.26) & (S <= 0.85) & (V >= 0.74)
    c_cloud = ((V >= 0.80) & (S <= 0.22)) | ((H >= 150) & (H <= 225) & (V >= 0.74) & (S <= 0.34))
    c_cloud &= ~c_sky
    c_water = (H >= 165) & (H <= 204) & (S >= 0.36) & (V >= 0.44) & ~c_sky & ~c_cloud
    c_water |= (H >= 196) & (H <= 222) & (S >= 0.45) & (V >= 0.45) & (V < 0.74)     # tiefes Meerblau
    limit = boxmask((h, w), [ov['sky']]) if ov.get('sky') else np.ones((h, w), dtype=bool)
    limit &= ~boxmask((h, w), ov.get('nosky'))
    def area(v):
        v = v or []
        return boxmask((h, w), [b for b in v if not isinstance(b[0], (tuple, list))]) | polymask((h, w), [b for b in v if isinstance(b[0], (tuple, list))])
    winbox = area(ov.get('window'))
    add = boxmask((h, w), ov.get('addsky')) | boxmask((h, w), ov.get('view')) | winbox
    # Himmel: blaue Flächen ab einer Mindestgröße
    m_blue = c_sky[idx] & limit
    lab, cs = comps(m_blue, 1)
    ok = np.zeros(lab.max() + 1, dtype=bool)
    for c in cs:
        if c['n'] >= 24: ok[c['id']] = True
    sky = ok[lab] | (add & c_sky[idx])
    # Wolken: helle Gebiete, deren Rand überwiegend an Himmel grenzt
    # Erst der Dunst (blasses, kühles Blau/Türkis über dem Horizont): er gehört zum Himmelsverlauf. Kanten zu Wasser und zu
    # weißen Flächen zählen dabei nicht mit (der Dunststreifen liegt zwischen Himmel, Wolken und Meer).
    c_haze = c_cloud & (H >= 150) & (H <= 225) & (S >= 0.045)
    wnear = dil1(c_water[idx])
    def grow(cand, base, neutral, thr, total_thr, maxn):
        got = np.zeros((h, w), dtype=bool)
        for rnd in range(3):
            c2 = cand & ~got; lab, cs = comps(c2, 1); near = dil1(base | got); nl = lab.max() + 1
            ring_sky = np.bincount(lab[near & c2].ravel(), minlength=nl)
            edge = c2 & dil1(~c2); ring_all = np.bincount(lab[edge].ravel(), minlength=nl)
            ring_neu = np.bincount(lab[edge & neutral & ~near].ravel(), minlength=nl)
            ok = np.zeros(nl, dtype=bool)
            for c in cs:
                i = c['id']; den = ring_all[i] - ring_neu[i]
                if ring_sky[i] >= 3 and den > 0 and ring_sky[i] / den >= thr and ring_sky[i] / ring_all[i] >= total_thr and (rnd == 0 or c['n'] < maxn): ok[i] = True
            if not ok.any(): break
            got |= ok[lab]
        return got
    cand = c_cloud[idx] & limit & ~sky
    hz = cand & c_haze[idx]
    haze = grow(hz, sky, wnear | dil1(cand & ~hz), 0.42, 0.12, 20000) | (add & c_haze[idx] & ~sky)
    sky = sky | haze
    # dann die Wolken: weiße Gebiete, deren Rand überwiegend an Himmel grenzt
    wh = cand & ~haze
    cloud = grow(wh, sky, wnear, 0.42, 0.30, 4000) | (add & c_cloud[idx] & ~sky)
    forced_sky = (area(ov.get('skyall')) & (V[idx] >= 0.3)) | (area(ov.get('greysky')) & (S[idx] <= 0.35) & (V[idx] >= 0.55))
    cloud |= forced_sky & ~sky
    # kleine Himmelsfetzen zwischen Palmwedeln, Tauen, Geländern: Himmels-/Wolkenfarbe, klein, und ringsum viel Himmel
    air = sky | cloud
    if air.any():
        ii = np.pad(air.astype(np.float32).cumsum(0).cumsum(1), ((1, 0), (1, 0))); R = 10
        ya, xa = np.arange(h), np.arange(w)
        y0, y1, x0, x1 = np.clip(ya - R, 0, h), np.clip(ya + R + 1, 0, h), np.clip(xa - R, 0, w), np.clip(xa + R + 1, 0, w)
        dens = (ii[y1][:, x1] - ii[y0][:, x1] - ii[y1][:, x0] + ii[y0][:, x0]) / ((y1 - y0)[:, None] * (x1 - x0)[None, :])
        rest = (c_sky | c_cloud)[idx] & limit & ~air
        lab, cs = comps(rest, 1); ok = np.zeros(lab.max() + 1, dtype=bool)
        for c in cs:
            if c['n'] <= 60 and dens[(c['y0'] + c['y1']) // 2, (c['x0'] + c['x1']) // 2] >= 0.25: ok[c['id']] = True
        frag = ok[lab]
        sky |= frag & (c_sky | c_haze)[idx]; cloud |= frag & ~(c_sky | c_haze)[idx]
        air = sky | cloud
    # außen/innen
    top = air[: h // 3]
    A['topsky'] = float(top.mean())
    indoor = ov['indoor'] if 'indoor' in ov else bool(top.mean() < 0.30)
    # Wasser: Wasserfarben, die (über Wellenlichter hinweg) mit dem Himmel zusammenhängen oder groß sind
    wc = c_water[idx] & limit & ~air & ~boxmask((h, w), ov.get('nowater')); vb = boxmask((h, w), ov.get('view')) | winbox
    wide = dilate(wc, 2)
    lab, cs = comps(wide, 1); okw = np.zeros(lab.max() + 1, dtype=bool); touch = dilate(air, 3)
    tcount = np.bincount(lab[touch & wide].ravel(), minlength=lab.max() + 1)
    for c in cs:
        i = c['id']
        if tcount[i] >= 6 and c['n'] >= 60: okw[i] = True
        elif indoor and c['n'] >= 60 and vb[c['y0']:c['y1'] + 1, c['x0']:c['x1'] + 1].any() and (vb & (lab == i)).sum() >= 0.6 * c['n']: okw[i] = True
        elif not indoor and c['n'] >= 6000 and (c['x1'] - c['x0']) >= 200: okw[i] = True
        elif not indoor and c['n'] >= 300 and (c['x1'] - c['x0']) >= 50 and (c['x1'] - c['x0']) >= 2.5 * (c['y1'] - c['y0']): okw[i] = True   # Meeresstreifen hinter Hügeln/Geländer
    water = wc & okw[lab]
    A.update(sky=sky, cloud=cloud, water=water, indoor=indoor)
    # Blick nach draußen (innen): alles, was von Himmel/Wasser umschlossen ist, plus Kästen aus der Tabelle
    out = air | water
    view = np.ones((h, w), dtype=bool)
    if indoor:
        view = erode(fill_holes(dilate(out, 4)), 4) | out
        c_green = (H >= 60) & (H <= 170) & (S >= 0.22)        # Bäume/Hügel vor dem Fenster
        vbm = vb & (out | c_green[idx])
        view |= erode(dilate(vbm, 2), 2) & vb
    A['view'] = view; A['winbox'] = winbox
    # Selbstleuchtendes: Neon (Hologramme, Bildschirme) und Feuer (Gelb+Orange+Rot beieinander)
    c_neon = (V >= 0.90) & (S >= 0.36) & (((H >= 165) & (H <= 192)) | ((H >= 275) & (H <= 335)))
    c_fire = (((H >= 8) & (H <= 58)) | (H >= 352)) & (S >= 0.55) & (V >= 0.86)
    keep = np.zeros((h, w), dtype=bool)
    if ov.get('nokeep') is not True:
        nm = c_neon[idx] & ~out
        lab, cs = comps(dilate(nm, 1), 12); okn = np.zeros(lab.max() + 1, dtype=bool)
        for c in cs: okn[c['id']] = True
        keep |= nm & okn[lab]
        fm = c_fire[idx] & ~out
        lab, cs = comps(fm, 30); okf = np.zeros(lab.max() + 1, dtype=bool)
        hot = (H >= 40) & (V >= 0.93); red = (H < 28) | (H >= 352)
        for c in cs:
            sub = idx[c['y0']:c['y1'] + 1, c['x0']:c['x1'] + 1][lab[c['y0']:c['y1'] + 1, c['x0']:c['x1'] + 1] == c['id']]
            a, b = hot[sub].mean(), red[sub].mean()
            if a >= 0.12 and b >= 0.12 and c['n'] <= 6000: okf[c['id']] = True
        keep |= fm & okf[lab]
        keep &= ~boxmask((h, w), ov.get('nokeep'))
    keep |= area(ov.get('keep')) & (V[idx] >= 0.5)
    keep |= area(ov.get('keepsat')) & (V[idx] >= 0.5) & (S[idx] >= 0.25) & ~out
    A['keep'] = keep
    # Fensterglas an Gebäuden (außen): dunkle blaugraue, annähernd rechteckige Flächen
    glass = np.zeros((h, w), dtype=bool)
    if not indoor and ov.get('nowindows') is not True:
        g = ov.get('glass') or (196, 236, 0.16, 0.80, 0.22, 0.72)
        c_glass = (H >= g[0]) & (H <= g[1]) & (S >= g[2]) & (S <= g[3]) & (V >= g[4]) & (V <= g[5])
        wallish = (V >= 0.5) & (S <= 0.5)
        gm = c_glass[idx] & ~out & ~keep & ~boxmask((h, w), ov.get('nowindows'))
        lab, cs = comps(gm, 18); okg = np.zeros(lab.max() + 1, dtype=bool)
        for c in cs:
            bw, bh = c['x1'] - c['x0'] + 1, c['y1'] - c['y0'] + 1
            if c['n'] > 2600 or bw > 90 or bh > 110 or bw < 3 or bh < 4: continue
            if c['n'] / (bw * bh) < 0.55: continue
            if bw / bh > 3.2 or bh / bw > 5: continue
            # Fenster sitzen in einer Wand (helle, wenig gesättigte Fläche ringsum), Gepäck und Kisten auf Holz/Boden nicht
            y0, y1, x0, x1 = max(0, c['y0'] - 3), c['y1'] + 4, max(0, c['x0'] - 3), c['x1'] + 4
            sub = lab[y0:y1, x0:x1] == c['id']; ring = dilate(sub, 3) & ~sub & ~gm[y0:y1, x0:x1]
            if not ring.any() or (wallish[idx[y0:y1, x0:x1]][ring] & ~out[y0:y1, x0:x1][ring]).mean() < 0.5: continue
            okg[c['id']] = True
        glass = gm & okg[lab]
    wb = boxmask((h, w), ov.get('windows'))
    forced = wb & (V[idx] >= 0.30) & ~out
    glass |= forced
    A['glass'] = glass; A['forced'] = forced
    # Lampen: aus der Tabelle; auf Wunsch (autolamps) auch kleine, sehr helle gelbe Flecken
    lights = []
    for L in ov.get('lights') or []:
        L = tuple(L) + (1.0, 0)[len(L) - 3:]
        lights.append({'x': L[0], 'y': L[1], 'r': L[2], 'k': L[3], 'core': L[4]})
    lampglass = np.zeros((h, w), dtype=bool)
    if ov.get('autolamps'):
        c_lamp = (H >= 36) & (H <= 58) & (S >= 0.30) & (S <= 0.85) & (V >= 0.94)
        lm = c_lamp[idx] & ~out & ~keep
        lab, cs = comps(lm, 6)
        for c in cs:
            bw, bh = c['x1'] - c['x0'] + 1, c['y1'] - c['y0'] + 1
            if c['n'] > 140 or max(bw, bh) > 16 or bw / bh > 2.5 or bh / bw > 3 or c['n'] / (bw * bh) < 0.45: continue
            lights.append({'x': (c['x0'] + c['x1']) // 2, 'y': (c['y0'] + c['y1']) // 2, 'r': 26, 'k': 0.8, 'core': 0, 'auto': True})
            lampglass |= lab == c['id']
    for L in lights:
        if L['core']:
            yy, xx = np.ogrid[:h, :w]
            lampglass |= ((xx - L['x']) ** 2 + (yy - L['y']) ** 2 <= L['core'] ** 2) & (V[idx] >= 0.62) & ~out
    A.update(lights=lights, lampglass=lampglass)
    # gemalte Sonnenflecken: im Kasten die hellen Bodenfarben (Otsu-Schwelle über die Helligkeit) von den Schattenfarben trennen
    # und nach Rang auf diese abbilden — so bleibt die Maserung, der Fleck verschwindet
    idxn = idx.copy(); sun = np.zeros((h, w), dtype=bool); Y = lum(cols)
    for x0, y0, x1, y1 in ov.get('sunpatch') or []:
        sub = idx[y0:y1 + 1, x0:x1 + 1]; okc = (S >= 0.45) & (H >= 8) & (H <= 48)
        cnt = np.bincount(sub.ravel(), minlength=len(cols)).astype(np.float64) * okc
        ids = np.nonzero(cnt)[0]
        if len(ids) < 4: continue
        ids = ids[np.argsort(Y[ids])]; wts = cnt[ids]; ys = Y[ids]; best = (-1, 1)
        for k in range(1, len(ids)):
            w0, w1 = wts[:k].sum(), wts[k:].sum(); m0, m1 = (wts[:k] * ys[:k]).sum() / w0, (wts[k:] * ys[k:]).sum() / w1
            v = w0 * w1 * (m0 - m1) ** 2
            if v > best[0]: best = (v, k)
        k = best[1]
        # Farben, die auch rings um den Kasten häufig sind, gehören zum normalen Boden, nicht zum Fleck
        rb = np.zeros((h, w), dtype=bool); rb[max(0, y0 - 14):y1 + 15, max(0, x0 - 14):x1 + 15] = True; rb[y0:y1 + 1, x0:x1 + 1] = False
        rc = np.bincount(idx[rb], minlength=len(cols)).astype(np.float64) / max(1, rb.sum()); bc = cnt / sub.size
        hi_m = np.zeros(len(ids), dtype=bool); hi_m[k:] = True; hi_m &= rc[ids] < 0.35 * bc[ids]
        if not hi_m.any() or hi_m.all(): continue
        lo, hi = ids[~hi_m], ids[hi_m]; ws = np.concatenate((wts[~hi_m], wts[hi_m])); ys = np.concatenate((ys[~hi_m], ys[hi_m])); wts = ws; k = len(lo)
        # jede helle Farbe auf die Schattenfarbe, die ihr nach Abdunkeln (Verhältnis der mittleren Helligkeiten) am nächsten liegt
        ratio = (wts[:k] * ys[:k]).sum() / wts[:k].sum() / ((wts[k:] * ys[k:]).sum() / wts[k:].sum())
        mp = np.arange(len(cols))
        for c in hi: mp[c] = lo[((cols[lo] - cols[c] * ratio) ** 2).sum(1).argmin()]
        ishi = np.zeros(len(cols), dtype=bool); ishi[hi] = True
        sun[y0:y1 + 1, x0:x1 + 1] |= ishi[sub]
        idxn[y0:y1 + 1, x0:x1 + 1] = mp[sub]
    A.update(idx_night=idxn, sun=sun)
    return A

def render(name, A, ov, when):
    idx, cols, V = (A['idx_night'] if when == 'night' else A['idx']), A['cols'], A['V']
    h, w = idx.shape; indoor = A['indoor']
    sky, cloud, water, view, keep, glass, lampglass = (A[k] for k in ('sky', 'cloud', 'water', 'view', 'keep', 'glass', 'lampglass'))
    sun = ov.get('sun')
    if sun and when == 'night':
        circ = (np.arange(w)[None, :] - sun[0]) ** 2 + (np.arange(h)[:, None] - sun[1]) ** 2 <= sun[2] ** 2
        sky = sky | (cloud & circ); cloud = cloud & ~circ
    air = sky | cloud; outm = air | water
    by = (B4[np.arange(h)[:, None] % 4, np.arange(w)[None, :] % 4] + 0.5) / 16
    rng = random.Random(zlib.crc32((name + when).encode()))
    # ── Lichtfeld (0–1) ──
    Lf = np.zeros((h, w), dtype=np.float32)
    yy, xx = np.mgrid[:h, :w].astype(np.float32)
    def spot(x, y, r, k=1.0, sy=1.0):
        d = np.sqrt((xx - x) ** 2 + ((yy - y) / sy) ** 2)
        return np.clip(1 - d / r, 0, 1) ** 0.85 * k
    lit_glass = np.zeros((h, w), dtype=bool)
    if not indoor:
        # welche Fenster brennen: nachts fast alle, abends etwa zwei Drittel (fest je Bild)
        lab, cs = comps(dilate(glass, 1), 1)
        on = np.zeros(lab.max() + 1, dtype=bool)
        for c in cs: on[c['id']] = rng.random() < (0.88 if when == 'night' else 0.68)
        lit_glass = (glass & on[lab]) | A['forced']
        if lit_glass.any():
            d = dist(lit_glass, 14)
            Lf = np.maximum(Lf, np.clip(1 - d / 14, 0, 1) * (0.62 if when == 'night' else 0.45))
    for L in A['lights']:
        k = L['k'] * (1.0 if when == 'night' else 0.6)
        r = L['r'] * (1.0 if when == 'night' else 0.8)
        Lf = np.maximum(Lf, spot(L['x'], L['y'], r, k))
    if keep.any():
        d = dist(keep, 22)
        Lf = np.maximum(Lf, np.clip(1 - d / 22, 0, 1) * (0.75 if when == 'night' else 0.5))
    amb = 0
    if indoor:
        if when == 'night':
            amb = ov.get('ambient', 1)
            if not A['lights'] and not ov.get('nolight'): Lf = np.maximum(Lf, spot(w / 2, h * 0.18, w * 0.62, 1.0, 0.8))   # ohne Angabe: Deckenlicht in der Mitte
        else:
            if (view & outm).any():
                d = dist(view, 40)
                Lf = np.maximum(Lf, np.clip(1 - d / 40, 0, 1) * 0.6)
            pm = polymask((h, w), ov.get('patches')) | A['sun']
            if pm.any():
                d = dist(pm, 6); Lf = np.maximum(Lf, np.clip(1 - d / 6, 0, 1))
    else:
        amb = ov.get('ambient', 0) if when == 'night' else 0
    level = np.clip(band(Lf * 3, by), amb, 3)
    # ── Farbe je Stufe ──
    G_room = (grade(cols, when, indoor, ov.get('cool')) * 255).round()
    G_out = (grade(cols, when, False, ov.get('cool') and not indoor) * 255).round()
    out = np.zeros((h, w, 3), dtype=np.float32)
    if indoor:
        out[:] = G_room[level, idx]
        vo = view & ~outm
        out[vo] = G_out[0][idx[vo]]
        wbx = A['winbox'] & ~outm & ~keep
        out[wbx] = G_out[0][idx[wbx]]
        om = boxmask((h, w), ov.get('outside'))
        out[om] = G_out[level, idx][om]
    else:
        out[:] = G_out[level, idx]
    k = ov.get('strength', 1.0)
    if k < 1: out = cols[idx] * 255 * (1 - k) + out * k
    # ── Himmel ──
    HREF = 240.0
    if air.any():
        if indoor:
            lab, cs = comps(dilate(outm, 8), 1); yh = np.zeros((h, w), dtype=np.float32)
            for c in cs:
                reg = (lab == c['id']) & air
                if reg.any(): yh[lab == c['id']] = np.nonzero(reg.any(axis=1))[0].max()
        else:
            rows = np.nonzero(air.sum(axis=1) >= 8)[0]
            yh = np.full((h, w), float(rows.max() if len(rows) else h // 2), dtype=np.float32)
        top = np.nonzero(air.any(axis=1))[0].min()
        t = np.clip(1 - (yh - yy) / np.clip(yh - top, 150, HREF), 0, 1)
        n = len(SKY[when]); si = np.clip(band(t * (n - 1), by), 0, n - 1)
        skycol = np.array(SKY[when])[si] * 255
        glowlvl = level if not indoor else np.zeros_like(level)
        warm = hexc('f2a04a') * 255
        skyc = skycol * (1 - 0.16 * glowlvl[..., None]) + warm * (0.16 * glowlvl[..., None])
        out[sky] = skyc[sky]
        # Wolken: Helligkeitsrang der Wolkenfarbe → Wolkenrampe, leicht zum Himmelsband hin gezogen
        cl_cols = np.unique(idx[cloud]) if cloud.any() else np.array([], dtype=int)
        if len(cl_cols):
            ly = lum(cols[cl_cols]); lo, hi = ly.min(), ly.max()
            rank = np.zeros(len(cols), dtype=np.float32); rank[cl_cols] = (ly - lo) / max(1e-6, hi - lo)
            cr = ramp(CLOUD[when], rank[idx]) * 255
            mixk = 0.28 if when == 'dusk' else 0.18
            cc = cr * (1 - mixk) + skycol * mixk
            out[cloud] = cc[cloud]
        if when == 'night':
            ys, xs = np.nonzero(sky & (level == 0))
            if len(ys):
                # Mond
                moon = ov.get('moon', (sun[0], sun[1]) if sun else None); mr = 8
                if moon is None and (not indoor or sky.sum() > 9000):
                    best = None; pure = sky.astype(np.float32); both = air.astype(np.float32)
                    ii_p = np.pad(pure.cumsum(0).cumsum(1), ((1, 0), (1, 0))); ii_b = np.pad(both.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
                    R = mr + 5
                    def boxsum(ii, x, y): return ii[y + R + 1, x + R + 1] - ii[y - R, x + R + 1] - ii[y + R + 1, x - R] + ii[y - R, x - R]
                    for y in range(R + 2, h - R - 2, 3):
                        for x in range(R + 2, w - R - 2, 3):
                            a = (2 * R + 1) ** 2
                            if boxsum(ii_b, x, y) < a * 0.98 or boxsum(ii_p, x, y) < a * 0.72: continue
                            tt = t[y, x]
                            sc = -abs(tt - 0.42) * 2 - abs(abs(x / w - 0.5) - 0.3) * 1.5 + (0.15 if x > w / 2 else 0)
                            if best is None or sc > best[0]: best = (sc, x, y)
                    moon = (best[1], best[2]) if best else False
                if moon:
                    mx, my = moon; dm = np.sqrt((xx - mx) ** 2 + (yy - my) ** 2)
                    halo = (dm <= mr + 5) & (dm > mr) & sky & (by < np.clip(1 - (dm - mr) / 5, 0, 1) * 0.75)
                    out[halo] = MOON[2] * 255
                    disc = (dm <= mr) & sky
                    out[disc] = MOON[0] * 255
                    shade = disc & (np.sqrt((xx - mx - 3) ** 2 + (yy - my + 2) ** 2) > mr - 1)
                    out[shade] = MOON[1] * 255
                    for cx, cy in ((-3, -2), (1, 3), (-2, 3)):
                        cr2 = disc & (np.abs(xx - mx - cx) + np.abs(yy - my - cy) <= 1)
                        out[cr2] = MOON[1] * 255
                    moonzone = dm <= mr + 7
                else: moonzone = np.zeros((h, w), dtype=bool)
                nst = max(4, len(ys) // 230)
                for _ in range(nst):
                    k = rng.randrange(len(ys)); y, x = int(ys[k]), int(xs[k])
                    if moonzone[y, x] or rng.random() < t[y, x] ** 3: continue
                    q = rng.random(); col = STAR[0] if q < 0.22 else STAR[1] if q < 0.5 else STAR[2] if q < 0.8 else STAR[3]
                    out[y, x] = col * 255
                    if q < 0.05:
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            y2, x2 = y + dy, x + dx
                            if 0 <= y2 < h and 0 <= x2 < w and sky[y2, x2]: out[y2, x2] = STAR[2] * 255
    # ── Wasser: Helligkeitsrang → Rampe im Himmelston ──
    if water.any():
        wcols = np.unique(idx[water]); ly = lum(cols[wcols]); lo, hi = ly.min(), ly.max()
        cnt = np.bincount(idx[water], minlength=len(cols))[wcols].astype(np.float64)
        # Rang nach Flächenanteil (die häufigen Mitteltöne spreizen), Glanzlichter bleiben oben
        order = np.argsort(ly); cum = np.cumsum(cnt[order]) / cnt.sum()
        rk = np.zeros(len(wcols)); rk[order] = cum - cnt[order] / cnt.sum() / 2
        lin = (ly - lo) / max(1e-6, hi - lo)
        rank = np.zeros(len(cols), dtype=np.float32); rank[wcols] = 0.5 * rk + 0.5 * lin
        scale = 0.80 if when == 'night' else 0.92
        out[water] = (ramp(WATER[when], rank[idx] * scale) * 255)[water]
    # ── Selbstleuchtendes, Fensterglas, Lampenglas ──
    if keep.any():
        kc = cols[idx] * 255
        if when == 'dusk' and not indoor: kc = kc * np.array([1.0, 0.95, 0.92])
        out[keep] = kc[keep]
    for m in (lit_glass, lampglass):
        if m.any():
            gcols = np.unique(idx[m]); ly = lum(cols[gcols]); lo, hi = ly.min(), ly.max()
            rank = np.zeros(len(cols), dtype=np.float32); rank[gcols] = (ly - lo) / max(1e-6, hi - lo) if hi - lo > 1e-6 else 0.6
            base = 0.30 if m is lit_glass else 0.55
            if when == 'dusk': base -= 0.08
            out[m] = (ramp(GLOW, base + (1 - base) * rank[idx]) * 255)[m]
    return np.clip(out.round(), 0, 255).astype(np.uint8)

def to_palette(rgb, maxcol=MAXCOL):
    """Paletten-PNG mit höchstens maxcol Farben: seltene Farben fallen auf die nächste häufigere (kein Dither)."""
    h, w = rgb.shape[:2]
    flat = rgb.reshape(-1, 3).astype(np.int32); key = (flat[:, 0] << 16) | (flat[:, 1] << 8) | flat[:, 2]
    uq, inv, cnt = np.unique(key, return_inverse=True, return_counts=True)
    cols = np.stack([(uq >> 16) & 255, (uq >> 8) & 255, uq & 255], axis=1).astype(np.float32)
    alive = np.ones(len(uq), dtype=bool); target = np.arange(len(uq)); cnt = cnt.astype(np.float64)
    wgt = np.array([0.30, 0.59, 0.11], dtype=np.float32)
    while alive.sum() > maxcol:
        live = np.nonzero(alive)[0]
        # billigste Verschmelzung: Farbe mit kleinstem (Fläche × Abstand zur nächsten)
        C = cols[live]; d = (((C[:, None, :] - C[None, :, :]) ** 2) * wgt).sum(-1); np.fill_diagonal(d, 1e12)
        nn = d.argmin(1); cost = d[np.arange(len(live)), nn] * np.minimum(cnt[live], cnt[live][nn])
        drop = max(1, min(8, int(alive.sum() - maxcol)))
        for a in np.argsort(cost)[:drop]:
            i, j = live[a], live[nn[a]]
            if not alive[i] or not alive[j]: continue
            if cnt[i] > cnt[j]: i, j = j, i
            alive[i] = False; target[i] = j; cnt[j] += cnt[i]
    def res(i):
        while target[i] != i: i = target[i]
        return i
    final = np.array([res(i) for i in range(len(uq))]); live = np.nonzero(alive)[0]
    pos = np.zeros(len(uq), dtype=np.int32); pos[live] = np.arange(len(live))
    im = Image.fromarray(pos[final][inv].reshape(h, w).astype(np.uint8), 'P')
    pal = cols[live].astype(np.uint8).ravel().tolist(); im.putpalette(pal + [0] * (768 - len(pal)))
    return im, len(live)

def is_ours(path):
    try: return MARK in (Image.open(path).info or {}).get('Software', '')
    except Exception: return False

def debug_image(A):
    rgb = (A['cols'][A['idx']] * 255 * 0.45 + 40).astype(np.uint8)
    for k, c in (('view', None), ('sky', (60, 120, 255)), ('cloud', (255, 255, 255)), ('water', (0, 220, 220)), ('glass', (255, 230, 0)), ('keep', (255, 0, 0)), ('lampglass', (255, 140, 0))):
        if c is not None: rgb[A[k]] = c
    if A['indoor']:
        v = A['view'] & ~(A['sky'] | A['cloud'] | A['water']); rgb[v] = (rgb[v] * 0.5 + np.array([0, 90, 0])).astype(np.uint8)
    for L in A['lights']:
        x, y = int(L['x']), int(L['y']); rgb[max(0, y - 3):y + 4, x:x + 1] = (255, 0, 255); rgb[y:y + 1, max(0, x - 3):x + 4] = (255, 0, 255)
    return Image.fromarray(rgb)

def sources(d):
    names = sorted(f[:-4] for f in os.listdir(d) if f.endswith('.png'))
    have = set(names); out = []
    for n in names:
        base = next((n[:-len(t) - 1] for t in TIMES if n.endswith('_' + t)), None)
        if base and base in have: continue      # Zeit-Fassung eines vorhandenen Bildes
        out.append(n)
    return out

def main():
    args = sys.argv[1:]; opt = {}
    for k in ('--dir', '--out', '--debug'):
        if k in args: i = args.index(k); opt[k] = args[i + 1]; del args[i:i + 2]
    force = '--force' in args; args = [a for a in args if a != '--force']
    here = os.path.dirname(os.path.abspath(__file__))
    src = opt.get('--dir') or os.path.join(here, '..', '..', 'public', 'academy', 'assets', 'bg')
    dst = opt.get('--out') or src; os.makedirs(dst, exist_ok=True)
    if opt.get('--debug'): os.makedirs(opt['--debug'], exist_ok=True)
    for name in sources(src):
        if args and name not in args: continue
        ov = OVERRIDES.get(name, {})
        if ov.get('skip'): print(name, 'ausgelassen (Tabelle)'); continue
        same = TIMES if ov.get('same') is True else tuple(ov.get('same') or ())
        for when in same:      # diese Stunde zeigt das Bild selbst: eine frühere eigene Fassung entfernen
            p = os.path.join(dst, name + '_' + when + '.png')
            if os.path.exists(p) and is_ours(p): os.remove(p)
        if len(same) == len(TIMES): print('%-22s unverändert zu jeder Stunde (same)' % name); continue
        rgb = np.array(Image.open(os.path.join(src, name + '.png')).convert('RGB'))
        A = analyse(name, rgb, ov)
        if opt.get('--debug'): debug_image(A).save(os.path.join(opt['--debug'], name + '_mask.png'))
        info = []
        for when in TIMES:
            if when in same: info.append(when + ': wie das Bild'); continue
            p = os.path.join(dst, name + '_' + when + '.png')
            if os.path.exists(p) and not is_ours(p) and not force: info.append(when + ': von Hand, bleibt'); continue
            im, n = to_palette(render(name, A, ov, when))
            meta = PngImagePlugin.PngInfo(); meta.add_text('Software', MARK)
            im.save(p, optimize=True, pnginfo=meta)
            info.append('%s: %d Farben, %d kB' % (when, n, os.path.getsize(p) // 1024))
        print('%-22s %s (oben %2d%%)  Himmel %2d%%  Wasser %2d%%  Glas %d  Lampen %d  leuchtend %d   %s' % (name, 'innen' if A['indoor'] else 'außen', 100 * A['topsky'],
              100 * (A['sky'] | A['cloud']).mean(), 100 * A['water'].mean(), A['glass'].sum(), len(A['lights']), A['keep'].sum(), ' · '.join(info)))

    # Zuordnung „Stunde zeigt das Bild selbst“ für das Verzeichnis (bg-index.js), immer aus der ganzen Tabelle
    if not opt.get('--out'):
        import json
        alle = set(sources(src)); m = {}
        for n in sorted(OVERRIDES):
            sm = OVERRIDES[n].get('same')
            if n in alle and sm and not OVERRIDES[n].get('skip'):
                m[n] = [t for t in TIMES if sm is True or t in sm]
        jp = os.path.join(here, '..', 'data', 'bg-time.json')
        txt = json.dumps({'_': 'Erzeugt von tools/bg-time.py (Tabelle OVERRIDES, Option same): Stunden, in denen das Bild unverändert gilt.', 'same': m}, indent=1) + '\n'
        if not os.path.exists(jp) or open(jp, encoding='utf-8').read() != txt: open(jp, 'w', encoding='utf-8').write(txt)

if __name__ == '__main__': main()
