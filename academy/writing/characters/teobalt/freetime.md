---
id: teobalt
kind: freetime
---

# Teobalt Fullington — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_teobalt_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Teobalt klingt in der Freetime wie ein Mann zwischen zwei Terminen, der sich die Zeit trotzdem nimmt: erst die Lage mit Uhrzeit (Kalender, Ladder, Wetter), dann eine Messpointe, dann ein Angebot. Er steht, wo Ordnung fehlt (Commons-Rückseite, Quad, Tafel, Tor, Holzstoß, Strand, Ratssaal), nie einfach herum. Persönliches nur als Option und erst ab Friendly; die Familie ab Friend, die Mutter nur Trusted ab Woche 3. „Three things.“ höchstens einmal je Stufen-Szene und nicht in jeder; „Item:“ ist sein Alltagston. Jede Niederlage, die in der Phase liegt (Inselduell, Placements, Ladder, Rennen, Freshman Cup), bekommt eine Zeile in der Reihenfolge Ausrede → Rückkehr → nummerierte Entschuldigung, mit der Zeit kürzer. Ab Woche 2 ist Freddie der rote Faden (nur mit `tf_*`-Flags), ab Tag 12 der Rat. Akt 1 bleibt hell: Umbra House ist für ihn ein Verwaltungsrätsel, kein Spuk.

Rowan bekommt je Stufe: Stranger Termine und Tipps; Friendly die Listen und Leute; Friend Geschwister, Heimat, Fehler; Trusted die Mutter, die Liste „things I could not fix“ und eine Bitte.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Commons-Rückseite)** — Lage: Liste der Reihe; Placements.
- Stranger: nüchtern, Posten für Posten. "You're in bungalow seven. That's the only thing on my list tonight that's on a form."
- Friendly: kennt ihn von der Fähre (`chat_teobalt_x`). "Pier: violet. You did that. I've told nobody, which is how I tell people." · Option: "What color is the Commons, so far?" → "Orange. Mostly orange. Orange is high praise." LEARN `teobalt_x_commons_orange` (neu, Vorschlag), AFF +1 „Asked in my colors“.
- Friend: (Tag 1 kaum erreichbar, nur mit Tacker + Fährgespräch) "Hold the clipboard level. You've held my lists before. This one's heavier." · Option: "You didn't eat with Rare Hall, did you?" → er gesteht, das Essen ausgelassen zu haben; `teobalt_like_7`, AFF +1.
- Trusted: entfällt an Tag 1 (Spanne reicht praktisch nicht; nicht schreiben).

**evening1 (Tag 1, Quad)** — Lage: Morgen-Termine; die Commons-Küche.
- Stranger: "Orientation's at nine. People will run it in four minutes and arrive with nothing to say." (Abstimmen mit Eberhart, der Ähnliches sagt: andere Pointe wählen.)
- Friendly: "I counted eighteen at Mama's table from the road. Nineteen, if you were there. Were you?" · Option: "I was. It was loud." → AFF +1 „Reported the Commons“; LEARN `teobalt_x_counts_commons` (neu).
- Friend: "I sent my mother a postcard of the Quad. I wrote the paces on the back. She'll understand." · Option: "Does she like numbers too?" → "She likes *mine*." LEARN `teobalt_5` (falls noch nicht), AFF +1.
- Trusted: entfällt (Tag 1).

**day2 (Tafel / Rare-Hall-Lobby)** — Lage: Tafel, Orientation, Touren; Tag nach der Placement-Niederlage.
- Stranger: "A hundred and forty-four on the board. You're on it. I checked you were." 
- Friendly: mit `pla3_junho-teobalt` gesehen: "You heard me yesterday. At the table. Please don't repeat it to me; I've already heard it." · Option: "Did you read Jun-ho's notes?" → er gibt es zu, bevor er gefragt wird; LEARN `teobalt_10`, AFF +1 „Let me say it first“.
- Friend: "I owe the table an apology too, technically. I've drafted it. It's short; it's a table." · Option: "Want me to stand there while you do it?" → AFF +2 „Took the joke seriously“.
- Trusted: entfällt (Tag 2).

