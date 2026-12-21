---
id: q_freddie_table
title: Every Creature in the Sea IV – Rot im Wasser
day: 11-75
block: jederzeit / bei Freddie
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_table, q_freddie_rebook]
status: neu
---

# Every Creature in the Sea IV – Rot im Wasser

## Kurzfassung
Mit Halvards Abschrift sucht Rowan in den Randnotizen das Muster: Wann, um wie viel Uhr, wo ist das Rote im Wasser? Stimmt das Wann (die Nacht nach einem Sturm), sagt Halvards Barometer den nächsten Sturm an, und Freddie will in der Nacht danach an Rowans Fensterladen klopfen.

## Festgelegt
- Spuren (je einmal): Bess auf dem Net Green (ihr Vater, zwei Uhr nachts, die Nacht nach dem großen Sturm, „it waved“), Constance widerspricht („From the Mulligan.“; `bess_x_q_ghost`); Halvard (Randnotizen); Hob (rotes Licht um vier vor dem Point = seine Backbordlaterne; `hob_x_q_port_lamp`).
- Option „About the ghost in the red scarf…“ (Stufe 2, ohne geplante Nacht). Ohne Liste oder ohne Halvards Randnotizen schickt Freddie Rowan zu ihm. Rätsel `STORY.blankpages.table`: elf Zeilen, Zeilen streichen, dann Wann/Uhrzeit/Ort wählen. Lösung: nach einem Sturm, zwei bis drei, Molenkopf.
- Falsches Wann: Freddie widerlegt es aus der Tabelle (nur Gesprächszeit). Richtiges Wann: Sturm über `STORY.weather.book` 2–8 Tage voraus (14–21 Uhr Sturm, danach klar bis 7 Uhr; nie an Sperr- oder Trockentagen; OPEN O-210); Nacht = Sturmtag + 1, Kalendereintrag. Uhrzeit und Ort werden übernommen, auch falsch.
- Nach einer verpassten Nacht (Rowan war nicht da) bucht „The next storm, then.“ neu (q_freddie_rebook), mit derselben Zeit und demselben Ort, oder Rowan sieht erst noch einmal in die Liste; Freddie erzählt zuerst einmal von der Nacht allein (Ort nach Plan: Molenstufen, Felsen am Point, Hafenstufen). Nach einer gemeinsam leer verbrachten Nacht (auch Hobs Licht) gibt es diese Option nicht; „About the ghost in the red scarf…“ führt zurück an die Liste (Spiel-QA 14.12.2026: sonst buchte „same time, same place“ denselben Fehler).
- Der Sturmtag meidet Tage mit einem festen Termin am Nachmittag/Abend (weather.js hielte dessen Fenster trocken, der angekündigte Sturm käme nicht) und die Nächte von Viktors Ruinen-Nacht (Tag 15/17, `BUSYNIGHT`; sonst klopft Freddie an einen leeren Fensterladen; O-214 vom Spielgestalter bestätigt).
- Wann/Uhrzeit/Ort wählt Rowan mit Pixel-Knopfreihen (gewählt = Goldring), nicht mit einer System-Auswahlliste.
- Freddie: nachts geht sie nicht ins Wasser, Sunnys Regel.

## Ton
Ein Tisch, eine Liste, Freddie liest kopfüber; Knobeln als Spiel („It's like sums, but with ghosts.“).

## Offene Fäden
- Die Nacht (q_freddie_night).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~439 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_table` — 71-q-freddie.js:487 · ~326 Wörter
- `q_freddie_rebook` — 71-q-freddie.js:528 · ~113 Wörter

**Auslöser:**
- aufgerufen von `talkw_freddie_post_placement` in Freetime freddie
- aufgerufen von `talkw_freddie_evening1` in Freetime freddie
- aufgerufen von `talkw_freddie_day2` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@tide_pools` in Freetime freddie
- aufgerufen von `talkw_freddie_week2@campus_store` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@spectral_terrace` in Freetime freddie
- aufgerufen von `talkw_freddie_classes` in Freetime freddie
- aufgerufen von `talkw_freddie_club_fair` in Freetime freddie
- aufgerufen von `talkw_freddie_bonfire` in Freetime freddie
- aufgerufen von `talkw_freddie_town` in Freetime freddie
- aufgerufen von `talkw_freddie_beach` in Freetime freddie
- aufgerufen von `talkw_freddie_week2` in Freetime freddie
- aufgerufen von `talkw_freddie_tod` in Freetime freddie
- aufgerufen von `talkw_eve_freddie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_freddie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_freddie_day2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_classes` in Freetime eve
- aufgerufen von `talkw_eve_freddie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_freddie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_freddie_town` in Freetime eve
- aufgerufen von `talkw_eve_freddie_beach` in Freetime eve
- aufgerufen von `talkw_eve_freddie_week2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_freddie_rebook` Auswahl
  - „"Same time, same place."“
  - „"No. Let me look at the list again first."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- blankpages clear table — wenn nicht !f(s) › wenn nicht !f(s) (`q_freddie_table`)
- set q_freddie_nt — wenn nicht !f(s) › wenn nicht !f(s) › wenn nicht !LAST(s, "table") › wenn nicht ANSWER(s).when === "storm" › … (`q_freddie_table`)
- weather_book  — wenn nicht !f(s) › wenn nicht !f(s) › wenn nicht !LAST(s, "table") › wenn nicht ANSWER(s).when === "storm" › … (`q_freddie_table`)
- Affection freddie +1 (Worked out when the ghost comes) — wenn nicht !f(s) › wenn nicht !f(s) › wenn nicht !LAST(s, "table") › wenn nicht ANSWER(s).when === "storm" › … (`q_freddie_table`)
- set q_freddie_nsorry (`q_freddie_rebook`)
- weather_book  (`q_freddie_rebook`)

**Figuren (Anzahl Redezeilen):** freddie (16)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
