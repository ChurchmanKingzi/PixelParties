---
id: umb_design_bell
title: Glocke zu Card Design
day: 5
time: "08:40"
block: Bewegung I „Closed“
strand: main
duty: branch
thread: umbra
covers: [umb_design_bell]
status: ok
---

# Glocke zu Card Design

## Kurzfassung
Tag 5 (Freitag), 08:40: Card Design Basics im Design Lab bei Mr. Kaboom, "Bring scissors, he said." Rowan geht hin (`umb_design_class`) oder schwänzt. Ist er bis 09:00 nicht erreichbar, springt `umb_design_late` ein.

## Festgelegt
- Card Design Basics: freitags 09:00–10:30 im Design Lab, Lehrer Chuck Kaboom.
- Hingehen → `umb_design_go`, weiter in `umb_design_class`; Schwänzen → `umb_design_skip` (dann auch keine Umbra-Frage an Chuck an diesem Tag; Ersatz ab Tag 15 über die Story Hour, `umb_chuck_roof_sh`).
- Alternative zu `umb_design_late`; ist Rowan schon im Design Lab, startet `umb_design_class` direkt.

## Ton
Ein Satz Vorfreude, eine Entscheidung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~53 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_design_bell` — 56-arc1-closed.js:500 · ~53 Wörter

**Auslöser:**
- Ereignis `umb_design_bell` → `umb_design_bell`, Tag 5 08:40–09:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Go to the Design Lab.“ → +umb_design_go
  - „Skip it.“ → +umb_design_skip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_design_skip` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