**classes (Tag 3, 5)** — Lage: Lecture Hall, Design Lab, Kirishima.
- Stranger: "First bell is twenty to nine. The clock tower is a minute fast. I've written to someone."
- Friendly: "Jun-ho's rules text was one line again. I've started reading his first, so mine has something to lose to." · Option: "Show me your four lines." → Rowan kürzt eine; LEARN `teobalt_4` (Graphpapier, Board-States), AFF +1 „Edited me kindly“.
- Friend: "I draw board states on graph paper during Lore. Ashdown hasn't said anything. That's how I know she's seen." · Option: "Draw me one where you lose." → er zögert, zeichnet es; AFF +2 „Asked for the hard one“ (Vorstufe zu `teobalt_9`).
- Trusted: (Tag 5 möglich) "There's a page in here I don't show people. Not today. I wanted you to know it exists." (Vorbote von `teobalt_8`, ohne Inhalt.)

**club_fair (Tag 3–4)** — Lage: Stände, Pilars Klemmbrett, Donnerstagsspiel.
- Stranger: "Swim squad, Judge Circle, The Top Deck. Everything else is a sign-up sheet with hopes."
- Friendly: mit `teobalt_thursday` an Tag 4: "Our game. Bench, sun behind me, conditions in writing. I've drafted them." · Option: "Play it now. No conditions." → er spielt, Ausgang über `isle_teobalt`-Muster; bei Sieg Rowans Sonnen-Ausrede kurz, AFF +1; setzt `teobalt_thursday_played` (neu).
- Friend: "Pilar thanked me. In writing. I'm not sure she knows she did; it was on the back of a receipt." · Option: "Join something for yourself, Teobalt." → "Myself isn't on the list." LEARN `teobalt_7`, AFF +1.
- Trusted: (praktisch nicht erreichbar an Tag 3–4; entfällt).

**bonfire (Tag 5–6)** — Lage: FIRE ROTA; danach Tanz mit Freddie.
- Stranger: "Sand bucket, water bucket, and Mr. Halvorsen. Those are the fire precautions."
- Friendly: mit `teobalt_x_danced_freddie`: "I would prefer not to discuss the dancing. I counted out loud for two choruses. Then I didn't. That's all I've written." · Option: "You looked happy." → AFF +1; LEARN `teobalt_x_fond_of_freddie`.
- Friend: "Mama gave me a plate and stood there till I ate it. I've added her to the list of people I obey." · Option: "Sit with me for the shell." → er sitzt die ganze Runde; AFF +2 „Kept me sitting“.
- Trusted: "Nobody at home has ever seen a fire start on time. I'll tell them. They won't believe the four minutes."

**town (Tag 6–7)** — Lage: Tor, Ausgangsbuch, Night Market.
- Stranger: "Half past nine, last cart. I'll be here at nine thirty-one to be sure."
- Friendly: mit `t8_hesper_teobalt`: "You went into the stationer's. You don't have to tell me what she said." Pause. "What did she say?" · Option: "She said to tell you: the nibs." → AFF +2 „Brought word of the nibs“; LEARN `teobalt_x_hesper_nibs` (neu).
- Friend: "I'm taking one hour in Port Mulligan next Saturday. I've put it on my own rota. It looks very strange there." · Option: "I'll keep the book for that hour." → AFF +2 „Covered my slot“ (Bibel `teobalt_e2`, Teil 1); Flag `teobalt_slot_covered` (neu).
- Trusted: "If I don't come back from the stationer's, it was voluntary."

