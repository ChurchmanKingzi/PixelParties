---
id: georgie_game
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [georgie_game]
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

**Code-Szenen** (1, zusammen ~282 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `georgie_game` — 33a-pippa-georgie.js:368 · ~282 Wörter

**Auslöser:**
- aufgerufen von `ferry_georgie` in `meet_georgie` (Tag 1)
- aufgerufen von `ferry_pippa` in `meet_pippa` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `georgie_wants_game_now` ← `meet_georgie` (Tag 1) [Option „"I'd like that game now, if you would. Nothing riding on it."…]; `meet_pippa` (Tag 1) [Option „"Is Georgie up for that game yet?"“ › wenn !flag_georgie_play…]; `ferry_pippa_georgie` (Tag 1) [Option „"Would you like a game, Georgie? Nothing riding on it, just f…]
- `rowan_commons_seen` ← `meet_tomi` (Tag 1) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]; `meet_magnus` (Tag 1) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]; `placement_call` (Tag 1); `meet_livvie` (Tag 1) [Option „"You said you trade. Since when?"“ › wenn !chat_livvie_1 › Op…]; +2

**Entscheidungen des Spielers:**
- Auswahl
  - „Play her.“ → georgie erfährt von Rowan rowan_deck („Plays Gather That Storm!.“); georgie erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“); +rowan_commons_seen; +deck_remark_georgie; +flag_g…
  - „Tell her you would rather wait.“ → +georgie_game_later

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- −georgie_wants_game_now

**Figuren (Anzahl Redezeilen):** georgie (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rowan_commons_seen` → `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), `meet_livvie` (Tag 1), `meet_ashton` (Tag 1), `ferry_freddie` (Tag 1)
- `beat_georgie` → `meet_georgie` (Tag 1), `table_vouch` (Tag 1)
- `flag_georgie_played` → `meet_georgie` (Tag 1), `meet_pippa` (Tag 1)
- `georgie_game_later` → `meet_georgie` (Tag 1)
<!-- GEN:END -->
