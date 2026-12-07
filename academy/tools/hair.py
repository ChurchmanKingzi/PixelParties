#!/usr/bin/env python3
"""Frisuren für Rowan (Slot hair des Kleidungssystems, Spielgestalter 7.12.2026).

Aufruf (aus dem Repo-Wurzelverzeichnis):  python3 academy/tools/hair.py --preview <png> [--gif <gif>] [--only id,id]
Die Layer selbst schreibt academy/tools/clothes.py (es holt sich die Frisuren hier ab, Slot hair).

Jede Frisur ist EIN Modell in 3D um ein einfaches Kopf- und Körpermodell; daraus entstehen alle acht Ansichten, darum passt
eine Frisur aus jeder Richtung zu sich selbst. Koordinaten am Kopf (Einheit = ein Sprite-Pixel, Ursprung = Kopfmitte):
  lx  zur Seite (von vorn gesehen nach rechts im Bild = Rowans linke Seite), ly nach unten, lz nach vorn (Gesicht).
  el  Höhenwinkel einer Richtung vom Kopfmittelpunkt (oben +), psi Winkel um die Hochachse (0 vorn, ±pi hinten, + = lx-Seite).
Die Kamera schaut leicht von oben (TILT), wie Rowans Sprite selbst; Kopfmitte und -größe je Ansicht aus rowan_bald.py.
Teile einer Frisur (beliebig viele, die Vereinigung ist die Frisur):
  cap    Schale auf dem Kopf: Haaransatz (cov: el, psi → bool) und Dicke über der Kopfhaut (thick → px)
  drape  lange Haare: Schicht der Dicke th um Kopf, Hals und Oberkörper, von Höhe y0 bis Länge L(psi), vorn begrenzt (lz ≤ fz)
  ell    Ellipsoid (Dutt, Volumen), tube (Zopf, Pferdeschwanz, Dread: Polylinie mit Radien)
Verdeckt wird durch Kopf (Kugel), Hals und Oberkörper; was hinter dem Körper hängt, verschwindet hinter Rowans Sprite.
Malweise wie die übrige Kleidung: Rowans Haarfarben als Rampe, Licht von rechts oben vorn (Spielgestalter 7.12.2026), 2×2-Schachbrett-Dither, Struktur
je Teil (curly, straight, slick, stubble, rows, braid, dread), 1 px Umriss in der dunkelsten Farbe (auch zwischen Teilen).
"""
import math, os, sys
import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import rowan_bald as RB

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CS = os.path.join(ROOT, 'public', 'academy', 'assets', 'charsets')
FW, FH, N, HEAD = 18, 31, 8, 5
TILT = 0.3
R = 4.65                                   # etwas größer als die Kugel der Glatze: deckt ihren Umriss
SS = 3                                     # Unterabtastung je Pixel (SS × SS)
STEP = 0.18                                # Schrittweite des Strahls
LIGHT = np.array([0.55, -0.65, 0.55]); LIGHT = LIGHT / np.linalg.norm(LIGHT)   # Welt: x rechts, y unten, z zur Kamera
BROWN = ['#1e120c', '#3a2618', '#5c3e24', '#86603a', '#b08a58', '#e0c085']        # Rowans Haarfarben, dunkel → hell; Glanz (Palette)
HALF = LIGHT + np.array([0.0, 0.0, 1.0]); HALF = HALF / np.linalg.norm(HALF)         # Glanz: halber Weg Licht → Kamera
BAYER = ((0.3125, 0.5625), (0.6875, 0.4375))                                         # 2×2: unter 0,31 / über 0,69 einfarbig, dazwischen 25/50/75 %
EYES = {'#1f72ff', '#fbf4e6', '#cfcad6', '#113d88'}
hx = lambda c: '#%02x%02x%02x' % c[:3]
rgba = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

_bald = Image.open(os.path.join(CS, 'rowan_bald.png')).convert('RGBA')
def _sprite(d):
    return {(x, y): _bald.getpixel((d * FW + x, y)) for y in range(FH) for x in range(FW) if _bald.getpixel((d * FW + x, y))[3]}
SPRITE = [_sprite(d) for d in range(N)]
# Gesicht im Original (Haut, die nicht unter den Locken lag): ab Augenhöhe deckt keine Frisur es zu (außer style eyes);
# von hinten (3, 4, 5) darf langes Haar Nacken und Wange verdecken
_orig = Image.open(os.path.join(CS, 'rowan.png')).convert('RGBA')
FACE = [set() if d in (3, 4, 5) else {(x, y) for y in range(8, 13) for x in range(FW) if _orig.getpixel((d * FW + x, y))[3] and hx(_orig.getpixel((d * FW + x, y))) in (RB.SKIN + list(EYES))} for d in range(N)]
# Brauen bleiben frei; wo Haar an sie stößt, ist es hell gefärbt (render), damit Rand und Braue keine Linie bilden.
# Ponyfrisuren (style fringe) verdecken die Brauen stattdessen ganz.
BROWS = [set(RB.view(d)['brow']) for d in range(N)]
# Pony im Bogen wie bei Rowans Locken (Ansichten mit Brauen): tiefste erlaubte Haarzeile je Spalte über der Stirn —
# zwischen den Brauen 2 Zeilen über der Braue, über der Braue 1, daneben bis auf Brauenhöhe. Im 3D-Modell ginge das nicht: die Kamera
# schaut von oben, ein so hoher Ansatz läge im Profil weit hinten auf dem Kopf.
def _arch(d):
    b_ = RB.view(d)['brow']
    if not b_: return {}
    by = b_[0][1]; xs = sorted({x for x, _ in b_}); out = {}
    for x in range(xs[0] - 1, xs[-1] + 2):
        out[x] = by if x in (xs[0] - 1, xs[-1] + 1) else by - 1 if x in xs else by - 2
    return out
ARCH = [_arch(d) for d in range(N)]

