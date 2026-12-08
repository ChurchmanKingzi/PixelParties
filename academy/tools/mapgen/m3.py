# -*- coding: utf-8 -*-
"""Small solid models rendered as pixel art from eight directions.

A model is a handful of solids (boxes, roofs, cylinders, cones, domes) in pixels: x runs left to right, y from the
back to the front (the front faces the viewer in direction 0), z up. The camera is the game's: the ground is seen
1:1 from above and heights rise 1:1 up the screen (screen x = x, screen y = y - z), so a footprint covers exactly
its tiles in every direction. Faces carry textures; shading follows the turned face normal (light from the top
left), with the house palette ramps and 2x2 dither, then the 1px outline.

Directions: 0 = front faces south (the viewer), then turning clockwise seen from above:
1 south-west, 2 west, 3 north-west, 4 north, 5 north-east, 6 east, 7 south-east."""
import math
import numpy as np
from pal import RAMP, tone, Img

DIRS = ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se']
SHADOW = (1, 0, 1, 254)       # marker pixel: ground in the piece's shadow
# Where shadows fall, by time of day (CALDERA_PHASE 0..4 = morning, midday, afternoon, evening, night): a point z above
# the ground shades the spot LIGHT[0]*z to the right and LIGHT[1]*z down the screen. The sun stays on the left half of
# the sky (all shading is drawn lit from the top left) and sinks through the day, so the shadows swing and grow.
import os as _os
PHASE = int(_os.environ.get('CALDERA_PHASE', '2'))
LIGHT = [(0.85, 0.18), (0.22, -0.14), (0.45, -0.25), (1.05, -0.42), (0.34, -0.3)][PHASE]
_REV = {}
for _k, _r in RAMP.items():
    for _i, _c in enumerate(_r):
        _REV.setdefault(tuple(_c), (_k, _i))


def flat(ramp, t=2.0):
    return lambda u, v: (ramp, t)


def img_tex(im, ox=0, oy=0, fallback=('wood', 1.5)):
    """Uses a drawn image (an Img, colours from the ramps, drawn as it looks from the front) as a face texture."""
    def tex(u, v):
        c = im.get(int(u) + ox, int(v) + oy)
        if c[3] == 0:
            return fallback
        return (c[0], c[1], c[2])
    return tex


