---
id: meet_noor
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_noor, deck_noor, post_noor, chat_noor, isle_noor, chal_noor]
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

**Code-Szenen** (6, zusammen ~3422 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_noor` — 34-lounge-b.js:468 · ~1050 Wörter
- `deck_noor` — 34-lounge-b.js:810 · ~237 Wörter
- `post_noor` — 34-lounge-b.js:845 · ~255 Wörter
- `chat_noor` — 34-lounge-b.js:625 · ~1123 Wörter
- `isle_noor` — 34-lounge-b.js:1980 · ~595 Wörter
- `chal_noor` — 46-isle-challenge.js:458 · ~162 Wörter

**Auslöser:**
- Platz `ferry_lounge` (noor) → `ferry_noor`
- aufgerufen von `talkw_noor_post_placement` in Freetime noor
- aufgerufen von `talkw_noor_evening1` in Freetime noor
- aufgerufen von `talkw_noor_day2` in Freetime noor
- aufgerufen von `talkw_noor_day2@rare_lobby` in Freetime noor
- aufgerufen von `talkw_noor_classes` in Freetime noor
- aufgerufen von `talkw_noor_club_fair` in Freetime noor
- aufgerufen von `talkw_noor_bonfire` in Freetime noor
- aufgerufen von `talkw_noor_town` in Freetime noor
- aufgerufen von `talkw_noor_beach` in Freetime noor
- aufgerufen von `talkw_noor_week2` in Freetime noor
- aufgerufen von `talkw_eve_noor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_noor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_noor_day2` in Freetime eve
- aufgerufen von `talkw_eve_noor_classes` in Freetime eve
- aufgerufen von `talkw_eve_noor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_noor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_noor_town` in Freetime eve
- aufgerufen von `talkw_eve_noor_beach` in Freetime eve
- aufgerufen von `talkw_eve_noor_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1)
- `follow_nathan` ← `ferry_prologue` (Tag 1)
- `met_noor` ← `placement_r2` (Tag 1); `ferry_arrival` (Tag 1); `pl_r1_watch` (Tag 1) [wenn NEXT(pid)(s) && !s.flags[NK(pid)(s)]]; `umb_field` (Tag 13) [Option „Sit with Pippa and Noor on the wall.“]; +3
- `rowan_singled_out` ← `lounge_first` (Tag 1)
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1); `lounge_first` (Tag 1)
- `table_resolved` ← `table_rowan_vs_inya` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Sieg]; `table_challenge_gideon` (Tag 1) [Niederlage]; `table_inya_vs_gideon` (Tag 1); +2
- `ferry_table_settled` ← `table_settle` (Tag 1)

**Entscheidungen des Spielers:**
- `ferry_noor` Auswahl
  - „"Sorry, I'm in your light. I'm Rowan. I wondered what could be better than that view."“
  - „"Is that the rulebook for the whole Academy? I'm Rowan. All I got was a packing list."“ → Rowan erfährt noor_x_charter_early („She wrote to the registrar in March for her own copy of the Charter.“)
  - „"You're the only person in this room who isn't watching the table. I'm Rowan."“ (nur wenn !table_resolved)
- `ferry_noor` Auswahl
  - „"Three times. Is it that hard, or that good?"“
  - „"Conflicts. You could have carried that over to the table an hour ago."“ (nur wenn !table_resolved) → Rowan erfährt noor_x_rules_when_asked („She gives rulings only when someone asks her for one.“)
  - „"I haven't read a line of it. I should probably say so now."“ → Rowan erfährt noor_like_6 („People who admit a mistake plainly“); Affection noor +2 (Admitted it plainly)
