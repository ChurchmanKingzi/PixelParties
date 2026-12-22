---
id: sunny
kind: freetime
---

# Sunniva "Sunny" Aldane — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_sunny_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Sunny klingt in der Freetime, als käme sie gerade aus dem Wasser, und meist tut sie das. Erste Zeile ist eine Zahl (Bahnen, Pfiffe, Plätze auf dem Sheet, Köpfe), dann kommt die Lage mit Uhrzeit und einer Einladung zum Mitmachen. Tipps gibt sie als Trainerin („Do the arms.“), Persönliches nur, wenn Rowan danach fragt. Ihre Plätze: morgens Becken oder Bucht (zwei Kilometer), werktags nachmittags der Rettungsstuhl, um sechs die Commons-Bucht, abends Gym oder Becken. Am Wochenende morgens Driftwood Cove (Saoirse, Surfen), mittags Bootshaus, abends Hot Springs (Selene). Gesprächsthemen, die immer gehen: Noor (Medaillentabelle, „Dear Whoever“), Baylee, das Sheet, Rennen.

Stufen: Stranger bekommt „Wildcard“, ein Kompliment und ein Wettrennen. Friendly bekommt wet high fives, „I'll keep you“, Noor-Geschichten, Ashton (fünf Tage) und die Bitte, bei Baylee zu helfen. Friend bekommt den Meter Abstand, den sie sonst nie hält, Coralhaven, die Schulter ohne Pointe, das Broschürengesicht und die direkte Frage, wo sie steht. Trusted bekommt „You right?“ als echte Frage und die Andeutung, dass sie „later“ nicht kann, aber nicht die Geschichte (Akt 2). Fehlgriffe bei ihr: „the fun one“, „just“, „relax“ am Wasser, Zaudern, Spott über Anfänger, Leichtsinn im Dunkeln (−1 bis −2). Sie flirtet offen, aber keine Freetime-Zeile legt eine Romanze an: Ihre Route ist die späte fünfte Option und entsteht nur in `sunny_stand` (`42c-sunny-route.js`, Tag 20/21); die Freetime trägt nur den Aufbau (`talk_sunny_advice`, `talk_sunny_brochure`, Vorratszeilen).

Entwicklung: Woche 1 ist Tempo: Fähre, Rennen, Stuhl, Feuer, Teig, Strand, Ashton an und aus. Woche 2: Stuhl offiziell, Baylees Stunden, das Sheet „up eleven“, Freya's First Friday als Gast ohne Pfeife (Tag 12), die Folgen davon. Woche 3: Cup Practice (Tag 16), Swim Meet (Tag 17, Rare Hall gewinnt durch sie), Freshman Cup (Tag 19–20) und ihre Frage „where do I stand“ (Bibel `sunny_e3`, umgesetzt als Ereignis `sunny_stand`, nicht als Freetime). Woche 4: der Squall (Tag 23), in dem sie kurz und ruhig wird und Leute aus dem Wasser und hinter Läden holt; Rowan kann um eine Aufgabe bitten statt um Schutz.

Erreichbarkeit: Durch `meet_sunny` (Liegestütze +4, „I like you too“ +3) ist Friendly an Tag 1 möglich, Friend ab Ende Woche 1, Trusted ab Woche 3. Wo eine Stufe nicht erreichbar ist, gilt die nächstniedrige Fassung.

**Plan (Entwurf; S = Stranger, F = Friendly, Fr = Friend, T = Trusted):**

- **post_placement (Tag 1, Commons-Untiefe)**
  - S: Grundfassung (2–1, Stühle zu niedrig, Arme unter dem Tisch).
  - F, mit `sunny_gave_pengu`: "Pengu in your deck yet? Slide it into somebody's face for me. That's an order." Option: "It's already in." → "Ha! Best home it's ever had. Don't tell my deck." AFF +1 „Played my Pengu“.
  - F, mit `sunny_gift_refused`: "You turned down Pengu. Respect. More slide for me." (liest den bisher ungelesenen Flag; AFF 0).
  - Fr/T: an Tag 1 kaum erreichbar; wenn doch, wie F.
- **evening1 (Tag 1, Commons-Bucht, sechs Uhr)**
  - S: Grundfassung.
  - F: Option: "Nice stroke. That's a compliment, don't make it weird." → "Ha! Stole my line!" She laughs mid-splash. "Keep it. It suits you." LEARN `sunny_like_5`, AFF +1 „Gave the compliment back straight“.
  - Fr/T: nicht erreichbar.
