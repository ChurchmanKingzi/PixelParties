---
id: mn_inya
title: Neben Inya im Kino
day: 11
time: "19:30"
block: Movie Night
strand: character
duty: branch
thread: movie-night
covers: [mn_p_inya, mn_dark_inya, mn_walk_inya]
status: ok
---

# Neben Inya im Kino

## Kurzfassung
Inya sitzt mit der Deckbox auf dem grünen Sofa, weil Livvie ihr Ranked am Donnerstag verbietet, bis sie einen ganzen Film gesehen hat. Im Dunkeln teilt sie vielleicht Rowans Popcorn; als der Schiffsjunge über Bord geht, krallt sie sich an die Deckbox. Rowan bleibt still da, bietet an, Bescheid zu sagen, oder neckt sie — bei hoher Zuneigung gesteht sie: „I don't do deep water.“

## Festgelegt
- Gespräch `mn_p_inya` (ab 19:30): „I haven't saved anything for anybody, before you ask.“ Unbekannt: „Inya. Bungalow three.“ (`met_inya`, Inya Bell). Livvie hat ihr Ranked am Donnerstag verboten, „until I've watched one whole film“. Sitz bei ihr: „Fine.“ — sie rückt die Deckbox einen halben Zoll; „Don't ask me if I'm comfortable.“
- Popcorn (nur mit `mn_popcorn` aus `mn_tomi`): „Can I?“ — Rowan teilt → Inya +1, `inya_like_3` (bei „Go on.“ auch `inya_x_be_asked`).
- Der Schiffsjunge geht im Sturm über Bord (Sturm = Mann mit Schlauch); Inya hört auf zu kauen, beide Hände um die Deckbox (`inya_x_grips_deckbox`). Still bleiben („Is he out yet?“) oder fragen („...Yes.“, `inya_x_be_asked`) → Rowan meldet „He's out. He's on the deck. He's fine.“, `inya_habit`; bei Aff ≥ 5: „I don't do deep water. That's the whole sentence. … If you put it on a list, I'll know.“ (`inya_5`, Notiz, +2, `mn_inya_overboard`), sonst +1.
- Necken („Scared of a man with a hose?“) → „Rude.“ Inya −2, `inya_habit`, `inya_x_dodges_swimming`, Inya weiß `rowan_x_teased_inya_water`, `mn_inya_teased`; sie schweigt den ganzen Heimweg und geht ohne Gute Nacht in Bungalow 3.
- Heimweg bis zu den Commons: „Livvie can't say anything now. … The sword fights were a disgrace.“ Mit `mn_inya_overboard`: „What I said in there. It stays in there.“ — Rowan verspricht es. Ohne Necken: „Ranked tomorrow. You're within twenty. Don't be nice about it.“

## Ton
Spröde, knapp, sehr leise Verletzlichkeit; Inya trägt die Szene mit Ein-Wort-Sätzen, das Wichtige passiert im Nicht-Hinsehen.

## Offene Fäden
- Inyas Angst vor tiefem Wasser (Rowan hat Schweigen versprochen, wenn `mn_inya_overboard`); Bezug zum Nachtschwimmen am Tag 12 (Inya ist nicht auf der Gästeliste der Cove).
- Ranked-Herausforderung „within twenty“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~587 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_inya` — 54-movie-night.js:235 · ~144 Wörter
- `mn_dark_inya` — 54-movie-night.js:628 · ~307 Wörter
- `mn_walk_inya` — 54-movie-night.js:871 · ~136 Wörter

**Auslöser:**
- Platz `student_lounge` (inya) → `mn_p_inya`
- aufgerufen von `mn_film` in `mn_film` (Tag 11, „Der Piratenfilm“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `mn_popcorn` ← `mn_tomi` (Tag 11, „Neben Tomi im Kino“) [Option „Buy a bag of popcorn. (2 coins)“ › wenn !mn_popcorn && (s.coi…]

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
