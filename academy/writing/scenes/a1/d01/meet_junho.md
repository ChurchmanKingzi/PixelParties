---
id: meet_junho
title: Jun-ho schreibt die Messingplakette neu
day: 1
time: 
block: Fähre (Lounge) / Insel vor den Placements
strand: character
duty: optional
covers: [ferry_junho, chat_junho, isle_junho, chal_junho]
status: ok
---

# Jun-ho schreibt die Messingplakette neu

## Kurzfassung
Am Fenster der Lounge nennt Jun-ho Rowan „the edge case“: die Plakette „WINNER STAYS“ sei an diesem Morgen auf vier Arten gelesen worden, und er schreibt sie ungefragt neu. Rowan liest seine Fassung als Betroffener gegen, bekommt dafür eine Notiz über seine Hand an der linken Tasche und kann über Hüllenfarben, Notizen als Freundlichkeit und Jun-hos Zimmerdokument reden. An Land sitzt Jun-ho am Brunnen des Quad und entwirft einen Namensindex für das Ladder-Brett.

## Festgelegt
- Park Jun-ho: goldene Jacke (Game Design), glatt gebügelter blauer Kragen, Rare Hall Zimmer 102; Stylus hinterm Ohr, Tablet, fünf identische Deckboxen in einer geraden Reihe, die er zurechtrückt, obwohl sie gerade sind. Denkt in Versionen und „Patches“ („Patch one: name first, review second.“). Kann Ironie schlecht lesen – „I do better with plainly.“
- Seine Lesarten der Plakette: Sieger behält den Platz (einzige im Text); wählt den nächsten Gegner; nennt einen Einsatz; nennt eine Bedingung „such as a person on the stairs“. Version vier: „The winner keeps the seat. Whoever has waited longest plays next. Nothing is at stake unless both agree.“
- Rowans Lektüre: Lücke „Wer hat am längsten gewartet?“ benannt → Version fünf mit „in the order they arrived, which each says aloud“ (`junho_v5`, +3; die Zeile übersteht bis Version neun); „clear“ (+1; zu lang, wird scheitern); „finished“ (+2; ein Wort, das er nirgends an einer Sache findet).
- Jun-ho weiß, dass Rowan zu den Commons gehört und noch keine Jacke hat. Seine Notiz an Rowan (ablehnbar): Rowan legt die Hand auf die linke Tasche (das Deck), seit dem Outing bzw. seit der Treppe achtmal – Jun-ho weiß von dieser Geste.
- Ist Nathan dabei: „Can you fix the STAIRS?“, Baylee: „Just the sign, Nathan.“ (beide wissen dann von der neuen Plakette).
- Später an Bord: Version sieben, kürzer, „I think it is worse“.
- Langes Gespräch (`chat_junho`): Hüllen nach Funktion – rot entfernt, blau zieht, grün erzeugt Ressourcen, gelb gewinnt, die durchsichtige Box (unklassifiziert) ist die vollste; Karten, die zwei Dinge tun, sind der Fehler im System. Eine genaue Notiz ist für ihn die freundlichste Gabe; seine Mutter führt eine Paukschule, Zeugnisse wurden beim Abendessen vorgelesen („It felt attended to.“). Rowan kann ihm raten, die gute Zeile zuerst zu sagen. Zimmergenosse „a Teobalt“; Jun-ho hat vorab ein gemeinsames Dokument mit Überschriften (Light, Noise, Shelves, Feedback) entworfen. Kennt Rowan Teobalt, erzählt er vom Klemmbrett (`rel_junho_teobalt`). Hat Eloise von den Deckeln erzählt (`eloise_said_lids`): Jun-ho sah ihr Bild lange an, hatte keine Notizen – zum ersten Mal – und schraubte die Deckel zu.
- An Land (`isle_junho`, Quad-Brunnen: Bronzefigur, die Bronzekarten wirft): Plakette Version neun, auf der Gangway dem Kapitän übergeben („He said 'right', and put it in his pocket.“). Das Ladder-Brett unter dem Uhrturm zeigt 106 Namen der oberen Jahrgänge nach Rang; morgen früh kommt der erste Jahrgang dazu, 144. Jun-ho entwirft einen Index nach Nachnamen. Er war nie am Ende einer Liste und findet das erholsam. Teobalt Fullington gab das Zimmerdokument binnen einer Stunde mit elf nummerierten Kommentaren zurück – „I have never been so content.“ Rowan wurde beim Appell verlesen („Vance, from the roll call“; „Like a full stop“).
- `chal_junho` (bis 13:00, einmal): spielt mit der aktuellen Version seines Decks (die anderen vier Boxen sind ältere Versionen) auf einem gefalteten Taschentuch.

