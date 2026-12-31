# -*- coding: utf-8 -*-
"""MOE Wars: „3D zu Pixel“ – Figuren aus einem kleinen Volumenmodell in acht Richtungen rendern (wie vorgerenderte Figuren in
Donkey Kong Country oder Dead Cells). Wird von figuren.py für die Ansichten benutzt, die es als Originalpose nicht gibt.

VERFAHREN
* Modell: Abstandsfelder aus Kugeln und Kapseln (Kopf, Schnauze, Ohren, Rumpf, Beine, Schwanz), vermessen am Originalsprite der Karte:
  1 Einheit = 1 Pixel, Ursprung = Mitte des Sprites. Modellraum: x nach vorn, y nach oben, z zur rechten Seite des Tiers.
* Kamera: orthografisch, 20° Aufsicht; das Tier fliegt in der Bodenebene in Richtung d·45° (0 = Bildrechts, 2 = zum Betrachter).
* Gerendert wird direkt in der Zielauflösung: je Pixel 4×4 Strahlen, dann Mehrheitsentscheid über Teil und Farbstufe (kein Verkleinern,
  keine Mischfarben). Schattierung nur in den Farbstufen des Originals, Licht von oben links.
* Flügel sind ebene Platten an der Schulter mit einer Form in der Plattenebene (Federfächer); sie schlagen um die
  Längsachse. Weil ein waagerechter Flügel von vorn und hinten nur ein Strich wäre, wird die Platte je Richtung der Kamera zugeneigt
  (`anstellungen`) – wie man es beim Zeichnen auch täte.
* 1-px-Kontur in den Konturfarben des Originals, Innenlinien an Tiefensprüngen zwischen verschiedenen Körperteilen, Gesicht als feste
  Mini-Stempel aus Originalpixeln an der projizierten Stelle, danach Pixel-Hygiene (Einzelpixel, Zacken, Löcher, Farbkrümel).

MASSSÄTZE der Tiere stehen unten (`hund`, `hase`): Körperfeld, Farbstufen, Flügel, Gesicht.
"""
import math

import numpy as np

SS = 4                                                   # Strahlen je Pixelkante
AUFSICHT = math.radians(20)
LICHT = np.array([-.55, .72, .42]) / np.linalg.norm([-.55, .72, .42])     # Welt: x rechts, y oben, z zum Betrachter
WEIT = 40.0


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ── Abstandsfelder ────────────────────────────────────────────────────
def kugel(p, m, r, breit=(1, 1, 1)):
    """Kugel; `breit` < 1 streckt sie entlang der Achse (Abstand bleibt eine sichere Unterschätzung)."""
    return np.linalg.norm((p - np.array(m, float)) * np.array(breit, float), axis=-1) - r


def kapsel(p, a, b, ra, rb=None):
    a, b = np.array(a, float), np.array(b, float)
    pa, ba = p - a, b - a
    h = np.clip((pa @ ba) / (ba @ ba), 0, 1)
    d = np.linalg.norm(pa - h[..., None] * ba, axis=-1)
    return d - (ra if rb is None else ra + (rb - ra) * h)


def paar(p, a, b, ra, rb=None):
    """Dieselbe Kapsel links und rechts (z gespiegelt)."""
    s = np.array([1, 1, -1.0])
    return np.minimum(kapsel(p, a, b, ra, rb), kapsel(p, np.array(a) * s, np.array(b) * s, ra, rb))


def kette(p, punkte, r):
    d = np.full(p.shape[:-1], 1e9)
    for a, b in zip(punkte, punkte[1:]):
        d = np.minimum(d, kapsel(p, a, b, r))
    return d


