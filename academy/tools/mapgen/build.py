# -*- coding: utf-8 -*-
"""Builds the island: world.json and every chipset of the map, straight into public/academy/assets/map/.

    python3 academy/tools/mapgen/build.py [target dir]          (needs Pillow and numpy)

Steps: export.py (ground sheet, afternoon object sheet, all maps and rooms) -> phases.py (object sheets with the
shadows of morning, midday, evening and night, dusk and night palettes) -> indoor.py (dark rooms). Rendering all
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
os.makedirs(target, exist_ok=True)
FILES = ['world.json', 'ground.png', 'ground_dusk.png', 'ground_night.png', 'ground_in_dusk.png', 'ground_in_night.png', 'objects.png',
         'objects_p0.png', 'objects_p1.png', 'objects_p3.png', 'objects_p4.png', 'objects_in_dusk.png', 'objects_in_night.png']
for f in FILES:                                            # objects.png is the afternoon sheet (phase 2), ground.png the day palette
    shutil.copyfile(os.path.join(tmp, f), os.path.join(target, f))
if len(sys.argv) < 2:                                     # conversations outdoors: which painted background stands for which new map
    import json, collections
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
