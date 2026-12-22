---
id: victoria
kind: freetime
---

# Victoria Capulet — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_victoria_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Grundton.** Victoria ist die ruhigste Freetime der Insel: Sie sitzt, wo die Karte sie hinsetzt (Bank im Schatten, Brunnen um vier, Ende einer Reihe), und Rowan kommt zu ihr, nicht umgekehrt. Ein Besuch ist kurz, ein Thema, eine Beobachtung, oft eine Zahl oder Farbe. Sie antwortet auf eine Frage nach der anderen; Optionen mit zwei Fragen in einer kosten nichts, bekommen aber „One thing at a time, please.“ Gute Optionen sind schlicht und ehrlich, schlechte drängen, trösten mit Unwahrem, verwalten sie oder reden über sie hinweg. Kein Gespräch prüft bisher die Affection; alles unten mit `BONDV("victoria", n)` staffeln (Stufen 0–3).

**Was die Stufen ändern.** Die Zeilen selbst werden nicht wärmer im Ton (sie bleibt förmlich), sondern im **Platz**: Stranger bekommt Auskunft, Friendly eine Uhrzeit („a quarter past“), Friend die linke Bankseite ohne Fragen und Familiengeschichte, Trusted, dass sie zuerst spricht. Ihre Begrüßung „Rowan.“ bleibt auf allen Stufen; ab Friend kommt ein zweiter Satz, der nicht nötig wäre.

**Plan je Phase × Stufe** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted):

- **post_placement** (Tag 1)
  - S: wie heute (Ophelias „say her name“).
  - F: Sie hat seine Partie gesehen und beschreibt nur das Bild. "Your last Creature was green on the card and almost gray under the dome. I preferred the card." Option: "Which card on the board was the prettiest?" → LEARN `victoria_7`, AFF +1 „Asked about the pictures“.
  - Fr/T: kaum erreichbar am Tag 1 (Spanne gibt es her, wirkt aber vorgezogen). Gleich F, plus ein Satz: "I have written you down as a person I spoke to. It is a short list."
- **evening1** (Tag 1, Rare Hall)
  - S: wie heute.
  - F: Die erste Karte an der Tür. "Pippa has written tomorrow's card. Nine lines. One of them is mine; I asked for it." Option: "Which line is yours?" → LEARN `victoria_x_writes_on_card`, AFF +1 „Asked about the card“.
  - Fr/T: wie F.
- **day2** (Herrings-Tag; Orte Grund, cafeteria, boutique)
  - Alle Stufen: Rallye ist Pflicht und schon erzählt; hier nicht vorgreifen.
  - Ab F, abends: das Rallyeblatt mit den Murmeln. "I am keeping the sheet. Somebody drew the marbles very badly. I find I like that." Option: "Want me to sign it?" → AFF +1 „Asked before writing on her things“; ohne Frage einfach schreiben (wenn als Aktion angeboten) −1.
- **classes** (Tag 3, 5)
  - S: wie heute (Tag 3: Ashdowns Namensliste, Delgados „Nothing to fix“; Tag 5: Voice and Stage Presence vom Vortag, die Minute; Casting One).
  - F: Ms. Laurent und „a different program“. "Ms. Laurent says I am a different program. I asked which channel. She laughed. I have decided it was kind."
  - Fr: das Vorsprechen. "I was admitted for describing a match. The old gentleman on the panel asked one question and then said yes." Option: "What did he ask?" → LEARN neu (Vorschlag) `victoria_x_chuck_cloak` (Chuck fragte nach der „wirklichen“ Farbe eines Umhangs; Bibel-Geheimnis, Teil ohne Deutung), AFF +1.
  - T: wie Fr.
- **club_fair** (Tag 3–4)
  - S: wie heute (Bank, kein Stand).
  - F: der Fountain Club als Plan. "If I found it, there will be no meetings. You would be informed of that in writing." Option: "Put me down. Quietly." → LEARN `victoria_x_fountain_club`, AFF +1 „Wanted to join her club“ (nur wenn er nicht schon gefragt hat).
  - Fr/T: wie F, aber sie schreibt ihn auf (neu (Vorschlag) Flag `victoria_club_rowan`).
- **tod** (Abend/Tag nach Truth or Dare)
  - Fehlt, und das ist richtig: Victoria ist nicht dabei (Rare Hall, Bettzeit nach Karte). Höchstens eine Ambient-Zeile am Morgen danach, nur wenn `tod_night` gespielt wurde: "Pippa came in at eleven minutes past one. I was asleep, but I know the number." Keine Fragen an Rowan, keine Wertung.
- **bonfire** (Tag 5–6)
  - S: wie heute (Stunde fünfzig).
  - F: das Feuer in Farben. "The middle of it is Tuesday blue. Only for a second, and only if you do not blink."
  - Fr: Ophelias zwei Scheite (schon `victoria_x_lets_ophelia_believe`-Tor). Neu: Sie bittet Rowan, Ophelia nichts zu sagen. Option: "I won't tell her." → AFF +2 „Kept the gift a gift“.
  - T: wie Fr.
