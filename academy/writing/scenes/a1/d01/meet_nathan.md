---
id: meet_nathan
title: Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
thread: wildcard
covers: [ferry_nathan, bungalow_nathan, shop_nathan, chat_nathan, chal_nathan]
status: ok
---

# Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch

## Kurzfassung
An Bord spricht Rowan Nathan erneut an: Kennt Nathan das Geheimnis noch nicht, erzählt er von der Tintenzeile „Vance, R. — Wildcard“ und Rowan kann es ihn erraten lassen, es gestehen oder schweigen. Ist es schon heraus, beichtet Nathan, wem er es erzählt hat, bzw. freut sich, Rowans Zimmergenosse zu sein. Dazu Kennenlernfragen (Familie, „Nathan, SHUT UP“, Marcy, Evidence-Notizbuch), Rowans Deck-Analyse der War Counselors und im Bungalow 7 sein „base“ aus Socken und ein Spiel vor den Placements.

## Festgelegt
- Code-Szenen: `ferry_nathan` (Vordeck), `bungalow_nathan` (Bungalow 7, vor 13:30), `shop_nathan` (Deckgespräch), `chat_nathan` (Fragenmenü), `chal_nathan` (Herausforderung bis 13:00). `chat_nathan`/`shop_nathan` laufen auch später über Nathans Freetime-Hüllen (nach den Placements bis Woche 2, Truth or Dare).
- Listen-Beat (nur wenn das Schiff es noch nicht weiß und Nathan nichts ahnt): Nathan liest alles, was an Wänden hängt (`nathan_x_reads_walls`), kennt die Liste (37 getippte Namen + eine Tintenzeile; hat Rowan sie selbst gelesen, `read_passenger_list`, setzt Nathan das voraus), es gibt einen Wettpool auf den Lounge-Bänken. `nathan_read_list` setzt dieser Beat bewusst nicht: Das Flag heißt „Nathan hat es aus der Liste erschlossen und herumerzählt“ (Prolog; Tell-Beat „Eleven people“), hier behält er es für sich. Rowan lässt ihn raten („Could be Ro—“, Nathan +2) oder gesteht („Please don't announce it yet“, Nathan +1) → Nathan und Baylee wissen es (`rowan_x_wildcard`, `told_wildcard`, `nathan_inked`), Nathan verspricht, es bis zum Anlegen zu halten (er hält es tatsächlich). Oder Rowan schweigt („Who's your money on?“, `nathan_bet_test`): Nathan hat vier Münzen auf „he's not on the boat“ gesetzt (`nathan_x_bet_no_wildcard`; Theorie: Professorenkind in falscher Jacke oder Köder).
- Tell-Beat (Schiff weiß es, Nathan hat die Liste in `ferry_prologue` gelesen): „Eleven people know you're the Wildcard. I counted.“ Nathan weiß, dass er zuerst hätte fragen müssen („my mom says that's the wrong order“). Varianten: Die elf → Victoria („how quaint“) und Magnus (fragte nach Rowans Win-Rate, Nathan sagte „a hundred“, will auf „ninety“ korrigieren) wissen es; oder „let me say the next bit myself“; oder „Eleven is a lot“ → Nathan schreibt ASK auf den Handrücken (`nathan_x_ask_first`, weiß `rowan_x_no_fanfare`).
- Heard-Beat (Schiff weiß es, Nathan nicht von Rowan): Nathan staunt, dass er neben „the INK guy“ stand (ggf. hat „the glove guy“ Rowan in der Lounge vorgelesen); falls er es hielt: „It wasn't me! … ask Baylee!“ – Baylee: „He held it. It was hard to watch.“ Nathan erzählt allen nur, dass Rowan sein Zimmergenosse ist. Bei „I'd have liked a bit longer“: Nathan will jeden anschreien, der es gemein sagt (`nathan_5`).
- Nach drei Fährgesprächen (`ferry_talked` ≥ 3): Nathan hat gezählt, wie viele Leute Rowan trifft (Baylee „wettete“ nicht – „I nod.“).
- Deck (`shop_nathan`): War Counselors mit sechs „dudes“ (Censpartan, Cykyran, Gorinthian, Harpthenean, Minocrete, Thebinxan), jeder stärker pro Counselor im Spiel; War Chest/Gathering Place; Schwäche: Over-commit gegen einen Sweep. Rowan rät, einen Counselor auf der Hand zu halten. Nathan und Baylee wissen, dass Rowan Decks wie eine Einkaufsliste herunterbetet (`rowan_x_reads_decks`), ggf. dass er online spielt (`rowan_x_plays_online`).
- `chat_nathan`-Wissen: Notizbuch „EVIDENCE“ (dreifach unterstrichen) mit Gummiband. Aus Brinehaven, Hafenstadt; dritter von vier Brüdern: Dom (den er nicht verprügeln kann), Nicky, Nathan, Paulie (elf) – ein Bad, winziger Esstisch (`nathan_3`, `nathan_x_brothers`); ggf. wissen Nathan und Baylee, dass Rowan Einzelkind ist und bei einer Tante lebt (`rowan_x_only_child`). Zu Hause ist er „Nathan, SHUT UP“ und will „a different word“ werden (`nathan_x_shut_up`); Mutter weint auch bei Suppenwerbung (`nathan_x_mom_cries`); ggf. nennt Baylee ihn „Friendly“ (Haltung nathan→baylee +1, Nathan +3). „HI, MARCY“-Busgeschichte mit zwölf: Der ganze Bus grüßte einen Monat lang zurück; er grüßt trotzdem immer zuerst (`nathan_x_marcy`). Evidence-Seite 1: geheimes viertes Major, weil 38 nicht durch drei geht (`nathan_6`, ggf. Farbe „Green“); auch eine Bigfoot-Seite; „The guy in the cowboy hat believes me“ (Ed, `nathan_x_ed_believer`).
- Bungalow 7: Nathan kippt seine Tasche auf die Decke und baut eine „BASE“ aus Sockenstapeln; Insel ist „LOUD“ (Meer, Geckos, Baylees Atmen). Herausforderung bezieht sich auf ein früheres Bettduell (`bed_duel`: Fenster gewonnen/verloren); bei Niederlage Rowans ist Baylee „witness“.
- Rowan kennt Nathan sicher schon aus `ferry_prologue`; keine Neuvorstellung.

