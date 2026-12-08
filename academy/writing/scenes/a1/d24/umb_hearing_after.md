---
id: umb_hearing_after
title: TODO
day: 24-26
time: 
block: 
strand: main
duty: optional
covers: [umb_hearing_after]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~117 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_hearing_after` — 59-arc1-door.js:755 · ~117 Wörter

**Auslöser:**
- Ereignis `umb_hearing_after` → `umb_hearing_after` 17:30–22:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_hearing_named` ← `umb_hearing` (Tag 9) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]
- `umb_hearing_nobody` ← `umb_hearing` (Tag 9) [Option „"Nobody."“ › wenn { const w = (s.vars || {}).umb_caught_with;…]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_hearing_after_done
- Affection viktor +2 (Didn't give me up) — wenn !!(s.flags || {})[k]

**Figuren (Anzahl Redezeilen):** viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_hearing_after_done` → Logik in 59-arc1-door.js
<!-- GEN:END -->
