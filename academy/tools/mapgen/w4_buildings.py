# -*- coding: utf-8 -*-
"""The buildings of Port Mulligan's six quarters, each quarter with its own way of building (w4_kit):

    old lanes     o4_   half-timbered terraces with party walls, stepped gables, jettied upper floors, an archway, a gate tower
    market        m4_   arcaded guild houses, mansard-roofed town houses, a market hall on piers, a clock corner
    terraces      t4_   white cubes with roof terraces, pergolas, balconies and outside stairs
    church hill   c4_   the church with its steeple, parsonage, almshouse row, school with a bell turret and a wing
    shipyard      s4_   building sheds with lantern and saw-tooth roofs, brick stores with hoists, customs yard, chimney
    fishers' row  f4_   tarred huts and net lofts on stilts, smokehouse, boat sheds

    python3 w4_buildings.py out.png [name prefix]        contact sheet

Every sprite faces south (some rows also show their back, name + '_n'); L- and U-shaped buildings are several
sprites (name + '_p1' ...) placed together by w4_districts. META[name] tells the map builder what it needs:
tiles wide and deep, doors (pixels from the left edge of the footprint), passage columns, pixel rows below the
wall line, the parts of a composite with their offsets."""
import math
import os
from pal import RAMP, tone, vnoise, Img
import m3
import b3_buildings as B3
import w4_kit as K
from w4_kit import row, unit, M4

NAMES = set()
META = {}
_SPEC = []                                                   # (name, builder, dirs)


def defb(name, fn, dirs=(0,)):
    _SPEC.append((name, fn, dirs))


def U(w, **kw):
    return dict(w=w, **kw)


# shorthand for the walls and roofs of each quarter
FW = dict(wall='rock', wtex='rubble', wall2='cream', wtex2='plaster', timber=True, rmat='tile', rcol='tile', hg=36, hf=26, base=None, jetty=3)      # half-timber over a stone ground floor
FW2 = dict(FW, wall2='white', rcol='slate', rmat='slate')
BRK = dict(wall='brick', wtex='brick', rmat='slate', rcol='slate', hg=36, hf=26, quoins='cream')
STN = dict(wall='cobble', wtex='rubble', rmat='slate', rcol='slate', hg=36, hf=26)
PLS = dict(wall='cream', wtex='plaster', rmat='tile', rcol='tile', hg=36, hf=26)


def _old_lanes():
    # terraces: narrow houses wall to wall, every one different, fronts stepping in and out
    defb('o4_row_a', lambda: row([
        U(2, fl=3, roof='gy', g='Dw'.replace('w', 'W'), up='W', **FW),
        U(3, fl=2, roof='gx', g='WDW', up='WW', set=3, dormers=1, chim=[(0.75, 0.3)], **dict(PLS, wall='orange', shutter='leaf')),
        U(2, fl=4, roof='step', g='DN', up='W', **dict(BRK, hf=24)),
        U(3, fl=2, roof='gx', g='SSD', up='WBW', set=2, awn='red', chim=[(0.3, 0.3)], **FW2),
        U(2, fl=3, roof='gy', g='WD', up='W', **dict(STN, wall2='cream', wtex2='plaster', timber=True)),
    ]), dirs=(0, 4))
    defb('o4_row_b', lambda: row([
        U(3, fl=2, roof='gx', g='WDW', up='WW', chim=[(0.2, 0.3)], **dict(STN, shutter='wood')),
        U(4, fl=3, roof='gx', g='PPPP', up='WBW', dormers=1, pas=(13, 38), ph=36, **dict(FW, hg=44)),
        U(2, fl=3, roof='step', g='DW', up='W', **dict(PLS, wall='yellow', wtex='plaster', rmat='tile')),
        U(3, fl=2, roof='gx', g='DSS', up='WW', set=4, dormers=2, **dict(FW, wall2='pink')),
    ]), dirs=(0, 4))
    defb('o4_row_c', lambda: row([
        U(2, fl=2, roof='gy', g='DW', up='W', **FW2),
        U(2, fl=3, roof='gx', g='WD', up='WW', set=3, chim=[(0.5, 0.3)], **dict(BRK, shutter='white')),
        U(2, fl=2, roof='gy', g='DW', up='B', **dict(FW, wall2='yellow')),
    ]))
    defb('o4_row_d', lambda: row([
        U(2, fl=3, roof='step', g='DW', up='W', **dict(STN, wall='rock', hf=24)),
        U(3, fl=2, roof='gx', g='WDW', up='WLW', set=2, flowers='pink', chim=[(0.8, 0.3)], **dict(PLS, wall='white', rcol='slate', rmat='slate', shutter='blue')),
        U(2, fl=3, roof='gy', g='WD', up='W', **FW),
        U(2, fl=1, roof='gx', g='DW', set=5, chim=[(0.5, 0.3)], **dict(STN, rmat='thatch', rcol='thatch')),
    ]))
    defb('o4_row_e', lambda: row([
        U(2, fl=2, roof='gy', g='WD', up='W', **dict(BRK, rmat='tile', rcol='tile')),
        U(2, fl=3, roof='gy', g='DW', up='W', set=2, **FW2),
        U(4, fl=2, roof='gx', g='PPPP', up='WWW', dormers=2, pas=(13, 38), ph=36, **dict(STN, wall2='cream', wtex2='plaster', timber=True, hg=44)),
        U(2, fl=3, roof='gy', g='DW', up='B', set=3, **dict(FW, wall2='orange')),
        U(2, fl=2, roof='step', g='WD', up='W', **dict(PLS, wall='pink')),
    ]))
    defb('o4_tall', lambda: row([U(2, fl=4, roof='step', g='DN', up='W', hoist=True, **dict(BRK, hf=24))]))
    defb('o4_kate', lambda: row([U(3, fl=1, roof='hip', g='WDW', chim=[(0.7, 0.4)], **dict(STN, rmat='thatch', rcol='thatch', wall='white', wtex='plaster', shutter='wood', hg=34))], dt=2))
    defb('o4_tavern', lambda: row([U(6, fl=2, roof='gx', g='WSSDWW', up='WWBWW', sign='mug', dormers=2, chim=[(0.15, 0.3), (0.85, 0.3)], **dict(FW, timber=2, wall='cream', wtex='plaster', hg=40, hf=30, jetty=4))]))
    defb('o4_smithy', lambda: row([
        U(3, fl=1, roof='pult', g='gg.', hr=14, **dict(STN, wall='rock', rmat='slate', hg=36)),
        U(3, fl=2, roof='gy', g='DWI', up='W', sign='anvil', chim=[(0.25, 0.25)], chw=13, chh=14, **dict(STN, wall='rock')),
    ]))
    defb('o4_bakery', lambda: row([U(4, fl=2, roof='gx', g='SSDW', up='WWW', sign='pretzel', awn='yellow', dormers=1, chim=[(0.8, 0.3)], chw=11, **dict(FW, wall2='yellow'))]))
    defb('o4_post', lambda: row([U(4, fl=2, roof='hip', g='WDSS', up='WWW', sign='letter', board='red', trim='cream', **dict(BRK, hg=40, hf=30))]))
    defb('o4_gate', lambda: row([U(4, fl=3, roof='battlement', g='PPPP', up=['NN', 'N'], spire=32, rmat='slate', rcol='slate', wall='cobble', wtex='rubble', hg=50, hf=26, finial='gold', pas=(12, 38), ph=39)], dt=2))
    defb('o4_well', lambda: row([U(2, fl=1, roof='hip', g='..', hg=20, hr=10, wall='cobble', wtex='rubble', rmat='tile', rcol='tile', base=None, lantern=False)], dt=2))


