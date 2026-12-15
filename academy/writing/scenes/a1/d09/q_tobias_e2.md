---
id: q_tobias_e2
title: Keeley 0 – The whole rule (tobias_e2)
day: 9-39
time: "22:00"
block: Nacht / Bungalowreihe am Commons Beach
strand: side
duty: skippable
thread: quest-tobias
covers: [q_tobias_e2, q_tobias_spar]
status: neu
---

# Keeley 0 – The whole rule (tobias_e2)

## Kurzfassung
Spät auf der Bungalowreihe kommt Tobias hinter Bungalow 5 hervor, eine Karte in der Hülle, die Hände zuerst leer gezeigt. Rowan schweigt („Saw what?“), hilft einmal mit (legt die Karte durchs Rückfenster auf ein Kissen) oder fragt nach; wer mit Teobalt droht, verliert ihn. Danach darf Rowan im Gym den Boxsack halten.

## Festgelegt
- Bibel `tobias_e2` ist nur hier gebaut: Ereignis `ev_q_tobias_e2`, Tag 9–39 (vor Brants Fall), 22:00–23:45 auf Commons Beach, ab Zuneigung 30, nicht in den Nächten 15/17/18/19/20/23/26/27/33/40.
- Ergebnis `q_tobias_e2` = quiet | helped | grass; Flag `tobias_e2_done` (außer grass). „grass“: `tobias_dislike_4`, −3, Quest „Keeley“ beginnt nie.
- Kanon `tobias_6` (Kissen): Tobias sagt nie ja dazu („People look at their pillow, yeah? Never at who put it there.“).
- Boxsack halten im Gym (Gesprächsoption „Hold the bag for him.“, einmal): `tobias_like_5`, +1.

## Ton
Nachts, leise, kein Wort zu viel. Tobias testet, ob Rowan hinsieht und ob er den Mund hält; keine Erklärung, keine Moral.

## Offene Fäden
- keine

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~481 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_tobias_e2` — 71-q-tobias.js:188 · ~399 Wörter
- `q_tobias_spar` — 71-q-tobias.js:235 · ~82 Wörter

**Auslöser:**
- Ereignis `ev_q_tobias_e2` → `q_tobias_e2` 22:00–23:45
- aufgerufen von `talkw_tobias_post_placement` in Freetime tobias
- aufgerufen von `talkw_tobias_evening1` in Freetime tobias
- aufgerufen von `talkw_tobias_day2` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@quad` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@cafeteria` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@gym` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@boathouse` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@harbor` in Freetime tobias
- aufgerufen von `talkw_tobias_day2@commons_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_classes` in Freetime tobias
- aufgerufen von `talkw_tobias_club_fair` in Freetime tobias
- aufgerufen von `talkw_tobias_bonfire` in Freetime tobias
- aufgerufen von `talkw_tobias_town` in Freetime tobias
- aufgerufen von `talkw_tobias_beach` in Freetime tobias
- aufgerufen von `talkw_tobias_week2` in Freetime tobias
- aufgerufen von `talkw_tobias_tod` in Freetime tobias
- aufgerufen von `talkw_eve_tobias_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_tobias_evening1` in Freetime eve
- aufgerufen von `talkw_eve_tobias_day2` in Freetime eve
- aufgerufen von `talkw_eve_tobias_classes` in Freetime eve
- aufgerufen von `talkw_eve_tobias_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_tobias_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_tobias_town` in Freetime eve
- aufgerufen von `talkw_eve_tobias_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `tobias_6` („Things that went missing from the bully of Rare Hall have a way of tu…“) ← `q_nathan_leads` (Tag 13–25, „The Evidence II – Wer was verloren hat“) [Option „"Nathan says you went red. Is it dangerous?"“]

**Entscheidungen des Spielers:**
- `q_tobias_e2` Auswahl [Option „"Whose card is that?"“]
  - „"Fair."“ → set q_tobias_e2; Affection tobias +1 (Let it go)
  - „"Maybe I should mention it to Teobalt."“ → set q_tobias_e2; Rowan erfährt tobias_dislike_4 („Snitches“); Affection tobias -3 (Threatened to grass)
- `q_tobias_e2` Auswahl
  - „"Saw what?"“ → set q_tobias_e2; Affection tobias +2 (Kept his mouth shut)
  - „"Next time, take me."“ → set q_tobias_e2; Affection tobias +3 (Lent a hand, once)
  - „"Whose card is that?"“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_tobias_e2_seen (`q_tobias_e2`)
- +tobias_e2_done (`q_tobias_e2`)
- Rowan erfährt tobias_6 („Things that went missing from the bully of Rare Hall have a way of turning up back on the…“) (`q_tobias_e2`)
- Notiz tobias: „Somebody puts the cards Brant takes back on their owners' pillows at night. Tobias never …“ (`q_tobias_e2`)
- +q_tobias_spar (`q_tobias_spar`)
- Rowan erfährt tobias_like_5 („Boxing, done properly“) (`q_tobias_spar`)
- Affection tobias +1 (Held the bag) (`q_tobias_spar`)

**Figuren (Anzahl Redezeilen):** tobias (12)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_tobias_e2_seen` → Logik in 71-q-tobias.js
- `tobias_e2_done` → Logik in 71-q-tobias.js
- `q_tobias_spar` → Logik in 71-q-tobias.js
<!-- GEN:END -->
