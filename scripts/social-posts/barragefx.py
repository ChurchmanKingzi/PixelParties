"""Spell-Barrage (neues Format): ein Hero wirkt Zauber im Stakkato auf drei Gegner - kein Erklärtext, nur Ansager-Namen, Schadenszahlen, Combo-Zähler, Erschütterung und Hit-Flashes, die auf die Schläge der Musik fallen.
Tazune, the Angry Hot-Blood: „Die ersten zwei Male pro Zug, die er Schaden von eigenen Karten oder Effekten (auch Rückstoß) nähme, werden zu 0.“ - also schleudert er Zauber, die ihn selbst treffen, und lacht darüber:
Fireball (2 Ziele), Phoenix Tackle (Rückstoß 100 → 0), Chain Lightning (3 Ziele nacheinander), Armageddon (50 auf alles, auch auf ihn → 0).
Feuerball, Kettenblitz und Kartenzerfall sind Nachbauten der echten Spiel-Animationen (gamefx.py), Armageddon folgt `armageddon` aus app-fx-1 (Beben, dunkelroter Tonwert, wachsender Feuerball mit Druckringen, Flammen,
Feuerregen, Glut). Gleiche Schnittstelle wie WebShow."""
import math

import numpy as np
from PIL import Image, ImageDraw

import gamefx
from capfx import CaptionMixin, GOLD, GOLD_HL
from lunafx import flamme

