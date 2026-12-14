---
id: jessica
kind: freetime
---

# Jessica Montclair — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_jessica_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Grundton.** Jessica empfängt; Rowan wird empfangen. Jede Begegnung hat einen kleinen Rahmen (Terrasse, Café, Boutique, Lobby), sie sagt, was sie gerade tut (Georgies Verben, ein Brief, der „for tone“ gelesen wird, eine Karte mit Uhrzeiten), und prüft mit einer Bemerkung, wie Rowan reagiert. Die Optionen testen drei Dinge: Behandelt er sie als Person mit Verstand (+) oder als Geldbörse, Ornament, Mitleidsfall (−)? Fragt er richtig (Tag, Uhrzeit, Plan)? Denkt er an Georgie und Victoria, ohne sie zu verwalten? Kein Gespräch prüft bisher die Affection; alles unten mit `BONDV("jessica", n)` staffeln. In Akt 1 reicht die Spanne höchstens bis Friend (66).

**Was die Stufen ändern.** Stranger: Lageberichte mit Stil, gnädige Prüfungen. Friendly: sie nennt ihm ihre Termine, damit er sie einladen kann („Next time, ask by Thursday“). Friend: Schmuckgeschichten ungefragt, ihre Brettlesung, Eugénie als Kommentatorin; die Anrede bleibt „Mr. Vance“, bis Rowan sie bittet, ihn beim Vornamen zu nennen (`talk_jessica_name`, Option in der Hülle ab Tag 10 und Stufe Friend), danach „Rowan“ (Flag `jessica_calls_rowan`). **Jede Zeile, die ab Tag 10 laufen kann, schreibt die Anrede als `JV(s)`** (Text als Funktion; `05-helpers.js`). Nie: Geld, Schulden, Pfandhaus als Gesprächsthema.

**Plan je Phase × Stufe** (S = Stranger, F = Friendly, Fr = Friend; Trusted entfällt in Akt 1):

- **post_placement** (Tag 1, fehlt)
  - S: Klappstuhl vor den Domes, Rangkarte auf der kleinsten Schatulle. "Two and one, Mr. Vance. Respectable. I was warned it would be." (Ergebnis wie evening1 über `LOSS(s, "jessica")`; nicht doppelt erzählen, evening1 dann kürzen.)
  - F (nur mit `jessica_game_after_docks`): "You remembered to ask. I said I notice who remembers." Option: "Name a time, then." → sie schreibt sie auf eine Karte; neu (Vorschlag) Flag `jessica_game_card` (löst `jessica_game_promised` ein), AFF +1.
- **evening1** (Tag 1, Terrasse)
  - S: wie heute (Georgies Verben, Clémence, Aldous).
  - F: Zusatz nach Clémence: "Tomorrow I shall wear Agathe. She is jet, and has been to four funerals. Orientation will be her fifth." Ohne Option; nur wenn `jessica_6` gelernt.
- **day2** (Board, Orientation; lobby, boutique, cafeteria)
  - Alle: wie heute (117, Georgie als Wand). Ab F: "You may walk Georgie down tomorrow, if she asks you. She will not ask; I shall ask for her."
- **classes** (Tag 3, 5)
  - S: wie heute (Pult mit Marit).
  - F: Ms. Laurent und das „expensive“-Vokabel-Training. Option: "Call me a turn, then. The next one in the Practicum." → sie sagt es voraus; neu (Vorschlag) LEARN `jessica_x_calls_early` („She calls a play a turn before it happens, in half the words“), AFF +1.
  - Fr: Eugénie. "My grandmother sat at a desk like that once. They laughed her off it for being decorative. I intend to be decorative and right." Option: "Then be right first." → LEARN neu (Vorschlag) `jessica_x_eugenie_desk` (Teil von `jessica_8`, ohne die Schulden-Hälfte), AFF +1.