## Ton
Laut, überdreht, in Großbuchstaben, aber mit plötzlichen leisen Stellen (der Lacher, der zu früh aufhört; zwei Sekunden Stille bei „Friendly“). Nathan trägt, Baylee setzt trockene Einzeiler, Rowan ist der ruhige Gegenpol.

## Offene Fäden
- Nathans Versprechen, das Wildcard-Geheimnis bis zum Anlegen zu halten (`nathan_inked`).
- Nathans erfundene „hundred/ninety“-Win-Rate bei Magnus; Victorias „how quaint“.
- „ASK“ auf dem Handrücken: Nathan fragt künftig zuerst.
- „A different word“ statt „Nathan, SHUT UP“ (ggf. „Friendly“).
- Evidence-Notizbuch: viertes Major (grün), Bigfoot; Ed glaubt ihm.
- Marcy („She married nobody. I checked.“).
- Rowans Rat, einen Counselor auf der Hand zu behalten.
- Widerspruch: Nathan setzt hier vier Münzen, in `lounge_galley` besitzt er nur einen Knopf.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (5, zusammen ~2697 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_nathan` — 31-deck-a.js:8 · ~990 Wörter
- `bungalow_nathan` — 46-isle-challenge.js:746 · ~123 Wörter
- `shop_nathan` — 31-deck-a.js:314 · ~313 Wörter
- `chat_nathan` — 31-deck-a.js:157 · ~1088 Wörter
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
- `nathan_lounge_learned` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves › wenn nicht !(follow_nathan) › wenn !sh…]
- `nathan_read_list` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]
- `read_passenger_list` ← `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“)
- `ship_knows_wildcard` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ship_figures_it_out` (Tag 1, „Das Schiff rechnet es aus“); `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- $ferry_talked ← `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht met_ed]; `meet_viktor` (Tag 1, „Viktor – Kompass am Bug, Basislinie am Strand“) [wenn nicht met_viktor]; `meet_mikoto` (Tag 1, „Mikoto – Möwe, Listen und Ebi“) [wenn nicht met_mikoto]; `meet_branden` (Tag 1, „Branden – Rettungsring, Champion, Nemesis“) [wenn nicht met_branden]; +36

**Entscheidungen des Spielers:**
- `ferry_nathan` Auswahl [wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat]
  - „"Nathan. What do you think the R stands for?"“ → nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); +told_wildcard; +nathan_inked; Affection nathan +2 (Let him work it out)
  - „"That's me, Nathan. Vance, R. Please don't announce it yet."“ → nathan, baylee bezeugen rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the…“); +told_wildcard; +nathan_inked; Affection nathan +1 (Told him first)
  - „"Who's your money on?"“ → Rowan erfährt nathan_x_bet_no_wildcard („He bet four Smug Coins in the lounge pool that the Wildcard was not on the boat at all.“); +nathan_bet_test
- `ferry_nathan` Auswahl [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_knows_wildc…]
  - „"What did the eleven say?"“ → victoria erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“); magnus erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh ho…
  - „"It's all right. Just let me say the next bit myself."“ → Affection nathan +2 (Fair deal)
  - „"Eleven is a lot of people, Nathan."“ → Rowan erfährt nathan_1 („He says whatever he is thinking, at full volume, and is honestly surprised when it lands …“); nathan erfährt von Rowan rowan_x_no_fanfare („He would rather his news were not shouted from the rooftops; as Nathan puts it, he is not…“); …
- `ferry_nathan` Auswahl [wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_knows_wildc…]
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
- +nathan_list_beat — wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat (`ferry_nathan`)
- Rowan erfährt nathan_x_reads_walls („He reads everything posted on a wall, down to the ferry's passenger list that nobody else…“) — wenn !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat (`ferry_nathan`)
- +nathan_tell_beat — wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_knows_wildcard&&!nathan_tell_be… (`ferry_nathan`)
- nathan erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_knows_wildcard&&!nathan_tell_be… (`ferry_nathan`)
- Rowan erfährt nathan_x_tells_everyone („He cannot keep news to himself; whatever he hears, the whole boat hears.“) — wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn ship_knows_wildcard&&!nathan_tell_be… (`ferry_nathan`)
- +nathan_count_beat — wenn nicht !ship_knows_wildcard&&!nathan_inked&&!nathan_list_beat › wenn nicht ship_knows_wildcard&&!nathan_t… (`ferry_nathan`)
- +nathan_room_talked — wenn nicht nathan_room_talked (`bungalow_nathan`)
- Rowan erfährt nathan_deck („Plays War Room (War Counselors).“) (`shop_nathan`)
- nathan, baylee bezeugen rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point und…“) (`shop_nathan`)
- +shop_nathan_done (`shop_nathan`)
- +chat_nathan_intro (`chat_nathan`)
- +chat_nathan_done — wenn chat_nathan_1&&chat_nathan_2&&chat_nathan_3&&chat_nathan_x&&shop_nathan_done (`chat_nathan`)
- Affection nathan +1 (Warmed up with him) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_nathan`)
- Notiz nathan: „Played you in bungalow 7 before the placements, and lost loudly.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_nathan`)
- Affection nathan +2 (Let him have a witness) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_nathan`)
- Notiz nathan: „Beat you in bungalow 7 before the placements, with Baylee as witness.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_nathan`)
- +chal_nathan_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_nathan`)
- +chal_nathan_no — wenn !!s.flags[P + "_done"] (`chal_nathan`)

**Figuren (Anzahl Redezeilen):** nathan (93), baylee (14)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `told_wildcard` → `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“), `meet_livvie` (Tag 1, „Livvie zählt Zimtschnecken“), `meet_ashton` (Tag 1, „Ashton und die Rosen an der Reling“), `meet_cas` (Tag 1, „Cas kommentiert das Heck“), `meet_sunny` (Tag 1, „Sunny auf der Reling“)
- `nathan_inked` → `bridge_list` (Tag 1, „Die Passagierliste am Ruderhaus“), `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- `nathan_tell_beat` → `freya_night` (Tag 5–26, „Erste Nacht bei Freya und Nathans Verhör“)
- weiß `nathan_3` („He is one of four brothers from Brinehaven, a harbor town, and grew u…“) → Freetime nathan
- weiß `nathan_6` („He believes in aliens, bigfoot and a secret fourth major, and has a n…“) → Freetime nathan
<!-- GEN:END -->
