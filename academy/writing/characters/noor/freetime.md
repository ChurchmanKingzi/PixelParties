---
id: noor
kind: freetime
---

# Noor Al-Sayed — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_noor_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Noor klingt in der Freetime, als hätte Rowan sie zwischen zwei Absätzen erwischt. Sie markiert die Stelle, sieht auf, sagt zuerst einen kleinen Befund (ein Widerspruch, ein Tippfehler, eine Zahl) und dann die Lage mit genauer Uhrzeit und genauem Ort. Tipps gibt sie als Regel mit Fundstelle („Card text beats rule text.“), nie als Ermahnung. Persönliches kommt nur, wenn Rowan fragt, und nie über Abwesende. Ihre Plätze: werktags Unterricht, Trial Domes, nachmittags Bibliothek, abends Rare-Gemeinschaftsraum oder der Brunnen. Am Wochenende ab Woche 2 morgens der Kartenladen (Floor Judge mit Mika), nachmittags Dachgarten, abends Bibliothek. Montags 19:00 Judge Circle, donnerstags abends Charter Reading Group.

Stufen: Stranger bekommt „Mr. Vance“, Termine und eine korrekte Auskunft. Friendly bekommt „Rowan“, die Bibliothek am Samstag, den Judge Circle und kleine trockene Befunde über Sunny und den Registrar. Friend bekommt den freigehaltenen Stuhl, die Liste der einunddreißig ungerechten Regeln zum Streiten, den Vater, die stillen Räume und die Frage, ob sie je eine Regel gebrochen hat. Trusted bekommt die Sache mit fünfzehn, einmal, und eine erste nummerierte „advisory opinion“, ausdrücklich nicht bindend. Fehlgriffe bei ihr: Klatsch, „only casual“, „walking rulebook“, Verachtung für Judges, körperliche Nähe ohne Frage, sie um ein Urteil bitten und es dann nicht annehmen (−1 bis −2).

Entwicklung: Woche 1 ist Ankommen in Regeln: Hausregeln, Artikel sieben, Kirishima, Judge-Circle-Stand, Feuer, Bibliothek, Meer. Woche 2: der erste Judge Circle, das Sheet und seine Tippfehler, die Countersign-Frist am Clerk-Tisch (Tag 10), donnerstags zu zweit mit Jun-ho, das Ruinenfeld (Tag 13), Floor Judge im Kartenladen. Woche 3: Freshman Cup als Spielerin (nicht als Judge), Zeitnehmerin beim Swim Meet (Vorschlag), Artikel 4 Anmerkung 2 (Tag 18, `umb_noor_note`), Saoirses bloße Füße. Woche 4: Study Groups prallen auf ihren Montag, der Squall als „the sea making a ruling“, Sternwarte, Cas' Geburtstag als korrekt gehütetes Geheimnis. Keine Visitor- oder Charter-Magie: die Charter bleibt in Akt 1 ein seltsam formulierter Schultext.

Erreichbarkeit: Durch `meet_noor` und `table_settle` liegt Friendly schon an Tag 1 in Reichweite, Friend frühestens Ende Woche 1, Trusted ab Woche 3. Wo eine Stufe nicht erreichbar ist, gilt die nächstniedrige Fassung.

**Plan (Entwurf; S = Stranger, F = Friendly, Fr = Friend, T = Trusted):**

- **post_placement (Tag 1, Rare-Lobby)**
  - S: Grundfassung (Hausregeln 7/11, Placements, Kirishima).
  - F (kennt ihn von der Fähre): "Rowan. We have now been introduced by a ship and by a board. I consider it settled." Option: "Have you written the letter about rules seven and eleven yet?" (nur mit `KNOWS(s, "noor_x_house_rules")` oder nach `isle_noor_done`) → "Drafted. I shall deliver it tomorrow, and again on Thursday." AFF +1 „Asked about the letter“.
  - Doppelung: `isle_noor` erzählt den Widerspruch schon. Mit `isle_noor_done` die erste Zeile ersetzen durch "Seven and eleven still contradict. I checked by daylight, as promised."
  - Fr/T: an Tag 1 kaum erreichbar; wenn doch, wie F.
- **evening1 (Tag 1, Brunnen)**
  - S: Grundfassung.
  - F: Option "Did you always read rules for fun?" → "My father is a port arbitrator. I did my homework at the back of hearings. Other children had cartoons. I had demurrage." LEARN `noor_7`, AFF +1 „Asked where it started“.
  - Fr/T: nicht erreichbar.
