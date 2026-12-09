---
id: placement_call
title: Aufruf und Runde 1 gegen Rana
day: 1
time: "13:30"
block: Placement-Nachmittag
strand: spine
duty: mandatory
thread: placement
covers: [placement_call, placement_duel]
status: ok
---

# Aufruf und Runde 1 gegen Rana

## Kurzfassung
Um halb zwei werden alle 38 First-Years gleichzeitig zu den Placements gerufen: drei Runden Schweizer System an zwanzig Tischen in zwei Domes. Rowan spielt am Feature-Tisch in Dome 2 unter Ms. Kirishima gegen Rana, unter den Augen von Santángel und Coach Delgado, und seine Hände zittern.

## Festgelegt
- Auslöser: um 13:30 (die Uhr wird an Tag 1 notfalls auf 13:30 zurückgesetzt). Ist Rowan nicht bei den Domes, holt ihn Tomi im Laufschritt (`placement_call`); steht er schon dort, läutet Zeynep die Handglocke (drei Schläge). Tomi: „Ten Smug Coins on you not throwing up.“ Rowan hat den ganzen Tag nicht daran gedacht.
- Alle Wohnheime zusammen („no favorites“), 38 First-Years, 20 Tische (je zehn in Dome 1 und 2), drei Runden Swiss, zwanzig Minuten Uhr plus fünf Extrazüge. Rowan spielt jede Runde am Feature-Tisch von Dome 2 (blauer Teppich, eigener Lichtring, Richterstuhl). Etwa vierzig Upper Years sitzen auf den Bänken.
- Rowan lernt hier kennen: **Ms. Kirishima** (Hana; „Rules and Judging“; rote Brille, schwarze Schiene am rechten Handgelenk; „It is not an examination. It is a measurement.“), **Zeynep** (Stempel an der Hüfte, Ledger), **Rana Marika** (zwei Zöpfe mit roten Schleifen, grauer Nietenkragen), **Coach Delgado** (Rox, Stoppuhr, klickt sie nicht). Professor Santángel steht stumm in der Tür (Weltfinalisten-Ring) und geht nach genau vier Minuten.
- Hana kündigt Rana vor den Bänken als „Repeating year“ an (Rana −1 gegenüber Hana). Kannte Rowan Rana schon: „…You. Of course it's you.“
- Rowans Hände zittern sichtbar (Rox weiß es). Wahl: verstecken (`nerve_hid`; Hana: „hands where the table may see them“), offen aussprechen (`nerve_admitted`, Hana +2, Rox +2; alle Anwesenden hören es; „Stating a problem aloud is the first step in resolving it.“) oder nur auf die Karten schauen (`nerve_cards`).
- Deck-Check: Hana liest Rowans Deck (Zählung live); registriert als „Gather That Storm!“, Wildcard Qualifier, Prize Print, durchgehend Common, ungesleevt. Abweichungen vom registrierten Deck oder Umbenennung werden notiert, nicht bestraft. „Sleeves by Friday, Mr. Vance. That is not a penalty. It is a forecast.“ Setzt `deck_remark_hana`, `hana_checked_print`, `rowan_commons_seen`.
- Duell `placement_rana`: Sieg → `placement_rana_won` („It was good. Don't say anything.“, Rana +2); Niederlage → Rana „…Good game.“ (+1). Ranas Kernkarte ist Cybug LOCUST.
- Rowans Spiel dauert acht Minuten; sein Tisch geht als erster aus. Rowans Deck gilt ab hier als bekannt schnell (`rowan_x_fast_deck`). Runde 2 wird gepaart, wenn alle Tische fertig sind, und fünf Minuten danach aufgerufen. Rowan darf den Dome verlassen, nicht aber außer Hörweite gehen. Danach beginnt Pause 1 (`pl_phase` = p1).

## Ton
Angespannt, hell, akustisch überdeutlich (jedes Flüstern trägt). Hanas Präzision ist kühl, aber nicht kalt; Rowans Zittern wird nüchtern und ohne Selbstmitleid beschrieben.

## Offene Fäden
- Santángel hat Rowan beobachtet und schweigt.
- Rox hat die Stoppuhr nicht geklickt und Rowans Hände gesehen.
- „Sleeves by Friday“.
- Ranas Groll gegen Santángel (vertieft in Pause 1).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~1927 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_call` — 14-14-day1-commons.js:363 · ~322 Wörter
- `placement_duel` — 14-14-day1-commons.js:410 · ~1605 Wörter

**Auslöser:**
- Ereignis `placement_call` → `placement_call`, Tag 1 13:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; +6
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- `met_rana` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you.…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"Why are you sitting all the way out he…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]; +5
- $pl_end1 ← (Motor/Hülle oder nie gesetzt)
- $placement_r2 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `placement_duel` Auswahl
  - „Hide them under the table and breathe.“
  - „"My hands shake. It will pass once the first card goes down."“
  - „Look only at the cards.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn nicht PL_HERE(s) (`placement_call`)
- Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“) — wenn PL_HERE(s) (`placement_call`)
- Rowan erfährt hana_3 („She wears a brace on her right wrist and shuffles left-handed.“) (`placement_duel`)
- Rowan erfährt hana_x_rules_judging („She teaches Rules and Judging and judged the first-year placements at the feature table.“) (`placement_duel`)
- Rowan erfährt hana_like_1 („Correct terminology and clean play“), hana_1 („She is the youngest instructor at the Academy and by far the strictest about procedure.“) (`placement_duel`)
- Rowan erfährt rana_1 („She is the only student of last year's intake who was held back.“) (`placement_duel`)
- Haltung rana→hana -1 (Announced her as a repeating year in front of the benches) (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“) — wenn !(met_rana) › wenn !met_rana (`placement_duel`)
- Rowan erfährt santangel_3 („He wears his finalist's ring and turns it when a student makes the mistake he made.“) (`placement_duel`)
- rox erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“), rowan_deck („Plays Gather That Storm!.“) (`placement_duel`)
- +rowan_commons_seen (`placement_duel`)
- +deck_remark_hana (`placement_duel`)
- +hana_checked_print (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“), rana_deck („Plays Debug Mode (Cybugs).“) — Sieg (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_beat_rana („He beat Rana Marika in the first round of the placements.“) — Sieg (`placement_duel`)
- +placement_rana_won — Sieg (`placement_duel`)
- Affection rana +2 (Respected the game) — Sieg (`placement_duel`)
- Rowan erfährt rana_habit („a muttered 'whatever' to close a subject she cares about“), rana_deck („Plays Debug Mode (Cybugs).“) — Niederlage (`placement_duel`)
- 5 Anwesende bezeugen rowan_x_lost_to_rana („He lost to Rana Marika in the first round of the placements.“) — Niederlage (`placement_duel`)
- Affection rana +1 (Won without gloating) — Niederlage (`placement_duel`)
- hana, zeynep, santangel, rana bezeugen rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“) (`placement_duel`)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) (`placement_duel`)
- Rowan erfährt zeynep_like_2 („People who sign on the correct line“) — wenn s.duels["placement_rana"] === "won" (`placement_duel`)
- lernt zeynep kennen (Zeynep) (`placement_duel`)
- lernt rana kennen (Rana Marika) (`placement_duel`)
- lernt hana kennen (Ms. Kirishima) (`placement_duel`)
- lernt rox kennen (Coach Delgado) (`placement_duel`)

**Figuren (Anzahl Redezeilen):** hana (37), rana (7), tomi (6), zeynep (5), rox (0)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `nerve_admitted` → `meet_anni` (Tag 1, „Anni und das rote Register“)
- `rowan_commons_seen` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
<!-- GEN:END -->
