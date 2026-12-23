---
id: sammy
kind: freetime
---

# Sammy Counts — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_sammy_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Sammy steht in der Freetime immer an einer „atmosphärischen“ Stelle (Schattenstreifen an Bungalow 6, Rand des Feuerscheins, Palme am Strand) und hat für Rowan einen Satz vorbereitet. Jedes Gespräch hat denselben Takt: tiefer Satz, Prüfblick, echte Stimme. Je näher Rowan ihm ist, desto früher kommt die echte Stimme und desto seltener prüft er. Themen: Mantel und Hitze, Fiona, Crew und Theater, das Brett, die Nummern; ab Friend das zweite Buch und Kleinigkeiten von zuhause; ab Trusted die Planung von „Lights Out“ und, ganz selten, das Dunkel. Fehlgriffe: lachen (über ihn, nicht mit ihm), „cute“, ihn übertönen, das Buch vorlesen, über Fiona spotten, ihn die Hitze zugeben lassen (−1 bis −2). Gute Griffe: ihn mitnehmen, ohne dass er fragen muss, einen Satz gelten lassen, sich an etwas erinnern, was er gesagt hat (+1 bis +2).

Erreichbarkeit (`state.js`): Tag 1 höchstens 60, Tag 2 68, ab Tag 3 bis 86, später 100. **Friend ist schon am Tag 1 möglich, Trusted ab Tag 3.** Darum braucht fast jede Phase alle vier Fassungen; nur Tag 1–2 bleiben ohne Trusted.

**Host-Regel (RULES 9):** Sammy ist kein Host-Kandidat mehr (Spielgestalter 9.12.2026: Host ist immer Rowans Romance-Partnerin), kann in Akt 2 aber Opfer werden. Darum gilt weiter: keine Zeile hebt ihn vor Tag 26 hervor, beschützt oder betrauert ihn; kein Abschiedston, keine Vorahnung.