## Ton
Präzise, freundlich-sachliche Komik aus Jun-hos technischer Sprache für Gefühle; kurze Momente echter Verletzlichkeit (Paukschule, „Him also“). Ruhiges Tempo; Jun-ho trägt.

## Offene Fäden
- Die neue Plakette liegt beim Kapitän in der Tasche.
- Jun-hos Namensindex für das Ladder-Brett (nicht eingereicht).
- Jun-hos „no notes“ zu Eloises Bild; Beziehung zu Teobalt (`rel_junho_teobalt`).
- Ob Rowan seine Hand-an-der-Tasche-Geste ablegt.

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (4, zusammen ~2542 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_junho` — 34-lounge-b.js:1318 · ~855 Wörter
- `chat_junho` — 34-lounge-b.js:1436 · ~919 Wörter
- `isle_junho` — 34-lounge-b.js:2160 · ~611 Wörter
- `chal_junho` — 46-isle-challenge.js:473 · ~157 Wörter

**Auslöser:**
- Platz `ferry_lounge` (junho) → `ferry_junho`
- aufgerufen von `talkw_junho_post_placement` in Freetime junho
- aufgerufen von `talkw_junho_evening1` in Freetime junho
- aufgerufen von `talkw_junho_day2` in Freetime junho
- aufgerufen von `talkw_junho_day2@card_shop` in Freetime junho
- aufgerufen von `talkw_junho_day2@main_gate` in Freetime junho
- aufgerufen von `talkw_junho_day2@student_lounge` in Freetime junho
- aufgerufen von `talkw_junho_day2@rare_lobby` in Freetime junho
- aufgerufen von `talkw_junho_classes` in Freetime junho
- aufgerufen von `talkw_junho_club_fair` in Freetime junho
- aufgerufen von `talkw_junho_bonfire` in Freetime junho
- aufgerufen von `talkw_junho_town` in Freetime junho
- aufgerufen von `talkw_junho_beach` in Freetime junho
- aufgerufen von `talkw_junho_week2` in Freetime junho
- aufgerufen von `talkw_eve_junho_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_junho_evening1` in Freetime eve
- aufgerufen von `talkw_eve_junho_day2` in Freetime eve
- aufgerufen von `talkw_eve_junho_classes` in Freetime eve
- aufgerufen von `talkw_eve_junho_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_junho_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_junho_town` in Freetime eve
- aufgerufen von `talkw_eve_junho_beach` in Freetime eve
- aufgerufen von `talkw_eve_junho_week2` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_junho` ← `or_hall` (Tag 2, „Orientation in der Kowalczyk Lecture Hall“) [wenn nicht s.minutes > T_START › wenn s.vars.or_seat === k]; `mn_background` (Tag 11, „Jun-ho, Mikoto, Fiona und Sammy im Publikum“); Freetime junho [wenn !s.flags["met_" + id]]; Freetime junho [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; +2
- `rowan_singled_out` ← `lounge_first` (Tag 1, „Die Lounge und der Tisch mit dem Messingrand“) [wenn nicht inya_waits_nerves]
- `eloise_said_lids` ← `meet_eloise` (Tag 1, „Eloise malt den Salon“) [wenn nicht met_eloise]
- `met_teobalt` ← `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht met_teobalt]; `meet_teobalt` (Tag 1, „Teobalt und die Ausladeordnung“) [wenn nicht isle_teobalt_done]; `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_teobalt)]; `tf_notice` (Tag 2–3, „Teobalts Bungalow-Liste und die goldene Spalte“) [wenn !met_teobalt]; +7
- weiß `junho_habit` („announcing a small change in his own behavior as a numbered 'patch'“) ← Freetime junho [wenn !s.flags["met_" + id]]; Freetime junho [wenn nicht !!(s.flags || {})[k] › wenn !(s.flags || {})["met_" + id]]; Freetime junho [wenn nicht !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) ›…]; Freetime junho [wenn !!H && !!H.at_ && !!H.place(id, s) && !H.at_(id, lid)(s) › wenn …]
- weiß `junho_x_room_doc` („Before meeting his roommate he drafted a shared document for their ro…“) ← (Motor/Hülle oder nie gesetzt)