def weich(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def gieren(punkte, um, grad):
    """Punkte um die senkrechte Achse durch `um` drehen (z. B. den Ringelschwanz der Kamera zudrehen)."""
    w = math.radians(grad)
    aus = []
    for x, y, z in punkte:
        dx, dz = x - um[0], z - um[2]
        aus.append((um[0] + dx * math.cos(w) - dz * math.sin(w), y, um[2] + dx * math.sin(w) + dz * math.cos(w)))
    return aus


# ── Kamera und Strahlen ───────────────────────────────────────────────
def kamera(richtung):
    w = richtung * math.pi / 4
    M = np.array([[math.cos(w), 0, math.sin(w)], [0, 1, 0], [-math.sin(w), 0, math.cos(w)]])     # Welt → Modell (Zeilen: vorn, oben, rechts)
    e = AUFSICHT
    return M, np.array([1.0, 0, 0]), np.array([0, math.cos(e), -math.sin(e)]), np.array([0, math.sin(e), math.cos(e)])


def raster(gr):
    n = gr * SS
    k = (np.arange(n) + .5) / SS - gr / 2
    return np.meshgrid(k, -k)


def strahlen(feld, gr, M, X, U, N):
    """Kugelverfolgung aller Strahlen. feld(p_modell) → Abstand. Liefert Tiefe (nan = nichts) und die Trefferpunkte im Modellraum."""
    sx, sy = raster(gr)
    o = sx[..., None] * X + sy[..., None] * U + WEIT * N
    t = np.zeros(sx.shape)
    aktiv = np.ones(sx.shape, bool)
    treffer = np.zeros(sx.shape, bool)
    for _ in range(72):
        if not aktiv.any():
            break
        d = feld((o[aktiv] - t[aktiv][:, None] * N) @ M.T)
        ta = t[aktiv] + np.maximum(d, .02)
        hit = d < .03
        iy, ix = np.nonzero(aktiv)
        treffer[iy[hit], ix[hit]] = True
        t[aktiv] = np.where(hit, t[aktiv], ta)
        aktiv[iy, ix] = ~hit & (ta < 2 * WEIT)
    return np.where(treffer, WEIT - t, np.nan), (o - t[..., None] * N) @ M.T


def normale(feld, p, M):
    e = .08
    g = np.stack([feld(p + np.array(v) * e) - feld(p - np.array(v) * e) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], -1)
    g /= np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9
    return g @ M                                         # Modell → Welt


def proben_koerper(tier, richtung):
    """→ (Tiefe, Teil, Farbe, Zone) je Strahl. Farbe ist ein Index in tier['farben']."""
    M, X, U, N = kamera(richtung)
    feld = lambda q: tier['feld'](q, richtung)[0]
    tiefe, p = strahlen(feld, tier['gr'], M, X, U, N)
    ok = ~np.isnan(tiefe)
    teil = np.full(tiefe.shape, -1)
    farbe = np.zeros(tiefe.shape, int)
    _, teil[ok] = tier['feld'](p[ok], richtung)
    licht = normale(feld, p[ok], M) @ LICHT + np.array(tier['hell'])[teil[ok]]
    s = tier['stufen']
    stufe = np.where(licht > s[0], 0, np.where(licht > s[1], 1, np.where(licht > s[2], 2, 3)))
    farbe[ok] = np.array(tier['rampe'])[teil[ok], stufe]
    return tiefe, teil, farbe, np.full(tiefe.shape, -9)


# ── Flügel: ebene Platte, Form in der Plattenebene (a = nach außen, b = nach hinten) ─────────────────
def federn(liste, radius, arm=6.0):
    """Form „Federfächer“. liste: (Ansatz a, b, Winkel gegen „außen“ nach hinten in Grad, Länge) je Feder.
    → fn(a, b) → (innen, Zone = Feder oder −1 für den Arm, Lage quer 0…1, Lage längs 0…1)"""
    def form(a, b):
        best = np.full(a.shape, 1e9)
        nr = np.zeros(a.shape, int)
        quer = np.zeros(a.shape)
        laengs = np.zeros(a.shape)
        for i, (a0, b0, g, lang) in enumerate(liste):
            w = math.radians(g)
            da, db = math.cos(w), math.sin(w)
            t = np.clip(((a - a0) * da + (b - b0) * db) / lang, 0, 1)
            r = radius * (1 - .45 * np.clip((t - .75) / .25, 0, 1))       # die Spitze läuft zu
            q = np.hypot(a - a0 - t * lang * da, b - b0 - t * lang * db)
            nah = q - r < best - 1e-9
            best = np.where(nah, q - r, best)
            nr = np.where(nah, i, nr)
            quer = np.where(nah, q / radius, quer)
            laengs = np.where(nah, t, laengs)
        k = np.clip(a, 0, arm)
        d_arm = np.hypot(a - k, b + k / arm) - radius * .85                # Arm von der Schulter zum Handgelenk
        nah = d_arm < best
        return np.where(nah, d_arm, best) < 0, np.where(nah, -1, nr), quer, laengs
    return form


def schlagwinkel(tier, richtung, phase):
    mitte, ausschlag = tier['fluegel']['schlag'][richtung]
    return mitte + ausschlag * tier['fluegel']['kurve'][phase]


def achsen(tier, seite, richtung, phase, neigung):
    """Achsen der Platte im Modellraum: u nach außen, c nach hinten (um die Anstellung abfallend), n = Oberseite."""
    w = -seite * math.radians(schlagwinkel(tier, richtung, phase))
    R = np.array([[1, 0, 0], [0, math.cos(w), -math.sin(w)], [0, math.sin(w), math.cos(w)]])
    t = math.radians(neigung)
    return R @ np.array([0, 0, float(seite)]), R @ np.array([-math.cos(t), -math.sin(t), 0]), R @ np.array([-math.sin(t), math.cos(t), 0])


def anstellungen(tier):
    """Anstellung der Platte je Richtung, Seite und Phase (Grad, + = Hinterkante tiefer): die, bei der die Oberseite am besten zu
    sehen ist – der Flügel verwindet sich im Schlag, statt je auf der Kante zu stehen."""
    aus = {}
    for r in range(8):
        M, _, _, N = kamera(r)
        for seite in (-1, 1):
            for p in range(8):
                aus[r, seite, p] = max(range(-40, 41, 5), key=lambda t: (round(achsen(tier, seite, r, p, t)[2] @ (M @ N), 3), -abs(t)))
    return aus


def proben_platte(tier, S, u, c, n, X, U, N, teil):
    """Strahlen gegen eine ebene Platte (Weltkoordinaten): Aufpunkt S, Achsen u/c, Normale n. → (Tiefe, Teil, Farbe, Zone)"""
    sx, sy = raster(tier['gr'])
    fl = tier['fluegel']
    k = N @ n
    leerb = np.full(sx.shape, np.nan), np.full(sx.shape, -1), np.zeros(sx.shape, int), np.full(sx.shape, -9)
    if abs(k) < .1:                                      # auf der Kante: nicht zu sehen
        return leerb
    o = sx[..., None] * X + sy[..., None] * U + WEIT * N - S
    t = (o @ n) / k
    q = o - t[..., None] * N
    innen, zone, quer, laengs = fl['form'](q @ u, q @ c)
    farbe = fl['ton'](zone, quer, laengs, k > 0)
    return np.where(innen, WEIT - t, np.nan), np.where(innen, teil, -1), farbe, np.where(innen, zone, -9)


def proben_fluegel(tier, richtung, phase, seite):
    M, X, U, N = kamera(richtung)
    fl = tier['fluegel']
    u, c, n = achsen(tier, seite, richtung, phase, tier['neigung'][richtung, seite, phase])
    S = np.array([fl['schulter'][0], fl['schulter'][1], seite * fl['schulter'][2]]) @ M
    return proben_platte(tier, S, u @ M, c @ M, n @ M, X, U, N, tier['teil_fl'] + (seite > 0))


# ── Proben → Pixel ────────────────────────────────────────────────────
def zu_pixeln(gr, schichten):
    """Schichten (Tiefe, Teil, Farbe, Zone) je Strahl nach Tiefe mischen, dann Mehrheitsentscheid je Pixel."""
    tiefe, teil, farbe, zone = [a.copy() for a in schichten[0]]
    for t2, teil2, farbe2, zone2 in schichten[1:]:
        vorn = ~np.isnan(t2) & (np.isnan(tiefe) | (t2 > tiefe))
        tiefe[vorn], teil[vorn], farbe[vorn], zone[vorn] = t2[vorn], teil2[vorn], farbe2[vorn], zone2[vorn]
    block = lambda a: a.reshape(gr, SS, gr, SS).transpose(0, 2, 1, 3).reshape(gr, gr, SS * SS)
    bt, bf, bz, btief = block(teil), block(farbe), block(zone), block(np.nan_to_num(tiefe, nan=-99))
    pt, pf, pz, ptief = np.full((gr, gr), -1), np.zeros((gr, gr), int), np.full((gr, gr), -9), np.full((gr, gr), -99.0)
    for y, x in zip(*np.nonzero((bt >= 0).sum(-1) >= SS * SS // 2)):
        v = bt[y, x]
        pt[y, x] = np.bincount(v[v >= 0]).argmax()
        m = v == pt[y, x]
        pf[y, x] = np.bincount(bf[y, x][m]).argmax()
        pz[y, x] = np.bincount(bz[y, x][m] + 9).argmax() - 9
        ptief[y, x] = btief[y, x][m].max()
    return pt, pf, ptief, pz


def hygiene_form(pt):
    """Einzelpixel und 1-px-Zacken weg, 1-px-Löcher zu."""
    pt = pt.copy()
    for _ in range(2):
        m = pt >= 0
        p = np.pad(m, 1)
        n4 = p[:-2, 1:-1].astype(int) + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]
        pt[m & (n4 <= 1)] = -1
        for y, x in zip(*np.nonzero(~m & (n4 == 4))):
            pt[y, x] = pt[y, x - 1]
    return pt


def hygiene_farbe(pf, pt):
    """Farbkrümel: ein Pixel, dessen Farbe bei keinem Nachbarn desselben Teils vorkommt, nimmt die häufigste Nachbarfarbe."""
    o = pf.copy()
    gr = pt.shape[0]
    for y, x in zip(*np.nonzero(pt >= 0)):
        nb = [pf[y + dy, x + dx] for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1))
              if 0 <= y + dy < gr and 0 <= x + dx < gr and pt[y + dy, x + dx] == pt[y, x]]
        if len(nb) >= 2 and pf[y, x] not in nb:
            o[y, x] = max(set(nb), key=nb.count)
    return o


