---
id: inya
kind: freetime
---

# Inya Kaboom (enrolled as Inya Bell) — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_inya_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Inya klingt in der Freetime wie eine Spielerin zwischen zwei Partien: Lage zuerst (Tafel, Uhrzeit, wer wo spielt), dann eine Herausforderung, Persönliches nur, wenn Rowan danach fragt und die Stufe es trägt. Sie steht fast immer irgendwo, wo gezählt wird (Ladder-Tafel, Planke, Volleyballnetz, Wochenzettel) oder auf den Stufen von Bungalow 3 mit Notizbuch und Radio. Je näher Rowan ihr ist, desto kürzer die Begrüßung und desto länger das Necken; Nähe zeigt sie über Angebote (halbe Karotte, freier Stufenplatz, ein Spiel), nie über Worte. Jede Stufe hat eine Fehlgriff-Option nach ihrem Muster: schonen, „handeln“, Hasen als Essen, Ehrfurcht, Großvater/Name. Affection meist +1, Fehlgriffe −1/−2 (FREETIME Regel 5). Bestehende Stufen-Szenen prüfen bisher keine Affection; die Zeilen unten sind als `BONDV("inya", n)`-Zusätze gedacht, nicht als Ersatz. Schlüssel mit „(neu)“ sind neue Fakten (Vorschlag) und brauchen einen Eintrag im Wissenskatalog.

**Plan (Phase × Stufe; S = Stranger, F = Friendly, Fr = Friend, T = Trusted):**

- **post_placement (Tag 1):** Notizbuch ohne Zeilen, Placement-Bilanz.
  - S: kühl, nur Bilanz. „Three wins and nobody to blame. I don't like it.“
  - F: erkennt ihn vom Schiff. „You. Don't stand there like a spectator, sit on the step below.“ Option: „"Write my record down too."“ → sie notiert ihn vorne, `inya_x_front_page` (neu, Vorschlag: vorne stehen Leute, die zählen), +1 „Asked to be on the page“.
  - Fr (nur mit viel `meet_inya`/Tisch): „I kept the cinnamon-roll seat warm. Figure of speech. Sit.“ Option: „"What did you nearly get wrong in round three?"“ → sie nennt den Zug, `inya_x_round3_line`, +1.
  - T: an Tag 1 praktisch nicht erreichbar; keine eigene Zeile nötig.
- **evening1 (Tag 1, Abend):** Radio unter den Stufen, Verhandlung mit Livvie.
  - S: „The radio stays. Don't start.“
  - F: „Mainland weather. Force six somewhere I'll never go. Sit if you're sitting.“ Option: „"Who wins the radio negotiation?"“ → Livvie hat schon einen Zettel mit Lautstärkestufen, `livvie_x_volume_chart` (neu), +1.
  - Fr: „You can stay till the forecast's done. That's eleven minutes. I've timed it.“ Option: „Sit and listen to the forecast with her.“ (stumm) → +1 „Listened to the weather“.
  - T: wie Fr, nicht erreichbar.
- **day2 (Tag 2, Tafel/Terraces):** Ladder öffnet, „circled“.
  - S: „You're within twenty. That's all you are, for now.“
  - F: „Twice circled. Once in pencil, once in pen. The pen's for people I mean.“ Option: „"Who's first on your list today?"“ → Name eines Rare-Hall-Spielers 18 Plätze höher, `inya_x_ladder_plan` (falls noch nicht), +1.
  - Fr: „Ranked at two-oh-one. Walk down with me, I want someone there who knows what I'm doing.“ Option: „"I'll keep score from the rail."“ → +1 „Kept score for me“.
  - T: nicht erreichbar.
- **classes (Tag 3/5):** Table Practicum, Delgado, Lore.
  - S: „Practicum. Shuffling. I'll survive.“
  - F: „Delgado made us deal with our eyes shut. I won that too.“ Option: „"Teach me the cut."“ → „No. It'd stop being mine.“ ist schon erzählt; neu: sie zeigt die Hälfte, `inya_x_half_cut` (neu), +1.
  - Fr: „The Lore rabbit. Still Common. I wrote to nobody about it, but I thought about writing.“ Option: „"Design it rare, then. On paper."“ → sie skizziert eine Hasenkarte in den Rand, `inya_x_drew_rabbit` (neu), +1. Vorsicht: kein Wort über Design/Großvater.
  - T: nicht erreichbar.
