# -*- coding: utf-8 -*-
"""HOUR OF THE BEAST: Gesichtsausdrücke der Porträts, von Hand gepixelt (Spielgestalter 2.1.2027: ohne PixelLab), ein Raster mit den Spielfiguren.

Jede Figur hat in sprites/portraet_<wer>.png fünf Bilder nebeneinander in der Reihenfolge MIMIK; bilder.py setzt sie auf den Hintergrund. Ein Ausdruck ersetzt nur die Punkte des
Gesichts: sieben Zeilen (13 bis 19 der 24×32 großen Figur) ab Spalte 8, ein Zeichen je Punkt, '.' = wie im Original. Farben: GRUND, je Figur überschrieben durch HAUT.
  S Haut  s Schatten  k tiefer Schatten  l helle Haut  p Nase  D Iris oben  R Iris unten  b Augenweiß im Schatten/Träne  w Augenweiß  B Braue/Lid  m Mund  r Zunge/Lippen  t Zähne  e Wangen
"""
MIMIK = ['neutral', 'wuetend', 'traurig', 'genervt', 'froh']
GRUND = {'S': '#f6bd7b', 's': '#d5a462', 'k': '#b47b31', 'l': '#f6cd8b', 'p': '#ffe6d5', 'D': '#5a2000', 'R': '#954018', 'b': '#acd5ff', 'w': '#f6ffff', 'B': '#000000',
         'm': '#5a1a14', 'r': '#b2342e', 't': '#ffffff', 'e': '#ec8c68'}
HAUT = {
    'asriel': {'D': '#000000', 'R': '#bfc6c6', 'g': '#808898'},
    'stephen': {'R': '#5a2000', 'D': '#000000'},
    'rhia': {'S': '#ee9c7b', 's': '#ee9c7b', 'k': '#bd5a39'},
    'rachel': {'S': '#f6cd8b', 's': '#ee9c7b', 'k': '#bd5a39', 'D': '#5a0800', 'R': '#bd3900', 'r': '#d0304a'},
    'erwin': {'D': '#072a3e', 'R': '#0f5882', 'b': '#c4ffff', 'l': '#ffd5a4', 'Y': '#ffc311', 'y': '#c39105'},
    'klaus': {'D': '#7b0818', 'R': '#c52029', 'l': '#ffd5a4'},
    'ingo': {'C': '#f6ffff'},
}
GESICHT = {
    'kris': {
        'wuetend': ['........', '.BBssBB.', '.bBkkBb.', '.wRllRw.', '.eSmmSe.', '..mSSm..', '..ssss..'],
        'traurig': ['.SBSSBS.', '.BSssSB.', '.sDllDs.', '.wRppRw.', '.bSppSs.', '..SmmS..', '..ssss..'],
        'genervt': ['........', '.SSssSS.', '.BBllBB.', '.wRppwR.', '........', '..SSmm..', '..ssss..'],
        'froh':    ['........', '.BBssBB.', '.bDllDb.', '.wRppRw.', '.eSllSe.', '.SmttmS.', '..SmmS..']},
    'klaus': {
        'wuetend': ['........', '.....BB.', '...kkBb.', '...slRw.', '...SmmS.', '...mSSm.', '...ss...'],
        'traurig': ['.....BS.', '.....SB.', '...kSDs.', '........', '........', '...Smm..', '...ss...'],
        'genervt': ['........', '.....SS.', '...kSBB.', '...slwR.', '........', '....mm..', '...ss...'],
        'froh':    ['........', '.....SS.', '...kSBB.', '...slSS.', '...mlSm.', '...Smm..', '...ss...']},
    'asriel': {
        'wuetend': ['........', '.BBssBB.', '.bBkkBb.', '.wDllDw.', '.lmttml.', '..mrrm..', '..llll..'],
        'traurig': ['..B..B..', '.BSssSB.', '.sDllDs.', '.wRppRw.', '.bllll..', '..SmmS..', '..ssss..'],
        'genervt': ['........', '.SSssSS.', '.BBllBB.', '.wgppwg.', '........', '..SSmm..', '..ssss..'],
        'froh':    ['........', '........', '.bDllDb.', '.wwppww.', '.mttttm.', '..mmmm..', '..llll..']},
    'stephen': {
        'wuetend': ['BB....BB', 'SBBssBBS', 'sbBkkBbs', 'kwRllRwk', '........', '..mttm..', '..mmmm..'],
        'traurig': ['..B..B..', 'SBSssSBS', 'BsDllDsB', '........', '........', '..SmmS..', '..ssss..'],
        'genervt': ['........', 'SSSssSSS', 'BBBllBBB', 'kwRppwRk', '........', '..SSmm..', '..ssss..'],
        'froh':    ['........', '........', '........', '........', '.mttttm.', '..mmmm..', '..SSSS..']},
    'ingo': {
        'wuetend': ['.C......', '.SC.....', '.wD..Dw.', '........', '........', '..CttC..', '...mm...'],
        'traurig': ['..C....b', '.CS.....', '.wD..Dw.', '........', '........', '...mm...', '........'],
        'genervt': ['........', '.SS.....', '.CC..wD.', '.ss.....', '........', '....mm..', '........'],
        'froh':    ['.CC.....', '.SS.....', '.BB..tt.', '........', '..mCCm..', '..CttC..', '...mm...']},
    'rhia': {
        'wuetend': ['........', '.BBSSBB.', '.bBkkBb.', '.wRllRw.', '.SlmmlS.', '..mllm..', '........'],
        'traurig': ['..BSSB..', '.BSSSSB.', '.SDllDS.', '........', '........', '..SmmS..', '........'],
        'genervt': ['........', '.SSSSSS.', '.BBllBB.', '.wRppwR.', '........', '..Slmm..', '........'],
        'froh':    ['........', '........', '........', '........', '.SlppmS.', '..Smml..', '........']},
    'rachel': {
        'wuetend': ['........', '.BBs.BB.', '.bBkkBb.', '.wRllRw.', '.emttme.', '..mrrm..', '..ssss..'],
        'traurig': ['..B..B..', '.BSs.SB.', '.sDllDs.', '........', '.bSppSb.', '..SmmS..', '..ssss..'],
        'genervt': ['........', '.SSs.SS.', '.BBllBB.', '.wRppwR.', '........', '..SSmm..', '..ssss..'],
        'froh':    ['........', '.BBs.SS.', '.bDllBB.', '.wRppSS.', '.emppme.', '..SrrS..', '..ssss..']},
    'erwin': {
        'wuetend': ['........', '.BBssBB.', '.bBkkBb.', '.wRllRw.', '........', '...tt...', '..ymmy..'],
        'traurig': ['..B..B..', '.BSSSSB.', '.sDSSDs.', '........', '........', '...mm...', '........'],
        'genervt': ['........', '.SSSSSS.', '.BBSSBB.', '.wRllwR.', '........', '....mm..', '........'],
        'froh':    ['........', '........', '........', '........', '.YmYYmY.', '..YttY..', '...mm...']},
}


def zieh(fig, wer, mimik):
    """Die Figur (24×32, blickt zum Betrachter) mit dem Ausdruck."""
    im = fig.copy()
    farben = {**GRUND, **HAUT.get(wer, {})}
    for y, zeile in enumerate(GESICHT[wer].get(mimik, [])):
        assert len(zeile) == 8, (wer, mimik, y)
        for x, c in enumerate(zeile):
            if c != '.':
                h = farben[c]
                im.putpixel((8 + x, 13 + y), (int(h[1:3], 16), int(h[3:5], 16), int(h[5:], 16), 255))
    return im
