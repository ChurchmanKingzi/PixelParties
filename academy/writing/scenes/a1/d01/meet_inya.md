---
id: meet_inya
title: Inya Bell am Tischende und in Bungalow 3
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
thread: ferry-table
covers: [ferry_inya, deck_inya, post_inya, chat_inya, isle_inya, chal_inya]
status: ok
---

# Inya Bell am Tischende und in Bungalow 3

## Kurzfassung
Rowan spricht Inya am Tischende an, solange sie auf ihr Spiel gegen Gideon wartet: er kann ihr ein echtes Spiel anbieten, für sie sprechen, sie fragen, ob er an ihrer Stelle spielen darf, ihr Gideons Spielweise verraten – oder sie bevormunden und abgewiesen werden. Nach dem Tisch kommentiert sie den Ausgang, man kann um Zimtschnecken spielen und reden; an Land findet Rowan sie beim Auspacken in Bungalow 3 und kann sie vor den Placements herausfordern.

## Festgelegt
- Aussehen: mintgrüne Zöpfe mit Hasenspange, übergroßer (mintgrüner) Hoodie, bernsteinfarbene Augen, Deckbox mit Hasenanhänger, die sie bei Anspannung mit beiden Händen an die Brust klemmt. Sagt „Rude. Accurate, but rude.“, wenn sie verliert; hasst es, für sie zu sprechen oder sie „zu handeln“ – gefragt zu werden ist ihr wichtig; „Don't be nice. I'll cry.“
- Erste Begegnung am Tisch (vor `table_resolved`; mit `rowan_singled_out` erwartet sie ihn schon: „The one he pointed at.“). Jede Wahl außer „Step aside“ führt zu `met_inya` („Inya Bell“):
  - echtes Spiel statt Test anbieten: sie nennt ihr Deck („Bunnies. Don't say anything about the bunnies, you'd be the fifth.“, `inya_said_bunnies`), +3, `rowan_offered_real_game` → `table_rowan_vs_inya`.
  - „Sit down, I'll play you“: „you'd better not let me win“, +2 → `table_rowan_vs_inya`.
  - mit Gideon reden: „He doesn't listen to arguments. He listens to wins.“ +2 → `table_vouch`.
  - zum Gehen raten: „If I walk away, he's won. Even if I never sit down.“ (`inya_explained`); danach um Erlaubnis bitten, statt ihrer Gideon zu spielen (`inya_yielded`, `inya_asked_first`, +4; „if you lose, you owe me a real game“ und Tomi soll nichts erfahren → `table_challenge_gideon`), sie spielen (+2 → `table_rowan_vs_inya`) oder neben ihr stehen bleiben (+2).
  - direkt fragen, ob er Gideon an ihrer Stelle spielen darf: „You asked. Not 'move.'“ +4, `inya_yielded`, `inya_asked_first` → `table_challenge_gideon`.
  - „Step aside. I'll handle him.“: −3, `stepped_past_inya`, `inya_shut_out` („Try that again, and ask.“).
  - stumm neben ihr stehen: nach einer Minute „…Inya. Bell.“ +2.
