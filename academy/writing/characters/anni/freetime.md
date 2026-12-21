---
id: anni
kind: freetime
---

# Anneliese "Anni" Brandt — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_anni_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
**Klang in der Freetime:** Anni steht nie herum. Sie ist im Dienst: Sie zählt, prüft oder liest eine Ausgabe gegen. Ein Gespräch mit ihr beginnt fast immer mit einer kleinen Korrektur oder einer Uhrzeit. Wärme zeigt sich daran, was sie nicht einträgt. Kurze Antworten, ganze Sätze, kein Small Talk über Wetter oder Essen. Ein Gespräch endet, wenn ihr Rundgang weitergeht. Der Paragraphen-Tick kommt höchstens in jeder dritten Stufe vor.

**Affection:** Anni ist in Akt 1 höchstens Friend (≈54 erreichbar). Die Spalte Trusted ist deshalb für Akt 2 vorgemerkt und in Woche 1 leer, mit Grund. Friend ist in Woche 1 nur mit sehr viel Zuwendung erreichbar. Dort genügt eine Zusatzzeile in der Friendly-Fassung (`BONDV("anni", 2)`).

**Plan** (S = Stranger, F = Friendly, Fr = Friend, T = Trusted; Optionen ab F):

- **post_placement** (Tag 1)
  - S: amtlich, Ergebnis und Zögern beim Fizzle (vorhanden). — "Two and one. The one was correct, which is not the same as deserved."
  - F: wie S, plus ein Nachsatz zu Rowans Placement. — "You held a card for three turns in round two. I noticed. It was legal." Option: "Did you rule the fizzle right?" → +1 („asked about her doubt“), LEARN `anni_x_hesitation`, falls noch nicht bekannt.
  - Fr/T: am ersten Tag nicht erreichbar.
- **evening1** (Tag 1, Turm)
  - S: Lights-out angeklebt, Bewohnerliste (vorhanden).
  - F: Sie zeigt ihm die Liste, statt sie vorzulesen. — "You may look. You are on it. Everybody is on it; that is the point of a list." Option: "Who checks on you?" → AFF +1 („a question nobody asks“), Antwort: "The list does not have a line for that." (kein LEARN).
  - Fr/T: nicht erreichbar.
- **day2**
  - S: Rang 129, Druckfehler (vorhanden).
  - F: Sie fragt ihn um Rat bei einer Regelfrage, die sie eigentlich weiß. — "Hypothetically. If a misprint favors the player, does the misprint stand? I know the answer. I would like to hear yours." Option: "The misprint stands until someone corrects it in writing." → AFF +1 („answered like a judge“), LEARN `anni_x_charter_misprint`.
  - Fr/T: nicht erreichbar.
- **classes**
  - S: Noor als „a colleague“ (vorhanden).
  - F: Ashdown-Stunde, sie hat mitgeschrieben, was er gesagt hat. — "You answered the replay question in nine words. I wrote them down, for the record. For a record." Option: "Can I see your notes?" → AFF +1, Fakt neu (Vorschlag) `anni_x_two_notebooks`: Sie führt zwei Hefte, Unterricht und Verstöße, und verwechselt sie nie.
  - Fr: Sie gibt ihm die Notizen unaufgefordert. — "Page four. You were looking out of the window."
- **club_fair**
  - S: Judge Circle, Prompter (vorhanden).
  - F: Sie hat ihn schon im Kopf für die Judge Circle eingeplant. — "Monday at seven. You need not bring a ruling. You may bring one of mine." Option: "I'll come Monday." → Flag-Vorschlag `anni_jc_promised`, AFF +1; Leser: week2 (Kirishima-Erzählung bekommt dann „You were there“-Fassung).
  - Fr: wie F; zusätzlich nennt sie zum ersten Mal ein Gefühl. — "I was nervous, setting up the table. I have now said so. It is over."
- **bonfire**
  - S: Zählung 11/9 (vorhanden).
  - F: Sie lässt ihn die zwei Namen raten, statt sie zu nennen. — "Two names are not in my report. You will not ask me which." Option: "Then I won't." → AFF +1 („respected the omission“). Die „snitch“-Option (−2) bleibt.
  - Fr: Sie bittet ihn, die letzte Runde mitzuzählen. — "Take the path side. I will take the beach side. Shout a number, not a name."
- **town**
  - S: Cart-Register, Papierlaternen (vorhanden).
  - F: Sie bleibt an einem Bücherstand stehen und geht zu schnell weiter. — "Nothing. Legal thrillers. The procedure in them is wrong." Option: "Which one were you looking at?" → AFF +1, Andeutung `anni_8` ohne LEARN (nur NOTE: „she looked at a paperback with a ship on the cover and moved on“).
  - Fr: Sie lässt sich Tee ausgeben, keinen Spieß. — "Tea. That is acceptable. Thank you." (Wenn Rowan je wieder Essen anbietet: einmal neutral, danach −1.)