- **day2 (Tag 2, Becken / Rare-Lobby)**
  - S: Grundfassung. Die Zeile „Lifeguard, day one of the job, officially!“ widerspricht `meet_sunny` („not on shift till Monday“). Vorschlag: Tag 2 als „Trial shift. Baraka's watching me watch.“ fassen, offiziell ab Tag 8.
  - F: Option: "What do you think my deck does against the Rare block?" → "Rare's full of waiters. You go first and you go hard. Eberhart's the one who'll make you wait. Don't let him." Unterwahl "I'll do that." → neues Flag `sunny_advice_taken`. LEARN `sunny_like_3`, AFF +1 „Asked what I think“ (Vorstufe `sunny_e2`).
  - Fr/T: wie F.
- **classes (Tag 3/5)**
  - S: Grundfassung (Practicum, Santángel, Ashton-Dinner).
  - F: Option: "Is that a scar on your shoulder?" → "Two! Surgery one and surgery two. Two's the good-looking one." Wenn sie die Schulter noch nicht erzählt hat, kurze Fassung (labrum, seventeen), LEARN `sunny_x_shoulder`, AFF +1 „Asked straight, not sorry“. Unterwahl "That must have been awful." → "Nah. Well. Yeah. Next question." AFF 0.
  - Fr: "I take notes standing at the back. Santángel's stopped looking. I think that's respect." Option: "Want me to save you the back wall?" → "Yes! Nobody's ever saved me a wall." AFF +1.
  - T: nicht erreichbar.
- **club_fair (Tag 3–4, Rettungsstuhl auf dem Quad)**
  - S: Grundfassung.
  - F, mit `talk_sunny_squad`: "Wednesday, three o'clock. Bring the lazy kick. I'll fix it or I'll adopt it." (AFF 0, liest den Flag außerhalb von club_fair).
  - Fr: Option: "Go and sign Noor's sheet with me." → sie springt vom Stuhl; "Teamwork! That's roommates!" Beide unterschreiben bei Noor. AFF +1 Sunny „Did the roommate thing with me“; bei Noor `talk_noor_circle`, falls noch nicht gesetzt.
  - T: nicht erreichbar.
- **tod (Tag 3–4)** — Sunny war nicht an Fionas Feuer (sie war um zehn im Bett), Ashton schon. Eigene kurze Fassung:
  - S/F: "Missed Fiona's game. Asleep by ten; six a.m. is a lifestyle. Ashton told me about it at breakfast in three acts. I asked for the short version. There isn't one."
  - F-Option: "Truth or dare, though. Which would you pick?" → "Dare. Obviously. Truth I'd just tell you anyway." AFF +1 „Asked me, not about them“.
  - Erzählt Rowan Einzelheiten über Ashtons Dare: "Mate. I'll get it from him. Badly, but from him." AFF −1 „Brought me gossip“.
- **bonfire (Tag 5–6)**
  - S: Grundfassung (dampfend, Medaillentabelle).
  - F (Tag 5): Option: "Would you really have carried Noor?" → "Fireman's lift. She'd have filed a complaint from my shoulder. In writing. Upside down." AFF +1.
  - F, mit `bf_duel_sunny`: "Twenty push-ups in the sea! Whoever lost. I've forgotten again. Both of us, then." (verbindet Duell und den Liegestütze-Running-Gag).
  - Fr (Tag 6): wie F; zusätzlich mit `bf_danced_sunny`: "You dance like you swim. Sideways, keen, no shame. Best kind." AFF 0 (liest den bisher ungelesenen Flag).
  - T: nicht erreichbar.
- **town (Tag 6–7)**
  - S: Grundfassung (Teig, Rennen, Kai).
  - F: Option, nach dem Ashton-Satz: "You all right about Ashton?" → "Me? Yeah. Said it when I liked him, said it when I stopped. That's the deal. No waiting." LEARN `sunny_x_hates_waiting`, AFF +1 „Asked me straight“.
  - Fr: Option: "Where's Coralhaven, really?" → "Hot north. Reef, mangoes, a pool with no roof and a clock you could see from the sea. Everybody knew my splits. Everybody." LEARN `sunny_6`, AFF +1. Geschenkhinweis Bibel: Mango vom Fischmarkt.
  - T: nicht erreichbar.
- **beach (Tag 7, Hochstuhl Driftwood Cove)**
  - S: Grundfassung (14 Pfiffe, „Nobody watches the water but me.“).
  - F, wenn Rowan „Come down for five minutes“ gewählt hat und nach 17:05 wiederkommt: "Five past five! You came back! Buoy and back, now, loser carries the chair." Rennen bis zur Boje und zurück, egal wie schlecht. AFF +2 „Came back at five past five“, neues Flag `sunny_fivepast` (Bibel `sunny_e1`).
  - Fr: Option: "Who taught you to watch like that?" → "Surf patrol, at home. Volunteer. Sixteen." The grin holds. "Long story. Not a beach one." AFF +1. Keine Einzelheiten (Akt 2).
  - T: nicht erreichbar.
