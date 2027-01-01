# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Ergänzungen zum Ablauf des Originals (Spielgestalter 2.1.2027). import.py setzt sie beim Import ein.

GESPRÄCHSOPTIONEN: Nach dem Mord wählt der SPIELER an vielen Stellen, was Kris sagt. Jede Wahl führt zurück in die Handlung; dazwischen wirkt sie still auf zwei Dinge:
  VERTRAUEN  Variablen S/A/R: wie sehr Stephen, Asriel und Rhia Kris ernst nehmen. Nirgends angezeigt; man merkt es höchstens am Ton („dummy“ oder „Kris“).
             Glaubt Stephen ihm am Ende (ab GLAUBT), hört er auf Kris' Warnung vor dem falschen Kreis: Ende „gehoert“ statt „asriel“.
  WISSEN     Schalter: was Kris durch gute Fragen erfahren hat. Taucht in „Let me think again ...“ (anklage.py) und als Zusatzzeile in der Auflösung wieder auf.
Der alte Satz aus dem Original ist immer eine der Möglichkeiten. Die naive steht nicht immer oben.
  KEINE MÖGLICHKEIT DARF KLÜGER AUSSEHEN ALS DIE ANDEREN (Spielgestalter 2.1.2027): gleich lang, gleicher Ton, lauter Sätze, die Kris einfach so sagen würde, keine
  Beobachtung neben einer dummen Frage. Was eine Wahl bringt, zeigt erst die Antwort, und auch die nimmt die Lösung nie vorweg. Beruft sich jemand auf Früheres („I told you“, „you said“), muss es im
  Spiel wirklich vorgekommen sein. Texte: daten/texte.json, Kennungen w<Nr>_<Zweig><Zeile>.
