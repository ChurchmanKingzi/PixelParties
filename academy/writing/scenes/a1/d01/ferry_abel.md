---
id: ferry_abel
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [ferry_abel, abel_jokes]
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

**Code-Szenen** (2, zusammen ~2278 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_abel` — 37-bridge.js:10 · ~2077 Wörter
- `abel_jokes` — 37-bridge.js:321 · ~201 Wörter

**Auslöser:**
- Platz `ferry_bridge` (abel) → `ferry_abel`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_abel` ← `rl_race` (Tag 2) [wenn !FL(s).met_abel]
- `met_teobalt` ← `meet_teobalt` (Tag 1); `ferry_arrival` (Tag 1); `tf_notice` (Tag 2); `tf_coda` (Tag 12); +3
- `read_passenger_list` ← `bridge_list` (Tag 1)
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) ← `meet_teobalt` (Tag 1)
- `met_rana` ← `meet_rana` (Tag 1) [Option „"I'm Rowan. I don't mean to bother you. What's your name?"“]; `meet_rana` (Tag 1) [Option „"Why are you sitting all the way out here by yourself?"“ › Op…]; `meet_rana` (Tag 1); `placement_call` (Tag 1); +3
- `rana_knew_joke` ← `meet_rana` (Tag 1)

**Entscheidungen des Spielers:**
- `ferry_abel` Auswahl
  - „"Good morning, Captain."“ → Rowan erfährt abel_like_1 („Students who say good morning“); Rowan erfährt abel_2 („He tells the same six jokes and numbers them.“); +abel_said_six; Affection abel +2 (Said good morning)
  - „"How did you count me? You haven't looked."“ → Rowan erfährt abel_x_counts_by_stair („He counts passengers by the ring of their feet on the iron stair, without turning round.“); Affection abel +1 (Asked how he counts)
  - „"Sorry. I think I'm the one who throws the number off."“
- `ferry_abel` Auswahl
  - „"You wrote more than the name."“ (nur wenn read_passenger_list) → Affection abel +1 (Said it straight)
  - „"The slant suits me. I was a late addition everywhere this week."“
  - „"Thank you for making room."“
- `ferry_abel` Auswahl
  - „"All this sea looks the same to me. How do you know the compass hasn't drifted?"“ → Rowan erfährt abel_dislike_6 („A compass that will not hold true“); Affection abel -1 (Wondered if the compass drifted)
  - „"A volcano with smoke coming out of it. Is that normal?"“ → Affection abel +1 (Gave a fresh report)
  - „"A pier I've got to walk down in front of thirty-seven people."“ → abel erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“); Affection abel +2 (Told him the truth)
  - „"Mostly the back of a very old hat."“ → Affection abel +1 (Noticed the hat)
- `ferry_abel` Auswahl
  - „"Trunks without their owners?"“ → Rowan erfährt abel_6 („He remembers every student he carried home early, and why.“); Affection abel +2 (Asked about the trunks)
  - „"A few always go home, though, surely. It can't be the right place for everybody."“ → Affection abel -1 (Said some always go home)
  - „"I'll do my best to be in the June number."“ → Affection abel +1 (Promised to come back)
- `ferry_abel` Auswahl [Option „"Captain, when do we dock? I'd like to know how long I've got to find my nerve."“…]
  - „"Have you ever had to?"“ → Rowan erfährt abel_x_bitten_hat („Once, in fog, he docked eleven minutes late and bit a crescent out of his bowler to keep …“); Affection abel +2 (Asked about the hat)
  - „"And the nerve? Is there a time on the chart for that?"“ → Affection abel +2 (Asked about nerve)
- `ferry_abel` Auswahl [Option „"Do you play cards yourself, Captain, or do you only carry the people who do?"“ ›…]
  - „"Why play a deck that loses?"“
  - „"May. I'll hold you to it."“
