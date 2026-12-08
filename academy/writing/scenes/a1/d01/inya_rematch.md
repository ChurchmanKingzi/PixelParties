---
id: inya_rematch
title: TODO
day: 1
time: "08:30"
block: 
strand: spine
duty: optional
covers: [inya_rematch]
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

**Code-Szenen** (1, zusammen ~128 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `inya_rematch` — 11-11-ferry-lounge.js:2711 · ~128 Wörter

**Auslöser:**
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_inya` ← `lounge_first` (Tag 1); `meet_gideon` (Tag 1) [Option „"Then I'll play her, the way you said."“ › wenn !table_resolv…]; `meet_inya` (Tag 1) [Option „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like …]; `meet_inya` (Tag 1) [Option „"He says you have to beat me first. Fine. Sit down, I'll play…]; +16

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — Sieg
- Rowan erfährt inya_like_1 („Being beaten honestly, and rematched immediately“) — Sieg
- Rowan erfährt inya_x_pays_debts („She always pays what she owes, bets included.“) — Sieg
- $aff_inya += 3 — Sieg
- +inya_paid_rolls — Sieg
- $aff_inya += 4 — Niederlage
- +rowan_paid_rolls — Niederlage
- Rowan erfährt inya_deck („Plays Hop & Pop (bunnies).“)
- inya erfährt von Rowan rowan_deck („Plays Gather That Storm!.“)
- +flag_inya_played

**Figuren (Anzahl Redezeilen):** inya (8), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_paid_rolls` → `inya_rolls` (Tag 1)
- `flag_inya_played` → `meet_inya` (Tag 1)
<!-- GEN:END -->
