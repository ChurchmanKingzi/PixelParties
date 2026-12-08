---
id: bf_duels
title: TODO
day: 5
time: "20:15"
block: 
strand: spine
duty: mandatory
covers: [bf_duels]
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

**Code-Szenen** (1, zusammen ~1015 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bf_duels` — 52-bonfire.js:243 · ~1015 Wörter

**Auslöser:**
- Ereignis `bf_duels` → `bf_duels`, Tag 5 20:15–21:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_attended` ← `bf_wall` (Tag 5) [Option „Go down after all.“]

**Entscheidungen des Spielers:**
- Auswahl [Option „Take plank two against the girl still steaming from the sea.“]
  - „"Ten a side."“ (nur wenn (s.coins || 0) >= 10) → $bf_sunny_bet = 1
  - „"Just the push-ups."“ → $bf_sunny_bet = 0
- Auswahl
  - „Sit down at plank two opposite Nathan.“ → +bf_duel_nathan; nathan erfährt von Rowan rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“)
  - „Take plank two against the girl still steaming from the sea.“ → +bf_duel_sunny; Rowan erfährt rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“); sunny erfährt von Rowan rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“)
  - „Put ten Smug Coins on Inya to hold the plank until the shell.“ (nur wenn (s.coins || 0) >= 10) → Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“); +bf_bet_inya; Affection inya +…
  - „Just watch the big plank.“ → kennt Deck von inya; Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_5 („He keeps two ledgers: what he is owed, and what he owes, and settles the second one first.“)
- Rowan und 31 Anwesende bezeugen inya_x_plank_winner („At the Bonfire Mixer she held the firelight plank, winner stays, for …“), gideon_x_beat_inya_plank („At the Bonfire Mixer he stepped out of the dark when Inya asked wheth…“) — wenn !!bf_duel_nathan || !!bf_duel_sunny
- 7 Anwesende bezeugen rowan_x_firelight_duel („He played a firelight duel on plank two at the Bonfire Mixer.“) — wenn !!(s.duels || {}).bf_nathan || !!(s.duels || {}).bf_sunny

**Figuren (Anzahl Redezeilen):** tomi (7), nathan (5), sunny (5), inya (4), gideon (2), teobalt (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
