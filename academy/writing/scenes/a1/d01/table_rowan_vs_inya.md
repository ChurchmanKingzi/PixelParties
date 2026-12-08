---
id: table_rowan_vs_inya
title: TODO
day: 1
time: "09:00"
block: 
strand: spine
duty: optional
covers: [table_rowan_vs_inya]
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

**Code-Szenen** (1, zusammen ~499 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_rowan_vs_inya` — 33-lounge-a.js:1780 · ~499 Wörter

**Auslöser:**
- aufgerufen von `lounge_first` in `lounge_first` (Tag 1)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1)
- aufgerufen von `inya_finds_rowan` in `inya_finds_rowan` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gideon` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1); `table_challenge_gideon` (Tag 1); `sf_defend` (Tag 12) [Option „"Nobody asked you."“ › wenn !met_gideon]; +4
- `table_resolved` ← `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_inya_vs_gideon` (Tag 1); `table_settle` (Tag 1); +1

**Entscheidungen des Spielers:**
- Auswahl
  - „"I am. It happens when people are watching. It'll settle once the first card goes down."“
  - „"Yes. But I'm going to play you as hard as I can. You've earned that."“
  - „Say nothing and shuffle.“
- „What do you do?“ [Sieg]
  - „"Then play me, Gideon. You wanted to see the Wildcard. Here he is."“
  - „Turn to Inya and tell her that she played a good game and that he is wrong.“
  - „Say nothing and let the room drift apart.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +inya_engaged
- lernt gideon kennen (Gideon Pryce)
- inya, gideon bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“)
- +told_inya_nerves
- $aff_inya += 2
- +gideon_scouts_rowan
- gideon, inya, tomi, magnus bezeugen rowan_deck („Plays Gather That Storm!.“)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — Sieg
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — Sieg
- Haltung inya→gideon -2 (Kept the table closed to her after her loss, in front of th…) — Sieg
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Sieg
- +rowan_beat_inya — Sieg
- $aff_inya += -1 — Sieg
- +rowan_inya_time_done — Sieg
- +gideon_challenge_said — Sieg
- Rowan erfährt inya_x_dont_be_nice („After a loss she forbids anyone to be nice about it: "I'll cry, and I don't have time."“) — Sieg
- $aff_inya += 4 — Sieg
- +ferry_table_denied — Sieg
- +table_resolved — Sieg
- +inya_qualified — Niederlage
- +rowan_lost_to_inya — Niederlage
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Niederlage
- $aff_inya += 3 — Niederlage

**Figuren (Anzahl Redezeilen):** inya (11), gideon (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_engaged` → Logik in 00-world.js
- `rowan_beat_inya` → `meet_tomi` (Tag 1), `meet_inya` (Tag 1), `tod_night` (Tag 3), `rl_teammates` (Tag 2)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1)
- `ferry_table_denied` → `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `table_payout` (Tag 1), `meet_ashton` (Tag 1), `ferry_docks` (Tag 1)
- `table_resolved` → `lounge_first` (Tag 1), `lounge_watch` (Tag 1), `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), +11
- `rowan_lost_to_inya` → `meet_tomi` (Tag 1), `table_inya_vs_gideon` (Tag 1), `meet_inya` (Tag 1), `rl_teammates` (Tag 2)
<!-- GEN:END -->
