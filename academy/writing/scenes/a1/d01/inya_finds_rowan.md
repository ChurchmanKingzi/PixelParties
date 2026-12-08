---
id: inya_finds_rowan
title: TODO
day: 1
time: "09:30"
block: 
strand: spine
duty: mandatory
covers: [inya_finds_rowan]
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

**Code-Szenen** (1, zusammen ~378 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_finds_rowan` — 33-lounge-a.js:2589 · ~378 Wörter

**Auslöser:**
- Ereignis `inya_finds_rowan` → `inya_finds_rowan`, Tag 1 09:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `lounge_seen` ← `lounge_first` (Tag 1) [wenn table_resolved]; `lounge_first` (Tag 1)
- `met_inya` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +15

**Entscheidungen des Spielers:**
- Auswahl
  - „"All right. Where would you like to play?"“
  - „"I will, but only if you want a real game, not just a test. Do you?"“
  - „"I'm sorry, but I don't want to be used as a stepping stone. Can I try talking to him first?"“
  - „"I can't. I haven't played anyone on a real table yet, and I'm not ready to start with an audience."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“)
- +met_inya
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — wenn !lounge_seen
- inya erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn !lounge_seen
- $ferry_talked += 1
- +inya_engaged
- +inya_accepted_rowan
- $aff_inya += 4
- +rowan_offered_real_game
- $aff_inya += 1
- inya erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“)
- $aff_inya += 2
- +told_inya_nerves
- +inya_waits_nerves

**Figuren (Anzahl Redezeilen):** inya (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `met_inya` → `lounge_first` (Tag 1), `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `table_challenge_gideon` (Tag 1), `inya_rematch` (Tag 1), `ferry_docks` (Tag 1), +8
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1)
- `inya_waits_nerves` → `lounge_first` (Tag 1), `meet_inya` (Tag 1)
<!-- GEN:END -->
