---
id: q_noor_ask
title: The Ruling II – Aussagen
day: 15-49
time: "10:00"
block: Wochenende / Mühle, Markt, Schmiede, Ash and Ante, Bibliothek
strand: side
duty: skippable
thread: quest-noor
covers: [q_noor_ansel, q_noor_merrick, q_noor_maeve, q_noor_photo, q_noor_photo_look, q_noor_vigo_no, q_noor_vigo_hook, q_noor_vigo_wall, q_noor_vigo_bearing, q_noor_courier]
status: neu
---

# The Ruling II – Aussagen

## Kurzfassung
Rowan sammelt für Noors Akte, was jeder von jenem Abend sagt, in dessen eigenen Worten. Ansel an der Mühle: „A ruling is a ruling.“, dann seine Begründung (eine zusätzliche Action wecke den King nicht), der ungeöffnete Brief des Komitees, „Tell me if I was right. Don't open it. Tell me.“ Merrick erzählt in drei Fassungen (drei Karten; zwei rote; „the Ankh and a prayer“). Maeve sah, wer zuerst griff: „The big one swung first. Then the king did his trick.“ Das Foto nimmt sie auf Bitte von der Wand: fünf graue Hüllen und eine rote in Vigos Hand. Vigo spricht nur, wenn Rowan über seine Arbeit kommt (Haken drehen, der erste Haken an der Wand, das Mühlenlager): Er zählte zwei Karten zu Beginn des Zuges, und der King löst bei jedem Spell aus. Über das Regelbuch: „Hm. No.“ Im Courier steht die falsche Attack (Heavy Hit), aber die richtige Reihenfolge.

## Festgelegt
- Stufe 1 → 2 mit `q_noor_ansel` (Option bei Ansel, überall wo er steht). Die Stadt ist werktags zu; das alles geschieht samstags und sonntags.
- Ansel steht samstags drinnen in der Mühle, sonntags sitzt er auf der Bank vor der Mühlentür; Erzählzeilen (und seine Begrüßung in `96-food.js`) passen sich an. Den Finger im Wind macht nur die Begrüßung, die Quest-Szene nicht noch einmal (Spieltest 15.12.2026). In der Kneipe sitzt Vigo rechts am runden Tisch (11/10, `96-lanes.js`); auf 9/11 verdeckte ihn der Hocker.
- Merrick: eine Fassung je Tag (`q_noor_mk_day`), Markt (Mi/Sa) oder Kneipe. Vigo: falscher Zugang sperrt den Tag (`q_noor_vigo_no`); Haken nur in der Schmiede, Wand nur in der Kneipe, Lager, sobald Rowan davon weiß. Foto nur in der Kneipe, solange Maeve dort ist (auch über die Klickstelle „The photograph behind the bar“). Courier: Klickstelle in der Bibliothek (08–22 Uhr, nur in der Quest).
- Akteneinträge in `STORY.ruling` (ansel, merrick_a/b/c, maeve, photo, vigo, courier); Merricks Fassungen und der Courier werden als Beweis verworfen, nicht als Menschen.
- Fakten: `ansel_x_q_reason`, `merrick_x_q_champion`, `maeve_x_q_order`, `maeve_x_q_photo`, `vigo_x_q_count`, `rowan_x_q_courier`, `ansel_x_letter`.
- Verfall: 21 Tage ohne neuen Beweis → Noor urteilt allein (`q_noor_self`, weniger sicher).

## Ton
Ansel langsam, mit Pausen; Merrick laut, einmal flüsternd; Maeve trocken; Vigo „Hm.“, kurze Sätze, nie „just“.