**Entscheidungen des Spielers:**
- `ferry_junho` Auswahl [wenn nicht met_junho]
  - „"I've been called worse today. What are you doing to it?"“ → Rowan erfährt junho_5 („He cannot leave a thing that is ninety-nine per cent right alone.“)
  - „"Four ways? I only counted two."“ (nur wenn rowan_singled_out) → Affection junho +1 (Counted with him)
  - „"It's a brass plate. It's been fine for years, hasn't it?"“
- `ferry_junho` Auswahl [wenn nicht met_junho]
  - „"'Whoever has waited longest.' Who decides that? Nobody queues at a card table. They stand round it two deep."“ → Rowan erfährt junho_like_2 („Being given feedback, specific and kind“); Affection junho +3 (Gave a specific note); +junho_v5
  - „"It's clear. I'd have known where I stood."“ → Affection junho +1 (Read it properly)
  - „"It's good. I'd call that finished."“ → Rowan erfährt junho_like_4 („Someone saying 'this is finished' and meaning it“); Affection junho +2 (Said 'finished')
- `ferry_junho` Auswahl [wenn nicht met_junho › Option „"Go on."“]
  - „"It was useful. I just thought nobody had noticed."“ → Affection junho +2 (Took the note)
  - „"The part where you counted. Eight."“ → Affection junho +2 (Told him which line)
- `ferry_junho` Auswahl [wenn nicht met_junho]
  - „"Go on."“ → junho erfährt von Rowan rowan_x_checks_pocket („He keeps touching the deck in his pocket, as if checking it is still there.“)
  - „"Not today. I've had enough notes for one morning."“ → Affection junho +1 (Was told plainly)
- `ferry_junho` Auswahl [wenn met_junho]
  - „"Leave the plate a minute. I've a question about the boxes."“ (nur wenn !chat_junho_done)
  - „"Then go back to six."“
- `chat_junho` Auswahl [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) && (chat_junho_2 || !…]
  - „"Mine are all in one shoebox. I just sort of know where things are."“ → Rowan erfährt junho_dislike_5 („Unlabeled things“)
  - „"And the clear ones?"“
  - „"What happens when a card does two things?"“ → Affection junho +3 (Found the fault)
  - „"That's the tidiest thing I've seen all day."“ → Affection junho +1 (Liked the system)
- `chat_junho` Auswahl [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) && (chat_junho_2 || !…]
  - „"And did it feel kind? At dinner?"“ → Affection junho +2 (Asked the real question)
  - „"Oh, great. I can't wait to get mine."“ → Rowan erfährt junho_dislike_3 („Sarcasm he has to decode“)
  - „"Then here's one back: say the good line first."“ → Affection junho +3 (Gave him a note)
  - „"Most people will only hear the criticism."“ → Rowan erfährt junho_like_6 („Being told plainly when he has hurt someone“); Affection junho +1 (Promised to say)
