---
id: bf_round
title: Die Muschel geht noch einmal herum
day: 5
time: "21:55"
block: Bonfire Mixer
strand: spine
duty: skippable
thread: bonfire
covers: [bf_round]
status: ok
---

# Die Muschel geht noch einmal herum

## Kurzfassung
Nach der Geistergeschichte wandert die Muschel schneller durch die Dunkelheit: Livvie, Rana, Jessica, Ashton, Freddie, Trixie. Dann kommt sie zu Rowan, und er erzählt eine wahre Sache, gibt sie weiter, lügt oder erzählt Nathans Geschichte statt seiner eigenen.

## Festgelegt
- Ereignis an der Bonfire Pit, Tag 5, 21:55–22:10 (oder direkt nach `bf_ghost`); setzt `bf_round_done`, `bf_attended`; danach `bf_embers`.
- Livvie: Ihr Bruder Danny ist neun und verkauft seine Zeichnungen für eine Münze, „He sold out our whole street.“ Rana hält die Muschel eine Sekunde und gibt sie wortlos weiter. Jessica nach fast einer Minute: „I like being asked.“ Ashton: „I've never once been the one who was left.“ – alle lachen, weil es wie ein Witz klingt; Rowan lacht nicht (Ashton +1, sein Lächeln verrutscht kurz) oder lacht mit. Freddie erzählt wieder die Oktopus-Geschichte, Trixie von Florence.
- Rowans Muschel (Fakt `rowan_x_shell_story` je nach Flag):
  - `bf_shell_light`: Tante Dee lässt unten im Waschsalon das Licht an, bis er heimkommt; Fiona wird ganz still; Odalys: „Now we know who to write to.“ (+2)
  - `bf_shell_phone`: Er hat das Spiel auf einem Handy mit Sprung zwischen den Faltschichten gelernt, Top Ten online, nie an einem echten Tisch vor Leuten gespielt; Inya +1, Rana hört auf, ihr Deck zu drehen.
  - `bf_shell_pass`: wie Rana weitergeben; Odalys: „Also an answer.“ Rana +1.
  - `bf_shell_lie`: Trockner, der einen Hochzeitsanzug frisst und gebügelt zurückgibt; Hedda: „That is NOT TRUE.“ Odalys nimmt die Muschel: Lügen gehören an den Kartentisch (−2, Hedda −1).
  - `bf_shell_nathan`: Nathans vier verlorene Socken auf der Fähre; Baylee: „Not yours to tell.“ (Nathan −1, Baylee −1).

## Ton
Leise, intim, mit kleinen Stichen unter Lachern. Die Muschel als Prüfung, was Rowan von sich zeigt.

## Offene Fäden
- Ashtons Satz („never the one who was left“) bleibt unerklärt.
- Livvies Bruder Danny.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~559 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_round` — 52-bonfire.js:450 · ~559 Wörter

**Auslöser:**
- Ereignis `bf_round` → `bf_round`, Tag 5 21:55–22:10
- aufgerufen von `bf_ghost` in `bf_ghost` (Tag 5, „Fionas Geistergeschichte“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5, „Das Singen durch die Bretterwand“) [Option „Go down after all.“]
- `bf_embers_done` ← (Motor/Hülle oder nie gesetzt)
- `tod_laundromat_light` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"My aunt leaves the laundromat light on when I'm out. Same th…]

**Entscheidungen des Spielers:**
- Auswahl
  - „Don't laugh.“ → Affection ashton +1 (Didn't laugh at the shell)
  - „Laugh with everybody.“
- Auswahl
  - „Tell them about the light in the laundromat.“ → Rowan und 31 Anwesende bezeugen rowan_x_laundromat_light („His aunt leaves the laundromat light on when he is out.“), rowan_x_aunt_dee („He was raised by his Aunt Dee above her laundromat.“); +bf_shell_light; Affection odalys +2 (Told the shell about his aunt…
  - „Tell them you learned the game on a cracked phone.“ → Rowan und 31 Anwesende bezeugen rowan_2 („Learned the game on a cracked phone between folding shifts.“), rowan_3 („Top ten on the online ladder, and has never once played on a physical…“); +bf_shell_phone; Haltung rana→rowan +1 (Said it out loud); Affection i…
  - „Pass it on, the way Rana did.“ → +bf_shell_pass; Affection rana +1 (Passed the shell, like me)
  - „Tell them a tall story, and swear it's true.“ → Rowan und 31 Anwesende bezeugen rowan_x_shell_lie („At the Bonfire Mixer he told the talking shell a tall story and swore…“); +bf_shell_lie; Affection odalys -2 (Lied to the shell); Affection hedda -1 (Lied to the shell); Rowan erfährt odalys_dislike_4 („Lyin…
  - „Tell them about Nathan's socks instead.“ → Rowan und 31 Anwesende bezeugen nathan_x_loses_socks („He loses socks constantly: four on the crossing alone.“); +bf_shell_nathan; Affection nathan -1 (Told everyone about my socks); Affection baylee -1 (Told Nathan's thing instead of his own)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan und 31 Anwesende bezeugen livvie_x_shell_story („At the Bonfire Mixer she told the shell story of her little brother p…“), livvie_6 („She has a little brother, Danny, who is nine and sends her drawings o…“)
- Rowan und 31 Anwesende bezeugen rana_x_passed_shell („At the Bonfire Mixer she passed the talking shell without telling a s…“)
- Rowan und 31 Anwesende bezeugen jessica_x_held_shell („At the Bonfire Mixer she held the talking shell for nearly a minute a…“)
- Rowan und 31 Anwesende bezeugen ashton_x_shell_truth („At the Bonfire Mixer he held the shell and said he has never once bee…“)
- Rowan und 31 Anwesende bezeugen rowan_x_shell_story („The talking shell came to him at the Bonfire Mixer.“)

**Figuren (Anzahl Redezeilen):** odalys (4), ashton (1), baylee (1), hedda (1), jessica (1), livvie (1), inya (0), nathan (0), rana (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `bf_shell_light` → Logik in 52-bonfire.js
- `bf_shell_phone` → Logik in 52-bonfire.js
- `bf_shell_pass` → Logik in 52-bonfire.js
- `bf_shell_lie` → Logik in 52-bonfire.js
- `bf_shell_nathan` → Logik in 52-bonfire.js
<!-- GEN:END -->