## Offene Fäden
- Nachstellen am Stammtisch (`q_noor_table`), sobald Ansels Aussage und zwei weitere Beweise da sind.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (10, zusammen ~1936 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_noor_ansel` — 71-q-noor.js:227 · ~361 Wörter
- `q_noor_merrick` — 71-q-noor.js:257 · ~221 Wörter
- `q_noor_maeve` — 71-q-noor.js:286 · ~102 Wörter
- `q_noor_photo` — 71-q-noor.js:297 · ~195 Wörter
- `q_noor_photo_look` — 71-q-noor.js:835 · ~70 Wörter
- `q_noor_vigo_no` — 71-q-noor.js:329 · ~61 Wörter
- `q_noor_vigo_hook` — 71-q-noor.js:341 · ~280 Wörter
- `q_noor_vigo_wall` — 71-q-noor.js:351 · ~268 Wörter
- `q_noor_vigo_bearing` — 71-q-noor.js:361 · ~260 Wörter
- `q_noor_courier` — 71-q-noor.js:371 · ~118 Wörter

**Auslöser:**
- aufgerufen von `talkw_ansel_day2` in Freetime ansel
- aufgerufen von `talkw_home_ansel_day2` in Freetime home
- aufgerufen von `talkw_merrick_day2` in Freetime merrick
- aufgerufen von `talkw_home_merrick_day2` in Freetime home
- aufgerufen von `talkw_maeve_day2` in Freetime maeve
- aufgerufen von `talkw_home_maeve_day2` in Freetime home
- aufgerufen von `talkw_vigo_day2` in Freetime vigo
- aufgerufen von `talkw_home_vigo_day2` in Freetime home

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- weiß `ansel_x_letter` („Ansel wrote to the rules committee about his ruling in the island fin…“) ← System 96-food.js [wenn nicht !open(s) › Option „"Ansel, what's in the drawer under the …]
- `mill_fixed` ← System 96-jobs_b.js

**Entscheidungen des Spielers:**
- `q_noor_photo_look` Auswahl [wenn GATHER(s) && !RU.has(s, "photo") && MAEVE_IN(s)]
  - „Ask Maeve to take it down.“
  - „Leave it on the wall.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt ansel_x_letter („Ansel wrote to the rules committee about his ruling in the island final; the answer has b…“), ansel_x_q_reason („In the island final he ruled Vigo's discard void because he reckoned that Controlled Atta…“) (`q_noor_ansel`)
- +q_noor_ansel (`q_noor_ansel`)
- ruling ansel (`q_noor_ansel`)
- Affection ansel +1 (Asked what I was thinking, not what I decided) (`q_noor_ansel`)
- Notiz ansel: „Ruled in the island final that Controlled Attack, as an additional Action, did not set of…“ (`q_noor_ansel`)
- ruling merrick_c — wenn nicht RU.nextMerrick(s) === "merrick_a" › wenn nicht RU.nextMerrick(s) === "merrick_b" (`q_noor_merrick`)
- ruling merrick_a — wenn RU.nextMerrick(s) === "merrick_a" (`q_noor_merrick`)
- Rowan erfährt merrick_x_q_champion („He won the island final twelve years ago on Ansel's ruling, and has told it so often he n…“) — wenn RU.nextMerrick(s) === "merrick_a" (`q_noor_merrick`)
- ruling merrick_b — wenn nicht RU.nextMerrick(s) === "merrick_a" › wenn RU.nextMerrick(s) === "merrick_b" (`q_noor_merrick`)
- set q_noor_mk_day (`q_noor_merrick`)
- ruling maeve (`q_noor_maeve`)
- Rowan erfährt maeve_x_q_order („On the night of the island final she saw who reached first: Toras swung, then Arthor did …“) (`q_noor_maeve`)
- ruling photo (`q_noor_photo`)
- Rowan erfährt maeve_x_q_photo („She took the photograph of the island final herself. Close up, Vigo holds five cards in g…“) (`q_noor_photo`)
- Affection maeve +1 (Asked to see the picture, not just looked) (`q_noor_photo`)
- set q_noor_vigo_no (`q_noor_vigo_no`)
- ruling vigo (`q_noor_vigo_hook`)
- Rowan erfährt vigo_x_q_count („He counted two cards in Merrick's hand at the start of his last turn in the island final,…“) (`q_noor_vigo_hook`)
- Affection vigo +1 (Asked about the work first) (`q_noor_vigo_hook`)
- ruling vigo (`q_noor_vigo_wall`)
- Rowan erfährt vigo_x_q_count („He counted two cards in Merrick's hand at the start of his last turn in the island final,…“) (`q_noor_vigo_wall`)
- Affection vigo +1 (Asked about the work first) (`q_noor_vigo_wall`)
- ruling vigo (`q_noor_vigo_bearing`)
- Rowan erfährt vigo_x_q_count („He counted two cards in Merrick's hand at the start of his last turn in the island final,…“) (`q_noor_vigo_bearing`)
- Affection vigo +1 (Asked about the work first) (`q_noor_vigo_bearing`)
- ruling courier (`q_noor_courier`)
- Rowan erfährt rowan_x_q_courier („He read the Courier's report of the island final in the bound volumes in the Library. It …“) (`q_noor_courier`)

**Figuren (Anzahl Redezeilen):** vigo (23), ansel (10), merrick (6), maeve (4)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_noor_ansel` → Logik in 71-q-noor-ruling.js, Logik in 71-q-noor.js
<!-- GEN:END -->
