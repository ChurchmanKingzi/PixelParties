---
id: umb_ed_two_ask
title: TODO
day: 15-23
time: 
block: 
strand: main
duty: optional
covers: [umb_ed_two_ask]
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

**Code-Szenen** (1, zusammen ~146 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `umb_ed_two_ask` — 58-arc1-inside.js:551 · ~146 Wörter

**Auslöser:**
- Ereignis `umb_ed_two_ask` → `umb_ed_two_ask` 07:00–09:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `viktor_cut_off` ← `umb_star_fig` (Tag 24) [Option „"Tell Tavita."“ › Option „Go down and tell Tavita.“]; `umb_hearing` (Tag 9) [Option „"Viktor Hale."“ › wenn { const w = (s.vars || {}).umb_caught_…]

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm in."“ → +umb_ed_two_yes; Affection ed +1 (Signed up for Expedition Number Two)
  - „"Ed. It's keep-off."“ (nur wenn !(s.flags || {})[k]) → +umb_ed_two_q
  - „"Not today, Ed."“ → +umb_ed_two_no

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +umb_ed_two_asked
- +umb_viktor_asked_ed — wenn f.every(g => g(s))

**Figuren (Anzahl Redezeilen):** ed (5), viktor (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `umb_ed_two_asked` → Logik in 58-arc1-inside.js
- `umb_ed_two_yes` → Logik in 58-arc1-inside.js
- `umb_viktor_asked_ed` → `umb_ed_two` (Tag 16)
<!-- GEN:END -->
