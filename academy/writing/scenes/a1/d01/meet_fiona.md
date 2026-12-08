---
id: meet_fiona
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_fiona, chat_fiona_ferry, chal_fiona]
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

**Code-Szenen** (3, zusammen ~1898 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_fiona` — 38-rows.js:252 · ~716 Wörter
- `chat_fiona_ferry` — 38-rows.js:371 · ~981 Wörter
- `chal_fiona` — 46-isle-challenge.js:114 · ~201 Wörter

**Auslöser:**
- Platz `ferry_deck` (fiona) → `ferry_fiona`
- aufgerufen von `chat_row_b4` in `row_b4` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_fiona` ← `row_b4` (Tag 1); `placement_r2` (Tag 1); `supper_call` (Tag 1); `tod_invite` (Tag 3); +4
- `leona_told_b4` ← `meet_leona` (Tag 1) [Option „"The girl in the overalls, with the lamp. Do you know her?"“ …]; `meet_leona` (Tag 1) [Option „"The girl with the lamp is Maisie, by the way. Do you know he…]
- `met_maisie` ← `row_b4` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `meet_maisie` (Tag 1); +5
- `met_sammy` ← `row_b6` (Tag 1); `placement_r2` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); +6

**Entscheidungen des Spielers:**
- `ferry_fiona` Auswahl
  - „Crouch and cup your hands round the lantern.“ → Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“); +fiona_ferry_candle; Affection fiona +2 (Sheltered the flame)
  - „"It's broad daylight. What's the candle for?"“ → Rowan erfährt fiona_x_first_crossing („The ferry crossing was the first time she ever left the mainland.“); Affection fiona +1 (Asked instead of staring)
  - „"You could move out of the wind."“ → Affection fiona +1 (Didn't back away)
- `ferry_fiona` Auswahl
  - „"Hear what?"“ → Affection fiona +2 (Heard nothing)
  - „"It was a nice voice."“ → Affection fiona +1 (Liked the wrong voice)
  - „Look at the horizon and say nothing.“ → Affection fiona +2 (Tact)
- `ferry_fiona` Auswahl
  - „"No. Should I be?"“ → Rowan erfährt fiona_like_1 („Being unfazed by — and unfazed in return“); Affection fiona +2 (Not frightened)
  - „"A little. Mostly of the matches."“ → Rowan erfährt fiona_6 („When she laughs properly her voice goes up an octave, and she clears her throat and prete…“); Affection fiona +2 (Nearly made her laugh)
  - „"I'm too tired to be frightened of anyone."“ → Affection fiona +1 (Honest about being tired)
- `ferry_fiona` Auswahl
  - „Sit down on the end of the locker.“ (nur wenn !chat_fiona_ferry_done)
  - „"This side's got the better shade."“ (nur wenn chat_fiona_ferry_done) → Rowan erfährt fiona_dislike_5 („Sunburn“)
  - „Leave her to the shade.“
- `chat_fiona_ferry` Auswahl [Option „"That pin on your collar. Is it a coffin?"“ › wenn !chat_fiona_ferry_1]
  - „"So the lace isn't a costume. It's the uniform."“ → Rowan erfährt fiona_x_lace_costume („She says the lace is entirely a costume; her mother, the undertaker, wears gray wool and …“); Affection fiona +2 (Asked about the lace)
  - „"Did you help? In the business?"“ → Rowan erfährt fiona_x_did_flowers („From the age of nine she helped in the family funeral home: the flowers, and sitting with…“); Affection fiona +2 (Asked without flinching)
  - „"Was it strange, growing up there?"“ → Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“)
- `chat_fiona_ferry` Auswahl [Option „"Somebody keeps walking past us."“ › wenn !chat_fiona_ferry_2]
  - „"Does it bother you?"“
  - „"You could say hello first."“ → Rowan erfährt fiona_dislike_1 („Being adored for the costume“)
- `chat_fiona_ferry` Auswahl [Option „"Somebody keeps walking past us."“ › wenn !chat_fiona_ferry_2]
  - „"You could drop it for a day and see who's still there."“ → Affection fiona +2 (Said the risky thing)
  - „"Keep the lace. Change the moths."“ → Affection fiona +2 (Matched her deadpan)
- `chat_fiona_ferry` Auswahl [Option „"Gray collar. So you're in the bungalows as well?"“ › wenn !chat_fiona_ferry_3]
  - „"What if they like sunlight?"“ → Rowan erfährt fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roommates she had never…“)
  - „"What are you hoping they'll be like?"“ → Rowan erfährt fiona_x_shortbread („She brought shortbread, earplugs and a spare candle to share with roommates she had never…“), fiona_9 („She would like to meet one person who is neither frightened of the act nor in love with i…“)
- `chat_fiona_ferry` Auswahl [Option „"Fiona. Like the Princess of Blackport?"“ › wenn met_fiona && !chat_fiona_ferry_4]
  - „"The Vessel's a monster. Every Spell in the deck, three levels cheaper."“ → Affection fiona +2 (Knew the card)
  - „"Does anybody still call you Princess?"“ → Affection fiona +1 (Asked about the name)
  - „"Which one is closer to you?"“ → Rowan erfährt fiona_fear („That the act is all anyone will ever want of her — and that one day it will be all there …“); Affection fiona +2 (Asked the real question); +fiona_blackport_vessel
