---
id: meet_marit
title: Marit rezitiert für die Möwen
day: 1
time: "08:00"
block: Fähre (Heck)
strand: character
duty: optional
covers: [ferry_marit, deck_marit, post_marit, chat_marit, isle_marit, chal_marit]
status: ok
---

# Marit rezitiert für die Möwen

## Kurzfassung
Auf einem Poller am Heck rezitiert Marit Solberg mit unsichtbarem Schwert für die Möwen, begrüßt Rowan als „AUDIENCE!“ und „BROODING STRANGER“, gründet für ihn eine Theatergruppe samt „ARC“ und fordert ein Spiel mit Live-Kommentar vor Publikum. Im Gespräch zeigt sich hinter den Großbuchstaben die leise „ordinary voice“: das Dorf ganz oben auf der Karte, die Stille, die sie nicht aushält, der Monolog mit dem Bruder. Auf der Insel steht sie im Vorhof von Rare Hall auf ihrem Koffer, macht Soundcheck mit der Fassade und spielt vor den Placements gern noch einmal.

## Festgelegt
- Aussehen (Kanon): flammenorangefarbenes Haar in zwei hohen Büscheln mit orangen Schleifen und kleinen Emaille-Flammen; schwarzer Blazer bis zum Hals geknöpft, blauer Kragen hochgestellt, rotes Futter. Marit Solberg, Commentary track (`marit_x_commentary_track`), „Theater kid EXTRAORDINAIRE“. Rowan lernt sie kennen (`met_marit`), an Bord oder auf der Insel („I *led* the gasp!“ beim Wildcard-Aufruf).
- Marit weiß `rowan_x_no_jacket`; nennt ihn „BROODING STRANGER“, Rowan sagt „underdressed“. Sie hat bei Sonnenaufgang eine Theatergruppe gegründet (`marit_said_society`, `marit_2`): Mitglieder sie und „one gull, on probation“.
- Gesteht Rowan, dass ihm vor Publikum die Hände zittern, weiß Marit `rowan_x_stage_fright`, `rowan_x_hands_shake` (`marit_knows_stagefright`): „stand next to me … Nobody looks at the person next to me.“ „Too much“ hat ihr jeder irgendwann gesagt, Rekord vier Minuten (`marit_dislike_1`); Rowan hält fünf.
- Spiel auf dem Poller (`flag_marit_game`, nur an Bord): sechs bis zwölf Zuschauer (Matrose mit Tee, zwei Mädchen aus der Lounge, ein Junge mit Klemmbrett), Rowans Hände zittern (Marit weiß `rowan_x_hands_shake`); kennt sie seine Angst, stellt sie sich zwischen ihn und die Menge. Gewinnt Rowan: „you have a very quiet kind of thunder“; sie sammelt mit ihrem Blazer 14 Smug Coins für ihn (`marit_gave_coins`) – oder er lässt sie zurückgeben (`marit_collection_returned`). Danach kennt Marit Rowans Deck (Storm) und lädt ihn an den Kommentatortisch ein.
- Deck: Phoenix Encore – Cute Bird stirbt, zwei Karten abwerfen, ein Phoenix kommt vom Deck; Cats, Dog, Skull Necklace, Glass of Marbles, Gravedigger Slap. „A phoenix that turns up on turn two is a chicken with ideas. She has to be *missed* first.“ (`marit_5`). „Sad“ kränkt sie.
- `chat_marit`: jede Rolle in jedem Schulstück eines Orts mit 400 Einwohnern „right at the top of the map“, wo es sehr dunkel wird (`marit_3`, `marit_7`). Sie erzählt alles, weil sie Stille nicht erträgt (`marit_x_cant_stand_quiet`); „Nobody looks at her twice“ (`marit_8`); sie führt ein Notizbuch mit guten Zeilen samt Urheber (`marit_6`). Rowan wird als „BROODING STRANGER“ besetzt (`marit_cast_rowan`). Lieblingsmonolog „The Sandwich of Destiny“, mit elf geschrieben, neun Minuten; der einzige, den sie mit ihrem Bruder schrieb – er spielte den Jungen, sie das Sandwich (`marit_x_brother`).
- Insel (`isle_marit`, Vorhof von Rare Hall): Zimmer 201, Ecke, Fenster zum Meer; Mitbewohnerin Eloise Lafayette, die Farbe an der Wand hatte, bevor Laken auf dem Bett lagen, und nichts gegessen hat (`marit_x_roommate_eloise`, `eloise_x_paints_first`) – Marit holt ihr Suppe. Ein Pförtner sagte, es werde hier das ganze Jahr gegen sieben dunkel (`marit_x_long_evenings`); Rowans „a show, seven o'clock, every night“ nennt sie „a SEASON“. Kennt sie Rowans Lampenfieber, gibt sie ihm vor den Domes einen Trick („narrate it. In your head.“) bzw. reagiert danach auf sein Ergebnis.
- Herausforderung (`chal_marit`, bis 13:00): nimmt an, spielt auf dem Koffer im Stehen.
- Nathan (falls dabei): „the BEST person I have EVER heard“ (Marit +1 zu Nathan); Baylee: „She's loud.“

