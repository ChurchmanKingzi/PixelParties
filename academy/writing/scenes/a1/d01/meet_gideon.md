---
id: meet_gideon
title: Gideon Pryce am Tisch und vor den Domes
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
thread: ferry-table
covers: [ferry_gideon, deck_gideon, chat_gideon, isle_gideon, chal_gideon]
status: ok
---

# Gideon Pryce am Tisch und vor den Domes

## Kurzfassung
Rowan setzt sich auf den Hocker gegenüber Gideon, der ihm Fragen stellt, bevor Rowan welche stellen kann (Regenjacke, Cove), seine Tischregel erklärt und ihn bis 10:05 zum Handeln drängt; von hier führen Wege zum eigenen Duell, zur Fürsprache für Inya, zum Spiel gegen Inya oder zur „zweiten Tabelle“. Dazu kommen ein Gespräch über sein Deck, ein langes Gespräch (auch später in der Freizeit) und an Land ein Wiedersehen vor den Trial Domes mit möglichem Duell um einen Einsatz.

## Festgelegt
- Aussehen: kleiner als erwartet, blass, blauschwarzes Haar flach bis zu den Brauen gekämmt, dünnes Lächeln, graue Augen, makellose Jacke, gestärkter weiß-goldener Kragen. Weiße Handschuhe immer, außer beim Mischen; gibt vor einem Spiel nie die Hand. Quadriert sein Deck (am Filz, an Land an der Handfläche), um ein Thema zu beenden.
- Kennt Rowan ihn noch nicht (`met_gideon` fehlt), begrüßt er ihn mit „Vance.“ – hat seinen Namen aus Liste und fehlender Jacke („I can add.“) – und stellt sich als Gideon Pryce vor.
- Ausgang des Tischs (nur einmal nach `table_resolved`): `ferry_table_won` – Duffel bis zum Abend an Rowans Tür, Gideon spielt jede Partie im Kopf nach; `ferry_table_lost` – Rat, mit den Knien zu heben; `ferry_table_settled` – „the only person on this ship who has made me play a game for nothing and not regret it“; `ferry_inya_won` – „She stopped attacking. I wonder who told her.“ (Blick auf Rowan); `ferry_inya_lost` – „She attacked first. People do“ (Rowan lernt Gideons Konterstil); sonst (Tisch geschlossen): „You may sit at it; you may not play at it.“
- Gideons erste Frage: die Regenjacke. Antwortet Rowan offen (keine geschickt, wartet auf der Insel), schließt Gideon, dass die Akademie spät entschieden hat – Gideon weiß jetzt, dass Rowan ohne Jacke kam und spät aufgenommen wurde (+1). „Is that a casual question?“ → „There are no casual questions“ (+2). Rowan kann die Frage auch zurückgeben.
- Solange der Tisch offen ist: Gideon nennt Inya Bell (sie hat ihren Namen laut genannt) und seine Tischregel als „preference“; seit dem Hafen sitzt er da. Rowan kann Inyas Wartezeit anführen, Gideons wahres Interesse am Wildcard benennen („She's the envelope“, +1), nachfragen, was er über ihn gesammelt hat (nur nach `gideon_curious_aloud`: „A name in ink. A rain jacket. A habit of stopping where you can see the door.“ – Gideon weiß, dass Rowan sich zur Tür stellt) oder fragen, was passiert, wenn er niemanden spielt („at five past ten I close the table“).
- Cove/Tower: Gideon nennt die Commons „the cove“ (`gideon_said_cove`) und wohnt im Spectral Tower, Suite fünf. Gideon weiß, dass Rowan in den Commons wohnt.
- Ist Nathan dabei: „That's the glove guy!“ – Gideon nimmt ihm das übel (−1).
- Menü am Tisch (solange offen): selbst spielen → `table_challenge_gideon`; für Inya bürgen → `table_vouch`; Inya spielen (nicht nach `inya_accepted_rowan`; mit `inya_shut_out` ohne Vergebung spielt Inya nur „For the table“) → `table_rowan_vs_inya`; „second table“ (nur mit `noor_ruled`) → `table_settle`.
- Deck (`deck_gideon`): Guardians of the Treasure Cave (Guardian Beasts Ma, Hou, Hu; Zhu; First Circle of Hell). Mit `saw_beasts` erkennt Rowan es aus dem Spiel gegen den Deckhelfer (+2); über die Schulter schauen lehnt Gideon scharf ab. Rowan murmelt die Schwäche des Decks vor sich hin („It only breaks if something lands in your pile and nothing is there to delete it“) – Gideon weiß nun, dass Rowan Decks liest. `deck_known_gideon` (oder `deck_skipped_gideon`).
- Langes Gespräch (`chat_gideon`, auch an späteren Tagen über die Freizeit): erster an Bord, vierzig Minuten vor allen („A table that nobody is at is merely furniture“ / „A position“); Handschuhe aus „Manners“, nicht wegen der Haut; spielte zuerst aus einem Buch, dann durch Verlieren; liest Gesichter, genießt nur den Moment, bevor der Gegner versteht. Rowan kann ihm anvertrauen, dass er online gelernt hat (`gideon_knows_online`, Gideon verspricht Schweigen), den Waschsalon nennen oder schweigen. Gideon kennt die Cove nur aus Plänen: sie ist der einzige Teil der Akademie, den man vom Tower nicht sieht; Rowan kann ihn in die Cove einladen (`gideon_invited`, +3: „People do not, as a rule, invite me to things“).
- An Land (`isle_gideon`, Trial-Domes-Vorplatz vor den Placements): Gideon steht abseits der Spectral-Erstklässler. Löst ein: Duffel selbst zur Tür getragen und die Cove vom Weg aus gesehen (`ferry_table_won`); Koffer unbeschädigt, Rowan klagte nicht am Hügel (`ferry_table_lost`); er trug Inyas Duffel mit Hase am Reißverschluss an acht Veranden vorbei (`ferry_inya_won`); Inya trug alle vier Koffer und wies den Träger ab (`ferry_inya_lost`); jeder trug sein eigenes (`ferry_table_settled`). Um halb zwei werden alle achtunddreißig Erstklässler gemeinsam aufgerufen; er liest die öffentliche Ergebnisliste und sucht Rowans Namen zuerst. Fragt Rowan nach Nervosität: er richtet die Handschuhe („nervous of whoever is holding the ruler“). Ohne Einladung: in der Aussicht aus Suite fünf „There is nobody in it whom I know.“ Zweiter Besuch: kleines schwarzes Notizbuch.
- Duell an Land (`chal_gideon`, bis 13:00, nur einmal): Gideon spielt nie ohne Einsatz – zehn oder zwanzig Smug Coins, Georgies Shimmering Dragonegg gegen seinen prismatischen Guardian Beast Long (nur mit `georgie_gave_egg`) oder eine ehrliche Antwort zu einer Frage seiner Wahl (`gideon_owed_answer` bei Niederlage). Gewinnt er das Ei: `gideon_has_georgie_egg`.

## Ton
Gideon trägt alles: gedrechselte, kühle Höflichkeit, jede Frage ein Verhör, Wärme nur in Viertelzoll-Dosen. Rowan ist der ruhige Gegenpol; Komik entsteht aus Gideons Trockenheit und aus Nathan.

## Offene Fäden
- Gideons „question I have been keeping“ kann aufgeschoben werden („it will not spoil“).
- Einladung in die Cove (`gideon_invited`) – er hat sich noch nicht entschieden.
- Gideon kennt Rowans Online-Herkunft (`gideon_knows_online`) und hat versprochen, sie nicht zu verbreiten.
- Ggf. offene Schuld: eine ehrliche Antwort (`gideon_owed_answer`), Georgies Ei in seiner Brusttasche (`gideon_has_georgie_egg`).
- Sein Notizbuch und sein besonderes Interesse am Wildcard.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~4344 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_gideon` — 33-lounge-a.js:8 · ~1185 Wörter
- `deck_gideon` — 33-lounge-a.js:438 · ~276 Wörter
- `chat_gideon` — 33-lounge-a.js:211 · ~1496 Wörter
- `isle_gideon` — 33-lounge-a.js:2835 · ~697 Wörter
- `chal_gideon` — 46-isle-challenge.js:595 · ~690 Wörter

**Auslöser:**
- Platz `ferry_lounge` (gideon) → `ferry_gideon`
- aufgerufen von `talkw_gideon_post_placement` in Freetime gideon
- aufgerufen von `talkw_gideon_evening1` in Freetime gideon
- aufgerufen von `talkw_gideon_day2` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@duel_terraces` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@card_shop` in Freetime gideon
- aufgerufen von `talkw_gideon_day2@spectral_terrace` in Freetime gideon
- aufgerufen von `talkw_gideon_classes` in Freetime gideon
- aufgerufen von `talkw_gideon_club_fair` in Freetime gideon
- aufgerufen von `talkw_gideon_bonfire` in Freetime gideon
- aufgerufen von `talkw_gideon_town` in Freetime gideon
- aufgerufen von `talkw_gideon_beach` in Freetime gideon
- aufgerufen von `talkw_gideon_week2` in Freetime gideon
- aufgerufen von `talkw_gideon_tod` in Freetime gideon
- aufgerufen von `talkw_eve_gideon_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_gideon_evening1` in Freetime eve
- aufgerufen von `talkw_eve_gideon_day2` in Freetime eve
- aufgerufen von `talkw_eve_gideon_classes` in Freetime eve
- aufgerufen von `talkw_eve_gideon_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_gideon_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_gideon_town` in Freetime eve
- aufgerufen von `talkw_eve_gideon_beach` in Freetime eve
- aufgerufen von `talkw_eve_gideon_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `gideon_curious_aloud` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"What is this really about? Yo…]
- `inya_accepted_rowan` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn met_inya › wenn nicht table_resolved › Option…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [Option „"All right. Where would you like to play?"“]; +1
- `inya_forgave` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn met_inya › wenn nicht !(inya_shut_out && !iny…]
- `inya_shut_out` ← `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Step aside. You're shaking. I…]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `met_gideon` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved)]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved)]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Hold on. I'm not anybody's hu…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; +8
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › …]; `meet_inya` (Tag 1, „Inya Bell am Tischende und in Bungalow 3“) [wenn lounge_seen › wenn nicht met_inya › wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"At least tell me your name. I…]; +13
- `noor_ruled` ← `meet_noor` (Tag 1, „Noor und Artikel sieben“) [Option „"What does 'winner stays' on that plate actually mean? Does h…]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3
- `saw_beasts` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]
- `georgie_gave_egg` ← `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won" › Option „"Georgie, that'…]; `meet_georgie` (Tag 1, „Georgie – Feder, Ember und das Warten vor dem Dome“) [wenn nicht s.duels["ferry_georgie"]!=="won" › Option „"Thank you. I'l…]