def malen(tier, pt, pf, tief, zone):
    """Pixel färben, Kontur und Innenlinien setzen. → RGBA"""
    gr = pt.shape[0]
    pt = hygiene_form(pt)
    pf = hygiene_farbe(pf, pt)
    o = np.zeros((gr, gr, 4), np.uint8)
    fl = tier.get('fluegel')
    for y, x in zip(*np.nonzero(pt >= 0)):
        t = int(pt[y, x])
        c = tier['farben'][pf[y, x]]
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            yy, xx = y + dy, x + dx
            if not (0 <= yy < gr and 0 <= xx < gr) or pt[yy, xx] < 0:
                c = tier['kontur'][t]                    # Rand zur Leere
                break
            t2 = int(pt[yy, xx])
            if t2 != t and tief[y, x] > tief[yy, xx] + 1.3 and tier['gruppe'][t] != tier['gruppe'][t2]:
                c = tier['kontur'][t]                    # Innenlinie: das nähere Teil trägt sie
                break
            if t2 == t and t >= tier['teil_fl'] and zone[y, x] > zone[yy, xx] >= 0:
                c = fl['linie']                          # Trennlinie zwischen zwei Federn (die hintere trägt sie)
        o[y, x] = (*rgb(c), 255)
    return o, pt


def projiziere(tier, richtung, punkt):
    M, X, U, N = kamera(richtung)
    w = np.array(punkt, float) @ M
    return tier['gr'] / 2 + w @ X, tier['gr'] / 2 - w @ U


