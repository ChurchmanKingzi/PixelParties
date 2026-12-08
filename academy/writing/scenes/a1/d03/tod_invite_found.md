---
id: tod_invite_found
title: TODO
day: 3
time: "18:00"
block: 
strand: side
duty: mandatory
covers: [tod_invite_found]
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

**Code-Szenen** (1, zusammen ~209 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tod_invite_found` — 42-truth-or-dare.js:258 · ~209 Wörter

**Auslöser:**
- Ereignis `pp_tod_invite_late` → `tod_invite_found`, Tag 3 18:00–21:44
- aufgerufen von `sleep` in `sleep` (Tag 1)
- aufgerufen von `tod_night_hook` in `tod_night_hook` (täglich)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_fiona` ← `row_b4` (Tag 1); `placement_r2` (Tag 1); `supper_call` (Tag 1); `meet_fiona` (Tag 1); +4

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'll be there."“
  - „"I'll come and watch."“ → +tod_maybe

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +tod_invited
- +tod_accepted
- lernt fiona kennen (Fiona Blackwood)
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“)

**Figuren (Anzahl Redezeilen):** fiona (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tod_invited` → `sleep` (Tag 1), `tod_invite_hook` (Tag 3), `tod_night_hook` (täglich), Logik in 45-days.js, Logik in 93-talk-g4.js
<!-- GEN:END -->
