---
id: table_inya_vs_gideon
title: TODO
day: 1
time: "09:00"
block: 
strand: spine
duty: optional
covers: [table_inya_vs_gideon]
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

**Code-Szenen** (1, zusammen ~419 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_inya_vs_gideon` — 33-lounge-a.js:2070 · ~419 Wörter

**Auslöser:**
- aufgerufen von `table_rowan_vs_inya` in `table_rowan_vs_inya` (Tag 1)
- aufgerufen von `table_vouch` in `table_vouch` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_gideon` ← `meet_gideon` (Tag 1)
- `inya_has_tip` ← `meet_inya` (Tag 1) [Option „"He never attacks first. If you ever get your game, make him …]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1) [Niederlage]
- `saw_counter` ← `lounge_watch` (Tag 1); `lounge_binder` (Tag 1); `meet_tomi` (Tag 1) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1) [Option „"You said you lost at the lounge table. What happened down th…]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_settle` (Tag 1); +1

**Entscheidungen des Spielers:**
- Auswahl
  - „Tell her how Gideon plays.“ (nur wenn (saw_counter||inya_has_tip))
  - „"Take your time, Inya. Don't hurry him, and don't hurry yourself."“
  - „Wish her luck and step back.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- inya erfährt von Rowan gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“)
- +inya_has_tip
- $aff_inya += 3
- +told_inya_patience
- $aff_inya += 1
- gideon erfährt von Rowan rowan_x_tipped_inya („He told Inya how to beat Gideon at the ferry table: make him attack first.“)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“)
- +ferry_inya_won
- Rowan und 10 Anwesende bezeugen inya_x_ferry_gideon („How her game against Gideon at the ferry lounge table went, and who c…“)
- Haltung gideon→inya +1 (Out-waited him at his own table)
- $aff_inya += 5
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“)
- +ferry_inya_lost
- Rowan und 9 Anwesende bezeugen inya_x_ferry_gideon („How her game against Gideon at the ferry lounge table went, and who c…“)
- Haltung inya→gideon -1 (Beat her at his table and sent her up the hill with his cas…)
- +table_resolved

**Figuren (Anzahl Redezeilen):** inya (6), gideon (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_has_tip` → `meet_inya` (Tag 1)
- `told_inya_patience` → `ferry_docks` (Tag 1)
- `ferry_inya_won` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `table_payout` (Tag 1), `meet_ashton` (Tag 1), `ferry_docks` (Tag 1), +3
- `ferry_inya_lost` → `meet_gideon` (Tag 1), `meet_tomi` (Tag 1), `table_default` (Tag 1), `table_payout` (Tag 1), `ferry_docks` (Tag 1), `meet_inya` (Tag 1), +3
- `table_resolved` → `lounge_first` (Tag 1), `lounge_watch` (Tag 1), `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), +11
<!-- GEN:END -->
