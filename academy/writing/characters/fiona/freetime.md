---
id: fiona
kind: freetime
---

# Fiona Blackwood — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_fiona_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Fiona sitzt in der Freetime immer im Schatten. Am ersten Tag ist es die kalte Asche der Bonfire Pit, abends die Veranda von Bungalow 4 mit der Kerze im Marmeladenglas, tagsüber Quad, Main Street (Maison Topdeck) und Driftwood Cove unter dem schwarzen Schirm. Laut Bibel und Vorrat kommen dazu: die Bibliothek nach sechs (Ecke bei den alten Atlanten), die Astronomie an klaren Mittwochen (Tag 3, 10, 17, 24) und ab Tag 9 nachts die Veranda, wo sie strickt, während Dmitri wach ist.

Sie eröffnet mit „Rowan Vance.“ und einem trockenen Satz. Nähe zeigt sich daran, dass sie ihn etwas halten lässt (Streichholz, Wolle, Schirm) und dass die Stimme rutschen darf, ohne dass sie sie zurückholt.

- **Gute Optionen:** trocken antworten, nach Hollowcliff und dem Handwerk ohne Scheu fragen, ein hartes Spiel anbieten, das Lachen übergehen, Maisie und Leona praktisch helfen.
- **Fehlgriffe** (je −1/−2, nach bestehendem Muster):
  - „smile“, Hexenwitze, ihre Stimme nachmachen, das Kostüm oder die Gastgeberin-Rolle loben;
  - Leona ausfragen, Sonne verordnen, das Ende verraten, sie schonen.

Da sie romanceable ist, reicht die Spanne schon bis Tag 7 bis 100. Alles Nahe deshalb mit `BONDV("fiona", n)` staffeln. Ab Tag 6 trennt `romance_fiona` (Route nach dem Mixer) Flirt von Freundschaft; ohne Route flirtet sie nicht, ist aber nicht kühler.

**Akt-1-Sperren:**
- kein Vessel- oder Leere-Motiv;
- nichts, was sie als die „eine“ vom Row markiert;
- kein Krankensaal;
- im Observatorium nur gewöhnlicher Himmel (der Komet höchstens als Kulisse, nie Thema).

Schlüssel mit „(neu)“ sind Vorschläge.

**Plan (S = Stranger, F = Friendly, Fr = Friend, T = Trusted):**

- **post_placement (Tag 1, Asche an der Bonfire Pit):** Ergebnisse, Mitbewohnerinnen.
  - S: bestehend. Neu: Postkartenzeile nur mit `!KNOWS(s, "fiona_x_postcard_home")`, sonst: „My mother will have the postcard by Thursday. She will read 'Regrettable' as 'happy'. She is usually right.“
  - F: „You came looking. People usually come looking for the shade.“
    - Option „"Your Creatures kept coming back bigger. How?"“ → „I call it the wheel. Nothing on it stays dead.“ LEARN `fiona_x_wheel_dead`, +1 „Asked about the deck, not the lace“.
  - Fr (nur nach Fähre und `row_b4`): „Two candles in one day, Rowan Vance. People will talk. Let them.“
    - Option „"How are you, actually?"“ → „Tired. Sunny. A long way from —“ Sie hält inne. „From the mainland.“ +1 „Asked properly“. Keine LEARN, das Heimweh gehört `tod_night`.
  - T: an Tag 1 nicht erreichbar.
- **evening1 (Tag 1, Veranda B4):** Tischgebet, Bohnen, Schlaf.
  - S: bestehend.
  - F: „Maisie asked whether the candle is 'for anyone'. I said it was for the dark. She said 'fair' and lent me a better match.“
    - Option: die Streichholzschachtel halten, während sie den Docht schneidet → +1 „Steady hands“.
  - Fr: „Sit, if you like. The porch is quiet enough for two, if one of them is me.“
    - Option „"Tell me about Hollowcliff."“ → „Rain two hundred days a year, a harbor that smells of tar, and a front window you can see from the sea road.“ +1, LEARN `fiona_x_hollowcliff_rain` (neu).
  - T: –
- **day2 (Tag 2):** Tafel, Orientation, Gangplatz.
  - S: bestehend.
  - F: „The bottom block is very peaceful. Nobody below you, nobody looking.“
    - Option „"Climb it with me?"“ → „'With' is a strong word for a ladder. Alongside.“ +1.
  - Fr: „The Chancellor said 'opportunity' eleven times. It is not a word that has ever been used at a funeral.“
    - Option „"Show me the watch."“ → „My grandmother's. It has stopped once in sixty years. At a wedding.“ +1, LEARN `fiona_x_watch_grandmother` (neu).
  - T: –
