---
id: q_inya_amends
title: Under the Bunk – Schweigend wiedergutmachen
day: 10-63
time: 
block: Stufe 2
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_amends, q_inya_back]
status: neu
---

# Under the Bunk – Schweigend wiedergutmachen

## Kurzfassung
Nach einem Fehlgriff ist Inya ein paar Tage kühl („Not now, Vance.“). Wiedergutmachen geht nur schweigend: Kräuter von der Wiese oder Hatties Heusack auf ihre Stufe legen und gehen, ohne zu klopfen. Am Abend danach, spätestens am dritten Tag, holt sie Rowan selbst wieder herein: „Fine. Get in. I need hands.“, und es folgen die sechs Regeln.

## Festgelegt
- Klopfen und Erklären hilft nicht (fünf Minuten, „Not now, Vance.“). Die Quest kann hier nicht scheitern.
- q_inya_back erzählt, was Rowan hingelegt hat, oder dass er drei Tage niemandem etwas gesagt hat („Livvie checked.“). Hat Rowan zwischendurch doch geklopft (`q_inya_knocked`), sagt sie statt „You didn't knock. Good.“: „You knocked. Then you didn't. The second one was better.“
- Visitor-Fassung (Fehlgriff vor Tag 27, Kühle läuft über den Morgen von Tag 27): Der Visitor schmollt nicht. q_inya_back kommt am ersten Abend, freundlich und mit „Rowan“; der Spot an der Stufe und die Option „About the crate…“ entfallen.

## Ton
Kein Gespräch über Gefühle; Taten statt Entschuldigung.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~255 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_amends` — 71-q-inya.js:378 · ~85 Wörter
- `q_inya_back` — 71-q-inya.js:398 · ~170 Wörter

**Auslöser:**
- Ereignis `ev_q_inya_back` → `q_inya_back` 18:30–21:30, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_inya_amends` Auswahl
  - „Leave a handful of greens on the step, and go.“ (nur wenn HU.herbs(s) > 0) → hutch_use 1; set q_inya_amend; set q_inya_amend_by
  - „Leave the sack of hay on the step, and go.“ (nur wenn f.every(g => g(s))) → set q_inya_amend; set q_inya_amend_by
  - „Knock, and explain.“ → +q_inya_knocked
  - „Leave it for today.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Affection inya +1 (Came back without making a speech) (`q_inya_back`)

**Figuren (Anzahl Redezeilen):** inya (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
