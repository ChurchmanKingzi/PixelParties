---
id: ff_toasts
title: TODO
day: 12
time: "21:55"
block: 
strand: spine
duty: mandatory
covers: [ff_toasts]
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

**Code-Szenen** (1, zusammen ~437 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ff_toasts` — 55-first-friday.js:681 · ~437 Wörter

**Auslöser:**
- Ereignis `ff_toasts` → `ff_toasts`, Tag 12 21:55–22:45

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_lectured` ← `ff_lecture` (Tag 12)
- `ff_water` ← `ff_arrive` (Tag 12) [Option „"Water for me, for now."“]

**Entscheidungen des Spielers:**
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_water]
  - „Drink.“ → $ff_drinks += 1
  - „Raise the cup and don't drink.“
  - „"I'm done. Water."“ → +ff_water; Affection freya +1 (Said when he was done); Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“)
- Auswahl [wenn !ff_lectured]
  - „Sing along.“ → Affection freya +1 (Sang the goat song with her)
  - „"Freya, don't you think you've had enough?"“
  - „Just listen.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +ff_toast_done
- Rowan erfährt freya_1 („She seems aloof and mysterious on first meeting, for about as long as it takes to hand he…“)
- Rowan erfährt freya_habit („proposing a toast to something absurd“)

**Figuren (Anzahl Redezeilen):** freya (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `ff_water` → Logik in 55-first-friday.js
<!-- GEN:END -->
