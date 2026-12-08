---
id: meet_nathan
title: TODO
day: 1
time: "08:00"
block: 
strand: character
duty: optional
covers: [ferry_nathan, bungalow_nathan, shop_nathan, chat_nathan, chal_nathan]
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

**Code-Szenen** (5, zusammen ~2675 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_nathan` — 31-deck-a.js:8 · ~963 Wörter
- `bungalow_nathan` — 46-isle-challenge.js:746 · ~123 Wörter
- `shop_nathan` — 31-deck-a.js:313 · ~313 Wörter
- `chat_nathan` — 31-deck-a.js:156 · ~1093 Wörter
- `chal_nathan` — 46-isle-challenge.js:818 · ~183 Wörter

**Auslöser:**
- Platz `ferry_deck` (nathan) → `ferry_nathan`
- aufgerufen von `talkw_nathan_post_placement` in Freetime nathan
- aufgerufen von `talkw_nathan_evening1` in Freetime nathan
- aufgerufen von `talkw_nathan_day2` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_room` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@cafeteria` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@gym` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_beach` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@commons_kitchen` in Freetime nathan
- aufgerufen von `talkw_nathan_day2@bonfire_pit` in Freetime nathan
- aufgerufen von `talkw_nathan_classes` in Freetime nathan
- aufgerufen von `talkw_nathan_club_fair` in Freetime nathan
- aufgerufen von `talkw_nathan_bonfire` in Freetime nathan
- aufgerufen von `talkw_nathan_town` in Freetime nathan
- aufgerufen von `talkw_nathan_beach` in Freetime nathan
- aufgerufen von `talkw_nathan_week2` in Freetime nathan
- aufgerufen von `talkw_nathan_tod` in Freetime nathan
- aufgerufen von `talkw_eve_nathan_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_nathan_evening1` in Freetime eve
- aufgerufen von `talkw_eve_nathan_day2` in Freetime eve
- aufgerufen von `talkw_eve_nathan_classes` in Freetime eve
- aufgerufen von `talkw_eve_nathan_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_nathan_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_nathan_town` in Freetime eve
- aufgerufen von `talkw_eve_nathan_beach` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `nathan_lounge_learned` ← `lounge_first` (Tag 1)
- `nathan_read_list` ← `ferry_prologue` (Tag 1)
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1); `ship_figures_it_out` (Tag 1); `lounge_first` (Tag 1)
- $ferry_talked ← `meet_ed` (Tag 1); `meet_mikoto` (Tag 1); `meet_gideon` (Tag 1); `meet_inya` (Tag 1); +35

**Entscheidungen des Spielers:**
- `ferry_nathan` Auswahl
  - „"Nathan. What do you think the R stands for?"“ → nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); +told_wildcard; +nathan_inked; Affection nathan +2 (Let him work it out)
  - „"That's me, Nathan. Vance, R. Please don't announce it yet."“ → nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); +told_wildcard; +nathan_inked; Affection nathan +1 (Told him first)
  - „"Who's your money on?"“ → Rowan erfährt nathan_x_bet_no_wildcard („He bet four Smug Coins in the lounge pool that the Wildcard was not on the boat at all.“); +nathan_bet_test
- `ferry_nathan` Auswahl
  - „"What did the eleven say?"“ → victoria erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“); magnus erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh ho…
  - „"It's all right. Just let me say the next bit myself."“ → Affection nathan +2 (Fair deal)
  - „"Eleven is a lot of people, Nathan."“ → Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“); nathan erfährt von Rowan rowan_x_no_fanfare („He would rather his news were not shouted from the rooftops; as Nathan puts it, he is not…“); …
- `ferry_nathan` Auswahl
  - „"That part's yours. Use it."“ → Affection nathan +2 (Let him have that part)
  - „"How did it get out? Do you know?"“ → nathan erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“); Affection nathan +1 (Asked him straight)
  - „"I'd have liked a bit longer before everybody knew."“ → nathan erfährt von Rowan rowan_x_no_fanfare („He would rather his news were not shouted from the rooftops; as Nathan puts it, he is not…“); Rowan erfährt nathan_5 („He is loyal in a blunt way: he will insult you to your face and flatten anyone who does i…“); …
- `ferry_nathan` Auswahl
  - „"Stand still a minute, Nathan. I've got questions for a change."“ (nur wenn !chat_nathan_done)
  - „"Nothing, for the moment. Carry on, Nathan."“
- `bungalow_nathan` Auswahl
  - „"Can I ask you something, Nathan?"“ (nur wenn !chat_nathan_done)
  - „"Talk me through your deck, if you've got a minute."“ (nur wenn !shop_nathan_done)
  - „"How are you finding it so far?"“ (nur wenn !nathan_room_feel) → Rowan erfährt nathan_3 („He is one of four brothers from Brinehaven, a harbor town, and grew up shouting to be hea…“); +nathan_room_feel
  - „Challenge Nathan to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"Carry on. I'll leave you to the base."“
- `shop_nathan` Auswahl
  - „"Everybody knows it. Half the people I've played started out on it."“
  - „"I've played against it. Online, a lot."“ → nathan, baylee bezeugen rowan_x_plays_online („He knows most decks from playing against them online, never from acro…“); Affection nathan +2 (Took his deck seriously)
  - „"I read decklists the way other people count sheep."“ → nathan, baylee bezeugen rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point und…“); Affection nathan +2 (Took his deck seriously)
