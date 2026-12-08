---
id: bf_round
title: TODO
day: 5
time: "21:55"
block: 
strand: spine
duty: mandatory
covers: [bf_round]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~539 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_round` — 52-bonfire.js:417 · ~539 Wörter

**Auslöser:**
- Ereignis `bf_round` → `bf_round`, Tag 5 21:55–22:10
- aufgerufen von `bf_ghost` in `bf_ghost` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]
- `bf_embers_done` ← (Motor/Hülle oder nie gesetzt)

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
