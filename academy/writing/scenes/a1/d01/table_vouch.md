---
id: table_vouch
title: TODO
day: 1
time: "08:15"
block: 
strand: spine
duty: optional
covers: [table_vouch]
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

**Code-Szenen** (1, zusammen ~224 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_vouch` — 11-11-ferry-lounge.js:2468 · ~224 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1)
- aufgerufen von `inya_finds_rowan` in `inya_finds_rowan` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `beat_ashton` ← `meet_ashton` (Tag 1) [Option „"Would you fancy a casual game, Ashton? No stake, just someth…]
- `beat_georgie` ← `georgie_game` (Tag 1) [Option „Play her.“ › Sieg]
- `beat_magnus` ← `meet_magnus` (Tag 1) [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Sieg]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_inya_vs_gideon` (Tag 1); +2

**Entscheidungen des Spielers:**
- Auswahl
  - „"I've beaten people of standing aboard this ship this morning, and I'd say she plays at least as well. Take my word for…“
  - „"Never mind my standing. She's waited twenty minutes and she's beaten three people. That should be enough for anyone."“
- Auswahl
  - „"I haven't played anybody yet, if I'm honest. But I'd put my word behind her anyway. She seems to me very good."“
  - „"She's earned a game by standing there. Isn't that enough for a table that says winner stays?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +vouch_tried
- gideon, inya bezeugen rowan_x_ferry_wins („He beat at least one ranked Spectral first-year on the ferry before i…“)
- Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“)
- +inya_qualified
- $aff_gideon += 1
- $aff_inya += 3
- Haltung inya→gideon -1 (He dismissed her three wins as three nobodies.)
- $aff_gideon += 0
- $aff_inya += 1

**Figuren (Anzahl Redezeilen):** gideon (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `vouch_tried` → `meet_inya` (Tag 1)
<!-- GEN:END -->