**beach (Tag 7)** — Lage: Lifeguard, Sonnencreme, Tide Pools.
- Stranger: "Lifeguard from two. Please swim where Miss Aldane can see you. She sees a lot."
- Friendly: "The sea has no lanes. I've mentioned this to the sea." · Option: "Come in. I'll stay between you and the deep end." → er lehnt ab, aber bedankt sich; LEARN `teobalt_x_pool_lanes`, AFF +1.
- Friend: mit `teobalt_x_warm_towel` oder `tf_left_towel`: "I've brought a second towel. It isn't for anyone. It's a spare. Spares aren't for anyone." · Option: "It's for Freddie." → er widerspricht nicht; AFF +1 „Didn't make me say it“.
- Trusted: (bei `tf_together` ab Tag 10, nicht hier) entfällt.

**tod (Tag 3–4 nach Truth or Dare)** — Teobalt war nicht dabei (Erwachsenenrunde am Commons-Strand, er hält Abstand). Eine Zeile reicht, sonst gilt die jüngere Stufe:
- alle Stufen: "There was a light on the Commons beach late last night and a great deal of laughing. I haven't written it down. Some things are not my department."

**Woche 2 (Tag 8–14)** — Lage: Ladder-Blatt, Geburtstag (9), Ladder-Register im Ratssaal (10), Wahl zum Sprecher (um 10, `teobalt_2`), Delegierter (ab 12), Inspektion (14); Freddie-Bahnen (`tf_coda`, `tf_race`).
- Stranger: "Decklists need countersigning by Wednesday. Council chamber, two to five. I'll be on the other side of the desk."
- Friendly: Wahl: "I'm standing for first-year rep. My manifesto is a repair list. Gideon's is a smile." · Option: "Put me on the leaflets." → teobalt_e1-Weg; Flag `teobalt_leafleted` (neu), AFF +2 „Turned up for the leaflets“ (nur wenn Rowan wirklich erscheint).
- Friend: nach `tf_race_done`: "Item: 'well swum.' I said it. After, not before. Freddie says that counts as a draft." · Option: "Next time say it first. I'll be listening." → AFF +1; LEARN `teobalt_11`.
- Trusted: "Eleven votes. I won by eleven. I've checked the count four times, and I keep hoping it's twelve, so I'd know it wasn't luck." (nur nach Wahl, neu: `teobalt_x_eleven_votes`).

**Woche 3 (Tag 15–21)** — Lage: Cup-Training (16), Swim Meet (17, Zeitnehmer), Freshman Cup (19–20); Umbra-Akte (bis 23). Entwicklung: Stufe 2–3 des Verlierens.
- Stranger: "Freshman Cup roster goes up on the arena doors at eight. Your name will be spelled correctly. I've seen to it."
- Friendly: Swim Meet: "I'm a timekeeper on Wednesday. Lane four. Freddie's in lane four. That's a coincidence I arranged." · Option: "Do they let you time your own girlfriend?" → er korrigiert das Wort nicht; AFF +1, nur mit `tf_together`.
- Friend: nach einem Cup-Aus: "I got as far as 'the lighting on table nine' and stopped. In front of people. Out loud. Then I said 'well played.'" · Option: "That was the hard part. You did it." → AFF +2 „Saw the hard part“; LEARN `teobalt_x_caught_himself` (neu).
- Trusted: "My mother has a condition. I'll say it properly: multiple sclerosis. I've run the calendar since I was ten. When I was fifteen I had everything under control, and she had a relapse anyway." · Option (danach): "You didn't cause it." → LEARN `teobalt_x_mother_ms`, `teobalt_x_relapse_fifteen`, AFF +2 (einmal).

**Woche 4 (Tag 22–26)** — Lage: Heddas Streikposten (22), Lerngruppen (22), Böenwarnung (23), Sternwarte (24), Cas' Geburtstag (25), Friday Draft (26). Entwicklung: ruhiger, gibt ab, bittet.
- Stranger: "Squall from a quarter to seven. Shutters on the row; I'll be going down the steps with a list. Mr. Halvorsen will already have done half."
- Friendly: Streikposten: "I stood between Miss Njord and the soup for forty minutes. Both of them were within the rules. It was the longest forty minutes of the term."  · Option: "Who won?" → "The soup. It always does." AFF +1.
- Friend: Cas' Überraschung: "A quarter past seven in the studio, Thursday. Nobody may say the word 'surprise' within earshot of Cas. I've briefed the fountain." · Option: "Put me on the door." → AFF +1, Flag `teobalt_cas_door` (neu).
- Trusted: "I'd like to ask you something for me. Next time I lose and start citing the light, say 'well swum' at me. Loudly. I'll hate it. Do it anyway." · Option: "Deal. Volume four." → AFF +2 „Took the job“; Flag `teobalt_asked_rowan` (neu, erste eigene Bitte, `teobalt_7` aufgelöst).

