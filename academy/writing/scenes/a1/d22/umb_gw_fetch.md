---
id: umb_gw_fetch
title: Nathan holt Rowan ab
day: 22
time: "21:50"
block: Bewegung III „Inside“
strand: main
duty: skippable
thread: umbra
covers: [umb_gw_fetch]
status: ok
---

# Nathan holt Rowan ab

## Kurzfassung
Um kurz vor zehn steht Nathan mit Pfanne, zwei Decken und einer knisternden Tüte im Bungalow: „The ghost won't wait! Probably!“ Rowan kommt mit oder geht schlafen.

## Festgelegt
- Tag 22, 21:50–22:20 in den Commons, wenn Fassung B nicht gewählt ist.
- „Coming.“ → `umb_ghost_watch`. „I'm going to bed, Nathan.“ → `umb_gw_skip`; Nathan: "I'll tell you everything. I'll do the voices." (→ `umb_gw_tell`).

## Ton
Ein Lacher, kurz.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~48 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_gw_fetch` — 58-arc1-inside.js:737 · ~48 Wörter

**Auslöser:**
- Ereignis `umb_gw_fetch` → `umb_gw_fetch`, Tag 22 21:50–22:20

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"Coming."“
  - „"I'm going to bed, Nathan."“ → +umb_gw_skip

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** nathan (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_gw_skip` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
