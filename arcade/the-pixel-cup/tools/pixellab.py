# -*- coding: utf-8 -*-
"""THE PIXEL CUP: Rohbilder mit PixelLab erzeugen. Zum Backen der Blätter NICHT nötig: Die ausgewählten Ergebnisse liegen in quellen/ (figuren.py, effekte.py).
Schlüssel und Aufruf wie in arcade/moe-wars/tools/pixellab.py (dort: ruf, b64, bild).

REZEPT für eine neue Figur (rund 250 Generierungen je Figur):
1. GRUNDHALTUNG = ORIGINAL. Keine neue Kampfhaltung erfinden: Mit einem frei gemalten Startbild wurden Proportionen, Gesichter und Jetpack in jeder Bewegung anders
   (erster Versuch, vom Spielgestalter abgelehnt). Von vorn die Hero-Idle auf 64×64, Füße auf Zeile 46; Seite und Rücken aus seinen Motiven (PixelPartiesSprites)
   Pixel für Pixel zusammensetzen.
2. Fehlende Schrägansichten: /generate-8-rotations-v3 mit first_frame = vorn und direction_images = west, east, north. Mehrere Saaten, beste wählen.
   Gebraucht werden s, sw, w, nw, n; der Rest wird gespiegelt.
3. Was zur Laufzeit eine eigene Ebene bekommt (Flammen), nur als leuchtende Marke malen (orange Düsenunterseite): Das Modell führt sie durch alle Bilder mit.
4. /animate-pixminimax: first_frame UND last_frame = Grundhaltung, 8 bis 16 Bilder. subject_description und initial_pose immer mitschicken (sonst dreht sich die Figur
   von hinten zum Betrachter), GROESSE und REIN anhängen (sonst wächst sie oder das Modell malt Blitze hinein). Schwere Figuren: SCHWER.
   Schleifen (Lauf): 16 Bilder ohne last_frame, dann den Zyklus mit dem kleinsten Bildunterschied ausschneiden.
5. Köpfe ersetzt figuren.py durch die Originale. Passt Rumpf oder Jetpack nicht: neue Saat, nicht im Code nachzeichnen.
6. SKINS einer fertigen Figur: nicht neu animieren, sondern das Aussehen auf die fertigen Bilder ÜBERTRAGEN (`uebertragen`, /transfer-outfit-v2, 10 Generierungen je
   15 Bilder). Haltung und Umriss bleiben dabei Pixel für Pixel stehen. Vorlage = der Skin in derselben Blickrichtung (von vorn seine Hero-Idle). Ein Durchgang genügt: Köpfe,
   Farben, Lücken und alles Übrige macht skins.py. Unterscheidet sich der Skin nur in Kopf, Hose und Gürtel (Alien Bartas), braucht es PixelLab gar nicht; dort verlor
   die Übertragung die Körperform (dünne Beine) und erfand einen Gurt quer über den Kopf.
7. Effekte: /vfx (artist lite, 1 Generierung) für Bodenzeichen; Explosionen mit animate-pixminimax aus einem kleinen selbst gemalten Blitz. Den Luftstern malt effekte.py.
"""
DREHUNG = 'chibi stocky muscular man, short gray hair and beard, bare chest with one red diagonal scar, both arms folded across his chest, brown belt with yellow buckle, short black trousers, black boots, feet close together, standing upright and heavy'
FIGUR = {
    'monia': 'chibi cool girl with a big round head and short dark blue hair in a small side ponytail, completely black suit (black jacket front and back, black trousers), thin white belt, short legs, black jetpack with two side bars whose undersides glow orange',
    'bartas': 'chibi stocky muscular man with a big head, short gray hair and gray beard, bare upper body, brown belt, short black trousers, black boots',
}
POSE = {
    'monia': {'s': 'hovering, facing the viewer, one hand raised at her temple, legs hanging down', 'sw': 'hovering, facing the viewer and a little to the left, one hand raised at her temple', 'w': 'hovering, side view facing left, one arm stretched forward', 'nw': 'hovering, seen diagonally from behind, facing away to the upper left', 'n': 'hovering, seen exactly from behind, no face visible'},
    'bartas': {'s': 'standing with feet close together and arms folded, facing the viewer', 'sw': 'standing with feet close together and arms folded, facing the viewer and a little to the left', 'w': 'standing with feet close together and arms folded, side view facing left', 'nw': 'standing with feet close together and arms folded, seen diagonally from behind, facing away to the upper left', 'n': 'standing with feet close together and arms folded, seen exactly from behind, no face visible'},
}
GROESSE, REIN = ' Head size, body size and short legs stay exactly the same in every frame. The camera does not move.', \
    ' Only the character moves: no flashes, no impact stars, no smears, no speed lines, no particles. Fists keep their small normal size.'
