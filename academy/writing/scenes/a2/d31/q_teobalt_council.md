---
id: q_teobalt_council
title: The Thing That Can't Be Scheduled IX – Für ihn im Rat; die Anrufe
day: 31-46
time: "15:30; 17:00"
block: Donnerstag / Student Council Chamber; Mi/Do / Postschalter im Campus Store
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_j_d2_council, q_teobalt_ring1, q_teobalt_ring2]
status: neu
---

# The Thing That Can't Be Scheduled IX – Für ihn im Rat; die Anrufe

## Kurzfassung
Donnerstagsrat: Octavia leitet, Imara mit dem Kassenbuch, Tavita liest die Zettelliste, Pilar führt das Protokoll (alle vier sichtbar), Noor (nicht im Rat) auf der öffentlichen Bank, wenn sie auf der Insel ist. Auf Teobalts Stuhl eine Karte in teal, FULLINGTON · DELEGATE. Punkt vier, das Reparaturbudget der Commons. Hat Rowan die Budgetseite gelesen: mit dem Ventil anfangen (Ventil und Dachpappe bewilligt, die Maschine „not this term“), mit der Maschine anfangen (nur das Ventil) oder alles vorlesen (Imara will die Angebote; hinten im Ordner). Ohne Zahlen: „Deferred to Monday. Noted.“ Das Rohr als Notfall: Imara zahlt gegen Quittung. Bei halbem Vertrauen ruft Teobalt Mittwoch und Donnerstag um fünf am Postschalter an (Cati holt Rowan): der Boilerstand (genau, ungefähr, ehrlich nicht gemacht, „fine“), dann der Rat und ob sonst etwas war (das Rohr sagen oder verschweigen).

## Festgelegt
- Zahlen: Ventil 140, Dachpappe B3/B5 230, Waschmaschine zwei 610, zusammen 980, im Topf 420 SC (Annahme, OPEN O-284). `q_teobalt_funded` (valve_felt | valve | none), `q_teobalt_pipe_paid`.
- Ratsmitglieder werden im Erzähltext beschrieben, nicht benannt, solange Rowan sie nicht kennt (`[[id|alias]]`); am Ende gehen alle ab.
- Anrufe nur bei halbem Vertrauen (`ev_q_teobalt_ring1/2`, 17:00–20:00, endet im Campus Store); Ergebnis `q_teobalt_ring1/2` (pass | soft | fail). Freitag kein Anruf.

## Ton
Octavia ökonomisch, ein „Noted.“; Imara genau, warm, „Show me the receipt.“ höchstens einmal. Teobalt am Telefon: Wind, ein Kind weint im Hintergrund, er schreibt auf einem Berg mit.

## Offene Fäden
- Die Rückkehr (`q_teobalt_return`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~786 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_j_d2_council` — 71-q-teobalt.js:870 · ~410 Wörter
- `q_teobalt_ring1` — 71-q-teobalt.js:922 · ~167 Wörter
- `q_teobalt_ring2` — 71-q-teobalt.js:941 · ~209 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_ring1` → `q_teobalt_ring1` 17:00–20:00
- Ereignis `ev_q_teobalt_ring2` → `q_teobalt_ring2` 17:00–20:00

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_teobalt_j_d2_council` Auswahl [wenn nicht !RO.figures(s)]
  - „Lead with the valve.“ → set q_teobalt_funded
  - „Lead with the laundry machine.“ → set q_teobalt_funded
  - „Read the whole list, as written.“ → set q_teobalt_funded
- `q_teobalt_j_d2_council` Auswahl [wenn !!RO.burstAt(s)]
  - „"And Bungalow 2 lost a pipe this morning."“ → +q_teobalt_pipe_paid
  - „Leave the pipe for another day.“
- `q_teobalt_ring1` Auswahl
  - „Read him the number from the book.“ (nur wenn RO.state(s, "d1_boiler") === "done") → set q_teobalt_ring1
  - „"About one and a half."“ (nur wenn RO.state(s, "d1_boiler") === "done") → set q_teobalt_ring1
  - „"I didn't get to it this morning."“ (nur wenn RO.state(s, "d1_boiler") !== "done") → set q_teobalt_ring1
  - „"It was fine."“ (nur wenn RO.state(s, "d1_boiler") !== "done") → set q_teobalt_ring1
- `q_teobalt_ring2` Auswahl [wenn !!RO.burstAt(s)]
  - „"A pipe burst in Bungalow 2 this morning. It's handled."“ → set q_teobalt_ring2
  - „"Nothing to report."“ → set q_teobalt_ring2

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_teobalt_funded — wenn !RO.figures(s) (`q_teobalt_j_d2_council`)
- rota_note  — wenn !RO.figures(s) (`q_teobalt_j_d2_council`)
- rota_st d2_council done (`q_teobalt_j_d2_council`)

**Figuren (Anzahl Redezeilen):** teobalt (12), octavia (7), imara (3), cati (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