- **club_fair** (Tag 3–4)
  - Alle: wie heute (Bex' Segment). Ab F: "Miss Calloway came back with a time and a place. I have asked for the reason in writing. She called me a nightmare. It was the warm one of its meanings."
- **tod** (Tag 4, nach Truth or Dare)
  - Alle: wie heute (Agathe, Sand, Ashton-Zweige). Ab F, mit `tod_ashton_betrayed`: Option "I owe Ashton an apology, don't I?" → "You owe him nothing. You owe the evening a little. Tell him in daylight." AFF +1 „Owned it“, neu (Vorschlag) Flag `jessica_ashton_mended`. Ohne Option bleibt die Kühle bestehen (s. Lücken).
- **bonfire** (Tag 5–6)
  - S: wie heute (Spieß, Muschel). Ab F am Tag 6: die Geige. "Mr. Crowe named the Bach in four bars. I have not decided whether that is a compliment to me or to Bach." (Nur wenn `jessica_11` gelernt.)
- **town** (Tag 6–7)
  - S: wie heute (Hüte, Night Market). Ab F: Option "Ask by Thursday, you said. It's Thursday next week: harbor wall, Saturday, four o'clock?" → "Four o'clock. I shall wear something that survives salt." AFF +2 „Asked properly“, neu (Vorschlag) Flag `jessica_outing_harbor` (Ausflug Tag 13 oder 20, ohne Kosten; Vorgriff `jessica_e2`). Achtung: Sa. 13 ist ihr Pfandhaus-Tag; der Ausflug muss davor oder danach liegen und darf sie nicht dort „erwischen“.
- **beach** (Tag 7)
  - Alle: wie heute. Ab F: Victoria-Tee um vier. "I take tea with Miss Capulet at four on Sundays. You may join us next week if you bring nothing and say very little. It is the highest honor the island offers."
- **Woche 2 (Tag 8–14)**
  - S: wie heute (neun Plätze, „lose gracefully“).
  - F: Donnerstag (Tag 11) Kochstunde, nur wenn Rowan in der Commons-Küche ist (Anrede als `JV(s)`): "Mr. Vance. This is flour. I am told it goes in things. Please forget my face." Option "I can't cook either." → AFF +1; "You? Cooking?" → −1 „Laughed at the lesson“. LEARN `jessica_7`.
  - Fr: Pilars Gala-Komitee (ab 14): "Miss Estévez has put me on the Gala committee. I have never been so happy to be given a seating plan." Teobalt am Rand: "Mr. Fullington keeps the minutes. He writes the time at the top. I find it very reassuring." (Schwarm nur andeuten, nie benennen.)
  - Tag 13 (Sa.): höchstens Ambient am Hafen, „near the clock shop“, ohne Gespräch. Keine Option, sie anzusprechen.
- **Woche 3 (Tag 15–21)**
  - Swim Meet (17): "I am presiding from a deck chair. Somebody must, and I have the hat."
  - Victorias Second Desk (19): Jessica bereitet Victoria vor (Farben, Zeiten, Schuhe) und sitzt im Studio an der Tür neben Ophelia. Danach, ab F: "She was the best thing on the stream, and Miss Calloway knows it, which is why she cut her off." Option: "Did you want that chair?" → "Yes. I wanted it to go to someone who deserved it before me. It did." AFF +2 „Asked the true question“. Mitleidsoption −1.
  - Freshman Cup (19–20): sie kommentiert privat, aus dem Publikum, in halben Sätzen; Ergebnis nicht voraussetzen.
- **Woche 4 (Tag 22–26)**
  - Sturm (23): Tower, Lampen; sie liest Georgie und Anni vor (passt zu Georgies Leitfaden). "I read to the children during the thunder. I did all the voices, even the horse. Do not tell Miss Brandt she counted as a child."
  - Stargazing (24): nicht ihr Abend; Ambient: "I sent Georgie up the hill with a scarf of mine. It is cashmere. It will come back smelling of cocoa, and I find I do not mind."
  - Cas' Geburtstag (25): Rivalin mit Stil. "I have given Mr. Abernathy a pen. It is a very good pen. He will have to write down everything I say."
  - Friday Night Draft (26): Eintritt 150 SC; sie geht nicht und nennt keinen Grund. Ab Fr: "I shall not be drafting tonight. I have decided Dex's prices are a draft of their own." Keine Vorzeichen auf die Nacht.

## Lücken und Ideen
- [x] „Mr. Vance“ → „Rowan“ nur auf Rowans Bitte: `talk_jessica_name` (ab Tag 10, Friend), danach `JV(s)` in week2 und SMALL, einmal „Mr. —“ am nächsten Tag.
- [ ] Sonst kaum Affection-Staffelung: außer der Bitte um den Vornamen prüft keine Stufen-Szene `BONDV("jessica", n)`.
- [ ] `jessica_game_promised` (Spiel „a time and a place, in writing“) wird nie eingelöst: Freetime-Option mit gravierter Karte, ein Spiel ohne Einsatz auf der Spectral-Terrasse.
- [ ] Woche 3/4 ohne eigene Zeilen; Mindestbedarf: Swim Meet (17), Victorias Sendung (19), Sturm (23), Cas' Geburtstag (25).
- [ ] `tod_ashton_betrayed` / `tod_pried_jessica` wirken nur am Tag nach ToD; die Kühle sollte bis zu einer Entschuldigung bleiben (eine Zeile im Vorrat mit Flag).
- [ ] `jessica_7` (Kochen, donnerstags) und `jessica_like_2/5/6/7` sind offen; die Kochstunde ist die beste Freetime-Gelegenheit für „handgemacht statt gekauft“.
- [ ] Pfandhaus ab Tag 13: Regeln für alle Autoren festhalten (keine Option zum Nachfragen, kein Geld, kein Mitleid); Aufdeckung erst Akt 2.
- [ ] Bibel-Orte ungenutzt: broadcast_studio (morgens), spa (Wochenende), cafe (abends). Ortsfassung im Studio mit Ms. Laurent passt zu Woche 3.
- [ ] Bibel-Gifts (Picknickkorb, Golden Apple, handgeschriebene Einladung, gepresste Orchidee) werden nirgends angeboten.

- [ ] Jessicas eigenes Spielniveau (neun Plätze, „lose gracefully“) hat keinen Folgefaden: eine Freetime-Partie, in der sie absichtlich knapp verliert und Rowan es merken kann (`jessica_5`).
- [ ] Ihre Rivalität mit Cas um den zweiten Stuhl (Bibel-Bond) taucht in keiner Zeile auf; Anknüpfung über Victorias Sendung (Tag 19) und Cas' Geburtstag (Tag 25).
- [ ] Teobalt-Schwarm: in Akt 1 keine einzige Zeile; höchstens Komitee-Andeutungen (Gala, Tag 14+), nie ausgesprochen.

**Vorratszeilen** (Anrede ab Tag 10 immer über `JV(s)`, hier zur Lesbarkeit ausgeschrieben):
- `{ when: AND(BONDV("jessica", 1), DOW(6), AFT(15)), t: "\"It is nearly four, Mr. Vance. Miss Capulet will be at the fountain, and I shall be at the fountain with a teapot. You may walk me as far as the steps.\"" }`
- `{ when: AND(DOW(3), NOON, BONDV("jessica", 1)), t: "\"Thursday. I have an engagement at three that I do not discuss. It involves an apron. That is all you will get.\"" }`
- `{ when: AND(F("tod_ashton_betrayed"), NF("jessica_ashton_mended")), t: "\"Mr. Vance.\" A courtesy, measured to the millimeter, and nothing after it." }`
- `{ when: FROM(14), t: "\"Miss Estévez has given me the seating plan for a Gala that is three months away. I have already moved Mr. Beaumont-Lyle twice.\"" }`
- `{ when: AND(FROM(19), BONDV("jessica", 1)), t: "\"Miss Capulet said 'the inside of a mussel shell' on air, and four hundred people learned a color. That is commentary. I intend to steal the principle.\"" }`
- `{ when: MORN, t: "\"Georgie's hair has defeated me again. I have pinned the feather straight, which is the part that matters, and conceded the rest.\"" }`
- `{ when: AND(FROM(22), EVE), t: "\"The café has stopped asking what I would like. They bring it. I have become a regular, which my mother would call a decline.\"" }`
- erledigt (SMALL.jessica): `SM(F("jessica_calls_rowan"), "\"Rowan. Good. I have been saving a remark about Mr. Prospero's graph, and it is no use to me unheard.\"")`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.jessica.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon spectral_terrace, Evening cafe, Night spectral_suite · weekend: Morning spectral_suite, Midday boutique, Afternoon spa, Evening spectral_terrace, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 8): `spectral_terrace` (g4_8), `spectral_lobby` (g4_9), `quad` (g4_10), `bonfire_pit` (g4_11), `night_market` (g4_12), `main_street` (g4_13), `commons_shore` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js jessica --day N`.

### Gesprächsstufen (`talk_jessica_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 30 | 7 | 2 | **0** | 7 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `boutique` `cafeteria` | 78 | 12 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 20 | 3 | 0 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 18 | 3 | 0 | **0** | 2 Fakten |
| bonfire | 5–6 | `Grund` | 21 | 3 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 22 | 3 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 20 | 3 | 0 | **0** | — |
| week2 | ab 8 | `Grund` | 26 | 5 | 0 | **0** | 5 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 21 | 0 | 0 | **0** | 2 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:543` (7 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `, ` + JV(s) + `: ` + e.det + `. … I like to know things before they happen. It saves arriving surprised.
- [immer] ), JE((s) => ` … + WHERE(s, "georgie") +
- [immer] "Ranked play is very like a dinner party, … . Everybody wishes to be seated slightly higher than they deserve, and nobody may say so."
- [immer] jessica_calls_rowan … "Rowan. Good. I have been saving a remark about Mr. Prospero's graph, and it is no use to me unheard."
- [immer] "The Tower talks of nothing but the Battle Team, and nobody in the Tower is on it." A delicate shrug. "Weekdays at three in the Great Arena, I'm told. … . The …
- [immer] ), JE((s) => ` … + WHERE(s, "ashton") +
- [immer] "It is going to be a beautiful evening. I have decided so, and I am rarely contradicted by evenings."

`93-talk-g4.js:82` (1 Zeilen):

- [immer] "Mr. Vance. You were read out on the Quad, and one does listen. Jessica Montclair. Spectral Tower, Auxiliary track."

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | — | — (gleich) | — (gleich) | — (gleich) |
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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("jessica", n)` bzw. `BOND(s, "jessica")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:jessica_like_1` „Being formally invited: a time, a place, a plan“ in `talk_jessica_evening1`
- `knows:jessica_x_ashton_watched` „Of Ashton she says he plays beautifully until somebody is watching, and then pl…“ in `talk_jessica_evening1`
<!-- GEN:END -->
