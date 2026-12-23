---
id: ferry_abel
title: Kapitän Stroud zählt achtunddreißig
day: 1
time: "08:00"
block: Fähre (Brücke)
strand: character
duty: optional
covers: [ferry_abel, abel_jokes]
status: ok
---

# Kapitän Stroud zählt achtunddreißig

## Kurzfassung
Im Steuerhaus der Fähre zählt Kapitän Abel Stroud Rowan ohne sich umzudrehen als den Achtunddreißigsten und verlangt einen „fresh report“ vom Fenster. Danach ein Gesprächsmenü: Anlegezeit, die sechs nummerierten Witze, Karten (Race Boats, „ask me in May“), die Kiste Snapper für Mrs Fuentes, die Rowan hinauftragen kann, und warum er zählt.

## Festgelegt
- Auf jedem Pfad dieser Szene: Captain Abel Stroud, Fähre „Second Chance“, 22 Jahre auf der Strecke; weißer Vollbart, weicher blauer Bowler, dreht sich am Rad nie um. Er zählt Köpfe am Klang der Eisentreppe: in dieser dritten Runde bis dahin 37, mit Rowan 38 (zweimal hatte er schon 38 gezählt, Durchsage um acht). Rowan stellt sich als Rowan Vance vor (`met_abel`).
- Abel hat Rowans Namen selbst mit Tinte unten auf die getippte Passagierliste geschrieben („The one in ink“, „I apologize for the slant“) – er weiß, dass Rowan der Wildcard ist (`rowan_x_wildcard`).
- „Hundred and forty-four out in September … back in June. Don't spoil my sums“; manche fahren im Oktober mit kleiner Tasche heim, der Koffer folgt freitags (abel_6 nur bei der Nachfrage). Abel hat 22 Jahre aus diesem Fenster geschaut.
- Abels Reaktionen auf Rowans „Bericht“: Kompass-Zweifel kränkt ihn (Aff −1, „She holds true … I swing her myself, every spring“); Vulkan „smoked like a kettle every morning“; gesteht Rowan Lampenfieber vor dem Pier, erfährt Abel `rowan_x_stage_fright` („Nobody watches anybody on a gangway“); Hut-Bemerkung: der Bowler war zweimal über Bord.
- Witze: sechs Stück, nummeriert (`abel_said_six`, `abel_t_jokes`). Nr. 1 Wetter („fair, then lumpy, then fair“), Nr. 4 „do ships like this sink often? — only the ONCE!“ (die gute), Nr. 6 über einen Kompass (über den noch nie jemand gelacht hat), Nr. 2 über eine Möwe, Nr. 3 über einen Regenschirm (nur angedeutet). Hat Rowan Rana bei Nr. 4 vorsagen hören (`rana_knew_joke`), merkt er, dass sie die Witze wortgleich kennt.
- Anlegen um 10:40 „on the nose“ (`abel_t_dock`); einmal, im neunten Jahr, im Nebel 10:51 – er biss ein Stück aus der Hutkrempe (Halbmond fehlt hinten). „Ten-thirty-nine“ kommt der Mut; er fährt absichtlich langsam („Don't tell the Academy“).
- Hat Rowan Teobalt kennengelernt und von der Ausladeordnung gehört, bestätigt Abel: dreimal gefragt, beim dritten Mal mit Diagramm; „He'll be running something by Christmas. Probably me.“
- Karten: spielt nur einmal im Jahr an Land, mit dem Spaßdeck Race Boats, und verliert („Ask me in May“, `abel_game_may`). Sagt Rowan ehrlich, er habe nie an einem echten Tisch gespielt und die Hände zitterten, erfährt Abel `rowan_x_plays_online`, `rowan_x_first_table`, `rowan_x_hands_shake` und zeigt seine eigene zitternde Hand beim Anlegen (`abel_knows_hands`, Rowan weiß `abel_x_hands_shake`).
- Snapper: Unter der Plane eine Kiste Snapper für Mrs Fuentes (Mama Odalys, Commons-Küche) – „No message. Just — it's good snapper.“ (`abel_told_snapper`). Bietet Rowan das Tragen an, bekommt er die Kiste (`has_snapper`, wirkt in `ferry_docks`); sonst trägt sie „one of the lads“. Neckt Rowan wegen Mrs Fuentes, wird Abel rot und gekränkt (Aff −1); Rowan ahnt `abel_7` (er will ihr seit Jahren etwas sagen).
- Warum er zählt (`abel_t_count`): „Lists are paper … I count who is.“ Einmal einer zu viel (ein Cellist auf der falschen Fähre), nie einer zu wenig auf See; „for one night you're mine, lad“.
- Läuft Baylee mit (`follow_baylee`), tauschen er und Abel einen Krempengruß (gegenseitig +1); Nathan jubelt darüber.

## Ton
Polternd-herzlich, Seemannswitz mit Pointe und Pause; Abel trägt die Szene mit großer Stimme und wird nur bei den Heimkehrern, den Händen und Mrs Fuentes leise oder förmlich.

## Offene Fäden
- Race-Boats-Spiel „in May“ (laut Bibel einmal im Jahr, am Founder's Festival); Witze Nr. 2, 3, 5 und 6 noch unerzählt.
- Snapper und Mrs Fuentes: Abels unausgesprochene Zuneigung zu Mama Odalys.
- Abel zählt im Juni wieder – sein Maßstab für das Jahr.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (2, zusammen ~2291 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_abel` — 37-bridge.js:10 · ~2090 Wörter
- `abel_jokes` — 37-bridge.js:321 · ~201 Wörter

**Auslöser:**
- Platz `ferry_bridge` (abel) → `ferry_abel`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_abel` ← `q_sunny_abel` (Tag 14–73, „Forty Seconds II – Abels Beiboot“) [wenn !f(s)]; `q_tobias_ferry` (Tag 12–66, „Keeley II – Fähre und Fischmarkt“) [wenn !f(s)]; `rl_race` (Tag 2, „Rallye-Station Harbor Race bei Kapitän Abel“) [wenn nicht RL.has(s, "race") › wenn nicht !RL.open(s, "race") › wenn …]
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go to the …]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +7
- `read_passenger_list` ← `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“)
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]
- `met_rana` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"I'm Rowan. I don't mean to bother you.…]; `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › Option „"Why are you sitting all the way out he…]; +6
- `rana_knew_joke` ← `meet_rana` (Tag 1, „Rana auf der Eisentreppe“) [wenn nicht met_rana › wenn nicht rana_pressed || rana_left_first]

**Entscheidungen des Spielers:**
- `ferry_abel` Auswahl [wenn nicht met_abel]
  - „"Good morning, Captain."“ → Rowan erfährt abel_like_1 („Students who say good morning“); Rowan erfährt abel_2 („He tells the same six jokes and numbers them.“); +abel_said_six; Affection abel +2 (Said good morning)
  - „"How did you count me? You haven't looked."“ → Rowan erfährt abel_x_counts_by_stair („He counts passengers by the ring of their feet on the iron stair, without turning round.“); Affection abel +1 (Asked how he counts)
  - „"Sorry. I think I'm the one who throws the number off."“
- `ferry_abel` Auswahl [wenn nicht met_abel]
  - „"You wrote more than the name."“ (nur wenn read_passenger_list) → Affection abel +1 (Said it straight)
  - „"The slant suits me. I was a late addition everywhere this week."“
  - „"Thank you for making room."“
- `ferry_abel` Auswahl [wenn nicht met_abel]
  - „"All this sea looks the same to me. How do you know the compass hasn't drifted?"“ → Rowan erfährt abel_dislike_6 („A compass that will not hold true“); Affection abel -1 (Wondered if the compass drifted)
  - „"A volcano with smoke coming out of it. Is that normal?"“ → Affection abel +1 (Gave a fresh report)
  - „"A pier I've got to walk down in front of thirty-seven people."“ → abel erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“); Affection abel +2 (Told him the truth)
  - „"Mostly the back of a very old hat."“ → Affection abel +1 (Noticed the hat)
- `ferry_abel` Auswahl [wenn nicht met_abel]
  - „"Trunks without their owners?"“ → Rowan erfährt abel_6 („He remembers every student he carried home early, and why.“); Affection abel +2 (Asked about the trunks)
  - „"A few always go home, though, surely. It can't be the right place for everybody."“ → Affection abel -1 (Said some always go home)
  - „"I'll do my best to be in the June number."“ → Affection abel +1 (Promised to come back)
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"Have you ever had to?"“ → Rowan erfährt abel_x_bitten_hat („Once, in fog, he docked eleven minutes late and bit a crescent out of his bowler to keep …“); Affection abel +2 (Asked about the hat)
  - „"And the nerve? Is there a time on the chart for that?"“ → Affection abel +2 (Asked about nerve)
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"Why play a deck that loses?"“
  - „"May. I'll hold you to it."“
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"On a screen, yes. I've never played across a real table. My hands shake."“ → abel erfährt von Rowan rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“), rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_hands_sha…
  - „"Good enough for the line in ink. We'll see about the rest."“
  - „"I'd rather not say until I've done it in front of somebody."“ → Affection abel +1 (Didn't boast)
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"Then I'll carry it up, and say exactly that."“ → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs. Fuentes at the Commons kitchen. No message.“
  - „"I'll leave it where it is, then."“
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"I'm bound for the Commons. I could carry it up for you."“ → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs. Fuentes at the Commons kitchen. No message.“
  - „"Mrs. Fuentes. Is that a blush under the beard, Captain?"“ → Rowan erfährt abel_7 („He has been meaning to say something to Mrs. Fuentes for six years.“), abel_dislike_5 („Teasing about Mrs. Fuentes“); Affection abel -1 (Teased about Mrs. Fuentes)
  - „"Is there a message to go with it?"“ → Rowan erfährt abel_7 („He has been meaning to say something to Mrs. Fuentes for six years.“)
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count › …]
  - „"Has the count ever come out wrong?"“ → Rowan erfährt abel_x_cellist („His head count came out over only once: a cellist on the wrong ferry.“); Rowan erfährt abel_fear („A June head count that does not match September's.“); Affection abel +2 (Asked about the count)
  - „"Thirty-eight people you've never met. Why take it so personally?"“ → Rowan erfährt abel_want („To bring back as many as he took out.“); Affection abel +2 (Asked why he counts)
- `ferry_abel` Auswahl [wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper && abel_t_count]
  - „"Captain, when do we dock? I'd like to know how long I've got to find my nerve."“ (nur wenn !abel_t_dock) → Rowan erfährt abel_x_docks_1040 („He ties up at 10:40 on the nose, and sails slowly on purpose so the crossing can be a res…“); +abel_t_dock; Notiz abel: „Ties up at 10:40 on the nose, and says he sails slowly on purpose.“
  - „"What is the weather going to do today, Captain?"“ (nur wenn !abel_t_jokes && !abel_said_six) → +abel_said_six
  - „"'One of six', you said, about the weather. Six what?"“ (nur wenn !abel_t_jokes && abel_said_six)
  - „"Do you play cards yourself, Captain, or do you only carry the people who do?"“ (nur wenn !abel_game_may) → Rowan erfährt abel_deck („Plays Race Boats (a novelty deck; one game a year).“); +abel_game_may; Affection abel +1 (Asked about cards); Notiz abel: „Plays one game a year, on land, with a novelty deck called Race Boats. Ask him in May.“
  - „"That crate under the tarpaulin, Captain. Is it going ashore?"“ (nur wenn !has_snapper && !abel_told_snapper) → Rowan erfährt abel_3 („He brings the best of the catch to the Commons kitchen and stays for coffee.“), odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“); +abel_told_snapper
  - „"About that snapper, Captain. I'll carry it up to the Commons, if you like."“ (nur wenn !has_snapper && abel_told_snapper) → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs. Fuentes at the Commons kitchen. No message.“
  - „"Why do you count us, Captain? There's a typed list right outside your door."“ (nur wenn !abel_t_count) → Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“); +abel_t_count; Notiz abel: „Between harbor and pier, he says, the passengers are his. He takes the head count persona…“
  - „Thank him and go.“
