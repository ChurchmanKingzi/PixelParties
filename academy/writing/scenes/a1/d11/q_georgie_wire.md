---
id: q_georgie_wire
title: Ember's Wing IV – Fünfzehn Wörter
day: 11-96
time: "16:45"
block: Nachmittag / Campus Store, Postfenster
strand: side
duty: skippable
thread: quest-georgie
covers: [q_georgie_wire, q_georgie_late]
status: neu
---

# Ember's Wing IV – Fünfzehn Wörter

## Kurzfassung
Am Donnerstag kommt das Funktelegramm des Vaters an Catis Schalter: NOTHING ABOUT EMBER LAST WEEK, HOW IS SHE. Georgie schreibt die Antwort selbst, zählt die Wörter, die Geld kosten, und zahlt mit dem Geld der nächsten Woche fünf Wörter extra: MY FRIEND FIXED HER STOP. Dann gibt sie Rowan eine Zeichnung von Ember: NOTHING WRONG WITH HER.

## Festgelegt
- Ereignis beim Betreten des Campus Store 16:30–16:58 am vereinbarten Donnerstag (oder Klick auf Georgie am Fenster; bis halb fünf ist sie donnerstags Pippas „Uhr“ in der Dunkelkammer). Cati stellt sich vor, falls nötig. Telegramm: GEORGIE STOP NOTHING ABOUT EMBER LAST WEEK STOP HOW IS SHE STOP PAPA. Cati bietet die übliche Antwort an (ALL WELL STOP GEORGIE, vier Wörter). Georgie hatte die Ember-Frage letzte Woche nicht beantwortet („A lie would be most of it.“).
- Georgie zahlt selbst: Umschlag des Vaters mit dem Geld für zehn Wörter. Antwort: EMBER WING TORN STOP MENDED GREEN STOP ALL WELL STOP (zehn; ihr Name bleibt weg). Dann der Umschlag der nächsten Woche: MY FRIEND FIXED HER STOP; Cati zählt fünfzehn, ohne Witz. Erstes Mal „friend“ (Fakt `georgie_x_q_friend`). Cati: STOP zählt (Fakt `cati_x_q_wire`).
- Rowans Antwort: „That's next week's money.“ („Next week I'll put ALL WELL STOP. That's three. There are five left.“), „I only held the chalk.“ („You held the door.“) oder Schweigen.
- Gegenstand „Georgie's Dragon Drawing“ (Pockets; Ember in Grünstift mit genähtem Flügel, darunter NOTHING WRONG WITH HER: die Antwort auf HOW IS SHE). `QUEST.finish` (Skill „Hatchling“, Rowan weiß nichts davon). +4.
- Verpasst (`q_georgie_late`, ab dem Ende des Fensters, Option „Did your dad's telegram come?“): Sie hat allein geantwortet („A quarter to five was the time.“, „You were in it anyway.“), gibt die Zeichnung trotzdem („It's for after. It's after.“). +2, `QUEST.finish`. Fragt Rowan eine Woche lang nicht, endet die Quest still als geschafft (`q_georgie_owed`), die Option bleibt (O-220).
- Danach: Option „How's Ember?“ einmal: Ember wieder auf der Tischkante; mit Rowan am Fenster schrieb der Vater GOOD STOP (erst ab dem nächsten Donnerstag; davor: „He answers on Thursday.“). Kommt Rowan vor Viertel vor fünf, dankt sie fürs Frühsein („Early is allowed.“).

## Ton
Still und genau; das Wort „friend“ wird nicht kommentiert, nur gezählt. Cati warm und salzig, hier ausnahmsweise ganz praktisch.

## Offene Fäden
- Keine.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~790 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_georgie_wire` — 71-q-georgie.js:515 · ~665 Wörter
- `q_georgie_late` — 71-q-georgie.js:568 · ~125 Wörter

**Auslöser:**
- Ereignis `ev_q_georgie_wire` → `q_georgie_wire` 16:30–16:58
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
- `met_cati` ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); Freetime cati [wenn !s.flags["met_" + id]]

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
- set q_georgie_wat (`q_georgie_wire`)
- lernt cati kennen (Cati Fagundes) (`q_georgie_wire`)
- set q_georgie_fdone (`q_georgie_wire`)
- Affection georgie +4 (Held the door; came to the window) (`q_georgie_wire`)
- Rowan erfährt georgie_x_q_friend („Answering her father's telegram herself at Cati's window, she paid next week's money for …“), georgie_x_q_drawing („She drew Ember for Rowan in green pencil, mended wing and all, and wrote underneath in ca…“), cati_x_q_wire („On a telegram form everything counts, STOP included; she counts the words at her window, …“) (`q_georgie_wire`)
- Notiz georgie: „Answered her father's telegram herself at Cati's window, counting every word, and paid ne…“ (`q_georgie_wire`)
- Notiz cati: „Counted Georgie's reply telegram, fifteen words, without a single joke, and put it in the…“ (`q_georgie_wire`)
- set q_georgie_fdone (`q_georgie_late`)
- Affection georgie +2 (Helped mend Ember) (`q_georgie_late`)
- Rowan erfährt georgie_x_q_drawing („She drew Ember for Rowan in green pencil, mended wing and all, and wrote underneath in ca…“) (`q_georgie_late`)
- Notiz georgie: „Answered her father's telegram without you on Thursday; you weren't at the window at a qu…“ (`q_georgie_late`)

**Figuren (Anzahl Redezeilen):** georgie (14), cati (6)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_georgie_with` → Logik in 71-q-georgie.js
<!-- GEN:END -->