def stempel(bild, pt, muster, farben, x, y, spiegeln=False, nur=None):
    """Mini-Stempel aus Originalpixeln; „.“ = frei. Gesetzt wird nur auf Pixel der Teile `nur`."""
    if spiegeln:
        muster = [z[::-1] for z in muster]
    for j, z in enumerate(muster):
        for i, ch in enumerate(z):
            xx, yy = int(x) + i, int(y) + j
            if ch != '.' and (nur is None or pt[yy, xx] in nur):
                bild[yy, xx] = (*rgb(farben[ch]), 255)


def reihe(tier, richtung, fluegel=True):
    """Acht Schlagphasen einer Richtung als RGBA-Bilder (gr×gr, Körpermitte = Bildmitte)."""
    if 'neigung' not in tier and 'fluegel' in tier:
        tier['neigung'] = anstellungen(tier)
    kp = proben_koerper(tier, richtung)
    aus = []
    for p in range(8 if fluegel else 1):
        schichten = [kp] + ([proben_fluegel(tier, richtung, p, s) for s in (-1, 1)] if fluegel else [])
        o, pt = malen(tier, *zu_pixeln(tier['gr'], schichten))
        if tier.get('gesicht'):
            tier['gesicht'](tier, o, pt, richtung)
        aus.append(o)
    return aus