- **day2 (Tag 2, Rare-Lobby / Lecture Hall)**
  - S: Grundfassung.
  - F (nach Orientation): "I signed last. I read first. A signature is the last thing one does with a document, not the first." Option: "Did the misprint on page nine bother you?" → "Miss Brandt found it. I found it eleven minutes later. We have agreed not to discuss the eleven minutes." Hält Anni als Rivalin fest. AFF +1 „Asked about the page“.
  - Fr/T: wie F.
- **classes (Tag 3/5)**
  - S: Grundfassung (Kirishima, Sunnys Berufung).
  - F, mit `talk_noor_seven`: sie fragt ab: "Article seven. You said you would read it. What does it say? Exactly."
    - Option A: "'What was taken without a game is owed. Any who counted it may call the debt, and the debtor may not name the terms.'" → "Word for word." A pause. "Then you have found both exceptions, whether you know it or not. A thing taken without a game is not settled at a table; it is owed. And the one who owes does not choose. The Chancellor said every conflict may be settled at a table. Article seven says: not those." AFF +2 „Kept his word on article seven“; neues Flag `noor_seven_read`.
      - Lesart der zwei Ausnahmen ist ein Vorschlag. Die Bibel nennt sie nirgends, und der Kanontext von Artikel 7 hat zwei Sätze, nicht vier. Vor dem Einbau klären.
    - Option B: "I didn't read it. I meant to." → "Thank you for saying so plainly. Most people tell me what they think it says." AFF +1 „Admitted it plainly“.
  - Fr: "I leave at a quarter past one. The music practice room is empty then. I have checked every room on this corridor." LEARN `noor_4`. Option "Empty for what?" → "For prayer. Five times a day. I found the quiet rooms in the first week; it is the most useful survey I have done." AFF +1 „Asked, did not debate“ (`noor_like_5`).
  - T: nicht erreichbar.
- **club_fair (Tag 3–4, Judge-Circle-Stand)**
  - S: Grundfassung.
  - F: Option "How many names do you need?" → "Five, for a room. We have four. Teobalt offered to sign twice. I declined on his behalf." AFF +1 „Asked what the club needs“.
  - Fr: Option: Sit behind the Judge Circle table with her for ten minutes. → zwei Leute bleiben stehen, einer unterschreibt. "You sat at the unpopular table in front of the whole Quad. I noticed. So did they." LEARN `noor_like_8` (offen), AFF +2 „Sat at my table in public“.
  - T: nicht erreichbar.
- **tod (Tag 3–4, Abend/Tag nach Fionas Spiel)**: Noor war nicht dabei. Eigene kurze Fassung statt Lücke:
  - S/F: "I have heard three versions of last night at breakfast and believed none of them. I should like to hear none at all."
  - F-Option: "Would you have played?" → "Truth, every time. Which is why nobody would have asked me anything." AFF +1 „Asked about me, not about them“.
  - Erzählt Rowan stattdessen Einzelheiten: −1 „Brought me gossip“ (wie im Feuer).
- **bonfire (Tag 5–6)**
  - S: Grundfassung (eine Stunde, sieben Rulings, zwei abgelehnt).
  - F: Option: Sit down on the sand, a hand's width away. → "Thank you." Nach einer Weile: "That is the correct distance. You did not have to be told." AFF +1 „Respected the distance“ (Gegenstück zur bestehenden −1-Option).
  - Fr (Tag 6): "'Point of order.' I said it at the dancing. A mixer includes dancing. I was correct, and then I was dancing. I did not foresee the second part." LEARN neu (Vorschlag) `noor_x_danced_point_of_order`. Option: "You were good at it." → "I was adequate. Adequate is a high mark, from me." AFF +1.
  - T: nicht erreichbar.
- **town (Tag 6–7)**
  - S: Grundfassung (Bibliothek, grüne Tinte).
  - F: Option "Mint tea after the library?" → "The Night Market sells it by weight. I have already calculated the weight." AFF +1 „Asked me for tea, plainly“ (`noor_like_4`, `noor_like_7`; Bibel-Geschenk Minztee).
  - Fr: Option "Where's home, when you say it?" → "A city in the south that smells of bread and sea, and a port in the north that smells of rain and diesel. I say 'home' about both and mean different rooms." LEARN `noor_6`, AFF +1 „Asked about home without a debate“.
  - T: nicht erreichbar.