P = 1.3                                                                                # Puls der Musik (Sekunden): die Einschläge liegen auf den Schlägen
RED = (255, 80, 60)
CYAN = (150, 230, 255)
SHIELD_ON = (255, 214, 64)
SHIELD_OFF = (70, 60, 80)


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def ease_out(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


class BarrageShow(CaptionMixin):
    CAPTIONS = []                                                                      # keine Untertitel in diesem Format
    CW, CH = 180, 252
    SLOT_X = [330, 540, 750]
    SLOT_Y = 1752
    ENEMY_HP0 = [400, 350, 300]
    LHAND, RHAND, CHEST = (17, 28), (42, 28), (30, 29)                                 # in Sprite-Zellen (Raster = Sprite-Pixel)
    # Treffer: (Zeit, Ziel-Index, Schaden)
    HITS = [(1 * P, 0, 150), (1 * P, 1, 150), (2 * P, 2, 200), (3 * P, 0, 200), (3.5 * P, 1, 150), (4 * P, 2, 100), (6 * P, 0, 50), (6 * P, 1, 50)]
    T_FB = 1 * P                                                                       # Fireball landet
    T_PH = 2 * P                                                                       # Phoenix Tackle landet
    T_CH = [3 * P, 3.5 * P, 4 * P]                                                     # Chain Lightning: drei Glieder
    T_ARM = 6 * P                                                                      # Armageddon schlägt ein
    ANN = [(0.12, 'FIREBALL!', (255, 200, 80), (140, 30, 0)), (1.6, 'PHOENIX TACKLE!', (255, 160, 60), (120, 20, 0)), (2.9, 'CHAIN LIGHTNING!', CYAN, (10, 40, 120)),
           (4.7, 'ARMAGEDDON!', (255, 244, 220), (200, 20, 20))]
    SND = {
        'fire':   [('elem_fire', -6), ('spell_cast', -9)],
        'big':    [('elem_fire', -4), ('attack_ram', -9)],
        'hit':    [('damage', -6), ('heavy_impact', -9)],
        'bolt':   [('elem_lightning', -5), ('damage', -9)],
        'ko':     [('creature_destroyed', -6)],
        'block':  [('ability_activate', -7), ('ping', -9)],
        'arm':    [('heavy_impact', -2), ('elem_fire', -3), ('critical_strike', -8)],
        'build':  [('booster_buildup', -6)],
        'pop':    [('ui_click', -14)],
    }

    def __init__(self, W, H, U, fps, loop, geom, D, seed=8):
        self.W, self.H, self.U, self.fps, self.loop, self.D = W, H, U, fps, loop, D
        self.g = geom
        self.ox, self.oy, self.gp = geom['grid']
        self.draw_text = geom['draw_text']
        self.sprite_origin = geom['sprite_origin']
        self._cache = {}
        base = geom['assets_dir']
        ld = lambda n: Image.open('%s/%s.png' % (base, n)).convert('RGBA')
        self.enemy = [ld('e%d' % (i + 1)).resize((self.CW, self.CH), Image.BOX) for i in range(3)]
        self.ko_t = {}
        for (t, k, d) in self.HITS:
            pass
        hp = list(self.ENEMY_HP0)
        for (t, k, d) in sorted(self.HITS):
            hp[k] -= d
            if hp[k] <= 0 and k not in self.ko_t:
                self.ko_t[k] = t + 0.1
        self.FLASHES = (0.0,)
        self.SHOCKS = (0.0, self.T_FB, self.T_PH, self.T_CH[0], self.T_CH[1], self.T_CH[2], self.T_ARM)
        self.TENSION_SHAKES = [(0.0, 7), (self.T_FB, 8), (self.T_PH, 11), (self.T_CH[0], 7), (self.T_CH[1], 7), (self.T_CH[2], 9)]
        self.T_GUST = 0.0
        self._fx = {}
        self._build_tiles()

    # ───────── Hilfen ─────────
    def _cp(self, x, y):
        return ((x - self.ox) / self.gp, (y - self.oy) / self.gp)

    def _ci(self, x, y):
        a, b = self._cp(x, y)
        return gamefx.rd(a), gamefx.rd(b)

    def pix_rect(self, d, x0, y0, x1, y1, col):
        d.rectangle([int(x0), int(y0), int(x1), int(y1)], fill=tuple(col) + (255,))

    def _dissolve(self, im, u, key):
        k = (key, int(u * 16))
        if k not in self._cache:
            U = self.U
            w, h = im.size
            a = np.asarray(im).copy()
            yy, xx = np.mgrid[0:h, 0:w]
            thr = np.array(gamefx.BAY8)[((yy // U) % 8), ((xx // U) % 8)] / 64.0
            a[..., 3] = np.where(thr >= int(u * 16) / 16.0, a[..., 3], 0)
            self._cache[k] = Image.fromarray(a, 'RGBA')
        return self._cache[k]

    def _card_at(self, canvas, im, x, y):
        U = self.U
        canvas.paste(im, (int(round((x - im.width / 2) / U) * U), int(round((y - im.height / 2) / U) * U)), im)

    def _build_tiles(self):
        rng = np.random.default_rng(9)
        self.tiles = []
        for k in range(3):
            ts = []
            w, h = self.enemy[k].size
            step = 14
            for ty in range(0, h, step):
                for tx in range(0, w, step):
                    cx, cy = tx + step / 2 - w / 2, ty + step / 2 - h / 2
                    n = math.hypot(cx, cy) or 1.0
                    sp = rng.uniform(200, 620)
                    ts.append(dict(img=self.enemy[k].crop((tx, ty, tx + step, ty + step)), x=tx - w / 2, y=ty - h / 2, vx=cx / n * sp + rng.uniform(-60, 60),
                                   vy=cy / n * sp * 0.8 - rng.uniform(150, 420), life=rng.uniform(0.7, 1.1)))
            self.tiles.append(ts)

    def hp(self, k, t):
        h = self.ENEMY_HP0[k]
        for (ts, kk, dmg) in self.HITS:
            if kk == k and t >= ts + 0.05:
                h -= dmg
        return max(0, h)

    def n_hits(self, t):
        return sum(1 for (ts, kk, dmg) in self.HITS if t >= ts + 0.05)

    def shield(self, t):
        return 2 - (1 if t >= self.T_PH + 0.05 else 0) - (1 if t >= self.T_ARM + 0.05 else 0)

    def _hand(self, which):
        c = {'l': self.LHAND, 'r': self.RHAND, 'c': self.CHEST}[which]
        return c

    def _target(self, k):
        return self._ci(self.SLOT_X[k], self.SLOT_Y)

    # ───────── Hintergrund: Takt-Blitze, Funken ─────────
    def draw_behind(self, canvas, f):
        t = f / float(self.fps)
        m = gamefx.Cells(canvas, self.ox, self.oy, self.gp)
        g = gamefx.R1(m)
        # Glut steigt auf, wird mit den Zaubern heftiger
        heat = 0.4 + 0.6 * smooth(t / 8.0)
        for k in range(int(40 * heat)):
            u = (t * 0.35 + k * 0.071) % 1.0
            x = 20 + (k * 233) % 1040
            sx, sy = self._ci(x + 14 * math.sin(t * 2 + k), self.H - u * 1500)
            g.put(sx, sy, [(255, 150, 40), (255, 90, 30), (255, 220, 100)][k % 3], 0.9 * (1 - u))

    # ───────── Feuerball-Überlagerung (Armageddon) ─────────
    def _grid(self):
        if 'grid' not in self._cache:
            gp, ox, oy = self.gp, self.ox, self.oy
            i0, i1 = int(math.floor(-ox / gp)) - 1, int(math.ceil((self.W - ox) / gp)) + 1
            j0, j1 = int(math.floor(-oy / gp)) - 1, int(math.ceil((self.H - oy) / gp)) + 1
            ii = np.arange(i0, i1)[None, :]
            jj = np.arange(j0, j1)[:, None]
            X = ox + (ii + 0.5) * gp
            Y = oy + (jj + 0.5) * gp
            bay = (np.array(gamefx.BAY4)[(jj % 4), (ii % 4)] + 0.5) / 16.0
            self._cache['grid'] = (i0, j0, X, Y, bay)
        return self._cache['grid']

    def _paste_cells(self, canvas, i0, j0, out):
        gp = self.gp
        im = Image.fromarray(out, 'RGBA').resize((out.shape[1] * gp, out.shape[0] * gp), Image.NEAREST)
        canvas.paste(im, (int(self.ox + i0 * gp), int(self.oy + j0 * gp)), im)

    def _fire_overlay(self, canvas, cx, cy, r, alpha):
        """Gestufter Feuerball in Rasterzellen, Deckung als Bayer-Dither (kein Alpha)."""
        i0, j0, X, Y, bay = self._grid()
        d = np.hypot(X - cx, Y - cy) / max(1.0, r)
        keep = (d <= 1.0) & (bay < alpha * np.clip(1.15 - d * 0.35, 0, 1))
        pal = np.array([(255, 248, 232), (251, 225, 129), (249, 172, 32), (248, 116, 32), (204, 43, 0), (120, 0, 0)], np.uint8)
        idx = np.digitize(d, [0.113, 0.283, 0.509, 0.764, 0.9])
        out = np.zeros(d.shape + (4,), np.uint8)
        out[..., :3] = pal[idx]
        out[..., 3] = np.where(keep, 255, 0)
        self._paste_cells(canvas, i0, j0, out)

    def _ring_overlay(self, canvas, cx, cy, rr, thick, col, alpha):
        i0, j0, X, Y, bay = self._grid()
        d = np.hypot(X - cx, Y - cy)
        keep = (np.abs(d - rr) < thick) & (bay < alpha)
        out = np.zeros(d.shape + (4,), np.uint8)
        out[..., :3] = col
        out[..., 3] = np.where(keep, 255, 0)
        self._paste_cells(canvas, i0, j0, out)

    # ───────── Zauber ─────────
    def _fx_objects(self):
        if 'fx' in self._fx:
            return self._fx['fx']
        gp = self.gp
        L, R, C = self._hand('l'), self._hand('r'), self._hand('c')
        T = [self._target(k) for k in range(3)]
        fb = [gamefx.Feuerball(L, T[0], tA=0.9, k=0.5, salt=31), gamefx.Feuerball(R, T[1], tA=0.9, k=0.5, salt=47)]
        ph = gamefx.Feuerball(C, T[2], tA=0.7, k=0.6, gr=1.8, salt=61)
        sky = [(T[0][0], gamefx.rd((40 - self.oy) / gp))]
        bolts = [gamefx.Kettenblitz(sky[0], T[0], step=1, k=0.6, salt=201, entlade=False),
                 gamefx.Kettenblitz(T[0], T[1], step=2, k=0.6, salt=202, entlade=False),
                 gamefx.Kettenblitz(T[1], T[2], step=3, k=0.6, salt=203, entlade=True)]
        self._fx['fx'] = (fb, ph, bolts)
        return self._fx['fx']

    def _draw_spells(self, canvas, d, t):
        m = gamefx.Cells(canvas, self.ox, self.oy, self.gp)
        g = gamefx.R1(m)
        fb, ph, bolts = self._fx_objects()
        for i, b in enumerate(fb):
            tau = t - (self.T_FB - 0.9)
            if tau >= 0:
                b.draw(m, tau)
        tau = t - (self.T_PH - 0.7)
        if tau >= 0:
            ph.draw(m, tau)
        for i, b in enumerate(bolts):
            tb = self.T_CH[i] - gamefx.LT
            if t >= tb:
                b.draw(m, t - tb)
        # Flammen an Tazunes Händen und Brust während der Zauber
        for (a, b) in [(0.0, 1.5), (1.5, 2.8), (2.8, 5.8), (4.7, 9.8)]:
            if a <= t < b:
                for k, w in enumerate(('l', 'r', 'c')):
                    cx, cy = self._hand(w)
                    hh = (5 + 3 * math.sin(t * 14 + k * 2)) * (1.6 if a >= 4.7 else 1.0)
                    flamme(g, cx, cy + 3, 7, hh * 1.4, 1.0, k * 1.7)
        # Armageddon
        self._armageddon(canvas, m, g, t)

    def _armageddon(self, canvas, m, g, t):
        ta = self.T_ARM
        cx, cy = self.sprite_origin[0] + self.CHEST[0] * self.gp, self.sprite_origin[1] + self.CHEST[1] * self.gp
        # Aufladen: Funken laufen zur Brust, das Brett bebt
        if ta - 1.7 <= t < ta:
            u = (t - (ta - 1.7)) / 1.7
            cc = self._cp(cx, cy)
            for k in range(30):
                ph = ((t / 0.35) + gamefx.H(7, k)) % 1.0
                an = gamefx.H(8, k) * 6.283
                r = (10 + 40 * gamefx.H(9, k)) * (1 - ph)
                g.put(cc[0] + math.cos(an) * r, cc[1] + math.sin(an) * r * 0.8, (255, 230, 150) if k % 2 else (255, 120, 40), 0.4 + 0.6 * u)
            rr = 6 + 10 * u
            g.disc(cc[0], cc[1], rr * 0.6, (255, 244, 220), 0.5 + 0.5 * u)
        tau = t - ta
        if tau < 0:
            return
        if tau < 1.6:
            r = 1700 * ease_out(min(1.0, tau / 0.85))
            al = 0.95 if tau < 0.5 else max(0.0, 0.95 * (1 - (tau - 0.5) / 1.1))
            self._fire_overlay(canvas, cx, cy, r, al)
            for i, col in enumerate([(255, 208, 102), (255, 125, 0), (255, 73, 26)]):                       # drei Druckringe
                rr = 1750 * ease_out(max(0.0, tau - 0.07 * i) / 0.95)
                if rr > 0 and tau < 1.2:
                    self._ring_overlay(canvas, cx, cy, rr, 3.0 * self.gp, col, max(0.0, 1 - tau / 1.2))
        # Flammen schlagen dort hoch, wo die Welle ankommt; Feuerregen; Glut
        targets = [(self.SLOT_X[k], self.SLOT_Y) for k in range(3)] + [(cx, cy + 150)]
        for ti, (x, y) in enumerate(targets):
            dist = math.hypot(x - cx, y - cy)
            td = tau - 0.85 * dist / 1700.0
            if 0 <= td < 1.3:
                tx, ty = self._ci(x, y)
                for q in range(5):
                    fu = (td - 0.05 * q) / 0.9
                    if 0 <= fu < 1:
                        hh = (10 + 12 * math.sin(math.pi * fu)) * (1.4 if ti == 3 else 1.0)
                        flamme(g, tx + (q - 2) * 3.5, ty + 6, 6, hh, 1.0 - 0.4 * fu, q + ti)
        if 0.25 <= tau < 2.2:
            for k in range(70):
                u = ((tau - 0.25 - 0.9 * gamefx.H(21, k)) / 0.5)
                if 0 <= u < 1:
                    x = 8 + 92 * gamefx.H(22, k)
                    y = -6 + 200 * u
                    g.line(x, y, x - 3, y + 7, (255, 125, 0) if k % 2 else (255, 208, 102), 1.0)
                    if u > 0.9:
                        g.disc(x, y + 7, 2, (255, 244, 220), 1.0)
        for k in range(40):
            u = ((tau - 0.3 * gamefx.H(31, k)) / 1.6)
            if 0 <= u < 1:
                x = 4 + 100 * gamefx.H(32, k)
                y = 180 - 120 * u * (0.5 + gamefx.H(33, k))
                g.put(x + 3 * math.sin(u * 8 + k), y, (249, 172, 32) if k % 2 else (255, 73, 26), 1 - u)

    # ───────── Gegner, Zahlen, Ansager, Zähler ─────────
    def _draw_enemies(self, canvas, d, t):
        for k, x in enumerate(self.SLOT_X):
            tin = 0.05 * k
            tko = self.ko_t.get(k)
            if tko is not None and t >= tko:
                tau = t - tko
                for p in self.tiles[k]:
                    if tau >= p['life']:
                        continue
                    if tau > p['life'] * 0.7 and (int(t * 30) & 1):
                        continue
                    xx = x + p['x'] + p['vx'] * tau
                    yy = self.SLOT_Y + p['y'] + p['vy'] * tau + 0.5 * 1200 * tau * tau
                    canvas.paste(p['img'], (int(round(xx / self.U) * self.U), int(round(yy / self.U) * self.U)), p['img'])
                if tau < 1.4 and int(t * 12) % 2 == 0:
                    self.draw_text(canvas, 'K.O.', 6, (x, self.SLOT_Y - 40 - 40 * smooth(tau / 1.4)), color=(255, 244, 170), outline=(150, 20, 20), shadow=None)
                continue
            if t < tin:
                continue
            im = self.enemy[k]
            if t < tin + 0.5:
                im = self._dissolve(im, 1.0 - (t - tin) / 0.5, ('en', k, int((t - tin) * 16)))
            dx = 0
            for (ts, kk, dmg) in self.HITS:
                if kk == k and 0 <= t - ts < 0.35:
                    dx = 10 if int(t * 30) % 2 else -10
            self._card_at(canvas, im, x + dx, self.SLOT_Y)
            # HP-Leiste
            hp = self.hp(k, t)
            frac = hp / float(self.ENEMY_HP0[k])
            hot = any(kk == k and 0 <= t - ts - 0.05 < 0.4 and int(t * 20) % 2 == 0 for (ts, kk, dmg) in self.HITS)
            self.draw_text(canvas, str(hp), 4, (x, self.SLOT_Y - 156), color=(255, 255, 255) if hot else GOLD, outline=None, shadow=(60, 30, 0))
            self.pix_rect(d, x - 80, self.SLOT_Y - 134, x + 80, self.SLOT_Y - 120, (20, 10, 30))
            self.pix_rect(d, x - 78, self.SLOT_Y - 132, x - 78 + int(156 * frac), self.SLOT_Y - 122, (90, 220, 110) if frac > 0.5 else (240, 200, 60) if frac > 0.25 else (240, 70, 60))
        # Schadenszahlen
        for (ts, k, dmg) in self.HITS:
            tau = t - (ts + 0.05)
            if 0 <= tau < 0.9:
                self.draw_text(canvas, '-%d' % dmg, 7, (self.SLOT_X[k], self.SLOT_Y - 210 - 60 * smooth(tau / 0.9)), color=(255, 244, 220), outline=(210, 20, 40), shadow=None)

    def _announcer(self, canvas, t):
        for (ts, text, col, outl) in self.ANN:
            tau = t - ts
            if not (0 <= tau < 1.1):
                continue
            # größtes ganzzahliges Maß, das hineinpasst; Einlauf: erst größer, dann in Stufen auf Endgröße
            sc = 10
            while sc > 4 and self._tw(text, sc) > 980:
                sc -= 1
            pop = 2 if tau < 0.06 else 1 if tau < 0.12 else 0
            y = 1030 - (0 if tau < 0.8 else int((tau - 0.8) * 60))
            if tau > 0.8 and int(t * 30) % 2:
                continue
            self.draw_text(canvas, text, sc + pop, (540 + (6 if tau < 0.09 else 0), y), color=col, outline=outl, shadow=None)

    def _draw_hud(self, canvas, d, t):
        # Hook oben: drei Wörter, je einen Schlag lang, groß
        for (t0, t1, hook) in ((0.0, 0.5 * P, '3 OPPONENTS.'), (0.5 * P, 1.0 * P, '4 SPELLS.'), (1.0 * P, 1.6 * P, '0 SURVIVORS.')):
            if t0 <= t < t1:
                tau = t - t0
                sc = 9 if tau > 0.08 else 10
                self.draw_text(canvas, hook, sc, (540, 84), color=(255, 255, 255) if tau > 0.1 else (255, 230, 120), outline=(20, 10, 30), shadow=None)
        # Schutzschild gegen eigenen Schaden
        self.draw_text(canvas, 'SELF-DAMAGE SHIELD', 2, (190, 120), color=(255, 230, 160), outline=None, shadow=(60, 30, 0))
        sh = self.shield(t)
        for i in range(2):
            on = i < sh
            x0 = 62 + i * 58
            used_now = (i == sh) and any(0 <= t - tt < 0.4 and int(t * 20) % 2 == 0 for tt in (self.T_PH, self.T_ARM))
            col = (255, 255, 255) if used_now else (SHIELD_ON if on else SHIELD_OFF)
            self.pix_rect(d, x0 - 3, 136, x0 + 45, 184, (20, 10, 30))
            self.pix_rect(d, x0, 139, x0 + 42, 181, col)
        # Treffer-Zähler
        n = self.n_hits(t)
        if n:
            hot = any(0 <= t - ts - 0.05 < 0.3 and int(t * 20) % 2 == 0 for (ts, k, dmg) in self.HITS)
            self.draw_text(canvas, 'HITS', 3, (940, 120), color=(255, 255, 255), outline=None, shadow=(20, 10, 30))
            self.draw_text(canvas, 'x%d' % n, 9, (935, 175), color=(255, 255, 255) if hot else GOLD, outline=(40, 20, 0), shadow=None)
        # Rückstoß / Schaden an Tazune: erst rot, dann 0
        for (tt, val) in ((self.T_PH + 0.05, 100), (self.T_ARM + 0.05, 50)):
            tau = t - tt
            if 0 <= tau < 1.3:
                x, y = 760, 560 - 40 * smooth(tau / 1.3)
                if tau < 0.25:
                    self.draw_text(canvas, '-%d' % val, 8, (x, y), color=(255, 90, 90), outline=(60, 0, 0), shadow=None)
                else:
                    self.draw_text(canvas, '0', 9, (x, y), color=(255, 255, 255), outline=(20, 120, 220), shadow=None)
                    self.draw_text(canvas, 'SHIELDED!', 3, (x, y + 70), color=(255, 230, 160), outline=None, shadow=(60, 30, 0))
        # Nach dem Finale
        if t >= self.T_ARM + 1.5:
            tau = t - (self.T_ARM + 1.5)
            if tau < 2.4 and int(t * 10) % 3:
                self.draw_text(canvas, 'UNHARMED!', 8, (540, 1010), color=(255, 244, 170), outline=(200, 30, 20), shadow=None)
        if t >= self.T_ARM + 3.6:
            self.draw_text(canvas, 'WHICH HERO NEXT?', 5, (540, 1010), color=(255, 255, 255), outline=(20, 10, 30), shadow=None)

    def draw_front(self, canvas, f):
        t = f / float(self.fps)
        d = ImageDraw.Draw(canvas)
        self._draw_enemies(canvas, d, t)
        d = ImageDraw.Draw(canvas)
        self._draw_spells(canvas, d, t)
        d = ImageDraw.Draw(canvas)
        self._announcer(canvas, t)
        self._draw_hud(canvas, ImageDraw.Draw(canvas), t)

    # ───────── Interface ─────────
    def draw_logo(self, canvas, f):
        lx, ly, lw, lh = self.g['logo_rect']
        canvas.paste(self.g['logo_img'], (int(lx), int(ly)), self.g['logo_img'])

    def draw_badge(self, canvas, f):
        bx, by, bw, bh = self.g['badge_rect']
        canvas.paste(self.g['badge_img'], (bx, by), self.g['badge_img'])

    def plate_dx(self, f):
        t = f / float(self.fps)
        dx = 0.0
        for tg, a in self.TENSION_SHAKES:
            tau = t - tg
            if tau >= 0:
                dx += a * math.exp(-tau / 0.22) * math.cos(2 * math.pi * 7 * tau)
        # Beben vor und während Armageddon
        ta = self.T_ARM
        if ta - 1.7 <= t < ta:
            u = (t - (ta - 1.7)) / 1.7
            dx += (2 + 10 * u) * math.sin(t * 60)
        elif ta <= t < ta + 1.6:
            dx += 18 * (1 - (t - ta) / 1.6) * math.sin(t * 70)
        return int(round(dx / self.U)) * self.U

    def sprite_dx(self, f):
        return int(round(0.5 * self.plate_dx(f) / self.U)) * self.U

    def hide_sprite(self, f):
        return False

    def post_fx(self, img, f):
        t = f / float(self.fps)
        fl = 0.0
        for tg in (0.0,):
            if 0 <= t - tg < 0.25:
                fl = max(fl, 0.5 * math.exp(-(t - tg) / 0.08))
        for ts in (self.T_FB, self.T_PH, self.T_CH[0], self.T_CH[1], self.T_CH[2]):
            if 0 <= t - ts < 0.2:
                fl = max(fl, 0.28 * math.exp(-(t - ts) / 0.06))
        if 0 <= t - self.T_ARM < 0.5:
            fl = max(fl, 0.85 * math.exp(-(t - self.T_ARM) / 0.14))
        tint = 0.0
        if self.T_ARM - 1.7 <= t < self.T_ARM:
            tint = 0.38 * smooth((t - (self.T_ARM - 1.7)) / 1.2)
        elif self.T_ARM <= t < self.T_ARM + 2.0:
            tint = 0.38 * (1 - (t - self.T_ARM) / 2.0)
        if fl <= 0 and tint <= 0:
            return img
        arr = np.asarray(img).astype(np.float32)
        if tint > 0:
            arr = arr * (1 - tint) + np.array([110.0, 12.0, 8.0], np.float32) * tint
        if fl > 0:
            arr = arr * (1 - fl) + 255.0 * fl
        return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), 'RGB')

    def opener_fx(self, img, f, t_gust=None):
        return img

    def closer_fx(self, img, f):
        t = f / float(self.fps)
        if t < self.D - 0.8:
            return img
        a = 0.42 * ((t - (self.D - 0.8)) / 0.8) ** 2
        return Image.blend(img.convert('RGB'), Image.new('RGB', img.size, (255, 255, 255)), a) if a > 0 else img

    # ───────── Soundeffekte ─────────
    def sfx_events(self):
        ev = []

        def add(t, kind):
            for item in self.SND[kind]:
                ev.append((t, item[0], item[1]) + tuple(item[2:]))
        add(self.T_FB - 0.9, 'fire'); add(self.T_FB, 'hit')
        add(self.T_PH - 0.7, 'big'); add(self.T_PH, 'hit'); add(self.T_PH + 0.05, 'block')
        for tc in self.T_CH:
            add(tc, 'bolt')
        add(self.T_ARM - 1.7, 'build'); add(self.T_ARM, 'arm'); add(self.T_ARM + 0.05, 'block')
        for k, tk in self.ko_t.items():
            add(tk, 'ko')
        for (ts, text, col, outl) in self.ANN:
            add(ts, 'pop')
        return sorted(ev)