def _market():
    G = dict(wall='cream', wtex='stone', rmat='tile', rcol='tile', hg=42, hf=30, pier='white')
    defb('m4_guild_a', lambda: row([
        U(3, fl=3, roof='step', g='AAA', up='WW', trim='white', **dict(G, wall='orange', wtex='plaster')),
        U(4, fl=3, roof='mansard', g='AAAA', up=['WLW', 'WWW'], trim='white', flowers='pink', **dict(G, rmat='slate', rcol='slate')),
        U(3, fl=3, roof='step', g='AAA', up='WW', trim='white', **dict(G, wall='teal', wtex='plaster')),
    ]))
    defb('m4_guild_b', lambda: row([
        U(4, fl=2, roof='mansard', g='AAAA', up='WBW', trim='white', **dict(G, wall='yellow', wtex='plaster', rmat='slate', rcol='slate')),
        U(3, fl=3, roof='step', g='AAA', up='WW', trim='white', **dict(G, wall='brick', wtex='brick')),
        U(3, fl=2, roof='gx', g='AAA', up='WW', dormers=2, trim='white', **dict(G, wall='white', wtex='plaster')),
    ]))
    defb('m4_burgher', lambda: row([U(5, fl=3, roof='mansard', g='WWDWW', up=['WWLWW', 'WWWWW'], trim='white', quoins=True, shutter='leaf', flowers='pink', chim=[(0.15, 0.4), (0.85, 0.4)], **dict(G, wall='pink', wtex='plaster', rmat='slate', rcol='slate'))]))
    defb('m4_burgher2', lambda: row([U(5, fl=3, roof='hip', g='SSDSS', up=['WWLWW', 'WWWWW'], trim='gold', quoins=True, awn='blue', chim=[(0.2, 0.4)], **dict(G, wall='white', wtex='plaster', rmat='slate', rcol='blue'))]))
    defb('m4_hall', lambda: row([U(8, fl=1, roof='hip', g='AAAAAAAA', ga='gg....gg', hr=22, turret='slate', **dict(G, hg=44, wall='cream', wtex='stone', rmat='tile', rcol='tile'))], dt=4))
    defb('m4_clock', lambda: row([
        U(2, fl=4, roof='none', g='D.', up=['N', 'N', '.'], spire=24, clock=22, finial='gold', **dict(G, wall='cream', rmat='slate', rcol='teal', hf=26)),
        U(4, fl=3, roof='mansard', g='SSSS', up='WWW', awn='red', trim='white', **dict(G, wall='cream', rmat='slate', rcol='teal', hf=26)),
    ]))
    defb('m4_cafe', lambda: row([U(4, fl=2, roof='flat', g='SSDS', up='WLW', awn='teal', sign='cup', trim='gold', flowers='yellow', **dict(G, wall='white', wtex='plaster', rcol='cream'))]))
    defb('m4_grocer', lambda: row([U(4, fl=2, roof='gx', g='SSDW', up='WWW', awn='red', sign='leaf', dormers=2, **dict(G, wall='cream', wtex='plaster'))]))
    defb('m4_bakery', lambda: row([U(3, fl=3, roof='step', g='SSD', up='WW', awn='yellow', sign='pretzel', chim=[(0.8, 0.2)], **dict(G, wall='yellow', wtex='plaster', hf=26))]))
    defb('m4_post', lambda: row([U(5, fl=2, roof='hip', g='WWDWW', up='WWWWW', sign='letter', board='red', trim='white', quoins=True, turret='slate', **dict(G, wall='brick', wtex='brick', rmat='slate', rcol='slate'))]))
    defb('m4_chandler', lambda: row([U(4, fl=3, roof='gy', g='SSDW', up=['WHW', 'WHW'], sign='anchor', hoist=True, gab='H', **dict(G, wall='blue', wtex='board', rmat='slate', rcol='slate', hf=26))]))
    defb('m4_tavern', lambda: row([U(6, fl=2, roof='gx', g='WWDSSW', up='WWLWW', sign='mug', dormers=3, chim=[(0.1, 0.3), (0.9, 0.3)], shutter='leaf', flowers='pink', veranda='tile', **dict(G, wall='wood', wtex='board', hf=30))]))
    defb('m4_row_a', lambda: row([
        U(2, fl=3, roof='gy', g='DW', up='W', **dict(G, wall='blue', wtex='plaster', hf=26, rmat='slate', rcol='slate')),
        U(3, fl=3, roof='mansard', g='SSD', up='WW', awn='pink', **dict(G, wall='cream', wtex='plaster', hf=26, rmat='slate', rcol='slate')),
        U(2, fl=3, roof='step', g='DW', up='W', **dict(G, wall='pink', wtex='plaster', hf=26)),
        U(3, fl=2, roof='gx', g='WDS', up='WW', awn='teal', dormers=1, **dict(G, wall='yellow', wtex='plaster')),
    ]), dirs=(0, 4))
    defb('m4_row_b', lambda: row([
        U(3, fl=2, roof='gx', g='SSD', up='WW', awn='blue', dormers=1, **dict(G, wall='white', wtex='plaster')),
        U(4, fl=3, roof='mansard', g='PPPP', up='WLW', trim='white', pas=(13, 38), ph=37, **dict(G, wall='orange', wtex='plaster', hf=26, hg=46, rmat='slate', rcol='slate')),
        U(3, fl=3, roof='mansard', g='DSS', up='WLW', awn='red', **dict(G, wall='teal', wtex='plaster', hf=26, rmat='slate', rcol='slate')),
    ]), dirs=(0, 4))


