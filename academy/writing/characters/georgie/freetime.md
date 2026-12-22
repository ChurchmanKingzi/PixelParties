---
id: georgie
kind: freetime
---

# Georgie Santa — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_georgie_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Grundton.** Georgies Freetime ist klein, hell und genau: Sie sagt, wo sie ist und wann, was auf dem Board passiert ist und was sie davon hält, und ein Satz verrät, wie sehr sie sich bemüht, niemandem zur Last zu fallen. Die Optionen testen immer dasselbe: Behandelt Rowan sie normal (+) oder als Wunderkind, Maskottchen oder Baby (−)? Ab Tag 2 ist sie vor allem situativ (Board, Kurse, Clubs, wer wo ist); Persönliches kommt in kleinen Stücken und erst mit Nähe. Nach Dunkelheit trifft man sie nur auf der Spectral-Terrasse bis halb neun; nie allein unterwegs.

**Staffelung.** Bisher prüft nur `georgie_6` (week2) die Affection. Grundsatz für neue Zeilen: Stranger bekommt Uhrzeiten und Auskunft, Friendly einen freigehaltenen Platz und den Vater, Friend Ember als Kommentator und die Pudding-Skala, Trusted die Frage, ob man bliebe, wenn sie verlöre. Alles mit `BONDV("georgie", n)`.

**Plan je Phase × Stufe** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted):

- **post_placement** (Tag 1, fehlt; es gilt nichts)
  - S: Rasen vor den Domes, Ember im Schoß, die Rangkarte in der Hand. "Three. I said sorry three times. Ms. Kirishima said that's allowed, as long as I don't say it during."
  - F: mit `georgie_bench_promise` + `pl_georgie_bench`: "You were at the side. I looked once. Only once; it's not allowed more." AFF +1 „Was where he said“. Mit `rowan_x_missed_georgie_bench`: sie erwähnt es nicht; Erzähler: Ember sitzt auf dem Platz am Bankende.
  - Fr/T: wie F (am Tag 1 kaum erreichbar, Spanne gibt es her).
  - Option ab F: "What was the walking in like?" (nur mit `KNOWS georgie_x_minds_walking_in`, sonst wie `pl_r3_opponents`) → "Fourteen steps. I counted to fifteen in case." AFF +1.
- **evening1** (Tag 1)
  - Alle: wie heute (Verben, Gideon, Ember). Ab F Zusatz: "You can ask Ember the verbs. If you ask first." Option "May I?" → AFF +1 „Asked Ember first“ (Gegenstück zum −1).
- **day2** (Board, Orientation; Fassungen lobby, library, terrace)
  - Alle: wie heute. Ab F auf der Terrasse: "Jessica says I'm to say 'good game' now. I've said it twice. It's harder than sorry."
- **classes** (Tag 3, 5)
  - S: wie heute (Hand nicht gehoben).
  - F: Ihre Halbe-Hand-Probe: "I put it up halfway in Table Practicum. Coach Delgado saw it. He said 'Santa' and I answered." Nur wenn `talk_georgie_classes`-Option „halfway“ gewählt (neu (Vorschlag) Flag `georgie_halfway`).
  - Fr: Fernunterricht. "My correspondence teacher wrote 'much better' on the past tense. She doesn't know it was you." Option: "It was you. I only explained one word." → AFF +1 „Gave the credit back“.
  - T: wie Fr.
- **club_fair** (Tag 3–4)
  - S: wie heute (Astronomie, Schwimmen).
  - F: Option "Come and find me if the comet sign says anything new." → LEARN neu (Vorschlag) `georgie_x_one_comet`, AFF +1.
  - Fr/T: wie F.
- **tod** (nach Truth or Dare)
  - Alle: wie heute (Fionas Brief). Ab Fr: "I read it again. It says 'with regret'. I looked up regret. It's nice of her." Keine Details vom Abend an sie; Rowan erzählt ihr nichts, was sie nicht wissen soll (ältere Schüler, Mutproben).
- **bonfire** (Tag 5–6)
  - S: wie heute. Ab F, mit `KNOWS georgie_x_tell_me`: Option "You missed the marshmallow that caught fire. Branden was right about one thing." → AFF +1 „Told me what I missed“.
- **town** (Tag 6–7)
  - S: wie heute. Ab F, Tag 6: "Thandi wrote you in the book too, by accident. She crossed you out very neatly." Kein Geld-Thema außer ihrem eigenen Preisgeld (sie bestimmt darüber).
- **beach** (Tag 7)
  - S: wie heute. Ab Fr: Ember-Kommentar (`georgie_e2`-Vorgriff nur mit erfüllter Bedingung): "Ember says your sandcastle has no second line of defense. She's being polite. It has no first one."
