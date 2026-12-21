---
id: q_viktor_oval
title: A Face from Life V – Das leere Oval an der Wand
day: 95
time: "17:00"
block: Abend / Campus
strand: side
duty: skippable
thread: quest-viktor
covers: [q_viktor_oval]
status: neu
---

# A Face from Life V – Das leere Oval an der Wand

## Kurzfassung
Ist am Donnerstag um fünf nichts fertig, findet Viktor Rowan auf dem Campus: Er hat das Blatt angepinnt, Rowans Boden metergenau, in der Mitte das leere Oval. Sein zweites F in diesem Trimester (Bibel: zwei F = Probezeit; OPEN O-331). Er gibt Rowan, was er konnte (die Studie, falls es sie gibt). Tage später: „Probation. I'm still here.“

## Festgelegt
- Ende C: Tag 95 ab 17:00 auf dem Campus; sonst still am Morgen danach, ebenso bei 14 Tagen ohne Sitzung (Verfall, OPEN O-335). Nachgereicht über die Option „Your sheet. On the critique wall.“
- Hat Rowan nie gesessen (`q_viktor_n` = 0), hängt Viktors altes Blatt, der Klippenpfad (Spielgestalter 18.12.2026, O-340): „The old sheet. The cliff path.“ statt „The ground's yours …“, auf „I'm sorry.“ „Not your F.“ „My oval.“ statt „You sat. I didn't draw. That's mine.“; eigene Bildunterschrift, eigene Notiz, eigener Gedanke an der Kritikwand („His old sheet, the cliff path. I never sat for it.“), und die nachgereichte Option sagt „The old sheet. The oval's empty.“.
- Ab Tag 99 nach 15:30 die Option „How did it go at the Chancellor's office?“ → Probezeit, er bleibt (`viktor_x_q_probation`; Anhörung nur erzählt, OPEN O-336).

## Ton
Leise, ohne Vorwurf. „You sat. I didn't draw. That's mine.“

## Offene Fäden
- Die Anhörung selbst (ausbau O-336).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~108 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_viktor_oval` — 71-q-viktor.js:680 · ~108 Wörter

**Auslöser:**
- Ereignis `ev_q_viktor_oval` → `q_viktor_oval` 17:00–20:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- Auswahl
  - „"I'm sorry."“
  - „Say nothing, and stand there with him.“ → Affection viktor +1 (Stood with him)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- likeness_end C
- set q_viktor_end
- +q_viktor_c_told
- Notiz viktor: „Handed in the empty oval over my ground. His second F this term; that means probation, an…“ — wenn !f(s)
- Notiz viktor: „Handed in his old sheet with the empty oval. I never sat for him. His second F this term;…“ — wenn !(V(s, "q_viktor_n") || 0)

**Figuren (Anzahl Redezeilen):** viktor (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_viktor_c_told` → Logik in 71-q-viktor.js
<!-- GEN:END -->
