---
id: placement_r2
title: Placement Runde 2
day: 1
time: "14:29"
block: Placement-Nachmittag
strand: spine
duty: mandatory
thread: placement
covers: [placement_r2]
status: ok
---

# Placement Runde 2

## Kurzfassung
Zweite Runde am selben Feature-Tisch. Je nach Ergebnis gegen Rana spielt Rowan gegen eine von neun festgelegten Gegnerinnen bzw. Gegnern; danach ist er mit 0, 1 oder 2 Siegen wieder als Erster fertig.

## Festgelegt
- Läuft auf jedem Pfad (über `pl_call2`, `pl_sit`, `pl_zeynep` oder `pl_fetch2`).
- Hatte Rowan Ranas Locust gefunden und nicht zurückgegeben, legt er ihn bei Zeyneps Ledger ab (`pl_locust_zeynep`).
- Zu spät (`pl_r2_late`): „Round two was called twelve minutes ago. Thirty-six people sat down on time. I have written down twelve.“ (Hana −1).
- Gegner: nach Sieg gegen Rana einer von Freya, Tobias, Fiona, Jessica, Noor; nach Niederlage einer von Hedda, Trixie, Sammy, Anni (`placement_r2`, über `PL_POOL2`). Jeder Gegner stellt sein Deck mit einem eigenen Satz vor und bekommt eine Sieg- und eine Niederlage-Zeile (je +1, Notiz „Beat you / Lost to you in round two“). Jeder Gegner sieht Rowans Deck (`rowan_x_fast_deck`, `rowan_x_prize_deck`).
- Zeyneps Zettel: 0–2 („The last round counts the same as the first.“), 1–1 („It is not a bad address.“), 2–0 (auf den Bänken führt jemand Rowans Bilanz mit).
- Danach Pause 2 (`pl_phase` = p2); Runde-3-Gegner über `PL_POOL3`.

## Ton
Routinierter als Runde 1; die Hände zittern „more politely“. Die Gegner sind kurze, prägnante Charakterskizzen.

## Offene Fäden
- Die Gegner merken sich das Spiel (Notizen bei jeder Figur).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1581 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_r2` — 14-14-day1-commons.js:611 · ~1581 Wörter

**Auslöser:**
- aufgerufen von `pl_call2` in `pl_call2` (Tag 1, „Aufruf zu Runde 2“)
- aufgerufen von `pl_fetch2` in `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“)
- aufgerufen von `pl_sit` in `pl_sit` (Tag 1, „Sich selbst an den Feature-Tisch setzen“)
- aufgerufen von `pl_zeynep` in `pl_zeynep` (Tag 1, „Bei Zeynep an der Konsole“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl2_fiona` ← `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht !!s.flags[id]]
- `pl_has_locust` ← `pl_find_locust` (Tag 1, „Ranas Locust auf dem Teppich“)
- `pl_locust_back` ← `pl_r1_opponents` (Tag 1, „Pause 1: Gespräche vor den Domes“) [wenn nicht pl1_rana_done › Option „Give her the Locust from the carpe…]; `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“) [wenn nicht pl2_rana_done › wenn pl_locust_zeynep]
- `pl_r2_late` ← `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“)
- $pl_end2 ← (Motor/Hülle oder nie gesetzt)
- $pl_phase ← (Motor/Hülle oder nie gesetzt)
- $placement_r2 ← (Motor/Hülle oder nie gesetzt)
- $placement_r3 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +pl_locust_zeynep — wenn pl_has_locust && !pl_locust_back
- Rowan erfährt hana_dislike_7 („Lateness“) — wenn pl_r2_late
- hana, zeynep bezeugen rowan_x_late_placement („He came late to a placement round, and Ms. Kirishima wrote it down.“) — wenn pl_r2_late
- Affection hana -1 (Late to the table) — wenn pl_r2_late
- lernt freya kennen (Freya Nordlicht) — wenn $placement_r2 === id
- Rowan erfährt freya_deck („Plays Glacier (Mischief Militia: freeze).“) — wenn $placement_r2 === id
- freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — wenn $placement_r2 === id › Sieg
- Affection freya +1 (A proper game) — wenn $placement_r2 === id › Sieg
- Notiz freya: „Lost to you in round two of the placements.“ — wenn $placement_r2 === id › Sieg
- Affection freya +1 (A proper game) — wenn $placement_r2 === id › Niederlage
- Notiz freya: „Beat you in round two of the placements.“ — wenn $placement_r2 === id › Niederlage
- freya bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn $placement_r2 === id
- lernt tobias kennen (Tobias Crowe) — wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“), tobias_3 („His deck batters you with one fighter while a thief lifts the best card out of your deck.“), tobias_deck („Plays Smash and Grab (Andras, with Sid).“) — wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- Affection tobias +1 (A proper game) — wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg
- Notiz tobias: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg
- Affection tobias +1 (A proper game) — wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage
- Notiz tobias: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage
- tobias bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- lernt fiona kennen (Fiona Blackwood) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“), fiona_habit („a calm remark about mortality offered as small talk“), fiona_deck („Plays The Wheel (Cycling Demons).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- Rowan erfährt fiona_4 („Her deck throws its own demons away and brings them back, and it is far stronger than her…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg
- Affection fiona +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg
- Notiz fiona: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Sieg
- Rowan erfährt fiona_4 („Her deck throws its own demons away and brings them back, and it is far stronger than her…“), fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage
- Affection fiona +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage
- Notiz fiona: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id › Niederlage
- fiona bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $placement_r2 === id
- lernt jessica kennen (Jessica Montclair) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- Rowan erfährt jessica_deck („Plays Dowry (Gold & Artifacts, Teocuilatl).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- Rowan erfährt jessica_habit („'How lovely', which can mean three different things. ADDRESS: she calls Rowan 'Mr. Vance'…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- Affection jessica +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- Notiz jessica: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- Notiz jessica: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- jessica bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn $p…
- lernt noor kennen (Noor Al-Sayed) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt noor_deck („Plays Countdown (Doom Clock).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Affection noor +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz noor: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt noor_habit („'To be precise —' before a correction“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz noor: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- noor bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- lernt hedda kennen (Hedda Njord) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_deck („Plays Elven Vanguard (Elven).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Affection hedda +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz hedda: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz hedda: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- lernt trixie kennen (Trixie Hollis) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“), trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“), trixie_deck („Plays Bzzz-BOOM (Bomblebees).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Affection trixie +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz trixie: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz trixie: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- lernt sammy kennen (Sammy Counts) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“), sammy_deck („Plays Denied (counter control, Natas).“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Rowan erfährt sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Affection sammy +1 (A proper game) — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz sammy: „Lost to you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- Notiz sammy: „Beat you in round two of the placements.“ — wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn nicht $placement_r2 === id › wenn ni…
- … und 8 weitere

**Figuren (Anzahl Redezeilen):** hana (43), anni (3), fiona (3), freya (3), hedda (3), jessica (3), noor (3), sammy (3), tobias (3), trixie (3), zeynep (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_locust_zeynep` → `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“)
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) → `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“), `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“), `cup_watch` (Tag 19, „Cup von außen“), `cup_practice` (Tag 16, „Practice Night“)
<!-- GEN:END -->