- **classes (Tag 3/5):** Lore (der Heist gegen den grausamen Magier) — der Heist ist die Geschichte des Heroes Fiona (Princess of Blackport); sie reagiert in Stunde 1 stark darauf (Stimme springt eine Oktave hoch), Vessel-Frage auf später vertagt, Delgado.
  - S: bestehend.
  - F: „Professor Ashdown asked who would read the inscription aloud. I have never volunteered so quickly. Two people moved seats.“
    - Option „"Was it worth it?"“ → „Entirely.“ +1 „Matched her deadpan“.
  - Fr: „Coach Delgado asked again that I stop making the room go quiet. I asked what she would prefer it to do. She is still thinking.“
    - Option „"Make it go quiet on the Practicum timer. On purpose."“ → „…That is wicked, Rowan Vance. I shall do it on Thursday.“ +1.
  - T: –
- **club_fair (Tag 3–4):** Astronomie, Strickkreis, Sammy.
  - S: bestehend.
  - F: „The astronomy club issued me a star chart and a red light, so the eyes stay dark. I have never been issued anything so sensible.“
    - Option „"Can I come on Wednesday?"“ → „If it is clear. If it is cloudy I shall be there anyway, and you may watch me be disappointed.“ +1, LEARN `fiona_x_clubs`.
  - Fr: „The letter to the knitting circle is four pages. Page three is mostly about black.“
    - Option „"Read me page three."“ → +1 „Wanted the letter“ (`fiona_like_3`).
  - T: –
- **tod (Morgen nach `tod_night`):** bestehend „Thank you for coming to my game.“
  - F (mit `tod_fiona_secret`): „The jam jars are accounted for, the megaphone is returned, and the rose has not yet died. I have hopes.“
    - Option „"Did you write home after?"“ → „At one in the morning. I said the game went well and the candle was holding. Both were true.“ +1.
  - Fr: Neu ist die Gegenzeile zu `tod_kissed_fiona` für `tod_named_fiona` (bisher ungelesen): „And you said my name, in a truth round. We need not discuss it. Not before tea.“ Ohne Option: `mixer_ask_fiona` greift den Faden auf.
  - T: –
- **bonfire (Tag 5–6):** Geschichte, Trixie, Wagen in die Stadt.
  - S: bestehend.
  - F, mit `bf_danced_fiona` (Tanz ohne Route): „One turn, correctly done. Mr. Counts has asked me to teach him the turn. I said he must first learn to stand still.“
    - Option „"Where is the house in the story?"“ (nur `!date_fiona_met`, damit „Was the ghost story true?“ aus dem Date nicht doppelt kommt) → „At the end of the sea road. We pass it on the way to the churchyard. Nobody lives there. Everybody waves.“ +1, LEARN `fiona_x_bell_house` (neu).
  - Fr, mit `bf_spoiled`: kalt „Mr. Vance. I shall tell the next one somewhere you are not.“
    - Option „"I'm sorry about the ending."“ → „Accepted. The second time, I shall put you in the story.“ +1 „Apologized for the ending“.
  - T, mit `romance_fiona` und `date_fiona_laugh`: „You did not mention the laugh. Not once, all the way up the cliff. I have decided that means you are kind.“
    - Option: „Say nothing about that either.“ → +1.
- **town (Tag 6–7):** Maske, Friedhof, Night Market.
  - S: bestehend.
  - F: „The churchyard has a stone for 'a sailor' and one beside it for 'his dog, who waited'. I have been back twice.“
    - Option „"Show me."“ → +1, LEARN `fiona_x_dog_stone` (neu).
  - Fr (Tag 6 abends): „I did not go into the fortune tent. There was a line, and one does not line up for one's fortune.“
    - Option „"Go next Saturday. I'll hold the parasol."“ → „Mr. Counts will weep with envy. Very well.“ +1. Bereitet Oru an Tag 13 vor (Bibel-Bindung ab Tag 13), `fiona_x_fortune_tent` (neu).
  - T: –