**Entscheidungen des Spielers:**
- `ferry_gideon` Auswahl [wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon]
  - „"You have the advantage of me. I take it you read the list."“
  - „"That's me. And you are?"“
- `ferry_gideon` Auswahl [wenn lounge_seen › wenn nicht gideon_first_done]
  - „"They never sent one. The letter says it's waiting on the island."“ → gideon erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“), rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“); Affection gideon +1 (Answered plainly)
  - „"Is that a casual question?"“ → Rowan erfährt gideon_4 („He asks a great many questions about other students and remembers every answer.“); Affection gideon +2 (Heard the real question)
  - „"You first. Why won't you play her?"“ (nur wenn !table_resolved)
  - „"Does it matter now? The morning's nearly over."“ (nur wenn table_resolved)
- `ferry_gideon` Auswahl [wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved]
  - „"She has been standing there half the morning. That costs something too."“ → Rowan erfährt gideon_x_first_aboard („He was first up the ferry gangway, forty minutes early, and held the lounge card table al…“)
  - „"So it's me you want a look at. She's the envelope."“ (nur wenn !gideon_curious_aloud) → Rowan erfährt gideon_x_watching_rowan („He has taken a particular interest in Rowan, the one name the office wrote in by hand, an…“); Affection gideon +1 (Saw the arrangement)
  - „"You told the room you take an interest in everybody. What have you got on me so far?"“ (nur wenn gideon_curious_aloud) → gideon erfährt von Rowan rowan_x_faces_door („He tends to stop where he can see the door.“); Rowan erfährt gideon_x_watching_rowan („He has taken a particular interest in Rowan, the one name the office wrote in by hand, an…“); Affection gideon +1 (Asked what …
  - „"And if I simply don't play anybody?"“
- `ferry_gideon` Auswahl [wenn lounge_seen › wenn nicht gideon_first_done]
  - „"The Commons. That's what my letter calls it."“ → Rowan erfährt gideon_x_suite_five („He lives in suite five of the Spectral Tower.“)
  - „"You say 'cove' the way other people say 'drain'."“ → Rowan erfährt gideon_x_suite_five („He lives in suite five of the Spectral Tower.“); Affection gideon +1 (Did not flinch)
  - „"And you're for the tower. The starch gives it away."“ → Rowan erfährt gideon_x_suite_five („He lives in suite five of the Spectral Tower.“), gideon_like_3 („Good manners, pressed clothes“); Affection gideon +1 (Noticed the collar)
- `ferry_gideon` Auswahl [wenn lounge_seen]
  - „"I'll play you myself, instead."“ (nur wenn !table_resolved) → +gideon_challenge_said
  - „"She should get her game. I'll vouch for her."“ (nur wenn !table_resolved)
  - „"Then I'll play her, the way you said."“ (nur wenn !table_resolved && !inya_accepted_rowan) → lernt inya kennen (Inya Bell); +inya_engaged
  - „"What if there were a second table?"“ (nur wenn noor_ruled && !table_resolved)
  - „Turn the talk to his cards.“ (nur wenn !deck_known_gideon)
  - „Stay on the stool and talk a while.“ (nur wenn !chat_gideon_done)
  - „Leave him to his cards.“
- `deck_gideon` Auswahl
  - „Lean over for a look at the top card.“ (nur wenn !saw_beasts) → Rowan erfährt gideon_dislike_4 („Anyone reading over his shoulder“)
  - „"I watched your game with the deckhand. Guardian Beasts, one beside the other, and you never attacked. Guardians of the…“ (nur wenn saw_beasts) → Affection gideon +2 (Read his deck)
  - „"What is it you run, exactly?"“
  - „Let the cards wait for now.“ → +deck_skipped_gideon
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „"I'd have been late for my own funeral. Forty minutes early is a whole skill. You should teach me."“
  - „"Forty minutes early for a ferry. What did you do with them?"“ → Rowan erfährt gideon_x_watches_rooms („He watches who arrives with whom, who carries whose bag and what people do with their han…“)
  - „"It looks like a lonely position."“ → Affection gideon +1 (Said it without pity)
  - „"And when we dock? What happens to the position then?"“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"And now that we've docked? What happens to the position?"“ (nur wenn !ABOARD(s))
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „"Which other things?"“ → Affection gideon +2 (Asked the second question)
  - „"Is it for your skin? My aunt wore cotton gloves for hers. They helped."“
  - „"But they're off. They've been lying next to the deck since I sat down."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0) → Affection gideon +1 (Watched his hands)
  - „"And here I thought it was so nobody could dust the table for prints."“ → Affection gideon +1 (Nearly made him smile)
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „"Online, mostly. Real tables are new to me. I'd rather you didn't spread that around."“ → gideon erfährt von Rowan rowan_x_first_table („He had never played on a physical table in front of people before the placements.“); Affection gideon +2 (Was honest with him); +gideon_knows_online
  - „"In a laundromat, between dryer cycles. It's a good place to learn patience."“ → gideon erfährt von Rowan rowan_2 („Learned the game on a cracked phone between folding shifts.“); Affection gideon +1 (Gave him a true answer)
  - „"I'd rather keep that to myself, thanks."“
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „"That wasn't an answer."“ → Rowan erfährt gideon_x_enjoys_moment („What he enjoys in a game is the moment just before his opponent understands what has alre…“); Affection gideon +2 (Did not let it go)
  - „"It's useful online. Nobody can see it there, either."“ (nur wenn gideon_knows_online) → Affection gideon +1 (Kept the screen on)
  - „"Sorry. I didn't mean to put you on the spot."“ → Affection gideon -1 (Apologized for his feelings)
  - „"It's just tired."“ (nur wenn !gideon_knows_online) → Affection gideon +1 (Gave him nothing)
  - „"Useful for what?"“ → Rowan erfährt gideon_x_reads_faces („He reads faces while he waits and can tell what people play from the way they leave a roo…“); Affection gideon +1 (Held his gaze)
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „"You don't like not being able to see."“ → Affection gideon +1 (Read him correctly)
  - „"You'll like it more than you think. The Commons sticks together — best house on the island, everyone says so."“
  - „"Then come down and look. It's a beach. Nobody checks collars on a beach."“ → Rowan erfährt gideon_x_never_invited („People seldom invite him to anything; they inform him of it.“); Affection gideon +3 (Invited him anyway); +gideon_invited
  - „"A woman with a spoon?"“ → Rowan erfährt odalys_3 („The wooden spoon is for stirring, pointing and, in theory, discipline.“)