def fluegel_flach(tier, grad, vorn_links=True, fern=False):
    """Ein Flügel flach in der Bildebene (für Profilansichten mit Originalkörper): Schulter in der Bildmitte, der Flügel zeigt um `grad`
    über die Waagerechte nach hinten oben (+) bzw. unten (−), die Fahne liegt auf der Unterseite des Arms. vorn_links: das Tier blickt
    nach links. fern: Farben der abgewandten Seite (dunkler)."""
    _, X, U, N = kamera(0)
    w = math.radians(grad)
    s = 1.0 if vorn_links else -1.0
    u = s * math.cos(w) * X + math.sin(w) * U
    c = s * math.sin(w) * X - math.cos(w) * U
    n = N if not fern else -N
    o, _ = malen(tier, *zu_pixeln(tier['gr'], [proben_platte(tier, np.zeros(3), u, c, n, X, U, N, tier['teil_fl'])]))
    return o


# ══ MASSSÄTZE ═════════════════════════════════════════════════════════
def _ton_federn(basis, n_stufen=4):
    """Farbstufe einer Feder: Kiel in der Mitte heller (bei jeder zweiten Feder), Fahne dunkel, Spitze und Unterseite eine Stufe dunkler."""
    def ton(zone, quer, laengs, oben):
        t = np.where(quer < .34, np.where(zone % 2 == 0, 0, 1), 2)
        t = np.where(zone < 0, 1, t) + (laengs > .82) + (0 if oben else 1)
        return basis + np.clip(t, 0, n_stufen - 1)
    return ton


# ── Cute Dog ──────────────────────────────────────────────────────────
# Vermessen am Profil der Karte (21×21, Blick nach links; Modell-x = 10,5 − Sprite-x, Modell-y = 11 − Sprite-y).
H_KOPF, H_RUMPF, H_OHR, H_BEIN_V, H_BEIN_H, H_SCHWANZ, H_FL = range(7)
# Schwanz von hinten: der Kringel liegt in der Mittelebene und wäre nur ein Strich – er wird der Kamera zugedreht.
H_SCHWANZ_GIER = (0, 0, 0, 0, 0, -55, 80, 55)


def _hund_schwanz(richtung):
    pts = [(-5.6, .4, 0)]
    for g in range(-80, 191, 45):
        w = math.radians(g)
        r = 2.6 if g < 120 else 2.0                      # rollt sich oben nach vorn ein
        pts.append((-6.3 - r * math.cos(w), 3.9 + 2.7 * math.sin(w), 0))
    return gieren(pts, (-5.6, 0, 0), H_SCHWANZ_GIER[richtung])