- **beach (Tag 7):** Schirm, Nathans Bauchklatscher.
  - S: bestehend.
  - F: „Two coats of sunscreen and a hat with a brim like a sermon. I shall survive the afternoon. I shall not enjoy it.“
    - Option „"Want anything from the stall?"“ → „Black tea, strong. They will say they have none. Make them look.“ Bringt Rowan ihn: +1 „Fetched the right tea“ (Bibel-Geschenk).
  - Fr: „Maisie has built a sandcastle with a working drawbridge. It has set fire to nothing, which she finds disappointing.“
    - Option „"Come and look at it."“ → Sie geht genau bis zur Schattenkante. +1 „Brought the beach to the shade“.
  - T: –
- **Woche 2 (Tag 8–14):** Bogen +14, Blumen, Pippa ab 8, Dmitri ab 9, Astronomie Tag 10, `sf_defend` Tag 12, Night Market Tag 13.
  - S: bestehend (week2).
  - F: Bibel `fiona_e1`: „You are three places above me. That will not last, and I should like you to watch it not last.“
    - Option: ernstes Ranked-Spiel ohne Schonung → +2 „A proper game“, LEARN `fiona_like_2`, Flag `fiona_ranked_hard` (neu).
    - Fehlgriff: absichtlich verlieren → −2 „Went easy“: „You were very polite to my demons. Do not be.“
  - Fr: nachts ab Tag 9 auf der Veranda (`commons_beach` nach 23 Uhr): „Mr. Volkov is awake. I am knitting. Neither of us is talking. You may join in.“
    - Option „"Tell me about home."“ (Bibel `fiona_e2`) → das Handwerk, die Großmutter, ein Witz über den Leichenwagen, das Lachen in der hohen Stimme. Folge-Option „Say nothing about it.“ → +2, Flag `fiona_e2_porch` (neu).
    - Fehlgriff: „"There's that voice again."“ → −1.
  - T (ab Tag 12, mit `fiona_x_never_defended`): „I have been defended. It is a very strange feeling. Rather like being carried.“
    - Option „"You trained people to step back."“ → „I did. It works too well.“ +1.
- **Woche 3 (Tag 15–21):** Schal (`sf_friends`, Tag 16–18), Astronomie Tag 17, Cup Tag 19–20 (Freitag/Samstag).
  - S: „Three weeks without rain. At home they would be holding a meeting about it.“
  - F (Tag 15–18): „I am in the bottom quarter of the draw. They will learn.“
    - Option „"Who do you want in the final?"“ → „Somebody who does not hold back. You, if you can manage it.“ +1.
  - Fr (Bibel `fiona_8`, offen, Tag 17–18): „Maisie's projector board burned out at four this morning. She came to me. People do, when something has actually died.“
    - Option „"What can I do?"“ → „Hold the light. Do not say 'it is only a machine'. It was hers.“ +2 „Practical kindness to Maisie“, LEARN `fiona_8`, `fiona_like_7`. Mit Maisies Akte abstimmen.
  - T:
    - Mit `fiona_blackport_vessel`: die Princess-Antwort aus `profile.md` (Wissenstor), +1.
    - Mit `romance_fiona` (Bibel `fiona_e3`, an einem Strick-Abend ohne Rolle): „What precisely do you want, Rowan Vance?“ Low and level.
      - Gerade Antwort, kein anderer Flirt offen → +3, Flag `fiona_e3_asked` (neu).
      - Ausweichen → −2 „Was not straight with me“.
- **Woche 4 (Tag 22–26):** Brief von zu Hause, Astronomie Tag 24. Kein „letztes Mal“, kein Abschiedston, keine Vorahnung.
  - S: „The candle is on its second jar. The first one cracked from use, which is the only honest way for a jar to go.“
  - F: „My mother writes that the rain has started at home. She sent a pressed leaf so I would remember what wet looks like.“
    - Option „"Write back about the island."“ → mit `fiona_x_postcard_home`: „'Still sunny. Still regrettable. Somebody has been kind.' She will open a file.“ +1.
  - Fr: „Wednesday was clear. I saw Saturn through the club telescope and said 'oh' in the wrong voice, in front of the treasurer.“
    - Option: lachen, mit ihr, nicht über sie → +1.
  - T: „Can I just — talk normal for a bit? Don't look at me. Look at the sea.“ (echte Stimme, mit Kurzformen)
    - Option „Look at the sea, and listen.“ → +2, Flag `fiona_voice_given` (neu).
    - Mit `romance_fiona` zusätzlich ein Geschenk: schwarze Halbhandschuhe „for the laundromat, in winter“ (nur mit `fiona_knows_laundromat`).