- `chat_gideon` Auswahl [wenn !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gi…]
  - „Ask how long he had been at the lounge table.“ (nur wenn !chat_gideon_1 && FMET("gideon")(s)) → Rowan erfährt gideon_x_first_aboard („He was first up the ferry gangway, forty minutes early, and held the lounge card table al…“), gideon_x_tables_positions („He thinks a table nobody sits at is furniture, and a table somebody holds is a position.“); +chat_g…
  - „"Why the white gloves?"“ (nur wenn !chat_gideon_2) → Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“), gideon_x_gloves_reason („He says the gloves are manners: clean hands for touching things that belong to other peop…“); +chat_gideon_2; Notiz gideon: „Wears white gloves out …
  - „"You plainly have more questions for me. Go on and ask."“ (nur wenn !chat_gideon_3) → Rowan erfährt gideon_x_learned_from_book („He learned the game from a book, and then from losing to people who had not read it.“), gideon_4 („He asks a great many questions about other students and remembers every answer.“); +chat_gideon_3; Notiz gideon: „Ask…
  - „Ask whether he ever actually enjoys it.“ (nur wenn !chat_gideon_4) → gideon erfährt von Rowan rowan_x_quiet_face („His face is quiet and very hard to read.“); +chat_gideon_4; Notiz gideon: „Reads faces while he waits. What he enjoys is the moment before an opponent understands.“
  - „"You called the Commons 'the cove'. What do you know about it that I don't?"“ (nur wenn !chat_gideon_x && gideon_said_cove) → Rowan erfährt gideon_2 („He refers to the Commons as 'the cove' and never sets foot in it of his own accord; a deb…“), gideon_x_blind_spots („He dislikes any place he cannot see into, like the Commons, which is hidden from the Towe…“); +chat_gideon_x; Notiz g…
  - „Turn the talk to his cards.“ (nur wenn !deck_known_gideon)
  - „"I'll leave you to your cards, Gideon."“
