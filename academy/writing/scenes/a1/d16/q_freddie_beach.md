---
id: q_freddie_beach
title: Every Creature in the Sea VIII – Waits on the Beach
day: 16-90
time: "07:20"
block: Morgen / Commons-Strand
strand: side
duty: skippable
thread: quest-freddie
covers: [q_freddie_beach, q_freddie_left]
status: neu
---

# Every Creature in the Sea VIII – Waits on the Beach

## Kurzfassung
Rowan sitzt mit dem Skizzenbuch am Commons-Strand, während Freddie an der roten Boje zeichnet. Sie schwimmt herein, steht im Flachen auf und sieht, dass jemand wartet. Sie wird still, sagt den Satz über das Warten und zeichnet Rowan als Karte: ein Oktopus am Strand, YOU (DEFINITE), Cost: none, WAITS ON THE BEACH. Ist Rowan nicht da, steckt die Zeichnung am Morgen danach im Fensterladen, mit leerem Strand.

## Festgelegt
- Ereignis 07:20–08:05 am Commons-Strand am verabredeten Tag: dem nächsten Tag ohne Sperre (Freddie nennt ihn in q_freddie_eels). Der Kalendereintrag (07:30) hält den Morgen trocken; die frühere Wetterprüfung (06:40/07:30) ist gestrichen (O-214, Spielgestalter „wie empfohlen“). Das Skizzenbuch geht zurück; Gegenstand „Freddie's Drawing“ (Andenken). `QUEST.finish` (Skill „Well Swum“). +5, Flag `q_freddie_waited`, Fakten `freddie_x_nobody_waited`, `freddie_x_q_waited`.
- Drei Fassungen des Satzes: ohne Teobalt und ohne Vorwissen „At home nobody ever waited on the beach … I didn't know I wanted somebody to“; mit `freddie_x_nobody_waited` „You kept it.“; mit `tf_together` wartet Teobalt für die Bahnen (er stoppte sie um 06:40 hinaus und ging um sieben zu seiner Rota), aber niemand für „the bit where I'm just out there“.
- Nicht gewartet (q_freddie_left, Haken nach „dawn“ in sleep; OPEN O-212): Zeichnung im Fensterladen, leerer Strand im Textfeld, auf der Rückseite „THE BOOK'S FINISHED. ALL THREE. THANK YOU FOR THE ASKING. — F.“; `freddie_x_q_finished`, +2, ebenfalls `QUEST.finish`.
- Danach einmal „The book…“ bei Freddie (neues Skizzenbuch, die Krabbe unter Bungalow 4).
- Verfall: 14 Tage ohne Fortschritt vor Stufe 4 → still `QUEST.fail`, das Buch geht zurück, einmal „Your sketchbook…“; der Strandmorgen selbst verfällt nicht.

## Ton
Leise, eine der zwei Stellen, an denen Freddie leise wird (Profil). Danach sofort wieder laut („Floating is EXHAUSTING.“).

## Offene Fäden
- Freddies achtes Skizzenbuch (nur Leute) ab Trusted kann an die Zeichnung anknüpfen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~622 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_freddie_beach` — 71-q-freddie.js:739 · ~517 Wörter
- `q_freddie_left` — 71-q-freddie.js:774 · ~105 Wörter

**Auslöser:**
- Ereignis `ev_q_freddie_beach` → `q_freddie_beach` 07:20–08:05
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `tf_together` ← `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her, she times…]; `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]; `tf_coda` (Tag 10–26, „Bahnen in der Bucht“) [wenn nicht tf_together]
- weiß `freddie_x_nobody_waited` („Nobody ever waited on the beach for her at home; that was the point o…“) ← `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]

**Entscheidungen des Spielers:**
- `q_freddie_beach` Auswahl
  - „"Well swum."“
  - „"You said half past seven."“
  - „Hold out her sketchbook.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_freddie_end (`q_freddie_beach`)
- +q_freddie_waited (`q_freddie_beach`)
- set q_freddie_fdone (`q_freddie_beach`)
- Affection freddie +5 (Waited on the beach) (`q_freddie_beach`)
- Rowan erfährt freddie_x_nobody_waited („Nobody ever waited on the beach for her at home; that was the point of the sea. She would…“), freddie_x_q_waited („When she swam in from the red buoy with the last three drawings, Rowan was waiting on the…“) (`q_freddie_beach`)
- Notiz freddie: „Finished the last three pages of her sketchbook. When she came in from the buoy and you w…“ (`q_freddie_beach`)
- set q_freddie_end (`q_freddie_left`)
- +q_freddie_left_done (`q_freddie_left`)
- set q_freddie_fdone (`q_freddie_left`)
- Affection freddie +2 (Did the asking for the blank pages) (`q_freddie_left`)
- Rowan erfährt freddie_x_q_finished („She finished the last three pages of her sketchbook with Rowan doing the asking, and left…“) (`q_freddie_left`)
- Notiz freddie: „Finished the last three pages of her sketchbook and left you a drawing of yourself as a c…“ (`q_freddie_left`)

**Figuren (Anzahl Redezeilen):** freddie (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_freddie_waited` → Logik in 71-q-freddie.js
- `q_freddie_left_done` → Logik in 71-q-freddie.js
<!-- GEN:END -->