# ───────── Rauschen ─────────
def _hash(ix, iy, iz, seed):
    h = (ix * 374761393 + iy * 668265263 + iz * 2147483647 + seed * 1274126177) & 0xFFFFFFFF
    h = ((h ^ (h >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((h ^ (h >> 16)) & 0xFFFF) / 65535.0
def worley(x, y, z, seed=1):
    """Zellrauschen: (F1, F2, Vektor vom nächsten Zellpunkt) – eine Zelle = eine Locke"""
    x0, y0, z0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64), np.floor(z).astype(np.int64)
    f1 = np.full(np.shape(x), 9.0); f2 = np.full(np.shape(x), 9.0); vx = np.zeros(np.shape(x)); vy = vx.copy(); vz = vx.copy()
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            for dz in (-1, 0, 1):
                cx_, cy_, cz_ = x0 + dx, y0 + dy, z0 + dz
                px = cx_ + _hash(cx_, cy_, cz_, seed); py = cy_ + _hash(cx_, cy_, cz_, seed + 1); pz = cz_ + _hash(cx_, cy_, cz_, seed + 2)
                ex, ey, ez = x - px, y - py, z - pz; dd = np.sqrt(ex * ex + ey * ey + ez * ez)
                nearer = dd < f1
                f2 = np.where(nearer, f1, np.minimum(f2, dd)); f1 = np.where(nearer, dd, f1)
                vx = np.where(nearer, ex, vx); vy = np.where(nearer, ey, vy); vz = np.where(nearer, ez, vz)
    return f1, f2, (vx, vy, vz)
def noise3(x, y, z, seed=1):
    """Wertrauschen 0..1, glatt"""
    x0, y0, z0 = np.floor(x).astype(np.int64), np.floor(y).astype(np.int64), np.floor(z).astype(np.int64)
    fx, fy, fz = x - x0, y - y0, z - z0
    sx, sy, sz = fx * fx * (3 - 2 * fx), fy * fy * (3 - 2 * fy), fz * fz * (3 - 2 * fz)
    out = 0
    for dx in (0, 1):
        for dy in (0, 1):
            for dz in (0, 1):
                w = (sx if dx else 1 - sx) * (sy if dy else 1 - sy) * (sz if dz else 1 - sz)
                out = out + w * _hash(x0 + dx, y0 + dy, z0 + dz, seed)
    return out

# ───────── Körper (verdeckt) ─────────
NECK = dict(x=0.0, z=-0.3, y0=3.0, y1=7.5, r=1.7)
TORSO = dict(hx=5.4, z=-0.1, hz=2.3, y0=6.4, y1=22.0, rr=1.3)
def sd_head(lx, ly, lz): return np.sqrt(lx * lx + ly * ly + lz * lz) - R
def sd_neck(lx, ly, lz):
    yy = np.clip(ly, NECK['y0'], NECK['y1'])
    return np.sqrt((lx - NECK['x']) ** 2 + (ly - yy) ** 2 + (lz - NECK['z']) ** 2) - NECK['r']
def sd_torso(lx, ly, lz):
    t = TORSO; cy = (t['y0'] + t['y1']) / 2; hy = (t['y1'] - t['y0']) / 2
    qx = np.abs(lx) - (t['hx'] - t['rr']); qy = np.abs(ly - cy) - (hy - t['rr']); qz = np.abs(lz - t['z']) - (t['hz'] - t['rr'])
    o = np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2 + np.maximum(qz, 0) ** 2) + np.minimum(np.maximum(qx, np.maximum(qy, qz)), 0)
    return o - t['rr']
def sd_body(lx, ly, lz): return np.minimum(sd_head(lx, ly, lz), np.minimum(sd_neck(lx, ly, lz), sd_torso(lx, ly, lz)))

# ───────── Teile einer Frisur ─────────
def angles(lx, ly, lz):
    r = np.sqrt(lx * lx + ly * ly + lz * lz) + 1e-9
    return np.arcsin(np.clip(-ly / r, -1, 1)), np.arctan2(lx, lz), r
def cap(cov, thick, mat='straight', inner=0.9, **kw):
    if mat in ('straight', 'wavy'): kw.setdefault('tips', 16)             # Strähnenspitzen am Ansatz, Büschel im Umriss
    return dict(kind='cap', cov=cov, thick=thick, mat=mat, inner=inner, **kw)
def drape(th, L, y0=1.0, fz=-0.4, mat='straight', **kw):
    return dict(kind='drape', th=th, L=L, y0=y0, fz=fz, mat=mat, **kw)
def curtain(L, y0=-0.5, fz=-0.3, ax=None, az=3.6, widen=0.0, mat='straight', **kw):
    """lange Haare: hängen vom Kopf senkrecht herab, Querschnitt eine Ellipse (seitlich ax, nach hinten anfangs wie der Kopf,
    ab den Schultern flach am Rücken: az), unten um widen breiter, vorn bei lz ≤ fz abgeschnitten, Länge L (oder L(psi))"""
    return dict(kind='curtain', L=L, y0=y0, fz=fz, ax=ax or R + 1.0, az=az, widen=widen, mat=mat, **kw)
def ell(c, r, mat='curly', **kw):
    return dict(kind='ell', c=c, r=r, mat=mat, **kw)
def tube(pts, rad, mat='straight', **kw):
    return dict(kind='tube', pts=[np.array(p, float) for p in pts], rad=rad, mat=mat, **kw)
def mirror(part):
    """dasselbe Teil auf der anderen Seite (lx → −lx)"""
    p = dict(part)
    if p['kind'] == 'ell': p['c'] = (-p['c'][0], p['c'][1], p['c'][2])
    elif p['kind'] == 'tube': p['pts'] = [np.array([-q[0], q[1], q[2]]) for q in p['pts']]
    return p

def inside(part, lx, ly, lz):
    """→ (Maske, Normale (3 Arrays), Länge s entlang eines Zopfs oder None)"""
    k = part['kind']
    if k == 'cap':
        el, psi, r = angles(lx, ly, lz)
        t = part['thick'](el, psi, lx / r, ly / r, lz / r)
        n = part.get('tips', 0)                     # Strähnenspitzen am Haaransatz und Büschel im Umriss (n rundum)
        if n:
            tri = 1 - np.abs(((psi * n / (2 * math.pi) + 0.5) % 1.0) * 2 - 1)            # 1 in der Strähnenmitte
            el = el + part.get('jag', 0.2) * tri; t = t + part.get('bump', 0.3) * (tri - 0.5) * (t > 0.3)
        m = (r - R <= t) & (r - R >= -part['inner']) & part['cov'](el, psi, lx / r, ly / r, lz / r) & (t > 0.05)
        return m, (lx / r, ly / r, lz / r), None
    if k == 'drape':
        el, psi, r = angles(lx, ly, lz)
        d = sd_body(lx, ly, lz)
        L = part['L'](psi) if callable(part['L']) else part['L']
        fz = part['fz'](ly) if callable(part['fz']) else part['fz']
        m = (d <= part['th']) & (d >= -0.3) & (ly >= part['y0']) & (ly <= L) & (lz <= fz)
        if part.get('cut'): m &= part['cut'](lx, ly, lz)
        e = 0.25
        gx = sd_body(lx + e, ly, lz) - sd_body(lx - e, ly, lz); gy = sd_body(lx, ly + e, lz) - sd_body(lx, ly - e, lz)
        gz = sd_body(lx, ly, lz + e) - sd_body(lx, ly, lz - e); n = np.sqrt(gx * gx + gy * gy + gz * gz) + 1e-9
        return m, (gx / n, gy / n, gz / n), ly
    if k == 'curtain':
        el, psi, r = angles(lx, ly, lz)
        L = part['L'](psi) if callable(part['L']) else part['L']
        fz = part['fz'](ly) if callable(part['fz']) else part['fz']
        ax = part['ax'] + part['widen'] * np.clip(ly / max(1.0, np.max(L) if np.ndim(L) else L), 0, 1)
        az = np.interp(ly, [1.5, 6.5], [part['ax'], part['az']])
        e = (lx / ax) ** 2 + (lz / az) ** 2
        m = (e <= 1) & (ly >= part['y0']) & (ly <= L) & (lz <= fz) & (sd_torso(lx, ly, lz) >= -0.3)
        if part.get('cut'): m &= part['cut'](lx, ly, lz)
        nx, nz = lx / ax ** 2, lz / az ** 2; ny = 0.12 / part['ax']; n = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
        return m, (nx / n, ny / n + 0 * lx, nz / n), ly
    if k == 'ell':
        (cx, cy, cz), (ax, ay, az) = part['c'], part['r']
        ux, uy, uz = (lx - cx) / ax, (ly - cy) / ay, (lz - cz) / az
        m = ux * ux + uy * uy + uz * uz <= 1
        nx, ny, nz = ux / ax, uy / ay, uz / az; n = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-9
        return m, (nx / n, ny / n, nz / n), None
    if k == 'tube':
        pts, rad = part['pts'], part['rad']
        best = np.full(lx.shape, 1e9); bn = [np.zeros(lx.shape)] * 3; bs = np.zeros(lx.shape); acc = 0.0
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]; ab = b - a; L2 = float(ab @ ab) or 1e-9
            t = np.clip(((lx - a[0]) * ab[0] + (ly - a[1]) * ab[1] + (lz - a[2]) * ab[2]) / L2, 0, 1)
            px, py, pz = a[0] + t * ab[0], a[1] + t * ab[1], a[2] + t * ab[2]
            dx, dy, dz = lx - px, ly - py, lz - pz; dd = np.sqrt(dx * dx + dy * dy + dz * dz)
            rr = rad[i] + t * (rad[i + 1] - rad[i]); q = dd - rr
            upd = q < best; best = np.where(upd, q, best); n = dd + 1e-9
            bn = [np.where(upd, dx / n, bn[0]), np.where(upd, dy / n, bn[1]), np.where(upd, dz / n, bn[2])]
            bs = np.where(upd, acc + t * math.sqrt(L2), bs); acc += math.sqrt(L2)
        return best <= 0, tuple(bn), bs
    raise ValueError(k)

