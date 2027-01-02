# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Figuren backen (Monia, Bartas, Beato, Karian, Ida, Sett): je Bewegung ein Blatt sprites/<figur>-<bewegung>.png + .json in acht Richtungen.

    python3 arcade/the-pixel-cup/tools/figuren.py            (braucht PIL, numpy; kein PixelLab, keine weiteren Zutaten)

WICHTIGSTE REGEL (Spielgestalter 1.1.2027): Der Stil passt perfekt zur Idle aus Pixel Parties. Darum:
* Die Grundhaltung IST das Original. Monia: ihre abgenommene Flugschleife aus MOE Wars (von vorn ihre Hero-Idle), samt Jetpack. Bartas: quellen/bartas-grund.png,
  von vorn seine Hero-Idle, Seite und Rücken aus seinen Kartenmotiven (PixelPartiesSprites, L280, L1290, L199), schräg von PixelLab genau dazu gedreht.
* KÖPFE kommen nie aus PixelLab: In jedem Bild wird der Kopf gesucht (`suche`) und durch den Originalkopf ersetzt (`setze`), bei Liegenden um 90° gedreht. So ist er
  überall gleich groß und nie zermatscht. Monia: 32 wehende Köpfe der Flugschleife; Bartas: quellen/bartas-koepfe.png (neutral, Schrei aus L1543/L1326, Augen zu; das neutrale Schräggesicht ist seine Frontansicht, um
  einen Pixel gedreht wie die anderen beiden).
* Das JETPACK ist das der Idle: Ausleger und Streben 3 Pixel stark, nie wie an Drähten und nie geknickt. PixelLab behält es bei, solange der Auftrag mit dem Original
  beginnt; wird es doch dünn oder bricht es, die Bewegung mit neuer Saat erzeugen, nicht im Code nachziehen.
PixelLab liefert nur Rumpf, Arme und Beine.

BEATO: quellen/beato/. Von vorn ihre Hero-Idle (idle.png, gerendert mit scripts/hero-animations/beato.py ohne die Falter, die sind im Spiel echt); Seite, Idle von der Seite,
Flügelschlag von vorn und Siegerpose aus dem alten Sheet des Spielgestalters (altes-sheet.png → alte-frames.png: Flügel ab, Hut in den Farben der Butterfly Witch); nur die
Schrägen und der Rücken sind dazu gedreht (grund.png). In AUSWAHL heißt 'alt:<zeile>:<bild>' ein Bild aus alte-frames.png. `ruecken` [Reihe][Bild] = [x, y, Drehung]: dort sitzen ihre Flügel.

IDA: quellen/ida/ (ida_vorlagen.py). Von vorn ihre Hero-Idle ohne Flammen, Seite, Rücken und das Aufgehen in Flammen (W) aus dem alten Sheet des Spielgestalters. Kein Blatt außer W enthält Feuer: Das
lodert als eigene Ebene um jede Haltung (js/lohe.js) und wächst mit ihrem Schaden. `flammen` im Blatt der Idle: die vier Farben ihres Feuers.

SETT: quellen/sett/ (sett_vorlagen.py). Von vorn seine Hero-Idle, Seite und Rücken aus dem alten Sheet des Spielgestalters. Er hat keine Beine, sondern gleitet auf den Tentakeln seiner Kutte. Der Knochenarm (D)
ist eine eigene Ebene (js/bild.js), seine Skelette backt skelette.py.

Rohstoff: quellen/pixellab/<m|b>_<bewegung>_<richtung>_<saat>.png, von pixellab.py erzeugte Streifen (Bilder 64×64, Bild 0 = Grundhaltung).
AUSWAHL nennt je Bewegung und Richtung die Saat und die Bilder ('nw:5' = Bild 5 aus dem Streifen einer anderen Richtung). Erzeugt sind s, sw, w, nw, n; die drei rechten Ansichten sind gespiegelt (wie Monias Ansichten in
MOE Wars). Bartas' Narbe wird dabei zurückgedreht, damit sie immer gleich läuft.

Jede Bewegung beginnt und endet in der Grundhaltung, darum passt jede an jede. Aufbau in `teile`: [erstes Bild, Anzahl]; `schleife` wiederholt sich, so lange der
Zustand dauert. `dauer` = Millisekunden je Bild, `marken` = Bild, in dem der Schlag sitzt. `fuss` = Bodenpunkt in der Zelle.

