---
id: placement_call
title: TODO
day: 1
time: "13:30"
block: 
strand: spine
duty: mandatory
covers: [placement_call, placement_duel]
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

**Code-Szenen** (2, zusammen ~1930 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_call` — 14-14-day1-commons.js:645 · ~325 Wörter
- `placement_duel` — 14-14-day1-commons.js:692 · ~1605 Wörter

**Auslöser:**
- Ereignis `placement_call` → `placement_call`, Tag 1 13:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_tomi` ← `meet_tomi` (Tag 1); `supper_call` (Tag 1); `ferry_arrival` (Tag 1); `pl_r1_opponents` (Tag 1); +4
- `placement_done` ← `pl_final` (Tag 1)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- `met_rana` ← `meet_rana` (Tag 1) [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“]; `meet_rana` (Tag 1) [Option „"Why are you sitting all the way out here by yourself?"“ › Op…]; `meet_rana` (Tag 1); `supper_call` (Tag 1); +2
- $pl_end1 ← (Motor/Hülle oder nie gesetzt)
- $placement_r2 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `placement_duel` Auswahl
  - „Hide them under the table and breathe.“
  - „"My hands shake. It will pass once the first card goes down."“
  - „Look only at the cards.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) (`placement_call`)
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“) (`placement_duel`)
- Rowan erfährt hana_x_rules_judging („She teaches Rules and Judging and judged the first-year placements at the feature table.“) (`placement_duel`)
- Rowan erfährt hana_like_1 („Correct terminology and clean play“), hana_1 („She is the youngest instructor at the Academy and by far the strictest about procedure.“) (`placement_duel`)
- Rowan erfährt rana_1 („She is the only student of last year's intake who was held back.“) (`placement_duel`)
- Haltung rana→hana -1 (Announced her as a repeating year in front of the benches) (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn !met_rana (`placement_duel`)
- Rowan erfährt santangel_3 („He wears his finalist's ring and turns it when a student makes the mistake he made.“) (`placement_duel`)
- rox erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`placement_duel`)
- +nerve_hid (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`placement_duel`)
- +nerve_admitted (`placement_duel`)
- $aff_hana += 2 (`placement_duel`)
- $aff_rox += 2 (`placement_duel`)
- +nerve_cards (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“), rowan_deck („Plays Gather That Storm!.“) (`placement_duel`)
- +rowan_commons_seen (`placement_duel`)
- +deck_remark_hana (`placement_duel`)
- +hana_checked_print (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“), rana_deck („Plays Debug Mode (Cybugs).“) — Sieg (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_beat_rana („He beat Rana Marika in the first round of the placements.“) — Sieg (`placement_duel`)
- +placement_rana_won — Sieg (`placement_duel`)
- Affection rana +2 (Respected the game) — Sieg (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“), rana_deck („Plays Debug Mode (Cybugs).“) — Niederlage (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_lost_to_rana („He lost to Rana Marika in the first round of the placements.“) — Niederlage (`placement_duel`)
- Affection rana +1 (Won without gloating) — Niederlage (`placement_duel`)
- hana, zeynep, santangel, rana bezeugen rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“) (`placement_duel`)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) (`placement_duel`)
- Rowan erfährt zeynep_like_2 („People who sign on the correct line“) — wenn s.duels["placement_rana"] === "won" (`placement_duel`)
- lernt zeynep kennen (Zeynep) (`placement_duel`)
- lernt rana kennen (Rana Marika) (`placement_duel`)
- lernt hana kennen (Ms. Kirishima) (`placement_duel`)
- lernt rox kennen (Coach Delgado) (`placement_duel`)

**Figuren (Anzahl Redezeilen):** hana (37), rana (7), tomi (6), zeynep (5), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nerve_admitted` → `meet_anni` (Tag 1)
- `rowan_commons_seen` → `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), `meet_livvie` (Tag 1), `meet_ashton` (Tag 1), `ferry_freddie` (Tag 1), `georgie_game` (Tag 1)
<!-- GEN:END -->
