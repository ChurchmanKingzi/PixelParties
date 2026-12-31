# -*- coding: utf-8 -*-
"""Pixelart über die Schnittstelle von PixelLab (https://api.pixellab.ai/v2/docs): fehlende Ansichten und Bewegungen aus Originalfiguren.

Braucht ein PixelLab-Konto mit Guthaben. Schlüssel: Umgebungsvariable PIXELLAB_API_KEY; in den Cloud-Sitzungen setzt ihn der Netz-Proxy selbst ein
(gespeichertes Geheimnis für api.pixellab.ai), dann bleibt die Variable leer. Zum Bauen der Blätter ist PixelLab NICHT nötig: Die ausgewählten
Ergebnisse liegen als Streifen (8 × 64×64) in quellen/pixellab/, figuren.py setzt sie zusammen.

REZEPT (so entstand der Cute Dog, rund 60 Generierungen samt Fehlversuchen):
1. Vorlage: Originalfigur auf 64×64, ohne Anhängsel, die eine Drehung missversteht (der angelegte Flügel wurde sonst zu Haaren).
2. `drehen`: acht Richtungen aus der einen Ansicht, 1 Generierung je Versuch. Mehrere Startwerte, beste Ansichten einzeln auswählen; die
   Reihenfolge der gelieferten Bilder nicht glauben, sondern ansehen.
3. `aendern`: alle gewählten Ansichten in EINEM Auftrag bearbeiten (Flügel ansetzen), sonst passen die Ansichten nicht zusammen. 10 Generierungen.
4. `bewegen`: je Ansicht 8 Bilder mit Anfang = Ende, das ergibt eine saubere Schleife. 2 Generierungen.
5. Nicht die fertigen Bilder verwenden, sondern nur die FLÜGEL daraus: figuren.py legt sie vor bzw. hinter einen festen Körper je Ansicht
   (quellen/pixellab/hund_koerper.png). So wackelt kein Gesicht, das Auf und Ab ist in allen Richtungen gleich, und der dem Betrachter nahe
   Flügel liegt sicher vor dem Körper. Gesichter vorher bereinigen: von vorn gespiegelt, Augen im Muster des Originals (vorn dunkel, hinten weiß).
"""
import base64
import io
import json
import os
import time
import urllib.request

from PIL import Image

URL = 'https://api.pixellab.ai/v2'
HUND = ('cute small cream-colored dog, floppy pointed ears, curled tail over the back, open dark red mouth, pink cheeks')
HUND_FLUEGEL = ("Add a pair of large black feathered bird wings growing from the dog's shoulders, raised and spread wide open as if flying. Dark charcoal gray "
                'feathers with light gray highlights and a one pixel black outline, long separate flight feathers. Keep the dog itself exactly unchanged.')
HUND_SCHLAG = ('The small dog hovers in place in the air. Its two large black feathered wings flap powerfully: from raised high, sweeping all the way down '
               "below the body, and back up again, one smooth wing beat. The dog's head keeps facing exactly the same way, body, legs and tail keep the same "
               'position and shape, only bobbing by one pixel. Static camera.')


def ruf(pfad, daten=None):
    kopf = {'Content-Type': 'application/json', 'User-Agent': 'curl/8'}
    if os.environ.get('PIXELLAB_API_KEY'):
        kopf['Authorization'] = 'Bearer ' + os.environ['PIXELLAB_API_KEY']
    r = urllib.request.Request(URL + pfad, data=json.dumps(daten).encode('utf-8') if daten is not None else None, headers=kopf)
    with urllib.request.urlopen(r, timeout=90) as a:
        return json.load(a)


def b64(im):
    b = io.BytesIO()
    im.save(b, 'PNG')
    return {'type': 'base64', 'base64': base64.b64encode(b.getvalue()).decode(), 'format': 'png'}


