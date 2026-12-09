---
id: cup_f8_a
title: Tunnel und Viertelfinale
day: 20
time: "14:00"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_f8_a]
status: neu
---

# Tunnel und Viertelfinale

## Kurzfassung
Türen um 14:00, Rowan wartet im Tunnel, wo der Lärm am schlimmsten ist; Viertelfinale auf der Arena-Bühne (Duell = Spiel 1, Spiel 2 erzählt). Zuschauer wählen ihren Platz.

## Festgelegt
- `vars.cup_seat`: room/maisie/pippa für Zuschauer. Bex nennt Rowan auf der Bühne „the Wildcard“.

## Ton
Erster großer Nerven-Test.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~979 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_f8_a` — 55h-freshman-cup.js:832 · ~979 Wörter

**Auslöser:**
- Ereignis `cup_f8_a_in` → `cup_f8_a`, Tag 20 13:40–15:00
- Ereignis `cup_f8_a_out` → `cup_f8_a`, Tag 20 13:45–14:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl [wenn !f(s)]
  - „With your roommates, in the Commons block.“ (nur wenn !!(s.flags || {})["met_" + id])
  - „With Maisie and Sammy.“ (nur wenn f.every(g => g(s)))
  - „With Pippa, at the end of a row.“ (nur wenn !!(s.flags || {})["met_" + id])
  - „Alone, high up at the back.“
- Auswahl [wenn nicht !f(s) › wenn !DU(s, "cup_qf")]
  - „With your roommates, in the Commons block.“ (nur wenn !!(s.flags || {})["met_" + id])
  - „With Maisie and Sammy.“ (nur wenn f.every(g => g(s)))
  - „With Pippa, at the end of a row.“ (nur wenn !!(s.flags || {})["met_" + id])
  - „Alone, high up at the back.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt fiona kennen (Fiona Blackwood) — wenn nicht !f(s) › wenn nicht !f(s)
- Rowan erfährt fiona_deck („Plays The Wheel (Cycling Demons).“), fiona_4 („Her deck throws its own demons away and brings them back, and it is far stronger than her…“) — wenn nicht !f(s) › wenn nicht !f(s)
- Affection fiona +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Sieg
- Notiz fiona: „Lost to Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Sieg
- Affection fiona +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage
- Notiz fiona: „Beat Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage
- fiona, hana, kenji, bex bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht !f(s) › wenn nicht !f(s)
- lernt georgie kennen (Georgie Santa) — wenn nicht !f(s) › wenn nicht !f(s)
- Rowan erfährt georgie_deck („Plays Hatchery (Drago: dragons and eggs).“) — wenn nicht !f(s) › wenn nicht !f(s)
- Affection georgie +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Sieg
- Notiz georgie: „Lost to Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Sieg
- Rowan erfährt georgie_habit („'sorry' after winning“) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage
- Affection georgie +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage
- Notiz georgie: „Beat Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage
- georgie, hana, kenji, bex bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht !f(s) › wenn nicht !f(s)
- Affection rox +1 (Played on the stage) — wenn nicht !f(s) › wenn !DU(s, "cup_qf")

**Figuren (Anzahl Redezeilen):** pippa (4), bex (3), fiona (3), georgie (3), maisie (3), nathan (3), vivienne (3), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) → `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_watch` (Tag 19, „Cup von außen“), `cup_practice` (Tag 16, „Practice Night“)
<!-- GEN:END -->
