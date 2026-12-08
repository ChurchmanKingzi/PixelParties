---
id: georgie_game
title: Fährspiel gegen Georgie
day: 1
time: 
block: Fähre
strand: character
duty: skippable
thread: pippa-georgie
covers: [georgie_game]
status: ok
---

# Fährspiel gegen Georgie

## Kurzfassung
Auf einem windgeschützten Stück Deck spielt Rowan ohne Einsatz gegen Georgie; mit den Karten in der Hand ist sie ruhig und sicher und liest sein Deck an den drei Heroes ab. Rowan gewinnt, wenn er ihre Eier-Strategie durchschaut, oder verliert gegen „In response, I hatch.“ Er kann das Spiel auch auf später verschieben.

## Festgelegt
- Aufruf aus `ferry_georgie` oder `ferry_pippa`, wenn Rowan um ein Spiel gebeten hat (`georgie_wants_game_now`); einmalig (`flag_georgie_played`). „Tell her you would rather wait“ → `georgie_game_later` („Later is fine“; Georgie erinnert auf der Insel daran).
- Georgie setzt Ember (den Plüschdrachen) beim Spielen an ihren Ellbogen, Blick aufs Brett. „Shuffle, please. Thoroughly. Then we begin.“ Rowans neue Karten kleben und klumpen.
- Rowans Deck (Kanon): Heroes Nicolas, Tarleinn, Semi; „Gold, Potions, Spells“; laut Georgie „a very sharp list … nothing in it that's only there to be pretty“. Alle Karten Commons – „Frames don't count.“ Georgie kennt Rowans Deck und weiß, dass es ein Preisdeck aus Commons ist (`rowan_deck`, `rowan_x_prize_deck`, `rowan_commons_seen`).
- Rowan gewinnt (`beat_georgie`, Georgie +4): Er griff nicht in Zug 3 an, bemerkte in Zug 4, dass sie nichts hatte. Zählt als Sieg über einen Spectral (öffnet die starke Option in `table_vouch`).
- Rowan verliert (Georgie +3): „In response, I hatch.“ – „Sorry. For winning. I always say it. I can't stop.“ (`georgie_habit`).
- Danach `post_georgie` (siehe `meet_georgie`).

## Ton
Konzentriert und still; Georgie wechselt von zaghaft zu klar und bestimmt, Rowans Nervosität zeigt sich an den Karten. Kurzer, warmer Ausklang.

## Offene Fäden
- Bei Verschieben: Georgie wartet auf „later“ (`georgie_game_later`, aufgegriffen in `ferry_georgie`, `isle_georgie`, `chal_georgie`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~282 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `georgie_game` — 33a-pippa-georgie.js:368 · ~282 Wörter

**Auslöser:**
- aufgerufen von `ferry_georgie` in `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
- aufgerufen von `ferry_pippa` in `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `georgie_wants_game_now` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [Option „"I'd like that game now, if you would. Nothing riding on it."…]; `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“) [Option „"Is Georgie up for that game yet?"“ › wenn !flag_georgie_play…]; `ferry_pippa_georgie` (Tag 1, „Pippa und Georgie auf der Taurolle“) [Option „"Would you like a game, Georgie? Nothing riding on it, just f…]
- `rowan_commons_seen` ← `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]; `meet_magnus` (Tag 1, „Magnus, Nummer sechs“) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]; `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [Option „"You said you trade. Since when?"“ › wenn !chat_livvie_1 › Op…]; +2

**Entscheidungen des Spielers:**
- Auswahl
  - „Play her.“ → georgie erfährt von Rowan rowan_deck („Plays Gather That Storm!.“); georgie erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“); +rowan_commons_seen; +deck_remark_georgie; +flag_g…
  - „Tell her you would rather wait.“ → +georgie_game_later

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- −georgie_wants_game_now

**Figuren (Anzahl Redezeilen):** georgie (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rowan_commons_seen` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `beat_georgie` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `table_vouch` (Tag 1, „Rowan bürgt für Inya“)
- `flag_georgie_played` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“), `meet_pippa` (Tag 1, „Pippa – Filmrollen, große Schwester, Springbrunnen“)
- `georgie_game_later` → `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“)
<!-- GEN:END -->