## Lücken und Ideen
- [ ] **Affection-Staffelung fehlt überall:** keine Stufen-Szene prüft `BOND(s, "teobalt")`. Pro Stufe mindestens die Begrüßung oben einbauen (`BONDV("teobalt", 1/2/3)`).
- [ ] **post_placement × Friendly** ohne Bezug auf die Fähre: Rückgriff auf `chat_teobalt_x` (PIER) oder `stapler_returned` (Delle).
- [ ] **evening1 × Friend:** Postkarte an die Mutter (harmlos), öffnet `teobalt_5`.
- [ ] **classes × Friendly/Friend:** `teobalt_4` (Graphpapier, Board-States) ist offen: Zeile im Design Lab.
- [ ] **club_fair × Friendly:** Donnerstagsspiel (`teobalt_thursday`) wird nie gespielt: Option mit Duell an Tag 4.
- [ ] **bonfire × Friendly:** `teobalt_x_danced_freddie` liegt vor, wird nicht erwähnt.
- [ ] **town × Friendly:** `t8_hesper_teobalt` („Tell him the nibs“) unbeantwortet.
- [ ] **tod:** Stufe fehlt; eine Zeile wie oben genügt.
- [ ] **Woche 2 × alle:** Freddie-Flags (`tf_together`, `tf_slow_way`, `tf_race_done`, `tf_left_towel`) werden in der Freetime nie gelesen; je eine Zeile.
- [ ] **Woche 2 × Friendly:** Wahl zum Sprecher (`teobalt_2`, offen) und Reparatursamstag (`teobalt_3`, offen; Bibel `teobalt_e1`).
- [ ] **Woche 2 × Stranger:** `chal_teobalt_no` („Ask me next week“) einlösen: Revanche mit schriftlichen Bedingungen (`teobalt_like_8`).
- [ ] **Woche 3 × Friend:** Freshman Cup als Stufe 3 des Verlierens (Bibel); `teobalt_9` sichtbar machen ohne Rennen-Wiederholung.
- [ ] **Woche 3 × Trusted:** Mutter/MS (`teobalt_secret`, offen) – einziges Tor für den tiefen Kern.
- [ ] **Woche 4 × Friend/Trusted:** `teobalt_7` (bittet nie) auflösen; `teobalt_8` („things I could not fix“) zeigen.
- [ ] **Woche 4 × Friendly:** `teobalt_6` (schiefe Bilder, aus dem Fakultätsflügel geworfen) als Anekdote.
- [ ] **Tuba (`teobalt_tuba_quest`):** Auflösung fehlt; erst Besitzer im Wissenskatalog festlegen, dann Zeile.
- [ ] **Wissen `teobalt_x_unexplained_list` × Woche 3–4:** Nachtrag nach `umb_teobalt_list` („Somebody is buying oil for the locks.“) ohne Spuk.