- `chat_nathan` Auswahl [Option „"Baylee says you've been like this since the harbor. What were you like before th…]
  - „"That explains the volume."“ → nathan, baylee bezeugen rowan_x_only_child („He has no brothers or sisters: it is just him and an aunt.“)
  - „"Third of four. Where does that put you at the table?"“ → Affection nathan +1 (Got the chair)
- `chat_nathan` Auswahl [Option „"And what did four boys and one bathroom say when you got in here?"“ › wenn chat_…]
  - „"Which word?"“ → Affection nathan +2 (Asked him seriously)
  - „"You'd said hello to me before I was properly awake. There's a word for that."“ → Haltung nathan→baylee +1 (Baylee called him friendly, not annoying); Affection nathan +3 (Gave him a better word)
  - „"You'll be fine. Everybody finds something."“
- `chat_nathan` Auswahl [Option „"Does it ever go wrong? Saying everything out loud, at that volume?"“ › wenn !cha…]
  - „"Oh no. I bet your family never let you forget it."“
  - „"What did Marcy do?"“
  - „"And you still do it."“ → Affection nathan +1 (Saw the point of it)
- `chat_nathan` Auswahl [Option „"That notebook. Evidence of what?"“ › wenn !chat_nathan_3]
  - „"The majors don't have to be the same size, Nathan."“ → Affection nathan +2 (Argued with the evidence)
  - „"Maybe keep that one in your pocket for a bit. Till people get to know you."“ → Affection nathan -1 (Told him to keep it hidden)
  - „"Go on, then. What's the fourth major?"“ → Affection nathan +2 (Listened to the evidence)
- `chat_nathan` Auswahl
  - „"Baylee says you've been like this since the harbor. What were you like before the harbor?"“ (nur wenn !chat_nathan_1) → Rowan erfährt nathan_3 („He is one of four brothers from Brinehaven, a harbor town, and grew up shouting to be hea…“); Rowan erfährt nathan_x_brothers („His brothers are Dom, the oldest, then Nicky, and Paulie, the baby, who is eleven; Nathan…“); +chat_nathan…
  - „"And what did four boys and one bathroom say when you got in here?"“ (nur wenn chat_nathan_1&&!chat_nathan_2) → Rowan erfährt nathan_x_mom_cries („His mom cried when he got in, but she cries at soup commercials too; his brothers asked '…“); Rowan erfährt nathan_x_shut_up („At home he is 'Nathan, SHUT UP'; he came to the island to become a different word.“); +chat_natha…
  - „"Does it ever go wrong? Saying everything out loud, at that volume?"“ (nur wenn !chat_nathan_x) → Rowan erfährt nathan_x_marcy („At twelve he shouted 'HI, MARCY' across a silent school bus, and the whole bus said it ba…“); Affection nathan +1 (Heard the Marcy story); +chat_nathan_x; Notiz nathan: „Once shouted 'HI, MARCY' across a quiet school bus. The wh…
  - „"That notebook. Evidence of what?"“ (nur wenn !chat_nathan_3) → Rowan erfährt nathan_6 („He believes in aliens, bigfoot and a secret fourth major, and has a notebook of evidence.“); Rowan erfährt nathan_x_ed_believer („He counts Ed, the boy in the cowboy hat, as the one person who believed his fourth-major …“); +chat_nath…
  - „"War Counselors. You said best deck in the format. Talk me through it."“ (nur wenn !shop_nathan_done)
  - „"I'd like to look around some more, Nathan. Thanks."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +nathan_list_beat (`ferry_nathan`)
- Rowan erfährt nathan_x_reads_walls („He reads everything posted on a wall, down to the ferry's passenger list that nobody else…“) (`ferry_nathan`)
- +nathan_tell_beat (`ferry_nathan`)
- nathan erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) (`ferry_nathan`)
- Rowan erfährt nathan_x_tells_everyone („He cannot keep news to himself; whatever he hears, the whole boat hears.“) (`ferry_nathan`)
- nathan erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn !nathan_inked (`ferry_nathan`)
- +nathan_count_beat (`ferry_nathan`)
- +nathan_room_talked (`bungalow_nathan`)
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“) (`shop_nathan`)
- nathan, baylee bezeugen rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point und…“) (`shop_nathan`)
- +shop_nathan_done (`shop_nathan`)
- +chat_nathan_intro (`chat_nathan`)
- +chat_nathan_done — wenn chat_nathan_1&&chat_nathan_2&&chat_nathan_3&&chat_nathan_x&&shop_nathan_done (`chat_nathan`)
- Affection nathan +1 (Warmed up with him) — Sieg (`chal_nathan`)
- Notiz nathan: „Played you in bungalow 7 before the placements, and lost loudly.“ — Sieg › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_nathan`)
- Affection nathan +2 (Let him have a witness) — Niederlage (`chal_nathan`)
- Notiz nathan: „Beat you in bungalow 7 before the placements, with Baylee as witness.“ — Niederlage › wenn !L.some((w, i) => w[k] && s.vars[V] === i) (`chal_nathan`)
- +chal_nathan_done (`chal_nathan`)
- +chal_nathan_no (`chal_nathan`)

**Figuren (Anzahl Redezeilen):** nathan (92), baylee (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `told_wildcard` → `meet_pippa` (Tag 1), `lounge_first` (Tag 1), `meet_ashton` (Tag 1), `meet_sunny` (Tag 1), `meet_livvie` (Tag 1), `meet_cas` (Tag 1)
- `nathan_tell_beat` → `freya_night` (Tag 4)
- weiß `nathan_3` („He is one of four brothers from Brinehaven, a harbor town, and grew u…“) → Freetime nathan
- weiß `nathan_6` („He believes in aliens, bigfoot and a secret fourth major, and has a n…“) → Freetime nathan
<!-- GEN:END -->
