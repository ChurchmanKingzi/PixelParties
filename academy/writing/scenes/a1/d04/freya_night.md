---
id: freya_night
title: TODO
day: 4
time: "22:00"
block: 
strand: side
duty: optional
covers: [freya_night, freya_morning, freya_nathan]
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

**Code-Szenen** (3, zusammen ~1536 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_night` — 41-freya-evenings.js:546 · ~182 Wörter
- `freya_morning` — 41-freya-evenings.js:583 · ~536 Wörter
- `freya_nathan` — 41-freya-evenings.js:663 · ~818 Wörter

**Auslöser:**
- aufgerufen von `freya_visit3` in `freya_evening` (Tag 2)
- aufgerufen von `freya_again` in `freya_evening` (Tag 2)
- aufgerufen von `bf_freya_door` in `bf_freya_door` (Tag 5)

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- $freya_reask_last ← (Motor/Hülle oder nie gesetzt)
- $freya_visits ← `freya_evening` (Tag 2)
- `nathan_read_list` ← `ferry_prologue` (Tag 1)
- `nathan_tell_beat` ← `meet_nathan` (Tag 1)

**Entscheidungen des Spielers:**
- `freya_night` Auswahl
  - „"Yes."“ → +freya_slept; $freya_nights += 1
  - „"…Actually — not tonight. Sorry."“ → Notiz freya: „Takes "not tonight" at the door without a flicker of sulk.“; Affection freya +1 (Stopped at the door); +freya_not_yet
- `freya_morning` Auswahl [Option „"Should we talk about last night?"“]
  - „"That suits me."“
  - „"I don't know yet if it suits me. But I heard you."“ → Notiz freya: „Does not want to be handled as if she might break: "a long way north of glass".“; Rowan erfährt freya_dislike_3 („Being handled as fragile“); Affection freya +1 (Didn't pretend)
- `freya_morning` Auswahl
  - „Take the coffee and stay.“ → Rowan erfährt freya_like_6 („Company in the morning with no talk about last night“); Notiz freya: „Calls coffee in the quiet morning "the best part", and asked him not to tell anybody.“; Affection freya +2 (Stayed for coffee); hedda erfährt von Rowan rowan_x_…
  - „"Should we talk about last night?"“ → Rowan erfährt freya_like_6 („Company in the morning with no talk about last night“); Notiz freya: „Says she likes him and does not want a sweetheart, and that neither is a promise.“; Rowan erfährt freya_x_no_love_story („She says plainly she does not want a l…
  - „Find your shoes, and slip out before Hedda finishes.“ → hedda erfährt von Rowan rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it is casual.“)
- `freya_nathan` Auswahl [Option „"Out."“]
  - „"Yes. Freya."“ → +freya_nathan_told; nathan, baylee bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“)
  - „"I'm not going to confirm that."“ → Notiz baylee: „Where he is from, refusing to confirm something counts as a yes.“; Rowan erfährt baylee_x_farm_sayings („He has a farm saying for everything, and it is usually right ('like a cat that visits').“); nathan, baylee bezeugen rowan_x_slept_with_frey…
- `freya_nathan` Auswahl [Option „"I'd rather not say, Nathan."“]
  - „Blink twice.“ → Affection nathan +1 (Blinked twice)
  - „Roll your eyes, and blink twice anyway.“ → Affection nathan +1 (Blinked twice)
- `freya_nathan` Auswahl
  - „"Out."“
  - „"With Freya."“ → nathan, baylee bezeugen rowan_x_slept_with_freya („He sometimes spends the night with Freya in Bungalow 2; both say it i…“); Affection nathan +1 (Told me straight); +freya_nathan_told
  - „"I'd rather not say, Nathan."“ → Notiz nathan: „Keeps a secret if you ask him first. Has started writing roommate rules (rule four: not s…“; Rowan erfährt nathan_x_roommate_rules („He is writing roommate rules for Bungalow 7 (rule four: not saying is allowed).“); baylee erfährt von Rowan row…
- `freya_nathan` Auswahl [wenn freya_nathan_told]
  - „"It's not like that. It's casual. We both like it that way."“ → Notiz baylee: „Compares a casual thing to a cat that visits: you do not own it, it just comes by.“; Notiz baylee: „Has a farm saying for everything, and the saying is usually right.“; Rowan erfährt baylee_x_farm_sayings („He has a farm saying for everything, …
  - „"No more questions. Seriously."“
- `freya_nathan` Auswahl
  - „"That's the right order. Thanks, Nathan."“ → Notiz nathan: „Has never kept a real secret before; he once told somebody about their own surprise party.“; Rowan erfährt nathan_x_bad_with_secrets („He had never kept a real secret; he once told somebody about their own surprise party.“); Affection nathan +2…
  - „"You'll last until lunch."“ → Notiz baylee: „Does not own a clock.“; Rowan erfährt baylee_x_no_clock („He does not own a clock.“); Affection nathan +1 (Believed in me, sort of); +freya_nathan_secret

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Notiz freya: „Wants a yes out loud at the door, every time: no maybes, no nods in the dark.“ (`freya_night`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) (`freya_night`)
- Notiz freya: „Keeps black coffee in a steel flask, strong enough to stand a spoon in.“ (`freya_morning`)
- Notiz hedda: „Counts the gulls every morning at half past five.“ (`freya_morning`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) (`freya_morning`)
- +freya_morning_done (`freya_morning`)
- Notiz freya: „After a night together she wants coffee and quiet in the morning, and no talk about it. C…“ (`freya_morning`)
- Notiz freya: „Her bunk is a standing offer: any night he wants it, and no hard feelings on the nights h…“ (`freya_morning`)
- +freya_nathan_done (`freya_nathan`)
- Notiz nathan: „Notices an empty bunk, and checked it twice in the night (at two and at four).“ (`freya_nathan`)
- Rowan erfährt nathan_x_checked_bunk („He noticed Rowan's empty bunk and checked it twice in the night, at two and at four.“) (`freya_nathan`)
- Rowan erfährt freya_x_book_on_face („She lies on the porch bench with a paperback over her face, sometimes even after dark, in…“) — wenn freya_nathan_told (`freya_nathan`)
- Notiz nathan: „His mom taught him to ask before telling somebody's secret, not after.“ (`freya_nathan`)
- Rowan erfährt nathan_x_asks_before_telling („His mom taught him to ask before telling somebody's secret, not after.“) (`freya_nathan`)
- Notiz baylee: „Hands over his coffee without asking any questions.“ (`freya_nathan`)
- Notiz nathan: „Has started leaving the porch light of bungalow 7 on, "for moths".“ (`freya_nathan`)
- Rowan erfährt nathan_x_porch_light („He has started leaving Bungalow 7's porch light on, 'for moths'.“) (`freya_nathan`)
- Notiz nathan: „Keeps a secret if you ask him first.“ (`freya_nathan`)
- Affection baylee +1 (Cold coffee, no questions) (`freya_nathan`)

**Figuren (Anzahl Redezeilen):** nathan (25), freya (17), baylee (11), hedda (2)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `freya_slept` → `freya_evening` (Tag 2), `tod_night` (Tag 3), `freya_step_back` (Tag 3–5), `bf_dance` (Tag 5), `ff_pit` (Tag 12), `ff_late` (Tag 12), +3
- $freya_nights → Freetime freya
- `freya_not_yet` → `freya_evening` (Tag 2), Logik in 41-freya-evenings.js
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- `freya_nathan_done` → `freya_evening` (Tag 2)
- `freya_nathan_secret` → `freya_evening` (Tag 2), `freya_public` (Tag 3), `freya_open` (Tag 4)
<!-- GEN:END -->
