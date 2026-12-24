#!/usr/bin/env python3
"""Bodenschatten der Brettfiguren (Hero- und Creature-Idles): vermisst je Sheet, WO die Figur den Boden berührt, und schreibt `data/figur-schatten.json`.

    python3 scripts/grafik/figur_schatten.py            alles neu vermessen und schreiben
    python3 scripts/grafik/figur_schatten.py --zeige andras-the-human-weapon …   nur ausgeben

Nach JEDEM neuen oder geänderten Sheet laufen lassen (wenige Sekunden); `test/figur-schatten.test.js` schlägt sonst fehl. Danach den Schatten einmal
ansehen — passt er nicht (Flammen, Waffen, Beiwerk, Schwebende), kommt ein Eintrag in `figur_schatten_hand.json` (daneben), nie von Hand in die Ausgabe.

So wird gemessen (Sprite-Pixel, Frame-Koordinaten):
  • Körper = Pixel, die in mindestens der Hälfte der Bilder decken (Funken und schwingende Teile fallen heraus), zerlegt in zusammenhängende Teile.
  • Jeder Teil, der bis an die Standlinie reicht, bekommt EINE Ellipse unter seine Füße: Spalten nahe seiner Unterkante, dünne Ausreißer am Rand
    (Stab, Schwertspitze, Schwanz) zählen nicht. Die Breite kommt also von den Füßen, nie vom ganzen Sprite (Flügel, Flammen, Waffen).
  • Höhe = gut ein Viertel der Breite, damit nichts gestreckt wirkt.
  • Schwebende (nur per Hand-Liste, `schwebt`): ein kleinerer, gerasterter Schatten mit Abstand UNTER der Figur.
  • `hub`: Ziffer je Bild (0 … 3) — wie weit die Figur gerade über ihrem tiefsten Punkt ist; der Schatten schrumpft beim Hüpfen entsprechend.

Hand-Liste (`"<hero|creature>:<slug>": …`): `"schwebt"` = Automatik für Schwebende; oder ein Objekt mit
  `fuesse: [[x0, x1], …]`  Spalten der Füße (je Paar eine Ellipse, dritte Zahl = eigene Zeile), `y` = eigene Standzeile, `schwebt: true` = gerasterter Schatten mit Abstand unter der Zeile,
  `teile: [[mitteX, mitteY, breite, höhe], …]` = Ellipsen ausdrücklich, `ohneHub: true`, `ohne: true` = kein Schatten (ist schon ins Sheet gemalt).
"""
import glob
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image

W = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AUSGABE = f'{W}/data/figur-schatten.json'
HAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'figur_schatten_hand.json')
FELDER = ('frameWidth', 'frameHeight', 'frames', 'layout', 'padBottom', 'footY', 'kern', 'anchorX', 'faceX')


def laden(art, slug):
    d = f'{W}/data/{art}-animations/'
    with open(d + slug + '.json', encoding='utf-8') as fh:
        m = json.load(fh)
    if not m.get('frameWidth') or not os.path.exists(d + m['sheet']):
        return None
    im = np.array(Image.open(d + m['sheet']).convert('RGBA'))
    fw, fh, n = m['frameWidth'], m['frameHeight'], m['frames']
    v = m.get('layout') == 'vertical'
    f = np.stack([im[i * fh:(i + 1) * fh, :fw] if v else im[:fh, i * fw:(i + 1) * fw] for i in range(n)])
    return m, f


def stand(art, slug, m):
    """Kennung des Sheets: ändert sich Bild oder Platzierung, ist der Eintrag veraltet (dieselbe Rechnung in test/figur-schatten.test.js)."""
    h = hashlib.sha1()
    with open(f'{W}/data/{art}-animations/{m["sheet"]}', 'rb') as fh:
        h.update(fh.read())
    zahl = lambda v: int(v) if isinstance(v, float) and v == int(v) else {k: zahl(w) for k, w in v.items()} if isinstance(v, dict) else v   # 19.0 = 19 wie in JS
    h.update(json.dumps([zahl(m.get(k)) for k in FELDER], separators=(',', ':'), sort_keys=True).encode('utf-8'))
    return h.hexdigest()[:10]


