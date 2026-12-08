---
id: or_terraces
title: Die Terraces am Eröffnungsmorgen
day: 2
time: "08:10"
block: Ladder-Tafel
strand: spine
duty: optional
thread: ladder
covers: [or_terraces, or_terr_dom, or_terr_kenji, or_terr_priya, or_terr_zeynep]
status: ok
---

# Die Terraces am Eröffnungsmorgen

## Kurzfassung
Geht Rowan zwischen 08:10 und 08:50 zu den Duel Terraces, sieht er Dom, Kenji und Priya je eine Schlange von Herausforderern abarbeiten, während die First-Years nur am Geländer stehen. Er kann Dom (der sich vorstellt), Kenji, Priya und Zeynep an ihrem Tisch kurz ansprechen.

## Festgelegt
- Die Terraces: gestreifte Markisen, jeder Tisch besetzt, drei Schlangen.
  - Dom ist ein ordentlicher Junge in gebügelter roter Jacke mit Bleistift hinter dem Ohr und sagt vor jedem Ergebnis „Objectively“ (`dom_habit`).
  - Kenji trinkt einen Energydrink und spielt so schnell, dass seine Gegner prüfen, ob sie dran sind. Er sagt „GG“, ohne aufzusehen (`kenji_habit`).
  - Priya trägt einen Bogenschützen-Armschutz, nimmt in jedem Zug drei langsame Atemzüge und sagt nach dem Sieg nur „Fair.“ (`priya_habit`).
- Aus dem unteren Block steht niemand an: Die drei stehen weit oben, und „twenty places is twenty places“.
- Kennt Rowan Inya, arbeitet sie eine Liste auf ihrem Handrücken ab (`inya_x_ladder_plan`).
- Gespräche:
  - `or_terr_dom`: Rowan lernt Dominic Achterberg kennen (`met_dom`, `dom_1`): „Achterberg. Vice-captain. … Objectively, you'll move before Friday. The direction is up to you.“
  - `or_terr_kenji` bringt `kenji_habit`; bei `or_terr_priya` stört Rowan sie nicht.
  - `or_terr_zeynep` (ab 08:15): „Signed and stamped, or it did not happen.“ Am Eröffnungsmorgen stempelt sie hier; ab morgen sitzt sie mittags in den Domes, nachmittags in der Arena und abends auf den Terraces (`zeynep_1`).
- Hat Rowan gleich gegen Magnus gespielt, entfällt die Szene.

## Ton
Beobachtend und flott: drei Spielstile in drei Sätzen.

## Offene Fäden
- Dom, Kenji und Priya treten um 15:00 beim ersten Battle-Team-Training wieder auf (`bt_practice`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~259 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_terraces` — 50-orientation.js:500 · ~155 Wörter
- `or_terr_dom` — 50-orientation.js:512 · ~28 Wörter
- `or_terr_kenji` — 50-orientation.js:516 · ~25 Wörter
- `or_terr_priya` — 50-orientation.js:519 · ~19 Wörter
- `or_terr_zeynep` — 50-orientation.js:522 · ~32 Wörter

**Auslöser:**
- Ereignis `or_terraces` → `or_terraces`, Tag 2 08:10–08:50

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt dom_habit („prefacing a judgment with 'Objectively'“), priya_habit („'Fair.' — her highest praise“) (`or_terraces`)
- Rowan erfährt inya_x_ladder_plan („On the ladder she means to take on whoever is twenty places above her, every day.“) — wenn !!s.flags["met_" + id] (`or_terraces`)
- lernt dom kennen (Dominic Achterberg) (`or_terr_dom`)
- Rowan erfährt dom_1 („He keeps statistics on every ranked player in the Academy and will tell you yours.“) (`or_terr_dom`)
- Rowan erfährt kenji_habit („'GG' to end a conversation as well as a match“) (`or_terr_kenji`)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“) (`or_terr_zeynep`)

**Figuren (Anzahl Redezeilen):** dom (2), zeynep (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