- `ferry_abel` Auswahl [Option „"Do you play cards yourself, Captain, or do you only carry the people who do?"“ ›…]
  - „"On a screen, yes. I've never played across a real table. My hands shake."“ → abel erfährt von Rowan rowan_x_plays_online („He knows most decks from playing against them online, never from across a real table.“), rowan_x_first_table („He had never played on a physical table in front of people before the placements.“), rowan_x_hands_sha…
  - „"Good enough for the line in ink. We'll see about the rest."“
  - „"I'd rather not say until I've done it in front of somebody."“ → Affection abel +1 (Didn't boast)
- `ferry_abel` Auswahl [Option „"That crate under the tarpaulin, Captain. Is it going ashore?"“ › wenn !has_snapp…]
  - „"Then I'll carry it up, and say exactly that."“ → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs Fuentes at the Commons kitchen. No message.“
  - „"I'll leave it where it is, then."“
- `ferry_abel` Auswahl [Option „"That crate under the tarpaulin, Captain. Is it going ashore?"“ › wenn !has_snapp…]
  - „"I'm bound for the Commons. I could carry it up for you."“ → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs Fuentes at the Commons kitchen. No message.“
  - „"Mrs Fuentes. Is that a blush under the beard, Captain?"“ → Rowan erfährt abel_7 („He has been meaning to say something to Mrs Fuentes for six years.“), abel_dislike_5 („Teasing about Mrs Fuentes“); Affection abel -1 (Teased about Mrs Fuentes)
  - „"Is there a message to go with it?"“ → Rowan erfährt abel_7 („He has been meaning to say something to Mrs Fuentes for six years.“)
- `ferry_abel` Auswahl [Option „"Why do you count us, Captain? There's a typed list right outside your door."“ › …]
  - „"Has the count ever come out wrong?"“ → Rowan erfährt abel_x_cellist („His head count came out over only once: a cellist on the wrong ferry.“); Rowan erfährt abel_fear („A June head count that does not match September's.“); Affection abel +2 (Asked about the count)
  - „"Thirty-eight people you've never met. Why take it so personally?"“ → Rowan erfährt abel_want („To bring back as many as he took out.“); Affection abel +2 (Asked why he counts)
- `ferry_abel` Auswahl
  - „"Captain, when do we dock? I'd like to know how long I've got to find my nerve."“ (nur wenn !abel_t_dock) → Rowan erfährt abel_x_docks_1040 („He ties up at 10:40 on the nose, and sails slowly on purpose so the crossing can be a res…“); +abel_t_dock; Notiz abel: „Ties up at 10:40 on the nose, and says he sails slowly on purpose.“
  - „"What is the weather going to do today, Captain?"“ (nur wenn !abel_t_jokes && !abel_said_six) → +abel_said_six
  - „"'One of six', you said, about the weather. Six what?"“ (nur wenn !abel_t_jokes && abel_said_six)
  - „"Do you play cards yourself, Captain, or do you only carry the people who do?"“ (nur wenn !abel_game_may) → Rowan erfährt abel_deck („Plays Race Boats (a novelty deck; one game a year).“); +abel_game_may; Affection abel +1 (Asked about cards); Notiz abel: „Plays one game a year, on land, with a novelty deck called Race Boats. Ask him in May.“
  - „"That crate under the tarpaulin, Captain. Is it going ashore?"“ (nur wenn !has_snapper && !abel_told_snapper) → Rowan erfährt abel_3 („He brings the best of the catch to the Commons kitchen and stays for coffee.“), odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“); +abel_told_snapper
  - „"About that snapper, Captain. I'll carry it up to the Commons, if you like."“ (nur wenn !has_snapper && abel_told_snapper) → +has_snapper; Affection abel +3 (Offered to carry the snapper); Notiz abel: „Sends a crate of snapper to Mrs Fuentes at the Commons kitchen. No message.“
  - „"Why do you count us, Captain? There's a typed list right outside your door."“ (nur wenn !abel_t_count) → Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“); +abel_t_count; Notiz abel: „Between harbor and pier, he says, the passengers are his. He takes the head count persona…“
  - „Thank him and go.“
- `abel_jokes` Auswahl
  - „"Number four."“ → Rowan erfährt abel_like_3 („Being asked for joke number four“); Affection abel +2 (Asked for number four)
  - „"Which one is the worst?"“ → Rowan erfährt abel_x_joke_six („Joke number six is about a compass; nobody has ever laughed at it, and he still thinks it…“); Affection abel +1 (Asked about number six)

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt abel kennen (Captain Abel Stroud) (`ferry_abel`)
- abel erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`ferry_abel`)
- Haltung abel→baylee +1 (Traded a hat-brim greeting) — wenn follow_baylee (`ferry_abel`)
- Haltung baylee→abel +1 (Traded a hat-brim greeting) — wenn follow_baylee (`ferry_abel`)
- $ferry_talked += 1 (`ferry_abel`)
- Notiz abel: „The ferry captain. Counts every student on and off.“ (`ferry_abel`)
- Rowan erfährt abel_1 („He has captained the ferry for twenty-two years and counts every student on and off.“) (`ferry_abel`)
- Rowan erfährt abel_want („To bring back as many as he took out.“) (`ferry_abel`)
- Rowan erfährt abel_2 („He tells the same six jokes and numbers them.“) (`abel_jokes`)
- +abel_t_jokes (`abel_jokes`)
- Notiz abel: „Has six jokes, numbered, and likes to be asked for one by number.“ (`abel_jokes`)

**Figuren (Anzahl Redezeilen):** abel (84), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `teobalt_x_unloading_order` („He asked the captain three times about the unloading order, the third…“) → `meet_teobalt` (Tag 1)
- `has_snapper` → `ferry_docks` (Tag 1)
<!-- GEN:END -->