# ───────── Struktur: Tonversatz je Treffer (und ob dort Glanz sitzen darf) ─────────
def strands(a, k, lx, ly, lz, seed, width=0.17):
    """Strähnen um den Winkel a: dunkle Trennlinien zwischen Büscheln, dazwischen leichtes Auf und Ab → (Versatz, Büschelmitte?)"""
    g = (a * k / (2 * math.pi) + 0.55 * noise3(lx * 0.45, ly * 0.22, lz * 0.45, seed)) % 1.0
    u = (g - width) / (1 - width)                                                     # quer über das Büschel: 0 … 1
    o = np.where(g < width, -1.45, 0.95 * np.sin(u * math.pi) - 0.55 * u - 0.05)       # rund, zur Schattenseite dunkler
    g2 = (a * k * 2.6 / (2 * math.pi) + 1.3 * noise3(lx * 0.7, ly * 0.3, lz * 0.7, seed + 5)) % 1.0     # feine Strähnen
    o = o - 0.75 * (g2 < 0.16) + 0.45 * (noise3(lx * 1.6, ly * 0.5, lz * 1.6, seed + 9) - 0.5)
    return o, (g > 0.3) & (g < 0.7) & (g2 > 0.2)
def locks(cross, along, tan, seed, lx, ly, lz):
    """Strähnen in versetzten Lagen wie gepixeltes Haar: quer (cross) und längs (along) in Strähnenbreiten bzw. Lagenlängen.
    Jede Strähne ist ein gewölbtes Band: Licht- und Schattenseite (tan = Licht entlang der Querrichtung, −1 … 1), dunkle Fuge
    zur Nachbarin, Schatten an der Wurzel unter der Lage darüber und eine spitz zulaufende Spitze; zwischen den Spitzen liegt
    die tiefere Lage im Schatten. → (Versatz, Glanz erlaubt?)"""
    along = along + 0.35 * (noise3(lx * 0.5, ly * 0.5, lz * 0.5, seed + 3) - 0.5)
    tier = np.floor(along); w = along - tier
    g = cross + 0.5 * tier + 0.3 * (noise3(lx * 0.35, ly * 0.35, lz * 0.35, seed) - 0.5)
    u = g % 1.0
    half = 0.5 - 0.32 * np.clip((w - 0.45) / 0.55, 0, 1) ** 1.2              # Spitze: das Band wird zum Ende schmal
    inl = np.abs(u - 0.5) < half
    sv = np.clip((u - (0.5 - half)) / (2 * half), 0, 1)                      # 0 … 1 quer über das (verjüngte) Band
    o = 0.55 * np.sin(math.pi * sv) + 0.85 * np.cos(math.pi * sv) * tan - 0.05
    o = o - 1.0 * np.clip((0.28 - w) / 0.28, 0, 1)                           # Wurzel im Schatten der Lage darüber
    o = o + 0.25 * (noise3(lx * 2.2, ly * 2.2, lz * 2.2, seed + 9) - 0.5)
    o = np.where(inl, o, -1.35)                                              # Lücke zwischen Spitzen: tiefere Lage
    o = np.where(inl & ((sv < 0.1) | (sv > 0.93)) & (w < 0.7), -1.25, o)     # Fuge
    lit_side = np.where(tan >= 0, sv < 0.5, sv > 0.5)
    return o, inl & lit_side & (w > 0.25) & (w < 0.75) & (np.abs(sv - 0.5) > 0.08)