- **town** (Tag 6–7)
  - S: wie heute (Mantel, elf Wochen).
  - F: Option "What color did you choose?" → "Pigeon's neck. Madame said it does not exist. I showed her a pigeon." AFF +1.
  - Fr: Geld ist Pippas Sache; Victoria weiß nicht, was der Mantel kostet. "Pippa says it is paid for. I believe her. I would not know otherwise, and I have decided not to mind." Kein Mitleid, keine Option, Geld anzubieten.
  - T: wie Fr.
- **beach** (Tag 7)
  - S: wie heute (Schuhe an).
  - F: Option "Want to walk to where it stops?" → "Yes. At its edge, not in it." AFF +1 „Respected the line“.
  - Fr: Die Mutter. "My mother read me a book in which a lady walks along a sea like this one. She did not take her shoes off either. I have checked." Option: "Was it your mother's book?" → LEARN neu (Vorschlag) `victoria_x_mother_novels` (Kodex aus den Romanen der Mutter, Bibel-Geheimnis), AFF +1.
  - T: wie Fr, dazu „Rosalind“ einmal mit Namen.
- **Woche 2 (Tag 8–14)**
  - S: wie heute (Ladderblatt, kleiner Font, Übungskommentar).
  - F: Dorm Inspection (Tag 14) aus ihrer Sicht. "The inspector opened my wardrobe and closed it again without saying anything. I believe that is the highest mark." Field Section (Tag 13): sie war nicht im Feld, sondern auf der Bank.
  - Fr: Option "Tell her tomorrow's plan, with times." (Tor `victoria_fear`) → AFF +2 „Gave her walls“. Dazu der Vater: "My father writes on Thursdays. He loses the envelope on Wednesdays. It evens out." → LEARN neu (Vorschlag) `victoria_x_father_edmund`.
  - T: "You are on the card now. Pippa wrote 'R.' I asked her to make it a capital." (Ereignis `victoria_e2`, nur wenn Pippa- oder Ophelia-Freundschaft ≥ Friend.)
- **Woche 3 (Tag 15–21)**
  - Alle: Vorbereitung auf die Second Desk (Tag 19, `victoria_first_cast`). Sie übt, Farben in neunzig Sekunden zu sagen. "Mr. Abernathy says ninety seconds is a long time on air. I have timed a sunset. It is not."
  - F: Option "Want me to watch from the back?" → AFF +1; "Want me to sit next to you at the desk?" → −1 „Changed the plan“.
  - Nach Tag 19, ohne Ausgang zu erzählen (Cup ungeschrieben): "The chat asked for more. Miss Calloway asked for less. I counted both. More was larger." Ophelia an der Tür, falls Rowan sie gesehen hat (`KNOWS victoria_x_lets_ophelia_believe`).
  - Fr/T: `victoria_e3` (Spott über die Sendung, Rowan steht zu ihr) nicht hier auflösen; nur andeuten, dass ein Clip herumgeht. "Somebody has made a short film of me. I have not watched it. Pippa says I should not." Option: "Do you want me to?" → AFF +2 „Asked what she wanted“.
- **Woche 4 (Tag 22–26)**
  - Study Groups (22): "I was put in a group of five. I said one sentence and left. It was a good sentence."
  - Sturm (23): der härteste Tag, Lärm, Flackern, keine Karte (Unterricht verlegt). Ab F: Option "Pippa's card for today: want me to read it out?" → AFF +2 „Read her the walls“ (setzt `talk_victoria_card` fort). Nicht trösten, nicht berühren.
  - Stargazing (24): Sie beschreibt den Himmel als Malerei, Sternbilder interessieren sie nicht. "It is not a picture of anything. That is why I can look at it for so long."
  - Cas' Geburtstag (25): Sie hat eine Karte geschrieben, eine Zeile. "I wrote: 'You have never once let me be the joke.' I was told that is not a birthday sentence. I sent it anyway."
  - Friday Night Draft (26): sie draftet nur nach Bildern; ab Fr darf Rowan ihr eine Karte reichen. Keine Vorzeichen auf die Nacht 26/27.

