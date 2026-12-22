---
id: baylee_dawn
title: Baylee um halb fünf
day: 9
time: "04:30"
block: 
strand: side
duty: optional
thread: baylee
covers: [baylee_dawn]
status: neu
---

# Baylee um halb fünf

## Kurzfassung
Am Morgen, nachdem Rowan in Baylees Freetime „Wake me.“ gesagt hat, weckt Baylee ihn um halb fünf. Auf der Veranda von Bungalow 7 reparieren sie eine lose Stufe, oder Rowan sitzt einfach dabei.

## Festgelegt
- Bibel `baylee_e1`; Variablen `baylee_dawn`, `baylee_dawn_woke`; Flags `baylee_dawn_fixed`/`sat`/`done`.
- Nathans tagesgebundene Morgenzeilen entfallen an diesem Morgen.

## Ton
Still, fast wortlos; Baylee spricht mit den Händen.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~281 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `baylee_dawn` — 55d-week2-events.js:303 · ~281 Wörter

**Auslöser:**
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Hold the board for him.“ → +baylee_dawn_fixed
  - „Sit on the top step and say nothing.“ → +baylee_dawn_sat
  - „"Too early. I'm going back to bed."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +baylee_dawn_done
- Rowan erfährt baylee_1 („He gets up at half past four every morning because he never learned how not to.“)
- Affection baylee +2 (Got up at half past four with me)
- Notiz baylee: „Up at half past four every day. You kept him company once, before the row woke up.“

**Figuren (Anzahl Redezeilen):** baylee (5), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `baylee_dawn_fixed` → Logik in 93-talk-g2.js
- `baylee_dawn_sat` → Logik in 93-talk-g2.js
- `baylee_dawn_done` → `sleep` (täglich, „Schlafen und Aufwachen“), Logik in 71-q-eberhart.js, Logik in 93-talk-g2.js
- weiß `baylee_1` („He gets up at half past four every morning because he never learned h…“) → Freetime baylee
<!-- GEN:END -->
