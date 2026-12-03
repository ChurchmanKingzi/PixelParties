"""Spell-Barrage (neues Format): ein Hero wirkt Zauber im Dauerfeuer auf drei Gegner-Plätze - kein Erklärtext, nur Ansager-Namen, Schadenszahlen, Combo-Zähler, Erschütterung und Hit-Flashes, die auf die Schläge der Musik fallen.
Die Zauber warten nicht aufeinander: alle 0,33 s (später alle 0,16 s) schlägt der nächste ein, Flüge und Einschläge überlappen. Fällt ein Gegner, rückt sofort der nächste nach.
Tazune, the Angry Hot-Blood: „Die ersten zwei Male pro Zug, die er Schaden von eigenen Karten oder Effekten (auch Rückstoß) nähme, werden zu 0.“ - also schleudert er sich selbst in den Gegner (Phoenix Tackle, echter
Rammangriff mit Rückstoß 100 → 0) und zündet zum Schluss Armageddon (50 auf alles, auch auf ihn → 0).
Fireball, Chain Lightning, Magic Arrows, Magic Hammer (Wurf und Aufprall) und Dance of the Flame Pillars sind Nachbauten der echten Spiel-Animationen (gamefx.py, lunafx.py); Armageddon folgt `armageddon` aus
app-fx-1 (Beben, dunkelroter Tonwert, wachsender Feuerball mit Druckringen, Flammen, Feuerregen, Glut). Gleiche Schnittstelle wie WebShow."""
import math

import numpy as np
from PIL import Image, ImageDraw

import gamefx
from capfx import CaptionMixin, GOLD, GOLD_HL
from lunafx import flamme, Saeule

P = 1.3                                                                                # Puls der Musik (Sekunden): große Schläge liegen alle P auf dem Takt
Q = P / 4.0                                                                            # Viertel: Grundtakt des Dauerfeuers
CYAN = (150, 230, 255)
SHIELD_ON = (255, 214, 64)
SHIELD_OFF = (70, 60, 80)
HP_LIST = [400, 350, 300, 400, 450, 400, 450, 500, 400]                                # Gon, Tempeste, Sol Rym, Broghan, Heragas, Ida, Nero Zira, Thorad, Kazena
NAME_COL = {'fireball': ((255, 200, 80), (140, 30, 0)), 'arrows': ((255, 240, 150), (120, 70, 0)), 'chain': (CYAN, (10, 40, 120)), 'pillar': ((255, 150, 60), (110, 20, 0)),
            'hammer': ((255, 220, 120), (90, 50, 0)), 'ram': ((255, 120, 70), (120, 10, 0)), 'arm': ((255, 244, 220), (200, 20, 20))}
