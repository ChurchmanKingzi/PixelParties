---
id: q_noor_choice
title: The Ruling IV – Wem zuerst
day: 21-49
time: "12:00"
block: Tag / wo Noor gerade ist
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_choice, q_noor_quiet_mood]
status: neu
---

# The Ruling IV – Wem zuerst

## Kurzfassung
Ab dem Fertig-Tag liest Noor Rowan das Urteil vor, ohne aufs Blatt zu sehen: Ansels Entscheidung richtig, seine Begründung falsch; Vigo hatte die Regel richtig und die Zahl falsch. Sie möchte es beiden zusammen vorlesen, und das wird nicht geschehen. „I am good at being correct, Rowan. I do not know whether that is the same as being kind.“ Wahl: mit ihr samstags zu Vigo in die Schmiede, zuerst zu Ansel (der gebeten hat), oder sie allein gehen lassen.

## Festgelegt
- Option bei Noor „Is the ruling written?“ ab `q_noor_ready`; vorher „How's the ruling coming?“.
- Var `q_noor_route` (vigo | ansel | alone), `q_noor_meet`: Vigo samstags 10:00 Schmiede; Ansel samstags 10:00 in der Mühle oder sonntags 11:00 an der Mühlentür; allein der nächste Wochenendtag (offscreen). Nie an Tag 20, 27, 48, 49, 63 (Cup, Morgen nach der Nacht an der Tür, Zwischenprüfungen, Scrimmage); heute nur, wenn der Termin noch nicht begonnen hat. Noor nennt den Tag („Saturday“, „tomorrow“, „the Saturday after next“). Kalendereintrag für die beiden begleiteten Wege; Erinnerung bei Noor „About reading the ruling…“.
- Stufe 4. Zehn Tage nicht abgeholt → Noor geht allein. Termin verpasst → allein (`q_noor_stood_up`, −1).
- `q_noor_quiet_mood`: Im Allein-Weg (gewählt oder versetzt) grüßt sie bis zum Ende-Sonntag (dort bis 19:00) kürzer, mit wechselnden stillen Zeilen. Beim ersten Mal sagt sie, dass es gelesen ist und wann Vigo und Ansel in der Ash and Ante sitzen („You need not come.“; versetzt dazu „You did not come on Saturday. I went in alone.“), Var `q_noor_told_end`; erst danach steht das Ende im Kalender (Spieltest 15.12.2026: vorher erfuhr Rowan davon nur aus dem Kalender, mit falschem Titel „Noor asked you to be there“).
- Fakt `noor_x_q_kind`.

## Ton
Leise, ein einziges Zögern; „Yes.“ kommt ihr zu schnell, wenn Rowan mitgeht.

## Offene Fäden
- Übergabe (`q_noor_deliver`), Ende am Sonntag darauf (`q_noor_end`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~534 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_choice` — 71-q-noor.js:457 · ~398 Wörter
- `q_noor_quiet_mood` — 71-q-noor.js:645 · ~136 Wörter

**Auslöser:**
- aufgerufen von `talkw_noor_post_placement` in Freetime noor
- aufgerufen von `talkw_noor_evening1` in Freetime noor
- aufgerufen von `talkw_noor_day2` in Freetime noor
- aufgerufen von `talkw_noor_day2@rare_lobby` in Freetime noor
- aufgerufen von `talkw_noor_classes` in Freetime noor
- aufgerufen von `talkw_noor_club_fair` in Freetime noor
- aufgerufen von `talkw_noor_bonfire` in Freetime noor
- aufgerufen von `talkw_noor_town` in Freetime noor
- aufgerufen von `talkw_noor_beach` in Freetime noor
- aufgerufen von `talkw_noor_week2` in Freetime noor
- aufgerufen von `talkw_eve_noor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_noor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_noor_day2` in Freetime eve
- aufgerufen von `talkw_eve_noor_classes` in Freetime eve
- aufgerufen von `talkw_eve_noor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_noor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_noor_town` in Freetime eve
- aufgerufen von `talkw_eve_noor_beach` in Freetime eve
- aufgerufen von `talkw_eve_noor_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_noor_choice` Auswahl
  - „"I'll come with you to Vigo. To the forge."“ → set q_noor_route; set q_noor_meet
  - „"Take it to Ansel first. He asked for it."“ → set q_noor_route; set q_noor_meet
  - „"It's your ruling. You should do it yourself."“ → set q_noor_route; set q_noor_meet

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt noor_x_q_kind („Before reading her ruling to the men it was about, she said she is good at being correct …“) (`q_noor_choice`)
- set q_noor_told_end — wenn !V(s, "q_noor_told_end") (`q_noor_quiet_mood`)

**Figuren (Anzahl Redezeilen):** noor (11)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- nirgends (noch)
<!-- GEN:END -->
