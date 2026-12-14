---
id: q_ed_rift
title: The Last Red Cross IV – Die Grenze
day: 31-140
time: "16:00"
block: Abend / Bungalow 5 (oder wo Rowan Ed trifft)
strand: side
duty: skippable
thread: quest-ed
covers: [q_ed_rift, q_ed_cold, q_ed_sorry, q_ed_again, q_ed_mood]
status: neu
---

# The Last Red Cross IV – Die Grenze

## Kurzfassung
Hat Rowan das Duell an der Kante verloren, sitzt Ed am selben Abend auf seiner Koje, die Stiefel noch an, wie er gesagt hat. Er springt nicht auf, ruft Rowans Namen nicht. Leise, ohne einen Großbuchstaben: „You made Cody a card game.“ Niemand dared ihn wegen Cody. „I'd like it if you went now. Please.“ Ab dem nächsten Tag kann Rowan sich entschuldigen; Ed: „Ask me again. Not with cards. Just ask.“ Hat Rowan an der Kante „Let's go home“ gesagt, fragt er am Tag danach einfach nach den Gull Stacks.

## Festgelegt
- q_ed_rift: am Tag der Niederlage vom Ende der Kanten-Szene bis 23:00 auf der Koje (Bühnenplatz in Bungalow 5; vorher stand er bis 16:00 an seinem Tagesplatz und sprach dort fröhlich), an späteren Tagen als Ereignis, wo Rowan Ed trifft.
- q_ed_cold (Gegenlesen 14.12.2026): Nach der Koje-Szene bis zur Entschuldigung sitzt Ed nachmittags und abends (13:00–22:00) auf seinem Bett in Bungalow 5, wie er an der Kante gesagt hat („sit on my bed like a normal person“); ein Klick spielt q_ed_cold statt seiner Freetime (sonst hätte er erst seine fröhliche Pool-Zeile gesprochen). Drei Fassungen nach stillen Tagen (winkt nicht und wartet höflich; „It doesn't suit him“; „a perfectly friendly nod … the worst thing he has ever done to you“), Wahl: gleich entschuldigen (→ q_ed_sorry) oder ihn lassen; am Tag der Koje-Szene nur „He asked you to go, and he meant it, so you go.“ Vor der Koje-Szene steht er an späteren Tagen in derselben Zeit ebenso dort (q_ed_rift). Vormittags bleibt die Gesprächsoption.
- q_ed_sorry (Option „I'm sorry about the Gull Stacks.“ ab dem Folgetag): ehrliche Entschuldigung ohne „but“ +2, sonst +1; dann „Come back to the Gull Stacks with me.“ → Stufe 2, übermorgen (nie am Prüfungstag 47, s. q_ed_hunt). Entschuldigt Rowan sich auf der Koje, steht Ed danach auf und geht hinaus („The door bangs behind him“), statt wortlos vom Bett zu verschwinden.
- q_ed_mood (14.12.2026, über die Stimmungs-Weiche `STORY.talkMood` in `99-talk-route.js`): Spricht Rowan Ed außerhalb der Koje-Stunden an, solange er nach dem Bruch auf die Entschuldigung wartet (Stufe 3) oder nach „Let's go home“ auf den zweiten Versuch (Stufe 4), kommt statt seiner fröhlichen Alltagszeile ein gedämpfter Gruß (nach dem Bruch: „Hey“ zu den Stiefeln, dann das Nicken für Leute aus anderen Dorms; nach „Let's go home“: leise, „I'm fine. Like, FINE fine.“). Das Menü mit Entschuldigung bzw. „The Gull Stacks.“ bleibt.
- q_ed_again (Option „The Gull Stacks.“ nach „Let's go home“, ab dem Folgetag): „I don't want to want to. I do, though.“ → Stufe 2, übermorgen.

## Ton
Die unangenehmste Szene mit Ed: kein Ausbruch, nur ein Junge, der plötzlich „please“ sagt. Die Entschuldigung ist kurz und ohne Rechtfertigung.

## Offene Fäden
- Das zweite Mal an der Kante (q_ed_edge).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~916 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_ed_rift` — 71-q-ed.js:526 · ~232 Wörter
- `q_ed_cold` — 71-q-ed.js:560 · ~229 Wörter
- `q_ed_sorry` — 71-q-ed.js:593 · ~213 Wörter
- `q_ed_again` — 71-q-ed.js:617 · ~114 Wörter
- `q_ed_mood` — 71-q-ed.js:788 · ~128 Wörter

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
- `q_ed_cold` Auswahl [wenn nicht V(s, "q_ed_riftday") === s.day]
  - „"Ed. I'm sorry about the Gull Stacks."“
  - „Leave him be for today.“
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
- set q_ed_riftday (`q_ed_rift`)
- Rowan erfährt ed_x_q_line („Nobody dares him about Cody: not his parents, not his friends. He did not know the line w…“) (`q_ed_rift`)
- Notiz ed: „When you dared him at the Gull Stacks and lost, he said you had made his brother a card g…“ (`q_ed_rift`)
- set q_ed_cday — wenn nicht V(s, "q_ed_riftday") === s.day (`q_ed_cold`)
- +q_ed_sorry (`q_ed_sorry`)
- +q_ed_second (`q_ed_sorry`)
- set q_ed_trip (`q_ed_sorry`)
- set q_ed_tday (`q_ed_sorry`)
- +q_ed_second (`q_ed_again`)
- set q_ed_trip (`q_ed_again`)
- set q_ed_tday (`q_ed_again`)

**Figuren (Anzahl Redezeilen):** ed (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_ed_rift_done` → Logik in 71-q-ed.js
- `q_ed_sorry` → Logik in 71-q-ed.js
- `q_ed_second` → `q_ed_edge` (Tag 31–140, „The Last Red Cross III – Der Kamin“)
<!-- GEN:END -->