def standlinie(art, m, a):
    """Wie `kreaturMeta` / `HeroIdleSprite` in public/app-board.jsx: `footY`, sonst Unterkante der Ruhefigur."""
    if isinstance(m.get('footY'), (int, float)):
        return int(round(m['footY']))
    if art == 'creature':
        k = m.get('kern')
        return int(round(k['y'] + k['h'] if k else m['frameHeight'] - (m.get('padBottom') or 0)))
    return int(np.where(a.any(axis=(0, 2)))[0].max()) + 1


def koerperteile(K):
    """Zusammenhängende Teile (8er-Nachbarschaft) der Maske, größter zuerst."""
    h, w = K.shape
    marke = np.zeros((h, w), bool)
    teile = []
    for y, x in zip(*np.where(K)):
        if marke[y, x]:
            continue
        marke[y, x] = True
        stapel, teil = [(y, x)], []
        while stapel:
            cy, cx = stapel.pop()
            teil.append((cy, cx))
            for ny in range(max(0, cy - 1), min(h, cy + 2)):
                for nx in range(max(0, cx - 1), min(w, cx + 2)):
                    if K[ny, nx] and not marke[ny, nx]:
                        marke[ny, nx] = True
                        stapel.append((ny, nx))
        teile.append(np.array(teil))
    return sorted(teile, key=len, reverse=True)


def laeufe(xs):
    r = []
    for x in xs:
        if r and x - r[-1][1] <= 2:
            r[-1][1] = int(x)
        else:
            r.append([int(x), int(x)])
    return r


def fuesse(teil):
    """Fußspalten eines Körperteils: (x0, x1, Unterkante)."""
    boden = int(teil[:, 0].max()) + 1
    hoehe = boden - int(teil[:, 0].min())
    tol = max(2, min(5, round(hoehe * 0.09)))
    r = laeufe(sorted(set(teil[teil[:, 0] >= boden - tol][:, 1])))
    # dünne Ausreißer am Rand (Stab, Klinge, Schwanzspitze) zählen nicht als Füße
    breit = max(b - a + 1 for a, b in r)
    while len(r) > 1:
        weg = [i for i in (0, -1) if r[i][1] - r[i][0] + 1 < breit * 0.4
               and (r[1][0] - r[0][1] if i == 0 else r[-1][0] - r[-2][1]) > 4]
        if not weg:
            break
        del r[weg[0]]
    x0, x1 = r[0][0], r[-1][1]
    # Trippelfüße unter weitem Rock oder Mantel: mindestens gut die halbe Breite der unteren Körperhälfte, höchstens das 2,4-Fache der Füße
    z = teil[teil[:, 0] >= boden - hoehe / 2]
    rumpf = np.median([np.ptp(z[z[:, 0] == y][:, 1]) + 1 for y in set(z[:, 0])])
    soll = min(rumpf * 0.62, (x1 - x0 + 1) * 2.4)
    if soll > x1 - x0 + 5:
        d = round((soll - (x1 - x0 + 5)) / 2)
        x0, x1 = x0 - d, x1 + d
    return x0, x1, boden


def ellipse(x0, x1, y):
    """Bodenellipse unter den Füßen x0 … x1 auf der Zeile y: [mitteX, mitteY, breite, höhe]."""
    b = max(8, x1 - x0 + 1 + 4)
    h = max(4, min(16, round(b * 0.27)))
    # die Füße stehen in der Ellipse; vorn (unten) ragt sie höchstens 4 Pixel heraus
    return [(x0 + x1 + 1) / 2, y - max(0.5, h / 2 - 4), b, h]


def schwebe(x0, x1, y):
    b = max(12, round((x1 - x0 + 1) * 0.72))
    h = max(4, min(13, round(b * 0.27)))
    return [(x0 + x1 + 1) / 2, y + 0.5 + h / 2, b, h]