- `ferry_noor` Auswahl
  - „"No. I found out on the stairs, along with everyone else."“ → Rowan erfährt noor_x_rules_when_asked („She gives rulings only when someone asks her for one.“); Affection noor +1 (Answered straight)
  - „"Would it matter? The whole room heard him say it."“ → Rowan erfährt noor_x_rules_when_asked („She gives rulings only when someone asks her for one.“)
  - „"I'd rather not talk about the table at all, if that's allowed."“ → Affection noor +1 (Said what he wanted)
- `ferry_noor` Auswahl [Option „"What does 'winner stays' on that plate actually mean? Does he get to choose who …]
  - „"Would you say that to his face?"“
  - „"So anyone could simply set up a second table."“
- `ferry_noor` Auswahl
  - „"What does 'winner stays' on that plate actually mean? Does he get to choose who sits down?"“ (nur wenn !noor_ruled && !table_resolved) → Rowan erfährt noor_habit („'To be precise —' before a correction“); +noor_ruled; Affection noor +2 (Asked for a ruling); Notiz noor: „Her ruling: 'winner stays' says who keeps the seat, nothing more. A second table is not f…“
  - „"Help me build that second table, if you're willing."“ (nur wenn noor_ruled && !table_resolved)
  - „"Would you like a game? No stake."“ (nur wenn !flag_noor_played) → Rowan erfährt noor_5 („Her deck counts down to a fixed turn, and she always tells her opponent the number.“); +flag_noor_played
  - „"May I ask you something that isn't in the book?"“ (nur wenn !chat_noor_done)
  - „Leave her to the book.“
- `deck_noor` Auswahl
  - „"You could tell them the wrong turn, just once. Keep them guessing."“
  - „"Why tell them at all? You'd win more if you didn't."“ → Rowan erfährt noor_x_fair_notice („She believes nobody should lose to a thing they were not told about.“); Affection noor +2 (Knew her deck)
  - „"Has anybody ever stopped it, knowing?"“ → Affection noor +2 (Knew her deck)
- `post_noor` Auswahl
  - „"You told me the turn. It's hard to misread a deck that announces itself."“
  - „"My hands were shaking the whole way through. I don't know if you saw."“ → noor erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- `post_noor` Auswahl
  - „"That's the best advertisement for a deck I've ever heard."“
  - „"Then why give it?"“ → Rowan erfährt noor_x_fair_notice („She believes nobody should lose to a thing they were not told about.“)
- `chat_noor` Auswahl [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !chat_noor_1]
  - „"Where are you from originally, if you don't mind me asking? Your English is so precise."“
  - „"I've never met anybody who wanted that."“
  - „"What can a head judge do that the book can't?"“ → Rowan erfährt noor_x_judge_view („She believes a judge must say what a ruling meant, so that both players can live with it.“)
  - „"Doesn't everyone end up hating the judge?"“ → Rowan erfährt noor_like_2 („Being called to a table as 'Judge' and seeing both players sit back“)
- `chat_noor` Auswahl [Option „"That brooch is a judge's gavel. So it's the judging track?"“ › wenn !chat_noor_1]
  - „"I want to find out whether I can do it with people watching."“ → noor erfährt von Rowan rowan_want („To find out whether he is as good with real cards and real eyes on him as he is behind a …“); Affection noor +2 (Gave the exact answer)
  - „"Not really. It's only casual for me — I just like playing."“ → Rowan erfährt noor_dislike_1 („Cheating, angle-shooting, 'it's only casual'“); Affection noor -1 (Called it only casual)
  - „"Yes."“ → Affection noor +1 (Said it plainly)
- `chat_noor` Auswahl [Option „"There must be forty pencil tabs in that book. What earns a tab?"“ › wenn !chat_n…]
  - „"You'd make a brilliant lawyer, you know. Have you thought about that instead?"“
  - „"Would you? Give it?"“ → Affection noor +2 (Asked the hard half)
  - „"Or you let her play. Who'd ever know?"“ → Rowan erfährt noor_like_9 („Rule-breakers who are honest about it (she will not admit this)“); Affection noor +1 (Honest about it)
  - „"Thirty-one unjust rules sounds like a bad rulebook."“
- `chat_noor` Auswahl [Option „"You read that book as if you already know it. When did you learn it?"“ › wenn !c…]
  - „"Which of the three was hardest?"“ → Affection noor +1 (Made her joke)
  - „"Say something in one of the others! What does 'judge' sound like?"“
  - „"Is that why you finish every sentence?"“ → Rowan erfährt noor_x_full_stops („She finishes every sentence on purpose; corrected in three languages, she learned to arri…“); Affection noor +2 (Heard how she speaks)
  - „"That sounds lonely, at eleven."“ → Affection noor +2 (Saw past the order)
- `chat_noor` Auswahl [Option „"Every bench in here is three deep in bags. Why is there half a meter free on eit…]
  - „"Don't take it personally. Nobody ever likes the referee."“ → Rowan erfährt noor_dislike_7 („Contempt for judges“); Affection noor -1 (Said nobody likes the referee)
  - „Sit down in the half-meter.“ → Rowan erfährt noor_x_roommate_sunny („Her roommate is Sunniva Aldane.“); Affection noor +3 (Sat in the half-meter)
  - „"They'll get over it. You were right about the stairs."“ → Affection noor +1 (Took her side)
  - „"You could try not quoting the notice."“
- `chat_noor` Auswahl
  - „"That brooch is a judge's gavel. So it's the judging track?"“ (nur wenn !chat_noor_1) → Rowan erfährt noor_x_judging_track („She is on the Auxiliary track for judging and refereeing.“), noor_x_mother_doubts („Her mother asked why she would cross the sea to a card school and not play.“); Rowan erfährt noor_2 („She plays a great deal — 'one cannot…
  - „"There must be forty pencil tabs in that book. What earns a tab?"“ (nur wenn !chat_noor_2) → Rowan erfährt noor_8 („She keeps a list of rulings she believes are unjust though correct, and intends to change…“); +chat_noor_2; Notiz noor: „Her thirty-one pencil tabs mark rulings she thinks correct but unjust. She means to get t…“
  - „"You read that book as if you already know it. When did you learn it?"“ (nur wenn !chat_noor_3) → Rowan erfährt noor_6 („She came from an old sea city in the south by way of a great gray northern port, and lear…“); Rowan erfährt noor_x_grandmother_promise („Her grandmother taught her that a promise is only as good as the person who can say what …“); +chat…
  - „"Every bench in here is three deep in bags. Why is there half a meter free on either side of you?"“ (nur wenn !chat_noor_x && (s.day===1 && s.minutes<645)) → Rowan erfährt noor_x_quotes_notices („On the ferry she quoted the gangway notice at two boys and became "the girl who quotes no…“); +chat_noor_x; Notiz noor: „Quoted the gangway notice at two boys with bags on the stairs. Has had a clear half-meter…“
  - „"Would you tell me what you play, Noor?"“ (nur wenn !deck_known_noor)
  - „"I'll leave you to article seven."“
- `isle_noor` Auswahl
  - „"So the Chancellor got her own Charter wrong?"“ → Affection noor +1 (Followed the argument)
  - „"Did you hear about the boy who cried in Dome one? Everybody's talking about it."“ → Rowan erfährt noor_dislike_6 („Gossip“)
  - „"What are the two exceptions?"“ → Affection noor +2 (Agreed to check her); +noor_article_seven_homework
  - „"Will you tell her?"“
- `isle_noor` Auswahl
  - „"May I ask you something that isn't in the book?"“ (nur wenn !(chat_noor_1 && chat_noor_2 && chat_noor_3))
  - „Challenge Noor to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the shade.“
- `isle_noor` Auswahl [wenn (!(chat_noor_1 && chat_noor_2 && chat_noor_3)) || CHAL_OPEN("noor")(s)]
  - „Sit down and ask her something.“ (nur wenn !(chat_noor_1 && chat_noor_2 && chat_noor_3))
  - „Challenge Noor to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to it.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt noor_x_gavel_brooch („She pins her hijab with a tiny gold gavel brooch.“) (`ferry_noor`)
- Rowan erfährt noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, several times over.“) (`ferry_noor`)
- Rowan erfährt noor_x_dorm („She lives in Rare Hall.“) (`ferry_noor`)
- lernt noor kennen (Noor Al-Sayed) (`ferry_noor`)
- nathan bezeugen noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, se…“) — wenn follow_nathan (`ferry_noor`)
- baylee bezeugen noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, se…“) — wenn follow_nathan && follow_baylee (`ferry_noor`)
- $ferry_talked += 1 (`ferry_noor`)
- Notiz noor: „Reads the Academy Charter for pleasure. On article seven, the one about conflicts, for th…“ (`ferry_noor`)
- noor erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn ship_knows_wildcard (`ferry_noor`)
- Rowan erfährt noor_5 („Her deck counts down to a fixed turn, and she always tells her opponent the number.“) (`deck_noor`)
- kennt Deck von noor (`deck_noor`)
- kennt Deck von noor (`post_noor`)
- Affection noor +1 (Talked it through) (`post_noor`)
- +chat_noor_done (`chat_noor`)
- Rowan erfährt noor_x_gavel_brooch („She pins her hijab with a tiny gold gavel brooch.“) (`isle_noor`)
- noor erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`isle_noor`)
- Rowan erfährt noor_x_reads_charter („She reads the Academy Charter for pleasure, one article at a time, several times over.“), noor_x_charter_early („She wrote to the registrar in March for her own copy of the Charter.“), noor_x_dorm („She lives in Rare Hall.“) (`isle_noor`)
- lernt noor kennen (Noor Al-Sayed) (`isle_noor`)
- Notiz noor: „Reads the Academy Charter for pleasure. Wrote to the registrar for her copy months before…“ (`isle_noor`)
- sunny erfährt von Rowan rowan_x_built_table („He built a makeshift second table in the ferry lounge so that Gideon would finally play I…“) — wenn ferry_table_settled (`isle_noor`)
- Rowan erfährt noor_x_article7_exceptions („She noticed that the Chancellor's "no exceptions" is contradicted by article seven, which…“) (`isle_noor`)
- Rowan erfährt noor_x_dorm („She lives in Rare Hall.“) (`isle_noor`)
- Rowan erfährt noor_x_likes_roommate („She gets on absurdly well with her roommate, who unpacks by throwing.“) (`isle_noor`)
- +isle_noor_done (`isle_noor`)
- Notiz noor: „Noticed that the Chancellor's "no exceptions" is contradicted by article seven, which has…“ (`isle_noor`)
- Rowan erfährt noor_5 („Her deck counts down to a fixed turn, and she always tells her opponent the number.“) (`chal_noor`)
- Affection noor +2 (Listened to her) — Sieg (`chal_noor`)
- Notiz noor: „Lost a game to you on the island, before the placements.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_noor`)
- Affection noor +2 (Played straight) — Niederlage (`chal_noor`)
- Notiz noor: „Beat you in a game on the island, before the placements.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_noor`)
- +chal_noor_done (`chal_noor`)
- +chal_noor_no (`chal_noor`)

**Figuren (Anzahl Redezeilen):** noor (124), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1), `ferry_arrival` (Tag 1)
- `noor_ruled` → `meet_gideon` (Tag 1), `table_settle` (Tag 1)
- `flag_noor_played` → Freetime noor
- weiß `noor_2` („She plays a great deal — 'one cannot judge a game one has never prope…“) → Freetime noor
- `noor_article_seven_homework` → Freetime noor
- weiß `noor_x_likes_roommate` („She gets on absurdly well with her roommate, who unpacks by throwing.“) → Freetime noor
<!-- GEN:END -->
