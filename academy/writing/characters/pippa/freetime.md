---
id: pippa
kind: freetime
---

# Pippa Lund — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_pippa_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang.** In der Freetime ist Pippa die Lage-Reporterin mit Kamera: Sie kommt mit drei Neuigkeiten auf einmal (Rolle, Licht, Georgie), sagt die Uhrzeit des nächsten guten Lichts („Golden hour's at six“) und wo man Georgie oder Victoria findet. Persönliches kommt nur, wenn Rowan danach fragt, und dann mit dem Witz eine Spur zu spät. Ihre Begrüßung ist „Rowan!“; der Tic („Hang on — don't move —“) steht schon in jeder `:meet`-Fassung und kommt in Stufenzeilen höchstens einmal je Phase vor. Nähe zeigt sich nicht in Worten über Gefühle, sondern darin, was sie ihm *zeigt* (Abzüge, die Dunkelkammer, den Platz neben dem Stativ) und ob die Kamera unten bleibt.

**Bogen über die Wochen.** Woche 1: alles ist Rolle, nichts ist entwickelt; sie wartet. Woche 2 (ab Tag 11 donnerstags Dunkelkammer): die ersten Bilder kommen, sie zeigt sie zuerst den Abgebildeten, Rowan zuerst, wenn er ihr nah ist; Top-Deck-Stills geben ihr das Gefühl, gebraucht zu werden. Woche 3: Freshman Cup (Tag 19–20) mit Georgie im Mittelpunkt und Victorias erster Sendung; Pippa ist Fotografin *und* große Schwester und merkt zum ersten Mal, dass ihr das Zweite wichtiger ist. Sie plant heimlich Georgies erste Geburtstagsfeier (Tag 32). Woche 4: Sternenplatte (Tag 24/25), ihr eigener Geburtstag naht (Tag 28); auf der Route ist sie mutiger, fragt selbst, nimmt ein Bild von sich an die Wand. Kein Vorzeichen auf Tag 26 (Akt 1, RULES 8/9).

**Stufen (Kurzform).** Stranger: Lage, Licht, Hinweise. Friendly: Insider (Frame 34, Brunnen, Münze „For the arts“), kleine Bitten (Reflektor tragen). Friend: Brüder, Haus, Großvater; sie fragt *ihn* nach Dee und dem Waschsalon, wenn sie davon weiß (`rowan_x_aunt_dee`). Trusted: ohne Kamera; Henning, sehr selten der Junge mit sechzehn; eigene Karte.

**Plan (Phase × Stufe).** F = Friendly, Fr = Friend, T = Trusted. „Option“ = neue Dialogoption dieser Stufe; AFF meist +1. Neue Fakten sind „neu (Vorschlag)“ mit Schlüssel.

