"""Baut eine einzige, ohne Server lauffähige HTML-Datei (Konfiguration, Bilder, Töne eingebettet).

Aufruf:  python3 tools/build-standalone.py [Ausgabe.html] [config/study.json]
"""
import base64, json, mimetypes, os, sys

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda *p: open(os.path.join(root, *p), encoding='utf-8').read()
args = [a for a in sys.argv[1:] if not a.startswith('--')]

cfg_path = args[1] if len(args) > 1 else os.path.join(root, 'config', 'study.json')
cfg = json.load(open(cfg_path, encoding='utf-8'))

paths = [r['image'] for r in cfg['robots']] + [v['audio'] for v in cfg['voices']] + [cfg['testSound']]
assets = {}
for rel in paths:
    f = os.path.join(root, 'public', rel)
    mime = mimetypes.guess_type(f)[0] or 'application/octet-stream'
    if f.endswith('.wav'):
        mime = 'audio/wav'
    assets[rel] = f'data:{mime};base64,' + base64.b64encode(open(f, 'rb').read()).decode('ascii')

safe = lambda t: t.replace('</', '<\\/')
html = rd('public', 'index.html')
html = html.replace('<title>Roboter in der Schule</title>', '<title>%s</title>' % cfg['title'])
html = html.replace('<link rel="stylesheet" href="style.css">', '<style>\n' + rd('public', 'style.css') + '\n</style>')
data = ('<script>window.__PP_CONFIG__ = ' + safe(json.dumps(cfg, ensure_ascii=False)) + ';\n'
        'window.__PP_ASSETS__ = ' + safe(json.dumps(assets)) + ';</script>\n<script>\n' + safe(rd('public', 'app.js')) + '\n</script>')
assert '<script src="app.js"></script>' in html
html = html.replace('<script src="app.js"></script>', data)
out = args[0] if args else os.path.join(root, 'roboter-umfrage.html')
open(out, 'w', encoding='utf-8').write(html)
print(out, round(os.path.getsize(out) / 1024), 'KB')