- `chat_junho` Auswahl [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) && (chat_junho_2 || !…]
  - „"Honestly, it's fine. Leave the headings — he'll just be glad of a hello."“ → Rowan erfährt junho_dislike_2 („'It's fine, leave it'“)
  - „"What are the headings?"“ → Rowan erfährt junho_9 („He does not know how to tell whether someone likes him as he is, and would like to.“); Affection junho +2 (Asked for the headings)
  - „"I've met a Teobalt on this ship. He carries a clipboard."“ (nur wenn met_teobalt) → junho erfährt von Rowan teobalt_x_clipboard („He carries a clipboard.“); Haltung junho→teobalt +1 (Heard his roommate works on paper); +rel_junho_teobalt; Affection junho +2 (Brought good news)
  - „"What if he just wants to unpack and go to sleep?"“ → Affection junho +1 (Thought of version zero)
- `chat_junho` Auswahl [wenn nicht (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) && (chat_junho_2 || !…]
  - „"Five identical boxes. How do you tell them apart?"“ (nur wenn !chat_junho_1 && (FMET("junho")(s) || isle_junho_done)) → Rowan erfährt junho_2 („His sleeves are color-coded by what the card does, and he will explain the system.“); +chat_junho_1; Notiz junho: „Sleeves his cards by what they do: red removes, blue draws, green makes resources, yellow…“
  - „Ask about his notes.“ (nur wenn !chat_junho_2 && (FMET("junho")(s) || isle_junho_done || KNOWS(s, "junho_habit"))) → Rowan erfährt junho_8 („He gives people feedback because he believes it is the kindest thing one person can do fo…“); Rowan erfährt junho_6 („He is from a huge capital city, where his mother runs a cram school and his report cards …“); +chat_junho_2; Notiz ju…
  - „"Room one-oh-two. Do you know who you're sharing with?"“ (nur wenn !chat_junho_3 && ABOARD(s)) → Rowan erfährt junho_x_roommate_teobalt („His roommate is Teobalt Fullington.“); Rowan erfährt junho_x_room_doc („Before meeting his roommate he drafted a shared document for their room, headings only.“); +chat_junho_3; Notiz junho: „Has drafted a shared docum…
  - „"A painter down the bench says a boy put the lids back on all her jars."“ (nur wenn eloise_said_lids && !chat_junho_4 && ABOARD(s)) → Rowan erfährt junho_x_capped_jars („On the ferry he quietly put the lids back on all of Eloise's paint jars.“), junho_x_eloise_no_notes („He looked at Eloise's painting for a long time and, for once, had no notes.“); +chat_junho_4; Notiz junho: „Looked at Elo…
  - „"Eloise says a boy on the ferry put the lids back on all her jars."“ (nur wenn eloise_said_lids && !chat_junho_4 && ASHORE(s)) → Rowan erfährt junho_x_capped_jars („On the ferry he quietly put the lids back on all of Eloise's paint jars.“), junho_x_eloise_no_notes („He looked at Eloise's painting for a long time and, for once, had no notes.“); +chat_junho_4; Notiz junho: „Looked at Elo…
  - „"I'll let you get back to the plate."“ (nur wenn ["ferry_deck", "ferry_lounge", "ferry_stern", "ferry_bridge"].indexOf(s.location) >= 0)
  - „"I'll let you get back to the index."“ (nur wenn !ABOARD(s))
- `isle_junho` Auswahl [wenn nicht isle_junho_done]
  - „"Maybe making you look is the point."“ → Affection junho +2 (Argued with the design)
  - „"I'll be easy to find. Start at the bottom."“ → Rowan erfährt junho_x_never_bottom („He has never been at the bottom of a list, and thinks it sounds restful.“); Affection junho +2 (Let him see under the joke); Notiz junho: „Has never been at the bottom of a list, and thinks it sounds restful.“
  - „"Want a hand? I'll label the rest for you."“ → Rowan erfährt junho_dislike_1 („Sloppy templating“)
  - „"Your boxes are six inches from a fountain."“ → Affection junho +1 (Saved the boxes)
- `isle_junho` Auswahl [wenn nicht isle_junho_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal…]
  - „Challenge Jun-ho to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the index.“
- `isle_junho` Auswahl [wenn isle_junho_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + i…]
  - „Challenge Jun-ho to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave him to the index.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt junho_x_rewrote_plate („On the ferry he rewrote the card table's "winner stays" plate, unasked.“) — wenn nicht met_junho (`ferry_junho`)
- Rowan erfährt junho_x_game_design („He studies Game Design.“), junho_x_rare_hall („He lives in Rare Hall, room 102.“) — wenn nicht met_junho (`ferry_junho`)
- lernt junho kennen (Park Jun-ho) — wenn nicht met_junho (`ferry_junho`)
- Rowan erfährt junho_habit („announcing a small change in his own behavior as a numbered 'patch'“) — wenn nicht met_junho (`ferry_junho`)
- junho erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_junho (`ferry_junho`)
- nathan bezeugen junho_x_rewrote_plate („On the ferry he rewrote the card table's "winner stays" plate, unaske…“) — wenn nicht met_junho › wenn follow_nathan (`ferry_junho`)
- baylee bezeugen junho_x_rewrote_plate („On the ferry he rewrote the card table's "winner stays" plate, unaske…“) — wenn nicht met_junho › wenn follow_nathan && follow_baylee (`ferry_junho`)
- $ferry_talked += 1 — wenn nicht met_junho (`ferry_junho`)
- Notiz junho: „Game Design, Rare Hall 102. Is rewriting the 'winner stays' plate on the card table, unas…“ — wenn nicht met_junho (`ferry_junho`)
- +chat_junho_done — wenn (chat_junho_1 || !(FMET("junho")(s) || isle_junho_done)) && (chat_junho_2 || !(FMET("junho")(s) || isle_… (`chat_junho`)
- Rowan erfährt junho_x_game_design („He studies Game Design.“), junho_x_rare_hall („He lives in Rare Hall, room 102.“), junho_habit („announcing a small change in his own behavior as a numbered 'patch'“) — wenn nicht isle_junho_done › wenn nicht met_junho (`isle_junho`)
- lernt junho kennen (Park Jun-ho) — wenn nicht isle_junho_done › wenn nicht met_junho (`isle_junho`)
- Rowan erfährt junho_x_board_index („He is drafting a surname index for the ladder board.“) — wenn nicht isle_junho_done (`isle_junho`)
- Rowan erfährt junho_x_roommate_teobalt („His roommate is Teobalt Fullington.“), junho_x_room_doc („Before meeting his roommate he drafted a shared document for their room, headings only.“) — wenn nicht isle_junho_done (`isle_junho`)
- teobalt erfährt von Rowan junho_x_room_doc („Before meeting his roommate he drafted a shared document for their room, headings only.“) — wenn nicht isle_junho_done (`isle_junho`)
- Haltung junho→teobalt +2 (Answered his room document with eleven numbered comments) — wenn nicht isle_junho_done (`isle_junho`)
- +isle_junho_done — wenn nicht isle_junho_done (`isle_junho`)
- +rel_junho_teobalt — wenn nicht isle_junho_done (`isle_junho`)
- Notiz junho: „Is drafting a surname index for the ladder board. His roommate Teobalt answered his room …“ — wenn nicht isle_junho_done (`isle_junho`)
- Rowan erfährt junho_x_five_versions („He keeps five boxed versions of his deck: the current one, and four old ones to see how f…“), junho_5 („He cannot leave a thing that is ninety-nine per cent right alone.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 (`chal_junho`)
- Rowan erfährt junho_8 („He gives people feedback because he believes it is the kindest thing one person can do fo…“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- Affection junho +1 (Beat the current version) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- Notiz junho: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- Affection junho +1 (Took a note well) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- Notiz junho: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- +chal_junho_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_junho`)
- +chal_junho_no — wenn !!s.flags[P + "_done"] (`chal_junho`)

**Figuren (Anzahl Redezeilen):** junho (94), baylee (1), nathan (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `junho_v5` → `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“), Freetime junho
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `rel_junho_teobalt` → `tf_advice` (Tag 4–5, „Plan für einen Zufall“), Freetime teobalt
<!-- GEN:END -->