def _terraces():
    Wh = dict(wall='white', wtex='plaster', rcol='plaza', rmat='tile', hg=38, hf=28, base='plaza', rail='white')
    defb('t4_cube_a', lambda: row([U(3, fl=1, roof='terrace', g='WDW', shutter='blue', flowers='pink', rooftop='pergola', **Wh)]))
    defb('t4_cube_b', lambda: row([U(3, fl=2, roof='terrace', g='DWW', up='WL', shutter='blue', flowers='red', rooftop='wash', stair='r', **Wh)]))
    defb('t4_cube_c', lambda: row([U(4, fl=2, roof='terrace', g='WDWW', up='LWW', shutter='teal', flowers='yellow', rooftop='tank', **dict(Wh, wall='cream'))]))
    defb('t4_step', lambda: row([
        U(3, fl=2, roof='terrace', g='WDW', up='WL', shutter='blue', flowers='pink', rooftop='pergola', **Wh),
        U(2, fl=1, roof='terrace', g='DW', shutter='blue', rooftop='wash', set=4, **dict(Wh, wall='cream')),
        U(3, fl=3, roof='flat', g='WWD', up='WW', shutter='teal', **dict(Wh, wall='yellow')),
    ]))
    defb('t4_step2', lambda: row([
        U(2, fl=3, roof='flat', g='DW', up='W', shutter='blue', **dict(Wh, wall='pink')),
        U(4, fl=2, roof='terrace', g='WWDW', up='LWW', shutter='blue', flowers='red', rooftop='pergola', set=3, **Wh),
        U(2, fl=1, roof='terrace', g='WD', rooftop='tank', **dict(Wh, wall='teal')),
    ]))
    defb('t4_villa', lambda: row([U(5, fl=2, roof='hip', g='AAAAA', up='WLWLW', hr=12, shutter='blue', flowers='pink', pier='white', **dict(Wh, rcol='tile'))]))
    defb('t4_tower', lambda: row([U(2, fl=3, roof='terrace', g='DW', up='W', rooftop='tank', shutter='blue', **dict(Wh, hf=26))]))
    defb('t4_bath', lambda: row([U(4, fl=1, roof='flat', g='gDSS', awn='blue', sign='drop', **dict(Wh, wall='teal', wtex='board'))], dt=2))
    defb('t4_cabin', lambda: row([U(1, fl=1, roof='gy', g='d', hg=26, hr=8, lantern=False, base=None, wall='white', wtex='plankv', rmat='tin', rcol='blue')], dt=1))
    defb('t4_cabin2', lambda: row([U(1, fl=1, roof='gy', g='d', hg=26, hr=8, lantern=False, base=None, wall='yellow', wtex='plankv', rmat='tin', rcol='red')], dt=1))


