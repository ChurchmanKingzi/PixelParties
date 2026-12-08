---
id: freya_evening
title: TODO
day: 2
time: "18:00"
block: 
strand: side
duty: optional
covers: [freya_evening, freya_visit1, freya_visit2, freya_blink, freya_visit3, freya_again, freya_night_again]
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

**Code-Szenen** (7, zusammen ~4783 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `freya_evening` — 41-freya-evenings.js:119 · ~93 Wörter
- `freya_visit1` — 41-freya-evenings.js:167 · ~1098 Wörter
- `freya_visit2` — 41-freya-evenings.js:287 · ~579 Wörter
- `freya_blink` — 41-freya-evenings.js:379 · ~436 Wörter
- `freya_visit3` — 41-freya-evenings.js:451 · ~828 Wörter
- `freya_again` — 41-freya-evenings.js:797 · ~1214 Wörter
- `freya_night_again` — 41-freya-evenings.js:947 · ~535 Wörter

**Auslöser:**
- Platz `commons_beach` (freya) → `freya_evening`

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ff_door_fail` ← `ff_late` (Tag 12)
- `ff_mended` ← `ff_porch_cold` (Tag 12) [Option „"I'm sorry. No excuses. It was wrong."“]; `ff_porch_cold` (Tag 12) [Option „"I'm sorry. No excuses this time."“]
- `freya_invited` ← `bf_dance` (Tag 5) [Option „"Yes. After the embers."“]; `bf_dance` (Tag 5) [Option „"Not tonight. But I'm glad you asked."“]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_said_wicked` ← `row_b2` (Tag 1); `meet_freya` (Tag 1)
- `freya_stepped_back` ← `freya_step_back` (Tag 3–5)
- `freya_v2` ← `bf_dance` (Tag 5) [Option „"Not tonight. But I'm glad you asked."“]; `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `met_freya` ← `row_b2` (Tag 1) [wenn !b2_knew_freya && !supper_done]; `row_b2` (Tag 1); `placement_r2` (Tag 1); `supper_call` (Tag 1); +6
- $ff_cold_day ← (Motor/Hülle oder nie gesetzt)
- $freya_day ← (Motor/Hülle oder nie gesetzt)
- Szene `ferry_freya` gesehen ← (Motor/Hülle oder nie gesetzt)
- `freya_slept` ← `freya_night` (Tag 4) [Option „"Yes."“]
- `freya_declined` ← `bf_dance` (Tag 5) [Option „"I don't think I want that. But I liked the dance."“]
- `freya_not_yet` ← `freya_night` (Tag 4) [Option „"…Actually — not tonight. Sorry."“]; `bf_dance` (Tag 5) [Option „"Not tonight. But I'm glad you asked."“]
- $freya_cap ← (Motor/Hülle oder nie gesetzt)
- $freya_reask_last ← (Motor/Hülle oder nie gesetzt)
- $freya_visits ← (Motor/Hülle oder nie gesetzt)
- `freya_nathan_done` ← `freya_night` (Tag 4)
- `freya_nathan_secret` ← `freya_night` (Tag 4) [Option „"That's the right order. Thanks, Nathan."“]; `freya_night` (Tag 4) [Option „"You'll last until lunch."“]
- `freya_open_secret` ← `freya_open` (Tag 4)

**Entscheidungen des Spielers:**
- `freya_visit1` Auswahl
  - „"I'm not going to go red."“
  - „"Forty moths? Turn it off. I can go red in the dark."“ → Affection hedda +1 (Sided with the moths); +freya_lamp_off
  - „"Do I get a vote, or am I the lamp in this argument?"“
- `freya_visit1` Auswahl
  - „Take the glass.“ → Notiz freya: „Drinks something clear from home that smells of aniseed: "liquorice and bad decisions", s…“; Rowan erfährt freya_x_aniseed_spirit („She drinks a clear aniseed spirit from home that tastes, she says, of licorice and bad de…“)
  - „"Water for me, if there's any going."“ → Notiz freya: „Likes it when somebody knows his own glass and asks for water.“; Rowan erfährt freya_like_2 („People who can keep up, and people who say when they cannot“); +freya_water
- `freya_visit1` Auswahl
  - „"…Which one?"“ → Affection freya +1 (Played along)
  - „"Do you say that to everyone who sits on your step?"“ → Notiz freya: „Says she likes people out loud when it is true, because it saves everybody weeks.“
  - „"Honestly? I've no idea how to do this part."“ → Affection freya +2 (Said he didn't know how)
- `freya_visit2` Auswahl [Option „"Being stared at is the one thing I'm bad at. You've seen my hands."“]
  - „"…One round. Go easy."“
  - „"Let's just look at the sea."“ → Affection freya +1 (Said what he could bear); +freya_sea
- `freya_visit2` Auswahl
  - „"Deal."“
  - „"Being stared at is the one thing I'm bad at. You've seen my hands."“ → freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
  - „"What do I get if I win?"“ → Notiz freya: „Says she has never lost the staring game: she stared down her whole family, one dark wint…“
- `freya_visit2` Auswahl
  - „"Yes."“ → +freya_kissed
  - „"I'd like to. Can we go slower than that?"“ → Notiz freya: „Comes from a place where the sun takes three months to come up.“; Rowan erfährt freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“); Affection freya +1 (Asked for slower, plainly); +freya_slow
  - „"No. I don't think I want that."“ → Notiz freya: „Takes a no said out loud at once, and thinks better of you for it.“; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Said no straight out); +freya_no_kiss
- `freya_blink` Auswahl
  - „Hold her gaze. Breathe the way you do before a ranked final.“ → Affection freya +1 (Out-stared her); +freya_blink_rowan
  - „Look away, at the sea.“ → Notiz freya: „Has a cousin who once lasted four seconds at the staring game while pretending to be a be…“; Rowan erfährt freya_x_bear_cousin („She has a cousin who lasted four seconds at the staring game while pretending to be a bea…“); +freya_blink_freya
  - „"Hedda's watching us from the window."“ → +freya_blink_rowan
- `freya_blink` Auswahl [wenn freya_blink_rowan]
  - „"Tell me one true thing nobody else here knows."“ → Notiz freya: „Has never read the end of the book she keeps on her face, although she knows who did it.“; Rowan erfährt freya_x_unread_ending („She has never read the end of the book she keeps over her face, though she knows who did …“)
  - „"Sing something. From home."“ → Notiz freya: „Sings loudly and without any shyness, including a very long song from home about a fisher…“; Rowan erfährt freya_x_sings_loud („She sings loudly and without shyness, including a very long song from home about a fisher…“)
- `freya_blink` Auswahl [wenn freya_blink_freya]
  - „"You sit in a silence like it's a chair."“ → Notiz freya: „Was caught off guard, for once, when he said she sits in silence as if it were a chair.“; Affection freya +1 (Saw something true)
  - „"Your face. You started it."“ → Notiz freya: „Respects a shallow answer, because it is honest.“
- `freya_visit3` Auswahl
  - „"Yes. I'd like that."“
  - „"I want to. I'm also completely terrified."“ → Affection freya +1 (Told her he was scared)
  - „"Not tonight. But I'd like to keep sitting on this step."“ → Notiz freya: „Says her offer keeps: "It is not milk."“; Affection freya +1 (Said not tonight, kindly); +freya_not_yet; Notiz freya: „Skis, and does impressions of the worst ski instructor she ever had.“; Rowan erfährt freya_x_skis („She skis, and does impress…
  - „"I don't think I want that. But I like this. The step. The talking."“ → Notiz freya: „Takes a plain no as a compliment.“; Rowan erfährt freya_like_1 („Plain speaking about wanting“); Affection freya +2 (Gave her a real answer); +freya_declined; Notiz freya: „Skis, and does impressions of the worst ski instructor she ever had.“; R…
- `freya_visit3` Auswahl
  - „"Thank you. That actually helps."“
  - „"And if I changed my mind?"“ → Notiz freya: „If he ever changes his mind, he has to say so; she does not wait by doors.“; +freya_door_open
- `freya_again` Auswahl [wenn { if (FHOLD(s)) return false; if (freya_slept || freya_friends || FVIS(s) - FRLAST(s…]
  - „"Not any more. Yes."“ → +freya_reask_yes
  - „"Still no. But I like the way you ask."“ → Notiz freya: „Asks now and then whether his answer has changed, and drops it at once if it has not.“; $freya_reask_no += 1
- `freya_again` Auswahl
  - „Sit, and stay a while.“
  - „"Is that standing offer still standing?"“ (nur wenn freya_slept && !FHOLD(s))
  - „"That offer of yours. Does it keep?"“ (nur wenn !FHOLD(s) && !freya_slept && !freya_reoffered && FRLAST(s) !== FVIS(s) && !!(freya_not_yet || freya_declined)) → +freya_reoffered; +freya_ask_now
  - „"I said I might change my mind. I have."“ (nur wenn !FHOLD(s) && !freya_slept && !freya_reoffered && freya_door_open && !freya_not_yet && !freya_declined) → +freya_reoffered; +freya_ask_now
  - „"Ease off a little tonight? You're winning by a mile."“ (nur wenn FTIER(s) >= 2) → Notiz freya: „Eases off at once if he asks, without sulking, and waits for him to say when.“; $freya_cap = 1; +freya_eased
  - „"You've been very well-behaved lately. You don't have to be."“ (nur wenn $freya_cap > 0) → $freya_cap = 0
  - „"Just passing. Goodnight, Freya."“
- `freya_again` Auswahl [wenn freya_ask_now]
  - „"Tonight."“ → −freya_ask_now
  - „"Not tonight. I just wanted to know where we stood."“
- `freya_night_again` Auswahl
  - „"Yes."“ → +freya_tonight; $freya_nights += 1
  - „"Actually — just the step tonight."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt freya_x_book_on_face („She lies on the porch bench with a paperback over her face, sometimes even after dark, in…“) (`freya_evening`)
- Rowan erfährt freya_x_after_ten („After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'.“) — wenn freya_said_wicked (`freya_evening`)
- Rowan erfährt freya_x_dorm („She lives in Bungalow 2 in the Commons, with Hedda and Trixie.“), freya_x_after_ten („After ten in the evening she turns openly, cheerfully flirtatious: 'wicked by ten'.“) (`freya_visit1`)
- Notiz hedda: „Has counted the moths the porch lamp of bungalow 2 kills: forty a night.“ (`freya_visit1`)
- Rowan erfährt hedda_x_lamp_moths („She has counted the moths the Bungalow 2 porch lamp kills, forty a night, and wants it of…“) (`freya_visit1`)
- hedda, trixie bezeugen freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of…“) (`freya_visit1`)
- Rowan erfährt hedda_5 („She counts the birds on the island every morning and keeps the figures in a notebook.“) (`freya_visit1`)
- Notiz hedda: „Tells Freya to drink a glass of water for every glass from the bottle.“ (`freya_visit1`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) (`freya_visit1`)
- Notiz hedda: „Counts the gulls every morning at half past five.“ (`freya_visit1`)
- Rowan erfährt hedda_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Trixie.“) (`freya_visit1`)
- Rowan erfährt freya_x_watched_path („She watched the path all evening waiting for Rowan, and claims she was watching the sea.“) (`freya_visit1`)
- Notiz freya: „Trixie says she watched the path all evening for him; Freya says she was watching the sea.“ (`freya_visit1`)
- Notiz trixie: „Has nailed up a bee hotel under the eaves of bungalow 2 and says goodnight to it.“ (`freya_visit1`)
- Rowan erfährt trixie_2 („There is a bee hotel under the eaves of her bungalow, and she says good morning to it.“), trixie_x_dorm („She lives in Bungalow 2 in the Commons, with Freya and Hedda.“) (`freya_visit1`)
- Notiz freya: „Keeps the splintery end of her step for people she dislikes.“ (`freya_visit1`)
- Rowan erfährt freya_x_splinter_seat („She keeps the splintery end of her step for people she dislikes.“) (`freya_visit1`)
- Notiz freya: „Proposes toasts to absurd things; one night, to Hedda's moths.“ (`freya_visit1`)
- Rowan erfährt freya_habit („proposing a toast to something absurd“) (`freya_visit1`)
- Notiz freya: „After ten she tells you what she thinks of you, and then what she would like to do about …“ (`freya_visit1`)
- Rowan erfährt freya_4 („She says what she likes about a person to their face, and what she would like to do about…“) (`freya_visit1`)
- freya erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`freya_visit1`)
- Notiz freya: „Flirts because it is fun and means every word, but nothing she has not said.“ (`freya_visit1`)
- Rowan erfährt freya_x_flirts_for_fun („She flirts because it is fun and means every word, but nothing she has not said.“) (`freya_visit1`)
- +freya_v1 (`freya_visit1`)
- $freya_visits += 1 (`freya_visit1`)
- Notiz freya: „In the evenings she sits on the step of bungalow 2 with a bottle from home and flirts as …“ (`freya_visit1`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) (`freya_visit2`)
- Notiz trixie: „Asks blunt, kind questions, like whether you are nervous or just walking.“ (`freya_visit2`)
- Rowan erfährt trixie_8 („She asks blunt, kind questions about how people are feeling, and waits for the answer.“) (`freya_visit2`)
- Notiz freya: „Makes bets with herself, and pays them off in drink.“ (`freya_visit2`)
- Rowan erfährt freya_x_bets_herself („She makes bets with herself and pays them off in drink.“) (`freya_visit2`)
- hedda erfährt von Rowan freya_x_flirting_rowan („She flirts openly with Rowan on her step in the evenings, in front of anyone.“) (`freya_visit2`)
- Rowan erfährt freya_x_staring_game („She plays a staring game from the long winters at home: whoever looks away first pays a f…“), freya_x_dark_winters („She comes from somewhere far north, where the winter dark lasts for months.“) (`freya_visit2`)
- Notiz freya: „Asks before she kisses anybody, and means it when she says no is fine.“ (`freya_visit2`)
- Rowan erfährt freya_x_asks_first („She asks before she kisses anyone, wants a yes out loud at the door, and takes any no at …“) (`freya_visit2`)
- +freya_v2 (`freya_visit2`)
- $freya_visits += 1 (`freya_visit2`)
- Notiz freya: „Knows a staring game from the dark winters at home: whoever looks away first pays a forfe…“ (`freya_visit2`)
- +freya_invited (`freya_visit3`)
- $freya_visits += 1 (`freya_visit3`)
- Notiz trixie: „Holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“ (`freya_visit3`)
- Rowan erfährt trixie_x_moth_nights („She holds moth nights: a sheet, a lamp behind it, and a census of whatever comes.“) (`freya_visit3`)
- Notiz hedda: „Goes along on Trixie's moth nights to make sure nobody treads on the moths.“ (`freya_visit3`)
- Rowan erfährt hedda_x_moth_guard („She goes along on Trixie's moth nights to make sure nobody treads on the moths.“) (`freya_visit3`)
- Notiz hedda: „Keeps count of how many glasses Freya has had.“ (`freya_visit3`)
- Rowan erfährt hedda_x_minds_freya („She counts Freya's glasses and makes her drink a glass of water for each one.“) (`freya_visit3`)
- Notiz trixie: „Leaves a glass of water by Freya's bunk.“ (`freya_visit3`)
- Rowan erfährt trixie_x_minds_freya („She leaves a glass of water by Freya's bunk.“) (`freya_visit3`)
- Notiz freya: „Asked him to stay after one glass, on purpose, so that it was her asking and not the bott…“ (`freya_visit3`)
- Notiz freya: „Says plainly she does not want a love story: a good night and coffee in the morning is th…“ (`freya_visit3`)
- Rowan erfährt freya_x_no_love_story („She says plainly she does not want a love story: a good night and coffee in the morning i…“) (`freya_visit3`)
- Rowan erfährt trixie_1 („She talks to insects, by name, and expects to be answered.“) (`freya_visit3`)
- Notiz freya: „Promised never to ask him for more than friendship again after he said no to a kiss.“ (`freya_visit3`)
- Notiz freya: „Her deck, as far as he can follow, is a snowball fight with excellent paperwork, and she …“ (`freya_visit3`)
- Rowan erfährt freya_deck („Plays Glacier (Mischief Militia: freeze).“) (`freya_visit3`)
- Affection freya +1 (Kept coming anyway) (`freya_visit3`)
- +freya_friends (`freya_visit3`)
- $freya_visits += 1 (`freya_again`)
- Notiz hedda: „Paints protest banners and dries them on the porch rail of bungalow 2.“ — wenn FVIS(s) % 3 === n (`freya_again`)
- … und 35 weitere

**Figuren (Anzahl Redezeilen):** freya (116), hedda (13), trixie (10), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- weiß `hedda_5` („She counts the birds on the island every morning and keeps the figure…“) → Freetime hedda
- `freya_water` → `tod_night` (Tag 3)
- `freya_v1` → `bf_freya_door` (Tag 5)
- $freya_visits → `freya_night` (Tag 4), `tod_night` (Tag 3)
- `freya_kissed` → `tod_night` (Tag 3), `ff_pit` (Tag 12), `ff_arrive` (Tag 12), `ff_late` (Tag 12), Logik in 42-truth-or-dare.js, Logik in 55-first-friday.js
- `freya_no_kiss` → `bf_dance` (Tag 5)
- `freya_v2` → `bf_freya_door` (Tag 5)
- `freya_invited` → `bf_freya_door` (Tag 5)
- `freya_not_yet` → Logik in 41-freya-evenings.js
- `freya_declined` → `tod_night` (Tag 3), `bf_dance` (Tag 5), `ff_pit` (Tag 12), `ff_arrive` (Tag 12), `ff_late` (Tag 12), Logik in 41-freya-evenings.js, +2
- `freya_friends` → `tod_night` (Tag 3), `bf_dance` (Tag 5), `ff_pit` (Tag 12), `ff_arrive` (Tag 12), `ff_late` (Tag 12), Logik in 41-freya-evenings.js, +2
- weiß `hedda_4` („She starts a new petition roughly every week and actually collects th…“) → Freetime teobalt
- `freya_reask_final` → Logik in 41-freya-evenings.js
- $freya_nights → Freetime freya
<!-- GEN:END -->
