---
id: q_teobalt_days
title: The Thing That Can't Be Scheduled VII – Die Liste
day: 31-47
time: "Mi–Fr, 07:30–22:30"
block: Campus (Mamas Küche, Monia Hall, Campus Store, Rare Hall, the Mess, Gym, Bungalow 8, Haupttor)
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_j_d1_boiler, q_teobalt_j_d1_chairs, q_teobalt_j_d1_crates, q_teobalt_j_d1_mama, q_teobalt_j_d1_late, q_teobalt_j_d2_boiler, q_teobalt_j_d2_bread, q_teobalt_j_d2_ladder, q_teobalt_j_d2_clock, q_teobalt_j_d2_laundry, q_teobalt_j_p_bed, q_teobalt_j_d3_boiler, q_teobalt_j_d3_order, q_teobalt_j_d3_valve, q_teobalt_j_d3_fit, q_teobalt_j_d3_rota]
status: neu
---

# The Thing That Can't Be Scheduled VII – Die Liste

## Kurzfassung
Rowan arbeitet Teobalts Liste ab, Klickstelle für Klickstelle, jede eine kurze Szene. Mittwoch: Boiler (keine Prüfzeile mehr darunter), Stühle, die Kisten gegen Catis Zettel (elf statt zwölf: aufschreiben), Mamas zwei Kisten, das Spätbuch in Rare Hall. Donnerstag: Boiler (die Nadel fällt → das Rohr), Brot aus the Mess, Silas' Leiter am Lobbyfenster („He wrote me a note about this window in September. Three colors. I kept it.“), Rat, Hallenuhr (ein alter Zettel THANK YOU in teal), Waschmaschine zwei, nasse Bettwäsche aus Bungalow 2. Freitag: Boiler, Mamas Bestellung an den Stadtkarren, das Ventil abholen (nur bewilligt), Silas baut es ein (Lampe halten, nicht reden), die nächste Woche an Mamas Wand.

## Festgelegt
- Liste `STORY.rota.TASKS` (Uhrzeitfenster, Ort, Klickstelle, Freiwillige bei halbem Vertrauen: Brandt Stühle/Uhr, Njord Mamas Kisten/Brot/Waschmaschine, Park Spätbuch/Bestellung). Klickstellen nur für Rowans Zeilen im Fenster; der Ordner (Pockets › Folder) zeigt die Liste mit Haken.
- Abrechnung jeden Morgen (earlyWake) und bei der Rückkehr: Freiwillige und Helfer erledigt, Rowans offene Zeilen „not done“, LEAVE „left“; beides steht hinten im Ordner in Rowans Schrift (`STORY.rota.back`). Ventil und Einbau nur, wenn der Rat das Ventil bewilligt hat (`q_teobalt_funded`), Einbau nur mit abgeholtem Ventil (`q_teobalt_valve`).
- Die Liste ist bewusst zu voll (Fenster überschneiden sich; Tag 33 liegen die Tryouts dazwischen).
- Orte: Boiler und Aushang in Mamas Küche (`commons__0`), Leiter am Lobbyfenster der Rare Hall (`gate__0` 22/10, rechts neben der Trophäenvitrine). Silas steht Donnerstag 15:00–16:00 an der Leiter und Freitag im Fenster „Valve, fit“ am Boiler auf der Karte (Bühnenplätze).
- Fakt: `silas_x_q_kept_note`.

## Ton
Kurz, handfest, jede Szene ein Bild; Teobalts Spuren überall (Zettel, Linien, Farben). Silas wortkarg, Inselmundart.

