---
id: sfan_spark
title: "Saoirses Funke: das erste Spiel"
day: 2-20
time: "15:05"
block: 
strand: side
duty: mandatory
thread: saoirse-fan
covers: [sfan_spark, sfan_spark_arena, sfan_spark_boat, sfan_spark_find, sfan_after, sfan_verdict]
status: neu
---

# Saoirses Funke: das erste Spiel

## Kurzfassung
Saoirse (Nr. 2, Lilias beste Freundin) spielt Rowan zum ersten Mal, in der Arena, am Bootshaus, nach einem von ihm erbetenen Spiel oder notfalls abends auf einer Verandastufe der Commons. Vorher wählt der Spieler seine Linie; danach nennt sie genau diese Linie und ist ab da sein lautester Fan.

## Festgelegt
- In jedem Lauf (Spielgestalter 9.12.2026, Bibel `saoirse.rowanFan`); Ersatz `sfan_spark_find` ab Tag 4 abends in den Commons, bis Tag 20.
- Saoirse setzt einseitig 20 Münzen; ein Sieg über sie freut sie mehr als jeden anderen.
- `sfan_verdict` setzt `saoirse_fan`; Vars `sfan_line`, `sfan_won`, `sfan_where`, `sfan_day`.
- Bewunderung für sein Spiel, kein Flirt (sie ist erst später romanceable).

## Ton
Faul und neckend, am Tisch flach und genau; sie lobt nur, was Rowan wirklich getan hat.

## Offene Fäden
- Ihre Ja-Zeile für Freetime-Spiele („Wake me if it gets interesting“, `49-card-gifts.js`) passt nach dem Funken nicht mehr ganz.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~1295 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sfan_spark` — 55f-saoirse-fan.js:113 · ~720 Wörter
- `sfan_spark_arena` — 55f-saoirse-fan.js · ~0 Wörter
- `sfan_spark_boat` — 55f-saoirse-fan.js · ~0 Wörter
- `sfan_spark_find` — 55f-saoirse-fan.js · ~0 Wörter
- `sfan_after` — 55f-saoirse-fan.js:196 · ~79 Wörter
- `sfan_verdict` — 55f-saoirse-fan.js:216 · ~496 Wörter

**Auslöser:**
- Ereignis `sfan_spark_arena` → `sfan_spark_arena` 15:05–17:30
- Ereignis `sfan_spark_boat` → `sfan_spark_boat` 10:00–22:00
- Ereignis `sfan_spark_find` → `sfan_spark_find`
- Ereignis `sfan_after` → `sfan_after`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `sfan_phone` ← `sfan_phone` (Tag 8–20, „Saoirse am Telefon mit Lilia“)

**Entscheidungen des Spielers:**
- `sfan_spark` Auswahl
  - „Go at her early, before anything surfaces.“
  - „Keep one answer back for whatever comes up.“
  - „Play your own game. Don't watch her water.“
- `sfan_after` Auswahl
  - „"Going at you before anything could come up."“
  - „"Keeping one answer back for the big one."“
  - „"Playing my own game. Not watching your side."“
- `sfan_verdict` Auswahl
  - „"It was one game."“
  - „"Again?"“ → Affection saoirse +1 (Wanted another game straight away)
  - „"You went easy on me."“ → Affection saoirse -1 (Thought I'd played soft)
  - „Square the deck and say nothing.“ → saoirse bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt saoirse_1 („She lives in the boathouse in Port Mulligan instead of a dorm, and nobody has managed to …“), saoirse_2 („She has not worn shoes on campus in three years.“) — wenn nicht V(s).sfan_where === k › wenn nicht V(s).sfan_where === k › wenn !(s.flags || {})["met_" + id] (`sfan_spark`)
- lernt saoirse kennen (Saoirse Flynn) — wenn nicht V(s).sfan_where === k › wenn nicht V(s).sfan_where === k (`sfan_spark`)
- Rowan erfährt saoirse_1 („She lives in the boathouse in Port Mulligan instead of a dorm, and nobody has managed to …“) — wenn nicht V(s).sfan_where === k › wenn V(s).sfan_where === k › wenn !(s.flags || {})["met_" + id] (`sfan_spark`)
- lernt saoirse kennen (Saoirse Flynn) — wenn nicht V(s).sfan_where === k › wenn V(s).sfan_where === k (`sfan_spark`)
- Rowan erfährt saoirse_2 („She has not worn shoes on campus in three years.“), saoirse_4 („She is the second-best player in the school and treats it as a mildly funny accident.“) — wenn V(s).sfan_where === k › wenn !(s.flags || {})["met_" + id] (`sfan_spark`)
- lernt saoirse kennen (Saoirse Flynn) — wenn V(s).sfan_where === k (`sfan_spark`)
- 5 Anwesende bezeugen rowan_x_played_saoirse („He played Saoirse Flynn, the school's number two, in his first weeks …“) — wenn V(s).sfan_where === k (`sfan_spark`)
- Notiz saoirse: „You beat her at her own table in your first weeks. She was more delighted about it than y…“ — wenn V(s).sfan_won === 1 (`sfan_verdict`)
- Notiz saoirse: „Beat you in your first game against her, and talked about your play for days afterward an…“ — wenn V(s).sfan_won !== 1 (`sfan_verdict`)
- +saoirse_fan (`sfan_verdict`)
- Affection saoirse +2 (Gave me a game worth watching) (`sfan_verdict`)
- Rowan erfährt saoirse_x_rowan_fan („Since the first game she played against the Wildcard she has rated him out loud to anyone…“) (`sfan_verdict`)
- saoirse, rowan bezeugen rowan_x_played_saoirse („He played Saoirse Flynn, the school's number two, in his first weeks …“) (`sfan_verdict`)
- Notiz saoirse: „Rates you out loud since your first game against her: she talks about your plays, never y…“ (`sfan_verdict`)

**Figuren (Anzahl Redezeilen):** saoirse (27), rox (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `saoirse_fan` → `bt_induction` (Tag 23–26, „Aufnahme ins Battle Team“), Logik in 55f-saoirse-fan.js, Logik in 93-talk-g4.js, Logik in 93-talk-g5.js
<!-- GEN:END -->
