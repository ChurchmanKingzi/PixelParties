# -*- coding: utf-8 -*-
"""ARENA (Arbeitstitel): Rohbilder mit PixelLab erzeugen. Zum Backen der Blätter NICHT nötig: Die ausgewählten Ergebnisse liegen in quellen/ (figuren.py, effekte.py).
Schlüssel und Aufruf wie in arcade/moe-wars/tools/pixellab.py (dort: ruf, b64, bild). Der Aufwand für Monia, Bartas und alle Effekte lag bei rund 540 Generierungen.

REZEPT für eine neue Figur:
1. Grundhaltung: Originalfigur (Idle oder PixelPartiesSprites) auf 64×64, Füße auf Zeile 46; /edit-image-pixen ändert nur die Pose (HALTUNG). Mehrere Saaten,
   die nehmen, deren Kopf- und Körpergröße dem Original gleicht. Beiwerk, das eine Drehung missversteht (Jetpack), vorher entfernen.
2. /generate-8-rotations-v3 mit Blick south, mehrere Saaten; je Ansicht die beste wählen, Farben auf die Originalpalette rasten. Gebraucht werden s, sw, w, nw, n.
3. Beiwerk je Ansicht wieder ansetzen. Was zur Laufzeit eigene Ebenen bekommt (Flammen), nur als leuchtende Marke malen: Das Modell führt sie durch alle Bilder mit.
4. /animate-pixminimax: first_frame UND last_frame = Grundhaltung (so passt jede Bewegung an jede), 8 bis 16 Bilder. Deutlich besser als animate-with-text-v3.
   Immer subject_description und initial_pose mitschicken, sonst dreht sich die Figur von hinten zum Betrachter; und REIN anhängen, sonst malt das Modell Blitze hinein.
   Schleifen (Lauf): 16 Bilder ohne last_frame, dann den Zyklus mit dem kleinsten Bildunterschied ausschneiden.
5. Effekte: /vfx (artist lite, 1 Generierung) für Projektile und Bodenzeichen; Explosionen mit animate-pixminimax aus einem kleinen selbst gemalten Blitz.
"""
HALTUNG = {
    'bartas': 'Change only his pose: he now stands in a fighting stance, arms uncrossed, both fists raised in front of his chest, elbows bent, legs slightly apart. Same face, beard, gray hair, bare muscular chest with one red diagonal scar, brown belt with yellow buckle, black trousers. Same size, same pixel art style with black outline.',
    'monia': 'Change only her arms and legs: both arms bent in a light boxing guard with small fists in front of her chest. She floats in the air, short legs in long black trousers hanging down close together, one knee slightly bent, black shoes pointing down. Head, hair and face stay exactly the same. Same short chibi size, black suit jacket, white tie, white belt, long black trousers. No backpack, no shadow.',
}
DREHUNG = {
    'bartas': 'chibi bald-shaven muscular man with short gray hair, gray beard, bare chest with one red diagonal scar, brown belt with yellow buckle, black trousers and black shoes, fighting stance with both fists raised',
    'monia': 'chibi cool girl, short dark blue hair with one small side ponytail held by a blue hair tie, bright blue eyes, black suit jacket with white tie and white belt, long black trousers, black shoes, floating in the air, both small fists raised in front of her chest, nothing on her back',
}
FIGUR = {
    'monia': 'chibi cool girl with short dark blue hair in a small side ponytail, completely black suit (black jacket front and back, black trousers), thin white belt, black jetpack with two side bars whose undersides glow orange',
    'bartas': 'chibi muscular man with short gray hair and gray beard, bare upper body, brown belt, black trousers',
}
POSE = {
    's': 'facing the viewer, fists raised in front of the chest',
    'sw': 'facing the viewer and a little to the left, fists raised',
    'w': 'side view facing left, fists raised',
    'nw': 'seen diagonally from behind, facing away to the upper left, fists raised',
    'n': 'seen exactly from behind, back of the head and back visible, no face visible, fists raised in front of the body',
}
REIN = ' Only the character moves: no flashes, no impact stars, no smears, no speed lines, no particles. Fists keep their small normal size.'
HINTEN = {
    'n': ' Seen strictly from behind in every frame: only the back of the head and the back are visible, never the face or the chest.',
    'nw': ' Seen diagonally from behind in every frame, still facing away to the upper left; the back of the jacket stays black.',
}
# {v} = Richtung des Schlags, {z}/{k}/{f} = Richtung des Rückstoßes, je Ansicht
VOR, SCHLAG, ZURUECK = {'s': 'toward the viewer', 'sw': 'diagonally toward the viewer and to the left', 'w': 'to the left', 'nw': 'diagonally away from the viewer and to the left', 'n': 'straight away from the viewer'}, \
    {'s': 'straight toward the viewer, slightly downward', 'sw': 'toward the lower left', 'w': 'horizontally to the left at chest height', 'nw': 'toward the upper left, away from the viewer', 'n': 'away from the viewer, so the arm reaches upward in the picture beside the head'}, \
    {'s': 'away from the viewer', 'sw': 'diagonally away from the viewer and to the right', 'w': 'to the right', 'nw': 'diagonally toward the viewer and to the right', 'n': 'toward the viewer'}
