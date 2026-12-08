---
id: placement_r2
title: TODO
day: 1
time: "14:30"
block: 
strand: spine
duty: optional
covers: [placement_r2]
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

**Code-Szenen** (1, zusammen ~1577 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `placement_r2` — 14-14-day1-commons.js:893 · ~1577 Wörter

**Auslöser:**
- aufgerufen von `pl_call2` in `pl_call2` (Tag 1)
- aufgerufen von `pl_fetch2` in `pl_fetch2` (Tag 1)
- aufgerufen von `pl_sit` in `pl_sit` (Tag 1)
- aufgerufen von `pl_zeynep` in `pl_zeynep` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl2_fiona` ← `pl_r2_opponents` (Tag 1)
- `pl_has_locust` ← `pl_find_locust` (Tag 1)
- `pl_locust_back` ← `pl_r1_opponents` (Tag 1) [Option „Give her the Locust from the carpet.“ › wenn pl_has_locust &&…]; `pl_r2_opponents` (Tag 1) [wenn pl_locust_zeynep]
- `pl_r2_late` ← `pl_fetch2` (Tag 1)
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
- lernt freya kennen (Freya Nordlicht)
- Rowan erfährt freya_deck („Plays Glacier (Mischief Militia: freeze).“)
- freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — Sieg
- Affection freya +1 (A proper game) — Sieg
- Notiz freya: „Lost to you in round two of the placements.“ — Sieg
- Affection freya +1 (A proper game) — Niederlage
- Notiz freya: „Beat you in round two of the placements.“ — Niederlage
- freya bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt tobias kennen (Tobias Crowe)
- Rowan erfährt tobias_1 („He has a way of looking a room over that makes people check their pockets.“), tobias_3 („His deck batters you with one fighter while a thief lifts the best card out of your deck.“), tobias_deck („Plays Smash and Grab (Andras, with Sid).“)
- Affection tobias +1 (A proper game) — Sieg
- Notiz tobias: „Lost to you in round two of the placements.“ — Sieg
- Affection tobias +1 (A proper game) — Niederlage
- Notiz tobias: „Beat you in round two of the placements.“ — Niederlage
- tobias bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt fiona kennen (Fiona Blackwood)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“), fiona_habit („a calm remark about mortality offered as small talk“), fiona_deck („Plays The Wheel (Cycling Demons).“)
- Rowan erfährt fiona_4 („Her deck throws its own demons away and brings them back, and it is far stronger than her…“) — Sieg
- Affection fiona +1 (A proper game) — Sieg
- Notiz fiona: „Lost to you in round two of the placements.“ — Sieg
- Rowan erfährt fiona_4 („Her deck throws its own demons away and brings them back, and it is far stronger than her…“), fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“) — Niederlage
- Affection fiona +1 (A proper game) — Niederlage
- Notiz fiona: „Beat you in round two of the placements.“ — Niederlage
- fiona bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt jessica kennen (Jessica Montclair)
- Rowan erfährt jessica_deck („Plays Dowry (Gold & Artifacts, Teocuilatl).“)
- Rowan erfährt jessica_habit („'How lovely', which can mean three different things“) — Sieg
- Affection jessica +1 (A proper game) — Sieg
- Notiz jessica: „Lost to you in round two of the placements.“ — Sieg
- Affection jessica +1 (A proper game) — Niederlage
- Notiz jessica: „Beat you in round two of the placements.“ — Niederlage
- jessica bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt noor kennen (Noor Al-Sayed)
- Rowan erfährt noor_deck („Plays Countdown (Doom Clock).“)
- Affection noor +1 (A proper game) — Sieg
- Notiz noor: „Lost to you in round two of the placements.“ — Sieg
- Rowan erfährt noor_habit („'To be precise —' before a correction“) — Niederlage
- Affection noor +1 (A proper game) — Niederlage
- Notiz noor: „Beat you in round two of the placements.“ — Niederlage
- noor bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt hedda kennen (Hedda Njord)
- Rowan erfährt hedda_1 („She carries a megaphone and uses it at breakfast.“), hedda_6 („Her deck is a forest that defends itself, and she will not add a card she thinks is cruel.“), hedda_deck („Plays Elven Vanguard (Elven).“)
- Affection hedda +1 (A proper game) — Sieg
- Notiz hedda: „Lost to you in round two of the placements.“ — Sieg
- Affection hedda +1 (A proper game) — Niederlage
- Notiz hedda: „Beat you in round two of the placements.“ — Niederlage
- hedda bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt trixie kennen (Trixie Hollis)
- Rowan erfährt trixie_habit („breaking off to greet a passing bee, moth or beetle“), trixie_4 („Her deck is a swarm of bees that explode, and she apologizes to each one.“), trixie_deck („Plays Bzzz-BOOM (Bomblebees).“)
- Affection trixie +1 (A proper game) — Sieg
- Notiz trixie: „Lost to you in round two of the placements.“ — Sieg
- Affection trixie +1 (A proper game) — Niederlage
- Notiz trixie: „Beat you in round two of the placements.“ — Niederlage
- trixie bezeugen rowan_deck („Plays Gather That Storm!.“), rowan_x_fast_deck („His deck is very fast; he finishes games long before most tables.“), rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all…“)
- lernt sammy kennen (Sammy Counts)
- Rowan erfährt sammy_1 („He wears a long black coat over his uniform in all weathers and has never been seen to ta…“), sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“), sammy_x_two_voices („He puts on a low, ominous voice; his real one is ordinary, sweet and northern, and jumps …“), sammy_deck („Plays Denied (counter control, Natas).“)
- … und 15 weitere

**Figuren (Anzahl Redezeilen):** hana (43), anni (3), fiona (3), freya (3), hedda (3), jessica (3), noor (3), sammy (3), tobias (3), trixie (3), zeynep (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_locust_zeynep` → `pl_r2_opponents` (Tag 1)
- weiß `fiona_4` („Her deck throws its own demons away and brings them back, and it is f…“) → `supper_call` (Tag 1)
<!-- GEN:END -->