- **Woche 2 (Tag 8–14)**
  - S: Grundfassung week2 (Sheet, Baylee, Swim Meet, Noor). Tag 8: "On the chair officially from today. They gave me a lanyard. I've already lost it in the deep end."
  - F (ab Tag 9): Option: "Can I help with Baylee's lesson?" → "Stand in the shallow end and be boring. He trusts boring. You're a bit boring in water, I mean that nicely." Danach kurze Szene: Baylee legt das Gesicht ins Wasser. LEARN `sunny_like_7`, AFF +2 „Helped with Baylee“ (`sunny_e2`).
    - Mit `sunny_advice_taken`: "Did you go first and go hard? Don't answer, I saw the board. My way works."
  - F (Tag 11–12): "Freya's party Friday. I'm going as a guest. No whistle." Leiser: "I'll still count. Don't tell anyone."
  - Fr (Tag 13–14), mit `ff_reckless`: "You scared me on Friday. I don't say that. I'm saying it." Option: "I'm sorry. It was stupid." → "Yeah. Thanks. Done. No dramas." AFF +2 „Said sorry straight“. Ohne Option bleibt sie bis Woche 3 eine Spur kühler am Wasser.
  - Fr, mit `ff_rowan_drunk`: "Glass of water on your step. Did you drink it? Don't lie, I counted the glasses." AFF 0.
  - T: wie Fr.
- **Woche 3 (Tag 15–21)**
  - S: Tag 15/16: "Cup practice tonight on the Terraces, then registration. I'm entering. I'll lose to somebody slow and furious. Probably Eberhart." Tag 17: "Swim meet at three! Relays at twenty to four! Come and shout. Rare's going to win. That's not a boast; I've timed us."
  - F (ab Tag 17): "We won! I swam the last leg like the pool owed me money." Option: "What was your time?" → "Noor timed it. Fifty-eight point four. I asked her to make it fifty-eight. She said she hadn't been asked to time a wish." AFF +1. Spiegelt Noors Woche-3-Vorschlag.
  - Fr (Tag 20–21, Bibel `sunny_e3`): umgesetzt als Ereignis `sunny_stand` in `42c-sunny-route.js` (Romanze nur mit `STORY.romance.lateOpen`, sonst ehrliche Antwort und Freundschaft); mit Route danach `sunny_swim`. Hier keine eigene Freetime-Fassung.
  - T: Option, nur mit `BONDV("sunny", 3)`: "Why do you always go straight away? Saying things, I mean." → "Because I don't do 'later'." A long beat, for her. "Long story. Not today's. You'll get it, though. You're on the list." LEARN neu (Vorschlag) `sunny_x_no_later`, AFF +1.
- **Mit Route (Tag 21–25):** Die Route trägt sich über Ereignisse in `42c-sunny-route.js` (`sunny_dawn`, `sunny_notes`, `sunny_cove`, `sunny_hold`, `sunny_reef`, `sunny_springs`), nicht über Gesprächsstufen. Freetime-Zeilen mit Route bleiben anhänglich-komisch und setzen keinen Schritt voraus, den `vars.sunny_step` nicht bestätigt; die Tauchstunden und „I don't do 'later'“ (`sunny_x_no_later`) nicht neu erzählen.
- **Woche 4 (Tag 22–26)**
  - S: Tag 22: "Squall tomorrow evening, they're saying. I've been told to have the boats up by six. I'll have them up by five. That's not a boast. That's boats."
  - F: Tag 23, 18:00–18:45: kurz, ruhig, ohne Witz: "Shutters. Then inside. Go." Nach dem Squall (Tag 24): "Nobody in the water, nobody on the rocks. Best storm ever." The grin comes back slowly.
  - Fr: Option (Tag 23 vor 18:45): "Give me a job." → "Boathouse. Hold the line on the second hull when I say. Not before." Danach: "You held it. You didn't ask why." AFF +2 „Asked for a job, not a warning“ (Gegenstück zu `sunny_dislike_5`, Vorstufe `sunny_e5`).
  - T: "You right?" Option: Tell her the truth about something that's actually bothering you. → sie hört zu, die Hände flach auf dem Geländer. "Okay. That's real. Thanks for not saying 'fine'." AFF +1 „Answered the real question“.

