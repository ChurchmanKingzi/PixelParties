---
id: sf_lesson
title: Fionas Lektionen auf der Veranda
day: 6-8
time: "19:30"
block: Abend
strand: side
duty: optional
thread: sammy-fiona
covers: [sf_lesson]
status: ok
---

# Fionas Lektionen auf der Veranda

## Kurzfassung
Auf der Veranda von Bungalow 4 gibt Fiona Sammy Unterricht im Unheimlichsein, und Rowan wird als „member of the public“ dazugeholt. Pause, Kerze, Mantel, und zuletzt: „look glad“. Sammys echtes Lächeln bringt Fiona zum Lachen, in ihrer hohen, echten Stimme.

## Festgelegt
- Tag 6–8, 19:30–21:00 an der Veranda von Bungalow 4 (Figuren Fiona und Sammy, `sf_stage` 1). Kerze auf dem Geländer, Maisies Werkbank mit Projektorteilen summt dahinter.
- Fiona-Route: Fiona schenkt Rowan keinen besonderen Blick, „very nearly a public announcement“.
- Fiona: Sammy folgt ihr seit der Club Fair; erst hielt sie ihn für eine Motte, „Moths do not take notes.“ Mit `sf_shadow_told` greift sie Rowans Hinweis von der Fair auf („I said I would attend to it myself. This is me, attending.“); mit `sf_shadow_went`: „He opened, at the Fair, with the weather.“ Maisie hat die Notizen gelesen („They were LOVELY notes!“). „If I am to be imitated, I will be imitated properly.“
- Sammy hat Fionas Karten „Princess of Blackport“ und „Empty Vessel“ im Binder, nur zum Ansehen; er mag Fiona lieber als den Vessel, „Yours is all yours.“ Fiona weiß nun, dass er sie bewundert.
- Lektion 1, die Pause: eine Pause, dort, wo das Publikum ein Wort erwartet. Lektion 2, die Kerze: Rowan hält die Hände um Sammys viertes Streichholz (`sf_lesson_matches`) oder Sammy schafft es beim siebten, als er aufhört zu spielen; „One lights it because it is going to be dark.“ (kennt Rowan den Satz schon, `fiona_x_candle_philosophy`, wird er nur erzählt: „She gives Sammy the line about the candle that she once gave you, word for word …“). Mit `fiona_ferry_candle` empfiehlt Fiona Rowans warme Hände (Sammy erfährt von der Laterne auf der Fähre). Lektion 3, der Mantel: Sammy kann ihn draußen nicht ausziehen – das war der Test; er soll ihn tragen, als hätte er ihn vergessen (29 Grad).
- „Why me, Sammy?“ – das erste Mal, dass sie „Sammy“ sagt, nur ohne `tod_sammy_asked_fiona` und ohne Mixer-Begegnung (`bf_dance_done` ohne Fiona-Route: „Chin up, Sammy“); sonst je ein Rückbezug auf ihr Feuer bzw. den Mixer. Mit `tod_fiona_secret` erinnert sich Rowan, dass nach der Prinzessin nie jemand fragt. Sammy: Wenn er einen Raum betritt, geht alles weiter wie vorher. Fiona: Bei ihr wird es still und bleibt still, „and nobody comes over“.
- Letzte Lektion: „look glad“. Sammys echtes, schiefes Lächeln bringt Fiona zum Lachen, eine Oktave höher (Rückbezug auf ihr Lachen um Mitternacht am eigenen Feuer; mit `date_fiona_laugh`/`date_kiss_fiona` nimmt sie die Hand vor dem Mund wieder weg und lässt es ausklingen). Rowan übergeht es (`sf_lesson_kind`), gibt Sammy den Verdienst („an unfair weapon … confiscating it“) oder neckt sie (Fiona: „a cough“; Maisie: sie lacht etwa einmal pro Woche).
- „Same time tomorrow, Mr. Counts. Bring your own matches.“ Die Lektionen gehen danach weiter. Setzt `sf_lesson_glad` (auf jedem Pfad), `sf_stage` = 2.

## Ton
Abendliches Kammerspiel, liebevoll und trocken; Fiona führt als strenge Lehrerin, Sammy schwankt zwischen seinen zwei Stimmen. Der Schluss ist leise rührend, ohne Pathos.

## Offene Fäden
- „Mr Counts“ steht außerhalb dieser Szene noch ohne Punkt (amerikanisch „Mr.“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~1470 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `sf_lesson` — 43-sammy-fiona.js:214 · ~1470 Wörter

**Auslöser:**
- Platz `commons_beach` (fiona) → `sf_lesson`
- Platz `commons_beach` (sammy) → `sf_lesson`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `date_fiona_laugh` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) [Option „Say nothing about it.“]
- `date_kiss_fiona` ← `date_fiona` (Tag 5, „Das Date mit Fiona“) [Option „Kiss her.“]
- `fiona_blackport` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [über ferry_fiona › wenn nicht met_fiona › wenn !(chat_fiona_ferry_1 &…]
- `fiona_ferry_candle` ← `meet_fiona` (Tag 1, „Fiona und die Sturmlaterne“) [wenn nicht met_fiona › Option „Crouch and cup your hands round the la…]
- `sf_shadow_told` ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Stay here. I'll have a word with her."“]
- `sf_shadow_went` ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“) [Option „"Go over and say hello. In the other voice."“]
- `tod_fiona_secret` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- `tod_sammy_asked_fiona` ← `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“) [Option „"Sammy's had his hand up all night. Let him ask."“]
- weiß `fiona_x_candle_philosophy` („She says one lights a candle not to be seen lighting it, but because …“) ← Freetime fiona [wenn nicht !!s.flags[SEEN(id, e)] › wenn nicht !SUPPED(s) › Option „"…]
- $sf_stage ← `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“); `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“); `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)