- Wiedersehen mit `inya_shut_out`: „No.“, Rücken zugewandt; nur eine klare Entschuldigung („I was out of line …“) versöhnt sie (`inya_forgave`, +3: „Don't do it again.“).
- Wiedersehen bei offenem Tisch: Spiel jetzt doch annehmen (auch nach `inya_waits_nerves`: „My hands will shake anyway“), Fürsprache (nicht nach `vouch_tried`), Platz-Tausch (nicht nach `inya_yielded`/`stepped_past_inya`), nach dem Warum fragen (Gideon quadriere sein Deck „as if it were a pet“; Rowan sieht, wie sie die Finger von der Box löst), Gideons Konterstil verraten (nur mit `saw_counter`: `inya_has_tip`, Inya kennt nun Gideons Spielweise, +3), reden.
- Kennen sich beide noch nicht und ist der Tisch schon entschieden: „You. Rain jacket. … Inya Bell.“ / „Rowan Vance.“ / „I know. Everybody knows. He pointed.“
- Ihr Kommentar zum Ausgang (einmal): `ferry_inya_won` – „I WON … you told me how.“; `ferry_table_settled` – „A bench and a bag and a game for nothing“; `ferry_table_won` – „I'd have lost … Don't let me win next time.“; `ferry_table_lost` – sie begleitet Rowan mit den Koffern bis zur Tower-Tür; `ferry_table_denied` – „He never played me. I'm fine.“; sonst (`ferry_inya_lost`) – sie trägt vier Koffer „up the avenue“.
- Bankspiel um Zimtschnecken (ab sechs Smug Coins, einmal) → `inya_rematch`, `inya_rolls`, dann Nachbesprechung (`post_inya`): hat Rowan gewonnen, hätte sie die Bombe in Zug fünf zünden sollen; Rowan hätte Bubbles töten sollen statt der Haressassins; sie schreibt eine Zeile auf ihren Handrücken. Hat sie gewonnen: ihre Bombe nahm drei von Rowans Heroes mit, „Rabbits turn ninety degrees at full speed.“
- Deck (`deck_inya`): Hop and Pop – Bubbles als Kern, Cute Bunny, Cheering Rabbit, Town Guard, Haressassins, Alice, Bunny Bombs, Deepsea Idol, Thicket. Wer „easy on the bunnies“ gehen will, wird angefaucht. Rowan liest das Deck laut; Inya weiß jetzt, dass er Decks liest.
- Langes Gespräch (`chat_inya`, auch später in der Freizeit): neun Kaninchen zu Hause (zwei Lops, fünf gefleckte, ein Zwerg, Colonel – ein 15-Pfund-Giant, der beim Lernen auf ihren Füßen und zu Hause auf ihrer Deckbox sitzt); eine Nachbarin versorgt sie nach laminierter Liste. Will einen Profi-Platz, „Earned … in my own name“ (weicht bei „Your own name?“ aus). Schreibt jede Niederlage als eine Zeile auf, vier Notizbücher. Der Name Inya wie die Karte „Card Game Player Inya“: „Same name. I don't play it. Don't care.“ (zu schnell; Hoodie-Ärmel über die Knöchel). Wer fragt, ob sie Junge verkauft (−1), oder nachbohrt beim Namen (−1), verliert Punkte. Rowan kann ihr erzählen, dass er Niederlagen im Kopf nachspielt oder nicht schläft.
- An Land (`isle_inya`): Bungalow 3, Hasen-Wimpelkette über der Tür, drei Betten (eins hinter einem aufgehängten Laken, eins mit Krankenhausecken und Tabelle in der Schranktür); Inyas Bett an der Tür, Hoodies „in an order“, vier Notizbücher, kleines Radio, Tüte Karotten. „It's the best room I've ever had. Don't tell the tower.“ Sie mag es laut. Reaktionen: Gideon trug ihren Duffel bis an diese Tür und sagte „Miss Bell“ (`ferry_inya_won`); sie prüft Rowans Hände nach den Koffern (`ferry_table_lost`); sah Gideon mit Rowans Duffel vorbeigehen (`ferry_table_won`); trug selbst die vier Koffer, ließ keinen Träger (`ferry_inya_lost`). Kennt Rowans Placement-Ergebnis, wenn es schon feststeht.
- Duell an Land (`chal_inya`, bis 13:00, einmal; auf dem Bett ausgeteilt): abgelehnt, wenn Rowan das Bankspiel gewann („A real table, I said“); mit `inya_shut_out` nur „Don't handle me“; nach `rowan_beat_inya` „I'm having that back“.

## Ton
Inya trägt: kurze, scharfe Sätze, Stolz als Panzer, darunter blitzartig Jüngeres und Weiches. Komik aus ihrer Sachlichkeit über Kaninchen („Flat as tax law“) und ihren „Policies“. Rowan wirkt durch Fragen, nicht durch Retten.

## Offene Fäden
- Inyas „Rematch … on a real table“ und Rowans Schuld eines echten Spiels, falls er an ihrer Stelle verlor (`inya_yielded`).
- „In my own name“ und ihre Abwehr bei „Card Game Player Inya“ – angedeutetes Geheimnis um ihren Namen/ihre Herkunft (Bibel: `h_inya_small_lie`, Tag 15–19).
- Die vollständige Kaninchenliste (elf Minuten), die Rowan noch schuldet, wenn er „All of it“ sagte.
- Versöhnung, falls `inya_shut_out` ohne `inya_forgave` bleibt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~4008 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_inya` — 33-lounge-a.js:482 · ~1321 Wörter
- `deck_inya` — 33-lounge-a.js:978 · ~304 Wörter
- `post_inya` — 33-lounge-a.js:1033 · ~224 Wörter
- `chat_inya` — 33-lounge-a.js:790 · ~1035 Wörter
- `isle_inya` — 33-lounge-a.js:2967 · ~682 Wörter
- `chal_inya` — 46-isle-challenge.js:231 · ~442 Wörter

**Auslöser:**
- Platz `ferry_deck` (inya) → `ferry_inya`
- Platz `ferry_lounge` (inya) → `ferry_inya`
- aufgerufen von `talkw_inya_post_placement` in Freetime inya
- aufgerufen von `talkw_inya_evening1` in Freetime inya
- aufgerufen von `talkw_inya_day2` in Freetime inya
- aufgerufen von `talkw_inya_day2@duel_terraces` in Freetime inya
- aufgerufen von `talkw_inya_day2@cafeteria` in Freetime inya
- aufgerufen von `talkw_inya_day2@arcade` in Freetime inya
- aufgerufen von `talkw_inya_day2@commons_beach` in Freetime inya
- aufgerufen von `talkw_inya_classes` in Freetime inya
- aufgerufen von `talkw_inya_club_fair` in Freetime inya
- aufgerufen von `talkw_inya_bonfire` in Freetime inya
- aufgerufen von `talkw_inya_town` in Freetime inya
- aufgerufen von `talkw_inya_beach` in Freetime inya
- aufgerufen von `talkw_inya_week2` in Freetime inya
- aufgerufen von `talkw_inya_tod` in Freetime inya
- aufgerufen von `talkw_eve_inya_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_inya_evening1` in Freetime eve
- aufgerufen von `talkw_eve_inya_day2` in Freetime eve
- aufgerufen von `talkw_eve_inya_classes` in Freetime eve
- aufgerufen von `talkw_eve_inya_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_inya_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_inya_town` in Freetime eve
- aufgerufen von `talkw_eve_inya_beach` in Freetime eve
- aufgerufen von `talkw_eve_inya_week2` in Freetime eve
- … und 2 weitere

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `ferry_inya_won` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn nicht !(inya_has_tip)]
- `ferry_table_denied` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_default` (Tag 1, „Gideon schließt den Tisch“) [wenn !(table_resolved)]
- `ferry_table_lost` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Niederlage]
- `ferry_table_settled` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]
- `ferry_table_won` ← `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]
- `flag_inya_played` ← `inya_rematch` (Tag 1, „Bankspiel gegen Inya um Zimtschnecken“) [wenn !(!met_inya) › wenn !(flag_inya_played)]
- `inya_accepted_rowan` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [Option „"All right. Where would you like to play?"“]; `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [Option „"I will, but only if you want a real game, not just a test. D…]
- `inya_has_tip` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › Option „Tell her how Gideon plays.“ › wenn (…]
- `inya_shut_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Step aside. You're shaking. I…]
- `inya_waits_nerves` ← `inya_finds_rowan` (Tag 1, „Inya holt sich ihren Gegner“) [Option „"I can't. I haven't played anyone on a real table yet, and I'…]
- `inya_yielded` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Gideon. I'll play you myself.…]
- `lounge_seen` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn table_resolved]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn inya_waits_nerves]
- `met_inya` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“) [wenn lounge_seen › Option „"Then I'll play her, the way you said."“ ›…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"At least tell me your name. I…]; `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"All right. If she's willing, …]; +11
- `met_tomi` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht met_tomi]; `meet_tomi` (Tag 1, „Tomi und sein Buch“) [wenn nicht isle_tomi_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_tomi)]; +6
- `rowan_singled_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `saw_counter` ← `lounge_watch` (Tag 1, „Gideon gegen den Deckmatrosen“) [wenn !(table_resolved) › wenn !(saw_counter)]; `lounge_binder` (Tag 1, „Tomis Tauschordner und das Notizbuch“); `meet_tomi` (Tag 1, „Tomi und sein Buch“) [Option „"You write down every game at that table. What have you got o…]; `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“) [Option „"You said you lost at the lounge table. What happened down th…]
- `stepped_past_inya` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › Option „"Step aside. You're shaking. I…]
- `table_resolved` ← `table_settle` (Tag 1, „Der Behelfstisch an der Kombüse“) [wenn !(table_resolved) › wenn !(!noor_ruled)]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Turn to Inya and tell her tha…]; `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg › Option „Say nothing and let the room …]; `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“) [wenn !(table_resolved) › Sieg]; +3
- `vouch_tried` ← `table_vouch` (Tag 1, „Rowan bürgt für Inya“) [wenn !(table_resolved)]
- `deck_known_inya` ← `bf_duels` (Tag 5, „Duelle im Feuerschein“) [Option „Just watch the big plank.“]
- `ferry_inya_lost` ← `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“) [wenn !(table_resolved) › wenn !(inya_has_tip)]
- `rowan_beat_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Sieg]
- `rowan_lost_to_inya` ← `table_rowan_vs_inya` (Tag 1, „Rowan gegen Inya am Messingtisch“) [wenn !(table_resolved) › Niederlage]
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_inya` Auswahl [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved › Option „"Honestly, I…]
  - „"Then let me play him instead, if you'll allow it. You've earned the right to say no."“ → +inya_yielded; +inya_asked_first; Affection inya +4 (Asked her first)
  - „"Then at least play me, properly, and make him watch."“ → Affection inya +2 (Gave her a way forward); +inya_engaged; +inya_accepted_rowan
  - „"Then stay, and I'll stand next to you for as long as it takes."“ → Affection inya +2 (Stood by her); +inya_engaged
- `ferry_inya` „How do you approach her?“ [wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved]
  - „"I'm Rowan. I don't want to be anyone's hurdle. But I'd like a real game with you, if you'd rather have one of those th…“ → Rowan erfährt inya_deck („Plays Hop & Pop (bunnies).“); +inya_said_bunnies; lernt inya kennen (Inya Bell); Affection inya +3 (Wanted a real game); +rowan_offered_real_game; +inya_engaged; +inya_accepted_rowan
  - „"He says you have to beat me first. Fine. Sit down, I'll play you."“ → Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“); lernt inya kennen (Inya Bell); Affection inya +2 (Took the challenge); +inya_engaged; +inya_accepted_rowan
  - „"Let me talk to him. Maybe I can make him listen to a reasonable argument."“ → lernt inya kennen (Inya Bell); Affection inya +2 (Offered to speak for her)
  - „"Honestly, I'd walk away. He's baiting you, and it isn't even about you."“ → Rowan erfährt inya_x_never_backs_down („Once a challenge has been made in front of people, she will not walk away from it.“); lernt inya kennen (Inya Bell); +inya_explained
  - „"Would you mind if I took him on instead of you? You've waited long enough."“ → Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“); lernt inya kennen (Inya Bell); +inya_yielded; +inya_asked_first; Affection inya +4 (Asked her first)
  - „"Step aside. I'll handle him."“ → Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“); lernt inya kennen (Inya Bell); Affection inya -3 (Talked down to her); +stepped_past_inya; +inya_shut_out
  - „Stand beside her and say nothing at all.“ → lernt inya kennen (Inya Bell); Affection inya +2 (Stood by her); +inya_engaged
- `ferry_inya` Auswahl [wenn lounge_seen › wenn met_inya › wenn nicht !(inya_shut_out && !inya_forgave)]
  - „"I was out of line. You didn't ask me to speak for you, and I did it anyway. I'm sorry."“ → Affection inya +3 (Apologized); +inya_forgave
  - „Leave her be.“
- `ferry_inya` Auswahl [wenn lounge_seen › wenn met_inya › wenn nicht table_resolved › Option „"Why does it matte…]
  - „"He wouldn't have won much. An empty table."“ → Rowan erfährt gideon_x_squares_deck („He squares his deck against the felt, once or twice, to close a subject.“)
  - „"That's a long time to hold a deck box that tight."“ → Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“); Affection inya +1 (Noticed, didn't fuss)
  - „"Then I'll keep you company while you don't leave."“ → Affection inya +1 (Kept her company)
- `ferry_inya` Auswahl [wenn lounge_seen › wenn met_inya › wenn nicht table_resolved]
  - „"Earlier I said I wasn't ready. I think I am now, if you still want a game."“ (nur wenn !inya_accepted_rowan && inya_waits_nerves) → +inya_engaged; +inya_accepted_rowan
  - „"Do you want to play, the way he said? I'm ready if you are."“ (nur wenn !inya_accepted_rowan && !inya_waits_nerves) → +inya_engaged; +inya_accepted_rowan
  - „"Let me talk to him on your behalf. I'll make my case."“ (nur wenn !vouch_tried)
  - „"Would you let me take him on in your place?"“ (nur wenn !inya_yielded && !stepped_past_inya) → +inya_yielded; +inya_asked_first; Affection inya +3 (Asked her first)
  - „"Why does it matter this much to you?"“ (nur wenn !inya_explained) → Rowan erfährt inya_x_never_backs_down („Once a challenge has been made in front of people, she will not walk away from it.“); Affection inya +2 (Asked why); +inya_explained
  - „"He never attacks first. If you ever get your game, make him come to you."“ (nur wenn saw_counter && !inya_has_tip) → inya erfährt von Rowan gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“); +inya_has_tip; Affection inya +3 (Gave her the key)
  - „"Tell me a bit about you, while we're both waiting."“ (nur wenn !chat_inya_done)
  - „"I'll be nearby if you need me."“
- `ferry_inya` Auswahl [wenn lounge_seen]
  - „"Can I ask you something, Inya?"“ (nur wenn !chat_inya_done)
  - „"Do you want a game? Loser buys the rolls."“ (nur wenn ((s.coins||0)>=6) && !flag_inya_played)
  - „"Another time. I'm glad I met you."“
- `deck_inya` Auswahl
  - „"Bunnies? I'll have to go easy on them. It feels mean, hitting a bunny."“ (nur wenn !(rowan_beat_inya || rowan_lost_to_inya)) → Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“)
  - „"Bunny hairclip, a bunny charm on the deck box. I'm going to guess a pile of bunnies."“ (nur wenn !inya_said_bunnies && !(rowan_beat_inya || rowan_lost_to_inya)) → Affection inya +2 (Spotted the bunnies)
  - „"What do you play, Inya? I won't say a word about the clip."“ (nur wenn !inya_said_bunnies && !(rowan_beat_inya || rowan_lost_to_inya)) → Affection inya +1 (Asked about her deck)
  - „"I've sat across from it now. Has the deck got a name?"“ (nur wenn (rowan_beat_inya || rowan_lost_to_inya)) → Affection inya +1 (Asked about her deck)
  - „"You said bunnies. What's the plan?"“ (nur wenn inya_said_bunnies && !(rowan_beat_inya || rowan_lost_to_inya)) → Affection inya +1 (Asked about her deck)
  - „Let the cards wait for now.“ → +deck_skipped_inya
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"Not all of it. Maybe the top three."“ → Affection inya +2 (Asked about the rabbits)
  - „"All of it. I've got time."“ → Affection inya +3 (Wanted the whole list)
  - „"Nine! Do you breed them? People must pay a fortune for the babies."“ → Affection inya -1 (Asked if she sells the babies)
  - „"Who's looking after nine rabbits while you're away?"“ → Rowan erfährt inya_x_rabbit_neighbor („While she is away a neighbor looks after her rabbits from a laminated two-page list; Colo…“); Affection inya +3 (Asked who feeds them)
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"I hope somebody spots you early, then. A good sponsor makes all the difference."“
  - „"Your own name?"“
  - „"Earned how? By beating people like [[gideon|the one in the white gloves]]?"“ (nur wenn lounge_seen && !ferry_inya_won) → Rowan erfährt inya_x_beat_everyone („She means to beat everyone in the year, in order; Gideon is first on her list, and Rowan …“)
  - „"That's a lot to want on a first day."“
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"I replay mine in my head. Yours sounds tidier."“ → inya erfährt von Rowan rowan_x_replays_losses („He replays his losses in his head.“)
  - „"What's the newest line?"“ (nur wenn lounge_seen && !rowan_beat_inya && !ferry_inya_lost && !ferry_table_settled)
  - „Say nothing. Let it stay.“
  - „"For what it's worth, nobody remembers your losses but you."“ → Affection inya -1 (Told her losses don't count); +chat_inya_cold_3
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"So who sits on the box this year?"“ → Affection inya +1 (Saw what she left behind)
  - „"Couldn't you borrow somebody's cat? Fifteen pounds is fifteen pounds."“ → +chat_inya_cold_x
  - „"It's a better system than mine. I just don't sleep."“ → inya erfährt von Rowan rowan_x_no_sleep („When something is on his mind he does not sleep.“); Affection inya +1 (Compared notes)
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"Fair enough. Next question, then."“ → Affection inya +1 (Let the card go)
  - „"Shame. Spells into Buddy Tokens, no damage while she has one. She'd be good in a bunny deck."“
  - „"Come on. Nobody says 'don't care' that fast about something they don't care about."“ → Affection inya -1 (Pushed past 'don't care')
- `chat_inya` Auswahl [wenn !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || de…]
  - „"The clip, the charm on the box. Is it only the cards, or are there real rabbits somewhere?"“ (nur wenn !chat_inya_1) → Rowan erfährt inya_2 („She has kept rabbits since she was five and can list every breed by ear length.“), inya_x_colonel („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant who sits on…“); +chat_inya_1; Notiz inya: „Keeps nine rabb…
  - „"First day, and you already look as if you're keeping score. What are you here for?"“ (nur wenn !chat_inya_2) → Rowan erfährt inya_9 („She wants a pro title won under a name nobody handed her, and would rather lose than be w…“); +chat_inya_2; Notiz inya: „Wants a pro seat she earned herself.“
  - „"You hate losing more than anyone I've met today. What do you do when it happens?"“ (nur wenn !chat_inya_3) → Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“); Rowan erfährt tomi_2 („He takes bets on everything from the Freshman Cup to what Mama Odalys cooks on Friday.“); +chat_inya_3; Notiz inya: „Wr…
  - „"Does Colonel have anything to do with how you play?"“ (nur wenn !chat_inya_x && chat_inya_1) → Rowan erfährt inya_x_thinks_rabbit („She does her best thinking with Colonel sitting on her deck box: if she is not shuffling,…“); +chat_inya_x; Notiz inya: „Does her best thinking with a rabbit sitting on her deck box.“
  - „"Inya. Like Card Game Player Inya?"“ (nur wenn !chat_inya_hero) → Rowan erfährt inya_x_hero_card („Mention the Hero 'Card Game Player Inya' and she cuts you off before you have finished: '…“); +chat_inya_hero
  - „Steer the talk to cards.“ (nur wenn !deck_known_inya)
  - „"I'll leave you to it. Good talking to you, Inya."“
- `isle_inya` Auswahl [wenn nicht isle_inya_done]
  - „"The best? It's a third of a bungalow."“ → Rowan erfährt inya_x_likes_loud („She likes loud: hearing the whole row from her bed is part of why the bungalow is the bes…“)
  - „"Is the bunting yours?"“ → Affection inya +1 (Noticed the bunting)
  - „"If the row ever gets too much, I bet they'd find you a room up in the tower."“
  - „"The tower has suites."“ → Rowan erfährt inya_like_3 („Carrots, radishes, anything crunchy shared from a paper bag“); Affection inya +2 (Got offered a carrot)
- `isle_inya` Auswahl [wenn nicht isle_inya_done]
  - „Sit down on the step and talk a while.“ (nur wenn !chat_inya_done)
  - „Challenge Inya to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the unpacking.“
- `isle_inya` Auswahl [wenn isle_inya_done]
- … und 3 weitere Zeilen

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- $ferry_talked += 1 — wenn lounge_seen › wenn nicht met_inya › wenn nicht table_resolved (`ferry_inya`)
- Rowan erfährt inya_x_grips_deckbox („When she is tense she clamps her deck box to her chest in both hands.“) — wenn lounge_seen › wenn nicht met_inya › wenn table_resolved (`ferry_inya`)
- lernt inya kennen (Inya Bell) — wenn lounge_seen › wenn nicht met_inya › wenn table_resolved (`ferry_inya`)
- $ferry_talked += 1 — wenn lounge_seen › wenn nicht met_inya › wenn table_resolved (`ferry_inya`)
- +inya_after_said — wenn lounge_seen › wenn !inya_after_said (`ferry_inya`)
- Rowan erfährt gideon_5 („His deck is a row of guardians that punish whoever attacks first; he never attacks first.“) — wenn lounge_seen › wenn !inya_after_said › wenn nicht ferry_inya_won › wenn nicht ferry_table_settled › wenn … (`ferry_inya`)
- Rowan erfährt inya_x_dont_be_nice („After a loss she forbids anyone to be nice about it: "I'll cry, and I don't have time."“) — wenn lounge_seen › wenn !inya_after_said › wenn nicht ferry_inya_won › wenn nicht ferry_table_settled › wenn … (`ferry_inya`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — wenn lounge_seen › wenn !inya_after_said › wenn ferry_inya_won (`ferry_inya`)
- Affection inya +2 (Glad you helped) — wenn lounge_seen › wenn !inya_after_said › wenn ferry_inya_won (`ferry_inya`)
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“) — wenn lounge_seen › wenn !inya_after_said › wenn nicht ferry_inya_won › wenn nicht ferry_table_settled › wenn … (`ferry_inya`)
- inya erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_inya`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) (`deck_inya`)
- Affection inya +1 (Understood the plan) (`deck_inya`)
- kennt Deck von inya (`deck_inya`)
- +deck_known_inya (`deck_inya`)
- kennt Deck von inya (`post_inya`)
- +deck_known_inya (`post_inya`)
- Rowan erfährt inya_x_dont_be_nice („After a loss she forbids anyone to be nice about it: "I'll cry, and I don't have time."“) — wenn nicht !(s.duels["ferry_inya"]==="won") (`post_inya`)
- Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“) — wenn nicht !(s.duels["ferry_inya"]==="won") (`post_inya`)
- Affection inya +1 (Talked it through) (`post_inya`)
- +chat_inya_done — wenn nicht !(chat_inya_1 && chat_inya_2 && chat_inya_3 && chat_inya_x && (deck_known_inya || deck_skipped_iny… (`chat_inya`)
- lernt inya kennen (Inya Bell) — wenn nicht isle_inya_done (`isle_inya`)
- Rowan erfährt inya_x_bungalow3 („She has the bed by the door in Bungalow 3 of the Commons, under bunny bunting, and calls …“) — wenn nicht isle_inya_done (`isle_inya`)
- Rowan erfährt inya_x_be_asked („She hates being handled or spoken for; being asked first matters to her.“) — wenn nicht isle_inya_done › wenn ferry_table_lost && !inya_asked_first (`isle_inya`)
- Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“) — wenn nicht isle_inya_done › wenn ferry_inya_lost (`isle_inya`)
- Rowan erfährt inya_3 („She keeps a tally of every loss in the back of a notebook, with one line on what she shou…“), inya_like_3 („Carrots, radishes, anything crunchy shared from a paper bag“) — wenn nicht isle_inya_done (`isle_inya`)
- inya erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_inya_done › wenn placement_won || placement_lost (`isle_inya`)
- Notiz inya: „Has the bed by the door in bungalow 3 and calls it the best room she has ever had.“ — wenn nicht isle_inya_done (`isle_inya`)
- +isle_inya_done — wenn nicht isle_inya_done (`isle_inya`)
- Notiz inya: „Wants her rematch with you on a real table, not on a bed.“ — wenn nicht !!s.flags[P + "_done"] › wenn s.duels["ferry_inya"] === "won" (`chal_inya`)
- +chal_inya_no — wenn nicht !!s.flags[P + "_done"] › wenn s.duels["ferry_inya"] === "won" (`chal_inya`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn inya_shut_out && !inya_… (`chal_inya`)
- Affection inya +2 (Didn't go easy) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn inya_shut_out && !inya_… (`chal_inya`)
- Notiz inya: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn inya_shut_out && !inya_… (`chal_inya`)
- Notiz inya: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn inya_shut_out && !inya_… (`chal_inya`)
- +chal_inya_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn inya_shut_out && !inya_… (`chal_inya`)
- Rowan erfährt inya_habit („a one-word verdict ('Rude.') on a point she has just conceded“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- Affection inya +2 (Didn't go easy) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- Notiz inya: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- Notiz inya: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- +chal_inya_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- Rowan erfährt inya_like_1 („Being beaten honestly, and rematched immediately“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- Rowan erfährt inya_dislike_1 („Being let win, or 'going easy'“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.duels["ferry_inya"] === "won" › wenn nicht inya_shut_out && … (`chal_inya`)
- +chal_inya_no — wenn !!s.flags[P + "_done"] (`chal_inya`)

**Figuren (Anzahl Redezeilen):** inya (156)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `inya_engaged` → Logik in 00-world.js
- `inya_accepted_rowan` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“)
- weiß `inya_dislike_1` („Being let win, or 'going easy'“) → `date_inya` (Tag 5, „Das Date mit Inya“)
- `stepped_past_inya` → `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“)
- `inya_shut_out` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“), Logik in 00-world.js
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `inya_forgave` → `meet_gideon` (Tag 1, „Gideon Pryce am Tisch und vor den Domes“), `table_challenge_gideon` (Tag 1, „Rowan fordert Gideon“)
- `inya_has_tip` → `table_inya_vs_gideon` (Tag 1, „Inya gegen Gideon“)
- weiß `inya_3` („She keeps a tally of every loss in the back of a notebook, with one l…“) → `pl_r3_opponents` (Tag 1, „Pause 3 und danach: Gespräche“), Freetime inya
- weiß `inya_x_colonel` („She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pou…“) → `date_inya` (Tag 5, „Das Date mit Inya“), Freetime inya
- weiß `inya_x_rabbit_neighbor` („While she is away a neighbor looks after her rabbits from a laminated…“) → Freetime inya
- weiß `inya_x_likes_loud` („She likes loud: hearing the whole row from her bed is part of why the…“) → Freetime inya
<!-- GEN:END -->
