---
id: meet_magnus
title: Magnus, Nummer sechs
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
covers: [ferry_magnus, deck_magnus, post_magnus, chat_magnus, isle_magnus, chal_magnus]
status: ok
---

# Magnus, Nummer sechs

## Kurzfassung
Zwei Bänke hinter dem Kartentisch führt ein blonder Junge auf dem Tablet Buch über die Spiele – und über Rowan: Magnus Prospero, Prospero_GG, seit zwei Jahren Platz sechs der Online-Ladder direkt unter Best_Tarleinn, mit 41 Niederlagen gegen ihn in einer Akte. Er will wissen, warum Rowan in Spiel 38 in Zug sieben passte, spielt ein Spiel, das „nicht zählt“ (wahlweise um ein gewertetes Ladder-Spiel gegen sein Geheimnis), und redet über seine Akte, Decks nach Zahlen und Turnschuhe. Vor den Trial Domes steht er in der Sonne, zählt Türen und lehnt jedes inoffizielle Spiel ab.

## Festgelegt
- Magnus Prospero: breitschultrig, blond, grüne Augen, lümmelt über die Bank „as if he had booked it“, Tablet auf dem Knie, Stylus im Mund; weiße, teure, noch kistenfrische Turnschuhe. Weiß-goldener Kragen (Spectral). Führt unaufgefordert Statistik über den Tisch: Gideon drei Spiele, drei Siege, 11,3 Züge im Schnitt.
- Kanon Online-Ladder: Best_Tarleinn Platz fünf, Prospero_GG Platz sechs, seit zwei Jahren; die Ladder fror am Tag des Qualifiers ein. Der Qualifier veröffentlichte Rowans Handle mit Namen; Magnus kennt sein Gesicht seit drei Wochen. Magnus weiß nun sicher, dass Rowan Best_Tarleinn ist; Rowan weiß, dass Magnus Prospero_GG ist. `handle_said`, wenn Rowan seinen Handle selbst auf dem Tablet erkennt (+1).
- Ist Nathan dabei: „he's got you in RED!“, Baylee: „It's a ladder.“ – beide wissen dann von Magnus' Akte.
- Erinnert sich Rowan? Nightfall Open, Spiel drei, Magnus' Lesart in Zug vier kam zu spät (`magnus_recalled`, +3); oder Rowan spielte immer mit ausgeschalteten Namen und sah nur Decks („So I was a list“, −1); oder „Forty-one. You counted.“ – „I filed.“
- Spiel 38, Zug sieben: Rowan passte, obwohl er gewinnen konnte. Rowans Antwort: Magnus hielt die Antwort, sein Zug-Tempo verriet es („Two years. And it was my *clock*.“, +2); „Most of it isn't thinking“ (abgelegt unter „weather“); oder Rowan gesteht, noch nie an einem echten Tisch gespielt zu haben (Magnus: „I have played six. Six to nil.“, `magnus_knows_no_table`, +2).
- Spiel an Bord (einmal, `flag_magnus_played`): Magnus nennt Rowans Liste auswendig (Heroes Nicolas, Tarleinn, Semi; neun Destruction Magic, sechs Leadership, drei Gathering Storm, zwei Yeeting, zwei Cataclysm – die Qualifier-Liste, „as registered“, alles Commons; „Cards are not shoes.“; `magnus_saw_print`, `rowan_commons_seen`). Münzen lehnt er ab („Coins are not data“). Optionaler Einsatz: verliert Rowan, schuldet er Magnus in der ersten Woche ein gewertetes Ladder-Spiel, sofort anzunehmen, wann Magnus will (`magnus_ranked_owed`); gewinnt Rowan, verrät Magnus seine Hand in Spiel 38, Zug sieben: Jump in the River, vier Züge gehalten (`magnus_told_hand`). Sieg Rowans: `beat_magnus` („It did not count.“); Niederlage: „Forty-one and one.“
- Magnus' Deck dieser Woche: One-Two-Punch (Ghuanjun, Bill, Elana; 59,4 % Siegquote) – drei Attacks pro Zug, Stun, Discard, Poison; Stranglehold, Sun Sword, Jump in the River; „It is not a deck I *love*.“ Er wählt jede Woche nach den drei besten Listen; das letzte Deck ließ er gestern fallen, als die Quote unter 58 fiel.
- Nachbesprechung: Rowan baute in Zug eins einen Storm auf, um Magnus zum Festlegen zu zwingen; oder Rowan sagt, er habe sich beeilt, weil Magnus seine Hände sah (Magnus loggt es bewusst nicht).
- Langes Gespräch (`chat_magnus`, auch später in der Freizeit): Akte mit Listen, Zugreihenfolge, Sekunden pro Zug (Rowan 4,2 s schneller); Spalte WHY voller Fragezeichen, 412 Zellen – Rowan kann eine füllen (+3). Rowans Glücksrate 50,3 % („You are *annoying*“). Rowan spielt seit zwei Jahren dasselbe Deck → „superstition“ (`magnus_said_superstition`). Nach einer Lieblingskarte gefragt, ist er leer – „Ask me again at the end of term.“ Neue Turnschuhe für jedes Event („a pair with no losses in it“), danach in datierte Kartons; elf Kartons mitgebracht; erstes Paar mit Ladder-Gewinn, Saison eins, Platz 64. Warum Rowan: die vier darüber reden; Rowan tippte in zwei Jahren nie ein „gg“. „Sixth is the one underneath the one people have heard of.“ Rowan kann die 41 „gg“ nachholen (+3) oder sagen, er hatte den Chat für alle aus.
- An Land (`isle_magnus`, Trial-Domes-Vorplatz): steht in voller Sonne, loggt jede Tür; Dome drei im Schnitt 14 (später 13) Minuten, Dome eins neun; er ist für Dome drei gelost. Das Ladder-Brett auf dem Quad hat Klappen, 106 Namen, morgen 144; ein Rangwechsel „clatters“. Nervös: kalte Hände bei dreißig Grad. Kannte Rowan ihn noch nicht, stellt er sich hier vor; seine Fähren-Rede hält er nicht „on a lawn“.
- `chal_magnus`: lehnt ab – „When I put you below me, Vance, it will be on the board, and it will clatter.“