## Lücken und Ideen
- [ ] Keine Stufe prüft die Affection: alle Zellen F/Fr/T wie im Plan staffeln (`BONDV("fiona", 1|2|3)`).
- [ ] Woche 3 und 4 haben keine eigenen Zeilen. Im week2-Motor mit `s.day >= 15` / `>= 22` nachziehen (Plan oben).
- [ ] Route nach dem Date wird nie gelesen (`romance_fiona`, `mixer_date_fiona`, `date_kiss_fiona`). Mindestens eine Zeile je Woche mit `romance_fiona` und eine Zeile für `romance_declined_fiona`: der versprochene „very good letter“ (Tag 6–8, schwarz gerändert, unter der Tür von Bungalow 7).
- [ ] `tod_named_fiona`, `bf_danced_fiona`, `fiona_blackport_vessel`, `wager_isle_fiona_done` ohne `_won` (Rowans Grabkarte) sind ungelesen. Zeilen siehe Plan und Vorrat.
- [ ] `talk_fiona_post_placement` erzählt die Postkarte ohne `KNOWS`-Prüfung neu, obwohl `row_b4` sie schon gebracht haben kann. Gate nachziehen.
- [ ] `amb_fiona` (`91-ambient.js`): „Rowan.“ → „Rowan Vance.“, Kurzformen raus (oder bewusst als Rutscher markieren).
- [ ] Bibel-Plätze fehlen in `talkAt`: Bibliothek nach sechs (nur `amb_fiona` an Tag 2), Terraces nachmittags, Observatorium samstags, Veranda nachts mit Dmitri.
- [ ] Offene Fakten mit Freetime-Idee: `fiona_x_wheel_dead` (post_placement F), `fiona_like_2` (Woche 2 F), `fiona_8` / `fiona_like_7` (Woche 3 Fr), `fiona_like_5` (evening1/Woche 2 Fr, Fragen nach dem Handwerk), `fiona_want` (nicht aussprechen, nur zeigen: Woche 4 T).
- [ ] `talk_fiona_week2` stellt die Blumen als neu vor (`fiona_x_porch_flowers`), obwohl `tod_night` sie für alle gebracht hat, und Fiona hat dort schon zum Felsen gesehen. Mit `KNOWS(s, "tobias_x_knows_flowers")`: „Mr. Crowe passed. A pass is an answer with its coat on.“
- [ ] Nach `sf_defend` (Tag 12) fehlt eine Gideon-Zeile im Vorrat. Kein Gespräch über ihn, nur Wetterlage: „Mr. Pryce has taken to walking the long way around the Quad. I find I do not miss him.“

**Zeilenvorrat (neu, Form `93-talk-g1.js:4230`):**

- `{ when: (s) => s.day >= 8 && BOND(s, "fiona") >= 1, t: "\"Rowan Vance. You are on time. I had a little speech ready in case you were late. I shall save it for Mr. Counts.\"" }`
- `{ when: (s) => s.day >= 9 && s.minutes >= 1380, t: "\"Mr. Volkov is two doors down, being awake. I am here, being awake near him. It is a kind of company that needs no words in it.\"" }`
- `{ when: (s) => KNOWS(s, "fiona_x_homesick") && BOND(s, "fiona") >= 2, t: "\"My mother's letter came. Three pages on the weather, one line on the candle.\" A pause. \"She changed it at six.\"" }`
- `{ when: (s) => s.day >= 13 && !!s.flags["sf_defend_rowan"], t: "\"Sammy stood beside me at the board again this morning. Not behind. Beside. Mr. Pryce noticed, and took the long way around.\"" }`
- `{ when: (s) => !!s.flags["wager_isle_fiona_done"] && !s.flags["wager_isle_fiona_won"], t: "\"Have you decided yet? Which card you would be buried with.\" A slow look. \"There is no hurry. That is rather the point.\"" }`
- `{ when: (s) => !!s.flags["romance_fiona"] && s.day >= 6, t: "\"I pressed the rose in a book. It is doing beautifully. It is entirely dead.\"" }`
- `{ when: (s) => s.day >= 15, t: "\"Three weeks without rain. At home they would be holding a meeting about it.\"" }`
- `{ when: BONDV("fiona", 3), t: "\"Hi.\" She hears it, and leaves it there. \"…That one was on purpose. Do not get used to it. Do, a little.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.fiona.schedule`): weekday: Morning lecture_hall, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_beach · weekend: Morning commons_room, Midday boutique, Afternoon old_observatory, Evening bonfire_pit, Night commons_beach

