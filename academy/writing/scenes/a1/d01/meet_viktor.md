---
id: meet_viktor
title: Viktor – Kompass am Bug, Basislinie am Strand
day: 1
time: 
block: Fähre und Insel vor den Placements
strand: character
duty: optional
covers: [ferry_viktor, chat_viktor, isle_viktor, chal_viktor]
status: ok
---

# Viktor – Kompass am Bug, Basislinie am Strand

## Kurzfassung
Ganz vorn am Bug sitzt ein älterer Commons-Student mit Kompass, Seil und Karte und peilt die Insel an; Rowan lernt Viktor Hale kennen, der wenig sagt, die gedruckte Karte für falsch hält und ungelöste Todesfälle so ruhig erzählt wie den Wetterbericht. Auf der Insel steht Viktor an der Flutlinie der Commons-Bucht, vermisst sie und macht Rowan (oder einen Treibholzstock) zum Fixpunkt; ein Spiel lehnt er vor den Placements ab.

## Festgelegt
- Code-Szenen: `ferry_viktor` (Bug, an der Ankerwinde auf einer Festmacherleine), `chat_viktor` (Fragenmenü, auch später über Viktors Freetime-Hüllen), `isle_viktor` (Westende der Commons-Bucht, wo der Sand in schwarzen Fels übergeht; kann auch nach den Placements laufen), `chal_viktor` (lehnt immer ab).
- Viktor Hale: Commons, Bungalow 5, schlank, gebräunt, ein paar Jahre älter als die anderen (21, „Also late, in a different way“ – nur bei Option „Late“, `viktor_x_age_21`). Breiter grau-brauner Hut mit hellblauer Feder (Reiherfeder vom Kai „last night“, `viktor_x_heron_feather`), goldene Game-Design-Jacke mit grauem Kragen „worn like something borrowed“ (`viktor_x_gd_major`), Seil am Gürtel (Palstek auf Bucht, `viktor_x_rope_on_belt`), nasse Stiefel, Messingkompass, gefaltete gedruckte Inselkarte, Bleistiftstummel (`viktor_x_takes_bearings`).
- Erstbegegnung: Rowan lernt ihn sicher kennen, wenn er ihn an Bord anspricht (`met_viktor`). Viktor: „Three bearings, and you know where you are. Six, and you know whether the map does.“ Die Küste der Karte ist abgelaufen, das Innere „drawn from a boat, by a person who never went in“. Das Schiff fährt weiter westlich als geplant: „the reef is bigger than the map thinks.“
- Optional: Rowan bemerkt die Kerbe unter dem Rauch („Ask me at ten“, `viktor_notch`); nach 10:00 an Bord bestätigt Viktor sie (`viktor_notch_done`): „It isn't on this map.“ Auf der Insel: „So, a valley.“ (`viktor_x_notch`).
- Viktor liest an der fehlenden Jacke, dass Rowan „late, or … added“ ist (`rowan_x_no_jacket`). Erzählt er Fälle, setzt er Flags: „*Saltwren* crossing, sixty-one“ – Mädchen im gelben Ölzeug verschwunden, nur der Mantel kam an Land (`viktor_case_ferry`); „Kettlemoor Crater party“ – sechs an einer Strickleiter, oben durchgeschnitten, fünf schwören, unten gewesen zu sein (`viktor_case_crater`, nur wenn Rowan Eds Kraterplan verrät); „Pennick Strand“ – eine Spur hinaus zu einem Mann auf dem Fels, keine zurück, nicht seine Größe (`viktor_case_strand`, immer in `isle_viktor`). Rowan weiß: Viktor sammelt echte, ungelöste Mordfälle und erzählt sie flach als Warnung (`viktor_12`, `viktor_habit`).
- Mit Nathan/Baylee: Nathan fragt, ob er ein Pirat sei; Baylee erkennt den Knoten, Viktor fragt „You tie?“ – „Hay bales.“ (Haltung viktor→baylee +1).
- `chat_viktor`: Vermessungstrupps im Eis, dann in der Wüste (`viktor_4`); Familie ist tabu (Frage danach: Viktor −1). Deck „Sand“: Mumien, Flüche, ein Kamel, „Things that were buried“, gesammelt, nicht gebaut, er weiß, woher jede Karte stammt (`viktor_3`); Kamel von einem Mann am Wüstenhafen, der es als Lesezeichen für drei Jahre alte Gezeitentafeln nutzte. Tauschangebot lehnt er ab (−1). Er hebt auf, was „where they shouldn't be“ liegt (`viktor_x_picks_up_oddities`); kennt Rowan Georgies Federgeschichte, erzählt er sie Viktor (`georgie_x_feather_story`, Haltung viktor→georgie +1). Mit Ed (Bungalow 5): Ed fragte nach allen Knoten und band zwei aus dem Gedächtnis nach (`ed_like_4`); „He'll follow me. That kind does.“ (`viktor_x_expects_ed`); ggf. „Somebody goes first … Probably me.“ (`viktor_x_goes_first`).
- Insel (`isle_viktor`): Die Karte zeigt die Bucht viel zu breit, er hat sie abgeschritten (`viktor_2`); „Theirs is the one that's wrong.“ Der Rauch steigt bis zur Schulter senkrecht, dann nach Osten – „Before one walks where?“ – „Up.“ (`viktor_x_plans_climb`). Im Bungalow: Tasche aufs Bett, Seil auf die Tasche (`viktor_1`); Bett an der Tür, „for getting out fast … Different reasons.“ (`viktor_x_bunk_by_door`). Kennt er Rowan noch nicht: „You're Vance. From the roll call.“ Basislinie: 112 Schritte bis zum Fels mit Tang (`viktor_baseline`, sonst Treibholzstock `viktor_baseline_stick`); jenseits des Felsens wird der Sand bei Flut weich. Mama Odalys hat ihm zweimal gesagt, dass niemand allein isst („I'll try.“).
- Spiele: vor den Placements nie („Cards keep. Light doesn't. Ask me after dark“, `chal_viktor_no`, `viktor_dislike_6`).

## Ton
Karg und trocken; Viktor spricht in kurzen, sachlichen Sätzen ohne Gesichtsregung, Schweigen ist Zustimmung. Unterschwellig unheimlich durch die Mordfälle, die wie Sicherheitshinweise klingen; Rowan reagiert mit leiser Faszination.

## Offene Fäden
- Die Kerbe/das Tal unter dem Rauch, das auf keiner Karte steht; Viktors Plan, „up“ zu gehen.
- Die falsche gedruckte Karte (Insel-Inneres, Bucht zu breit) und Viktors eigene Vermessung (Dreieck mit Rowan als Punkt).
- Viktors Mordfall-Sammlung (Saltwren, Kettlemoor, Pennick Strand) als wiederkehrende Eigenheit.
- Ed folgt Viktor; Eds Kraterplan, Viktor will „go first“.
- Viktors verschwiegene Familie; „late, in a different way“.
- Spiel nur „after dark“.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2758 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_viktor` — 31-deck-a.js:1289 · ~989 Wörter
- `chat_viktor` — 31-deck-a.js:1433 · ~864 Wörter
- `isle_viktor` — 31-deck-a.js:1660 · ~832 Wörter
- `chal_viktor` — 46-isle-challenge.js:340 · ~73 Wörter

**Auslöser:**
- Platz `ferry_deck` (viktor) → `ferry_viktor`
- aufgerufen von `talkw_viktor_post_placement` in Freetime viktor
- aufgerufen von `talkw_viktor_evening1` in Freetime viktor
- aufgerufen von `talkw_viktor_day2` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@commons_kitchen` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@pool` in Freetime viktor
- aufgerufen von `talkw_viktor_day2@commons_beach` in Freetime viktor
- aufgerufen von `talkw_viktor_classes` in Freetime viktor
- aufgerufen von `talkw_viktor_club_fair` in Freetime viktor
- aufgerufen von `talkw_viktor_bonfire` in Freetime viktor
- aufgerufen von `talkw_viktor_town` in Freetime viktor
- aufgerufen von `talkw_viktor_beach` in Freetime viktor
- aufgerufen von `talkw_viktor_week2` in Freetime viktor
- aufgerufen von `talkw_viktor_tod` in Freetime viktor
- aufgerufen von `talkw_eve_viktor_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_viktor_evening1` in Freetime eve
- aufgerufen von `talkw_eve_viktor_day2` in Freetime eve
- aufgerufen von `talkw_eve_viktor_classes` in Freetime eve
- aufgerufen von `talkw_eve_viktor_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_viktor_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_viktor_town` in Freetime eve
- aufgerufen von `talkw_eve_viktor_beach` in Freetime eve
- aufgerufen von `talkw_eve_viktor_week2` in Freetime eve
- aufgerufen von `talkw_eve_viktor_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_ed` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht met_ed]; `meet_ed` (Tag 1, „Ed – an der Reling hängend, auf der Palme“) [wenn nicht isle_ed_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_ed)]; +3
- `met_viktor` ← `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `umb_rope` (Tag 7–8, „Wer hält ein Seil?“) [wenn nicht !!(s.flags || {})[k] › wenn nicht V(s, "umb_rope_day") ===…]; `umb_inquest` (Tag 3–19, „Die Leichenschau am Tischende“) [wenn nicht V(s, "umb_inq_day") === s.day › wenn nicht V(s, "umb_inq_n…]; `umb_field` (Tag 13, „Field Section I: das Ruinenfeld“); +2
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- weiß `odalys_x_house_rules` („Her Commons rules: nobody eats alone, nobody skips breakfast, quiet f…“) ← `ferry_docks` (Tag 1, „Anlegen, Quad und Einzug in Bungalow 7“); `row_lunch` (Tag 1, „Mittagessen bei Mama Odalys“); `supper_call` (Tag 1, „Willkommensessen bei Mama Odalys“); `day2_morning` (Tag 2, „Aufwachen und Pflichtfrühstück bei Mama“); +1

**Entscheidungen des Spielers:**
- `ferry_viktor` Auswahl [wenn nicht met_viktor]
  - „"What does the compass say?"“ → Affection viktor +2 (Asked about the bearing)
  - „Stand at the rail near him and say nothing for a while.“ → Rowan erfährt viktor_like_3 („People who can keep quiet on a trail“); Affection viktor +2 (Kept quiet first)
  - „"Is this the quiet end of the ship? I've been looking for one."“ → Affection viktor +1 (Wanted quiet too)
- `ferry_viktor` Auswahl [wenn nicht met_viktor]
  - „"And does it?"“ → Affection viktor +1 (Asked the next question)
  - „"You know it's a card academy we're going to?"“ → Rowan erfährt viktor_x_deck_under_rope („He keeps his deck at the bottom of his bag, under the rope: 'The rope gets used more.'“); +viktor_said_deck; Affection viktor +1 (Took the joke)
  - „Look where the third line points. "What is that notch?"“ (nur wenn s.minutes<585) → Rowan erfährt viktor_x_notch („He found a notch in the island's outline that the printed map does not show; by ten it ha…“); +viktor_notch; Affection viktor +2 (Looked where he pointed)
- `ferry_viktor` Auswahl [wenn nicht met_viktor]
  - „"They're issuing it when we land. The letter says I'll be conspicuous until then."“ → Rowan erfährt viktor_12 („He collects true crime: strange, unsolved murder cases that he tells flat, like a weather…“), viktor_habit („'Mm.' as a complete answer. He is a true-crime collector: he drops a strange, unsolved mu…“); +viktor_case_ferry; Notiz vikt…
  - „"Late. You don't look as if you came straight from school either."“ → Rowan erfährt viktor_x_age_21 („He is twenty-one, older than the rest of the first-years, and came 'late, in a different …“)
- `ferry_viktor` Auswahl [wenn met_viktor]
  - „"Mind if I sit a while?"“ (nur wenn !chat_viktor_done)
  - „"I'll leave you the horizon."“
- `chat_viktor` Auswahl [Option „"The rope, the compass, the boots. You didn't learn any of that at a card table."…]
  - „"Survey crews. Did you get into that through family?"“ → Affection viktor -1 (Asked about family)
  - „"Ice, and then desert. That's an odd pair."“ → Affection viktor +1 (Let him finish)
  - „"And after that, a volcano with a school on it. Why here?"“ → Affection viktor +1 (Didn't push)
- `chat_viktor` Auswahl [Option „"And the cards? You must have a deck somewhere."“ › wenn !chat_viktor_2]
  - „"Where did you get the camel?"“ → Affection viktor +2 (Asked where, not what)
  - „"That's not how anybody builds a deck."“ → Affection viktor +1 (Said it straight)
  - „"I've got spares, if you want to trade a few of those for something stronger."“ → Affection viktor -1 (Offered to trade them away)
- `chat_viktor` Auswahl [Option „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fear at all."…]
  - „"Is that a problem?"“
  - „"Not your problem. He's old enough to look after himself."“
  - „"He wants to walk down into the crater. He told me before he'd told me his name."“ (nur wenn ABOARD(s) || !!(s.scenesDone && s.scenesDone["ferry_" + id])) → viktor erfährt von Rowan ed_x_crater_plan („He means to walk down into the volcano's crater, and is taking names of who will come.“); Rowan erfährt viktor_x_goes_first („Wherever Ed means to climb down, Viktor means to go first and see whether it holds, and t…
- `chat_viktor` Auswahl
  - „"The rope, the compass, the boots. You didn't learn any of that at a card table."“ (nur wenn !chat_viktor_1) → Rowan erfährt viktor_4 („He has worked on survey crews on a northern ice sheet and in a southern desert and can sl…“); +chat_viktor_1; Notiz viktor: „Worked on survey crews in ice and in desert before he came to the Academy.“
  - „"And the cards? You must have a deck somewhere."“ (nur wenn !chat_viktor_2) → Rowan erfährt viktor_3 („He plays a pile of cards he has found, traded or dug up, and remembers where each came fr…“); +chat_viktor_2; Notiz viktor: „Plays a pile of desert cards he has collected one at a time. Remembers where each one cam…“
  - „"The feather in your hatband. Is that from somewhere too?"“ (nur wenn !chat_viktor_3) → Rowan erfährt viktor_x_heron_feather („The pale-blue feather in his hatband is a heron's, picked up on the quay because everyone…“); +chat_viktor_3; Notiz viktor: „Picks up things that are where they should not be. The feather in his hat came off the qu…“
  - „"Bungalow five. You're sharing with Ed, then. The hat, the rail, no fear at all."“ (nur wenn met_ed&&!chat_viktor_4) → Rowan erfährt ed_like_4 („Rope, knots, a good pocket knife“); Rowan erfährt viktor_x_expects_ed („He expects his roommate Ed to follow him around the island, and calls him 'a second water…“); +chat_viktor_4; weiß von Beziehung ed–viktor; +rel_ed_viktor; Notiz…
  - „"I'll let you get back to your bearings."“
- `isle_viktor` Auswahl [wenn nicht isle_viktor_done]
  - „"The Academy office must have a proper survey map. You could just ask them."“ → Affection viktor -1 (Sent him to the office)
  - „"Everybody else on this beach is looking at the sea."“ → Rowan erfährt viktor_x_plans_climb („He is reading the winds over the volcano because he means to walk up it.“); Affection viktor +2 (Looked the same way)
  - „"Have you been inside your bungalow at all?"“ → Rowan erfährt viktor_1 („He is almost never in bungalow 5; his bed is made and unslept in, with a rope coiled on i…“); Rowan erfährt viktor_x_bunk_by_door („He took the bunk by the door of Bungalow 5, like Ed, for getting out fast, but for differ…“); Affectio…
  - „"Mama Odalys says nobody eats alone. Supper's at six."“ (nur wenn KNOWS(s, "odalys_x_house_rules"))
- `isle_viktor` Auswahl [wenn nicht isle_viktor_done]
  - „Go and stand by the rock.“ → +viktor_baseline; Affection viktor +2 (Stood where he asked)
  - „"I'd help, but I said I'd meet somebody. Another time?"“ → +viktor_baseline_stick
  - „"What am I, if I stand there?"“ → +viktor_baseline; Affection viktor +1 (Asked, then did it)
- `isle_viktor` Auswahl [wenn nicht isle_viktor_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["cha…]
  - „Challenge Viktor to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the tide line.“
- `isle_viktor` Auswahl [wenn isle_viktor_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + …]
  - „Challenge Viktor to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the tide line.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt viktor_x_rope_on_belt („He carries a coil of real climbing rope at his belt.“), viktor_x_gd_major („He is in Game Design (gold jacket) and wears the jacket like something borrowed.“) — wenn nicht met_viktor (`ferry_viktor`)
- Rowan erfährt viktor_x_takes_bearings („He takes compass bearings on the island and corrects the printed map with them.“) — wenn nicht met_viktor (`ferry_viktor`)
- Rowan erfährt viktor_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Tomi.“) — wenn nicht met_viktor (`ferry_viktor`)
- lernt viktor kennen (Viktor Hale) — wenn nicht met_viktor (`ferry_viktor`)
- nathan bezeugen viktor_x_rope_on_belt („He carries a coil of real climbing rope at his belt.“) — wenn nicht met_viktor › wenn follow_nathan (`ferry_viktor`)
- Rowan erfährt viktor_like_4 („Practical competence: knots, first aid, reading weather“) — wenn nicht met_viktor › wenn follow_nathan&&follow_baylee (`ferry_viktor`)
- Haltung viktor→baylee +1 (Baylee knew a good knot when he saw one) — wenn nicht met_viktor › wenn follow_nathan&&follow_baylee (`ferry_viktor`)
- viktor erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_viktor (`ferry_viktor`)
- viktor erfährt von Rowan ed_4 („He cannot hear a warning without wanting to go and look.“) — wenn nicht met_viktor › wenn met_ed (`ferry_viktor`)
- Rowan erfährt ed_4 („He cannot hear a warning without wanting to go and look.“) — wenn nicht met_viktor › wenn met_ed (`ferry_viktor`)
- $ferry_talked += 1 — wenn nicht met_viktor (`ferry_viktor`)
- Notiz viktor: „Older than the other first-years. Takes compass bearings on the island and checks the pri…“ — wenn nicht met_viktor (`ferry_viktor`)
- +viktor_notch_done — wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600 (`ferry_viktor`)
- Rowan erfährt viktor_x_notch („He found a notch in the island's outline that the printed map does not show; by ten it ha…“) — wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600 (`ferry_viktor`)
- Affection viktor +1 (Came back at ten) — wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600 (`ferry_viktor`)
- Notiz viktor: „Found a notch in the island's outline that the printed map does not show.“ — wenn met_viktor › wenn viktor_notch&&!viktor_notch_done&&s.minutes>=600 (`ferry_viktor`)
- +chat_viktor_done — wenn ABOARD(s)&&chat_viktor_1&&chat_viktor_2&&chat_viktor_3&&(chat_viktor_4||!met_ed) (`chat_viktor`)
- +chat_viktor_done — wenn ASHORE(s)&&chat_viktor_1&&chat_viktor_2&&chat_viktor_3&&(chat_viktor_4||!met_ed) (`chat_viktor`)
- Rowan erfährt viktor_x_notch („He found a notch in the island's outline that the printed map does not show; by ten it ha…“) — wenn nicht isle_viktor_done › wenn met_viktor&&viktor_notch_done (`isle_viktor`)
- Rowan erfährt viktor_x_notch („He found a notch in the island's outline that the printed map does not show; by ten it ha…“) — wenn nicht isle_viktor_done › wenn met_viktor&&viktor_notch&&!viktor_notch_done (`isle_viktor`)
- viktor erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_viktor_done › wenn !met_viktor (`isle_viktor`)
- Rowan erfährt viktor_x_dorm („He lives in Bungalow 5 in the Commons, with Ed and Tomi.“) — wenn nicht isle_viktor_done › wenn !met_viktor (`isle_viktor`)
- lernt viktor kennen (Viktor Hale) — wenn nicht isle_viktor_done (`isle_viktor`)
- Rowan erfährt viktor_2 („He is drawing his own map of the island and it is better than the official one.“) — wenn nicht isle_viktor_done (`isle_viktor`)
- Rowan erfährt viktor_x_placements_polite („He went to his placements only because it seemed polite; the light was better on the beac…“) — wenn nicht isle_viktor_done › wenn placement_done (`isle_viktor`)
- Rowan erfährt viktor_12 („He collects true crime: strange, unsolved murder cases that he tells flat, like a weather…“), viktor_habit („'Mm.' as a complete answer. He is a true-crime collector: he drops a strange, unsolved mu…“) — wenn nicht isle_viktor_done (`isle_viktor`)
- +viktor_case_strand — wenn nicht isle_viktor_done (`isle_viktor`)
- Notiz viktor: „Collects real, unsolved murder cases and tells them flat, as warnings.“ — wenn nicht isle_viktor_done (`isle_viktor`)
- Notiz viktor: „Spent the first day pacing out the Commons cove and correcting the printed map. Looks at …“ — wenn nicht isle_viktor_done (`isle_viktor`)
- +isle_viktor_done — wenn nicht isle_viktor_done (`isle_viktor`)
- Rowan erfährt viktor_habit („'Mm.' as a complete answer. He is a true-crime collector: he drops a strange, unsolved mu…“) — wenn nicht !!s.flags[P + "_done"] (`chal_viktor`)
- Rowan erfährt viktor_dislike_6 („Waste of daylight“) — wenn nicht !!s.flags[P + "_done"] (`chal_viktor`)
- Notiz viktor: „Will play cards after dark, he says, when there is nothing left to look at.“ — wenn nicht !!s.flags[P + "_done"] (`chal_viktor`)
- +chal_viktor_no — wenn nicht !!s.flags[P + "_done"] (`chal_viktor`)
- +chal_viktor_no — wenn !!s.flags[P + "_done"] (`chal_viktor`)

**Figuren (Anzahl Redezeilen):** viktor (100), baylee (2), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `viktor_notch` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- weiß `viktor_2` („He is drawing his own map of the island and it is better than the off…“) → Freetime viktor
<!-- GEN:END -->