def _church_hill():
    S = dict(wall='cream', wtex='rubble', rmat='slate', rcol='slate', hg=40, hf=30)

    def church():
        M = M4()
        # tower at the west end, nave, a porch on the south side, a lower chancel to the east
        D = 4 * 16 - 4
        unit(M, 0, 8, 46, D - 8, fl=4, roof='none', g='.N.', up=['.', 'N', 'O'], spire=46, finial='gold', clock=24, quoins='white', lantern=False, **dict(S, hf=26, rcol='slate'))
        i2 = unit(M, 46, 4, 112, D - 10, fl=2, roof='gx', g='N.N..N.N', up='........', hr=24, ovl=0, ovr=0, lantern=False, quoins='white', **dict(S, hg=44, hf=14))
        i3 = unit(M, 86, D - 14, 30, 14, fl=1, roof='gy', g='D', hr=12, lantern=False, gab='O', door='wood', **dict(S, hg=34))
        unit(M, 158, 12, 32, D - 22, fl=1, roof='hip', g='N.', hr=16, ovl=0, lantern=False, **S)
        M.foot = (0, 0, 12 * 16 - 2, D)
        return M, {'wt': 12, 'dt': 4, 'doors': [i3['doors'][0] + 1], 'gaps': []}
    defb('c4_church', church)
    defb('c4_parsonage', lambda: row([U(5, fl=2, roof='hip', g='WWDWW', up='WWWWW', veranda='slate', shutter='leaf', flowers='white', chim=[(0.2, 0.4), (0.8, 0.4)], **dict(S, wall='white', wtex='plaster'))]))
    defb('c4_alms', lambda: row([
        U(2, fl=1, roof='gx', g='DW', chim=[(0.5, 0.3)], **dict(S, hg=34)), U(2, fl=1, roof='gx', g='WD', **dict(S, hg=34)),
        U(4, fl=1, roof='gy', g='PPPP', hr=20, gab='O', pas=(13, 38), ph=36, **dict(S, hg=46)),
        U(2, fl=1, roof='gx', g='DW', chim=[(0.5, 0.3)], **dict(S, hg=34)), U(2, fl=1, roof='gx', g='WD', **dict(S, hg=34)),
    ], dt=2))

    def school(part):
        # an L: the long schoolroom with its bell turret, and a wing coming forward at the east end
        Ms = []
        for p in (0, 1):
            M = M4()
            M.ghost = p != 0
            ia = unit(M, 0, 0, 7 * 16 - 1, 44, fl=1, roof='gx', g='IIDII.I', hr=18, turret='slate', sign='book', ovr=0, **dict(S, hg=44, wall='brick', wtex='brick', quoins='cream'))
            M.ghost = p != 1
            ib = unit(M, 7 * 16 - 1, 0, 3 * 16 - 1, 76, fl=2, roof='gy', g='WDW', up='WW', gab='O', ovl=0, chim=[(0.5, 0.15)], **dict(S, wall='brick', wtex='brick', quoins='cream', hg=40, hf=28))
            M.ghost = False
            M.foot = (0, 0, 7 * 16 - 1, 44) if p == 0 else (7 * 16 - 1, 0, 10 * 16 - 2, 76)
            Ms.append((M, ia if p == 0 else ib))
        return Ms[part]
    defb('c4_school', lambda: (school(0)[0], {'wt': 7, 'dt': 3, 'doors': [school(0)[1]['doors'][0] + 1], 'gaps': [], 'parts': [('c4_school_p1', 7, 2)]}))
    defb('c4_school_p1', lambda: (school(1)[0], {'wt': 3, 'dt': 5, 'doors': [school(1)[1]['doors'][0] + 1 - (7 * 16 - 1)], 'gaps': []}))   # the wing's own door: a second way into the schoolroom
    defb('c4_cottage', lambda: row([U(3, fl=1, roof='hip', g='WDW', chim=[(0.3, 0.4)], flowers='pink', **dict(S, rmat='thatch', rcol='thatch', hg=34))]))
    defb('c4_cottage2', lambda: row([U(4, fl=1, roof='gx', g='WDWW', dormers=2, chim=[(0.8, 0.3)], shutter='leaf', veranda='slate', **dict(S, wall='white', wtex='plaster', hg=36))]))
    defb('c4_guest', lambda: row([U(6, fl=2, roof='mansard', g='WWDWWW', up='WLWWLW', sign='bed', shutter='leaf', flowers='pink', chim=[(0.1, 0.4), (0.9, 0.4)], **dict(S, wall='pink', wtex='plaster', rcol='tile', rmat='tile'))]))
    defb('c4_lych', lambda: row([U(4, fl=1, roof='gy', g='PPPP', hg=42, hr=18, lantern=False, base=None, wall='wood', wtex='plankv', rmat='shingle', rcol='wood', gab='.', pas=(9, 45), ph=35)], dt=1))
    defb('c4_vault', lambda: row([U(3, fl=1, roof='gy', g='NdN', hg=42, hr=16, lantern=False, wall='cobble', wtex='stone', rmat='slate', rcol='slate', door='dark', gab='O', dw=18, dh=32, quoins='white')], dt=2))


