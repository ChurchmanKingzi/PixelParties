---
id: nathan
kind: freetime
---

# Nathan Whisper — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_nathan_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang:** Nathan ist laut, schnell und in Großbuchstaben, er lacht zuerst über sich. Jede Szene darf genau einen leisen Moment haben, und der Text markiert ihn ausdrücklich. Der Tic „No offense“ kommt höchstens einmal je Szene und nur nach einer echten Taktlosigkeit. Er erzählt Neuigkeiten, die halb falsch sind; Rowan korrigiert oder lässt es stehen.

**Je Stufe ändert sich weniger die Lautstärke als die Richtung:**
- **Stranger:** Er redet an Rowan vorbei.
- **Friendly:** Er redet mit ihm.
- **Friend:** Er fragt ihn etwas und wartet auf die Antwort.
- **Trusted:** Er sagt etwas leise, das er sonst niemandem sagt.

**Belohnung und Strafe:**
- **Plus:** Ehrlichkeit, geteiltes Essen, lautes Widersprechen, Zuhören beim Notizbuch, gehaltenes Wort.
- **Minus:** „stupid“, Flüstern, Sarkasmus, Spott über Baylee oder Kleinere.

**Woche 3/4 zeigen Entwicklung:** Brant-Konflikt (Bibel e2), Sonntagsanruf, der Satz über die Schule. Er lernt, eine Sache NICHT allein zu „handle“. Kein Vorzeichen auf Tag 26 und keine Sonderbehandlung (RULES 9).

**PLAN**

Legende: **S** Stranger, **Fy** Friendly, **Fr** Friend, **T** Trusted. Staffeln mit `BOND(s, "nathan") >= n`. Neue Schlüssel sind „neu (Vorschlag)“.

- **post_placement (Tag 1):**
  - **S:** Bilanz und Sockenanzeige (bestehend). Neu nur, wenn Rowan ihm ausweicht: „You went QUIET. Is that a Rowan thing or a me thing?“
  - **Fy:** Option *"You played well. Loud, but well."* → „LOUD BUT WELL! That's going on my DOOR!“ Ergebnis: `nathan_like_3`, AFF +1.
  - **Fr:** (Tag 1 höchstens 54, nur knapp.) Er gesteht, dass er die Ladder nicht ansehen kann, bevor Rowan es weiß. Ergebnis: `nathan_x_cant_look`, AFF 0.
  - **T:** — (Tag 1 nicht erreichbar).
- **evening1 (Tag 1):**
  - **S:** Supper, Löffel (bestehend).
  - **Fy:** Option *"Your mom put boosters in your bag?"* (nur `nathan_gave_booster`) → „She TEXTED me. 'Did it work.' I said yes. It worked, right?“ Ergebnis: neu (Vorschlag) `nathan_x_mom_texts`, AFF +1.
  - **Fr:** Er warnt vor dem Schnarchen ein zweites Mal, diesmal leise und ernst: „If it's bad, throw a sock. Not a shoe. Dom threw a shoe once.“ Ergebnis: `nathan_x_brothers`, AFF +1.
  - **T:** — (nicht erreichbar).
- **day2 (Tag 2):**
  - **S:** Ladder-Tafel, Lilia Mann (bestehend).
  - **Fy:** Er schickt Rowan zur Tafel. Option *"I'll look. You stand behind me."* → „Behind you! Like a SHIELD! You're a shield!“ Ergebnis: AFF +1 („Looked for me“).
  - **Fr:** Option *"Why can't you look at your own name?"* → Quieter: „Because if it's at the bottom it's true, and if I don't look it's just probably.“ Ergebnis: neu (Vorschlag) `nathan_x_probably`, AFF +1.
  - **T:** — (Tag 2 höchstens 66).
- **classes (Tag 3, 5):**
  - **S:** Ashdown-Satz, Krabbe (bestehend).
  - **Fy:** Notizen gemeinsam (bestehend). Neu: Er bittet Rowan, ihm etwas vorzulesen, „because your voice is less boring than the board“. Ergebnis: AFF +1. Kein Wort zur Legasthenie.
  - **Fr:** Option *"The crab's actually good. You should draw the cards like that."* → „…You think?“ Not loud. „Nobody says that about the crab.“ Ergebnis: neu (Vorschlag) `nathan_x_draws_well`, AFF +2.
  - **T:** — (vor Tag 7 nicht erreichbar).
