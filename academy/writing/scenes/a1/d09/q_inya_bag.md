---
id: q_inya_bag
title: Under the Bunk – Die Papiertüte
day: 9-63
time: 
block: Gespräch
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_bag]
status: neu
---

# Under the Bunk – Die Papiertüte

## Kurzfassung
Gesprächsoption bei Inya in Stufe 1: eine braune Tüte vom Old Orchard voller Grünzeug, das sie selbst nicht isst. Ihre Karotten (Kanon seit `meet_inya`) stecken in der anderen Hoodie-Tasche: „The carrots are mine. These aren't.“

## Festgelegt
- Spur 16. Inya holt täglich Grünzeug am Old-Orchard-Stand (nur erzählt, OPEN O-159). Karotten bleiben Inyas eigener Snack; für Kaninchen gilt der Wortlaut des Spielgestalters „Carrots are sugar.“ (passt zu „Carrots are a treat.“ in `52b-mixer-dance.js`), nie Futter.

## Ton
Steuerrecht-Ton für Kaninchenfakten.

## Offene Fäden
- „Carrots are sugar.“ kehrt in q_inya_dusk3 (Nathans halbe Karotte) und bei Nathans Namensliste (General Carrot) wieder.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~112 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_bag` — 71-q-inya.js:202 · ~112 Wörter

**Auslöser:**
- aufgerufen von `talkw_inya_post_placement` in Freetime inya
- aufgerufen von `talkw_inya_evening1` in Freetime inya
- aufgerufen von `talkw_inya_day2` in Freetime inya
- aufgerufen von `talkw_inya_day2@duel_terraces` in Freetime inya
- aufgerufen von `talkw_inya_day2@cafeteria` in Freetime inya
- aufgerufen von `talkw_inya_day2@arcade` in Freetime inya
- aufgerufen von `talkw_inya_day2@commons_beach` in Freetime inya
- aufgerufen von `talkw_inya_classes` in Freetime inya
- aufgerufen von `talkw_inya_club_fair` in Freetime inya
- aufgerufen von `talkw_inya_bonfire` in Freetime inya
- aufgerufen von `talkw_inya_town` in Freetime inya
- aufgerufen von `talkw_inya_beach` in Freetime inya
- aufgerufen von `talkw_inya_week2` in Freetime inya
- aufgerufen von `talkw_inya_tod` in Freetime inya
- aufgerufen von `talkw_eve_inya_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_inya_evening1` in Freetime eve
- aufgerufen von `talkw_eve_inya_day2` in Freetime eve
- aufgerufen von `talkw_eve_inya_classes` in Freetime eve
- aufgerufen von `talkw_eve_inya_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_inya_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_inya_town` in Freetime eve
- aufgerufen von `talkw_eve_inya_beach` in Freetime eve
- aufgerufen von `talkw_eve_inya_week2` in Freetime eve
- aufgerufen von `talkw_eve_inya_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Swapped the carrots for salad?"“
  - „"Since when do you eat salad?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_inya_clue
- +q_inya_bag_asked

**Figuren (Anzahl Redezeilen):** inya (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_inya_bag_asked` → Logik in 71-q-inya.js
<!-- GEN:END -->