- **Woche 2 (Tag 8–14)**
  - S: wie heute (64, Sorrys).
  - F: Top Deck (Tag 9), „ones to watch“: "Bex said my name on the stream. I wasn't watching. Pippa was. She says I was 'the small one with the eggs'. That's accurate." Option: "Do you want me to tell Bex to leave you out?" → AFF +1 „Asked what I wanted“; "Wave next time!" −1.
  - Fr: Verlorenes Spiel erklären (Bibel `georgie_e2`): Option "Walk me through how I lost to you." → Ember bewertet Züge, neu (Vorschlag) Flag `georgie_ember_rates`, AFF +2.
  - T: "Dad's telegram said SIXTY-FOUR twice. It was a Thursday. They cost by the word." (nur mit `KNOWS georgie_6`).
  - Dorm Inspection (Tag 14): "They looked under my bed. Ember was there. They said 'oh' and wrote something down."
- **Woche 3 (Tag 15–21)**
  - Tag 15–18: Cup-Anmeldung, Tomis Wettpool, in dem niemand gegen sie wettet. S: "Tomi says nobody will take the odds. I don't know what that means, and I don't want to." F: Option "It means they think you'll win. You don't have to do anything with that." → AFF +1.
  - Tag 19/20 (Cup, ungeschrieben): vor dem Turnier nur das Hineingehen (Tor `georgie_x_counts_steps`); danach kein Ergebnis voraussetzen. Zeilen, die zu jedem Ausgang passen: "It's over. I said good game four times and sorry only once. Jessica says that's a record."
  - Fr/T: nach dem Cup die Frage, ob jetzt alle netter sind (Tor `georgie_fear`): "Everyone's very nice today. I'm trying to work out if it's the same nice as before."
- **Woche 4 (Tag 22–26)**
  - Study Groups (22): "The answer key had a mistake in question nine. I told Noor very quietly. She wrote it down and said thank you like a judge." Option ab F: "Want to do question nine with me?" AFF +1.
  - Sturm (23): Turm, Fenster, Lärm. S/F: sie ist bei Jessica oder Anni; man trifft sie nicht draußen. Ab Fr eine Ambient-Zeile, sicher und warm: "Jessica read to us during the thunder. She did the voices. Even the horse."
  - Stargazing (24): der grüne Satellit (Szene `umb_star_fig`); am Folgetag: "Four hundred and nine, in the end. Noor says two were planes. I'm keeping them."
  - Ab Tag 25: Pippas Geburtstag (28) vorbereiten. Ab F: "I'm making Pippa a card. By hand. Is that babyish? You can say." Optionen: "It's the best kind." (+1), "Buy her something instead." (−1, „Thought my card was babyish“).
  - Tag 26 (Friday Night Draft, 19:00 im Laden, 150 SC): nicht ihre Veranstaltung (Bettzeit acht, Turm). Höchstens am Nachmittag: "Dex says I can watch from the counter next time, until half past seven." Keine Vorzeichen auf die Nacht.
  - Cup Practice (Tag 16, Terraces): sie ist da; ab F Option, ihr gegenüber zu sitzen, nicht um zu gewinnen, sondern damit sie nicht von Fremden angestarrt wird.

## Lücken und Ideen
- [ ] post_placement fehlt ganz; Vorschlag oben (Rangkarte, Bank-Versprechen).
- [ ] Woche 3/4 ohne eigene Zeilen; mindestens Cup-Vorlauf (15–18), Study Groups (22), Stargazing-Nachklang (25), Pippas Karte (25–27).
- [ ] `gideon_has_georgie_egg`: Georgie reagiert nie darauf, dass Rowan ihr Geschenk verspielt hat. Ab Woche 2 eine gegatete Szene (nur wenn sie es erfährt), kein Vorwurf, aber spürbare Kälte für einen Besuch.
- [ ] `georgie_game_later` / Revanche „turn five“: das versprochene zweite Spiel kommt nie; als Freetime-Option „Rematch? Turn five, you said.“ (ohne Einsatz).
- [ ] Bibel-Orte ungenutzt: trial_dome (Nachmittag werktags), card_shop (Wochenende Nachmittag). Ortsfassung am Sleeve & Binder mit den grünen Hüllen.
- [ ] Bibel-Gifts (Dragonegg-Karte, Wörterbuch, Nähzeug für Embers Flügel, Ingwerkekse, Leuchtsterne) nirgends angeboten; `georgie_x_star_ceiling` (Leuchtsterne zu Hause, offen) passt zu den Sticker-Geschenken nach der Sternwarte.
- [ ] `georgie_dislike_5` (nach Dunkelheit allein zurück) nur indirekt; ab F Option, sie von der Terrasse zum Eingang zu bringen (zählt zu `georgie_e2`).
- [ ] Der Vorrat wiederholt in jeder Stufe dieselben acht Zeilen; Wochen 3/4 brauchen eigene.

