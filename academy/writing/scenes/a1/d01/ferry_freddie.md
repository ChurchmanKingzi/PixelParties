---
id: ferry_freddie
title: TODO
day: 1
time: "08:00"
block: 
strand: spine
duty: optional
covers: [ferry_freddie, deck_freddie, post_freddie, chat_freddie]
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

**Code-Szenen** (4, zusammen ~2802 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_freddie` — 36-stern-b.js:902 · ~1028 Wörter
- `deck_freddie` — 36-stern-b.js:1210 · ~283 Wörter
- `post_freddie` — 36-stern-b.js:1264 · ~512 Wörter
- `chat_freddie` — 36-stern-b.js:1062 · ~979 Wörter

**Auslöser:**
- Platz `ferry_stern` (freddie) → `ferry_freddie`
- aufgerufen von `talkw_freddie_post_placement` in Freetime freddie
- aufgerufen von `talkw_freddie_evening1` in Freetime freddie
- aufgerufen von `talkw_freddie_day2` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@tide_pools` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@campus_store` in Freetime freddie
- aufgerufen von `talkw_freddie_day2@spectral_terrace` in Freetime freddie
- aufgerufen von `talkw_freddie_classes` in Freetime freddie
- aufgerufen von `talkw_freddie_club_fair` in Freetime freddie
- aufgerufen von `talkw_freddie_bonfire` in Freetime freddie
- aufgerufen von `talkw_freddie_town` in Freetime freddie
- aufgerufen von `talkw_freddie_beach` in Freetime freddie
- aufgerufen von `talkw_freddie_week2` in Freetime freddie
- aufgerufen von `talkw_freddie_tod` in Freetime freddie
- aufgerufen von `talkw_eve_freddie_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_freddie_evening1` in Freetime eve
- aufgerufen von `talkw_eve_freddie_day2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_classes` in Freetime eve
- aufgerufen von `talkw_eve_freddie_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_freddie_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_freddie_town` in Freetime eve
- aufgerufen von `talkw_eve_freddie_beach` in Freetime eve
- aufgerufen von `talkw_eve_freddie_week2` in Freetime eve
- aufgerufen von `talkw_eve_freddie_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_freddie` ← `supper_call` (Tag 1); `ferry_arrival` (Tag 1); `isle_freddie` (Tag 1); `tf_notice` (Tag 2); +4
- `rowan_commons_seen` ← `meet_tomi` (Tag 1) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]; `meet_magnus` (Tag 1) [Option „"All right. Let's play."“ › wenn !flag_magnus_played]; `placement_call` (Tag 1); `meet_livvie` (Tag 1) [Option „"You said you trade. Since when?"“ › wenn !chat_livvie_1 › Op…]; +2
- `freddie_said_brothers` ← `tf_beach` (Tag 5)
- `met_sunny` ← `meet_sunny` (Tag 1); `ferry_arrival` (Tag 1); `ff_talks` (Tag 12); Freetime sunny; +1

**Entscheidungen des Spielers:**
- `ferry_freddie` Auswahl
  - „"I can't see anything. I think that's the shadow of a cloud."“ → Affection freddie +2 (Looked where she pointed)
  - „"Should you be hanging off the stern like that?"“ → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); +freddie_said_brothers; Affection freddie +1 (Asked straight)
  - „"I'm Rowan. I can hold your jacket, if you want to lean out a bit further."“ → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); +freddie_said_brothers; +freddie_held_jacket; Affection freddie +3 (Helped without making it weird)
- `ferry_freddie` Auswahl
  - „"Every single thing? There must be thousands."“ → Rowan erfährt freddie_x_nineteen („She is nineteen.“); Affection freddie +1 (Did the sums)
  - „"What does the ray do, as a card?"“ → Affection freddie +3 (Asked what the ray does)
  - „"Why cards? You could just study the sea."“ → Affection freddie +2 (Asked why cards)
- `ferry_freddie` Auswahl
  - „"I'm in. Slowly."“ → +freddie_swim_in; Affection freddie +2 (Said yes to the swim)
  - „"I'll hold the towel."“ → Affection freddie +1 (Took the towel job)
  - „"Has anybody told you that you're allowed to?"“ → Rowan erfährt freddie_x_asks_afterwards („She never asks permission first: best not to ask until afterwards, and then it's just a s…“)
- `ferry_freddie` Auswahl
  - „"Do you play as well, or only draw? I'd take a game."“ → +freddie_go_game
  - „Stay at the rail a while. The wake is worth looking at.“
  - „"I'll leave you to the ray."“
- `ferry_freddie` Auswahl
  - „"Fancy a game, Freddie?"“ (nur wenn !flag_freddie_game) → +freddie_go_game
  - „Lean on the rail next to her for a bit.“ (nur wenn !chat_freddie_done)
  - „Wave and let her look for the shark.“
- `deck_freddie` Auswahl
  - „"Diving goggles on your forehead, algae in your hair, wet from head to foot. I'm guessing the deck is the sea. Aquatic?"“ → Affection freddie +3 (Read her from her gear)
  - „"What do you play, Freddie?"“
  - „Let the cards wait for now.“ → +deck_skipped_freddie
- `deck_freddie` Auswahl
  - „"Honestly, they'd look great framed on a wall."“ → Affection freddie -1 (Wanted them on a wall)
  - „"…That's — fair. They do."“
  - „"You're going to lose a lot of games that way."“
- `post_freddie` Auswahl
  - „"Is it 'add a Destruction Magic Hero'?"“
  - „"Go on. I want to hear it."“
- `post_freddie` Auswahl
  - „"It isn't. You had a lot of draw and I had nowhere to hide."“
  - „"Don't tell anyone how you did it. They'll want an aquarium too."“
- `post_freddie` Auswahl
  - „"Yours are better to look at."“
  - „"Mine are built to win. Yours are built to be looked at. Both work."“
- `post_freddie` Auswahl [wenn s.duels["ferry_freddie"] === "won"]
  - „"You know my Heroes can cast that one."“ → +freddie_gave_arrows
  - „"Keep your fish. Your deck needs all the looking at it can get."“ → +freddie_gift_refused
- `chat_freddie` Auswahl [Option „"Every creature in the sea. Which one do you draw first?"“ › wenn freddie_said_de…]
  - „"Can I see the notebook?"“ → Affection freddie +3 (Looked through the notebook)
  - „"Octopuses. Sure. Anyway."“
  - „"Leave the tank for where?"“ → Affection freddie +2 (Asked about the octopus)
- `chat_freddie` Auswahl [Option „"Show me one of the cards. A finished one."“ › wenn freddie_said_design && !chat_…]
  - „"That would break the game."“ → Affection freddie +2 (Took the eel seriously)
  - „"You should show her to a proper designer. They could fix her into something printable."“ → Affection freddie -1 (Wanted my eel fixed)
  - „"What are her opinions?"“ → Affection freddie +3 (Admired her card)
- `chat_freddie` Auswahl [Option „"Five brothers. Where do you come in?"“ › wenn freddie_said_brothers && !chat_fre…]
  - „"That explains the towel."“
  - „"And who held your hand?"“ → Affection freddie +3 (Asked who looked after her)
- `chat_freddie` Auswahl [Option „Ask whether she has met Sunny.“ › wenn met_sunny && !chat_freddie_4]
  - „"She says she's seen your breaststroke."“ (nur wenn chat_sunny_4)
  - „"Racing where? Nobody's seen the island yet."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"Racing where?"“ (nur wenn !ABOARD(s))
  - „"She looks fast."“
- `chat_freddie` Auswahl
  - „"Every creature in the sea. Which one do you draw first?"“ (nur wenn freddie_said_design && !chat_freddie_2) → Rowan erfährt freddie_x_octopus („She will explain the anatomy of an octopus to anyone in range.“); Rowan erfährt freddie_x_notebook („She carries a waterproof notebook and draws every creature she meets in about six lines.“), freddie_x_five_brothers („She ha…
  - „"Show me one of the cards. A finished one."“ (nur wenn freddie_said_design && !chat_freddie_3) → Rowan erfährt freddie_x_moray („Her first finished card is Moray, the Eel With Opinions.“); +freddie_said_brothers; Rowan erfährt freddie_x_bad_at_sums („She cannot balance a card, and plans to feed fish to somebody good at sums until they hel…“); +chat_fredd…
  - „"Five brothers. Where do you come in?"“ (nur wenn freddie_said_brothers && !chat_freddie_1) → Rowan erfährt freddie_x_five_brothers („She has five brothers, and says nothing embarrasses her any more.“); Rowan erfährt freddie_x_sea_her_own („At home the sea was the one place that was all hers; she was the one who could swim.“); Rowan erfährt freddie_x_…
  - „Ask whether she has met Sunny.“ (nur wenn met_sunny && !chat_freddie_4) → Rowan erfährt freddie_x_races_sunny („She is racing Sunny at dawn and means to let Sunny think she is winning for a bit.“); Rowan erfährt freddie_x_eyes_the_drop („She has been eyeing the drop off the ferry's stern as if she means to jump.“), sunny_x_watches_…
  - „Steer the talk to cards.“ (nur wenn !deck_known_freddie)
  - „"I'll let you get back to the sea."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- freddie erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_freddie`)