- **club_fair (Tag 3–4):** Swim Squad abgelehnt, Duel Society.
  - S: „Duel Society. Thursdays. Bring a deck.“
  - F: „The storm-cloud second-year asked for Thursday. Politely. He's going to regret the politely.“ Option: „"I'll bring loud snacks."“ → Insider zu „Free. Bring snacks.“ (`talk_inya_classes`), +1.
  - Fr: „The swim squad asked again. I said the same thing slower.“ Option (nur mit `inya_5`): „"Want me to tell them you're booked Thursdays?"“ → „Ask first next time. …Yes.“ +1 „Asked before covering for me“.
  - T: nicht erreichbar. Die frühere Großvater-Option ist ersetzt (siehe Lücken).
- **tod (Tag 3–4):** Nachspiel der Bonfire-Nacht; bestehende Flags tragen die Szene.
  - S: „Thirty-one. Write it down if you like. I did.“
  - F: „You were all right at the fire. For a beginner at fires.“ Option: „"Rematch at truth or dare?"“ → „Only if Fiona referees. She's the only one who counts properly.“ +1.
  - Fr: mit `tod_inya_sea`: „Rule one.“ ist erzählt; neu: „I went in further than I've been since I was small. Don't answer that.“ Option: „Say nothing. Nod.“ → +1, `inya_x_further_than` (neu).
  - T: nicht erreichbar; Romanze über `mixer_ask`.
- **bonfire (Tag 5–6):** Planke, Gideon.
  - S: „Plank's mine. Line up.“
  - F: „Six. Then the dark. I've already got a plan for the dark.“ Option: „"Tell me the plan."“ → „Make him come to me.“ (Echo von Rowans Tipp, nur mit `inya_has_tip`), +1.
  - Fr: „You carried wood for me. Losers carry wood. You didn't lose. Explain.“ Option: „"Felt like carrying wood."“ → rote Ohren, +1. Mit `bf_bet_inya`: „Tomi says you backed me. Next time back me against *him*.“ (erzählt in `bf_duels` – hier nur wenn Rowan nicht dabei war).
  - T: mit `date_inya_met`: eine Zeile über das Date, sachlich: „Seven points. I've been thinking about the eighth.“
- **town (Tag 6–7):** Main Street, Radieschen, Night Market.
  - S: „Radishes. Not sharing with strangers.“ (Gegenstück zur bestehenden Freigiebigkeit, nur S)
  - F: „Peas are better. Don't tell the radishes.“ Option: „"Where's the paper bag from?"“ → Orchard-Stand am Markt, „usually“ samstags, `inya_x_orchard_stall` (neu), +1.
  - Fr: mit `nm_bet_inya`: „Tomi says you put ten on me. You'd better have collected.“ Option: „"Bought you a cocoa with it."“ → Kakaoschuld getilgt, `-flag inya_cocoa_owed`, +1.
  - T: „Plush rabbit's called Sergeant. I'm still not keeping it.“ (`inya_x_plush_rabbit` vorausgesetzt) Option: „"Sergeant outranks nobody?"“ → „He's working his way up. Like everyone.“ +1.
- **beach (Tag 7):** Volleyball, Shallows.
  - S: „Net's at the east end. Bring hands or leave.“
  - F: „You covered the corner. I saw. I see everything at a net.“ (nur `vb_corner`) Option: „"Same team next year."“ → +1.
  - Fr: mit `inya_5`: sie steht knietief neben ihm, nicht weiter. „Stand here. No reason.“ Option: „Stand there. No reason.“ → +1 „Stayed in the shallows“.
  - T: wie Fr plus „You didn't look at the deep end once. Good.“
- **Woche 2 (Tag 8–14):** Wochenzettel, Ranked, Geburtstag, Kino (Tag 11), Gideon wird ab Tag 14 unangenehm.
  - S: „Up eleven. Look at the arrow, not at me.“
  - F: „Ranked tonight. Thursday's mine, unless Livvie makes me watch something.“ Option: „"Who's on the sheet above you this week?"“ → Lage, keine neuen Fakten, +0 (Information).
  - Fr: Steps-Tuning nach dem Abendessen (`inya_like_5`). „Steps. After supper. Bring the deck you're ashamed of.“ Option: „"Tune mine first."“ → sie streicht ihm eine Karte, +1, `inya_like_5`.
  - T: ab Tag 14 Gideon: „He keeps saying 'Miss Bell' like it's a question.“ Option: „"Want me to stand near you at the Terraces?"“ → „Near. Not in front.“ +1. Fehlgriff: „"I'll talk to him."“ → −2 „Tried to handle Gideon for me“.
