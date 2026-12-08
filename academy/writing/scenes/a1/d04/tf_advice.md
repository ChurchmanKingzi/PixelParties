---
id: tf_advice
title: TODO
day: 4
time: "12:00"
block: 
strand: side
duty: optional
covers: [tf_advice]
status: neu
---

# TODO Titel

## Kurzfassung
TODO: ein bis drei Sätze – was passiert, aus Rowans Sicht.

## Festgelegt
- TODO: was ab hier als Kanon gilt (Fakten, Folgen der Entscheidungen, wer was weiß).

## Ton
TODO: Stimmung, Tempo, Humorlage, wer die Szene trägt.

## Offene Fäden
- TODO (oder „keine“)

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (1, zusammen ~923 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `tf_advice` — 44-teobalt-freddie.js:165 · ~923 Wörter

**Auslöser:**
- Platz `quad` (teobalt) → `tf_advice`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `met_junho` ← `meet_junho` (Tag 1); `or_hall` (Tag 2) [wenn s.vars.or_seat === k]; `mn_background` (Tag 11); Freetime junho
- `met_marit` ← `meet_marit` (Tag 1); `ferry_arrival` (Tag 1); `tod_night` (Tag 3); `or_lunch_tables` (Tag 2); +4
- `rel_junho_teobalt` ← `meet_junho` (Tag 1) [Option „"Room one-oh-two. Do you know who you're sharing with?"“ › we…]; `meet_junho` (Tag 1); `meet_teobalt` (Tag 1)
- `tf_pointed` ← `tf_notice` (Tag 2) [Option „"That's a lot of column for one swimmer."“]
- `tf_silent` ← `tf_notice` (Tag 2) [Option „Say nothing, and hand the clipboard back.“]
- `tf_teased` ← `tf_notice` (Tag 2) [Option „"Volume four out of four. Is that a lot?"“]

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
- Rowan erfährt teobalt_x_roommate_junho („He shares a room in Rare Hall with Park Jun-ho, who returned his room rules with eleven n…“) — wenn tf_silent && !rel_junho_teobalt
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

**Figuren (Anzahl Redezeilen):** teobalt (23), marit (3)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `rel_junho_teobalt` → Freetime teobalt
- `tf_helped` → `tf_beach` (Tag 5)
- `tf_talk` → `tf_beach` (Tag 5)
<!-- GEN:END -->