SCHWER, JETPACK = ' He is heavy and massive: slow weight, feet stay flat and close together on the ground, he never crouches or spreads his legs wide.', \
    ' Both jetpack bars stay visible, thick and unbroken at her shoulders in every frame.'
HINTEN = {
    'n': ' Seen strictly from behind in every frame: only the back of the head and the back are visible, never the face or the chest.',
    'nw': ' Seen diagonally from behind in every frame, still facing away to the upper left.',
}
# {v} = Bewegungsrichtung, {s} = Schlagrichtung, {k}/{f} = Richtung des Rückstoßes, je Ansicht
VOR, SCHLAG, ZURUECK, WURF = {'s': 'toward the viewer', 'sw': 'diagonally toward the viewer and to the left', 'w': 'to the left', 'nw': 'diagonally away from the viewer and to the left', 'n': 'straight away from the viewer'}, \
    {'s': 'straight toward the viewer, slightly downward', 'sw': 'toward the lower left', 'w': 'horizontally to the left at chest height', 'nw': 'toward the upper left, away from the viewer', 'n': 'away from the viewer, so the arm reaches upward in the picture beside the head'}, \
    {'s': 'away from the viewer', 'sw': 'to the right', 'w': 'to the right', 'nw': 'to the lower right, toward the viewer', 'n': 'toward the viewer'}, \
    {'s': 'away from the viewer: both feet come up toward the viewer and the head and back move away, body nearly horizontal', 'sw': 'to the upper right: head and back lead to the right, both feet point to the lower left, body nearly horizontal', 'w': 'to the right: head and back lead to the right, belly folded, both arms and both feet point to the left, body nearly horizontal', 'nw': 'to the lower right: back and bottom lead to the lower right, arms and feet trail to the upper left', 'n': 'toward the viewer: back and bottom come toward the viewer, arms and feet trail away'}
