# -*- coding: utf-8 -*-
"""Builds every interior exactly as export.py does (same kinds, names, seeds, order) and checks walkability."""
import sys, json
import tiles, objects, areas, interior, rooms, m3
sheet, meta = tiles.build(); osheet, ometa = objects.atlas()
import rooms as _rooms_sheet; _rooms_sheet.set_sheet(osheet)   # side profiles for Room.apart()
PP = json.loads(open('../work/places_pub.json', encoding='utf-8').read().split('\n')[0])
def specs():
    out = []; n = 0
    for A in areas.AREAS:
        M = areas.build_area(A, ometa, meta['deco'], PP)
        for k, (name, pid, x, y, ddx, ddy) in enumerate(M['doors']):
            name = m3.EXTRA.get(name, {}).get('base', name)
            kind = interior.KIND_OF.get(name)
            if not kind:
                continue
            out.append((M['id'], kind, name, n, pid)); n += 1
    return out
def check(R):
    w, h, B = R['w'], R['h'], R['block']
    sx, sy = R['spawn']
    assert 0 <= sx < w and 0 <= sy < h and not B[sy][sx], 'spawn blocked'
    mats = [x for x in range(w) if not B[h - 1][x]]
    assert len(mats) == 2 and mats[1] == mats[0] + 1, 'exit mats %r' % mats
    assert R['deco'][h - 1][mats[0]] == meta['deco']['f_mat'] and R['deco'][h - 1][mats[1]] == meta['deco']['f_mat'], 'mat tiles'
    assert sx in mats, 'spawn not above mat'
    seen, q = {(sx, sy)}, [(sx, sy)]
    while q:
        x, y = q.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < w and 0 <= ny < h and not B[ny][nx] and (nx, ny) not in seen:
                seen.add((nx, ny)); q.append((nx, ny))
    free = {(x, y) for y in range(h) for x in range(w) if not B[y][x]}
    assert seen == free, 'unreachable cells %r' % sorted(free - seen)[:6]
    for n, x, y in R['objs']:
        assert n in ometa, n
    return len(free)
if __name__ == '__main__':
    S = specs(); bad = 0
    for aid, kind, name, seed, pid in S:
        try:
            R = rooms.build_room(kind, name, ometa, meta['deco'], seed=seed)
            n = check(R)
            if '-v' in sys.argv: print('ok  %-12s %-11s %-13s seed %2d  %2dx%2d  free %3d  objs %3d' % (aid, kind, name, seed, R['w'], R['h'], n, len(R['objs'])))
        except Exception as e:
            bad += 1; print('BAD %s %s %s seed %d: %r' % (aid, kind, name, seed, e))
    print(len(S), 'rooms,', bad, 'bad')
    if '-s' in sys.argv: print(' '.join('%s:%s:%d' % (k, n, s) for a, k, n, s, p in S))
