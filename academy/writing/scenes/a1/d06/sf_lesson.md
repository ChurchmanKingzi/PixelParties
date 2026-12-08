---
id: sf_lesson
title: TODO
day: 6
time: "19:30"
block: 
strand: side
duty: optional
covers: [sf_lesson]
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

**Code-Szenen** (1, zusammen ~1252 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_lesson` — 43-sammy-fiona.js:212 · ~1252 Wörter

**Auslöser:**
- Platz `commons_beach` (fiona) → `sf_lesson`
- Platz `commons_beach` (sammy) → `sf_lesson`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `fiona_blackport` ← `meet_fiona` (Tag 1) [Option „"Fiona. Like the Princess of Blackport?"“ › wenn met_fiona &&…]
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1) [Option „Crouch and cup your hands round the lantern.“]
- $sf_stage ← `sf_shadow` (Tag 3); `sf_defend` (Tag 12); `sf_friends` (Tag 16)

**Entscheidungen des Spielers:**
- Auswahl
  - „"What for?"“
  - „Go up the steps without asking.“
- Auswahl
  - „"That's very frightening, Sammy."“
  - „"I lost track somewhere around 'and'."“ → Affection fiona +1 (Honest for his sake)
  - „Close your eyes and let your head drop slowly onto your chest.“
- Auswahl
  - „Cup your hands round his next match.“ → Affection sammy +1 (Held the match); +sf_lesson_matches
  - „Leave him to it.“
- Auswahl
  - „Say nothing about it.“ → Affection fiona +2 (Let the laugh go by); +sf_lesson_kind
  - „"Sammy. You made her laugh."“ → Affection sammy +1 (Gave me the credit)
  - „"Was that a laugh, Fiona?"“ → Notiz maisie: „Says Fiona laughs properly about once a week.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt fiona_3 („She has hung black lace over the bungalow window and keeps a candle on the sill.“)
- Rowan erfährt maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“)
- Rowan erfährt sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“)
- maisie erfährt von Rowan sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“)
- Notiz maisie: „Has read Sammy's notes on Fiona and thought they were lovely.“
- Rowan erfährt fiona_x_blackport_cards („She shares her name with the Fiona cards, the Princess of Blackport and the Empty Vessel,…“)
- Notiz sammy: „Keeps Fiona, the Princess of Blackport and the Empty Vessel in his binder, just to look a…“
- rowan, fiona bezeugen sammy_x_fiona_binder („He keeps the Fiona cards, the Princess of Blackport and the Empty Ves…“)
- fiona erfährt von Rowan sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
- Notiz sammy: „Prefers the real Fiona to the Empty Vessel: the card has somebody else's voice, and Fiona…“
- Haltung fiona→sammy +1 (Prefers her own voice to the card)
- Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“)
- sammy erfährt von Rowan rowan_x_fiona_candle („On the ferry he kept Fiona's candle alight for her in a high wind.“) — wenn fiona_ferry_candle
- Notiz fiona: „Says one lights a candle not to be seen lighting it, but because it is going to be dark.“
- rowan, sammy bezeugen fiona_x_candle_philosophy („She says one lights a candle not to be seen lighting it, but because …“)
- Notiz sammy: „Cannot bring himself to take the coat off outdoors, even when Fiona tells him to.“
- rowan, fiona bezeugen sammy_1 („He wears a long black coat over his uniform in all weathers and has n…“)
- Haltung sammy→fiona +1 (Called him Sammy for the first time)
- Notiz sammy: „Says that when he walks into a room it just carries on, as if nobody had come in.“
- rowan, fiona bezeugen sammy_8 („He wants, more than anything, to walk into a room and have people be …“)
- Notiz fiona: „Says that when she walks into a room it goes quiet and stays quiet, and nobody comes over.“
- rowan, sammy bezeugen fiona_x_room_stays_quiet („When she walks into a room it goes quiet and stays quiet, and nobody …“)
- Notiz fiona: „When she really laughs, her voice jumps a full octave, and she clears her throat as if it…“
- rowan, sammy bezeugen fiona_6 („When she laughs properly her voice goes up an octave, and she clears …“)
- +sf_lesson_glad
- Notiz fiona: „Gives Sammy lessons in being ominous on her porch, and pretends to find it a great nuisan…“
- Rowan erfährt fiona_x_teaches_sammy („She gives Sammy lessons in being ominous on her porch, and pretends to find it a great nu…“)
- Notiz sammy: „Takes lessons from Fiona: the pause, the candle, the coat, and, last of all, looking glad.“
- $sf_stage = 2

**Figuren (Anzahl Redezeilen):** fiona (32), sammy (18), maisie (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) → `meet_teobalt` (Tag 1)
- `sf_lesson_glad` → `ff_talks` (Tag 12)
- $sf_stage → `tod_night` (Tag 3), `sf_shadow` (Tag 3), `sf_defend` (Tag 12), `sf_friends` (Tag 16)
<!-- GEN:END -->