- **Woche 3 (Tag 15–21):** Geburtstag (18), Freshman-Cup-Liste (19, Klarnamen), Rückzug an die Cove (Bibel). Ohne geschriebene Enthüllung (`inya_name_out` fehlt) läuft nur der obere Teil.
  - S: „Cup roster's on the doors at eight on Saturday. Legal names. I'll be busy.“
  - F: Geburtstag: „Somebody told Mama. I've narrowed it to four people. You're one of them.“ Option: „"It wasn't me. Happy birthday."“ → „Rude to say it on the day.“ +1.
  - Fr (ab 15, vor 19): „There's a thing about me you'll hear. When you hear it, be exactly this.“ Option: „"I'm not planning on being anything else."“ → +2 „Promised to stay the same“, setzt `inya_same_promise` (neu). Option: „"What thing?"“ → „You'll hear.“ +0.
  - T / nach `inya_name_out` (Cove, Abend): „Don't bow. Don't say his name. Say what you'd have said on Thursday.“ Option: „"You still owe me a ranked game."“ → +3 „Same as before“ (`inya_e2`). Fehlgriff: „"Can you get us into the workshop?"“ → −3, schließt Woche 4 (`inya_dislike_4`).
- **Woche 4 (Tag 22–26):** Sie spielt eine Woche schlechter (Bibel), dann wieder hart; Arc 1 läuft an ihr vorbei (sie weiß davon nichts außer Gerüchten über Geisterwachen).
  - S: „Down <n>. It's a dip. Dips end.“ (n von der Tafel: Inyas Form im Ladder-Lauf, `STORY.cupWeek.inyaDip`; nur solange sie unter ihrer Zeile vom 21. steht und Rowan sie nicht in der Bucht gefunden hat). Danach „Up <n>. Back where I was.“ bzw. „<n> to go.“ (nur wenn sie wirklich gestiegen ist). Ab `inya_equal` (Feuerstelle): „Rana asked why you get the good carrots.“
  - F: (nur Tag 22) „Nathan asked me to a ghost watch. Twice. I said no twice. He wrote it down as a maybe.“ Option: „"Is it a maybe?"“ → „It's a no with a pencil.“ +1.
  - Fr: (mit `inya_name_out`) „People keep holding doors for me. I've started using the other door.“ Option: „"Use mine."“ → +1. Ohne Enthüllung: „I played badly on purpose once this week, to see if anyone would notice. Nobody did. That's worse.“ Option: „"I noticed."“ → +2, `inya_x_tested_room` (neu).
  - T: (mit `inya_name_out` und `inya_same_promise`) „The hair's not mine. The color.“ (`inya_10`, nur hier) Option: „"Keep it, if you like it."“ → +2 „Didn't ask what's under it“.