"""
S, A, R = 81, 82, 83
OPFER, KLEIN, MITTERNACHT, ANTWORT, SECHS, LEER = 81, 82, 83, 84, 85, 86
GLAUBT, BEINAHE = 6, 4


def text(*ids):
    return [['text', i] for i in ids]


def warte(s):
    return [[11410, round(s * 10), 0]]


def klang(name, laut=90, tempo=100):
    return [[11550, name, laut, tempo, 50]]


def plus(wer, n=1):
    return [[10220, 0, wer, wer, 1, 0, n, 0]]


def merke(nr):
    return [[10210, 0, nr, nr, 0]]


def block(l):
    """Befehle [Code, Parameter …] in der Form des Imports [Code, Tiefe, Parameter …]; schon fertige (aus wahl/wenn) tragen ihre Tiefe in einem Tupel (Code, Tiefe)."""
    return [([b[0][0], b[0][1]] if isinstance(b[0], tuple) else [b[0], 0]) + b[1:] for b in l]


def ruecke(l, t=1):
    return [[(b[0][0], b[0][1] + t) if isinstance(b[0], tuple) else (b[0], t)] + b[1:] for b in l]


def wahl(*zweige):
    """(Beschriftung, Befehle) je Möglichkeit."""
    o = [[10140, 0]]
    for n, (wort, tun) in enumerate(zweige):
        o += [[20140, wort, n]] + ruecke(tun)
    return o + [[20141]]


def wenn(nr, tun, sonst=None, ab=None):
    """Schalter nr an, oder (ab) Variable nr mindestens ab."""
    return [[12010, 1, nr, 0, ab, 1, 0] if ab is not None else [12010, 0, nr, 0, 0, 0, 0]] + ruecke(tun) + ([[22010]] + ruecke(sonst) if sonst else []) + [[22011]]


STATT = {      # Textbox des Originals → was an ihre Stelle tritt (sie selbst kommt in einem der Zweige wieder vor)
    # Rachel lacht neben der Leiche, Stephen schlägt sie
    't0121': wahl(('Wait! She loved Klaus!', text('t0121', 't0122')),
                  ('Wait! Not on the circle!', text('w1_b1', 'w1_b2', 'w1_b3') + plus(A)),
                  ('Wait! Why would she laugh, then?', text('w1_c1', 'w1_c2', 'w1_c3') + plus(S))),
    't0122': [],
    # Das Opfer ist auch tot
    't0136': wahl(('Klaus must have fallen on him.', text('t0136')),
                  ('Can\'t we just get another one?', text('t0136', 'w2_a1', 'w2_a2') + merke(OPFER))),
    # Warum gerade jetzt?
    't0166': wahl(('You might be right, Asriel.', text('t0166', 't0167', 't0168') + plus(A)),
                  ('But why at midnight?', text('w3_b1', 'w3_b2', 'w3_b3', 'w3_b4', 'w3_b5', 'w3_b6') + plus(R) + merke(MITTERNACHT))),
    't0167': [], 't0168': [],
    # Leibesvisitation
    't0176': wahl(('Fine. Search me first!', text('w4_a1', 'w4_a2') + plus(S)),
                  ('But it was his own dagger!', text('t0176', 't0177'))),
    't0177': [],
    # Der Riss
    't0195': wahl(('Look! Erwin is right!', text('t0195')),
                  ('Look how small it is!', text('w5_b1', 'w5_b2', 'w5_b3') + merke(KLEIN))),
    # Wem hat Klaus misstraut?
    't0219': wahl(('Rhia.', text('t0219') + plus(R, -1)),
                  ('I would rather not say ...', text('w6_b1') + plus(R, 2))),
    # „Not even Kris.“
    't0235': wahl(('I think he believes in money.', text('w7_a1', 'w7_a2', 'w7_a3') + plus(S)),
                  ('I think so, too. Sorry, Ingo.', text('t0235') + plus(A))),
    # Ewig zweite Geige
    't0241': wahl(('No! Of course not!', text('t0241')),
                  ('... Sometimes.', text('w8_b1') + warte(.5) + text('w8_b2') + plus(S, 2))),
    # „Hältst du mich für so dumm?“
    't0263': wahl(('I could build a bomb if I wanted to!', text('w9_a1', 'w9_a2') + plus(S)),
                  ('I want more respect, all of you!', text('t0263'))),
    # Gehört das zum Ritual?
    't0270': wahl(('I just wanted to be sure!', text('t0270')),
                  ('Well, how did YOU know?', text('w10_b1', 'w10_b2') + plus(A, -1) + plus(R) + merke(ANTWORT))),
    # Der Kreis
    't0273': wahl(('No, I know what I saw!', text('w11_a1', 'w11_a2', 'w11_a3') + plus(R, -1) + merke(SECHS)),
                  ('I am probably wrong ...', text('t0273') + plus(A))),
    # Freie Hand beim Ritual
    't0283': wahl(('Fine. But I am the leader!', text('t0283') + plus(A) + plus(R)),
                  ('Fine. But I want to watch!', text('w12_b1', 'w12_b2') + plus(S) + plus(R, -1))),
    # Das Fläschchen
    't0327': wahl(('Does it help?', text('w13_b1', 'w13_b2', 't0328')),
                  ('You drink water to feel better?', text('t0327', 't0328')),
                  ('Why didn\'t you tell us?', text('w13_a1', 'w13_a2') + plus(S))),
    't0328': [],
    # Die Durchsuchung
    't0403': wahl(('Do I have to take Ingo?', text('t0403')),
                  ('What about this room?', text('w14_b1', 'w14_b2', 't0403') + plus(S) + merke(LEER))),
    # ── zurück im Ritualraum ──
    't0443': wahl(('I forgot about it ...', text('t0443')),
                  ('You never listen to me!', text('w15_b1', 'w15_b2') + plus(S))),
    't0500': wahl(('Why would I make that up?', text('w16_a1', 'w16_a2') + plus(R) + plus(S)),
                  ('I would never lie about that!', text('t0500'))),
    't0592': wahl(('Did his death hit you that hard?', text('t0592', 't0593')),
                  ('Do you hate us that much?', text('w17_b1', 'w17_b2') + plus(S))),
    't0593': [],
    't0655': wahl(('But it was not me!', text('t0655')),
                  ('But I was busy sulking!', text('w18_b1') + plus(S) + plus(R))),
    't0656': wenn(S, text('w18_s'), text('t0656'), ab=BEINAHE),
    # ── Auflösung: Was Kris unterwegs bemerkt hat, kommt zur Sprache ──
    't0688': wenn(A, text('w20_a'), text('t0688'), ab=3),
    't0713': text('t0713') + wenn(LEER, text('w20_f')),
    't0735': text('t0735') + wenn(MITTERNACHT, text('w20_b')),
    't0741': wenn(ANTWORT, text('w20_c')) + text('t0741'),
    't0744': wenn(KLEIN, text('w20_d')) + text('t0744'),
    't0746': text('t0746') + wenn(OPFER, text('w20_e')),
    't0754': wenn(S, text('w20_s'), text('t0754'), ab=GLAUBT),
    # Stephen muss Kris trauen, sonst läuft alles wie im Original
    't0761': wenn(S, text('g_1', 'g_2', 'g_3', 'g_4', 'g_5', 'g_6') + warte(1.2) + text('g_7', 'g_8', 'g_9', 'g_10')
                  + [[11010, 0]] + warte(.4) + klang('punch7') + warte(.3) + klang('punch6') + warte(1) + klang('clock', 100, 60) + warte(1) + [[10860, 26, 0, 10, 3, 0], [11330, 26, 8, 0, 0, [[34, 'chars5', 0], [14]]]]
                  + [[10860, 25, 0, 9, 4, 0], [11330, 25, 8, 0, 0, [[13]]]] + warte(.5) + [[11020, 0]] + warte(.6) + text('g_11', 'g_12') + [['ausklang', 'gehoert']], ab=GLAUBT) + text('t0761'),
}

# ── Geräusche, die dem Original fehlen: zusatz() sagt, was vor einem Befehl dazukommt. Schritte macht der Kern von selbst (rpg.js, gehe). ──


def zusatz(b, vorher, seite):
    """Zusätzliche Befehle VOR einem Befehl b (Form des Originals [Code, Tiefe, …]) der Hauptabläufe. vorher = die letzten ausgegebenen Befehle."""
    if b[0] == 10220 and b[2:5] == [0, 20, 20] and b[5] == 1:
        return plus(S, -1)                                                       # falscher Verdacht beim heimlichen Verfolger (MISSTRAUEN im Original)
    if b[0] == 10210 and b[2:] == [0, 10, 10, 0]:
        return klang('punch2', 90, 70) + klang('wind07', 90, 70)                 # Asriel packt Ingo am Hals
    if b[0] == 10210 and b[2:] == [0, 10, 10, 1]:
        return klang('wind07', 70, 120)                                          # und lässt los
    if b[0] == 10220 and b[2:] == [0, 1, 1, 1, 0, 1, 0] and seite == 1:
        return klang('wind07', 55, 55)                                           # Klaus malt am Kreis
    if b[0] == 10220 and b[2:] == [0, 1, 1, 0, 0, 7, 0]:
        return klang('wind07', 70, 60)                                           # er hebt die Arme …
    if b[0] == 10220 and b[2:] == [0, 1, 1, 0, 0, 14, 0]:
        return klang('key', 90, 80)                                              # … und zieht den Dolch
    return []


def ersetze_befehl(b, vorher):
    """Ein Befehl des Originals, der anders laufen soll; None = unverändert."""
    if b[0] == 11010 and any(v[0] == 11550 and v[2].startswith('explode') for v in vorher[-1:]):
        return [['knall', 160, 14, 30]] + warte(.2) + [[11010, 9]]               # Feuerball oben an der Wand; nach einem Wimpernschlag bläst er das Licht aus
    if b[0] == 11410 and b[2] == 50 and any(v[0] == 11550 and v[2] == 'close1' for v in vorher[-4:]):
        return warte(1.5) + [['uhr', 4, 10, 11]] + warte(.6) + text('z_1') + warte(1)      # Kris schmollt: Rund eine Stunde vergeht, ehe Klaus klopft
    return None
