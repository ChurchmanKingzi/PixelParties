---
id: bridge_list
title: Die Passagierliste am Ruderhaus
day: 1
time: 
block: Fähre (Brücke)
strand: spine
duty: optional
thread: wildcard
covers: [bridge_list]
status: ok
---

# Die Passagierliste am Ruderhaus

## Kurzfassung
Rowan liest die Passagierliste auf dem Klemmbrett an der Ruderhaustür: 37 getippte Namen und darunter, schräg mit Tinte nachgetragen, „Vance, R. — Wildcard.“

## Festgelegt
- Liste auf einem Klemmbrett neben der Ruderhaustür, getippt, 37 Namen in sauberer Spalte; als 38. in Tinte, schräg und eilig nachgetragen: „*Vance, R. — Wildcard.*“
- Rowan liest sie selbst (`read_passenger_list`) und erkennt, dass jeder Leser der Liste weiß, dass es einen Wildcard namens Vance gibt; solange es nicht herum ist (`ship_knows_wildcard`), kennen die meisten nur den Namen, nicht sein Gesicht („Not many of them know his face. Yet.“).
- Mit Nathan, wenn er es weiß (`nathan_read_list` aus dem Prolog oder `ship_knows_wildcard`): „That's the list! The one with the ink name! That's YOU!“; Baylee: „We know.“
- Hat Rowan es ihm im Vertrauen gesagt (`nathan_inked`, Geheimnis noch nicht herum): Nathan setzt zu „That's —“ an, hält sich beide Hände vor den Mund: „…a very nice list.“; Baylee: „He's holding it.“
- Weiß Nathan nichts: Er hat die Liste viermal gelesen, niemand wisse, wer der Tintenname ist, er habe Theorien („Ask me later“); Rowan denkt, dass er einen Fuß neben Vance, R. steht. Das spätere Listen-Gespräch in `ferry_nathan` greift auf, dass Rowan die Liste auch gelesen hat.

## Ton
Kurz, leicht beklemmend: Rowan sieht seinen Namen als Fremdkörper auf der Liste.

## Offene Fäden
- Keine.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~161 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `bridge_list` — 12-12-ferry-stern-bridge.js:182 · ~161 Wörter

**Auslöser:**
- Platz `ferry_bridge` → `bridge_list`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `nathan_inked` ← `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“) [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › Option …]
- `nathan_read_list` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]

**Entscheidungen des Spielers:**
- keine

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +read_passenger_list

**Figuren (Anzahl Redezeilen):** nathan (3), baylee (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `read_passenger_list` → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_abel` (Tag 1, „Kapitän Stroud zählt achtunddreißig“)
<!-- GEN:END -->