# Wurf von vorn und von hinten sieht seitlich besser aus:
WURF_SEITLICH = 'sideways to the right: the body lies horizontally in the air on the back, head on the right side of the picture, both feet on the left side, face pointing up'
# Bewegung: (Bilder, endet in der Grundhaltung?, Text)
MONIA = {
    'flug': (8, 0, 'She tilts her upper body forward {v} and flies {v}, legs trailing behind her, both arms held back at her sides, ponytail blown backwards. Her head stays upright and looks ahead. She ends in this flying pose and holds it.'),
    'w': (8, 1, 'She throws one lightning fast straight punch {s}, one arm fully extended with a small fist, holds it, then returns to the starting pose.'),
    'a': (16, 1, 'First she curls up, pulling her knees and both fists in tight. Then she stretches up tall with both fists raised over her head. Then she slams straight down with both fists onto the ground below her, landing in a deep crouch on one knee with her fists on the ground. She holds the crouch, then rises back up into the starting pose.'),
    's': (12, 1, 'She leans forward and dashes {v} shoulder first like a superhero, legs stretched out behind her, holds that, then brakes and straightens up again into the starting pose. Her head stays upright and looks ahead.'),
    'd': (8, 1, 'She twists her body back to wind up, then swings a wide hook punch {s} with a full body twist, arm extended, then returns to the starting pose.'),
    'treffer': (8, 1, 'She is hit: her body jerks back {k}, her eyes are squeezed shut, her arms fly up, her knees pull up. She stays like this for a moment, then returns to the starting pose.'),
    'schleudern': (12, 1, 'She is thrown backwards through the air {f}. She flies like this helplessly with eyes squeezed shut, then catches herself in the air and returns to the starting pose.'),
    'wackeln': (8, 1, 'She is stunned and dizzy: eyes squeezed shut, arms hanging and flailing, her whole body wobbles and sways helplessly from side to side.'),
    'ko': (12, 0, 'She is knocked out: her body goes limp, she drops straight down out of the air to the bottom of the picture, hits the ground and ends lying flat on her back on the ground, arms spread, eyes closed, not moving.'),
    'sieg': (12, 1, 'She relaxes, makes a casual two finger salute away from her temple, winks with one eye, then returns to the starting pose.'),
    'flug (nach vorn)': (8, 0, 'She flies straight toward the viewer, perfectly symmetrical: she bends her upper body forward toward the viewer, her face looks straight at the viewer, her legs disappear behind her body, one arm on each side stretched down and backwards with small visible hands. She does not turn to the side. She ends in this flying pose and holds it. Head size, body size and short legs stay exactly the same in every frame. The camera does not move. The two black jetpack bars stay level: one sticks out straight to the left and one straight to the right of her shoulders, unbroken, exactly symmetrical, in every frame.'),
    's (nach vorn)': (12, 1, 'She dashes straight toward the viewer, perfectly symmetrical: she bends her upper body forward toward the viewer, face looking straight at the viewer, both small fists held together in front of her chest, legs hidden behind her body, holds that, then straightens up again into the starting pose. She does not turn to the side. Head size, body size and short legs stay exactly the same in every frame. The camera does not move. The two black jetpack bars stay level: one sticks out straight to the left and one straight to the right of her shoulders, unbroken, exactly symmetrical, in every frame.'),
}
BARTAS = {
    'lauf': (16, 0, 'He unfolds his arms and marches {v} with heavy stomping steps, upright, short steps, his fists swinging a little at his sides. A full walking cycle that keeps going, walking on the spot.'),
    'w': (8, 1, 'He thrusts one arm out {s} with an open hand, holds it for a moment, then folds his arms again.'),
    'a': (16, 0, 'He unfolds his arms, pulls both clenched fists down to his hips, tenses all muscles and powers up, screaming with an open mouth, trembling with energy. He keeps holding this powering up pose.'),
    'los': (8, 1, 'With a roar he rips both arms up and far apart, chest pushed out, releasing all his energy, holds this for a moment, then folds his arms again.'),
    's': (12, 1, 'He tenses, then rips both folded arms wide apart to his left and right with open hands, holds his arms spread wide for a moment, then folds them again.'),
    'd': (8, 1, 'He throws one heavy straight punch {s}, arm fully extended, small fist, holds it for a moment, then folds his arms again.'),
    'treffer': (8, 1, 'He is hit: his head and shoulders jerk back {k}, his eyes are squeezed shut, his arms come loose. He stays like this for a moment, then folds his arms again.'),
    'schleudern': (12, 1, 'He is thrown backwards through the air {f}. He flies like this helplessly, lands on his back, then heavily gets back up and folds his arms again.'),
    'wackeln': (8, 1, 'He is stunned and dizzy: eyes squeezed shut, arms hanging, his whole body wobbles and sways helplessly from side to side, feet staying in place.'),
    'ko': (12, 0, 'He is knocked out: his knees give in, he collapses like a heavy tree and ends lying flat on the ground on his back, arms spread, eyes closed, not moving.'),
    'sieg': (12, 1, 'He unfolds his arms, raises one clenched fist in triumph, holds it, then folds both arms in front of his chest again.'),
}
# Beato (rund 190 Generierungen): Drehung mit Vorn, West und Ost, Saat 4; Bewegungen mit Saat 1 (treffer nw 3, n 2). (Bilder, endet in der Grundhaltung, Text); Siegerpose und Windstoß von vorn
# stammen aus dem alten Sheet des Spielgestalters (beato_vorlagen.py), ebenso Falterform, Flügel und Kätzchen (beato.py).
BEATO_DREHUNG = 'chibi elegant witch girl with a big head, shoulder-length blonde hair, crooked witch beret hat with a round black top and a dark red brim, long-sleeved black dress with a wide bell-shaped skirt, dark red collar, small hands, white stockings, black shoes, short legs'
BEATO_FIGUR = 'chibi elegant witch girl with a big head, shoulder-length blonde hair, crooked witch beret hat with a black top and a dark red brim, long-sleeved black dress with a wide skirt, dark red collar, short legs with white stockings and black shoes'
BEATO_POSE = {'s':'standing, facing the viewer, both arms raised at her sides with small open hands','sw':'standing, facing the viewer and a little to the left, both arms raised at her sides','w':'standing, side view facing left, arms hanging down','nw':'standing, seen diagonally from behind, facing away to the upper left, arms spread a little at her sides','n':'standing, seen exactly from behind, no face visible, arms spread a little at her sides'}
BEATO_REIN = ' Only the character moves: no butterflies, no wings, no magic, no sparkles, no flashes, no smears, no particles. Her hat stays on her head. Hands keep their small normal size.'
BEATO = {
  'lauf':(16,0,'She walks {v} with light, elegant, dancing steps, both arms lowered to her sides and swinging a little, her wide skirt swaying. A full walking cycle that keeps going, walking on the spot.'),
  'w':(8,1,'She pulls both hands to her chest, then sweeps both arms out {s} with open hands as if releasing something from them, holds this for a moment, then returns to the starting pose.'),
  'a':(12,1,'She leans back a little and pulls both arms far back, then throws her chest forward and sweeps both arms wide and powerfully {s}, skirt and hair blown forward, holds this for a moment, then returns to the starting pose.'),
  's':(8,0,'She crosses both arms in front of her chest, lowers her head and curls up small, rising on her toes. She ends curled up like a small cocoon and holds it.'),
  'd':(8,1,'She swings one arm back, then gives one quick slap {s} with an open hand, arm extended, body turning with it, then returns to the starting pose.'),
  'treffer':(8,1,'She is hit: her body jerks back {k}, her eyes are squeezed shut, her arms fly up. She stays like this for a moment, then returns to the starting pose.'),
  'schleudern':(12,1,'She is thrown backwards through the air {f}. She flies like this helplessly with eyes squeezed shut, lands, then quickly gets back up into the starting pose.'),
  'wackeln':(8,1,'She is stunned and dizzy: eyes squeezed shut, arms hanging, her whole body wobbles and sways helplessly from side to side, feet staying in place.'),
  'ko':(12,0,'She is knocked out: her knees give in, she faints elegantly and ends lying flat on the ground on her back, arms spread, eyes closed, not moving.'),
}
# Karian (2.1.2027): Drehung aus der Hero-Idle (Saat 3, Seitenansichten aus dem Original als Vorgabe), alles ohne Schwert und ohne Steine: Klinge, Fels und Stacheln zeichnet das Spiel (js/bild.js, tools/objekte.py)
KARIAN_WER = 'chibi bald monk inquisitor man with a big head, thin black outline over his shaved head, red war paint stripes on his face, short purple robe with a wide dark red sash wrapped diagonally over his shoulder, bare arms, short bare legs with sandals'
KARIAN_POSE = {'s':'standing, facing the viewer, one fist raised at his side','sw':'standing, facing the viewer and a little to the left, arms bent at his sides','w':'standing, side view facing left, both hands folded in front of his chest','nw':'standing, seen diagonally from behind, facing away to the upper left, arms bent at his sides','n':'standing, seen exactly from behind, no face visible, arms bent at his sides'}
KARIAN_REIN = ' Only the character moves: his hands are empty, no sword, no stick, no weapon, no stones, no magic, no flashes, no smears, no particles. Hands keep their small normal size.'
KARIAN = {
 'lauf':(16,0,'He walks {v} with calm, firm, dignified steps, arms hanging at his sides and swinging a little, his short robe swaying. A full walking cycle that keeps going, walking on the spot.'),
 'w':(8,1,'He swings one arm back, then throws a small pebble underhand {s}, arm stretched out forward at the end, holds this for a moment, then returns to the starting pose.'),
 'a':(12,1,'He gathers both fists at his chest, then sweeps both arms wide {s} with open hands as if scattering seeds over the ground in front of him, holds this for a moment, then returns to the starting pose.'),
 's':(8,0,'He turns his upper body and pulls one fist far back behind his hip, bending his knees a little, gathering strength for a huge swing. He ends in this wound-up pose and holds it.'),
 'd':(8,1,'He jerks one fist back, then whips it out {s} with the arm fully stretched, body leaning into it, holds this for a moment, then returns to the starting pose.'),
 'treffer':(8,1,'He is hit: his body jerks back {k}, his eyes are squeezed shut, his arms fly up. He stays like this for a moment, then returns to the starting pose.'),
 'schleudern':(12,1,'He is thrown backwards through the air {f}. He flies like this helplessly with eyes squeezed shut, lands, then quickly gets back up into the starting pose.'),
 'wackeln':(8,1,'He is stunned and dizzy: eyes squeezed shut, arms hanging, his whole body wobbles and sways helplessly from side to side, feet staying in place.'),
 'ko':(12,0,'He is knocked out: his knees give in, he falls over and ends lying flat on the ground on his back, arms spread, eyes closed, not moving.'),
 'sieg':(12,1,'He slowly raises one fist to the sky in triumph, holds it high and proudly for a while, then lowers it and returns to the starting pose.'),
}
# Mega-Warrior Karian: nur eine Drehung (Saat 3) aus dem Kartenbild der Hero-Idle; die Bewegungen baut tools/skins.py aus Karians Blättern
MEGA_WER = 'chibi armored holy warrior with a big head, red horned helmet with a white top, face with red war paint, huge red shoulder plates with golden edges, white armor, long dark red cape, white boots'
# Ida (2.1.2027): Drehung aus der Hero-Idle (Saat 4; Seite und Rücken aus dem alten Sheet als Vorgabe), alles ohne Feuer: Das malt js/lohe.js. W kommt ganz aus dem alten Sheet.
IDA_WER = 'chibi fire mage woman with a big head, wild spiky dark red shoulder-long hair, dark gray headband, short dark red robe with beige trim open at the front, dark red gloves, gray trousers, brown shoes'
IDA_POSE = {'s':'standing proudly, facing the viewer, both arms held out low to her sides','sw':'standing, facing the viewer and a little to the left, both arms held out low to her sides','w':'standing, side view facing left, one arm bent in front of her','nw':'standing, seen diagonally from behind, facing away to the upper left, arms held out low to her sides','n':'standing, seen exactly from behind, no face visible, both arms held out low to her sides'}
IDA_REIN = ' Only the character moves: no fire, no flames, no glow, no magic, no flashes, no smears, no particles, no weapon. Hands keep their small normal size.'
IDA = {
 'lauf':(16,0,'She walks {v} with quick, confident steps, arms at her sides and swinging, her hair and short robe swaying. A full walking cycle that keeps going, walking on the spot.'),
 'a':(12,1,'She crosses both arms tightly in front of her chest and ducks her head, then suddenly flings both arms wide open to the left and the right, fully stretched, and holds this for a moment, then returns to the starting pose.'),
 's':(12,1,'She swings both arms wide open, then claps both hands together once {s} with stretched arms in front of her chest, leaning into it, holds her hands pressed together for a while, then returns to the starting pose.'),
 'd':(8,1,'She pulls one fist back, then throws a fast straight punch {s} with the arm fully stretched, body leaning into it, holds this for a moment, then returns to the starting pose.'),
 'treffer':(8,1,'She is hit: her body jerks back {k}, her eyes are squeezed shut, her arms fly up. She stays like this for a moment, then returns to the starting pose.'),
 'schleudern':(12,1,'She is thrown backwards through the air {f}. She flies like this helplessly with eyes squeezed shut, lands, then quickly gets back up into the starting pose.'),
 'wackeln':(8,1,'She is stunned and dizzy: eyes squeezed shut, arms hanging, her whole body wobbles and sways helplessly from side to side, feet staying in place.'),
 'ko':(12,0,'She is knocked out: her knees give in, she falls over and ends lying flat on the ground on her back, arms spread, eyes closed, not moving.'),
 'sieg':(12,1,'She throws her head back and raises both fists to the sky in triumph, holds them high for a while, then lowers them and returns to the starting pose.'),
}
# Ida the Fire Princess: nur eine Drehung (Saat 2) ihres Originalkopfes auf Idas umgefärbtem Körper; die Bewegungen baut tools/skins.py (`prinzbild`)
PRINZ_WER = 'chibi fire princess with a big head, straight black hair down to her shoulders, a round black topknot bun on top of her head tied with a brown and golden band, dark red robe with long dark red sleeves, black trousers, dark shoes'
# Sett (2.1.2027): Drehung aus dem alten Sheet des Spielgestalters (vorn, Seite, Rücken als Vorgabe), Saat 5, Bewegungen Saat 1. Er hat keine Beine, das muss in jeden Auftrag. Seine Kapuze sucht figuren.py mit `scheitel`. D nimmt Bilder aus S.
SETT_WER = 'chibi hooded necromancer with a big pointed black hood hat with a curled tip that hides the eyes, small bare hands, long black robe; he has no legs, the hem of his robe ends in short curling black tentacles he glides on'
SETT_POSE = {'s':'standing on the curled hem of his robe, facing the viewer, both small hands held together in front of his chest','sw':'standing on the curled hem of his robe, facing the viewer and a little to the left, hands in front of his chest','w':'standing on the curled hem of his robe, side view facing left, hands in front of his chest','nw':'standing on the curled hem of his robe, seen diagonally from behind, facing away to the upper left','n':'standing on the curled hem of his robe, seen exactly from behind, no face visible'}
SETT_REIN = ' Only the character moves: no legs or feet appear, no magic, no glow, no smoke, no flashes, no smears, no particles, no weapon, no skeleton. The hood stays on and never changes its shape. Hands keep their small normal size.'
SETT = {
 'lauf':(16,0,'He glides {v} smoothly, leaning forward a little, the tentacles at the hem of his robe wriggle and crawl along the ground like an octopus, the tip of his hood sways. A full crawling cycle that keeps going, moving on the spot.'),
 'w':(8,1,'He ducks a little, then raises one arm straight up high with an open hand, as if pulling something up out of the ground, holds this for a moment, then returns to the starting pose.'),
 'a':(12,1,'He bends down deep and presses both open hands to the ground in front of him, then rises powerfully and lifts both arms high above his head, holds this for a moment, then returns to the starting pose.'),
 's':(12,1,'He crosses both arms in front of his chest, then sweeps both arms wide open to the left and the right like a conductor in front of an orchestra, chin up, holds this for a moment, then returns to the starting pose.'),
 'treffer':(8,1,'He is hit: his body jerks back {k}, his arms fly up, the robe flutters. He stays like this for a moment, then returns to the starting pose.'),
 'schleudern':(12,1,'He is thrown backwards through the air {f}. He flies like this helplessly with a fluttering robe, lands, then quickly gets back up into the starting pose.'),
 'wackeln':(8,1,'He is stunned and dizzy: arms hanging, his whole body wobbles and sways helplessly from side to side, the hem of his robe staying in place.'),
 'ko':(12,0,'He is knocked out: he sinks down, falls over and ends lying flat on the ground on his back, arms spread, robe spread out, not moving.'),
 'sieg':(12,1,'He throws both arms high into the air and laughs triumphantly with his head thrown back, shaking, for a while, then lowers them and returns to the starting pose.'),
}
# Setts Skelette: je Haltung nur EINE Drehung aus den Sheets (`/generate-8-rotations-v3`), benutzt sind allein die Schrägen (quellen/sett/skelette-schraeg.png): Archer Saat 1, zielend 2, Bogen ohne Pfeil 2 (Text: „holding a tall
# brown wooden bow upright in front of him, no arrow“), mit Dolch 2, Knight 2, Knight ohne Waffe 1; dazu je ein Lauf aus 16 Bildern (sk_*, Saat 1). Alles andere sind die Originalbilder.
SKELETTE = {'sett':'chibi hooded necromancer, big pointed black hood hat with a curled tip that covers the eyes, small visible face, small bare hands held together in front of the chest, long black robe whose hem ends in curling black tentacles instead of legs',
 'archer':'chibi skeleton archer with a big white skull, glowing green eyes, iron kettle hat with a green feather, bare white ribs and bones, a brown wooden bow slung over the back, red gloves, brown boots',
 'knight':'chibi skeleton death knight in heavy black spiked plate armor, horned black helmet with glowing red eyes, a huge black greatsword with a green glowing core carried upright on the back'}
