---
id: placement_r3
title: Placement Runde 3
day: 1
time: "15:13"
block: Placement-Nachmittag
strand: spine
duty: mandatory
thread: placement
covers: [placement_r3]
status: ok
---

# Placement Runde 3

## Kurzfassung
Die letzte Runde: elf Schritte von der Tür zum Stuhl. Rowans Gegnerin oder Gegner kommt aus der Commons-Reihe oder deren Umfeld (Nathan, Baylee, Leona, Dmitri, Maisie, Hedda, Trixie oder Sammy). Danach steht seine Bilanz fest, der Rang aber noch nicht.

## Festgelegt
- Läuft auf jedem Pfad.
- Hana zur Pünktlichkeit: zweimal zu spät („Late twice is a habit, and a habit is a matter for this office.“), nur jetzt zu spät, oder jetzt pünktlich nach Verspätung in Runde 2 (kleines Häkchen auf dem Klemmbrett).
- Nathan als Gegner: „ROWAN! It's ME! Bungalow seven, table one!“ (Hana: „Mr. Whisper. Indoor voice.“). Baylee: „Sky's yours.“ Leona spielt Rowans Karten. Dmitris Deck „waits for the full moon“. Maisie: „Robots on credit, love.“
- Setzt `placement_wins` (0–3), `placement_won` (≥2), `placement_lost` (<2), `placement_unbeaten` (3), `placement_winless` (0).
- Zeynep: „Your rank, when every table is done. Not before.“ Hana: Tiebreaks sind die Ergebnisse der Gegner. Danach Pause 3 (`pl_phase` = p3).

## Ton
Ruhiger, erschöpfter; das Gewicht jedes Spiels ist allen bewusst.

## Offene Fäden
- Der Rang kommt erst mit `pl_final`.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1268 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_r3` — 14-14-day1-commons.js:933 · ~1268 Wörter

**Auslöser:**
- aufgerufen von `pl_call3` in `pl_call3` (Tag 1, „Aufruf zu Runde 3“)
- aufgerufen von `pl_fetch3` in `pl_fetch3` (Tag 1, „Zeynep holt Rowan zu Runde 3“)
- aufgerufen von `pl_sit` in `pl_sit` (Tag 1, „Sich selbst an den Feature-Tisch setzen“)
- aufgerufen von `pl_zeynep` in `pl_zeynep` (Tag 1, „Bei Zeynep an der Konsole“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl_r2_late` ← `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“)
- `pl_r3_late` ← `pl_fetch3` (Tag 1, „Zeynep holt Rowan zu Runde 3“)
- $pl_end3 ← (Motor/Hülle oder nie gesetzt)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- $placement_r3 ← (Motor/Hülle oder nie gesetzt)
- $placement_wins ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection hana -1 (Late to the table) — wenn pl_r3_late
- Rowan erfährt hana_dislike_7 („Lateness“) — wenn pl_r3_late
- hana, zeynep bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn pl_r3_late
- lernt nathan kennen (Nathan Whisper)
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“), nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“)
- Affection nathan +1 (A proper game) — Sieg
- Notiz nathan: „Lost to you in round three of the placements.“ — Sieg
- Affection nathan +1 (A proper game) — Niederlage
- Notiz nathan: „Beat you in round three of the placements.“ — Niederlage
- nathan bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt baylee kennen (Baylee Halvorsen)
- Rowan erfährt baylee_deck („Plays Big Stomp! (Gigantisaurs).“)
- Affection baylee +1 (A proper game) — Sieg
- Notiz baylee: „Lost to you in round three of the placements.“ — Sieg
- Affection baylee +1 (A proper game) — Niederlage
- Notiz baylee: „Beat you in round three of the placements.“ — Niederlage
- baylee bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt leona kennen (Leona Helical)
- Rowan erfährt leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“), leona_2 („Her deck wins by taking cards out of the opponent's deck and playing them better than the…“), leona_deck („Plays Borrowed Brilliance (Enigma and Lilly: plays your cards).“)
- Affection leona +1 (A proper game) — Sieg
- Notiz leona: „Lost to you in round three of the placements.“ — Sieg
- Affection leona +1 (A proper game) — Niederlage
- Notiz leona: „Beat you in round three of the placements.“ — Niederlage
- leona bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt dmitri kennen (Dmitri Volkov)
- Rowan erfährt dmitri_4 („His deck does nothing until its moon is full, and then does everything.“), dmitri_deck („Plays Sleepless (Lunatic: moon phases).“)
- Affection dmitri +1 (A proper game) — Sieg
- Notiz dmitri: „Lost to you in round three of the placements.“ — Sieg
- Rowan erfährt dmitri_x_insomnia („He has insomnia, and says waiting is the only thing it teaches.“) — Niederlage
- Affection dmitri +1 (A proper game) — Niederlage
- Notiz dmitri: „Beat you in round three of the placements.“ — Niederlage
- dmitri bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt maisie kennen (Maisie Voltage)
- Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“), maisie_x_northern_talk („She talks broad northern: 'love', 'owt', 'summat', 'me dad'.“), maisie_4 („Her deck is a row of machines that borrow against the future and has to win before the de…“), maisie_deck („Plays Overdraft Mk. III (Debt-O-Trons).“)
- Affection maisie +1 (A proper game) — Sieg
- Notiz maisie: „Lost to you in round three of the placements.“ — Sieg
- Affection maisie +1 (A proper game) — Niederlage
- Notiz maisie: „Beat you in round three of the placements.“ — Niederlage
- maisie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt hedda kennen (Hedda Njord)
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_deck („Plays Elven Vanguard (Elven).“)
- Affection hedda +1 (A proper game) — Sieg
- Notiz hedda: „Lost to you in round three of the placements.“ — Sieg
- Affection hedda +1 (A proper game) — Niederlage
- Notiz hedda: „Beat you in round three of the placements.“ — Niederlage
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt trixie kennen (Trixie Hollis)
- Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“), trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“), trixie_deck („Plays Bzzz-BOOM (Bomblebees).“)
- Affection trixie +1 (A proper game) — Sieg
- Notiz trixie: „Lost to you in round three of the placements.“ — Sieg
- Affection trixie +1 (A proper game) — Niederlage
- Notiz trixie: „Beat you in round three of the placements.“ — Niederlage
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt sammy kennen (Sammy Counts)
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“), sammy_deck („Plays Denied (counter control, Natas).“)
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — Sieg
- Affection sammy +1 (A proper game) — Sieg
- Notiz sammy: „Lost to you in round three of the placements.“ — Sieg
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — Niederlage
- Affection sammy +1 (A proper game) — Niederlage
- … und 7 weitere

**Figuren (Anzahl Redezeilen):** hana (38), zeynep (5), baylee (3), dmitri (3), hedda (3), leona (3), maisie (3), nathan (3), sammy (3), trixie (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `placement_won` → `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), +10
- `placement_lost` → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), +3
<!-- GEN:END -->
