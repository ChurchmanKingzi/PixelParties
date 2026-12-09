---
id: sfan_phone
title: Saoirse am Telefon mit Lilia
day: 8-20
time: "20:00"
block: 
strand: side
duty: optional
thread: saoirse-fan
covers: [sfan_phone, sfan_phone_shore]
status: neu
---

# Saoirse am Telefon mit Lilia

## Kurzfassung
Abends am Ende der Slipanlage (oder am Strand der Commons) hört Rowan Saoirses Seite eines Telefonats mit Lilia auf dem Festland: Sie erzählt von ihm, von Kenjis Tape, von der Tour.

## Festgelegt
- Nur Saoirses Seite ist hörbar; Rowan kann sich räuspern, warten oder leise gehen. Flag `sfan_phone`.
- Lilia ist Woche 1–3 nicht auf der Insel; nichts kündigt eine Rekrutierung an.

## Ton
Nachtstill, ein bisschen peinlich für Rowan.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~634 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sfan_phone` — 55f-saoirse-fan.js:362 · ~398 Wörter
- `sfan_phone_shore` — 55f-saoirse-fan.js:396 · ~236 Wörter

**Auslöser:**
- Ereignis `sfan_phone` → `sfan_phone` 20:00–22:45
- Ereignis `sfan_phone_shore` → `sfan_phone_shore` 21:00–22:40

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `sfan_phone` Auswahl
  - „Clear your throat.“ → Affection saoirse +1 (Didn't creep about on my slip)
  - „Sit down on a crate and wait till she's done.“ → Affection saoirse +1 (Waited without a fuss)
  - „Go back the way you came.“
- `sfan_phone_shore` Auswahl
  - „Go down onto the sand.“ → Affection saoirse +1 (Came down onto the sand)
  - „Stay on the porch and leave her to it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +sfan_phone (`sfan_phone`)
- Rowan erfährt saoirse_x_phones_lilia („Every evening of the captain's tour she phones Lilia on the mainland from the end of the …“) (`sfan_phone`)
- Notiz saoirse: „Phones Lilia on the mainland every evening from the end of the boathouse slip, and tells …“ (`sfan_phone`)
- +sfan_phone (`sfan_phone_shore`)
- Rowan erfährt saoirse_x_phones_lilia („Every evening of the captain's tour she phones Lilia on the mainland from the end of the …“) (`sfan_phone_shore`)
- Notiz saoirse: „Phones Lilia on the mainland every evening, and tells her about your games.“ (`sfan_phone_shore`)

**Figuren (Anzahl Redezeilen):** saoirse (15)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `sfan_phone` → `sfan_spark` (Tag 2–20, „Saoirses Funke: das erste Spiel“), `sfan_team` (Tag 3–18, „Saoirse schwärmt vor dem Team“), `sfan_call` (Tag 4–25, „„One more, pet.““), Logik in 55f-saoirse-fan.js, Logik in 93-talk-g5.js
<!-- GEN:END -->