| Phase | Stufe | Thema / Haltung | Entwurfszeile | Neue Option (ab F) |
|---|---|---|---|---|
| post_placement (T1) | Stranger | wartet auf Georgie, Kamera im Schoß | "You can sit. The wall's free. I'm only guarding it for Georgie, and she won't sit anyway." | — |
| | F | erinnert Fähre/Brunnen | "Rowan! I've just worked out you're on three of my four rolls. That's not a confession, it's arithmetic." | „"Which of the three is worst?"“ → sie beschreibt Frame 34 bzw. den Brunnen; AFF +1 „Asked about the bad ones“ |
| | Fr/T | am Tag 1 kaum erreichbar | Friendly-Fassung genügt | — |
| evening1 (T1) | Stranger | schreibt Victorias Karte | "Don't read over my shoulder. Read over hers. It's her card." | — |
| | F | erster Tag vorbei, müde und froh | "One day. Four rolls. I haven't eaten since the bread roll I gave Georgie. Don't tell her." | „"Did you eat, though?"“ → Umkehr ihrer Fürsorge; LEARN `pippa_x_forgets_herself` (neu: sie vergisst über Georgie das eigene Essen); AFF +2 „Asked if I'd eaten“ |
| | Fr/T | kaum erreichbar | — | — |
| day2 (T2) | Stranger | Tafel, Orientation | (vorhanden) | — |
| | F | Orientation-Zählen mit Victoria | "Thirty-one times I moved. She did zero. I've decided zero is a kind of genius." | „"What did you get of the Chancellor?"“ → „Everybody looking, nobody at her.“; AFF +1 |
| | Fr | selten erreichbar (nur mit Fähre + Brunnen + Linsendeckel) | "You looked at the board like you were reading a letter. I didn't take it. Some faces you just keep." | „"Why didn't you take it?"“ → `pippa_x_not_on_film` vertiefen; AFF +1 |
| classes (T3/5) | Stranger | T3 Ashdown „Of what?“, T5 Stage Presence vom Donnerstag, Top Deck | (vorhanden) | — |
| | F | Ms. Laurents Minute | "I'm going for fifty-five on Friday. Victoria says I should look just next to the audience. She would know." | „"I'll sit in the second row and look next to you."“ → AFF +1 „Offered to help with the minute“ |
| | Fr | nach ToD, nah | "Without the camera I don't know what my face is doing. Is it doing something now?" | „"It's doing fine."“ (+1) / „"Yes."“ (Tease, +1) |
| club_fair (T3–4) | Stranger | Stall von 20 Metern | (vorhanden) | — |
| | F | lädt ihn zur Dunkelkammer ein | "When the rolls come out, the cupboard fits two if one of them doesn't mind elbows." | „"I don't mind elbows."“ → Flag `talk_pippa_darkroom` (falls noch nicht), AFF +1 |
| | Fr | würde ihn gern in den Klub holen | "Photo club needs a third person who doesn't argue about lenses. The job is mostly holding things." | „Sign up for the photo club.“ → neu `pippa_x_club_rowan`, Flag `photo_club_joined`; AFF +2 „Joined my club“ |
| bonfire (T5–6) | Stranger | Feuer unmöglich auf Film | (vorhanden) | — |
| | F | erzählt vom Tanz in der Mitte, falls `bf_danced_pippa` | "I danced. In the middle. I've told three people and none of them believed me." | „"I was there. I believe you."“ → AFF +1 |
| | Fr | nach dem Date (`romance_pippa`) | "I keep looking at the camera to see if it's still lens-down. It isn't. I mean, it's fine. I'm fine." | „"Show me the one of you."“ → nur mit `date_pippa_photo`: „It's on the roll. I'll print it first.“; AFF +1 |
| | T | nur Route; Düne (`date_kiss_pippa`) | "I'm going to say it once without the camera. Yesterday was the best day I've had. There. Done." | — (Romanze läuft über die Route) |
| town (T6–7) | Stranger | Nachtmarkt vom Pflaster | (vorhanden) | — |
| | F | Münze „For the arts“ | "My first commission's still in the bag. I'm thinking of frames for it. Small ones. Coin-sized." | „"What would you buy with your second commission?"“ → „Film. Always film.“; LEARN neu `pippa_x_film_money` (Film frisst ihr Taschengeld); AFF +1 |
| | Fr | Marit-Bild, das sie nicht zeigt | "I've got one of Marit I'm never showing her. That's two now. The other one's of you." | „"Which one of me?"“ → sie weicht aus: „The one where you weren't performing.“; AFF +1 |
| | T | nur Route | "Come and lie on the cobbles. Nobody looks down. It's the only private place at a market." | — |
| beach (T7) | Stranger | Georgie schlägt Drittjahre | (vorhanden) | — |
| | F | Strand, Kamera in der Tüte | "Sand and film don't like each other. I keep them apart, like two brothers in a car." | „"How many brothers in the car?"“ → LEARN `pippa_6` (wenn noch nicht); AFF +1 |
| | Fr | Brüder, Haus in Ambermouth | "At home the beach is gray and you wear a jumper on it. Here I keep waiting for somebody to call me in." | „"Who calls your brothers in now?"“ → LEARN neu `pippa_x_responsible_nine` (mit neun die Verantwortliche; tief, nur Fr+); AFF +2 |
| | T | nur Route | "Golden hour again. I'm not taking anything. I just wanted to be in it, with you, once more." | — |
| tod (T3–4) | Stranger | Kamera im Samtkasten | (vorhanden) | — |
| | F | „completely normal“ | (vorhanden, je Flag) | „"What did you see, without the camera?"“ → „Faces. Real ones. Fiona's.“ (kein Detail); AFF +1 |
| | Fr | nur mit `tod_named_pippa`/`tod_kissed_pippa` | "I've been developing it all day. In my head. It keeps coming out the same." | „"Same how?"“ → sie wird rosa, kein LEARN; AFF +1 |
| Woche 2 (T8–14) | Stranger | Dunkelkammer, Top Deck, Rollen | (vorhanden) | — |
| | F | erste Abzüge ab Tag 11 | "Thursday. Two hours. One roll. The first frame was my thumb. The second was you." | „"Can I see the thumb?"“ → sie lacht; AFF +1 „Wanted the bad one too“ |
| | Fr | zeigt ihm sein Bild zuerst (Regel) | "Here. You first, that's the rule. You'll hate it. Look at your hands, not your face." | „"Tell me what you called the contact sheet."“ → LEARN neu `pippa_x_contact_titles` (Titel: was jemand vorgab zu fühlen / was er fühlte); AFF +2 |
| | T | Henning | "Grandad would've liked you. He liked anyone who kept still and didn't explain it." | „"Tell me about him."“ → LEARN neu `pippa_x_henning` (Kamera kam im Jahr seines Todes; „a place to stand“); AFF +2 |
| Woche 3 (T15–21) | Stranger | Freshman Cup, Stills für die zweite Desk | "Cup's on Friday. I've got press stills, which means a vest and a rope I'm allowed behind." | — |
| | F | Georgie vor dem Cup | "Georgie's practicing being calm. She's very good at the calm, it's the eating she forgets." | „"I'll take her lunch on Friday."“ → AFF +1 „Took care of Georgie“; Georgie +1 |
| | Fr | plant heimlich Georgies Feier (Tag 32) | "Don't tell her. She's fourteen and she's never had a party with people near her age. I'm doing paper dragons." | „"What do you need me for?"“ → LEARN `georgie_7`; Flag neu `pippa_party_helper` (für `bday_georgie` Tag 32); AFF +2 |
| | T | ohne Kamera am Cup-Abend | "I didn't shoot the final. I watched her. I'm a terrible photographer and I don't care." | „"You're a good sister."“ → `pippa_want` streifen, kein LEARN; AFF +1 |
| Woche 4 (T22–26) | Stranger | Sturm, Sternennacht, Geburtstag naht | "Stargazing's Wednesday at ten. I'm doing one plate. Forty minutes. I'll need someone who can not-breathe." | — |
| | F | nach `umb_plate` | (mit `umb_pippa_quiet`) "It's still in the box. I said so. I look at it in the box." | „"Who else has seen it?"“ → „Georgie. Twice. She thinks it's a record player.“; AFF +1 |
| | Fr | Geburtstag Tag 28 (nur, wenn `met_pippa`) | "Sunday's my birthday. Marit knows. That means everyone will know by Friday, in capitals." | „"What do you want for it?"“ → „Nothing bought.“; LEARN neu `pippa_x_birthday` (Tag 28); AFF +1 |
| | T | Rückblick auf vier Wochen | "Four weeks. Twenty-two rolls. You're on nineteen of them. I counted, because I knew you'd ask." | „"Take one of us. Properly. For your wall."“ → nur Route/`date_pippa_photo`; Flag neu `pippa_wall_print`; AFF +2 |