- Rowan erfährt freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Winifred.“) (`ferry_freddie`)
- lernt freddie kennen (Freddie Camara) (`ferry_freddie`)
- nathan, baylee bezeugen freddie_x_winifred („Her full name is Winifred Camara, and she answers to anything but Win…“) — wenn follow_nathan (`ferry_freddie`)
- Haltung freddie→baylee +1 (Said the seaweed suits her) — wenn follow_nathan && follow_baylee (`ferry_freddie`)
- Rowan erfährt freddie_x_notebook („She carries a waterproof notebook and draws every creature she meets in about six lines.“) (`ferry_freddie`)
- Rowan erfährt freddie_x_game_design („She studies Game Design and means to draw every creature in the sea as a card.“) (`ferry_freddie`)
- nathan, baylee bezeugen freddie_x_game_design („She studies Game Design and means to draw every creature in the sea a…“) — wenn follow_nathan (`ferry_freddie`)
- +freddie_said_design (`ferry_freddie`)
- Notiz freddie: „Game Design student. Means to draw every creature in the sea as a card.“ (`ferry_freddie`)
- Rowan erfährt freddie_x_swim_island („She means to swim round the whole island in her first week, and then round the other way.“) (`ferry_freddie`)
- $ferry_talked += 1 (`ferry_freddie`)
- −freddie_go_game (`ferry_freddie`)
- Affection freddie +2 (Good game) — Sieg (`ferry_freddie`)
- Affection freddie +2 (Played a proper game) — Niederlage (`ferry_freddie`)
- +flag_freddie_game (`ferry_freddie`)
- freddie erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_freddie`)
- Rowan erfährt freddie_x_aquatics_for_looks („She plays Aquatic Spells none of her Heroes can cast, because they look gorgeous in her h…“) (`deck_freddie`)
- kennt Deck von freddie (`deck_freddie`)
- kennt Deck von freddie (`post_freddie`)
- freddie erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_freddie`)
- freddie erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“) — wenn !rowan_commons_seen (`post_freddie`)
- +rowan_commons_seen (`post_freddie`)
- +deck_remark_freddie (`post_freddie`)
- Affection freddie +1 (Talked it through) (`post_freddie`)
- +chat_freddie_done (`chat_freddie`)

**Figuren (Anzahl Redezeilen):** freddie (87), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freddie_held_jacket` → `isle_freddie` (Tag 1), Logik in 93-talk-g2.js
- `freddie_swim_in` → `isle_freddie` (Tag 1)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `flag_freddie_game` → `chal_freddie` (Tag 1)
- `rowan_commons_seen` → `meet_tomi` (Tag 1), `meet_magnus` (Tag 1), `meet_livvie` (Tag 1), `meet_ashton` (Tag 1), `georgie_game` (Tag 1)
- `chat_freddie_2` → Freetime freddie
- `chat_freddie_1` → `isle_freddie` (Tag 1), `tf_beach` (Tag 5)
- `chat_freddie_4` → `meet_sunny` (Tag 1)
<!-- GEN:END -->