def _hund_feld(p, richtung):
    kopf = weich(kugel(p, (5.4, 4.3, 0), 3.7, (1, 1, .74)), kapsel(p, (7.2, 3.1, 0), (8.7, 2.9, 0), 1.9), .8)       # Kopf 7,4 lang, 10 breit
    rumpf = weich(kapsel(p, (3.6, .8, 0), (3.2, -3.4, 0), 3.1), kapsel(p, (2.4, -2.3, 0), (-4.4, -2.2, 0), 3.1), 1.2)
    ohr = paar(p, (5.3, 6.9, 2.6), (6.3, 9.0, 3.3), 1.6, .9)
    bv = paar(p, (3.9, -5, 2.1), (3.9, -8.1, 2.1), 1.6)
    bh = paar(p, (-4.8, -4, 2.1), (-5.0, -8.1, 2.1), 1.6)
    sw = kette(p, _hund_schwanz(richtung), 1.7)
    fell = weich(kopf, rumpf, 1.0)
    teile = np.stack([np.where(kopf < rumpf, fell, 1e9), np.where(kopf < rumpf, 1e9, fell), ohr, bv, bh, sw])
    return teile.min(0), teile.argmin(0)


H_ST = {'i': '3a4557', 'j': 'ffffff', 'k': '15120b', 'l': 'd7739e', 'm': '660000', 'n': '7a0000', 'p': '3e0000'}


def _hund_gesicht(tier, bild, pt, r):
    """Auge, Nase, Maul, Wange des Originals. Schräg von vorn: nahes Auge wie im Profil, fernes schmal; von vorn zwei Augen."""
    K = (H_KOPF,)
    P = lambda punkt: projiziere(tier, r, punkt)
    if r in (1, 3):
        sp, z = r == 1, (1 if r == 1 else -1)            # z: die dem Betrachter zugewandte Seite
        ax, ay = P((7.6, 5.0, 2.7 * z))
        fx, fy = P((8.4, 5.0, -1.6 * z))
        nx, ny = P((10.3, 3.8, 0))
        mx, my = P((9.2, 1.7, 0))
        wx, wy = P((7.0, 2.4, 2.9 * z))
        stempel(bild, pt, ['ij.', 'kjk'], H_ST, ax - 1, ay - 1, sp, K)
        stempel(bild, pt, ['ij', 'kj'], H_ST, fx - 1, fy - 1, sp, K)
        stempel(bild, pt, ['kk', 'k.'], H_ST, nx - 1, ny - 1, sp, K)
        stempel(bild, pt, ['mn', 'pp'], H_ST, mx - 1, my, sp, K)
        stempel(bild, pt, ['l'], H_ST, wx, wy, sp, K)
    elif r == 2:
        for z in (-1, 1):
            ax, ay = P((8.4, 5.0, 2.0 * z))
            stempel(bild, pt, ['ij', 'kj'], H_ST, ax - (1 if z > 0 else 0), ay - 1, z < 0, K)
            wx, wy = P((8.0, 2.6, 3.0 * z))
            stempel(bild, pt, ['l'], H_ST, wx - (1 if z > 0 else 0), wy, False, K)
        nx, ny = P((10.5, 3.6, 0))
        stempel(bild, pt, ['kk'], H_ST, nx - 1, ny - 1, False, K)
        stempel(bild, pt, ['mn', 'pp'], H_ST, nx - 1, ny + 1, False, K)
    elif r in (5, 7):                                    # schräg von hinten: nur die Nasenspitze schaut vor
        nx, ny = P((10.3, 4.0, 0))
        stempel(bild, pt, ['k'], H_ST, nx - (0 if r == 5 else 1), ny - 1, False, K)


