---
id: q_tobias_ferry
title: Keeley II – Fähre und Fischmarkt
day: 12-66
time: "07:00"
block: Samstagmorgen / Academy-Fähranleger, dann Fischmarkt
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_ferry, q_tobias_missed1]
status: neu
---

# Keeley II – Fähre und Fischmarkt

## Kurzfassung
Rowan und Tobias entladen mit Abel die Samstagsfähre (30 SC je Kopf) und stapeln danach für Ox Kisten auf den Räucherkarren (20 SC). Tobias schätzt jede Ladung auf ihren Wert und arbeitet härter als alle.

## Festgelegt
- Ereignis `ev_q_tobias_ferry` 06:30–07:45 am Tag A auf der Karte am Haupttor; danach Fischmarkt (Ende zwischen 10:25 und 11:10). Keine fest erzählte Uhrzeit („Saturday, early“, „Two hours later“).
- Rowan bekommt 50 SC; Tobias zählt `q_tobias_sum` mit (in Worten).
- Verpasst: Tobias macht beides allein (+50), erzählt es (`q_tobias_missed1`).
- Nur in der Samstagsfassung; ist der Samstag gesperrt (20, 27), entfällt die Szene (Sonntagsfassung, siehe `q_tobias_nets`).

## Ton
Arbeit, Fischgeruch, trockene Bemerkungen. Abel gemütlich in Inselmundart, Ox empört über einen zu vollen Karren.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~447 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_ferry` — 71-q-tobias.js:367 · ~414 Wörter
- `q_tobias_missed1` — 71-q-tobias.js:945 · ~33 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_ferry` → `q_tobias_ferry` 06:30–07:45
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- aufgerufen von `talkw_eve_tobias_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_tobias_missed1_told` ← `q_tobias_start` (Tag 10–60, „Keeley I – Ein Brief mit zwei Poststempeln“) [wenn STG(s) > 0]; `q_tobias_nets` (Tag 13–67, „Keeley III – Netze und ein leerer Deckkasten“) [wenn V(s, "q_tobias_r1") === "alone"]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_tobias_r1 (`q_tobias_ferry`)
- lernt abel kennen (Captain Abel Stroud) — wenn !f(s) (`q_tobias_ferry`)
- Rowan erfährt tobias_x_q_graft („He works like the job has insulted him: whatever pays down at the harbor of a weekend, ne…“) (`q_tobias_ferry`)
- Affection tobias +1 (Worked the ferry with him) (`q_tobias_ferry`)
- +q_tobias_missed1_told (`q_tobias_missed1`)

**Figuren (Anzahl Redezeilen):** tobias (7), abel (2), tomasz (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