**Plätze im Spiel** (`STORY.talkAt`, 8): `bonfire_pit` (g1_8), `commons_beach` (g1_17), `commons_beach` (g1_31), `quad` (g1_39), `bonfire_pit` (g1_49), `main_street` (g1_57), `beach_cove` (g1_65), `bonfire_pit` (sd2_ev)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js fiona --day N`.

### Gesprächsstufen (`talk_fiona_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 24 | 6 | 2 | **0** | 14 Fakten |
| evening1 | 1 | `Grund` | 11 | 4 | 1 | **0** | 5 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `library` `commons_beach` | 43 | 17 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 17 | 5 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 4 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 4 | 0 | **0** | 3 Fakten |
| town | 6–7 | `Grund` | 12 | 3 | 0 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 13 | 6 | 1 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 22 | 4 | 2 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 20 | 8 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | 1 Vorrat-Zeilen | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | 1 Vorrat-Zeilen | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g1.js:4555` (13 Zeilen):

- [UPK()] + CAP(UP(s).t) + … A pause, placed with care. \"I mention it so that nobody can say they were not warned.\"
- [(s) => s.minutes >= 840 && s.minutes < 1260 && s.location !== "library"] \"I am usually in the Library after six, in the corner by the old atlases. It is the only dark corner on this island.\"
- [AFTN] \"The sun again.\" Low and slow. \"It is very persistent. I admire that in a thing, if not in a sun.\"
- [(s) => s.minutes >= 1260] \"The candle is lit and the row is quiet. This is the best hour, Rowan Vance. Do not spend it on me.\"
- [immer] \"The ladder is only a list of names in order.\" A slow tilt of the head. \"Every churchyard has one.\"
- [immer] \"I lost a game to a deck that does nothing but return things to the hand.\" A pause. \"It felt like being tidied away.\"
- [MET_("sammy")] \"Mr. Counts is usually ten steps behind me. If you are looking for him, turn round.\"
- [MORN] \"Good morning.\" As if confirming a rumor. \"I am told they happen every day here.\"
- [(s) => s.day >= 9 && !!s.flags["met_maisie"]] met_maisie … \"Maisie has rewired our kettle so that it sings when it boils. Nobody asked it to sing.\" A pause. \"It sings in a minor key, at least.\"
- [(s) => !!s.flags["mf_toaster_gift"]] mf_toaster_gift … \"Maisie wears the sleeves I knitted her to bed.\" A slow blink. \"I asked her why. She said one never knows.\"
- [RROUTE("fiona")] \"Maisie asks after you every evening, Rowan Vance. As though you were a machine I had brought home on approval.\"
- [ALL(RROUTE("fiona"), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})["fiona_po…] ), (s) => s.day >= 17 && s.day <= 23 && !(s.scenesDone || {})[ … \"Supper on our porch, Rowan Vance. Any evening this week, at half past seven.\" A pause. \"Ma…
- [(s) => !!(s.scenesDone || {})["fiona_porch_supper"]] fiona_porch_supper … \"Maisie has written you up in her notebook, Rowan Vance. 'Guests: satisfactory.' It is the only entry. She is very proud of it.\"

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
| Woche 3 (Tag 15–21) | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen | 1 Tageszeilen |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("fiona", n)` bzw. `BOND(s, "fiona")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:fiona_x_postcard_home` „On her first day she sent her mother a postcard: 'Arrived. Sunny. Regrettable. …“ in `talk_fiona_post_placement`
- `knows:fiona_x_shortbread` „She brought shortbread, earplugs and a spare candle to share with roommates she…“ in `talk_fiona_post_placement`
- `knows:fiona_x_says_grace` „She says grace at Mama's table, because somebody has to thank the beans.“ in `talk_fiona_evening1`
- `knows:fiona_6` „When she laughs properly her voice goes up an octave, and she clears her throat…“ in `talk_fiona_beach`
- `knows:fiona_x_porch_flowers` „Somebody keeps leaving unsigned flowers from the Tower planters on her porch, a…“ in `talk_fiona_week2`
- `knows:tobias_x_knows_flowers` „He knows who has been leaving unsigned flowers on Fiona's porch, and will not s…“ in `talk_fiona_week2`
<!-- GEN:END -->