**Entscheidungen des Spielers:**
- Auswahl
  - „"What for?"“
  - „Go up the steps without asking.“
- Auswahl
  - „"That's very frightening, Sammy."“
  - „"I lost track somewhere around 'and'."“ → Affection fiona +1 (Honest for his sake)
  - „Close your eyes and let your head drop slowly onto your chest.“
- Auswahl
  - „Cup your hands round his next match.“ → Affection sammy +1 (Held the match); +sf_lesson_matches
  - „Leave him to it.“
- Auswahl
  - „Say nothing about it.“ → Affection fiona +2 (Let the laugh go by); +sf_lesson_kind
  - „"Sammy. You made her laugh."“ → Affection sammy +1 (Gave me the credit)
  - „"Was that a laugh, Fiona?"“ → Notiz maisie: „Says Fiona laughs properly about once a week.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt fiona_3 („She has hung black lace over the bungalow window and keeps a candle on the sill.“)
- Rowan erfährt maisie_1 („She has a workbench of projector parts on her bungalow porch, running off an extension co…“)
- Rowan erfährt sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“)
- maisie erfährt von Rowan sammy_x_imitates_fiona („He copies Fiona's walk, her pauses and her manner, and takes notes on them.“)
- Notiz maisie: „Has read Sammy's notes on Fiona and thought they were lovely.“
- Rowan erfährt fiona_x_blackport_cards („She shares her name with the Fiona cards, the Princess of Blackport and the Empty Vessel,…“)
- Notiz sammy: „Keeps Fiona, the Princess of Blackport and the Empty Vessel in his binder, just to look a…“
- rowan, fiona bezeugen sammy_x_fiona_binder („He keeps the Fiona cards, the Princess of Blackport and the Empty Ves…“)
- fiona erfährt von Rowan sammy_x_admires_fiona („He admires Fiona's whole way of being and wants to know how she does it; he insists it is…“)
- Notiz sammy: „Prefers the real Fiona to the Empty Vessel: the card has somebody else's voice, and Fiona…“
- Haltung fiona→sammy +1 (Prefers her own voice to the card)
- Rowan erfährt sammy_habit („a rehearsed dark pronouncement, perhaps one line in five, which he often spoils by checki…“)
- sammy erfährt von Rowan rowan_x_fiona_candle („On the ferry he kept Fiona's candle alight for her in a high wind.“) — wenn fiona_ferry_candle
- Notiz fiona: „Says one lights a candle not to be seen lighting it, but because it is going to be dark.“
- rowan, sammy bezeugen fiona_x_candle_philosophy („She says one lights a candle not to be seen lighting it, but because …“)
- Notiz sammy: „Cannot bring himself to take the coat off outdoors, even when Fiona tells him to.“
- rowan, fiona bezeugen sammy_1 („He wears a long black coat over his uniform in all weathers and has n…“)
- Haltung sammy→fiona +1 (Called him Sammy for the first time)
- Notiz sammy: „Says that when he walks into a room it just carries on, as if nobody had come in.“
- rowan, fiona bezeugen sammy_8 („He wants, more than anything, to walk into a room and have people be …“)
- Notiz fiona: „Says that when she walks into a room it goes quiet and stays quiet, and nobody comes over.“
- rowan, sammy bezeugen fiona_x_room_stays_quiet („When she walks into a room it goes quiet and stays quiet, and nobody …“)
- Notiz fiona: „When she really laughs, her voice jumps a full octave, and she clears her throat as if it…“
- rowan, sammy bezeugen fiona_6 („When she laughs properly her voice goes up an octave, and she clears …“)
- +sf_lesson_glad
- Notiz fiona: „Gives Sammy lessons in being ominous on her porch, and pretends to find it a great nuisan…“
- Rowan erfährt fiona_x_teaches_sammy („She gives Sammy lessons in being ominous on her porch, and pretends to find it a great nu…“)
- Notiz sammy: „Takes lessons from Fiona: the pause, the candle, the coat, and, last of all, looking glad.“
- $sf_stage = 2

**Figuren (Anzahl Redezeilen):** fiona (35), sammy (18), maisie (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `maisie_1` („She has a workbench of projector parts on her bungalow porch, running…“) → `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“)
- `sf_lesson_glad` → `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“), `ff_talks` (Tag 12, „Gespräche an der Cove“)
- $sf_stage → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `sf_shadow` (Tag 3, „Sammy beschattet Fiona auf der Club Fair“), `sf_defend` (Tag 12, „Sammy verteidigt Fiona am Ladder Board“), `sf_friends` (Tag 16–18, „Ein schwarzer Schal für einen Winter, den es nicht gibt“)
<!-- GEN:END -->
