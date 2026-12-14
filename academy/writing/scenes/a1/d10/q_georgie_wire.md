---
id: q_georgie_wire
title: Ember's Wing IV – Fünfzehn Wörter
day: 10-96
time: "15:00"
block: Nachmittag / Campus Store, Postfenster
strand: side
duty: skippable
thread: quest-georgie
covers: [q_georgie_wire, q_georgie_late]
status: neu
---

# Ember's Wing IV – Fünfzehn Wörter

## Kurzfassung
Am Donnerstag kommt das Funktelegramm des Vaters an Catis Schalter: NO WORD LAST WEEK, HOW IS EMBER. Georgie schreibt die Antwort selbst, zählt die Wörter, die Geld kosten, und zahlt mit dem Geld der nächsten Woche fünf Wörter extra: MY FRIEND FIXED HER STOP. Dann gibt sie Rowan eine Zeichnung von Ember: FOR MY FRIEND.

## Festgelegt
- Ereignis beim Betreten des Campus Store 14:30–16:40 am vereinbarten Donnerstag (oder Klick auf Georgie am Fenster). Telegramm: GEORGIE STOP NO WORD LAST WEEK STOP HOW IS EMBER STOP PAPA. Georgie hatte die Ember-Frage letzte Woche nicht beantwortet („A lie would be most of it.“).
- Georgie zahlt selbst: Umschlag des Vaters mit dem Geld für zehn Wörter. Antwort: PAPA STOP EMBER WING TORN STOP MENDED GREEN STOP ALL WELL (zehn; ihr Name bleibt weg). Dann der Umschlag der nächsten Woche: MY FRIEND FIXED HER STOP; Cati zählt fünfzehn, ohne Witz. Erstes Mal „friend“ (Fakt `georgie_x_q_friend`). Cati: STOP zählt (Fakt `cati_x_q_wire`).
- Rowans Antwort: „That's next week's money.“ („Next week I'll put ALL WELL.“), „I only held the chalk.“ („You held the door.“) oder Schweigen.
- Gegenstand „Georgie's Dragon Drawing“ (Pockets; Ember in Grünstift mit genähtem Flügel, FOR MY FRIEND). `QUEST.finish` (Skill „Hatchling“, Rowan weiß nichts davon). +4.
- Verpasst (`q_georgie_late`, ab dem Ende des Fensters, Option „Did your dad's telegram come?“): Sie hat allein geantwortet („Three was the time.“, „You were in it anyway.“), gibt die Zeichnung trotzdem („It's for after. It's after.“). +2, `QUEST.finish`.
- Danach: Option „How's Ember?“ einmal: Ember wieder auf der Tischkante; mit Rowan am Fenster schrieb der Vater GOOD STOP.

## Ton
Still und genau; das Wort „friend“ wird nicht kommentiert, nur gezählt. Cati warm und salzig, hier ausnahmsweise ganz praktisch.

## Offene Fäden
- Keine.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~738 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_georgie_wire` — 71-q-georgie.js:472 · ~619 Wörter
- `q_georgie_late` — 71-q-georgie.js:523 · ~119 Wörter

**Auslöser:**
- Ereignis `ev_q_georgie_wire` → `q_georgie_wire` 14:30–16:40
- aufgerufen von `talkw_georgie_evening1` in Freetime georgie
- aufgerufen von `talkw_georgie_day2` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_lobby` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@library` in Freetime georgie
- aufgerufen von `talkw_georgie_day2@spectral_terrace` in Freetime georgie
- aufgerufen von `talkw_georgie_classes` in Freetime georgie
- aufgerufen von `talkw_georgie_club_fair` in Freetime georgie
- aufgerufen von `talkw_georgie_bonfire` in Freetime georgie
- aufgerufen von `talkw_georgie_town` in Freetime georgie
- aufgerufen von `talkw_georgie_beach` in Freetime georgie
- aufgerufen von `talkw_georgie_week2` in Freetime georgie
- aufgerufen von `talkw_georgie_tod` in Freetime georgie
- aufgerufen von `talkw_eve_georgie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_georgie_day2` in Freetime eve
- aufgerufen von `talkw_eve_georgie_classes` in Freetime eve
- aufgerufen von `talkw_eve_georgie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_georgie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_georgie_town` in Freetime eve
- aufgerufen von `talkw_eve_georgie_beach` in Freetime eve
- aufgerufen von `talkw_eve_georgie_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_georgie_wire` Auswahl
  - „"Does STOP count as a word?"“
  - „Say nothing. Let her count.“
- `q_georgie_wire` Auswahl
  - „"Georgie. That's next week's money."“
  - „"You sewed her. I only held the chalk."“
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_georgie_with (`q_georgie_wire`)
- set q_georgie_fdone (`q_georgie_wire`)
- Affection georgie +4 (Held the door; came at three) (`q_georgie_wire`)
- Rowan erfährt georgie_x_q_friend („Answering her father's telegram herself at Cati's window, she paid next week's money for …“), georgie_x_q_drawing („She drew Ember for Rowan in green pencil, mended wing and all, and wrote underneath in ca…“), cati_x_q_wire („On a telegram form everything counts, STOP included; she counts the words at her window, …“) (`q_georgie_wire`)
- Notiz georgie: „Answered her father's telegram herself at Cati's window, counting every word, and paid ne…“ (`q_georgie_wire`)
- Notiz cati: „Counted Georgie's reply telegram, fifteen words, without a single joke, and put it in the…“ (`q_georgie_wire`)
- set q_georgie_fdone (`q_georgie_late`)
- Affection georgie +2 (Helped mend Ember) (`q_georgie_late`)
- Rowan erfährt georgie_x_q_drawing („She drew Ember for Rowan in green pencil, mended wing and all, and wrote underneath in ca…“) (`q_georgie_late`)
- Notiz georgie: „Answered her father's telegram without you on Thursday; you weren't at the window at thre…“ (`q_georgie_late`)

**Figuren (Anzahl Redezeilen):** georgie (11), cati (5)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_georgie_with` → Logik in 71-q-georgie.js
<!-- GEN:END -->
