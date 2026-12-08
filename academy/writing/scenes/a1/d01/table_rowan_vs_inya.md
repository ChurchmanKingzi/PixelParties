---
id: table_rowan_vs_inya
title: Rowan gegen Inya am Messingtisch
day: 1
time: 
block: Fähre (Lounge)
strand: spine
duty: branch
thread: ferry-table
covers: [table_rowan_vs_inya]
status: ok
---

# Rowan gegen Inya am Messingtisch

## Kurzfassung
Gideon räumt den Tisch „for the demonstration“, und Rowan spielt vor dem halben Schiff gegen Inya – mit zitternden Händen, was sie sofort sieht. Gewinnt Rowan, bleibt der Tisch für Inya trotzdem zu, und Rowan kann Gideon nun selbst fordern, Inya trösten oder schweigen; verliert er, ist Inya qualifiziert und spielt sofort gegen Gideon.

## Festgelegt
- Erstes Spiel Rowans an einem echten Tisch vor Publikum; Dauer ~25 Minuten. Gideon setzt sich mit gefalteten Händen auf die nächste Bank; stellt sich vor, falls noch nicht geschehen (`met_gideon`). Tomi schreibt im Binder mit.
- Inya sagt laut: „You're shaking.“ – Inya und Gideon haben Rowans zitternde Hände gesehen. Inyas Hände zittern dagegen nicht mehr.
- Vor dem Spiel: Rowan gibt die Nervosität zu (`told_inya_nerves`; Inya: „I'd rather you told me. Don't let me win.“), verspricht, so hart wie möglich zu spielen (Inya +2), oder schweigt.
- Gideon, Inya, Tomi und Magnus sehen Rowans Deck (Gather That Storm); `gideon_scouts_rowan`.
- Rowan gewinnt (`rowan_beat_inya`, Inya −1): Inya: „Rude. Accurate, but rude.“ Gideon lässt den Tisch für sie geschlossen („A loss to him is not a win over anybody“); Inya nimmt ihm das vor dem Saal übel (−2). Das ganze Lounge-Publikum hat Rowans Tischspiel gesehen. Danach:
  - Gideon fordern („Here he is“): `gideon_challenge_said` → `table_challenge_gideon` (die Zeit des ersten Spiels läuft mit).
  - Inya sagen, sie habe gut gespielt und er liege falsch: „Don't be nice. I'll cry. I don't have time.“ Inya +4; `ferry_table_denied`, `table_resolved` → Abrechnung (`table_payout`).
  - Schweigen: `ferry_table_denied`, `table_resolved` → `table_payout`.
- Rowan verliert (`rowan_lost_to_inya`, `inya_qualified`, Inya +3): „I win. I actually — I beat the Wildcard.“ Gideon öffnet den Tisch für sie, „Four cases, as discussed“ → sofort `table_inya_vs_gideon`. Alle in der Lounge haben gesehen, dass der Wildcard gegen Inya verloren hat.

## Ton
Angespannte Schaukampf-Stimmung, der Salon als Menge um einen Straßenkampf; Inya trägt die Szene mit kurzen, scharfen Sätzen, Gideon mit eisiger Höflichkeit. Kein Witz im Moment der Niederlage, nur ein kleines privates Staunen.

## Offene Fäden
- `rowan_beat_inya` / `rowan_lost_to_inya` prägen Inyas Haltung weit über Tag 1 (Rückgriffe Tag 2 `rl_teammates`, Tag 3 `tod_night`).
- Inyas Groll auf Gideon, der ihr nach Rowans Sieg den Tisch weiter verweigert (`ferry_table_denied`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~499 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_rowan_vs_inya` — 33-lounge-a.js:1780 · ~499 Wörter

**Auslöser:**
- aufgerufen von `lounge_first` in `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- aufgerufen von `inya_finds_rowan` in `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gideon` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“); `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“) [Option „"Nobody asked you."“ › wenn !met_gideon]; +4
- `table_resolved` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“); +1

**Entscheidungen des Spielers:**
- Auswahl
  - „"I am. It happens when people are watching. It'll settle once the first card goes down."“
  - „"Yes. But I'm going to play you as hard as I can. You've earned that."“
  - „Say nothing and shuffle.“
- „What do you do?“ [Sieg]
  - „"Then play me, Gideon. You wanted to see the Wildcard. Here he is."“
  - „Turn to Inya and tell her that she played a good game and that he is wrong.“
  - „Say nothing and let the room drift apart.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +inya_engaged
- lernt gideon kennen (Gideon Pryce)
- inya, gideon bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“)
- +told_inya_nerves
- $aff_inya += 2
- +gideon_scouts_rowan
- gideon, inya, tomi, magnus bezeugen rowan_deck („Plays Gather That Storm!.“)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — Sieg
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — Sieg
- Haltung inya→gideon -2 (Kept the table closed to her after her loss, in front of th…) — Sieg
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Sieg
- +rowan_beat_inya — Sieg
- $aff_inya += -1 — Sieg
- +rowan_inya_time_done — Sieg
- +gideon_challenge_said — Sieg
- Rowan erfährt inya_x_dont_be_nice („After a loss she forbids anyone to be nice about it: "I'll cry, and I don't have time."“) — Sieg
- $aff_inya += 4 — Sieg
- +ferry_table_denied — Sieg
- +table_resolved — Sieg
- +inya_qualified — Niederlage
- +rowan_lost_to_inya — Niederlage
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — Niederlage
- $aff_inya += 3 — Niederlage

**Figuren (Anzahl Redezeilen):** inya (11), gideon (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_engaged` → Logik in 00-world.js
- `rowan_beat_inya` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `ferry_table_denied` → `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
- `table_resolved` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), +11
- `rowan_lost_to_inya` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
<!-- GEN:END -->
