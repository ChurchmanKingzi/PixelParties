---
id: q_noor_start
title: The Ruling I – Das Foto hinter dem Tresen
day: 14-49
time: "19:00"
block: Abend / Ash and Ante (Swap Night)
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_start, q_noor_hint]
status: neu
---

# The Ruling I – Das Foto hinter dem Tresen

## Kurzfassung
Swap Night in der Ash and Ante. Noor sitzt am Fensterende der Bank mit einer Kanne Tee und entscheidet zwei Streitfälle von ihrem Platz aus. Merrick erzählt mit ausgezogenen Stiefeln das Inselfinale; ein Gast am Tresen witzelt, Ansel werde herunterkommen und über die Erzählung urteilen. Vigo legt drei Münzen hin und geht. Noor sieht das Foto an der Wand hinter dem Tresen und fragt: „Has anyone ever reviewed it?“ Maeve: Niemand fragt, man erzählt. Noor richtet nicht ungefragt. Wahl: Merrick fragen (er bittet aus Spaß, dann flüsternd „Please.“), Ansel fragen wollen oder es lassen. Noor legt trotzdem eine Akte an („Anyone may keep a file.“) und gibt sie Rowan.

## Festgelegt
- Start der Quest „The Ruling“ (70-quests.js): 50 Zuneigung zu Noor, Tag 14–49, nur sonntags 19:00–21:30 in der Ash and Ante (Swap Night, Hausregel-Abend), nicht Tag 35 (Ashtons Party) und 63. Noor sitzt dann am Fenster (`STORY.stageAt`, Platz old_lanes__15 2/6); Rückfall-Ereignis `ev_q_noor_start`, wenn Rowan in der Kneipe schon mit jemand anderem gesprochen hat. Danach bleibt sie bis halb zehn sitzen (`q_noor_sit`).
- `q_noor_hint`: einmal, sobald der Start bereit ist (talkMood), sagt Noor, dass Maeve sonntags abends eine Schiedsrichterin will und sie dort am Fenster sitzt (`noor_x_q_sundays`).
- `QUEST.begin`, Stufe 1, Var `q_noor_d0`. Vigo geht an diesem Abend (`q_noor_left`; er steht dann nicht mehr am Stammtisch).
- Bitte: `q_noor_req = merrick`, wenn Rowan Merrick fragt; sonst später `ansel` (`q_noor_ansel`). Ohne jede Bitte endet die Quest nach 21 Tagen still (`q_noor_lapsed`).
- Gegenstand „Noor's Case Notes“ (Pockets › Case Notes, `STORY.ruling`), erster Eintrag: die vier Kartentexte. Hinweise auf das Foto und den Courier in der Bibliothek.
- Fakten: `noor_x_rules_when_asked`, `noor_x_q_review_asked`, `maeve_x_q_photo_wall`, ggf. `merrick_x_q_champion`.

## Ton
Laut, verraucht, Merrick auf Marktlautstärke; Noor leise und genau, Maeve knapp mit Kreide. Vigos Abgang ohne ein Wort. Rowan denkt eine Zeile.

## Offene Fäden
- Ansels Gründe an der Mühle (`q_noor_ansel`), die übrigen Aussagen, der Tisch (`q_noor_table`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~883 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_start` — 71-q-noor.js:169 · ~813 Wörter
- `q_noor_hint` — 71-q-noor.js:158 · ~70 Wörter

**Auslöser:**
- Ereignis `ev_q_noor_start` → `q_noor_start` 19:00–21:30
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
- `q_noor_start` Auswahl
  - „Ask Merrick whether he'd want it looked at.“ → set q_noor_req; Rowan erfährt merrick_x_q_champion („He won the island final twelve years ago on Ansel's ruling, and has told it so often he n…“); Affection merrick +1 (Asked whether the final should be looked at)
  - „"Ansel's the one it was about. I'll ask him."“
  - „"Leave it. It's twelve years old."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_noor_d0 (`q_noor_start`)
- set q_noor_sit (`q_noor_start`)
- set q_noor_left (`q_noor_start`)
- Rowan erfährt noor_x_rules_when_asked („She gives rulings only when someone asks her for one.“), noor_x_q_review_asked („Seeing the photograph of the island final behind Maeve's bar, she asked whether anyone ha…“), maeve_x_q_photo_wall („The framed photograph on the wall behind the bar at the Ash and Ante shows the island fin…“) (`q_noor_start`)
- ruling cards (`q_noor_start`)
- set q_noor_case_seen (`q_noor_start`)
- Affection noor +1 (Didn't laugh at the joke) (`q_noor_start`)
- Notiz noor: „Asked whether anyone ever reviewed the island final, and keeps a file on it in case someb…“ (`q_noor_start`)
- Notiz merrick: „Won the island final twelve years ago, on Ansel Pruitt's ruling. Tells it differently eve…“ (`q_noor_start`)
- +q_noor_hint (`q_noor_hint`)
- Rowan erfährt noor_x_q_sundays („On Sunday evenings she sits by the window of the Ash and Ante with a pot of tea and judge…“) (`q_noor_hint`)

**Figuren (Anzahl Redezeilen):** noor (13), maeve (2), merrick (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_noor_hint` → Logik in 71-q-noor.js
<!-- GEN:END -->