- `chat_fiona_ferry` Auswahl
  - „"That pin on your collar. Is it a coffin?"“ (nur wenn !chat_fiona_ferry_1) → Rowan erfährt fiona_x_coffin_pin („The small silver coffin pinned to her collar was a gift from her mother.“); Rowan erfährt fiona_5 („Her family are undertakers in Hollowcliff, and she talks about death the way a baker talk…“); +fiona_funeral_home; fiona erf…
  - „"Somebody keeps walking past us."“ (nur wenn !chat_fiona_ferry_2) → +sammy_orbit_seen; Rowan erfährt sammy_x_orbits_fiona („On the ferry he kept walking past Fiona, looking, and never managed a word.“); Rowan erfährt fiona_2 („Several boys in the year are plainly smitten with her, and she is more irritated than fla…“), fiona_…
  - „"Gray collar. So you're in the bungalows as well?"“ (nur wenn !chat_fiona_ferry_3) → Rowan erfährt fiona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Leona.“); fiona erfährt von Rowan rowan_x_bungalow7 („He lives in Bungalow 7 in the Commons with Nathan and Baylee.“); Affection fiona +1 (Asked where she'll live); Notiz fio…
  - „"Fiona. Like the Princess of Blackport?"“ (nur wenn met_fiona && !chat_fiona_ferry_4) → Rowan erfährt fiona_x_princess_name („At fourteen her school called her Princess after the Hero Fiona of Blackport; she chose t…“); Notiz fiona: „Shares her name with the Hero Fiona, the Princess of Blackport. At fourteen her school ca…“; +fiona_blackport; +c…
  - „"I'll leave you to your book."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) (`ferry_fiona`)
- Rowan erfährt fiona_x_real_voice („Her real voice is light, quick and an octave higher; the low, slow one is put on, and she…“) (`ferry_fiona`)
- +fiona_slip (`ferry_fiona`)
- fiona erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_fiona`)
- lernt fiona kennen (Fiona Blackwood) (`ferry_fiona`)
- +fiona_ferry_met (`ferry_fiona`)
- nathan erfährt von Rowan fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn follow_nathan (`ferry_fiona`)
- baylee erfährt von Rowan fiona_1 („She dresses in black lace, speaks in a deliberately deep voice and does her best to be ee…“) — wenn follow_baylee (`ferry_fiona`)
- $ferry_talked += 1 (`ferry_fiona`)
- +chat_fiona_ferry_done (`chat_fiona_ferry`)
- Rowan erfährt fiona_habit („a calm remark about mortality offered as small talk“) (`chal_fiona`)
- Rowan erfährt fiona_3 („She has hung black lace over the bungalow window and keeps a candle on the sill.“) — Sieg (`chal_fiona`)
- +fiona_burial_card — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_fiona`)
- Rowan erfährt fiona_x_burial_card („The card she would like to be buried with is a Harpyformer Choir, because somebody ought …“) — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_fiona`)
- +wager_isle_fiona_won — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_fiona`)
- +wager_isle_fiona_done — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_fiona`)
- Affection fiona +1 (Beat her in the shade) — Sieg (`chal_fiona`)
- Notiz fiona: „Lost a game to you in the shade, and told you the card she would be buried with: a Harpyf…“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_fiona`)
- Rowan erfährt fiona_3 („She has hung black lace over the bungalow window and keeps a candle on the sill.“) — Niederlage (`chal_fiona`)
- +wager_isle_fiona_done — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_fiona`)
- Affection fiona +2 (Played to the end) — Niederlage (`chal_fiona`)
- Notiz fiona: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_fiona`)
- +chal_fiona_done (`chal_fiona`)
- +chal_fiona_no (`chal_fiona`)

**Figuren (Anzahl Redezeilen):** fiona (66), baylee (2), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `fiona_ferry_candle` → `row_b4` (Tag 1), `meet_maisie` (Tag 1), `tod_night` (Tag 3), `sf_lesson` (Tag 6), Freetime fiona
- `fiona_slip` → `tod_night` (Tag 3), `sf_shadow` (Tag 3)
- `fiona_ferry_met` → `row_b4` (Tag 1), `sf_shadow` (Tag 3)
- weiß `fiona_6` („When she laughs properly her voice goes up an octave, and she clears …“) → Freetime fiona
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `fiona_funeral_home` → `row_b4` (Tag 1), `tod_invite` (Tag 3), `tod_night` (Tag 3)
- `fiona_knows_laundromat` → `row_b4` (Tag 1), `tod_night` (Tag 3), `sf_friends` (Tag 16)
- `sammy_orbit_seen` → `meet_sammy` (Tag 1)
- `chat_fiona_ferry_2` → `meet_sammy` (Tag 1)
- weiß `fiona_x_shortbread` („She brought shortbread, earplugs and a spare candle to share with roo…“) → Freetime fiona
- `fiona_blackport` → `tod_night` (Tag 3), `sf_lesson` (Tag 6)
<!-- GEN:END -->
