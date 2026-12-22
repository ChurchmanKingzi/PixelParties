---
id: tf_coda
title: Bahnen in der Bucht
day: 10-26
time: "06:30"
block: Morgen
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_coda]
status: ok
---

# Bahnen in der Bucht

## Kurzfassung
Ein Morgen in der Bucht, nachdem Teobalt und Freddie zusammengefunden haben: Entweder schwimmt Teobalt schon in Freddies Seilbahnen und sie stoppen sich gegenseitig, oder Freddie hat ihm nach vielen Morgen am Strand selbst geschrieben, er solle endlich ins Wasser kommen. Der Strang findet auch ohne Rowan sein Ende.

## Festgelegt
- Läuft morgens 06:30–07:15 an der Wasserkante, wenn `!tf_coda_done` und entweder `tf_stage` 4 und mehr als zwei Tage seit `tf_choice` (frühestens Tag 10) oder ab Tag 12 auf jedem Stand (`tf_stage` 0–4). Frühes Wecken wie bei `tf_beach`.
- Paarfassung (`tf_together`, aus `tf_choice`): Eine schnurgerade Schwimmerleine teilt zwei Bahnen ab („version six“, von Freddie „in pencil, underwater“ annotiert). Teobalt schwimmt in weißer Kappe ein aufrechtes Brustschwimmen, Freddie stoppt ihn: „FIFTY-ONE SECONDS! That's a PERSONAL BEST!“ Dann tauschen sie; Teobalt sitzt im Mantel auf der untersten Stufe von Bungalow 4. Die goldene Spalte heißt jetzt FREDDIE, darunter ihre Zeiten und nummerierte Fakten (14 Seestern, 15 Knallkrebs „DISPUTED“ – sie hält sich selbst für das lauteste Tier im Meer). Freddie schwimmt 11:02 zur Boje. Marit kommentiert vom Boardwalk für zwei Möwen (sie kommt morgens zu den Stunden).
- Langsame Fassung (`tf_slow_way`, ohne `tf_together`): Teobalt sitzt seit Tagen jeden Morgen mit Stoppuhr am Strand. Freddies Zettel in dicken Bleistift-Großbuchstaben: „TEOBALT. YOU HAVE BEEN THERE NINE MORNINGS. I COUNTED. IF YOU ARE GOING TO TIME ME YOU CAN JOLLY WELL GET IN. 06:40 TOMORROW. I WILL DO YOU LANES. — F.“ (ab `tf_stage` 3 „EVERY MORNING THIS WEEK“ statt der Zahl) Auf der Rückseite seine Antwort in Gold: „YES (BRING SPARE WATCH.)“. Er hatte ihr an einem der Morgen („on the fourth morning“, ab Stufe 3 „the other morning“) von den Beckenbahnen erzählt. Ohne Vorwissen stellen sich Teobalt und Freddie hier selbst vor.
- Danach immer: REL teobalt–freddie, `tf_together`, `tf_coda_done`, `tf_stage` = 5, `vars.tf_day`. Feste Zeit 06:40 jeden Morgen.

## Ton
Ruhiger Morgen, kleines Glück. Lautstärke von Freddie, Würde von Teobalt; Rowan als stiller Zeuge („put it in a column anyway“).

## Offene Fäden
- `tf_race` folgt frühestens zwei Tage später.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1018 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_coda` — 44-teobalt-freddie.js:558 · ~1018 Wörter

**Auslöser:**
- Platz `commons_beach` (teobalt) → `tf_coda`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_tf_dance` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `met_freddie` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“) [wenn nicht met_freddie]; `isle_freddie` (Tag 1, „Freddie und der Einsiedlerkrebs“) [wenn nicht isle_freddie_done › wenn !met_freddie]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; +9
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +6
- `tf_left_towel` ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › Option „Let him go.“]
- `tf_together` ← `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Ask her to teach you. Lanes and all. You time her, she times…]; `tf_choice` (Tag 7–9, „Am Feuer: Teobalts Entscheidung“) [Option „"Wait here." Go round the fire to Freddie.“]

**Entscheidungen des Spielers:**
- Auswahl [wenn nicht tf_together]
  - „"Are you going to get in?"“
  - „"'Lanes'?"“
- Auswahl [wenn tf_together]
  - „"You look happy, Teobalt."“ → Rowan erfährt teobalt_want („For things to work, and for the people in his care to be all right.“)
  - „Sit on the step and watch the buoy with him.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt teobalt_x_clipboard („He carries a clipboard.“) — wenn nicht tf_together › wenn TF(s) === 0 && !met_teobalt
- teobalt erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“) — wenn nicht tf_together › wenn !met_teobalt
- Notiz teobalt: „Lives in Rare Hall.“ — wenn nicht tf_together › wenn !met_teobalt
- Rowan erfährt teobalt_x_dorm („He lives in Rare Hall.“) — wenn nicht tf_together › wenn !met_teobalt
- lernt teobalt kennen (Teobalt Fullington) — wenn nicht tf_together
- Haltung teobalt→freddie +2 (She counted his mornings and told him to get in) — wenn nicht tf_together
- Notiz freddie: „Counted the mornings Teobalt sat on the beach timing her, and told him to get in.“ — wenn nicht tf_together
- Rowan erfährt freddie_x_teaching_teobalt („She is teaching Teobalt to swim in the sea, every morning at 06:40, in lanes she makes fr…“) — wenn nicht tf_together
- Haltung freddie→teobalt +2 (He sat on the beach every morning timing her) — wenn nicht tf_together
- Rowan erfährt teobalt_x_pool_lanes („He swims adequately in a pool with lanes, but not in the sea: it has no lanes.“), teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“) — wenn nicht tf_together
- Notiz freddie: „Goes by Freddie; she does not care for Winifred.“ — wenn nicht tf_together › wenn !met_freddie
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“) — wenn nicht tf_together › wenn !met_freddie
- lernt freddie kennen (Freddie Camara) — wenn nicht tf_together
- weiß von Beziehung teobalt–freddie — wenn nicht tf_together
- +rel_teobalt_freddie — wenn nicht tf_together
- Notiz teobalt: „Freddie has offered to teach him to swim in the sea. He has said yes, in gold.“ — wenn nicht tf_together
- Rowan erfährt teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“) — wenn nicht tf_together
- +tf_slow_way — wenn nicht tf_together
- +tf_together — wenn nicht tf_together
- Rowan erfährt freddie_x_teaching_teobalt („She is teaching Teobalt to swim in the sea, every morning at 06:40, in lanes she makes fr…“) — wenn tf_together
- Rowan erfährt marit_x_commentates_lessons („She comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons.“) — wenn tf_together
- Notiz marit: „Comes down to the Commons cove at dawn to commentate Teobalt's swimming lessons.“ — wenn tf_together › wenn met_marit
- Notiz freddie: „Claims that the loudest animal in the sea is herself.“ — wenn tf_together
- Rowan erfährt freddie_x_loudest_animal („She maintains that the loudest animal in the sea is herself.“) — wenn tf_together
- Notiz teobalt: „Keeps a numbered list of Freddie's sea facts under her swim times.“ — wenn tf_together
- Rowan erfährt teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“) — wenn tf_together
- Notiz teobalt: „Freddie is teaching him to swim in the sea, every morning at 06:40. He times her swims.“ — wenn tf_together
- $tf_stage = 5
- +tf_coda_done

**Figuren (Anzahl Redezeilen):** teobalt (12), freddie (5), marit (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tf_together` → `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“), `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
- `tf_coda_done` → `tf_race` (Tag 12–26, „Teobalt verliert ein Rennen“)
<!-- GEN:END -->