- **beach (Tag 7)**
  - S: Grundfassung (elf Pfiffe, „no exceptions“).
  - F: wie Grundfassung. Zusätzlich, wenn Rowan den Spaziergang gewählt hat: "Tomorrow evening, seven o'clock. You know the room." (Judge Circle, nur mit `talk_noor_circle`).
  - Fr: Option "Did your father work at the sea?" (mit `KNOWS(s, "noor_7")`) → "On it, in a sense. Two ships, one berth, and both captains certain. He listened to the end of both. Then he said who." AFF +1 „Remembered my father“.
  - T: nicht erreichbar.
- **Woche 2 (Tag 8–14)**
  - S: Grundfassung week2 (Sheet, Judge Circle).
    - Tag 10: "Countersigning closes at the Evening bell. Ten ranks for an unsigned list. I did not write that rule. It is on my list." (berührt `noor_8`, ohne es zu erklären).
  - F: Tag 11/12: "Thursday's reading group was two again. Jun-ho and I. Two is not a group. We waited forty minutes, and then we read nothing, correctly." Option: "Can I come next Thursday?" → "Seven o'clock, the long table under the west window. Three is a group." Neues Flag `noor_reading_invited`; `umb_noor_note` (Tag 18) sollte es lesen („You came. As stated.“). AFF +1 „Asked to join on Thursday“.
  - F, mit `talk_noor_circle`: "You brought a ruling you got wrong and read it aloud. Nobody laughed. That is my doing; I glared." AFF 0.
  - Fr, Wochenende (Tag 13/14 Kartenladen, `noor_3`): Option: Call her to your table as judge, and take the ruling against you without a word. → "Ruling stands. Thank you for calling me." Später: "You did not argue. People almost always argue." LEARN `noor_3`, AFF +2 „Called me as judge and abided by it“ (Vorstufe `noor_e1`/`noor_e6`).
  - Fr: Option "Show me one of the thirty-one tabs." → Handbook Abschnitt vier, Zuspätkommen ohne Ausnahme. Rowan muss ernsthaft widersprechen und nachgeben, wenn sie recht hat. Unterwahl:
    - "Then the rule should say why." → "It should. That is the letter I owe." AFF +2 „Argued it and conceded“ (Vorstufe `noor_e2`).
    - "You're right, it's unfair." → "Agreeing is not arguing." AFF 0.
  - T: in Woche 2 kaum erreichbar; wie Fr.
- **Woche 3 (Tag 15–21)**
  - S: "Freshman Cup registration closes on Thursday. I have entered as a player. Judges who have not lost in public are guessing." Tag 17: "Swim meet at three. Timekeepers wanted. I volunteered; I do not round." (Vorschlag: Noor als Zeitnehmerin beim Sieg ihrer Zimmergenossin.)
  - F: Tag 17/18: "I timed my roommate's relay leg. Fifty-eight point four. She asked me to make it fifty-eight. I said that I had not been asked to time a wish." Option: "Did she appeal?" → "To whoever. Whoever upheld the stopwatch." AFF +1.
  - Fr: Option "Have you ever broken a rule on purpose?" → "No." A long pause. "I used to think that was the whole of a character. I am beginning to suspect it is only a record." LEARN `noor_9`, AFF +1 „Asked me honestly, again“.
    - Tag 14–21, Saoirse: "Miss Flynn played barefoot at a sanctioned table. Twice. I wrote her up twice. She thanked me both times. I do not know what to do with that."
  - T: Option, nur mit `BONDV("noor", 3)` und abends in der Bibliothek: "You said once you lost a friend to a correct ruling." (nur, wenn sie den Satz vorher gesagt hat) → Schulfinale mit fünfzehn, korrekte Strafe, die Freundin weg. "I was right. Being right has never once kept me company." Rowan soll sie nicht freisprechen; Option "Were you right, or were you hiding?" → "Yes." A breath. "That is the whole difficulty." LEARN neu (Vorschlag) `noor_x_final_penalty`, AFF +2 „Did not acquit me“.
