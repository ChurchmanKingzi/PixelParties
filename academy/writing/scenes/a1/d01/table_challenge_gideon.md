---
id: table_challenge_gideon
title: TODO
day: 1
time: "09:00"
block: 
strand: spine
duty: optional
covers: [table_challenge_gideon]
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

**Code-Szenen** (1, zusammen ~888 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_challenge_gideon` — 33-lounge-a.js:1935 · ~888 Wörter

**Auslöser:**
- aufgerufen von `lounge_first` in `lounge_first` (Tag 1)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1)
- aufgerufen von `table_rowan_vs_inya` in `table_rowan_vs_inya` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `deck_known_gideon` ← `meet_gideon` (Tag 1)
- `gideon_challenge_said` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1) [Option „"I'll play you myself, instead."“ › wenn !table_resolved]; `table_rowan_vs_inya` (Tag 1) [Sieg]
- `inya_forgave` ← `meet_inya` (Tag 1) [Option „"I was out of line. You didn't ask me to speak for you, and I…]
- `inya_shut_out` ← `lounge_first` (Tag 1); `meet_inya` (Tag 1) [Option „"Step aside. I'll handle him."“]
- `met_gideon` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1); `table_rowan_vs_inya` (Tag 1); `sf_defend` (Tag 12) [Option „"Nobody asked you."“ › wenn !met_gideon]; +4
- `met_inya` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +16
- `met_magnus` ← `meet_magnus` (Tag 1); Freetime magnus; `rl_teammates` (Tag 2) [wenn FIRST("magnus")(s) && !MT(s, "magnus")]
- `met_tomi` ← `meet_tomi` (Tag 1); `supper_call` (Tag 1); `ferry_arrival` (Tag 1); `pl_r1_opponents` (Tag 1); +4
- `saw_counter` ← `lounge_watch` (Tag 1); `lounge_binder` (Tag 1); `meet_tomi` (Tag 1) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1) [Option „"You said you lost at the lounge table. What happened down th…]
- `stepped_past_inya` ← `lounge_first` (Tag 1); `meet_inya` (Tag 1) [Option „"Step aside. I'll handle him."“]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_inya_vs_gideon` (Tag 1); `table_settle` (Tag 1); `table_default` (Tag 1)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt gideon kennen (Gideon Pryce)
- +gideon_scouts_rowan
- gideon, inya, tomi, magnus bezeugen rowan_deck („Plays Gather That Storm!.“)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“) — Sieg
- +ferry_table_won — Sieg
- 10 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Sieg
- +table_resolved — Sieg
- $aff_gideon += 2 — Sieg
- $aff_inya += 2 — Sieg
- +ferry_table_lost — Niederlage
- 11 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Niederlage
- +table_resolved — Niederlage
- $aff_gideon += 1 — Niederlage
- $aff_inya += 1 — Niederlage
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“)

**Figuren (Anzahl Redezeilen):** gideon (10), nathan (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_won` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `inya_rolls` (Tag 1), `table_payout` (Tag 1), `meet_ashton` (Tag 1), +4
- `table_resolved` → `lounge_first` (Tag 1), `lounge_watch` (Tag 1), `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), +11
- `ferry_table_lost` → `meet_gideon` (Tag 1), `meet_inya` (Tag 1), `meet_tomi` (Tag 1), `inya_rolls` (Tag 1), `table_payout` (Tag 1), `meet_ashton` (Tag 1), +3
<!-- GEN:END -->
