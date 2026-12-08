---
id: mn_bex
title: TODO
day: 11
time: "19:00"
block: 
strand: spine
duty: optional
covers: [mn_p_bex, mn_dark_bex, mn_walk_bex]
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

**Code-Szenen** (3, zusammen ~610 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `mn_p_bex` — 54-movie-night.js:325 · ~108 Wörter
- `mn_dark_bex` — 54-movie-night.js:785 · ~365 Wörter
- `mn_walk_bex` — 54-movie-night.js:914 · ~137 Wörter

**Auslöser:**
- Platz `student_lounge` (bex) → `mn_p_bex`
- aufgerufen von `mn_film` in `mn_film` (Tag 11)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `bex_like_10` („Fate/Zero, her favorite anime of all time (she will defend Kiritsugu …“) ← Freetime bex

**Entscheidungen des Spielers:**
- `mn_p_bex` Auswahl [Option „Sit at the projector table with Bex.“ › wenn !SEAT(s)]
  - „Settle in and wait for the lights.“
  - „Stretch your legs till the lights go down.“
- `mn_p_bex` Auswahl
  - „Sit at the projector table with Bex.“ (nur wenn !SEAT(s)) → $mn_seat = "bex"
  - „Settle in and wait for the lights.“ (nur wenn !!SEAT(s))
  - „"Later."“
- `mn_dark_bex` Auswahl [Option „"And you? What's your story?"“]
  - „"Nice dodge. Try again."“ → Rowan erfährt bex_x_likes_cinema_dark („She likes the dark of a cinema: everybody is looking the same way, and nobody is looking …“), bex_8 („She has never broadcast a single thing about herself.“); Affection bex +1 (Didn't let her dodge); +mn_bex_story; Rowa…
  - „Let her have the dodge.“
- `mn_dark_bex` Auswahl
  - „"And you? What's your story?"“
  - „Trade lines about the film, fast.“ → Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“); Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_l…
  - „"Is any of this going on the stream?"“ → Affection bex -1 (Treated her like a gossip); Rowan erfährt bex_dislike_2 („Being called a gossip“); +mn_bex_gossip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +mn_bex_seen (`mn_p_bex`)
- lernt bex kennen (Bex Calloway) (`mn_p_bex`)
- Rowan erfährt bex_x_projector („She runs the old projector at movie night herself and can rethread a jammed reel in the d…“) (`mn_p_bex`)
- Rowan erfährt bex_6 („She will hold a story back if you trade her a better one, and she keeps those bargains.“) — wenn !!mn_bex_story (`mn_walk_bex`)
- Rowan erfährt bex_x_anime_refs („She makes anime references all the time, some famous and some very obscure, and does not …“), bex_x_chat_gets_it („Her stream regulars catch every reference she makes, so she takes it for granted that som…“) — wenn !mn_bex_gossip (`mn_walk_bex`)

**Figuren (Anzahl Redezeilen):** bex (18), eberhart (0), mikoto (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