class Model:
    def __init__(self):
        self.prims = []
        self.foot = None            # (x0, y0, x1, y1) on the ground; default: everything
        self.veils = set()          # indices of see-through solids (nets, ladders): drawn after the others, texture None = a hole

    def veil(self, on=True):
        """Every solid added while this is on is see-through: where its texture returns None, whatever lies behind it shows
        (a safety net in dither, the rungs of a ladder). Such solids throw no shadow."""
        self._veil = on

    # ── solids ──
    def poly(self, planes, bbox):
        """Convex solid. planes: (nx, ny, nz, d, tex) with n·p <= d inside; bbox = (x0, y0, z0, x1, y1, z1)."""
        P = []
        for nx, ny, nz, d, tex in planes:
            L = math.sqrt(nx * nx + ny * ny + nz * nz)
            P.append((nx / L, ny / L, nz / L, d / L, tex))
        if getattr(self, '_veil', False):
            self.veils.add(len(self.prims))
        self.prims.append(('poly', P, bbox))

    def box(self, x, y, z, w, d, h, tex=None, top=None, front=None, back=None, left=None, right=None, side=None):
        side = side or tex
        self.poly([(0, 0, 1, z + h, top or tex), (0, 0, -1, -z, None), (0, 1, 0, y + d, front or side), (0, -1, 0, -y, back or side),
                   (-1, 0, 0, -x, left or side), (1, 0, 0, x + w, right or side)], (x, y, z, x + w, y + d, z + h))

    def gable(self, x, y, z, w, d, h, tex=None, end=None, ridge='x'):
        """Saddle roof on the rectangle; ridge along x (ends left and right) or along y (ends front and back)."""
        end = end or tex
        if ridge == 'x':
            r = d / 2.0
            pl = [(0, h, r, h * (y + d) + r * z, tex), (0, -h, r, -h * y + r * z, tex), (-1, 0, 0, -x, end), (1, 0, 0, x + w, end)]
        else:
            r = w / 2.0
            pl = [(h, 0, r, h * (x + w) + r * z, tex), (-h, 0, r, -h * x + r * z, tex), (0, 1, 0, y + d, end), (0, -1, 0, -y, end)]
        self.poly(pl + [(0, 0, -1, -z, None)], (x, y, z, x + w, y + d, z + h))

    def hip(self, x, y, z, w, d, h, tex=None, top=None, run=None):
        """Hipped roof: four slopes rising h over `run` pixels (default: to the middle), flat on top if cut off."""
        r = run or min(w, d) / 2.0
        pl = [(0, h, r, h * (y + d) + r * z, tex), (0, -h, r, -h * y + r * z, tex), (h, 0, r, h * (x + w) + r * z, tex), (-h, 0, r, -h * x + r * z, tex),
              (0, 0, 1, z + h, top or tex), (0, 0, -1, -z, None)]
        self.poly(pl, (x, y, z, x + w, y + d, z + h))

    def shed(self, x, y, z, w, d, h, tex=None, side=None, low='front'):
        """Single slope, lowest at `low` (front/back/left/right); the other faces are walls."""
        side = side or tex
        n = {'front': (0, h, d, h * y + d * (z + h)), 'back': (0, -h, d, -h * (y + d) + d * (z + h)),
             'right': (h, 0, w, h * x + w * (z + h)), 'left': (-h, 0, w, -h * (x + w) + w * (z + h))}[low]
        self.poly([(n[0], n[1], n[2], n[3], tex), (0, 0, -1, -z, None), (0, 1, 0, y + d, side), (0, -1, 0, -y, side), (-1, 0, 0, -x, side), (1, 0, 0, x + w, side)],
                  (x, y, z, x + w, y + d, z + h))

    def cyl(self, cx, cy, z, r, h, tex=None, top=None):
        self.prims.append(('cyl', (cx, cy, z, r, h, tex, top or tex), (cx - r, cy - r, z, cx + r, cy + r, z + h)))

    def cone(self, cx, cy, z, r, h, tex=None):
        self.prims.append(('cone', (cx, cy, z, r, h, tex), (cx - r, cy - r, z, cx + r, cy + r, z + h)))

    def dome(self, cx, cy, z, r, h, tex=None):
        """Upper half of an ellipsoid: radius r on the ground plane z, height h."""
        self.prims.append(('dome', (cx, cy, z, r, h, tex), (cx - r, cy - r, z, cx + r, cy + r, z + h)))

    # ── rendering ──
    def bounds(self):
        b = [p[2] for p in self.prims]
        return (min(v[0] for v in b), min(v[1] for v in b), min(v[2] for v in b), max(v[3] for v in b), max(v[4] for v in b), max(v[5] for v in b))

    def render(self, k=0, outline=True):
        """Returns (Img, (foot_w, foot_d) in tiles). The image is centred on the footprint; its bottom row is the
        footprint's front edge."""
        th = k * math.pi / 4
        c, sn = math.cos(th), math.sin(th)
        if k % 2 == 0:
            c, sn = float(round(c)), float(round(sn))
        B = self.bounds()
        rot = lambda x, y: (c * x - sn * y, sn * x + c * y)
        xs, ys, sys_ = [], [], []
        for p in self.prims:
            b = p[2]
            for x in (b[0], b[3]):
                for y in (b[1], b[4]):
                    xw, yw = rot(x, y)
                    xs.append(xw)
                    ys.append(yw)
                    sys_ += [yw - b[2], yw - b[5]]
        f = self.foot or (B[0], B[1], B[3], B[4])
        fc = [rot(x, y) for x in (f[0], f[2]) for y in (f[1], f[3])]
        fx0, fx1 = min(p[0] for p in fc), max(p[0] for p in fc)
        fy0, fy1 = min(p[1] for p in fc), max(p[1] for p in fc)
        cxw = (fx0 + fx1) / 2.0
        half = int(math.ceil(max(cxw - min(xs), max(xs) - cxw) - 1e-6)) + 1 + int(math.ceil(abs(LIGHT[0]) * B[5]))   # room for the shadow
        bottom = int(math.ceil(max(fy1, max(sys_)) - 1e-6)) + 1
        top = int(math.floor(min(sys_) + 1e-6)) - 1
        W, H = 2 * half, bottom - top
        X = (cxw - half + np.arange(W) + 0.5)[None, :].repeat(H, 0)
        SY = (top + np.arange(H) + 0.5)[:, None].repeat(W, 1)
        Y0 = max(ys) + 8.0
        # ray in model space: o + s * dm, s >= 0 runs from the viewer into the scene
        ox, oy, oz = c * X + sn * Y0, -sn * X + c * Y0, Y0 - SY
        dm = (-sn, -c, -1.0)
        best = np.full((H, W), np.inf)
        pid = np.full((H, W), -1, dtype=np.int32)
        fid = np.zeros((H, W), dtype=np.int32)
        veils = getattr(self, 'veils', ())
        for i, (kind, P, bb) in enumerate(self.prims):
            if i in veils:
                continue
            if kind == 'poly':
                tmin = np.full((H, W), -np.inf)
                tmax = np.full((H, W), np.inf)
                fa = np.zeros((H, W), dtype=np.int32)
                ok = np.ones((H, W), dtype=bool)
                for j, (nx, ny, nz, d, tex) in enumerate(P):
                    den = nx * dm[0] + ny * dm[1] + nz * dm[2]
                    num = d - (nx * ox + ny * oy + nz * oz)
                    if abs(den) < 1e-9:
                        ok &= num >= 0
                    elif den < 0:
                        t = num / den
                        m = t > tmin
                        tmin = np.where(m, t, tmin)
                        fa = np.where(m, j, fa)
                    else:
                        tmax = np.minimum(tmax, num / den)
                hit = ok & (tmin < tmax - 1e-6) & (tmin < best)
            else:
                cx, cy, z0, r, h = P[0], P[1], P[2], P[3], P[4]
                cxw_, cyw_ = rot(cx, cy)
                dx = X - cxw_
                if kind == 'cyl':
                    disc = r * r - dx * dx
                    sq = np.sqrt(np.maximum(disc, 0))
                    s_side, s_top = Y0 - (cyw_ + sq), Y0 - SY - (z0 + h)
                    tmin = np.maximum(s_side, s_top)
                    tmax = np.minimum(Y0 - (cyw_ - sq), Y0 - SY - z0)
                    fa = np.where(s_top > s_side, 1, 0).astype(np.int32)
                    hit = (disc > 0) & (tmin < tmax - 1e-6) & (tmin < best)
                else:
                    # y = Y0 - s, z = y - SY. cone: dx²+(y-cy)² = (r (z0+h-z)/h)²;  dome: (dx²+(y-cy)²)/r² + (z-z0)²/h² = 1
                    if kind == 'cone':
                        q = r / h
                        e = z0 + h + SY                      # (z0+h-z) = e - y
                        A = 1 - q * q
                        Bq = -2 * cyw_ + 2 * q * q * e
                        C = dx * dx + cyw_ * cyw_ - q * q * e * e
                    else:
                        g = (r / h) ** 2
                        e = SY + z0                          # (z - z0) = y - e
                        A = 1 + g
                        Bq = -2 * cyw_ - 2 * g * e
                        C = dx * dx + cyw_ * cyw_ + g * e * e - r * r
                    disc = Bq * Bq - 4 * A * C
                    sq = np.sqrt(np.maximum(disc, 0))
                    y_hi, y_lo = (-Bq + sq) / (2 * A), (-Bq - sq) / (2 * A)
                    if kind == 'cone' and A < 0:
                        y_hi, y_lo = y_lo, y_hi
                    zc = y_hi - SY
                    tmin = Y0 - y_hi
                    s_floor = Y0 - SY - z0                   # where the ray reaches the base plane
                    fa = np.zeros((H, W), dtype=np.int32)
                    hit = (disc > 0) & (zc >= z0 - 1e-6) & (zc <= z0 + h + 1e-6) & (tmin < best)
            best = np.where(hit, tmin, best)
            pid = np.where(hit, i, pid)
            fid = np.where(hit, fa, fid)
        im = Img(W, H)
        for j in range(H):
            for i in range(W):
                p = int(pid[j, i])
                if p < 0:
                    continue
                s = float(best[j, i])
                mx, my, mz = float(ox[j, i]) + s * dm[0], float(oy[j, i]) + s * dm[1], float(oz[j, i]) + s * dm[2]
                kind, P, bb = self.prims[p]
                fa = int(fid[j, i])
                if kind == 'poly':
                    nx, ny, nz, d, tex = P[fa]
                    hyp = math.sqrt(nx * nx + ny * ny)
                    if hyp < 1e-3:
                        u, v = mx - bb[0], my - bb[1]
                    else:
                        ux, uy = ny / hyp, -nx / hyp
                        u = mx * ux + my * uy - min(x * ux + y * uy for x in (bb[0], bb[3]) for y in (bb[1], bb[4]))
                        v = (bb[5] - mz) / hyp
                else:
                    cx, cy, z0, r, h = P[0], P[1], P[2], P[3], P[4]
                    rx, ry = mx - cx, my - cy
                    rr = math.sqrt(rx * rx + ry * ry) or 1e-6
                    if kind == 'cyl' and fa == 1:
                        nx, ny, nz, tex, u, v = 0.0, 0.0, 1.0, P[6], rx + r, ry + r
                    else:
                        tex = P[5]
                        u, v = (math.atan2(rx, ry) + math.pi) * r, z0 + h - mz
                        if kind == 'cyl':
                            nx, ny, nz = rx / rr, ry / rr, 0.0
                        elif kind == 'cone':
                            L = math.sqrt(h * h + r * r)
                            nx, ny, nz = rx / rr * h / L, ry / rr * h / L, r / L
                        else:
                            gx, gy, gz = rx / (r * r), ry / (r * r), (mz - z0) / (h * h)
                            L = math.sqrt(gx * gx + gy * gy + gz * gz) or 1e-6
                            nx, ny, nz = gx / L, gy / L, gz / L
                wx, wy = c * nx - sn * ny, sn * nx + c * ny              # normal as the viewer sees it
                off = nz * 0.6 - (1 - nz) * 0.6 - 0.5 * wx * (1 - 0.5 * nz) + 0.15 * max(0.0, -wy)
                r_ = tex(u, v) if tex else ('dark', 1.0)
                if r_ is None:
                    continue
                if len(r_) == 3:
                    key = _REV.get((r_[0], r_[1], r_[2]))
                    if key is None:
                        im.p(i, j, r_)
                        continue
                    ramp, t = key[0], key[1] + off - (0.6 if nz > 0.5 else -0.6)
                    t = round(t * 2) / 2.0
                else:
                    ramp, t = r_[0], r_[1] + off
                # creases and silhouettes inside the sprite: the farther side of a depth step goes a tone darker
                for dj, di in ((-1, 0), (0, -1), (0, 1)):
                    jj, ii = j + dj, i + di
                    if 0 <= jj < H and 0 <= ii < W and pid[jj, ii] >= 0 and best[jj, ii] < s - 2.5:
                        t -= 0.7
                        break
                else:
                    if j > 0 and pid[j - 1, i] == p and fid[j - 1, i] != fa and nz < 0.5:
                        t -= 0.4                              # the edge under a top face
                im.p(i, j, tone(ramp, t, i, j))
        vbest = np.full((H, W), np.inf)                      # see-through solids, nearest first; a hole shows what was drawn before
        for i in sorted(veils):
            kind, P, bb = self.prims[i]
            tmin = np.full((H, W), -np.inf)
            tmax = np.full((H, W), np.inf)
            fa = np.zeros((H, W), dtype=np.int32)
            ok = np.ones((H, W), dtype=bool)
            for j, (nx, ny, nz, d, tex) in enumerate(P):
                den = nx * dm[0] + ny * dm[1] + nz * dm[2]
                num = d - (nx * ox + ny * oy + nz * oz)
                if abs(den) < 1e-9:
                    ok &= num >= 0
                elif den < 0:
                    t = num / den
                    m = t > tmin
                    tmin = np.where(m, t, tmin)
                    fa = np.where(m, j, fa)
                else:
                    tmax = np.minimum(tmax, num / den)
            hit = ok & (tmin < tmax - 1e-6) & (tmin < best) & (tmin < vbest)
            for j, i_ in zip(*np.nonzero(hit)):
                s = float(tmin[j, i_])
                mx, my, mz = float(ox[j, i_]) + s * dm[0], float(oy[j, i_]) + s * dm[1], float(oz[j, i_]) + s * dm[2]
                nx, ny, nz, d, tex = P[int(fa[j, i_])]
                hyp = math.sqrt(nx * nx + ny * ny)
                if hyp < 1e-3:
                    u, v = mx - bb[0], my - bb[1]
                else:
                    ux, uy = ny / hyp, -nx / hyp
                    u = mx * ux + my * uy - min(x * ux + y * uy for x in (bb[0], bb[3]) for y in (bb[1], bb[4]))
                    v = (bb[5] - mz) / hyp
                r_ = tex(u, v) if tex else None
                if r_ is None:
                    continue
                wx = c * nx - sn * ny
                im.p(int(i_), int(j), tone(r_[0], r_[1] + nz * 0.6 - (1 - nz) * 0.6 - 0.5 * wx * (1 - 0.5 * nz), int(i_), int(j)))
                vbest[j, i_] = s
        if outline:
            im.outline()
        # the shadow on the ground, cast by the solids themselves (so a turned piece throws a turned shadow): light
        # from the top left and a little from the front. Marked with SHADOW pixels; the atlas dithers or drops them.
        gx, gy = c * X + sn * SY, -sn * X + c * SY
        ldx, ldy = c * -LIGHT[0] + sn * -LIGHT[1], -sn * -LIGHT[0] + c * -LIGHT[1]
        sh = np.zeros((H, W), dtype=bool)
        for i_, (kind, P, bb) in enumerate(self.prims):
            if i_ in veils:
                continue
            if kind == 'poly':
                tmin = np.full((H, W), 0.02)
                tmax = np.full((H, W), np.inf)
                ok = np.ones((H, W), dtype=bool)
                for nx, ny, nz, d, tex in P:
                    den = nx * ldx + ny * ldy + nz
                    num = d - (nx * gx + ny * gy)
                    if abs(den) < 1e-9:
                        ok &= num >= 0
                    elif den < 0:
                        tmin = np.maximum(tmin, num / den)
                    else:
                        tmax = np.minimum(tmax, num / den)
                sh |= ok & (tmin < tmax - 1e-6)
            else:
                cx, cy, z0, r, h = P[0], P[1], P[2], P[3], P[4]
                if kind != 'cyl':
                    r = r * 0.7
                ax_, ay_ = gx - cx, gy - cy
                qa = ldx * ldx + ldy * ldy
                qb = 2 * (ax_ * ldx + ay_ * ldy)
                qc = ax_ * ax_ + ay_ * ay_ - r * r
                disc = qb * qb - 4 * qa * qc
                sq = np.sqrt(np.maximum(disc, 0))
                t1, t2 = (-qb - sq) / (2 * qa), (-qb + sq) / (2 * qa)
                sh |= (disc > 0) & (np.maximum(t1, max(z0, 0.02)) < np.minimum(t2, z0 + h))
        for j in range(H):
            for i in range(W):
                if sh[j, i] and im.px[i, j][3] == 0:
                    im.px[i, j] = SHADOW
        fw, fd = fx1 - fx0, fy1 - fy0
        if k % 2:
            fw, fd = fw * 0.72, fd * 0.72
        return im, (max(1, int(round((fw - 3) / 16.0 + 0.45))), max(1, int(round((fd - 3) / 16.0 + 0.45))))


