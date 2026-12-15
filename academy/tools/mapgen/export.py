# -*- coding: utf-8 -*-
import sys, json, base64, os
from PIL import Image
import tiles, objects, areas
from pal import RAMP as _RAMP
out = sys.argv[2]
os.makedirs(out, exist_ok=True)
sheet, meta = tiles.build()
osheet, ometa = objects.atlas()
import rooms as _rooms_sheet; _rooms_sheet.set_sheet(osheet)   # side profiles for Room.apart()
PP = json.loads(open(sys.argv[1], encoding='utf-8').read().split('\n')[0])
sheet.im.save(os.path.join(out, 'ground.png'))
osheet.im.save(os.path.join(out, 'objects.png'), compress_level=1)   # the whole atlas: an intermediate, sheets.py cuts it into the game's sheets
if len(sys.argv) > 3:                                      # optional: the walking figure from a portrait
    # hero: a small version of the portrait (neutral frame), two bob frames, outlined like every other sprite
    big = Image.open(sys.argv[3]).convert('RGBA').crop((0, 0, 128, 160))
    small = big.resize((16, 20), Image.BOX)
    src = Image.new('RGBA', (18, 22))
    px = small.load()
    for y in range(20):
        for x in range(16):
            r, g_, b, a = px[x, y]
            if a >= 120:
                src.putpixel((x + 1, y + 1), (r, g_, b, 255))
    # snap to at most 20 colours so the shrunken portrait stays pixel art, then the house outline
    q = src.convert('RGB').quantize(20, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    al = src.getchannel('A')
    src = q.convert('RGBA'); src.putalpha(al)
    sp = src.load()
    edge = [(x, y) for y in range(22) for x in range(18) if sp[x, y][3] == 0 and any(0 <= x + dx < 18 and 0 <= y + dy < 22 and sp[x + dx, y + dy][3] == 255 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in edge:
        sp[x, y] = (20, 16, 32, 255)
    hero = Image.new('RGBA', (36, 22))
    hero.paste(src, (0, 0)); hero.paste(src, (18, 1))
    hero.save(os.path.join(out, 'hero.png'))
# sprite numbers stay stable: the first-generation names in their old order (lamp_glow came last), new sprites after them
import w2_sprites, w3_interior, w4_atlas, w4_edges, w5_salon, w6_seating, w6_home
_new = w2_sprites.NAMES | w3_interior.NAMES | w4_atlas.NAMES | w4_edges.NAMES | w5_salon.NAMES | w6_seating.NAMES | w6_home.NAMES
import w7_aussen as _w7                                 # fences seen from the side, the building site, houses built less deep: numbered last
import w8_campus as _w8                                 # the Duel Terraces and the pool: numbered after w7
_new = _new | _w7.NAMES | {'arena_live', 'arena_crowd'} | _w8.NAMES
names = sorted(n for n in ometa if n != 'lamp_glow' and n not in _new) + ['lamp_glow'] + sorted(n for n in ometa if n in w2_sprites.NAMES) + sorted(n for n in ometa if n in w3_interior.NAMES) + sorted(n for n in ometa if n in w4_atlas.NAMES) + sorted(n for n in ometa if n in w4_edges.NAMES and n not in w4_atlas.NAMES) + sorted(n for n in ometa if n in w5_salon.NAMES)
names += sorted(n for n in ometa if n in w6_seating.NAMES) + sorted(n for n in ometa if n in w6_home.NAMES)   # the furniture sized to the figure: appended, so no older number moves
names += sorted(n for n in ometa if n in _w7.NAMES)
import w7_arena as _w7a; names += sorted(n for n in ometa if n in _w7a.NAMES)   # the arena while a duel is on: numbered last
names += sorted(n for n in ometa if n in _w8.NAMES)
names += sorted(n for n in ometa if n in _w7a.NAMES2)             # the arena before a full house: numbered last
import w4_buildings as _w4b; _b5 = {_w4b.CLOCK_TOWER}; names = [n for n in names if n not in _b5] + sorted(n for n in ometa if n in _b5)   # the clock tower at the figure's scale: numbered last
import c5_atlas as _c5, c5_plan; names = [n for n in names if n not in _c5.NAMES] + sorted(n for n in ometa if n in _c5.NAMES)   # round 5, package C (fountain, flags, holo tables, landmarks): numbered last
_r6 = ('lawn_ab', 'lawn_ba', 'quad_place')                     # round 6 (straight lawn stripes, the Quad's round place): numbered last
names = [n for n in names if n not in _r6] + [n for n in _r6 if n in ometa]
import w9_duel as _w9d; _r7 = _w9d.NEW7                           # round 7 (cheeks of the terrace steps, piers of the terrace walls): numbered last
names = [n for n in names if n not in _r7] + [n for n in _r7 if n in ometa]
ni = {n: i for i, n in enumerate(names)}
b64 = lambda rows: base64.b64encode(bytes(v for r in rows for v in r)).decode()
osort = lambda objs: sorted(objs, key=lambda o: (o[0] == 'lamp_glow', o[2], o[1]))      # pools of light last, as in the first export
# the chimney mouth of every new house in every direction it is built in, from the model itself (m3.anchor)
import m3 as _m3
SMOKE = {n: _m3.CHIM[n] for n in sorted(ometa) if n in _m3.CHIM}      # every house: the older ones were made deeper, their chimneys moved (map-anim.js)
import world_plan
import w4_districts as _w4d
LK = world_plan.links()
WIDE = world_plan.specs()
BUILT = {}
def built(A):
    if A['id'] not in BUILT:
        BUILT[A['id']] = areas.build_area(A, ometa, meta['deco'], PP) if 'links' in A else areas.legacy_built(A['id'], ometa, meta['deco'], PP)
        if A['id'] == w5_salon.MAP:                       # Sal's Barbershop: one house more on a first map, nothing else on it moves
            w5_salon.stand(BUILT[A['id']], ometa)
        if A['id'] == _w4d.CLOCK_MAP:                     # the quad's clock tower at the scale of the figure, in the old one's place
            _w4d.campus_clock(BUILT[A['id']], ometa)
            _w4d.campus_quad(BUILT[A['id']], ometa, set(tuple(c) for c in areas._keep_cells().get(A['id'], ())), osheet)   # ... and the Quad round the bigger fountain
    return BUILT[A['id']]
SPOT_TEXT = [('fountain', 'rim of the fountain'), ('statue', 'foot of the statue'), ('well', 'the well'), ('notice', 'notice board'), ('bonfire', 'fire ring'),
             ('duel_table', 'open-air duel table'), ('bench', 'bench'), ('tent', 'tent'), ('boat', 'boat pulled up on the shore'), ('log', 'fallen log'), ('stump', 'tree stump')]
REACH = {}
SPOT_SRC = {}
SPOTS0 = {}
def reach(M):
    """Cells one can walk to from the map's exits."""
    w, h = M['w'], M['h']
    ok = lambda x, y: 0 <= x < w and 0 <= y < h and not M['block'][y][x] and M['terr'][y][x] >= 2
    q = [c for c in [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)] if ok(*c)]
    seen = set(q)
    while q:
        x, y = q.pop()
        for c in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if c not in seen and ok(*c):
                seen.add(c)
                q.append(c)
    return seen
def auto_spots(M):
    """Named points for writers on a first map, taken from what stands there: up to six, far apart, each on a free cell."""
    cand = []
    for n, x, y in M['objs']:
        for key, txt in SPOT_TEXT:
            if n == key or n.startswith(key + '_'):
                tx, ty = (x - 8) // 16, (y - 16) // 16
                free = [(abs(dx) + abs(dy), tx + dx, ty + dy) for dy in (1, 0, -1, 2) for dx in (0, -1, 1, 2, -2)
                        if 1 <= tx + dx < M['w'] - 1 and 1 <= ty + dy < M['h'] - 1 and not M['block'][ty + dy][tx + dx] and M['terr'][ty + dy][tx + dx] >= 2]
                free = [f for f in free if f[1:] in REACH[M['id']]]
                if free:
                    cand.append((SPOT_TEXT.index((key, txt)), key, txt) + min(free)[1:] + ((n, x, y),))
                break
    cand.sort()
    out = []
    for _, key, txt, x, y, src in cand:
        if len(out) < 6 and all(abs(x - o['x']) + abs(y - o['y']) >= 12 for o in out):
            out.append({'id': '%s_%d' % (key, 1 + sum(1 for o in out if o['id'].startswith(key + '_'))), 'x': x, 'y': y, 'text': txt})
            SPOT_SRC.setdefault(M['id'], []).append(src)   # the piece this spot was taken from: it stays where it is (areas.deepen)
    return out
maps = {}
for A in areas.AREAS + WIDE:
    built(A)
import w7_aussen
import w8_plan
_keep8 = lambda M: set(w8_plan.KEEP.get(M['id'], ())) | set((s_['x'], s_['y']) for s_ in M.get('spots', [])) | set((g_[0], g_[1] + 1) for g_ in M.get('signs', [])) | set((s_['x'], s_['y']) for s_ in SPOTS0.get(M['id'], [])) | set((p_['x'], p_['y']) for p_ in M['places']) | set((d_[2], d_[3]) for d_ in M['doors'])
_keep9 = lambda M: _keep8(M) | set(tuple(c) for c in areas._keep_cells().get(M['id'], ()))
for A in areas.AREAS:                                      # a first map: its named spots are taken from the map as it always was; only then
    M = built(A)                                           # do its houses get their new depth (areas.build_area, step 9), around those spots
    REACH[M['id']] = reach(M)
    SPOTS0[M['id']] = auto_spots(M) + M.get('xspots', [])
    keep_ = set(SPOT_SRC.get(M['id'], ())) | set((s_['x'], s_['y']) for s_ in SPOTS0[M['id']]) | set((p_['x'], p_['y']) for p_ in M['places'])
    for d_ in M['doors']:
        keep_ |= {(d_[2], d_[3]), (d_[2] - d_[4], d_[3] - d_[5])}
    M.pop('deepen')(keep_)
STATES = {}
for A in areas.AREAS + WIDE:                               # fences that run up the screen get their side view; Umbra House its building site
    M = built(A)
    w7_aussen.fences(M, ometa)
    for q_ in w8_plan.quay(M, ometa, _keep9(M)):
        print('quay: left out', M['id'], q_)
    if M['id'] == w8_plan.TER_MAP:
        w8_plan.extend_south(M, ometa)
        w8_plan.arena_lawn(M, ometa, w8_plan.terraces(M, ometa, _keep9(M)))
    w8_plan.duel_tables(M, ometa, _keep9(M), [s_ for s_ in (SPOTS0.get(M['id']) or M.get('spots') or []) if str(s_.get('id', '')).startswith('duel_table')])
    if M['id'] == w8_plan.POOL_MAP:
        w8_plan.pool(M, ometa, _keep8(M))
    c5_plan.apply(M, ometa, _keep9(M), SPOTS0[M['id']] if M['id'] in SPOTS0 else M.get('spots'))   # round 5, package C: fountain, wells, landmarks, props apart
    if M['id'] == w7_aussen.UMBRA_MAP:
        STATES[M['id']] = w7_aussen.umbra(M, ometa, reach, set((s_['x'], s_['y']) for s_ in SPOTS0.get(M['id'], [])) | set((p_['x'], p_['y']) for p_ in M['places']) | set((d_[2], d_[3]) for d_ in M['doors']))
    if any(o[0] == 'arena' for o in M['objs']):            # the Great Arena: empty by default, the duel as a map state (w7_arena.FLAG)
        STATES[M['id']] = dict(STATES.get(M['id']) or {}, **(_w7a.states(M, ometa) or {}))
import w10_walk
for A in areas.AREAS:                                      # a first map's bench with a named spot that a deepened house or the new clock tower hides: both move into view
    M = built(A)
    for r_ in w10_walk.unhide_spots(M, ometa, osheet, _keep9(M) - set((s_['x'], s_['y']) for s_ in SPOTS0[M['id']]), SPOTS0[M['id']]):
        print('spot moved into view:', M['id'], r_)
_flat = sorted(set(o[0] for A in areas.AREAS + WIDE for o in built(A)['objs'] if _m3.EXTRA.get(o[0], {}).get('flat_left')))
if _flat:                                                # a deepened house stands in a direction whose deep view is not rendered
    raise SystemExit('deep view missing: add to b3_buildings.DEEP_USED and build again: ' + ' '.join(_flat))
if os.environ.get('MAPGEN_DEEP'):                         # why a house could not be made as deep as its kind (areas.deepen)
    for d_ in areas.DEEP:
        if d_[6] and d_[6][0][1]:
            print('deep:', d_[0], d_[1], (d_[2], d_[3]), d_[4], d_[5], d_[6])
for A in areas.AREAS + WIDE:                               # no house without a way to its door (w4_districts.link_doors; the districts lay theirs themselves)
    M = built(A)
    if M['doors'] and M['id'] not in _w4d.LAYOUT:
        _w4d.link_doors(M['terr'], M['deco'], M['block'], [d_[2:4] for d_ in M['doors']], M['objs'], ometa, None, meta['deco'])
import w4_water                                          # both sides of every edge open the same cells (the first maps stay as they are)
print('edges:', w4_water.seal(BUILT, ometa, set(a['id'] for a in areas.AREAS), meta['terrains']))
import w10_walk                                           # what one can walk on matches what one sees (doors, masses, pixel rects, ghost cells)
_tidy = {}
for A in areas.AREAS + WIDE:
    M = built(A)
    if M['id'] == _w4d.CLOCK_MAP:
        _w4d.quad_specks(M)
    for k_, v_ in w10_walk.tidy(M, ometa, osheet, _keep9(M), meta['terrains'], STATES.get(M['id']), meta['deco'],
                                   [(s_['x'], s_['y']) for s_ in (SPOTS0.get(M['id']) or M.get('spots') or [])] + [(g_[0], g_[1] + 1) for g_ in M.get('signs', [])],
                                   list(areas._keep_cells().get(M['id'], ())) + [(s_['x'], s_['y']) for s_ in (SPOTS0.get(M['id']) or M.get('spots') or [])]
                                   + [(d_[2], d_[3]) for d_ in M['doors'] if d_[5] == -1],
                                   spots=(SPOTS0.get(M['id']) or M.get('spots') or []), cells=areas._keep_cells().get(M['id'], ())).items():   # (the cell before a front door is a figure's cell too: verify_figures)
        _tidy[k_] = _tidy.get(k_, 0) + v_
    for u_ in M.pop('respot', ()):
        print('spot stepped into view:', M['id'], u_)
    for u_ in M.pop('unseen', ()):                         # a figure cell behind a house or a landmark: the plan has to change (verify_figures.py fails the build)
        print('figure not in view:', M['id'], u_)
print('walk:', _tidy)
import w11_clip
for l_ in w11_clip.LEFT:
    print('clip left:', *l_)
_rel = 0
for A in areas.AREAS + WIDE:                               # ... and still no house without a way to its door: tidy closes the cells behind a roof where
    M = built(A)                                           # a figure would vanish, and a path that ran there no longer reaches its door
    if M['doors']:
        _rel += len(_w4d.link_doors(M['terr'], M['deco'], M['block'], [d_[2:4] for d_ in M['doors']] + [d_[1:3] for d_ in M.get('doors2', ())], M['objs'], ometa, _w4d.PATH.get(M['id']), meta['deco']))
print('door paths laid again:', _rel)
print('quad: lawn specks paved:', _w4d.quad_specks(built(next(A for A in areas.AREAS if A['id'] == _w4d.CLOCK_MAP))))
for A in areas.AREAS + WIDE:
    M = built(A)
    _lit = set((o_[1], o_[2]) for o_ in M['objs'] if o_[0] == 'lamp_glow')   # round 8: a gas lamp throws its pool of light like every lamp (it had none: dark at night)
    M['objs'] += [('lamp_glow', o_[1], o_[2] + 20) for o_ in list(M['objs']) if o_[0] == 'st_gaslamp' and (o_[1], o_[2] + 20) not in _lit]
    objs = osort(M['objs'])
    maps[M['id']] = {'name': M['name'], 'grid': M['grid'], 'w': M['w'], 'h': M['h'], 'terr': b64(M['terr']),
                     'deco': base64.b64encode(b''.join(int(v).to_bytes(2, 'little') for r in M['deco'] for v in r)).decode(),
                     'block': b64([[1 if v else 0 for v in r] for r in M['block']]), 'objs': [[ni[n], x, y] for n, x, y in objs], 'places': M['places'], 'exits': M['exits'], 'jetty': M['jetty']}
    if 'links' in A:                                       # a map of the wider island
        maps[M['id']].update(spots=M['spots'], signs=M['signs'], zone=A['zone'], bg=A['bg'])
        if A.get('cold'):
            maps[M['id']]['cold'] = 1
        if not M['jetty']:
            del maps[M['id']]['jetty']
    else:                                                  # a first map: unchanged, in its new cell with its new neighbours
        maps[M['id']]['spots'] = SPOTS0[M['id']]
        maps[M['id']]['grid'] = list(world_plan.GRID[M['id']])
        maps[M['id']]['exits'] = {d: LK[M['id']][d][0] for d in M['exits']}
    if M.get('rects'):                                     # collision by the pixel (w10_walk.rects; engine.js rectHit)
        maps[M['id']]['rects'] = M['rects']
import interior, rooms, m3
import w3_town as _wt
for _n in _wt.HOUSES:                                # the houses of the port's quarters are homes
    interior.KIND_OF[_n] = 'home'
import rooms2 as _r2                                   # the cottages outside the town (w4_districts.LAND): homes with a round of their own,
interior.KIND_OF[w5_salon.HOUSE] = 'salon'
interior.KIND_OF['sb_cottage'] = 'home'                # so that no room of the quarters changes when one is added
_r2.QPOOL['sb_'] = ['gardener', 'family', 'weaver', 'hermit', 'fisher', 'carpenter']
ROOM_NAME = {'bungalow': 'A Bungalow', 'towerroom': 'Tower Room', 'duelroom': 'Trial Dome', 'storage': 'Store Room', 'cave': 'Cave', 'home': 'A House'}
INSIDE = {'bungalow6': 'commons_room', 'b_rare': 'rare_common_room', 'b_infirmary': 'infirmary_ward', 'b_library': 'card_archive', 'ruin_gate': 'vault_antechamber', 'b_theatre': 'theatre'}
INSIDE_MORE = {'b_theatre': [('music_room', 15, 3)]}         # further places in a room (tile): the music room behind the stage-right wing
pack = lambda M, objs: {'w': M['w'], 'h': M['h'], 'terr': b64(M['terr']), 'deco': base64.b64encode(b''.join(int(v).to_bytes(2, 'little') for r in M['deco'] for v in r)).decode(),
                        'block': b64([[1 if v else 0 for v in r] for r in M['block']]), 'objs': [[ni[n], x, y] for n, x, y in osort(objs)]}
nrooms = 0
j0 = maps['gate']['jetty']
BLD_NAME = {'b_bakery': 'Bakery', 'b_grocer': 'Grocer', 'b_post': 'Post Office', 'b_chandler': 'Ship Chandler', 'b_tavern': 'Tavern', 'b_guesthouse': 'Guesthouse', 'b_school': 'Schoolhouse',
            'b_customs': 'Customs House', 'b_harbormaster': "Harbormaster's Office", 'b_warehouse': 'Warehouse', 'b_warehouse2': 'Warehouse', 'b_shipwright': "Shipwright's Shop", 'b_smithy': 'Smithy',
            'b_smokehouse': 'Smokehouse', 'b_farmhouse': 'Farmhouse', 'b_barn': 'Barn', 'b_hut': 'Hut', 'b_boatshed': 'Boatshed', 'b_lodge': 'Lodge', 'b_shed': 'Shed'}
ROOM_BG = {'bar': 'bar', 'inn': 'inn', 'cafe': 'cafe', 'storage': 'store_shed', 'tavern': 'bar', 'guesthouse': 'inn', 'bakery': 'cafe', 'warehouse': 'store_shed', 'barn': 'store_shed',
           'boatshed': 'store_shed', 'smokehouse': 'store_shed'}
PL = {k: v for A in WIDE for k, v in A.get('pl', {}).items()}
PL.update(w5_salon.PL)
for A in areas.AREAS + WIDE:
    M = built(A)
    if A.get('ndoors') is not None and 'ndoors' not in M:  # an area whose further doors were added later (campus_west: Domes 3 and 4)
        M['ndoors'] = A['ndoors']
    doors = []
    for k, (name, pid, x, y, ddx, ddy, dpx, dpy) in enumerate(M['doors']):
        name = m3.EXTRA.get(name, {}).get('base', name)
        kind = interior.KIND_OF.get(name)
        if not kind:
            continue
        rid = '%s__%d' % (M['id'], k)
        more = k >= M.get('ndoors', len(M['doors']))        # a further door of a district row (w4_districts): a seed of its own, so no other room shifts
        R = rooms.build_room(kind, name, ometa, meta['deco'], seed=(20000 + A.get('idx', 0) * 211 + k) if more else nrooms, rid=rid)
        nrooms += 0 if more else 1
        title = (PL[pid][0] if pid in PL else PP[pid]['n']) if pid else ('links' in A and BLD_NAME.get(name)) or ROOM_NAME.get(kind, kind.capitalize())
        places = []
        if name in INSIDE:
            places.append({'id': INSIDE[name], 'name': PP[INSIDE[name]]['n'], 'x': R['w'] // 2, 'y': R['h'] // 2})
        for pid_, px_, py_ in INSIDE_MORE.get(name, []):  # after the room's own place, so that walking in still means the room itself
            places.append({'id': pid_, 'name': PP[pid_]['n'], 'x': px_, 'y': py_})
        maps[rid] = dict(pack(R, R['objs']), name=title, places=places, exits={}, inside=True, out=[M['id'], x, y], spawn=list(R['spawn']))
        if 'links' in A and kind in ROOM_BG:               # a painted picture that fits such a room (conversations indoors)
            maps[rid]['bg'] = ROOM_BG[kind]
        if R.get('finds'):                                 # a house: the hiding places of its small finds (house-finds.js)
            maps[rid]['finds'] = R['finds']
        if kind == 'salon':                                # the barbershop: its own picture and the named cell of the barber chair
            maps[rid].update(bg='hair_salon', spots=R['spots'])
        doors.append([x, y, rid, ddx, ddy, dpx, dpy])
    for k, x, y, ddx, ddy, dpx, dpy in M.get('doors2', ()):   # a second door into a room (the schoolhouse wing): after all the others, so no number moves
        doors.append([x, y, '%s__%d' % (M['id'], k), ddx, ddy, dpx, dpy])
        maps['%s__%d' % (M['id'], k)].update(lock='empty', lockText="The schoolhouse is locked, both doors. Nobody's in.")   # shut while nobody is in (_tail.html: doorShut)
    maps[M['id']]['doors'] = doors
_w7a.export(maps, ni)                                       # where the game writes the HP on the arena's displays (arena-board.js)
for k_, st_ in STATES.items():                             # what a map looks like once a flag of the story is set (map-states.js)
    if st_:
        maps[k_]['states'] = {f_: {'drop': [[ni[n], x, y] for n, x, y in v['drop']], 'add': [[ni[n], x, y] for n, x, y in v['add']], 'free': v['free'], 'shut': v['shut']}
                              for f_, v in st_.items()}
# ── the ferry: a map of its own out at sea (bow down the screen), with the lounge as a room behind the deckhouse door
def ferry_map():
    import tiles as _t, ship_art
    TI = _t.TI
    L = ship_art.layout()                                  # the hull picture, the upright pieces and the walkable cells
    W, H = L['w'], L['h']
    terr = [[TI['plank'] if L['walk'][y][x] else TI['deep'] for x in range(W)] for y in range(H)]   # hidden under the hull sprite
    block = [[not L['walk'][y][x] for x in range(W)] for y in range(H)]
    deco = [[0] * W for _ in range(H)]
    objs = list(L['base']) + list(L['pieces'])
    places = [{'id': k, 'name': PP[k]['n'], 'x': x, 'y': y} for k, (x, y) in L['places'].items()]
    return {'w': W, 'h': H, 'terr': terr, 'deco': deco, 'block': block}, objs, places, L['door'], L['spawn']
FM, fobjs, fplaces, fdoor, fspawn = ferry_map()
maps['ferry'] = dict(pack(FM, fobjs), name='The Second Chance', places=fplaces, exits={}, inside=True, ship=True, out=['gate', j0[0], j0[1] + 5], spawn=list(fspawn), doors=[[fdoor[0], fdoor[1], 'ferry__0', 0, -1]])
FR = rooms.build_room('ferrylounge', 'ferry', ometa, meta['deco'], seed=901, rid='ferry__0')   # (its figure cells: data/room_cells.json 'ferry__0')
maps['ferry__0'] = dict(pack(FR, FR['objs']), name=PP['ferry_lounge']['n'], places=[{'id': 'ferry_lounge', 'name': PP['ferry_lounge']['n'], 'x': FR['w'] // 2, 'y': FR['h'] // 2}],
                        exits={}, inside=True, out=['ferry', fdoor[0], fdoor[1]], spawn=list(FR['spawn']))
print(nrooms, 'interiors')
print('rooms unclipped: nudged %d, stood elsewhere %d, taken out %d, left %d' % tuple(rooms.UNCLIP))
for l_ in rooms.LEFT:
    print('room clip left:', *l_)
if os.environ.get('MAPGEN_CLIP'):                         # every piece Room.unclip stood elsewhere or took out
    for l_ in rooms.UNLOG:
        print('room clip:', *l_)
for v_ in rooms.VIEWED:                                    # a piece that stood in front of a figure's cell (rooms.Room.view)
    print('room view:', *v_)
j = maps['gate']['jetty']
SG = json.loads(open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[1])), 'sights.json'), encoding='utf-8').read())
for m_ in maps.values():
    for p_ in m_['places']:
        import re as _re
        p_['text'] = PL[p_['id']][1] if p_['id'] in PL else ' '.join(_re.split(r'(?<=[.!?])\s+', SG.get(p_['id'], ''))[:2])
data = {'tile': 16, 'cols': meta['cols'], 'terrains': meta['terrains'], 'rows': meta['rows'], 'names': names, 'ometa': [ometa[n] for n in names], 'maps': maps,
        'start': ['gate', j[0], j[1] + 5], 'stairIdx': sorted(v for k, v in meta['deco'].items() if k.startswith(__import__('w10_walk').STAIRS)), 'footIdx': [meta['deco']['stfoot']], 'decoIdx': {k: v for k, v in meta['deco'].items() if k.startswith(('f_', 'w_', 'spring')) or k == 'lava0'}, 'anim': {str(meta['deco']['fall0']): 3, str(meta['deco']['lava0']): 3},
        'gridSize': [world_plan.COLS, world_plan.ROWS], 'smoke': SMOKE,
        # rooms built at run time (room-builder.js, island.js) and the engine's texts: older piece -> its figure-sized successor; lift of the new windows
        'replace': {o: n for o, n in sorted(rooms.REPL.items()) if n in ni}, 'winLift': {n: v for n, v in sorted(rooms.WINLIFT.items()) if n in ni},
        'side': {n: rooms.side_bands(ometa, n) for n in names if n.startswith('i_') and not ometa[n][6]},
        # Farbreihen (Tagblatt) für die Laufzeit-Animation der Dinge (map-anim.js): Flammenpixel flackern, Wasserpixel glitzern
        'fxCols': {k: [list(c) for c in _RAMP[k]] for k in ('lava', 'yellow', 'sea', 'deep', 'glass')}}
data['c5'] = dict(_c5.data(), ladder=list(c5_plan.LADDER))   # frames of flags / table players / projections, the fountain's slices (map-anim.js), the second ladder board
print('\n'.join('c5: ' + l_ for l_ in c5_plan.LOG))
json.dump(data, open(os.path.join(out, 'world.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(len(maps), 'maps,', sum(len(m['objs']) for m in maps.values()), 'objects,', sum(len(m['places']) for m in maps.values()), 'places,', os.path.getsize(os.path.join(out, 'world.json')) // 1024, 'KB')
got = {p['id'] for m in maps.values() for p in m['places']}
print('places without a spot:', sorted(k for k, v in PP.items() if v['xy'] and k not in got))
