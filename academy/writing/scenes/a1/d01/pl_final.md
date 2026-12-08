---
id: pl_final
title: TODO
day: 1
time: 
block: 
strand: spine
duty: mandatory
covers: [pl_final]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~636 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_final` — 47-placement-afternoon.js:2170 · ~636 Wörter

**Auslöser:**
- Ereignis `pl_final` → `pl_final`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $ladder ← (Motor/Hülle oder nie gesetzt)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- $placement_wins ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt hana_x_measurement („She calls a ranking a measurement, not a verdict.“)
- zeynep, hana, rox bezeugen rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“)
- Rowan erfährt georgie_x_placement („She went 3–0 in the placements.“) — wenn PW(s) === 3
- Rowan erfährt marit_x_placement („She went 0–3 in the placements.“) — wenn PW(s) === 0
- Notiz lilia: „Number one on the Academy ladder for two years running, and captain of the Battle Team. P…“
- Rowan erfährt lilia_x_number_one („She has been number one on the Academy ladder two years running.“), lilia_x_captain („She captains the Battle Team.“), lilia_x_pro_league („She plays in the Kaboom Pro League at weekends, as a student.“)
- Notiz zeynep: „The ladder's registrar: stamps every ranked result. Handed you your placement card.“
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“)
- +placement_done
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“) — wenn s.duels["placement_rana"] === "won"
- Rowan erfährt rana_x_placement („In the placements she lost to Inya and beat Tomi; her record turned on her first game, ag…“) — wenn s.duels["placement_rana"] !== "won"
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“)

**Figuren (Anzahl Redezeilen):** zeynep (11), hana (1), tomi (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `georgie_x_placement` („She went 3–0 in the placements.“) → Freetime pippa
- weiß `lilia_x_number_one` („She has been number one on the Academy ladder two years running.“) → Freetime saoirse
- weiß `lilia_x_captain` („She captains the Battle Team.“) → Freetime willas
- `placement_done` → `placement_call` (Tag 1), `meet_ed` (Tag 1), `meet_viktor` (Tag 1), `meet_georgie` (Tag 1), `meet_mikoto` (Tag 1), `meet_eberhart` (Tag 1), +16
- weiß `rana_x_placement` („In the placements she lost to Inya and beat Tomi; her record turned o…“) → Freetime rana
<!-- GEN:END -->
