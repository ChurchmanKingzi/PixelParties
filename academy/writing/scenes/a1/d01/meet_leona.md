---
id: meet_leona
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_leona, chat_leona_ferry, leona_books_ferry, chal_leona]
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

**Code-Szenen** (4, zusammen ~2057 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_leona` — 38-rows.js:540 · ~667 Wörter
- `chat_leona_ferry` — 38-rows.js:649 · ~903 Wörter
- `leona_books_ferry` — 38-rows.js:807 · ~182 Wörter
- `chal_leona` — 46-isle-challenge.js:137 · ~305 Wörter

**Auslöser:**
- Platz `ferry_deck` (leona) → `ferry_leona`
- aufgerufen von `chat_row_b4` in `row_b4` (Tag 1)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_leona` ← `row_b4` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `tod_night` (Tag 3); +4
- `leona_said_novels` ← Freetime leona [Option „"Which detective novels?"“ › wenn !LE_NOVELS(s)]
- `met_maisie` ← `row_b4` (Tag 1); `placement_r3` (Tag 1); `supper_call` (Tag 1); `meet_maisie` (Tag 1); +5

**Entscheidungen des Spielers:**
- `ferry_leona` Auswahl
  - „"Sorry. I didn't see you there."“ → Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“); +leona_said_face
  - „"You counted the lifeboats?"“ → Rowan erfährt leona_like_4 („Knowing how a building or an office works“); Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“); +leona_said_novels; Affection leona +2 (Asked what she was doi…
  - „"Is it enough? I never thought to check."“ → Affection leona +1 (Admitted he hadn't checked)
- `ferry_leona` Auswahl
  - „"What would you have done if there weren't enough boats?"“ → Rowan erfährt leona_like_10 („Being asked what she thinks rather than who she is“); Affection leona +2 (Asked what she thinks)
  - „"How did you get in? Which qualifier?"“ → Rowan erfährt leona_1 („Nobody remembers seeing her at any qualifier, and she changes the subject pleasantly when…“), leona_habit („answering a personal question with a small factual one of her own. The one subject on whi…“); +leona_asked_form
  - „"Then if anything happens, I'll stand near you."“ → Affection leona +2 (Put her in his plan)
- `ferry_leona` Auswahl
  - „"I find out as I go. It's worked so far. Mostly."“
  - „"I check the cards. Never the boat."“
- `ferry_leona` Auswahl
  - „Stand at the rail beside her for a while.“ (nur wenn !chat_leona_ferry_done)
  - „"Still enough lifeboats?"“ (nur wenn chat_leona_ferry_done)
  - „Nod and walk on.“
- `chat_leona_ferry` Auswahl [Option „"That watch is a size too big for you."“ › wenn !chat_leona_ferry_1 › Option „"Wh…]
  - „"Sorry. I shouldn't pry."“ → Affection leona +2 (Asked once and stopped)
  - „"All right. It suits you."“ → Affection leona +1 (Let it go)
- `chat_leona_ferry` Auswahl [Option „"That watch is a size too big for you."“ › wenn !chat_leona_ferry_1]
  - „"Why five minutes fast?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“); Affection leona +1 (Asked a small exact question)
  - „"Whose was it?"“ → Rowan erfährt leona_x_watch_inherited („Her too-large steel watch belonged to somebody before her, and she will not say whom.“)
- `chat_leona_ferry` Auswahl [Option „"You've been standing here a while. What have you seen?"“ › wenn !chat_leona_ferr…]
  - „"…Thanks."“ → Rowan erfährt leona_x_broken_buckle („She has never replaced the broken buckle on her satchel, and would rather not explain why.“); Affection leona +2 (A fair exchange)
  - „"It's cold out here, that's all."“
- `chat_leona_ferry` Auswahl [Option „"You've been standing here a while. What have you seen?"“ › wenn !chat_leona_ferr…]
  - „"You notice everything. Is that how you got in? Did a scout pick you?"“ → Affection leona -1 (Asked how I got in)
  - „"Anything about me?"“ → leona erfährt von Rowan rowan_x_hides_hand („He puts his right hand in his pocket when somebody looks at it.“)
  - „"Do they ever notice you noticing?"“ → Affection leona +2 (Noticed her noticing)
- `chat_leona_ferry` Auswahl [Option „"The girl in the overalls, with the lamp. Do you know her?"“ › wenn chat_leona_fe…]
  - „"You haven't told her?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“)
  - „"How do you read a letter in somebody's back pocket?"“ → Rowan erfährt leona_x_deadpan („She makes jokes without the slightest change of expression.“); Affection leona +1 (Caught the joke)
- `chat_leona_ferry` Auswahl [Option „"The girl with the lamp is Maisie, by the way. Do you know her?"“ › wenn chat_leo…]
  - „"You haven't told her?"“ → Rowan erfährt leona_x_always_early („She keeps her watch fast so that she is always in the room first; nobody remembers who wa…“)
  - „"How do you read a letter in somebody's back pocket?"“ → Rowan erfährt leona_x_deadpan („She makes jokes without the slightest change of expression.“); Affection leona +1 (Caught the joke)
- `chat_leona_ferry` Auswahl
  - „"That watch is a size too big for you."“ (nur wenn !chat_leona_ferry_1) → Rowan erfährt leona_8 („She wears a plain steel wristwatch a size too large, set five minutes fast, and winds it …“); Notiz leona: „Wears a steel wristwatch a size too large, set five minutes fast.“; +chat_leona_ferry_1
  - „"You've been standing here a while. What have you seen?"“ (nur wenn !chat_leona_ferry_2) → Rowan erfährt maisie_2 („She fixes anything that is put down near her, including things that were not broken.“), sammy_x_orbits_fiona („On the ferry he kept walking past Fiona, looking, and never managed a word.“); leona erfährt von Rowan maisie_2 („She fixes…
  - „"The girl in the overalls, with the lamp. Do you know her?"“ (nur wenn chat_leona_ferry_2 && !chat_leona_ferry_3 && !met_maisie) → Rowan erfährt maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“), leona_x_notices_details („She notices small details: the room line on a folded lett…
  - „"The girl with the lamp is Maisie, by the way. Do you know her?"“ (nur wenn chat_leona_ferry_2 && !chat_leona_ferry_3 && met_maisie) → Rowan erfährt maisie_x_dorm („She lives in Bungalow 4 in the Commons, with Fiona and Leona.“), leona_x_dorm („She lives in Bungalow 4 in the Commons, with Maisie and Fiona.“), leona_x_notices_details („She notices small details: the room line on a folded lett…
  - „"Detective or first body. You've read a lot of murders."“ (nur wenn leona_said_novels && !chat_leona_ferry_4) → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“)
  - „"There's a paperback in your satchel. What are you reading?"“ (nur wenn !leona_said_novels && !chat_leona_ferry_4) → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“)
  - „"I'll let you get back to the notice."“
- `leona_books_ferry` Auswahl
  - „"Fair? To whom?"“ → Rowan erfährt leona_13 („She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Dorothy L. S…“); +leona_said_knox; Notiz leona: „Can recite Father Knox's ten rules for a fair detective story, all but the fifth.“; Affection leona +2 (Aske…
  - „"Four times? I'd want a new one by now."“ → Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“); Affection leona +1 (Asked what she thinks)
  - „"So which of us on this boat is the murderer?"“ → Affection leona +1 (Played along)
- `chal_leona` Auswahl [Option „"Play for a book? If I win, you tell me which detective novel to read first."“]
  - „"Both ways. Deal."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"Just the table stakes, then."“
- `chal_leona` Auswahl
  - „"Play for a book? If I win, you tell me which detective novel to read first."“
  - „Just play.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt leona_x_unnoticed („People overlook her and forget she is in the room, so they talk and act in front of her; …“) (`ferry_leona`)
- Rowan erfährt leona_x_design_major („She studies Game Design and wears the gold jacket, collar buttoned exactly as issued.“) (`ferry_leona`)
- Rowan erfährt leona_8 („She wears a plain steel wristwatch a size too large, set five minutes fast, and winds it …“) (`ferry_leona`)
- lernt leona kennen (Leona) (`ferry_leona`)
- +leona_ferry_met (`ferry_leona`)
- leona erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) (`ferry_leona`)
- $ferry_talked += 1 (`ferry_leona`)
- +chat_leona_ferry_done (`chat_leona_ferry`)
- Rowan erfährt leona_13 („She is devoted to classic detective novels (Agatha Christie, S. S. van Dine, Dorothy L. S…“) (`leona_books_ferry`)
- Notiz leona: „Loves classic detective novels (Agatha Christie, S. S. van Dine) and rereads them to see …“ (`leona_books_ferry`)
- +chat_leona_ferry_4 (`leona_books_ferry`)
- +leona_book — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“) — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_won — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_done — Sieg › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Affection leona +1 (Noticed the third turn) — Sieg (`chal_leona`)
- Notiz leona: „Lost a game to you on the step, and told you which detective novel to read first: The Mur…“ — Sieg › wenn s.vars[V] === i (`chal_leona`)
- Notiz leona: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_leona`)
- Rowan erfährt leona_x_overlooked („People tend to overlook her, and she says so mildly: they generally have to look for her.“) — Niederlage (`chal_leona`)
- +wager_isle_leona_done — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +leona_book_owed — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Rowan erfährt leona_like_2 („Classic detective novels (Agatha Christie, S. S. van Dine) and Knox's ten rules for a fai…“) — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- +wager_isle_leona_lost — Niederlage › wenn s.vars[V] === i && !s.flags[V + "_done"] (`chal_leona`)
- Affection leona +1 (Played her properly) — Niederlage (`chal_leona`)
- Notiz leona: „Beat you on the step and set you a detective novel to read to the end; you owe her an hon…“ — Niederlage › wenn s.vars[V] === i (`chal_leona`)
- Notiz leona: „Beat you on the porch step before the placements, so quietly you could hardly say how.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_leona`)
- +chal_leona_done (`chal_leona`)
- Rowan erfährt leona_like_1 („Being remembered — a name, a detail, where she said she would be“) (`chal_leona`)
- +chal_leona_no (`chal_leona`)

**Figuren (Anzahl Redezeilen):** leona (80), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `leona_said_face` → `row_b4` (Tag 1)
- `leona_said_novels` → Freetime leona, Logik in 93-talk-g1.js
- `leona_ferry_met` → `row_b4` (Tag 1)
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- weiß `maisie_x_talks_to_machines` („She talks to machines like animals: pats a mended lamp and says good …“) → Freetime teobalt
- `leona_told_b4` → `row_b4` (Tag 1), `meet_fiona` (Tag 1)
- weiß `leona_13` („She is devoted to classic detective novels (Agatha Christie, S. S. va…“) → Freetime leona
- `leona_said_knox` → `row_b4` (Tag 1), Freetime leona
<!-- GEN:END -->