## Ton
Komik der Besessenheit: Magnus spricht in Statistik und Aktenvermerken, höflich-verkrampft, mit seltenen Rissen, in denen Kränkung und Bedürftigkeit sichtbar werden. Rowan ist ruhig, ehrlich, manchmal unabsichtlich verletzend. Magnus trägt.

## Offene Fäden
- `magnus_ranked_owed`: gewertetes Ladder-Spiel in der ersten Woche, „at the least convenient moment“.
- Die WHY-Spalte (412 Zellen) – Magnus will mit der Akte wiederkommen.
- Seine Lieblingskarte, „ranked“, bis Semesterende.
- Magnus will Rowan auf dem Ladder-Brett überholen; Rivalität (`magnus_x_rival_rowan`).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~3709 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_magnus` — 34-lounge-b.js:27 · ~1522 Wörter
- `deck_magnus` — 34-lounge-b.js:390 · ~224 Wörter
- `post_magnus` — 34-lounge-b.js:425 · ~290 Wörter
- `chat_magnus` — 34-lounge-b.js:207 · ~1053 Wörter
- `isle_magnus` — 34-lounge-b.js:1894 · ~520 Wörter
- `chal_magnus` — 46-isle-challenge.js:650 · ~100 Wörter

**Auslöser:**
- Platz `ferry_lounge` (magnus) → `ferry_magnus`
- aufgerufen von `talkw_magnus_post_placement` in Freetime magnus
- aufgerufen von `talkw_magnus_evening1` in Freetime magnus
- aufgerufen von `talkw_magnus_day2` in Freetime magnus
- aufgerufen von `talkw_magnus_day2@spectral_lobby` in Freetime magnus
- aufgerufen von `talkw_magnus_day2@duel_terraces` in Freetime magnus
- aufgerufen von `talkw_magnus_day2@card_shop` in Freetime magnus
- aufgerufen von `talkw_magnus_classes` in Freetime magnus
- aufgerufen von `talkw_magnus_club_fair` in Freetime magnus
- aufgerufen von `talkw_magnus_bonfire` in Freetime magnus
- aufgerufen von `talkw_magnus_town` in Freetime magnus
- aufgerufen von `talkw_magnus_beach` in Freetime magnus
- aufgerufen von `talkw_magnus_week2` in Freetime magnus
- aufgerufen von `talkw_eve_magnus_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_magnus_evening1` in Freetime eve
- aufgerufen von `talkw_eve_magnus_day2` in Freetime eve
- aufgerufen von `talkw_eve_magnus_classes` in Freetime eve
- aufgerufen von `talkw_eve_magnus_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_magnus_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_magnus_town` in Freetime eve
- aufgerufen von `talkw_eve_magnus_beach` in Freetime eve
- aufgerufen von `talkw_eve_magnus_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_magnus` ← Freetime magnus [wenn !s.flags["met_" + id]]; Freetime magnus [wenn nicht !!s.flags[k] › wenn !s.flags["met_" + id]]; `rl_teammates` (Tag 2, „Begegnungen mit den anderen Rallye-Teams“) [wenn FIRST("magnus")(s) && !MT(s, "magnus")]
- `rowan_commons_seen` ← `placement_call` (Tag 1, „Aufruf und Runde 1 gegen Rana“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"Could I look through one of those binders?"“ › Option „"Wher…]; `georgie_game` (Tag 1, „Fährspiel gegen Georgie“) [Option „Play her.“]; `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“) [wenn nicht chat_livvie_1 && chat_livvie_2 && chat_livvie_3 && chat_li…]; +2
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_magnus` Auswahl [wenn nicht met_magnus]
  - „"You've looked at me twice now. Do we know each other? I'm Rowan."“
  - „Look at what is on the tablet.“ → Affection magnus +1 (Knew his own row); +handle_said
  - „"Who's winning over there? You seem to be the only one keeping score."“ (nur wenn !table_resolved)
  - „Leave him to his tablet.“
- `ferry_magnus` Auswahl [wenn nicht met_magnus]
  - „"The Nightfall Open, game three. You were on the top list, and your read on turn four came late."“ → Affection magnus +3 (Remembered the game); +magnus_recalled
  - „"I don't. I'm sorry. I play with the names switched off. I only ever saw decks."“ → magnus erfährt von Rowan rowan_x_names_off („Online he played with his opponents' names switched off and only ever saw their decks.“); Affection magnus -1 (Was only a decklist)
  - „"Forty-one. You counted."“
- `ferry_magnus` Auswahl [wenn nicht met_magnus]
  - „"If I passed, I thought you were holding the answer. Were you?"“ → Rowan erfährt magnus_x_hand_tell („When he is holding an answer online, he stops thinking on his own turns and plays them in…“); Affection magnus +2 (Answered the real question)
  - „"Honestly? I've no idea. Most of it isn't thinking."“
  - „"Ask me again after a game on a real table. I've never played on one. You may get a different player."“ → magnus erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Affection magnus +2 (Gave him a lead); +magnus_knows_no_table
- `ferry_magnus` Auswahl [Option „"All right. Let's play."“ › wenn !flag_magnus_played]
  - „"I couldn't. That's the prize: they print the winning list, card for card."“ → Rowan erfährt magnus_x_reads_prize_terms („He reads the terms of every prize.“)
  - „"You know my list better than I do."“
- `ferry_magnus` Auswahl [Option „"All right. Let's play."“ › wenn !flag_magnus_played › Option „"Shall we play for…]
  - „"A ranked game against turn seven. Done."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"Just the game. Let it not count."“
- `ferry_magnus` Auswahl [Option „"All right. Let's play."“ › wenn !flag_magnus_played]
  - „"Shall we play for something?"“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"Just the game."“
- `ferry_magnus` Auswahl
  - „"All right. Let's play."“ (nur wenn !flag_magnus_played) → magnus erfährt von Rowan rowan_x_prize_deck („His deck is the Wildcard Qualifier prize print: his winning list, all Commons, new and un…“); +rowan_commons_seen; +deck_remark_magnus; +magnus_saw_print; +flag_magnus_played
  - „"Before that, can I ask you something? You've had two years of me. I've had five minutes of you."“ (nur wenn !chat_magnus_done && !flag_magnus_played)
  - „"Since you're going over it anyway: can I ask you something?"“ (nur wenn !chat_magnus_done && flag_magnus_played)
  - „"Not right now. I'm still finding my feet."“ (nur wenn !flag_magnus_played)
  - „Leave him to it.“
- `deck_magnus` Auswahl
  - „"I've kept the same deck for two years. Changing every week sounds exhausting."“
  - „"Does it have to be?"“ → Affection magnus +1 (Spoke his language)
  - „"Then why not play one you do?"“ → Affection magnus +1 (Spoke his language)
- `post_magnus` Auswahl [wenn nicht s.duels["ferry_magnus"] !== "won"]
  - „"The list isn't the point. The point is what you do when the list stops working."“
  - „"You nearly had me on turn two. One more attack and I'd have had no turn three."“
- `post_magnus` Auswahl [wenn s.duels["ferry_magnus"] !== "won"]
  - „"I don't know. If I did, I'd do it on purpose."“
  - „"I did hurry. Online nobody's watching my hands. Here you were."“ → magnus erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
- `chat_magnus` Auswahl [wenn nicht chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magn…]
  - „"Give it here. Turn six: I kept the sweeper because you'd emptied your hand on that turn twice before."“ → Affection magnus +3 (Filled in a why)
  - „"That's a lot of nights spent on somebody who didn't know your name."“ → Affection magnus +1 (Saw the hours)
  - „"Maybe there isn't a why. Sometimes I just got lucky."“
  - „"It's only a ladder, though. You should go easier on yourself."“ → Rowan erfährt magnus_dislike_2 („'It's only a ladder'“); Affection magnus -1 (Said it was only a ladder)
- `chat_magnus` Auswahl [wenn nicht chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magn…]
  - „"No. Same deck for two years. I've never changed it."“ → magnus erfährt von Rowan rowan_x_one_deck („He has played the same deck for two years and never changed it.“); Rowan erfährt magnus_dislike_3 („Loyalty to one deck, which he calls superstition“); +magnus_said_superstition
  - „"Sometimes. Mostly I play what I understand."“ → Affection magnus +1 (Answered honestly)
  - „"I don't really mind what I play, honestly. Whatever's in the box."“ → Rowan erfährt magnus_dislike_1 („Indifference“); Affection magnus -1 (Didn't mind what he played)
  - „"Forget the numbers a second. Which card do you actually like?"“ → Rowan erfährt magnus_7 („He has never had a favorite card, and looks blank when asked.“); Affection magnus +2 (Asked something new); Notiz magnus: „Has never had a favorite card. Looked blank when asked.“
- `chat_magnus` Auswahl [wenn nicht chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magn…]
  - „"Nice shoes. Do they ever get worn a second time?"“
  - „"You called one deck for two years a superstition."“ (nur wenn magnus_said_superstition) → Affection magnus +2 (Caught him out)
  - „"And when you lose in them?"“ → Rowan erfährt magnus_5 („He owns a great many pairs of sneakers, most of them unworn.“); Affection magnus +1 (Did his sums for him); Notiz magnus: „Packed eleven boxes of sneakers for the term.“
  - „"They're good shoes."“ → Rowan erfährt magnus_like_5 („New sneakers“); Affection magnus +1 (Noticed the shoes)
- `chat_magnus` Auswahl [wenn nicht chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magn…]
  - „"I had the chat switched off. For everyone. It was never you."“ → magnus erfährt von Rowan rowan_x_chat_off („Online he kept the chat switched off for everyone and never typed a word.“); Affection magnus +2 (It wasn't personal)
  - „"gg, Magnus. Forty-one of them, if you're keeping a file."“ → Affection magnus +3 (Said it at last)
  - „"Honestly? I never looked at the ladder much. I just liked playing."“
  - „"I noticed somebody was always one rank behind me. I just never looked at who."“ → Affection magnus +2 (Had noticed him)
- `chat_magnus` Auswahl [wenn nicht chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magn…]
  - „"Forty-one games on file. What do you actually put in a file like that?"“ (nur wenn !chat_magnus_1) → Rowan erfährt magnus_x_why_column („His file on Rowan has a WHY column for every turn, and it is all question marks.“); +chat_magnus_1; Notiz magnus: „His file on you logs every turn of forty-one games. The column headed WHY is all question…“
  - „"Is that how you pick a deck, too? Off a grid?"“ (nur wenn !chat_magnus_2) → Rowan erfährt magnus_2 („He really does change his deck every week or two: always a Starter or Structure Deck nobo…“); +chat_magnus_2; Notiz magnus: „Picks his deck each week from the three best lists: "arithmetic, not creativity."“
  - „"Those shoes have never touched a pavement, have they?"“ (nur wenn !chat_magnus_3) → Rowan erfährt magnus_x_event_sneakers („He wears a new pair of sneakers to every event: "a pair with no losses in it."“); Rowan erfährt magnus_x_first_sneakers („His first pair of sneakers was the first thing he bought with ladder winnings, in season …“); +ch…
  - „"Why me? There are four names above mine on that ladder."“ (nur wenn !chat_magnus_x) → Rowan erfährt magnus_x_never_gg („What he resented most was that Rowan never once typed "gg" to him in two years.“); Rowan erfährt magnus_fear („Being the assistant — second, and unnoticed — for the rest of his life.“); +chat_magnus_x; Notiz magnus: „What he …
  - „"What are you on this week?"“ (nur wenn !deck_known_magnus)
  - „"I should let you get back to your log."“
- `isle_magnus` Auswahl [wenn nicht isle_magnus_done]
  - „"You will be. Probably the morning it opens."“ → Affection magnus +1 (Said it beforehand)
  - „"Want to see a card trick while you wait? Somebody showed me one on the ferry."“ → Rowan erfährt magnus_dislike_5 („Card tricks“)
  - „"You're nervous."“ → Rowan erfährt magnus_x_placement_nerves („He was nervous before his placement duel, with cold hands, and logged it as nervous.“); Affection magnus +2 (Saw it and stayed); Notiz magnus: „Was nervous before his placement duel, and logged it.“
  - „"I've had mine already."“ (nur wenn placement_done) → magnus erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“); Affection magnus +1 (Told him himself)
- `isle_magnus` Auswahl [wenn nicht isle_magnus_done]
  - „"While you're waiting: can I ask you something?"“ (nur wenn !(chat_magnus_done))
  - „Challenge Magnus to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the doors.“
- `isle_magnus` Auswahl [wenn isle_magnus_done › wenn (!chat_magnus_done) || CHAL_OPEN("magnus")(s)]
  - „"Then spare me a question while the doors are shut."“ (nur wenn !chat_magnus_done)
  - „Challenge Magnus to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"Good luck in there."“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- lernt magnus kennen (Magnus Prospero) — wenn nicht met_magnus (`ferry_magnus`)
- Rowan erfährt magnus_1 („Online he is 'Prospero_GG', ranked directly below Best_Tarleinn for two straight years.“), magnus_8 („He has replayed every game he ever lost to one particular player, and there are forty-one.“), magnus_x_rival_file („He has kept a file on Rowan as his rival for two years, with Rowan's handle marked in red.“) — wenn nicht met_magnus (`ferry_magnus`)
- magnus erfährt von Rowan rowan_x_online_handle („Online he plays as Best_Tarleinn and sits in the top ten of the ladder.“) — wenn nicht met_magnus (`ferry_magnus`)
- nathan bezeugen magnus_x_rival_file („He has kept a file on Rowan as his rival for two years, with Rowan's …“), magnus_1 („Online he is 'Prospero_GG', ranked directly below Best_Tarleinn for t…“) — wenn nicht met_magnus › wenn follow_nathan (`ferry_magnus`)
- baylee bezeugen magnus_x_rival_file („He has kept a file on Rowan as his rival for two years, with Rowan's …“), magnus_1 („Online he is 'Prospero_GG', ranked directly below Best_Tarleinn for t…“) — wenn nicht met_magnus › wenn follow_nathan && follow_baylee (`ferry_magnus`)
- $ferry_talked += 1 — wenn nicht met_magnus (`ferry_magnus`)
- Notiz magnus: „Prospero_GG: ranked one place below you on the online ladder for two years. Has forty-one…“ — wenn nicht met_magnus (`ferry_magnus`)
- Rowan erfährt magnus_x_no_loved_deck („He plays the best list of the week, never a deck he loves: "love has a win rate, and it i…“) (`deck_magnus`)
- kennt Deck von magnus (`deck_magnus`)
- kennt Deck von magnus (`post_magnus`)
- Affection magnus +1 (Talked it through) — wenn nicht s.duels["ferry_magnus"] !== "won" (`post_magnus`)
- Affection magnus +1 (Talked it through) — wenn s.duels["ferry_magnus"] !== "won" (`post_magnus`)
- +chat_magnus_done — wenn chat_magnus_1 && chat_magnus_2 && chat_magnus_3 && chat_magnus_x && !chat_magnus_done (`chat_magnus`)
- Rowan erfährt magnus_1 („Online he is 'Prospero_GG', ranked directly below Best_Tarleinn for two straight years.“), magnus_8 („He has replayed every game he ever lost to one particular player, and there are forty-one.“), magnus_x_never_gg („What he resented most was that Rowan never once typed "gg" to him in two years.“) — wenn nicht isle_magnus_done › wenn nicht met_magnus (`isle_magnus`)
- lernt magnus kennen (Magnus Prospero) — wenn nicht isle_magnus_done › wenn nicht met_magnus (`isle_magnus`)
- Notiz magnus: „Prospero_GG: ranked one place below you on the online ladder for two years. Has forty-one…“ — wenn nicht isle_magnus_done › wenn nicht met_magnus (`isle_magnus`)
- Rowan erfährt magnus_x_board_clatter („He wants to be the reason the ladder board on the Quad clatters.“) — wenn nicht isle_magnus_done (`isle_magnus`)
- +isle_magnus_done — wenn nicht isle_magnus_done (`isle_magnus`)
- Rowan erfährt magnus_x_rival_rowan („He means to beat Rowan on the official ladder board, never off the record.“) — wenn nicht !!s.flags[P + "_done"] (`chal_magnus`)
- Notiz magnus: „Will not play you off the record: he means to beat you on the board, where it counts.“ — wenn nicht !!s.flags[P + "_done"] (`chal_magnus`)
- +chal_magnus_no — wenn nicht !!s.flags[P + "_done"] (`chal_magnus`)
- +chal_magnus_no — wenn !!s.flags[P + "_done"] (`chal_magnus`)

**Figuren (Anzahl Redezeilen):** magnus (129), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rowan_commons_seen` → `meet_tomi` (Tag 1, „Tomi und sein Buch“), `georgie_game` (Tag 1, „Fährspiel gegen Georgie“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `ferry_freddie` (Tag 1, „Freddie und der Rochen im Kielwasser“)
- `beat_magnus` → `table_vouch` (Tag 1, „Rowan bürgt für Inya“)
- `magnus_ranked_owed` → Freetime magnus, Logik in 34-lounge-b.js
<!-- GEN:END -->
