# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: die Anklage (Spielgestalter 1.1.2027). Kurz bevor Kris im Original Asriel entlarvt, entscheidet der SPIELER, wer Klaus ermordet hat.
Die anderen lassen sich von jeder Anklage überzeugen; jede hat ihren eigenen Dialog und ihr eigenes Ende (ENDEN in js/bilderfolge.js):

  asriel    richtig: weiter mit dem Original (t0687 …), nur dieses Ende löst den Fall und bringt die Belohnung
  rhia      Asriel führt das Ritual aus: The Root kommt
  stephen   Asriel und Rhia zeichnen den Kreis gemeinsam (fünf und sechs Spitzen), er brüllt sein Ritual über ihres hinweg: beide Götter kommen zugleich
  kris      „Me.“: Zum ersten Mal glaubt ihm jemand, sogar die Warnung vor den sechs Spitzen: Asriel stoppt Rhia, das Ritual gelingt, mit Kris als Opfer

REGEL (Spielgestalter 2.1.2027): Solange Asriel lebt und nicht als Täter dasteht, lässt er Rhia NIEMALS das falsche Ritual ausführen; er kennt den Kreis auswendig. Baaliel kommt
also nur, wenn Asriel gefesselt ist (oder neben The Root, wenn beide zugleich beschwören).