def _shipyard():
    Tn = dict(wall='slate', wtex='tin', rmat='tin', rcol='slate', base='cobble', hg=56)
    Bk = dict(wall='brick', wtex='brick', rmat='slate', rcol='slate', hg=40, hf=28)
    defb('s4_shed_a', lambda: row([U(8, fl=1, roof='monitor', g='IgggggII'.replace('ggggg', 'GGGGG'), hr=18, **dict(Tn, wall='teal'))], dt=5))
    defb('s4_shed_b', lambda: row([U(7, fl=1, roof='saw', g='IIGGGII', **dict(Tn, wall='slate', hg=50))], dt=5))
    defb('s4_shed_c', lambda: row([U(6, fl=1, roof='gy', g='.GGGG.', hr=24, gab='O', **dict(Tn, wall='wood', wtex='plankv', hg=46, rcol='tile'))], dt=4))
    defb('s4_store_a', lambda: row([U(5, fl=3, roof='gy', g='WGGGW'.replace('GGG', 'GG.'), up=['WHW', 'WHW'], hoist=True, gab='H', hr=22, **Bk)], dt=4))
    defb('s4_store_b', lambda: row([
        U(3, fl=3, roof='step', g='gg.', up='WH', hoist=True, **Bk),
        U(3, fl=3, roof='step', g='DWW'.replace('D', 'G'), up='HW', hoist=True, **dict(Bk, wall='tile')),
        U(3, fl=2, roof='gx', g='gg.', up='WW', **dict(Bk, wall='cobble', wtex='rubble')),
    ], dt=4))
    defb('s4_customs', lambda: row([U(6, fl=2, roof='hip', g='WWDWWW', up='WWLWWW', sign='scale', trim='blue', quoins=True, turret='slate', chim=[(0.1, 0.4)], **dict(Bk, wall='white', wtex='stone', hg=42, hf=30))]))
    defb('s4_harbor', lambda: row([
        U(3, fl=2, roof='hip', g='WDW', up='WW', sign='anchor', trim='blue', **dict(Bk, wall='white', wtex='plaster', rcol='blue', rmat='tile')),
        U(2, fl=4, roof='none', g='.N', up=['N', 'N', 'I'], spire=14, rcol='blue', rmat='tile', wall='white', wtex='plaster', hg=40, hf=22, finial='red', lantern=False),
    ]))
    defb('s4_wright', lambda: row([
        U(4, fl=2, roof='gx', g='WDII', up='IIII', sign='saw', chim=[(0.2, 0.3)], **dict(Bk, wall='wood', wtex='board')),
        U(3, fl=1, roof='pult', g='ggg', hr=12, **dict(Tn, wall='wood', wtex='plankv', hg=40, rcol='slate')),
    ]))
    defb('s4_office', lambda: row([U(3, fl=2, roof='flat', g='DWW', up='WWW', stair='r', **dict(Bk, wall='cream', wtex='concrete', rcol='cobble'))]))
    defb('s4_smoke', lambda: row([U(4, fl=1, roof='gx', g='WD.g', sign='fish', hr=18, chim=[(0.25, 0.3), (0.55, 0.3), (0.85, 0.3)], chw=7, chh=12, **dict(Bk, wall='dark', wtex='plankv', hg=40))]))
    defb('s4_row', lambda: row([
        U(2, fl=2, roof='gx', g='DW', up='WW', chim=[(0.5, 0.3)], **Bk), U(2, fl=2, roof='gx', g='WD', up='WW', **dict(Bk, wall='tile')),
        U(2, fl=2, roof='gx', g='DW', up='WW', chim=[(0.5, 0.3)], **Bk), U(2, fl=2, roof='gx', g='WD', up='WW', **dict(Bk, wall='tile')),
    ], dt=2), dirs=(0, 4))

    def stack():
        M = M4()
        bk = K.wfn('brick', 'brick', 2.3)
        M.box(0, 0, 0, 30, 28, 12, tex=bk, top=m3.flat('cobble', 2.6))
        for i in range(6):
            M.cyl(15, 14, 12 + i * 20, 9 - i, 20, tex=lambda u, v: ('brick', 2.3 - (0.9 if int(v) % 5 == 0 else 0) - (0.5 if int(u) % 9 == 0 else 0)), top=m3.flat('dark', 0.8))
        M.cyl(15, 14, 132, 5, 3, tex=m3.flat('cobble', 2.6), top=m3.flat('dark', 0.6))
        M.foot = (0, 0, 30, 28)
        M.chim = (15, 14, 136)
        return M, {'wt': 2, 'dt': 2, 'doors': [], 'gaps': []}
    defb('s4_stack', stack)

    def tank():
        M = M4()
        for x, y in ((3, 3), (25, 3), (3, 23), (25, 23)):
            M.box(x, y, 0, 3, 3, 40, tex=m3.flat('slate', 2.0))
        M.box(3, 24, 18, 25, 1.5, 2, tex=m3.flat('slate', 1.4))
        M.cyl(15.5, 14, 40, 15, 22, tex=lambda u, v: ('wood', 2.2 - (0.9 if int(u) % 5 == 0 else 0)) if int(v) % 9 else ('slate', 2.6), top=m3.flat('wood', 1.2))
        M.cone(15.5, 14, 62, 16, 9, tex=lambda u, v: ('slate', 1.8 + (0.8 if int(u) % 7 < 3 else 0)))
        M.foot = (0, 0, 30, 28)
        return M, {'wt': 2, 'dt': 2, 'doors': [], 'gaps': []}
    defb('s4_tank', tank)


