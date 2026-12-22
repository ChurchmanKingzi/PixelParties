---
id: umb_plate
title: Pippas Abzug mit dem Fensterstrich
day: 25
time: "11:00"
block: Bewegung IV „The Door“
strand: main
duty: skippable
thread: umbra
covers: [umb_plate]
status: ok
---

# Pippas Abzug mit dem Fensterstrich

## Kurzfassung
Am Tag nach der Sternennacht zeigt Pippa ihren entwickelten Abzug: Sternspuren wie Rillen einer Schallplatte über dem Nordkamm und im schwarzen Block des Hauses ein einzelner scharfer Lichtpunkt (die Sterne ziehen Striche, die Lampe steht still). Rowan fragt, welches Gebäude das ist, kauft einen Abzug, bittet sie, ihn nicht herumzuzeigen, oder sagt einfach, dass er schön ist.

## Festgelegt
- Tag 25, 11:00–22:00 dort, wo Pippa gerade steht (Quad 11–14, Main Street 14–18, Rare-Hall-Lobby 18–22); läuft auch ohne Sternennacht (dann zeigt sie ihn „anybody who will stand still“). Einmal (`umb_plate_done`).
- Pippa: Dunkelkammer um sechs, trocken um elf, Finger riechen nach Fixierer. "A light that didn't move for forty minutes. … Somebody sat very still in there." → `pippa_x_star_plate`; Foto `umb_star_trails` entwickelt.
- „Which building is that?“ → "Umbra. The one with the scaffolding. Builders by day, keep off, all that. … A house nobody's allowed in, and somebody's reading in bed." `rowan_x_saw_plate`.
- „Can I have a print?“ → "Two coins. For you, one." Bezahlen (1 Münze, pippa +1) oder pleite ("You can owe me a face. I'll collect.") → Gegenstand „Star-trail print“ (Rückseite: "NORTH RIDGE · 40 MIN · DAY 24 · P.L."), `umb_plate_print`.
- „Don't show it around.“ → „It's a friend's business.“ → "It stays in the box. For now." `umb_pippa_quiet` (Pippa schweigt vorerst); „It's a smudge.“ → "I know my smudges. I've got a drawer of them." `umb_pippa_lied`, −1.
- „It's beautiful, Pippa.“ → "I know. … I mean the sky is."

## Ton
Helle Tagszene, Pippas Begeisterung trägt; das Licht wird zum hübschen Detail, nicht zum Beweis.

## Offene Fäden
- Die Platte existiert und Pippa hat sie (vorerst still mit `umb_pippa_quiet`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~459 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_plate` — 59-arc1-door.js:283 · ~459 Wörter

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