EXTRA = {}     # sprite name -> {'poly': footprint corners in pixels relative to the anchor (bottom centre), 'dir': k, 'base': name}


def foot_poly(model, k):
    th = k * math.pi / 4
    c, sn = math.cos(th), math.sin(th)
    B = model.bounds()
    f = model.foot or (B[0], B[1], B[3], B[4])
    pts = [(c * x - sn * y, sn * x + c * y) for x, y in ((f[0], f[1]), (f[2], f[1]), (f[2], f[3]), (f[0], f[3]))]
    cx = (min(p[0] for p in pts) + max(p[0] for p in pts)) / 2.0
    fy = max(p[1] for p in pts)
    return [(round(x - cx, 2), round(y - fy, 2)) for x, y in pts]


CHIM = {}                                                    # sprite name -> [dx from the foot point, height above the foot line] of its chimney mouth


def anchor(model, k, x, y, z):
    """Where the model point (x, y, z) lands in the sprite of direction k: (dx from the sprite's centre line, height above its bottom row)."""
    th = k * math.pi / 4
    c, sn = math.cos(th), math.sin(th)
    if k % 2 == 0:
        c, sn = float(round(c)), float(round(sn))
    B = model.bounds()
    rot = lambda x, y: (c * x - sn * y, sn * x + c * y)
    sys_ = []
    for p in model.prims:
        b = p[2]
        for xx in (b[0], b[3]):
            for yy in (b[1], b[4]):
                yw = rot(xx, yy)[1]
                sys_ += [yw - b[2], yw - b[5]]
    f = model.foot or (B[0], B[1], B[3], B[4])
    fc = [rot(xx, yy) for xx in (f[0], f[2]) for yy in (f[1], f[3])]
    cxw = (min(p[0] for p in fc) + max(p[0] for p in fc)) / 2.0
    bottom = int(math.ceil(max(max(p[1] for p in fc), max(sys_)) - 1e-6)) + 1
    xw, yw = rot(x, y)
    return [int(round(xw - cxw)), int(round(bottom - (yw - z)))]


