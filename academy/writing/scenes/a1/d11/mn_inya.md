---
id: mn_inya
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: optional
covers: [mn_p_inya, mn_dark_inya, mn_walk_inya]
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

**Code-Szenen** (3, zusammen ~587 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_inya` — 54-movie-night.js:235 · ~144 Wörter
- `mn_dark_inya` — 54-movie-night.js:628 · ~307 Wörter
- `mn_walk_inya` — 54-movie-night.js:871 · ~136 Wörter

**Auslöser:**
- Platz `student_lounge` (inya) → `mn_p_inya`
- aufgerufen von `mn_film` in `mn_film` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_popcorn` ← `mn_tomi` (Tag 11) [Option „Buy a bag of popcorn. (2 coins)“ › wenn !mn_popcorn && (s.coi…]

**Entscheidungen des Spielers:**
- `mn_p_inya` Auswahl [Option „Sit on the green sofa with Inya.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_inya` Auswahl
  - „Sit on the green sofa with Inya.“ (nur wenn !SEAT(s)) → $mn_seat = "inya"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"See you after."“ (nur wenn !!SEAT(s))
  - „Look around a bit first.“ (nur wenn !SEAT(s))
- `mn_p_inya` Auswahl
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „Stretch your legs a minute.“
- `mn_dark_inya` Auswahl [wenn !!mn_popcorn]
  - „"Go on."“ → Affection inya +1 (Shared the bag); Rowan erfährt inya_like_3 („Carrots, radishes, anything crunchy shared from a paper bag“), inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“)
  - „Hold the bag out without a word.“ → Affection inya +1 (Shared the bag); Rowan erfährt inya_like_3 („Carrots, radishes, anything crunchy shared from a paper bag“)
- `mn_dark_inya` Auswahl
  - „Say nothing. Stay where she can feel you're there.“
  - „"Want me to tell you when it's over?"“ → Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“)
  - „"Scared of a man with a hose?"“ → Affection inya -2 (Laughed at her in the dark); Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“), inya_x_dodges_swimming („She turns swimming down at once and changes the subject; she keeps to the shallows.“); inya er…

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_inya_seen (`mn_p_inya`)
- lernt inya kennen (Inya Bell) (`mn_p_inya`)
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“) (`mn_dark_inya`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) (`mn_dark_inya`)
- Affection inya +1 (Didn't make a thing of it) (`mn_dark_inya`)
- Rowan erfährt inya_5 („She is afraid of deep water and has never told the pool crowd why she stays in the shallo…“) (`mn_dark_inya`)
- Notiz inya: „Doesn't do deep water. 'That's the whole sentence.' Told you in the dark at movie night.“ (`mn_dark_inya`)
- Affection inya +2 (Didn't make a thing of it) (`mn_dark_inya`)
- +mn_inya_overboard (`mn_dark_inya`)

**Figuren (Anzahl Redezeilen):** inya (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