def hund():
    fell = ['eee6b4', 'cdc594', 'aca47b', '94835a']
    grau = ['6f6f6f', '555555', '373737', '232323']
    hell, dunkel = '665a3e', '413100'
    return {
        'gr': 64, 'feld': _hund_feld, 'farben': fell + grau,
        'rampe': [[0, 1, 2, 3]] * 6, 'hell': [.22, 0, .1, 0, 0, 0], 'stufen': (.56, .12, -.5),
        'kontur': [hell, dunkel, hell, hell, dunkel, dunkel, '000000', '000000'],
        'gruppe': [0, 0, 0, 1, 2, 3, 4, 5],              # zwischen Kopf, Rumpf und Ohr keine Innenlinien
        'teil_fl': H_FL, 'gesicht': _hund_gesicht,
        'fluegel': {
            'schulter': (.8, 1.5, 1.7),
            'form': federn([(6.0, -1.0, 2, 15), (5.6, -.4, 17, 16), (5.0, .2, 32, 15.5), (4.0, .8, 47, 14), (2.8, 1.2, 60, 12), (1.6, 1.4, 72, 10),
                            (.6, 1.4, 84, 8)], 1.9),
            'ton': _ton_federn(4), 'linie': '232323',
            'kurve': (1, .72, .1, -.6, -1, -.74, -.15, .52),            # Abschlag schneller als Aufschlag
            # Mitte und Ausschlag in Grad je Richtung: schräg von vorn flacher, sonst steht der ferne Flügel auf der Kante
            'schlag': ((20, 44), (14, 36), (20, 44), (14, 36), (20, 44), (20, 44), (20, 44), (20, 44)),
        },
    }


# ── Cute Bunny ────────────────────────────────────────────────────────
# Vermessen an der Vorderansicht der Idle (Körper 13×14: Kugelkopf, lange V-Ohren, kleine Pfoten). Der Hase ist ein Knäuel: Kopf und
# Rumpf verschmelzen. Von hinten kommen dazu der weiße Stummelschwanz und die Hinterpfoten.
B_KOPF, B_RUMPF, B_OHR, B_PFOTE, B_BLUME = range(5)


def _hase_feld(p, richtung):
    kopf = kugel(p, (1.2, .4, 0), 3.9, (1, 1, .72))                      # 7,8 hoch, 10,8 breit
    rumpf = kugel(p, (-2.4, -1.5, 0), 3.7, (.9, 1, .66))                  # 7,4 hoch, 11,2 breit
    ohr = paar(p, (.6, 2.8, 2.6), (-.8, 8.6, 4.8), 1.8, 1.5)
    pfote = np.minimum(paar(p, (2.6, -4.2, 2.4), (3.4, -4.6, 2.4), 1.3), paar(p, (-3.2, -4.6, 2.5), (-4.4, -4.9, 2.7), 1.4))
    blume = kugel(p, (-6.0, -1.6, 0), 2.2)
    fell = weich(kopf, rumpf, 1.4)
    teile = np.stack([np.where(kopf < rumpf, fell, 1e9), np.where(kopf < rumpf, 1e9, fell), ohr, pfote, blume])
    return teile.min(0), teile.argmin(0)


def hase():
    fell = ['f0f3fb', 'd6dcf3', 'b7c1ea', '8e9fdf']
    weiss = ['ffffff', 'ffffff', 'f0f3fb', 'd6dcf3']
    return {
        'gr': 48, 'feld': _hase_feld, 'farben': fell + weiss,
        'rampe': [[0, 0, 1, 2], [0, 1, 2, 3], [0, 1, 2, 2], [0, 1, 2, 3], [4, 5, 6, 7]], 'hell': [.1, 0, .1, 0, .2], 'stufen': (.5, .05, -.45),
        'kontur': ['1f2439', '1f2439', '1f2439', '1f2439', 'b7c1ea'],      # die Blume ist ein weicher Tuff: Rand in Fellschatten
        'gruppe': [0, 0, 1, 2, 3],
        'teil_fl': 99,                                   # keine Flügel aus dem Modell: der Hase trägt die Originalflügel der Idle
    }
