---
id: table_settle
title: Der Behelfstisch an der Kombüse
day: 1
time: 
block: Fähre
strand: spine
duty: branch
thread: ferry-table
covers: [table_settle]
status: ok
---

# Der Behelfstisch an der Kombüse

## Kurzfassung
Mit Noors Charta-Auslegung im Rücken baut Rowan aus zwei Bänken, einer Reisetasche und einer Jacke einen zweiten Tisch an der Kombüse und fordert Gideon öffentlich auf, dort ohne Einsatz gegen Inya zu spielen. Gideon nimmt an, Livvie führt Protokoll, Inya verliert knapp, und niemand trägt Gepäck.

## Festgelegt
- Läuft nur, wenn der Tisch noch nicht entschieden ist und Noor die Plakette ausgelegt hat (`noor_ruled`); sonst nur Rowans Gedanke, dass jemand an Bord die Regel besser kennt. Aufruf aus den Fährgesprächen mit Gideon oder Noor.
- Noor: „To be precise —“ (ihre Floskel, `noor_habit`); man darf die Lukenseite nutzen, die Bänke sind festgeschraubt, man braucht eine Tasche. Vor dem ganzen Saal urteilt sie: „a winner who declines every challenger has not defended the seat.“ Rowan weiß, dass Noor die Charta auswendig kennt (`noor_1`). Gideon nimmt ihr das übel (Haltung gideon→noor −1).
- Inya: „That's the worst table I've ever seen.“ – setzt sich trotzdem.
- Gideon: „I do not play for nothing.“ (`gideon_x_never_for_nothing`); Rowan: „Then play for the room.“ Gideon lächelt erstmals echt („How resourceful.“), zieht die Handschuhe aus (`gideon_1`) und setzt sich.
- Livvie (dünnes Mädchen mit Klemmbrett) bietet sich als neutrale Protokollführerin an, eine Münze pro Spieler (`livvie_12`); Gideon zahlt zwei Münzen, Inya nimmt ihre zurück und zahlt selbst; Livvie schreibt beide Namen alphabetisch. Ohne `met_livvie` bleibt sie namenlos („Girl with a clipboard“).
- Das Spiel: 20 Minuten, „quite good“; Inya wartet Gideon sechs Züge lang aus, er greift schließlich zuerst an, und sie verliert „by the width of a single rabbit“. Inya: „Rematch“, Gideon: „I should be delighted.“ Rowan kennt Inyas Hasendeck (`inya_deck`).
- Folgen: `ferry_table_settled`, `table_resolved`; niemand trägt Gepäck. Gideon, Inya und Noor wissen, dass Rowan den zweiten Tisch gebaut hat (`rowan_x_built_table`). Inya +4, Gideon +2, Noor +3. Haltungen: inya→gideon +1, gideon→inya +1, inya→noor +1. Danach `table_payout` (Wetten ungültig).

## Ton
Leise Diplomatie mit kleiner Triumphpointe; Noor trocken-genau mit einem Hauch Freude, Gideon kühl, aber erstmals ehrlich amüsiert. Das Spiel selbst wird nur im Bericht erzählt.

## Offene Fäden
- Vereinbarte Revanche Inya gegen Gideon.
- Gideon greift hier ausnahmsweise zuerst an – Gegenstück zu „never attacks first“; spätere Szenen sollten das nicht als unmöglich darstellen.
- Livvies Schiedsrichter-Dienst für eine Münze.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~455 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `table_settle` — 11-11-ferry-lounge.js:2593 · ~455 Wörter

**Auslöser:**
- aufgerufen von `ferry_gideon` in `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- aufgerufen von `ferry_noor` in `meet_noor` (Tag 1, „Noor und Artikel sieben“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_livvie` ← `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“); `pl_r2_opponents` (Tag 1, „Pause 2: Gespräche vor den Domes“); +3
- `noor_ruled` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"What does 'winner stays' on that plate actually mean? Does h…]
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Sieg]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [Niederlage]; `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“); +1

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt noor_habit („'To be precise —' before a correction“)
- Rowan erfährt noor_1 („She knows the Academy Charter's nine articles by heart and runs a Thursday-evening readin…“)
- Haltung gideon→noor -1 (She ruled against him in front of the whole lounge.)
- Rowan erfährt gideon_x_never_for_nothing („He does not play for nothing; a game needs a stake or an audience.“)
- Rowan erfährt gideon_habit („a silken 'How resourceful.'“)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“)
- Rowan erfährt livvie_12 („She offers to referee or mediate other people's arguments, neutral and with a pen, for a …“)
- Rowan erfährt inya_deck („Plays Hop & Pop (bunnies).“), inya_like_1 („Being beaten honestly, and rematched immediately“)
- Haltung inya→gideon +1 (He finally played her and agreed to a rematch.)
- Haltung gideon→inya +1 (She waited him out for six turns at the table.)
- Haltung inya→noor +1 (Her ruling got Inya the game she had waited for.)
- +ferry_table_settled
- +table_resolved
- gideon, inya, noor bezeugen rowan_x_built_table („He built a makeshift second table in the ferry lounge so that Gideon …“)
- $aff_inya += 4
- $aff_gideon += 2
- $aff_noor += 3

**Figuren (Anzahl Redezeilen):** noor (4), gideon (3), livvie (2), inya (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ferry_table_settled` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `table_payout` (Tag 1, „Tomi zahlt die Wetten aus“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“), +2
- `table_resolved` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“), `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“), `meet_tomi` (Tag 1, „Tomi und sein Buch“), `meet_magnus` (Tag 1, „Magnus, Nummer sechs“), +11
<!-- GEN:END -->
