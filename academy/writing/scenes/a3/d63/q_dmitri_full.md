---
id: q_dmitri_full
title: The Card at Three O'Clock IV – Vollmond und Wache
day: 63-105
time: "02:45"
block: Nacht / Veranda von Bungalow 6, Morgen
strand: side
duty: skippable
thread: quest-dmitri
covers: [q_dmitri_full, q_dmitri_dawn, q_dmitri_step]
status: neu
---

# The Card at Three O'Clock IV – Vollmond und Wache

## Kurzfassung
Vollmond, jeder Bungalow wirft seinen Schatten, eine weiße Straße übers Meer. Rowans eigenes Deck gegen Fassung 3 (Refreshing Night als Stellvertreter: heilen, dann schläft der Hero eine Runde). Danach hält Dmitri den Stift über die leere Zeile, sagt „When it wakes, it—“ und schläft mitten im Satz ein. Rowan hält Wache, weckt ihn oder legt ihm die Decke über.

## Festgelegt
- Normales Duell (Rowans Deck, Skill und Getränk gelten) gegen `academy_dmitri_full`; Ausgang in `q_dmitri_r3`, beide Ausgänge erzählt.
- Wache (`q_dmitri_watched`): Rowan schreibt in Dmitris Heft nur Uhrzeiten (03:30 SIX, ASLEEP · 04:00 TIDE · ggf. 04:30 SEVEN, OUT · 05:52 MORNING), keine Namen. Baylee kommt um halb fünf mit den Stiefeln in der Hand aus der 7, sieht hin, fragt nicht, nickt, geht den Boardwalk entlang zu Mamas Küche, wo Licht angeht (nur wenn Rowan ihn kennt und er auf der Insel ist). Morgen um 06:40 (`q_dmitri_dawn`): „Three hours and ten minutes“, der längste Schlaf seit er sechzehn war (`dmitri_8`, `dmitri_x_slept_while_watched`); er schreibt die letzte Zeile „WHEN IT WAKES, DRAW A CARD.“ und gibt Rowan die Thermoskanne. +4. Danach bis halb zwölf schlafen (`q_dmitri_noon`) oder weitermachen (Tagesende zwei Stunden früher).
- Wecken (`q_dmitri_woke`): zwanzig Minuten; er hat die Zeile geträumt und gibt die Kanne gleich. +3, zurück ins Bett.
- Decke (`q_dmitri_blanket`, Stufe 4): morgens um sieben steht die Kanne mit einer Tasse Tee auf der Stufe von 7, dazu die Karte mit der Zeile und „03:30 TO 06:20. THANK YOU FOR THE BLANKET. … —6“. +2.
- Jeder Zweig: `dmitri_x_last_line`, `dmitri_x_gave_thermos`, `QUEST.finish` (Skill „Waking Hour“), Gegenstand „Dmitri's Thermos“ (Pockets). Dmitri kauft sich danach eine neue vom Nachtmarkt und verbeult sie absichtlich (Option „How's the last one?“, OPEN O-189). Einmal danach: „How's the last one?“ – „It has not been thrown away all week. That is a record.“ und die neue Kanne: „I dropped it on purpose. It looked like a stranger.“
- „Seven“ als Anrede nur ab Friend.
- Kulisse (OPEN O-190): In der Vollmondnacht bleibt die gemalte Nachtfassung mit Mond (`STORY.moon.shown`); bei bedecktem Himmel oder nach Monduntergang (gegen sechs) zeigte das Spiel die mondlose Fassung.

## Ton
Die Wache ist das Herz: nichts passiert, und genau das ist das Geschenk. Kein Kitsch, kein Wort über Gründe; nur Uhrzeiten, Gezeiten, eine Möwe, ein Nicken. Am Morgen ist Dmitri beinahe heiter („Names are for things that might be forgotten.“).

