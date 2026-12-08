---
id: umb_lore_bell
title: Glocke zur ersten Lore-Stunde
day: 3
time: "08:40"
block: Bewegung I „Closed“
strand: main
duty: branch
thread: umbra
covers: [umb_lore_bell]
status: ok
---

# Glocke zur ersten Lore-Stunde

## Kurzfassung
Tag 3 (Mittwoch), 08:40: Die Glocke vom Clock Tower ruft zur ersten Stunde Lore & History in der Lecture Hall. Rowan geht hinauf (direkt weiter in `umb_rollcall`) oder schwänzt. Ist er bis 09:00 nicht erreichbar, springt stattdessen `umb_lore_late` ein.

## Festgelegt
- Lore & History of the Game liegt mittwochs um 09:00 in der Lecture Hall; Tag 3 ist die erste Stunde (Unterricht gibt es sonst noch nicht, die Stunde selbst liefert `umb_rollcall`).
- Auf dem Quad strömen die Erstsemester zur Halle; Nathan (falls bekannt): "Lore! First proper class! I've got three pencils! Baylee's got none, he says he'll remember it!"
- „Go up“ setzt `umb_lore_go` und führt pünktlich in `umb_rollcall`. „Skip it“ setzt `umb_lore_skip`: kein Namensaufruf, kein `umb_lore_late`; Ersatz ist Eds Zeile in g2 (liest `scenesDone.umb_rollcall`).
- Diese Karte und `umb_lore_late` sind Alternativen: genau eine der beiden läuft (je nachdem, wo Rowan um 08:40–09:00 ist).

## Ton
Kurzer Schulalltag-Auftakt, leicht aufgeregt (Nathan), keine Spannung.

## Offene Fäden
- keine (alles Weitere in `umb_rollcall`)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~109 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_lore_bell` — 56-arc1-closed.js:89 · ~109 Wörter

**Auslöser:**
- Ereignis `umb_lore_bell` → `umb_lore_bell`, Tag 3 08:40–09:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Go up to the Lecture Hall.“ → +umb_lore_go
  - „Skip it. It's only history.“ → +umb_lore_skip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_lore_skip` → Logik in 56-arc1-closed.js
<!-- GEN:END -->