## Lücken und Ideen
- [ ] Keine Gesprächsstufe staffelt nach `BOND`. Die F/Fr/T-Zeilen oben als `when: BONDV("sunny", n)` in die bestehenden Szenen setzen; die Grundfassung bleibt Stranger.
- [ ] Woche 3 und 4 haben keine eigenen Zeilen: Cup Practice (Tag 16), Swim Meet (Tag 17, kein eigenes Bild, obwohl Sunny es gewinnt), Freshman Cup (Tag 19–20), Squall (Tag 23).
- [ ] `tod` fehlt. Kurzfassung oben (sie war nicht dabei, Ashton schon).
- [ ] Widerspruch zum Dienstbeginn: `meet_sunny` sagt „not on shift till Monday“ (Tag 8), `talk_sunny_day2` „day one of the job, officially“ (Tag 2). Eine Fassung wählen.
- [ ] Widerspruch zu den Beckenzeiten: `talk_sunny_day2` „seven till nine-thirty at night, every day“ gegen `talk_sunny_town` „open till six on Saturdays“.
- [ ] Gesetzt, nie gelesen: `sunny_gave_pengu`, `sunny_gift_refused`, `bf_danced_sunny`, `chal_sunny_no`, `deck_skipped_sunny`, `rel_ashton_sunny`, `rel_sunny_freddie`, `ff_reckless`/`ff_rowan_drunk`/`ff_sunny_walked` außerhalb von Tag 12. Vorschläge oben für Pengu, Tanz, ff. Für Freddie in Woche 2: "Freddie's winning one race in three now. She thinks it's two. I round down."
- [ ] Offene Bibel-Fakten: `sunny_8`/`sunny_fear` (bleiben Akt 2), `sunny_9` (nur Trusted nach einer Kränkung), `sunny_like_3/5/7`, `sunny_dislike_5/6`, `sunny_deck` (der Name „Slip 'n Slide“ fällt in der Freetime nie).
- [ ] Senna (monatliches Rennen, Becken gegen Wellenbrecher) kommt in Akt 1 nicht vor. Wochenendzeile ab Woche 3: "Senna calls our pool 'the bath'. Saturday, breakwater to the red buoy. Neither of us will tell you who won."
- [x] Bibel `sunny_e3`: entschieden (Spielgestalter 9.12.2026, O-015): Sunny ist späte fünfte Romance-Option, `42c-sunny-route.js`.

**Vorrat (in POOL.sunny als `w:` eintragen):**
- `{ when: AND(FROM(8), MORN), t: "\"Two k done! Pool was flat as a table. I said good morning to the line on the bottom. It didn't answer. Best listener on the island.\"" }`
- `{ when: AND(FROM(9), (s) => DOW(s) === 1 || DOW(s) === 3), t: "\"Baylee's lesson at four. Shallow end. Bring nothing, say nothing, cheer at the end. That's the whole method.\"" }`
- `{ when: (s) => s.day >= 15 && s.day <= 17, t: "\"Swim meet on Wednesday! Relays at twenty to four. I've timed Rare. I've timed the Commons. I'm not telling you. Come and find out.\"" }`
- `{ when: (s) => s.day >= 18 && s.day <= 21, t: "\"Medal table update: Noor timed the swim meet and refused to round. That's not bending a rule. That's the opposite. I've given it a medal anyway.\"" }`
- `{ when: AND(FROM(22), WKE, EVE), t: "\"Hot springs, then bed. Selene says I'm the loudest person who's ever relaxed in there. I'm taking it.\"" }`
- `{ when: AND(FROM(13), F("ff_sunny_walked")), t: "\"I walked three people home on Friday and counted them in. Every one. Best part of a party, the counting.\"" }`
- `{ when: AND(FROM(10), BONDV("sunny", 2)), t: "\"Rowan! Lane four's yours. I don't save lanes. So.\"" }`
- Umgesetzt (Sunny-Route nach dem Date, `vars.sunny_step`): „I wasn't looking for you. I was looking for you a normal amount.“, „I came past twice … See? Method.“ (Schritt 1–2, anhänglich), „How're the ears? Pinch and blow, early and often.“ (ab Schritt 2), „I'm not counting you. I'm just saying hi. The counting happened this morning, separately.“ (ab Schritt 3, nach `sunny_hold`). Dritte: Noor (POOL.noor, „ruled them inadmissible“), Priya (SMALL5.priya, Blick zur Gym-Tür), Ashton (SMALL.ashton, „I was, on occasion, waved at.“).

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.sunny.schedule`): weekday: Morning pool, Midday classroom, Afternoon pool, Evening gym, Night rare_room · weekend: Morning beach_cove, Midday boathouse, Afternoon pool, Evening hot_springs, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `commons_shore` (g3_pp), `commons_shore` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `commons_shore` (sd2_ev), `boathouse` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js sunny --day N`.

### Gesprächsstufen (`talk_sunny_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 20 | 5 | 1 | **0** | 15 Fakten |
| evening1 | 1 | `Grund` | 19 | 8 | 1 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `rare_lobby` | 21 | 10 | 0 | **0** | 5 Fakten |
| classes | 3, 5 | `Grund` | 16 | 4 | 0 | **0** | 4 Fakten |
| club_fair | 3–4 | `Grund` | 9 | 3 | 1 | **0** | 8 Fakten |
| bonfire | 5–6 | `Grund` | 9 | 2 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 18 | 6 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 12 | 5 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:2884` (20 Zeilen):

- [immer] \"Inter-dorm swim meet on the seventeenth! Pool, warm-up two-thirty, relays at twenty to four. Commons need a fourth for the relay. Just saying. Just looking a…
- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Heads up: … + e.when + … + e.where +
- [immer] \"Two k done before breakfast! Pool was empty. Just me and the line on the bottom. Best conversation I've had all day.\"
- [immer] \"Swim squad this afternoon, Wednesday, at the pool! Bring a towel and no dramas. I've got a whistle and I'm not afraid to use it.\"
- [immer] \"Noor's in the library till six. If you need a ruling, that's where it lives. Knock on the table, not the book. She hates it when you knock on the book.\"
- [immer] ), (s) => !s.flags.team_pick), t: … Coach Delgado's got the Battle Team in the Great Arena till six. Stands are open. I sat in once with my eyes shut and liste…
- [immer] \"Six o'clock, five lengths of your cove! Two hundred meters point to point. Come and count. If you lose count, I'm adding two.\"
- [immer] \"Saw your line on the board. … Up there with the quick ones. Don't get comfy; comfy's slow. … Plenty of board above you. That's not bad news. That's a lane.
- [immer] , 2), (s) => !(STORY.romance && STORY.romance.route(s))), t: … Rowan! Lane four's yours. I don't save lanes. So.\"
- [immer] \"There's a chalkboard in the boathouse. Lighthouse Rock to the slip, names going back to before goggles. I've read it four times. That's not a plan. That's re…
- [immer] sunny_advice_taken … \"Did you go first and go hard? Don't answer, I'll see it on the sheet. My way works.\" She looks far too pleased about it.
- [immer] , 2), (s) => s.day >= 15 && (s.day < 17 || (s.day === 17 && s.minutes < 900))), t: (s) => … Swim meet, … Wednesday … ! Come and shout. Shout my name, specifica…
- [immer] ) && !!(s.flags || {}).sunny_swim_done, t: … Rowan! Come here. No, closer. That's the right distance now. I've measured.\"
- [immer] ) && ((s.vars || {}).sunny_step || 0) >= 1 && (s.vars || {}).sunny_step < 3, t: … There you are! I wasn't looking for you. I was looking for you a normal amoun…
- [immer] ) && ((s.vars || {}).sunny_step || 0) >= 1 && (s.vars || {}).sunny_step < 3, t: … I came past twice. You weren't here either time, so I came a third time, and …
- [immer] ) && ((s.vars || {}).sunny_step || 0) >= 2, t: … How're the ears? Pinch and blow, early and often. Say it back. Good.\"
- [immer] ) && ((s.vars || {}).sunny_step || 0) >= 3, t: … Hi! I'm not counting you. I'm just saying hi. The counting happened this morning, separately.\"
- [immer] \"Freddie stayed down longer again today. I told her the number, rounded. She's drawing me a graph out of spite. It's got fish on it.\"
- [immer] ) && ((s.vars || {}).sunny_step || 0) >= 2, t: … Freddie wants in on every lesson now. I said only if she brings the float. She brought a lilo with a shark on …
- [immer] \"Hey, Wildcard!\" A wet high five, whether you wanted one or not. \"Nothing to report. Water's good. That's the report.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("sunny", n)` bzw. `BOND(s, "sunny")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:sunny_x_prefers_sea` „She would rather swim in the sea than in Rare Hall's fifty-meter pool, because …“ in `talk_sunny_post_placement`, `talk_sunny_evening1`
- `knows:baylee_5` „He cannot swim and has never seen the ocean before the ferry.“ in `talk_sunny_club_fair`
<!-- GEN:END -->
