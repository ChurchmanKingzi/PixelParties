---
id: q_ashton_aurele
title: "A Yellow Rose – Aurèle: nur Rot"
day: 8-60
time: 
block: Gespräch
strand: side
duty: optional
thread: quest-ashton
covers: [q_ashton_aurele]
status: neu
---

# A Yellow Rose – Aurèle: nur Rot

## Kurzfassung
Gesprächsoption bei Aurèle in der Maison (Stufe 1): Gelb führt er nicht, der Züchter vom Festland schickt nur Rot. Einmal, in seinem ersten Frühling auf der Insel, sah er kleine gelbe Rosen über einer Mauer, auf dem Weg den Hügel hinauf zur Orgel.

## Festgelegt
- Spur 1 (`vars.q_ashton_clue`): „uphill, over a wall, on the way to the organ“. Fakt `aurele_x_no_yellow`.
- Hört Tinka zu (sie steht im selben Raum, also im Laden), setzt die Frage das Gerücht (`vars.q_ashton_rumor`, Quelle „boutique“): Tinka führt Ashtons Rosenkonto und erzählt ihm alles; am nächsten Tag fordert Ashton Rowan heraus. Fragt Rowan Aurèle vor neun bei ihm zu Hause, erfährt Tinka nichts (Spiel-QA 11.12.2026).
- Steht Tinka im Laden: „He's never looked for anything. He waits for it to come in a box.“

## Ton
Aurèle still und genau, die lange Pause vor dem Satz; Erinnerung ohne Sentiment.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~120 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ashton_aurele` — 71-q-ashton.js:148 · ~120 Wörter

**Auslöser:**
- aufgerufen von `talkw_aurele_day2` in Freetime aurele
- aufgerufen von `talkw_home_aurele_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_ashton_clue
- set q_ashton_rumor — wenn PLACE("tinka", s) === s.location
- Rowan erfährt aurele_x_no_yellow („Maison Topdeck's roses come from a mainland grower and are always red; yellow bruises on …“)

**Figuren (Anzahl Redezeilen):** aurele (4), tinka (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
