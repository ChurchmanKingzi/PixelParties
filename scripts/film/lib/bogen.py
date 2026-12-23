# python3 bogen.py <ordner> [spalten]  → Übersichtsbögen bogen-N.png aus den Standbildern (je 24 Bilder, Zeit in ms eingetragen)
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; sp = int(sys.argv[2]) if len(sys.argv) > 2 else 4; alle = sorted(glob.glob(os.path.join(d, '[0-9]*.png'))); w = 1920 // sp; h = w * 9 // 20
for n in range(0, len(alle), 24):
    f = alle[n:n + 24]; bogen = Image.new('RGB', (w * sp, h * ((len(f) + sp - 1) // sp)))
    for i, x in enumerate(f):
        im = Image.open(x).convert('RGB').crop((0, 108, 1920, 972)).resize((w, h), Image.BILINEAR); ImageDraw.Draw(im).text((4, 4), os.path.basename(x)[:6], fill='yellow'); bogen.paste(im, (i % sp * w, i // sp * h))
    bogen.save(os.path.join(d, f'bogen-{n // 24}.png'))
print(len(alle), 'Bilder', d)
