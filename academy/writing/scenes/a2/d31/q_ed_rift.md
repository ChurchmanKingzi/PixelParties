---
id: q_ed_rift
title: The Last Red Cross IV – Die Grenze
day: 31-140
time: "16:00"
block: Abend / Bungalow 5 (oder wo Rowan Ed trifft)
strand: side
duty: skippable
thread: quest-ed
covers: [q_ed_rift, q_ed_sorry, q_ed_again]
status: neu
---

# The Last Red Cross IV – Die Grenze

## Kurzfassung
Hat Rowan das Duell an der Kante verloren, sitzt Ed am selben Abend auf seiner Koje, die Stiefel noch an, wie er gesagt hat. Er springt nicht auf, ruft Rowans Namen nicht. Leise, ohne einen Großbuchstaben: „You made Cody a card game.“ Niemand dared ihn wegen Cody. „I'd like it if you went now. Please.“ Ab dem nächsten Tag kann Rowan sich entschuldigen; Ed: „Ask me again. Not with cards. Just ask.“ Hat Rowan an der Kante „Let's go home“ gesagt, fragt er am Tag danach einfach nach den Gull Stacks.

## Festgelegt
- q_ed_rift: am Tag der Niederlage 16:00–23:00 auf der Koje (Bühnenplatz in Bungalow 5), an späteren Tagen als Ereignis, wo Rowan Ed trifft. Wissen `ed_x_q_line`. Ed ist nicht wütend (Stimme: nie wütend), sondern still und höflich wie eine Tür.
- q_ed_sorry (Option „I'm sorry about the Gull Stacks.“ ab dem Folgetag): ehrliche Entschuldigung ohne „but“ +2, sonst +1; dann „Come back to the Gull Stacks with me.“ → Stufe 2, übermorgen.
- q_ed_again (Option „The Gull Stacks.“ nach „Let's go home“, ab dem Folgetag): „I don't want to want to. I do, though.“ → Stufe 2, übermorgen.

## Ton
Die unangenehmste Szene mit Ed: kein Ausbruch, nur ein Junge, der plötzlich „please“ sagt. Die Entschuldigung ist kurz und ohne Rechtfertigung.

## Offene Fäden
- Das zweite Mal an der Kante (q_ed_edge).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~494 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ed_rift` — 71-q-ed.js:500 · ~230 Wörter
- `q_ed_sorry` — 71-q-ed.js:526 · ~167 Wörter
- `q_ed_again` — 71-q-ed.js:545 · ~97 Wörter

**Auslöser:**
- Ereignis `ev_q_ed_rift` → `q_ed_rift` 07:00–23:00
- aufgerufen von `talkw_ed_post_placement` in Freetime ed
- aufgerufen von `talkw_ed_evening1` in Freetime ed
- aufgerufen von `talkw_ed_day2` in Freetime ed
- aufgerufen von `talkw_ed_day2@commons_beach` in Freetime ed
- aufgerufen von `talkw_ed_day2@cafeteria` in Freetime ed
- aufgerufen von `talkw_ed_day2@gym` in Freetime ed
- aufgerufen von `talkw_ed_day2@beach_cove` in Freetime ed
- aufgerufen von `talkw_ed_day2@main_street` in Freetime ed
- aufgerufen von `talkw_ed_classes` in Freetime ed
- aufgerufen von `talkw_ed_club_fair` in Freetime ed
- aufgerufen von `talkw_ed_bonfire` in Freetime ed
- aufgerufen von `talkw_ed_town` in Freetime ed
- aufgerufen von `talkw_ed_beach` in Freetime ed
- aufgerufen von `talkw_ed_week2` in Freetime ed
- aufgerufen von `talkw_ed_tod` in Freetime ed
- aufgerufen von `talkw_eve_ed_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_ed_evening1` in Freetime eve
- aufgerufen von `talkw_eve_ed_day2` in Freetime eve
- aufgerufen von `talkw_eve_ed_classes` in Freetime eve
- aufgerufen von `talkw_eve_ed_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_ed_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_ed_town` in Freetime eve
- aufgerufen von `talkw_eve_ed_beach` in Freetime eve
- aufgerufen von `talkw_eve_ed_week2` in Freetime eve
- … und 1 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_ed_rift` Auswahl
  - „"I was trying to help."“
  - „"You'd have climbed if I'd won."“
  - „Say nothing.“
- `q_ed_sorry` Auswahl
  - „"I shouldn't have made it a game. It wasn't mine to bet."“ → Affection ed +2 (Apologized properly)
  - „"I'm sorry. I was trying to help, but I did it wrong."“ → Affection ed +1 (Apologized)
- `q_ed_sorry` Auswahl
  - „"Come back to the Gull Stacks with me."“
  - „"Will you come back to the Stacks? With me holding the rope?"“
- `q_ed_again` Auswahl
  - „"Then we'll go back. Rope, kit, me."“
  - „"Only if you want to. Not for the map."“ → Affection ed +1 (Asked what I wanted)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_ed_rift_done (`q_ed_rift`)
- Rowan erfährt ed_x_q_line („Nobody dares him about Cody: not his parents, not his friends. He did not know the line w…“) (`q_ed_rift`)
- Notiz ed: „When you dared him at the Gull Stacks and lost, he said you had made his brother a card g…“ (`q_ed_rift`)
- +q_ed_sorry (`q_ed_sorry`)
- +q_ed_second (`q_ed_sorry`)
- set q_ed_trip (`q_ed_sorry`)
- set q_ed_tday (`q_ed_sorry`)
- +q_ed_second (`q_ed_again`)
- set q_ed_trip (`q_ed_again`)
- set q_ed_tday (`q_ed_again`)

**Figuren (Anzahl Redezeilen):** ed (17)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_ed_rift_done` → Logik in 71-q-ed.js
- `q_ed_sorry` → Logik in 71-q-ed.js
- `q_ed_second` → `q_ed_edge` (Tag 31–140, „The Last Red Cross III – Der Kamin“)
<!-- GEN:END -->