KOPF, WURF = {'s': 'away from the viewer', 'sw': 'to the right', 'w': 'to the right', 'nw': 'to the lower right, toward the viewer', 'n': 'toward the viewer'}, \
    {'s': 'away from the viewer: both feet come up toward the viewer and the head and back move away, body nearly horizontal', 'sw': 'to the upper right: head and back lead to the right, both feet point to the lower left, body nearly horizontal', 'w': 'to the right: head and back lead to the right, belly folded, both arms and both feet point to the left, body nearly horizontal', 'nw': 'to the lower right: back and bottom lead to the lower right, arms and feet trail to the upper left', 'n': 'toward the viewer: back and bottom come toward the viewer, arms and feet trail away'}
# Bewegung: (Bilder, endet in der Grundhaltung?, Text); „(2)“ = geschärfter Text der zweiten Runde, Saaten 2 und 3
MONIA = {
    'idle': (8, 1, 'She hovers calmly in place with her fists up: her body bobs softly up and down by one pixel, her legs sway a little, her ponytail swings, she breathes.'),
    'flug': (8, 0, 'She leans her upper body forward {v} and starts flying {v}, legs trailing behind her, arms held back at her sides, ponytail blown backwards. She ends in this leaned forward flying pose and holds it.'),
    'w': (8, 1, 'She throws one lightning fast straight punch {v} into the air, her arm fully extended with a small fist, leaning into it, holds it for a moment, then pulls the fist back into her guard.'),
    'a': (16, 1, 'First she curls up, pulling her knees and both fists in tight. Then she stretches up tall with both fists raised over her head. Then she slams straight down with both fists onto the ground below her, landing in a deep crouch on one knee with her fists on the ground. She holds the crouch, then rises back up into her hovering guard.'),
    's': (12, 1, 'She leans her whole body far forward {v} until she is almost horizontal, shoulder first, and dashes, legs stretched out behind her, holds that, then brakes and straightens up again into the same guard.'),
    'd': (8, 1, 'She winds up, twisting her body back, and swings one wide powerful hook punch {v} across in front of her with a full body twist, then returns to her guard.'),
    'treffer': (8, 1, 'She gets hit in the face: her head and upper body snap back hard {z}, eyes squeezed shut, arms thrown up, then she shakes it off and returns to her guard.'),
    'schleudern': (12, 1, 'She is knocked off balance by a strong blast and thrown backwards {z}: her body folds, arms and legs flail forward, she tumbles backwards in the air, then catches herself and returns to her guard.'),
    'wackeln': (8, 1, 'She is stunned and dizzy: eyes squeezed shut, arms hanging and flailing, her whole body wobbles and sways helplessly from side to side.'),
    'ko': (12, 0, 'She is defeated: her head drops back, her body goes limp, she falls down and ends lying flat on the ground on her back, arms spread, eyes closed, not moving.'),
    'w (2)': (8, 1, 'She throws one lightning fast straight punch {v}, one arm fully extended with a small fist, holds it, then pulls the fist back into her guard.'),
    'd (2)': (8, 1, 'She twists her body back to wind up, then swings a wide hook punch {v} with a full body twist, arm extended, then returns to her guard.'),
    'a (2)': (16, 1, 'First she curls up, pulling her knees and both fists in tight. Then she stretches up tall with both fists raised over her head. Then she slams straight down with both fists onto the ground below her, landing in a deep crouch on one knee with her fists on the ground. She holds the crouch, then rises back up into her hovering guard.'),
    's (2)': (12, 1, 'She leans forward and dashes {v} like a superhero, one shoulder first, body stretched out behind her, her head, torso and legs all stay visible, holds that, then brakes and straightens up again into the same guard.'),
    'flug (2)': (8, 0, 'She leans her head and chest forward {v} and flies {v}: her head moves lower in the picture, her body and legs float up behind her head, arms held back at both sides. Symmetrical, she does not turn sideways. She ends in this flying pose and holds it.'),
    'treffer (2)': (8, 1, 'She is hit: her head and shoulders jerk back {k}, her eyes are squeezed shut, her arms fly up, her knees pull up. She stays like this for a moment, then returns to her guard.'),
    'schleudern (2)': (12, 1, 'She is thrown backwards through the air {f}. She flies like this helplessly with eyes squeezed shut, then catches herself in the air and returns to her guard.'),
    'ko (2)': (12, 0, 'She is defeated: her head drops back, her body goes limp, she falls down and ends lying flat on the ground on her back, arms spread, eyes closed, not moving.'),
    'sieg': (12, 0, 'She relaxes, turns her head, winks with one eye and raises one hand to her temple in a casual two finger salute.'),
}
BARTAS = {
    'idle': (8, 1, 'He stands in his fighting stance and breathes: his chest and shoulders rise and fall slightly, his fists move a little. His feet do not move.'),
    'lauf': (16, 0, 'He runs {v} with fast heavy steps, leaning forward, arms pumping, legs alternating far apart. A full running cycle that keeps going, running on the spot.'),
    'w': (8, 1, 'He thrusts one arm straight out {v} with an open hand as if casting a spell at the ground in front of him, holds it for a moment, then returns to his fighting stance.'),
    'a': (16, 0, 'He plants his legs wide apart, pulls both clenched fists down to his hips, tenses all muscles and powers up with his head raised, screaming with an open mouth, his whole body trembling with energy. He keeps holding this powering up pose.'),
    's': (12, 1, 'He crosses both arms in front of his chest, leans forward a little, then rips both arms wide apart to his left and right with open hands, holds his arms spread wide for a moment, then returns to his fighting stance.'),
    'd': (8, 1, 'He steps forward and throws one heavy straight punch {v} with his arm fully extended, twisting his hips, holds it for a moment, then pulls back into the same fighting stance.'),
    'treffer': (8, 1, 'He gets hit in the face: his head and upper body snap back hard {z}, eyes squeezed shut, arms thrown up, then he shakes it off and returns to his fighting stance.'),
    'schleudern': (12, 1, 'He is hit by a strong blast and thrown backwards {z} off his feet: his body folds, arms and legs flail forward in the air, he lands on his back, then quickly gets back up into the same fighting stance.'),
    'wackeln': (8, 1, 'He is stunned and dizzy: eyes squeezed shut, arms hanging and flailing, his whole body wobbles and sways helplessly from side to side, feet staying in place.'),
    'ko': (12, 0, 'He is defeated: his knees give in, he collapses and falls, and ends lying flat on the ground on his back, arms spread, eyes closed, not moving.'),
    'w (2)': (8, 1, 'He thrusts one arm out {v} with an open hand, holds it for a moment, then returns to his fighting stance.'),
    'a (2)': (16, 0, 'He plants his legs wide apart, pulls both clenched fists down to his hips, tenses all muscles and powers up with his head raised, screaming with an open mouth, his whole body trembling with energy. He keeps holding this powering up pose.'),
    'd (2)': (8, 1, 'He steps forward and throws one heavy straight punch {v}, arm fully extended, holds it for a moment, then pulls back into the same fighting stance.'),
    'treffer (2)': (8, 1, 'He is hit: his head and shoulders jerk back {k}, his eyes are squeezed shut, his arms fly up, he leans back on one leg. He stays like this for a moment, then returns to his fighting stance.'),
    'schleudern (2)': (12, 1, 'He is thrown backwards through the air {f}. He flies like this helplessly, lands on his back, then quickly gets back up into the same fighting stance.'),
    'los': (8, 1, 'With a roar he rips both arms up and far apart, chest pushed out, legs wide, releasing all his energy, holds this for a moment, then returns to his fighting stance with raised fists.'),
    'sieg': (12, 0, 'He lowers his fists, straightens up proudly, pulls his legs together and folds both arms in front of his chest.'),
}
EFFEKTE = {
    'stern': 'Looping projectile, 8 frames, canvas about 48x48: a five-pointed star made of compressed air, spinning fast around its center. White core, pale cyan and sky blue facets, thin dark blue outline, with two small curved swirls of wind circling around it. Clearly readable star silhouette, very cool and energetic.',
    'sternknall': 'One-shot impact, 7 frames, canvas about 64x64: a compressed air star bursts: bright white five-pointed star flash, then a thin expanding pale cyan shock ring and five small star shards flying outward, gone at the end.',
    'beben': 'One-shot ground effect seen from a low top-down camera, 10 frames, canvas about 144x96: a heavy slam cracks the stone ground. A flat elliptical shockwave ring of dust expands over the ground, dark jagged cracks spread from the center, small gray rock chunks hop up and fall, brown dust fades out at the end.',
    'explosion': 'One-shot explosion seen from a low top-down camera, 10 frames, canvas about 80x80: a sharp white flash, a round boiling fireball in yellow, orange and deep red with dark edges, a few glowing sparks, then it breaks up into dark gray smoke puffs and is gone.',
    'explosiongross': 'One-shot huge explosion seen from a low top-down camera, 14 frames, canvas about 176x144: blinding white flash, then a giant swirling fireball in white, yellow, orange and dark red bursts outward from the center as a wide flat shock dome, an elliptical shock ring races over the ground, rocks and sparks fly out, ends in rolling dark smoke clouds that dissolve.',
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