def texture(mat, lx, ly, lz, s, n, seed, part, rot):
    el, psi, r = angles(lx, ly, lz); ct, st = rot; yes = np.ones(np.shape(lx), bool)
    if mat == 'curly':
        f = part.get('freq', 0.85)
        f1, f2, (vx, vy, vz) = worley(lx * f, ly * f, lz * f, seed)
        wx = vx * ct + vz * st                                            # Lockenvektor in Bildrichtung
        bump = (LIGHT[0] * wx + LIGHT[1] * vy) / abs(LIGHT[0])            # jede Locke: zum Licht hin hell (oben rechts)
        o = 1.05 * np.clip(bump, -1, 1) - 1.35 * ((f2 - f1) < 0.16) + 0.3 * (noise3(lx * 2.3, ly * 2.3, lz * 2.3, seed + 7) - 0.5)
        return o, bump > 0.45
    if mat == 'wound':                                                    # Dutt: gewickelt, spiralige Lagen
        c = part['c']; ax_, ay_ = lx - c[0], ly - c[1]
        g = (np.arctan2(ay_, ax_) / (2 * math.pi) * 2 + np.sqrt(ax_ * ax_ + ay_ * ay_) * 0.75 + 0.2 * noise3(lx, ly, lz, seed)) % 1.0
        return np.where(g < 0.2, -1.1, 0.4 * np.sin((g - 0.2) / 0.8 * math.pi)), g > 0.35
    if mat in ('straight', 'wavy', 'slick'):
        k = 1.5 * part.get('streak', 12.0 if mat == 'slick' else 9.0); fl = 'back' if mat == 'slick' else part.get('flow')
        a = np.arctan2(lx, -ly + 3) if fl == 'back' else psi + 0.35 * ly if fl == 'sweep' else psi
        # Querrichtung in der Welt → wie viel Licht fällt auf die eine Seite der Strähne
        if fl == 'back': tx, tz = np.ones(np.shape(lx)), np.zeros(np.shape(lx))
        else: tx, tz = np.cos(psi), -np.sin(psi)
        wx, wz = tx * ct + tz * st, -tx * st + tz * ct
        tan = np.clip((wx * LIGHT[0] + wz * LIGHT[2]) / 0.7, -1, 1)
        L = part.get('lock', 2.3)                                                       # Lagenlänge in Pixeln
        if part['kind'] == 'cap':
            along = (np.arcsin(np.clip(-lz / r, -1, 1)) + 1.6) * R / L if fl == 'back' else (math.pi / 2 - el) * R / L
        else: along = (ly + 6.0) / (L * 1.3)
        o, mid = locks(a * k / (2 * math.pi), along, tan, seed, lx, ly, lz)
        if mat == 'slick': o = o * 0.75
        if mat == 'wavy':
            wv = np.sin(ly * 1.5 + 0.8 * np.sin(psi * 3) + seed); o = o + 0.6 * wv; mid = mid & (wv > -0.2)
        if 'part' in part: o = o - 1.8 * ((np.abs(lx - part['part']) < 0.4) & (ly < -1.2) & (lz > -2.5))
        if part.get('partback'): o = o - 1.8 * ((np.abs(lx) < 0.6) & (lz < -1.0) & (ly < 2.5))
        return o, mid
    if mat == 'stubble':
        return 0.9 * (noise3(lx * 2.6, ly * 2.6, lz * 2.6, seed) - 0.5) - 0.3 * (noise3(lx * 5, ly * 5, lz * 5, seed + 1) > 0.6), ~yes
    if mat == 'rows':
        w = part.get('rowW', 1.5); f = (lx / w + 0.5) % 1.0
        plait = ((ly + lz * 0.3) / 0.9 + (lx / w).round() * 0.5) % 1.0
        return np.where((f < 0.2) | (f > 0.86), -1.8, np.where(plait < 0.45, 0.45, -0.35)), (f > 0.35) & (f < 0.7) & (plait < 0.45)
    if mat == 'braid':
        p = (s / part.get('plait', 1.1)) % 1.0
        sx = n[0] * ct + n[2] * st                                       # Normale nach rechts im Bild: −1 … 1
        q = (p + 0.4 * np.abs(sx)) % 1.0                                  # Glieder als Winkel (Fischgrät): außen tiefer als in der Mitte
        return np.where(q < 0.17, -1.6, 0.75 - 1.4 * (q - 0.17) / 0.83), (q > 0.2) & (q < 0.42)
    if mat == 'dread':
        return 0.45 * np.sin(s * 3.1 + seed) - 0.15, yes
    if mat == 'ropes':
        f = (psi * part.get('ropes', 11) / (2 * math.pi) + 0.15 * np.sin(ly * 0.7)) % 1.0
        seg = np.sin(ly * 2.6 + psi * 7)
        return np.where(f < 0.24, -1.7, 0.4 * seg + 0.2 - 0.6 * (np.abs(f - 0.62) > 0.3)), (f > 0.45) & (f < 0.75) & (seg > 0.3)
    return 0.0, yes