Die falschen Enden verraten nie, wer es wirklich war. import.py fügt diese Befehle hinter t0686 ein; Texte stehen wie alle in daten/texte.json (Kennungen f_, r_, s_, m_).
"""
import gespraech

KRIS, ASRIEL, ERWIN, RACHEL, STEPHEN, RHIA, BLUT = 10001, 3, 17, 19, 25, 26, 52
HOCH, RECHTS, RUNTER, LINKS = 12, 13, 14, 15
ENDE, KERZEN_AUS, MARKE = 67, 14, 60
VERSCHNUERT = {RHIA: 0, STEPHEN: 1, KRIS: 2}      # Nummern in sprites/chars5.png (tools/bilder.py)
PISTOLE, STEHT = 3, 4


def text(*ids):
    return [['text', i] for i in ids]


def warte(s):
    return [[11410, round(s * 10), 0]]


def blick(s=.3, **wer):
    """Blickrichtungen, davor und danach eine kleine Pause."""
    n = {'kris': KRIS, 'asriel': ASRIEL, 'stephen': STEPHEN, 'rhia': RHIA}
    return warte(s) + [[11330, n[k], 8, 0, 0, [[d]]] for k, d in wer.items()] + warte(s)


def bild(wer, nr):
    return [[11330, wer, 8, 0, 0, [[34, 'chars5', nr], [14]]]]


def setze(wer, x, y, richtung=RUNTER, nr=None):
    """Umsetzen, drehen und (nr) in ein Bild aus chars5 verwandeln, alles in EINEM Laufweg: Ein zweiter würde den ersten ersetzen."""
    return [[10860, wer, 0, x, y, 0], [11330, wer, 8, 0, 0, ([[34, 'chars5', nr]] if nr is not None else []) + [[richtung]]]]


def schalter(nr, an):
    return [[10210, 0, nr, nr, 0 if an else 1]]


def klang(name, laut=90, tempo=100):
    return [[11550, name, laut, tempo, 50]]


SCHWARZ, HELL = [[11010, 0]], [[11020, 0]]
SCHLAEGE = warte(.5) + klang('punch7') + warte(.3) + klang('punch6') + warte(.6)
MUSIK = [[11510, 'showdown', 1000, 70, 100, 50]]

RHIA_WEG = (
    blick(kris=LINKS, asriel=LINKS, stephen=LINKS, rhia=RECHTS) + text('r_1', 'r_2', 'r_3', 'r_4') + blick(.2, asriel=HOCH) + text('r_5', 'r_6', 'r_7', 'r_8') + blick(.2, asriel=LINKS) + text('r_9', 'r_10', 'r_11', 'r_12')
    + SCHWARZ + SCHLAEGE + setze(RHIA, 9, 5, nr=VERSCHNUERT[RHIA]) + setze(BLUT, 2, 1) + schalter(KERZEN_AUS, False) + setze(ASRIEL, 9, 4) + setze(STEPHEN, 7, 4, RECHTS) + setze(KRIS, 12, 4, LINKS)
    + warte(1) + HELL + MUSIK + warte(1) + text('r_13', 'r_14') + [['ausklang', 'rhia']])

STEPHEN_WEG = (
    blick(kris=RECHTS, asriel=RECHTS, rhia=RECHTS, stephen=LINKS) + text('s_1', 's_2', 's_3', 's_4', 's_5', 's_6', 's_7', 's_8', 's_9') + klang('wind07', 100, 90) + bild(ASRIEL, PISTOLE) + klang('key', 100, 130) + warte(.4) + text('s_10', 's_11')
    + [[11510, 'godslayer', 0, 80, 100, 50]] + SCHWARZ + klang('explode1', 70, 160) + warte(.7) + text('s_12') + klang('punch7') + warte(.25) + klang('shatter', 80) + warte(.5) + klang('explode1', 70, 160) + warte(.5) + text('s_13')
    + klang('punch6') + warte(.25) + klang('punch2') + warte(.5) + text('s_14', 's_15') + klang('explode1', 70, 160) + warte(.6) + klang('earth03', 100, 80) + warte(.9) + [[11520, 1000]]
    + setze(STEPHEN, 9, 5, nr=VERSCHNUERT[STEPHEN]) + setze(BLUT, 2, 1) + schalter(KERZEN_AUS, False) + setze(ASRIEL, 7, 5, RECHTS, STEHT) + setze(RHIA, 12, 5, LINKS) + setze(KRIS, 10, 6, HOCH)
    + warte(.5) + HELL + MUSIK + warte(1) + text('s_16', 's_17', 's_18', 's_19', 's_20', 's_21') + blick(.1, kris=RUNTER) + text('s_22') + [['ausklang', 'stephen']])

KRIS_WEG = (
    blick(kris=RUNTER, asriel=HOCH, stephen=HOCH, rhia=RECHTS) + text('m_1', 'm_2', 'm_3', 'm_4', 'm_5') + warte(1) + text('m_6', 'm_7', 'm_8', 'm_9', 'm_10', 'm_11')
    + SCHWARZ + SCHLAEGE + schalter(ENDE, True) + setze(KRIS, 9, 5, nr=VERSCHNUERT[KRIS]) + setze(RHIA, 9, 4) + setze(STEPHEN, 7, 4, RECHTS) + setze(ASRIEL, 12, 4, LINKS, STEHT)
    + warte(1) + HELL + MUSIK + warte(1) + text('m_12', 'm_13') + blick(.3, asriel=RUNTER) + text('m_14') + warte(.8) + text('m_15') + blick(.1, asriel=LINKS, rhia=RECHTS) + text('m_16', 'm_17', 'm_18', 'm_19', 'm_20', 'm_21')
    + SCHWARZ + SCHLAEGE + klang('wind07', 70, 55) + warte(.8) + schalter(ENDE, False) + schalter(KERZEN_AUS, False) + setze(BLUT, 2, 1) + setze(RHIA, 12, 5, nr=VERSCHNUERT[RHIA]) + setze(STEPHEN, 11, 4) + setze(ASRIEL, 9, 4, RUNTER, STEHT)
    + warte(.5) + HELL + warte(1) + text('m_22', 'm_23', 'm_24', 'm_25') + [['ausklang', 'kris']])

def wenn(nr, ids):
    return [[12010, 0, nr, 0, 0, 0, 0]] + [['+text', i] for i in ids] + [[22011]]


# Was Kris noch weiß, hängt daran, was er unterwegs gefragt hat (Schalter aus gespraech.py)
NACHDENKEN = (text('f_2', 'f_3', 'f_4') + wenn(gespraech.MITTERNACHT, ['f_1']) + wenn(gespraech.KLEIN, ['f_5']) + wenn(gespraech.SECHS, ['f_6']) + wenn(gespraech.OPFER, ['f_7']) + wenn(gespraech.ANTWORT, ['f_8'])
              + wenn(gespraech.LEER, ['f_9']) + [[12120, MARKE]])


def befehle():
    """Liste wie aus dem Import: [Code, Tiefe, …]."""
    o = [[12110, 0, MARKE], ['text', 0, 'f_wer'], [10140, 0, 0]]
    for n, (wort, tun) in enumerate([('Stephen', STEPHEN_WEG), ('Rhia', RHIA_WEG), ('Asriel', []), ('Myself', KRIS_WEG), ('Let me think again ...', NACHDENKEN)]):
        o += [[20140, 0, wort, n]] + [['text', 2] + b[1:] if b[0] == '+text' else [b[0], 1] + b[1:] for b in tun]
    return o + [[20141, 0]]