EFFEKTE = {
    'beben': 'One-shot ground effect seen from a low top-down camera, 10 frames, canvas about 144x96: a heavy slam cracks the stone ground. A flat elliptical shockwave ring of dust expands over the ground, dark jagged cracks spread from the center, small gray rock chunks hop up and fall, brown dust fades out at the end.',
    'aura': 'Looping energy aura around a standing man like an anime power-up, 8 frames, canvas about 64x80: tall pointed flame tongues of yellow, orange and red energy rise around an empty human-sized space in the middle and flicker upward, small pebbles and sparks float up, jagged energy arcs near the ground.',
    'kreuz': 'Looping ground marker seen from a low top-down camera, 8 frames, canvas about 32x24: a thick bright red painted X mark lying flat on the ground, squashed by perspective, with dark red outline and lighter red highlights, pulsing between red and orange-white as if about to explode, tiny sparks at the center.',
    'faustknall': 'One-shot punch hit, 5 frames, canvas about 40x40: a small comic hit spark, white and yellow spiky star with orange edge, a few flying dashes, gone at the end.',
}
EXPLOSION, EXPLOSION_GROSS, WIRBEL = 'The small flash explodes: it bursts instantly into a big round boiling fireball with a white hot center, thick yellow and orange billows and jagged dark red edges, sparks shoot out in all directions, then the fireball tears open into orange rings and dark gray smoke puffs that shrink and vanish completely until the picture is empty.', \
    'The flash explodes into a gigantic explosion that fills the whole picture: a wide flat dome of white, yellow and orange fire bursts outward from the center along the ground, swirling billows with jagged dark red edges, flying sparks and rocks, a fiery ring runs outward, then everything breaks up into dark smoke clouds that shrink and vanish completely until the picture is empty.', \
    'The golden swirl spins fast and expands outward, tearing into curved golden shreds of energy that fly apart, shrink and vanish completely until the picture is empty.'


