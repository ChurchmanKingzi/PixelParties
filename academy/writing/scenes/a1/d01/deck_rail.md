---
id: deck_rail
title: An der Bugreling
day: 1
time: 
block: Fähre (Deck)
strand: spine
duty: optional
thread: ferry-finds
covers: [deck_rail]
status: ok
---

# An der Bugreling

## Kurzfassung
Rowan stützt sich auf die nasse Bugreling und sieht die Insel je nach Uhrzeit als Fleck, als Vulkan mit Leuchtturm oder schon mit Bucht, Pier und Dächern. Er redet sich Mut zu und findet beim ersten Mal zwei eingeklemmte Smug Coins.

## Festgelegt
- Inselansicht nach Uhrzeit: vor 09:00 nur ein Fleck; 09:00–10:00 grauer Kegel mit Rauchfaden, Dschungel bis zum hellen Sand, weißer Punkt = Leuchtturm; ab 10:00 Bucht, Pier, niedrige Dächer und ein weißes Gebäude auf dem Hügel.
- Rowans Gedanke: „Today I will be on a real table, in front of real people.“ (die Placement-Duelle sind am selben Nachmittag).
- Mit Nathan: „we're going to live on a MOUNTAIN!“, Baylee: „It has smoke on it.“ Ohne `follow_nathan` hört Rowan Nathan im Hintergrund von „the plate“ erzählen.
- Einmalig: Rowan findet zwischen zwei Planken beim Rettungsring zwei Smug Coins (+2 Münzen, `found_rail_coins`).

## Ton
Atmosphärisch-ruhig mit Selbstberuhigung („I will be fine. I will be fine.“); Nathan bricht die Stille.

## Offene Fäden
- Nathans „plate“-Geschichte (Running Gag, vgl. Baylees „Wait for the dog“ in `meet_baylee`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~188 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `deck_rail` — 10-10-ferry-deck.js:362 · ~188 Wörter

**Auslöser:**
- Platz `ferry_deck` → `deck_rail`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +found_rail_coins — wenn nicht !(!found_rail_coins)

**Figuren (Anzahl Redezeilen):** baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
