---
id: umb_tired
title: Wie eine gebrauchte Socke
day: 9-22
time: "07:00"
block: Bewegung II „Rope“
strand: main
duty: skippable
thread: umbra
covers: [umb_tired]
status: ok
---

# Wie eine gebrauchte Socke

## Kurzfassung
Am Morgen nach einer langen Nacht: Nathan in der Tür findet, Rowan sehe aus wie eine Socke, „A used one. Did you sleep on the BEACH?“ Eine Zeile Müdigkeit.

## Festgelegt
- Läuft morgens 07:00–10:00 in den Commons, wenn `vars.umb_tired_day` heute ist; setzt die Variable zurück.
- Gesetzt wird `umb_tired_day` nach der Brückennacht (`umb_gorge`) und nach den Nächten aus 58-arc1-inside.js (`umb_ruins_night`, `umb_scullery`, über BACK). Die Szene `umb_tired_am` springt nur ein, wenn es diese Szene nicht gibt.
- Rowans Gedanke ist fest: "My hands still smell of rope. I'll be yawning in everything today." – passt nur nach der Brückennacht (nach Ruinenfeld oder Spülküche hatte Rowan kein Seil in der Hand).

## Ton
Ein Lacher am Morgen, Nathan herzlich-laut.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~33 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_tired` — 57-arc1-rope.js:417 · ~33 Wörter

**Auslöser:**
- Ereignis `umb_tired` → `umb_tired` 07:00–10:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_tired` ← `umb_after_door` (Tag 26, „Der Morgen nach der Tür“)

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
