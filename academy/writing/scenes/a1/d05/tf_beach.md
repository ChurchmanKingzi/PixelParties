---
id: tf_beach
title: Teobalt am Morgenstrand
day: 5-7
time: "06:30"
block: Morgen
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_beach]
status: ok
---

# Teobalt am Morgenstrand

## Kurzfassung
Um zwanzig vor sieben sitzt Teobalt mit Ausrüstung an der Wasserkante, während Freddie zur Boje und zurück schwimmt. Je nach Rowans Rat bleibt er und stoppt ihre Zeit, oder er hinterlässt ihr ein warmes Handtuch mit ihren Zeiten und geht. Freddie ist begeistert, dass jemand ihre Zeiten und Fakten ernst nimmt.

## Festgelegt
- Teobalt steht Tag 5–7, 06:30–07:15 an der Wasserkante der Bucht (`tf_stage` 2, Logik `STORY.days.tfMorning`). An solchen Morgen weckt `sleep` Rowan schon um 06:30.
- Ausrüstung je nach Rat: `tf_helped` – zwei Stoppuhren, Thermometer, Gezeitentafel, Flasche, Erste-Hilfe-Dose, Pfeife; Anhang B in Rowans Orange, Zeile drei doppelt unterstrichen. `tf_talk` – eine Stoppuhr, „NO AGENDA“. `tf_discouraged` – angeblich „SURVEY: STILTS, B1–B8“; er sieht nur die Boje an.
- Nach `tf_discouraged` will Teobalt gehen: „Stay“ → `tf_stayed` (er bleibt); Rowan schweigt → `tf_left_towel`: Teobalt legt ein in Drittel gefaltetes, warmes Handtuch mit Zettel auf die unterste Stufe von Bungalow 4 („Towel, spare. In six-forty. Out approximately six fifty-one. Current moderate. T.F.“) und geht in schnurgerader Linie. Verrät Rowan ihn → `tf_freddie_knows_towel`; sonst bleibt es ein „secret towel“. Freddie steckt den Zettel in den Gummiumschlag ihres Notizbuchs.
- Begegnung (alle anderen Fälle): „Eleven minutes and forty seconds, to the buoy and back.“ Freddie: Sunny stoppt sie, rundet aber ab; ihre Brüder haben laut gezählt und die Siebenen übersprungen (`freddie_said_brothers`). Mit `tf_helped` fällt ihr die Ersatzuhr auf („He brought a SPARE“), sonst das Thermometer (24°).
- Freddie bringt einen orangefarbenen Seestern von der Bojenkette mit (kein Gehirn, stülpt den Magen über das Futter); Teobalt schreibt es auf, „Nobody writes down my facts.“ Mit `met_sunny` steckt Sunny ihre eigene Stoppuhr weg und weiß Bescheid.
- Rowans Wahl: Handtuch ansprechen (`tf_towel`; das Handtuch ist warm, weil er es im zugeknöpften Mantel trägt), Badezimmerplan (`tf_bathroom`, nur mit `chat_teobalt_2` und `chat_freddie_1`: Teobalt ältestes von sechs, Plan mit zehn in Wachsmalstift; Freddie sieben Kinder, ein Bad, „a scrum“) oder schweigen (`tf_quiet_beach`).
- Freddie bittet ihn, „some time“ die Zahlen für ihre Krabbenkarte zu machen (`tf_sums`); es gibt keine Spalte für „some time“.
- Freddie schwimmt vor dem Frühstück um 06:40. Setzt `tf_stage` = 3, `vars.tf_day`.

## Ton
Hell, früh, verlegen-komisch. Freddie trägt die Lautstärke („volume four“), Teobalt die Pedanterie; Rowan bleibt meist am Rand.

## Offene Fäden
- Die Zahlen für Freddies Krabbenkarte stehen aus.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1273 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_beach` — 44-teobalt-freddie.js:273 · ~1273 Wörter

**Auslöser:**
- Platz `commons_beach` (teobalt) → `tf_beach`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_tf_dance` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `met_sunny` ← `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht met_sunny]; `meet_sunny` (Tag 1, „Sunny auf der Reling“) [wenn nicht isle_sunny_done › wenn !met_sunny]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `ff_talks` (Tag 12, „Gespräche an der Cove“) [wenn nicht !!ff_t_sunny]; +5
- `tf_helped` ← `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"Give me a pen. Let's write Appendix B."“]
- `tf_talk` ← `tf_advice` (Tag 4–5, „Plan für einen Zufall“) [Option „"Throw the plan away. Just talk to her."“]