def _fishers():
    Bd = dict(wtex='plankv', rmat='shingle', rcol='wood', base=None, hg=34, hf=24, lantern=False)
    defb('f4_stilt_a', lambda: row([U(3, fl=1, roof='gx', g='WDW', stilts=14, set=20, hr=12, shutter='white', **dict(Bd, wall='red'))], dt=3))
    defb('f4_stilt_b', lambda: row([U(3, fl=1, roof='gy', g='DW', stilts=16, set=20, hr=14, gab='H', **dict(Bd, wall='blue', rmat='tin', rcol='slate'))], dt=3))
    defb('f4_stilt_c', lambda: row([U(4, fl=2, roof='gy', g='WDW', up='HW', stilts=14, set=20, hoist=True, gab='H', **dict(Bd, wall='dark', rcol='thatch', rmat='thatch'))], dt=3))
    defb('f4_stilt_d', lambda: row([U(3, fl=1, roof='pult', g='DW', stilts=18, set=20, hr=8, **dict(Bd, wall='teal', rmat='tin', rcol='tile'))], dt=3))
    defb('f4_stilt_e', lambda: row([U(2, fl=1, roof='gy', g='D', stilts=12, set=18, hr=10, **dict(Bd, wall='yellow', rmat='tin', rcol='blue', hg=30))], dt=3))
    defb('f4_hut_a', lambda: row([U(2, fl=1, roof='gy', g='D.', hr=10, **dict(Bd, wall='dark', hg=30))], dt=2))
    defb('f4_hut_b', lambda: row([U(3, fl=1, roof='gx', g='DWg', hr=11, chim=[(0.2, 0.3)], chw=7, **dict(Bd, wall='wood', wtex='board', rmat='thatch', rcol='thatch', hg=30))], dt=2))
    defb('f4_hut_c', lambda: row([U(2, fl=1, roof='pult', g='Dg', hr=7, **dict(Bd, wall='white', rmat='tin', rcol='tile', hg=30))], dt=2))
    defb('f4_loft', lambda: row([U(3, fl=3, roof='gy', g='gg.', up=['H', 'H'], hoist=True, gab='H', hr=14, **dict(Bd, wall='dark', hg=34, hf=22))], dt=2))
    defb('f4_smoke', lambda: row([
        U(3, fl=1, roof='gy', g='WD', sign='fish', hr=16, gab='v', **dict(Bd, wall='dark', hg=38)),
        U(2, fl=2, roof='pult', g='g.', up='.', hr=6, chim=[(0.5, 0.4)], chw=10, chh=10, chc='rock', **dict(Bd, wall='dark', wtex='tin', rmat='tin', rcol='slate', hg=38, hf=18)),
    ], dt=3))
    defb('f4_boatshed', lambda: row([U(4, fl=1, roof='gy', g='GGGG', hr=16, gab='O', **dict(Bd, wall='blue', hg=34, rmat='tin', rcol='slate'))], dt=3))
    defb('f4_row', lambda: row([
        U(2, fl=1, roof='gy', g='D.', hr=10, **dict(Bd, wall='red', hg=30)), U(2, fl=1, roof='gy', g='D.', hr=10, set=3, **dict(Bd, wall='yellow', hg=30, rmat='tin', rcol='slate')),
        U(2, fl=1, roof='gy', g='.D', hr=10, **dict(Bd, wall='teal', hg=30)), U(2, fl=1, roof='gy', g='D.', hr=10, set=2, **dict(Bd, wall='white', hg=30, rmat='tin', rcol='tile')),
    ], dt=2))


# ───────────────────────── the campus clock tower, sized to the figure ─────────────────────────
# The landmark of the quad (areas.py: clock_tower) had a door smaller than the walking figure. This is its successor: five
# stages, a portal a figure walks through upright (20 x 34 px), a dial 35 px across with hour marks. It keeps the old tower's
# place and front row (w4_districts.campus_clock swaps it in after the map is built, so nothing else on that first map moves).
# hands=False leaves the painted hands off: the tool that measures the dial for map-anim.js compares both pictures.
CLOCK_TOWER = 'k5_clock_tower'
CT_FACE = dict(w=46, cx=22.5, cy=28, r=17)                  # the dial on the front wall: centre and radius in wall pixels (from the top left)


