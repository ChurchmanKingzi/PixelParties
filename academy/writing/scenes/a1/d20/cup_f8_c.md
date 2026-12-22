---
id: cup_f8_c
title: Finale und Preis
day: 20
time: "16:40"
block: 
strand: main
duty: optional
thread: cup
covers: [cup_f8_c, cup_tomi_pays]
status: neu
---

# Finale und Preis

## Kurzfassung
Finale: Spiel 1 in Zug sechs verloren, weil Rowan den Counter hielt; Spiel 2 gewonnen; das Duell ist Spiel 3. Preisverleihung um 17:30. Gideon zerbricht im Gang einen Stift. Tomi zahlt offene Wetten nach.

## Festgelegt
- Zuschauer sehen das Finale ausgespielt: Georgie–Gideon 2–0 (drei Eier in Zug sieben; Gideons Hand bleibt am Tischrand liegen) oder, wenn Rowan als Achter Georgie schlägt und gegen Inya verliert, Inya–Gideon 1–2.
- Sieg: 400 SC, Unwarranted Burst of Courage, Flag `freshman_cup_won` (55e setzt daraus `lilia_due`), Rox +1.
- Fertig vor `sunny_stand` (17:45). `cup_tomi_pays` Tag 20 abends bis 22.

## Ton
Großes Finale, Bühne, Lichter.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1119 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `cup_f8_c` — 55h-freshman-cup.js:935 · ~1034 Wörter
- `cup_tomi_pays` — 55h-freshman-cup.js:997 · ~85 Wörter

**Auslöser:**
- Ereignis `cup_f8_c` → `cup_f8_c`, Tag 20 15:00–17:45
- Ereignis `cup_tomi_pays` → `cup_tomi_pays` 08:00–22:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `cup_f8_c` Auswahl
  - „Follow him into the corridor.“ (nur wenn CHAMP(s) !== "gideon") → Rowan erfährt gideon_x_broke_pen („After he lost on the Freshman Cup stage he was word-perfect on camera, then broke a pen i…“)
  - „Stay for the photographs.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt georgie kennen (Georgie Santa) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- Rowan erfährt georgie_deck („Plays Hatchery (Drago: dragons and eggs).“) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- Affection georgie +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Sieg (`cup_f8_c`)
- Notiz georgie: „Lost to Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Sieg (`cup_f8_c`)
- Rowan erfährt georgie_habit („'sorry' after winning“) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage (`cup_f8_c`)
- Affection georgie +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage (`cup_f8_c`)
- Notiz georgie: „Beat Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage (`cup_f8_c`)
- georgie, hana, kenji, bex bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- lernt gideon kennen (Gideon Pryce) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- Rowan erfährt gideon_deck („Plays Guardians of the Treasure Cave (Guardian Beasts).“) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- Affection gideon +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Sieg (`cup_f8_c`)
- Notiz gideon: „Lost to Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Sieg (`cup_f8_c`)
- Affection gideon +1 (A real match on the stage) — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage (`cup_f8_c`)
- Notiz gideon: „Beat Rowan on the arena stage in the Freshman Cup.“ — wenn nicht !f(s) › wenn nicht !f(s) › Niederlage (`cup_f8_c`)
- gideon, hana, kenji, bex bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn nicht !f(s) › wenn nicht !f(s) (`cup_f8_c`)
- +freshman_cup_won — wenn CHAMP(s) === "rowan" (`cup_f8_c`)
- Affection rox +1 (Won the Freshman Cup) — wenn CHAMP(s) === "rowan" (`cup_f8_c`)
- 11 Anwesende bezeugen rowan_x_cup_won („Rowan won the Freshman Cup; his name is to be painted on the arena wa…“) — wenn CHAMP(s) === "rowan" (`cup_f8_c`)
- Notiz hana: „Head judge of the Freshman Cup.“ (`cup_f8_c`)

**Figuren (Anzahl Redezeilen):** tomi (7), georgie (4), gideon (3), vivienne (2), bex (1), inya (1), maisie (1), nathan (1), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freshman_cup_won` → Logik in 55e-captains-choice.js, Logik in 93-talk-g2.js, Logik in 93-talk-g5.js, Logik in 93-talk-g6.js
<!-- GEN:END -->