- **beach** (Tag 7)
  - S: Georgie mit Miss Lund, „restful“ (vorhanden).
  - F: Sie sitzt im Schatten in voller Uniform, Schuhe ausgezogen, nebeneinander gestellt. — "The shoes are off. It is Sunday. I have not decided what else that means." Option: "Come to the waterline. Just to the line." → AFF +1, Fakt neu (Vorschlag) `anni_x_cannot_swim`: Sie kann nicht schwimmen und hat es nie gelernt, weil der Hafen ihres Vaters „not for swimming“ war.
  - Fr: wie F; sie geht mit bis an die Wasserlinie, keinen Schritt weiter.
- **tod** (Abend danach)
  - S/F: 00:40, Ashton und Miss Montclair (vorhanden).
  - Fr: Sie fragt, ob Rowan gefragt wurde, und will die Antwort nicht. — "Do not tell me what you said. I would only write it down smaller."
- **Woche 2 (Tag 8–14)**
  - S: Judge Circle, vier Plätze hoch (vorhanden).
  - F: Sie berichtet aus der Judge Circle und nennt Noors Fehler nicht. — "Noor made one call I would have made differently. I said nothing. It was the hardest thing I did all week." Option: "You'd have been right." → AFF −1 („flattery about a colleague“) oder "Tell Noor tomorrow." → AFF +1, LEARN `anni_x_noor_calls`.
  - Fr: Sie fragt nach seiner schlechtesten Partie. — "Bring me a ruling you got wrong. Your own. Not a card ruling, a person one." Option: erzählt vom Tag der Wildcard → +1.
  - T: in Akt 1 nicht erreichbar.
- **Woche 3 (Tag 15–21)** — Entwicklung: Sie wird sichtbar müder und fängt an, für Rowan Ausnahmen zu machen, die sie selbst bemerkt.
  - S: Sie korrigiert ihn, schreibt es aber jetzt doch ein. — "Collar. That is three this week. I have written this one down, Mr. Vance, because you did not seem to mind the others."
  - F: Sie bittet ihn um einen Gefallen; das ist für sie neu. — "Miss Santa has a match on Thursday. I cannot be seen to watch it. You can." Option: "I'll tell you how it went." → AFF +1, LEARN `anni_6`.
  - Fr: Regal-Anlass (`anni_e3` vorbereiten): Er bringt ihr ein Buch zurück, und die Tür von Suite 3 steht offen. — "That shelf is reference. Please do not turn round." Option: Nicht umdrehen → +2 („said nothing“), LEARN `anni_8`. Option: "What's on it?" → −1.
  - T: nicht erreichbar.
- **Woche 4 (Tag 22–26)** — Entwicklung: Die Regeln werden zu ihrer Sprache für Nähe. Sie zählt ihn mit.
  - S: kühl und korrekt; er hat sich nie gemeldet. — "You are on my list as present. That is all the list says."
  - F: Sie lädt ihn auf ihren Abendrundgang ein (`anni_e2`, falls noch offen). — "Ten o'clock. The corridor. You may walk on the left." Option: mitgehen und sie um 22:28 an ihrer Tür abliefern → +1, Flag-Vorschlag `anni_walked_round`.
  - Fr: Sie liest ihm eine Zeile vor, „aus einem set text“. — "'The inspector did not look at his hands. She looked at what they were not holding.' It is from a book. It is not important which." Option: "Who wrote it?" → sie lügt schlecht („Somebody German.“); NOTE ohne LEARN `anni_9`.
  - T (Vorlauf Akt 2): "Rowan. Stay until half past. Not later. I will know."

## Lücken und Ideen
- [ ] **Keine Stufe prüft Affection:** Für jede Woche-1-Stufe eine `BONDV("anni", 1)`-Zusatzzeile wie oben (am billigsten bei club_fair und bonfire, weil dort schon Optionen hängen).
- [ ] **Woche 3/4 fehlen ganz:** Regal-Szene (Woche 3, Friend) und Rundgang (Woche 4, Friendly) als zwei Zeilenblöcke in `week2` mit `s.day >= 15` / `>= 22`.
- [ ] **`chal_anni_no` ohne Leser:** In Woche 2 bietet Anni von sich aus ein Spiel am leeren Tisch in der Bibliothek an. — "No ledger, no table number. If anyone asks, we were discussing dogs."
- [ ] **„snitch“ am Bonfire hat keine Nachwirkung:** Einmal in Woche 2 eine kühle Zeile, wenn die Option gewählt wurde.
- [ ] **Anrede uneinheitlich:** `amb_anni` sagt „Good day, Rowan.“; sonst „Mr. Vance“. Ambient auf „Mr. Vance“ angleichen, „Rowan“ für Trusted aufheben.
- [ ] **Essen ohne Wissenstor:** Wenn `anni_10` bekannt ist, sollte kein Talk mehr Essen anbieten; die town-Option „Offer her a skewer“ dann ausblenden oder umschreiben („Offer her tea“).
- [ ] **Hunde ohne Namen:** Eine Deck-Zeile mit den Juristennamen (`anni_x_dog_names`, Vorschlag), z. B. nach einem Freundschaftsspiel.