def bewegen(ruf, b64, bild, ende, richtung, text, figur, pose, saat=1, bilder=8):
    """Auftrag für animate-pixminimax; Antwort unter /background-jobs/<id>, last_response.images (Bild 0 = Eingabe)."""
    d = {'first_frame': b64(bild), 'description': text, 'frame_count': bilder, 'no_background': True, 'seed': saat, 'view': 'low top-down', 'direction': richtung,
         'subject_description': figur, 'initial_pose': pose}
    if ende is not None:
        d['last_frame'] = b64(ende)
    return ruf('/animate-pixminimax', d)['background_job_id']


def uebertragen(auftrag, b64, vorlage, bilder, text, saat=1):
    """Aussehen von `vorlage` (64×64) auf höchstens 15 fertige Bilder derselben Blickrichtung übertragen; auftrag aus arcade/moe-wars/tools/pixellab.py, liefert die Bilder."""
    q = lambda im: {'image': b64(im), 'size': {'width': im.width, 'height': im.height}}
    return auftrag('/transfer-outfit-v2', {'reference_image': q(vorlage), 'frames': [q(i) for i in bilder], 'image_size': {'width': 64, 'height': 64}, 'seed': saat, 'no_background': True,
                                           'additional_instructions': 'Only change the look to the character in the reference image. Every pose, limb, outline, size, position and the head direction stay exactly the same. ' + text}, 900)