def vermessen(art, m, f, hand=None):
    a = f[..., 3] >= 160
    if a.mean() < 0.02:                      # durchscheinende Figuren (Geister)
        a = f[..., 3] >= max(24, f[..., 3].max() * 0.4)
    y = standlinie(art, m, a)
    hand = {'schwebt': True} if hand == 'schwebt' else (hand or {})
    if hand.get('ohne'):
        return {'teile': []}
    y = hand.get('y', y)
    K = a.mean(axis=0) >= 0.5
    if K.sum() < 12:
        K = a.any(axis=0)
    teile = koerperteile(K)
    gross = [t for t in teile if len(t) >= max(10, len(teile[0]) * 0.12)]
    hoehe = y - min(int(t[:, 0].min()) for t in gross)
    schwebt = bool(hand.get('schwebt'))
    if 'teile' in hand:
        aus = [list(t) for t in hand['teile']]
    elif schwebt:
        if 'fuesse' in hand:
            sp = hand['fuesse']
        else:                                 # mittlere 80 % der Körpermasse je Spalte
            masse = np.concatenate([t[:, 1] for t in gross])
            sp = [[int(np.percentile(masse, 10)), int(np.percentile(masse, 90))]]
        unten = max(y, max(int(t[:, 0].max()) + 1 for t in gross)) if 'y' not in hand else y
        aus = [schwebe(p[0], p[1], p[2] if len(p) > 2 else unten) for p in sp]
    elif 'fuesse' in hand:
        aus = [ellipse(p[0], p[1], p[2] if len(p) > 2 else y) for p in hand['fuesse']]
    else:
        aus = []
        for t in gross:
            x0, x1, u = fuesse(t)
            if u >= y - max(3, hoehe * 0.12):
                aus.append(ellipse(x0, x1, min(u, y) if u <= y else min(u, y + 1)))
        if not aus:
            t = max(gross, key=lambda t: t[:, 0].max())
            x0, x1, u = fuesse(t)
            aus = [ellipse(x0, x1, y)]
    e = {'teile': [[round(v * 2) / 2 for v in t] for t in aus]}
    if schwebt:
        e['schwebt'] = 1
    # Hub je Bild: wie weit der Körper über seinem tiefsten Stand ist (nur Spalten des Körpers, ohne Funken)
    if not hand.get('ohneHub'):
        x0 = max(0, int(min(t[0] - t[2] / 2 for t in aus)))
        x1 = int(max(t[0] + t[2] / 2 for t in aus)) + 1
        tief = []
        for b in a:
            z = np.where(b[:, x0:x1].sum(axis=1) >= 2)[0]
            tief.append(int(z.max()) if len(z) else None)
        da = [t for t in tief if t is not None]
        if da:
            unten = np.percentile(da, 95)
            stufe = [0 if t is None else int(max(0, min(3, (unten - t) // 3))) for t in tief]
            if any(stufe):
                e['hub'] = ''.join(map(str, stufe))
    return e


def alle():
    for art in ('hero', 'creature'):
        for p in sorted(glob.glob(f'{W}/data/{art}-animations/*.json')):
            yield art, os.path.basename(p)[:-5]


def eintrag(t):
    art, slug, hand = t
    q = laden(art, slug)
    if not q:
        return f'{art}:{slug}', None
    return f'{art}:{slug}', {**vermessen(art, *q, hand), 'stand': stand(art, slug, q[0])}


def hand_liste():
    with open(HAND, encoding='utf-8') as fh:
        return json.load(fh)


if __name__ == '__main__':
    from multiprocessing import Pool
    hand = hand_liste()
    liste = list(alle())
    if '--zeige' in sys.argv:
        for art, s in liste:
            if s in sys.argv:
                print(eintrag((art, s, hand.get(f'{art}:{s}'))))
        sys.exit(0)
    fremd = set(hand) - {f'{a}:{s}' for a, s in liste}
    if fremd:
        sys.exit('figur_schatten_hand.json nennt Figuren ohne Sheet: ' + ', '.join(sorted(fremd)))
    with Pool(4) as pool:
        erg = [e for e in pool.map(eintrag, [(a, s, hand.get(f'{a}:{s}')) for a, s in liste]) if e[1]]
    with open(AUSGABE, 'w', encoding='utf-8') as fh:
        fh.write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ': ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in erg) + '\n}\n')
    print(f'{len(erg)} Figuren → data/figur-schatten.json')