## Lücken und Ideen
- [ ] **Keine Stufe prüft die Affection** (Abdeckung: alle „gleich“). Je Stufen-Szene mindestens eine `BONDV("pippa", 1/2)`-Zeile und eine Option aus dem Plan oben.
- [ ] **Woche 3 und 4 fehlen ganz.** In `talk_pippa_week2` Zeilen mit `s.day >= 15` bzw. `>= 22` (Plan oben), dazu die Feier-Option (Tag 15–31) und die Geburtstagszeile (Tag 22–27).
- [ ] **Romanze wird in der Freetime nirgends gespiegelt** (`romance_pippa`, `date_kiss_pippa`, `date_pippa_photo`, `bf_danced_pippa` ungelesen): je eine Zeile in bonfire/town/Woche 2; bei `romance_declined_pippa` eine freundliche, etwas distanzierte Fassung („We're fine. I'm fine. I've got a very good gull.“).
- [ ] **`mn_pippa_victoria` (Tag 11) hat keine Folge:** in Woche 2 nach Tag 11 eine Zeile, in der sie Rowan Victorias Antwort ausrichtet, hell und zu schnell; Option „"I asked the wrong question. I'm sorry."“ → AFF +1.
- [ ] **Dunkelkammer-Versprechen (`talk_pippa_darkroom`) wird nie eingelöst:** ab Tag 11, Friend, Szene „im Schrank“ (rotes Licht, kein Platz zum Auseinanderstehen; Bibel `intimacy` nur auf der Route).
- [ ] **`pippa_photo_promised` (Linsendeckel) offen:** in Woche 2 schenkt sie ihm den ersten guten Abzug von ihm; Item.
- [ ] **`chat_pippa_cold_2` („handy“) und `pippa_said_behind`:** in Woche 2/3 eine Rückbezug-Zeile („You called me handy once. I've been thinking of a funnier answer for a month.“), nur Friend.
- [ ] **`umb_pippa_lied` nach Tag 25:** einmal kühl, dann vergeben; `umb_star_eye_pippa`: „You're still the only one who knew where to stand.“
- [ ] **Wissen `pippa_6` / `pippa_x_goldfish_photo` / `pippa_x_no_card_of_her_own` wird nicht als Tor genutzt:** Optionen aus dem Plan (Brüder → Ambermouth, eigene Karte → `pippa_x_own_card`).
- [ ] **Gideon ab Tag 20 (Bibel-Bond):** eine Zeile in Woche 3/4, rein fotografisch („Not one relaxed frame. I've tried every light.“), nichts darüber hinaus.
- [ ] **Orte der Bibel ungenutzt:** Wochenende morgens `tide_pools`, mittags `card_shop`, nachmittags `maintenance_tunnels` (Dunkelkammer) haben keine Ortsfassung; mindestens `talk_pippa_week2@tide_pools` (Golden-Hour-Zeile, Reflektor tragen: `pippa_like_5` ist noch offen) und `@maintenance_tunnels` (Dunkelkammer, ab Tag 11).
- [ ] **Freshman Cup (Tag 19–20) ist ungeschrieben:** Pippas Zeilen dazu nur allgemein halten („Georgie's practicing being calm“), kein Ergebnis voraussetzen, solange der Cup nicht als Szene existiert.
- [ ] **`pippa_like_3` (Freundlichkeit zu Georgie) und `pippa_like_8` (zuerst gewählt) sind offen:** die Feier-Option (Woche 3) und eine Route-Zeile in Woche 4 („You asked me first. Not on the way to anyone.“) decken beides.

**Zeilenvorrat (Ergänzung zu `POOL.pippa`, `93-talk-g3.js`):**
```js
{ w: (s) => s.day >= 11 && s.day % 7 === 4, t: "\"Thursday! Darkroom at four. If I don't come out by six, I've been eaten by a roll.\"" },
{ w: AND(FROM(9), BONDV("pippa", 1)), t: "\"Top Deck tonight. If you're in the audience, sit on the left. The light's kinder on the left.\"" },
{ w: AND(FROM(15), BONDV("pippa", 2)), t: "\"I've stopped counting the frames of you. That's not a good sign. For the counting.\"" },
{ w: (s) => KNOWS(s, "pippa_6") && BOND(s, "pippa") >= 1, t: "\"Letter from home. Three brothers, one page. Mostly about a dog that isn't ours.\"" },
{ w: (s) => s.day >= 19 && s.day <= 21, t: "\"Georgie hasn't said sorry once today. She's said it nine times, but not once on purpose.\"" },
{ w: (s) => !!(s.flags || {}).umb_plate_print, t: "\"Is the star print up on your wall? Don't put it in the sun. I'll know.\"" },
{ w: AND(FROM(22), (s) => s.day <= 27, BONDV("pippa", 1)), t: "\"Marit's ordered paper crowns. For Sunday. I've asked her not to and she's ordered more.\"" },
{ w: (s) => !!(s.flags || {}).romance_pippa && BOND(s, "pippa") >= 2, t: "\"Morning! I'm not taking your picture. I'm just looking. It's allowed, I checked.\"" }
```

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.pippa.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon quad, Evening rare_common_room, Night rare_room · weekend: Morning tide_pools, Midday card_shop, Afternoon maintenance_tunnels, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 8): `great_arena` (g3_pp), `main_gate` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `commons_room` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js pippa --day N`.

### Gesprächsstufen (`talk_pippa_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 25 | 6 | 2 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 14 | 4 | 1 | **0** | 10 Fakten |
| day2 | 2 | `Grund` `main_street` `rare_lobby` | 26 | 9 | 0 | **0** | 6 Fakten |
| classes | 3, 5 | `Grund` | 15 | 6 | 0 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 10 | 3 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 15 | 8 | 0 | **0** | 5 Fakten |
| town | 6–7 | `Grund` | 16 | 7 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 9 | 3 | 0 | **0** | 6 Fakten |
| week2 | ab 8 | `Grund` | 23 | 8 | 0 | **0** | 7 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 16 | 3 | 0 | **0** | 8 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:3145` (10 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … + e.what + … + e.when + … + e.where +
- [immer] \"Georgie's on the Quad, by the fountain, beating somebody very politely. If you go past, don't watch too hard. She stops when people watch.\"
- [immer] victoria … victoria … \"Victoria's in the Rare Hall lobby until two, on the bench by the window. It's on today's card. She likes it when people come by at the …
- [immer] \"Golden hour's coming. About six. Everything goes warm and forgiving. Stand anywhere near the west side of anything and you'll look like somebody's memory.\"
- [immer] \"Midday light's the worst. Flat, everywhere at once, no shadows to hide in. I take pictures of hands at midday. Hands don't mind.\"
- [immer] pippa_own_darkroom … \"The darkroom's booked by second-years most nights. I've got rolls in a shoebox under the bed waiting their turn. They're very patient. I…
- [immer] pippa_own_darkroom … \"The new room works! Two rolls last night and nobody knocked. The tap only does the brown thing on Mondays now. I think it misses Mr. Gri…
- [immer] \"Saw you on the board this morning! Well. Your name. … It's up in the bit where people stop and point. … It's in the bit where people are still deciding. … Th…
- [immer] \"Rowan! Don't — oh, you've moved. Everybody moves when I say it. I should start saying 'carry on'.\"
- [immer] \"Hang on — don't move.\" She doesn't lift the camera. She just looks, for rather a long time, and you find you haven't moved.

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
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("pippa", n)` bzw. `BOND(s, "pippa")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:georgie_x_placement` „She went 3–0 in the placements.“ in `talk_pippa_post_placement`
- `knows:pippa_x_north_window` „She has a north-facing window in Rare Hall, the kindest thing anyone has ever d…“ in `talk_pippa_post_placement`
- `knows:pippa_x_true_photo` „In every roll she hopes for one picture where somebody looks just like themselv…“ in `talk_pippa_evening1`
<!-- GEN:END -->