def extent(model, k):
    """(sprite width, sprite height, (foot_w, foot_d) in tiles) of direction k without rendering: what render() would return."""
    th = k * math.pi / 4
    c, sn = math.cos(th), math.sin(th)
    if k % 2 == 0:
        c, sn = float(round(c)), float(round(sn))
    B = model.bounds()
    rot = lambda x, y: (c * x - sn * y, sn * x + c * y)
    xs, sys_ = [], []
    for p in model.prims:
        b = p[2]
        for x in (b[0], b[3]):
            for y in (b[1], b[4]):
                xw, yw = rot(x, y)
                xs.append(xw)
                sys_ += [yw - b[2], yw - b[5]]
    f = model.foot or (B[0], B[1], B[3], B[4])
    fc = [rot(x, y) for x in (f[0], f[2]) for y in (f[1], f[3])]
    fx0, fx1 = min(p[0] for p in fc), max(p[0] for p in fc)
    fy0, fy1 = min(p[1] for p in fc), max(p[1] for p in fc)
    cxw = (fx0 + fx1) / 2.0
    half = int(math.ceil(max(cxw - min(xs), max(xs) - cxw) - 1e-6)) + 1 + int(math.ceil(abs(LIGHT[0]) * B[5]))
    bottom = int(math.ceil(max(fy1, max(sys_)) - 1e-6)) + 1
    top = int(math.floor(min(sys_) + 1e-6)) - 1
    fw, fd = fx1 - fx0, fy1 - fy0
    if k % 2:
        fw, fd = fw * 0.72, fd * 0.72
    return 2 * half, bottom - top, (max(1, int(round((fw - 3) / 16.0 + 0.45))), max(1, int(round((fd - 3) / 16.0 + 0.45))))