**Neue Vorratszeilen:**
- `{ when: BONDV("anni", 1), t: "\"Mr. Vance.\" A glance at your collar, which is correct. She seems almost disappointed. \"Carry on.\"" }`
- `{ when: (s) => s.day >= 8, t: "\"Blackstone held off a Commons Creature for four turns at practice. He has been commended.\" She means the Terrier. You think." }`
- `{ when: (s) => s.day >= 9, t: "\"The Charter misprint has been corrected in the library copies. Not by me. I merely mentioned it to the right person in writing.\"" }`
- `{ when: BONDV("anni", 2), t: "\"I have a cup of tea at nine. Alone, ordinarily. That was not an invitation. I am only describing the schedule.\"" }`
- `{ when: (s) => s.day >= 15, t: "\"Miss Santa's door was open at half past ten. She was reading. I closed it to a crack, which is the regulation width.\"" }`
- `{ when: (s) => KNOWS(s, "anni_8"), t: "\"I have finished a set text. It ended correctly. I would rather not discuss which.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.anni.schedule`): weekday: Morning classroom, Midday classroom, Afternoon library, Evening spectral_lobby, Night spectral_suite · weekend: Morning spectral_suite, Midday library, Afternoon card_shop, Evening spectral_lobby, Night spectral_suite

**Plätze im Spiel** (`STORY.talkAt`, 13): `library` (g4_14), `spectral_lobby` (g4_15), `library` (g4_16), `quad` (g4_17), `night_market` (g4_18), `rare_lobby` (ding_round0), `rare_lobby` (ding_prank0), `rare_common_room` (ding_round1), `rare_common_room` (ding_prank1), `rare_lobby` (ding_round2), `rare_lobby` (ding_prank2), `commons_beach` (sd2_ev), `quad` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js anni --day N`.

### Gesprächsstufen (`talk_anni_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 21 | 4 | 0 | **0** | 4 Fakten |
| evening1 | 1 | `Grund` | 13 | 6 | 0 | **0** | 3 Fakten |
| day2 | 2 | `Grund` `spectral_lobby` `library` `spa` | 76 | 17 | 0 | **0** | 3 Fakten |
| classes | 3, 5 | `Grund` | 17 | 3 | 0 | **0** | 2 Fakten |
| club_fair | 3–4 | `Grund` | 18 | 5 | 0 | **0** | 6 Fakten |
| bonfire | 5–6 | `Grund` | 17 | 3 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 19 | 3 | 0 | **0** | 4 Fakten |
| beach | 7 | `Grund` | 17 | 2 | 0 | **0** | 4 Fakten |
| week2 | ab 8 | `Grund` | 18 | 3 | 0 | **0** | 4 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | `Grund` | 2 | 0 | 0 | **0** | 1 Fakten |
| ambient | — | `Grund` | 6 | 0 | 0 | **0** | 1 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g4.js:928` (8 Zeilen):

- [immer] ` + CAP(e.txt) + `, ` + e.when + `. ` + CAP(e.det) + `. … I am telling you so that somebody in the Commons has it correctly.
- [immer] "The Judge Circle meets on Mondays at seven, Seminar Room 2B. Bring a ruling you got wrong." A pause. "Everyone has one. The ones who say they have not usually…
- [immer] "Lights-out on the first-year floor is half past ten. It has been observed twice this week. I am treating that as a trend."
- [immer] "Twenty places either way. I have drawn both lines in my book." The pen clicks. "I have not yet stepped over either of them. Nobody has asked me to."
- [immer] "Four places up on the printed sheet. I have underlined it once." A pause. "Twice would be vanity."
- [immer] ), AN((s) => ` … + WHERE(s, "georgie") +
- [immer] "On weekdays at five I read the noticeboards in the Rare Hall. All of them, in order." The pen clicks. "Somebody pins a notice upside down at least once a week…
- [immer] "The Battle Team practices in the Great Arena on weekdays, from three until six. The stands are open." Precisely. "Spectators may not use flash. It is on the n…

`93-talk-g4.js:83` (1 Zeilen):

- [immer] "Mr. Vance. I heard the roll." A very small, very correct nod. "Brandt, Anneliese. Auxiliary, judging track, Spectral Tower. Anni, if it must be shortened."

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("anni", n)` bzw. `BOND(s, "anni")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

### Wissenstore, die die Freetime schon nutzt

- keine
<!-- GEN:END -->