## Ton
Laut, theatralisch, in Großbuchstaben – und darunter kurze, ehrliche Sätze in der „ordinary voice“. Marit trägt jede Szene; der Witz kippt im richtigen Moment in Ernst (Stille, Bruder). Rowan ist das trockene Publikum.

## Offene Fäden
- Theatergruppe und Rowans Rolle als „BROODING STRANGER“.
- Der Rest von „The Sandwich of Destiny“ (mit echtem Sandwich); Marits Bruder.
- Abende ab sieben: Marits „season“.
- Kommentatortisch („wherever they have hidden it“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus dem Code

**Code-Szenen** (6, zusammen ~3593 Wörter; lesen: `node academy/tools/dump.js <id>`):
- `ferry_marit` — 36-stern-b.js:465 · ~1158 Wörter
- `deck_marit` — 36-stern-b.js:801 · ~251 Wörter
- `post_marit` — 36-stern-b.js:846 · ~507 Wörter
- `chat_marit` — 36-stern-b.js:656 · ~879 Wörter
- `isle_marit` — 36-stern-b.js:1738 · ~651 Wörter
- `chal_marit` — 46-isle-challenge.js:577 · ~147 Wörter

**Auslöser:**
- Platz `ferry_stern` (marit) → `ferry_marit`
- aufgerufen von `talkw_marit_post_placement` in Freetime marit
- aufgerufen von `talkw_marit_evening1` in Freetime marit
- aufgerufen von `talkw_marit_day2` in Freetime marit
- aufgerufen von `talkw_marit_day2@main_gate` in Freetime marit
- aufgerufen von `talkw_marit_day2@cafeteria` in Freetime marit
- aufgerufen von `talkw_marit_day2@broadcast_studio` in Freetime marit
- aufgerufen von `talkw_marit_classes` in Freetime marit
- aufgerufen von `talkw_marit_club_fair` in Freetime marit
- aufgerufen von `talkw_marit_bonfire` in Freetime marit
- aufgerufen von `talkw_marit_town` in Freetime marit
- aufgerufen von `talkw_marit_beach` in Freetime marit
- aufgerufen von `talkw_marit_week2` in Freetime marit
- aufgerufen von `talkw_marit_tod` in Freetime marit
- aufgerufen von `talkw_eve_marit_post_placement` in Freetime eve
- aufgerufen von `talkw_eve_marit_evening1` in Freetime eve
- aufgerufen von `talkw_eve_marit_day2` in Freetime eve
- aufgerufen von `talkw_eve_marit_classes` in Freetime eve
- aufgerufen von `talkw_eve_marit_club_fair` in Freetime eve
- aufgerufen von `talkw_eve_marit_bonfire` in Freetime eve
- aufgerufen von `talkw_eve_marit_town` in Freetime eve
- aufgerufen von `talkw_eve_marit_beach` in Freetime eve
- aufgerufen von `talkw_eve_marit_week2` in Freetime eve
- aufgerufen von `talkw_eve_marit_tod` in Freetime eve

**Liest (frühere Entscheidungen und Wissen, die diese Szene berücksichtigt):**
- `follow_baylee` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `follow_nathan` ← `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan Vance. Yes, first-year, and I think I'm in the Commons…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „"Rowan. Just Rowan for now. I'm in the Commons too, apparentl…]; `ferry_prologue` (Tag 1, „Prolog auf dem Vordeck – Nathan und Baylee“) [Option „Shake his hand and say only that you are tired and new, and t…]
- `met_marit` ← `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“) [wenn !(met_marit)]; `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“); `or_lunch_tables` (Tag 2, „Die fünf Mittagstische“); `mn_marit` (Tag 11, „Neben Marit im Kino“) [wenn nicht !!mn_marit_seen]; +4
- `placement_done` ← `pl_final` (Tag 1, „Rangkarten“)
- `placement_lost` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) < 2]
- `placement_won` ← `placement_r3` (Tag 1, „Placement Runde 3“) [wenn PL_W(s, 3) >= 2]

**Entscheidungen des Spielers:**
- `ferry_marit` Auswahl [wenn nicht met_marit]
  - „"Too much for whom? The gulls were following it."“ → Affection marit +2 (Stopped to listen)
  - „"A bit. Promises aren't gray."“ → Affection marit +2 (Gave an honest note)
  - „"What happens in that hour? You stopped before the good part."“ → Affection marit +2 (Asked what happens next)
- `ferry_marit` Auswahl [wenn nicht met_marit › Option „"What kind of arc? I'd like to know what I'm signing up fo…]
  - „"Playing in front of people. My hands shake."“ → marit erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“), rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +marit_knows_stagefright; Affection marit +3 …
  - „"Gulls."“ → Affection marit +1 (Lied entertainingly)
  - „"Ask me in act three."“ → Affection marit +2 (Knows how a play works)
- `ferry_marit` Auswahl [wenn nicht met_marit › Option „"Is all this a hobby, or a calling? You're very good at it…]
  - „"Who said 'too much'?"“ → Affection marit +3 (Saw behind the act)
  - „"This is a fairly small ship."“ → Affection marit +2 (Let her be loud)
- `ferry_marit` Auswahl [wenn nicht met_marit]
  - „"What kind of arc? I'd like to know what I'm signing up for."“
  - „"Is all this a hobby, or a calling? You're very good at it."“ → Rowan erfährt marit_dislike_1 („'Calm down' and 'you're too much'“)
  - „"Do I get a say in it?"“ → Affection marit +1 (Asked a fair question)
- `ferry_marit` Auswahl [wenn nicht met_marit]
  - „"It's quieter back here."“
  - „"I heard somebody shouting at seagulls."“
  - „"I'm trying to look at everybody once. You're hard to miss."“ → Affection marit +1 (Called her hard to miss)
- `ferry_marit` Auswahl [wenn nicht met_marit]
  - „"All right, Marit. Let's play. And I'd like to hear the narration."“ → +marit_go_game
  - „"Let me ask you something first, and then we play."“
  - „"Maybe later. I'd like to see the rest of the ship first."“
- `ferry_marit` Auswahl [wenn met_marit]
  - „"Is that game still on offer? With narration?"“ (nur wenn !flag_marit_game) → +marit_go_game
  - „"Do you have a minute between monologues? I've got questions."“ (nur wenn !chat_marit_done)
  - „Applaud politely and move on.“
- `deck_marit` Auswahl
  - „"Hair like two flames, little enamel flames pinned all through it, and you stand on things as if they were a stage. Let…“ → Affection marit +3 (Read her from her look)
  - „"What do you play, Marit?"“
  - „Let the cards wait for now.“ → +deck_skipped_marit
- `deck_marit` Auswahl
  - „"Sorry. Sorry. The discard pile's the engine, not the bin. That's all."“
  - „"It takes the whole game to arrive. Don't you ever want something faster?"“ → Rowan erfährt marit_5 („Her win condition takes the whole game to arrive and she has never once switched to somet…“)
  - „"It's a lot of dying for one deck. Doesn't it get a bit sad?"“ → Affection marit -1 (Called my deck sad)
- `post_marit` Auswahl [wenn nicht s.duels["ferry_marit"] !== "won"]
  - „"Thank you. I've never been paid by an audience before."“ → +marit_gave_coins
  - „"Give it back to them. Nobody bought a ticket."“ → +marit_collection_returned
- `post_marit` Auswahl
  - „"Was I shaking? With all of them watching?"“ → marit erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“)
  - „"The narration helped, actually. I didn't expect that."“
- `chat_marit` Auswahl [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_mari…]
  - „"All in one production?"“
  - „"If you were every part, who was left to watch?"“
- `chat_marit` Auswahl [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_mari…]
  - „"You must be glad of a bit of quiet, sometimes. A rest from it all."“ → Affection marit -1 (Wished me some quiet)
  - „"And when you're alone?"“ → Rowan erfährt marit_x_cant_stand_quiet („She narrates everything because she cannot stand the quiet.“); Affection marit +3 (Asked what she's like alone)
  - „"What's wrong with a girl standing on a bollard?"“ → Rowan erfährt marit_8 („Offstage and alone, she is very quiet and a little afraid that nobody would recognize her…“); Rowan erfährt marit_x_cant_stand_quiet („She narrates everything because she cannot stand the quiet.“); Rowan erfährt marit_6 („She keeps a n…
- `chat_marit` Auswahl [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_mari…]
  - „"I've been cast already, haven't I?"“ → Affection marit +2 (Accepted the part)
  - „"I don't act. I can barely hold cards when people are looking."“ → marit erfährt von Rowan rowan_x_stage_fright („He dreads playing, or even walking, with a lot of people watching him.“), rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“); +marit_knows_stagefright; Affection marit +2 …
- `chat_marit` Auswahl [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_mari…]
  - „"…That's quite a lot about a sandwich."“
  - „"Go on, then. I've got nine minutes."“
- `chat_marit` Auswahl [wenn nicht !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_mari…]
  - „Ask where she learned to project like that.“ (nur wenn !chat_marit_1) → Rowan erfährt marit_3 („She is from a town of four hundred people at the top of the map and was every part in eve…“); Rowan erfährt marit_7 („Winter darkness back home lasts two months, and she taught herself to be loud to get thro…“); Affection marit +2 (Ask…
  - „"Do you narrate everything? Even when it's only gulls?"“ (nur wenn !chat_marit_2) → Rowan erfährt marit_1 („She narrates her own duels aloud, with voices for each Creature.“); +chat_marit_2; Notiz marit: „Narrates to fill the quiet: she cannot stand silence.“
  - „"This drama society you founded this morning. Who's in it?"“ (nur wenn marit_said_society && !chat_marit_3) → Rowan erfährt marit_2 („She has already founded a drama society and cast people who did not audition.“); +chat_marit_3; +marit_cast_rowan; Notiz marit: „Founded a drama society this morning and cast you as the brooding stranger.“
  - „"Every part in every play. Is there one you'd still do tomorrow?"“ (nur wenn chat_marit_1 && !chat_marit_x) → Rowan erfährt marit_x_sandwich_destiny („Her favorite piece is 'The Sandwich of Destiny', a nine-minute monologue she wrote at ele…“); Rowan erfährt marit_x_brother („She has a brother; the one monologue she wrote with him is her favorite.“); Affection marit …
  - „Steer the talk to cards.“ (nur wenn !deck_known_marit)
  - „"I'll let you get back to the gulls."“
- `isle_marit` Auswahl [wenn nicht isle_marit_done]
  - „"Is that your trunk you're standing on?"“
  - „"What's the room like?"“ → Rowan erfährt eloise_2 („Her room's window is open in all weathers because of the turpentine.“)
  - „Clap once from the gate, to hear what she hears.“ → Affection marit +2 (Tried the echo)
- `isle_marit` Auswahl [wenn nicht isle_marit_done]
  - „"Fill it with a show. Seven o'clock, every night."“ → Rowan erfährt marit_6 („She keeps a notebook of other people's best lines and credits them when she reuses them.“); Affection marit +2 (Gave her a season)
  - „Carry the other end of the trunk up the steps.“ → Rowan erfährt marit_6 („She keeps a notebook of other people's best lines and credits them when she reuses them.“); Affection marit +2 (Carried the stage)
  - „Challenge Marit to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „"I'll let you get back to the sound check."“
- `isle_marit` Auswahl [wenn isle_marit_done › wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + i…]
  - „Challenge Marit to a duel.“ (nur wenn CHAL_PRE(s) && !!s.flags["met_" + id] && !s.flags["chal_" + id + "_no"])
  - „Leave her to the soup.“

**Wirkungen (ohne Optionen; „immer“ = jedes Mal, wenn die Szene läuft):**
- Rowan erfährt marit_x_commentary_track („She is on the Commentary track.“) — wenn nicht met_marit (`ferry_marit`)
- marit erfährt von Rowan rowan_x_no_jacket („He arrived without a red jacket; his was issued on the island.“) — wenn nicht met_marit (`ferry_marit`)
- lernt marit kennen (Marit Solberg) — wenn nicht met_marit (`ferry_marit`)
- Notiz marit: „Treats everything as a stage. Narrates, loudly.“ — wenn nicht met_marit (`ferry_marit`)
- Haltung marit→nathan +1 (Called her the best person he had ever heard) — wenn nicht met_marit › wenn follow_nathan (`ferry_marit`)
- Rowan erfährt marit_2 („She has already founded a drama society and cast people who did not audition.“) — wenn nicht met_marit (`ferry_marit`)
- nathan, baylee bezeugen marit_2 („She has already founded a drama society and cast people who did not a…“) — wenn nicht met_marit › wenn follow_nathan (`ferry_marit`)
- +marit_said_society — wenn nicht met_marit (`ferry_marit`)
- $ferry_talked += 1 — wenn nicht met_marit (`ferry_marit`)
- Rowan erfährt marit_1 („She narrates her own duels aloud, with voices for each Creature.“) — wenn nicht met_marit (`ferry_marit`)
- −marit_go_game (`ferry_marit`)
- marit erfährt von Rowan rowan_x_hands_shake („His hands shake at a physical table until the first card goes down.“) (`ferry_marit`)
- Rowan erfährt marit_habit („a theatrical exclamation ('Behold!', 'Alas!') to launch a turn“) (`ferry_marit`)
- Affection marit +3 (Good game) — Sieg (`ferry_marit`)
- Affection marit +3 (Played with her) — Niederlage (`ferry_marit`)
- +flag_marit_game (`ferry_marit`)
- marit erfährt von Rowan rowan_x_reads_decks („Given a deck's name, he recites its whole plan and its weak point under his breath, as if…“) (`deck_marit`)
- kennt Deck von marit (`deck_marit`)
- kennt Deck von marit (`post_marit`)
- marit erfährt von Rowan rowan_deck („Plays Gather That Storm!.“) (`post_marit`)
- Rowan erfährt marit_x_commentary_track („She is on the Commentary track.“) (`post_marit`)
- Affection marit +1 (Talked it through) (`post_marit`)
- +chat_marit_done — wenn !!(chat_marit_1 && chat_marit_2 && chat_marit_3 && chat_marit_x) && !chat_marit_done (`chat_marit`)
- marit erfährt von Rowan rowan_x_wildcard („He got in as the Wildcard: the last seat of the year, admitted at the eleventh hour.“) — wenn nicht isle_marit_done › wenn !met_marit (`isle_marit`)
- Rowan erfährt marit_x_commentary_track („She is on the Commentary track.“) — wenn nicht isle_marit_done › wenn !met_marit (`isle_marit`)
- lernt marit kennen (Marit Solberg) — wenn nicht isle_marit_done › wenn !met_marit (`isle_marit`)
- Notiz marit: „Treats everything as a stage. Narrates, loudly.“ — wenn nicht isle_marit_done › wenn !met_marit (`isle_marit`)
- Rowan erfährt marit_x_roommate_eloise („She rooms with Eloise Lafayette in Rare Hall 201, has cast her as the Tragic Artist and b…“), eloise_x_paints_first („She had paint on the wall of her room before she had sheets on her bed, and forgets to ea…“) — wenn nicht isle_marit_done (`isle_marit`)
- marit erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_marit_done › wenn marit_knows_stagefright && placement_won (`isle_marit`)
- marit erfährt von Rowan rowan_x_placement_record („How Rowan did in the placements (his record and provisional rank).“) — wenn nicht isle_marit_done › wenn marit_knows_stagefright && placement_lost (`isle_marit`)
- Rowan erfährt marit_x_long_evenings („Darkness at seven all year round unsettles her: she does not know what to do with that mu…“) — wenn nicht isle_marit_done (`isle_marit`)
- +isle_marit_done — wenn nicht isle_marit_done (`isle_marit`)
- Rowan erfährt marit_habit („a theatrical exclamation ('Behold!', 'Alas!') to launch a turn“), marit_1 („She narrates her own duels aloud, with voices for each Creature.“) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_marit`)
- Affection marit +2 (Played to the echo) — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_marit`)
- Notiz marit: „Lost a game to you on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_marit`)
- Notiz marit: „Beat you in a game on the island, before the placements.“ — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_marit`)
- +chal_marit_done — wenn nicht !!s.flags[P + "_done"] › wenn nicht s.minutes > 780 › wenn nicht s.vars[V] === -1 › wenn nicht s.v… (`chal_marit`)
- +chal_marit_no — wenn !!s.flags[P + "_done"] (`chal_marit`)

**Figuren (Anzahl Redezeilen):** marit (116), nathan (2), baylee (1)

**Wirkt weiter in (diese Szenen lesen, was hier entsteht):**
- `marit_knows_stagefright` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), Freetime marit
- $ferry_talked → `meet_nathan` (Tag 1, „Nathan – Passagierliste, Zimmergenosse, Evidence-Notizbuch“), `ferry_arrival` (Tag 1, „Einlaufen vor Caldera Key“)
- `flag_marit_game` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“)
- weiß `marit_8` („Offstage and alone, she is very quiet and a little afraid that nobody…“) → `date_marit` (Tag 5, „Das Date mit Marit“)
- weiß `marit_6` („She keeps a notebook of other people's best lines and credits them wh…“) → Freetime marit
- `marit_cast_rowan` → `tod_night` (Tag 3, „Truth or Dare an der Bonfire Pit“), `mn_marit` (Tag 11, „Neben Marit im Kino“), Freetime marit, Logik in 93-talk-g3.js
<!-- GEN:END -->