- **Woche 4 (Tag 22–26)**
  - S: Tag 22: "Study groups meet Mondays and Thursdays at seven. So do the Judge Circle and the reading group. I have written to the library. Twice." (Verwandelt den Kalenderwiderspruch in einen Befund.)
  - F: Tag 23/24, nach dem Squall: "The sea made a ruling last night. Nobody appealed." Tag 25 (Cas' Überraschung): "I have been told about a surprise and told to keep quiet. I am keeping quiet precisely. Please do not ask me where."
  - Fr: Option "What was it like at the observatory?" (mit `umb_star_eye_noor`) → "The light left before the Academy was built. I find it restful that some things are older than the rules about them." AFF +1 „Remembered the eyepiece“. Liest den bisher ungelesenen Flag `umb_star_eye_noor`.
  - T: "Advisory opinion number one. Rowan Vance: you are permitted to say what you want out loud. I have checked. There is no rule against it." Kein Romanzenangebot. LEARN neu (Vorschlag) `noor_x_advisory_opinions`, AFF +1 „Took the opinion seriously“; Gegenoption "Is that binding?" → "Advisory. Not binding. Which is why you should take it." AFF +1.

## Lücken und Ideen
- [x] `talk_noor_seven`: eingelöst in `classes` und `club_fair` (Options-Baustein `SEVEN`, `93-talk-g3.js`; Flag `noor_seven_read`), Wortlaut nach `plot.CHARTER`, ohne die zwei Ausnahmen zu benennen. Der Kanontext von Artikel 7 (`plot.CHARTER`) hat keine ausdrücklichen Ausnahmen und zwei Sätze, nicht „four sentences“ wie in `meet_noor`. Bibel oder Text angleichen.
- [ ] Keine Zeile prüft `BOND`/`BONDV`: Friend- und Trusted-Zeilen fehlen ganz. Mindestens je Woche 2–4 eine Fr-Option und ab Woche 3 die T-Szene (fünfzehn) anlegen.
- [ ] Woche 3 und 4 haben keine eigenen Zeilen. Freshman Cup (Noor spielt, Tag 19–20), Swim Meet (Tag 17), Reading Group (Tag 18), Study Groups (Tag 22), Squall (Tag 23), Stargazing (Tag 24) sind ungenutzt.
- [ ] `noor_3` (Kartenladen), `noor_4` (Gebet), `noor_7` (Vater), `noor_9`, `noor_10` (Lucas' Tische), `noor_11` (Richterlog sonntags) sind offen. Oben verteilt auf evening1/classes/Woche 2/Woche 3. `noor_10` und `noor_11` fehlen noch: Sonntagabend-Zeile Woche 2/3 („I am rereading the week. Fourteen calls. One I would make differently.“).
- [ ] `umb_noor_note` präsentiert die undatierte Linie neu, auch wenn Rowan sie an Tag 2 schon von Noor gehört hat (`noor_x_undated_line`). Mit `KNOWS` verzweigen.
- [ ] `umb_noor_read`, `umb_noor_year`, `umb_star_eye_noor` setzen, aber niemand liest. Woche 3/4: wer `umb_noor_read` hat, bekommt "Article Three on Thursday. You read Two well. Read it twice before you come." Wer `umb_noor_year` hat, bekommt "Nine years. I keep doing the arithmetic. It keeps coming out nine."
- [ ] `chal_noor_no` (Rowan lehnte ihre Herausforderung ab) folgenlos. Einmal in Woche 2: "You declined a game on the island. That was within your rights. I mention it only so that you know I noticed, and that it changed nothing."
- [ ] Freetime-Option „Sit down right beside her“ (−1) ohne Wiedergutmachung. Die F-Option „a hand's width“ (oben) ist das Gegenstück.
- [ ] Geschenkidee aus der Bibel (`noor_x_honest_compass`, offen): ein Kompass vom Harbor Market (Tag 13). Sie testet ihn, „it points the same way whoever is holding it“.

**Vorrat (in POOL.noor als `w:` eintragen):**
- `{ when: AND(FROM(15), (s) => DOW(s) === 0, EVE, (s) => s.minutes < 1140), t: "\"Judge Circle in an hour. Tonight's question: does a trigger that fizzles still count as having triggered? I have an answer. I should like to be argued out of it.\"" }`
- `{ when: AND(FROM(11), (s) => DOW(s) === 3, EVE), t: "\"Reading group at seven, under the west window. We begin at Article One when there are three. I am patient. The Charter is more patient.\"" }`
- `{ when: AND(FROM(13), WKE, MORN), t: "\"The card shop, ten until two. Mika and I are on the floor. If you hear somebody call 'Judge!', it is one of us, and we will both turn round.\"" }`
- `{ when: AND(FROM(8), (s) => DOW(s) === 6, EVE), t: "\"Sunday. I am rereading the week's calls. Eleven. I would make ten of them again. The eleventh I am still deciding about, which is the point of Sunday.\"" }`
- `{ when: AND(FROM(14), F("talk_noor_circle")), t: "\"You came to the Circle. You may stop coming whenever you like. I should prefer that you did not, and I am saying so because it is true.\"" }`
- `{ when: (s) => s.day >= 19 && s.day <= 20, t: "\"Cup day. I am a player today, not a judge. It is very strange to raise my hand and wait for somebody else to come.\"" }`
- `{ when: AND(FROM(22), F("umb_noor_year")), t: "\"Nine years. I keep doing the arithmetic. It keeps coming out nine.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.noor.schedule`): weekday: Morning classroom, Midday trial_dome, Afternoon library, Evening rare_common_room, Night rare_room · weekend: Morning card_shop, Midday card_shop, Afternoon rooftop_garden, Evening library, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 16): `rare_lobby` (g3_pp), `main_gate` (g3_pp2), `quad` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `beach_cove` (g3_bd), `w_market` (_mk_514), `w_well_court` (q_noor_start), `w_well_court` (q_noor_table), `w_well_court` (q_noor_meet_vigo), `w_windmill` (q_noor_meet_mill), `w_windmill` (q_noor_meet_door), `w_well_court` (q_noor_end), `w_well_court` (q_noor_sit), `bonfire_pit` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js noor --day N`.

### Gesprächsstufen (`talk_noor_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 19 | 5 | 1 | **0** | 12 Fakten |
| evening1 | 1 | `Grund` | 13 | 4 | 1 | **0** | 9 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 23 | 7 | 2 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 14 | 5 | 2 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 15 | 9 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 14 | 7 | 0 | **0** | 6 Fakten |
| town | 6–7 | `Grund` | 13 | 6 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 10 | 4 | 0 | **0** | 5 Fakten |
| week2 | ab 8 | `Grund` | 10 | 4 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2616` (11 Zeilen):

- [immer] \"I chair the Judge Circle on Mondays. Last week twelve people argued about a single trigger for an hour and forty minutes. It was a good evening.\"
- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … For the record: … + e.when + … + e.where +
- [immer] \"Judge Circle tonight, seven o'clock, Seminar Room 2B. Bring a ruling you got wrong. Everybody has one by Monday. That is not a criticism. It is a statistic.\"
- [immer] \"My roommate is at the pool. She is always at the pool. I have stopped stating it as a location and begun stating it as a condition.\"
- [immer] ), (s) => !!(STORY.romance && STORY.romance.route(s) === … ) && ((s.vars || {}).sunny_step || 0) >= 1), t: … My roommate now reports your whereabouts to me at …
- [immer] \"The library from two until six. You may use the third step again. It has been repaired. I have withdrawn the record, and thanked the carpenter in writing.\"
- [immer] \"The fountain at this hour is the quietest place on the island. I go there to read the day's rulings back to myself. All of them held. That is a good day.\"
- [immer] \"Two players asked me today whether they had to follow a card they had both misread. I said yes, and then I said, read it again, to the end. They had been arg…
- [immer] \"The council's Saturday session is closed, the registrar is in town and the library belongs to me and the girl at the tutor desk. We nod. It is the correct am…
- [immer] \"Rowan.\" A nod that counts as a ruling. \"Nothing has changed since this morning. I checked.\"
- [immer] \"Rowan.\" She lifts one finger, reads to the full stop, and lowers it. \"Now. Good. You have my attention.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("noor", n)` bzw. `BOND(s, "noor")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:noor_2` „She plays a great deal — 'one cannot judge a game one has never properly lost' …“ in `talk_noor_post_placement`
- `knows:noor_x_likes_roommate` „She gets on absurdly well with her roommate, who unpacks by throwing.“ in `talk_noor_evening1`
- `knows:noor_x_kirishima_model` „She means to become the kind of judge Ms. Kirishima is: 'She reads to the end o…“ in `talk_noor_day2`
- `knows:noor_x_house_rules` „She found that two of Rare Hall's twelve framed house rules contradict each oth…“ in `talk_noor_day2@rare_lobby`
- `knows:ashton_x_asked_sunny` „On day 2 he asked Sunny, the Rare Hall lifeguard who laughed at his rose, to di…“ in `talk_noor_classes`
- `knows:sunny_3` „She tells people she likes them the moment she decides it — and tells them just…“ in `talk_noor_classes`
<!-- GEN:END -->