## Offene Fäden
- Das Rohr und die Ratssitzung (`q_teobalt_pipe`, `q_teobalt_council`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (16, zusammen ~853 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_j_d1_boiler` — 71-q-teobalt.js:618 · ~54 Wörter
- `q_teobalt_j_d1_chairs` — 71-q-teobalt.js:628 · ~24 Wörter
- `q_teobalt_j_d1_crates` — 71-q-teobalt.js:635 · ~70 Wörter
- `q_teobalt_j_d1_mama` — 71-q-teobalt.js:650 · ~60 Wörter
- `q_teobalt_j_d1_late` — 71-q-teobalt.js:660 · ~43 Wörter
- `q_teobalt_j_d2_boiler` — 71-q-teobalt.js:667 · ~51 Wörter
- `q_teobalt_j_d2_bread` — 71-q-teobalt.js:682 · ~32 Wörter
- `q_teobalt_j_d2_ladder` — 71-q-teobalt.js:690 · ~84 Wörter
- `q_teobalt_j_d2_clock` — 71-q-teobalt.js:701 · ~60 Wörter
- `q_teobalt_j_d2_laundry` — 71-q-teobalt.js:709 · ~44 Wörter
- `q_teobalt_j_p_bed` — 71-q-teobalt.js:716 · ~31 Wörter
- `q_teobalt_j_d3_boiler` — 71-q-teobalt.js:723 · ~19 Wörter
- `q_teobalt_j_d3_order` — 71-q-teobalt.js:731 · ~65 Wörter
- `q_teobalt_j_d3_valve` — 71-q-teobalt.js:739 · ~43 Wörter
- `q_teobalt_j_d3_fit` — 71-q-teobalt.js:749 · ~117 Wörter
- `q_teobalt_j_d3_rota` — 71-q-teobalt.js:763 · ~56 Wörter

**Auslöser:**
- (keiner im Code gefunden: Aufruf aus einer Hülle oder einem System)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_teobalt_log_seen` ← `q_teobalt_tasks` (Tag 16–33, „The Thing That Can't Be Scheduled II – Teal bekommt Termine“)

**Entscheidungen des Spielers:**
- `q_teobalt_j_d1_crates` Auswahl
  - „Write "11, not 12" on the slip, then sign.“ → +q_teobalt_counted
  - „Sign it. It's probably under the others.“ → rota_note
- `q_teobalt_j_d3_fit` Auswahl
  - „Hold the lamp and say nothing.“ → +q_teobalt_lamp
  - „Ask him how it works.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- rota_log  (`q_teobalt_j_d1_boiler`)
- set q_teobalt_read1 (`q_teobalt_j_d1_boiler`)
- rota_st d1_boiler done (`q_teobalt_j_d1_boiler`)
- rota_st d1_chairs done (`q_teobalt_j_d1_chairs`)
- rota_st d1_crates done (`q_teobalt_j_d1_crates`)
- rota_st d1_mama done (`q_teobalt_j_d1_mama`)
- rota_st d1_late done (`q_teobalt_j_d1_late`)
- rota_log  — wenn nicht !RO.burstAt(s) (`q_teobalt_j_d2_boiler`)
- rota_st d2_boiler done — wenn nicht !RO.burstAt(s) (`q_teobalt_j_d2_boiler`)
- rota_log  — wenn !RO.burstAt(s) (`q_teobalt_j_d2_boiler`)
- rota_st d2_boiler done — wenn !RO.burstAt(s) (`q_teobalt_j_d2_boiler`)
- rota_st d2_bread done (`q_teobalt_j_d2_bread`)
- Rowan erfährt silas_x_q_kept_note („He kept a note Teobalt wrote him in September about the cracked window in the Rare Hall l…“) (`q_teobalt_j_d2_ladder`)
- rota_st d2_ladder done (`q_teobalt_j_d2_ladder`)
- rota_st d2_clock done (`q_teobalt_j_d2_clock`)
- rota_st d2_laundry done (`q_teobalt_j_d2_laundry`)
- rota_st p_bed done (`q_teobalt_j_p_bed`)
- rota_log  (`q_teobalt_j_d3_boiler`)
- rota_st d3_boiler done (`q_teobalt_j_d3_boiler`)
- rota_st d3_order done (`q_teobalt_j_d3_order`)
- +q_teobalt_valve (`q_teobalt_j_d3_valve`)
- rota_st d3_valve done (`q_teobalt_j_d3_valve`)
- +q_teobalt_fit (`q_teobalt_j_d3_fit`)
- rota_st d3_fit done (`q_teobalt_j_d3_fit`)
- rota_st d3_rota done (`q_teobalt_j_d3_rota`)

**Figuren (Anzahl Redezeilen):** silas (3), cati (2), odalys (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_valve` → Logik in 71-q-teobalt.js
- `q_teobalt_fit` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
