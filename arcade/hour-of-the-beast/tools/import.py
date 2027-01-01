# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST, Import: liest das RPG-Maker-2003-Original des Spielgestalters („Dämonenstunde“, quellen/spiel/Map0001.lmu und RPG_RT.ldb) und schreibt

  daten/karte.json   Ereignisse, Seiten, Befehle, Laufwege, Begehbarkeit (wird ausgeliefert, nie von Hand ändern)
  tools/quellen/original-texte.json   alle deutschen Textboxen mit Kennung (Vergleich und Nachschlagen)

Die ENGLISCHEN Texte stehen in daten/texte.json (Kennung → Zeile) und werden dort von Hand gepflegt; ein neuer Import rührt sie nicht an.
Aufruf: python3 arcade/hour-of-the-beast/tools/import.py
"""
import json
import os
import re
import struct
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import anklage  # noqa: E402
import gespraech  # noqa: E402
Q = os.path.join(HIER, 'quellen')
ZIEL = os.path.join(HIER, '..', 'daten')


class Leser:
    def __init__(self, b):
        self.b, self.p = b, 0

    def zahl(self):
        v = 0
        while True:
            c = self.b[self.p]
            self.p += 1
            v = (v << 7) | (c & 127)
            if not c & 128:
                break
        v &= 0xffffffff
        return v - (1 << 32) if v >> 31 else v

    def roh(self, n):
        r = self.b[self.p:self.p + n]
        self.p += n
        return r

    def text(self):
        return self.roh(self.zahl()).decode('cp1252', 'replace')

    @property
    def ende(self):
        return self.p >= len(self.b)


def bloecke(r):
    d = {}
    while not r.ende:
        i = r.zahl()
        if i == 0:
            break
        d[i] = r.roh(r.zahl())
    return d


def liste(b, f):
    r = Leser(b)
    o = {}
    for _ in range(r.zahl()):
        i = r.zahl()
        o[i] = f(bloecke(r))
    return o


def z(d, k, sonst=0):
    return Leser(d[k]).zahl() if k in d else sonst


def t(d, k):
    return d.get(k, b'').decode('cp1252', 'replace')


def kurz(b):
    return list(struct.unpack('<%dh' % (len(b) // 2), b))


def befehle(b):
    r = Leser(b)
    o = []
    while not r.ende:
        code, tiefe, s, n = r.zahl(), r.zahl(), r.text(), r.zahl()
        o.append([code, tiefe, s, [r.zahl() for _ in range(n)]])
    return o


def laufweg(p):
    """Schritte eines Befehls 11330 (Parameter ab Stelle 4): [[code, …], …]."""
    o, i = [], 4
    while i < len(p):
        c = p[i]
        i += 1
        if c in (32, 33):
            o.append([c, p[i]])
            i += 1
        elif c in (34, 35):
            n = p[i]
            s = bytes(p[i + 1:i + 1 + n]).decode('cp1252')
            i += 1 + n
            m = 1 if c == 34 else 3
            o.append([c, s] + p[i:i + m])
            i += m
        else:
            o.append([c])
    return o


def seitenweg(b):
    d = bloecke(Leser(b))
    r = Leser(d.get(0x0c, b''))
    o = []
    while not r.ende:
        o.append([r.zahl()])
    return o


texte, kennung = [], {}


def box(zeilen):
    """Textbox → Kennung; gleiche Boxen teilen sich eine."""
    roh = '\n'.join(zeilen)
    if roh not in kennung:
        kennung[roh] = 't%04d' % (len(texte) + 1)
        m = re.match(r'^\\c\[\d+\](\w+)\\c\[0\]$', zeilen[0].strip())
        texte.append({'id': kennung[roh], 'wer': m.group(1) if m else '', 'text': ' / '.join(zeilen[1:] if m else zeilen)})
    return kennung[roh]


def ausklang(erste, rest):
    box(erste)
    zeilen = []
    for c, _, s, _ in rest + [[10110, 0, '', []]]:
        if c == 10110:
            if zeilen:
                box(zeilen)
            zeilen = [s]
        elif c == 20110:
            zeilen.append(s)


WAHL = {'Stefan': 'Stephen', 'Jemand anderes': 'Someone else', 'Ja': 'Yes', 'Nein': 'No'}
PFX = re.compile(r'@pfx_(start|stop) "flame", "(fackel\d)"(?:, (\d+),(\d+))?')


def umformen(l):
    o, i = [], 0
    while i < len(l):
        c, tiefe, s, p = l[i]
        i += 1
        if c == 10110:
            zeilen = [s]
            while i < len(l) and l[i][0] == 20110:
                zeilen.append(l[i][2])
                i += 1
            if 'Rhia Vale' in s:            # ab hier erzählt das Outro (js/bilder.js) das Ende; die Boxen bekommen trotzdem ihre Kennungen
                o.append(['ausklang', tiefe, 'asriel'])
                ausklang(zeilen, l[i:])
                break
            o.append(['text', tiefe, box(zeilen)])
            if [b[2:3] for b in o[-2:]] == [['t0685'], ['t0686']]:
                o += anklage.befehle()      # wer war es? Das entscheidet der Spieler (kein Teil des Originals; „Ja …“ sagt Kris auch anderswo)
        elif c == 12410:
            m = PFX.match(s)
            if m:
                o.append(['flamme', tiefe, m.group(2), 1 if m.group(1) == 'start' else 0] + ([int(m.group(3)), int(m.group(4))] if m.group(3) else []))
            elif s.startswith('@pfx_destroy_all'):
                o.append(['flammenaus', tiefe])
        elif c in (10, 0, 22410):
            continue
        elif c == 11330:
            o.append([c, tiefe, p[0], p[1], p[2], p[3], laufweg(p)])
        elif c == 10140:
            o.append([c, tiefe] + p)
        elif c == 20140:
            o.append([c, tiefe, WAHL.get(s, s)] + p)
        elif c in (11110, 11510, 11550):
            o.append([c, tiefe, s] + p)
        else:
            o.append([c, tiefe] + p)
    return o


def seite(d):
    c = bloecke(Leser(d.get(2, b'')))
    f = c.get(1, b'\0')[0]
    wenn = []
    if f & 1:
        wenn.append(['s', z(c, 2, 1)])
    if f & 2:
        wenn.append(['s', z(c, 3, 1)])
    if f & 4:
        wenn.append(['v', z(c, 4, 1), z(c, 10, 1), z(c, 5)])
    o = {'wenn': wenn, 'bild': t(d, 0x15), 'nr': z(d, 0x16), 'dir': z(d, 0x17, 2), 'pat': z(d, 0x18, 1), 'halb': z(d, 0x19), 'weg': z(d, 0x1f, 1),
         'takt': z(d, 0x20, 3), 'start': z(d, 0x21), 'ebene': z(d, 0x22), 'anim': z(d, 0x24), 'tempo': z(d, 0x25, 3), 'tun': umformen(befehle(d.get(0x34, b'')))}
    if o['weg'] == 6:
        o['laufweg'] = seitenweg(d.get(0x29, b''))
    return o


def ereignis(d):
    s = list(liste(d[5], seite).values())
    if t(d, 1) == 'Script' and not s[-1]['wenn'] and not s[-1]['tun']:
        s.pop()            # die gelieferte Fassung ist mit einer leeren letzten Seite stillgelegt: Mit ihr beginnt die Geschichte nie
    return {'name': t(d, 1), 'x': z(d, 2), 'y': z(d, 3), 'seiten': s}


def begehbar(m, c):
    """Je Feld Bits: 1 unten, 2 links, 4 rechts, 8 oben offen; 16 = Tresen (Ansprechen über das Feld hinweg)."""
    def unten(nr):
        if nr >= 5000:
            return c['pl'][18 + nr - 5000] & 15
        if nr >= 4000:
            p, s = c['pl'][6 + (nr - 4000) // 50], (nr - 4000) % 50
            if p & 0x20 and (20 <= s <= 23 or 33 <= s <= 37 or s in (42, 43, 45, 46)):
                return 15            # hinter einer Mauerkante
            return p & 15
        return 15
    o = []
    for lo, hi in zip(m['unten'], m['oben']):
        q = c['pu'][hi - 10000]
        v = (q & 15) if not q & 16 else (q & unten(lo) & 15)
        o.append(v | (16 if q & 64 else 0))
    return o


def lies():
    r = Leser(open(os.path.join(Q, 'spiel', 'Map0001.lmu'), 'rb').read())
    assert r.text() == 'LcfMapUnit'
    md = bloecke(r)
    r = Leser(open(os.path.join(Q, 'spiel', 'RPG_RT.ldb'), 'rb').read())
    assert r.text() == 'LcfDataBase'
    ld = bloecke(r)
    chips = liste(ld[0x14], lambda d: {'datei': t(d, 2), 'pl': list(d.get(4, b'')), 'pu': list(d.get(5, b''))})
    m = {'b': z(md, 2, 20), 'h': z(md, 3, 15), 'unten': kurz(md[0x47]), 'oben': kurz(md[0x48])}
    return m, chips[z(md, 1, 1)], liste(md[0x51], ereignis), liste(ld[0x19], lambda d: {'start': z(d, 0xb), 'wenn': z(d, 0xd, 1) if z(d, 0xc) else 0, 'tun': umformen(befehle(d.get(0x16, b'')))})


def flach(l):
    """Eine Auswahl, deren letzter Zweig („Someone else“) nur eine zweite Auswahl öffnet, zu EINER Liste machen: Der RPG Maker kannte höchstens vier Möglichkeiten. Der leere Zweig
    zurück zur ersten Liste fällt weg."""
    i = next((i for i, b in enumerate(l) if b[0] == 20140 and b[2] == 'Someone else'), None)
    if i is None:
        return l
    t = l[i][1]
    ende = next(j for j in range(i + 1, len(l)) if l[j][:2] == [20141, t + 1])
    innen, nr, weg = [], l[i][3], False
    assert l[i + 1][:2] == [10140, t + 1] and l[ende + 1][:2] == [20141, t]
    for b in l[i + 2:ende]:
        if b[:2] == [20140, t + 1]:
            weg = not b[2]
            if not weg:
                innen.append([20140, t, b[2], nr])
                nr += 1
        elif not weg:
            innen.append([b[0], b[1] - 1] + b[2:])
    return l[:i] + innen + l[ende + 1:]


def ergaenze(l, seite):
    """Gesprächsoptionen, Geräusche und Übergänge aus gespraech.py in einen Hauptablauf des Originals setzen."""
    o = []
    for b in l:
        t = b[1]
        neu = gespraech.STATT.get(b[2]) if b[0] == 'text' and t == 0 else gespraech.ersetze_befehl(b, o)
        o += [[c[0], c[1] + t] + c[2:] for c in gespraech.block(gespraech.zusatz(b, o, seite))]
        o += [b] if neu is None else [[c[0], c[1] + t] + c[2:] for c in gespraech.block(neu)]
    return o


if __name__ == '__main__':
    m, chip, ev, gem = lies()
    for n in (1, 3):
        ev[7]['seiten'][n]['tun'] = ergaenze(flach(ev[7]['seiten'][n]['tun']), n)
    karte = {'b': m['b'], 'h': m['h'], 'frei': begehbar(m, chip), 'ereignisse': ev, 'gemeinsam': {k: v for k, v in gem.items() if v['tun']}}
    json.dump(karte, open(os.path.join(ZIEL, 'karte.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    json.dump(texte, open(os.path.join(Q, 'original-texte.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(texte), 'Textboxen,', len(ev), 'Ereignisse')
