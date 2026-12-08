---
id: umb_sc_leave
title: "Zehn Uhr: losgehen oder bleiben"
day: 18-21
time: "22:00"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_sc_leave]
status: ok
---

# Zehn Uhr: losgehen oder bleiben

## Kurzfassung
Am vereinbarten Abend um zehn in den Commons: Wer um halb elf hinter der Sternwarte sein will, muss jetzt gehen. Rowan geht (`umb_scullery`) oder bleibt.

## Festgelegt
- Läuft 22:00–22:30 in den Commons mit `umb_sc_yes` am Tag `vars.umb_sc_day`.
- Bleiben → `umb_sc_missed`, `umb_sc_yes` entfällt, viktor −1; Viktor wartet genau so lange wie gesagt und geht allein. Danach ist eine zweite Einladung möglich (`umb_sc_ask`).

## Ton
Ein Moment am Steg, kein Druck.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~46 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_sc_leave` — 58-arc1-inside.js:372 · ~46 Wörter

**Auslöser:**
- Ereignis `umb_sc_leave` → `umb_sc_leave` 22:00–22:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_sc_yes` ← `umb_sc_ask` (Tag 16–20, „Halb elf hinter der Sternwarte“) [Option „"I'll be there."“]

**Entscheidungen des Spielers:**
- Auswahl
  - „Go.“
  - „Stay on the row tonight.“ → +umb_sc_missed; −umb_sc_yes; Affection viktor -1 (Didn't come to the observatory)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** viktor (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_sc_missed` → `umb_sc_ask` (Tag 16–20, „Halb elf hinter der Sternwarte“), Logik in 58-arc1-inside.js
<!-- GEN:END -->