Woche 2 bis 4 zeigen die Entwicklung: Fionas Lektionen wirken (er prüft seltener), neue Leute bemerken ihn (Ashton, Marit, Bex, Gani; Bibel-Bindungen ab Tag 9–15), und das zweite Buch wird zum Plan.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Schatten an Bungalow 6)**
- Stranger: Er übt den Blick aufs Meer. "The tide comes in." Low. A pause; ordinary: "It does that. I checked."
- Friendly: Option „"Which number's for losing?"“ → "Thirty-four. 'The dark keeps score.'" Er prüft sofort. LEARN `sammy_4` (falls offen), AFF +1 („Asked for a number“).
- Friend (nach gutem `meet_sammy`): Er hat den Satz für Rowan gespart. Option „"You remembered my name before I said it."“ → "I counted who looked at you on the boat. You were the only one I knew." LEARN `sammy_like_2` (falls offen), AFF +1 („Noticed I'd noticed“).
- Trusted: nicht erreichbar (Höchstwert 60).

**evening1 (Tag 1, Stufen von Bungalow 6)**
- Stranger: Eintopf am Ärmel. "It's part of the look now."
- Friendly: Option „"Want me to save you a seat at breakfast?"“ → "Save — for me?" Ordinary, very high. "Yes. The end one. Near the door. For leaving." LEARN `sammy_like_3`, AFF +1 („Saved me a seat“).
- Friend: Option „"Which name do you want, Sammy or Counts?"“ → "Counts. Sorry. Is that rude? It's — nobody's ever used it." neu (Vorschlag) `sammy_x_counts_by_name`, AFF +1 („Asked my name“).
- Trusted: nicht erreichbar.

**day2 (Tag 2, Tafel/Pool/Strand)**
- Stranger: das Brett. "Near the bottom. In the dark part." ist vergeben; neu: "I found you first. On the board. Then Dmitri. Then me." Ordinary: "I always find me last."
- Friendly: Option „"Play me a practice game. I want to see the counters."“ → er spielt drei Züge, entschuldigt sich für jeden. LEARN `sammy_2`, AFF +1 („Wanted to see the deck“).
- Friend: Option „"Say it across the room next time. 'Rowan.' I'll answer."“ → Er übt es; es kommt in der echten Stimme. LEARN `sammy_like_1`, AFF +1 („Let me call across“).
- Trusted: nicht erreichbar.

**classes (Tag 3, 5)**
- Stranger: "Ms. Laurent says rooms have a 'flow'." Low: "Mine flows toward one door." Ordinary: "And now a fire exit."
- Friendly: Option „"Show me the chair plan."“ → zweiundvierzig Stühle, ein Gang. "Don't tell anyone it's good." LEARN `sammy_10` (falls offen), AFF +1.
- Friend: Option „"What's the best room you've ever been in?"“ → das Turnier mit fünfzehn: das Licht ging vor dem Finale aus. neu `sammy_x_lights_went_down`, AFF +1 („Asked about the room“).
- Trusted: Option „"Ms. Laurent should see the other notebook."“ (mit `sammy_9`) → "She'd say fire code." A pause. "…She'd be right. I've fixed it." LEARN `sammy_like_9`, AFF +1 („Trusted the plans“).

**club_fair (Tag 3–4)**
- Stranger: "The theater girl said I have a villain's silhouette." ist vergeben; neu: "Stage crew gave me a clipboard." Low: "Clipboards are very powerful." Ordinary: "I've already filled it."
- Friendly: Option „"Walk the fair with me. You can loom."“ → "Looming. Yes." AFF +2 („Asked me along“).
- Friend: Option „"Fiona's at the next stall. Want me to stand between you?"“ → "No. Stand beside. It's different." LEARN `sammy_like_7` bei ehrlichem Nachsatz, AFF +1.
- Trusted: Option „"You're better at the crew than the coat, you know."“ → "Don't." A pause. "Say it once more. Quietly." AFF +1 („Said it quietly“).

**tod (Abend/Tag nach Truth or Dare)**
- Stranger: Knöchel. "Purple. Like a bruise from beyond." ist vergeben; neu: "I've decided the log was always there. For a reason."
- Friendly: Option „Bring him the ice before he asks.“ (mit `tomi_x_ice_for_sammy` alternativ Tomis Eis erwähnen) → "Somebody already brought — no. Two is better." AFF +1 („Brought ice“).
- Friend: Option „"You asked Fiona something last night. Did it feel good?"“ (mit `tod_sammy_asked_fiona`) → "Terrifying. Good. Both." AFF +1.
- Trusted: Option „"Nobody laughed the bad way. I watched."“ → "You watched for me?" Ordinary, very small. "…Thanks." LEARN `sammy_dislike_1` (falls offen), AFF +1 („Watched the laughing“).

**bonfire (Tag 5–6)**
- Stranger: am Rand des Lichts. "The figure at the edge of the light." Ordinary: "It's me. In case you were wondering."
- Friendly: Option „"Come and sit by the fire."“ (vorhanden, +2); neu „Stand at the edge with him for one song.“ → "You're doing it right. Shoulders down." AFF +1 („Stood with me“).
- Friend: Option „"Tell me the door story you've started."“ → nur der erste Satz; den Rest „when it has an ending“. neu `sammy_x_door_story`, AFF +1.
- Trusted: Option „"What's in the dark that you don't like?"“ → "Nothing. That's what I don't like." Er lacht zu spät. Keine LEARN, AFF 0; Tor für `sammy_7` später.

**town (Tag 6–7, Main Street/Night Market)**
- Stranger: "Lanterns. Smoke." ist vergeben; neu: "The fortune-teller said I'd be remembered." Ordinary: "She said it to the man behind me. But I heard it first."
- Friendly: Option „"Help me pick a candle for Fiona's porch."“ → er wählt in drei Sekunden, ohne nachzudenken. LEARN `sammy_like_5`, AFF +1.
- Friend: Option „"The dye on your towels. Laundry sink?"“ → "Don't." Ordinary, horrified. "…Thursdays. Nobody does laundry on Thursdays." LEARN `sammy_5`, AFF 0 (Fehlgriff vor anderen: −1, „Said it in front of people“).
- Trusted: Option „Buy him the small battery lantern from the hardware stall. Say nothing.“ → er steckt sie in den Mantel, sagt nichts, und das ist die Antwort. LEARN `sammy_7`, AFF +2 („Gave it without comment“). Nur unter vier Augen.

**beach (Tag 7)**
- Stranger: Palme, Mantel. "Palm trees are very forgiving."
- Friendly: Option „"Sit in the shade with me. Coat stays on."“ → "Coat stays on." Low, relieved. AFF +1 („Let the coat stay“).
- Friend: Option „"Teach me the stare."“ → er bringt es Rowan bei; nach dem dritten Versuch lachen beide, das gute Lachen. LEARN `sammy_like_8`, AFF +1 („Let me off the act“).
- Trusted: Option „"Baylee fixed your hem, didn't she."“ (ab Tag 6) → "She didn't say anything. She just did it." Ordinary, moved. neu `sammy_x_baylee_hem`, AFF +1.

**Woche 2 (Tag 8–14; Pilar ab 8, Ashton ab 9, Marit ab 10, Gani/Bex ab 12, `sf_defend` Tag 12, Inspektion Tag 14)**
- Stranger: "Number thirty-one." ist vergeben; neu: "Pilar put me on the crew list. Then she forgot me." Ordinary: "It's very restful."
- Friendly: Ab Tag 10: "Marit cast me. As the villain. On sight." Option „"Did you say yes?"“ → "I said 'mwahaha'. Out loud. It's on the sheet." AFF +1.
- Friend: Inspektion Tag 14: das schwarze Tuch über dem Spiegel. Option „"What's under the cloth?"“ → "A mirror. I lift it to practice. Tavita wrote 'decor' on her clipboard." LEARN `sammy_3`, AFF +1 („Didn't lift it“); Fehlgriff „Lift the cloth.“ → −2.
- Friend, nach `sf_defend` mit `sf_sammy_spoke`: "I used the wrong voice." ist vergeben; neu: "Gideon nodded at me this morning. I think it was a nod." AFF 0.
- Trusted: das zweite Buch wird Plan. Option „"Pick one page. I'll help you run it."“ (mit `sammy_9`) → er wählt „Lights Out“ und zeigt die Liste, die er nicht fragen kann (Teobalt, Tomi, Rafa, Gani, Pilar). Setzt `q_sammy_tournament` (Bibel), LEARN `sammy_want`, AFF +2 („Picked a page“). Kein Termin vor Tag 26.

**Woche 3 (Tag 15–21; Story Hour 15, Cup Practice 16, Swim Meet 17, `sf_friends` 16–18, Freshman Cup 19–20)**
- Stranger: Swim Meet im Mantel am Beckenrand. "I'm timing." Low: "Somebody has to watch the clock."
- Friendly: Freshman Cup. "I'm on the door. Crew." Ordinary, proud: "I know who came in, and when." Option „"Who came in late?"“ → "Everyone you'd guess." AFF +1.
- Friend, nach `sf_friends`: "The scarf's at forty centimeters." Low. "For the winter." Ordinary: "There isn't a winter. Don't tell her." LEARN `sammy_x_close_fiona` (falls offen), AFF +1.
- Trusted: Turnier-Planung. Option „"I'll ask Teobalt for you."“ → "You'd — ask? For me?" AFF +2 („Asked for me“), setzt neu `sammy_x_rowan_recruits`. Fehlgriff „"Just ask him yourself."“ → −1 („Made me ask“).

**Woche 4 bis Aktende (Tag 22–26; Geisterwache 22, Sturm 23, Stargazing 24, Friday Night Draft 26)**
- Stranger: Geisterwache. "I'm not frightened of ghosts." Low. Ordinary: "Ghosts are very well lit, in films."
- Friendly: Stargazing (Tag 24): "The dome. At midnight." Low, with longing. Ordinary: "For a final. One day. Not this one." AFF 0; Option „"Show me where the table would go."“ → er zeigt es genau. LEARN `sammy_9` (falls offen), AFF +1.
- Friend: Sturm (Tag 23). Das Licht in B6 ist an, auch das Verandalicht. Option „"Dmitri's light's on."“ → "It's always on." A pause. "I've never said thank you. I don't know how you thank a light." AFF +1 („Noticed the light“).
- Trusted: Freitag (Tag 26), vor dem Draft. Er ist aufgeregt, weil Leute ihn gefragt haben, ob er mitkommt. "Three people asked. I didn't have to ask once." Option „"Told you they'd come nearer."“ → "You did." Glad, the real one. AFF +1. Kein Abschiedston, kein Blick voraus (RULES 9).
- `sammy_fear` bleibt Akt 2 vorbehalten.

## Lücken und Ideen
- [ ] Keine Stufe prüft `BOND(s, "sammy")`; Friend/Trusted sind aber ab Tag 1/3 erreichbar. Begrüßung staffeln (Dialogproben im Profil).
- [ ] Woche 3/4 ohne eigene Zeilen: `sf_stage` (2/3/4), Freshman Cup, Sturm, Stargazing.
- [ ] `sammy_7`, `sammy_5`, `sammy_2`, `sammy_fear`, `sammy_like_1/5/6/7/8/9`, `sammy_x_anime` sind offen; Plan oben verteilt sie.
- [ ] Das Turnier „Lights Out“ (`q_sammy_tournament`) fehlt im Code; Freetime-Saat ab Woche 2 Trusted, Durchführung nach Akt 1.
- [ ] Vorratszeilen widersprechen der Bibel (Nachmittag „student lounge“ statt Duel Terraces, Abend „theater“ statt Commons-Küche); die Zeile „I'm on the board. Near the bottom. In the dark part.“ wiederholt `day2` wörtlich.
- [ ] Ungelesene Flags: `sammy_ferry_umbrella` → Woche 2 mit Nathan („He said umbrella again. Quieter, though.“), `sammy_ferry_line` → Rowan zitiert „The sea keeps what it is given“ zurück (+1).
- [ ] Bindungen Ashton/Marit/Bex/Gani/Pippa als kleine Nachrichten einführen (je ab ihrem `from`-Tag).

Vorratszeilen (für `P_SAMMY`, `93-talk-g2.js`):
- `{ when: (s) => s.day >= 10, t: "\"Marit cast me as the villain.\" Low. A pause. Ordinary: \"On sight. I didn't even audition. Is that good? I think that's good.\"" }`
- `{ when: (s) => s.day >= 12 && s.minutes < 600, t: "\"Bex called me 'Count Sammy' on air.\" Ordinary, agonized. \"I don't know if it's the best thing that's ever happened to me or the worst.\"" }`
- `{ when: (s) => s.day >= 12, t: "\"Gani let me bring the lights down.\" Low and reverent. \"Once. At the end. Everybody went quiet.\" Ordinary: \"That was me. The quiet was me.\"" }`
- `{ when: (s) => ((s.vars || {}).sf_stage || 0) >= 4, t: "\"Good morning.\" Ordinary, plain, glad. Then, catching himself: \"…The morning is good. Ominously.\"" }`
- `{ when: (s) => BOND(s, "sammy") >= 2, t: "\"Number thirty-three.\" Low. \"'Some doors are only for leaving.'\" A pause. He doesn't check. Then he checks." }`
- `{ when: (s) => s.day >= 9, t: "\"Ashton says I enter a room like an apology.\" Ordinary. \"He's teaching me to enter like a rumor. I don't know what that means yet.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.sammy.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon duel_terraces, Evening commons_kitchen, Night commons_room · weekend: Morning commons_beach, Midday boutique, Afternoon theatre, Evening bonfire_pit, Night commons_room

**Plätze im Spiel** (`STORY.talkAt`, 11): `commons_beach` (g2_sammy_post), `commons_beach` (g2_sammy_eve), `quad` (g2_sammy_fair), `bonfire_pit` (g2_sammy_bonf), `main_street` (g2_sammy_town), `night_market` (g2_sammy_market), `beach_cove` (g2_sammy_beach), `quad` (g2_sammy_quad), `commons_beach` (g2_sammy_porch), `commons_shore` (sd2_ev), `commons_beach` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js sammy --day N`.

### Gesprächsstufen (`talk_sammy_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 23 | 6 | 2 | **0** | 11 Fakten |
| evening1 | 1 | `Grund` | 12 | 6 | 0 | **0** | 4 Fakten |
| day2 | 2 | `Grund` `cafeteria` `gym` `student_lounge` `theatre` `commons_beach` | 53 | 25 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 22 | 9 | 1 | **0** | 3 Fakten |
| club_fair | 3–4 | `Grund` | 20 | 7 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 21 | 9 | 0 | **0** | 2 Fakten |
| town | 6–7 | `Grund` | 22 | 10 | 0 | **0** | 1 Fakten |
| beach | 7 | `Grund` | 19 | 8 | 0 | **0** | 3 Fakten |
| week2 | ab 8 | `Grund` | 20 | 6 | 0 | **0** | 3 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 21 | 5 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 3 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g2.js:2389` (9 Zeilen):

- [UPK()] "…." Low and slow, like a prophecy. Then, ordinary: "It's on the noticeboard. I just wanted to say it like that."
- [(s) => s.minutes >= 840 && s.minutes < 1080] "Afternoons I'm usually in the student lounge. The corner with the bad lamp." Low: "It's very atmospheric."
- [(s) => s.minutes >= 1080 && s.minutes < 1260] "Evenings I'm at the theater. They let me move chairs." Ordinary voice, quickly: "Mysteriously."
- [(s) => MT("fiona")(s) && SFS(s) < 3 && s.minutes >= 1080 && s.minutes < 1260] )(s) && SFS(s) < 3 && s.minutes >= 1080 && s.minutes < 1260, t: ` … A pause. Ordinary:
- [(s) => MT("fiona")(s) && SFS(s) >= 3 && s.minutes >= 1080 && s.minutes < 1260] )(s) && SFS(s) >= 3 && s.minutes >= 1080 && s.minutes < 1260, t: ` … Ordinary, all of it, start to finish.
- [AFTN] "Two people have asked about the coat today." Low, like a rising count. Ordinary: "One of them was Ed. He wanted to know if it floats."
- [immer] "Somebody asked where I am on the board. I said," low and slow, "'Look down.'" Ordinary: "They looked at the floor. For quite a long time. I didn't know how to…
- [DK("sammy")] "I stopped a game today. The whole game. With one card." Ordinary, delighted: "He was so annoyed."
- [(s) => s.minutes >= 1260] "Sleep well." Low. He listens to it go. Ordinary: "No. That's just a thing people say. It needs a bat in it, or something."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("sammy", n)` bzw. `BOND(s, "sammy")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- `knows:sammy_x_coat_planned` „He chose the long black coat back in February and spent four months on it.“ in `talk_sammy_post_placement`
- `knows:sammy_x_talc` „He brought talc so he can keep the coat on in the island heat.“ in `talk_sammy_post_placement`
- `knows:sammy_4` „He keeps a small notebook of mysterious things to say, numbered.“ in `talk_sammy_classes`
<!-- GEN:END -->
