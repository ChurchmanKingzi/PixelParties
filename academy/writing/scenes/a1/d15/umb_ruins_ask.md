---
id: umb_ruins_ask
title: TODO
day: 15-23
time: 
block: 
strand: main
duty: optional
covers: [umb_ruins_ask]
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

**Code-Szenen** (1, zusammen ~210 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ruins_ask` — 58-arc1-inside.js:95 · ~210 Wörter

**Auslöser:**
- Ereignis `umb_ruins_ask` → `umb_ruins_ask` 17:30–21:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `umb_rope_held` ← `umb_gorge` (Tag 8)

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll hold the lamp."“ → +umb_ruins_yes
  - „"What can you see at night that you can't see by day?"“ (nur wenn !(s.flags || {})[k]) → +umb_ruins_q
  - „"Not tonight."“ → +umb_ruins_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ruins_asked

**Figuren (Anzahl Redezeilen):** viktor (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ruins_asked` → Logik in 58-arc1-inside.js
- `umb_ruins_yes` → Logik in 58-arc1-inside.js
<!-- GEN:END -->
