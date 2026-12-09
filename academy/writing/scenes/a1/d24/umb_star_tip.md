---
id: umb_star_tip
title: "Dmitris Tipp: klare Nacht"
day: 24
time: "07:00"
block: Bewegung IV „The Door“
strand: main
duty: skippable
thread: umbra
covers: [umb_star_tip]
status: ok
---

# Dmitris Tipp: klare Nacht

## Kurzfassung
Morgen von Tag 24: Dmitri geht mit Thermoskanne und Decke zu Bett, als alle anderen aufstehen, und legt Rowan einen Satz ab: Heute Nacht ist es klar, der Astronomieklub öffnet um zehn die Sternwarte.

## Festgelegt
- Tag 24, 07:00–10:00 auf dem Steg der Commons, solange `umb_star_heard` fehlt (setzt es). Die Sternennacht steht außerdem im Kalender.
- Dmitri: "Clear tonight. All night. … The astronomy club opens the observatory at ten. I joined the club for the hours. … Bring a jacket. The hill is honest about the cold." "Good night," um Viertel nach sieben morgens. → `dmitri_x_night_person`. Dmitri wohnt in Bungalow 6.

## Ton
Sanfte Nachtmensch-Komik.

## Offene Fäden
- `umb_star_fig` (Sternennacht)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~111 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_star_tip` — 59-arc1-door.js:86 · ~111 Wörter

**Auslöser:**
- Ereignis `umb_star_tip` → `umb_star_tip`, Tag 24 07:00–10:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_star_heard
- Rowan erfährt dmitri_x_night_person („He only comes alive after dark.“)

**Figuren (Anzahl Redezeilen):** dmitri (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_star_heard` → `umb_star_fig` (Tag 24, „Sternennacht an der alten Sternwarte“)
- weiß `dmitri_x_night_person` („He only comes alive after dark.“) → Freetime dmitri
<!-- GEN:END -->
