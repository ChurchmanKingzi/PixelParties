---
id: tf_coda
title: TODO
day: 12
time: "06:30"
block: 
strand: side
duty: optional
covers: [tf_coda]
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

**Code-Szenen** (1, zusammen ~967 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_coda` — 44-teobalt-freddie.js:554 · ~967 Wörter

**Auslöser:**
- Platz `commons_beach` (teobalt) → `tf_coda`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_freddie` ← `supper_call` (Tag 1); `ferry_freddie` (Tag 1); `ferry_arrival` (Tag 1); `isle_freddie` (Tag 1); +4
- `met_marit` ← `meet_marit` (Tag 1); `ferry_arrival` (Tag 1); `tod_night` (Tag 3); `or_lunch_tables` (Tag 2); +4
- `met_teobalt` ← `meet_teobalt` (Tag 1); `ferry_arrival` (Tag 1); `tf_notice` (Tag 2); `bf_figures` (Tag 5); +2
- `tf_together` ← `tf_choice` (Tag 7) [Option „"Ask her to teach you. Lanes and all. You time her, she times…]; `tf_choice` (Tag 7) [Option „"Wait here." Go round the fire to Freddie.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"Are you going to get in?"“
  - „"'Lanes'?"“
- Auswahl
  - „"You look happy, Teobalt."“ → Rowan erfährt teobalt_want („For things to work, and for the people in his care to be all right.“)
  - „Sit on the step and watch the buoy with him.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_clipboard („He carries a clipboard.“) — wenn TF(s) === 0 && !met_teobalt
- teobalt erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn !met_teobalt
- Notiz teobalt: „Lives in Rare Hall.“ — wenn !met_teobalt
- Rowan erfährt teobalt_x_dorm („He lives in Rare Hall.“) — wenn !met_teobalt
- lernt teobalt kennen (Teobalt Fullington)
- Haltung teobalt→freddie +2 (She counted his mornings and told him to get in)
- Notiz freddie: „Counted the nine mornings Teobalt sat on the beach timing her, and told him to get in.“
- Rowan erfährt freddie_x_teaching_teobalt („She is teaching Teobalt to swim in the sea, every morning at 06:40, in lanes she makes fr…“)
- Haltung freddie→teobalt +2 (He sat on the beach nine mornings timing her)
- Rowan erfährt teobalt_x_pool_lanes („He swims adequately in a pool with lanes, but not in the sea: it has no lanes.“), teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“)
- Notiz freddie: „Goes by Freddie; she does not care for Winifred.“ — wenn !met_freddie
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“) — wenn !met_freddie
- lernt freddie kennen (Freddie Camara)
- weiß von Beziehung teobalt–freddie
- +rel_teobalt_freddie
- Notiz teobalt: „Freddie has offered to teach him to swim in the sea. He has said yes, in gold.“
- Rowan erfährt teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- +tf_slow_way
- +tf_together
- Rowan erfährt marit_x_commentates_lessons („She comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons.“)
- Notiz marit: „Comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons.“ — wenn met_marit
- Notiz freddie: „Claims that the loudest animal in the sea is herself.“
- Rowan erfährt freddie_x_loudest_animal („She maintains that the loudest animal in the sea is herself.“)
- Notiz teobalt: „Keeps a numbered list of Freddie's sea facts under her swim times.“
- Rowan erfährt teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“)
- Notiz teobalt: „Freddie is teaching him to swim in the sea, every morning at 06:40. He times her swims.“
- $tf_stage = 5
- +tf_coda_done

**Figuren (Anzahl Redezeilen):** teobalt (11), freddie (5), marit (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tf_coda_done` → `tf_race` (Tag 14)
<!-- GEN:END -->
