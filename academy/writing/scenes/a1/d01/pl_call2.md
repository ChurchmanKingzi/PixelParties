---
id: pl_call2
title: Aufruf zu Runde 2
day: 1
time: "14:29"
block: Placement-Nachmittag
strand: spine
duty: skippable
thread: placement
covers: [pl_call2]
status: ok
---

# Aufruf zu Runde 2

## Kurzfassung
Fünf Minuten nach dem Aushang der Paarungen wird zu Runde 2 gerufen: bei den Domes von Zeynep mit der Handglocke, sonst von Tomi im Laufschritt. Rowan kann sofort gehen oder um Aufschub bitten.

## Festgelegt
- Entfällt, wenn Rowan sich vorher selbst an den Tisch setzt (`pl_sit`) oder Zeynep ihn direkt schickt.
- Tomi: „WILDCARD! Round two! Last table's done, the pairings are up, and Zeynep's rung the bell with the face on!“ – „On your way is a direction, not a speed!“
- Zeynep: „A minute is sixty seconds, Mr. Vance. Thirty-seven people are sitting down. I am counting them.“
- Aufschub setzt `pl_r2_called` und `pl_tomi_put2` (bei Tomi) bzw. `pl_zey_put2` (bei Zeynep); darauf beziehen sich `pl_fetch2` und `pl_call3`; zwölf Minuten später folgt `pl_fetch2`.

## Ton
Komische Dringlichkeit; Tomi als atemloser Bote, Zeynep als Uhr.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~141 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_call2` — 47-placement-afternoon.js:207 · ~141 Wörter

**Auslöser:**
- Ereignis `pl_call2` → `pl_call2`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $pl_called2 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht PL_HERE(s)]
  - „Run.“ → Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“)
  - „"Tell them I'm on my way."“ → +pl_tomi_put2; +pl_r2_called
- Auswahl [wenn PL_HERE(s)]
  - „Go in.“
  - „"One more minute."“ → +pl_zey_put2; +pl_r2_called

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** tomi (2), zeynep (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_tomi_put2` → `pl_call3` (Tag 1, „Aufruf zu Runde 3“)
- `pl_r2_called` → `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“)
- `pl_zey_put2` → `pl_fetch2` (Tag 1, „Zeynep holt Rowan zu Runde 2“), `pl_call3` (Tag 1, „Aufruf zu Runde 3“)
<!-- GEN:END -->
