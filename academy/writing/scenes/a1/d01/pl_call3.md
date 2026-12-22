---
id: pl_call3
title: Aufruf zu Runde 3
day: 1
time: "15:13"
block: Placement-Nachmittag
strand: spine
duty: skippable
thread: placement
covers: [pl_call3]
status: ok
---

# Aufruf zu Runde 3

## Kurzfassung
Der Aufruf zur letzten Runde, wie in Runde 2: Glocke bei den Domes oder Tomi, der „not running back a third time“ will.

## Festgelegt
- Entfällt bei `pl_sit` oder Zeyneps direktem „Sit“.
- Tomi: „I'm not running back a third time, I'm management!“ Beim Laufen geht er nur sehr schnell und nennt das „supervision“. Bei Aufschub: „I told them that last time! They wrote it down!“
- Zeynep: „You said that last time, Mr. Vance.“ A pause. „No. You didn't. I am counting anyway.“
- Aufschub setzt `pl_r3_called`; danach `pl_fetch3`.

## Ton
Wie `pl_call2`, eine Spur müder.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~143 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `pl_call3` — 47-placement-afternoon.js:270 · ~143 Wörter

**Auslöser:**
- Ereignis `pl_call3` → `pl_call3`, Tag 1

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `pl_tomi_put2` ← `pl_call2` (Tag 1, „Aufruf zu Runde 2“) [wenn nicht PL_HERE(s) › Option „"Tell them I'm on my way."“]
- `pl_zey_put2` ← `pl_call2` (Tag 1, „Aufruf zu Runde 2“) [wenn PL_HERE(s) › Option „"One more minute."“]
- $pl_called3 ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht PL_HERE(s)]
  - „Run.“
  - „"Tell them I'm on my way."“ → +pl_r3_called
- Auswahl [wenn PL_HERE(s)]
  - „Go in.“
  - „"One more minute."“ → +pl_r3_called

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** tomi (3), zeynep (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `pl_r3_called` → `pl_fetch3` (Tag 1, „Zeynep holt Rowan zu Runde 3“)
<!-- GEN:END -->
