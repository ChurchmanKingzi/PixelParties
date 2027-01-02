# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Köpfe der Skins als Textraster → quellen/skins/<skin>-koepfe.png (von Hand gepixelt, kein PixelLab).

    python3 arcade/the-pixel-cup/tools/skinkoepfe.py [--pruefen]     (braucht PIL, numpy; danach skins.py laufen lassen)

Die Blätter, die skins.py in jedes Bild jeder Bewegung einsetzt: Zellen 64×64, Zeilen neutral / Schrei / Augen zu, Spalten s sw w nw n ne e se (die Monias nur
s sw w nw n, rechts wird gespiegelt; Alien Bartas alle acht, damit der Scouter auf seinem linken Auge bleibt). Wer einen Kopf ändert, ändert ihn HIER und backt neu.
`--pruefen` schreibt nichts und meldet nur, ob die Blätter zu den Rastern passen.

Format: je Ansicht ein Raster, jede Zeile »y @x Zeichen…« = Bildzeile y der Zelle, ab Spalte x, ein Zeichen je Pixel, ».« = durchsichtig. Die Zeichen stehen je
Skin in LEGENDE (Zeichen → Farbe); alle Farben kommen aus der Hero-Idle des Skins. SCHREI und ZU nennen nur die Zeilen, die vom neutralen Kopf abweichen
(»y -« = Zeile entfällt).