- **club_fair (Tag 3–4):**
  - **S:** Astronomie, Schwimmteam (bestehend).
  - **Fy:** Option *"I'll teach you to float. Before the lifeguard finds out."* → „DEAL. Don't tell Baylee. He'll want to come and he sinks like a FRIDGE.“ Ergebnis: AFF +1, Flag `nathan_float_promise` (Vorschlag; in Woche 2 einlösen → `nathan_like_5`).
  - **Fr:** Battle Team. „Willas says the captain picks. I'm going to stand where she can see me. For a month. Will you stand with me? Not CLOSE. Near.“ Ergebnis: AFF +1.
  - **T:** — (nicht erreichbar).
- **bonfire (Tag 5–6):**
  - **S:** Planke, Muschel (bestehend). Bibel e1: mit ihm zum Bonfire gehen.
  - **Fy:** Option *"You said 'shut up' about yourself four times tonight."* → „Did I? It's — habit. Home habit.“ Ergebnis: `nathan_x_shut_up` (falls neu), AFF +1.
  - **Fr:** Er hält Rowan einen Spieß hin, bevor er selbst isst. „First one's yours. Rule six.“ Ergebnis: `nathan_like_2`, AFF +1.
  - **T:** — (nicht erreichbar).
- **town (Tag 6–7):**
  - **S:** Haizahn (bestehend).
  - **Fy:** Option *"Want to split the chips?"* → „SPLIT! Nobody's ever said SPLIT to me! At home it's grab!“ Ergebnis: `nathan_like_2`, AFF +1.
  - **Fr:** Rowan hat kein Geld; Nathan zahlt mit einem Knopf (`nathan_x_no_coins`). „They didn't take the button. I'll owe you a button.“ Ergebnis: AFF +1, neu (Vorschlag) `nathan_x_owes_button`.
  - **T:** ab Tag 7 möglich, aber town liegt auf Tag 6–7. Zelle entfällt.
- **beach (Tag 7):**
  - **S:** Kanonenkugel, Baylees Sonnenbrand (bestehend).
  - **Fy:** Option *Stand in the shallows with him so he isn't the only one not swimming.* → „You're NOT swimming! In SOLIDARITY! That's the nicest thing!“ Ergebnis: AFF +2.
  - **Fr:** „Baylee's red because nobody told him. Next time I'm telling him. Loud.“ Kein neuer Fakt; AFF 0.
  - **T:** „I told Mom about you. Not the ladder. The other stuff. She said 'good, keep him'.“ Ergebnis: neu (Vorschlag) `nathan_x_told_mom`, AFF +1.
- **tod (Tag 3–4):**
  - **S:** nicht eingeladen (bestehend).
  - **Fy:** Option *"I'll tell you one thing. Just one."* → He waits, visibly, which costs him. Ergebnis: AFF +1 („Trusted me with one thing“).
  - **Fr:** „You can not-tell me. Rule four. I wrote it.“ Ergebnis: `nathan_x_roommate_rules` (falls neu), AFF +1.
  - **T:** — (Tag 3–4 nicht erreichbar).
- **Woche 2 (Tag 8–14):**
  - **S:** Sheet, Baylees Kühe (bestehend).
  - **Fy:** Brant (Bibel). „Some Rare Hall guy's taking cards off Tomi's customers. Brant something. I'm going to SAY something.“ Option *"Say it with me there."* → Flag `nathan_brant_backed` (Vorschlag, Bibel e2), AFF +2.
  - **Fr:** Ersatzhüllen (Bibel e2). „Spares. I had spares. Take them.“ Option *Take them, and say thank you properly.* → `nathan_like_3`, AFF +1. Option *"I can't pay you back."* → „Who said PAY? You're broke. It's a fact, not a thing.“ AFF +1.
  - **T:** Sonntag, Tag 14, abends: Anruf bei der Mutter (`nathan_7`), Telefon weit vom Ohr. „That's her quiet voice.“ Ergebnis: `nathan_7`, AFF +1.
- **Woche 3 (Tag 15–21):**
  - **S:** „Tomi says I owe NINE now. It was six. Interest is a SCAM, Rowan.“
  - **Fy:** Brant-Nachspiel. „He took my rares. Both. I'm going to handle it.“ Option *"Don't handle it alone. Promise."* → „…Fine. Badly. I promise badly.“ Ergebnis: neu (Vorschlag) `nathan_x_promised_not_alone`, AFF +1. Nur Akt-1-Fassung von e3; die Notizbuch-Seite nach Tag 27 bleibt der Bibel vorbehalten.
  - **Fr:** `nathan_8` vorbereiten: Rowan sieht, wie Nathan an einem Aushang mit dem Finger liest. Keine Option, die es benennt. Nathan: „Don't watch me read. Everybody watches me read.“
  - **T:** `nathan_8`, gegatet `s.day >= 15 && BOND(s, "nathan") >= 3`. „They said I was thick. Teachers. Dom and Nicky. Till I was fourteen and a lady with a ruler said 'dyslexic'.“ A pause. „So I decided I'd be honest. You can't be thick at honest.“ Option *"You're not thick, Nathan."* → AFF +2. Option *Say nothing; nudge his knee with yours.* → AFF +2.
