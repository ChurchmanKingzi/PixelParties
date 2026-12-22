---
id: q_teobalt_error
title: The Thing That Can't Be Scheduled III – Der Fehler im Plan
day: 19-40
time: nach dem dritten Termin
block: Aushang (Ratsbüro oder Mamas Küche); Gespräch; Bungalow 7 abends
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_rota_hint, q_teobalt_tell, q_teobalt_apology, q_teobalt_swap_crates, q_teobalt_swap_q, q_teobalt_ran_q]
status: neu
---

# The Thing That Can't Be Scheduled III – Der Fehler im Plan

## Kurzfassung
Am Morgen nach dem dritten Termin hängt die neue Woche. Teobalt bittet einmal, sie anzusehen („Especially if anything's wrong.“). Im Aushang steht Freddie (CAMARA) am Mittwoch um 16:30 an der Bucht (Bahnseile, gold) und im Campus Store (Kisten, orange). Rowan vergleicht zwei Zeilen auf der Pixel-Tafel und findet es. Wahl: es ihm sagen, still tauschen (Rowans Name auf die Kisten) oder laufen lassen. Gesagt: Er findet erst einen formalen Grund (Freddie habe die Zeit falsch eingetragen), „Noted.“, geht; eine Stunde später an Rowans Tür die Entschuldigung in drei Teilen, der dritte leer: „Three is the part I can't number, which is that I'm sorry.“ Dann: „You found an error in my rota. Nobody finds errors in my rota. They just don't turn up.“ Getauscht: Er merkt es am Bleistiftstrich und fragt, warum Rowan nichts gesagt hat. Gelaufen: Die Kisten standen bis sechs unquittiert vor dem Laden; er schreibt es rot (Rot ist für seine eigenen Fehler).

## Festgelegt
- Teobalts Hinweis auf die neue Woche (`q_teobalt_rota_hint`, beim ersten Ansprechen in Stufe 2) nur bis Mittwoch 16:30; danach gleich `q_teobalt_ran_q` bzw. die Fragen nach Tausch oder Meldung.
- Fehlerpaar `clash_a`/`clash_b` (`STORY.rota.clash`), Ablenker: MACHINE TWO LIST (NJORD) zur selben Zeit, Bahnseile dienstags. Fund: `STORY.rota.found` (Tag).
- Var `q_teobalt_err` (tell | swap | ran), `q_teobalt_clash` (Mittwoch ≥ zwei Tage nach der neuen Woche). Bis Mittwoch 16:30 nicht gesagt: ran. Entschuldigung als Ereignis in den Commons (`ev_q_teobalt_apology`, ab einer Stunde danach), sonst am nächsten Tag beim Ansprechen. Klopfen an der Tür von Bungalow 7 nur, wenn Rowan dort ist; in Mamas Küche oder der Wäscherei kommt er zur Tür herein, sonst die Reihe entlang. Tausch: Klickstelle „The Wednesday crates“ im Campus Store 16:15–17:30.
- Gemeldet zählt für volles Vertrauen (`q_teobalt_told`). Danach Stufe 3 (`q_teobalt_s3`); nach fünf Tagen über den Mittwoch hinaus auch ohne Gespräch.
- Fakten: `teobalt_x_q_error_found`; Teobalt weiß `rowan_x_q_told_error`.

## Ton
Teobalts Niederlagen-Reflex in klein: gleichmäßige Stimme, Verfahren statt Person; die Entschuldigung aufrichtig und nummeriert. Rowan denkt am Ende an das Teal.

## Offene Fäden
- „Why teal?“ (`q_teobalt_teal`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~885 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_rota_hint` — 71-q-teobalt.js:323 · ~31 Wörter
- `q_teobalt_tell` — 71-q-teobalt.js:331 · ~123 Wörter
- `q_teobalt_apology` — 71-q-teobalt.js:348 · ~295 Wörter
- `q_teobalt_swap_crates` — 71-q-teobalt.js:369 · ~74 Wörter
- `q_teobalt_swap_q` — 71-q-teobalt.js:378 · ~200 Wörter
- `q_teobalt_ran_q` — 71-q-teobalt.js:396 · ~162 Wörter

**Auslöser:**
- aufgerufen von `talkw_teobalt_post_placement` in Freetime teobalt
- aufgerufen von `talkw_teobalt_evening1` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2` in Freetime teobalt
- aufgerufen von `talkw_teobalt_day2@rare_lobby` in Freetime teobalt
- aufgerufen von `talkw_teobalt_classes` in Freetime teobalt
- aufgerufen von `talkw_teobalt_club_fair` in Freetime teobalt
- aufgerufen von `talkw_teobalt_bonfire` in Freetime teobalt
- aufgerufen von `talkw_teobalt_town` in Freetime teobalt
- aufgerufen von `talkw_teobalt_beach` in Freetime teobalt
- aufgerufen von `talkw_teobalt_week2` in Freetime teobalt
- aufgerufen von `talkw_eve_teobalt_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_evening1` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_day2` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_classes` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_town` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_beach` in Freetime eve
- aufgerufen von `talkw_eve_teobalt_week2` in Freetime eve
- Ereignis `ev_q_teobalt_apology` → `q_teobalt_apology`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_teobalt_tell` Auswahl
  - „"Maybe. It's still on your rota."“
  - „Say nothing.“
- `q_teobalt_swap_q` Auswahl
  - „"I didn't want to make a thing of it."“
  - „"I thought you'd take it badly."“
  - „"You've got enough to carry."“
- `q_teobalt_ran_q` Auswahl [wenn !!RO.found(s)]
  - „"I saw it on the board. I should have said."“ → +q_teobalt_ran_said
  - „Say nothing.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +q_teobalt_rota_hint (`q_teobalt_rota_hint`)
- +q_teobalt_told (`q_teobalt_tell`)
- set q_teobalt_err (`q_teobalt_tell`)
- set q_teobalt_apol (`q_teobalt_tell`)
- set q_teobalt_apol_day (`q_teobalt_tell`)
- rota_drop clash_b (`q_teobalt_apology`)
- rota_put clash_b2 (`q_teobalt_apology`)
- +q_teobalt_apol_done (`q_teobalt_apology`)
- Rowan erfährt teobalt_x_q_error_found („Rowan found a real error in his rota (Freddie booked at the bay and the Campus Store at t…“) (`q_teobalt_apology`)
- teobalt erfährt von Rowan rowan_x_q_told_error („He told Teobalt about an error in his rota instead of letting it run.“) (`q_teobalt_apology`)
- Affection teobalt +3 (Told him about the error in his rota) (`q_teobalt_apology`)
- set q_teobalt_s3 (`q_teobalt_apology`)
- +q_teobalt_swap_done (`q_teobalt_swap_crates`)
- rota_tick clash_c done (`q_teobalt_swap_crates`)
- +q_teobalt_swap_q (`q_teobalt_swap_q`)
- Rowan erfährt teobalt_x_q_error_found („Rowan found a real error in his rota (Freddie booked at the bay and the Campus Store at t…“) (`q_teobalt_swap_q`)
- Affection teobalt +1 (Fixed his rota quietly) (`q_teobalt_swap_q`)
- set q_teobalt_s3 (`q_teobalt_swap_q`)
- +q_teobalt_ran_q (`q_teobalt_ran_q`)
- set q_teobalt_s3 (`q_teobalt_ran_q`)

**Figuren (Anzahl Redezeilen):** teobalt (20)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_rota_hint` → Logik in 71-q-teobalt.js
- `q_teobalt_told` → Logik in 71-q-teobalt.js
- `q_teobalt_apol_done` → Logik in 71-q-teobalt.js
- `q_teobalt_swap_done` → Logik in 71-q-teobalt.js
- `q_teobalt_swap_q` → Logik in 71-q-teobalt.js
- `q_teobalt_ran_q` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
