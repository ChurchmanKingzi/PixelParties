---
id: tf_choice
title: "Am Feuer: Teobalts Entscheidung"
day: 7-9
time: "20:30"
block: Abend
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_choice]
status: ok
---

# Am Feuer: Teobalts Entscheidung

## Kurzfassung
An der Bonfire Pit sitzt Teobalt am Rand des Lichts und sieht über das Feuer zu Freddie. Er hat erkannt, dass sein Gold die Farbe ihrer Jacke ist, und nennt zwei Hindernisse. Rowan bringt die beiden zusammen, richtet Freddie ein Wort aus oder überlässt es ihm.

## Festgelegt
- Teobalt sitzt Tag 7–9, 20:30–22:30 an der Bonfire Pit (`tf_stage` 3, frühestens am Tag nach `tf_beach`; nicht am ToD-Abend). Gewöhnlicher Abend am Feuer mit Gitarre und Marshmallows.
- Nathan: „The clipboard guy is looking at Freddie like she's a *sunset*.“ Baylee: „Leave him be.“ Nathan weiß jetzt Bescheid.
- Einstieg: mit `tf_sums` „It has been a day / two / three / four days“ seit „some time“ (Tage seit `tf_beach`); mit `tf_left_towel` benutzt Freddie das Handtuch jeden Morgen.
- Kanon: Die Goldtinte ist genau das Gold von Freddies Jacke, er hat sie unbewusst gewählt. Hindernis eins: Das Wasser ist der eine Ort, der ganz ihr gehört („all hers, right to the edges“). Hindernis zwei: Teobalt schwimmt nur im Becken mit Bahnen; „The sea has no lanes.“
- `tf_appointment` + `tf_together`: Rowan schlägt vor, dass sie ihm das Schwimmen beibringt und sie sich gegenseitig stoppen. Rowan begleitet ihn elf Schritte ums Feuer oder lässt ihn allein gehen (dann steigt er über eine Gitarre); Marit kommentiert halblaut und wird zum Schweigen gebracht. Teobalt sagt zum ersten Mal laut „Freddie“ und macht einen „logistischen“ Vorschlag. Freddie verspricht Bahnen aus Seil, neun Schwimmern und einer gestohlenen Boje und schreibt vor allen auf das Klemmbrett: „06:40. FREDDIE + TEOBALT. EVERY DAY. NO END DATE.“, dazu eine Krabbe mit Klemmbrett; er hakt es ab.
- `tf_told_her` + `tf_together`: Rowan erzählt Freddie von den Bahnen und der goldenen Spalte (Freddie weiß beides). Freddie leise: Zu Hause hat nie jemand am Strand auf sie gewartet, „I'd quite like somebody to“. Sie schreibt: „06:40 TOMORROW. LANES. BRING THE WATCH. — F.“ – „She has written in my format.“
- `tf_open`: Rowan überlässt es ihm; Teobalt schreibt auf die Seite UNFORESEEN eine Zeile in Gold. Die beiden winken sich nur zu.
- Freddie kennt den Garnelenfakt (Knallkrebs, das Wasser kocht kurz). Setzt `tf_stage` = 4, `vars.tf_day`.

## Ton
Warmer Feuerabend, leise Spannung, dann eine öffentliche, unbeholfene, sehr süße Einladung. Teobalt trägt die Szene, das Feuer und die Zuschauer liefern den Chor.

## Offene Fäden
- Marits Alias „Girl with orange bows“ (siehe `tf_advice`).
- Bei `tf_open` finden die beiden erst in der langsamen Fassung von `tf_coda` zusammen.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1166 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_choice` — 44-teobalt-freddie.js:435 · ~1166 Wörter

**Auslöser:**
- Platz `bonfire_pit` (teobalt) → `tf_choice`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `bf_tf_dance` ← `bf_dance` (Tag 5, „Bankett, Musik und Tanz am Feuer“)
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `tf_left_towel` ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“) [wenn !tf_helped && !tf_talk › Option „Let him go.“]
- `tf_sums` ← `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)

**Entscheidungen des Spielers:**
- Auswahl [Option „"Ask her to teach you. Lanes and all. You time her, she times you."“]
  - „Walk round the fire with him.“
  - „"You can do this bit on your own."“
- Auswahl
  - „"Ask her to teach you. Lanes and all. You time her, she times you."“ → nathan, baylee, marit, freddie bezeugen teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“), teobalt_x_pool_lanes („He swims adequately in a pool with lanes, but not in the sea: it has …“); Haltung freddie→teobalt +2 (…
  - „"Wait here." Go round the fire to Freddie.“ → Notiz freddie: „Says there is a shrimp that snaps its claw so hard the water boils.“; Rowan erfährt freddie_x_sea_facts („She collects sea facts and shouts them: a starfish has no brain, a shrimp can snap its cl…“); freddie erfährt von Rowan teobalt_x_pool_la…
  - „"That's yours to decide, Teobalt. Not mine."“ → Notiz teobalt: „Wrote one line about Freddie on his UNFORESEEN page, in gold, and did not show it.“; Affection teobalt +1 (Left it to me); +tf_open

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- rowan, baylee bezeugen teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- nathan erfährt von Rowan teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- Notiz nathan: „Has noticed how Teobalt looks at Freddie.“
- Notiz freddie: „Has used the towel Teobalt left her every morning since.“ — wenn tf_left_towel
- Notiz teobalt: „Chose gold ink for his column on Freddie without noticing it is the gold of her jacket.“
- Rowan erfährt teobalt_habit („numbering his points aloud ('Three things.')“)
- Notiz teobalt: „Worries that Freddie's swims are the one thing that is entirely hers, and does not want t…“
- Rowan erfährt freddie_x_sea_her_own („At home the sea was the one place that was all hers; she was the one who could swim.“)
- Rowan erfährt teobalt_x_pool_lanes („He swims adequately in a pool with lanes, but not in the sea: it has no lanes.“)
- Notiz teobalt: „Cannot swim in the sea. He swims in pools, because pools have lanes.“
- $tf_stage = 4

**Figuren (Anzahl Redezeilen):** teobalt (19), freddie (9), baylee (1), marit (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `tf_together` → `sunfred_count` (Tag 13–19, „Sunny zählt Freddie“), `tf_coda` (Tag 10–26, „Bahnen in der Bucht“), `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
- weiß `freddie_x_nobody_waited` („Nobody ever waited on the beach for her at home; that was the point o…“) → `q_freddie_beach` (Tag 16–90, „Every Creature in the Sea VIII – Waits on the Beach“)
<!-- GEN:END -->
