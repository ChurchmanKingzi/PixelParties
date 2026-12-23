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

**Code-Szenen** (1, zusammen ~1354 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_r3` — 14-14-day1-commons.js:653 · ~1354 Wörter

**Auslöser:**
- aufgerufen von `pl_call3` in `pl_call3` (Tag 1, „Aufruf zu Runde 3“)
- aufgerufen von `pl_fetch3` in `pl_fetch3` (Tag 1, „Zeynep holt Rowan zu Runde 3“)
- aufgerufen von `pl_sit` in `pl_sit` (Tag 1, „Sich selbst an den Feature-Tisch setzen“)
- aufgerufen von `pl_zeynep` in `pl_zeynep` (Tag 1, „Bei Zeynep an der Konsole“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_nathan_played` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“)
- `pl_r2_late` ← `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“)
- `pl_r3_late` ← `pl_fetch3` (Tag 1, „Zeynep holt Rowan zu Runde 3“)
- weiß `maisie_x_humming_box` („She warned the staff that the junction box at Dome 2 hums flat, and n…“) ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_maisie_seen]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); Freetime maisie [wenn nicht !!s.flags[SEEN(id, e)] && !!s.flags["met_" + id] › wenn ni…]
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
- lernt nathan kennen (Nathan Whisper) — wenn $placement_r3 === id
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“), nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“) — wenn $placement_r3 === id
- Affection nathan +1 (A proper game) — wenn $placement_r3 === id › Sieg
- Notiz nathan: „Lost to you in round three of the placements.“ — wenn $placement_r3 === id › Sieg
- Affection nathan +1 (A proper game) — wenn $placement_r3 === id › Niederlage
- Notiz nathan: „Beat you in round three of the placements.“ — wenn $placement_r3 === id › Niederlage
- nathan bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn $placement_r3 === id
- lernt baylee kennen (Baylee Halvorsen) — wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- Rowan erfährt baylee_deck („Plays Big Stomp! (Gigantisaurs).“) — wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- Affection baylee +1 (A proper game) — wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Sieg
- Notiz baylee: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Sieg
- Affection baylee +1 (A proper game) — wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Niederlage
- Notiz baylee: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Niederlage
- baylee bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- lernt leona kennen (Leona Helical) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- Rowan erfährt leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“), leona_2 („Her deck wins by taking cards out of the opponent's deck and playing them better than the…“), leona_deck („Plays Borrowed Brilliance (Enigma and Lilly: plays your cards).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- Affection leona +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Sieg
- Notiz leona: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Sieg
- Affection leona +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Niederlage
- Notiz leona: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id › Niederlage
- leona bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $placement_r3 === id
- lernt dmitri kennen (Dmitri Volkov) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- Rowan erfährt dmitri_4 („His deck does nothing until its moon is full, and then does everything.“), dmitri_deck („Plays Sleepless (Lunatic: moon phases).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- Affection dmitri +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- Notiz dmitri: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- Rowan erfährt dmitri_x_insomnia („He has insomnia, and says waiting is the only thing it teaches.“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- Notiz dmitri: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- dmitri bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn $p…
- lernt maisie kennen (Maisie Voltage) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“), maisie_x_northern_talk („She talks broad northern: 'love', 'owt', 'summat', 'me dad'.“), maisie_4 („Her deck is a row of machines that borrow against the future and has to win before the de…“), maisie_deck („Plays Overdraft Mk. III (Debt-O-Trons).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Affection maisie +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz maisie: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz maisie: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- maisie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- lernt hedda kennen (Hedda Njord) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_deck („Plays Elven Vanguard (Elven).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Affection hedda +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz hedda: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz hedda: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- lernt trixie kennen (Trixie Hollis) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“), trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“), trixie_deck („Plays Bzzz-BOOM (Bomblebees).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Affection trixie +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz trixie: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz trixie: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- lernt sammy kennen (Sammy Counts) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“), sammy_deck („Plays Denied (counter control, Natas).“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Affection sammy +1 (A proper game) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz sammy: „Lost to you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- Notiz sammy: „Beat you in round three of the placements.“ — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- sammy bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn nicht $placement_r3 === id › wenn ni…
- +placement_won — wenn PL_W(s, 3) >= 2
- +placement_lost — wenn PL_W(s, 3) < 2
- +placement_unbeaten — wenn PL_W(s, 3) === 3
- +placement_winless — wenn PL_W(s, 3) === 0
- … und 1 weitere

**Figuren (Anzahl Redezeilen):** hana (38), trixie (7), maisie (5), zeynep (5), nathan (4), baylee (3), dmitri (3), hedda (3), leona (3), sammy (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `baylee_deck` („Plays Big Stomp! (Gigantisaurs).“) → `q_tobias_leo_back` (Tag 21–92, „Keeley IX – LEO in Filzstift“)
- `placement_won` → `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“), `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_victoria` (Tag 1, „Victoria unter dem Sonnenschirm“), +7
- `placement_lost` → `meet_eberhart` (Tag 1, „Eberhart – Koffer stapeln, Narbe, Mischen unter Blicken“), `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_sunny` (Tag 1, „Sunny auf der Reling“), +3
<!-- GEN:END -->
