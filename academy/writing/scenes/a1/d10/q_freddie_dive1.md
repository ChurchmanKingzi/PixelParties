---
id: q_freddie_dive1
title: Every Creature in the Sea III – The Mermaid's Doily
day: 10-70
time: "07:00"
block: Morgen / The Breakwater
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_dive1, q_freddie_rough]
status: neu
---

# Every Creature in the Sea III – The Mermaid's Doily

## Kurzfassung
Am ruhigen Morgen setzt Freddie Rowan ihre Ersatzmaske auf; Rowan hält sich an ihrer orangen Schwimmboje fest und sieht hinunter, Freddie taucht. Ist das Kreuz falsch: Sand, ein beleidigter Lippfisch, „Well swum“. Ist es richtig: ein Kreis so breit wie ein Wagenrad mit Speichen und Spitzenrand, und in der Mitte ein kleiner weißgefleckter Kugelfisch, der ihn baut.

## Festgelegt
- „When are we diving?“ sagt an einem Vortag eines Sperrtags „Not tomorrow, though. There's a thing on tomorrow.“ statt der Wettervorhersage.
- Freddie taucht nur bei ruhiger See und Tageslicht; Rowan bleibt an der Oberfläche (OPEN O-204). Bei unruhiger See kommt Rowan einmal am Tag zum Molenkopf und denkt nur „No Freddie“ (q_freddie_rough; bei Nebel eigene Zeile).
- Der zweite (und jeder weitere) Tauchgang hat eine kürzere eigene Einleitung (keine wortgleiche Wiederholung); der Satz über das Abschwimmen der Linien richtet sich nach der Zahl der gezogenen Linien (drei/zwei, eine, keine).
- Falsch: `q_freddie_miss1` +1, Notiz `miss1`, neu ansagen; +1. Danach werden neue Spuren erreichbar (Hob, beim zweiten Mal Halvard).
- Richtig: Weißfleck-Kugelfisch ins Fischbuch (`STORY.fishbook.see`, „seen on Day N“; OPEN O-208), Zeichnung auf Seite 1 („IT'S A FISH. IT'S AN ARCHITECT.“; Kartentext „BUILDS SOMETHING SO GOOD THAT SOMEBODY COMES. THEN LEAVES.“), Stufe 2, +3. Fakt `freddie_x_q_doily`. Freddie schickt Rowan zu Bess auf dem Net Green.
- Die rote Boje liegt jetzt sichtbar vor dem Molenkopf auf der Karte (Atlas „buoy“).

## Ton
Still unter Wasser, laut darüber. Der Fund ist ein Staunen, keine Pointe.

## Offene Fäden
- Seite 2: der Geist im roten Schal (q_freddie_table).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~653 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_dive1` — 71-q-freddie.js:408 · ~653 Wörter
- `q_freddie_rough` — 71-q-freddie.js:449 · ~0 Wörter

**Auslöser:**
- Ereignis `ev_q_freddie_rough` → `q_freddie_rough` 07:00–08:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_freddie_miss1 — wenn nicht V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- set q_freddie_dive — wenn nicht V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- seabook miss1 — wenn nicht V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- Affection freddie +1 (Went in with her, even when it was wrong) — wenn nicht V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- fishbook fish_whitespot_puffer — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- seabook draw 1 — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- set q_freddie_dive — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- set q_freddie_p1day — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- Affection freddie +3 (Found the Mermaid's Doily) — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- Rowan erfährt freddie_x_q_doily („The Mermaid's Doily turned out to be a small white-spotted pufferfish that builds a lace-…“) — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- Notiz freddie: „The Mermaid's Doily is a small white-spotted pufferfish that builds a circle in the sand,…“ — wenn V(s, "q_freddie_dok") === 1 (`q_freddie_dive1`)
- set q_freddie_wxday (`q_freddie_rough`)

**Figuren (Anzahl Redezeilen):** freddie (8)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