- `abel_jokes` Auswahl [über ferry_abel › wenn nicht abel_t_dock && abel_t_jokes && abel_game_may && has_snapper …]
  - „"Number four."“ → Rowan erfährt abel_like_3 („Being asked for joke number four“); Affection abel +2 (Asked for number four)
  - „"Which one is the worst?"“ → Rowan erfährt abel_x_joke_six („Joke number six is about a compass; nobody has ever laughed at it, and he still thinks it…“); Affection abel +1 (Asked about number six)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt abel kennen (Captain Abel Stroud) — wenn nicht met_abel (`ferry_abel`)
- abel erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht met_abel (`ferry_abel`)
- Haltung abel→baylee +1 (Traded a hat-brim greeting) — wenn nicht met_abel › wenn follow_baylee (`ferry_abel`)
- Haltung baylee→abel +1 (Traded a hat-brim greeting) — wenn nicht met_abel › wenn follow_baylee (`ferry_abel`)
- $ferry_talked += 1 — wenn nicht met_abel (`ferry_abel`)
- Notiz abel: „The ferry captain. Counts every student on and off.“ — wenn nicht met_abel (`ferry_abel`)
- Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“) — wenn nicht met_abel (`ferry_abel`)
- Rowan erfährt abel_want („To bring back as many as he took out.“) — wenn nicht met_abel (`ferry_abel`)

**Figuren (Anzahl Redezeilen):** abel (84), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- `has_snapper` → `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“)
<!-- GEN:END -->
