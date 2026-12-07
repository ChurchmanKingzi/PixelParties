#!/usr/bin/env python3
"""Hosen und Schuhe für Rowan (Spielgestalter 7.12.2026): Slots legs und feet.

Wird von academy/tools/clothes.py geladen: define(ITEMS, C) trägt die Stücke ein, C ist das Modul clothes (Charsets, Paletten-
helfer). Rowans eigene Hose (marineblau) und Schuhe (braun) sind Teil von body; ein Stück hier färbt genau diese Pixel um, und
zwar in jedem der 24 Frames (8 Ansichten × 3 Laufphasen) eigens: die Beine bewegen sich beim Gehen, die Falten, Säume und
Umrisse des Originals bleiben so in jedem Schritt erhalten. Die Schicht liegt direkt über body, unter T-Shirt bzw. Jacke
(der Jackensaum deckt den Bund), unter Tasche, Händen und allem anderen.

Hose: Rowans Hose hat drei Töne (0 Kante, 1 Mitte, 2 Licht); jedes Stück bildet sie auf eine eigene Rampe ab (map) und kann je
Pixel ein Muster (pat) setzen. Zusätze: shorts (ab Zeile ytop + shorts Haut, der Saum wird zur Socke), flare (am Saum je Bein
ein Pixel nach außen).
Schuhe: Rowans Schuhe sind ein Umriss (#0e0000) um eine Zeile Innenfläche in drei Tönen. Je Spalte wird das oberste Pixel
zum Rist (top), das unterste zur Sohle (sole), die übrigen Umrisspixel zur Seitenkante (side), die Innenfläche zur Rampe inner.
boot: so viele Hosenzeilen über dem Schuh werden zum Schaft (Töne der Hose auf die Rampe shaft, die oberste Zeile als Rand).
Licht von rechts oben wie überall; alle Farben rasten auf die Spiel-Palette ein.
"""

PANTS_TONES = ['#121226', '#25243e', '#3a3d5c']                    # Rowans Hose: Kante, Mitte, Licht
SHOE_LINE = '#0e0000'
SHOE_TONES = {'#261716': 0, '#331f1e': 1, '#42312a': 2}            # Innenfläche der Schuhe: dunkel … hell

