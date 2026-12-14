# -*- coding: utf-8 -*-
"""Builds the island: world.json and every chipset of the map, straight into public/academy/assets/map/.

    python3 academy/tools/mapgen/build.py [target dir]          (needs Pillow and numpy)

Last steps: verify_figures.py - a figure cell of the story that is hidden or closed fails the build; verify_clip.py - two
things standing in each other (or a thing in a wall or a door) fail it as well.
Steps: export.py (ground sheet, afternoon object atlas, all maps and rooms) -> phases.py (object atlas with the
shadows of morning, midday, evening and night, dusk and night palettes) -> indoor.py (dark rooms) -> sheets.py (the
atlas cut into the sheets of the game: obj_<group>[_<version>].png, so that a map loads only what it shows). Rendering all
sprites takes a few minutes the first time; the atlas is cached per time of day in MAPGEN_CACHE (default: the
system's temp folder, never the repository) and rebuilt whenever a sprite source changes.
Built into the game's folder, it also enters the new maps into academy/data/bg-areas.json (their `bg` in world_plan.py).
The maps themselves are described in areas.py (the 22 first maps) and world_plan.py (the wider island)."""
import os, sys, shutil, subprocess, tempfile

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..', '..', '..'))
target = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(root, 'public', 'academy', 'assets', 'map')
tmp = tempfile.mkdtemp(prefix='pa-mapgen-')
run = lambda *a: subprocess.run([sys.executable] + list(a), cwd=here, check=True)
run('export.py', os.path.join('data', 'places_pub.json'), tmp)
run('phases.py', tmp)
run('indoor.py', tmp)
run('sheets.py', tmp)
os.makedirs(target, exist_ok=True)
import json, re
sys.path.insert(0, here)
import sheets
FILES = ['world.json', 'ground.png', 'ground_dusk.png', 'ground_night.png', 'ground_in_dusk.png', 'ground_in_night.png']
FILES += sheets.files(json.load(open(os.path.join(tmp, 'world.json'), encoding='utf-8')))   # obj_<group>.png = afternoon (phase 2), ground.png the day palette
for f in os.listdir(target):                               # sheets of an earlier build (other groups; the one big objects*.png of old)
    if re.match(r'(obj_.+|objects(_p\d|_in_(dusk|night))?)\.png$', f) and f not in FILES:
        os.remove(os.path.join(target, f))
for f in FILES:
    shutil.copyfile(os.path.join(tmp, f), os.path.join(target, f))
if len(sys.argv) < 2:                                     # conversations outdoors: which painted background stands for which new map
    import collections
    bf = os.path.join(root, 'academy', 'data', 'bg-areas.json')
    bg = json.load(open(bf, encoding='utf-8'), object_pairs_hook=collections.OrderedDict)
    wd = json.load(open(os.path.join(tmp, 'world.json'), encoding='utf-8'))
    for k in [k for k in bg if k.split('__')[0] in wd['maps'] and 'zone' in wd['maps'][k.split('__')[0]]]:
        del bg[k]                                          # entries of the wider island are rewritten from the plan
    for k, m in wd['maps'].items():
        if m.get('bg'):
            bg[k] = m['bg']
    open(bf, 'w', encoding='utf-8').write(json.dumps(bg, indent=2, ensure_ascii=False) + '\n')
shutil.rmtree(tmp)
print('written to', target)
# last: no figure of the story stands hidden or on closed ground (verify_figures.py). The world is written first, so that
# what the check names can be looked at; the build fails all the same.
fig = subprocess.run([sys.executable, 'verify_figures.py', os.path.join(target, 'world.json')], cwd=here).returncode
# ... and no two things stand in each other, on no map and in no room (verify_clip.py: by the pixel, in the game's order of painting)
clip = subprocess.run([sys.executable, 'verify_clip.py', os.path.join(target, 'world.json'), '--list'], cwd=here).returncode
if fig or clip:
    sys.exit('the world is written, but %s failed' % ' and '.join(n for n, r in (('verify_figures.py', fig), ('verify_clip.py', clip)) if r))