- `isle_gideon` Auswahl [wenn nicht isle_gideon_done]
  - „"You looked for my name before your own?"“ → Affection gideon +1 (Asked him straight)
  - „"Want me to wait with you till they call you? Nobody should have to stand here on their own."“
  - „"Are you nervous?"“ → Rowan erfährt gideon_x_gloves_nervous („When he is nervous he adjusts his gloves finger by finger.“); Affection gideon +2 (Asked, without mocking)
  - „"And the view from suite five?"“ (nur wenn gideon_said_cove)
- `isle_gideon` Auswahl [wenn nicht isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["cha…]
  - „Challenge Gideon to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the door.“
- `isle_gideon` Auswahl [wenn isle_gideon_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + …]
  - „Challenge Gideon to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the door.“
- `chal_gideon` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes…]
  - „"Ten. Done."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
  - „"I'll keep my ten."“ → Rowan erfährt gideon_habit („a silken 'How resourceful.'“)
- `chal_gideon` Auswahl [wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes…]
  - „"Ten. Done."“ (nur wenn { const k = w && w.stake; if (!k) return true; if (k.coins && (s.coins || 0) < k.coins) return false; if (k.card && !OW…)
- … und 16 weitere Zeilen

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- +gideon_talked — wenn lounge_seen › wenn nicht gideon_talked (`ferry_gideon`)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“) — wenn lounge_seen › wenn nicht gideon_talked (`ferry_gideon`)
- Rowan erfährt gideon_x_no_handshake („He never shakes hands before a game.“) — wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon (`ferry_gideon`)
- lernt gideon kennen (Gideon Pryce) — wenn lounge_seen › wenn nicht gideon_talked › wenn nicht met_gideon (`ferry_gideon`)
- +gideon_after_said — wenn lounge_seen › wenn nicht !table_resolved || gideon_after_said (`ferry_gideon`)
- Rowan erfährt gideon_x_replays_games („He goes over every game afterwards, move by move.“) — wenn lounge_seen › wenn nicht !table_resolved || gideon_after_said › wenn ferry_table_won (`ferry_gideon`)
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“) — wenn lounge_seen › wenn nicht !table_resolved || gideon_after_said › wenn ferry_inya_lost (`ferry_gideon`)
- +gideon_first_done — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- Rowan erfährt gideon_x_table_rule („At a table he holds, he only plays people who have beaten somebody worth beating, and he …“) — wenn lounge_seen › wenn nicht gideon_first_done › wenn nicht table_resolved (`ferry_gideon`)
- Rowan erfährt gideon_2 („He refers to the Commons as 'the cove' and never sets foot in it of his own accord; a deb…“) — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- gideon erfährt von Rowan rowan_x_commons („He is housed in the Commons, the gray-collar dorm on the beach.“) — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- +gideon_said_cove — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- Notiz gideon: „Spectral Tower, suite five. Calls the Commons 'the cove'.“ — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“) — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“) — wenn lounge_seen › wenn nicht gideon_first_done › wenn follow_nathan (`ferry_gideon`)
- Haltung gideon→nathan -1 (Called him the glove guy within earshot) — wenn lounge_seen › wenn nicht gideon_first_done › wenn follow_nathan (`ferry_gideon`)
- $ferry_talked += 1 — wenn lounge_seen › wenn nicht gideon_first_done (`ferry_gideon`)
- gideon erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_gideon`)
- Rowan erfährt gideon_habit („a silken 'How resourceful.'“) (`deck_gideon`)
- kennt Deck von gideon (`deck_gideon`)
- +deck_known_gideon (`deck_gideon`)
- +chat_gideon_done — wenn nicht !((chat_gideon_1 || !FMET("gideon")(s)) && chat_gideon_2 && chat_gideon_3 && chat_gideon_4 && chat… (`chat_gideon`)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“), gideon_x_watches_rooms („He watches who arrives with whom, who carries whose bag and what people do with their han…“) — wenn nicht isle_gideon_done (`isle_gideon`)
- Rowan erfährt gideon_x_no_handshake („He never shakes hands before a game.“) — wenn nicht isle_gideon_done › wenn !met_gideon (`isle_gideon`)
- lernt gideon kennen (Gideon Pryce) — wenn nicht isle_gideon_done (`isle_gideon`)
- Rowan erfährt gideon_x_pays_stakes („He pays his own stakes in person and without fuss.“) — wenn nicht isle_gideon_done › wenn ferry_table_won (`isle_gideon`)
- Haltung gideon→inya +1 (Carried all four cases herself and refused the porter) — wenn nicht isle_gideon_done › wenn ferry_inya_lost (`isle_gideon`)
- Rowan erfährt gideon_x_reads_faces („He reads faces while he waits and can tell what people play from the way they leave a roo…“) — wenn nicht isle_gideon_done (`isle_gideon`)
- gideon erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_gideon_done › wenn placement_won || placement_lost (`isle_gideon`)
- Rowan erfährt gideon_x_watching_rowan („He has taken a particular interest in Rowan, the one name the office wrote in by hand, an…“) — wenn nicht isle_gideon_done (`isle_gideon`)
- Notiz gideon: „Waited an hour at the Trial Domes reading other people's decks off their faces. Reads the…“ — wenn nicht isle_gideon_done (`isle_gideon`)
- +isle_gideon_done — wenn nicht isle_gideon_done (`isle_gideon`)
- Rowan erfährt gideon_8 („He keeps a small black notebook in his inside pocket and writes in it after conversations.“) — wenn isle_gideon_done (`isle_gideon`)
- Rowan erfährt gideon_x_never_for_nothing („He does not play for nothing; a game needs a stake or an audience.“) — wenn nicht !!s.flags[P + "_done"] › wenn (s.coins || 0) < 10 (`chal_gideon`)
- Rowan erfährt gideon_x_never_for_nothing („He does not play for nothing; a game needs a stake or an audience.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 (`chal_gideon`)
- Rowan erfährt gideon_8 („He keeps a small black notebook in his inside pocket and writes in it after conversations.“), gideon_1 („He wears white gloves at all times except when shuffling.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +wager_isle_gideon_won — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +wager_isle_gideon_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Affection gideon +1 (Paid his stake) — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for twenty Smug Coins before the placements, and lost.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for Georgie's egg against his own prismatic Guardian Beast Long, and lost the …“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for ten Smug Coins against one honest answer, and lost.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for ten Smug Coins before the placements, and lost.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Rowan erfährt gideon_1 („He wears white gloves at all times except when shuffling.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +wager_isle_gideon_lost — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +gideon_has_georgie_egg — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +gideon_owed_answer — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for twenty Smug Coins before the placements, and won.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Won Georgie's Shimmering Dragonegg off you before the placements. Keeps it in his breast …“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Won a promise off you before the placements: one honest answer, to a question of his choo…“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- Notiz gideon: „Played you for ten Smug Coins before the placements, and won.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +chal_gideon_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht (s.coins || 0) < 10 › wenn nicht s.minutes > 780 › wenn nicht … (`chal_gideon`)
- +chal_gideon_no — wenn !!s.flags[P + "_done"] (`chal_gideon`)

**Figuren (Anzahl Redezeilen):** gideon (154), inya (3), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `gideon_challenge_said` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_engaged` → Logik in 00-world.js
- `deck_known_gideon` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- `gideon_has_georgie_egg` → Freetime gideon
<!-- GEN:END -->
