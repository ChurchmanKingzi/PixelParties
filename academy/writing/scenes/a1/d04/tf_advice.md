---
id: tf_advice
title: Plan für einen Zufall
day: 4-5
time: "12:00"
block: Mittag
strand: side
duty: optional
thread: teobalt-freddie
covers: [tf_advice]
status: ok
---

# Plan für einen Zufall

## Kurzfassung
Mittags auf dem Quad bittet Teobalt Rowan um vier Minuten für ein „logistisches Problem“: Er hat gemerkt, dass er Freddie mag, und einen Plan für ein zufälliges Treffen geschrieben, dessen Anhang B leer ist. Rowan hilft beim Plan, rät ihm, einfach zu reden, oder rät ab.

## Festgelegt
- Teobalt steht Tag 4–5, 12:00–14:00 auf dem Quad (`tf_stage` 1, frühestens am Tag nach `tf_notice`).
- Einstieg je nach `tf_notice`: `tf_pointed` („I have spent an evening / two evenings / three evenings on the question“, je nach Tagen seit `tf_notice`), `tf_teased` (Aufschreiben ist doch nicht dasselbe wie Fragen), `tf_silent` (sein Zimmergenosse Park Jun-ho hat die Liste mit „Column G?“ zurückgegeben; setzt ggf. REL junho–teobalt, Jun-ho weiß von der goldenen Spalte).
- Teobalt: „I appear to be — fond of somebody.“ Rowan nennt Freddie oder lässt ihn den Namen selbst sagen (er schafft „Freddie“ laut kaum).
- Der Plan: PLAN FOR AN ACCIDENTAL MEETING (v. 4): 06:38 am Strand, 06:40 das Schwimmen bemerken, 06:41 Wassertemperatur (24°). Anhang A für Regen, Anhang B („IF SHE SPEAKS FIRST“) ist leer – „She always speaks first. She speaks first from underwater.“
- Ausgänge: `tf_helped` – Rowan schreibt Anhang B in Orange („orange is for ordinary“; es gibt keine Farbe für Hoffnung): 1. Answer her. 2. Ask what she found. 3. Tell her the time. Teobalt bringt deshalb zwei Stoppuhren mit. `tf_talk` – Plan gefaltet in die Manteltasche, „a note not to make notes“. `tf_discouraged` – „DEFERRED“ in Grau quer über den Plan; das ist das Einzige, was er nicht messen kann.
- „Thank you for the four minutes. It was seven.“
- Marit (sonst „Girl with orange bows“) danach: Teobalt hat beim Frühstück in Rare Hall gesummt, und er hat ungefragt ihren Fensterladen repariert; sie weiß jetzt von seiner Zuneigung. „She'd better be kind to him.“
- Setzt `tf_stage` = 2, `vars.tf_day`.

## Ton
Trocken und rührend: Teobalts Ordnungsliebe stößt auf etwas Unmessbares. Kleine Gags (Möwe, Zeitrechnung), am Ende Marit als lauter Kommentar mit leisem Kern.

## Offene Fäden
- Marits Alias „orange bows“ widerspricht den Emaille-Flammenclips anderswo.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~932 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_advice` — 44-teobalt-freddie.js:166 · ~932 Wörter

**Auslöser:**
- Platz `quad` (teobalt) → `tf_advice`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_junho` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht met_junho]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht isle_junho_done › wenn nicht met_junho]; `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]; `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“); +4
- `met_marit` ← `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht met_marit]; `meet_marit` (Tag 1, „Marit rezitiert für die Möwen“) [wenn nicht isle_marit_done › wenn !met_marit]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [über arrival_hub › wenn !(($arrival_visits===3)) › Option „Go aft, to…]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); +6
- `rel_junho_teobalt` ← `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) &…]; `meet_junho` (Tag 1, „Jun-ho schreibt die Messingplakette neu“) [wenn nicht isle_junho_done]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]
- `tf_pointed` ← `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [Option „"That's a lot of column for one swimmer."“]
- `tf_silent` ← `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [Option „Say nothing, and hand the clipboard back.“]
- `tf_teased` ← `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [Option „"Volume four out of four. Is that a lot?"“]

**Entscheidungen des Spielers:**
- Auswahl
  - „"It's Freddie."“
  - „"Who?"“ → Notiz teobalt: „Finds it hard to call Freddie by her first name out loud.“; Rowan erfährt teobalt_x_says_miss_camara („He finds it hard to call Freddie by her first name out loud, and says 'Miss Camara'.“)
- Auswahl
  - „"Give me a pen. Let's write Appendix B."“ → Notiz teobalt: „Has no ink color for hope; he has never needed one.“; Rowan erfährt teobalt_x_no_color_hope („He has no ink color for hope; he has never needed one.“); Notiz teobalt: „Will bring two stopwatches to the beach, in case one fails.“; Rowan erfährt…
  - „"Throw the plan away. Just talk to her."“ → Notiz teobalt: „Has decided to talk to Freddie without an agenda.“; Affection teobalt +1 (Told me plainly); +tf_talk
  - „"I'd leave it, Teobalt. It might not go the way the plan says."“ → Rowan erfährt teobalt_fear („The thing that cannot be scheduled around.“); Notiz teobalt: „Has marked his plan for Freddie DEFERRED: it is the one thing he cannot measure.“; Affection teobalt +1 (Did not flatter me); +tf_discouraged

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz teobalt: „Shares a room in Rare Hall with Park Jun-ho.“ — wenn tf_silent && !rel_junho_teobalt
- Rowan erfährt teobalt_x_roommate_junho („He shares a room in Rare Hall with Park Jun-ho, and sent Jun-ho's room document back with…“) — wenn tf_silent && !rel_junho_teobalt
- weiß von Beziehung junho–teobalt — wenn tf_silent && !rel_junho_teobalt
- +rel_junho_teobalt — wenn tf_silent && !rel_junho_teobalt
- Notiz junho: „Returned Teobalt's bungalow survey with one comment: 'Column G?'“ — wenn tf_silent && met_junho
- junho erfährt von Rowan teobalt_x_gold_column („He keeps a column in gold ink about Freddie's swims, her times and her facts; he says it …“) — wenn tf_silent
- Rowan erfährt teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- Notiz teobalt: „His plan has no answer for what to do if Freddie speaks first: Appendix B is blank.“
- Rowan erfährt teobalt_x_coincidence_plan („He drew up a written plan for an 'accidental' meeting with Freddie; its Appendix B, what …“)
- Rowan erfährt freddie_x_always_speaks_first („She always speaks first, even from underwater.“)
- Rowan erfährt marit_x_dorm („She lives in Rare Hall.“)
- Rowan erfährt teobalt_x_mended_shutter („He mended Marit's shutter without being asked.“)
- marit erfährt von Rowan teobalt_x_fond_of_freddie („He has fallen for Freddie, visibly to everyone before himself.“)
- Notiz marit: „Says Teobalt has been humming at breakfast in Rare Hall, and that he mended her shutter w…“ — wenn met_marit
- Notiz teobalt: „Has realized he is fond of Freddie. He drew up a plan for an accidental meeting.“
- $tf_stage = 2

**Figuren (Anzahl Redezeilen):** teobalt (26), marit (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rel_junho_teobalt` → Freetime teobalt
- `tf_helped` → `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
- `tf_talk` → `tf_beach` (Tag 5–7, „Teobalt am Morgenstrand“)
<!-- GEN:END -->
