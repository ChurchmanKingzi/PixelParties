---
id: bridge_list
title: Die Passagierliste am Ruderhaus
day: 1
time: 
block: Fähre
strand: spine
duty: optional
thread: wildcard
covers: [bridge_list]
status: ok
---

# Die Passagierliste am Ruderhaus

## Kurzfassung
Rowan liest die Passagierliste auf dem Klemmbrett an der Ruderhaustür: 37 getippte Namen und darunter, schräg mit Tinte nachgetragen, „Vance, R. — Wildcard.“

## Festgelegt
- Liste auf einem Klemmbrett neben der Ruderhaustür, getippt, 37 Namen in sauberer Spalte; als 38. in Tinte, schräg und eilig nachgetragen: „*Vance, R. — Wildcard.*“
- Rowan liest sie selbst (`read_passenger_list`) und erkennt, dass jeder Leser der Liste weiß, dass es einen Wildcard namens Vance gibt.
- Mit Nathan: „That's the list! The one with the ink name! That's YOU!“; Baylee: „We know.“ – Achtung: Diese Zeilen laufen auch, wenn Rowan Nathan seinen Nachnamen nie genannt hat (siehe Offene Fäden).

## Ton
Kurz, leicht beklemmend: Rowan sieht seinen Namen als Fremdkörper auf der Liste.

## Offene Fäden
- Code-Unstimmigkeit: Nathans/Baylees Zeilen prüfen nicht, ob sie Rowans Nachnamen kennen (`told_wildcard`/`nathan_read_list`); nach „Just Rowan“ dürfte Nathan es hier erst herausfinden.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~70 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bridge_list` — 12-12-ferry-stern-bridge.js:1182 · ~70 Wörter

**Auslöser:**
- Platz `ferry_bridge` → `bridge_list`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +read_passenger_list

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `read_passenger_list` → `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
<!-- GEN:END -->