Regeln (Spielgestalter): s (von vorn, neutral) ist der Kopf der Hero-Idle und bleibt, wie er ist. Kopfgröße und Lage des Gesichts sind die des Originals
(figuren.kopf). Blick nach w = links, man sieht die linke Kopfseite: Lightning-Fasts Locke, Delusionals Zopf und Spange sitzen links (von vorn rechts im Bild,
von hinten links), die Schlaufe rechts. Der Scouter des Aliens: dunkles Ohrteil ganz hinten am linken Ohr, waagrechter dünner Steg auf
Augenhöhe, getöntes Glas vor dem Auge. Nichts oberhalb der Augenhöhe (las sich als Gurt), das Ohrteil nie frei stehend, hell oder rund (las sich als zweites Auge). Schatten im Haar nur in den Haartönen der Front, als Strähnenfugen und Büschelkanten, Licht von oben links.
"""
import os
import sys

import numpy as np
from PIL import Image

QS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'quellen', 'skins')
ANSICHTEN = ['s', 'sw', 'w', 'nw', 'n', 'ne', 'e', 'se']
Z = 64

LEGENDE = {
    'delusional-monia': {'K': '170e23', 'k': '1c1620', 'N': '0c1018', 'n': '242338', 'M': '24293f', 'd': '362d42', 'v': '473b5f', 'V': '54486b', 'l': '5c5176', 'L': '73688d', 'X': '000000', 's': 'f7bc97', 'S': 'fce7d6', 'p': 'f7cdb2', 'r': 'ff9797', 'b': '413704', 'o': '67533b', 'g': 'b17d22', 'G': 'dcb443', 'y': 'e9d051', 'Y': 'f5ce88', 'O': 'a96939', 'W': 'ffffff', 'w': 'f2ffff', 'H': '9a9290', '0': '131412'},
    'lightning-fast-monia': {'K': '604b22', 'k': '746543', 'D': '413704', 'B': '311800', 't': 'd6b288', 'c': 'eedaaf', 'y': 'fff7cc', 'Y': 'fffde0', 'W': 'ffffff', 's': 'f7bc97', 'S': 'fce7d6', 'p': 'f3cebf', 'r': 'ff9797', 'e': '809fc0', 'E': '90b7d1', 'w': 'faffff', 'v': 'f2ffff', 'x': '0a050b'},
    'alien-invader-bartas': {'a': 'd5a464', 'i': 'ffd6a3', 'K': '292114', 'M': 'f6bd7b', 'm': 'f8bc77', 'H': 'ffd5a4', 'h': 'ffe6d5', 's': 'd5a462', 'S': 'b57a2d', 'o': 'b47b31', 'c': 'f6cd8b', 'V': '312736', 'L': '1d1432', 'r': '974b55', 'g': 'cbcacf', 'b': 'acd6ff', 'w': 'f2ffff', 'R': '700000', 'd': '2a0b04', 'D': '471206', 'z': '954018', 'Z': '591f00', '0': '674050', '1': '86515c', '2': '919cd0', '3': 'b4b1d0'},
}
KOEPFE = {
    'delusional-monia': {
        's': '''
        17 @27 NNNN......N
        18 @26 NMVLLN....NLN
        19 @25 NM..NNVNNNNolvN
        20 @25 NV.NvvMNlMoyolN
        21 @25 X.NvLMvNMoOoKNvN
        22 @26 NKLMvlMLMoMKNlN
        23 @26 NvlvlMvMLMvv.N
        24 @26 NMMlLsvMLMMM.N
        25 @26 NKvMbsLbMMNN
        26 @26 NKvHgYLHgMKK
        27 @26 NKvwGSSwGMK
        28 @26 KnvpsSSsrMK
        29 @28 KKSsss0
        30 @31 WWd
        ''',
        'sw': '''
        17 @27 NNNN......N
        18 @26 NMVLLN....NLN
        19 @25 NM..NNVNNNNolvN
        20 @25 NV.NvlMNlMoyolN
        21 @25 N.NvLMvlMvoOoKNvN
        22 @26 NKLMvlLMvMoMKNlN
        23 @26 NvlvLMvlMvvMdN.N
        24 @26 NMlLsvMlvMvMdN.N
        25 @26 NKvbsLbvMvMdN
        26 @26 NvHgYSHgMvMdN
        27 @26 NvwGSSwGMvMdN
        28 @26 NvpsSSsrvMdKN
        29 @27 NNsssspNKN
        30 @27 Nv
        ''',
        'w': '''
        18 @27 NNNN
        19 @26 NMVLLN......N
        20 @25 NV...NNNNNNNNlN
        21 @25 NM.NlLlvlLvoNvLN
        22 @25 N.NlLvMlLvoyoNlvN
        23 @27 NvlvMllMoOoKNvN
        24 @27 NlvMvlvMvoMKNlN
        25 @27 NKsMvlvMvvMdNvN
        26 @27 NNbbMvvMdvMdNN
        27 @28 SgHvlMddvndN
        28 @28 SGwvMsdMdndN
        29 @29 rsNvsKdMdnN
        30 @31 NvMKdndKN
        31 @32 NNnNNnN
        ''',
        'nw': '''
        16 @27 N
        17 @26 NLN.....NNNN
        18 @25 NlVlN...NLLVMN
        19 @24 NvlMvoNNNVNN..MN
        20 @24 NlNNoyolLlLlN.VN
        21 @24 NvN.oOoLlMLlvN.N
        22 @24 NlN.NoMlLMllMvN
        23 @24 NMN.NvMllMvlMvdN
        24 @25 N.NNvMvlMvvMddN
        25 @27 NKvMvvMdvMdnN
        26 @27 NsNMdvMddndnN
        27 @27 NsNndMdddndKN
        28 @28 NNnddKdnKdN
        29 @30 NNdNKdNN
        30 @32 N..N
        ''',
        'n': '''
        16 @27 N
        17 @26 NLN......NNNN
        18 @25 NlVlN....NLLVMN
        19 @24 NvlMvoNNNNVNN..MN
        20 @24 NlNNoyolvlLlvN.VN
        21 @24 NvN.oOoLlMLLMvN.N
        22 @24 NlN.NoMlLMllMlvN
        23 @24 NMN.NvMllMvlMvvN
        24 @25 N..NvMvlMvvMvdN
        25 @28 NvMvvMdvMddN
        26 @28 NdMdvMdvndnN
        27 @28 NdndMdddndnN
        28 @28 NdnddKddKdKN
        29 @28 NNndNKdnNnN
        30 @30 NN..NN.N
        ''',
    },
    'lightning-fast-monia': {
        's': '''
        16 @34 KKK
        17 @34 KtyK
        18 @30 K..K..cK
        19 @26 KK.KcKKyKctK
        20 @26 KcKccttcyyK
        21 @27 KcYtcctcKKK
        22 @26 KkYtcytcKcYcK
        23 @25 KycycytctYtccK
        24 @26 KttyYsctYttccK
        25 @26 KkctDsYDttKKK
        26 @25 KykcvepYvetkk
        27 @26 KkcwESSwEtK
        28 @26 KktrpSSprYx
        29 @28 tKWsssKx
        ''',
        'sw': '''
        16 @34 KKK
        17 @34 KccK
        18 @30 K..K..cK
        19 @26 KK.KtKKcKtcK
        20 @26 ktKycttcYcK
        21 @27 KcytcctcKKK
        22 @26 KKytcytcKyccK
        23 @25 KyyYcYtytYtccK
        24 @26 KtyYsctcYttccK
        25 @26 KkcDsYDttcKKK
        26 @25 KykvepYvetckk
        27 @26 KkwESSwEtcK
        28 @26 KkrpSSprYtK
        29 @27 tKsssspK
        ''',
        'w': '''
        16 @31 KKK
        17 @30 KycK
        18 @30 KcK.K
        19 @30 KyK.KK
        20 @28 KKKcKKycK.K
        21 @27 KyYyctyYcKKcK
        22 @26 KyYcyctcyytctK
        23 @27 KcytKcyctckKK
        24 @27 KyckcytcKtcyK
        25 @27 KcstcyctktckK
        26 @27 KKDDtcktctKK
        27 @28 SevcktctkctK
        28 @28 SEwtcsktktkK
        29 @29 rsKtsKktkK
        30 @32 K..KkK
        ''',
        'nw': '''
        16 @28 KKK
        17 @27 KytK
        18 @27 KcK.K
        19 @27 KtK...K....K
        20 @27 KcKKKKyKK.KcK
        21 @26 KyYyKyYctKKcytK
        22 @26 KcyYycytcytkctK
        23 @27 KKyctcyKtckcK
        24 @26 KyctkcytcktyctK
        25 @27 KKKctcktctKtkK
        26 @27 KsKtcktctktkkK
        27 @27 KsKktKtckkKkK
        28 @28 KKKtkKtkkKK
        29 @31 KK.KkkK
        30 @35 K
        ''',
        'n': '''
        16 @29 KKK
        17 @28 KycK
        18 @28 KcK.K
        19 @28 KtK...K....K
        20 @28 KcKKKKyKK.KcK
        21 @27 KycYcyYctKKcyK
        22 @26 KyyYyctyYyctkcK
        23 @27 KKcytcKyctkcK
        24 @26 KyctkcytcKtyctK
        25 @27 KKctcytktcktK
        26 @27 KcktctkctktkkK
        27 @28 KKtKtkctkkKK
        28 @29 KtkKtkkKkK
        29 @30 KK.KkK.K
        30 @34 K
        ''',
    },
    'alien-invader-bartas': {
        's': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @27 KaammmmaaVV
        26 @26 KamDmaLLLVgV
        27 @26 KambZcL02LrV
        28 @27 KmwzhL13LV
        29 @28 KamdDLLV
        30 @29 KdddDK
        ''',
        'sw': '''
        21 @29 KKKKKK
        22 @28 KSsMMMSK
        23 @27 KSMHHhMMSK
        24 @27 KmmmmmmaKK
        25 @27 KammmmaaVV
        26 @27 KDmaLLLVgVV
        27 @27 KbZcL02LrVV
        28 @27 KwzhL13LVK
        29 @28 KmdDLLVK
        30 @28 KdddDKK
        ''',
        'w': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @26 LLLLmmmmVVK
        26 @26 LrbLVVVVrVK
        27 @26 Lr3LmmmmVVK
        28 @26 LLLLmmmmaaK
        29 @27 KdDmmmmaK
        30 @28 KdDaooK
        ''',
        'nw': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @27 KammmmmmaK
        26 @27 KVVmmmmmaK
        27 @26 VVgrVmmmaSK
        28 @27 VrrVmSSaaK
        29 @28 VVammaSK
        30 @28 KSoooSK
        ''',
        'n': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @27 KammmmmmaK
        26 @25 VVKammmmmaaK
        27 @25 VgVammmmaaSaK
        28 @25 VrVaaSSSaaScK
        29 @26 VKSammmaSKK
        30 @28 KooaaooK
        ''',
        'ne': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @27 KammmmmmaK
        26 @27 KammmmmSSK
        27 @27 KammmmScaK
        28 @28 KaSSmmSaK
        29 @29 KammmaK
        30 @29 KoooaKK
        ''',
        'e': '''
        21 @29 KKKKKK
        22 @28 KSammaSK
        23 @27 KSaiimmaSK
        24 @27 KammmmmmaK
        25 @27 KammmmmmmK
        26 @27 KamSSmDDmKL
        27 @27 KamScmbZmmg
        28 @27 KaamSmwzmhL
        29 @28 KaammmDdK
        30 @29 KooaddK
        ''',
        'se': '''
        21 @29 KKKKKK
        22 @28 KSMMMsSK
        23 @27 KsMMhHHMSK
        24 @27 KsammmmmmK
        25 @26 KKsaammmmaK
        26 @26 KsMmDmaLLLK
        27 @26 KsMmbZcL02K
        28 @27 KMmwzhL13K
        29 @28 KKamdDLK
        30 @29 KKdddDK
        ''',
    },
}
SCHREI = {
    'delusional-monia': {
    },
    'lightning-fast-monia': {
    },
    'alien-invader-bartas': {
        's': '''
        26 @26 KamKKaLLLVgV
        27 @26 KamwRcLRrLrV
        28 @27 KmRzhLRrLV
        29 @28 KaDRRDLV
        30 @29 KDRRDK
        ''',
        'sw': '''
        26 @27 KKKaLLLVgVV
        27 @27 KwRcLRrLrVV
        28 @27 KRzhLRrLVK
        29 @28 KDRRDLVK
        30 @28 KDRRDKK
        ''',
        'w': '''
        29 @27 KRRDmmmaK
        30 @28 KRRDooK
        31 @29 dd
        ''',
        'e': '''
        27 @27 KamScmwRmmg
        28 @27 KaamSmmRmhL
        29 @28 KaammRRDK
        30 @29 KooDRRK
        31 @33 dd
        ''',
        'se': '''
        26 @26 KsMmKKaLLLK
        27 @26 KsMmwRcLRrK
        28 @27 KMmRzhLRrK
        29 @28 KKaDRRDK
        30 @29 KKDRRDK
        ''',
    },
}
ZU = {
    'delusional-monia': {
        's': '''
        26 @26 NKvSsYLssMKK
        27 @26 NKvkXSSXkMK
        ''',
        'sw': '''
        26 @26 NvssYSssMvMdN
        27 @26 NvkXSSXkMvMdN
        ''',
        'w': '''
        27 @28 SssvlMddvndN
        28 @28 SXkvMsdMdndN
        ''',
    },
    'lightning-fast-monia': {
        's': '''
        26 @25 KykcsspYsstkk
        27 @26 KkcDBSSBDtK
        ''',
        'sw': '''
        26 @25 KyksspYsstckk
        27 @26 KkDBSSBDtcK
        ''',
        'w': '''
        27 @28 SsscktctkctK
        28 @28 SBDtcsktktkK
        ''',
    },
    'alien-invader-bartas': {
        's': '''
        26 @26 KamMMaLLLVgV
        27 @26 KamKKcLVVLrV
        28 @27 KmsshLVVLV
        ''',
        'sw': '''
        26 @27 KMMaLLLVgVV
        27 @27 KKKcLVVLrVV
        28 @27 KsshLVVLVK
        ''',
        'w': '''
        26 @26 LVVLVVVVrVK
        27 @26 LVVLmmmmVVK
        ''',
        'e': '''
        27 @27 KamScmmmmmg
        28 @27 KaamSmKKmhL
        ''',
        'se': '''
        26 @26 KsMmMMaLLLK
        27 @26 KsMmKKcLVVK
        28 @27 KMmsshLVVK
        ''',
    },
}


def raster(text):
    """»y @x Zeichen« → {y: (x, Zeichen)}; »y -« → {y: None}."""
    d = {}
    for z in text.strip().split('\n'):
        t = z.split()
        d[int(t[0])] = None if t[1] == '-' else (int(t[1][1:]), t[2])
    return d


def zelle(skin, d):
    o = np.zeros((Z, Z, 4), np.uint8)
    for y, v in d.items():
        if v:
            for i, ch in enumerate(v[1]):
                if ch != '.':
                    h = LEGENDE[skin][ch]
                    o[y, v[0] + i] = (int(h[:2], 16), int(h[2:4], 16), int(h[4:], 16), 255)
    return o


def blatt(skin):
    o = np.zeros((3 * Z, 8 * Z, 4), np.uint8)
    for c, s in enumerate(ANSICHTEN):
        if s not in KOEPFE[skin]:
            continue
        for r, mehr in enumerate(({}, SCHREI[skin], ZU[skin])):
            d = raster(KOEPFE[skin][s])
            d.update(raster(mehr[s]) if s in mehr else {})
            o[r * Z:(r + 1) * Z, c * Z:(c + 1) * Z] = zelle(skin, d)
    return o


if __name__ == '__main__':
    for skin in KOEPFE:
        pfad, o = os.path.join(QS, skin + '-koepfe.png'), blatt(skin)
        if '--pruefen' in sys.argv:
            print(skin, 'gleich' if (np.array(Image.open(pfad).convert('RGBA')) == o).all() else 'WEICHT AB')
        else:
            Image.fromarray(o).save(pfad, optimize=True)
