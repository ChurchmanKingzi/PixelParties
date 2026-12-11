---
id: or_season
title: Santángel eröffnet Season 1
day: 2
time: "08:05"
block: Ladder-Tafel
strand: spine
duty: mandatory
thread: ladder
covers: [or_season]
status: ok
---

# Santángel eröffnet Season 1

## Kurzfassung
Um 08:05 steht Rowan bei den Commons am Fuß des Uhrturms, als Prof. Santángel ohne Notizen Season 1 eröffnet und die Ladder-Regeln erklärt. Nathan ruft dazwischen, ob Lilia Mann überhaupt existiert. Rowan kann selbst eine Frage stellen (zur Reichweite oder zur Lücke) oder schweigen.

## Festgelegt
**Auf jedem Pfad:**
- Rowan lernt Prof. Santángel kennen (`met_santangel`): schwarzer Rollkragen, keine Notizen, er hebt die Stimme nicht. „Santángel. Competitive Play. … From this moment, ranked play counts.“
- Die Regeln (`santangel_x_season_rules`, `santangel_2`, `zeynep_1`):
  - Herausforderung innerhalb von 20 Plätzen, namentlich und laut;
  - einen Trial Dome buchen oder sich auf den Terraces treffen;
  - der Sieger nimmt die Zeile des Verlierers, der Verlierer die des Siegers;
  - beide gehen zur Registrarin (Zeynep hebt den Stempel): „Stamped, it happened. Unstamped, it did not.“;
  - die Tafel bewegt sich mit jedem gestempelten Ergebnis und läuft jeden Morgen um Viertel vor acht einmal ganz durch (neue Listen, Änderungen, Strafen);
  - jeden Montag hängt ein gedrucktes Blatt daneben, das erste am nächsten Montag (Tag 8);
  - an jedem Stichtag qualifizieren sich die Top 8 für die wichtigen Events, der erste Stichtag ist Tag 31.
  Schlusssatz: „I promise you nothing above adequate.“
- Nathan ruft „Sir! Does she actually EXIST?“. Santángel: „She exists, Mr. Whisper. This week she is abroad, playing a tournament. … Climb, and you may ask her yourself.“ Rowan, Santángel, Zeynep und Magnus bezeugen `nathan_x_asked_lilia`. Lilia tritt nicht auf.
- Danach heißt es, die Terraces seien schon voll, und der halbe Quad geht nach Westen.
- Flags `or_season_seen` und, falls die Tafel verpasst wurde, `or_board_seen`. Die alte Follower-Reihe endet hier.
- Kommt Rowan über `or_season_pull` (Flag `or_season_late`), zieht Nathan ihn im Laufschritt zu den Commons, und Baylee macht Platz.

**Wahl:**
- Frage zur Reichweite („When does 'within twenty' count…?“): „When it is said, Mr. Vance. A challenge spoken within range stays in range.“ Santángel +1, `santangel_like_1`, Flag `or_asked_santangel`. Santángel, Zeynep und Magnus bezeugen `rowan_x_asked_santangel` („A real question. There will be fewer of those than you think.“).
- Frage zur Lücke: „Ask Professor Helical whether a machine does anything on purpose. … Ask me in a year whether the gap was earned.“
- Schweigen: Rowan liest seine unveränderte Zeile.

## Ton
Konzentriert und trocken: Autorität ohne Lautstärke. Santángel trägt die Szene, Nathans Zwischenruf löst die Spannung mit einem erleichterten Lachen.

## Offene Fäden
- Lilia ist diese Woche „abroad, playing a tournament“. Die Lücke unter ihrem Namen bleibt offen („Ask me in a year whether the gap was earned“).
- Erster Stichtag an Tag 31, erstes gedrucktes Blatt am Montag, Tag 8.
- Santángels Wohlwollen nach `or_asked_santangel` liest bisher keine Szene.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~526 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `or_season` — 50-orientation.js:380 · ~526 Wörter

**Auslöser:**
- Ereignis `or_season` → `or_season`, Tag 2 08:05–08:20
- aufgerufen von `or_season_pull` in `or_season_pull` (Tag 2, „Nathan holt Rowan zur Saisoneröffnung“)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“); `placement_r3` (Tag 1, „Placement Runde 3“) [wenn $placement_r3 === id]; `cup_r1` (Tag 19, „Cup, Einchecken und Runde 1“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; `cup_r2` (Tag 19, „Cup, Runde 2 und Mittag“) [wenn nicht V(s)["cup_o" + r] === id › wenn nicht V(s)["cup_o" + r] ==…]; +2
- `or_season_late` ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- Auswahl
  - „"When does 'within twenty' count: when it's said, or when it's played?"“ → Rowan erfährt santangel_like_1 („A genuinely new question“); Affection santangel +1 (Asked a genuinely new question); +or_asked_santangel; santangel, zeynep, magnus bezeugen rowan_x_asked_santangel („On the opening morning he asked Prof. Santángel a real ques…
  - „"Is the gap under her name on purpose?"“
  - „Say nothing. Read the board again.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +or_season_seen
- +or_board_seen — wenn !or_board_seen
- lernt santangel kennen (Prof. Santángel)
- Rowan erfährt zeynep_1 („She is the ladder registrar: every ranked result on the island is signed at her table and…“)
- Rowan erfährt santangel_x_season_rules („He opened Season 1 from the clock-tower steps: ranked challenges within twenty places, th…“), santangel_2 („His highest praise is 'adequate'.“)
- rowan, santangel, zeynep, magnus bezeugen nathan_x_asked_lilia („When Prof. Santángel opened Season 1 on the Quad, Nathan asked him, l…“)

**Figuren (Anzahl Redezeilen):** santangel (9), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `or_season_seen` → `or_board_read` (Tag 2, „Die Ladder-Tafel in Ruhe lesen“), `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“), Logik in 46-day2-breakfast.js, Logik in 50-orientation.js
- `or_board_seen` → `or_board` (Tag 2, „Die Ladder-Tafel klappert zum ersten Mal“)
- weiß `santangel_x_season_rules` („He opened Season 1 from the clock-tower steps: ranked challenges with…“) → `or_board_read` (Tag 2, „Die Ladder-Tafel in Ruhe lesen“)
- `or_asked_santangel` → Freetime santangel
<!-- GEN:END -->
