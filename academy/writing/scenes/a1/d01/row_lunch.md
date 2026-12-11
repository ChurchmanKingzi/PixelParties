---
id: row_lunch
title: Mittagessen bei Mama Odalys
day: 1
time: "11:30"
block: Insel (Commons)
strand: character
duty: optional
covers: [row_lunch]
status: ok
---

# Mittagessen bei Mama Odalys

## Kurzfassung
Mama Odalys lässt Rowan gar nicht erst ablehnen: Er bekommt schwarze Bohnen, Reis und frittierte Kochbanane, das beste Essen seit zwei Wochen. Dabei wiederholt sie ihre Hausregeln und erklärt, dass „Ruhe ab zehn“ keine Sperrstunde ist.

## Festgelegt
- Nur über `isle_odalys`, an Tag 1 vor 14:00 und ohne `had_lunch`; setzt `had_lunch`, Odalys +3, 25 Minuten.
- Die Küche: größter Bungalow, ein Raum, ein langer Tisch unter Blechdach, verbeulte Pfannen, Knoblauchzöpfe, zwölf Jahre Gruppenfotos, rußiger Herd, Radio mit Boleros.
- Regel drei: „Three is not a curfew. You are grown, you go where you like at night. But after ten you come home like a cat, not like a goat.“
- Rowan: „You said. On the quad.“ – Odalys: „Good. You were listening. That is already more than your roommate.“
- Odalys führt diese Küche seit zwölf Jahren („I have been feeding this somewhere for twelve years.“); sie mag keine Gesichter über die Commons.

## Ton
Warm, laut, fürsorglich-herrisch; Komik aus Odalys' Unbedingtheit („That was not a question. Sit.“).

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~218 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `row_lunch` — 14-14-day1-commons.js:68 · ~218 Wörter

**Auslöser:**
- aufgerufen von `isle_odalys` in `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_4 („She sings while she cooks and expects harmony from whoever is peeling.“)
- Rowan erfährt odalys_x_house_rules („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet from ten, and if you …“), odalys_dislike_1 („Skipped meals“)
- Rowan erfährt odalys_dislike_3 („Snobbery about the Commons“), odalys_5 („She has been warden for all twelve years and remembers every student who came through.“)
- +had_lunch
- $aff_odalys += 3

**Figuren (Anzahl Redezeilen):** odalys (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) → `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“)
- `had_lunch` → `meet_odalys` (Tag 1, „Mama Odalys in ihrer Küche (Tag 1)“), Freetime camille, Logik in 00-world.js
<!-- GEN:END -->
