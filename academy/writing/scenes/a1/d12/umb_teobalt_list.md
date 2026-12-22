---
id: umb_teobalt_list
title: Keine Akte für Umbra House
day: 12-23
time: "12:00"
block: Bewegung III „Inside“
strand: main
duty: optional
thread: umbra
covers: [umb_teobalt_list]
status: ok
---

# Keine Akte für Umbra House

## Kurzfassung
Teobalt ist neuerdings Delegierter und hat eine Box mit Akten bekommen. Im Council Chamber oder am Brunnen erzählt er Rowan drei Dinge: der Boiler der Commons ist nicht „adequate“, jedes Gebäude hat eine Akte – nur Umbra House nicht –, und im Haushalt steht seit neun Jahren „LOCKS AND PAINT“ und dieses Jahr eine Zeile, die der Gründer persönlich bezahlt.

## Festgelegt
- Werktags Tag 12–23, 12:00–17:30 im Council Chamber bzw. ab 13:00 am Brunnen auf dem Quad; nur mit `met_teobalt` und wenn Rowan von Umbra House weiß. Einmal (`umb_teobalt_list`).
- Teobalt ist Ratsdelegierter seit Freitag, Tag 12 (Box File, Schlüssel zu einem leeren Schrank): an Tag 12 "Since this morning", Tag 13–18 "Since Friday", Tag 19 "A week today", danach "Since the Friday before last". Er begrüßt Rowan mit "Rowan." (nicht „Vance“).
- Der Rat führt eine Akte zu jedem Gebäude (Bootshaus, Fahrradschuppen …), zu Umbra House nichts, "As if it weren't on the campus". Haushalt der Grounds jährlich: "RIDGE PROPERTY — LOCKS AND PAINT", neun Jahre lang. Dieses Jahr darunter in anderer Tinte: "RESTORATION WORKS. No figure. Just: to be met by the Founder, personally." Das Gerüst hat auch keine Akte. → `teobalt_x_no_umbra_file`, `teobalt_x_unexplained_list` (die Liste ist lang, Umbra steht nicht oben).
- Mit `vars.or_umbra_pick = "rarity"` (Rowans Frage bei der Tour, Dienstag Tag 2): "You asked the right question on our second day, on the tour."
- „Who signs that line?“ → "The Chancellor's office. Initials only." teobalt +1. „Who does the painting?“ → dieses Jahr der Festlandtrupp, die acht Jahre davor niemand ("Not my ridge."); "Somebody is buying oil for the locks." „Leave it, Teobalt.“ → "It's on the list. Things on the list don't leave."
- Wer zahlt: der Gründer (Chuck); wer ölt: unausgesprochen Silas.

## Ton
Bürokratiekomik mit trockenem Pedanten; Teobalt trägt, Rowan liefert das Stichwort.

## Offene Fäden
- keine neuen (bestätigt Chucks Rolle als Geldgeber und Silas' Schlösser)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~440 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_teobalt_list` — 58-arc1-inside.js:237 · ~440 Wörter

**Auslöser:**
- Ereignis `umb_teobalt_list` → `umb_teobalt_list` 12:00–17:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Who signs that line?"“ → Affection teobalt +1 (Asked the useful question)
  - „"Who does the painting?"“
  - „"Leave it, Teobalt."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_teobalt_list
- Rowan erfährt teobalt_x_no_umbra_file („As a council delegate he found that the council keeps a file on every building except Umb…“)
- Rowan erfährt teobalt_x_unexplained_list („He keeps a list of everything nobody at the Academy has explained yet; at the top, that n…“)

**Figuren (Anzahl Redezeilen):** teobalt (13)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_teobalt_list` → Logik in 58-arc1-inside.js
- weiß `teobalt_x_unexplained_list` („He keeps a list of everything nobody at the Academy has explained yet…“) → Freetime teobalt
<!-- GEN:END -->