FLAMMEN: In den Rohbildern leuchten die Unterseiten der beiden Düsen orange. Das ist eine Marke: Sie wird entfernt und wird zu `duesen`
[Reihe][Bild] = [[x, y, winkel, neigung], …]: (x, y) = Mitte der Düsenkante, winkel des Strahls in Sechzehnteln im Uhrzeigersinn (4 = nach unten), neigung der
Kante in Grad. Die Flammen sind ein eigenes Blatt (monia-flamme: links und rechts getrennt, Pixel für Pixel aus ihrer Original-Idle, nie umgefärbt);
`Bild.flamme` in js/bild.js lässt jede Spalte an der Düsenkante beginnen, so hängt das Feuer in jeder Neigung bündig am Jetpack.
"""
import json
import math
import os
from multiprocessing import Pool

import numpy as np
from PIL import Image

HIER = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HIER, '..', '..', '..')
QUELLEN = os.path.join(HIER, 'quellen', 'pixellab')
ZIEL = os.path.join(HIER, '..', 'sprites')
Z = 64
FUSS = [32, 46]
SEITEN = ['s', 'sw', 'w', 'nw', 'n']
REIHEN = [('w', 1), ('sw', 1), ('s', 0), ('sw', 0), ('w', 0), ('nw', 0), ('n', 0), ('nw', 1)]     # r0 = rechts, im Uhrzeigersinn; 1 = gespiegelt


def alle(saat, bilder, **anders):
    """Gleiche Saat und Bilder für alle Richtungen; anders: je Richtung (saat, bilder)."""
    return {s: anders.get(s, (saat, bilder)) for s in SEITEN}


W6, W6B = [1, 2, 3, 4, 6, 7], [7, 2, 3, 4, 6, 7]
STURZ = [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]
AUSWAHL = {
    'monia': {
        'idle': None,                                      # die Flugschleife selbst (`idle_monia`)
        'flug': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8], s=(5, [1, 2, 3, 4, 5, 6, 7, 8])), dauer=[50, 50] + [80] * 6, teile={'an': [0, 2], 'schleife': [2, 6]}),
        'w': dict(b=alle(1, W6, s=(1, [1, 3, 3, 4, 6, 7]), w=(1, [7, 1, 2, 3, 6, 7]), n=(1, [7, 3, 3, 4, 6, 7])),
                  dauer=[35, 45, 70, 70, 50, 50], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'a': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15]),
                  dauer=[60, 70, 70, 55, 60, 90, 45, 60, 80, 90, 90, 70, 60, 60],
                  teile={'kauern': [0, 3], 'steigen': [3, 3], 'sturz': [6, 1], 'einschlag': [7, 4], 'aus': [11, 3]}, marken={'schlag': 7}),
        's': dict(b={'s': (4, [2, 2, 4, 5, 6, 7, 10, 11, 12]), 'sw': (1, [2, 3, 5, 6, 7, 8, 9, 10, 11]), 'w': (1, [2, 3, 4, 5, 6, 7, 8, 9, 10]), 'nw': (1, [1, 2, 4, 5, 6, 7, 8, 9, 10]),
                     'n': (1, [2, 3, 4, 5, 6, 7, 8, 9, 10])},
                  dauer=[30, 30, 50, 50, 50, 50, 55, 55, 55], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 3]}, marken={'schlag': 2}),
        'd': dict(b=alle(1, W6, w=(1, [7, 7, 3, 4, 6, 7]), nw=(2, [2, 3, 4, 5, 6, 7]), s=(1, [1, 2, 4, 5, 6, 7]), sw=(2, [1, 2, 4, 5, 6, 7])), dauer=[35, 40, 60, 70, 55, 50], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], nw=(3, [1, 2, 3, 5, 6])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10], s=(2, [1, 2, 3, 4, 5, 6, 10, 11, 12]), w=(1, [1, 2, 3, 4, 5, 6, 10, 11, 12]), n=(2, [1, 2, 3, 4, 5, 6, 10, 11, 12])),
                           dauer=[40, 45, 75, 75, 75, 75, 60, 60, 60], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 3]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, STURZ), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 8, 9, 12])}, dauer=[80] * 11 + [400], teile={'an': [0, 11], 'schleife': [11, 1]}),
    },
    'bartas': {
        'idle': None,                                      # seine Hero-Idle (`idle_bartas`)
        'lauf': dict(b={'s': (1, [1] + list(range(4, 14))), 'sw': (1, [1] + list(range(7, 14))), 'w': (1, [1] + list(range(6, 14))), 'nw': (1, [1] + list(range(3, 13))), 'n': (1, [1] + list(range(5, 15)))}, dauer=[80] + [0] * 10, zyklus=900, teile={'an': [0, 1], 'schleife': [1, 10]}),
        'w': dict(b=alle(1, [7, 1, 2, 3, 6, 7], w=(1, W6), nw=(1, W6)), dauer=[80, 70, 100, 100, 70, 70], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'a': dict(b=alle(1, [1, 2, 3, 5, 8, 12]), dauer=[90, 90, 60, 60, 60, 60], teile={'an': [0, 2], 'schleife': [2, 4]}),
        'los': dict(b=alle(1, [0, 2, 3, 4, 7, 8], sw=(1, [1, 3, 4, 5, 7, 8]), w=(1, [1, 3, 4, 5, 7, 8]), nw=(1, [0, 4, 5, 6, 7, 8])), dauer=[70, 90, 140, 140, 90, 70], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        's': dict(b={'s': (1, [1, 2, 3, 4, 5, 7, 10, 11]), 'sw': (1, [1, 1, 2, 3, 4, 6, 8, 10]), 'w': (1, [1, 1, 2, 3, 4, 6, 9, 10]), 'nw': (1, [1, 1, 2, 3, 4, 6, 9, 11]), 'n': (1, [1, 1, 2, 3, 4, 6, 8, 9])},
                  dauer=[100, 90, 70, 100, 100, 100, 80, 80], teile={'an': [0, 2], 'aktiv': [2, 4], 'aus': [6, 2]}, marken={'schlag': 2}),
        'd': dict(b=alle(1, W6, s=(1, W6B), nw=(1, W6B), n=(1, W6B)), dauer=[80, 60, 80, 90, 70, 70], teile={'an': [0, 1], 'aktiv': [1, 3], 'aus': [4, 2]}, marken={'schlag': 1}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], w=(2, [1, 2, 3, 6, 7])), dauer=[40, 90, 90, 80, 70], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b={'s': (2, [1, 2, 3, 4, 5, 6, 7, 8, 10, 11]), 'sw': (1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 'w': (1, [1, 2, 3, 4, 5, 6, 7, 8, 10, 11]),
                              'nw': (1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]), 'n': (2, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])},
                           dauer=[40, 45, 75, 75, 75, 75, 80, 130, 120, 90], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, STURZ, n=(1, [2, 3, 4, 'nw:5', 'nw:6', 'nw:7', 'nw:8', 'nw:9', 'nw:10', 'nw:12'])), dauer=[80, 80, 80, 80, 90, 90, 120, 120, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, list(range(1, 13)))}, dauer=[80, 90] + [110] * 5 + [90] * 4 + [400], teile={'an': [0, 11], 'schleife': [11, 1]}),
    },
    'beato': {
        'idle': None,                                      # ihr Tanz (`idle_beato`)
        'lauf': dict(b={'s': (1, [1] + list(range(4, 13))), 'sw': (1, [1] + list(range(3, 13))), 'w': (1, [1] + list(range(3, 13))), 'nw': (1, [1] + list(range(7, 15))), 'n': (1, [1] + list(range(3, 12)))}, dauer=[60] + [0] * 10, zyklus=760, teile={'an': [0, 1], 'schleife': [1, 10]}),
        'w': dict(b=alle(1, [1, 2, 3, 4, 6, 7], nw=(1, [1, 2, 4, 5, 6, 7])), dauer=[70, 70, 90, 90, 70, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'a': dict(b=alle(1, [2, 3, 4, 6, 7, 8, 10, 11], s=(1, ['alt:1:18', 'alt:1:19', 'alt:1:19', 'alt:1:16', 'alt:1:16', 'alt:1:16', 'alt:1:17', 'alt:1:1']), n=(1, [1, 2, 3, 5, 6, 7, 8, 10])), dauer=[80, 80, 90, 60, 90, 100, 80, 70],
                  teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        's': dict(b=alle(1, [1, 2, 3, 4, 6, 8], s=(1, [1, 'alt:1:14', 'alt:1:14', 'alt:1:15', 'alt:1:15', 'alt:1:15'])), dauer=[70] * 6, teile={'an': [0, 6]}, marken={'schlag': 6}),
        'd': dict(b=alle(1, [1, 2, 4, 5, 6, 7], n=(1, [1, 2, 4, 5, 6, 7]), nw=(1, [1, 2, 4, 5, 6, 7])), dauer=[50, 50, 60, 70, 60, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], nw=(3, [1, 2, 3, 6, 7]), n=(2, [5, 4, 4, 5, 6])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12], n=(1, [1, 2, 3, 'nw:4', 'nw:5', 'nw:6', 'nw:7', 'nw:8', 'nw:9', 'nw:12'])), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, [f'alt:1:{i}' for i in (1, 3, 5, 6, 8, 9, 10, 11, 12, 13, 13, 12, 11, 10, 10, 10, 10, 11)])}, dauer=[90] * 9 + [160, 200, 110, 110, 90] + [500, 500, 500, 120], teile={'an': [0, 14], 'schleife': [14, 4]}),
    },
    'karian': {
        'idle': None,                                      # seine Hero-Idle mit dem Schlangenschwert (`idle_karian`)
        'lauf': dict(b={'s': (1, [1] + list(range(4, 12))), 'sw': (1, [1] + list(range(7, 15))), 'w': (1, [2] + list(range(3, 12))), 'nw': (1, [1] + list(range(2, 12))), 'n': (1, [1] + list(range(1, 9)))}, dauer=[60] + [0] * 10, zyklus=780, teile={'an': [0, 1], 'schleife': [1, 10]}),
        'w': dict(b=alle(1, [1, 2, 3, 4, 6, 7], nw=(1, [1, 2, 4, 5, 6, 7]), n=(1, [1, 2, 4, 5, 6, 7])), dauer=[70, 70, 90, 90, 70, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'a': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 9, 11], n=(1, [1, 2, 2, 3, 4, 5, 10, 11])), dauer=[80, 80, 90, 60, 90, 100, 80, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        # Wirbelattacke: ausholen, die Klinge schnappt vor (Bild 3 = Schlagpose von D); in der Schleife dreht die Anzeige dieselbe Pose durch alle acht Richtungen
        's': dict(b=alle(1, [1, 3, 5, 'd.4', 'd.4', 'd.6', 'd.7']), dauer=[90, 100, 120, 80, 60, 80, 70], teile={'an': [0, 4], 'schleife': [4, 1], 'aus': [5, 2]}, marken={'schlag': 4}),
        'd': dict(b=alle(1, [1, 2, 4, 5, 6, 7]), dauer=[50, 50, 60, 70, 60, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], sw=(1, [3, 4, 5, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12]), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, [1, 2, 3, 4, 5, 6, 7])}, dauer=[90, 90, 90, 300, 300, 300, 300], teile={'an': [0, 3], 'schleife': [3, 4]}),
    },
    'ida': {
        'idle': None,                                      # ihre Hero-Idle ohne das Feuer (`idle_ida`)
        'lauf': dict(b={'s': (1, [1] + list(range(4, 13))), 'sw': (1, [1] + list(range(5, 14))), 'w': (1, [1] + list(range(2, 12))), 'nw': (1, [1] + list(range(2, 11))), 'n': (1, [1] + list(range(3, 11)))}, dauer=[60] + [0] * 10, zyklus=740, teile={'an': [0, 1], 'schleife': [1, 10]}),
        # sie dreht sich nach vorn, geht in Flammen auf, ist vier Bilder lang nur noch Feuer und wird wieder sie selbst (altes Sheet, Spalten 3 bis 6)
        'w': dict(b=alle(1, ['alt:2:3', 'alt:2:4', 'alt:0:4', 'alt:2:5', 'alt:2:6', 'alt:1:6', 'alt:0:6', 'alt:3:6', 'alt:0:5', 'alt:3:4', 'alt:2:3']), dauer=[90, 80, 80, 90, 60, 60, 60, 60, 70, 80, 70], teile={'an': [0, 4], 'schleife': [4, 4], 'aus': [8, 3]}, marken={'schlag': 4}),
        'a': dict(b=alle(1, [1, 3, 4, 6, 7, 8, 10, 11]), dauer=[60, 80, 100, 60, 90, 100, 80, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        # weit ausholen und warten (da sammelt sich das Feuer), dann ein einziger Klatscher
        's': dict(b={'s': (1, [1, 1, 2, 4, 5, 6, 10]), 'sw': (1, [1, 2, 3, 4, 5, 6, 11]), 'w': (1, [1, 2, 4, 5, 6, 7, 11]), 'nw': (1, [1, 2, 2, 4, 5, 6, 10]), 'n': (1, [1, 1, 2, 3, 4, 4, 11])}, dauer=[110, 520, 60, 70, 110, 120, 90], teile={'an': [0, 3], 'aktiv': [3, 2], 'aus': [5, 2]}, marken={'schlag': 3}),
        'd': dict(b=alle(1, [1, 2, 4, 5, 6, 7]), dauer=[50, 50, 60, 70, 60, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], n=(1, [1, 2, 3, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12], n=(1, [1, 2, 3, 'nw:4', 'nw:5', 'nw:6', 'nw:7', 'nw:8', 'nw:9', 'nw:12'])), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, [1, 2, 3, 4, 5, 6, 7])}, dauer=[90, 90, 90, 300, 300, 300, 300], teile={'an': [0, 3], 'schleife': [3, 4]}),
    },
    'sett': {
        'idle': None,                                      # seine Hero-Idle (`idle_sett`)
        'lauf': dict(b={'s': (1, list(range(1, 10))), 'sw': (1, list(range(1, 10))), 'w': (1, list(range(1, 11))), 'nw': (1, list(range(1, 10))), 'n': (1, list(range(1, 10)))}, dauer=[60] + [0] * 9, zyklus=820, teile={'an': [0, 1], 'schleife': [1, 9]}),
        'w': dict(b=alle(1, [1, 2, 3, 4, 5, 7], n=(1, [1, 1, 2, 4, 5, 7])), dauer=[70, 80, 60, 90, 90, 70], teile={'an': [0, 2], 'aktiv': [2, 3], 'aus': [5, 1]}, marken={'schlag': 2}),
        'a': dict(b=alle(1, [1, 2, 3, 5, 6, 7, 8, 9, 11], s=(1, [1, 2, 3, 4, 6, 7, 8, 10, 11]), w=(1, [1, 2, 3, 5, 6, 7, 8, 10, 11])), dauer=[70, 90, 120, 90, 60, 90, 100, 80, 70], teile={'an': [0, 5], 'aktiv': [5, 2], 'aus': [7, 2]}, marken={'schlag': 5}),
        's': dict(b=alle(1, [1, 2, 3, 4, 5, 7, 9, 11], nw=(1, [1, 1, 2, 3, 4, 6, 8, 9])), dauer=[70, 80, 90, 60, 90, 100, 90, 70], teile={'an': [0, 3], 'aktiv': [3, 3], 'aus': [6, 2]}, marken={'schlag': 3}),
        # die Kutte geht auf (dieselben weit offenen Arme wie bei S, nur schnell), darunter schießt der Knochenarm hervor
        'd': dict(b=alle(1, [1, 3, 's.4', 's.6', 's.9', 's.11'], s=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), sw=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), w=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11']), nw=(1, ['s.1', 's.2', 's.3', 's.5', 's.8', 's.9']), n=(1, ['s.1', 's.3', 's.4', 's.6', 's.9', 's.11'])), dauer=[50, 60, 70, 120, 80, 60], teile={'an': [0, 2], 'aktiv': [2, 2], 'aus': [4, 2]}, marken={'schlag': 2}),
        'treffer': dict(b=alle(1, [2, 3, 4, 6, 7], nw=(1, [5, 6, 5, 6, 7])), dauer=[40, 90, 90, 70, 60], teile={'an': [0, 1], 'schleife': [1, 2], 'aus': [3, 2]}),
        'schleudern': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 8, 9, 10, 11]), dauer=[40, 45, 75, 75, 75, 75, 70, 80, 80, 70], teile={'an': [0, 2], 'schleife': [2, 4], 'aus': [6, 4]}),
        'wackeln': dict(b=alle(1, list(range(8))), dauer=[75] * 8, teile={'schleife': [0, 8]}),
        'ko': dict(b=alle(1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 12], sw=(1, [1, 2, 3, 's:4', 's:5', 's:6', 's:7', 's:8', 's:9', 's:12']), n=(1, [1, 2, 3, 'nw:4', 'nw:5', 'nw:6', 'nw:7', 'nw:8', 'nw:9', 'nw:12'])), dauer=[60, 60, 70, 70, 70, 80, 80, 90, 200, 400], teile={'an': [0, 9], 'schleife': [9, 1]}),
        'sieg': dict(b={'s': (1, ['a.1', 'a.6', 'a.7', 'a.8', 'a.7', 'a.9', 'a.7'])}, dauer=[90, 90, 90, 130, 130, 130, 130], teile={'an': [0, 3], 'schleife': [3, 4]}),      # er lacht mit hochgerissenen Armen
    },
}
# Gesichtsausdruck je Bewegung (sonst neutral) und Liegende: {Richtung: (Kopfansicht, Drehung, ab Bild, bis Bild)}; Drehung 1 = Scheitel nach links, -1 = nach rechts
AUSDRUCK = {'treffer': 'zu', 'schleudern': 'zu', 'wackeln': 'zu', 'ko': 'zu', ('bartas', 'a'): 'schrei', ('bartas', 'los'): 'schrei', ('karian', 'd'): 'schrei', ('karian', 's'): 'schrei', ('karian', 'sieg'): 'schrei', ('ida', 'a'): 'schrei', ('ida', 's'): 'schrei', ('ida', 'd'): 'schrei', ('ida', 'sieg'): 'schrei'}
LIEGT = {
    ('monia', 'treffer'): {'nw': ('w', 0, 1, 5)},
    ('monia', 'ko'): {s: ('s', 1, 7, 12) for s in SEITEN},
    ('monia', 'schleudern'): {'s': ('s', -1, 2, 9), 'w': ('s', -1, 2, 9), 'n': ('s', -1, 1, 9), 'nw': ('nw', -1, 2, 7)},
    ('bartas', 'ko'): {'s': ('s', 1, 5, 12), 'sw': ('s', 1, 5, 12), 'w': ('w', 1, 5, 12), 'nw': ('s', 1, 4, 12)},
    ('bartas', 'schleudern'): {'s': ('s', -1, 1, 9), 'w': ('w', -1, 1, 9), 'nw': ('w', -1, 2, 8), 'n': ('w', -1, 1, 9)},
    ('karian', 'ko'): {'s': ('s', 1, 6, 12), 'sw': ('s', 1, 5, 12), 'w': ('s', 1, 6, 12), 'nw': ('s', 1, 6, 12), 'n': ('s', 1, 6, 12)},
    ('karian', 'schleudern'): {'s': ('s', -1, 1, 7), 'sw': ('s', -1, 1, 7), 'w': ('s', -1, 2, 8), 'nw': ('n', -1, 1, 8), 'n': ('s', -1, 1, 8)},
    ('ida', 'ko'): {'s': ('s', 1, 4, 12), 'sw': ('s', 1, 4, 12), 'w': ('s', 1, 4, 12), 'nw': ('s', 1, 4, 12)},
    ('ida', 'schleudern'): {'s': ('s', -1, 1, 8), 'sw': ('s', -1, 1, 7), 'w': ('s', -1, 1, 8), 'nw': ('n', -1, 1, 8), 'n': ('s', -1, 1, 8)},
    ('sett', 'ko'): {'s': ('s', 1, 4, 12), 'w': ('s', 1, 5, 12)},
    ('beato', 'ko'): {'s': ('s', 1, 6, 12), 'sw': ('s', 1, 4, 12), 'w': ('s', 1, 5, 12), 'nw': ('s', 1, 5, 12)},
    ('beato', 'schleudern'): {'s': ('s', -1, 2, 8), 'sw': ('s', -1, 1, 5), 'w': ('s', -1, 2, 8), 'nw': ('s', -1, 2, 8), 'n': ('s', -1, 1, 8)},
}
# Strahl des Jetpacks: je Bild die Stärke (0 aus, 1 klein, 2 normal, 3 groß); `strahl` legt den Winkel fest (je Richtung, sonst für alle): im Flug zeigt er
# genau gegen die Flugrichtung, beim Rammstoß erst nach unten (Auftrieb), im Sturz nach oben. `eng` begrenzt, wie weit er der Neigung des Jetpacks folgt (siehe `strahl`).
ZURUECK = {'s': 12, 'sw': 14, 'w': 0, 'nw': 2, 'n': 4}
SCHUB = {
    'flug': dict(schub=[2] * 8, strahl=[None, ZURUECK] + [ZURUECK] * 6, eng=2), 'w': dict(schub=[2] * 6, eng=1),
    'a': dict(schub=[1, 1, 2, 3, 3, 3, 3, 0, 0, 0, 1, 1, 2, 2], strahl=[4] * 6 + [12] + [4] * 7), 's': dict(schub=[2, 3, 3, 3, 3, 3, 2, 2, 2], strahl=[None] + [ZURUECK] * 5 + [None] * 3, eng=2),
    'd': dict(schub=[2] * 6, eng=1), 'treffer': dict(schub=[1, 1, 1, 1, 2], eng=2), 'schleudern': dict(schub=[1, 1, 1, 1, 1, 1, 1, 2, 2], eng=8), 'wackeln': dict(schub=[1, 2, 1, 1, 2, 1, 1, 2], eng=1),
    'ko': dict(schub=[1, 1, 1, 0, 0, 0, 0, 0, 0, 0], eng=2), 'sieg': dict(schub=[2] * 12, eng=1),
}
# Hier bleibt Setts Kapuze, wie PixelLab sie gemalt hat (ab Bild, bis Bild): Im Flug und auf dem Bauch liegend biegt sie sich, ein starr gedrehter Kopf passte nicht hinein
ROH = {('sett', 'ko', 'nw'): (4, 12), ('sett', 'ko', 'w'): (4, 4), **{('sett', 'schleudern', q): (1, 9) for q in SEITEN}}
ORIGINAL = {'monia': 'cool-rescuer-monia', 'bartas': 'bomb-berserker-bartas', 'beato': 'beato-the-butterfly-witch', 'karian': 'grand-inquisitor-karian', 'ida': 'ida-the-adept-of-destruction', 'sett': 'sett-the-adept-of-necromancy'}
KUERZEL = {'monia': 'm', 'bartas': 'b', 'beato': 'be', 'karian': 'ka', 'ida': 'id', 'sett': 'se'}
FLAMME = ['ca2c29', 'f47b22', 'f6e70e', 'f7f5b8', 'ffa5a5']
NARBE = (0x70, 0, 0)


def rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def vorlage(wer, n):
    return np.array(Image.open(os.path.join(HIER, 'quellen', wer, n + '.png')).convert('RGBA'))


def beato(n):
    return vorlage('beato', n)


def lab(c):
    c = np.asarray(c, float) / 255
    c = np.where(c > .04045, ((c + .055) / 1.055) ** 2.4, c / 12.92)
    x = c @ np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]).T / np.array([.9505, 1, 1.089])
    f = np.where(x > .008856, np.cbrt(x), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)


def palette(figur):
    """Die Farben der Original-Idle; ohne Flammen und Funkenregen, die gehören nicht zum Körper."""
    if figur == 'karian':                              # ohne die Farben der Klinge, die ist eine eigene Ebene
        a = np.concatenate([a[:, :5 * Z].reshape(-1, 4) for a in (vorlage('karian', 'grund'), vorlage('karian', 'koepfe'), vorlage('karian', 'idle')[2 * Z:])])
        return np.array([c for c in np.unique(a[a[:, 3] > 200][:, :3], axis=0) if tuple(int(v) for v in c) not in {rgb('7b31c5'), rgb('944ad5')}])
    if figur in ('ida', 'sett'):
        a = np.concatenate([vorlage(figur, n)[:Z, :5 * Z].reshape(-1, 4) for n in ('idle', 'grund', 'koepfe')])
        return np.array([c for c in np.unique(a[a[:, 3] > 200][:, :3], axis=0)])
    if figur == 'beato':
        a = np.concatenate([beato(n)[:Z, :5 * Z].reshape(-1, 4) for n in ('idle', 'grund', 'koepfe')])
        return np.array([c for c in np.unique(a[a[:, 3] > 200][:, :3], axis=0)])
    a = np.array(Image.open(os.path.join(ROOT, 'data', 'hero-animations', ORIGINAL[figur] + '.png')).convert('RGBA'))
    u, n = np.unique(a[a[..., 3] > 200][:, :3], axis=0, return_counts=True)
    l = [tuple(int(v) for v in c) for c in u[n >= 12]]
    if figur == 'monia':
        weg = {rgb(h) for h in FLAMME + ['b4f6ff']}
        return np.array([c for c in l if c not in weg])
    return np.array([c for c in l if not (c[0] > 190 and c[1] < 140 and c[2] < 90)] + [(150, 40, 40), (90, 10, 16)])      # dazu Mund und Zunge beim Schrei


def farben(*bilder):
    return np.unique(np.concatenate([a[a[..., 3] > 0][:, :3] for a in bilder]), axis=0)


def figurenpalette(held, ordner='hero-animations'):
    """Die Figuren-Palette: alle Farben der Idle aus Pixel Parties, sonst nichts."""
    return farben(np.array(Image.open(os.path.join(ROOT, 'data', ordner, held + '.png')).convert('RGBA')))


# Wo die nächste Farbe die falsche wäre (eigene Ebenen, Flammen), von Hand
TREU = {'grand-inquisitor-karian': {'9e6bff': '864aff', 'b08cff': '864aff'}}      # sonst das Violett der Klinge


def figurentreu(blatt, held, pal=None):
    """Letzter Schritt vor dem Speichern (Spielgestalter 2.1.2027: generierte Animationen halten sich strikt an die Figuren-Palette): Was PixelLab, ein altes Sheet oder der Code an fremden
    Tönen mitbringt, rastet auf die nächste Farbe der Hero-Idle. So haben auch alle Ansichten dieselben Töne."""
    pal, o, da = figurenpalette(held) if pal is None else pal, blatt.copy(), blatt[..., 3] > 0
    u, k = np.unique(blatt[da][:, :3], axis=0, return_inverse=True)
    neu = pal[((lab(u)[:, None] - lab(pal)) ** 2).sum(-1).argmin(-1)]
    for i, c in enumerate(u):
        h = TREU.get(held, {}).get('%02x%02x%02x' % tuple(int(v) for v in c))
        if h:
            neu[i] = rgb(h)
            assert (pal == neu[i]).all(1).any(), (held, h)
    o[da, :3] = neu[k.reshape(-1)]
    return o


def rasten(a, pal, schwelle=120):
    o = np.zeros_like(a)
    o[..., :3] = pal[((lab(a[..., :3])[..., None, :] - lab(pal)) ** 2).sum(-1).argmin(-1)]
    o[..., 3] = 255
    o[a[..., 3] < schwelle] = 0
    return o


def inseln(m):
    """Zusammenhängende Flächen (acht Nachbarn): Liste von Masken."""
    rest, l = {(int(y), int(x)) for y, x in zip(*np.nonzero(m))}, []
    while rest:
        offen, teil = [rest.pop()], []
        while offen:
            y, x = offen.pop()
            teil.append((y, x))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if (y + dy, x + dx) in rest:
                        rest.discard((y + dy, x + dx))
                        offen.append((y + dy, x + dx))
        q = np.zeros(m.shape, bool)
        q[tuple(np.array(teil).T)] = True
        l.append(q)
    return l


def kruemel(a, mind=7):
    """Lose Pixel (mitgemalte Funken) entfernen; die Figur selbst ist die größte Insel."""
    l = inseln(a[..., 3] > 0)
    gr = max((i.sum() for i in l), default=0)
    for i in l:
        if i.sum() < mind and i.sum() < gr:
            a[i] = 0
    return a


def duesen_finden(a):
    """Orange Marke → ([x, y, Winkel in Grad], …); nimmt Marke und angemalte Flammenspitzen aus dem Bild."""
    r, g, b = (a[..., i].astype(int) for i in range(3))
    da = a[..., 3] > 100
    marke = da & (r > 170) & (b < 110) & (r - b > 105) & (((r - g > 45) & (g < 190)) | ((g >= 150) & (b < 90)))
    spitze = np.zeros_like(marke)
    hell = da & (a[..., :3].min(-1) > 170)
    for i in inseln(marke | hell):
        if (i & marke).any() and (i & hell).sum() < 40:
            nah = np.zeros_like(i)
            ys, xs = np.nonzero(i & hell)
            dunkel = da & ~hell & ~marke
            for y, x in zip(ys, xs):
                nah[y, x] = dunkel[max(0, y - 1):y + 2, max(0, x - 1):x + 2].sum() < 2
            spitze |= nah
    koerper = da & ~marke & ~spitze
    l = []
    for i in inseln(marke):
        if i.sum() < 3:
            continue
        kont = []
        for y, x in zip(*np.nonzero(i)):
            for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                if 0 <= y + dy < Z and 0 <= x + dx < Z and koerper[y + dy, x + dx] and a[y + dy, x + dx, :3].max() < 110:
                    kont.append((y, x, -dy, -dx))
        if kont:
            k = np.array(kont, float)
            w = math.degrees(math.atan2(k[:, 2].mean(), k[:, 3].mean()))
            p = np.unique(k[:, :2], axis=0)            # die Kante selbst: Mitte und Neigung
            mitte, neig = (p.min(0) + p.max(0)) / 2, w - 90
            if len(p) >= 4:
                _, sv, v = np.linalg.svd(p - p.mean(0))
                if sv[0] > 2.5 * (sv[1] if len(sv) > 1 else 0):
                    neig = math.degrees(math.atan2(v[0][0], v[0][1]))
            l.append([mitte[1], mitte[0], w, int(i.sum()), (neig + 90) % 180 - 90])
    a[marke | spitze] = 0
    return a, l


def spur(D):
    """Die Düsen über den ganzen Streifen verfolgen (Bild 0 zeigt alle); verdeckte aus den Nachbarbildern ergänzen, Winkel glätten."""
    start = sorted(sorted(D[0], key=lambda d: -d[3])[:2])
    T = [[s] + [None] * (len(D) - 1) for s in start]
    for f in range(1, len(D)):
        paare = []
        for i, t in enumerate(T):
            g = max(q for q in range(f) if t[q])
            paare += [(math.hypot(d[0] - t[g][0], d[1] - t[g][1]), i, j) for j, d in enumerate(D[f])]
        bi, bj = set(), set()
        for w, i, j in sorted(paare):
            if i not in bi and j not in bj and w <= 24:
                T[i][f] = D[f][j]
                bi.add(i)
                bj.add(j)
    diff = lambda a, b: (a - b + 180) % 360 - 180
    for t in T:
        da = [f for f, x in enumerate(t) if x]
        for f in range(len(t)):
            if t[f]:
                continue
            v, h = max((q for q in da if q < f), default=None), min((q for q in da if q > f), default=None)
            if v is None or h is None:
                t[f] = list(t[h if v is None else v])
                t[f][3] = 0
            else:
                u = (f - v) / (h - v)
                t[f] = [t[v][0] * (1 - u) + t[h][0] * u, t[v][1] * (1 - u) + t[h][1] * u, t[v][2] + diff(t[h][2], t[v][2]) * u, 0, t[v][4]]
        w = [x[2] for x in t]
        for f in range(1, len(t) - 1):                  # Median aus drei: ein einzelner Ausreißer lässt die Flamme nicht zucken
            d = sorted([diff(w[f - 1], w[f]), 0, diff(w[f + 1], w[f])])
            t[f][2] = w[f] + d[1]
    sicht = lambda t, f: t[f][3] > 0 or (0 < f < len(t) - 1 and t[f - 1][3] > 0 and t[f + 1][3] > 0)      # verdeckte Düse: weder Ausleger noch Flamme
    return [[t[f][:3] + [t[f][4]] for t in T if sicht(t, f)] for f in range(len(D))], [[t[f][:2] for t in T] for f in range(len(D))]


def jacke(a):
    """Von hinten ist Monias Jacke schwarz: große weiße Flächen (das Modell zeigte dort ihr Hemd) werden zu Jackenstoff, Kragen und Gürtel bleiben."""
    for i in inseln((a[..., 3] > 0) & (a[..., :3].min(-1) > 190)):
        ys, xs = np.nonzero(i)
        if i.sum() > 13 or ys.max() - ys.min() >= 4:
            for y, x in zip(ys, xs):
                unten = y == ys.max() or not i[y + 1, x]
                a[y, x] = (*rgb('fefffc' if unten and ys.max() - y < 2 and i.sum() > 13 else '2f312e' if x < xs.mean() else '1f201e'), 255)
    mitte = np.nonzero(a[..., 3])[1].mean()
    for i in inseln((a[..., 3] > 0) & (a[..., :3].min(-1) > 190)):      # eine weiße Faust neben dem Körper bekommt Haut
        ys, xs = np.nonzero(i)
        if abs(xs.mean() - mitte) > 7:
            for y, x in zip(ys, xs):
                a[y, x] = (*rgb('fce7d6' if y == ys.min() else 'f7bc97'), 255)
    return a


# ---- Köpfe ------------------------------------------------------------------------------------------------------------------------------------------------
HAAR = [rgb(h) for h in ('001a33', '002546', '002e5a', '003667', '014483', '083d76', '1e39ff', '7e92ff')]
ZEILE = {'s': 2, 'sw': 3, 'w': 4, 'nw': 5, 'n': 6}
FLUG = np.array(Image.open(os.path.join(ROOT, 'arcade', 'moe-wars', 'sprites', 'monia-flug.png')).convert('RGBA'))


def ist(a, farben):
    m = np.zeros(a.shape[:2], bool)
    for c in farben:
        m |= (a[..., :3] == c).all(-1) & (a[..., 3] > 0)
    return m


def flugbild(seite, k, flamme=False):
    """Bild k der Flugschleife in der 64er-Zelle, Füße auf Zeile 46."""
    z = FLUG[ZEILE[seite] * 36:ZEILE[seite] * 36 + 36, k * 34:k * 34 + 34].copy()
    if not flamme:
        z[ist(z, [rgb(h) for h in FLAMME])] = 0
    o = np.zeros((Z, Z, 4), np.uint8)
    o[13:49, 15:49] = z
    return o


def kopfmaske(a, seite):
    """Monias Kopf: alles Haar und das Gesicht dazwischen; im Profil auch Auge, Nase und Mund davor."""
    h = ist(a, HAAR)
    m, oben = h.copy(), np.nonzero(h)[0].min()
    for y in range(oben, oben + {'s': 12, 'sw': 12, 'w': 14, 'nw': 10, 'n': 13}[seite] + 1):
        z = np.nonzero(h[y])[0]
        if not len(z):
            continue
        m[y, z.min():z.max() + 1] |= a[y, z.min():z.max() + 1, 3] > 0
        if seite in ('s', 'sw'):
            x = z.max() + 1
            while a[y, x, 3] and a[y, x, :3].min() > 100 and x - z.max() < (4 if y > oben + 9 else 2):
                m[y, x] = True
                x += 1
        if seite == 'w' and oben + 7 <= y < oben + 13:
            for x in range(z.min() - 1, z.min() - 4, -1):
                p = a[y, x].astype(int)
                if not p[3] or (p[:3].max() - p[:3].min() < 15 and p[:3].max() < 110) or tuple(p[:3]) == rgb('311800'):
                    break
                m[y, x] = True
    return m


def monia_koepfe(seite):
    """32 wehende Köpfe, auf Bild 0 ausgerichtet, und ihr Gesicht mit geschlossenen Augen (das zwinkernde Lid auch auf dem anderen Auge)."""
    h0, l = ist(flugbild(seite, 0), HAAR), []
    for k in range(32):
        a = flugbild(seite, k)
        h = ist(a, HAAR)
        _, dy, dx = min((int(np.logical_xor(np.roll(h, (dy, dx), (0, 1)), h0).sum()), dy, dx) for dy in range(-4, 5) for dx in range(-2, 3))
        q = np.roll(a, (dy, dx), (0, 1))
        m = kopfmaske(q, seite)
        m |= m0 if k else False                        # das dunkle Lid im Profil gehört auch zum Gesicht
        m0 = m if not k else m0
        l.append(np.where(m[..., None], q, 0))
    zu = l[22].copy()
    if seite in ('s', 'sw'):
        d = (np.abs(zu.astype(int) - l[0].astype(int)).sum(-1) > 40) & (l[0][..., 3] > 0)
        for y, x in zip(*np.nonzero(d)):
            sx = {'s': 63, 'sw': 61}[seite] - x            # Mitte zwischen den Augen
            if 26 <= y <= 32 and x < 38 and zu[y, sx, 3]:
                zu[y, sx] = zu[y, x]
    return l, zu


BARTAS = np.array(Image.open(os.path.join(HIER, 'quellen', 'bartas-grund.png')).convert('RGBA'))
BKOPF = np.array(Image.open(os.path.join(HIER, 'quellen', 'bartas-koepfe.png')).convert('RGBA'))
WKOPF, WALT = beato('koepfe'), beato('alte-frames')
KKOPF, KIDLE = vorlage('karian', 'koepfe'), vorlage('karian', 'idle')
IKOPF, IIDLE = vorlage('ida', 'koepfe'), vorlage('ida', 'idle')
SKOPF, SIDLE, SGEHT = vorlage('sett', 'koepfe'), vorlage('sett', 'idle'), vorlage('sett', 'geht')
ALT = {'beato': WALT, 'ida': vorlage('ida', 'alte-frames')}      # Bilder 'alt:<Zeile>:<Bild>'
MKOPF = {s: monia_koepfe(s) for s in SEITEN}


def kopf(figur, seite, ausdruck, k):
    if figur == 'monia':
        return MKOPF[seite][1] if ausdruck == 'zu' else MKOPF[seite][0][k * 3 % 20]
    r, c = ['', 'schrei', 'zu'].index(ausdruck), SEITEN.index(seite)
    return {'beato': WKOPF, 'bartas': BKOPF, 'karian': KKOPF, 'ida': IKOPF, 'sett': SKOPF}[figur][r * Z:(r + 1) * Z, c * Z:(c + 1) * Z]


def drehkopf(k, d):
    if not d:
        return k
    ys, xs = np.nonzero(k[..., 3])
    cy, cx = (ys.min() + ys.max() + 1) // 2, (xs.min() + xs.max() + 1) // 2
    o = np.zeros_like(k)
    o[cy - 12:cy + 12, cx - 12:cx + 12] = np.rot90(k[cy - 12:cy + 12, cx - 12:cx + 12], d)
    return o


def straehnen(k, a=None):
    """Idas Haarspitzen links und rechts auf den Schultern (Kopf k, noch ungedreht): im Liegen (a = None) ganz weg, sonst nur dort, wo im Bild a darunter auch etwas ist. Sonst stünden sie wie Schnurrhaare ab."""
    ys, xs = np.nonzero(k[..., 3])
    y, x = np.mgrid[:Z, :Z]
    mitte = (xs.min() + xs.max()) / 2
    spitze = (k[..., 3] > 0) & (y >= ys.min() + 9) & (np.abs(x - mitte) > 6.4)
    o = k.copy()
    o[spitze & (True if a is None else a[..., 3] == 0)] = 0
    return o


def scheitel(a, k, d):
    """Setts Kapuze ist so schwarz wie seine Kutte, die Farben allein verraten nicht, wo sie sitzt. Darum: (Achse, Versatz), mit dem ihre Spitze am Rand der Figur liegt, oben bzw. im Liegen am Kopfende."""
    p = a[..., :3].astype(int)
    dunkel = (a[..., 3] > 0) & (p.max(-1) < 120)
    if not d:
        x = np.nonzero(dunkel)[1]
        mitte = int(np.median(x))
        dunkel[:, :max(0, mitte - 7)] = dunkel[:, mitte + 8:] = False
        y = int(np.nonzero(dunkel)[0].min())
        o = np.nonzero(k[..., 3])[0].min()
        spitze = lambda m, z: np.nonzero(m[z + 2:z + 9])[1]
        return 0, y - int(o), int(np.median(spitze(dunkel, y)) - np.median(spitze(k[..., 3] > 0, o)))
    q, z = np.nonzero(dunkel)[1], np.nonzero(k[..., 3])[1]
    return 1, int(q.min() - z.min() if d == 1 else q.max() - z.max())


def suche(a, k, rand=None):
    """Versatz (dy, dx), an dem der Kopf k am besten auf das Bild passt; rand = (Achse, Versatz) aus `scheitel`."""
    ys, xs = np.nonzero(k[..., 3])
    f, g = k[ys, xs, :3].astype(int), np.zeros((Z * 2, Z * 2, 4), int)
    g[32:96, 32:96] = a
    best = None
    for dy in range(-9, 26):
        for dx in range(-18, 19):
            if rand and (abs((dy, dx)[rand[0]] - rand[1]) > 2 or len(rand) > 2 and abs(dx - rand[2]) > 2):
                continue
            p = g[ys + dy + 32, xs + dx + 32]
            c = np.minimum(np.abs(p[:, :3] - f).sum(1), 220)
            c[p[:, 3] < 128] = 260
            w = c.mean() + .01 * (abs(dx) + abs(dy))
            if best is None or w < best[0]:
                best = (w, dy, dx)
    return best


def dicker(m, n):
    for _ in range(n):
        q = m.copy()
        q[1:] |= m[:-1]
        q[:-1] |= m[1:]
        q[:, 1:] |= m[:, :-1]
        q[:, :-1] |= m[:, 1:]
        m = q
    return m


def setze(a, k, d, figur):
    """Den gemalten Kopf entfernen und den Originalkopf k (schon an Ort und Stelle, Drehung d) einsetzen."""
    s, o = k[..., 3] > 0, a.copy()
    if figur == 'monia':
        p = a[..., :3].astype(int)
        o[(a[..., 3] > 0) & (p[..., 2] > p[..., 0] + 18) & (p[..., 2] > p[..., 1] + 8) & (p[..., 0] < 150)] = 0
    if figur == 'karian':                              # Kopfkontur, Ohren und Schminke des gemalten Kopfes neben dem Originalkopf: weg; Arme (Haut mit Ausläufern weiter draußen) bleiben
        ys, xs = np.nonzero(s)
        y, x = np.mgrid[:Z, :Z]
        ueber = (y <= ys.max() - 1 if d == 0 else x <= xs.max() - 1 if d == 1 else x >= xs.min() + 1) & dicker(s, 5) & ~s
        o[ueber & ist(a, [rgb(h) for h in ('181818', '292929', '000000', 'ff292d', 'c6292d', 'a40000', '800000', '600000', 'acd5ff', 'f6ffff', 'ffe6d5')])] = 0
        arm = dicker(s, 5)
        for i in inseln((o[..., 3] > 0) & ueber & ist(o, [rgb(h) for h in ('f6bd7b', 'd5a462', 'b47b31', 'ffd5a4', 'f6cd8b', '311800', '201800', '292100')])):
            if not (dicker(i, 1) & (o[..., 3] > 0) & ~arm & ~s).any() and i.sum() < 14:
                o[i] = 0
    if figur == 'sett':                                # die gemalte Kapuze neben der echten: weg bis auf Ärmel, die zu einer Hand führen oder weiter hinausragen
        ys, xs = np.nonzero(s)
        y, x = np.mgrid[:Z, :Z]
        ueber = (y <= ys.min() + 10 if d == 0 else x <= xs.min() + 10 if d == 1 else x >= xs.max() - 10) & dicker(s, 5) & ~s
        p = o[..., :3].astype(int)
        arm = dicker((o[..., 3] > 0) & (p[..., 0] > 150) & ~dicker(s, 1), 4)
        o[ueber & ~arm] = 0
    if figur == 'beato':                               # Haar und Hut des gemalten Kopfes: über dem Kinn nichts davon neben dem Originalkopf
        ys, xs = np.nonzero(s)
        y, x = np.mgrid[:Z, :Z]
        ueber = (y <= ys.max() - 1 if d == 0 else x <= xs.max() - 1 if d == 1 else x >= xs.min() + 1) & dicker(s, 6)
        o[ueber & ~s & ist(a, [rgb(h) for h in ('ffcc80', 'd19745', '965f0c', 'ecb25e', '782a31', 'ab3c46', 'b05961', '44181c', '6b3b00')])] = 0
        o[(y < ys.min() + 9 if d == 0 else x < xs.min() + 9 if d == 1 else x > xs.max() - 9) & ~s & ~dicker(ist(o, [rgb(h) for h in ('f7bc97', 'ffd6a3', 'fce7d6', 'ffd290')]) & ~s, 2)] = 0
    ring = dicker(s, 3)
    ys, xs = np.nonzero(s)
    y, x = np.mgrid[:Z, :Z]
    teil = (o[..., 3] > 0) & ~s & (y < ys.max() if d == 0 else x < xs.max() if d == 1 else x > xs.min())
    for i in inseln(teil):                             # Reste des alten Kopfes; Arme ragen aus dem Ring heraus und bleiben
        if not (i & ~ring).any():
            o[i] = 0
    o[s] = k[s]
    if figur == 'karian':                              # einzelne dunkle Zacken, die vom gemalten Ohr übrig sind
        for _ in range(2):
            p = np.pad(o[..., 3] > 0, 1).astype(int)
            o[(p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] <= 1) & dicker(s, 4) & ~s & (o[..., :3].max(-1) < 60)] = 0
    if d == 0:                                         # Lücke am Hals schließen
        for x in range(xs.min(), xs.max() + 1):
            if not s[:, x].any():
                continue
            b = np.nonzero(s[:, x])[0].max()
            for h in (1, 2):
                if b + h + 1 < Z and not o[b + 1:b + 1 + h, x, 3].any() and o[b + h + 1, x, 3]:
                    o[b + 1:b + 1 + h, x] = o[b + h + 1, x]
                    break
    return o


def hals(a, o, k, seite, d, figur='monia'):
    """Der Originalkopf ist oft kleiner als der gemalte: Was dadurch zwischen Kopf und Rumpf leer wurde, schließen (a = vorher, o = mit Originalkopf k). Wo Haar war,
    fällt es bis auf die Schultern, sonst Jacke. Von hinten sieht man keinen nackten Nacken."""
    p = a[..., :3].astype(int)
    haar = (a[..., 3] > 0) & (p[..., 2] > p[..., 0] + 18) & (p[..., 2] > p[..., 1] + 8) & (p[..., 0] < 150)
    dunkel = (a[..., 3] > 0) & (p.max(-1) < 110) & ~haar
    if figur == 'beato':
        haar[:] = False
    if figur == 'karian':                              # was der gemalte Kopf freigibt, ist Robe; nackter Nacken und Schminke bleiben nicht stehen
        haar[:] = False
        dunkel = (a[..., 3] > 0) & ~((p[..., 0] > 140) & (p[..., 1] > 60)) & ~((p[..., 0] > 180) & (p[..., 2] < 60))
    kopf_nah = dicker(k[..., 3] > 0, 5)
    for _ in range(3):
        voll = o[..., 3] > 0
        seiten = [np.maximum.accumulate(voll, 0), np.flip(np.maximum.accumulate(np.flip(voll, 0), 0), 0), np.maximum.accumulate(voll, 1), np.flip(np.maximum.accumulate(np.flip(voll, 1), 1), 1)]
        nachbarn = sum(np.pad(voll, 1)[1 + y:65 + y, 1 + x:65 + x].astype(int) for y, x in ((0, 1), (1, 0), (0, -1), (-1, 0)))
        luecke = ~voll & (a[..., 3] > 0) & kopf_nah & (sum(q.astype(int) for q in seiten) >= 3) & (nachbarn >= 1)
        if not luecke.any():
            break
        o[luecke & haar] = (*rgb('001a33'), 255)
        o[luecke & ~haar] = (*rgb('5010ad' if figur == 'karian' else '191b18'), 255)
        o[luecke & dunkel] = a[luecke & dunkel]
    if figur == 'monia' and seite in ('nw', 'n') and d == 0:
        ys, xs = np.nonzero(k[..., 3])
        haut = (o[..., 3] > 0) & (k[..., 3] == 0) & (o[..., 0] > 190) & (o[..., 2] < 215)
        for i in inseln(haut):
            y, x = np.nonzero(i)
            if y.min() <= ys.max() + 2 and xs.min() <= x.mean() <= xs.max() and not (dicker(i, 1) & ist(o, [rgb('311800')])).any():
                o[i] = (*rgb('001a33'), 255)
    return o


def schlitze(a, k):
    """PixelLab ließ beim Schlag schräg nach oben unter Monias Schulter waagrechte Schlitze im Rumpf, durch die der Hintergrund schien. Ein bis zwei leere Zeilen zwischen
    Jacke und Jacke, dicht unter dem Kopf k, bekommen den Stoff von darunter oder darüber; Lücken zu Händen, Beinen und Jetpack bleiben."""
    o, voll, stoff = a.copy(), a[..., 3] > 0, (a[..., 3] > 0) & (a[..., :3].max(-1) < 110) & (a[..., :3].max(-1).astype(int) - a[..., :3].min(-1) < 12)
    ys, xs = np.nonzero(k[..., 3])
    mitte = int(np.median(xs))
    for x in range(max(1, mitte - 8), min(Z - 1, mitte + 8)):
        for y in range(ys.max() - 3, min(Z - 3, ys.max() + 8)):
            if voll[y, x] or not stoff[y - 1, x]:
                continue
            for h in (1, 2):
                if stoff[y + h, x] and not voll[y:y + h, x].any():
                    o[y:y + h, x] = max(a[y - 1, x], a[y + h, x], key=lambda c: int(c[0]))
                    break
    return o


_roh = {}
_kopf = {}      # (Figur, Bewegung, Seite, Saat) → je Bild (Kopfansicht, Drehung, dy, dx, Ausdruck): Dort setzt tools/skins.py die Köpfe der Skins ein


def streifen(figur, bew, seite, saat):
    """Ganzer Streifen, geputzt: (Bilder, Düsen)."""
    sch = (figur, bew, seite, saat)
    if sch in _roh:
        return _roh[sch]
    im = np.array(Image.open(os.path.join(QUELLEN, f'{KUERZEL[figur]}_{bew}_{seite}_{saat}.png')).convert('RGBA'))
    bilder, D, pal = [], [], PAL[figur]
    for i in range(im.shape[1] // Z):
        a = im[:, i * Z:(i + 1) * Z].copy()
        if figur == 'monia':
            a, d = duesen_finden(a)
            D.append(d)
        a = kruemel(rasten(a, pal))
        bilder.append(jacke(a) if figur == 'monia' and seite in ('nw', 'n') else a)
    fein, alle_d = spur(D) if D else (None, None)      # Winkel in Grad
    for i, a in enumerate(bilder):                     # gelbe und weiße Flammenreste direkt unter den Düsen
        for x, y in alle_d[i] if alle_d and bew not in ('ko', 'schleudern') else ():
            for m in inseln((a[..., 3] > 0) & (a[..., 0] > 190) & (a[..., 1] > 130)):
                ys, xs = np.nonzero(m)
                if m.sum() < 24 and y - 1.5 <= ys.min() <= y + 2.5 and xs.min() >= x - 6 and xs.max() <= x + 6 and not (dicker(m, 1) & ist(a, [rgb('311800')])).any():      # Hände haben eine braune Kontur
                    a[m] = 0
        if alle_d:
            kruemel(a)
    if sch == ('monia', 'schleudern', 'nw', 1):        # sie überschlägt sich: Düsen verdeckt
        fein = [[] for _ in bilder]
    liegt, aus = LIEGT.get((figur, bew), {}).get(seite), AUSDRUCK.get((figur, bew), AUSDRUCK.get(bew, ''))
    _kopf[sch] = []
    for i, a in enumerate(bilder):
        ruhe = i == 0 and bew != 'los' or i == len(bilder) - 1 and bew not in ('ko', 'lauf', 'flug') + (('s',) if figur in ('beato', 'karian') else ('a',))
        v, d = (liegt[0], liegt[1]) if liegt and liegt[2] <= i <= liegt[3] else (seite, 0)
        such = drehkopf(straehnen(kopf(figur, v, '', 0)) if figur == 'ida' and d else kopf(figur, v, '', 0), d)
        _, dy, dx = suche(a, such, scheitel(a, such, d) if figur == 'sett' else None)
        if (figur, bew, seite) == ('sett', 's', 'sw') and 4 <= i <= 9:      # die gemalte Kapuze hängt hier nach rechts und zieht die Suche mit
            dx -= 4
        if (figur, bew, seite) == ('monia', 'flug', 'nw') and i:
            dy += 1                                    # satt auf den Schultern
        k = np.roll(drehkopf(straehnen(kopf(figur, v, '' if ruhe else aus, i)) if figur == 'ida' and d else kopf(figur, v, '' if ruhe else aus, i), d), (dy, dx), (0, 1))
        if figur == 'ida' and not d and v != 'w':
            k = straehnen(k, a)
        vorher, roh = a, ROH.get((figur, bew, seite))
        roh = roh and roh[0] <= i <= roh[1]
        a = a if roh else setze(a, k, d, figur)
        if figur != 'bartas' and not roh:
            a = hals(vorher, a, k, v, d, figur)
        if figur == 'monia' and seite == 'nw' and bew in ('w', 'd'):
            a = schlitze(a, k)
        if aus == 'schrei':                            # vom größeren gemalten Mund bleibt unter dem Kinn nichts stehen
            ys, xs = np.nonzero(k[..., 3])
            for y in range(ys.max() + 1, ys.max() + 4):
                for x in range(xs.min() + 1, xs.max()):
                    p = a[y, x].astype(int)
                    if p[3] and (p[:3].min() > 200 and p[2] > 205 or tuple(p[:3]) in ((150, 40, 40), (90, 10, 16)) or p[0] > 190 and p[1] < 110):
                        a[y, x] = (*rgb('f6bd7b'), 255)
        if figur != 'monia' and d == 0 and bew not in ('ko', 'schleudern'):      # nie größer als in der Idle (25 Pixel, beim Gehen 26): überzählige Beinzeilen heraus
            oben, unten = np.nonzero(k[..., 3].any(1))[0].min(), np.nonzero(a[..., 3].any(1))[0].max()
            zuviel = unten - oben + 1 - (26 if bew == 'lauf' else 25) - (figur == 'beato') - 3 * (figur == 'sett')
            if zuviel > 0:
                schnitt = unten - 2                    # über den Stiefeln
                a[zuviel:schnitt] = a[:schnitt - zuviel].copy()
                a[:zuviel] = 0
                dy += zuviel
        _kopf[sch].append((v, d, dy, dx, '' if ruhe else aus))
        bilder[i] = kruemel(a, 15 if bew == 'schleudern' else (24 if bew == 'w' else 9) if figur == 'karian' else 7)
    _roh[sch] = bilder, [[[round(x * 2) / 2, round(y * 2) / 2, int(round(w / 22.5)) % 16, int(round(n / 15)) * 15] for x, y, w, n in t] for t in fein] if fein else None
    return _roh[sch]


def idle_monia():
    """Ihre Flugschleife unverändert, samt Flammen (darum schub 0); rechts nicht gespiegelt, sondern die eigenen Ansichten."""
    n = 32
    blatt = np.zeros((Z * 8, Z * n, 4), np.uint8)
    for r in range(8):
        for k in range(n):
            blatt[r * Z + 13:r * Z + 49, k * Z + 15:k * Z + 49] = FLUG[r * 36:r * 36 + 36, k * 34:k * 34 + 34]
    return blatt, dict(dauer=[70] * n, teile={'schleife': [0, n]}), {'duesen': [[[] for _ in range(n)] for _ in range(8)], 'schub': [0] * n}


def idle_bartas():
    """Seine Hero-Idle ohne den Funkenregen; die übrigen Ansichten atmen im selben Takt (Oberkörper ein Pixel auf und ab)."""
    n, hub = 24, [0] * 4 + [-1] * 6 + [0] * 4 + [1] * 6 + [0] * 4
    hero = np.array(Image.open(os.path.join(ROOT, 'data', 'hero-animations', ORIGINAL['bartas'] + '.png')).convert('RGBA'))
    blatt = np.zeros((Z * 8, Z * n, 4), np.uint8)
    grund = {s: BARTAS[:, i * Z:(i + 1) * Z] for i, s in enumerate(SEITEN)}
    for r, (s, sp) in enumerate(REIHEN):
        for k in range(n):
            a = np.zeros((Z, Z, 4), np.uint8)
            if s == 's':
                f = hero[:, k * 36:k * 36 + 36].copy()
                f[:, :10] = f[:, 26:] = 0
                i = max(inseln(f[..., 3] > 0), key=lambda m: m.sum())
                a[10:47, 14:50] = np.where(i[..., None], f, 0)
            else:
                g, h = grund[s], hub[k]
                a[38:] = g[38:]
                if h <= 0:
                    a[:38] = g[:38]
                if h < 0:
                    a[:37] = g[1:38]
                    a[37] = g[37]
                if h > 0:
                    a[1:38] = g[:37]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = spiegeln(a, 'bartas') if sp else a
    return blatt, dict(dauer=[90] * n, teile={'schleife': [0, n]}), {}


def idle_beato():
    """Ihr Tanz ohne die Falter. Von der Seite die Tanzbilder aus dem alten Sheet im selben Takt; Schrägen und Rücken wippen mit."""
    vorn, n, blatt = beato('idle'), 48, np.zeros((Z * 8, Z * 48, 4), np.uint8)
    bild = lambda k: vorn[k // 24 * Z:k // 24 * Z + Z, k % 24 * Z:k % 24 * Z + Z]
    grund, ruecken = {s: beato('grund')[:, i * Z:(i + 1) * Z] for i, s in enumerate(SEITEN)}, []
    hoch = [int(np.nonzero(bild(k)[..., 3].any(1))[0].min()) for k in range(n)]
    for r, (s, sp) in enumerate(REIHEN):
        zeile = []
        for k in range(n):
            h, kick = max(-1, min(1, hoch[k] - int(np.median(hoch)))), 6 <= k % 12 < 11
            if s == 's':
                a = bild(k)
            elif s == 'w':
                a = WALT[:Z, (18 if kick else 16) * Z:(19 if kick else 17) * Z]
            else:
                g, a = grund[s], np.zeros((Z, Z, 4), np.uint8)
                a[38:] = g[38:]
                if h < 0:
                    a[:37], a[37] = g[1:38], g[37]
                elif h > 0:
                    a[1:38] = g[:37]
                else:
                    a[:38] = g[:38]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a[:, ::-1] if sp else a
            zeile.append([31 if sp else 32, 35 + (h if s != 'w' else 0), 0])
        ruecken.append(zeile)
    return blatt, dict(dauer=[90] * n, teile={'schleife': [0, n]}), {'ruecken': ruecken}


def idle_karian():
    """Von vorn seine Hero-Idle samt Schlangenschwert, unverändert; die übrigen Ansichten atmen im selben Takt, ihre Klinge malt die Anzeige (`hand`)."""
    n, blatt, hand = 48, np.zeros((Z * 8, Z * 48, 4), np.uint8), []
    grund = {s: vorlage('karian', 'grund')[:, i * Z:(i + 1) * Z] for i, s in enumerate(SEITEN)}
    bild = lambda k, ohne=0: KIDLE[(k // 24 + ohne * 2) * Z:(k // 24 + ohne * 2 + 1) * Z, k % 24 * Z:k % 24 * Z + Z]
    hoch = [int(np.nonzero(bild(k, 1)[..., 3].any(1))[0].min()) for k in range(n)]
    for r, (s, sp) in enumerate(REIHEN):
        zeile = []
        for k in range(n):
            h, g, a = max(-1, min(1, hoch[k] - int(np.median(hoch)))), grund[s], np.zeros((Z, Z, 4), np.uint8)
            if s == 's':
                a = bild(k)
            else:
                a[41:] = g[41:]
                if h < 0:
                    a[:40], a[40] = g[1:41], g[40]
                elif h > 0:
                    a[1:41] = g[:40]
                else:
                    a[:41] = g[:41]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a[:, ::-1] if sp else a
            x, y = HAND[s]
            zeile.append(None if s == 's' else [Z - 1 - x if sp else x, y + h])
        hand.append(zeile)
    # Im Original ragt die Klinge nach VORN (zum Betrachter) und schnappt dabei im Takt zurück und wieder vor: je Bild ihre Länge und ob sie gerade schlängelt
    klinge = []
    for k in range(n):
        ys, xs = np.nonzero((bild(k) != bild(k, 1)).any(-1))
        klinge.append([int(ys.max() - ys.min() + 1), int(xs.max() - xs.min() > 1)] if len(ys) else [0, 0])
    return blatt, dict(dauer=[90] * n, teile={'schleife': [0, n]}), {'hand': hand, 'klinge': klinge}


def idle_ida():
    """Von vorn ihre Hero-Idle ohne das Feuer; die übrigen Ansichten federn im selben Takt."""
    n, blatt = 48, np.zeros((Z * 8, Z * 48, 4), np.uint8)
    grund = {s: vorlage('ida', 'grund')[:, i * Z:(i + 1) * Z] for i, s in enumerate(SEITEN)}
    bild = lambda k: IIDLE[k // 24 * Z:k // 24 * Z + Z, k % 24 * Z:k % 24 * Z + Z]
    hoch = [int(np.nonzero(bild(k)[..., 3].any(1))[0].min()) for k in range(n)]
    for r, (s, sp) in enumerate(REIHEN):
        for k in range(n):
            h, g, a = max(-1, min(1, hoch[k] - int(np.median(hoch)))), grund[s], np.zeros((Z, Z, 4), np.uint8)
            if s == 's':
                a = bild(k)
            else:
                a[41:] = g[41:]
                if h < 0:
                    a[:40], a[40] = g[1:41], g[40]
                elif h > 0:
                    a[1:41] = g[:40]
                else:
                    a[:41] = g[:41]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a[:, ::-1] if sp else a
    return blatt, dict(dauer=[90] * n, teile={'schleife': [0, n]}), {'flammen': ['#' + h for h in FLAMME[:4]]}


def idle_sett():
    """Von vorn seine Hero-Idle, unverändert; Seite und Rücken federn mit den drei Bildern des alten Sheets im selben Takt, die Schrägen heben und senken sich mit."""
    n, blatt = 40, np.zeros((Z * 8, Z * 40, 4), np.uint8)
    grund = {s: vorlage('sett', 'grund')[:, i * Z:(i + 1) * Z] for i, s in enumerate(SEITEN)}
    bild = lambda k: SIDLE[k // 20 * Z:k // 20 * Z + Z, k % 20 * Z:k % 20 * Z + Z]
    hoch = [int(np.nonzero(bild(k)[..., 3].any(1))[0].min()) for k in range(n)]
    for r, (s, sp) in enumerate(REIHEN):
        for k in range(n):
            h, g, a = max(-1, min(1, hoch[k] - int(np.median(hoch)))), grund[s], np.zeros((Z, Z, 4), np.uint8)
            if s == 's':
                a = bild(k)
            elif s in ('w', 'n'):
                z, c = (1 if s == 'w' else 0) * Z, (1 - h) * Z
                a = SGEHT[z:z + Z, c:c + Z]
            else:
                a[37:] = g[37:]
                if h < 0:
                    a[:36], a[36] = g[1:37], g[36]
                elif h > 0:
                    a[1:37] = g[:36]
                else:
                    a[:37] = g[:37]
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a[:, ::-1] if sp else a
    return blatt, dict(dauer=[100] * n, teile={'schleife': [0, n]}), {}


HAND = {'s': (38, 39), 'sw': (38, 39), 'w': (33, 39), 'nw': (26, 39), 'n': (25, 39)}      # wo er das Schwert in der Grundhaltung hält
ZIELT = {'s': (.35, 1), 'sw': (-.75, .6), 'w': (-1, 0), 'nw': (-.75, -.6), 'n': (0, -1)}


def handpunkt(a, k, seite, bew, bild, eintrag):
    """Wo er in diesem Bild das Schwert hält. Beim Schlag die Hand am gestreckten Arm: das Stück Haut außerhalb des Kopfes, das am weitesten in Schlagrichtung liegt (beim Ausholen am weitesten
    dagegen); sonst die Hand der Grundhaltung, mit dem Kopf mitbewegt."""
    v, d, dy, dx, _ = eintrag
    if d or bew in ('schleudern', 'ko', 'wackeln', 'treffer', 'w', 'a', 'lauf'):      # im Laufen ist das Schwert nicht zu sehen (Spielgestalter 2.1.2027)
        return None
    x0, y0 = HAND[seite]
    if bew not in ('d', 's', 'sieg') or not bild:
        return [int(x0 + dx), int(y0 + dy)]
    haut = ist(a, [rgb(h) for h in ('f6bd7b', 'd5a462', 'b47b31', '8b5210', 'ffd5a4')]) & ~(k[..., 3] > 0) & (np.mgrid[:Z, :Z][0] < 42)
    ys, xs = np.nonzero(haut)
    if not len(ys):
        return [int(x0 + dx), int(y0 + dy)]
    zx, zy = ZIELT[seite]
    if bew == 'sieg':
        zx, zy = 0, -1
    vor = bew == 'sieg' or (bew == 'd' and bild >= 3)
    if seite in ('nw', 'n') and bew == 'd' and vor:    # er schlägt vom Betrachter weg: Der Arm ist hinter dem Kopf
        return [int((27 if seite == 'nw' else 33) + dx), int(32 + dy)]
    w = (xs - 32) * zx + (ys - 36) * zy
    i = w.argmax() if vor else w.argmin()
    return [int(xs[i]), int(ys[i])]


def rueckenpunkt(eintrag):
    """Wo die Flügel sitzen: im Nacken des Kopfes, wie er im Bild liegt (v, d, dy, dx aus `_kopf`)."""
    v, d, dy, dx, _ = eintrag
    ys, xs = np.nonzero(kopf('beato', v, '', 0)[..., 3])
    if not d:
        return [int(32 + dx), int(35 + dy), 0]
    cy, cx = (ys.min() + ys.max() + 1) // 2 + dy, (xs.min() + xs.max() + 1) // 2 + dx
    return [int(cx + 8 * d), int(cy), d]


def strahl(bew, k, seite, w, n):
    """Strahlrichtung: fest vorgegeben (`strahl`), sonst senkrecht zur Düse, also gerade nach unten wie in der Idle, solange das Jetpack waagerecht steht.
    Wer durch die Luft geschleudert wird (`eng` ab 4), behält die gemessene Richtung."""
    S = SCHUB[bew]
    fest = S.get('strahl', [None] * 99)[k]
    if fest is not None:
        return fest[seite] if isinstance(fest, dict) else fest
    if S['eng'] >= 4:
        return 4 if abs(n) < 25 and 1 < w < 7 else w
    return (4 + max(-S['eng'], min(S['eng'], 0 if abs(n) < 25 else int(round(n / 22.5))))) % 16


def spiegeln(a, figur):
    o = a[:, ::-1].copy()
    if figur == 'bartas':                              # Narbe zurückdrehen: nur auf der Brust, nicht im Mund
        oben = np.nonzero(o[..., 3].any(1))[0]
        m = (o[..., :3] == NARBE).all(-1) & (o[..., 3] > 0)
        m[:(oben[0] if len(oben) else 0) + 11] = False
        ys, xs = np.nonzero(m)
        if len(xs) > 1 and xs.max() - xs.min() <= 9:
            s = xs.min() + xs.max()
            haut = rgb('f6bd7b')
            for y, x in zip(ys, xs):
                o[y, x] = (*haut, 255)
            for y, x in zip(ys, xs):
                if o[y, s - x, 3] and o[y, s - x, 0] > 150:
                    o[y, s - x] = (*NARBE, 255)
    return o


def schreibe(figur, bew, blatt, reihen, A, mehr, pal=None):
    Image.fromarray(figurentreu(blatt, ORIGINAL[figur], pal)).save(os.path.join(ZIEL, f'{figur}-{bew}.png'), optimize=True)
    m = {'sheet': f'{figur}-{bew}.png', 'frameWidth': Z, 'frameHeight': Z, 'frames': blatt.shape[1] // Z, 'frameMs': A['dauer'][0], 'loop': 'schleife' in A['teile'], 'layout': 'horizontal',
         'reihen': reihen, 'richtungen': len(reihen), 'fuss': FUSS, 'dauer': A['dauer'], 'teile': A['teile'], 'marken': A.get('marken', {}), **mehr}
    with open(os.path.join(ZIEL, f'{figur}-{bew}.json'), 'w', encoding='utf-8') as f:
        json.dump(m, f, ensure_ascii=False, separators=(',', ':'))


def backe(figur, bew):
    A = AUSWAHL[figur][bew]
    if not A:
        blatt, A, mehr = {'monia': idle_monia, 'bartas': idle_bartas, 'beato': idle_beato, 'karian': idle_karian, 'ida': idle_ida, 'sett': idle_sett}[figur]()
        return schreibe(figur, bew, blatt, [f'r{i}' for i in range(8)], A, mehr)
    n = max(len(b) for _, b in A['b'].values())
    reihen = [(s, sp, f'r{i}') for i, (s, sp) in enumerate(REIHEN) if s in A['b']]
    blatt, duesen, zahl, mehr, ruecken = np.zeros((Z * len(reihen), Z * n, 4), np.uint8), [], [], {}, []
    for r, (s, sp, _) in enumerate(reihen):
        saat, l = A['b'][s]
        dz = []
        ruecken.append([])
        for k in range(n):
            i = l[min(k, len(l) - 1)]
            if isinstance(i, str) and i.startswith('alt:'):
                y, x = (int(q) * Z for q in i.split(':')[1:])
                a = ALT[figur][y:y + Z, x:x + Z]
                blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = a[:, ::-1] if sp else a
                ruecken[-1].append([31 if sp else 32, 35, 0])
                continue
            quelle, woher = i.split(':')[0] if isinstance(i, str) and ':' in i else s, bew
            if isinstance(i, str) and '.' in i:        # 'd.4' = Bild 4 derselben Richtung aus der Bewegung d
                woher, i = i.split('.')
            bilder, D = streifen(figur, woher, quelle, saat)
            i = int(i.split(':')[-1]) if isinstance(i, str) else i
            blatt[r * Z:(r + 1) * Z, k * Z:(k + 1) * Z] = spiegeln(bilder[i], figur) if sp else bilder[i]
            if figur == 'beato':
                x, y, d = rueckenpunkt(_kopf[figur, bew, quelle, saat][i])
                ruecken[-1].append([Z - 1 - x, y, -d] if sp else [x, y, d])
            if figur == 'karian':
                e = _kopf[figur, woher, quelle, saat][i]
                h = handpunkt(bilder[i], np.roll(drehkopf(kopf(figur, e[0], '', 0), e[1]), (e[2], e[3]), (0, 1)), quelle, woher, i, e)
                ruecken[-1].append([Z - 1 - h[0], h[1]] if h and sp else h)
            if D:
                l2 = [(x, y, strahl(bew, k, s, w, n), n) for x, y, w, n in D[i]]
                dz.append([[Z - 1 - x, y, (8 - w) % 16, -n] if sp else [x, y, w, n] for x, y, w, n in l2])
        duesen.append(dz)
        zahl.append(len(l))
    if 'zyklus' in A:                                  # Schrittzyklen sind je Richtung verschieden lang, dauern aber gleich lang
        mehr = {'zyklus': A['zyklus'], 'zahl': [z - A['teile']['schleife'][0] for z in zahl]}
        A = dict(A, teile=dict(A['teile'], schleife=[1, n - 1]))
    if figur == 'monia':
        mehr = {'duesen': duesen, 'schub': SCHUB[bew]['schub']}
    if figur == 'beato':
        mehr['ruecken'] = ruecken
    if figur == 'karian':
        mehr['hand'] = ruecken
    if bew == 'ko':                                    # unterste Zeile des Liegenden je Richtung: So weit muss er bis zum Boden fallen
        mehr['liegt'] = [int(np.nonzero(blatt[r * Z:(r + 1) * Z, -Z:, 3])[0].max()) + 1 for r in range(len(reihen))]
    schreibe(figur, bew, blatt, [x[2] for x in reihen], A, mehr)


def flammen():
    """Monias Flammen aus der Original-Idle, unverändert in Form und Farbe: Reihe l = linkes, r = rechtes Triebwerk, 16 Bilder, oberste Zeile = direkt unter der Düse."""
    B, H = 9, 20
    blatt = np.zeros((2 * H, 16 * B, 4), np.uint8)
    for r, x0 in enumerate((2, 23)):
        for k in range(16):
            f = FLUG[72:108, k * 68 + x0:k * 68 + x0 + B]
            m = ist(f, [rgb(h) for h in FLAMME])
            oben = np.nonzero(m[:, 3])[0].min()        # Zeile unter dem Ausleger
            q = np.where(m[..., None], f, 0)[oben:oben + H]
            blatt[r * H:r * H + len(q), k * B:k * B + B] = q
            for x in range(1, 8):                      # unter der Düse lückenlos (der Arm verdeckt dort teils eine Ecke)
                sp = np.nonzero(q[:, x, 3])[0]
                blatt[r * H:r * H + sp.min(), k * B + x] = q[sp.min(), x]
    Image.fromarray(blatt).save(os.path.join(ZIEL, 'monia-flamme.png'), optimize=True)
    with open(os.path.join(ZIEL, 'monia-flamme.json'), 'w', encoding='utf-8') as f:
        json.dump({'sheet': 'monia-flamme.png', 'frameWidth': B, 'frameHeight': H, 'frames': 16, 'frameMs': 50, 'loop': True, 'layout': 'horizontal', 'reihen': ['l', 'r'], 'mitte': [4.5, 3.5]}, f, separators=(',', ':'))


PAL = {f: palette(f) for f in ORIGINAL}

if __name__ == '__main__':
    os.makedirs(ZIEL, exist_ok=True)
    with Pool() as p:
        p.starmap(backe, [(figur, bew) for figur, T in AUSWAHL.items() for bew in T], chunksize=1)
    flammen()
