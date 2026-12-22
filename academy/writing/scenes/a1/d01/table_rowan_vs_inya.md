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
- `table_rowan_vs_inya` — 33-lounge-a.js:1788 · ~499 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_inya` in `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“)
- aufgerufen von `lounge_first` in `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- aufgerufen von `inya_finds_rowan` in `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_gideon` ← `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; +21
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved)]; +1

**Entscheidungen des Spielers:**
- Auswahl [wenn !(table_resolved)]
  - „"I am. It happens when people are watching. It'll settle once the first card goes down."“
  - „"Yes. But I'm going to play you as hard as I can. You've earned that."“
  - „Say nothing and shuffle.“
- „What do you do?“ [wenn !(table_resolved) › Sieg]
  - „"Then play me, Gideon. You wanted to see the Wildcard. Here he is."“
  - „Turn to Inya and tell her that she played a good game and that he is wrong.“
  - „Say nothing and let the room drift apart.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +inya_engaged — wenn !(table_resolved)
- lernt gideon kennen (Gideon Pryce) — wenn !(table_resolved)
- inya, gideon bezeugen rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) — wenn !(table_resolved)
- +gideon_scouts_rowan — wenn !(table_resolved)
- gideon, inya, tomi, magnus bezeugen rowan_deck („Plays Gather That Storm!.“) — wenn !(table_resolved)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — wenn !(table_resolved) › Sieg
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — wenn !(table_resolved) › Sieg
- Haltung inya→gideon -2 (Kept the table closed to her after her loss, in front of th…) — wenn !(table_resolved) › Sieg
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — wenn !(table_resolved) › Sieg
- +rowan_beat_inya — wenn !(table_resolved) › Sieg
- $aff_inya += -1 — wenn !(table_resolved) › Sieg
- +inya_qualified — wenn !(table_resolved) › Niederlage
- +rowan_lost_to_inya — wenn !(table_resolved) › Niederlage
- 9 Anwesende bezeugen rowan_x_ferry_table („How his game at the ferry lounge table went (against Inya or Gideon, …“) — wenn !(table_resolved) › Niederlage
- $aff_inya += 3 — wenn !(table_resolved) › Niederlage

**Figuren (Anzahl Redezeilen):** inya (11), gideon (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_engaged` → Logik in 00-world.js
- weiß `inya_dislike_1` („Being let win, or 'going easy'“) → `date_inya` (Tag 5, „Das Date mit Inya“)
- `rowan_beat_inya` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `ferry_table_denied` → `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“)
- `table_resolved` → `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `table_vouch` (Tag 1, „Rowan bürgt für Inya“), `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“), `bridge_overlook` (Tag 1, „Von der Brückennock über das Schiff“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), +11
- `rowan_lost_to_inya` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“), `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“)
<!-- GEN:END -->
