---
id: lounge_first
title: TODO
day: 1
time: "08:30"
block: 
strand: spine
duty: optional
covers: [lounge_first]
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

**Code-Szenen** (1, zusammen ~1466 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `lounge_first` — 33-lounge-a.js:2196 · ~1466 Wörter

**Auslöser:**
- aufgerufen von `ferry_prologue` in `ferry_prologue` (Tag 1)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `inya_waits_nerves` ← `inya_finds_rowan` (Tag 1)
- `met_gideon` ← `meet_gideon` (Tag 1); `table_rowan_vs_inya` (Tag 1); `table_challenge_gideon` (Tag 1); `sf_defend` (Tag 12) [Option „"Nobody asked you."“ › wenn !met_gideon]; +4
- `met_inya` ← `meet_gideon` (Tag 1) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; `meet_inya` (Tag 1) [Option „"Let me talk to him. Maybe I can make him listen to a reasona…]; +15
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1)
- `stepped_past_inya` ← `meet_inya` (Tag 1) [Option „"Step aside. I'll handle him."“]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_inya_vs_gideon` (Tag 1); +2
- `told_wildcard` ← `ferry_prologue` (Tag 1); `meet_nathan` (Tag 1) [Option „"Nathan. What do you think the R stands for?"“]; `meet_nathan` (Tag 1) [Option „"That's me, Nathan. Vance, R. Please don't announce it yet."“]; `meet_ashton` (Tag 1) [Option „"That's fair. Rowan. Apparently I'm easy to work out."“]; +1
- hat gehört `nathan:rowan_x_wildcard` ← (Motor/Hülle oder nie gesetzt)
- weiß `rowan_x_wildcard` („He got in as the Wildcard: the last seat of the year, admitted at the…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- „What do you do?“
  - „"Hold on. I'm not anybody's hurdle. If she wants a game with you, she's earned one by standing there for twenty minutes…“ (nur wenn (!defended_inya_publicly&&!stepped_past_inya))
  - „"Was I wrong to say it? I'd rather ask you than guess."“ (nur wenn (defended_inya_publicly&&!inya_asked_back))
  - „"At least tell me your name. I'd like to know who I stood up for."“ (nur wenn (defended_inya_publicly&&!met_inya))
  - „"All right. If she's willing, I'll play her. That's easy enough."“ (nur wenn !stepped_past_inya)
  - „"Gideon. I'll play you myself. She's waited long enough."“ (nur wenn (defended_inya_publicly&&!stepped_past_inya))
  - „"What is this really about? You don't care what color her collar is, do you?"“ (nur wenn !gideon_curious_aloud)
  - „Say nothing and stay by the stairs, watching how it goes.“ (nur wenn !lounge_silent)
  - „"Step aside. You're shaking. I'll handle him."“ (nur wenn (!defended_inya_publicly&&!stepped_past_inya))
  - „Leave them to it, and go back up the stairs.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +lounge_seen — wenn table_resolved
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“), gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“)
- Rowan und 8 Anwesende bezeugen gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody wo…“)
- Haltung inya→gideon -2 (Refused her a game for her gray collar in front of the salo…)
- Haltung tomi→gideon -1 (Turned a gray collar away from a public table)
- Haltung anni→gideon -1 (Declined a challenger on the color of her collar)
- 9 Anwesende bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“), rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“)
- Rowan und 4 Anwesende bezeugen nathan_1 („He says whatever he is thinking, at full volume, and is honestly surp…“)
- nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“)
- +nathan_lounge_learned
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
- +lounge_seen
- +gideon_rule_stated
- +rowan_singled_out
- +told_wildcard
- +ship_knows_wildcard
- +met_gideon
- Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“)
- $aff_gideon += 1
- +defended_inya_publicly
- $aff_inya += 2
- +inya_asked_back
- +met_inya
- Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“)
- +inya_engaged
- +inya_accepted_rowan
- +gideon_challenge_said
- +inya_yielded
- rowan, inya, tomi, anni bezeugen gideon_4 („He asks a great many questions about other students and remembers eve…“), gideon_x_watching_rowan („He has taken a particular interest in Rowan, the one name the office …“)
- +gideon_curious_aloud
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“)
- +lounge_silent
- $aff_inya += -3
- +stepped_past_inya
- +inya_shut_out

**Figuren (Anzahl Redezeilen):** gideon (18), inya (15), nathan (6), baylee (3), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `lounge_seen` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `inya_finds_rowan` (Tag 1), `inya_rolls` (Tag 1), `ferry_docks` (Tag 1), `ferry_arrival` (Tag 1)
- `nathan_lounge_learned` → `meet_nathan` (Tag 1)
- `rowan_singled_out` → `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `meet_noor` (Tag 1), `meet_livvie` (Tag 1), `inya_rolls` (Tag 1), `meet_anni` (Tag 1), +2
- `told_wildcard` → `meet_pippa` (Tag 1), `meet_ashton` (Tag 1), `meet_sunny` (Tag 1), `meet_livvie` (Tag 1), `meet_cas` (Tag 1)
- `ship_knows_wildcard` → `meet_nathan` (Tag 1), `meet_pippa` (Tag 1), `meet_mikoto` (Tag 1), `meet_tomi` (Tag 1), `meet_noor` (Tag 1), `meet_ashton` (Tag 1), +6
- `met_gideon` → `meet_gideon` (Tag 1), `table_rowan_vs_inya` (Tag 1), `table_challenge_gideon` (Tag 1), `ferry_docks` (Tag 1), `ferry_arrival` (Tag 1), `meet_eloise` (Tag 1), +3
- `met_inya` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `inya_finds_rowan` (Tag 1), `table_challenge_gideon` (Tag 1), `inya_rematch` (Tag 1), `ferry_docks` (Tag 1), +8
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1)
- `inya_yielded` → `meet_inya` (Tag 1)
- `gideon_curious_aloud` → `meet_gideon` (Tag 1)
- `stepped_past_inya` → `meet_inya` (Tag 1), `table_challenge_gideon` (Tag 1)
- `inya_shut_out` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `table_challenge_gideon` (Tag 1), Logik in 00-world.js
<!-- GEN:END -->
