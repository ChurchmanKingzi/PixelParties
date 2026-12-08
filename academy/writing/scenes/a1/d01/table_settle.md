---
id: table_settle
title: TODO
day: 1
time: "08:15"
block: 
strand: spine
duty: optional
covers: [table_settle]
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

**Code-Szenen** (1, zusammen ~455 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_settle` — 11-11-ferry-lounge.js:2593 · ~455 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1)
- aufgerufen von `ferry_noor` in `meet_noor` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_livvie` ← `meet_livvie` (Tag 1); `supper_call` (Tag 1); `ferry_arrival` (Tag 1); `pl_r2_opponents` (Tag 1); +3
- `noor_ruled` ← `meet_noor` (Tag 1) [Option „"What does 'winner stays' on that plate actually mean? Does h…]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_inya_vs_gideon` (Tag 1); +1

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt noor_habit („'To be precise —' before a correction“)
- Rowan erfährt noor_1 („She knows the Academy Charter's nine articles by heart and runs a Thursday-evening readin…“)
- Haltung gideon→noor -1 (She ruled against him in front of the whole lounge.)
- Rowan erfährt gideon_x_never_for_nothing („He does not play for nothing; a game needs a stake or an audience.“)
- Rowan erfährt gideon_habit („a silken 'How resourceful.'“)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt livvie_12 („She offers to referee or mediate other people's arguments, neutral and with a pen, for a …“)
- Rowan erfährt inya_deck („Plays Hop & Pop (bunnies).“), inya_like_1 („Being beaten honestly, and rematched immediately“)
- Haltung inya→gideon +1 (He finally played her and agreed to a rematch.)
- Haltung gideon→inya +1 (She waited him out for six turns at the table.)
- Haltung inya→noor +1 (Her ruling got Inya the game she had waited for.)
- +ferry_table_settled
- +table_resolved
- gideon, inya, noor bezeugen rowan_x_built_table („He built a makeshift second table in the ferry lounge so that Gideon …“)
- $aff_inya += 4
- $aff_gideon += 2
- $aff_noor += 3

**Figuren (Anzahl Redezeilen):** noor (4), gideon (3), livvie (2), inya (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_settled` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `table_payout` (Tag 1), `meet_ashton` (Tag 1), `ferry_docks` (Tag 1), +2
- `table_resolved` → `lounge_first` (Tag 1), `lounge_watch` (Tag 1), `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), +11
<!-- GEN:END -->