## Lücken und Ideen
- [ ] Gar keine Affection-Staffelung: jede Stufe braucht mindestens eine BONDV-Zeile (Vorschläge oben).
- [ ] Woche 3/4 haben keine eigenen Zeilen; mindestens Second Desk (Tag 19), Sturm (23), Stargazing (24) und Cas' Geburtstag (25).
- [ ] `victoria_hurried` (Fähre: laut und schnell) wird nirgends gelesen: post_placement sollte bei diesem Flag eine Spur kühler beginnen ("Rowan. You are quieter now. Thank you.").
- [ ] `chat_victoria_cold_1/2` (Notlüge, „you won't have to manage“) im week2-Gespräch einmal aufgreifen, sachlich, ohne Vorwurf: "On the ferry you said a thing you did not know. I have not forgotten it. I have stopped counting it."
- [ ] `mn_pippa_victoria`: Pippa wollte Victoria fragen, ob sie jemanden sieht; Victorias Antwort nie erzählt. Idee (nur Fr/T, nicht romantisch): "Pippa asked me whether I look for anybody. I said I look for the fountain. That was true. It was not all of it."
- [ ] Bibel-Orte ungenutzt: broadcast_studio (Morgen), greenhouse (Wochenende Mittag), rare_common_room (Abend). Je eine Ortsfassung.
- [ ] Ein Geschenk-Moment für die Bibel-Gifts (handschriftliche Einladung mit Uhrzeit) fehlt in der Freetime ganz.
- [ ] Die Bänder je Wochentag (Vorrat) nie auf einen schlechten Tag beziehen (falsches Band); einmal als Szene ab Friend, Rowan hilft praktisch, holt das richtige Band aus R203 (nur mit Pippas Erlaubnis).
- [ ] „The Thursday“ bleibt unerklärt; kein Text löst es auf.

**Vorratszeilen:**
- `{ when: AND(BONDV("victoria", 1), AFT(16)), t: "\"It is a quarter past. You are here. That is the arrangement working.\"" }`
- `{ when: AND(DOW(3), MORN), t: "\"Lilac. It is Thursday. I mention the ribbon so that we need not mention the Thursday.\"" }`
- `{ when: BONDV("victoria", 2), t: "\"You may have the left side. I have stopped asking whether you would like it, because you always would.\"" }`
- `{ when: FROM(15), t: "\"Mr. Abernathy has lent me a stopwatch. I have timed the fountain. It changes its mind every forty-one seconds. I was pleased about the number.\"" }`
- `{ when: AND(FROM(20), BONDV("victoria", 1)), t: "\"I have been on the air. It was louder than the bench and quieter than the dining hall. I should like to do it again, at the same volume.\"" }`
- `{ when: EVE, t: "\"Pippa is late with the card. I am not anxious. I am waiting with great precision.\"" }`
- `{ when: AND(NOON, MT("eberhart")), t: "\"Mr. Düsterwald has carried my parasol across the quad. He did not ask whether I needed it carried. On this occasion I did not mind.\"" }`
- `{ when: FROM(22), t: "\"Miss Montclair says the tea on Sunday is to be at a quarter to four this week. I have accepted. I have also written it down twice.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.victoria.schedule`): weekday: Morning broadcast_studio, Midday classroom, Afternoon quad, Evening rare_common_room, Night rare_room · weekend: Morning rare_room, Midday greenhouse, Afternoon quad, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `quad` (g3_pp), `main_gate` (g3_e1), `quad` (g3_cf), `bonfire_pit` (g3_bf), `beach_cove` (g3_bd), `quad` (q_victoria_bench), `infirmary_ward` (q_victoria_hide), `broadcast_studio` (q_victoria_interview), `commons_beach` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js victoria --day N`.

### Gesprächsstufen (`talk_victoria_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 19 | 7 | 1 | **0** | 20 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 8 Fakten |
| day2 | 2 | `Grund` `cafeteria` `boutique` | 34 | 12 | 1 | **0** | 7 Fakten |
| classes | 3, 5 | `Grund` | 14 | 3 | 0 | **0** | 7 Fakten |
| club_fair | 3–4 | `Grund` | 9 | 3 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 11 | 5 | 1 | **0** | 9 Fakten |
| town | 6–7 | `Grund` | 13 | 4 | 0 | **0** | 5 Fakten |
| beach | 7 | `Grund` | 11 | 4 | 0 | **0** | 5 Fakten |
| week2 | ab 8 | `Grund` | 7 | 2 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 4 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:3463` (9 Zeilen):

- [immer] \"The Freshman Cup is on the nineteenth. The Top Deck is to have a second desk for the outer tables, with first-years on the microphone. Ms. Laurent has asked …
- [immer] victoria … victoria … \"Pippa has written it on tomorrow's card already: … + e.when + … + e.where +
- [immer] \"It is nearly four. The fountain changes its mind at the top at four; the wind comes off the hill. I like to be there for it. You may be there also, at a quar…
- [immer] \"Pippa is in town until six, photographing Main Street. She will come back with three rolls and no lunch. I have put a roll for her in my bag. A bread roll.\"…
- [immer] eberhart … eberhart … \"Mr. Düsterwald is walking the avenue. He does not talk, and he carries things. I find that a very good order to do things in.\"
- [immer] \"Good morning. Today's ribbon is … ][DOW(s)] +
- [immer] \"The printed sheet has my name in a very small font. I find that correct. Nobody shouts a name in a small font.\"
- [immer] \"Evening. The card for tomorrow is being written. I am waiting for it with my hands folded. That is the correct way to wait for a letter.\"
- [immer] \"Good day.\" Her eyes rest just beside you. \"Nothing has changed. I mention it because it pleases me.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("victoria", n)` bzw. `BOND(s, "victoria")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:victoria_x_ophelia_protects` „Her sister Ophelia has told her to say her name if anybody is unkind.“ in `talk_victoria_post_placement`
- `knows:victoria_8` „Her older sister is a second-year here and is never far away, though the two ar…“ in `talk_victoria_day2`, `talk_victoria_bonfire`
<!-- GEN:END -->