def _clock_tower(hands=True):
    import b3_landmarks as L3
    import big
    import objects as O
    fill, slit, Tx = L3.fill, L3.slitwin, L3.T
    M = M4()
    H, Wb = 186, CT_FACE['w']
    dk, gold, cream = RAMP['dark'], RAMP['gold'], RAMP['cream']

    def dial(im, cx, cy, r):
        O.blob(im, cx, cy, r, r, 'gold', 1.0, 3.0)
        O.blob(im, cx, cy, r - 2, r - 2, 'cream', 2.4, 3.0)
        for a in range(12):                                  # hour marks: longer at the quarters
            for k in range(3 if a % 3 == 0 else 2):
                rr = r - 4 - k
                im.p(int(round(cx + rr * math.sin(a * math.pi / 6))), int(round(cy - rr * math.cos(a * math.pi / 6))), dk[0])
        if hands:                                            # ten past ten, as clocks are drawn (the game redraws them: map-anim.js CLOCK)
            for k in (0, 1):
                O.line(im, int(cx) + k, int(cy), int(cx) + k + 6, int(cy) - 10, dk[0])
                O.line(im, int(cx), int(cy) + k, int(cx) - 6, int(cy) - 4 + k, dk[0])

    def louvre(im, x, y, w, h):
        for yy in range(h):
            for xx in range(w):
                if yy < 3 and (xx < 3 - yy or xx > w - 4 + yy):
                    continue
                fr = xx in (0, w - 1) or yy == 0
                im.p(x + xx, y + yy, cream[3 if xx == 0 or yy == 0 else 1] if fr else tone('slate', 0.5 + (1.6 if yy % 4 == 1 else 0.7 if yy % 4 == 2 else 0), x + xx, y + yy))
        for xx in range(-1, w + 1):
            im.p(x + xx, y + h, cream[2])
            im.p(x + xx, y + h + 1, dk[2])

    def course(im, y):
        for x in range(im.w):
            im.p(x, y, cream[3])
            im.p(x, y + 1, cream[1])
            if x % 2:
                im.p(x, y + 2, dk[2])

    def quoins(im):
        for y in range(4, im.h - 6):
            for x in list(range(0, 4)) + list(range(im.w - 4, im.w)):
                if (y // 6) % 2 == 0 or x in (0, 1, im.w - 1, im.w - 2):
                    im.p(x, y, tone('cream', 2.7, x, y))

    def face(w, kind):
        im = fill(w, H, 'white', 2.5, 'stone', seed=w + len(kind))
        quoins(im)
        if kind in ('front', 'back'):
            dial(im, w / 2.0 - 0.5, CT_FACE['cy'], CT_FACE['r'])
        else:
            dial(im, w / 2.0 - 0.5, CT_FACE['cy'], 12)
        for y in (54, 92, 130):
            course(im, y)
        for x in (w // 2 - 14, w // 2 + 4) if w >= 40 else (w // 2 - 5,):      # the belfry: louvred openings
            louvre(im, x, 62, 10, 24)
        if kind == 'front':
            big.win(im, w // 2 - 16, 102, 12, 20, arch=True, flowers='pink')
            big.win(im, w // 2 + 4, 102, 12, 20, arch=True, flowers='pink')
            big.door(im, w // 2 - 10, H - 37, 20, 34, 'wood', arch=True, double=True)
            for k in range(2):
                for x in range(w // 2 - 10, w // 2 + 10):
                    im.p(x, H - 37 + k, dk[1])
            O.blob(im, w / 2.0 - 0.5, H - 45, 4, 4, 'cream', 2.6, 3.0)             # a round light over the portal
            O.blob(im, w / 2.0 - 0.5, H - 45, 2.5, 2.5, 'glass', 0.8, 2.2)
            slit(im, 4, H - 34, 6, 16)
            slit(im, w - 10, H - 34, 6, 16)
            for k, c in enumerate((dk[1], RAMP['yellow'][3], RAMP['yellow'][2], dk[1])):   # lanterns either side of the portal
                for x in (w // 2 - 15, w // 2 + 13):
                    im.p(x, H - 30 + k, c)
                    im.p(x + 1, H - 30 + k, c if k in (0, 3) else RAMP['yellow'][3])
        elif kind == 'back':
            big.win(im, w // 2 - 6, 102, 12, 20, arch=True)
            big.win(im, w // 2 - 6, 146, 12, 18, lit=True)
            L3.ivy(im, 22, 7, 96, 80)
        else:
            slit(im, w // 2 - 3, 104, 6, 16)
            slit(im, w // 2 - 3, 148, 6, 16)
            if kind == 'l':
                L3.ivy(im, 14, 5, 120, 60)
        for y in range(H - 5, H):                            # plinth
            for x in range(w):
                im.p(x, y, tone('cobble', (2.6 if y == H - 5 else 1.6) - (0.7 if (x + (y // 3) * 4) % 9 < 2 else 0), x, y))
        return im
    fb = ('white', 2)
    X0, D0, Dp = 16, -8, 36                                  # the shaft: 46 wide, 36 deep (it reaches back behind its footprint)
    M.box(X0, D0, 0, Wb, Dp, H, tex=m3.flat('white', 2.2), front=Tx(face(Wb, 'front'), fb), back=Tx(face(Wb, 'back'), fb), left=Tx(face(Dp, 'l'), fb), right=Tx(face(Dp, 'r'), fb))
    for z, o in ((129, 2), (H - 4, 3)):                      # cornices that wrap round the shaft
        M.box(X0 - o, D0 - o, z, Wb + 2 * o, Dp + 2 * o, 4, tex=m3.flat('cream', 2.9), top=m3.flat('cream', 2.4))
    for cx_, cy_ in ((X0 - 2, D0 - 2), (X0 + Wb - 3, D0 - 2), (X0 - 2, D0 + Dp - 3), (X0 + Wb - 3, D0 + Dp - 3)):   # corner pinnacles
        M.box(cx_, cy_, H, 5, 5, 9, tex=m3.flat('cream', 2.7))
        M.hip(cx_ - 1, cy_ - 1, H + 9, 7, 7, 7, tex=m3.flat('blue', 2.0))
    M.hip(X0 - 3, D0 - 3, H, Wb + 6, Dp + 6, 58, tex=L3.tiles('blue', 2.3))
    M.box(X0 + Wb / 2.0 - 1, D0 + Dp / 2.0 - 1, H + 57, 2, 2, 12, tex=m3.flat('gold', 3.0))
    M.box(X0 + Wb / 2.0 - 3, D0 + Dp / 2.0 - 2, H + 63, 6, 4, 2, tex=m3.flat('gold', 3.0))
    for x0, low in ((0, 'left'), (X0 + Wb, 'right')):         # two low aisles, each under a lean-to roof
        im = fill(16, 40, 'white', 2.5, 'stone', seed=x0)
        slit(im, 5, 12, 6, 16)
        side = fill(24, 40, 'white', 2.5, 'stone', seed=x0 + 3)
        slit(side, 9, 12, 6, 16)
        for i2 in (im, side):
            for y in range(35, 40):
                for x in range(i2.w):
                    i2.p(x, y, tone('cobble', (2.6 if y == 35 else 1.6) - (0.7 if (x + (y // 3) * 4) % 9 < 2 else 0), x, y))
        M.box(x0, 2, 0, 16, 24, 40, tex=Tx(side, fb), front=Tx(im, fb), back=Tx(im, fb))
        M.shed(x0 - 1, 0, 40, 18, 28, 12, tex=L3.tiles('blue', 2.3), side=m3.flat('white', 2.6), low=low)
    step = lambda u, v: ('cobble', 2.6 if v < 1 or int(v) == 0 else 1.6)
    M.box(X0 + Wb / 2.0 - 14, 28, 0, 28, 3, 2.5, tex=step, top=m3.flat('cobble', 2.9))
    M.box(X0 + Wb / 2.0 - 12, 31, 0, 24, 2, 1.2, tex=step, top=m3.flat('cobble', 2.6))
    M.foot = (0, 0, 5 * 16 - 2, 28)
    return M, {'wt': 5, 'dt': 2, 'doors': [X0 + Wb // 2 + 1], 'gaps': []}


def _campus():
    defb(CLOCK_TOWER, _clock_tower)


def specs():
    if not _SPEC:
        _old_lanes(); _market(); _terraces(); _church_hill(); _shipyard(); _fishers(); _campus()
    return _SPEC


def meta():
    """What the map builder needs of every building, without rendering anything."""
    if META:
        return META
    for name, fn, dirs in specs():
        M, inf = fn()
        own = [p for i, p in enumerate(M.prims) if i not in M.ghosts]
        inf = dict(inf)
        inf['by'] = K._bottom(own, M.foot, 0) - int(math.ceil(M.foot[3]))      # pixel rows of the sprite below the wall line
        inf['dirs'] = dirs
        inf.pop('top', None)
        META[name] = inf
    return META


_JOBS = []


def _job(j):
    i, k = j
    M, inf = _JOBS[i][1]()
    im, foot = M.render(k)
    # crop to what is drawn; the anchor stays on the footprint's centre line
    px = im.im.load()
    xs = [x for x in range(im.w) if any(px[x, y][3] for y in range(im.h))]
    ys = [y for y in range(im.h) if any(px[x, y][3] for x in range(im.w))]
    xa, xb, ya = min(xs), max(xs) + 1, min(ys)
    c = im.im.crop((xa, ya, xb, im.h))
    ch = m3.anchor(M, k, *M.chim) if getattr(M, 'chim', None) and not M.ghosts else None
    return (i, k, c.size[0], c.size[1], c.tobytes(), im.w // 2 - xa, ch)


def render_all():
    global _JOBS
    _JOBS = specs()
    jobs = [(i, k) for i, s in enumerate(_JOBS) for k in s[2]]
    procs = int(os.environ.get('B3_PROCS', '0')) or (os.cpu_count() or 1)
    res = None
    if procs > 1:
        try:
            import multiprocessing as mp
            with mp.get_context('fork').Pool(procs) as pool:
                res = pool.map(_job, jobs, chunksize=1)
        except Exception:
            res = None
    if res is None:
        res = [_job(j) for j in jobs]
    from PIL import Image
    out = []
    for i, k, w, h, data, ax, ch in res:
        im = Img(w, h)
        im.im = Image.frombytes('RGBA', (w, h), data)
        im.px = im.im.load()
        out.append((_JOBS[i][0] + ('' if k == 0 else '_' + m3.DIRS[k]), im, ax, ch, i))
    return out


def register(reg0):
    import objects as O
    M_ = meta()
    for name, im, ax, ch, i in render_all():
        base = _SPEC[i][0]
        NAMES.add(name)
        reg0(name, im, (M_[base]['wt'], M_[base]['dt']), flat=False, door=bool(M_[base]['doors']), ax=ax)
        if ch:
            m3.CHIM[name] = ch


if __name__ == '__main__':
    import sys
    from PIL import Image
    pre = tuple(sys.argv[2].split(',')) if len(sys.argv) > 2 else ('',)
    specs()
    _SPEC[:] = [s for s in _SPEC if s[0].startswith(pre)]
    import time
    t0 = time.time()
    R = render_all()
    Wd = 2000
    x = y = rh = 0
    pos = []
    for name, im, ax, ch, i in R:
        if x + im.w + 8 > Wd:
            x, y, rh = 0, y + rh + 14, 0
        pos.append((name, im, x, y))
        x += im.w + 8
        rh = max(rh, im.h)
    out = Image.new('RGBA', (Wd, y + rh + 14), (98, 168, 74, 255))
    for n, im, x, y in pos:
        px = im.im.load()
        for yy in range(im.h):
            for xx in range(im.w):
                if px[xx, yy] == m3.SHADOW:
                    px[xx, yy] = (60, 110, 60, 255) if (xx + yy) % 2 == 0 else (0, 0, 0, 0)
        out.alpha_composite(im.im, (x, y + (max(p[1].h for p in pos if p[3] == y) - im.h)))
    out.save(sys.argv[1])
    print(len(R), 'sprites, %.1f s' % (time.time() - t0), 'area', sum(im.w * im.h for _, im, _, _, _ in R))
