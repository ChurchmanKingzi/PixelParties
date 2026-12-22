---
id: q_inya_leg
title: Under the Bunk IV – Das Bein, und Mama Odalys
day: 12-75
time: "18:30"
block: Abend
strand: side
duty: skippable
thread: quest-inya
covers: [q_inya_leg]
status: neu
---

# Under the Bunk IV – Das Bein, und Mama Odalys

## Kurzfassung
Das Bein ist verheilt, aber schief: Es schiebt nicht mehr. Draußen wäre er ein langsames Kaninchen unter einem Bussard, auf die Fähre will Inya ihn nicht geben. Sie gehen zu Mama in die Küche; diesmal fragt Inya, Rowan steht daneben. Mama hat es längst gewusst: „I cook for thirty. I count the greens.“ (die Petersilie, die Inya in einer Serviette vom Tisch trägt) Hinter ihrer Küche steht der alte Auslauf „from before the fox“, Baylee deckt morgen das Dach, und es gibt eine fünfte Hausregel: „Five! Everybody feeds the rabbit!“

## Festgelegt
- Stufe 4. Fakten `odalys_x_counts_greens`, `odalys_x_old_run`. Wortlaut aus QUESTS.md: „I cook for thirty.“ (O-158 entschieden: achtzehn Erstsemester auf der Reihe, Mama kocht für die ganzen Commons samt älteren Schülern, Rafa und Gästen, also dreißig; Livvie spült an Mamas Spüle darum „Thirty plates, thirty bowls“, `talk_livvie_day2@commons_kitchen`).
- Rowan, der lügt („It was my idea“), bekommt „Don't lie in my kitchen, mijo. It curdles things.“
- Inya beißt das „please“ ab, wenn Rowan sie ansieht.
- Am Abend, an dem Inya laut Tagesplan Zeit hat (Kalender „The splint“ und ihre Ansage nennen diesen Tag, in der Bucht-Woche z. B. „Saturday“); spätestens zwei Tage nach der Ansage abends auch ohne Rücksicht auf ihren Plan (`ev_q_inya_leg2`, 17:00–23:00), ab fünf Tagen auch tagsüber (Text dann „Morning“/„after breakfast“), damit nichts hängt.

## Ton
Ernst ohne Pathos; Mamas Wärme kommt über Befehle.

## Offene Fäden
- Der Stall (q_inya_hutch).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~536 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_inya_leg` — 71-q-inya.js:709 · ~536 Wörter

**Auslöser:**
- Ereignis `ev_q_inya_leg` → `q_inya_leg` 18:30–21:30, wiederholbar
- Ereignis `ev_q_inya_leg2` → `q_inya_leg` 08:00–23:00, wiederholbar

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `q_inya_hay` ← `q_inya_hay` (Tag 10–63, „Under the Bunk – Heu von Hattie“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"Captain Stroud could take him to the mainland. There must be a rescue."“
  - „"Then he needs a where. Mama's got the only kitchen on the row with a yard."“ → Affection inya +1 (Didn't say ferry)
  - „"I'll ask Mama Odalys for you."“
- Auswahl
  - „Say nothing. Stand there.“ → Affection odalys +1 (Let her ask for herself)
  - „"It was my idea to keep it quiet."“ → Affection odalys -1 (Lied to my face, nicely)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt odalys_x_counts_greens („She counts the greens in her kitchen as well as the plates, and noticed within a week whe…“), odalys_x_old_run („There is an old rabbit run behind the kitchen bungalow from years ago, empty since a fox …“)
- set q_inya_leg_day
- Notiz odalys: „Knew about Inya's rabbit all along: 'I cook for thirty. I count the greens.' Gave him the…“

**Figuren (Anzahl Redezeilen):** inya (13), odalys (7)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