## Offene Fäden
- Spätere Szenen mit Dmitri und seiner Thermoskanne müssen `Q.done("dmitri")` beachten (OPEN O-189).
- Was der Bibel-Besuch auf seiner Veranda im Akt 2 bedeutet, berührt die Quest nicht (OPEN O-186).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (3, zusammen ~1910 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `q_dmitri_full` — 71-q-dmitri.js:373 · ~1176 Wörter
- `q_dmitri_dawn` — 71-q-dmitri.js:470 · ~586 Wörter
- `q_dmitri_step` — 71-q-dmitri.js:521 · ~148 Wörter

**Auslöser:**
- aufgerufen von `q_dmitri_night` in `q_dmitri_dark` (Tag 49–88, „The Card at Three O'Clock II – Kein Mond“)
- aufgerufen von `sleep` in `sleep` (täglich, „Schlafen und Aufwachen“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- nichts

**Entscheidungen des Spielers:**
- `q_dmitri_full` Auswahl
  - „"Deal."“
  - „"You look tired."“
  - „"Good moon for it."“
- `q_dmitri_full` Auswahl
  - „Keep watch.“ → +q_dmitri_watched
  - „Wake him.“ → +q_dmitri_woke
  - „Pull the blanket up over him and go to bed.“ → +q_dmitri_blanket
- `q_dmitri_full` Auswahl [wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k]]
  - „Pour the last of the tea.“ → +q_dmitri_tea
  - „Get up and walk to the end of the porch and back.“
- `q_dmitri_full` Auswahl [wenn !!(s.flags || {})[k]]
  - „"Twenty minutes."“
  - „"Long enough to dream something."“
- `q_dmitri_full` Auswahl [wenn !!(s.flags || {})[k]]
  - „"Thank you."“
  - „"I'll bring it back full."“
- `q_dmitri_dawn` Auswahl
  - „"It does the thing."“
  - „"What's it called?"“
- `q_dmitri_dawn` Auswahl
  - „"Thank you."“
  - „"I'll bring it back full."“
- `q_dmitri_dawn` Auswahl
  - „Go to bed and sleep till noon.“ → +q_dmitri_noon; time_set
  - „Go on into the day.“ → set q_dmitri_tday
- `q_dmitri_step` Auswahl
  - „Pick up the thermos.“
  - „Read the card again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- set q_dmitri_r3 (`q_dmitri_full`)
- time_set  (`q_dmitri_full`)
- set wx_book — wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] (`q_dmitri_full`)
- time_set  — wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] (`q_dmitri_full`)
- time_set  — wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] › wenn f.every(g => g(s)) (`q_dmitri_full`)
- set q_dmitri_mday — wenn nicht !!(s.flags || {})[k] › wenn nicht !!(s.flags || {})[k] (`q_dmitri_full`)
- Rowan erfährt dmitri_x_last_line („The last line of his three o'clock card: WHEN IT WAKES, DRAW A CARD. 'Somebody who wakes …“) — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- Rowan erfährt dmitri_x_gave_thermos („He gave you his dented steel thermos, so that the next time somebody falls asleep on a po…“) — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- Notiz dmitri: „On the full-moon night he fell asleep on his porch after your game. You woke him after tw…“ — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- Affection dmitri +3 (Woke me after twenty minutes) — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- set q_dmitri_fday — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- set q_dmitri_tday — wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- set q_dmitri_mday — wenn nicht !!(s.flags || {})[k] › wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- set q_dmitri_tday — wenn nicht !!(s.flags || {})[k] › wenn !!(s.flags || {})[k] (`q_dmitri_full`)
- time_set  (`q_dmitri_dawn`)
- Rowan erfährt dmitri_8 („He has not slept more than three hours together since he was sixteen.“), dmitri_x_slept_while_watched („On the full-moon night he fell asleep on his porch while you kept watch: three hours and …“) (`q_dmitri_dawn`)
- Rowan erfährt dmitri_x_last_line („The last line of his three o'clock card: WHEN IT WAKES, DRAW A CARD. 'Somebody who wakes …“) (`q_dmitri_dawn`)
- Rowan erfährt dmitri_x_gave_thermos („He gave you his dented steel thermos, so that the next time somebody falls asleep on a po…“) (`q_dmitri_dawn`)
- Notiz dmitri: „On the full-moon night he fell asleep on his porch after your game, and you kept watch un…“ (`q_dmitri_dawn`)
- Affection dmitri +4 (Kept watch while I slept) (`q_dmitri_dawn`)
- set q_dmitri_fday (`q_dmitri_dawn`)
- Rowan erfährt dmitri_x_last_line („The last line of his three o'clock card: WHEN IT WAKES, DRAW A CARD. 'Somebody who wakes …“), dmitri_x_gave_thermos („He gave you his dented steel thermos, so that the next time somebody falls asleep on a po…“) (`q_dmitri_step`)
- Notiz dmitri: „On the full-moon night he fell asleep on his porch after your game; you put his blanket o…“ (`q_dmitri_step`)
- Affection dmitri +2 (Put the blanket over me) (`q_dmitri_step`)
- set q_dmitri_fday (`q_dmitri_step`)

**Figuren (Anzahl Redezeilen):** dmitri (26)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `q_dmitri_woke` → Logik in 71-q-dmitri.js
- `q_dmitri_noon` → Logik in 71-q-dmitri.js
<!-- GEN:END -->