# ───────── Zeichnen ─────────
def render(style, d):
    """Frisur in Ansicht d → {(x, y): (r, g, b, a)} in Charset-Koordinaten (y < 0: Kopfraum für hohe Frisuren)"""
    v = RB.view(d); cx, cy = v['c']; th = d * math.pi / 4
    ct, st, cT, sT = math.cos(th), math.sin(th), math.cos(TILT), math.sin(TILT)
    xs = (np.arange(FW * SS) + 0.5) / SS - 0.0
    ys = (np.arange((FH + HEAD) * SS) + 0.5) / SS - HEAD
    SX, SY = np.meshgrid(xs, ys)                               # Unterpixel
    D = np.arange(9.0, -9.0, -STEP)                            # Tiefe, von der Kamera weg
    # Kopfmitte: rowan_bald zählt Pixel (Index x = Mitte des Pixels), hier ist x stufenlos (Pixel x reicht von x bis x+1)
    X = (SX - cx - 0.5)[..., None] + 0 * D; Ys = (SY - cy - 0.5)[..., None] + 0 * D
    Y = Ys * cT - D * sT; Z = Ys * sT + D * cT
    LX = X * ct - Z * st; LZ = X * st + Z * ct; LY = Y
    body = sd_body(LX, LY, LZ) <= 0
    parts = style['parts']; masks = []
    for p in parts:
        m, nrm, s = inside(p, LX, LY, LZ); masks.append((m, nrm, s))
    anyhair = np.zeros(body.shape, bool); pid = np.full(body.shape, -1)
    for i, (m, _, _) in enumerate(masks):
        pid = np.where(m & (pid < 0), i, pid); anyhair |= m
    hit = anyhair | body
    first = np.argmax(hit, axis=2); has = hit.max(axis=2)
    ii, jj = np.indices(first.shape)
    is_hair = has & anyhair[ii, jj, first]
    which = pid[ii, jj, first]
    # Treffer in Welt (z zur Kamera) für die Verdeckung durch das Sprite
    zw = Z[ii, jj, first]
    out = {}
    H, W = first.shape[0] // SS, first.shape[1] // SS
    cov = is_hair.reshape(H, SS, W, SS).sum(axis=(1, 3))
    sp = SPRITE[d]
    seed = style.get('seed', 3)
    pix = {}
    for py in range(H):
        for px_ in range(W):
            if cov[py, px_] < (SS * SS) // 2 + 1: continue
            y, x = py - HEAD, px_
            # Mitte bevorzugt, sonst irgendein Hauttreffer im Pixel
            cj, ci = py * SS + SS // 2, px_ * SS + SS // 2
            if not is_hair[cj, ci]:
                sub = [(py * SS + a, px_ * SS + b) for a in range(SS) for b in range(SS) if is_hair[py * SS + a, px_ * SS + b]]
                cj, ci = sub[len(sub) // 2]
            k = first[cj, ci]; w = which[cj, ci]
            sc = sp.get((x, y))
            # hinter Rücken/Armen; over: Tiefe, ab der das Teil vor dem Sprite liegt (Zöpfe seitlich am Arm: von vorn und hinten sichtbar)
            if sc is not None and y >= 12 and zw[cj, ci] < parts[w].get('over', 0.5): continue
            if (x, y) in FACE[d] and not (style.get('eyes') and d in (0, 7) and y <= 9): continue
            if not style.get('fringe') and ((x, y) in BROWS[d] or (x in ARCH[d] and ARCH[d][x] < y <= 7)): continue   # Gesicht bleibt frei (eyes: Pony darf von vorn über ein Auge)
            pix[(x, y)] = (cj, ci, k, w)
    part_of = {}
    for (x, y), (cj, ci, k, w) in pix.items():
        p = parts[w]; m, nrm, s = masks[w]
        lx, ly, lz = LX[cj, ci, k], LY[cj, ci, k], LZ[cj, ci, k]
        nl = np.array([nrm[0][cj, ci, k], nrm[1][cj, ci, k], nrm[2][cj, ci, k]])
        nw = np.array([nl[0] * ct + nl[2] * st, nl[1], -nl[0] * st + nl[2] * ct])
        lit = float(nw @ LIGHT)
        sv = None if s is None else np.array([s[cj, ci, k]])
        tx, shine = texture(p['mat'], np.array([lx]), np.array([ly]), np.array([lz]), sv, nl, seed + w, p, (ct, st))
        tex = float(np.ravel(tx)[0]); shine = bool(np.ravel(shine)[0])
        base = p.get('base', style.get('base', 2.5)) - 0.15; amp = p.get('amp', style.get('amp', 1.2)) * 1.2
        t = base + amp * lit + tex - 0.75 * (1 - max(0.0, float(nw[2]))) ** 2            # zum Rand hin dunkler (Rundung)
        t = min(t, 4.3)                                                                    # der hellste Ton bleibt dem Glanz
        spec = float(nw @ HALF)
        if shine and spec > p.get('gloss', 0.88): t += 1.3                                # schmales Glanzband auf den Büscheln
        pix[(x, y)] = t; part_of[(x, y)] = (w, D[k])
    # Haar deckt den Schädel ganz: ein Umrisspixel der Glatze (über dem Kiefer), das innen an Haar grenzt (waagrecht zur
    # Kopfmitte oder darunter), gehört zum Haar; sonst ragt der Schädelrand einen Pixel unter der Frisur hervor
    for (x, y), c in sp.items():
        if y > 10 or (x, y) in pix or (x, y) in FACE[d] or hx(c) != RB.OUTL: continue
        q = next((q for q in ((x + (1 if x < cx else -1), y), (x, y + 1)) if q in pix), None)
        if q is not None: pix[(x, y)] = pix[q]; part_of[(x, y)] = part_of[q]
    # Schatten: unter einem Teil, das vorn über einem anderen liegt, und über dem unteren Rand (Pony auf der Stirn)
    for (x, y) in list(pix):
        if (x, y + 1) not in pix and (x, y + 2) not in pix: continue
        if (x, y + 2) not in pix or (x, y + 1) not in pix: pix[(x, y)] -= 0.45
    ramp = style.get('ramp', BROWN)
    sparse = lambda q: parts[part_of[q][0]].get('sparse')
    for (x, y), t in pix.items():
        w, depth = part_of[(x, y)]
        if parts[w].get('sparse'):                       # rasiert: die Kopfhaut darunter einen Hautton dunkler (Stoppelschatten), ohne Umriss
            c = sp.get((x, y)); k_ = RB.SKIN.index(hx(c)) if c is not None and hx(c) in RB.SKIN else -1
            if k_ > 0: out[(x, y)] = rgba(RB.SKIN[k_ - 1])
            continue
        edge = False
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q not in pix or sparse(q): edge = True; break
            w2, d2 = part_of[q]
            thr = 0.0 if (parts[w].get('edge') or parts[w2].get('edge')) else 0.9
            if w2 != w and depth < d2 - thr and not (parts[w]['kind'] == parts[w2]['kind'] == 'cap' and not (parts[w].get('edge') or parts[w2].get('edge'))):
                edge = True; break   # hinteres Teil an einem vorderen (zwei Kappen gehen ineinander über, außer mit edge)
        if edge:
            # Umriss nach außen (Hintergrund) in der dunkelsten Farbe; wo das Haar nur an Haut grenzt (Stirn, Schläfe, Ohr),
            # eine Stufe heller, wie bei Rowans Locken: die Stirn bekommt keinen schwarzen Strich
            outs = [(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + a, y + b) not in pix]
            soft = outs and all(q in sp and hx(sp[q]) in RB.SKIN for q in outs) and y >= 4
            out[(x, y)] = rgba(ramp[1] if soft else ramp[0]); continue
        t = max(1.0, min(len(ramp) - 1.0, t)); lo = int(math.floor(t)); fr = t - lo
        i = lo + 1 if fr > BAYER[y % 2][x % 2] else lo
        out[(x, y)] = rgba(ramp[min(i, len(ramp) - 1)])
    # Haar, das an eine Braue stößt, ist hell (Strähnenspitze im Licht): sonst verschmelzen dunkler Rand und Braue zur Linie
    for (x, y) in list(out):
        if parts[part_of[(x, y)][0]].get('sparse') or style.get('fringe'): continue
        if any((x + a, y + b) in BROWS[d] and (x + a, y + b) not in out for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            out[(x, y)] = rgba(ramp[3])
    # einzelne Ausreißer weg (ein Pixel ohne Nachbarn)
    for p_ in [p_ for p_ in out if not parts[part_of[p_][0]].get('sparse') and sum((p_[0] + a, p_[1] + b) in out for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) == 0]: del out[p_]
    return out

# ───────── Haaransatz-Helfer ─────────
def line(front, temple, side, back, tilt=0.0):
    """Haaransatz: Höhenwinkel vorn, an der Schläfe (|psi| 50°), seitlich (90°), hinten; tilt verschiebt ihn zur Seite
    (Seitenscheitel, schräger Pony: + senkt ihn auf der lx-Seite)"""
    # die Kamera schaut von oben: im Profil wirkt die Stirn höher als von vorn; darum sitzt der Haaransatz vorn tief und
    # endet von vorn an den Brauen (FACE schützt sie), sonst bleibt im Profil und schräg viel Stirn frei
    # Von vorn ein Bogen wie bei Rowans Locken: in der Mitte am höchsten, zu den Schläfen hin rund herab bis neben die Augen
    front, temple = min(front, 0.36), min(temple, -0.05)
    def f(el, psi, ux, uy, uz):
        a = np.abs(psi)
        arch = temple + (front - temple) * (1 - np.clip(a / 0.87, 0, 1)) ** 1.4
        h = np.where(a < 0.87, arch, np.interp(a, [0.87, 1.2, 1.57, 3.15], [temple, (temple + 2 * side) / 3, side, back])) - tilt * np.sin(psi) * (a < 1.4)
        return el >= h
    return f
def thick(base, top=0.0, front=0.0, side=0.0, back=0.0):
    """Dicke über der Kopfhaut: Grundwert, mehr oben (Krone), vorn (Tolle), seitlich, hinten"""
    def f(el, psi, ux, uy, uz):
        return base + top * np.clip(-uy, 0, 1) ** 1.5 + front * np.clip(uz, 0, 1) * np.clip(-uy + 0.3, 0, 1) \
            + side * np.abs(ux) + back * np.clip(-uz, 0, 1)
    return f

ALL = lambda el, psi, ux, uy, uz: el > -9
def spikes(dirs, length, width, base=0.7):
    """Stacheln: Richtungen (lx, ly, lz), Länge über der Grunddicke, Breite (Winkel)"""
    D = [np.array(v, float) / np.linalg.norm(v) for v in dirs]
    def f(el, psi, ux, uy, uz):
        t = base
        for v in D:
            c = ux * v[0] + uy * v[1] + uz * v[2]
            t = np.maximum(t, base + length * np.clip(1 - np.arccos(np.clip(c, -1, 1)) / width, 0, 1) ** 1.3)
        return t
    return f
def ring(n, el, psi0=0.0, spread=2 * math.pi, back=0.0):
    """n Richtungen auf einem Höhenkreis el (Grad) über den Winkelbereich spread"""
    out = []
    for i in range(n):
        ps = psi0 + (i - (n - 1) / 2) * spread / max(1, n - (0 if spread >= 6.28 else 1))
        e = math.radians(el)
        out.append((math.cos(e) * math.sin(ps), -math.sin(e), math.cos(e) * math.cos(ps) - back))
    return out
def noisy(base, amp, freq=2.6, seed=5, top=0.0):
    def f(el, psi, ux, uy, uz):
        return base + top * np.clip(-uy, 0, 1) + amp * (noise3(ux * freq + 9, uy * freq + 9, uz * freq + 9, seed) - 0.35)
    return f
def between(lo, hi):
    return lambda el, psi, ux, uy, uz: (el >= lo) & (el <= hi)
def both(a, b): return lambda *q: a(*q) & b(*q)
NARROW = lambda w: (lambda el, psi, ux, uy, uz: np.abs(ux) < w)
STYLES = {}
def style(id_, name, parts, **kw):
    STYLES[id_] = dict(id=id_, name=name, parts=parts, **kw)

# ═══════════ Die Frisuren ═══════════
# Haaransatz: Höhenwinkel vorn / Schläfe / seitlich / hinten (Bogenmaß). Kurz an den Seiten: SIDE_SHORT.
SHORT = line(0.52, 0.3, -0.3, -0.95)
SIDE_SHORT = cap(SHORT, thick(0.42), mat='stubble', base=1.6, amp=0.8)
TOP = lambda lo=0.45: (lambda el, psi, ux, uy, uz: el >= lo)
BACKLINE = line(0.52, 0.32, -0.35, -1.05)

style('buzz_cut', 'Buzz cut', [cap(SHORT, thick(0.45), mat='stubble', base=1.7, amp=0.8)])
style('crew_cut', 'Crew cut', [cap(SHORT, thick(0.5, top=0.9, front=0.5), mat='straight', streak=14, base=2.2)])
style('side_part', 'Side part', [cap(line(0.5, 0.32, -0.25, -0.95, tilt=-0.15), thick(0.8, top=0.9, front=0.5, side=0.25), mat='straight', streak=7, flow='back', part=1.5)])
style('undercut', 'Undercut', [SIDE_SHORT, cap(TOP(0.42), thick(1.1, top=0.9, front=0.9), mat='straight', streak=8, flow='back', base=2.7, edge=True)])
style('pompadour', 'Pompadour', [cap(SHORT, thick(0.55), mat='slick', base=2.0), cap(TOP(0.3), thick(0.9, top=2.2, front=1.5), mat='slick', base=2.6)])
style('quiff', 'Quiff', [cap(SHORT, thick(0.5), mat='straight', streak=14, base=2.0), cap(TOP(0.35), thick(0.9, top=0.8, front=2.0), mat='straight', streak=6, flow='back', base=2.7)])
style('slicked_back', 'Slicked back', [cap(BACKLINE, thick(0.7, top=0.5, back=0.6), mat='slick', base=2.3, lock=3.6)])
style('curtains', 'Curtains', [cap(lambda el, psi, ux, uy, uz: el >= np.where(np.abs(psi) < 0.12, 0.85, np.interp(np.abs(psi), [0.12, 0.6, 1.57, 3.15], [0.28, 0.4, -0.3, -1.0])),
                                   thick(1.0, top=0.6, side=0.45), mat='straight', streak=6, part=0.0)])
style('bowl_cut', 'Bowl cut', [cap(line(0.02, 0.1, -0.05, -0.55), thick(1.0, top=0.5, side=0.55), mat='straight', streak=11, base=2.6, jag=0.12)], fringe=True)
def _crest(base, top, teeth, n):
    """Kamm von der Stirn über den Scheitel zum Nacken, oben gezackt (n Zacken)"""
    def f(el, psi, ux, uy, uz):
        a = np.arctan2(-uy, uz)                                              # 0 vorn, pi/2 oben, pi hinten
        saw = 1 - np.abs(((a * n / math.pi + 0.5) % 1.0) * 2 - 1)            # Dreieckszacken
        return base + top * np.clip(-uy + 0.2, 0, 1.2) + teeth * saw * np.clip(-uy + 0.5, 0, 1)
    return f
SHAVED = cap(SHORT, thick(0.3), mat='stubble', base=1.5, amp=0.5, sparse=True)
style('mohawk', 'Mohawk', [SHAVED, cap(both(NARROW(0.3), TOP(-0.85)), _crest(0.9, 2.4, 1.6, 5), mat='straight', streak=3, flow='back', base=2.8, edge=True)])
style('faux_hawk', 'Faux hawk', [SHAVED,
                                 cap(both(NARROW(0.55), TOP(-0.2)), lambda *q: _crest(0.7, 1.5, 1.0, 4)(*q) + 1.1 * np.clip(q[4], 0, 1) * np.clip(-q[3] + 0.2, 0, 1),
                                     mat='straight', streak=4, flow='back', base=2.8, edge=True)])
style('spiky', 'Spiky', [cap(SHORT, spikes(ring(5, 28, spread=2 * math.pi) + ring(3, 62, psi0=0.5, spread=2 * math.pi) + [(0.15, -1, 0.35)], 2.8, 0.34, base=0.8), mat='straight', streak=5, base=2.7)])
style('bedhead', 'Bedhead', [cap(line(0.42, 0.28, -0.3, -1.0), noisy(1.1, 1.5, top=0.5), mat='straight', streak=5, base=2.5)])
style('afro', 'Afro', [cap(line(0.5, 0.35, -0.4, -1.05), thick(3.2, top=0.8), mat='curly', freq=0.7, base=2.6, inner=1.2)])
style('tight_curls', 'Tight curls', [cap(line(0.48, 0.32, -0.3, -1.0), thick(1.3, top=0.7), mat='curly', freq=1.25, base=2.5)])
style('man_bun', 'Man bun', [cap(BACKLINE, thick(0.6, top=0.3), mat='slick', base=2.3), ell((0, -5.4, -2.6), (2.0, 1.8, 1.9), mat='wound', base=2.6)])
style('low_ponytail', 'Low ponytail', [cap(BACKLINE, thick(0.6, top=0.3), mat='slick', base=2.3),
                                        tube([(0, 0.6, -4.6), (0, 3.5, -5.6), (0, 8.0, -4.8)], [1.7, 1.55, 0.9], mat='straight', streak=6, base=2.6)])
style('shoulder_length', 'Shoulder length', [cap(line(0.48, 0.3, -0.45, -1.0), thick(0.9, top=0.5, side=0.5), mat='straight', streak=6, part=0.0),
                                              curtain(lambda psi: 6.6 + 0.6 * np.cos(psi), fz=0.6, ax=R + 0.9, widen=-0.4, mat='straight', streak=8)])
style('long_wavy', 'Long and wavy', [cap(line(0.48, 0.3, -0.45, -1.0), thick(1.1, top=0.5, side=0.6), mat='wavy', streak=6, part=-1.2),
                                     curtain(lambda psi: 11.0 + 1.6 * np.abs(np.cos(psi / 2)) ** 0.5 * (np.abs(psi) > 1.6), fz=0.4, ax=R + 1.0, widen=-1.3, mat='wavy', streak=7)])
style('mullet', 'Mullet', [cap(SHORT, thick(0.8, top=0.8, front=0.4), mat='straight', streak=9), curtain(lambda psi: 8.0 + 0.8 * np.cos(psi), y0=0.5, fz=-1.5, ax=R + 0.6, widen=-0.6, mat='straight', streak=9)])
style('bob', 'Bob', [cap(line(0.55, 0.35, -0.45, -1.0), thick(1.1, top=0.4, side=0.7), mat='straight', streak=9, base=2.6), curtain(4.0, fz=1.6, ax=R + 1.4, mat='straight', streak=9, base=2.4)])
style('emo_fringe', 'Swoop fringe', [cap(line(0.3, 0.3, -0.45, -1.0, tilt=-0.7), thick(1.1, top=0.5, side=0.4), mat='straight', streak=7, flow='sweep', base=2.4),
                                     curtain(3.6, fz=-0.5, ax=R + 0.9, mat='straight', streak=7)], eyes=True, fringe=True)
style('side_fringe', 'Side-swept fringe', [cap(line(0.42, 0.32, -0.25, -0.95, tilt=0.3), thick(1.0, top=0.6, front=0.3), mat='straight', streak=7, flow='sweep')])
style('cornrows', 'Cornrows', [cap(BACKLINE, thick(0.6), mat='rows', rowW=1.5, base=2.4)])
_dreads = [tube([(math.sin(a) * 4.1, -1.0, math.cos(a) * 4.1), (math.sin(a) * 5.0, 3.0, math.cos(a) * 5.0 - 0.3), (math.sin(a) * 5.2, 6.8 + (i % 3) * 0.7, math.cos(a) * 5.0 - 0.6)],
                [0.85, 0.8, 0.7], mat='dread', base=2.3) for i, a in enumerate(np.linspace(math.radians(70), math.radians(290), 9))]
style('dreadlocks', 'Dreadlocks', [cap(line(0.48, 0.32, -0.3, -1.0), thick(1.1, top=0.6), mat='ropes', ropes=13, base=2.4),
                                    curtain(lambda psi: 7.5 + 0.8 * np.cos(psi * 5), fz=0.3, ax=R + 1.2, widen=0.8, mat='ropes', ropes=13, base=2.4)])
_BR = dict(over=-2.0)          # Zöpfe hängen seitlich am Arm: von vorn und hinten vor dem Sprite, im Profil der ferne dahinter
_braid = [tube([(2.4, 2.0, -3.2), (4.6, 3.4, -1.4), (5.9, 5.8, -0.1), (6.1, 8.0, 0.1), (6.0, 11.2, 0.2)], [1.6, 1.75, 1.8, 1.7, 1.5], mat='braid', plait=1.5, base=2.7, edge=True, **_BR),
          tube([(6.0, 11.2, 0.2), (6.0, 11.9, 0.2)], [1.3, 1.3], mat='stubble', base=1.3, amp=0.4, **_BR),                  # Haargummi
          tube([(6.0, 11.9, 0.2), (6.0, 12.8, 0.2), (6.0, 13.9, 0.2)], [1.2, 1.45, 0.4], mat='straight', streak=9, base=2.6, **_BR)]   # Quaste
style('twin_braids', 'Twin braids', [cap(line(0.5, 0.33, -0.3, -1.0), thick(0.7, top=0.3), mat='straight', streak=7, part=0.0, partback=True)]
      + _braid + [mirror(b) for b in _braid])
style('high_ponytail', 'High ponytail', [cap(BACKLINE, thick(0.6, top=0.3), mat='slick', base=2.3),
                                          tube([(0, -4.2, -2.6), (0, -5.0, -4.4), (0, -2.4, -6.0), (0, 2.5, -6.0), (0, 6.5, -5.2)], [1.3, 1.45, 1.35, 1.05, 0.6], mat='straight', streak=6, base=2.5)])
def _flat(el, psi, ux, uy, uz):
    """Kasten: flache Platte oben (R + 1,5), senkrechte Wände an den Seiten (R + 0,8)"""
    top = (R + 1.0) / np.maximum(-uy, 1e-3); wall = (R + 0.6) / np.maximum(np.sqrt(ux * ux + uz * uz), 1e-3)
    return np.where(uy < -0.4, np.clip(np.minimum(top, wall) - R, 0.45, 3.0), 0.45)
style('flat_top', 'Flat top', [cap(SHORT, _flat, mat='straight', streak=14, base=2.4)])
style('wolf_cut', 'Wolf cut', [cap(line(0.45, 0.35, -0.45, -1.0), noisy(1.2, 1.0, freq=3.0, top=0.6), mat='straight', streak=6, base=2.5),
                               curtain(5.2, y0=0.5, fz=-0.6, ax=R + 0.9, mat='straight', streak=8, cut=lambda lx, ly, lz: ly < 4.0 + 1.6 * noise3(lx * 1.7, lz * 1.7, 0 * lx, 11))])
_bun = ell((3.7, -4.7, -0.3), (2.0, 1.9, 1.9), mat='wound', base=2.6)
style('space_buns', 'Space buns', [cap(line(0.5, 0.33, -0.3, -1.0), thick(0.65, top=0.3), mat='straight', streak=7, part=0.0), _bun, mirror(_bun)])

if __name__ == '__main__':
    only = None
    if '--only' in sys.argv: only = sys.argv[sys.argv.index('--only') + 1].split(',')
    ids = [i for i in STYLES if not only or i in only]
    sc, pad = 5, 2
    bald = Image.open(os.path.join(CS, 'rowan_bald.png')).convert('RGBA')
    if '--preview' in sys.argv:
        p = sys.argv[sys.argv.index('--preview') + 1]
        sheet = Image.new('RGBA', (FW * N * sc + 120, (FH + HEAD + pad) * sc * len(ids)), (60, 70, 90, 255))
        from PIL import ImageDraw
        dr = ImageDraw.Draw(sheet)
        for k, id_ in enumerate(ids):
            im = Image.new('RGBA', (FW * N, FH + HEAD), (0, 0, 0, 0))
            im.paste(bald, (0, HEAD))
            lay = Image.new('RGBA', im.size, (0, 0, 0, 0))
            for d in range(N):
                for (x, y), c in render(STYLES[id_], d).items(): lay.putpixel((d * FW + x, y + HEAD), c)
            im.alpha_composite(lay)
            sheet.alpha_composite(im.resize((im.width * sc, im.height * sc), Image.NEAREST), (120, k * (FH + HEAD + pad) * sc))
            dr.text((6, k * (FH + HEAD + pad) * sc + 20), '%d %s' % (k + 1, STYLES[id_]['name']), fill=(255, 255, 255, 255))
        sheet.save(p); print('Vorschau:', p, len(ids), 'Frisuren')
