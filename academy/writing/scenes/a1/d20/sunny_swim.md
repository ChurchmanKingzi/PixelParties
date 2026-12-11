---
id: sunny_swim
title: Nachtschwimmen an der Driftwood Cove
day: 20-25
time: 
block: 
strand: side
duty: optional
thread: romance
covers: [sunny_swim]
status: neu
---

# Nachtschwimmen an der Driftwood Cove

## Kurzfassung
Das erste Date der Sunny-Route: Nachtschwimmen innerhalb der Felsen, ein Wettrennen zur Boje oder gemeinsames Treiben, und am Ende ihr ehrliches „You right?“.

## Festgelegt
- Ereignis an der beach_cove 20:45–22:30 ab `sunny_swim_day`, spätestens Tag 25; Flag `sunny_swim_done`.
- Höchstens ein Kuss. Sagt Rowan „Can we just swim tonight?“, nimmt sie es sofort an („Course.“).
- Sie zählt ihn ins Wasser und wieder hinaus („One.“).
- Setzt `vars.sunny_r_day` (Tag des Dates); die Folgeszenen beginnen am Tag danach.

## Ton
Salzig, albern, körperlich-sportlich und warm; leiser Moment nach dem Kuss.

## Offene Fäden
- Folgeszenen ab dem nächsten Tag (`vars.sunny_r_day`, hier gesetzt): `sunny_dawn` → `sunny_notes` → `sunny_cove` → `sunny_hold` → `sunny_reef` → `sunny_springs` (`42c-sunny-route.js`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~354 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sunny_swim` — 42c-sunny-route.js:220 · ~354 Wörter

**Auslöser:**
- Ereignis `pp_sunny_swim` → `sunny_swim` 20:45–22:30

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „Race her to the buoy.“
  - „"Or we could just float."“
- Auswahl
  - „"Yeah. I'm right."“ → Notiz sunny: „Kissed Rowan on their night swim at Driftwood Cove, laughing halfway through it, and then…“; Affection sunny +1 (Kissed me back)
  - „"Can we just swim tonight?"“ → Notiz sunny: „On their night swim Rowan asked to just swim; she said 'course' and meant it.“; Affection sunny +1 (Said what he wanted)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +sunny_swim_done

**Figuren (Anzahl Redezeilen):** sunny (9)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sunny_swim_done` → Logik in 42c-sunny-route.js, Logik in 71-q-sunny.js, Logik in 93-talk-g3.js
<!-- GEN:END -->
