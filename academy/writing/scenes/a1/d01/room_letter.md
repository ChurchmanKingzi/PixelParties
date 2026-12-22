---
id: room_letter
title: Tante Dees Brief
day: 1
time: 
block: Insel (Commons)
strand: character
duty: optional
covers: [room_letter]
status: ok
---

# Tante Dees Brief

## Kurzfassung
Rowan öffnet den Brief aus seinem Duffel (Dee hat ihn heimlich obenauf gelegt). Tante Dee ist stolz, macht ihm Mut für den „echten Tisch“ und erinnert ihn ans Anrufen; Rowan muss beim zweiten Lesen kurz an den Ventilator schauen.

## Festgelegt
- Aktion „Open Aunt Dee's letter“ in `commons_room`, Tag 1, erst nach dem Auspacken (`unpacked_done`), einmalig (`read_letter`), 10 Minuten.
- Hellblauer Umschlag; Dees Handschrift steigt bergauf.
- Inhalt: Sie hat jedem Kunden im Waschsalon erzählt, dass Rowan angenommen ist. „A card on a table is the same card it is on a screen. It is the people who are different.“ Rowan habe „the second kind of courage already“. Er soll anrufen, wenn er gelandet ist, oder schreiben, „Eat something green“. Die Trockner werden kaputtgehen, „I will handle it“.
- P.S.: Die Süßigkeiten unten im Seesack, „Don't tell your Uncle Marcus. He thinks they're for him.“ (Onkel Marcus existiert.)

## Ton
Zärtlich, komisch-unsentimental im Brief, gerührt bei Rowan; keine großen Gesten.

## Offene Fäden
- Rowan soll Tante Dee anrufen oder schreiben (das Handy hat einen Balken).
- Onkel Marcus.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~178 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `room_letter` — 14-14-day1-commons.js:202 · ~178 Wörter

**Auslöser:**
- Platz `commons_room` → `room_letter`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +read_letter

**Figuren (Anzahl Redezeilen):** —

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `read_letter` → Logik in 00-world.js
<!-- GEN:END -->