def bild(d):
    roh = base64.b64decode(d['base64'])
    return Image.open(io.BytesIO(roh)).convert('RGBA') if roh[:4] == b'\x89PNG' else Image.frombytes('RGBA', (d['width'], len(roh) // 4 // d['width']), roh)


def auftrag(pfad, daten, sek=240):
    """Auftrag abschicken und auf die Bilder warten."""
    nr = ruf(pfad, daten)['background_job_id']
    ende = time.time() + sek
    while time.time() < ende:
        r = ruf('/background-jobs/' + nr)
        if r['status'] in ('completed', 'failed'):
            if r['status'] == 'failed':
                raise RuntimeError(r['last_response'].get('detail') or r)
            a = r['last_response']
            return [bild(x) for x in a.get('quantized_images') or a['images']]
        time.sleep(3)
    raise TimeoutError(nr)


def drehen(im, blick, text, saat=1):
    return auftrag('/generate-8-rotations-v3', {'first_frame': b64(im), 'first_frame_direction': blick, 'description': text, 'no_background': True, 'seed': saat})


def aendern(bilder, text, saat=1):
    g = {'width': bilder[0].width, 'height': bilder[0].height}
    return auftrag('/edit-images-v2', {'method': 'edit_with_text', 'edit_images': [dict(g, image=b64(i)) for i in bilder], 'image_size': g, 'description': text, 'no_background': True, 'seed': saat})


# Übrige Gegner (je mehrere Saaten, die beste Ansicht gewählt):
#   Katze: Idle ohne Flügel (`aendern`-Vorstufe mit /edit-image-pixen: „Remove both gray wings completely …“), Originalkopf wieder aufgesetzt,
#          dann `drehen` mit Blick south-east. Hase: Idle ohne Flügel, `drehen` mit Blick south. Beide behalten die Originalflügel (figuren.py).
#   Vogel: `drehen` mit Idle-Bild 6 (Blick south, view "high top-down", direction_images north = Rückansicht), dann `bewegen` je Ansicht.
#   Phönix: PixelLab war nicht besser als das gedrehte Original, deshalb unverändert.
#   Molinda: Originalkörper der Idle ohne Flügel und Herzchen, `drehen` mit Blick south; Flügel aus der Idle (figuren.py).
MOLINDA = ('chibi angel heroine without wings, big round head with very long glossy black hair down to her waist, bangs over one eye, small ahoge '
           'on top, pink lips, strapless light blue ruffled dress, light blue wrist cuffs, arms held slightly out to the sides, white socks, black shoes')
# Bosse: Körper ohne Flügel Pixel für Pixel aus dem Idle gelöst (Mary: /edit-image-pixen „Remove both … wings completely“), `drehen` mit Blick
# south, mehrere Saaten, die besten Ansichten gemischt, Gesichter von Hand nachgezogen. Monia ohne Jetpack (das setzt figuren.py starr an).
# Flügel, von denen das Original nur einen schmalen Streifen zeigt (Mirjam; bei Melissa und Mini gefiel es nicht): Streifen freistellen → FLUEGEL_GANZ
# (/edit-image-pixen) → auf Originalgröße verkleinern → FLUEGEL_SAUBER (/edit-image-pixen) → FLUEGEL_SCHLAG (`bewegen`), Wurzel ausrichten.
FLUEGEL_GANZ = ('Complete this single wing: one whole left wing, the feathers run together into one narrow rounded root at the right end where it '
                'attaches to a shoulder. Same colors, same outline, same pixel art style. Only the wing, nothing else.')
FLUEGEL_SAUBER = ('Redraw this small wing as clean pixel art: crisp one pixel outline, clear feathers, rounded root at the right end. Keep size, shape, '
                  'position and colors.')
FLUEGEL_SCHLAG = ('single angel wing flaps: the feather tips on the left swing up and down in one smooth wingbeat, the wing keeps its shape, the small '
                  'round root at the lower right end stays completely fixed')
BOSSE = {
    'melissa': ('chibi gothic girl boss without wings, long blonde hair with straight bangs, two tall red demon horns, red eyes, black '
             'gothic dress with purple gem, arms slightly out, black shoes'),
    'mini': ('chibi catgirl without wings, big white cat ears with pink insides, very long brown hair, violet eyes, dark blue sailor '
             'school uniform with white collar and red bow, dark blue skirt, brown shoes'),
    'magenta': ('chibi nerdy girl in a black cat-eared hood without wings, short dark gray hair, large round light-cyan glasses, big '
             'red scarf over her mouth, purple hoodie with purple sleeves, black leggings and shoes'),
    'monami': ('chibi cavegirl without wings, long reddish brown hair with gray headband, brown fur bikini top and brown skirt with '
             'gold buckle, bare feet'),
    'monia': ('chibi cool girl, short dark blue hair with one small side ponytail held by a blue hair tie, bright cyan blue '
             'eyes, black jacket suit with white tie and white belt, black trousers, legs close together hanging down, one '
             'hand raised at her temple, other hand on her hip'),
    'mary': ('chibi princess without wings, golden crown, curly shoulder-length golden blonde hair, long orange ball gown with light '
             'blue and white front panel, orange sleeves, hands at her sides'),
    'megu': ('chibi idol singer girl without wings, long straight brown hair with bangs, one eye winking, one big cyan eye, '
             'open singing mouth, magenta dress with yellow bow, white frilled hem, small black shoes, legs close together'),
    'mirjam': ('chibi dark fallen angel girl without wings, long straight dark gray hair, one cyan eye and one violet eye, white '
             'frilled collar, dark purple dress, white socks, gray shoes, one hand raised beside her head'),
}
KATZE = ('cute small white kitten, big square head with two pointed ears with pink insides, large green eyes, tiny pink cheeks, white fur with lilac '
         'shading, dark maroon outline, four short legs, curled tail')
HASE = ('cute round white bunny with two upright floppy ears with pink insides, happy closed eyes, small black mouth, pink cheeks, tiny feet, '
        'round fluffy white tail')
VOGEL = 'tiny pale lavender bird flying with spread wings seen from above, pointed tail feathers, small dark eyes and pink cheeks, little beak'
VOGEL_SCHLAG = ('bird flying in place seen from above, both wings flap up and down in one smooth full wingbeat, wings fold in and spread wide, '
                'head and body stay still')


def bewegen(im, text, saat=1, bilder=8):
    """Schleife: Anfangsbild = Endbild; das doppelte letzte Bild fällt weg."""
    return auftrag('/animate-with-text-v3', {'first_frame': b64(im), 'last_frame': b64(im), 'action': text, 'frame_count': bilder, 'no_background': True, 'seed': saat})[:bilder]


if __name__ == '__main__':
    print(ruf('/balance'))
