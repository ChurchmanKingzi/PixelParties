---
id: isle_freddie
title: TODO
day: 1
time: "10:40"
block: 
strand: spine
duty: optional
covers: [isle_freddie]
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

**Code-Szenen** (1, zusammen ~649 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `isle_freddie` — 36-stern-b.js:1656 · ~649 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `freddie_held_jacket` ← `ferry_freddie` (Tag 1) [Option „"I'm Rowan. I can hold your jacket, if you want to lean out a…]
- `freddie_jumped` ← `ferry_arrival` (Tag 1)
- `freddie_swim_in` ← `ferry_freddie` (Tag 1) [Option „"I'm in. Slowly."“]
- `met_freddie` ← `supper_call` (Tag 1); `ferry_freddie` (Tag 1); `ferry_arrival` (Tag 1); `tf_notice` (Tag 2); +4
- `met_sunny` ← `meet_sunny` (Tag 1); `ferry_arrival` (Tag 1); `ff_talks` (Tag 12); Freetime sunny; +1

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold out your hand.“ → Affection freddie +2 (Held the crab)
  - „"What is it first?"“
  - „"Could you just show me? I'd hate to drop it."“ → Affection freddie -1 (Wouldn't hold the crab)
  - „"Is it alive?"“
- Auswahl
  - „"What does the crab do, as a card?"“ → Affection freddie +1 (Asked what the crab does)
  - „"Is the lifeguard on the beach bothering you?"“ (nur wenn met_sunny) → Rowan erfährt freddie_x_long_breath („She can float face down for about six minutes at a time, and stays under longer to keep S…“)
  - „"There's a girl on the beach with a towel who hasn't taken her eyes off you."“ (nur wenn !met_sunny) → Rowan erfährt freddie_x_long_breath („She can float face down for about six minutes at a time, and stays under longer to keep S…“)
- Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Freddie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the sea.“
- Auswahl [wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"]]
  - „Challenge Freddie to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the sea.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- freddie erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“)
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“), freddie_x_spectral_suite („She lives in Spectral Tower, in a suite of her own: the first room she has ever had to he…“), freddie_x_game_design („She studies Game Design and means to draw every creature in the sea as a card.“)
- lernt freddie kennen (Freddie Camara)
- Notiz freddie: „Game Design student. Means to draw every creature in the sea as a card.“
- Rowan erfährt freddie_x_hermit_crab („She has befriended a hermit crab who lives under Bungalow 4.“)
- Rowan erfährt freddie_x_spectral_suite („She lives in Spectral Tower, in a suite of her own: the first room she has ever had to he…“)
- Notiz freddie: „Lives in Spectral Tower but swims behind the Commons row, because the tower pool has corn…“
- Rowan erfährt freddie_x_reg_401 („After her jump, Captain Abel gave her a talking-to about Regulation 401.“) — wenn freddie_jumped
- Rowan erfährt freddie_x_swim_island („She means to swim round the whole island in her first week, and then round the other way.“) — wenn freddie_swim_in
- +isle_freddie_done

**Figuren (Anzahl Redezeilen):** freddie (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
