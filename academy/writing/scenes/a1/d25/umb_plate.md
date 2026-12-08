---
id: umb_plate
title: TODO
day: 25
time: "11:00"
block: 
strand: main
duty: mandatory
covers: [umb_plate]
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

**Code-Szenen** (1, zusammen ~451 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_plate` — 59-arc1-door.js:278 · ~451 Wörter

**Auslöser:**
- Ereignis `umb_plate` → `umb_plate`, Tag 25 11:00–22:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [Option „"Can I have a print?"“ › wenn !umb_plate_print && !s.vars.umb_plate_q2]
  - „Pay her the coin.“ (nur wenn (s.coins || 0) >= 1) → +umb_plate_print; Affection pippa +1 (Bought a print)
  - „"I'm broke. Another time."“ (nur wenn (s.coins || 0) < 1) → +umb_plate_print
  - „"Maybe later."“
- Auswahl [Option „"Don't show it around."“ › wenn !umb_pippa_quiet && !umb_pippa_lied]
  - „"It's a friend's business."“ → +umb_pippa_quiet; Notiz pippa: „Promised to keep the star-trail plate with the lit window to herself, for now.“
  - „"It's a smudge. Nobody'll care."“ → +umb_pippa_lied; Affection pippa -1 (Called her plate a smudge)
- Auswahl
  - „"Which building is that?"“ (nur wenn f.every(g => g(s))) → $umb_plate_q1 = 1; Rowan erfährt rowan_x_saw_plate („Pippa showed him her star-trail plate from the observatory, with a short bright line in a…“); $umb_plate_more = 1
  - „"Can I have a print?"“ (nur wenn !umb_plate_print && !s.vars.umb_plate_q2) → $umb_plate_q2 = 1; $umb_plate_more = 1
  - „"Don't show it around."“ (nur wenn !umb_pippa_quiet && !umb_pippa_lied) → $umb_plate_more = 1
  - „"It's beautiful, Pippa."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_plate_done
- Rowan erfährt pippa_x_star_plate („Her forty-minute star-trail plate over the north ridge shows a steady light in Umbra Hous…“)
- $umb_plate_more = 0

**Figuren (Anzahl Redezeilen):** pippa (10)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_plate_done` → Logik in 59-arc1-door.js
<!-- GEN:END -->