- **Woche 4 (Tag 22–26):**
  - **S:** Geisterwache (bestehend Tag 23).
  - **Fy:** Draft-Vorabend (Tag 25). „A hundred and fifty coins! I'm going to spend it ALL on one card! Don't let me! Let me!“
  - **Fr:** Er hat eine neue Raumregel geschrieben. „Rule nine: if somebody says something nice, the other one says it back. I'm going first. You're all right.“ Ergebnis: AFF +1.
  - **T:** Er fragt einmal statt zu erzählen. „What do you want, Rowan? Not the ladder. The OTHER want.“ Neue Option: Rowan antwortet ehrlich → AFF +2, `nathan_like_3`. Keine Andeutung auf die Nacht von Tag 26.

## Lücken und Ideen
- [ ] **Affection-Staffelung fehlt in jeder Stufe:** Fy/Fr/T-Zellen oben als `BOND(s, "nathan")`-Zweige einbauen.
- [ ] **Woche 3/4 haben je nur eine Vorratszeile:** Zellen oben als Zeilen mit `s.day >= 15` / `>= 22` in `93-talk-g2.js:132`.
- [ ] **Brant Kessler ist in der Bibel, im Code aber nirgends:** eigene Szene in Woche 2 (Cafeteria/trial_dome) für Bibel e2; Freetime greift nur nach.
- [ ] **`nathan_7` (Sonntagsanruf) offen:** Sonntage im Akt sind Tag 7, 14 und 21; Abendzeile mit Telefon.
- [ ] **`nathan_like_4` (Zuhörer des Notizbuchs) offen:** Nachtszene in B7, eine Seite ganz anhören, ohne zu lachen (Bibel e2, zweite Hälfte).
- [ ] **`nathan_dislike_3` (Bullies gegen Kleine) offen:** Branden (10) und ein älterer Schüler; Nathan stellt sich davor.
- [ ] **Bex' Sendung („The Top Deck“, er kennt ihr Gesicht nicht):** Zeile ab Woche 2, wenn Rowan Bex kennt: „You KNOW her? What does she LOOK like? No. Don't. It'll ruin it.“
- [ ] **Ungelesen:** `nathan_gave_booster` / `nathan_gift_refused`. Nathan merkt sich, ob Rowan Mamas Booster nahm, und erzählt ihr davon.
- [ ] **Ungelesen:** `chal_nathan_no`. Wöchentliche Herausforderung bleibt, Text erwähnt das Nein. „You said no on the first day. I'm asking anyway. Every week. It's a RULE.“
- [ ] **„Laundry“ entscheiden:** Wenn die Bibel gilt, braucht es eine Szene, in der Nathan den Spitznamen erfindet (nach `told_row_laundromat`), sonst die Bibel anpassen.

Vorratszeilen:
- `{ when: (s) => s.day >= 15, t: "\"Tomi says I owe NINE now. It was six last week. That's not math, Rowan, that's a WEATHER system.\"" }`
- `{ when: (s) => s.day >= 15 && BOND(s, "nathan") >= 2, t: "\"I left the porch light on.\" A shrug that is trying to be small. \"For moths. Obviously. Moths are very — they like it.\"" }`
- `{ when: (s) => s.day >= 15 && s.minutes >= 1260, t: "\"Baylee said a whole sentence in his sleep last night. It was 'mind the gate.'\" Hushed, which for Nathan is normal. \"WHICH gate, Rowan?\"" }`
- `{ when: (s) => s.day >= 22, t: "\"Four weeks! I've been here FOUR WEEKS and nobody's sent me home! I checked the board for my name in the going-home column. There isn't one. There isn't a COLUMN.\"" }`
- `{ when: (s) => s.day >= 22 && BOND(s, "nathan") >= 2, t: "\"You know what I like about you? You argue back. Loud. Nobody at home argues back, they just leave the room.\" A beat. \"No offense to my family.\"" }`
- `{ when: (s) => s.day === 14 || s.day === 21, t: "\"Sunday! Mom calls at seven! She talks for an hour and I hold it out HERE.\" He holds an invisible phone at arm's length. \"She knows. She talks louder.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.nathan.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon cafeteria, Evening bonfire_pit, Night commons_room · weekend: Morning commons_room, Midday arcade, Afternoon trial_dome, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 13): `commons_beach` (g2_nathan_eve), `quad` (g2_nathan_fair), `bonfire_pit` (g2_nathan_bonf), `main_street` (g2_nathan_town), `night_market` (g2_nathan_market), `beach_cove` (g2_nathan_beach), `quad` (g2_nathan_board), `duel_terraces` (g2_nathan_terr), `commons_beach` (g2_nathan_row), `commons_kitchen` (g2_nathan_kitchen), `bonfire_pit` (g2_nathan_pit), `commons_room` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js nathan --day N`.