NAME_TXT = {'fireball': 'FIREBALL!', 'arrows': 'MAGIC ARROWS!', 'chain': 'CHAIN LIGHTNING!', 'pillar': 'FLAME PILLARS!', 'hammer': 'MAGIC HAMMER!', 'ram': 'PHOENIX TACKLE!', 'arm': 'ARMAGEDDON!'}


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
    LHAND, RHAND, CHEST = (17, 28), (42, 28), (30, 29)                                 # in Sprite-Zellen (Raster = Sprite-Pixel)
    T_RAM = 4 * P                                                                      # Phoenix Tackle: Aufprall
    RAM_OUT, RAM_HOLD, RAM_BACK = 0.30, 0.14, 0.36
    T_ARM = 7 * P                                                                      # Armageddon schlägt ein
    FLIGHT = {'fireball': 0.55, 'arrows': 0.5, 'hammer': 0.45, 'chain': gamefx.LT, 'pillar': 0.18}
    DMG = {'arrows': 100, 'hammer': 150, 'pillar': 120}
    CHAIN_DMG = (200, 150, 100)
    ROT = ['fireball', 'arrows', 'chain', 'pillar', 'hammer', 'fireball', 'arrows', 'hammer']
    SND = {
        'fireball': [('elem_fire', -10)],
        'arrows':   [('projectile', -10)],
        'hammer':   [('spell_cast', -9)],
        'chain':    [('elem_lightning', -8)],
        'pillar':   [('elem_fire', -11)],
        'hit':      [('damage', -11)],
        'ko':       [('creature_destroyed', -10)],
        'ram':      [('attack_ram', -4), ('elem_fire', -6)],
        'ramhit':   [('heavy_impact', -2), ('critical_strike', -7)],
        'block':    [('ability_activate', -7), ('ping', -9)],
        'arm':      [('heavy_impact', -2), ('elem_fire', -3), ('critical_strike', -8)],
        'build':    [('booster_buildup', -6)],
    }

    def __init__(self, W, H, U, fps, loop, geom, D, seed=8):
        self.W, self.H, self.U, self.fps, self.loop, self.D = W, H, U, fps, loop, D
        self.g = geom
        self.ox, self.oy, self.gp = geom['grid']
        self.draw_text = geom['draw_text']
        self.sprite_origin = geom['sprite_origin']
        self.hero_fn = geom['hero_fn']
        self.sprite_h = geom['sprite_h']
        self._cache = {}
        base = geom['assets_dir']
        ld = lambda n: Image.open('%s/%s.png' % (base, n)).convert('RGBA')
        self.enemy = [ld('e%d' % (i + 1)).resize((self.CW, self.CH), Image.BOX) for i in range(9)]
        self.RAM_T0 = self.T_RAM - self.RAM_OUT
        self.RAM_T1 = self.T_RAM + self.RAM_HOLD + self.RAM_BACK
        self._plan()
        self.FLASHES = (0.0,)
        self.SHOCKS = (0.0, self.T_RAM, self.T_ARM)
        self.TENSION_SHAKES = [(0.0, 6)] + [(e['imp'], 4) for e in self.events if e['kind'] in ('fireball', 'hammer')][::2] + [(self.T_RAM, 16), (self.T_ARM, 10)]
        self.T_GUST = 0.0
        self._fx = {}
        self._tiles = {}

    # ───────── Plan: Zauber, Treffer, Gegner ─────────
    def _plan(self):
        """Erzeugt die ganze Zeitleiste im Voraus: Zauber (überlappend), Treffer, Gegner-Folgen. Deterministisch."""
        ticks = []
        t = 2 * Q
        while t <= 4.56:
            ticks.append(t); t += Q
        t = 4.875
        while t <= 5.75:
            ticks.append(t); t += Q
        t = 5.85
        while t <= 8.8:
            ticks.append(t); t += Q / 2.0
        slots = []
        for k in range(3):
            cur = dict(card=k, arrive=0.05 * k, hp0=HP_LIST[k], hits=[], ko=None)
            slots.append(dict(seq=[cur], cur=cur, ready=0.5 + 0.05 * k, n=1, k=k))
        self.slots = slots
        self.events, self.hits = [], []
        cnt = [0]

        def alive(t_imp):
            return [s for s in slots if s['cur'] is not None and s['cur']['ko'] is None and s['ready'] <= t_imp]

        def hit(s, t_hit, dmg):
            cur = s['cur']
            cur['hits'].append((t_hit, dmg))
            self.hits.append((t_hit, s['k'], dmg))
            tot = sum(d for (tt, d) in cur['hits'])
            if tot >= cur['hp0'] and cur['ko'] is None:
                cur['ko'] = t_hit + 0.08
                tn = cur['ko'] + 0.5
                if tn < self.T_ARM + 0.05:
                    nc = (s['k'] + 3 * s['n']) % 9
                    s['n'] += 1
                    nxt = dict(card=nc, arrive=tn, hp0=HP_LIST[nc], hits=[], ko=None)
                    s['seq'].append(nxt)
                    s['cur'] = nxt
                    s['ready'] = tn + 0.4
                else:
                    s['cur'] = None

        ram_done = False
        for i, t_imp in enumerate(ticks):
            if not ram_done and t_imp >= self.T_RAM:
                ram_done = True
                al = alive(self.T_RAM)
                tgt = next((s for s in al if s['k'] == 1), al[0] if al else None)
                if tgt is not None:
                    hit(tgt, self.T_RAM, 300)
                    self.events.append(dict(kind='ram', launch=self.RAM_T0, imp=self.T_RAM, hits=[(tgt['k'], 300, self.T_RAM)], src='c'))
            kind = self.ROT[i % len(self.ROT)]
            if self.RAM_T0 - 0.15 <= t_imp - self.FLIGHT.get(kind, 0.5) <= self.RAM_T1:
                kind = 'chain' if i % 2 == 0 else 'pillar'
            al = alive(t_imp)
            if not al:
                continue
            if kind == 'fireball':
                a = al[cnt[0] % len(al)]
                cnt[0] += 1
                tg = [a] + ([al[(al.index(a) + 1) % len(al)]] if len(al) > 1 else [])
                hs = [(s['k'], 150, t_imp) for s in tg]
                for s in tg:
                    hit(s, t_imp, 150)
                self.events.append(dict(kind=kind, launch=t_imp - self.FLIGHT[kind], imp=t_imp, hits=hs, src='lr'))
            elif kind == 'chain':
                order = sorted(al, key=lambda s: s['k'])
                if cnt[0] % 2:
                    order = order[::-1]
                cnt[0] += 1
                hs = []
                for j, s in enumerate(order[:3]):
                    th = t_imp + j * Q
                    hit(s, th, self.CHAIN_DMG[j])
                    hs.append((s['k'], self.CHAIN_DMG[j], th))
                self.events.append(dict(kind=kind, launch=t_imp - self.FLIGHT[kind], imp=t_imp, hits=hs, src='sky', chain=[s['k'] for s in order[:3]]))
            else:
                a = al[cnt[0] % len(al)]
                cnt[0] += 1
                dmg = self.DMG[kind]
                hit(a, t_imp, dmg)
                self.events.append(dict(kind=kind, launch=t_imp - self.FLIGHT[kind], imp=t_imp, hits=[(a['k'], dmg, t_imp)], src='r' if (i % 2) else 'l'))
        for s in slots:                                                               # Armageddon: alles, was noch steht, fällt
            cur = s['cur']
            if cur is not None and cur['ko'] is None:
                cur['ko'] = self.T_ARM + 0.12 + 0.05 * s['k']
                cur['hits'].append((self.T_ARM + 0.1, 99999))
        self.events.append(dict(kind='arm', launch=self.T_ARM - 1.7, imp=self.T_ARM, hits=[], src='c'))
        self.events.sort(key=lambda e: e['imp'])
        self.hits.sort()
        self.kos = sorted((o['ko'], s['k'], o['card']) for s in slots for o in s['seq'] if o['ko'] is not None)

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

    def _tiles_for(self, card):
        if card not in self._tiles:
            rng = np.random.default_rng(9 + card)
            ts = []
            w, h = self.enemy[card].size
            step = 14
            for ty in range(0, h, step):
                for tx in range(0, w, step):
                    cx, cy = tx + step / 2 - w / 2, ty + step / 2 - h / 2
                    n = math.hypot(cx, cy) or 1.0
                    sp = rng.uniform(200, 620)
                    ts.append(dict(img=self.enemy[card].crop((tx, ty, tx + step, ty + step)), x=tx - w / 2, y=ty - h / 2, vx=cx / n * sp + rng.uniform(-60, 60),
                                   vy=cy / n * sp * 0.8 - rng.uniform(150, 420), life=rng.uniform(0.5, 0.8)))
            self._tiles[card] = ts
        return self._tiles[card]

    def n_hits(self, t):
        return sum(1 for (th, k, d) in self.hits if t >= th + 0.05 and d < 99999)

    def n_ko(self, t):
        return sum(1 for (tk, k, c) in self.kos if t >= tk)

    def shield(self, t):
        return 2 - (1 if t >= self.T_RAM + 0.05 else 0) - (1 if t >= self.T_ARM + 0.05 else 0)

    def _target(self, k):
        return self._ci(self.SLOT_X[k], self.SLOT_Y)

    def ram_phase(self, t):
        """(Phase, Fortschritt 0…1) des Rammangriffs oder None."""
        if self.RAM_T0 <= t < self.T_RAM:
            return 'out', (t - self.RAM_T0) / self.RAM_OUT
        if self.T_RAM <= t < self.T_RAM + self.RAM_HOLD:
            return 'hold', (t - self.T_RAM) / self.RAM_HOLD
        if self.T_RAM + self.RAM_HOLD <= t < self.RAM_T1:
            return 'back', (t - self.T_RAM - self.RAM_HOLD) / self.RAM_BACK
        return None

    # ───────── Hintergrund ─────────
    def draw_behind(self, canvas, f):
        t = f / float(self.fps)
        m = gamefx.Cells(canvas, self.ox, self.oy, self.gp)
        g = gamefx.R1(m)
        heat = 0.4 + 0.6 * smooth(t / 8.0)
        for k in range(int(40 * heat)):
            u = (t * 0.35 + k * 0.071) % 1.0
            x = 20 + (k * 233) % 1040
            sx, sy = self._ci(x + 14 * math.sin(t * 2 + k), self.H - u * 1500)
            g.put(sx, sy, [(255, 150, 40), (255, 90, 30), (255, 220, 100)][k % 3], 0.9 * (1 - u))

    # ───────── Überlagerungen (ganzes Bild in Rasterzellen) ─────────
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
    def _objs(self, i, e):
        key = ('ev', i)
        if key in self._fx:
            return self._fx[key]
        gp = self.gp
        kind = e['kind']
        T = [self._target(k) for k in range(3)]
        L, R, C = self.LHAND, self.RHAND, self.CHEST
        o = {}
        if kind == 'fireball':
            srcs = [L, R]
            o['balls'] = [gamefx.Feuerball(srcs[(j + i) % 2], T[h[0]], tA=self.FLIGHT['fireball'], k=0.5, salt=31 + 7 * i + j) for j, h in enumerate(e['hits'])]
        elif kind == 'arrows':
            h = e['hits'][0]
            src = L if e['src'] == 'l' else R
            o['arrows'] = [gamefx.Geschoss('pfeil', src, (T[h[0]][0] + (j - 1.5) * 4, T[h[0]][1] - 3), self.FLIGHT['arrows'], t0=0.045 * j, R=7, schweif=False, salt=6 + j + 3 * i, va=1) for j in range(4)]
            o['cut'] = [gamefx.Schnitt(T[h[0]][0] + (j - 1) * 3, T[h[0]][1], 10, krit=False, salt=31 + j + 5 * i) for j in range(2)]
        elif kind == 'hammer':
            h = e['hits'][0]
            o['hammer'] = gamefx.Geschoss('hammer', C, T[h[0]], self.FLIGHT['hammer'] / 0.85, t0=0.0, R=10, salt=9 + i)
            o['hit'] = gamefx.HammerHit(T[h[0]][0], T[h[0]][1], self.CW / float(gp), salt=13 + i, I=0.9)
        elif kind == 'chain':
            ks = e['chain']
            pts = [(T[ks[0]][0], gamefx.rd((30 - self.oy) / gp))] + [T[k] for k in ks]
            o['bolts'] = [gamefx.Kettenblitz(pts[j], pts[j + 1], step=j + 1, k=0.6, salt=201 + 11 * i + j, entlade=(j == len(ks) - 1)) for j in range(len(ks))]
        elif kind == 'pillar':
            h = e['hits'][0]
            o['pillar'] = Saeule(T[h[0]][0], T[h[0]][1], self.CW / float(gp), self.CH / float(gp), salt=11 + 5 * i, mul=2.0)
        self._fx[key] = o
        return o

    def _draw_spells(self, canvas, d, t):
        m = gamefx.Cells(canvas, self.ox, self.oy, self.gp)
        g = gamefx.R1(m)
        ram = self.ram_phase(t)
        for i, e in enumerate(self.events):
            kind = e['kind']
            if kind in ('ram', 'arm'):
                continue
            if t < e['launch'] - 0.01 or t > e['imp'] + 2.2:
                continue
            o = self._objs(i, e)
            tau = t - e['launch']
            if kind == 'fireball':
                for b in o['balls']:
                    b.draw(m, tau)
            elif kind == 'arrows':
                for a in o['arrows']:
                    a.draw(m, tau)
                for j, c in enumerate(o['cut']):
                    c.draw(m, tau - self.FLIGHT['arrows'] * 0.85 - 0.03 * j)
            elif kind == 'hammer':
                o['hammer'].draw(m, tau)
                o['hit'].draw(m, t - e['imp'])
            elif kind == 'chain':
                for j, b in enumerate(o['bolts']):
                    b.draw(m, t - (e['imp'] + j * Q - gamefx.LT))
            elif kind == 'pillar':
                o['pillar'].draw(m, t - (e['imp'] - 0.18))
        if ram is None and t < self.T_ARM + 0.6:                                      # Flammen an Händen und Brust, solange er schießt
            for k, w in enumerate((self.LHAND, self.RHAND, self.CHEST)):
                cx, cy = w
                hh = (5 + 3 * math.sin(t * 14 + k * 2)) * (1.7 if t > 5.8 else 1.0)
                flamme(g, cx, cy + 3, 7, hh * 1.4, 1.0, k * 1.7)
        self._armageddon(canvas, m, g, t)

    def _armageddon(self, canvas, m, g, t):
        ta = self.T_ARM
        cx, cy = self.sprite_origin[0] + self.CHEST[0] * self.gp, self.sprite_origin[1] + self.CHEST[1] * self.gp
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
            for i, col in enumerate([(255, 208, 102), (255, 125, 0), (255, 73, 26)]):
                rr = 1750 * ease_out(max(0.0, tau - 0.07 * i) / 0.95)
                if rr > 0 and tau < 1.2:
                    self._ring_overlay(canvas, cx, cy, rr, 3.0 * self.gp, col, max(0.0, 1 - tau / 1.2))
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

    # ───────── Rammangriff (Phoenix Tackle) ─────────
    def _ram_dy(self, t):
        ph = self.ram_phase(t)
        if ph is None:
            return None
        home_c = self.sprite_origin[1] + self.sprite_h * self.gp / 2.0
        dy_tot = (self.SLOT_Y - 215) - home_c
        kind, u = ph
        e = u ** 2.0 if kind == 'out' else 1.0 if kind == 'hold' else (1 - u) ** 2
        return dy_tot * e

    def _draw_ram(self, canvas, d, t, dxs):
        dy = self._ram_dy(t)
        if dy is None:
            return
        gp, U = self.gp, self.U
        idx = int(t * 1000.0 / 90) % 48
        im, pad = self.hero_fn(idx)
        sx, sy = self.sprite_origin
        m = gamefx.Cells(canvas, self.ox, self.oy, gp)
        g = gamefx.R1(m)
        kind = self.ram_phase(t)[0]
        if kind in ('out', 'back'):                                                   # Nachbilder (gedithert) entlang des Wegs
            for q, uu in enumerate((0.5, 0.7, 0.88)):
                dq = self._ram_dy(t - 0.035 * (q + 1))
                if dq is not None:
                    ghost = self._dissolve(im, uu, ('gh', idx, q))
                    canvas.paste(ghost, (int(round((sx - pad + dxs) / U) * U), int(round((sy - pad + dq) / U) * U)), ghost)
        if kind in ('out', 'hold'):                                                   # Flammen schlagen hinter ihm nach oben
            for k in range(7):
                flamme(g, 30 + (k - 3) * 4.2, dy / gp + 14 + 3 * (k % 2), 6, 14 + 5 * math.sin(t * 20 + k), 1.0, k * 1.3)
        canvas.paste(im, (int(round((sx - pad + dxs) / U) * U), int(round((sy - pad + dy) / U) * U)), im)
        tau = t - self.T_RAM
        if 0 <= tau < 1.2:                                                            # Aufprall: Hammer-Aufschlag im mittleren Platz
            if 'rh' not in self._fx:
                tc = self._target(1)
                self._fx['rh'] = gamefx.HammerHit(tc[0], tc[1], self.CW / float(gp), salt=77, I=1.0)
            self._fx['rh'].draw(m, tau)

    # ───────── Gegner, Zahlen, Ansager, Zähler ─────────
    def _draw_enemies(self, canvas, d, t):
        for s in self.slots:
            k = s['k']
            x = self.SLOT_X[k]
            for o in s['seq']:
                if t < o['arrive']:
                    continue
                tko = o['ko']
                if tko is not None and t >= tko:
                    tau = t - tko
                    if tau > 1.0:
                        continue
                    for p in self._tiles_for(o['card']):
                        if tau >= p['life']:
                            continue
                        if tau > p['life'] * 0.7 and (int(t * 30) & 1):
                            continue
                        xx = x + p['x'] + p['vx'] * tau
                        yy = self.SLOT_Y + p['y'] + p['vy'] * tau + 0.5 * 1200 * tau * tau
                        canvas.paste(p['img'], (int(round(xx / self.U) * self.U), int(round(yy / self.U) * self.U)), p['img'])
                    if tau < 0.55 and int(t * 15) % 2 == 0:
                        self.draw_text(canvas, 'K.O.', 5, (x, self.SLOT_Y - 20 - 50 * smooth(tau / 0.55)), color=(255, 244, 170), outline=(150, 20, 20), shadow=None)
                    continue
                im = self.enemy[o['card']]
                if t < o['arrive'] + 0.35:
                    im = self._dissolve(im, 1.0 - (t - o['arrive']) / 0.35, ('en', o['card'], int((t - o['arrive']) * 16)))
                dx = 0
                for (th, dmg) in o['hits']:
                    if 0 <= t - th < 0.2:
                        dx = 8 if int(t * 30) % 2 else -8
                self._card_at(canvas, im, x + dx, self.SLOT_Y)
                hp = max(0, o['hp0'] - sum(dm for (th, dm) in o['hits'] if t >= th + 0.05))
                frac = hp / float(o['hp0'])
                self.draw_text(canvas, str(hp), 3, (x, self.SLOT_Y - 150), color=GOLD, outline=None, shadow=(60, 30, 0))
                self.pix_rect(d, x - 80, self.SLOT_Y - 134, x + 80, self.SLOT_Y - 122, (20, 10, 30))
                self.pix_rect(d, x - 78, self.SLOT_Y - 132, x - 78 + int(156 * frac), self.SLOT_Y - 124, (90, 220, 110) if frac > 0.5 else (240, 200, 60) if frac > 0.25 else (240, 70, 60))
        for (th, k, dmg) in self.hits:                                                # Schadenszahlen
            tau = t - (th + 0.05)
            if 0 <= tau < 0.7 and dmg < 99999:
                jx = (gamefx.H(int(th * 100), k) - 0.5) * 90
                self.draw_text(canvas, '-%d' % dmg, 5, (self.SLOT_X[k] + jx, self.SLOT_Y - 215 - 60 * smooth(tau / 0.7)), color=(255, 244, 220), outline=(210, 20, 40), shadow=None)

    def _announcer(self, canvas, t):
        recent = [e for i, e in enumerate(self.events) if e['launch'] <= t < e['launch'] + 1.3 and (e['kind'] in ('ram', 'arm') or e['imp'] < 5.7 or i % 2 == 0)]
        if not recent:
            return
        recent = recent[-3:]
        for n, e in enumerate(reversed(recent)):
            col, outl = NAME_COL[e['kind']]
            text = NAME_TXT[e['kind']]
            tau = t - e['launch']
            if n == 0:
                sc = 9
                while sc > 4 and self._tw(text, sc) > 980:
                    sc -= 1
                pop = 2 if tau < 0.05 else 1 if tau < 0.11 else 0
                self.draw_text(canvas, text, sc + pop, (540 + (8 if tau < 0.08 else 0), 1030), color=col, outline=outl, shadow=None)
            else:
                sc = 4 if n == 1 else 3
                self.draw_text(canvas, text, sc, (540, 1030 - 62 * n - (6 if n == 2 else 0)), color=tuple(int(c * 0.7) for c in col), outline=None, shadow=(20, 10, 30))

    def _draw_hud(self, canvas, d, t):
        for (t0, t1, hook) in ((0.0, 0.5 * P, 'TAZUNE'), (0.5 * P, 1.0 * P, 'SHOOTS.'), (1.0 * P, 1.6 * P, 'NON-STOP!')):
            if t0 <= t < t1:
                tau = t - t0
                sc = 9 if tau > 0.08 else 10
                self.draw_text(canvas, hook, sc, (540, 84), color=(255, 255, 255) if tau > 0.1 else (255, 230, 120), outline=(20, 10, 30), shadow=None)
        self.draw_text(canvas, 'SELF-DAMAGE SHIELD', 2, (190, 120), color=(255, 230, 160), outline=None, shadow=(60, 30, 0))
        sh = self.shield(t)
        for i in range(2):
            on = i < sh
            x0 = 62 + i * 58
            used_now = (i == sh) and any(0 <= t - tt < 0.4 and int(t * 20) % 2 == 0 for tt in (self.T_RAM, self.T_ARM))
            col = (255, 255, 255) if used_now else (SHIELD_ON if on else SHIELD_OFF)
            self.pix_rect(d, x0 - 3, 136, x0 + 45, 184, (20, 10, 30))
            self.pix_rect(d, x0, 139, x0 + 42, 181, col)
        n = self.n_hits(t)
        if n and t >= 0.7:
            hot = any(0 <= t - th - 0.05 < 0.2 for (th, k, dm) in self.hits)
            self.draw_text(canvas, 'COMBO', 3, (940, 120), color=(255, 255, 255), outline=None, shadow=(20, 10, 30))
            self.draw_text(canvas, 'x%d' % n, 9, (930, 175), color=(255, 255, 255) if (hot and int(t * 30) % 2) else GOLD, outline=(40, 20, 0), shadow=None)
        nk = self.n_ko(t)
        if nk:
            self.draw_text(canvas, 'K.O. %d' % nk, 3, (170, 215), color=(255, 244, 170), outline=(120, 20, 20), shadow=None)
        for (tt, val) in ((self.T_RAM + 0.05, 100), (self.T_ARM + 0.05, 50)):
            tau = t - tt
            if 0 <= tau < 1.3:
                x, y = 780, 560 - 40 * smooth(tau / 1.3)
                if tau < 0.25:
                    self.draw_text(canvas, '-%d' % val, 8, (x, y), color=(255, 90, 90), outline=(60, 0, 0), shadow=None)
                else:
                    self.draw_text(canvas, '0', 9, (x, y), color=(255, 255, 255), outline=(20, 120, 220), shadow=None)
                    self.draw_text(canvas, 'SHIELDED!', 3, (x, y + 70), color=(255, 230, 160), outline=None, shadow=(60, 30, 0))
        if self.T_ARM + 1.5 <= t < self.T_ARM + 3.7 and int(t * 10) % 3:
            self.draw_text(canvas, 'UNHARMED!', 8, (540, 1010), color=(255, 244, 170), outline=(200, 30, 20), shadow=None)
        if t >= self.T_ARM + 2.6:
            self.draw_text(canvas, 'WHICH HERO NEXT?', 5, (540, 1090), color=(255, 255, 255), outline=(20, 10, 30), shadow=None)

    def draw_front(self, canvas, f):
        t = f / float(self.fps)
        d = ImageDraw.Draw(canvas)
        self._draw_enemies(canvas, d, t)
        d = ImageDraw.Draw(canvas)
        self._draw_ram(canvas, d, t, self.sprite_dx(f))
        self._draw_spells(canvas, d, t)
        d = ImageDraw.Draw(canvas)
        if t < self.T_ARM + 1.3:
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
                dx += a * math.exp(-tau / 0.2) * math.cos(2 * math.pi * 8 * tau)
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
        return self.ram_phase(f / float(self.fps)) is not None

    def post_fx(self, img, f):
        t = f / float(self.fps)
        fl = 0.0
        if 0 <= t < 0.25:
            fl = max(fl, 0.5 * math.exp(-t / 0.08))
        if 0 <= t - self.T_RAM < 0.3:
            fl = max(fl, 0.7 * math.exp(-(t - self.T_RAM) / 0.1))
        for e in self.events:
            if e['kind'] in ('fireball', 'hammer') and 0 <= t - e['imp'] < 0.12:
                fl = max(fl, 0.14 * (1 - (t - e['imp']) / 0.12))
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
        for e in self.events:
            k = e['kind']
            if k == 'ram':
                add(e['launch'], 'ram'); add(e['imp'], 'ramhit'); add(e['imp'] + 0.05, 'block')
            elif k == 'arm':
                add(e['launch'], 'build'); add(e['imp'], 'arm'); add(e['imp'] + 0.05, 'block')
            else:
                add(e['launch'], k)
        for (th, k, dmg) in self.hits:
            if dmg < 99999 and abs(th - self.T_RAM) > 0.01:
                add(th, 'hit')
        for (tk, k, c) in self.kos:
            add(tk, 'ko')
        return sorted(ev)
