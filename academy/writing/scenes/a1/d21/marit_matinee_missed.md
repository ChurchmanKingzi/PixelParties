---
id: marit_matinee_missed
title: Die verpasste Matinee
day: 21-25
time: "13:30"
block: 
strand: side
duty: optional
thread: romance
covers: [marit_matinee_missed]
status: neu
---

# Die verpasste Matinee

## Kurzfassung
Rowan hat die Matinee verpasst. Cas hat den Stranger vom Blatt gelesen; Marit sagt es ihm in der großen Stimme und meint es in der kleinen.

## Festgelegt
- Nur bei Route Marit, ohne `marit_matinee_done`; Ereignis `pp_marit_missed` ab Tag 21, 13:30; Flag `marit_matinee_missed`.
- Marits Zuneigung −1 bis −2.

## Ton
Gekränkt, aber als Bit verpackt.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~156 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `marit_matinee_missed` — 42c-marit-play.js:333 · ~156 Wörter

**Auslöser:**
- Ereignis `pp_marit_missed` → `marit_matinee_missed`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm sorry. I should have been there."“ → Affection marit -1 (Missed the matinee)
  - „"I forgot."“ → Affection marit -2 (Forgot the matinee)
  - „Say nothing. Hold out your hand for the script.“ → Affection marit -1 (Missed the matinee)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt marit_dislike_7 („Promises to come that are not kept“)
- +marit_matinee_missed
- Notiz marit: „Put on The Second Storm Cloud as a Sunday matinee; Rowan did not come, and Cas read the S…“

**Figuren (Anzahl Redezeilen):** marit (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `marit_matinee_missed` → Logik in 42c-marit-play.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