## Lücken und Ideen
- [ ] **Keine Stufe prüft Affection** (Abdeckung unten): in jede bestehende Stufen-Szene mindestens eine `BONDV("inya", 1)`- und eine `BONDV("inya", 2)`-Zeile aus dem Plan oben einhängen.
- [x] **club_fair: Option „Storm clouds? Your grandfather would know that deck …“ ersetzt** durch „Is that hard to beat?“ (neutral) und den Fehlgriff „I'll play him for you“ (−1). Rowan kann an Tag 3–4 nichts von ihrem Großvater wissen (Bibel `inya_8`: vor der Enthüllung sagt es niemand). Ersatz-Fehlgriff: „"Storm clouds? I'll play him for you, save you the trouble."“ → −1 „Tried to take my rematch“.
- [ ] **Woche 3 und Woche 4 fehlen ganz:** Zeilen mit `s.day >= 15` / `>= 22` laut Plan; Enthüllungsfassung erst, wenn die Cup-Szene ein Flag setzt (Vorschlag `inya_name_out`).
- [ ] **Wissenstor `inya_5` in der Freetime ungenutzt:** Beach Day und Woche 2/3 (Cove) mit `KNOWS(s, "inya_5")` staffeln; `mn_inya_teased` → eine kühle Zeile in Woche 2 („Rude.“ steht da schon; neu: „I'm not talking about the film.“).
- [ ] **`mn_inya_overboard` wird nach Tag 11 nie gelesen:** Woche 2 (Tag 12–14) eine Zeile, die das Versprechen prüft („You kept it in there. I checked with Livvie. She doesn't know anything. Good.“).
- [ ] **`date_kiss_inya` / `romance_inya` ohne Freetime-Echo:** eine sachliche Zeile je Woche (ab Tag 6), z. B. „Bench, after supper. That's not a date. It's a debrief.“
- [ ] **`inya_cocoa_owed` nach Tag 5:** wird nur bis zum Date eingelöst; ohne Date bleibt die Schuld ewig offen → Woche 2 Option „"Cocoa. Now."“ mit `-flag`.
- [ ] **`inya_rematch_promised`:** Jedes Spiel gegen sie ab Tag 2 löst es ein („That game you owed me. … Paid.“, `inya_game_paid`); eine eigene Szene für das versprochene Ladder-Spiel fehlt noch. Woche 2/3: Option „"Our game. Today."“ → Duell (Ranked), danach Notizbuchzeile; nach zweitem Aufschub endgültig −2 und keine weitere Bitte.
- [ ] **`told_inya_nerves`, `chal_inya_no`, `inya_rematch_offered` ungelesen:** je eine Zeile in post_placement/day2 („Your hands. Still?“ / „You turned me down on my own bed. I've counted it.“).
- [ ] **`inya_x_hero_first` (offen):** nur als Kartenmoment in einem Freundschaftsduell mit der Karte in Rowans Deck; Erzähltext beschreibt den Tell, nicht die Bedeutung.
- [ ] **Admiral Buttons (`inya_6`, offen):** Woche 3, Friend, Commons-Strand am Abend; vorher Rasse/Namen-Widerspruch zu `date_inya` klären.
- [ ] **Sunny-Revanche „on dry land“ (`inya_x_dance_off_sunny`)** ohne Folge: Woche 2 Zeile/Option (Inya übt Schritte auf den Stufen, „don't watch“).

**Zeilenvorrat (neu, Form wie `93-talk-g1.js:2057`, `{ when, t }`):**
- `{ when: BONDV("inya", 1), t: "\"Within twenty. Still. You're making this easy for me, and I don't like easy.\"" }`
- `{ when: (s) => BOND(s, "inya") >= 2 && s.minutes >= 1140, t: "\"Steps. Bring the deck. Bring the bad cards too, I want to see what you're scared to cut.\"" }`
- `{ when: (s) => KNOWS(s, "inya_5") && AFTN(s), t: "\"Everybody's swimming. I'm guarding the towels. Somebody has to, and I'm good at it.\"" }`
- `{ when: (s) => s.day >= 15 && s.day < 19, t: "\"Cup's on Saturday. Swiss rounds. I've already lost three of them in my head and fixed all three.\"" }`
- (umgesetzt, an die Tafel gebunden) `"Up four. Back where I was. That's not a comeback. It's housekeeping."`
- `{ when: (s) => KNOWS(s, "inya_x_colonel") && s.day >= 8, t: "\"Letter from the neighbor. Colonel ate a whole sleeve of my hoodie. I'm counting it as missing me.\"" }`
- `{ when: (s) => !!s.flags["met_ed"] && s.day >= 8, t: "\"Ed asked me what's past the fence. I said a fence. Somebody has to keep count of him.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.inya.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday card_shop, Afternoon greenhouse, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 12): `duel_terraces` (ort_inya_terraces), `commons_beach` (g1_4), `commons_shore` (g1_13), `quad` (g1_20), `quad` (g1_23), `quad` (g1_36), `bonfire_pit` (g1_45), `main_street` (g1_52), `night_market` (g1_58), `beach_cove` (g1_61), `commons_shore` (sd2_ev), `duel_terraces` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js inya --day N`.

### Gesprächsstufen (`talk_inya_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 28 | 9 | 4 | **0** | 9 Fakten |
| evening1 | 1 | `Grund` | 16 | 5 | 2 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `duel_terraces` `cafeteria` `arcade` `commons_beach` | 47 | 16 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 24 | 10 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 8 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 2 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 14 | 2 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 17 | 11 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 21 | 3 | 1 | **0** | 2 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 25 | 6 | 1 | **0** | 3 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 5 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | 3 Vorrat-Zeilen | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | 3 Vorrat-Zeilen | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:2314` (17 Zeilen):

- [(s) => !!s.flags["team_pick"]] team_pick … \"That pin's crooked.\" She has clearly been waiting to say it. \"You're on the Battle Team, and you still live four doors down and owe me a game.\…
- [(s) => (s.day === 12 || s.day === 13) && !!s.flags["mn_seat_inya"] && !s.flags["mn_inya_t…] mn_seat_inya … mn_inya_teased … \"Livvie made me tell her the plot, to prove I'd stayed.\" A look, quick, sideways. \"I told her it was mostly bad footwork. I …
- [(s) => (s.day === 12 || s.day === 13) && !!s.flags["mn_attended"] && !s.flags["mn_seat_in…] mn_attended … mn_seat_inya … mn_cushion_rowan … \"One cushion.\" She holds up one finger. \"I've had four people thank me since breakfast. I should have charge…
- [(s) => !!(STORY.quest && STORY.quest.done(s, "inya")) && !(STORY.quest.hosted(s, "inya") …] )) && !(STORY.quest.hosted(s, … ) && !(s.flags || {}).memories_back_inya), t: … Commodore did six hops this morning. Six. I wrote it down. Don't tell him. He'l…
- [UPM("inya")] ), t: (s) => … + CAP(UP(s, … . Be there. Don't be early. Early is showing off.\"
- [LADDER] \"You're at … . Challenge up, never down. Down is for people who want to feel nice about themselves.\"
- [(s) => s.minutes >= 840 && s.minutes < 1080] \"I'm usually at the arcade in town in the afternoons. There's a cabinet nobody's beaten.\" A beat. \"Yet.\"
- [(s) => s.minutes >= 1140] \"Steps of bungalow three after supper. Bring a deck if you want to lose properly.\"
- [immer] \"A rabbit's teeth never stop growing.\" In the flat voice other people keep for tax law. \"That isn't relevant. I just thought you should know.\"
- [AFTN] \"It's hot. Rabbits hate heat.\" A pause. \"I'm not a rabbit. I still hate it.\"
- [(s) => s.day >= 4 && s.day <= 60] \"There are wild ones in the dunes behind the row. Dusk, and first thing. Brown, white scut. Don't go and look at them. There's a buzzard that looks at them en…
- [(s) => WEEKDAY(s) && s.minutes >= 840 && s.minutes < 1080 && !s.flags.team_pick] \"The Battle Team's in the Great Arena till six. The stands are open. I've been twice.\" A pause. \"Three times.\"
- [(s) => s.day >= 7 && !!s.flags["met_rana"]] met_rana … \"Rana re-sleeved her Cybugs black. Black on black. She thinks nobody notices.\" A short look. \"I noticed.\"
- [(s) => s.day >= 21 && s.day <= 26 && !!s.flags["inya_name_out"] && !s.flags["inya_e2_done…] inya_name_out … inya_e2_done … cupwk_late_ok … ) >= 1, t: (s) => … + WORDS(INYA_DIP(s, … .\" She doesn't look up from the notebook. \"It's a dip. Dips end.\"
- [(s) => s.day >= 21 && s.day <= 26 && !!(s.flags["inya_e2_done"] || s.flags["cupwk_late_ok…] inya_e2_done … cupwk_late_ok … ) >= 1, t: (s) => … + WORDS(INYA_DIP(s, … + (INYA_DIP(s, … ) <= 0 ? … + CAP(WORDS(INYA_DIP(s, … ) +
- [(s) => s.day <= 26 && !!s.flags["inya_equal"]] inya_equal … \"Rana asked why you get the good carrots.\" She hands you one. \"I said you're the one who didn't let me win anything that week. She said that's …
- [(s) => s.day >= 20 && s.day <= 26 && !!(s.flags["inya_e2_done"] || s.flags["cupwk_late_ok…] inya_e2_done … cupwk_late_ok … \"Pastries on my step again. From the Tower.\" She eats one. \"I'm keeping the pastry. I'm not keeping the box. Those are differ…

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| evening1 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| day2 | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| classes | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| club_fair | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| bonfire | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| town | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| beach | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| tod | Grundfassung | Grundfassung (gleich) | Grundfassung (gleich) | Grundfassung (gleich) |
| Woche 2 (Tag 8–14) | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen | week2 + 2 Tageszeilen |
| Woche 3 (Tag 15–21) | 3 Tageszeilen | 3 Tageszeilen | 3 Tageszeilen | 3 Tageszeilen |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("inya", n)` bzw. `BOND(s, "inya")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:inya_3` „She keeps a tally of every loss in the back of a notebook, with one line on wha…“ in `talk_inya_post_placement`, `talk_inya_week2`
- `knows:inya_x_likes_loud` „She likes loud: hearing the whole row from her bed is part of why the bungalow …“ in `talk_inya_post_placement`
- `knows:inya_x_placement` „She went 3–0 in the placements.“ in `talk_inya_post_placement`
- `knows:inya_x_rates_rana` „She thinks Rana is better than her gray collar.“ in `talk_inya_post_placement`
- `knows:inya_x_colonel` „She keeps nine rabbits at home; the biggest is Colonel, a fifteen-pound Giant w…“ in `talk_inya_evening1`, `talk_inya_tod`
- `knows:inya_x_rabbit_neighbor` „While she is away a neighbor looks after her rabbits from a laminated two-page …“ in `talk_inya_evening1`
<!-- GEN:END -->
