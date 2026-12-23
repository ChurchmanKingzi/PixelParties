---
id: q_teobalt_start
title: The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal
day: 15-25
time: "18:00"
block: Abend / Mamas Küche, dann Student Council Chamber
strand: side
duty: skippable
thread: quest-teobalt
covers: [q_teobalt_start, q_teobalt_rota_look, q_teobalt_boiler_look]
status: neu
---

# The Thing That Can't Be Scheduled I – Ein Teller für den Ratssaal

## Kurzfassung
Nach dem Abendessen bei Mama steht ein Teller unter einem Tuch für „the boy from up the hill with the clipboard“. Mama bittet niemanden („Food is not a favor. Food you just bring.“) und sieht Rowan demonstrativ nicht an. Rowan trägt den Teller hinauf in den Ratssaal: Teobalt allein mit vier Stapeln, „Four minutes.“, er braucht elf. Rowan fragt nach zu Hause: sechs Kinder, ein Bad, der Wachsmalkalender mit zehn, Luc führt ihn jetzt. „Nobody has asked me that since the ferry.“ Dann schreibt er Rowan in teal auf seinen Aushang, mit drei Terminen und Uhrzeiten (Aufbau 1).

## Festgelegt
- Start der Quest (70-quests.js): 50 Zuneigung, `teobalt_e1` (Flag `teobalt_e1_done`; Ersatz `bf_log`, OPEN O-281), Werktagabend Tag 15–25 (später reicht die Zeit bis zum letzten möglichen Anruftag 44 nicht), 18:00–20:30 in Mamas Küche (Ereignis `ev_q_teobalt_start` oder beim Ansprechen Mamas, talkMood), nicht 18/19/20/23/26/27/29. Nein: frühestens drei Tage später wieder; zweites Nein schließt die Quest (`q_teobalt_closed`).
- Der Start ist `teobalt_e2` (Flag `teobalt_e2_done`): Essen ungefragt in den Ratssaal, nach zu Hause gefragt. `QUEST.begin`, Stufe 1, Vars `q_teobalt_d0`, `q_teobalt_t1/t2/t3` (nächster Werktag ohne Sperrtag; Boiler auch am Wochenende).
- Aushang (`STORY.rota`, rückwirkend immer da): Ratsbüro links neben dem Fenster, Mamas Küche über der Arbeitsplatte, Klickstelle „The duty rota“ (`q_teobalt_rota_look`). Rowan steht ab `teobalt_e1` unten als ON CALL in teal. Der Boiler in Mamas Küche (Sprite, Klickstelle „The boiler“, `q_teobalt_boiler_look`): Kladde am Nagel, auf dem Umschlag der Haupthahn der Reihe („under the kitchen steps, red wheel“, Flag `q_teobalt_cover_read`).
- Aushang in Mamas Küche (Bungalow 1, Karte `commons__0`) über der zweiten Arbeitsplatte, Stelle 12/3; Boiler links neben der Tür, Stelle 10/14 (`commons__8` ist das verschlossene Steward's House).
- Nach der Szene sitzt Teobalt bis 21:00 im Ratsbüro (Bühnenplatz `q_teobalt_eve0`), wo die Szene ihn lässt.
- Fakten: `teobalt_5`, `teobalt_x_q_crayon_calendar`, `teobalt_x_q_rota_teal`; Teobalt weiß `rowan_x_q_turns_up`.

## Ton
Mama laut und warm, aber hier knapp, mit Absicht wegsehend; Teobalt höflich, müde, zählt Minuten und vergisst sie. Keine Rührung ausbuchstabiert.

## Offene Fäden
- Die drei Termine (`q_teobalt_t1` ff.).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~876 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_teobalt_start` — 71-q-teobalt.js:178 · ~657 Wörter
- `q_teobalt_rota_look` — 71-q-teobalt.js:146 · ~103 Wörter
- `q_teobalt_boiler_look` — 71-q-teobalt.js:167 · ~116 Wörter

**Auslöser:**
- Ereignis `ev_q_teobalt_start` → `q_teobalt_start` 18:00–20:30
- aufgerufen von `talkw_odalys_post_placement` in Freetime odalys
- aufgerufen von `talkw_odalys_day2` in Freetime odalys
- aufgerufen von `talkw_odalys_classes` in Freetime odalys
- aufgerufen von `talkw_odalys_club_fair` in Freetime odalys
- aufgerufen von `talkw_odalys_bonfire` in Freetime odalys
- aufgerufen von `talkw_odalys_town` in Freetime odalys
- aufgerufen von `talkw_odalys_beach` in Freetime odalys
- aufgerufen von `talkw_odalys_week2` in Freetime odalys
- aufgerufen von `talkw_odalys_tod` in Freetime odalys

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `teobalt_5` („He is the eldest of six and ran the household calendar from the age o…“) ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht (chat_teobalt_1 || ASHORE(s)) && chat_teobalt_2 && chat_te…]; `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [Option „"Teobalt, tell her about the bathroom rota."“ › wenn chat_teo…]

**Entscheidungen des Spielers:**
- `q_teobalt_start` Auswahl
  - „Take the plate up the hill.“ → +q_teobalt_took
  - „Not tonight.“ → set q_teobalt_no
- `q_teobalt_start` Auswahl
  - „"How's home? You never say."“
  - „"Who taught you to make lists like that?"“
- `q_teobalt_rota_look` Auswahl [wenn RO.found(s) === s.day && AT_STAGE(2)(s) && !V(s, "q_teobalt_err") && (s.day < T(s, "…]
  - „Tell Teobalt. It's his rota.“ → set q_teobalt_err
  - „Fix it quietly: put your own name on the crates.“ → rota_tick clash_b struck; rota_put clash_c; set q_teobalt_err
  - „Leave it. Not your rota.“ → set q_teobalt_err

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +teobalt_e2_done (`q_teobalt_start`)
- Rowan erfährt teobalt_5 („He is the eldest of six and ran the household calendar from the age of ten.“), teobalt_x_q_crayon_calendar („At ten he ran his family's calendar in crayon, a color for each of the six children, with…“) (`q_teobalt_start`)
- Affection teobalt +3 (Brought him supper unasked, and asked about home) (`q_teobalt_start`)
- set q_teobalt_d0 (`q_teobalt_start`)
- set q_teobalt_t1 (`q_teobalt_start`)
- set q_teobalt_t2 (`q_teobalt_start`)
- set q_teobalt_t3 (`q_teobalt_start`)
- q_teobalt_rows  (`q_teobalt_start`)
- Rowan erfährt teobalt_x_q_rota_teal („He gives people who turn up times on his duty rota, in teal; his rota hangs on Mama's kit…“) (`q_teobalt_start`)
- teobalt erfährt von Rowan rowan_x_q_turns_up („He turns up when he says he will; Teobalt has given him times on the rota.“) (`q_teobalt_start`)
- rota_record  (`q_teobalt_rota_look`)
- +q_teobalt_cover_read (`q_teobalt_boiler_look`)

**Figuren (Anzahl Redezeilen):** teobalt (9), odalys (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_teobalt_took` → Logik in 71-q-teobalt.js
- `q_teobalt_closed` → Logik in 71-q-teobalt.js
<!-- GEN:END -->