**Entscheidungen des Spielers:**
- Auswahl [wenn !tf_helped && !tf_talk]
  - „"Stay. She's nearly in."“ → Affection teobalt +1 (Asked me to stay); +tf_stayed
  - „Let him go.“ → Notiz teobalt: „Left Freddie a warm towel and her swim times on a step, then walked off before she landed.“; Rowan erfährt teobalt_x_warm_towel („He keeps a towel warm inside his buttoned coat for Freddie.“); +tf_left_towel
- Auswahl
  - „"Did you bring her a towel as well, Teobalt?"“ → Notiz teobalt: „Keeps a towel warm inside his buttoned coat for Freddie.“; rowan, freddie bezeugen teobalt_x_warm_towel („He keeps a towel warm inside his buttoned coat for Freddie.“); Haltung freddie→teobalt +1 (Kept a towel warm for her in his coat); Affect…
  - „"Teobalt, tell her about the bathroom rota."“ (nur wenn chat_teobalt_2 && chat_freddie_1) → Notiz teobalt: „Eldest of six. Drew up his first rota at ten, in wax crayon.“; Notiz freddie: „Grew up seven to one bathroom, with no rota, only a scrum.“; rowan, freddie bezeugen teobalt_5 („He is the eldest of six and ran the household calendar from the age…
  - „Say nothing. Let them talk.“ → +tf_quiet_beach
- Auswahl [wenn !tf_helped && !tf_talk › wenn tf_left_towel]
  - „"Teobalt. He was here."“ → +tf_freddie_knows_towel; freddie erfährt von Rowan teobalt_x_warm_towel („He keeps a towel warm inside his buttoned coat for Freddie.“); Haltung freddie→teobalt +1 (Left her a warm towel with her times)
  - „"No idea."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_spares („He brings a spare of everything that can fail, down to a second stopwatch.“) — wenn tf_helped
- +freddie_said_brothers
- Notiz freddie: „Her brothers used to count her swims out loud, and cheated.“
- rowan, teobalt bezeugen freddie_x_brothers_cheated („Her brothers used to count her swims out loud, and cheated: they skip…“), sunny_x_times_freddie („She times Freddie's swims, and, Freddie says, rounds down.“)
- Notiz sunny: „Times Freddie's swims; Freddie says she rounds down.“ — wenn met_sunny
- Haltung freddie→teobalt +1 (Times her swims properly)
- rowan, freddie bezeugen teobalt_x_spares („He brings a spare of everything that can fail, down to a second stopw…“) — wenn tf_helped
- Notiz freddie: „Collects sea facts: a starfish has no brain and eats by pushing its stomach out.“
- rowan, teobalt bezeugen freddie_x_sea_facts („She collects sea facts and shouts them: a starfish has no brain, a sh…“)
- Notiz teobalt: „Writes down Freddie's sea facts, as accurate information.“
- Notiz freddie: „Loves being timed properly. Says nobody ever writes down her facts.“
- rowan, teobalt bezeugen freddie_x_loves_being_timed („She loves being timed properly and having her facts written down; mos…“)
- Haltung freddie→teobalt +1 (Wrote her sea facts down)
- sunny erfährt von Rowan teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“) — wenn met_sunny
- Notiz freddie: „Has asked Teobalt to do the numbers for her crab card, 'some time'.“
- rowan, teobalt bezeugen freddie_x_crab_card („She is drawing a crab card and has asked Teobalt to do its numbers.“)
- Notiz teobalt: „Says he is very good at sums.“
- +tf_sums
- Notiz freddie: „Found a warm towel and her swim times left for her on a step, and kept the note.“ — wenn !tf_helped && !tf_talk › wenn tf_left_towel
- Rowan erfährt freddie_x_notebook („She carries a waterproof notebook and draws every creature she meets in about six lines.“) — wenn !tf_helped && !tf_talk › wenn tf_left_towel
- Notiz freddie: „Swims out to the buoy and back before breakfast, at twenty to seven.“
- Rowan erfährt freddie_x_morning_swim („She swims out to the buoy and back before breakfast, at twenty to seven.“)
- $tf_stage = 3

**Figuren (Anzahl Redezeilen):** freddie (23), teobalt (19)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tf_left_towel` → `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“)
- `freddie_said_brothers` → `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `tf_sums` → `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“)
<!-- GEN:END -->