**Zeilenvorrat (Vorschläge für `POOL.teobalt`):**
- `{ when: (s) => s.day >= 8 && F("tf_together")(s), t: "\"Six-forty. Lanes. She timed me at forty-four this morning. I've stopped disputing the watch. Mostly.\"" }`
- `{ when: (s) => s.day >= 12, t: "\"Council papers till five. If you see a first-year with a box file and no expression, that's me. Wave.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "teobalt") >= 1, t: "\"Still teal. Paler. That's progress, in teal.\"" }`
- `{ when: (s) => s.day >= 15 && F("tf_race_done")(s), t: "\"I said 'well swum' before breakfast today. First. Freddie wrote it on my hand so I'd have proof.\"" }`
- `{ when: (s) => s.day === 23, t: "\"Squall at a quarter to seven. Boats in, shutters down, nobody on the pier. I'll count the row at seven.\"" }`
- `{ when: (s) => BOND(s, "teobalt") >= 2, t: "\"Sit for a minute. I've timed it. A minute is allowed.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "teobalt") >= 3, t: "\"I left the clipboard in my room this morning. On purpose. I keep reaching for it. It's like a missing step.\"" }`
- `{ when: (s) => KNOWS(s, "teobalt_x_hesper_nibs"), t: "\"I went in. To the stationer's. I bought one nib. I've been looking at it for two days.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.teobalt.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon council_room, Evening rare_common_room, Night rare_room · weekend: Morning commons_beach, Midday campus_store, Afternoon council_room, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 11): `commons_beach` (g3_pp), `quad` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `bonfire_pit` (g3_bf), `main_gate` (g3_tw), `beach_cove` (g3_bd), `rare_lobby` (g3_eve), `council_room` (q_teobalt_eve0), `commons_kitchen` (q_teobalt_back), `bonfire_pit` (sd2_ev)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js teobalt --day N`.

### Gesprächsstufen (`talk_teobalt_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 41 | 7 | 2 | **0** | 15 Fakten |
| evening1 | 1 | `Grund` | 12 | 5 | 0 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 27 | 6 | 1 | **0** | 7 Fakten |
| classes | 3, 5 | `Grund` | 18 | 5 | 1 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 19 | 7 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 18 | 9 | 0 | **0** | 7 Fakten |
| town | 6–7 | `Grund` | 16 | 5 | 0 | **0** | 6 Fakten |
| beach | 7 | `Grund` | 11 | 4 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 16 | 5 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:840` (9 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … + e.what + … + e.when + … + e.where + … He taps the clipboard. \"It's on the rota. Everything is on the rota.\"
- [immer] \"Council session this afternoon, two till five, in the chamber. Open to any student. … Thursdays are petitions and rulings. … Mondays are the agenda. … Nobody…
- [immer] \"Jun-ho is in the student lounge until ten, rearranging the board games by complexity. He says it's a kindness. The lounge hasn't been consulted.\"
- [immer] \"Before the bell, I'm in the library. Third table from the window; it gets the light at a quarter past eight. I've timed it. Item: worth knowing.\"
- [immer] \"Evening. The Rare common room has a rota for the kettle. It works. I'm told that's unusual. I'm told that in a tone.\"
- [immer] teobalt_teal_noticed … \"Still teal.\" He points the pen at you, kindly. \"Teal is a column, not a criticism.\"
- [immer] \"Item: somebody nominated me for first-year representative. I suspect Pilar. I filled in a second form to say I was surprised.\" A pause. \"The ballot is … to…
- [immer] \"Twenty-four to thirteen.\" He says it as if checking it against the sheet. \"I keep wanting to apologize to Gideon. I've drafted it. It's eleven lines, one p…
- [immer] \"Three things. One: hello. Two: nothing has gone wrong in the last hour. Three: I'm suspicious of two.\"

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
| tod | — | — (gleich) | — (gleich) | — (gleich) |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("teobalt", n)` bzw. `BOND(s, "teobalt")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:hedda_4` „She starts a new petition roughly every week and actually collects the signatur…“ in `talk_teobalt_post_placement`
- `knows:maisie_x_talks_to_machines` „She talks to machines like animals: pats a mended lamp and says good morning to…“ in `talk_teobalt_post_placement`
- `knows:teobalt_x_teal` „He color-codes the people on his lists, and Rowan is teal.“ in `talk_teobalt_day2`
- `knows:teobalt_x_unexplained_list` „He keeps a list of everything nobody at the Academy has explained yet; at the t…“ in `talk_teobalt_classes`
<!-- GEN:END -->