def define(ITEMS, C):
    RAMP, P, tone, h32 = C.RAMP, C.P, C.tone, C.h32
    FW, FH, N, PH = C.FW, C.FH, C.N, C.PH
    SKIN_R = RAMP('#a85c50', '#dc9c78', '#f2c49c', '#ffe2c4')

    def pants_cells(k):
        """Hosenpixel des Frames k: {(x, y): Ton 0/1/2}"""
        out = {}
        for y in range(FH):
            for x in range(FW):
                c = C.cls(C.base, k, x, y)
                if c in PANTS_TONES: out[(x, y)] = PANTS_TONES.index(c)
        return out

    def shoe_cells(k):
        out = {}
        for y in range(20, FH):
            for x in range(FW):
                c = C.cls(C.base, k, x, y)
                if c == SHOE_LINE or c in SHOE_TONES: out[(x, y)] = c
        return out

    def render_pants(it, k):
        cells = pants_cells(k)
        if not cells: return {}
        d = k % N
        ytop = min(y for x, y in cells)
        low, rx = {}, {}
        for x, y in cells: low[x] = max(low.get(x, -1), y); rx.setdefault(y, []).append(x)
        out = {}
        R, mp = it['ramp'], it['map']
        for (x, y), t0 in cells.items():
            xs = rx[y]
            info = {'d': d, 'k': k, 'tone': t0, 'row': y - ytop, 'hem': y == low[x], 'side': d in (2, 6),
                    'in1': x in (min(xs) + 1, max(xs) - 1), 'mid': x == (min(xs) + max(xs)) // 2}   # eins innen vom Außenrand / Mitte
            if it.get('shorts') is not None and y - ytop >= it['shorts']:
                if info['hem']: out[(x, y)] = tone(it.get('sock', RAMP('#b9bfcc', '#f8f8f4')), 1.0 if t0 else 0.0, x, y)
                else: out[(x, y)] = SKIN_R[t0] if y - ytop > it['shorts'] else SKIN_R[max(0, t0 - 1)]   # Schatten unter dem Saum
                continue
            t = mp[t0]
            c = it['pat'](x, y, t, info) if it.get('pat') else None
            if c is None: c = tone(R, t, x, y)
            out[(x, y)] = c
        if it.get('flare'):                                              # Schlag: am Saum je Bein ein Pixel nach außen
            ybot = max(y for x, y in cells)
            for y in (ybot - 1, ybot):
                xs = sorted(x for x, yy in cells if yy == y)
                if not xs: continue
                runs, cur = [], [xs[0]]
                for x in xs[1:]:
                    if x == cur[-1] + 1: cur.append(x)
                    else: runs.append(cur); cur = [x]
                runs.append(cur)
                for x in (runs[0][0] - 1, runs[-1][-1] + 1):
                    if 0 <= x < FW and not C.cls(C.base, k, x, y) and not C.cls(C.jack, k, x, y): out[(x, y)] = tone(R, mp[0], x, y)
        return out

    def render_shoes(it, k):
        cells = shoe_cells(k)
        if not cells: return {}
        top, bot = {}, {}
        for x, y in cells: top[x] = min(top.get(x, FH), y); bot[x] = max(bot.get(x, -1), y)
        out = {}
        for (x, y), c in cells.items():
            if y == bot[x]: role = 'sole'
            elif y == top[x]: role = 'top'
            elif c == SHOE_LINE: role = 'side'
            else: role = 'inner'
            if role == 'inner': col = tone(it['inner'], it.get('imap', (0.6, 1.4, 2.3))[SHOE_TONES[c]], x, y)
            else: col = it[role]
            if it.get('pat'):
                v = it['pat'](x, y, role, SHOE_TONES.get(c), k % N)
                if v is not None: col = v
            out[(x, y)] = col
        h = it.get('boot', 0)
        if h:                                                            # Schaft über die Hose
            pc = pants_cells(k)
            for x in top:
                for y in range(top[x] - h, top[x]):
                    if (x, y) in pc:
                        t = it.get('smap', (0.3, 1.3, 2.3))[pc[(x, y)]] + (0.8 if y == top[x] - h else 0)
                        out[(x, y)] = tone(it['shaft'], t, x, y)
        return out

    def pants(ramp, map_=(0.2, 1.4, 2.4), **kw):
        return {'slot': 'legs', 'ramp': ramp, 'map': map_, **kw}
    def shoes(**kw):
        return {'slot': 'feet', **kw}

    # ══ Hosen ══
    # Jeans: Köperbindung als feines Schrägraster, über den Knien heller ausgewaschen, Saum umgeschlagen und heller
    DEN = RAMP('#14203c', '#1a2a4c', '#2c4a7c', '#4a70a8', '#6e94c8', '#a0bce0')
    def p_jeans(x, y, t, i):
        if i['hem']: return tone(DEN, t + 1.6, x, y)
        if 2 <= i['row'] <= 4 and i['tone'] == 2: t += 0.8                # ausgewaschene Knie/Oberschenkel
        return tone(DEN, t + (0.35 if (x + y) % 3 == 0 else 0), x, y)
    ITEMS['pants_jeans'] = pants(DEN, (0.6, 2.0, 2.9), pat=p_jeans)
    # schwarze Jeans mit aufgerissenen Knien
    BLK = RAMP('#0a0a12', '#14141e', '#24243a', '#3c3c5c', '#5a5a7a')
    def p_ripped(x, y, t, i):
        if i['row'] == 3 and i['tone'] == 2: return SKIN_R[2]
        if i['row'] in (2, 4) and i['tone'] == 2: return P('#dfe3ea')      # Fäden am Riss
        return tone(BLK, t + (0.3 if (x + y) % 3 == 0 else 0), x, y)
    ITEMS['pants_ripped_jeans'] = pants(BLK, (0.4, 1.6, 2.6), pat=p_ripped)
    # Chinos: sandfarben, glatt, Bügelfalte im Licht
    KH = RAMP('#5a4a30', '#8a7454', '#b8a07c', '#d8c49c', '#ece0c0')
    ITEMS['pants_chinos'] = pants(KH, (0.5, 1.8, 2.9))
    # Cargohose: oliv mit Tarnflecken und einer Seitentasche am Oberschenkel
    OL = RAMP('#1c2410', '#2e3a1a', '#46552a', '#64783a', '#8a9c54')
    def p_cargo(x, y, t, i):
        v = h32(x // 2, y // 2, 5) % 100
        if v < 22: t -= 0.9
        elif v < 38: t += 0.7
        if i['row'] in (2, 3) and i['tone'] == 0 and not i['side']: return tone(OL, 0.4, x, y)
        return tone(OL, t, x, y)
    ITEMS['pants_cargo'] = pants(OL, (0.6, 1.8, 2.8), pat=p_cargo)
    # Shorts: sandfarben bis übers Knie, darunter Beine, am Saum weiße Socken
    ITEMS['pants_shorts'] = pants(KH, (0.5, 1.8, 2.9), shorts=3)
    # Trainingshose: marineblau mit zwei weißen Streifen an der Außenseite (von der Seite in der Beinmitte)
    TRK = RAMP('#0e1430', '#1c2650', '#2c3c78', '#40569a')
    def p_track(x, y, t, i):
        if i['hem']: return tone(TRK, 0.6, x, y)
        if i['side'] and i['mid']: return P('#f8f8f4')
        if not i['side'] and i['in1']: return P('#f8f8f4')
        return None
    ITEMS['pants_track'] = pants(TRK, (0.2, 1.2, 2.3), pat=p_track)
    # Schottenhose: rotes Karo mit dunkelgrünen Linien und feinem Gelb
    TAR = RAMP('#3c0c18', '#6a1824', '#a02a30', '#cc4038', '#ec6a50')
    def p_tartan(x, y, t, i):
        if y % 4 == 1 or x % 4 == 1: return tone(RAMP('#0c2a1c', '#164a2a', '#26703a'), t * 0.7, x, y)
        if (y % 4 == 3 and x % 2 == 0): return P('#dcb040') if i['tone'] else None
        return None
    ITEMS['pants_tartan'] = pants(TAR, (0.6, 2.0, 3.0), pat=p_tartan)
    # Matrosenhose: weiß mit Schlag
    WT = RAMP('#8c93a6', '#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff')
    ITEMS['pants_sailor'] = pants(WT, (0.6, 2.2, 3.4), flare=True)
    # Lederhose: schwarz glänzend, harte Glanzlichter auf den Lichtkanten
    LT = RAMP('#06060c', '#14141e', '#24243a', '#5a5a7a', '#9a9ab4')
    def p_leather(x, y, t, i):
        if i['tone'] == 2 and i['row'] % 3 == 1: return LT[4]
        return None
    ITEMS['pants_leather'] = pants(LT, (0.2, 1.2, 2.2), pat=p_leather)
    # Regenbogen-Leggings: eine Farbe je Zeile
    RB = [RAMP('#8a1420', '#c42a30', '#e85a4a'), RAMP('#a8501c', '#e07a2c', '#f0a83c'), RAMP('#b0842a', '#f0c83c', '#fae68c'),
          RAMP('#225a1c', '#3a8a2a', '#5cb43a'), RAMP('#1e2f6a', '#3a5a98', '#6a8cc4'), RAMP('#3a1440', '#6a2a6a', '#9a4a8a')]
    def p_rainbow(x, y, t, i):
        return tone(RB[i['row'] % 6], [0.2, 1.0, 1.9][i['tone']], x, y)
    ITEMS['pants_rainbow'] = pants(RB[0], pat=p_rainbow)

    # ══ Schuhe ══
    ITEMS['shoes_sneakers'] = shoes(top=P('#5a6070'), side=P('#5a6070'), sole=P('#f8f8f4'), inner=RAMP('#b9bfcc', '#dfe3ea', '#f8f8f4', '#ffffff'),
                                    pat=lambda x, y, r, t, d: P('#d02a3a') if r == 'inner' and t == 1 else None)
    ITEMS['shoes_high_tops'] = shoes(top=P('#5a0a14'), side=P('#3c0c18'), sole=P('#f8f8f4'), inner=RAMP('#8a1420', '#c42a30', '#e85a4a'),
                                     boot=1, shaft=RAMP('#6a1824', '#a02a30', '#cc4038', '#ec6a50'))
    ITEMS['shoes_rain_boots'] = shoes(top=P('#8a6a10'), side=P('#5a4408'), sole=P('#2a1c04'), inner=RAMP('#c49a20', '#f0c83c', '#fae68c'),
                                      boot=3, shaft=RAMP('#a87a10', '#e0b020', '#f8d040', '#fcec8c'))
    ITEMS['shoes_boots'] = shoes(top=P('#3a2010'), side=P('#2a1608'), sole=P('#140a04'), inner=RAMP('#6a4024', '#9a6a3c', '#c49458'),
                                 boot=2, shaft=RAMP('#3a2010', '#6a4024', '#9a6a3c', '#c49458'),
                                 pat=lambda x, y, r, t, d: P('#dcb040') if r == 'inner' and t == 2 else None)
    ITEMS['shoes_dress'] = shoes(top=P('#14141e'), side=P('#0a0a12'), sole=P('#06060c'), inner=RAMP('#14141e', '#24243a', '#3c3c5c'),
                                 pat=lambda x, y, r, t, d: P('#f8f8f4') if r == 'inner' and t == 2 else None)
    SK = SKIN_R
    ITEMS['shoes_sandals'] = shoes(top=SK[2], side=P('#5a3418'), sole=P('#5a3418'), inner=SK,
                                   pat=lambda x, y, r, t, d: (P('#8a5a2c') if r == 'inner' and x % 2 == 0 else (SK[1] if r == 'top' and x % 2 else None)))
    ITEMS['shoes_slippers'] = shoes(top=P('#f8f8f4'), side=P('#a83a6a'), sole=P('#a83a6a'), inner=RAMP('#e05a8a', '#f890b0', '#fcc4d4'),
                                    pat=lambda x, y, r, t, d: P('#dfe3ea') if r == 'top' and (x + y) % 2 else None)
    ITEMS['shoes_gold'] = shoes(top=P('#7a5a1c'), side=P('#5a3c08'), sole=P('#3a2804'), inner=RAMP('#b0842a', '#dcb040', '#f6dc78', '#fcf4c4'),
                                pat=lambda x, y, r, t, d: P('#fcf4c4') if r == 'inner' and t == 2 and x % 2 else None)

    return render_pants, render_shoes
