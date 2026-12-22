---
id: mikoto
kind: freetime
---

# Mikoto Yamaguchi — Freetime

> Nur lesen, wenn du Freetime-Gespräche dieser Figur schreibst (Gesprächsstufen `talk_mikoto_<stufe>`, Zeilenvorrat, Ortsfassungen). Vorher `profile.md` derselben Figur lesen. Regeln für alle: `writing/FREETIME.md`.

## Leitfaden
Mikoto spricht in der Freetime zuerst eine Neuigkeit aus, dann entschuldigt er sich für die Neuigkeit, dann stellt er eine Frage, mit der er Rowan im Gespräch hält. Orte: Stufen von Rare Hall (mit Mrs. Pemberton), Design Lab, Rare-Hall-Lobby, Haupttor, Gartenbeete, abends die Student Lounge. Er ist oft der Bote für Ebi („Ebi's in the gym till six“) und für den Kalender. Das Kichern höchstens einmal je Gespräch; Großbuchstaben benutzt er nie, er wird schneller statt lauter.

Worüber er redet: **Woche 1** Listen, Ladder, Zimmer 101, Klubs, das Feuer, die Ärmel. **Woche 2** Ebis Stundenplan, Top Deck, Maggie/Magnus, die erste Karte, die er benennt (Bibel `mikoto_e4`). **Woche 3** der Freshman Cup aus der Zuschauerreihe oder als Teilnehmer, Ebis seltsames Verhalten wegen Hedda, Trixie. **Woche 4** merkt er, dass die nette Liste länger ist als die andere, und hat Angst davor, dass es aufhört.

Rowan bekommt je Stufe: **Stranger** Termine, Spitznamen, eine Partie. **Friendly** die nette Liste, Kartennamen, Ebi-Geschichten, das Lachen als Kosten. **Friend** die Gesichtsblindheit und die wahrere Sache vom Feuer. **Trusted** (ab Woche 2 erreichbar, Spanne bis 93) die Großmutter und eine Karte, die er für Rowan benennt.

`tod` fehlt im Code: Mikoto war nicht bei Truth or Dare (Rare Hall, Licht aus um halb zehn). Eine Zeile pro Stufe genügt, siehe unten.

### Plan (Phase × Stufe)
**post_placement (Tag 1, Stufen von Rare Hall)** — Lage: 1–2, Sieg gegen Marit, die Seite im Zimmer.
- Stranger: Code reicht (32 Zeilen).
- Friendly (Fähre gut, `mikoto_gave_dog`): "Is he behaving? The dog. He's very loyal, but he's also a skeleton, so he can be a bit much in a drawer." · Option: "He's in my deck. First line." → AFF +2 „Kept the dog where it counts“.
- Friend / Trusted: entfallen (Tag 1).

**evening1 (Tag 1, Rare Hall, bis halb zehn draußen)** — Lage: Ebi schläft um neun, Münzbecher.
- Stranger: Code reicht.
- Friendly: "I've written tonight on the nice list already. It's only half past nine. That's never happened before ten." · Option: "What's on it?" → "Hot milk tea, a straight trunk, and somebody sitting on the steps with me." LEARN `mikoto_x_nice_list`, AFF +1 „Sat out till lights-out“.
- Friend / Trusted: entfallen.

**day2 (Tafel, Design Lab, Haupttor, Lobby)** — Lage: neun Minuten bis zum eigenen Namen, Orientation.
- Stranger: Code reicht (44 Zeilen).
- Friendly: "I found you on the board before I found me. Is that strange? I think it's on the nice list." · Option: "Find me first every Monday." → Flag neu `mikoto_board_first`, AFF +1.
- Friend / Trusted: entfallen.

**classes (Tag 3, 5)** — Lage: Lore, Card Design, Jun-hos Serviette. **Ab Tag 3: Ebi bleibt stehen, wo Hedda vorbeikommt** (Bibel `hookup_haunting`).
- Stranger: Code reicht.
- Friendly (Tag 5): "Ebi stood in the corridor for four minutes after Lore. He wasn't waiting for me. I checked; I was behind him." · Option: "Who was he waiting for?" → "Somebody loud. With flowers in her hair." Er kichert, dann Entsetzen. "I didn't say that." AFF +1; LEARN neu `eberhart_x_smitten_hedda` (als Gerücht).
- Friend: (Tag 5 knapp möglich mit Fähre + Sandwich) "Card Design. Chuck asked for a name for a card with no name, and I said one, out loud, before I could stop. He wrote it down." · Option: "What did you call it?" → Name nach Spielerwahl offen lassen, sonst „Lantern Moth's Errand“; AFF +2; Vorstufe zu `mikoto_e4`.
- Trusted: entfällt.

**club_fair (Tag 3–4)** — Lage: Design Guild + Gartenklub, Swim Squad „I might“.
- Stranger: Code reicht.
- Friendly: "Gardening club meets on Thursdays at four. Trixie's in it and Hedda's in it, so it's quite loud for plants." · Option: "I'll come on Thursday." → Flag neu `mikoto_garden_rowan`, AFF +1 „Came to the plants“.
- Friend: entfällt (Tag 3–4).
- Trusted: entfällt.

**tod (Tag 3–4, fehlt im Code)** — Mikoto war nicht dabei.
- Stranger: "There was singing at midnight from the Commons beach. I heard it through the window. I put it on the nice list, even though I wasn't there. Is that allowed?"
- Friendly: "Was it scary? The dares. I'd have picked truth. I'd have picked truth every time, and then laughed through it." · Option: "Next time come down. Pick truth." → AFF +1; Flag neu `mikoto_tod_next`.
- Friend / Trusted: entfallen (Tag 3–4).

**bonfire (Tag 5–6)** — Lage: Muschel, Fährgeschichte, die wahrere Sache.
- Stranger: Code reicht.
- Friendly: Code hat die Option „What was the truer thing?“; ergänzend: "Ebi came down at nine. For eleven minutes. He stood where he could see the Commons end. I timed it on my fingers." · Option: "Don't tell him you timed it." → AFF +1 „Kept my count secret“.
- Friend: "The truer thing. It's that I like it here. I've never said that about anywhere. Not even home." · LEARN `mikoto_x_likes_it_here`, AFF +2 (nur wenn Rowan ihn nicht unterbricht; Option: Nichts sagen, nur nicken).
- Trusted: entfällt.

**town (Tag 6–7)** — Lage: Ärmelladen, Marits Deck-Lesung.
- Stranger: Code reicht.
- Friendly: "I bought sleeves with skeletons on. I asked three times if they're legal. The man said yes three times, and then he said yes a fourth time, for free." · Option: "They're legal. I checked." → LEARN `mikoto_x_skeleton_sleeves`, AFF +1.
- Friend: "I stood outside the fortune tent for ages. Then I didn't go in. I think I wanted to hear something nice, and I didn't want to pay for it." · Option: "Here's something nice for free." → Rowan sagt etwas Ehrliches über sein Spiel; AFF +2 „Said it for free“.
- Trusted: entfällt.

**beach (Tag 7)** — Lage: Sunnys Pfeife, Volleyball-Punkte.
- Stranger: Code reicht.
- Friendly: "I went in up to my knees. Sunny didn't whistle. I think that means I'm a swimmer now, technically." · Option: "Technically counts." → AFF +1.
- Friend: "Ebi swam at six. I watched from the steps with a towel. He didn't need it. I held it anyway." · Option: "He knows you were there." → AFF +1 „Didn't laugh at the towel“.
- Trusted: entfällt.

**Woche 2 (Tag 8–14)** — Lage: Stundenplan, Top Deck, erste benannte Karte.
- Stranger: "I've stopped apologizing to Mrs. Pemberton. She doesn't accept apologies. She accepts bread."
- Friendly: "Chuck put my card name on the board. Somebody else's card, my name. It's still there on Wednesday." · Option: "Name one of mine." → Rowan reicht eine namenlose Karte; LEARN neu `mikoto_x_named_card`, AFF +2 (Bibel `mikoto_e4`).
- Friend: Er erklärt die Spitznamen. "I don't see faces properly. Not badly. Just not properly. A name I made is a peg. Please don't tell anyone; they'll test me." · Option: "I won't. And I'll say my name when I walk up." → LEARN neu `mikoto_x_faceblind`, AFF +3 „Kept it and made it easy“ (Bibel `mikoto_e2`).
- Trusted: "Grandma writes every Sunday. The roof is still up. She checks." · Option: "Tell me about her." → LEARN `mikoto_secret` (Teil: Großmutter, Morgenproben), AFF +2.

**Woche 3 (Tag 15–21)** — Lage: Freshman Cup (16–18), Ebis Hedda-Sache, Trixie.
- Stranger (Cup-Verlauf hier Vorschlag, abgestimmt mit der Eberhart-Akte: Halbfinale verloren): "Ebi's in the Cup. I'm not. I'm in the second row with a flask. That's a job."
- Friendly: "Ebi lost in the semi. He came back to the room and sat on my side of the line by mistake. I didn't say anything. I made tea." · Option: "That's the right thing." → AFF +1.
- Friend: "Ebi asked me what flowers are for. Not in general. Specifically. I told him they're for saying something you can't. He said 'that is inefficient' and went to the market." · Option: "Should someone tell Hedda?" → "No. Ebi should. Properly." AFF +1; Flag neu `mikoto_flowers_advice`.
- Trusted: "Trixie gave me a nickname back. 'Bones.' I've never had one. I keep turning round when anyone says anything with a B." · Option: "It suits you." → AFF +2; LEARN neu `mikoto_x_bones` (Trixie gibt ihm einen Spitznamen).

**Woche 4 (Tag 22–26)** — Entwicklung: die nette Liste ist länger geworden.
- Stranger: "End of the month. I counted my lists. Don't ask which is longer. I'm not ready."
- Friendly: "I played Gideon again. I lost again, and he was polite again, and this time it was better. Not worse. I'm sure now." · Option: "Want to play me before the month's out?" → Duell, er prüft jeden Trigger laut und lacht nicht; AFF +1 „Asked for a real table“.
- Friend: "The nice list's longer than the other one. It happened on Tuesday. I'm scared it's a mistake." · Option: "It's not a mistake. Keep writing." → LEARN neu `mikoto_x_list_nice_long`, AFF +2.
- Trusted: "I named something for you. It's a card. It isn't finished. It gets up again every time. I thought you ought to have one of those that's yours." · Option: Annehmen, ohne zu fragen, wie sie heißt. → AFF +2; Flag neu `mikoto_named_for_rowan`.

## Lücken und Ideen
- [ ] **`mikoto_sandwich` einlösen:** Woche 2 bringt er Rowan einen heißen Milchtee „for the cheese roll“. Einmal, nicht wiederholen.
- [ ] **Trixie-Szene:** Die beste Freundin aus der Bibel kommt im Code fast nicht vor. Eine gemeinsame Gartenklub-Szene mit Rowan, in der Trixie zurücklacht.
- [ ] **`mikoto_gave_dog` lesen:** im Duell gegen Mikoto spielt Rowan Loyal Bone Dog; Mikoto freut sich mitten im Verlieren.
- [ ] **Hedda und Ebi aus Mikotos Sicht:** er sieht es als Erster und sorgt sich, sagt es nur Rowan. Muss mit der Eberhart-Akte zusammenpassen.
- [ ] **Swim Squad „I might“ auflösen:** Woche 3 geht er einmal hin, mit Sunny und Freddie; eine Zeile.
- [ ] **Gesichtsblindheit vorbereiten:** zwei Indizien in Woche 1–2 (falsche Person in gleicher Jacke gegrüßt; Rowan an den Schritten erkannt), ohne Erklärung.
- [ ] **Top Deck dienstags/freitags:** eine Freetime-Fassung in der Student Lounge mit Rowan an seinem Tisch („a real table“, ganz oben auf der Liste, eingelöst).

Vorrat (neu; Feldname `w:` wie in `POOL.mikoto`):
- `{ w: F("mikoto_gave_dog"), t: "\"Is the dog all right? You can tell me if he's not. Sometimes they need a drawer to themselves.\"" }`
- `{ w: (s) => s.minutes >= 1260 && s.minutes < 1290, t: "\"I'm waiting for Ebi's light. Two more minutes. He's very exact; it's restful.\"" }`
- `{ w: (s) => s.day >= 3 && DOW(s) === 4 && s.minutes >= 900 && s.minutes < 1020, t: "\"Gardening club at four! I'm on radishes. Radishes are very forgiving.\"" }`
- `{ w: F("mikoto_no_nickname"), t: "\"Rowan! Hi. Still Rowan. I'm not asking. I'm only saying I haven't stopped thinking about it.\"" }`
- `{ w: (s) => s.day >= 15, t: "\"I went to the wrong table at lunch and sat with three people I'd never met. They were nice. I'm putting it on the list anyway.\"" }`
- `{ w: (s) => s.day >= 22, t: "\"Hi! I don't have news. That's the news. Nothing went wrong today. I'm keeping an eye on it.\"" }`

<!-- GEN:BEGIN – ab hier erzeugt von node academy/tools/writing/sync.js; nicht von Hand ändern -->
## Aus Bibel und Code

### Wo die Figur steht

**Bibel-Tagesplan** (`cast.CAST.mikoto.schedule`): weekday: Morning design_lab, Midday classroom, Afternoon rare_common_room, Evening student_lounge, Night rare_room · weekend: Morning rare_room, Midday card_shop, Afternoon arcade, Evening rare_common_room, Night rare_room

**Plätze im Spiel** (`STORY.talkAt`, 10): `main_gate` (g3_pp), `main_gate` (g3_e1), `quad` (g3_brd), `quad` (g3_cf), `bonfire_pit` (g3_bf), `night_market` (g3_nm), `beach_cove` (g3_bd), `main_gate` (g3_steps), `commons_shore` (sd2_ev), `commons_shore` (sd3_fh)

Wann genau sie wo steht, zeigt `node academy/tools/talkplaces.js <tag> --all` und `node academy/tools/writing/state.js mikoto --day N`.

### Gesprächsstufen (`talk_mikoto_<stufe>`, Rahmen `06-talk.js`)

| Stufe | Tage | Fassungen (Orte) | Zeilen der Figur | Optionen | mit Wissensbedingung | mit Affection-Bedingung | Lernt Rowan |
|---|---|---|---|---|---|---|---|
| post_placement | 1 | `Grund` | 32 | 11 | 4 | **0** | 17 Fakten |
| evening1 | 1 | `Grund` | 12 | 4 | 0 | **0** | 10 Fakten |
| day2 | 2 | `Grund` `design_lab` `main_gate` `rare_lobby` | 44 | 17 | 0 | **0** | 4 Fakten |
| classes | 3, 5 | `Grund` | 17 | 9 | 1 | **0** | 5 Fakten |
| club_fair | 3–4 | `Grund` | 13 | 5 | 0 | **0** | 4 Fakten |
| bonfire | 5–6 | `Grund` | 16 | 8 | 0 | **0** | 4 Fakten |
| town | 6–7 | `Grund` | 12 | 5 | 0 | **0** | 3 Fakten |
| beach | 7 | `Grund` | 13 | 6 | 0 | **0** | 2 Fakten |
| week2 | ab 8 | `Grund` | 15 | 5 | 1 | **0** | 6 Fakten |
| tod | Abend/Tag nach Truth or Dare (3–4) | **fehlt** | | | | | |
| ambient | — | `Grund` | 4 | 0 | 0 | **0** | 2 Fakten |
| week3 | Woche 3 (Tag 15–21) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 15`) | **keine eigenen** | | | | |
| week4 | Woche 4 bis Aktende (Tag 22–26) | im Motor Teil von week2 → Zeilen mit Tagesbedingung (`s.day >= 22`) | **keine eigenen** | | | | |

### Zeilenvorrat für Wiederholungsbesuche

`93-talk-g3.js:518` (8 Zeilen):

- [immer] ), t: (s) => { const e = NEXTE(s, … ); return … Oh! Did you know? … + e.when + … + e.where +
- [immer] eberhart … eberhart … \"Ebi's in the gym till six, if you're looking for him. Sorry. Eberhart. That's a coin. He hits the bag as if it owes him an apology.\"
- [immer] eberhart … eberhart … \"Ebi's walking the avenue. One length, there and back. You can walk next to him; he doesn't mind if you don't talk. I talk. He minds a b…
- [immer] mikoto_rowrow … \"Row-Row! Sorry. Hi. It's still the best one I've made. I check it every morning, and it's still there.\"
- [immer] \"Milk tea weather. It's always milk tea weather after six. I've decided. I'm firm about it.\"
- [immer] \"Have you looked at the board today? I went up one and down one. That's a shrug. Maggie says a shrug is statistically fine. Sorry. Magnus.\"
- [immer] \"Mrs. Pemberton's on the nearest roof again. She watches everything like a referee. I think she's on our side. I hope she is.\"
- [immer] \"Hi! Sorry. Hi. I haven't got news, I just saw you and my hand waved. It does that.\"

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

**Kein Gespräch dieser Figur prüft bisher die Affection**: Jede Stufe klingt gleich, egal wie nah Rowan ihr ist. Neue Zeilen mit `BONDV("mikoto", n)` bzw. `BOND(s, "mikoto")` (0 Stranger … 3 Trusted, `05-helpers.js`) staffeln.

Fehlende Stufen: tod (es gilt dann die jüngste frühere Stufe).

### Wissenstore, die die Freetime schon nutzt

- `knows:mikoto_x_fears_real_table` „Top of his list of what could go wrong: his first duel on a real table, with pe…“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_gull_pemberton` „A gull took his sandwich on the ferry and has followed him ever since; he calls…“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_nice_list` „The back of his notebook is a 'nice list' of things that went well, in ink, wit…“ in `talk_mikoto_post_placement`
- `knows:mikoto_x_private_line` „He has decided there is a line down the middle of Rare Hall 101, for Eberhart's…“ in `talk_mikoto_post_placement`
- `knows:mikoto_10` „He names cards the way he names people — on the spot, sweetly and somehow right…“ in `talk_mikoto_classes`
- `knows:mikoto_x_coin_cup` „He puts a coin in Eberhart's cup every time he calls him 'Ebi'.“ in `talk_mikoto_week2`
<!-- GEN:END -->