**Vorratszeilen:**
- `{ when: AND(DOW(3), EVE), t: "\"It's Thursday.\" She is sitting very near the Tower door, where the telegrams come up the hill, not looking at it. \"I'm only reading.\"" }`
- `{ when: AND(BONDV("georgie", 2), NOON), t: "\"Ember gives the pudding a six. She says the skin was rude. I gave it an eight; I'm less strict.\"" }`
- `{ when: FROM(15), t: "\"Tomi has a sheet with my name at the top and nobody's money next to it. I asked if that's bad. He said it's the opposite of bad, but for him it's bad.\"" }`
- `{ when: FROM(21), t: "\"People say 'well done' in the corridor now. I say 'thank you' and walk faster. Jessica says that's correct for a lady. I didn't ask to be a lady.\"" }`
- `{ when: AND(FROM(25), BONDV("georgie", 1)), t: "\"I've drawn Pippa a camera on the card. The lens came out like an egg. Ember says leave it.\"" }`
- `{ when: AND(FROM(22), MT("noor")), t: "\"Noor says question nine is mine now. She wrote my initials next to it. Small.\"" }`
- `{ when: AND(FROM(24), EVE), t: "\"The green one went over again tonight. I saw it from the terrace. It still doesn't count. I still counted it.\"" }`
- `{ when: AND(FROM(8), MORN), t: "\"Jessica did my hair. It lasted until the stairs. She says that's a personal best for the hair.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.georgie.schedule`): weekday: Morning lecture_hall, Midday library, Afternoon trial_dome, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_suite, Midday library, Afternoon card_shop, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 12): `spectral_terrace` (g4_0), `spectral_lobby` (g4_1), `quad` (g4_2), `library` (g4_3), `spectral_terrace` (g4_4), `quad` (g4_5), `cafe` (g4_6), `beach_cove` (g4_7), `spectral_lobby` (q_georgie_out), `campus_store` (q_georgie_wire), `bonfire_pit` (sd2_ev), `main_gate` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js georgie --day N`.

### Gesprächsstufen (`talk_georgie_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | **fehlt** | | | | | |
| evening1 | 1 | `Grund` | 18 | 7 | 1 | **0** | 6 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `library` `spectral_terrace` | 90 | 14 | 0 | **0** | 2 Fakten |
| classes | 3, 5 | `Grund` | 23 | 3 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 21 | 3 | 0 | **0** | 1 Fakten |
| bonfire | 5–6 | `Grund` | 21 | 3 | 0 | **0** | 1 Fakten |
| town | 6–7 | `Grund` | 27 | 7 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 26 | 5 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 25 | 6 | 0 | 1 | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 1 | 0 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 5 | 0 | 0 | **0** | 3 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:232` (10 Zeilen):

- [immer] georgie_egg_asked … Shimmering Dragonegg … ), GE(` … Very quickly, as if it didn't matter:
- [immer] georgie_egg_gideon … )(s), GE(` … A small pause. … `), GE(`She folds her hands round Ember. … `), AFF( … Lost my egg
- [immer] "There's … + e.when + … She checks a small square of paper. … + CAP(e.det) +
- [immer] ), GE((s) => ` … + WHERE(s, "jessica") + … A pause.
- [immer] "Branden says anyone can sit in the stands when the Battle Team trains. Weekdays, in the Great Arena." She thinks about it. " … . I might go. At the very top, …
- [immer] "It gets cold after six." She tucks Ember a little further under her arm. "She doesn't mind. She's a fire type."
- [immer] "People keep challenging me. Mostly upper-years." Very quietly. "They're very nice about it until the end."
- [immer] "Gideon says I'm climbing like damp." She considers it with great seriousness. "I don't think it's a compliment. I've decided it is one anyway."
- [immer] georgie_x_astronomy … "Astronomy Club is on clear Wednesday nights. Thandi has written it in the green book in pencil, in case of clouds."
- [immer] "I looked for your line on the board this morning." A small, guilty pause. "I always look for people I know first. It's easier than looking for mine."

`93-talk-g4.js:81` (1 Zeilen):

- [immer] "Oh — you're Rowan Vance. They read you out on the Quad." She goes pink to the ears. "I'm Georgie. Georgie Santa. This is Ember." A worn green plush dragon is …

### Abdeckung (Ziel: für jede Phase × Stufe eigene Zeilen)

| Phase | Stranger | Friendly | Friend | Trusted |
|---|---|---|---|---|
| post_placement | — | — | — | — |
| evening1 | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| day2 | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| classes | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| club_fair | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| bonfire | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| town | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| beach | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| tod | Grundfassung | Grundfassung | Grundfassung | Grundfassung |
| Woche 2 (Tag 8–14) | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat | week2 + Vorrat |
| Woche 3 (Tag 15–21) | — | — | — | — |
| Woche 4 bis Aktende (Tag 22–26) | — | — | — | — |

Einige Zeilen prüfen Affection.

Fehlende Stufen: post_placement (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:georgie_4` „She does her ordinary school lessons by correspondence in the evenings and is b…“ in `talk_georgie_evening1`
<!-- GEN:END -->