### Gesprächsstufen (`talk_nathan_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 6 | 1 | **0** | 7 Fakten |
| evening1 | 1 | `Grund` | 20 | 8 | 1 | **0** | 3 Fakten |
| day2 | 2 | `Grund` `commons_room` `cafeteria` `gym` `commons_beach` `commons_kitchen` `bonfire_pit` | 67 | 24 | 1 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 22 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 22 | 5 | 0 | **0** | 3 Fakten |
| bonfire | 5–6 | `Grund` | 26 | 5 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 21 | 4 | 1 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 26 | 5 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 22 | 4 | 0 | **0** | 2 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 20 | 3 | 0 | **0** | 3 Fakten |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | 1 Vorrat-Zeilen | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | 1 Vorrat-Zeilen | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:155` (15 Zeilen):

- [(s) => !!(STORY.quest && STORY.quest.done(s, "inya"))] )), t: `
- [UPK()] "ROWAN! …! I'm telling EVERYONE! I've told four people already and one of them was a gull!"
- [(s) => MORN(s) && KNOWS(s, "baylee_1")] baylee_1 … "Baylee's been up since four-thirty. He fixed something. He won't say what." Suspicious. "I think it was me."
- [LADDER] "You're at …! Ranked counts! Every game! I played four yesterday and lost three, but the fourth was AMAZING!"
- [NF("lilia_recruited")] lilia_recruited … "Still no sighting of Lilia Mann. Her chair's still empty. The plot THICKENS, Rowan. It's practically soup."
- [F("lilia_recruited")] lilia_recruited … "Lilia Mann is REAL. She knew my NAME." He shows you the notebook. "Page twelve. I've crossed out the question mark. In PEN."
- [(s) => s.minutes >= 1050 && s.minutes < 1170] "Supper! Mama's doing the thing with the beans! You know the thing! Nobody knows the thing! It's a SECRET thing!"
- [(s) => s.minutes >= 600 && s.minutes < 840] "I'm going up to the Terraces after this! Come and watch me lose! No — WIN! Come and watch me win! Same thing, different face!"
- [AND(AFTN, SUNNY_)] "It's SO HOT. Baylee says it's 'fine'. Baylee says everything's fine. He'd say a volcano was fine. He'd fix the volcano."
- [(s) => s.minutes >= 1260] "Bed! Not yet! In a minute! Tell me one thing first! Anything! I'll tell the spoon!"
- [(s) => s.day >= 3 && s.day <= 21] "Tomi says a whole class VANISHED up at Umbra House." Hushed, which for Nathan is a normal voice. "He charged me for the second half. I didn't buy it. I'm SCAR…
- [(s) => s.day === 23 && !s.flags["umb_ghost_seen"] && !s.flags["umb_ghost_was_us"]] umb_ghost_seen … umb_ghost_was_us … "You MISSED it! Ghost watch, last night, on the Quad! A light in Umbra House, window to window! Tavita came with a flask an…
- [(s) => s.day >= 11 && s.day <= 25 && !(STORY.quest && STORY.quest.started(s, "nathan"))] )), t: ` … He counts on his fingers.
- [AND(F("nathan_brant_backed"), NOT(CASE_BACK))] nathan_brant_backed … "Brant looked at me in the Mess today. I looked BACK." A pause. "Then I looked at my soup. But first I looked BACK."
- [CASE_BACK] "I nodded at Brant in the Mess. He ALMOST nodded." He holds a finger and thumb a very small distance apart. "That much nod. I wrote it down, but on a normal pa…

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
| Woche 2 (Tag 8–14) | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen | week2 + 1 Tageszeilen |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("nathan", n)` bzw. `BOND(s, "nathan")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:nathan_3` „He is one of four brothers from Brinehaven, a harbor town, and grew up shouting…“ in `talk_nathan_post_placement`
- `knows:nathan_6` „He believes in aliens, bigfoot and a secret fourth major, and has a notebook of…“ in `talk_nathan_evening1`, `talk_nathan_day2`, `talk_nathan_town`
<!-- GEN:END -->