def plan_of(model, thin, k, front, front0):
    """A house made deeper keeps its place on the map: `thin` is the model as the maps were planned with (its old, shallow
    body), `front`/`front0` the middle of the front edge on the ground in the new and in the old model. Returns what the map
    builder plans with (areas.py: cells, door, turning): the old footprint polygon and tile size, the old sprite height, and
    `shift`, the pixels the new sprite is moved by so that its front stands exactly where the old one stood."""
    a1, a0 = anchor(model, k, front[0], front[1], 0), anchor(thin, k, front0[0], front0[1], 0)
    w0, h0, foot0 = extent(thin, k)
    return {'poly': foot_poly(thin, k), 'foot': foot0, 'h': h0, 'shift': (a0[0] - a1[0], a1[1] - a0[1]),
            'deep': (int(round((model.foot[3] - model.foot[1] + 4) / 16.0)), int(round((thin.foot[3] - thin.foot[1] + 4) / 16.0)))}


DEEP_ONLY = None         # the sprites (names) that are rendered deepened; None: every view of every deepened house


def deep_views(model, *names):
    """Limits a deepened house (model.plan) to the views some map shows (DEEP_ONLY): in every other direction it is rendered as
    shallow as it first was. The sheet holds all eight views of every house, hardly one in ten of them is ever placed, and
    the deeper views of all of them would push the sheet over the 16384 px some browsers stop at. Such a view keeps the
    geometry of the deepened house (EXTRA: 'poly', 'plan'), so the maps are planned alike whichever views are listed, and
    is marked EXTRA[name]['flat_left']; export.py stops the build when one of them stands on a map."""
    if DEEP_ONLY is not None and getattr(model, 'plan', None):
        model.deep_dirs = set(k for k in range(8) for n in names if (n if k == 0 else '%s_%s' % (n, DIRS[k])) in DEEP_ONLY)


def view_model(model, k):
    """The model that shows `model` from direction k: itself, or its first shallow form (see deep_views)."""
    dd = getattr(model, 'deep_dirs', None)
    return model.plan[0] if dd is not None and k not in dd else model


def register8(reg, name, model, door=False, dirs=range(8), flat=False):
    """Registers a model in all eight directions: `name` faces south, `name_sw`, `name_w` ... the others."""
    for k in dirs:
        im, foot = model.render(k)
        nm = name if k == 0 else '%s_%s' % (name, DIRS[k])
        reg(nm, im, foot, flat=flat, door=door)
        mdl = view_model(model, k)
        EXTRA[nm] = {'poly': foot_poly(model, k), 'dir': k, 'base': name}
        if mdl is not model:
            EXTRA[nm]['flat_left'] = True
        if getattr(model, 'plan', None):                     # a deepened house: the footprint the maps are planned with
            EXTRA[nm]['plan'] = plan_of(model, model.plan[0], k, model.plan[1], model.plan[2])
        if getattr(mdl, 'chim', None):
            CHIM[nm] = anchor(mdl, k, *mdl.chim)
