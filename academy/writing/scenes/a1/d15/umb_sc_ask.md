---
id: umb_sc_ask
title: TODO
day: 15-23
time: 
block: 
strand: main
duty: optional
covers: [umb_sc_ask]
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

**Code-Szenen** (1, zusammen ~116 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_sc_ask` — 58-arc1-inside.js:346 · ~116 Wörter

**Auslöser:**
- Ereignis `umb_sc_ask` → `umb_sc_ask` 17:30–21:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_sc_asked` ← (Motor/Hülle oder nie gesetzt)
- `umb_sc_asked2` ← (Motor/Hülle oder nie gesetzt)
- `umb_sc_missed` ← `umb_sc_leave` (Tag 15–23) [Option „Stay on the row tonight.“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll be there."“ → +umb_sc_yes
  - „"Is that wise?"“ (nur wenn !(s.flags || {})[k]) → +umb_sc_q
  - „"I can't."“ → +umb_sc_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- keine

**Figuren (Anzahl Redezeilen):** viktor (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_sc_yes` → `umb_sc_leave` (Tag 15–23), Logik in 58-arc1-inside.js
<!-- GEN:END -->
